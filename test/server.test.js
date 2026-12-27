import { once } from 'node:events';
import { copyFileSync, existsSync, mkdtempSync, readdirSync, rmSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kernel } from '../src/kernel.js';
import { createJasServer } from '../src/server.js';
import { Workspace, originalLimit } from '../src/workspace.js';
import { snapshot } from '../src/snapshot.js';
import { verifySnapshot } from '../src/verify-snapshot.js';
import { DatabaseSync } from 'node:sqlite';
import { School } from '../src/school.js';
import { WorkforceRehearsal } from '../src/workforce.js';

async function start(path, sample = false, options = {}) {
  const kernel = new Kernel(path);
  const server = createJasServer({ kernel, sample, ...options }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const url = `http://127.0.0.1:${server.address().port}`;
  return {
    kernel, url,
    async request(route, { data, cookie, headers = {} } = {}) {
      const response = await fetch(url + route, {
        method: data === undefined ? 'GET' : 'POST',
        headers: { ...(cookie ? { Cookie: cookie } : {}), ...(data === undefined ? {} : { 'Content-Type': 'application/json' }), ...headers },
        body: data === undefined ? undefined : JSON.stringify(data)
      });
      return { status: response.status, body: await response.json(), headers: response.headers };
    },
    async stop() {
      server.close();
      await once(server, 'close');
      kernel.close();
    }
  };
}
const drawing = [{ color: '#202823', width: 8, points: [[0, 0], [500, 300]] }];

test('School enrolment pins a private curriculum across revision, assessment, withdrawal and restoration', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-courses-'));
  const live = join(dir, 'live.sqlite');
  const restored = join(dir, 'restored.sqlite');
  let app = await start(live);
  try {
    const workspace = new Workspace(app.kernel);
    const school = new School(workspace);
    const login = async name => {
      const response = await app.request('/api/session', { data: { key: workspace.issueKey(name) } });
      assert.equal(response.status, 201);
      return { id: workspace.db.prepare('SELECT id FROM studio_accounts WHERE name = ?').get(name).id,
        cookie: response.headers.get('set-cookie').split(';')[0] };
    };
    const teacher = await login('Course teacher');
    const otherTeacher = await login('Other teacher');
    const learner = await login('First learner');
    const alternate = await login('Alternate learner');
    const outsider = await login('Unassigned observer');
    school.setLessonAuthorGrant('Course teacher', true);
    school.setLessonAuthorGrant('Other teacher', true);
    school.setGrant('Course teacher', 'First learner', true);
    school.setGrant('Course teacher', 'Alternate learner', true);
    const request = (actor, path, data) => app.request(path, { cookie: actor.cookie, data });
    const write = async (actor, path, data, status = 201) => {
      const result = await request(actor, path, data);
      assert.equal(result.status, status, JSON.stringify(result.body));
      return result.body;
    };
    const lessonPath = '/api/school/lessons';
    const curriculumPath = '/api/school/curricula';
    const coursesPath = '/api/school/courses';
    const assignmentsPath = '/api/school/assignments';
    const source = await write(teacher, '/api/records/recovery', { title: 'Unverified original',
      classification: 'working', attribution: 'Synthetic teacher', source: 'Synthetic source', notes: 'Restricted record' });
    const research = await write(teacher, '/api/records/research', { title: 'Restricted notebook title',
      classification: 'interpretation', citation: 'Synthetic notebook', notes: 'Restricted note',
      citationSource: { id: source.id, version: 1 } });
    const first = await write(teacher, lessonPath, { title: 'Edges', instruction: 'Draw an edge.',
      researchSource: { id: research.id, version: 1 } });
    const second = await write(teacher, lessonPath, { title: 'Shadows', instruction: 'Draw a shadow.' });
    const replacement = await write(teacher, lessonPath, { title: 'Perspective', instruction: 'Draw a horizon.' });
    const foreign = await write(otherTeacher, lessonPath, { title: 'Other teacher lesson', instruction: 'Draw a line.' });
    const draft = { title: 'Drawing I', objective: 'Practice shapes and contrast.', lessonIds: [second.id, first.id] };
    await write(learner, curriculumPath, draft, 403);
    await write(teacher, curriculumPath, { ...draft, lessonIds: [first.id, foreign.id] }, 404);
    const curriculum = await write(teacher, curriculumPath, draft);
    assert.deepEqual(curriculum.lessons.map(row => row.id), draft.lessonIds);
    const curriculumRoute = curriculumPath + '/' + curriculum.id;
    const course = coursesPath + '/' + curriculum.id;
    assert.equal((await request(otherTeacher, curriculumRoute)).status, 404);
    assert.equal((await request(outsider, curriculumRoute + '?version=1')).status, 404);
    assert.equal((await app.request(coursesPath)).status, 401);
    const enrol = (actor, student, version, status) => write(actor, course + '/enrolments', { studentId: student.id, version }, status);
    await enrol(teacher, learner, 1, 409);
    await write(teacher, course + '/admissions', { state: 'open', version: 1, capacity: 1 }, 200);
    await enrol(teacher, outsider, 1, 403);

    // Two independent requests for the last place exercise transactional capacity and duplicate controls.
    const race = await Promise.all([learner, alternate].map(student =>
      request(teacher, course + '/enrolments', { studentId: student.id, version: 1 })));
    assert.deepEqual(race.map(({ status }) => status).sort(), [201, 409]);
    const winner = race.findIndex(({ status }) => status === 201);
    const admitted = [learner, alternate][winner];
    const waitlisted = [alternate, learner][winner];
    const { id: enrolmentId } = race[winner].body;
    await enrol(teacher, admitted, 1, 409);
    assert.deepEqual((await request(waitlisted, coursesPath)).body.learning, []);
    const enrolled = (await request(admitted, coursesPath)).body.learning[0];
    assert.deepEqual(enrolled.lessons.map(row => row.id), draft.lessonIds);
    assert.match(enrolled.lessons[1].instruction, /Draw an edge/);
    assert.ok(!JSON.stringify(enrolled).includes(research.id));
    assert.equal((await request(admitted, '/api/records/research/' + research.id)).status, 404);
    assert.equal((await request(admitted, '/api/records/recovery/' + source.id)).status, 404);

    const revision = { ...draft, baseVersion: 1, lessonIds: [replacement.id] };
    assert.equal((await write(teacher, curriculumRoute, revision, 200)).version, 2);
    await write(teacher, curriculumRoute, revision, 409);
    await write(teacher, course + '/admissions', { state: 'open', version: 1, capacity: 2 }, 409);
    await write(teacher, course + '/admissions', { state: 'open', version: 2, capacity: 2 }, 200);
    await enrol(teacher, waitlisted, 1, 409);
    await enrol(teacher, waitlisted, 2, 201);
    assert.deepEqual((await request(teacher, curriculumRoute + '?version=1')).body, curriculum);
    assert.equal((await request(waitlisted, coursesPath)).body.learning[0].version, 2);
    const overview = (await request(teacher, coursesPath)).body.teaching[0];
    assert.equal(overview.activeCount, 2);
    assert.deepEqual(overview.enrolments.find(row => row.studentId === admitted.id).lessons.map(row => row.id), draft.lessonIds);
    const exercise = { studentId: admitted.id, enrolmentId, lessonId: first.id, brief: 'Practice a sharp edge.' };
    await write(teacher, assignmentsPath, { ...exercise, lessonId: replacement.id }, 404);
    await write(teacher, assignmentsPath, { ...exercise, studentId: waitlisted.id }, 404);
    const assignment = await write(teacher, assignmentsPath, exercise);
    await write(teacher, assignmentsPath, exercise, 409);
    const art = await write(admitted, '/api/records/artwork', { title: 'Edge study', strokes: drawing });
    const study = await write(admitted, '/api/records/submission', {
      artworkId: art.id, artworkVersion: 1, lessonId: first.id, reflection: 'An edge study.'
    });
    await write(admitted, '/api/records/artwork/' + art.id, { title: 'Later edit', strokes: [], baseVersion: 1 }, 200);
    const assignmentRoute = assignmentsPath + '/' + assignment.id;
    await write(admitted, assignmentRoute + '/submit', { studyId: study.id });

    await write(teacher, course + '/admissions', { state: 'closed', version: 2 }, 200);
    await enrol(teacher, waitlisted, 2, 409);
    snapshot(live, restored);
    verifySnapshot(restored);
    await app.stop();
    app = await start(restored);
    assert.equal((await request(teacher, assignmentRoute + '/study')).body.version, 1);
    assert.equal((await request(outsider, assignmentRoute + '/study')).status, 404);
    assert.equal((await request(admitted, coursesPath)).body.learning[0].version, 1);
    await write(teacher, assignmentRoute + '/grade', { score: 92, feedback: 'The edge reads clearly.' });
    assert.deepEqual((await request(admitted, coursesPath)).body.learning[0].assessedLessonIds, [first.id]);
    const pending = await write(teacher, assignmentsPath, { ...exercise, brief: 'Try another edge.' });
    const withdrawal = '/api/school/enrolments/' + enrolmentId + '/withdraw';
    await write(outsider, withdrawal, { reason: 'Unauthorized change' }, 404);
    await write(admitted, withdrawal, { reason: 'Leaving the course' }, 200);
    await write(admitted, withdrawal, { reason: 'Duplicate withdrawal' }, 409);
    assert.equal((await request(teacher, assignmentRoute + '/study')).status, 404);
    assert.equal((await request(admitted, '/api/lessons')).body.some(lesson => lesson.id === first.id), false);
    assert.equal((await request(admitted, coursesPath)).body.learning[0].lessons, undefined);
    assert.equal((await request(admitted, assignmentsPath)).body.assignments.find(row => row.id === assignment.id).score, 92);
    await write(admitted, assignmentsPath + '/' + pending.id + '/submit', { studyId: study.id }, 403);
    const final = join(dir, 'final.sqlite');
    snapshot(restored, final);
    const damaged = new DatabaseSync(final);
    try {
      damaged.exec('DROP TRIGGER school_curriculum_lessons_no_update');
      damaged.prepare('UPDATE school_curriculum_lessons SET lesson = ? WHERE curriculum = ? AND version = 2')
        .run(foreign.id, curriculum.id);
      assert.deepEqual(damaged.prepare('PRAGMA foreign_key_check').all(), []);
    } finally { damaged.close(); }
    assert.throws(() => verifySnapshot(final), /School curriculum or enrolment link check failed/);
  } finally {
    await app.stop();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('private web workflow survives restart and keeps pinned artwork revisions', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-web-'));
  const path = join(dir, 'app.sqlite');
  let app = await start(path);
  try {
    const workspace = new Workspace(app.kernel);
    const artistKey = workspace.issueKey('Artist');
    const first = await app.request('/api/session', { data: { key: artistKey } });
    assert.equal(first.status, 201);
    const rawCookie = first.headers.get('set-cookie');
    assert.match(rawCookie, /HttpOnly; SameSite=Strict; Path=\/api\//);
    const cookie = rawCookie.split(';')[0];
    assert.equal((await app.request('/api/session', { cookie })).body.account.name, 'Artist');
    assert.equal((await app.request('/api/records/artwork')).status, 401);
    assert.equal((await app.request('/api/records/artwork', {
      cookie, data: { title: 'Cross-site write', strokes: [] }, headers: { Origin: 'https://other.example' }
    })).status, 403);

    const create = await app.request('/api/records/artwork', { cookie, data: { title: 'Value study', strokes: drawing } });
    assert.equal(create.status, 201, JSON.stringify(create.body));
    const { id } = create.body;
    const reference = { artworkId: id, artworkVersion: 1 };
    const submit = await app.request('/api/records/submission', { cookie, data: { ...reference, lessonId: 'value-study', reflection: 'The light gives the subject shape.' } });
    assert.equal(submit.status, 201);
    const exhibition = await app.request('/api/records/exhibition', { cookie, data: { ...reference, title: 'Study wall', label: 'A study in contrast' } });
    assert.equal(exhibition.body.status, 'private-draft');
    const research = await app.request('/api/records/research', { cookie, data: { title: 'Contrast', classification: 'interpretation', citation: 'Studio notebook', notes: 'Contrast directs attention.' } });
    assert.equal(research.status, 201);
    assert.equal(research.body.verification, 'unverified');
    const invalid = await app.request('/api/records/artwork', { cookie, data: { title: 'Invalid', strokes: [{ ...drawing[0], points: [[721, 0]] }] } });
    assert.equal(invalid.status, 400);
    const changed = await app.request(`/api/records/artwork/${id}`, { cookie, data: { title: 'Revised', strokes: [], baseVersion: 1 } });
    assert.equal(changed.body.version, 2);
    assert.equal((await app.request(`/api/records/artwork/${id}`, { cookie, data: { title: 'Stale', strokes: [], baseVersion: 1 } })).status, 409);

    const second = await app.request('/api/session', { data: { key: workspace.issueKey('Other') } });
    const another = second.headers.get('set-cookie').split(';')[0];
    assert.deepEqual((await app.request('/api/records/artwork', { cookie: another })).body, []);
    assert.equal((await app.request(`/api/records/artwork/${id}`, { cookie: another })).status, 404);
    assert.equal((await app.request('/api/records/exhibition', { cookie: another, data: { ...reference, title: 'Other', label: 'Denied' } })).status, 404);

    const cli = app.kernel.registerInput({ source: 'CLI', original: 'private operator request', type: 'research', restrictions: 'internal' });
    const request = await app.request('/api/requests', { cookie, data: { source: 'spoofed', original: '  Investigate composition  ', type: 'research', restrictions: 'internal' } });
    assert.equal(request.status, 201);
    const route = `/api/requests/${request.body.id}`;
    const held = await app.request(route + '/decision', { cookie, data: {} });
    assert.equal(held.body.status, 'held-for-review');
    assert.equal((await app.request(route + '/decision', { cookie, data: {} })).status, 200);
    assert.equal((await app.request(route + '/decision', { cookie: another, data: {} })).status, 404);
    assert.equal((await app.request('/api/requests/' + cli.id, { cookie })).status, 404);
    const original = (await app.request(route, { cookie })).body;
    assert.equal(original.source, 'Artist');
    assert.equal(original.original, '  Investigate composition  ');
    assert.deepEqual(original.events.map(event => event.kind), ['input.registered', 'decision.proposed']);

    await app.stop();
    app = await start(path);
    assert.deepEqual((await app.request(`/api/records/artwork/${id}?version=1`, { cookie })).body.strokes, drawing);
    assert.equal((await app.request('/api/records/exhibition', { cookie })).body[0].artworkVersion, 1);
    assert.equal((await app.request('/api/records/submission', { cookie })).body[0].artworkVersion, 1);
    assert.equal((await app.request('/api/records/artwork', { cookie })).body[0].version, 2);
    const newKey = new Workspace(app.kernel).issueKey('Artist');
    assert.equal((await app.request('/api/records/artwork', { cookie })).status, 401);
    assert.equal((await app.request('/api/session', { data: { key: artistKey } })).status, 401);
    const rotated = await app.request('/api/session', { data: { key: newKey } });
    const currentCookie = rotated.headers.get('set-cookie').split(';')[0];
    assert.equal((await app.request('/api/logout', { cookie: currentCookie, data: {} })).status, 200);
    assert.equal((await app.request('/api/records/artwork', { cookie: currentCookie })).status, 401);
  } finally {
    await app.stop();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('sample access is opt-in and never creates records in the normal service', async () => {
  const normal = await start(':memory:');
  const sample = await start(':memory:', true);
  try {
    assert.equal((await normal.request('/api/session', { data: { sample: true } })).status, 401);
    assert.equal((await sample.request('/api/session')).body.sample, true);
    const opened = await sample.request('/api/session', { data: { sample: true } });
    assert.equal(opened.status, 201);
    const cookie = opened.headers.get('set-cookie').split(';')[0];
    assert.equal((await sample.request('/api/session', { cookie })).body.account.name, 'Sample workspace');
    assert.equal((await normal.request('/api/session', { cookie })).body.account, null);
  } finally {
    await Promise.all([normal.stop(), sample.stop()]);
  }
});

test('source gaps, archive revisions and held work are private and preserve evidence', async () => {
  const app = await start(':memory:');
  try {
    const workspace = new Workspace(app.kernel);
    async function signIn(name) {
      const key = workspace.issueKey(name);
      const result = await app.request('/api/session', { data: { key } });
      assert.equal(result.status, 201);
      return result.headers.get('set-cookie').split(';')[0];
    }
    const cookie = await signIn('Operator');
    const other = await signIn('Another operator');
    assert.equal((await app.request('/api/programme')).status, 401);
    assert.equal((await app.request('/api/programme', { cookie })).body.packages.length, 90);
    const source = '/api/records/source-gap';
    const firstGap = { title: 'Historic register', classification: 'B', scope: 'Original count', action: 'Continue independent work' };
    const gap = await app.request(source, { cookie, data: firstGap });
    assert.equal(gap.status, 201);
    assert.equal((await app.request(`${source}/${gap.body.id}`, { cookie: other })).status, 404);
    assert.equal((await app.request(source, { cookie, data: { ...firstGap, classification: 'BLOCKED' } })).status, 400);
    const revisedGap = await app.request(`${source}/${gap.body.id}`, { cookie, data: { ...firstGap, baseVersion: 1, classification: 'A' } });
    assert.equal(revisedGap.body.version, 2);
    assert.equal((await app.request(`${source}/${gap.body.id}?version=1`, { cookie })).body.classification, 'B');
    assert.equal((await app.request(source, { cookie })).body[0].classification, 'A');

    const artwork = await app.request('/api/records/artwork', { cookie, data: { title: 'Local line study', strokes: drawing } });
    const archiveRoute = '/api/records/archive';
    const archive = {
      artifactKind: 'artwork', artifactId: artwork.body.id, artifactVersion: 1, classification: 'working',
      attribution: 'Operator (reported)', source: 'Local sketch', rights: 'approved', release: 'published'
    };
    assert.equal((await app.request(archiveRoute, { cookie: other, data: archive })).status, 404);
    const archived = await app.request(archiveRoute, { cookie, data: archive });
    assert.equal(archived.status, 201);
    assert.equal(archived.body.rights, 'unverified');
    assert.equal(archived.body.release, 'not-authorized');
    const update = await app.request(`/api/records/artwork/${artwork.body.id}`, { cookie, data: { title: 'Revision two', strokes: drawing, baseVersion: 1 } });
    assert.equal(update.body.version, 2);
    const entryRoute = `${archiveRoute}/${archived.body.id}`;
    const correction = { baseVersion: 1, classification: 'completed', attribution: 'Operator', source: 'Corrected source', artifactVersion: 2 };
    const changed = await app.request(entryRoute, { cookie, data: correction });
    assert.equal(changed.body.artifactVersion, 1);
    assert.equal(changed.body.verification, 'unverified');
    assert.equal((await app.request(entryRoute + '?version=1', { cookie })).body.source, 'Local sketch');
    assert.equal((await app.request(entryRoute, { cookie, data: correction })).status, 409);

    const request = await app.request('/api/requests', { cookie, data: { type: 'project', original: 'Prepare study', restrictions: 'Local only' } });
    const route = `/api/requests/${request.body.id}`;
    const work = { responsible: 'ICV-CREATIVE', supporting: ['ICV-RESEARCH'], deliverable: 'Sketch plan', acceptance: 'Reviewed', evidence: 'Review record', boundaries: 'No release' };
    assert.equal((await app.request(route + '/work', { cookie, data: work })).status, 400);
    assert.equal((await app.request(route + '/decision', { cookie, data: {} })).status, 201);
    assert.equal((await app.request(route + '/work', { cookie: other, data: work })).status, 404);
    const proposal = await app.request(route + '/work', { cookie, data: work });
    assert.equal(proposal.status, 201);
    assert.deepEqual(proposal.body.supporting, ['ICV-RESEARCH']);
    assert.equal((await app.request(route + '/work', { cookie, data: { ...work, supporting: ['ICV-CREATIVE'] } })).status, 400);
    const next = await app.request(route + '/work', { cookie, data: { ...work, dependencies: [proposal.body.id] } });
    assert.equal(next.body.status, 'held-for-review');
    assert.equal(next.body.authority, 'unverified');
    assert.deepEqual(next.body.dependencies, [proposal.body.id]);
    assert.equal((await app.request(route + '/work', { cookie, data: { ...work, dependencies: [artwork.body.id] } })).status, 400);
    assert.equal((await app.request(route + '/dispatch', { cookie, data: {} })).status, 404);
    const detail = await app.request(route, { cookie });
    assert.deepEqual(detail.body.events.map(event => event.kind), ['input.registered', 'decision.proposed', 'work.proposed', 'work.proposed']);
    const saved = detail.body.events[2].payload;
    assert.deepEqual(saved.supporting, work.supporting);
    assert.equal(saved.acceptance, work.acceptance);
    assert.equal(saved.evidence, work.evidence);
    assert.equal(saved.boundaries, work.boundaries);
  } finally {
    await app.stop();
  }
});

test('historical claims remain reported; original bytes are private, immutable and recoverable from a fresh snapshot', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-recovery-'));
  const db = join(dir, 'active.sqlite');
  const backup = join(dir, 'backup.sqlite');
  const recovered = join(dir, 'restored.sqlite');
  const app = await start(db);
  let restored;
  try {
    const workspace = new Workspace(app.kernel);
    const signIn = async name => {
      const session = await app.request('/api/session', { data: { key: workspace.issueKey(name) } });
      return session.headers.get('set-cookie').split(';')[0];
    };
    const cookie = await signIn('Preservation operator');
    const other = await signIn('Other workspace');
    const plan = (await app.request('/api/programme', { cookie })).body;
    assert.equal(plan.directive, 'MAX-JAS-MIIAAS-MASTER-002');
    assert.deepEqual(plan.recovery.counts.map(entry => entry.count), [17, 31, 10, 123, 4, 3]);
    assert.ok(plan.recovery.counts.every(entry => entry.evidence === 'reported'));
    assert.equal(plan.recovery.targets.filter(entry => entry.id.startsWith('MH-ART-')).length, 12);
    assert.ok(plan.recovery.targets.every(item => item.status === 'source-unverified'));
    assert.equal(Object.keys(plan.archiveClasses).length, 7);
    assert.equal(plan.archiveClasses.located, 'Located / unverified');
    assert.equal(plan.archiveClasses['in-progress'], 'Partial / in progress');

    const collection = '/api/records/recovery';
    const input = { target: 'MH-ART-001', title: 'Unverified source', classification: 'located', attribution: 'Reported attribution',
      source: 'Reported package', notes: 'Item matching remains open.', rights: 'approved', release: 'public' };
    assert.equal((await app.request(collection, { cookie, data: { ...input, classification: 'deferred' } })).status, 400);
    const created = await app.request(collection, { cookie, data: input });
    assert.equal(created.status, 201);
    assert.equal(created.body.original, null);
    assert.equal(created.body.rights, 'unverified');
    assert.equal(created.body.release, 'not-authorized');
    assert.deepEqual((await app.request(collection, { cookie: other })).body, []);

    const id = created.body.id;
    const path = `/api/recovery/${id}/original`;
    const bytes = Buffer.from([0x00, 0x45, 0x50, 0xff, 0x00, 0x01]);
    const upload = (body, auth = cookie, name = 'Original étude.zip', headers = {}) => fetch(app.url + path, {
      method: 'POST', body, headers: { Cookie: auth, 'Content-Type': 'application/octet-stream', 'JAS-Source-Name': encodeURIComponent(name), ...headers }
    });
    assert.equal((await upload(bytes, other)).status, 404);
    assert.equal((await upload(bytes, cookie, 'bad/path')).status, 400);
    assert.equal((await upload(bytes, cookie, 'private.png', { Origin: 'https://other.example' })).status, 403);
    assert.equal((await upload(Buffer.alloc(originalLimit + 1))).status, 413);
    const result = await upload(bytes);
    assert.equal(result.status, 201);
    const metadata = await result.json();
    assert.equal(metadata.sha256, createHash('sha256').update(bytes).digest('hex'));
    assert.equal(metadata.byte_length, bytes.length);
    assert.equal((await upload(Buffer.from([0x01]))).status, 409);

    const revised = await app.request(`${collection}/${id}`, { cookie, data: { ...input, baseVersion: 1, notes: 'New evidence note' } });
    assert.equal(revised.body.version, 2);
    assert.equal(revised.body.original.sha256, metadata.sha256);
    assert.equal((await app.request(`${collection}/${id}?version=1`, { cookie })).body.notes, input.notes);
    const inaccessible = await fetch(app.url + path, { headers: { Cookie: other } });
    assert.equal(inaccessible.status, 404);

    app.kernel.db.exec('PRAGMA journal_mode = WAL');
    const afterWal = await app.request(collection, { cookie, data: { ...input, title: 'Saved after WAL enabled' } });
    assert.equal(afterWal.status, 201);
    snapshot(db, backup);
    assert.equal(statSync(backup).mode & 0o777, 0o600);
    assert.throws(() => snapshot(db, backup), { code: 'EEXIST' });
    snapshot(backup, recovered);
    restored = await start(recovered);
    const restoreEntry = await restored.request(`${collection}/${id}`, { cookie });
    assert.equal(restoreEntry.body.version, 2);
    assert.equal((await restored.request(collection, { cookie })).body.length, 2);
    const download = await fetch(restored.url + path, { headers: { Cookie: cookie } });
    assert.match(download.headers.get('content-disposition'), /^attachment; .*Original%20%C3%A9tude.zip$/);
    assert.equal(download.headers.get('content-type'), 'application/octet-stream');
    assert.equal(download.headers.get('cache-control'), 'no-store');
    assert.deepEqual(Buffer.from(await download.arrayBuffer()), bytes);
  } finally {
    await restored?.stop();
    await app.stop();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('corrupted preserved sources cannot be downloaded or accepted into a snapshot', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-integrity-'));
  const db = join(dir, 'active.sqlite');
  const backup = join(dir, 'backup.sqlite');
  const app = await start(db);
  try {
    const workspace = new Workspace(app.kernel);
    const signIn = async name => (await app.request('/api/session', { data: { key: workspace.issueKey(name) } })).headers.get('set-cookie').split(';')[0];
    const cookie = await signIn('Custodian');
    const other = await signIn('Different custodian');
    const created = await app.request('/api/records/recovery', { cookie, data: {
      target: 'MH-ART-001', title: 'Synthetic source', classification: 'located', attribution: 'Unverified', source: 'Test fixture', notes: 'Test',
    } });
    assert.equal(created.status, 201);
    const route = `/api/recovery/${created.body.id}/original`;
    const bytes = Buffer.from('synthetic source');
    const upload = await fetch(app.url + route, { method: 'POST', body: bytes, headers: {
      Cookie: cookie, 'Content-Type': 'application/octet-stream', 'JAS-Source-Name': 'fixture.bin'
    } });
    assert.equal(upload.status, 201);
    const metadata = await upload.json();
    assert.deepEqual(Buffer.from(await (await fetch(app.url + route, { headers: { Cookie: cookie } })).arrayBuffer()), bytes);
    snapshot(db, backup);
    assert.ok(existsSync(backup));

    // Simulate damage to this disposable test database outside the application.
    app.kernel.db.exec('DROP TRIGGER recovery_originals_no_update');
    const update = app.kernel.db.prepare('UPDATE recovery_originals SET bytes = ?, byte_length = ?, sha256 = ? WHERE record_id = ?');
    const cases = [
      [Buffer.from('Synthetic source'), bytes.length, metadata.sha256],
      [bytes, bytes.length + 1, metadata.sha256],
      [bytes, bytes.length, 'invalid']
    ];
    for (const [damaged, length, sha] of cases) {
      update.run(damaged, length, sha, created.body.id);
      assert.equal(app.kernel.db.prepare('PRAGMA quick_check').get().quick_check, 'ok');
      const blocked = await app.request(route, { cookie });
      assert.equal(blocked.status, 409);
      assert.equal(blocked.body.error, 'Preserved source integrity check failed.');
      assert.equal((await app.request(route, { cookie: other })).status, 404);
      const rejected = join(dir, 'rejected.sqlite');
      assert.throws(() => snapshot(db, rejected), /Preserved source integrity check failed/);
      assert.equal(existsSync(rejected), false);
      assert.ok(readdirSync(dir).every(name => !name.startsWith('.jas-snapshot-')));
      assert.equal((await app.request(`/api/records/recovery/${created.body.id}`, { cookie })).body.title, 'Synthetic source');
    }
  } finally {
    await app.stop();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('qualification drafts preserve private evidence and cannot create signed or approved decisions', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-qualification-'));
  const db = join(dir, 'live.sqlite');
  const backup = join(dir, 'backup.sqlite');
  const app = await start(db);
  let restored;
  try {
    const workspace = new Workspace(app.kernel);
    const signIn = async name => (await app.request('/api/session', { data: { key: workspace.issueKey(name) } })).headers.get('set-cookie').split(';')[0];
    const owner = await signIn('Synthetic case preparer');
    const other = await signIn('Another account');
    const recovery = { target: 'MH-ART-001', title: 'Reported source', classification: 'located',
      attribution: 'Unverified', source: 'Synthetic fixture', notes: 'No institutional authority established' };
    const saved = await app.request('/api/records/recovery', { cookie: owner, data: recovery });
    const sourcePath = `/api/recovery/${saved.body.id}/original`;
    const bytes = Buffer.from('synthetic evidence');
    const stored = await fetch(app.url + sourcePath, { method: 'POST', body: bytes, headers: {
      Cookie: owner, 'Content-Type': 'application/octet-stream', 'JAS-Source-Name': 'fixture.txt'
    } });
    assert.equal(stored.status, 201);
    const source = await stored.json();
    assert.equal((await app.request(`/api/records/recovery/${saved.body.id}`, { cookie: owner,
      data: { ...recovery, baseVersion: 1, notes: 'Updated reported source' } })).body.version, 2);
    const evidence = [{ kind: 'recovery', id: saved.body.id, version: 1 }];
    const input = { title: 'Workforce preparation', target: 'M18', criteria: 'Independent execution evidence',
      criteriaSource: 'Founder directive, unverified institutional procedure', implementer: 'Reported owner',
      proposedReviewer: 'Reported owner', conflicts: 'Potential self-review', evidence };
    const route = '/api/records/qualification-draft';
    assert.equal((await app.request(route)).status, 401);
    assert.equal((await app.request(route, { cookie: owner, data: { ...input, disposition: 'PASS' } })).status, 400);
    assert.equal((await app.request(route, { cookie: owner, data: { ...input, signature: 'signed' } })).status, 400);
    assert.equal((await app.request(route, { cookie: other, data: input })).status, 404);
    assert.equal((await app.request(route, { cookie: owner, data: { ...input, evidence: [...evidence, ...evidence] } })).status, 400);
    const created = await app.request(route, { cookie: owner, data: input });
    assert.equal(created.status, 201);
    assert.equal(created.body.disposition, 'BLOCKED');
    assert.equal(created.body.authority, 'unverified');
    assert.equal(created.body.independence, 'unverified');
    assert.equal(created.body.signature, 'not-signed');
    assert.equal(created.body.release, 'not-authorized');
    assert.equal(created.body.evidence[0].version, 1);
    assert.equal(created.body.evidence[0].sourceSha256, source.sha256);
    assert.deepEqual((await app.request(route, { cookie: other })).body, []);
    assert.equal((await app.request(`${route}/${created.body.id}`, { cookie: other })).status, 404);
    assert.equal((await app.request('/api/institution/overview', { cookie: owner })).body.infrastructure.qualificationDrafts, 1);
    assert.equal((await app.request('/api/institution/overview', { cookie: other })).body.infrastructure.qualificationDrafts, 0);
    const correction = { ...input, baseVersion: 1, findings: 'Missing independent assessment', correctiveActions: 'Recover reviewer authority' };
    const revised = await app.request(`${route}/${created.body.id}`, { cookie: owner, data: correction });
    assert.equal(revised.body.version, 2);
    assert.equal(revised.body.disposition, 'BLOCKED');
    assert.equal((await app.request(`${route}/${created.body.id}`, { cookie: owner, data: correction })).status, 409);
    assert.equal((await app.request(`${route}/${created.body.id}`, { cookie: owner,
      data: { ...correction, baseVersion: 2, target: 'M19' } })).status, 400);
    assert.equal((await app.request(`${route}/${created.body.id}?version=1`, { cookie: owner })).body.findings, '');
    snapshot(db, backup);
    restored = await start(backup);
    assert.deepEqual((await restored.request(`${route}/${created.body.id}`, { cookie: owner })).body, revised.body);
    assert.equal((await restored.request(`${route}/${created.body.id}?version=1`, { cookie: owner })).body.evidence[0].sourceSha256, source.sha256);
    assert.throws(() => restored.kernel.db.exec("DELETE FROM studio_records WHERE kind = 'qualification-draft'"), /immutable/);
  } finally {
    await restored?.stop();
    await app.stop();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a legacy deferred archive label remains readable and can be corrected under Revision 2.0', async () => {
  const app = await start(':memory:');
  try {
    const workspace = new Workspace(app.kernel);
    const session = workspace.login(workspace.issueKey('Operator'));
    const { id: owner } = workspace.account(session.key);
    const drawingRecord = workspace.save(owner, 'artwork', { title: 'Legacy sketch', strokes: drawing });
    // A record created by the earlier archive specification, without altering an existing row.
    app.kernel.db.prepare('INSERT INTO studio_records VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(owner, 'legacy', 'archive', 1, drawingRecord.title, JSON.stringify({
        artifactKind: 'artwork', artifactId: drawingRecord.id, artifactVersion: 1, classification: 'deferred',
        attribution: 'Operator', source: 'Sketch book', verification: 'unverified', rights: 'unverified', release: 'not-authorized'
      }), new Date().toISOString());

    const next = workspace.save(owner, 'archive', { baseVersion: 1, classification: 'proposed', attribution: 'Operator', source: 'New catalog' }, 'legacy');
    assert.equal(next.version, 2);
    assert.equal(next.artifactVersion, 1);
    assert.equal(workspace.get(owner, 'archive', 'legacy', 1).classification, 'deferred');
  } finally {
    await app.stop();
  }
});

test('School assessment keeps the assigned study revision and enforces the instructor grant', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-school-'));
  const db = join(dir, 'school.sqlite');
  let app = await start(db);
  try {
    const workspace = new Workspace(app.kernel);
    const school = new School(workspace);
    const signIn = async name => {
      const key = workspace.issueKey(name);
      const result = await app.request('/api/session', { data: { key } });
      assert.equal(result.status, 201);
      return result.headers.get('set-cookie').split(';')[0];
    };
    const teacher = await signIn('Teacher');
    const student = await signIn('Student');
    const stranger = await signIn('Unrelated member');
    const route = '/api/school/assignments';
    const get = (path, cookie) => app.request(path, { cookie });
    const post = (path, cookie, data) => app.request(path, { cookie, data });

    assert.equal((await get(route)).status, 401);
    assert.deepEqual((await get(route, teacher)).body.roster, []);
    school.setGrant('Teacher', 'Student', true);
    const [{ id: studentId }] = (await get(route, teacher)).body.roster;
    const input = { studentId, lessonId: 'value-study', brief: 'Use three distinct values.' };
    assert.equal((await post(route, stranger, input)).status, 403);
    const created = await post(route, teacher, input);
    assert.equal(created.status, 201);
    assert.equal(created.body.status, 'assigned');
    const item = route + '/' + created.body.id;
    assert.equal((await post(item + '/grade', teacher, { score: 80, feedback: 'Good values.' })).status, 409);

    const art = await post('/api/records/artwork', student, { title: 'First study', strokes: drawing });
    assert.equal(art.status, 201);
    const reference = { artworkId: art.body.id, artworkVersion: 1, reflection: 'A reflection on light.' };
    const wrongLesson = await post('/api/records/submission', student, { ...reference, lessonId: 'negative-space' });
    assert.equal((await post(item + '/submit', student, { studyId: wrongLesson.body.id })).status, 400);
    const study = await post('/api/records/submission', student, { ...reference, lessonId: 'value-study' });
    assert.equal(study.status, 201);
    assert.equal((await post(item + '/submit', teacher, { studyId: study.body.id })).status, 403);
    const attached = await post(item + '/submit', student, { studyId: study.body.id });
    assert.equal(attached.body.status, 'submitted');
    assert.equal((await post(item + '/submit', student, { studyId: study.body.id })).status, 409);
    assert.deepEqual((await get(route, stranger)).body.assignments, []);
    assert.equal((await get(item + '/study', stranger)).status, 404);
    assert.equal((await get('/api/records/artwork/' + art.body.id, teacher)).status, 404);
    assert.equal((await post('/api/records/artwork/' + art.body.id, student, {
      title: 'Second revision', strokes: [], baseVersion: 1
    })).status, 200);
    const pinned = await get(item + '/study', teacher);
    assert.equal(pinned.body.version, 1);
    assert.deepEqual(pinned.body.strokes, drawing);
    assert.equal(pinned.body.reflection, reference.reflection);

    const grade = { score: 80, feedback: 'Good values.' };
    assert.equal((await post(item + '/grade', student, grade)).status, 403);
    assert.equal((await post(item + '/grade', stranger, grade)).status, 404);
    assert.equal((await post(item + '/grade', teacher, { ...grade, score: 101 })).status, 400);
    const graded = await post(item + '/grade', teacher, grade);
    assert.equal(graded.status, 201);
    assert.equal(graded.body.status, 'graded');
    assert.equal((await post(item + '/grade', teacher, grade)).status, 409);
    assert.deepEqual((await get('/api/institution/overview', teacher)).body.operation.school,
      { assigned: 0, submitted: 0, graded: 1 });
    school.setGrant('Teacher', 'Student', false);
    assert.deepEqual((await get('/api/institution/overview', teacher)).body.operation.school,
      { assigned: 0, submitted: 0, graded: 0 });
    assert.deepEqual((await get('/api/institution/overview', student)).body.operation.school,
      { assigned: 0, submitted: 0, graded: 1 });
    assert.equal((await get(item + '/study', teacher)).status, 404);

    await app.stop();
    app = await start(db);
    const afterRestart = (await get(route, student)).body.assignments[0];
    assert.equal(afterRestart.status, 'graded');
    assert.equal(afterRestart.score, grade.score);
    assert.equal(afterRestart.feedback, grade.feedback);
    assert.equal((await get(item + '/study', teacher)).status, 404);
    assert.equal((await get(item + '/study', student)).body.version, 1);
  } finally {
    await app.stop();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('Exhibition 001 rooms accept private placements without altering revision or release controls', async () => {
  const app = await start(':memory:');
  try {
    const workspace = new Workspace(app.kernel);
    async function signIn(name) {
      const result = await app.request('/api/session', { data: { key: workspace.issueKey(name) } });
      assert.equal(result.status, 201);
      return result.headers.get('set-cookie').split(';')[0];
    }
    const cookie = await signIn('Exhibition curator');
    const other = await signIn('Other viewer');
    const details = '/api/exhibition-001';
    assert.equal((await app.request(details)).status, 401);
    const { body: exhibition } = await app.request(details, { cookie });
    assert.equal(exhibition.status, 'private-draft');
    assert.deepEqual(exhibition.rooms.map(room => room.id), [
      'entrance', 'threshold', 'encounter', 'duality', 'transformation', 'becoming', 'the-artist'
    ]);

    const art = await app.request('/api/records/artwork', { cookie, data: { title: 'Placed study', strokes: drawing } });
    assert.equal(art.status, 201);
    const route = '/api/records/exhibition';
    const draft = { title: 'Study wall', label: 'A draft wall label', artworkId: art.body.id, artworkVersion: 1 };
    assert.equal((await app.request(route, { cookie, data: { ...draft, roomId: 'missing' } })).status, 400);
    const unplaced = await app.request(route, { cookie, data: draft });
    assert.equal(unplaced.status, 201);
    assert.equal(Object.hasOwn(unplaced.body, 'roomId'), false);
    const placed = await app.request(route, { cookie, data: { ...draft, roomId: 'encounter', status: 'published' } });
    assert.equal(placed.status, 201);
    assert.equal(placed.body.roomId, 'encounter');
    assert.equal(placed.body.status, 'private-draft');
    assert.equal((await app.request(route + '/' + placed.body.id, { cookie: other })).status, 404);
    assert.deepEqual((await app.request(route, { cookie: other })).body, []);

    const revised = await app.request('/api/records/artwork/' + art.body.id, {
      cookie, data: { title: 'Later study', strokes: [], baseVersion: 1 }
    });
    assert.equal(revised.status, 200);
    const { body: collection } = await app.request(route, { cookie });
    const placement = collection.find(entry => entry.roomId === 'encounter');
    assert.equal(placement.id, placed.body.id);
    assert.equal(placement.artworkVersion, 1);
    const artwork = await app.request(`/api/records/artwork/${placement.artworkId}?version=${placement.artworkVersion}`, { cookie });
    assert.deepEqual(artwork.body.strokes, drawing);
    assert.equal((await app.request(route)).status, 401);
  } finally {
    await app.stop();
  }
});

test('readiness reveals no data and local work cannot advance to release or dispatch', async () => {
  const app = await start(':memory:');
  try {
    const health = await app.request('/healthz');
    assert.equal(health.status, 200);
    assert.equal(health.headers.get('cache-control'), 'no-store');
    assert.deepEqual(health.body, { status: 'ready' });

    const session = await app.request('/api/session', { data: { key: new Workspace(app.kernel).issueKey('Qualification member') } });
    const cookie = session.headers.get('set-cookie').split(';')[0];
    const created = await app.request('/api/requests', {
      cookie, data: { type: 'creative', original: 'Qualification study', restrictions: 'Private' }
    });
    assert.equal(created.status, 201);
    const route = '/api/requests/' + created.body.id;
    const decision = await app.request(route + '/decision', { cookie, data: {} });
    assert.equal(decision.body.status, 'held-for-review');
    for (const path of [route + '/dispatch', '/api/exhibition-001/publish', '/api/commerce/pay-live']) {
      const response = await app.request(path, { cookie, data: {} });
      assert.equal(response.status, path.startsWith('/api/commerce') ? 403 : 404);
    }
    assert.deepEqual((await app.request(route, { cookie })).body.events.map(event => event.kind), [
      'input.registered', 'decision.proposed'
    ]);
    await app.request('/api/logout', { cookie, data: {} });
    assert.equal((await app.request('/api/requests', { cookie, data: { type: 'creative', original: 'After sign-out', restrictions: 'Private' } })).status, 401);
  } finally {
    await app.stop();
  }
});

test('private rights evidence links exact artwork and source revisions without granting publication', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-rights-'));
  const live = join(dir, 'live.sqlite');
  const backup = join(dir, 'backup.sqlite');
  const app = await start(live);
  let restored;
  try {
    const workspace = new Workspace(app.kernel);
    const signIn = async name => {
      const session = await app.request('/api/session', { data: { key: workspace.issueKey(name) } });
      assert.equal(session.status, 201);
      return session.headers.get('set-cookie').split(';')[0];
    };
    const cookie = await signIn('Rights fixture owner');
    const other = await signIn('Unrelated member');
    const routes = '/api/records/';
    const save = (kind, data) => app.request(routes + kind, { cookie, data });
    const art = (await save('artwork', { title: 'Synthetic artwork', strokes: drawing })).body;
    const archiveInput = {
      artifactKind: 'artwork', artifactId: art.id, artifactVersion: 1,
      classification: 'working', attribution: 'Reported maker', source: 'Local test source'
    };
    const archive = (await save('archive', archiveInput)).body;
    const sourceInput = {
      title: 'Synthetic source', classification: 'located', attribution: 'Reported maker',
      source: 'Local test fixture', notes: 'Synthetic document, no grant of rights.'
    };
    const source = (await save('recovery', sourceInput)).body;
    const collection = routes + 'rights-evidence';
    const reported = {
      archiveId: archive.id, archiveVersion: 1, recoveryId: source.id, recoveryVersion: 1,
      rightsPosition: 'permission-reported', documentRef: 'Demo notice 001', reportedHolder: 'Reported maker',
      scope: 'Reported permission covers a private test. Public use not established.',
      sha256: 'supplied digest is not accepted', release: 'public'
    };
    assert.equal((await app.request(collection)).status, 401);
    assert.equal((await app.request(collection, { data: reported, cookie: other })).status, 404);
    assert.equal((await app.request(collection, { data: reported, cookie })).status, 409);
    const bytes = Buffer.from('Synthetic rights-and-source fixture');
    const upload = await fetch(app.url + '/api/recovery/' + source.id + '/original', {
      method: 'POST', headers: { Cookie: cookie, 'Content-Type': 'application/octet-stream', 'JAS-Source-Name': 'synthetic-info.txt' },
      body: bytes
    });
    assert.equal(upload.status, 201);
    assert.equal((await app.request(collection, { cookie, data: { ...reported, documentRef: '' } })).status, 400);
    const saved = await app.request(collection, { cookie, data: reported });
    assert.equal(saved.status, 201);
    assert.equal(saved.body.artifactVersion, 1);
    assert.equal(saved.body.sha256, createHash('sha256').update(bytes).digest('hex'));
    assert.equal(saved.body.verification, 'unverified');
    assert.equal(saved.body.rights, 'unverified');
    assert.equal(saved.body.release, 'not-authorized');
    const detail = collection + '/' + saved.body.id;
    assert.equal((await app.request(detail, { cookie: other })).status, 404);
    assert.deepEqual((await app.request(collection, { cookie: other })).body, []);

    const revisedArchive = await save('archive/' + archive.id, { ...archiveInput, baseVersion: 1, source: 'Later archive note' });
    assert.equal(revisedArchive.body.version, 2);
    const revisedSource = await save('recovery/' + source.id, { ...sourceInput, baseVersion: 1, title: 'Corrected source label' });
    assert.equal(revisedSource.body.version, 2);
    const correction = {
      ...reported, baseVersion: 1, archiveVersion: 2, recoveryVersion: 2, rightsPosition: 'restriction-reported',
      documentRef: 'Demo revision 002', scope: 'Reported restriction; no distribution.'
    };
    const amended = await app.request(detail, { cookie, data: correction });
    assert.equal(amended.status, 200);
    assert.equal(amended.body.version, 2);
    assert.equal(amended.body.archiveVersion, 1);
    assert.equal(amended.body.recoveryVersion, 2);
    assert.equal(amended.body.release, 'not-authorized');
    assert.equal((await app.request(detail, { cookie, data: correction })).status, 409);
    const prior = (await app.request(detail + '?version=1', { cookie })).body;
    assert.deepEqual(prior, saved.body);

    const revisedArt = await save('artwork/' + art.id, { title: 'Next artwork revision', strokes: [], baseVersion: 1 });
    assert.equal(revisedArt.body.version, 2);
    for (const version of [1, 2]) {
      const draft = await save('exhibition', { title: 'Draft artwork ' + version, label: 'Private label',
        artworkId: art.id, artworkVersion: version, roomId: 'encounter' });
      assert.equal(draft.status, 201);
    }
    const inventoryPath = '/api/exhibition-001/review';
    assert.equal((await app.request(inventoryPath)).status, 401);
    const inventory = await app.request(inventoryPath, { cookie });
    assert.equal(inventory.body.release, 'not-authorized');
    assert.equal(inventory.body.rooms.length, 7);
    const placements = inventory.body.rooms.find(room => room.id === 'encounter').drafts;
    assert.deepEqual(placements.map(item => [item.artworkVersion, item.rightsEvidenceCount, item.rights]), [
      [2, 0, 'unverified'], [1, 1, 'unverified']
    ]);
    assert.ok((await app.request(inventoryPath, { cookie: other })).body.rooms.every(room => !room.drafts.length));

    const publicArchive = await fetch(app.url + '/archive');
    assert.equal(publicArchive.status, 200);
    assert.doesNotMatch(await publicArchive.text(), /Demo revision 002|Synthetic artwork|Reported maker/);
    snapshot(live, backup);
    restored = await start(backup);
    const state = await restored.request(detail, { cookie });
    assert.equal(state.headers.get('cache-control'), 'no-store');
    assert.deepEqual(state.body, amended.body);
    assert.deepEqual((await restored.request(detail + '?version=1', { cookie })).body, prior);
  } finally {
    await restored?.stop();
    await app.stop();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('local workforce rehearsal enforces grants and dependencies and restores attributed evidence', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-rehearsal-'));
  const live = join(dir, 'live.sqlite');
  const backup = join(dir, 'backup.sqlite');
  const app = await start(live, false, { workforceRehearsal: true });
  let restored;
  try {
    const workspace = new Workspace(app.kernel);
    const workforce = new WorkforceRehearsal(workspace);
    async function member(name) {
      const session = await app.request('/api/session', { data: { key: workspace.issueKey(name) } });
      assert.equal(session.status, 201);
      const cookie = session.headers.get('set-cookie').split(';')[0];
      const account = workspace.account(cookie.split('=')[1]);
      return { id: account.id, cookie };
    }
    const coord = await member('Rehearsal coordinator');
    const worker = await member('Rehearsal creative');
    const unrelated = await member('Unrelated member');
    const otherRole = await member('ICV research operator');
    workforce.setGrant('Rehearsal coordinator', 'coordinator', true);
    workforce.setGrant('Rehearsal coordinator', 'ICV-CREATIVE', true);
    workforce.setGrant('Rehearsal creative', 'ICV-CREATIVE', true);
    workforce.setGrant('ICV research operator', 'ICV-RESEARCH', true);
    const get = (path, actor) => app.request(path, { cookie: actor.cookie });
    const post = (path, actor, data) => app.request(path, { cookie: actor.cookie, data });
    const task = (await post('/api/requests', coord, {
      type: 'creative', original: 'Restricted original input. Do not share the full request.', restrictions: 'Local rehearsal only.'
    })).body;
    const requestPath = '/api/requests/' + task.id;
    assert.equal((await post(requestPath + '/decision', coord, {})).body.status, 'held-for-review');
    const proposal = {
      responsible: 'ICV-CREATIVE', deliverable: 'Prepare a draft value study', acceptance: 'Show contrast',
      evidence: 'Saved artwork revision', boundaries: 'Private workspace only'
    };
    const parent = (await post(requestPath + '/work', coord, proposal)).body;
    const child = (await post(requestPath + '/work', coord, { ...proposal, deliverable: 'Review the related study', dependencies: [parent.id] })).body;
    const parentPath = '/api/workforce/proposals/' + parent.id;
    const childPath = '/api/workforce/proposals/' + child.id;
    assert.deepEqual((await get(parentPath, coord)).body.assignees.map(item => item.id), [worker.id]);
    assert.equal((await get(parentPath, worker)).status, 404);
    assert.equal((await post(parentPath, coord, { assignee: coord.id })).status, 403);
    assert.equal((await post(parentPath, coord, { assignee: otherRole.id })).status, 403);
    assert.equal((await post(childPath, coord, { assignee: worker.id })).status, 409);
    const assigned = await post(parentPath, coord, { assignee: worker.id });
    assert.equal(assigned.status, 201);
    assert.equal((await post(parentPath, coord, { assignee: worker.id })).status, 409);

    const queue = '/api/workforce';
    const path = queue + '/assignments/' + assigned.body.id;
    const workerView = await get(queue, worker);
    assert.equal(workerView.body.assignments[0].restrictions, 'Local rehearsal only.');
    assert.doesNotMatch(JSON.stringify(workerView.body), /Restricted original input/);
    assert.deepEqual((await get(queue, unrelated)).body.assignments, []);
    assert.equal((await post(path, unrelated, { action: 'accept' })).status, 404);
    assert.equal((await post(path, worker, { action: 'submit' })).status, 409);
    assert.equal((await post(path, worker, { action: 'accept' })).body.state, 'accepted');
    const artifact = (await post('/api/records/artwork', worker, { title: 'Worker study revision one', strokes: drawing })).body;
    const changed = await post('/api/records/artwork/' + artifact.id, worker, { title: 'Revision two', strokes: [], baseVersion: 1 });
    assert.equal(changed.status, 200);
    assert.equal((await get('/api/records/artwork/' + artifact.id, coord)).status, 404);
    const evidence = { action: 'submit', kind: 'artwork', recordId: artifact.id, revision: 1, note: 'Contrast rehearsal evidence.' };
    assert.deepEqual((await get('/api/institution/overview', worker)).body.operation.rehearsal.states, { accepted: 1 });
    workforce.setGrant('Rehearsal creative', 'ICV-CREATIVE', false);
    assert.deepEqual((await get('/api/institution/overview', worker)).body.operation.rehearsal.states, {});
    assert.deepEqual((await get(queue, worker)).body.assignments, []);
    assert.equal((await post(path, worker, evidence)).status, 403);
    workforce.setGrant('Rehearsal creative', 'ICV-CREATIVE', true);
    assert.equal((await post(path, worker, evidence)).body.state, 'evidence-submitted');
    assert.equal((await get('/api/institution/overview', coord)).body.operation.rehearsal.states['evidence-submitted'], 1);
    assert.equal((await post(path, worker, { action: 'review', note: 'Self review' })).status, 409);
    assert.equal((await post(path, coord, { action: 'return', note: 'Explain the contrast.' })).body.state, 'changes-requested');
    assert.equal((await post(path, worker, { ...evidence, note: 'Light and dark values are distinct.' })).body.state, 'evidence-submitted');
    assert.equal((await post(path, coord, { action: 'review', note: 'Revision reference and note checked.' })).body.state, 'reviewed');
    const reviewed = (await get(queue, coord)).body.assignments[0];
    assert.deepEqual(reviewed.history.map(event => event.state), ['assigned', 'accepted', 'evidence-submitted', 'changes-requested', 'evidence-submitted', 'reviewed']);
    assert.equal(reviewed.history[4].actorName, 'Rehearsal creative');
    assert.deepEqual(reviewed.history[4].details.evidence, {
      kind: 'artwork', id: artifact.id, revision: 1, title: 'Worker study revision one'
    });
    assert.equal(reviewed.history[5].actorName, 'Rehearsal coordinator');
    assert.equal((await post(requestPath + '/dispatch', coord, {})).status, 404);
    assert.ok((await get(requestPath, coord)).body.events.filter(event => event.kind === 'work.proposed')
      .every(event => event.payload.status === 'held-for-review'));

    const later = await post(childPath, coord, { assignee: worker.id });
    assert.equal(later.status, 201);
    assert.equal((await post(queue + '/assignments/' + later.body.id, coord, { action: 'cancel', note: 'Rehearse reassignment.' })).body.state, 'cancelled');
    assert.equal((await post(childPath, coord, { assignee: worker.id })).status, 201);

    snapshot(live, backup);
    restored = await start(backup, false, { workforceRehearsal: true });
    const restoredQueue = await restored.request(queue, { cookie: coord.cookie });
    assert.equal(restoredQueue.headers.get('cache-control'), 'no-store');
    assert.deepEqual(restoredQueue.body.assignments.find(item => item.id === reviewed.id), reviewed);
    const originalOverview = (await get('/api/institution/overview', coord)).body;
    const restoredOverview = (await restored.request('/api/institution/overview', { cookie: coord.cookie })).body;
    delete originalOverview.generatedAt;
    delete restoredOverview.generatedAt;
    assert.deepEqual(restoredOverview, originalOverview);
    assert.throws(() => restored.kernel.db.exec('DELETE FROM rehearsal_events'), /immutable/);
  } finally {
    await restored?.stop();
    await app.stop();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('workforce is off by default even for a named local coordinator', async () => {
  const app = await start(':memory:');
  try {
    const workspace = new Workspace(app.kernel);
    const key = workspace.issueKey('Local coordinator');
    new WorkforceRehearsal(workspace).setGrant('Local coordinator', 'coordinator', true);
    const session = await app.request('/api/session', { data: { key } });
    const cookie = session.headers.get('set-cookie').split(';')[0];
    assert.equal((await app.request('/api/workforce')).status, 401);
    assert.deepEqual((await app.request('/api/workforce', { cookie })).body, { enabled: false });
    assert.equal((await app.request('/api/workforce/proposals/00000000-0000-0000-0000-000000000000', {
      cookie, data: { assignee: 'Local coordinator' }
    })).status, 403);
  } finally {
    await app.stop();
  }
});

test('organizational intake and publication handoff preserve exact evidence through private BEEMAX review and restore', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-institutional-'));
  const live = join(dir, 'live.sqlite');
  const backup = join(dir, 'backup.sqlite');
  const app = await start(live, false, { workforceRehearsal: true });
  let restored;
  try {
    const workspace = new Workspace(app.kernel);
    const workforce = new WorkforceRehearsal(workspace);
    async function actor(name) {
      const session = await app.request('/api/session', { data: { key: workspace.issueKey(name) } });
      assert.equal(session.status, 201);
      const cookie = session.headers.get('set-cookie').split(';')[0];
      return { cookie, id: workspace.account(cookie.split('=')[1]).id };
    }
    const author = await actor('Editorial fixture coordinator');
    const editor = await actor('Editorial fixture operator');
    workforce.setGrant('Editorial fixture coordinator', 'coordinator', true);
    workforce.setGrant('Editorial fixture operator', 'ICV-PUBLISHING', true);
    const get = (route, person, service = app) => service.request(route, { cookie: person.cookie });
    const post = (route, person, data, service = app) => service.request(route, { cookie: person.cookie, data });
    const records = '/api/records/';
    const org = records + 'org-source';
    const publications = records + 'publication';
    const recovered = await post(records + 'recovery', author, {
      title: 'Synthetic institutional source', classification: 'working',
      attribution: 'Fixture only', source: 'Local test fixture', notes: 'Not a canonical mapping.'
    });
    assert.equal(recovered.status, 201);
    const source = recovered.body;
    const orgPayload = {
      recordKey: 'JAS-ORG-004', recoveryId: source.id, recoveryVersion: 1, reportedEdition: 'Synthetic edition 1',
      provenance: 'Synthetic local source material', comparisonNote: 'Authority requires original documents.',
      authority: 'approved', mappingStatus: 'reconciled', sha256: 'client digest'
    };
    assert.equal((await post(org, author, { ...orgPayload, recordKey: 'JAS-ORG-011' })).status, 400);
    assert.equal((await post(org, author, orgPayload)).status, 409);
    const bytes = Buffer.from('Synthetic JAS-ORG test fixture: no canonical decisions.');
    const upload = await fetch(app.url + '/api/recovery/' + source.id + '/original', {
      method: 'POST', headers: { Cookie: author.cookie, 'Content-Type': 'application/octet-stream', 'JAS-Source-Name': 'fixture.txt' },
      body: bytes
    });
    assert.equal(upload.status, 201);
    assert.equal((await post(org, editor, orgPayload)).status, 404);
    const admitted = await post(org, author, orgPayload);
    assert.equal(admitted.status, 201);
    assert.equal(admitted.body.sha256, createHash('sha256').update(bytes).digest('hex'));
    assert.equal(admitted.body.authority, 'unverified');
    assert.equal(admitted.body.mappingStatus, 'unreconciled');
    const corrected = await post(org + '/' + admitted.body.id, author, {
      ...orgPayload, baseVersion: 1, recordKey: 'JAS-ORG-010', reportedEdition: 'Corrected report'
    });
    assert.equal(corrected.status, 200);
    assert.equal(corrected.body.recordKey, 'JAS-ORG-004');
    assert.equal(corrected.body.recoveryId, admitted.body.recoveryId);
    assert.equal(corrected.body.recoveryVersion, admitted.body.recoveryVersion);
    assert.equal(corrected.body.sha256, admitted.body.sha256);
    assert.deepEqual((await get(org + '/' + admitted.body.id + '?version=1', author)).body, admitted.body);
    assert.equal((await get(org + '/' + admitted.body.id, editor)).status, 404);

    async function makeDraft(person, title) {
      const research = await post(records + 'research', person, {
        title: 'Synthetic research source', citation: 'Local test worksheet',
        classification: 'interpretation', notes: 'Distinguish inference from observed source.'
      });
      assert.equal(research.status, 201);
      const archive = await post(records + 'archive', person, {
        artifactKind: 'research', artifactId: research.body.id, artifactVersion: 1,
        classification: 'working', attribution: 'Synthetic researcher', source: 'Local test fixture'
      });
      assert.equal(archive.status, 201);
      const payload = {
        title, format: 'essay', synopsis: 'Private synopsis only.', archiveId: archive.body.id, archiveVersion: 1,
        rights: 'approved', release: 'published'
      };
      const saved = await post(publications, person, payload);
      assert.equal(saved.status, 201);
      return { payload, ...saved };
    }

    const draft = await makeDraft(author, 'Private essay fixture');
    assert.equal(draft.body.release, 'not-authorized');
    assert.equal(draft.body.rights, 'unverified');
    assert.equal((await post(publications, editor, draft.payload)).status, 404);
    const endpoint = '/api/editorial-review/' + draft.body.id;
    assert.equal((await post(endpoint, editor, { revision: 1 })).status, 404);
    assert.equal((await post(endpoint, author, {})).status, 400);
    const requests = await Promise.all([post(endpoint, author, { revision: 1 }), post(endpoint, author, { revision: 1 })]);
    assert.deepEqual(requests.map(entry => entry.status).sort(), [200, 201]);
    const requestId = requests[0].body.id;
    assert.ok(requests.every(entry => entry.body.id === requestId));
    const requestPath = '/api/requests/' + requestId;
    assert.equal((await get(requestPath, editor)).status, 404);
    const request = (await get(requestPath, author)).body;
    assert.match(request.original, /Private essay fixture.*publication revision 1/);
    assert.doesNotMatch(JSON.stringify(request), /Private synopsis only/);
    assert.deepEqual(request.events.map(event => event.kind), ['input.registered', 'editorial.review-requested']);
    assert.equal((await post(requestPath + '/decision', author, {})).body.status, 'held-for-review');
    const work = await post(requestPath + '/work', author, {
      responsible: 'ICV-PUBLISHING', deliverable: 'Rehearse editorial handoff',
      acceptance: 'Attach one saved editorial response',
      evidence: 'Exact private publication draft revision', boundaries: 'Local rehearsal only'
    });
    assert.equal(work.status, 201);
    const assigned = await post('/api/workforce/proposals/' + work.body.id, author, { assignee: editor.id });
    assert.equal(assigned.status, 201);
    const assignment = '/api/workforce/assignments/' + assigned.body.id;
    const responseDraft = await makeDraft(editor, 'Synthetic editorial response');
    assert.equal((await post(assignment, editor, { action: 'accept' })).body.state, 'accepted');
    assert.equal((await post(assignment, editor, {
      action: 'submit', kind: 'publication', recordId: responseDraft.body.id, revision: 1, note: 'Local editorial response reference.'
    })).body.state, 'evidence-submitted');
    assert.equal((await post(assignment, author, { action: 'review', note: 'Exact response revision checked.' })).body.state, 'reviewed');
    const history = (await get('/api/workforce', author)).body.assignments[0].history;
    assert.equal(history[2].actorName, 'Editorial fixture operator');
    assert.deepEqual(history[2].details.evidence, {
      kind: 'publication', id: responseDraft.body.id, revision: 1, title: 'Synthetic editorial response'
    });
    assert.equal((await get(publications + '/' + responseDraft.body.id, author)).status, 404);

    const revised = await post(publications + '/' + draft.body.id, author, { ...draft.payload, title: 'Revised title', baseVersion: 1 });
    assert.equal(revised.body.version, 2);
    const updatedReview = await post(endpoint, author, { revision: 2 });
    assert.equal(updatedReview.status, 201);
    assert.notEqual(updatedReview.body.id, requestId);
    assert.equal((await post(endpoint, author, { revision: 1 })).body.id, requestId);
    const earlierDraft = (await get(publications + '/' + draft.body.id + '?version=1', author)).body;
    assert.equal(earlierDraft.title, 'Private essay fixture');
    assert.equal(earlierDraft.archiveId, draft.body.archiveId);
    assert.equal(earlierDraft.archiveVersion, draft.body.archiveVersion);
    const publicPage = await fetch(app.url + '/publishing');
    assert.equal(publicPage.status, 200);
    assert.doesNotMatch(await publicPage.text(), /Private essay fixture|Revised title|Synthetic editorial response/);

    snapshot(live, backup);
    verifySnapshot(backup);
    restored = await start(backup, false, { workforceRehearsal: true });
    assert.equal((await post(endpoint, author, { revision: 1 }, restored)).body.id, requestId);
    assert.deepEqual((await get(org + '/' + admitted.body.id + '?version=1', author, restored)).body, admitted.body);
    assert.deepEqual((await get('/api/workforce', author, restored)).body.assignments[0].history, history);
  } finally {
    await restored?.stop();
    await app.stop();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('institution overview aggregates only the current account and updates without counting revisions twice', async () => {
  const app = await start(':memory:');
  try {
    const workspace = new Workspace(app.kernel);
    async function signin(name) {
      const response = await app.request('/api/session', { data: { key: workspace.issueKey(name) } });
      return response.headers.get('set-cookie').split(';')[0];
    }
    const owner = await signin('Overview account');
    const other = await signin('Other account');
    const endpoint = '/api/institution/overview';
    assert.equal((await app.request(endpoint)).status, 401);
    const post = (url, cookie, data) => app.request(url, { cookie, data });
    const art = await post('/api/records/artwork', owner, { title: 'Private study', strokes: drawing });
    assert.equal(art.status, 201);
    assert.equal((await post('/api/records/artwork/' + art.body.id, owner, { title: 'Changed study', strokes: [], baseVersion: 1 })).status, 200);
    assert.equal((await post('/api/records/research', owner, { title: 'Private research', classification: 'interpretation', citation: 'Notebook', notes: 'Private interpretation' })).status, 201);
    const request = await post('/api/requests', owner, { type: 'project', original: 'Private request text', restrictions: 'Private' });
    assert.equal(request.status, 201);
    const before = await app.request(endpoint, { cookie: owner });
    assert.equal(before.headers.get('cache-control'), 'no-store');
    assert.equal(before.body.scope, 'account');
    assert.deepEqual(before.body.generation, { artworks: 1, research: 1, publicationDrafts: 0, exhibitionDrafts: 0 });
    assert.equal(before.body.operation.requests, 1);
    assert.equal(before.body.operation.awaitingDecision, 1);
    assert.equal(before.body.operation.heldProposals, 0);
    assert.deepEqual(before.body.operation.rehearsal, { enabled: false });
    assert.doesNotMatch(JSON.stringify(before.body), /Private request text|Private study|Private interpretation/);

    const path = '/api/requests/' + request.body.id;
    assert.equal((await post(path + '/decision', owner, {})).status, 201);
    assert.equal((await post(path + '/work', owner, {
      responsible: 'ICV-RESEARCH', deliverable: 'Private package', acceptance: 'Reviewed', evidence: 'Source', boundaries: 'Private'
    })).status, 201);
    const after = (await app.request(endpoint, { cookie: owner })).body;
    assert.equal(after.operation.requests, 1);
    assert.equal(after.operation.awaitingDecision, 0);
    assert.equal(after.operation.heldProposals, 1);
    const isolated = (await app.request(endpoint, { cookie: other })).body;
    assert.equal(isolated.operation.requests, 0);
    assert.equal(isolated.generation.artworks, 0);
    assert.equal(isolated.generation.research, 0);
    assert.equal(isolated.operation.heldProposals, 0);
    assert.deepEqual(isolated.infrastructure, {
      archiveEntries: 0, rightsReports: 0, recoveryRecords: 0, orgSourceSubmissions: 0, orgRecordsWithSubmissions: 0, qualificationDrafts: 0
    });
    assert.equal((await post('/api/logout', owner, {})).status, 200);
    assert.equal((await app.request(endpoint, { cookie: owner })).status, 401);
  } finally {
    await app.stop();
  }
});

test('institution overview counts only the latest 100 visible local rehearsals and honors operator revocation', async () => {
  const app = await start(':memory:', false, { workforceRehearsal: true });
  try {
    const workspace = new Workspace(app.kernel);
    const workforce = new WorkforceRehearsal(workspace);
    async function member(name) {
      const response = await app.request('/api/session', { data: { key: workspace.issueKey(name) } });
      const cookie = response.headers.get('set-cookie').split(';')[0];
      return { cookie, id: workspace.account(cookie.split('=')[1]).id };
    }
    const coordinator = await member('Synthetic overview coordinator');
    const operator = await member('Synthetic overview operator');
    const other = await member('Synthetic unrelated account');
    workforce.setGrant('Synthetic overview coordinator', 'coordinator', true);
    workforce.setGrant('Synthetic overview operator', 'ICV-CREATIVE', true);
    let requestId;
    for (let index = 0; index < 101; index++) {
      if (index % 40 === 0) {
        requestId = app.kernel.registerInput({ source: 'Synthetic coordinator', type: 'creative',
          original: 'Private synthetic request', restrictions: 'Local rehearsal only' }, coordinator.id).id;
        app.kernel.prepareDecision(requestId);
      }
      const proposal = app.kernel.proposeWork(requestId, { responsible: 'ICV-CREATIVE', deliverable: `Private study ${index}`,
        acceptance: 'Review', evidence: 'Private source', boundaries: 'No release' });
      const assignment = workforce.assign(coordinator.id, proposal.id, { assignee: operator.id });
      if (index === 0) workforce.advance(operator.id, assignment.id, { action: 'accept' });
    }
    const overview = async actor => app.request('/api/institution/overview', { cookie: actor.cookie });
    const coordinatorView = await overview(coordinator);
    const expected = { enabled: true, shown: 100, limit: 100, states: { assigned: 100 } };
    assert.deepEqual(coordinatorView.body.operation.rehearsal, expected);
    assert.equal(coordinatorView.headers.get('cache-control'), 'no-store');
    assert.doesNotMatch(JSON.stringify(coordinatorView.body), /Private synthetic request|Private study|Private source/);
    assert.deepEqual((await overview(operator)).body.operation.rehearsal, expected);
    assert.deepEqual((await overview(other)).body.operation.rehearsal, { enabled: true, shown: 0, limit: 100, states: {} });
    workforce.setGrant('Synthetic overview operator', 'ICV-CREATIVE', false);
    assert.deepEqual((await overview(operator)).body.operation.rehearsal, { enabled: true, shown: 0, limit: 100, states: {} });
  } finally {
    await app.stop();
  }
});

test('private artistic review preserves nine weighted scores, pinned artwork and corrections without granting release', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-art-review-'));
  const db = join(dir, 'live.sqlite'), backup = join(dir, 'backup.sqlite');
  const app = await start(db);
  let restored;
  try {
    const workspace = new Workspace(app.kernel);
    const login = async name => {
      const response = await app.request('/api/session', { data: { key: workspace.issueKey(name) } });
      return response.headers.get('set-cookie').split(';')[0];
    };
    const owner = await login('Reviewer'), other = await login('Other reviewer');
    const post = (url, data, cookie = owner) => app.request(url, { cookie, data });
    const get = (url, cookie = owner) => app.request(url, { cookie });
    const dimensions = (await get('/api/programme')).body.qualityDimensions;
    assert.deepEqual(dimensions.map(item => item.weight), [15, 15, 10, 10, 10, 15, 10, 10, 5]);
    assert.equal(dimensions.reduce((sum, item) => sum + item.weight, 0), 100);
    const artwork = (await post('/api/records/artwork', { title: 'Synthetic private artwork', strokes: drawing })).body;
    const scores = Object.fromEntries(dimensions.map(item => [item.id, item.weight]));
    const input = { artworkId: artwork.id, artworkVersion: 1, scores, notes: 'Private evidence for the study.',
      qualification: 'Q5', release: 'public', total: 999, reviewer: 'Forged' };
    const path = '/api/records/art-review';
    assert.equal((await app.request(path)).status, 401);
    assert.equal((await post(path, input, other)).status, 404);
    assert.equal((await post(path, { ...input, scores: { ...scores, integrity: 16 } })).status, 400);
    assert.equal((await post(path, { ...input, scores: { ...scores, identity: 1.5 } })).status, 400);
    assert.equal((await post(path, { ...input, scores: { ...scores, extra: 1 } })).status, 400);
    const created = await post(path, input);
    assert.equal(created.status, 201);
    assert.equal(created.body.reviewer, 'Reviewer');
    assert.equal(created.body.total, 100);
    assert.equal(created.body.qualification, 'unverified');
    assert.equal(created.body.release, 'not-authorized');
    assert.equal((await get(path + '/' + created.body.id, other)).status, 404);
    assert.deepEqual((await get(path, other)).body, []);
    assert.equal((await post('/api/records/artwork/' + artwork.id, { title: 'Artwork version two', strokes: [], baseVersion: 1 })).status, 200);
    const corrected = await post(path + '/' + created.body.id, {
      ...input, artworkVersion: 2, baseVersion: 1, notes: 'Corrected evaluation.', scores: { ...scores, material: 7 }
    });
    assert.equal(corrected.body.artworkVersion, 1);
    assert.equal(corrected.body.total, 97);
    assert.equal(corrected.body.version, 2);
    assert.equal((await post(path + '/' + created.body.id, { ...input, baseVersion: 1 })).status, 409);
    assert.deepEqual((await get(path + '/' + created.body.id + '?version=1')).body, created.body);
    snapshot(db, backup);
    verifySnapshot(backup);
    restored = await start(backup);
    const recovered = await restored.request(path + '/' + created.body.id, { cookie: owner });
    assert.equal(recovered.headers.get('cache-control'), 'no-store');
    assert.deepEqual(recovered.body, corrected.body);
    assert.deepEqual((await restored.request(path + '/' + created.body.id + '?version=1', { cookie: owner })).body, created.body);
    assert.equal((await restored.request(path + '/' + created.body.id, { cookie: other })).status, 404);
  } finally {
    await restored?.stop();
    await app.stop();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('interrupted rehearsal retains history and dependent work waits for reviewed evidence after restoration', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-interrupted-'));
  const db = join(dir, 'live.sqlite'), backup = join(dir, 'backup.sqlite'), secondBackup = join(dir, 'second-backup.sqlite');
  const app = await start(db, false, { workforceRehearsal: true });
  let restored, finalRestore;
  try {
    const workspace = new Workspace(app.kernel);
    const workforce = new WorkforceRehearsal(workspace);
    const member = async name => {
      const session = await app.request('/api/session', { data: { key: workspace.issueKey(name) } });
      const cookie = session.headers.get('set-cookie').split(';')[0];
      return { id: workspace.account(cookie.split('=')[1]).id, cookie };
    };
    const coordinator = await member('Interruption coordinator'), worker = await member('Interruption operator');
    const other = await member('Other operator');
    workforce.setGrant('Interruption coordinator', 'coordinator', true);
    workforce.setGrant('Interruption operator', 'ICV-CREATIVE', true);
    const post = (url, actor, data, server = app) => server.request(url, { cookie: actor.cookie, data });
    const get = (url, actor, server = app) => server.request(url, { cookie: actor.cookie });
    const request = (await post('/api/requests', coordinator, { type: 'creative', original: 'Private fixture', restrictions: 'Local' })).body;
    const requestPath = '/api/requests/' + request.id;
    await post(requestPath + '/decision', coordinator, {});
    const proposal = { responsible: 'ICV-CREATIVE', deliverable: 'Study', acceptance: 'Saved', evidence: 'Revision', boundaries: 'Private' };
    const first = (await post(requestPath + '/work', coordinator, proposal)).body;
    const next = (await post(requestPath + '/work', coordinator, { ...proposal, deliverable: 'Dependent study', dependencies: [first.id] })).body;
    const firstPath = '/api/workforce/proposals/' + first.id, nextPath = '/api/workforce/proposals/' + next.id;
    const assignment = (await post(firstPath, coordinator, { assignee: worker.id })).body;
    const route = '/api/workforce/assignments/' + assignment.id;
    assert.equal((await post(route, worker, { action: 'accept' })).body.state, 'accepted');
    assert.equal((await post(route, other, { action: 'block', note: 'Hidden' })).status, 404);
    assert.equal((await post(route, worker, { action: 'block', note: 'Reference temporarily unavailable.' })).body.state, 'blocked');
    assert.equal((await get('/api/institution/overview', coordinator)).body.operation.rehearsal.states.blocked, 1);
    assert.equal((await post(nextPath, coordinator, { assignee: worker.id })).status, 409);
    assert.equal((await post(route, worker, { action: 'submit' })).status, 409);
    assert.equal((await post(route, worker, { action: 'resume', note: 'Self-resume' })).status, 409);
    assert.equal((await post(firstPath, coordinator, { assignee: worker.id })).status, 409);
    snapshot(db, backup);
    restored = await start(backup, false, { workforceRehearsal: true });
    assert.equal((await get('/api/workforce', coordinator, restored)).body.assignments[0].state, 'blocked');
    assert.equal((await post(route, coordinator, { action: 'resume', note: 'Reference restored.' }, restored)).body.state, 'accepted');
    const artwork = await post('/api/records/artwork', worker, { title: 'Recovered study', strokes: drawing }, restored);
    const submission = { action: 'submit', kind: 'artwork', recordId: artwork.body.id, revision: 1, note: 'Evidence after recovery' };
    assert.equal((await post(route, worker, submission, restored)).body.state, 'evidence-submitted');
    assert.equal((await post(route, coordinator, { action: 'return', note: 'Please clarify the study.' }, restored)).body.state, 'changes-requested');
    assert.equal((await post(route, worker, { action: 'block', note: '' }, restored)).status, 400);
    assert.equal((await post(route, worker, { action: 'block', note: 'Materials unavailable.' }, restored)).body.state, 'blocked');
    assert.equal((await post(nextPath, coordinator, { assignee: worker.id }, restored)).status, 409);
    assert.equal((await post(route, coordinator, { action: 'review', note: 'Premature review' }, restored)).status, 409);
    snapshot(backup, secondBackup);
    verifySnapshot(secondBackup);
    finalRestore = await start(secondBackup, false, { workforceRehearsal: true });
    const held = (await get('/api/workforce', coordinator, finalRestore)).body.assignments.find(item => item.id === assignment.id);
    assert.equal(held.state, 'blocked');
    assert.equal(held.history[4].details.evidence.id, artwork.body.id);
    assert.equal(held.history[4].details.note, 'Evidence after recovery');
    assert.equal(held.history[6].details.note, 'Materials unavailable.');
    assert.equal((await post(route, coordinator, { action: 'resume', note: 'Materials restored.' }, finalRestore)).body.state, 'changes-requested');
    assert.equal((await post(nextPath, coordinator, { assignee: worker.id }, finalRestore)).status, 409);
    assert.equal((await post(route, worker, { ...submission, note: 'Clarified evidence.' }, finalRestore)).body.state, 'evidence-submitted');
    assert.equal((await post(route, coordinator, { action: 'review', note: 'Reference checked.' }, finalRestore)).body.state, 'reviewed');
    assert.equal((await post(nextPath, coordinator, { assignee: worker.id }, finalRestore)).status, 201);
    const result = (await get('/api/workforce', coordinator, finalRestore)).body.assignments.find(item => item.id === assignment.id);
    assert.deepEqual(result.history.map(event => event.state), ['assigned', 'accepted', 'blocked', 'accepted', 'evidence-submitted',
      'changes-requested', 'blocked', 'changes-requested', 'evidence-submitted', 'reviewed']);
    assert.equal(result.history[2].actorName, 'Interruption operator');
    assert.equal(result.history[3].details.resumed, true);
    assert.equal(result.history[6].actorName, 'Interruption operator');
    assert.equal(result.history[7].actorName, 'Interruption coordinator');
  } finally {
    await finalRestore?.stop();
    await restored?.stop();
    await app.stop();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('eleven labeled human rehearsals coordinate independent and dependent evidence without asserting live ICV execution', async () => {
  const app = await start(':memory:', false, { workforceRehearsal: true });
  try {
    const workspace = new Workspace(app.kernel);
    const workforce = new WorkforceRehearsal(workspace);
    async function member(name) {
      const session = await app.request('/api/session', { data: { key: workspace.issueKey(name) } });
      const cookie = session.headers.get('set-cookie').split(';')[0];
      return { id: workspace.account(cookie.split('=')[1]).id, cookie };
    }
    const coordinator = await member('Multi-ICV rehearsal coordinator');
    workforce.setGrant('Multi-ICV rehearsal coordinator', 'coordinator', true);
    const roles = ['ICV-EXEC', 'ICV-CREATIVE', 'ICV-RESEARCH', 'ICV-EDUCATION', 'ICV-TECH', 'ICV-PUBLISHING',
      'ICV-CULTURE', 'ICV-COMMERCE', 'ICV-MARKETING', 'ICV-OPERATIONS', 'ICV-GOVERNANCE'];
    const post = (url, actor, data) => app.request(url, { cookie: actor.cookie, data });
    const operators = [];
    for (const role of roles) {
      const name = 'Local operator ' + role;
      const operator = await member(name);
      workforce.setGrant(name, role, true);
      operators.push(operator);
    }
    const request = (await post('/api/requests', coordinator, {
      type: 'project', original: 'Synthetic multi-role qualification', restrictions: 'Rehearsal only'
    })).body;
    const reqPath = '/api/requests/' + request.id;
    await post(reqPath + '/decision', coordinator, {});
    const proposals = [];
    for (let index = 0; index < roles.length; index++) {
      const created = await post(reqPath + '/work', coordinator, {
        responsible: roles[index], deliverable: 'Synthetic evidence ' + index,
        acceptance: 'Evidence reference recorded', evidence: 'Private research note', boundaries: 'Local rehearsal',
        dependencies: index >= 2 ? [proposals[index - 1].id] : []
      });
      assert.equal(created.status, 201);
      proposals.push(created.body);
    }
    const assign = index => post('/api/workforce/proposals/' + proposals[index].id, coordinator, { assignee: operators[index].id });
    const first = await Promise.all([assign(0), assign(1)]);
    assert.deepEqual(first.map(result => result.status), [201, 201]);
    assert.equal((await assign(2)).status, 409);
    const completed = [];
    for (let index = 0; index < roles.length; index++) {
      const result = index < 2 ? first[index] : await assign(index);
      assert.equal(result.status, 201);
      const id = result.body.id, endpoint = '/api/workforce/assignments/' + id;
      assert.equal((await post(endpoint, operators[index], { action: 'accept' })).body.state, 'accepted');
      const evidence = await post('/api/records/research', operators[index], {
        title: 'Synthetic note ' + index, classification: 'interpretation',
        citation: 'Synthetic local fixture', notes: 'This is a local human rehearsal.'
      });
      assert.equal(evidence.status, 201);
      assert.equal((await post(endpoint, operators[index], {
        action: 'submit', kind: 'research', recordId: evidence.body.id, revision: 1, note: 'Local evidence'
      })).body.state, 'evidence-submitted');
      assert.equal((await post(endpoint, coordinator, { action: 'review', note: 'Reference checked locally' })).body.state, 'reviewed');
      completed.push(id);
    }
    const overview = await app.request('/api/institution/overview', { cookie: coordinator.cookie });
    assert.equal(overview.body.operation.rehearsal.states.reviewed, 11);
    const assignmentList = (await app.request('/api/workforce', { cookie: coordinator.cookie })).body.assignments;
    assert.deepEqual(new Set(assignmentList.map(item => item.role)), new Set(roles));
    for (const [index, role] of roles.entries()) {
      const match = assignmentList.find(item => item.id === completed[index]);
      assert.equal(match.role, role);
      assert.equal(match.history[2].actorName, 'Local operator ' + role);
      assert.equal(match.history[3].state, 'reviewed');
    }
    assert.equal((await post(reqPath + '/dispatch', coordinator, {})).status, 404);
  } finally { await app.stop(); }
});

test('private instructor lessons require a separate grant and remain tied to assigned students across recovery', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-lessons-'));
  const path = join(dir, 'live.sqlite');
  const backup = join(dir, 'backup.sqlite');
  let app = await start(path);
  try {
    const workspace = new Workspace(app.kernel);
    const school = new School(workspace);
    const signIn = async name => {
      const result = await app.request('/api/session', { data: { key: workspace.issueKey(name) } });
      return result.headers.get('set-cookie').split(';')[0];
    };
    const teacher = await signIn('Lesson teacher');
    const student = await signIn('Lesson student');
    const stranger = await signIn('Lesson stranger');
    const colleague = await signIn('Other instructor');
    const get = (route, cookie) => app.request(route, { cookie });
    const post = (route, cookie, data, headers) => app.request(route, { cookie, data, headers });
    const draft = { title: 'Synthetic lesson', instruction: 'Study three values.' };
    const route = '/api/school/lessons';
    assert.equal((await get(route)).status, 401);
    school.setGrant('Lesson teacher', 'Lesson student', true);
    school.setGrant('Other instructor', 'Lesson student', true);
    assert.equal((await post(route, teacher, draft)).status, 403);
    school.setLessonAuthorGrant('Lesson teacher', true);
    assert.equal((await post(route, teacher, draft, { Origin: 'https://other.example' })).status, 403);
    assert.equal((await post(route, teacher, { ...draft, instruction: ' ' })).status, 400);
    const made = await post(route, teacher, draft);
    assert.equal(made.status, 201);
    const lessonId = made.body.id;
    assert.equal((await get(route, teacher)).body.lessons[0].id, lessonId);
    assert.equal((await get('/api/lessons', student)).body.some(item => item.id === lessonId), false);
    assert.equal((await get('/api/lessons', stranger)).body.some(item => item.id === lessonId), false);
    assert.deepEqual((await get(route, stranger)).body.lessons, []);
    const studentId = workspace.db.prepare('SELECT id FROM studio_accounts WHERE name = ?').get('Lesson student').id;
    const assignment = { studentId, lessonId, brief: 'Complete the lesson.' };
    assert.equal((await post('/api/school/assignments', colleague, assignment)).status, 400);
    const assigned = await post('/api/school/assignments', teacher, assignment);
    assert.equal(assigned.status, 201);
    assert.equal((await get('/api/lessons', student)).body.find(item => item.id === lessonId).instruction, draft.instruction);
    assert.equal((await get('/api/lessons', stranger)).body.some(item => item.id === lessonId), false);
    const artwork = (await post('/api/records/artwork', student, { title: 'Study', strokes: drawing })).body;
    const studyInput = { artworkId: artwork.id, artworkVersion: 1, lessonId, reflection: 'My study.' };
    assert.equal((await post('/api/records/submission', stranger, studyInput)).status, 404);
    const study = await post('/api/records/submission', student, studyInput);
    assert.equal(study.status, 201);
    const item = '/api/school/assignments/' + assigned.body.id;
    assert.equal((await post(item + '/submit', student, { studyId: study.body.id })).status, 201);
    assert.equal((await post(item + '/grade', teacher, { score: 90, feedback: 'Good study.' })).status, 201);
    school.setLessonAuthorGrant('Lesson teacher', false);
    assert.equal((await post(route, teacher, draft)).status, 403);
    assert.equal((await post('/api/school/assignments', teacher, assignment)).status, 403);
    school.setGrant('Lesson teacher', 'Lesson student', false);
    assert.equal((await get(item + '/study', teacher)).status, 404);
    assert.equal((await get('/api/lessons', student)).body.some(item => item.id === lessonId), true);
    snapshot(path, backup);
    verifySnapshot(backup);
    const corrupted = join(dir, 'corrupt.sqlite');
    copyFileSync(backup, corrupted);
    const broken = new DatabaseSync(corrupted);
    broken.exec('DROP TRIGGER school_lessons_no_delete; DELETE FROM school_lessons');
    broken.close();
    assert.throws(() => verifySnapshot(corrupted), /Snapshot lesson link check failed/);
    await app.stop();
    app = await start(path);
    const after = (await get('/api/school/assignments', student)).body.assignments[0];
    assert.equal(after.status, 'graded');
    assert.equal(after.score, 90);
    assert.equal((await get('/api/lessons', student)).body.find(item => item.id === lessonId).title, draft.title);
    assert.equal((await get(item + '/study', student)).body.version, 1);
  } finally {
    await app.stop();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('research revisions preserve archived citations and study copies keep private lineage', async () => {
  const app = await start(':memory:');
  try {
    const workspace = new Workspace(app.kernel);
    const login = async name => (await app.request('/api/session', {
      data: { key: workspace.issueKey(name) }
    })).headers.get('set-cookie').split(';')[0];
    const cookie = await login('Artist');
    const other = await login('Reader');
    const save = (path, data, actor = cookie) => app.request('/api/records/' + path, { cookie: actor, data });
    const note = { title: 'Light', citation: 'Notebook', classification: 'interpretation', notes: 'Study' };
    const first = (await save('research', note)).body;
    const archive = (await save('archive', { artifactKind: 'research', artifactId: first.id,
      artifactVersion: 1, classification: 'working', attribution: 'Artist', source: 'Notes' })).body;
    const path = 'research/' + first.id;
    const change = { ...note, citation: 'Correction', baseVersion: 1, verification: 'verified' };
    assert.equal((await save(path, change, other)).status, 404);
    const updated = (await save(path, change)).body;
    assert.equal(updated.version, 2);
    assert.equal(updated.verification, 'unverified');
    assert.equal((await save(path, change)).status, 409);
    const pinned = await app.request('/api/records/' + path + '?version=' + archive.artifactVersion, { cookie });
    assert.equal(pinned.body.citation, 'Notebook');

    const art = { title: 'Study', strokes: drawing };
    const original = (await save('artwork', art)).body;
    const source = { id: original.id, version: 1 };
    const copy = { ...art, studySource: { ...source, title: 'Wrong' } };
    assert.equal((await save('artwork', copy, other)).status, 404);
    const derived = (await save('artwork', copy)).body;
    assert.notEqual(derived.id, original.id);
    const edit = await save('artwork/' + derived.id, { ...art, baseVersion: 1 });
    assert.deepEqual(edit.body.studySource, { ...source, title: art.title });
  } finally { await app.stop(); }
});

test('research citations pin private recovery revisions and survive snapshot verification', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-citation-'));
  const file = join(dir, 'workspace.sqlite');
  const copy = join(dir, 'copy.sqlite');
  const app = await start(file);
  try {
    const workspace = new Workspace(app.kernel);
    const login = async name => (await app.request('/api/session', {
      data: { key: workspace.issueKey(name) }
    })).headers.get('set-cookie').split(';')[0];
    const owner = await login('Researcher');
    const other = await login('Other workspace');
    const save = (path, data, cookie = owner) => app.request('/api/records/' + path, { cookie, data });
    const get = path => app.request('/api/records/' + path, { cookie: owner });
    const sourceInput = { title: 'Notebook transcription', classification: 'working',
      attribution: 'Reported author', source: 'Study notebook', notes: 'Synthetic reference' };
    const source = await save('recovery', sourceInput);
    assert.equal(source.status, 201);
    const ref = { id: source.body.id, version: 1 };
    const note = { title: 'Contrast', citation: 'Notebook, folio 3', classification: 'source-claim', notes: 'Reported claim' };
    assert.equal((await save('research', { ...note, citationSource: ref }, other)).status, 404);
    assert.equal((await save('research', { ...note, citationSource: { id: ref.id } })).status, 400);
    assert.equal((await save('research', { ...note, citationSource: { ...ref, version: 80 } })).status, 404);
    const first = await save('research', { ...note, citationSource: { ...ref, title: 'Spoofed' }, verification: 'verified' });
    assert.equal(first.status, 201);
    const pinned = { ...ref, title: sourceInput.title };
    assert.deepEqual(first.body.citationSource, pinned);
    assert.equal(first.body.verification, 'unverified');

    const corrected = await save('recovery/' + ref.id, { ...sourceInput, title: 'Corrected source', baseVersion: 1 });
    assert.equal(corrected.body.version, 2);
    const path = 'research/' + first.body.id;
    const second = await save(path, { ...note, baseVersion: 1, notes: 'Edited claim' });
    assert.deepEqual(second.body.citationSource, pinned);
    const third = await save(path, { ...note, baseVersion: 2, citationSource: null });
    assert.equal(third.status, 200);
    assert.equal(third.body.citationSource, undefined);
    assert.deepEqual((await get(path + '?version=1')).body.citationSource, pinned);
    assert.equal((await get('recovery/' + ref.id + '?version=1')).body.title, sourceInput.title);

    snapshot(file, copy);
    verifySnapshot(copy);
    const db = new DatabaseSync(copy);
    try {
      db.exec("DROP TRIGGER studio_records_no_update");
      db.prepare("UPDATE studio_records SET payload = json_set(payload, '$.citationSource.version', 99) WHERE kind = 'research' AND id = ? AND version = 1")
        .run(first.body.id);
    } finally { db.close(); }
    assert.throws(() => verifySnapshot(copy), /revision link check failed/);
  } finally {
    await app.stop();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('local rehearsal coordinates cited research, a private lesson and a Studio study across restore', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-adaptive-'));
  const live = join(dir, 'live.sqlite');
  const copy = join(dir, 'copy.sqlite');
  const final = join(dir, 'final.sqlite');
  let app = await start(live, false, { workforceRehearsal: true });
  try {
    const workspace = new Workspace(app.kernel);
    const school = new School(workspace);
    const workforce = new WorkforceRehearsal(workspace);
    const login = async name => {
      const signedIn = await app.request('/api/session', { data: { key: workspace.issueKey(name) } });
      assert.equal(signedIn.status, 201);
      return { cookie: signedIn.headers.get('set-cookie').split(';')[0],
        id: workspace.db.prepare('SELECT id FROM studio_accounts WHERE name = ?').get(name).id };
    };
    const coordinator = await login('Adaptive coordinator');
    const teacher = await login('Adaptive teacher');
    const student = await login('Adaptive student');
    const post = (route, actor, data) => app.request(route, { cookie: actor.cookie, data });
    const get = (route, actor) => app.request(route, { cookie: actor.cookie });
    const create = async (route, actor, data, status = 201) => {
      const result = await post(route, actor, data);
      assert.equal(result.status, status, JSON.stringify(result.body));
      return result.body;
    };
    workforce.setGrant('Adaptive coordinator', 'coordinator', true);
    workforce.setGrant('Adaptive teacher', 'ICV-RESEARCH', true);
    workforce.setGrant('Adaptive teacher', 'ICV-EDUCATION', true);
    workforce.setGrant('Adaptive student', 'ICV-CREATIVE', true);
    school.setGrant('Adaptive teacher', 'Adaptive student', true);

    const intake = await create('/api/requests', coordinator, {
      original: 'Prepare and assess a study based on a source', type: 'education', restrictions: 'Private synthetic rehearsal'
    });
    const request = '/api/requests/' + intake.id;
    const decision = await create(request + '/decision', coordinator, {});
    assert.equal(decision.strategy, 'educational');
    assert.equal(decision.status, 'held-for-review');
    const propose = (responsible, deliverable, dependencies) => create(request + '/work', coordinator, {
      responsible, deliverable, dependencies, acceptance: 'Receive exact record', evidence: 'Saved reference', boundaries: 'Local only'
    });
    const research = await propose('ICV-RESEARCH', 'Source study', []);
    const education = await propose('ICV-EDUCATION', 'Lesson preparation', [research.id]);
    const creative = await propose('ICV-CREATIVE', 'Studio study', [education.id]);
    const assignPath = proposal => '/api/workforce/proposals/' + proposal.id;
    const assign = async (proposal, actor) => '/api/workforce/assignments/' +
      (await create(assignPath(proposal), coordinator, { assignee: actor.id })).id;
    const advance = (route, actor, data) => create(route, actor, data, 200);
    const evidence = (kind, ref) => ({ action: 'submit', kind, recordId: ref.id, revision: 1, note: 'Review the saved reference.' });
    assert.equal((await post(assignPath(education), coordinator, { assignee: teacher.id })).status, 409);
    const researchRoute = await assign(research, teacher);
    await advance(researchRoute, teacher, { action: 'accept' });
    const record = { title: 'Private source title', classification: 'working',
      attribution: 'Reported author', source: 'Synthetic notebook', notes: 'Private source detail' };
    const preserved = await create('/api/records/recovery', teacher, record);
    const noteInput = { title: 'Research study', classification: 'interpretation', citation: 'Notebook, page 3',
      notes: 'Private research detail', citationSource: { id: preserved.id, version: 1 } };
    const note = await create('/api/records/research', teacher, noteInput);
    const archived = await create('/api/records/archive', teacher, { artifactKind: 'research', artifactId: note.id,
      artifactVersion: 1, classification: 'working', attribution: 'Reported author', source: 'Study notebook' });
    await advance(researchRoute, teacher, evidence('research', note));
    await advance(researchRoute, coordinator, { action: 'review', note: 'Local reference received.' });
    const educationRoute = await assign(education, teacher);
    await advance(educationRoute, teacher, { action: 'accept' });

    const lessonPath = '/api/school/lessons';
    const draft = { title: 'Contrast study', instruction: 'Make an artwork in three values.',
      researchSource: { id: note.id, version: 1, title: 'Forged' } };
    assert.equal((await post(lessonPath, teacher, draft)).status, 403); // ICV rehearsal scope alone is insufficient.
    school.setLessonAuthorGrant('Adaptive teacher', true);
    const otherNote = await create('/api/records/research', student, {
      title: 'Student source', classification: 'interpretation', citation: 'Student notebook', notes: 'Private student note'
    });
    assert.equal((await post(lessonPath, teacher, { ...draft, researchSource: { id: otherNote.id, version: 1 } })).status, 404);
    const lesson = await create(lessonPath, teacher, draft);
    assert.deepEqual(lesson.researchSource, { id: note.id, version: 1, title: note.title });
    await create('/api/records/recovery/' + preserved.id, teacher, { ...record, baseVersion: 1, title: 'Corrected source' }, 200);
    await create('/api/records/research/' + note.id, teacher, { ...noteInput, baseVersion: 1, title: 'New note',
      citationSource: { id: preserved.id, version: 2 } }, 200);
    await advance(educationRoute, teacher, { action: 'block', note: 'Waiting for an authorized local review.' });
    assert.equal((await post(assignPath(creative), coordinator, { assignee: student.id })).status, 409);

    snapshot(live, copy);
    verifySnapshot(copy);
    await app.stop();
    app = await start(copy, false, { workforceRehearsal: true });
    const interrupted = (await get('/api/workforce', teacher)).body.assignments[0];
    assert.equal(interrupted.state, 'blocked');
    await advance(educationRoute, coordinator, { action: 'resume', note: 'Continue the rehearsal.' });
    const afterLesson = (await get(lessonPath, teacher)).body.lessons[0];
    assert.deepEqual(afterLesson.researchSource, lesson.researchSource);
    const archivedNote = (await get('/api/records/research/' + archived.artifactId + '?version=' + archived.artifactVersion, teacher)).body;
    assert.equal(archivedNote.citationSource.version, 1);
    assert.equal((await get('/api/records/recovery/' + preserved.id + '?version=1', teacher)).body.title, preserved.title);
    const restoredSchool = new School(new Workspace(app.kernel));
    restoredSchool.setLessonAuthorGrant('Adaptive teacher', false);
    assert.equal((await post(educationRoute, teacher, evidence('lesson', lesson))).status, 403);
    restoredSchool.setLessonAuthorGrant('Adaptive teacher', true);
    await advance(educationRoute, teacher, evidence('lesson', lesson));
    const history = (await get('/api/workforce', coordinator)).body.assignments[0].history;
    assert.deepEqual(history.at(-1).details.evidence, { kind: 'lesson', id: lesson.id, revision: 1, title: lesson.title });
    assert.ok(!JSON.stringify(history).includes(note.notes));
    assert.ok(!JSON.stringify(history).includes(lesson.instruction));
    await advance(educationRoute, coordinator, { action: 'review', note: 'Local lesson receipt reviewed.' });

    const creativeRoute = await assign(creative, student);
    await advance(creativeRoute, student, { action: 'accept' });
    assert.equal((await post(creativeRoute, student, evidence('lesson', lesson))).status, 400);
    const exercise = await create('/api/school/assignments', teacher, { studentId: student.id, lessonId: lesson.id, brief: 'Complete the study.' });
    const assignedLesson = (await get('/api/lessons', student)).body.find(item => item.id === lesson.id);
    assert.equal(assignedLesson.instruction, lesson.instruction);
    assert.equal(Object.hasOwn(assignedLesson, 'researchSource'), false);
    assert.equal((await get('/api/records/research/' + note.id, student)).status, 404);
    const art = await create('/api/records/artwork', student, { title: 'Three values', strokes: drawing });
    const study = await create('/api/records/submission', student, { artworkId: art.id, artworkVersion: 1, lessonId: lesson.id, reflection: 'Study reflection' });
    const schoolRoute = '/api/school/assignments/' + exercise.id;
    await create(schoolRoute + '/submit', student, { studyId: study.id });
    await advance(creativeRoute, student, evidence('artwork', art));
    await advance(creativeRoute, coordinator, { action: 'review', note: 'Local Studio receipt reviewed.' });
    await create(schoolRoute + '/grade', teacher, { score: 91, feedback: 'Study assessed.' });
    snapshot(copy, final);
    verifySnapshot(final);
    const corrupted = join(dir, 'corrupt.sqlite');
    copyFileSync(final, corrupted);
    const db = new DatabaseSync(corrupted);
    try {
      db.exec('DROP TRIGGER rehearsal_events_immutable_update');
      db.prepare("UPDATE rehearsal_events SET details = json_set(details, '$.evidence.revision', 2) WHERE assignment = ? AND state = 'evidence-submitted'")
        .run(educationRoute.split('/').at(-1));
    } finally { db.close(); }
    assert.throws(() => verifySnapshot(corrupted), /rehearsal lesson evidence check failed/);
    assert.throws(() => snapshot(corrupted, join(dir, 'rejected.sqlite')), /rehearsal lesson evidence check failed/);
    const mismatched = join(dir, 'wrong-owner.sqlite');
    copyFileSync(final, mismatched);
    const wrongOwner = new DatabaseSync(mismatched);
    try {
      wrongOwner.exec('DROP TRIGGER school_lesson_research_no_update');
      wrongOwner.prepare('UPDATE school_lesson_research SET instructor = ?, research_id = ? WHERE lesson = ?')
        .run(student.id, otherNote.id, lesson.id);
    } finally { wrongOwner.close(); }
    assert.throws(() => verifySnapshot(mismatched), /lesson research link check failed/);
    await app.stop();
    app = await start(final, false, { workforceRehearsal: true });
    assert.equal((await get('/api/school/assignments', student)).body.assignments[0].score, 91);
    assert.equal((await get(schoolRoute + '/study', student)).body.version, 1);
    assert.equal((await get('/api/workforce', coordinator)).body.assignments.length, 3);
    assert.ok((await get('/api/workforce', coordinator)).body.assignments.every(item => item.state === 'reviewed'));
  } finally {
    await app.stop();
    rmSync(dir, { recursive: true, force: true });
  }
});
