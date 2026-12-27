import { randomUUID } from 'node:crypto';
import { WorkspaceError, lessons } from './workspace.js';
import { SchoolCourses } from './school-courses.js';

function required(value, label, max) {
  if (typeof value !== 'string' || !value.trim() || value.length > max) {
    throw new WorkspaceError(400, `${label} is required (maximum ${max} characters).`);
  }
  return value.trim();
}

export class School {
  constructor(workspace) {
    this.workspace = workspace;
    this.db = workspace.db;
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS school_instructor_grants (
        instructor TEXT NOT NULL REFERENCES studio_accounts(id),
        student TEXT NOT NULL REFERENCES studio_accounts(id),
        PRIMARY KEY (instructor, student), CHECK(instructor <> student)
      );
      CREATE TABLE IF NOT EXISTS school_lesson_authors (
        instructor TEXT PRIMARY KEY REFERENCES studio_accounts(id)
      );
      CREATE TABLE IF NOT EXISTS school_lessons (
        id TEXT PRIMARY KEY, instructor TEXT NOT NULL REFERENCES studio_accounts(id),
        title TEXT NOT NULL, instruction TEXT NOT NULL, created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS school_lessons_instructor ON school_lessons(instructor);
      CREATE TABLE IF NOT EXISTS school_lesson_research (
        lesson TEXT PRIMARY KEY REFERENCES school_lessons(id), instructor TEXT NOT NULL,
        kind TEXT NOT NULL DEFAULT 'research' CHECK(kind = 'research'),
        research_id TEXT NOT NULL, research_version INTEGER NOT NULL CHECK(research_version >= 1),
        FOREIGN KEY(instructor, kind, research_id, research_version)
          REFERENCES studio_records(owner, kind, id, version)
      );
      CREATE TABLE IF NOT EXISTS school_assignments (
        id TEXT PRIMARY KEY, instructor TEXT NOT NULL REFERENCES studio_accounts(id),
        student TEXT NOT NULL REFERENCES studio_accounts(id),
        lesson TEXT NOT NULL, title TEXT NOT NULL, brief TEXT NOT NULL, created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS school_student_assignments ON school_assignments(student);
      CREATE INDEX IF NOT EXISTS school_instructor_assignments ON school_assignments(instructor);
      CREATE TABLE IF NOT EXISTS school_submissions (
        assignment TEXT PRIMARY KEY REFERENCES school_assignments(id),
        study_id TEXT NOT NULL, submitted_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS school_assessments (
        assignment TEXT PRIMARY KEY REFERENCES school_submissions(assignment),
        score INTEGER NOT NULL CHECK(score BETWEEN 0 AND 100),
        feedback TEXT NOT NULL, graded_at TEXT NOT NULL
      );
    `);
    for (const table of ['school_assignments', 'school_submissions', 'school_assessments', 'school_lessons', 'school_lesson_research']) {
      this.db.exec(`
        CREATE TRIGGER IF NOT EXISTS ${table}_no_update BEFORE UPDATE ON ${table}
          BEGIN SELECT RAISE(ABORT, 'school records are immutable'); END;
        CREATE TRIGGER IF NOT EXISTS ${table}_no_delete BEFORE DELETE ON ${table}
          BEGIN SELECT RAISE(ABORT, 'school records are immutable'); END;
      `);
    }
    this.courses = new SchoolCourses(this);
  }

  setLessonAuthorGrant(instructorName, allowed) {
    const instructor = this.db.prepare('SELECT id FROM studio_accounts WHERE name = ? AND key_digest IS NOT NULL').get(instructorName)?.id;
    if (!instructor) throw new WorkspaceError(400, 'Use a provisioned account.');
    if (allowed) this.db.prepare('INSERT OR IGNORE INTO school_lesson_authors VALUES (?)').run(instructor);
    else this.db.prepare('DELETE FROM school_lesson_authors WHERE instructor = ?').run(instructor);
  }

  canAuthor(instructor) {
    return !!this.db.prepare('SELECT 1 FROM school_lesson_authors WHERE instructor = ?').get(instructor);
  }

  authoredLessons(instructor) {
    return this.db.prepare(`SELECT l.id, l.title, l.instruction, l.created_at AS createdAt,
      r.id AS researchId, r.version AS researchVersion, r.title AS researchTitle
      FROM school_lessons l LEFT JOIN school_lesson_research p ON p.lesson = l.id AND p.instructor = l.instructor
      LEFT JOIN studio_records r ON r.owner = p.instructor AND r.kind = p.kind
        AND r.id = p.research_id AND r.version = p.research_version
      WHERE l.instructor = ? ORDER BY l.rowid DESC`).all(instructor)
      .map(({ researchId, researchVersion, researchTitle, ...lesson }) => researchId
        ? { ...lesson, researchSource: { id: researchId, version: researchVersion, title: researchTitle } } : lesson);
  }

  lessonEvidence(instructor, id) {
    if (!this.canAuthor(instructor)) throw new WorkspaceError(403, 'Lesson authoring access is required.');
    const lesson = this.db.prepare('SELECT id, title FROM school_lessons WHERE id = ? AND instructor = ?').get(id, instructor);
    if (!lesson) throw new WorkspaceError(404, 'Lesson not found.');
    return { ...lesson, version: 1 };
  }

  availableLessons(owner) {
    const assigned = this.db.prepare(`SELECT l.id, l.title, l.instruction, l.instructor AS authorId FROM school_lessons l
      WHERE l.instructor = ? OR EXISTS (
        SELECT 1 FROM school_assignments a WHERE a.lesson = l.id AND a.student = ?
          AND NOT EXISTS (SELECT 1 FROM school_course_assignments p WHERE p.assignment = a.id)
      ) OR EXISTS (
        SELECT 1 FROM school_active_enrolments e JOIN school_curriculum_lessons p
          ON p.curriculum = e.curriculum AND p.version = e.version
        WHERE e.student = ? AND p.lesson = l.id
      ) ORDER BY l.rowid DESC`).all(owner, owner, owner);
    const canAuthor = this.canAuthor(owner);
    return [...lessons, ...assigned.map(({ authorId, ...lesson }) => ({
      ...lesson, assignable: authorId === owner && canAuthor
    }))];
  }

  lessonFor(owner, id) {
    return this.availableLessons(owner).find(lesson => lesson.id === id);
  }

  createLesson(instructor, input) {
    const title = required(input?.title, 'Lesson title', 100);
    const instruction = required(input?.instruction, 'Lesson instructions', 2000);
    return this.workspace.kernel.transaction(() => {
      if (!this.canAuthor(instructor)) throw new WorkspaceError(403, 'Lesson authoring access is required.');
      const { count } = this.db.prepare('SELECT count(*) AS count FROM school_lessons WHERE instructor = ?').get(instructor);
      if (count >= 250) throw new WorkspaceError(409, 'This instructor has reached the lesson limit.');
      const ref = input.researchSource;
      let research;
      if (ref !== undefined) {
        if (!ref || typeof ref !== 'object' || Array.isArray(ref) ||
            !Number.isSafeInteger(ref.version) || ref.version < 1) {
          throw new WorkspaceError(400, 'Choose an exact research revision.');
        }
        research = this.workspace.get(instructor, 'research', required(ref.id, 'Research record', 36), ref.version);
      }
      const id = randomUUID();
      this.db.prepare('INSERT INTO school_lessons VALUES (?, ?, ?, ?, ?)')
        .run(id, instructor, title, instruction, new Date().toISOString());
      if (research) this.db.prepare(`INSERT INTO school_lesson_research
        (lesson, instructor, research_id, research_version) VALUES (?, ?, ?, ?)`)
        .run(id, instructor, research.id, research.version);
      return this.authoredLessons(instructor).find(lesson => lesson.id === id);
    });
  }

  setGrant(instructorName, studentName, allowed) {
    const find = this.db.prepare('SELECT id FROM studio_accounts WHERE name = ? AND key_digest IS NOT NULL');
    const instructor = find.get(instructorName)?.id;
    const student = find.get(studentName)?.id;
    if (!instructor || !student || instructor === student) throw new WorkspaceError(400, 'Use two different provisioned accounts.');
    if (allowed) this.db.prepare('INSERT OR IGNORE INTO school_instructor_grants VALUES (?, ?)').run(instructor, student);
    else this.db.prepare('DELETE FROM school_instructor_grants WHERE instructor = ? AND student = ?').run(instructor, student);
  }

  roster(instructor) {
    return this.db.prepare(`
      SELECT a.id, a.name FROM school_instructor_grants g JOIN studio_accounts a ON a.id = g.student
      WHERE g.instructor = ? ORDER BY a.name
    `).all(instructor);
  }

  canInstruct(instructor, student) {
    return this.db.prepare('SELECT 1 FROM school_instructor_grants WHERE instructor = ? AND student = ?').get(instructor, student) !== undefined;
  }

  visibleAssignments(owner, id = null) {
    return this.db.prepare(`
      SELECT a.id, a.lesson AS lessonId, a.title, a.brief, a.created_at AS assignedAt,
             person.name AS student, teacher.name AS instructor,
             CASE WHEN a.student = ? THEN 'student' ELSE 'instructor' END AS role,
             s.study_id AS studyId, s.submitted_at AS submittedAt,
             g.score, g.feedback, g.graded_at AS gradedAt, p.enrolment AS enrolmentId, w.withdrawn_at AS withdrawnAt
      FROM school_assignments a
      JOIN studio_accounts person ON person.id = a.student
      JOIN studio_accounts teacher ON teacher.id = a.instructor
      LEFT JOIN school_submissions s ON s.assignment = a.id
      LEFT JOIN school_assessments g ON g.assignment = a.id
      LEFT JOIN school_course_assignments p ON p.assignment = a.id
      LEFT JOIN school_withdrawals w ON w.enrolment = p.enrolment
      WHERE (? IS NULL OR a.id = ?) AND (a.student = ? OR (
        a.instructor = ? AND w.withdrawn_at IS NULL AND EXISTS (
          SELECT 1 FROM school_instructor_grants p WHERE p.instructor = a.instructor AND p.student = a.student
        )))
      ORDER BY a.rowid DESC
    `).all(owner, id, id, owner, owner).map(({ enrolmentId, withdrawnAt, ...row }) => ({
      ...row, ...(enrolmentId ? { enrolmentId, withdrawn: Boolean(withdrawnAt) } : {}),
      status: row.gradedAt ? 'graded' : row.submittedAt ? 'submitted' : 'assigned'
    }));
  }

  requireAssignment(owner, id) {
    const assignment = this.visibleAssignments(owner, id)[0];
    if (!assignment) throw new WorkspaceError(404, 'Assignment not found.');
    return assignment;
  }

  assign(instructor, input) {
    const student = required(input?.studentId, 'Student', 36);
    const lessonId = required(input?.lessonId, 'Lesson', 36);
    const brief = required(input?.brief, 'Assignment instructions', 2000);
    return this.workspace.kernel.transaction(() => {
      if (!this.canInstruct(instructor, student)) throw new WorkspaceError(403, 'No instructor access for this student.');
      const lesson = lessons.find(item => item.id === lessonId) ?? this.db.prepare(
        'SELECT id, title FROM school_lessons WHERE id = ? AND instructor = ?'
      ).get(lessonId, instructor);
      if (!lesson) throw new WorkspaceError(400, 'Choose a lesson.');
      if (!lessons.some(item => item.id === lesson.id) && !this.canAuthor(instructor)) {
        throw new WorkspaceError(403, 'Lesson authoring access is required.');
      }
      const enrolment = input.enrolmentId === undefined ? undefined : required(input.enrolmentId, 'Enrolment', 36);
      if (enrolment) this.courses.requireAssignment(instructor, student, lesson.id, enrolment, brief);
      const { count } = this.db.prepare('SELECT count(*) AS count FROM school_assignments WHERE instructor = ?').get(instructor);
      if (count >= 250) throw new WorkspaceError(409, 'This instructor has reached the assignment limit.');
      const id = randomUUID();
      this.db.prepare('INSERT INTO school_assignments VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(id, instructor, student, lesson.id, lesson.title, brief, new Date().toISOString());
      if (enrolment) this.courses.attachAssignment(id, enrolment);
      return this.requireAssignment(instructor, id);
    });
  }

  submit(student, id, input) {
    return this.workspace.kernel.transaction(() => {
      const assignment = this.requireAssignment(student, id);
      if (assignment.role !== 'student') throw new WorkspaceError(403, 'Only the assigned student can submit.');
      if (assignment.withdrawn) throw new WorkspaceError(403, 'This course enrolment has ended.');
      if (assignment.status !== 'assigned') throw new WorkspaceError(409, 'A study has already been submitted.');
      const study = this.workspace.get(student, 'submission', required(input?.studyId, 'Submitted study', 36));
      if (study.lessonId !== assignment.lessonId) throw new WorkspaceError(400, 'Choose a study for the assigned lesson.');
      this.db.prepare('INSERT INTO school_submissions VALUES (?, ?, ?)').run(id, study.id, new Date().toISOString());
      return this.requireAssignment(student, id);
    });
  }

  study(owner, id) {
    const assignment = this.requireAssignment(owner, id);
    if (!assignment.studyId) throw new WorkspaceError(404, 'No study has been submitted.');
    const { student } = this.db.prepare('SELECT student FROM school_assignments WHERE id = ?').get(id);
    const study = this.workspace.get(student, 'submission', assignment.studyId);
    const artwork = this.workspace.get(student, 'artwork', study.artworkId, study.artworkVersion);
    return { title: artwork.title, version: artwork.version, strokes: artwork.strokes, reflection: study.reflection };
  }

  grade(instructor, id, input) {
    return this.workspace.kernel.transaction(() => {
      const assignment = this.requireAssignment(instructor, id);
      if (assignment.role !== 'instructor') throw new WorkspaceError(403, 'Only the assigned instructor can grade.');
      if (assignment.status !== 'submitted') throw new WorkspaceError(409, 'Only a submitted study can be graded.');
      if (!Number.isInteger(input?.score) || input.score < 0 || input.score > 100) {
        throw new WorkspaceError(400, 'Enter a whole-number score between 0 and 100.');
      }
      const feedback = required(input.feedback, 'Feedback', 2000);
      this.db.prepare('INSERT INTO school_assessments VALUES (?, ?, ?, ?)')
        .run(id, input.score, feedback, new Date().toISOString());
      return this.requireAssignment(instructor, id);
    });
  }
}
