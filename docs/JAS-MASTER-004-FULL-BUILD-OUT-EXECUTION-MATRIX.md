<!-- coderabbit-ai-generated:v1 -->

# JAS-MASTER-004 — Full Build-Out Execution Matrix

Repository copy of the task execution matrix. Repository source links are relative; evidence artifacts named as task outputs remain outside this repository. Original matrix SHA-256: `5f5a13c936591900764f49660247701de8eadf7870be27fc430e9396f583e770`.


**Disposition: PARTIAL — not release qualified.** Snapshot: 2026-12-26, task `fc3a5f72-3853-4772-abf8-2cbf7c854514`.

## Verified baseline and boundaries

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:aff873a5e9588bf9d14e95ac00d3099e7d8e133867e2781eaaecf36489e34a0a -->

- Canonical repository: `openportalmax/JURREAUISM-ART-FACTS-STUDIO-SCHOOL-JAS-.`. An independent remote clone resolved the published task branch and remote HEAD to `7fa574d6edf0f9d2cb35319b31d8ebdb87729378`; no `main` ref was advertised. Published root `7bfca3ed47f21d45765191c6faa4e541ab37d21c` and approved offline root `176c9edd43e2c1d682c1a7dd25c626ed83b974db` are distinct commits with the identical 71-file tree `6e906b56f149204344f07e6c4a4a6f18fb1a7976`. The published branch adds exactly `src/cloudflare-worker.js`, `test/cloudflare-worker.test.js`, and `wrangler.jsonc`. See the reconciliation log (task output: `JAS-CANONICAL-RECONCILIATION.log`). The canonical `main` choice and authorized publication remain open; neither history was overwritten.

<!-- /coderabbit-ai-generated:v1 -->
- The supplied Cloudflare log reports 17 static assets deployed before the Worker fix. It does not establish which commit is currently deployed, working private APIs, durable storage or institutional launch. Current source contains a public-only Worker; it returns 503 for private workspace/API paths. The existing Node/SQLite application and private workflows run locally. Cloudflare integration must preserve the existing Worker and its access boundaries.
<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:d3843771b0c2e08d7ebcb3548755b81307ea52e01a94682b059df82d01947b2d -->

- Earlier matrix-preparation checks verified the source manifest, Worker file hashes and remote refs, and reused the then-recorded 36-test suite, Wrangler dry-run and local Worker HTTP checks. The fresh comparison and test reruns are recorded below. Browser, live deployment, production security, supported hardware and independent qualification have not been verified by those checks. Previous execution evidence (task output: `JAS-MASTER-004-FULL-REPORT.md`) and initialization handoff (task output: `JAS-MASTER-004-WP001-HANDOFF.zip`) preserve earlier results.

<!-- /coderabbit-ai-generated:v1 -->
- `PARTIAL` means scoped source or prior local evidence exists; `NOT VERIFIED` means no relevant implementation was established by this review; `BLOCKED` means a specific prerequisite prevents full acceptance. None means approved or operational. A prerequisite listed below gates acceptance or the affected operation; unrelated work may proceed independently.
- Owners are **proposed planning leads**, not evidence of assignments, staffing, grants or execution. `TECH`, `CREATIVE`, etc. abbreviate the supplied canonical `ICV-` identities. All mappings, accountable humans and independent reviewers require verification. A Founder or independent reviewer named below is a required authority, not an appointment.
- Acceptance checks below are **outstanding targets** unless expressly identified as existing evidence. No public release, live payments, rights transfer, external dispatch or production activation is authorized by this matrix.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:a6a241d23400ffd91854f69527366be1203257c5ac0c46ebf1a18743dbd6943b -->

## Source snapshot verification — latest

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:319058b74618ea1f65d47a2ec6863e0427080fff09e0ad7792813a69c3a1cc54 -->

An independent remote clone and the preserved offline bundle (task output: `JAS-MASTER-004-WP001.bundle`) passed `git bundle verify` and `git fsck --full --strict`. The original manifest matches 71/71 current files. The published source ZIP (task output: `JAS-SOURCE-7FA574D.zip`) contains 74 files and has SHA-256 `9fa54a1dbf06fe2fb35cb18e214a9dc6e8ca330cc167f5cd497a81b64cb26be8`. Fresh `npm test` runs passed **34/34** from the offline bundle and **36/36** from the published-source ZIP; see test results (task output: `JAS-CANONICAL-TEST-RESULTS.log`). A structural audit found all 90 package IDs, titles and dependencies agree with `programme()`; each row has a proposed owner, evidence, gap and acceptance criterion, and its evidence links resolve. These checks do not establish canonical `main`, deployed-source identity, live integrations or independent qualification. Status counts remain **62 PARTIAL, 14 BLOCKED, 14 NOT VERIFIED; 0 accepted**.

<!-- /coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:84c96f9533a91135956a5f6950418332659607884a0cb323f28aecac2fa6163e -->

## Current local worktree increment

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:9fce9865155fb9e80f28afe57062f46b6635c873008f827a6b2587f14a50324e -->

WP027 now has private lesson authoring behind a separate explicit grant, integrated with existing assignments, student studies and local snapshot checks. The local test suite passes 40 tests; the hosted backend and independent qualification remain unverified. Current working statuses: **63 PARTIAL, 14 BLOCKED, 13 NOT VERIFIED; 0 accepted**. The earlier 62/14/14 count above describes the prior source snapshot.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:ca65aecf2a8b5851cbb6caa0c414a3b15f2f7a03baaf36255626fedb3ba492ee -->

**Adaptive workflow continuation (WP027–WP028, WP031, WP034, WP040, WP050, WP060–WP061, WP085).** The private School author can pin an exact [research revision](../src/school.js) that retains its WP040 Recovery citation after source corrections. The School link is visible only to the author. With an explicit local education scope and separate School authoring grant, the operator can provide a lesson reference in the existing [BEEMAX rehearsal](../src/workforce.js). The coordinator sees the lesson title and ID, while the student receives only assigned instructions. The [integrated HTTP regression](../test/server.test.js) shows a Research → Education → Creative handoff, interruption, verified restore and grading, plus rejection of corrupted links. These are local human handoffs; operating department mandates, authentic provenance, production custody and live ICV permissions are still unverified. No package status or Layer 03 authorization changed.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:47a86b631795fc350c5ac592ad46cb6ac490aa7ccb843008a368584df85dc3e6 -->

**Shared Preview verification (local synthetic workspace).** An instructor linked Research revision 1 while creating a lesson, assigned the lesson, opened the submitted Studio revision and graded it. The assigned student saw the instructions and score and could read their own study, but the instructor research read returned 404. An unassigned account received 404 for both. The coordinator reviewed the lesson reference without seeing the lesson instructions or research. This adds browser evidence to the existing WP027, WP028, WP031, WP034, WP040 and WP060 rehearsal evidence. The hosted, authority and independent acceptance gates remain open.

