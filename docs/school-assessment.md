<!-- coderabbit-ai-generated:v1 -->

# Local School assessment

This increment extends the local JAS workspace under WP031, WP033 and WP034. The existing sample lesson and study submission flow is unchanged. Assessment is a separate record: an assigned student links a study for the assigned lesson, then the assigned instructor reviews that artwork revision and records a score and feedback.

## Local operator setup

Provision the two accounts with `node src/access.js "Account name"`. An operator with access to the local database grants and revokes a specific instructor–student relationship:

```sh
node src/school-access.js grant "Instructor account" "Student account"
node src/school-access.js revoke "Instructor account" "Student account"
```

Set the same `JAS_DATABASE` for provisioning, grants and the application. In the School section, the granted instructor can create assignments for that student. The student submits a study for the matching lesson and selects it under the assignment. The instructor can then view the submitted artwork and record feedback. Use **Refresh assignments** to see changes made in a different session.

Granting access does not provide general workspace access. Only the assignment's student and its instructor with a current grant can see the assigned study. Revocation removes instructor access immediately and preserves the student's assessment history. A grant does not transfer ownership, authorize external release, or establish institutional authority.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:2e06d1442d6e7cbeaa1c0754f5373451db488b5e6d25788acc731a9e06ea414b -->

The schema adds School tables and does not rewrite earlier studies or artwork. Submitted studies and grades are recorded once; this increment has no regrading or appeals workflow. Admissions, enrollment, approved curriculum and institutional qualification remain separate work.

## Private lesson authoring

An operator may separately grant or revoke permission for a provisioned account to create private lesson drafts:

```sh
node src/school-access.js lesson-grant "Instructor account"
node src/school-access.js lesson-revoke "Instructor account"
```

The existing instructor–student grant alone does not authorize lesson creation. A lesson author can save a private title and instructions, then assign that lesson only to a student covered by a current instructor grant. The student can see the lesson only after assignment; other accounts cannot see the draft. Lesson drafts are immutable: create another draft for changed instructions. Existing assignments remain attached to the original lesson. Revoking authoring prevents new drafts and new assignments of authored lessons; revoking instructor access immediately removes instructor access to the student’s assignment. The student retains the assigned lesson and assessment history. Drafts do not establish approved curriculum or permission for public release.

Snapshot verification checks that assignments referring to private lessons still reference a lesson owned by their instructor. This is a local check; hosted storage, migration and independent educational qualification remain outstanding.

<!-- /coderabbit-ai-generated:v1 -->
