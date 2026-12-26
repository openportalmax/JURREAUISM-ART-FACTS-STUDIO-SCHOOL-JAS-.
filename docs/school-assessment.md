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

The schema adds School tables and does not rewrite earlier studies or artwork. Submitted studies and grades are recorded once; this increment has no regrading or appeals workflow. It uses the existing illustrative lessons. Admissions, enrollment, approved curriculum, portfolios and institutional qualification remain separate work.