**WP027 and WP028 continuation.** [Local School curriculum and enrolment](school-curriculum.md) now supports ordered lessons, explicit learning objectives, immutable curriculum revisions, private course opening and capacity, version-pinned enrolment, withdrawal and access revocation. [HTTP regression](../test/server.test.js) exercises instructor and student isolation, two students competing for the last seat, duplicate requests, persistence across restore, pinned Research and Studio revisions, assessment and access revocation. [Snapshot verification](../src/database-integrity.js) rejects course links that resolve to a record in the wrong workspace. This is evidence for the existing WP027, WP028, WP031, WP034, WP035, WP040 and WP085 responsibilities. The original 90 rows and 63 PARTIAL / 14 BLOCKED / 13 NOT VERIFIED dispositions are unchanged; approved programmes, cohorts, hosted readiness and independent acceptance are open.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

## Critical shared dependencies


<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->
1. **Source and architecture:** reconcile approved offline and actual published history; recover/record JAS-ORG, STM-001, Candidate 006 and unresolved archive sources without stopping independent engineering.
2. **Worker and storage:** maintain public Worker; evaluate supported durable database and object storage against current SQLite and file contracts, including migration, identity, session, backup and recovery. No D1/R2 choice is assumed approved.
3. **Authority:** identify humans, scoped grants, service contracts, reviewers and actual ICV adapters before live coordination or external service integration.
4. **Artwork and commerce:** obtain authentic files, attribution and rights for affected releases; use synthetic fixtures elsewhere. Provider sandbox and commercial terms require their own authorization and tests.
5. **Qualification:** obtain independent MAX-REALITY authority and assessment; complete accessible, security, recovery, performance and operational evidence before release decisions.

## Work packages

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:0fd6d0601fb3a0790190992002c948b9e8fa589fc4efeafbeed3d1999ed4fa63 -->

### Phase A — Recovery and architecture

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:1369154b4fac3701abc2cc06cec51ea45633548b6366a04d645664476966d59f -->

| WP / deliverable | Status | Dependencies | Proposed lead | Existing evidence / source | Missing implementation or decision | Acceptance test / evidence required |
|---|---|---|---|---|---|---|
| **WP001** Repository source recovery | BLOCKED | — | TECH / Founder | Source manifest (task output: `JAS-MASTER-004-FULL-SOURCE.sha256`); independent clone and tree comparison (task output: `JAS-CANONICAL-RECONCILIATION.log`); bundle (task output: `JAS-MASTER-004-WP001.bundle`). The two root commits share a 71-file tree; the published task branch adds the Worker and two supporting files. | Determine the authorized `main` history and preserve both root commits; publish via an authorized repository write process. | Independently fetch canonical `main` and verify the chosen commit, parentage, source hashes and provenance. |
| **WP002** Historical project reconciliation | PARTIAL | WP001 | GOVERNANCE / RESEARCH | [src/recovery.js](../src/recovery.js), [src/source-integrity.js](../src/source-integrity.js), [src/workspace.js](../src/workspace.js) — Private source intake and recovery; historical archive completeness is unverified. | Recover or classify original WP001–015 and archive records; preserve reported counts and resolve conflicts. | Compare authenticated records to intake, versions and traceable discrepancy decisions. |
| **WP003** Canonical architecture reconstruction | PARTIAL | WP001, WP002 | EXEC / GOVERNANCE | [src/workspace.js](../src/workspace.js), [src/workforce.js](../src/workforce.js), [docs/milestone-16-workflows.md](../docs/milestone-16-workflows.md) — Private source intake only; authoritative organization and operators unverified. | Reconcile JAS-ORG, departments, ICV authority, BEEMAX and integration boundaries. | Review architecture and owner/parent map against recovered authorities and source. |
| **WP004** Requirements inventory | PARTIAL | — | EXEC / TECH | [src/programme.js](../src/programme.js), [src/recovery.js](../src/recovery.js), [docs/execution-baseline.md](../docs/execution-baseline.md) — Requirements and dependency consistency checked; canonical architecture and interfaces pending. | Complete requirement owners, acceptance criteria, versions and source traceability. | Audit each requirement against controlling evidence and a testable criterion. |
| **WP005** Dependency and integration mapping | PARTIAL | WP003, WP004 | TECH / EXEC | [src/programme.js](../src/programme.js), [src/recovery.js](../src/recovery.js), [docs/execution-baseline.md](../docs/execution-baseline.md) — Requirements and dependency consistency checked; canonical architecture and interfaces pending. | Map service contracts, data flows and actual prerequisites; resolve external interface gaps. | Validate dependency graph and exercise failure and handoff contracts. |
| **WP006** Technical implementation specification | PARTIAL | WP004, WP005 | TECH | [src/programme.js](../src/programme.js), [src/recovery.js](../src/recovery.js), [docs/execution-baseline.md](../docs/execution-baseline.md) — Requirements and dependency consistency checked; canonical architecture and interfaces pending. | Document an approved full-stack implementation specification and migration plan. | Independent review verifies each interface, acceptance test and compatibility constraint. |

<!-- /coderabbit-ai-generated:v1 -->

### Phase B — Application foundation

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:b94775e2bf42de1953fb1fd6644fe51aa64ee42106de3acbb8211532e5729bda -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:f83129dffded9b7447235810856246289834f19861bb996cdf20cd9d8ec31702 -->

