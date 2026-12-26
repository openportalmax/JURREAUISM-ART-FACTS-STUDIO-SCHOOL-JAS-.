<!-- coderabbit-ai-generated:v1 -->

# NEW IMPLEMENTATION SPECIFICATION: Qualification preparation records

**Identifier/version:** JAS-QUALIFICATION-DRAFT-001 v1.  
**Source:** Founder directive MAX-INSTITUTE-OSIVA-JAS-001.  
**Authority status:** The directive authorizes integration preparation; MAX-INSTITUTE and OSIVA charters, appointment and review procedures have not been recovered. This specification is local engineering behavior, not an institutional charter or acceptance procedure.

An authenticated local workspace can create and revise private preparation records through `POST /api/records/qualification-draft`, list them through `GET /api/records/qualification-draft`, and retrieve a revision using `GET /api/records/qualification-draft/ID?version=N`. The account-scoped institutional overview reports their count. There is no user-facing qualification form in this increment.

The request includes a title, a target (`M18`–`M21`, a target such as `M18.13`, `WP001`–`WP010`, or `G001`–`G011`), reported criteria and their source, a reported implementing owner, optional proposed reviewer, competence, conflicts, findings, corrective actions and reassessment notes, and an `evidence` array. Each evidence reference contains `kind`, `id`, and integer `version`; it must point to an exact saved record owned by the same workspace. An attached Recovery source's recorded fingerprint is captured after checking its bytes. A fingerprint is not proof of authenticity, rights, independent custody or admissibility. Corrections use `baseVersion`; earlier revisions remain available and a target cannot be changed on an existing record.

These are preparation notes, not decisions. The server rejects claimed decisions, signatures, authority or release fields and always records disposition `BLOCKED`, authority and independence `unverified`, signature `not-signed`, and release `not-authorized`. A proposed reviewer or conflict statement is unverified text. No reviewer is assigned and no self-approval, PASS, certification or Founder decision can be issued through this interface. Actual signed decisions require recovered authority, competent independent reviewers, conflict procedures, evidence admissibility and a separately authorized implementation. All records are private to their creating account under existing local access controls; cross-account institutional collaboration is not implemented.

The local account name is not proof of institutional identity; database administrators can alter local data. The application does not establish tamper-proof records, hosted security, a functioning OSIVA office or production readiness. Never include credentials or sensitive material in case notes.
