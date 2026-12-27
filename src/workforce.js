import { randomUUID } from 'node:crypto';
import { ICV_CATALOG } from './kernel.js';
import { WorkspaceError } from './workspace.js';

const coordinator = 'coordinator';
const evidenceKinds = new Set(['artwork', 'research', 'exhibition', 'archive', 'publication']);
const openStates = new Set(['assigned', 'accepted', 'evidence-submitted', 'changes-requested', 'blocked']);
const now = () => new Date().toISOString();
function reject(status, message) { throw new WorkspaceError(status, message); }
function required(value, label, max = 2000) {
  if (typeof value !== 'string' || !value.trim() || value.length > max) reject(400, `${label} is required (up to ${max} characters).`);
  return value.trim();
}
function recordInput(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) reject(400, 'Provide an assignment action record.');
  return value;
}

// These records prove a local human handoff only. They do not call Kernel.dispatch.
export class WorkforceRehearsal {
  constructor(workspace, { school } = {}) {
    this.workspace = workspace;
    this.school = school;
    this.kernel = workspace.kernel;
    this.db = workspace.db;
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS rehearsal_grants (
        account TEXT NOT NULL REFERENCES studio_accounts(id), scope TEXT NOT NULL, PRIMARY KEY(account, scope)
      );
      CREATE TABLE IF NOT EXISTS rehearsal_grant_history (
        account TEXT NOT NULL REFERENCES studio_accounts(id), scope TEXT NOT NULL, enabled INTEGER NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS rehearsal_assignments (
        id TEXT PRIMARY KEY, proposal TEXT NOT NULL REFERENCES work_packages(id),
        coordinator TEXT NOT NULL REFERENCES studio_accounts(id), assignee TEXT NOT NULL REFERENCES studio_accounts(id),
        CHECK(coordinator <> assignee)
      );
      CREATE INDEX IF NOT EXISTS rehearsal_proposal_lookup ON rehearsal_assignments(proposal);
      CREATE INDEX IF NOT EXISTS rehearsal_assignee_lookup ON rehearsal_assignments(assignee);
      CREATE INDEX IF NOT EXISTS rehearsal_coordinator_lookup ON rehearsal_assignments(coordinator);
      CREATE TABLE IF NOT EXISTS rehearsal_events (
        assignment TEXT NOT NULL REFERENCES rehearsal_assignments(id), actor TEXT NOT NULL REFERENCES studio_accounts(id),
        actor_name TEXT NOT NULL, state TEXT NOT NULL, details TEXT NOT NULL, created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS rehearsal_event_lookup ON rehearsal_events(assignment);
    `);
    for (const table of ['rehearsal_grant_history', 'rehearsal_assignments', 'rehearsal_events']) {
      this.db.exec(`
        CREATE TRIGGER IF NOT EXISTS ${table}_immutable_update BEFORE UPDATE ON ${table}
          BEGIN SELECT RAISE(ABORT, 'rehearsal evidence is immutable'); END;
        CREATE TRIGGER IF NOT EXISTS ${table}_immutable_delete BEFORE DELETE ON ${table}
          BEGIN SELECT RAISE(ABORT, 'rehearsal evidence is immutable'); END;
      `);
    }
  }

  setGrant(name, scope, enabled) {
    if (scope !== coordinator && !ICV_CATALOG.includes(scope)) reject(400, 'Choose coordinator or a registered ICV identity.');
    this.kernel.transaction(() => {
      const account = this.db.prepare('SELECT id FROM studio_accounts WHERE name = ? AND key_digest IS NOT NULL').get(name)?.id;
      if (!account) reject(404, 'Named local account not found.');
      const change = enabled
        ? this.db.prepare('INSERT OR IGNORE INTO rehearsal_grants VALUES (?, ?)').run(account, scope)
        : this.db.prepare('DELETE FROM rehearsal_grants WHERE account = ? AND scope = ?').run(account, scope);
      if (change.changes) this.db.prepare('INSERT INTO rehearsal_grant_history VALUES (?, ?, ?, ?)')
        .run(account, scope, Number(enabled), now());
    });
  }

  #granted(account, scope) {
    return Boolean(this.db.prepare('SELECT 1 FROM rehearsal_grants WHERE account = ? AND scope = ?').get(account, scope));
  }

  #record(assignment, actor, state, details = {}) {
    const { name } = this.db.prepare('SELECT name FROM studio_accounts WHERE id = ?').get(actor);
    this.db.prepare('INSERT INTO rehearsal_events VALUES (?, ?, ?, ?, ?, ?)')
      .run(assignment, actor, name, state, JSON.stringify(details), now());
  }

  #history(id) {
    return this.db.prepare('SELECT state, actor_name AS actorName, details, created_at AS createdAt FROM rehearsal_events WHERE assignment = ? ORDER BY rowid')
      .all(id).map(event => ({ ...event, details: JSON.parse(event.details) }));
  }

  #ownedProposal(actor, id) {
    const item = this.db.prepare(`SELECT w.proposal, w.request_id FROM work_packages w JOIN request_workspaces r ON r.request_id = w.request_id
      WHERE w.id = ? AND r.workspace_id = ?`).get(id, actor);
    if (!item) reject(404, 'Work proposal not found.');
    if (!this.#granted(actor, coordinator)) reject(403, 'A local coordinator grant is required.');
    return JSON.parse(item.proposal);
  }

  #eligibleActors(role, owner) {
    return this.db.prepare(`SELECT a.id, a.name FROM rehearsal_grants g JOIN studio_accounts a ON a.id = g.account
      WHERE g.scope = ? AND a.id <> ? AND a.key_digest IS NOT NULL ORDER BY a.name`).all(role, owner);
  }

  #proposalRehearsals(proposalId) {
    return this.db.prepare(`SELECT a.id, n.name AS assigneeName,
      (SELECT e.state FROM rehearsal_events e WHERE e.assignment = a.id ORDER BY e.rowid DESC LIMIT 1) AS state
      FROM rehearsal_assignments a JOIN studio_accounts n ON n.id = a.assignee WHERE a.proposal = ?
      ORDER BY a.rowid DESC`).all(proposalId);
  }

  #dependenciesReady(proposal) {
    return proposal.dependencies.every(dep => this.#proposalRehearsals(dep).some(item => item.state === 'reviewed'));
  }

  proposal(actor, proposalId) {
    const proposal = this.#ownedProposal(actor, proposalId);
    const rehearsals = this.#proposalRehearsals(proposalId);
    return { role: proposal.responsible, prerequisitesReviewed: this.#dependenciesReady(proposal), rehearsals,
      assignees: rehearsals.some(item => item.state !== 'cancelled') ? [] : this.#eligibleActors(proposal.responsible, actor) };
  }

  assign(actor, proposalId, input) {
    const assignee = required(recordInput(input).assignee, 'Assignee', 36);
    return this.kernel.transaction(() => {
      const proposal = this.#ownedProposal(actor, proposalId);
      if (this.#proposalRehearsals(proposalId).some(item => item.state !== 'cancelled')) reject(409, 'This proposal already has a rehearsal assignment.');
      if (!this.#dependenciesReady(proposal)) reject(409, 'Review the prerequisite assignments first.');
      if (!this.#eligibleActors(proposal.responsible, actor).some(account => account.id === assignee)) {
        reject(403, 'Choose a different named operator with the matching ICV grant.');
      }
      // Account for cancelled attempts, so repeated reassignment cannot grow without bound.
      if (this.#proposalRehearsals(proposalId).length >= 20) reject(409, 'This proposal reached its rehearsal assignment limit.');
      const id = randomUUID();
      this.db.prepare('INSERT INTO rehearsal_assignments VALUES (?, ?, ?, ?)').run(id, proposalId, actor, assignee);
      this.#record(id, actor, 'assigned');
      return { id, state: 'assigned', mode: 'local-rehearsal' };
    });
  }

  list(actor) {
    const granted = this.#granted(actor, coordinator);
    const rows = this.db.prepare(`SELECT a.*, p.proposal AS work, s.name AS assigneeName, c.name AS coordinatorName, r.restrictions
      FROM rehearsal_assignments a JOIN work_packages p ON p.id = a.proposal JOIN requests r ON r.id = p.request_id
      JOIN studio_accounts s ON s.id = a.assignee JOIN studio_accounts c ON c.id = a.coordinator
      WHERE a.coordinator = ? OR (a.assignee = ? AND EXISTS (
        SELECT 1 FROM rehearsal_grants g WHERE g.account = a.assignee AND g.scope = json_extract(p.proposal,'$.responsible')
      )) ORDER BY a.rowid DESC LIMIT 100`).all(actor, actor);
    return { enabled: true, coordinator: granted, assignments: rows.map(row => {
      const work = JSON.parse(row.work);
      const history = this.#history(row.id);
      const last = history.at(-1);
      const isCoordinator = row.coordinator === actor;
      const allowed = [];
      if (isCoordinator && granted) {
        if (last.state === 'evidence-submitted') allowed.push('review', 'return');
        if (last.state === 'blocked') allowed.push('resume');
        if (openStates.has(last.state)) allowed.push('cancel');
      }
      if (!isCoordinator && last.state === 'assigned') allowed.push('accept');
      if (!isCoordinator && ['accepted', 'changes-requested'].includes(last.state)) allowed.push('submit', 'block');
      return {
        id: row.id, role: work.responsible, deliverable: work.deliverable, acceptance: work.acceptance,
        evidenceRequired: work.evidence, boundaries: work.boundaries, restrictions: row.restrictions,
        assigneeName: row.assigneeName, coordinatorName: row.coordinatorName, state: last.state, history, allowed, isCoordinator
      };
    }) };
  }

  advance(actor, id, input) {
    const action = recordInput(input).action;
    return this.kernel.transaction(() => {
      const row = this.db.prepare(`SELECT a.*, p.proposal AS work FROM rehearsal_assignments a
        JOIN work_packages p ON p.id = a.proposal WHERE a.id = ? AND (a.assignee = ? OR a.coordinator = ?)`).get(id, actor, actor);
      if (!row) reject(404, 'Rehearsal assignment not found.');
      const work = JSON.parse(row.work);
      const isWorker = row.assignee === actor;
      if (!this.#granted(actor, isWorker ? work.responsible : coordinator)) reject(403, 'The local rehearsal grant is no longer active.');
      const history = this.#history(id);
      if (history.length >= 50 && action !== 'cancel') reject(409, 'This assignment reached its evidence limit. Cancel and reassign it.');
      const state = history.at(-1).state;
      let next;
      let details = {};
      if (isWorker && action === 'accept' && state === 'assigned') {
        next = 'accepted';
      } else if (isWorker && action === 'submit' && ['accepted', 'changes-requested'].includes(state)) {
        const lessonEvidence = input.kind === 'lesson' && work.responsible === 'ICV-EDUCATION' && input.revision === 1 && this.school;
        if (!(lessonEvidence || evidenceKinds.has(input.kind)) || !Number.isSafeInteger(input.revision) || input.revision < 1) reject(400, 'Choose an exact saved evidence revision.');
        const recordId = required(input.recordId, 'Evidence record', 36);
        const artifact = lessonEvidence ? this.school.lessonEvidence(actor, recordId)
          : this.workspace.get(actor, input.kind, recordId, input.revision);
        details = { evidence: { kind: input.kind, id: artifact.id, revision: artifact.version, title: artifact.title },
          note: required(input.note, 'Evidence note') };
        next = 'evidence-submitted';
      } else if (isWorker && action === 'block' && ['accepted', 'changes-requested'].includes(state)) {
        details = { note: required(input.note, 'Interruption reason'), resumeTo: state };
        next = 'blocked';
      } else if (!isWorker && action === 'resume' && state === 'blocked') {
        const resumeTo = history.at(-1).details.resumeTo;
        if (!['accepted', 'changes-requested'].includes(resumeTo)) reject(409, 'The recorded resume state is invalid.');
        details = { note: required(input.note, 'Resume note'), resumed: true };
        next = resumeTo;
      } else if (!isWorker && ['review', 'return'].includes(action) && state === 'evidence-submitted') {
        details = { note: required(input.note, 'Review note') };
        next = action === 'review' ? 'reviewed' : 'changes-requested';
      } else if (!isWorker && action === 'cancel' && openStates.has(state)) {
        details = { note: required(input.note, 'Cancellation note') };
        next = 'cancelled';
      } else {
        reject(409, 'This action is not allowed at the current assignment stage.');
      }
      this.#record(id, actor, next, details);
      return { id, state: next, mode: 'local-rehearsal' };
    });
  }
}