| WP / deliverable | Status | Dependencies | Proposed lead | Existing evidence / source | Missing implementation or decision | Acceptance test / evidence required |
|---|---|---|---|---|---|---|
| **WP007** Repository structure | PARTIAL | — | TECH | [package.json](../package.json), [.github/workflows/ci.yml](../.github/workflows/ci.yml), [README.md](../README.md) — Task branch published; root source trees reconciled, canonical main and history selection outstanding. | Complete canonical source control, inventory and project conventions. | Fresh clone checks expected tree, history, CI configuration and no unintended files. |
| **WP008** Frontend application framework | PARTIAL | WP007 | TECH | [src/server.js](../src/server.js), [src/public-site.js](../src/public-site.js), [public/workspace.html](../public/workspace.html), [src/cloudflare-worker.js](../src/cloudflare-worker.js), [wrangler.jsonc](../wrangler.jsonc) — Existing rendered HTML and private hooks; no new framework adopted or full School lifecycle accepted. | Integrate application views on the supported runtime, with shared identity and error handling. | Browser exercises public and authenticated routes across desktop and mobile. |
| **WP009** Backend application services | PARTIAL | WP007 | TECH | [src/server.js](../src/server.js), [src/public-site.js](../src/public-site.js), [public/workspace.html](../public/workspace.html), [src/cloudflare-worker.js](../src/cloudflare-worker.js), [wrangler.jsonc](../wrangler.jsonc) — Existing rendered HTML and private hooks; no new framework adopted or full School lifecycle accepted. | Connect private APIs to the chosen Worker-compatible service and authorization boundary. | Integration checks read/write routes, errors, limits and unauthorized access. |
| **WP010** Database and persistence | PARTIAL | WP007 | TECH | [src/kernel.js](../src/kernel.js), [src/workspace.js](../src/workspace.js), [src/snapshot.js](../src/snapshot.js) — Local SQLite persistence and restart; read-only snapshot verification checks selected owner-scoped artwork and archive revision links. Hosted persistence remains unverified. | Choose durable storage and migrate SQLite data without losing records or history. | Restart and restore tests verify data, revisions, concurrency and migration integrity. |
| **WP011** Identity and authentication | PARTIAL | WP009, WP010 | TECH / GOVERNANCE | [src/access.js](../src/access.js), [src/school-access.js](../src/school-access.js), [src/workforce-access.js](../src/workforce-access.js) — Scoped local access checks; no security certification or hosted identity assessment. | Establish hosted authentication, session lifecycle, recovery and key rotation. | Test valid, invalid, expired and revoked sessions under HTTPS. |
| **WP012** Authorization and access control | PARTIAL | WP011 | GOVERNANCE / TECH | [src/access.js](../src/access.js), [src/school-access.js](../src/school-access.js), [src/workforce-access.js](../src/workforce-access.js) — Scoped local access checks; no security certification or hosted identity assessment. | Recover authorized roles and enforce scoped permissions across every operation. | Cross-user, role, object and revoked-grant tests deny unauthorized reads and writes. |
| **WP013** Application navigation and routing | PARTIAL | WP008 | TECH | [src/server.js](../src/server.js), [src/public-site.js](../src/public-site.js), [public/workspace.html](../public/workspace.html), [src/cloudflare-worker.js](../src/cloudflare-worker.js), [wrangler.jsonc](../wrangler.jsonc) — Existing rendered HTML and private hooks; no new framework adopted or full School lifecycle accepted. | Connect Cloudflare public routing and private workflows without breaking current Node routes. | Follow every internal link, search and workspace handoff; verify status and access. |
| **WP014** Configuration and environment management | PARTIAL | WP007 | TECH | [src/server.js](../src/server.js), [README.md](../README.md), [src/cloudflare-worker.js](../src/cloudflare-worker.js), [wrangler.jsonc](../wrangler.jsonc) — Loopback and opt-in sample configuration; hosted settings unverified. | Define separate local, test, staging and production configuration with secret handling. | Check startup, invalid configuration, secret exclusion and environment isolation. |

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

### Phase C — Artistic production

| WP / deliverable | Status | Dependencies | Proposed lead | Existing evidence / source | Missing implementation or decision | Acceptance test / evidence required |
|---|---|---|---|---|---|---|
| **WP015** MAX Canvas Art Engine | PARTIAL | WP008 | CREATIVE / TECH | [public/drawing.js](../public/drawing.js), [public/workspace.js](../public/workspace.js), [src/workspace.js](../src/workspace.js) — Basic canvas tools and pinned workspace revisions; PNG shown in source, professional artistic qualification unverified.; public/drawing.js + workspace: redo and PNG sizes (web033,068); professional fidelity still open | Extend basic canvas into a production workspace integrated with artwork identity and storage. | Create, save, reopen and revise artwork across sessions, checking access and lineage. |
| **WP016** Professional painting tools | PARTIAL | WP015 | CREATIVE / TECH | [public/drawing.js](../public/drawing.js), [public/workspace.js](../public/workspace.js), [src/workspace.js](../src/workspace.js) — Basic canvas tools and pinned workspace revisions; PNG shown in source, professional artistic qualification unverified.; public/drawing.js + workspace: redo and PNG sizes (web033,068); professional fidelity still open | Add professional brush, color and non-destructive editing controls. | Exercise tool settings, undo/redo, state persistence and representative artistic briefs. |
| **WP017** Image editing and compositing | NOT VERIFIED | WP015 | CREATIVE / TECH | No source evidence established | Implement layered image editing, transformations and compositing. | Import, edit layers, undo, reopen and compare a known reference image. |
| **WP018** Artistic rendering | PARTIAL | WP015 | CREATIVE / TECH | [public/drawing.js](../public/drawing.js) — public/drawing.js + workspace: redo and PNG sizes (web033,068); professional fidelity still open | Implement supported rendering and color-management pipeline. | Render controlled scenes across devices and compare fidelity with reference outputs. |
| **WP019** AI image-generation integration | BLOCKED | WP012, WP018 | CREATIVE / TECH | No source evidence established | Recover approved provider contract and scoped sandbox; add an authorized generation adapter. | Contract-test sandbox success, refusal, timeout, provenance and disabled live actions. |
| **WP020** MAX Artistic Intelligence | NOT VERIFIED | WP012, WP036 | CREATIVE / RESEARCH | No source evidence established | Implement evidence-grounded artistic assistance with governed recommendations. | Evaluate representative briefs, trace evidence and reject unsupported claims. |
| **WP021** MAX Lexicon | NOT VERIFIED | WP036 | RESEARCH / CREATIVE | No source evidence established | Recover or author approved lexicon entries with sources and versions. | Search and retrieve entries; verify attribution, history and uncertainty labels. |
| **WP022** Artistic identity consistency | NOT VERIFIED | WP021, WP062 | CREATIVE / TECH | No source evidence established | Use one shared MAX Identity contract to preserve artistic identity across authorized workflows. | Compare same-identity versions and reject unauthorized cross-identity access. |
| **WP023** Figure and intimate fine-art engines | NOT VERIFIED | WP016, WP018 | CREATIVE / EDUCATION | No source evidence established | Develop accepted figure and intimate fine-art tools and qualification criteria. | Run approved anatomy, editing and figure-art Q1–Q5 review cases. |
| **WP024** 3D sculpting and spatial creation | NOT VERIFIED | WP018 | CREATIVE / TECH | No source evidence established | Build spatial creation and 3D sculpting tools with persistent assets. | Create, edit, save, reopen and export a synthetic 3D object on supported devices. |
| **WP025** Artwork export and production validation | PARTIAL | WP016, WP017, WP018 | CREATIVE / TECH | [public/drawing.js](../public/drawing.js), [public/workspace.js](../public/workspace.js), [src/workspace.js](../src/workspace.js) — Basic canvas tools and pinned workspace revisions; PNG shown in source, professional artistic qualification unverified.; public/drawing.js + workspace: redo and PNG sizes (web033,068); professional fidelity still open | Qualify export resolutions, fidelity, profiles, non-destructive edits and lineage. | Compare rendered 1×/3×/6× PNG dimensions and image content; test reopening and rights metadata. |

