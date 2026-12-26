import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { mkdirSync, openSync, closeSync } from 'node:fs';
import { dirname } from 'node:path';

// These names come from the supplied blueprint. They do not grant authority.
export const ICV_CATALOG = Object.freeze([
  'ICV-EXEC', 'ICV-CREATIVE', 'ICV-RESEARCH', 'ICV-EDUCATION', 'ICV-TECH',
  'ICV-PUBLISHING', 'ICV-CULTURE', 'ICV-COMMERCE', 'ICV-MARKETING',
  'ICV-OPERATIONS', 'ICV-GOVERNANCE'
]);

const strategies = Object.freeze({
  question: 'direct-response', research: 'research', creative: 'creative',
  analysis: 'analytical', education: 'educational', project: 'coordinated',
  incident: 'escalation', other: 'escalation'
});

function requiredText(value, name, max) {
  if (typeof value !== 'string' || value.trim().length === 0 || value.length > max) {
    throw new TypeError(`${name} must be a non-empty string of at most ${max} characters`);
  }
  return value;
}

export class WorkProposalError extends Error {}
export class EnquiryCapacityError extends Error {}

export class Kernel {
  constructor(path) {
    if (path !== ':memory:') {
      mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
      closeSync(openSync(path, 'a', 0o600));
    }
    this.db = new DatabaseSync(path);
    this.db.exec(`
      PRAGMA foreign_keys = ON;
      PRAGMA busy_timeout = 5000;
      CREATE TABLE IF NOT EXISTS requests (
        id TEXT PRIMARY KEY, source TEXT NOT NULL, type TEXT NOT NULL,
        original TEXT NOT NULL, restrictions TEXT NOT NULL, created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS request_workspaces (
        request_id TEXT PRIMARY KEY REFERENCES requests(id), workspace_id TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS request_workspaces_owner ON request_workspaces(workspace_id);
      CREATE TABLE IF NOT EXISTS public_enquiries (
        request_id TEXT PRIMARY KEY REFERENCES requests(id), topic TEXT NOT NULL, received_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS public_enquiries_received ON public_enquiries(received_at);
      CREATE TABLE IF NOT EXISTS editorial_review_requests (
        workspace_id TEXT NOT NULL, publication_id TEXT NOT NULL, revision INTEGER NOT NULL,
        request_id TEXT NOT NULL UNIQUE REFERENCES request_workspaces(request_id),
        PRIMARY KEY(workspace_id, publication_id, revision)
      );
      CREATE TRIGGER IF NOT EXISTS editorial_requests_no_update BEFORE UPDATE ON editorial_review_requests
        BEGIN SELECT RAISE(ABORT, 'editorial links are immutable'); END;
      CREATE TRIGGER IF NOT EXISTS editorial_requests_no_delete BEFORE DELETE ON editorial_review_requests
        BEGIN SELECT RAISE(ABORT, 'editorial links are immutable'); END;
      CREATE TABLE IF NOT EXISTS events (
        id TEXT PRIMARY KEY, request_id TEXT NOT NULL REFERENCES requests(id),
        kind TEXT NOT NULL, payload TEXT NOT NULL, created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS work_packages (
        id TEXT PRIMARY KEY, request_id TEXT NOT NULL REFERENCES requests(id),
        proposal TEXT NOT NULL, created_at TEXT NOT NULL
      );
      CREATE TRIGGER IF NOT EXISTS packages_no_update BEFORE UPDATE ON work_packages BEGIN SELECT RAISE(ABORT, 'work packages are immutable'); END;
      CREATE TRIGGER IF NOT EXISTS packages_no_delete BEFORE DELETE ON work_packages BEGIN SELECT RAISE(ABORT, 'work packages are immutable'); END;
      CREATE TRIGGER IF NOT EXISTS requests_no_update BEFORE UPDATE ON requests BEGIN SELECT RAISE(ABORT, 'requests are immutable'); END;
      CREATE TRIGGER IF NOT EXISTS requests_no_delete BEFORE DELETE ON requests BEGIN SELECT RAISE(ABORT, 'requests are immutable'); END;
      CREATE TRIGGER IF NOT EXISTS events_no_update BEFORE UPDATE ON events BEGIN SELECT RAISE(ABORT, 'events are immutable'); END;
      CREATE TRIGGER IF NOT EXISTS events_no_delete BEFORE DELETE ON events BEGIN SELECT RAISE(ABORT, 'events are immutable'); END;
    `);
  }

