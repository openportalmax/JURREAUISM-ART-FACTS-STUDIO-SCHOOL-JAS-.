import { randomUUID } from 'node:crypto';
import { WorkspaceError } from './workspace.js';

const courseLimit = 100;
const lessonLimit = 30;
const now = () => new Date().toISOString();
const fail = (status, message) => { throw new WorkspaceError(status, message); };
function text(value, label, max) {
  if (typeof value !== 'string' || !value.trim() || value.length > max) fail(400, `Enter ${label} (maximum ${max} characters).`);
  return value.trim();
}

export class SchoolCourses {
  constructor(school) {
    this.school = school;
    this.kernel = school.workspace.kernel;
    this.db = school.db;
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS school_curricula (
        id TEXT PRIMARY KEY, instructor TEXT NOT NULL REFERENCES studio_accounts(id)
      );
      CREATE INDEX IF NOT EXISTS school_curricula_instructor ON school_curricula(instructor);
      CREATE TABLE IF NOT EXISTS school_curriculum_revisions (
        curriculum TEXT NOT NULL REFERENCES school_curricula(id), version INTEGER NOT NULL CHECK(version >= 1),
        title TEXT NOT NULL, objective TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY(curriculum, version)
      );
      CREATE TABLE IF NOT EXISTS school_curriculum_lessons (
        curriculum TEXT NOT NULL, version INTEGER NOT NULL,
        position INTEGER NOT NULL CHECK(position BETWEEN 1 AND 30), lesson TEXT NOT NULL REFERENCES school_lessons(id),
        PRIMARY KEY(curriculum, version, position), UNIQUE(curriculum, version, lesson),
        FOREIGN KEY(curriculum, version) REFERENCES school_curriculum_revisions(curriculum, version)
      );
      CREATE TABLE IF NOT EXISTS school_course_events (
        curriculum TEXT NOT NULL, version INTEGER NOT NULL, state TEXT NOT NULL CHECK(state IN ('open','closed')),
        capacity INTEGER NOT NULL CHECK(capacity BETWEEN 1 AND 100), created_at TEXT NOT NULL,
        FOREIGN KEY(curriculum, version) REFERENCES school_curriculum_revisions(curriculum, version)
      );
      CREATE INDEX IF NOT EXISTS school_course_events_curriculum ON school_course_events(curriculum);
      CREATE TABLE IF NOT EXISTS school_enrolments (
        id TEXT PRIMARY KEY, curriculum TEXT NOT NULL, version INTEGER NOT NULL,
        student TEXT NOT NULL REFERENCES studio_accounts(id), enrolled_at TEXT NOT NULL,
        FOREIGN KEY(curriculum, version) REFERENCES school_curriculum_revisions(curriculum, version)
      );
      CREATE INDEX IF NOT EXISTS school_enrolments_course ON school_enrolments(curriculum, student);
      CREATE INDEX IF NOT EXISTS school_enrolments_learner ON school_enrolments(student);
      CREATE TABLE IF NOT EXISTS school_withdrawals (
        enrolment TEXT PRIMARY KEY REFERENCES school_enrolments(id), actor TEXT NOT NULL REFERENCES studio_accounts(id),
        reason TEXT NOT NULL, withdrawn_at TEXT NOT NULL
      );
      CREATE VIEW IF NOT EXISTS school_active_enrolments AS
        SELECT e.* FROM school_enrolments e LEFT JOIN school_withdrawals w ON w.enrolment = e.id WHERE w.enrolment IS NULL;
      CREATE TABLE IF NOT EXISTS school_course_assignments (
        assignment TEXT PRIMARY KEY REFERENCES school_assignments(id),
        enrolment TEXT NOT NULL REFERENCES school_enrolments(id)
      );
    `);
    this.protect(['school_curricula', 'school_curriculum_revisions', 'school_curriculum_lessons',
      'school_course_events', 'school_enrolments', 'school_withdrawals', 'school_course_assignments']);
  }

  protect(tables) {
    for (const table of tables) {
      this.db.exec(`
        CREATE TRIGGER IF NOT EXISTS ${table}_no_update BEFORE UPDATE ON ${table}
          BEGIN SELECT RAISE(ABORT, 'school records are immutable'); END;
        CREATE TRIGGER IF NOT EXISTS ${table}_no_delete BEFORE DELETE ON ${table}
          BEGIN SELECT RAISE(ABORT, 'school records are immutable'); END;
      `);
    }
  }

  #requireAuthor(instructor) {
    if (!this.school.canAuthor(instructor)) fail(403, 'Lesson authoring access is required.');
  }

  #owned(instructor, id) {
    if (!this.db.prepare('SELECT 1 FROM school_curricula WHERE id = ? AND instructor = ?').get(id, instructor)) {
      fail(404, 'Curriculum not found.');
    }
  }

  #lessons(id, version, includeInstructions = false) {
    return this.db.prepare(`SELECT l.id, l.title${includeInstructions ? ', l.instruction' : ''} FROM school_curriculum_lessons p
      JOIN school_lessons l ON l.id = p.lesson WHERE p.curriculum = ? AND p.version = ? ORDER BY p.position`).all(id, version);
  }

  #revision(id, version) {
    const row = this.db.prepare(`SELECT curriculum AS id, version, title, objective, created_at AS createdAt
      FROM school_curriculum_revisions WHERE curriculum = ? AND (? IS NULL OR version = ?)
      ORDER BY version DESC LIMIT 1`).get(id, version ?? null, version ?? null);
    if (!row) fail(404, 'Curriculum revision not found.');
    return { ...row, lessons: this.#lessons(id, row.version) };
  }

  curriculum(instructor, id, version) {
    this.#owned(instructor, id);
    if (version !== undefined && (!Number.isSafeInteger(version) || version < 1)) fail(400, 'Choose a valid curriculum revision.');
    return this.#revision(id, version);
  }

  curricula(instructor) {
    const ids = this.db.prepare('SELECT id FROM school_curricula WHERE instructor = ? ORDER BY rowid DESC').all(instructor);
    return { mayAuthor: this.school.canAuthor(instructor), curricula: ids.map(({ id }) => this.#revision(id)) };
  }

  save(instructor, input, id) {
    const title = text(input?.title, 'a curriculum title', 100);
    const objective = text(input?.objective, 'a learning objective', 2000);
    const lessonIds = input?.lessonIds;
    if (!Array.isArray(lessonIds) || lessonIds.length < 1 || lessonIds.length > lessonLimit ||
        !lessonIds.every(lesson => typeof lesson === 'string' && lesson.length === 36) ||
        new Set(lessonIds).size !== lessonIds.length) fail(400, 'Choose 1 to 30 distinct private lessons in teaching order.');
    return this.kernel.transaction(() => {
      this.#requireAuthor(instructor);
      let version = 1;
      if (id) {
        const previous = this.curriculum(instructor, id);
        if (input.baseVersion !== previous.version) fail(409, 'A newer curriculum revision exists. Reopen it before editing.');
        if (previous.version >= courseLimit) fail(409, 'This curriculum reached its revision limit.');
        version = previous.version + 1;
      } else {
        const { total } = this.db.prepare('SELECT count(*) AS total FROM school_curricula WHERE instructor = ?').get(instructor);
        if (total >= courseLimit) fail(409, 'This instructor reached the curriculum limit.');
        id = randomUUID();
        this.db.prepare('INSERT INTO school_curricula VALUES (?, ?)').run(id, instructor);
      }
      const owns = this.db.prepare('SELECT 1 FROM school_lessons WHERE id = ? AND instructor = ?');
      if (lessonIds.some(lesson => !owns.get(lesson, instructor))) fail(404, 'Private lesson not found.');
      this.db.prepare('INSERT INTO school_curriculum_revisions VALUES (?, ?, ?, ?, ?)').run(id, version, title, objective, now());
      const insert = this.db.prepare('INSERT INTO school_curriculum_lessons VALUES (?, ?, ?, ?)');
      lessonIds.forEach((lesson, index) => insert.run(id, version, index + 1, lesson));
      return this.#revision(id, version);
    });
  }

  #lastEvent(id) {
    return this.db.prepare('SELECT version, state, capacity FROM school_course_events WHERE curriculum = ? ORDER BY rowid DESC LIMIT 1').get(id);
  }

  #activeCount(id) {
    return this.db.prepare('SELECT count(*) AS total FROM school_active_enrolments WHERE curriculum = ?').get(id).total;
  }

  admissions(instructor, id, input) {
    return this.kernel.transaction(() => {
      this.#requireAuthor(instructor);
      const latest = this.curriculum(instructor, id);
      const previous = this.#lastEvent(id);
      const state = input?.state;
      if (!['open', 'closed'].includes(state)) fail(400, 'Choose whether to open or close enrolment.');
      const closing = state === 'closed';
      const version = closing ? previous?.version : latest.version;
      if (input.version !== version || (closing && previous?.state !== 'open')) {
        fail(409, 'Refresh the course before changing enrolment.');
      }
      const capacity = closing ? previous.capacity : input.capacity;
      if (!Number.isInteger(capacity) || capacity < 1 || capacity > 100) fail(400, 'Enter a capacity from 1 to 100.');
      if (!closing && capacity < this.#activeCount(id)) fail(409, 'Capacity cannot be below the current enrolment count.');
      if (previous?.state === state && previous.version === version && previous.capacity === capacity) {
        return previous;
      }
      this.db.prepare('INSERT INTO school_course_events VALUES (?, ?, ?, ?, ?)').run(id, version, state, capacity, now());
      return { version, state, capacity };
    });
  }

  enrol(instructor, id, input) {
    const student = text(input?.studentId, 'a student', 36);
    return this.kernel.transaction(() => {
      this.#requireAuthor(instructor);
      this.#owned(instructor, id);
      if (!this.school.canInstruct(instructor, student)) fail(403, 'A current instructor grant for this student is required.');
      const admissions = this.#lastEvent(id);
      if (admissions?.state !== 'open' || input.version !== admissions.version) fail(409, 'Enrolment is not open for that revision.');
      if (this.db.prepare('SELECT 1 FROM school_active_enrolments WHERE curriculum = ? AND student = ?').get(id, student)) {
        fail(409, 'This student is already enrolled in the course.');
      }
      if (this.#activeCount(id) >= admissions.capacity) fail(409, 'The course is full.');
      if (this.db.prepare('SELECT count(*) AS total FROM school_enrolments WHERE curriculum = ?').get(id).total >= 250) {
        fail(409, 'This course reached its local enrolment history limit.');
      }
      const enrolment = randomUUID();
      this.db.prepare('INSERT INTO school_enrolments VALUES (?, ?, ?, ?, ?)').run(enrolment, id, admissions.version, student, now());
      return { id: enrolment, curriculumId: id, version: admissions.version, studentId: student, state: 'active' };
    });
  }

  withdraw(actor, id, input) {
    const reason = text(input?.reason, 'a withdrawal reason', 500);
    return this.kernel.transaction(() => {
      const row = this.db.prepare(`SELECT e.student, c.instructor FROM school_enrolments e JOIN school_curricula c
        ON c.id = e.curriculum WHERE e.id = ? AND (e.student = ? OR c.instructor = ?)`).get(id, actor, actor);
      if (!row) fail(404, 'Enrolment not found.');
      // A course owner can remove access even if their teaching grant has expired.
      if (!this.db.prepare('SELECT 1 FROM school_active_enrolments WHERE id = ?').get(id)) fail(409, 'This enrolment is already withdrawn.');
      this.db.prepare('INSERT INTO school_withdrawals VALUES (?, ?, ?, ?)').run(id, actor, reason, now());
      return { id, state: 'withdrawn' };
    });
  }

  #progress(id) {
    return this.db.prepare(`SELECT DISTINCT a.lesson AS id FROM school_course_assignments p
      JOIN school_assignments a ON a.id = p.assignment JOIN school_assessments g ON g.assignment = a.id
      WHERE p.enrolment = ?`).all(id).map(row => row.id);
  }

  courses(actor) {
    const authored = this.curricula(actor);
    const teaching = authored.curricula.map(course => ({
      ...course, admissions: this.#lastEvent(course.id) ?? { state: 'draft' },
      activeCount: this.#activeCount(course.id),
      enrolments: this.db.prepare(`SELECT e.id, e.version, e.student AS studentId, s.name AS student
        FROM school_active_enrolments e JOIN studio_accounts s ON s.id = e.student WHERE e.curriculum = ?
          AND EXISTS (SELECT 1 FROM school_instructor_grants g WHERE g.instructor = ? AND g.student = e.student)
        ORDER BY e.enrolled_at DESC, e.id`).all(course.id, actor).map(enrolment => ({
          ...enrolment, lessons: this.#lessons(course.id, enrolment.version)
        }))
    }));
    const learning = this.db.prepare(`SELECT e.id, e.curriculum AS curriculumId, e.version, r.title, r.objective,
      w.withdrawn_at AS withdrawnAt
      FROM school_enrolments e JOIN school_curriculum_revisions r ON r.curriculum = e.curriculum AND r.version = e.version
      LEFT JOIN school_withdrawals w ON w.enrolment = e.id WHERE e.student = ? ORDER BY e.rowid DESC`).all(actor)
      .map(({ withdrawnAt, objective, ...row }) => withdrawnAt ? { ...row, state: 'withdrawn', withdrawnAt } : {
        ...row, state: 'active', objective, lessons: this.#lessons(row.curriculumId, row.version, true),
        assessedLessonIds: this.#progress(row.id)
      });
    return { mayAuthor: authored.mayAuthor, teaching, learning };
  }

  requireAssignment(instructor, student, lesson, enrolment, brief) {
    const row = this.db.prepare(`SELECT 1 FROM school_active_enrolments e
      JOIN school_curricula c ON c.id = e.curriculum
      JOIN school_curriculum_lessons p ON p.curriculum = e.curriculum AND p.version = e.version
      WHERE e.id = ? AND c.instructor = ? AND e.student = ? AND p.lesson = ?`).get(enrolment, instructor, student, lesson);
    if (!row) fail(404, 'Active enrolment or lesson not found.');
    if (this.db.prepare(`SELECT 1 FROM school_course_assignments p JOIN school_assignments a ON a.id = p.assignment
      WHERE p.enrolment = ? AND a.lesson = ? AND a.brief = ?`).get(enrolment, lesson, brief)) {
      fail(409, 'An assignment with these instructions is already recorded for this lesson.');
    }
  }

  attachAssignment(assignment, enrolment) {
    this.db.prepare('INSERT INTO school_course_assignments VALUES (?, ?)').run(assignment, enrolment);
  }
}