### Phase D — JAS School

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:a7cae61748b52b7dd08876db409583e3a37a75eadd18e4967d56b2cd0ef48fd1 -->

| WP / deliverable | Status | Dependencies | Proposed lead | Existing evidence / source | Missing implementation or decision | Acceptance test / evidence required |
|---|---|---|---|---|---|---|
| **WP026** School interface | PARTIAL | WP008, WP013 | EDUCATION / TECH | [src/server.js](../src/server.js), [src/public-site.js](../src/public-site.js), [public/workspace.html](../public/workspace.html) — Existing rendered HTML and private hooks; no new framework adopted or full School lifecycle accepted. | Complete student and instructor portal on authenticated durable backend. | Test role-specific navigation and privacy from discovery through enrolled access. |
| **WP027** Curriculum management | PARTIAL | WP010, WP012 | EDUCATION | [src/school.js](../src/school.js), [src/school-access.js](../src/school-access.js), [test/server.test.js](../test/server.test.js) — Local private lesson drafts require a separately provisioned author grant; assigned lessons persist across restart and recovery. | Implement versioned curricula, approval, publication and course management. | Exercise owner grants, curriculum versions and denied edits. |
| **WP028** Courses and lessons | PARTIAL | WP026, WP027 | EDUCATION | [src/school.js](../src/school.js), [src/school-access.js](../src/school-access.js), [public/workspace.js](../public/workspace.js) — Private lessons can be authored, assigned and assessed locally; courses, approved curriculum and independent educational qualification remain unverified. | Replace illustrative local lessons with approved course and lesson lifecycle. | Create, revise and enroll in a course; verify lesson order and persistence. |
| **WP029** Interactive artistic instruction | NOT VERIFIED | WP028 | EDUCATION / CREATIVE | No source evidence established | Add interactive instruction tied to lessons, progress and accessibility. | Complete an accessible interactive lesson and resume after restart. |
| **WP030** Figure drawing and anatomy education | NOT VERIFIED | WP028 | EDUCATION / CREATIVE | No source evidence established | Develop and approve figure and anatomy learning materials and exercises. | Review curriculum for educational accuracy; complete and assess a representative exercise. |
| **WP031** Artistic exercises and assignments | PARTIAL | WP028 | EDUCATION | [src/school.js](../src/school.js), [src/school-access.js](../src/school-access.js), [public/workspace.js](../public/workspace.js) — Local assignments can use immutable private lessons and saved artwork studies; course enrollment and independent qualification remain unverified. | Integrate version-pinned exercises and assignments with course enrollment. | Assign, submit and retrieve exact revision; reject ungranted instructor and student. |
| **WP032** Student portfolios | PARTIAL | WP012, WP031 | EDUCATION / TECH | [public/workspace.js](../public/workspace.js) — public/workspace.js: private assessed portfolio and counts; graded portfolio UI not exercised | Complete portfolio organization and secure access, including revision history. | Add a graded artifact, reopen it and deny cross-student reads. |
| **WP033** Instructor tools | PARTIAL | WP012, WP031 | EDUCATION | [src/school.js](../src/school.js), [src/school-access.js](../src/school-access.js), [public/workspace.js](../public/workspace.js) — Local assignments, saved submission and grading; approved curriculum and independent educational qualification unverified. | Extend instructor tools for roster, assignments, feedback and course administration. | Exercise granted roster access, assignment lifecycle and grant revocation. |
| **WP034** Assessment and artistic critique | PARTIAL | WP033 | EDUCATION | [src/school.js](../src/school.js), [src/school-access.js](../src/school-access.js), [public/workspace.js](../public/workspace.js) — Local assignments, saved submission and grading; approved curriculum and independent educational qualification unverified. | Support governed critique, assessment revisions and feedback delivery. | Grade and revise feedback; verify exact submitted revision, audit trail and isolation. |
| **WP035** Student progression and records | PARTIAL | WP034 | EDUCATION / TECH | [public/workspace.js](../public/workspace.js) — public/workspace.js: private assessed portfolio and counts; graded portfolio UI not exercised | Implement enrollment, completion and durable student progression history. | Complete a course, restart and recover progress and assessment history. |

<!-- /coderabbit-ai-generated:v1 -->

### Phase E — Art Facts and research

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:351dcdac6ef8b13caf5fafa6d50fd6304044480d398b4f687e5bba17715f9ed7 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:2e70f7fe5682709e268aac2e373586e78e7512e49183cda72d989949332df065 -->

| WP / deliverable | Status | Dependencies | Proposed lead | Existing evidence / source | Missing implementation or decision | Acceptance test / evidence required |
|---|---|---|---|---|---|---|
| **WP036** Art Facts knowledge system | PARTIAL | WP010, WP012 | RESEARCH / TECH | [src/workspace.js](../src/workspace.js), [public/workspace.js](../public/workspace.js) — src/workspace.js + UI: searchable revisable research, unverified citations (test, web043–045) | Build a shared searchable, permission-aware knowledge system. | Index/retrieve records by classification and source with cross-user access denial. |
| **WP037** Artistic research library | PARTIAL | WP036 | RESEARCH | [src/workspace.js](../src/workspace.js), [public/workspace.js](../public/workspace.js) — src/workspace.js + UI: searchable revisable research, unverified citations (test, web043–045) | Create governed research collections and import/reference workflows. | Add and retrieve versioned research with source, author and access rights. |
| **WP038** Historical art references | NOT VERIFIED | WP036 | RESEARCH | No source evidence established | Recover and attribute historical references with source reliability. | Trace representative claims to documented sources and record conflicts. |
| **WP039** Jurreauism conceptual archive | NOT VERIFIED | WP036 | RESEARCH | No source evidence established | Reconcile Jurreauism conceptual records and distinguish artistic theory from facts. | Review original sources and verify search, versioning and classification. |
| **WP040** Research provenance and citations | PARTIAL | WP036 | RESEARCH / GOVERNANCE | [Workspace](../src/workspace.js), [snapshot verifier](../src/database-integrity.js), [regression](../test/server.test.js) — Private research revisions can link an exact Recovery record revision; snapshot verification checks the link and workspace ownership. Source authenticity and production custody remain unverified. | Expand citation validation, source revision and provenance relationships. | Edit research and recover original citation, author, time and source linkage. |
| **WP041** Artistic analysis and interpretation | PARTIAL | WP040 | RESEARCH / CREATIVE | [src/workspace.js](../src/workspace.js) — src/workspace.js + UI: searchable revisable research, unverified citations (test, web043–045) | Develop transparent artistic analysis with evidence and interpretation boundaries. | Review sample analyses for citations, uncertainty and separation from historical facts. |
| **WP042** Research publication workflows | PARTIAL | WP012, WP040 | RESEARCH / PUBLISHING | [src/workforce.js](../src/workforce.js), [src/workspace.js](../src/workspace.js), [docs/milestone-16-workflows.md](../docs/milestone-16-workflows.md) — Private editorial review handoff; release remains unauthorized. | Add editorial review, approval and controlled research release. | Route a pinned draft for independent review; reject unauthorized publication. |

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