  close() { this.db.close(); }

  transaction(action) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result = action();
      this.db.exec('COMMIT');
      return result;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  event(requestId, kind, payload, timestamp) {
    this.db.prepare('INSERT INTO events VALUES (?, ?, ?, ?, ?)').run(randomUUID(), requestId, kind, JSON.stringify(payload), timestamp);
  }

  registerInput(input, workspaceId) {
    return this.#register(input, workspaceId);
  }

  registerPublicEnquiry(input, topic) {
    return this.#register(input, undefined, requiredText(topic, 'enquiry topic', 50));
  }

  publicEnquiries() {
    return this.db.prepare(`SELECT request_id AS id, topic, received_at AS receivedAt
      FROM public_enquiries ORDER BY received_at DESC, rowid DESC LIMIT 100`).all();
  }

  registerEditorialInput(input, workspaceId, publicationId, revision) {
    requiredText(workspaceId, 'workspace', 80);
    requiredText(publicationId, 'publication ID', 36);
    if (!Number.isSafeInteger(revision) || revision < 1) throw new TypeError('invalid publication revision');
    return this.#register(input, workspaceId, undefined, { publicationId, revision });
  }

  #register(input, workspaceId, enquiryTopic, editorial) {
    if (!input || typeof input !== 'object') throw new TypeError('input is required');
    const source = requiredText(input.source, 'source', 200);
    const original = requiredText(input.original, 'original', 10000);
    const restrictions = requiredText(input.restrictions, 'restrictions', 2000);
    if (typeof input.type !== 'string' || !Object.hasOwn(strategies, input.type)) throw new TypeError('unsupported input type');
    const id = randomUUID();
    const timestamp = new Date().toISOString();
    return this.transaction(() => {
      if (editorial) {
        const prior = this.db.prepare(`SELECT r.id, r.created_at AS createdAt FROM editorial_review_requests e
          JOIN requests r ON r.id = e.request_id WHERE e.workspace_id = ? AND e.publication_id = ? AND e.revision = ?`)
          .get(workspaceId, editorial.publicationId, editorial.revision);
        if (prior) return { ...prior, existing: true };
        const { total } = this.db.prepare('SELECT count(*) AS total FROM request_workspaces WHERE workspace_id = ?').get(workspaceId);
        if (total >= 100) throw new WorkProposalError('This workspace has reached its request limit.');
      }
      if (enquiryTopic !== undefined) {
        const now = Date.parse(timestamp);
        const pastDay = new Date(now - 24 * 60 * 60 * 1000).toISOString();
        const { total } = this.db.prepare('SELECT count(*) AS total FROM public_enquiries WHERE received_at >= ?').get(pastDay);
        if (total >= 100) throw new EnquiryCapacityError('The enquiry queue is temporarily full. Please try again later.');
      }
      this.db.prepare('INSERT INTO requests VALUES (?, ?, ?, ?, ?, ?)').run(id, source, input.type, original, restrictions, timestamp);
      if (workspaceId !== undefined) this.db.prepare('INSERT INTO request_workspaces VALUES (?, ?)').run(id, workspaceId);
      this.event(id, 'input.registered', { type: input.type }, timestamp);
      if (editorial) {
        this.db.prepare('INSERT INTO editorial_review_requests VALUES (?, ?, ?, ?)')
          .run(workspaceId, editorial.publicationId, editorial.revision, id);
        this.event(id, 'editorial.review-requested', { ...editorial, release: 'not-authorized' }, timestamp);
      }
      if (enquiryTopic !== undefined) {
        this.db.prepare('INSERT INTO public_enquiries VALUES (?, ?, ?)').run(id, enquiryTopic, timestamp);
        this.event(id, 'enquiry.received', { topic: enquiryTopic, status: 'pending-review' }, timestamp);
      }
      return { id, createdAt: timestamp };
    });
  }

  prepareDecision(id) {
    const request = this.db.prepare('SELECT * FROM requests WHERE id = ?').get(id);
    if (!request) throw new Error('request not found');
    const decision = {
      strategy: strategies[request.type],
      evidence: 'unverified',
      authority: 'unverified',
      status: 'held-for-review',
      uncertainties: ['Institutional context, permissions, and execution authority have not been verified.'],
      recommendation: 'Review context, evidence, and authority before assigning or executing work.'
    };
    const timestamp = new Date().toISOString();
    this.transaction(() => this.event(id, 'decision.proposed', decision, timestamp));
    return decision;
  }

  proposeWork(requestId, input) {
    if (!input || typeof input !== 'object') throw new TypeError('work package is required');
    if (!ICV_CATALOG.includes(input.responsible)) throw new TypeError('unknown proposed ICV');
    const supporting = input.supporting ?? [];
    const dependencies = input.dependencies ?? [];
    if (!Array.isArray(supporting) || supporting.some(icv => !ICV_CATALOG.includes(icv) || icv === input.responsible) || new Set(supporting).size !== supporting.length) {
      throw new TypeError('invalid supporting ICVs');
    }
    if (!Array.isArray(dependencies) || dependencies.length > 50 || dependencies.some(id => typeof id !== 'string') || new Set(dependencies).size !== dependencies.length) {
      throw new TypeError('invalid dependencies');
    }
    const proposal = {
      responsible: input.responsible, supporting, dependencies,
      deliverable: requiredText(input.deliverable, 'deliverable', 2000),
      acceptance: requiredText(input.acceptance, 'acceptance', 2000),
      evidence: requiredText(input.evidence, 'evidence', 2000),
      boundaries: requiredText(input.boundaries, 'boundaries', 2000),
      status: 'held-for-review', authority: 'unverified'
    };
    return this.transaction(() => {
      if (!this.db.prepare("SELECT 1 FROM events WHERE request_id = ? AND kind = 'decision.proposed'").get(requestId)) {
        throw new WorkProposalError('a decision proposal is required first');
      }
      const findDependency = this.db.prepare('SELECT 1 FROM work_packages WHERE id = ? AND request_id = ?');
      if (dependencies.some(id => !findDependency.get(id, requestId))) throw new WorkProposalError('dependency not found in this request');
      const id = randomUUID();
      const timestamp = new Date().toISOString();
      this.db.prepare('INSERT INTO work_packages VALUES (?, ?, ?, ?)').run(id, requestId, JSON.stringify(proposal), timestamp);
      this.event(requestId, 'work.proposed', { id, ...proposal }, timestamp);
      return { id, ...proposal, createdAt: timestamp };
    });
  }

  workspaceRequests(workspaceId) {
    return this.db.prepare(`SELECT r.id, r.type, r.created_at FROM requests r JOIN request_workspaces w ON r.id = w.request_id
      WHERE w.workspace_id = ? ORDER BY r.rowid DESC LIMIT 100`).all(workspaceId);
  }

  ownsRequest(workspaceId, id) {
    return Boolean(this.db.prepare('SELECT 1 FROM request_workspaces WHERE workspace_id = ? AND request_id = ?').get(workspaceId, id));
  }

  getRequest(id) {
    const request = this.db.prepare('SELECT * FROM requests WHERE id = ?').get(id);
    if (!request) return null;
    const events = this.db.prepare('SELECT kind, payload, created_at FROM events WHERE request_id = ? ORDER BY rowid').all(id)
      .map(event => ({ ...event, payload: JSON.parse(event.payload) }));
    return { ...request, events };
  }

  // No identity or policy source is connected, so no dispatch can be authorized.
  dispatch() { throw new Error('Execution is disabled until an authorized adapter and policy are configured'); }
}
