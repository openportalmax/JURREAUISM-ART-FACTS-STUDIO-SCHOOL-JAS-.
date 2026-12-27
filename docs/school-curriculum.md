<!-- coderabbit-ai-generated:v1 -->

# Local School curriculum and enrolment

This increment implements private curriculum revisions (WP027) and a local course lifecycle (WP028) in the existing School. It uses the existing [local accounts and teaching grants](school-assessment.md). These grants do not establish institutional roles, approve curricula or authorize admissions outside the local workspace.

## Instructor workflow

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:ae5b3d5e68e52ba3e0751ba6086f2c24c434e9c013b5a8c6ada26e7db00faf6d -->

1. An operator provisions separate instructor and learner accounts. Use `node src/school-access.js lesson-grant "Instructor"` to enable lesson authoring and `node src/school-access.js grant "Instructor" "Learner"` to allow instructor access for that learner. Run the commands and the server against the same private database.

<!-- /coderabbit-ai-generated:v1 -->
2. Save private lessons in School, optionally linking your own exact Research revision. Under **Curriculum and courses**, give the curriculum a title and learning objective and add the lessons in teaching order.
3. Open enrolment for the current curriculum revision and set capacity. Enrol a learner who has a current teaching grant with you. Their enrolment retains the exact curriculum revision, order and lesson instructions. A later curriculum edit or a change to the revision offered for new admissions does not change existing enrolments.
4. Under the learner’s enrolment, assign a lesson from the pinned revision. The learner selects their saved Studio revision when submitting a study, and the instructor records a score and feedback through the existing assessment workflow. Course progress counts distinct lessons with graded course assignments.
5. Closing new enrolment preserves existing access. The course owner or learner can withdraw an enrolment. This removes course-only lesson access and ends the instructor’s access to those assignments and studies. Learners keep their own work and assessment history. An independent standalone assignment is a separate lesson grant. Revoking the underlying teaching grant removes instructor access to the learner’s studies; it does not itself withdraw the learner’s course admission.

## Private API and storage

| Operation | Contract |
| --- | --- |
| `GET /api/school/curricula` | Lists the signed-in account’s own current curriculum revisions and whether it can author. |
| `GET /api/school/curricula/:id?version=N` | Owner only. Returns the requested revision, or the latest if the query is omitted. Includes the curriculum ID, revision, title, objective, timestamp and ordered lesson IDs/titles. |
| `POST /api/school/curricula[/:id]` | Requires lesson authoring grant and owned lessons. Accepts `{title, objective, lessonIds}`; edits also require the latest `baseVersion`. Returns the saved revision (201 create, 200 revise). |
| `GET /api/school/courses` | Returns only owned teaching courses and the caller’s own learner enrolments. Active learners see lesson instructions and progress; instructor-private citation metadata is excluded. Teachers see learner names only for current teaching grants. |
| `POST /api/school/courses/:id/admissions` | Author only. `{state:"open", version, capacity}` opens the latest revision with 1–100 seats; `{state:"closed", version}` closes the currently open revision. Returns the recorded state (200). |
| `POST /api/school/courses/:id/enrolments` | Author plus a current teaching grant for the named learner. `{studentId, version}` creates a private enrolment in the currently open revision (201). One active enrolment per learner per course. |
| `POST /api/school/enrolments/:id/withdraw` | Owning instructor or enrolled learner. `{reason}` records the withdrawal (200), preserving the original enrolment. |
| `POST /api/school/assignments` | Existing assignment contract with optional `enrolmentId`. If provided, instructor, learner and lesson must match an active enrolment. An identical lesson and brief cannot be assigned twice to the same enrolment. |

Versions, enrolments and withdrawals are append-only in ordinary application use. Writes use the existing SQLite transaction boundary. Stale versions, duplicate enrolments, capacity races, repeated withdrawals and conflicting course assignment retries return 409 without a duplicate record. Invalid fields return 400, unauthenticated requests 401, missing grants 403, and unowned course or mismatched assignment links 404. If a request is interrupted, refresh the course before retrying. The same open revision and capacity are safe to send again.

The snapshot verifier checks the ordered lesson links, curriculum ownership, enrolment and withdrawal actors, and assignment links against the learner’s original revision, including mismatches that ordinary SQLite foreign keys cannot detect. Databases from before the course tables remain supported. Local record integrity is distinct from source authentication or production evidence custody.

## Qualification still required

Local curricula are ordered lesson sequences. Programme and cohort administration, course module hierarchy, approved curriculum, institutional admissions rules, certification, hosted identity and retention, production custody, and independent educational qualification are separate requirements. This workspace does not expose those as operational features.