### Phase F — Gallery, Museum and Archive

| WP / deliverable | Status | Dependencies | Proposed lead | Existing evidence / source | Missing implementation or decision | Acceptance test / evidence required |
|---|---|---|---|---|---|---|
| **WP043** JAS Gallery | PARTIAL | WP008, WP013 | CULTURE / CREATIVE | [src/exhibition.js](../src/exhibition.js), [public/exhibition.js](../public/exhibition.js), [public/exhibition.css](../public/exhibition.css), [src/cloudflare-worker.js](../src/cloudflare-worker.js), [wrangler.jsonc](../wrangler.jsonc) — Seven-stop private placement control; rendered performance, art rights and professional spatial assessment are separate. | Connect gallery display to approved artwork and public access controls. | Browse authenticated, rights-cleared fixtures; ensure private records are absent. |
| **WP044** Digital exhibitions | PARTIAL | WP043, WP045 | CULTURE / TECH | [src/exhibition.js](../src/exhibition.js), [public/exhibition.js](../public/exhibition.js), [public/exhibition.css](../public/exhibition.css) — Seven-stop private placement control; rendered performance, art rights and professional spatial assessment are separate. | Complete exhibition lifecycle and revision-consistent 2D/immersive experiences. | Verify all seven rooms, pinned revisions, navigation and 2D parity. |
| **WP045** Artwork collections | PARTIAL | WP010, WP012 | CULTURE / GOVERNANCE | [src/workspace.js](../src/workspace.js), [public/workspace.js](../public/workspace.js) — Workspace archive: collections, pinned inspection and artwork copy lineage (test, web097); public museum and authentic inventory open | Implement governed durable artwork collection management and search. | Create a collection and recover exact artwork revisions with scoped access. |
| **WP046** Curatorial workflows | PARTIAL | WP044, WP049 | CULTURE / GOVERNANCE | [src/exhibition.js](../src/exhibition.js), [public/exhibition.js](../public/exhibition.js), [public/exhibition.css](../public/exhibition.css) — Seven-stop private placement control; rendered performance, art rights and professional spatial assessment are separate. | Complete curatorial selection, review and approval with rights evidence. | Place a draft, review provenance and refuse publication without approval. |
| **WP047** Museum presentation | PARTIAL | WP045, WP046 | CULTURE / RESEARCH | [src/public-content.js](../src/public-content.js) — Workspace archive: collections, pinned inspection and artwork copy lineage (test, web097); public museum and authentic inventory open | Implement museum collections, interpretation and accessible public presentation. | Navigate a representative collection and verify citations, permissions and accessible view. |
| **WP048** Historical preservation | PARTIAL | WP049, WP050 | GOVERNANCE / TECH | [src/recovery.js](../src/recovery.js), [src/source-integrity.js](../src/source-integrity.js), [src/workspace.js](../src/workspace.js) — Private source intake and recovery; historical archive completeness is unverified. | Establish long-term preservation, checksums, custody and recovery procedures. | Restore preserved source bytes and revisions from a verified backup. |
| **WP049** Artwork provenance | PARTIAL | WP010, WP012 | GOVERNANCE | [src/workspace.js](../src/workspace.js), [src/source-integrity.js](../src/source-integrity.js), [src/commerce.js](../src/commerce.js) — Revision and rights reports remain private; no determination of ownership or licensing authorization.; Workspace archive: collections, pinned inspection and artwork copy lineage (test, web097); public museum and authentic inventory open | Authenticate original artwork, authorship, rights and version chain. | Trace an approved original to source and verify rights before release. |
| **WP050** Institutional archive | PARTIAL | WP010, WP012 | GOVERNANCE / TECH | [src/recovery.js](../src/recovery.js), [src/source-integrity.js](../src/source-integrity.js), [src/workspace.js](../src/workspace.js) — Private source intake and recovery; historical archive completeness is unverified.; Workspace archive: collections, pinned inspection and artwork copy lineage (test, web097); public museum and authentic inventory open | Integrate archive classification, retrieval, versioning and durable storage. | Recover each classification and exact revision after restore; test access isolation. |

### Phase G — Community and commerce

| WP / deliverable | Status | Dependencies | Proposed lead | Existing evidence / source | Missing implementation or decision | Acceptance test / evidence required |
|---|---|---|---|---|---|---|
| **WP051** Artist profiles | NOT VERIFIED | WP011, WP012 | MARKETING / GOVERNANCE | No source evidence established | Add artist profile lifecycle with ownership, consent and visibility controls. | Create, edit, restrict and retrieve profiles as authorized and unauthorized users. |
| **WP052** Community interaction | NOT VERIFIED | WP051 | MARKETING / OPERATIONS | No source evidence established | Implement moderated community interactions with explicit participant permissions. | Exercise posting, moderation, deletion policy and user isolation. |
| **WP053** Portfolio publishing | NOT VERIFIED | WP032, WP049, WP051 | CREATIVE / GOVERNANCE | No source evidence established | Publish portfolios only with artist, provenance and publication approval. | Verify approved release and denial after rights or permission revocation. |
| **WP054** MAX Marketplace integration | BLOCKED | WP055, WP056 | COMMERCE / TECH | No source evidence established | Recover MAX Marketplace contract and integrate only approved packages. | Contract-test signed-off handoff, idempotency, failure and no unauthorized listing. |
| **WP055** Artwork licensing | PARTIAL | WP012, WP049 | GOVERNANCE / COMMERCE | [src/workspace.js](../src/workspace.js), [src/source-integrity.js](../src/source-integrity.js), [src/commerce.js](../src/commerce.js) — Revision and rights reports remain private; no determination of ownership or licensing authorization. | Implement reviewable license terms and rights controls without granting unapproved rights. | Deny missing/expired rights and retain immutable review and permission history. |
| **WP056** Commercial asset catalog | PARTIAL | WP045, WP049 | COMMERCE / GOVERNANCE | [src/commerce.js](../src/commerce.js), [src/commerce-api.js](../src/commerce-api.js), [src/sandbox-payments.js](../src/sandbox-payments.js) — Local simulated orders, refunds and reconciliation; no provider or commerce release. | Complete controlled catalogue, editions and availability linked to archive revisions. | Test catalog integrity, approval changes and concurrent edition availability. |
| **WP057** Transaction integration | PARTIAL | WP054, WP056 | COMMERCE / TECH | [src/commerce.js](../src/commerce.js), [src/commerce-api.js](../src/commerce-api.js), [src/sandbox-payments.js](../src/sandbox-payments.js) — Local simulated orders, refunds and reconciliation; no provider or commerce release. | Connect approved payment sandbox, fulfillment and reconciliation; keep live disabled. | Test declined, duplicate, refunded and canceled payments and reconcile orders. |
| **WP058** Commercial reporting | PARTIAL | WP057 | COMMERCE / OPERATIONS | [src/commerce.js](../src/commerce.js), [src/commerce-api.js](../src/commerce-api.js), [src/sandbox-payments.js](../src/sandbox-payments.js) — Local simulated orders, refunds and reconciliation; no provider or commerce release. | Complete reconciled reporting with fees, taxes, refunds and access control. | Compare report totals to ledger by currency and deny unauthorized access. |

### Phase H — MAX ecosystem integration

| WP / deliverable | Status | Dependencies | Proposed lead | Existing evidence / source | Missing implementation or decision | Acceptance test / evidence required |
|---|---|---|---|---|---|---|
| **WP059** Portal-OS integration | BLOCKED | WP011, WP013 | TECH / EXEC | No source evidence established | Recover Portal-OS1 contract, identity mapping and integration authorization. | Run contract tests for sign-in, handoffs, failure and revoked access. |
| **WP060** BEEMAX orchestration | PARTIAL | WP009, WP010, WP012 | EXEC / TECH | [src/workforce.js](../src/workforce.js), [src/workforce-access.js](../src/workforce-access.js), [src/programme.js](../src/programme.js) — Human rehearsals and held work only; no live adapter or identity mapping. | Connect BEEMAX to authorized execution contracts and a durable workflow runtime. | Run governed multi-step dispatch, dependency and recovery tests with real receipts. |
| **WP061** ICV role coordination | BLOCKED | WP060 | EXEC / GOVERNANCE | [src/workforce.js](../src/workforce.js), [src/workforce-access.js](../src/workforce-access.js), [src/programme.js](../src/programme.js) — Human rehearsals and held work only; no live adapter or identity mapping. | Reconcile eleven ICV identities, accountable operators, scopes and adapters. | Qualify each ICV independently for granted execution, audit and revocation. |
| **WP062** MAX-IDENTITY integration | BLOCKED | WP011, WP012 | TECH / GOVERNANCE | No source evidence established | Recover shared MAX Identity contract and approved identity mapping. | Test identity mapping, scoped sessions, revocation and failure handling. |
| **WP063** MAX-MEMORY integration | BLOCKED | WP010, WP012 | TECH / GOVERNANCE | No source evidence established | Connect approved MAX Memory service with authorized versioned updates. | Test scoped retrieval, correction history and blocked unauthorized updates. |
| **WP064** MAX-KNOWLEDGE integration | BLOCKED | WP036 | RESEARCH / TECH | No source evidence established | Connect MAX Knowledge with source traceability and access controls. | Test retrieval, source attribution, conflict reporting and permission denial. |
| **WP065** MAX-MEDIA integration | BLOCKED | WP045, WP049 | TECH / GOVERNANCE | No source evidence established | Connect MAX Media under approved file, rights and version contracts. | Test upload/download integrity, version lineage and denied access. |
| **WP066** MAX-REALITY verification | BLOCKED | WP070 | Independent assessor | [docs/qualification-preparation.md](../docs/qualification-preparation.md), [src/workspace.js](../src/workspace.js) — Draft record and independent decision boundary only. No signed qualification. | Recover MAX-REALITY authority and appoint an independent assessor. | Verify appointment, independence, evidence handoff and signed findings. |
| **WP067** MAX-GOVERNANCE integration | BLOCKED | WP012, WP060 | GOVERNANCE / TECH | No source evidence established | Recover MAX Governance policy, decision and approval interface. | Test policy enforcement and Founder-reserved actions across service boundaries. |

### Phase I — Application qualification

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:ac1a708b0ffcaffeb4c44201c9c294574be1e668afda1bf3eebdf9e02e0b356b -->

| WP / deliverable | Status | Dependencies | Proposed lead | Existing evidence / source | Missing implementation or decision | Acceptance test / evidence required |
|---|---|---|---|---|---|---|
| **WP068** Unit testing | PARTIAL | — | TECH | [Test suite](../test) — Fresh clean-source regression: offline 34/34 and published 36/36; test results (task output: `JAS-CANONICAL-TEST-RESULTS.log`). Broader integrated qualification remains open. | Expand unit coverage for new logic and edge conditions. | Run all unit suites with declared versions and review missing branches. |
| **WP069** Integration testing | PARTIAL | — | TECH | [package.json](../package.json), [src/kernel.js](../src/kernel.js), [src/server.js](../src/server.js) — Fresh clean-source regression: offline 34/34 and published 36/36; test results (task output: `JAS-CANONICAL-TEST-RESULTS.log`). Broader integrated qualification remains open. | Expand multi-service integration tests for storage, authorization and recovery. | Exercise transactional handoffs, failures and restored state across components. |
| **WP070** End-to-end application testing | PARTIAL | — | TECH | [Qualification runbook](../docs/qualification-runbook.md); prior Preview evidence — Prior browser/performance evidence is scoped and historical. No fresh browser, accessibility or hardware benchmark in this turn. | Run complete browser user journeys against an authorized integrated environment. | Automate create-to-archive and School workflows with cross-user isolation. |
| **WP071** Security testing | PARTIAL | WP011, WP012 | Independent security reviewer | [src/access.js](../src/access.js), [src/school-access.js](../src/school-access.js), [src/workforce-access.js](../src/workforce-access.js) — Scoped local access checks; no security certification or hosted identity assessment. | Perform independent security assessment of deployed identity, access and data handling. | Pass critical authorization cases and verify remediation and independent review. |
| **WP072** Accessibility testing | PARTIAL | WP013 | TECH / accessibility reviewer | [Qualification runbook](../docs/qualification-runbook.md); prior sampled scans — Prior browser/performance evidence is scoped and historical. No fresh browser, accessibility or hardware benchmark in this turn. | Complete keyboard, screen-reader, reduced-motion and responsive qualification. | Record manual assistive testing and automated results on representative devices. |
| **WP073** Performance testing | PARTIAL | WP009 | TECH | [docs/qualification-runbook.md](../docs/qualification-runbook.md), [scripts/gallery-benchmark.mjs](../scripts/gallery-benchmark.mjs) — Prior browser/performance evidence is scoped and historical. No fresh browser, accessibility or hardware benchmark in this turn. | Measure supported-device performance and field metrics against approved thresholds. | Run repeatable 3D FPS, web vitals and load measurements with declared conditions. |
| **WP074** Artistic production qualification | PARTIAL | WP025 | Independent artistic reviewer | [src/art-quality.js](../src/art-quality.js), [public/art-quality.js](../public/art-quality.js) — Private weighted scoring only; approval and artistic acceptance separate. | Apply MAX-CAEQPS-001 with representative briefs and independent artistic reviewers. | Score nine dimensions on at least 30 briefs and document critical-failure overrides. |
| **WP075** Educational workflow qualification | PARTIAL | WP035 | Independent educator | [src/school.js](../src/school.js), [src/school-access.js](../src/school-access.js), [public/workspace.js](../public/workspace.js) — Local assignments, saved submission and grading; approved curriculum and independent educational qualification unverified. | Qualify complete enrollment-to-progression lifecycle against approved curriculum. | Independent educator verifies instruction, privacy, assessment and portfolio outcomes. |
| **WP076** Gallery and museum qualification | PARTIAL | WP047, WP049 | Independent curator / accessibility reviewer | [src/exhibition.js](../src/exhibition.js), [public/exhibition.js](../public/exhibition.js), [public/exhibition.css](../public/exhibition.css) — Seven-stop private placement control; rendered performance, art rights and professional spatial assessment are separate. | Qualify gallery and museum with authentic rights-cleared material. | Independent reviewers verify seven rooms, provenance, accessibility and performance. |
| **WP077** Commercial workflow qualification | PARTIAL | WP057 | Independent commerce reviewer | [src/commerce.js](../src/commerce.js), [src/commerce-api.js](../src/commerce-api.js), [src/sandbox-payments.js](../src/sandbox-payments.js) — Local simulated orders, refunds and reconciliation; no provider or commerce release. | Qualify controlled commercial provider sandbox and operational controls. | Independently reconcile payments, refunds, fulfillment and authorization failures. |
| **WP078** Regression testing | PARTIAL | WP068, WP069, WP070 | TECH | [package.json](../package.json), [src/kernel.js](../src/kernel.js), [src/server.js](../src/server.js) — Fresh clean-source regression: offline 34/34 and published 36/36; test results (task output: `JAS-CANONICAL-TEST-RESULTS.log`). Broader integrated qualification remains open. | Establish regression gates for all integrated paths and data migrations. | Rerun impacted unit, integration, browser, security and recovery suites after changes. |
| **WP079** Independent release review | BLOCKED | WP071, WP072, WP073, WP074, WP075, WP076, WP077, WP078 | Independent assessor | [docs/qualification-preparation.md](../docs/qualification-preparation.md), [src/workspace.js](../src/workspace.js) — Draft record and independent decision boundary only. No signed qualification. | Obtain appointed independent reviewer, conflict declaration and signed findings. | Assessor reproduces critical evidence, verifies remediation and records disposition. |

<!-- /coderabbit-ai-generated:v1 -->

### Phase J — Repository and release completion

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:c845e1cf01512221986ff81631962ff78917d0ae133d480caeb334ec4855d693 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:1b6948f9badd6768d22f97bb0a1cf8bf333c3afa97e0938d7b793c3e575fd1f2 -->

| WP / deliverable | Status | Dependencies | Proposed lead | Existing evidence / source | Missing implementation or decision | Acceptance test / evidence required |
|---|---|---|---|---|---|---|
| **WP080** Source-code inventory | PARTIAL | — | TECH / GOVERNANCE | [package.json](../package.json), [.github/workflows/ci.yml](../.github/workflows/ci.yml), [README.md](../README.md), [src/cloudflare-worker.js](../src/cloudflare-worker.js), [wrangler.jsonc](../wrangler.jsonc) — The 71-file offline and published root trees match; published HEAD contains 74 files, including three Worker additions. Canonical main is unresolved. | Inventory committed and external source, artifacts, authorship and provenance. | Compare complete tracked tree and manifests to the verified source and artifacts. |
| **WP081** Dependency verification | PARTIAL | WP080 | TECH | [package.json](../package.json), [README.md](../README.md), [docs/qualification-runbook.md](../docs/qualification-runbook.md) — Local dependency declaration and operating process; hosted build and launch approvals unresolved. | Audit runtime dependencies and pin/build inputs across environments. | Recreate dependency set and verify integrity, licenses and vulnerability findings. |
| **WP082** Build reproducibility | PARTIAL | WP081 | TECH | [package.json](../package.json), [.github/workflows/ci.yml](../.github/workflows/ci.yml), [README.md](../README.md) — Published task ref and clean-extraction tests verified; hosted CI execution and reproducible target builds remain unverified. | Make clean builds and environment provisioning repeatable for target runtime. | Build twice from clean source and compare declared artifacts and test results. |
| **WP083** Technical documentation | PARTIAL | — | TECH | [package.json](../package.json), [README.md](../README.md), [docs/qualification-runbook.md](../docs/qualification-runbook.md) — Local dependency declaration and operating process; hosted build and launch approvals unresolved. | Complete current architecture, interface, migration and developer documentation. | Reproduce developer setup, supported APIs and test instructions from clean checkout. |
| **WP084** Operational documentation | PARTIAL | WP083 | OPERATIONS / TECH | [package.json](../package.json), [README.md](../README.md), [docs/qualification-runbook.md](../docs/qualification-runbook.md) — Local dependency declaration and operating process; hosted build and launch approvals unresolved. | Document operations, identity, monitoring, incidents and release controls. | Operator rehearses documented procedures with synthetic isolated data. |
| **WP085** Application recovery procedures | PARTIAL | WP010 | OPERATIONS / TECH | [src/verify-snapshot.js](../src/verify-snapshot.js), [src/database-integrity.js](../src/database-integrity.js), [src/snapshot.js](../src/snapshot.js) — Synthetic restoration and corruption checks; read-only verification now checks selected owner-scoped artwork and archive revision links. Hosted recovery remains unverified. | Extend recovery to durable database and object storage and verify rollback. | Restore a known backup in isolation and compare data, files and checksums. |
| **WP086** Deployment package preparation | PARTIAL | WP014, WP082 | TECH / OPERATIONS | [package.json](../package.json), [README.md](../README.md), [docs/qualification-runbook.md](../docs/qualification-runbook.md), [src/cloudflare-worker.js](../src/cloudflare-worker.js), [wrangler.jsonc](../wrangler.jsonc) — Local dependency declaration and operating process; hosted build and launch approvals unresolved. | Prepare immutable deployment package with configuration and rollback evidence. | Build and install package in authorized staging; verify health and rollback. |
| **WP087** Release candidate | PARTIAL | WP079, WP085, WP086 | EXEC / independent reviewer | [src/programme.js](../src/programme.js), [docs/execution-baseline.md](../docs/execution-baseline.md) — Preserved candidate and held decisions; no qualified release, handover or Founder approval. | Assemble candidate only after mandatory independent and operational gates. | Verify artifact identities, signed findings, dependencies and unresolved defects. |
| **WP088** MAX-REALITY completion audit | BLOCKED | WP066, WP087 | Independent assessor | [docs/qualification-preparation.md](../docs/qualification-preparation.md), [src/workspace.js](../src/workspace.js) — Draft record and independent decision boundary only. No signed qualification. | Complete independent MAX-REALITY assessment under verified authority. | Assessor checks evidence and signs a traceable qualification disposition. |
| **WP089** Final implementation report | PARTIAL | WP080, WP088 | EXEC / TECH | [src/programme.js](../src/programme.js), [docs/execution-baseline.md](../docs/execution-baseline.md) — Preserved candidate and held decisions; no qualified release, handover or Founder approval. | Produce final evidence-backed implementation and risk report after audit. | Reconcile every package, commit, test result, exception and approval. |
| **WP090** Authorized repository handover | BLOCKED | WP089 | Founder / authorized recipient | [src/programme.js](../src/programme.js), [docs/execution-baseline.md](../docs/execution-baseline.md) — Preserved candidate and held decisions; no qualified release, handover or Founder approval. | Deliver approved source, recovery material and operations handover. | Authorized recipient verifies source, provenance, access and handover receipt. |

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->



<!-- /coderabbit-ai-generated:v1 -->## Evidence register and continuing work

- Preserved local candidate: source archive (task output: `JAS-MASTER-004-FULL-SOURCE.tar.gz`), source manifest (task output: `JAS-MASTER-004-FULL-SOURCE.sha256`), historical evidence manifest (task output: `JAS-MASTER-004-FULL-EVIDENCE.sha256`), and R4 handoff (task output: `JAS-MASTER-004-R4-HANDOFF.zip`).
- Earlier package-level mapping: Full Matrix (task output: `JAS-MASTER-004-FULL-MATRIX.csv`) (SHA-256 `06337da41603e391a2ccdbcb514ce0ca3f734e40266815d6061c7e5ae94824e6`). This matrix updates its evidence and preserves its dependency edges; source files are evidence of code, not proof of completion.
<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:76f97c10b66e5296270caeea108987788c1c8a5c60a85596e08c1c7a23c80694 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:52015a31d02689d25a6d536174177f2fe2108c2d0038ba5e7058c9283ed642da -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:dc540430e875a5dba1faeece4e51e5085f04b7f1585aa4691041e42e35eb4b6d -->

- Current local work, pending Apply: School lesson drafts and assignment authorization remain limited to the local Node/SQLite workspace. Snapshot verification checks selected School, artwork, archive and rights-evidence references and source metadata; `node --test test/verify-snapshot.test.js` passed 5/5 and `npm test` passed 42/42 on the working tree. These checks do not qualify WP027, WP028, WP031, WP034, WP049 or WP085, and hosted recovery remains open.
<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:da737acc460d14bc875c94f227e8f64cd3f65e3f4b20f2c47f3e9566969402d1 -->

- Pending Apply: the private BEEMAX view can select supporting ICVs and inspect held proposals and prerequisites. Local HTTP tests and a synthetic shared Preview exercise passed; this does not establish authorized dispatch or qualify WP060–WP061.
<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:7896462c567b87212e44aa38b0c505458fd97b5d0d8d6697af7e5b99500720b0 -->

- Exhibition 001: synthetic shared Preview exercised the seven-room guided route, direct room selection, 2D caption and label, revision pinning after an edit, and reduced-motion default and transition suppression. WP043–WP046 remain partial; original artwork, rights, assistive-technology and professional qualification remain open.
<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:b03276ad8fa8d8686778abb780708d407592fc0a72822b90454f1600a8989bb5 -->

- Local rehearsal: two synthetic accounts completed a held-proposal assignment, revision handoff, grant revocation and coordinator review in shared Preview. A private exhibition inventory showed one unverified rights report and remained empty to the other account. This demonstrates a local rehearsal, not authorized live ICV dispatch; WP060–WP061 remain open.
<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:2b680e55ff79962541e4a55a37fac9a5ad6c5c22559522344ed6bb3a70841d1d -->

- Milestone 16: a clean extraction of the 76-file local candidate passed 42/42 tests, including source revision privacy, editorial handoff to a synthetic ICV-PUBLISHING operator, and verification before restoring the local SQLite snapshot. WP002–WP003, WP042 and WP060–WP061 remain open; this does not authenticate organizational sources or authorize publication.
<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:bc37df9f1f3795c95b4202ae76def17e002a6eaea759a581af4262d5d5d2a9d0 -->

- Milestone 17: local regression now exercises account isolation, the most recent 100 visible rehearsals, no-store responses and operator grant revocation. `npm test` passed 43/43 on the working tree. Institutional authority, hosted operation and independent qualification remain open.
<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:c0cf70794cf9fff25787b34b0e9fc5e8b828786688ed1c872cd769159a17910e -->

- M18/M19: local regression checks interrupted rehearsals from accepted and changes-requested states across snapshot restores, and recovers both revisions of a private artwork review. `npm test` passed 43/43; artistic qualification and operational ICV execution remain unverified.
<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:42021be96f2eab960c91ebf243970fd626eba8d1bfbf69d669f90d51d6e78826 -->

- Sprint 12: local Preview verified directory search and a synthetic enquiry receipt. Regression tests exercised the rolling intake limit, expiration and record preservation; `npm test` passed 43/43. Hosted abuse controls, privacy operations and release remain unverified.
<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:6be389eef519c2de23d5fff69222acc021988bb10ebd6ba9ce3195ef9b272a1c -->

- Qualification preparation: snapshot verification now checks owner-scoped evidence revisions, recorded fingerprints, fixed targets and reserved decision fields. `npm test` passed 44/44 locally. It does not establish evidence authenticity, independent review or release authority.
- Local recovery drill: one verified SQLite copy restored School, Archive, source bytes and sandbox commerce reconciliation through a separate local server; separate synthetic instructor/student access and revocation were exercised in Preview. A 76-file clean extraction passed 44/44 tests. Hosted backup, rollback, production security and independent qualification remain open.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->
