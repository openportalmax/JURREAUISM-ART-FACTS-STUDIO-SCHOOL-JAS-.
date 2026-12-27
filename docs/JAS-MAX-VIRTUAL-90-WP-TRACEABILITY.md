<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:c89732fc8e73a3518c4cf8a76f2a6ffdd2330f8fa70c7aa44b93a6b802daed24 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:aab1cabeaeb21a45af8782a03d6029b591fd5883358d69c7aacc184541f11554 -->

# JAS — 90-package architecture traceability

**NEW IMPLEMENTATION SPECIFICATION — v1.** Applicability is an engineering analysis of the current [matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md); it does not alter a package, grant authority or establish acceptance. The original title, dependency, proposed lead, implementation gap and acceptance target below are transcribed from that matrix. Status and source evidence remain authoritative in the linked matrix, including its qualification that leads and dependency edges are planning assumptions. Interface descriptions identify the related contract boundary, not a claim that an interface exists. Layer numbers refer to the [ordered register](JAS-MAX-VIRTUAL-15-LAYER-ARCHITECTURE-REGISTER.md).

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:bb90e9e6b40ac66772c717c91ee389a0af2acf838118f771208c20da4379080e -->

Each row is a many-to-many applicability assignment. Layer 01 supplies the institutional target; Layer 02 specifies system boundaries; other listed layers contribute the relevant component, contract, behavior, workflow, UX, intelligence, runtime, security, provider, test, reliability, operations and qualification work. Omissions mean no separate package-specific artifact is presently identified for that layer, not an exemption from applicable governance or security controls. Detailed interfaces and unresolved implementation choices are in [Layer 02](JAS-MAX-VIRTUAL-SYSTEMS-ENGINEERING-SPECIFICATION.md). Matrix dependencies are acceptance dependencies, not a ban on independent engineering.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:ad162e1af0e7e3a5dc42536dbf943a6b611959a39cce4c645cf32945d78ede8d -->

**Local continuation evidence.** WP040 and WP050 preserve the research and Recovery revisions used by WP027–WP028 lesson authors. WP031 and WP034 then deliver and assess a Studio study without disclosing the instructor's research pin. WP060–WP061 use the existing private dependency and review rehearsal; its education receipt identifies the immutable lesson, not its contents. WP085 verifies the new links before accepting a snapshot. See the [controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) and [integrated test](../test/server.test.js). This evidence note leaves the original package fields, dependencies, layer mappings, and dispositions in place.

**Curriculum and enrolment continuation.** WP027 supplies the ordered curriculum revisions and WP028 pins the revision a learner receives. Through the existing School and Studio interfaces, WP031 assignments use lessons from that revision, WP034 records the resulting feedback, and WP035 contributes local progress from distinct assessed lessons. WP040 source pins remain instructor-private. WP085 checks course references and ownership on restore. See the [School contracts](school-curriculum.md), [course service](../src/school-courses.js) and [HTTP and restore tests](../test/server.test.js). These are locally verified links between existing packages. No mapped layers, original package fields, authority boundaries or dispositions change.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

## WP001 — Repository source recovery

- **Institutional domain:** Architecture and source recovery
- **Applicable layers:** 01, 02, 04, 10, 12, 13, 14, 15
- **Matrix dependencies:** —
- **Matrix proposed lead:** TECH / Founder
- **Required interface boundary:** Git repository refs and source tree → history/manifest and provenance record.
- **Implementation deliverable / missing work (matrix):** Determine the authorized `main` history and preserve both root commits; publish via an authorized repository write process.
- **Verification and acceptance target (matrix):** Independently fetch canonical `main` and verify the chosen commit, parentage, source hashes and provenance.
- **Existing evidence and current status:** Matrix disposition: BLOCKED. Matrix source evidence: Source manifest (task output: `JAS-MASTER-004-FULL-SOURCE.sha256`); independent clone and tree comparison (task output: `JAS-CANONICAL-RECONCILIATION.log`); bundle (task output: `JAS-MASTER-004-WP001.bundle`). The two root commits share a 71-file tree; the published task branch adds the Worker and two supporting files. See [WP001 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP002 — Historical project reconciliation

- **Institutional domain:** Architecture and source recovery
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 10, 12, 15
- **Matrix dependencies:** WP001
- **Matrix proposed lead:** GOVERNANCE / RESEARCH
- **Required interface boundary:** Historical source custody → source revisions, identity reconciliation and evidence register.
- **Implementation deliverable / missing work (matrix):** Recover or classify original WP001–015 and archive records; preserve reported counts and resolve conflicts.
- **Verification and acceptance target (matrix):** Compare authenticated records to intake, versions and traceable discrepancy decisions.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/recovery.js](../src/recovery.js), [src/source-integrity.js](../src/source-integrity.js), [src/workspace.js](../src/workspace.js) — Private source intake and recovery; historical archive completeness is unverified. See [WP002 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP003 — Canonical architecture reconstruction

- **Institutional domain:** Architecture and source recovery
- **Applicable layers:** 01, 02, 03, 04, 06, 08, 10, 11, 12, 15
- **Matrix dependencies:** WP001, WP002
- **Matrix proposed lead:** EXEC / GOVERNANCE
- **Required interface boundary:** Historical organization sources and application records → department, authority and system ownership map.
- **Implementation deliverable / missing work (matrix):** Reconcile JAS-ORG, departments, ICV authority, BEEMAX and integration boundaries.
- **Verification and acceptance target (matrix):** Review architecture and owner/parent map against recovered authorities and source.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/workspace.js](../src/workspace.js), [src/workforce.js](../src/workforce.js), [docs/milestone-16-workflows.md](../docs/milestone-16-workflows.md) — Private source intake only; authoritative organization and operators unverified. See [WP003 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP004 — Requirements inventory

- **Institutional domain:** Architecture and source recovery
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 10, 12, 15
- **Matrix dependencies:** —
- **Matrix proposed lead:** EXEC / TECH
- **Required interface boundary:** Founder directives and matrix → versioned requirement, source and acceptance references.
- **Implementation deliverable / missing work (matrix):** Complete requirement owners, acceptance criteria, versions and source traceability.
- **Verification and acceptance target (matrix):** Audit each requirement against controlling evidence and a testable criterion.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/programme.js](../src/programme.js), [src/recovery.js](../src/recovery.js), [docs/execution-baseline.md](../docs/execution-baseline.md) — Requirements and dependency consistency checked; canonical architecture and interfaces pending. See [WP004 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP005 — Dependency and integration mapping

- **Institutional domain:** Architecture and source recovery
- **Applicable layers:** 01, 02, 03, 04, 06, 08, 09, 10, 11, 12, 13, 15
- **Matrix dependencies:** WP003, WP004
- **Matrix proposed lead:** TECH / EXEC
- **Required interface boundary:** Matrix dependency edges → versioned upstream/downstream data and interface graph.
- **Implementation deliverable / missing work (matrix):** Map service contracts, data flows and actual prerequisites; resolve external interface gaps.
- **Verification and acceptance target (matrix):** Validate dependency graph and exercise failure and handoff contracts.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/programme.js](../src/programme.js), [src/recovery.js](../src/recovery.js), [docs/execution-baseline.md](../docs/execution-baseline.md) — Requirements and dependency consistency checked; canonical architecture and interfaces pending. See [WP005 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP006 — Technical implementation specification

- **Institutional domain:** Architecture and source recovery
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15
- **Matrix dependencies:** WP004, WP005
- **Matrix proposed lead:** TECH
- **Required interface boundary:** Requirements and interfaces → component, migration, verification and operational specifications.
- **Implementation deliverable / missing work (matrix):** Document an approved full-stack implementation specification and migration plan.
- **Verification and acceptance target (matrix):** Independent review verifies each interface, acceptance test and compatibility constraint.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/programme.js](../src/programme.js), [src/recovery.js](../src/recovery.js), [docs/execution-baseline.md](../docs/execution-baseline.md) — Requirements and dependency consistency checked; canonical architecture and interfaces pending. See [WP006 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP007 — Repository structure

- **Institutional domain:** Shared application and infrastructure
- **Applicable layers:** 01, 02, 03, 09, 10, 12, 14, 15
- **Matrix dependencies:** —
- **Matrix proposed lead:** TECH
- **Required interface boundary:** Canonical repository and CI → versioned source tree, branch/history and conventions.
- **Implementation deliverable / missing work (matrix):** Complete canonical source control, inventory and project conventions.
- **Verification and acceptance target (matrix):** Fresh clone checks expected tree, history, CI configuration and no unintended files.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [package.json](../package.json), [.github/workflows/ci.yml](../.github/workflows/ci.yml), [README.md](../README.md) — Task branch published; root source trees reconciled, canonical main and history selection outstanding. See [WP007 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP008 — Frontend application framework

- **Institutional domain:** Shared application and infrastructure
- **Applicable layers:** 01, 02, 03, 04, 05, 07, 09, 10, 12, 13, 15
- **Matrix dependencies:** WP007
- **Matrix proposed lead:** TECH
- **Required interface boundary:** Public and private routes → browser, shared sessions and domain APIs.
- **Implementation deliverable / missing work (matrix):** Integrate application views on the supported runtime, with shared identity and error handling.
- **Verification and acceptance target (matrix):** Browser exercises public and authenticated routes across desktop and mobile.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/server.js](../src/server.js), [src/public-site.js](../src/public-site.js), [public/workspace.html](../public/workspace.html), [src/cloudflare-worker.js](../src/cloudflare-worker.js), [wrangler.jsonc](../wrangler.jsonc) — Existing rendered HTML and private hooks; no new framework adopted or full School lifecycle accepted. See [WP008 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP009 — Backend application services

- **Institutional domain:** Shared application and infrastructure
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 08, 09, 10, 11, 12, 13, 14, 15
- **Matrix dependencies:** WP007
- **Matrix proposed lead:** TECH
- **Required interface boundary:** Authenticated HTTP boundary → domain services, durable storage, audit and error responses.
- **Implementation deliverable / missing work (matrix):** Connect private APIs to the chosen Worker-compatible service and authorization boundary.
- **Verification and acceptance target (matrix):** Integration checks read/write routes, errors, limits and unauthorized access.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/server.js](../src/server.js), [src/public-site.js](../src/public-site.js), [public/workspace.html](../public/workspace.html), [src/cloudflare-worker.js](../src/cloudflare-worker.js), [wrangler.jsonc](../wrangler.jsonc) — Existing rendered HTML and private hooks; no new framework adopted or full School lifecycle accepted. See [WP009 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP010 — Database and persistence

- **Institutional domain:** Shared application and infrastructure
- **Applicable layers:** 01, 02, 03, 04, 05, 09, 10, 12, 13, 14, 15
- **Matrix dependencies:** WP007
- **Matrix proposed lead:** TECH
- **Required interface boundary:** Domain records and binary assets → durable database, object storage, migration and backup.
- **Implementation deliverable / missing work (matrix):** Choose durable storage and migrate SQLite data without losing records or history.
- **Verification and acceptance target (matrix):** Restart and restore tests verify data, revisions, concurrency and migration integrity.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/kernel.js](../src/kernel.js), [src/workspace.js](../src/workspace.js), [src/snapshot.js](../src/snapshot.js) — Local SQLite persistence and restart; read-only snapshot verification checks selected owner-scoped artwork and archive revision links. Hosted persistence remains unverified. See [WP010 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP011 — Identity and authentication

- **Institutional domain:** Shared application and infrastructure
- **Applicable layers:** 01, 02, 03, 04, 05, 07, 09, 10, 11, 12, 13, 14, 15
- **Matrix dependencies:** WP009, WP010
- **Matrix proposed lead:** TECH / GOVERNANCE
- **Required interface boundary:** Account and session provider → principal identity, expiry, revocation and scoped session.
- **Implementation deliverable / missing work (matrix):** Establish hosted authentication, session lifecycle, recovery and key rotation.
- **Verification and acceptance target (matrix):** Test valid, invalid, expired and revoked sessions under HTTPS.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/access.js](../src/access.js), [src/school-access.js](../src/school-access.js), [src/workforce-access.js](../src/workforce-access.js) — Scoped local access checks; no security certification or hosted identity assessment. See [WP011 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP012 — Authorization and access control

- **Institutional domain:** Shared application and infrastructure
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 08, 09, 10, 11, 12, 13, 15
- **Matrix dependencies:** WP011
- **Matrix proposed lead:** GOVERNANCE / TECH
- **Required interface boundary:** Principal, action and resource → authorization decision, grant version and audit.
- **Implementation deliverable / missing work (matrix):** Recover authorized roles and enforce scoped permissions across every operation.
- **Verification and acceptance target (matrix):** Cross-user, role, object and revoked-grant tests deny unauthorized reads and writes.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/access.js](../src/access.js), [src/school-access.js](../src/school-access.js), [src/workforce-access.js](../src/workforce-access.js) — Scoped local access checks; no security certification or hosted identity assessment. See [WP012 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP013 — Application navigation and routing

- **Institutional domain:** Shared application and infrastructure
- **Applicable layers:** 01, 02, 03, 04, 05, 07, 09, 10, 12, 13, 15
- **Matrix dependencies:** WP008
- **Matrix proposed lead:** TECH
- **Required interface boundary:** Public navigation and private session → route resolution, access checks and error states.
- **Implementation deliverable / missing work (matrix):** Connect Cloudflare public routing and private workflows without breaking current Node routes.
- **Verification and acceptance target (matrix):** Follow every internal link, search and workspace handoff; verify status and access.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/server.js](../src/server.js), [src/public-site.js](../src/public-site.js), [public/workspace.html](../public/workspace.html), [src/cloudflare-worker.js](../src/cloudflare-worker.js), [wrangler.jsonc](../wrangler.jsonc) — Existing rendered HTML and private hooks; no new framework adopted or full School lifecycle accepted. See [WP013 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP014 — Configuration and environment management

- **Institutional domain:** Shared application and infrastructure
- **Applicable layers:** 01, 02, 03, 04, 05, 09, 10, 11, 12, 13, 14, 15
- **Matrix dependencies:** WP007
- **Matrix proposed lead:** TECH
- **Required interface boundary:** Environment → validated configuration, storage isolation and secret references.
- **Implementation deliverable / missing work (matrix):** Define separate local, test, staging and production configuration with secret handling.
- **Verification and acceptance target (matrix):** Check startup, invalid configuration, secret exclusion and environment isolation.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/server.js](../src/server.js), [README.md](../README.md), [src/cloudflare-worker.js](../src/cloudflare-worker.js), [wrangler.jsonc](../wrangler.jsonc) — Loopback and opt-in sample configuration; hosted settings unverified. See [WP014 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP015 — MAX Canvas Art Engine

- **Institutional domain:** Studio and artistic production
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 09, 10, 12, 13, 15
- **Matrix dependencies:** WP008
- **Matrix proposed lead:** CREATIVE / TECH
- **Required interface boundary:** Creative project → artwork identity, editable canvas state, pinned revisions and persistence.
- **Implementation deliverable / missing work (matrix):** Extend basic canvas into a production workspace integrated with artwork identity and storage.
- **Verification and acceptance target (matrix):** Create, save, reopen and revise artwork across sessions, checking access and lineage.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [public/drawing.js](../public/drawing.js), [public/workspace.js](../public/workspace.js), [src/workspace.js](../src/workspace.js) — Basic canvas tools and pinned workspace revisions; PNG shown in source, professional artistic qualification unverified.; public/drawing.js + workspace: redo and PNG sizes (web033,068); professional fidelity still open See [WP015 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP016 — Professional painting tools

- **Institutional domain:** Studio and artistic production
- **Applicable layers:** 01, 02, 03, 04, 05, 07, 09, 10, 12, 13, 15
- **Matrix dependencies:** WP015
- **Matrix proposed lead:** CREATIVE / TECH
- **Required interface boundary:** Tool settings and user input → canvas stroke/brush state, undo history and revision.
- **Implementation deliverable / missing work (matrix):** Add professional brush, color and non-destructive editing controls.
- **Verification and acceptance target (matrix):** Exercise tool settings, undo/redo, state persistence and representative artistic briefs.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [public/drawing.js](../public/drawing.js), [public/workspace.js](../public/workspace.js), [src/workspace.js](../src/workspace.js) — Basic canvas tools and pinned workspace revisions; PNG shown in source, professional artistic qualification unverified.; public/drawing.js + workspace: redo and PNG sizes (web033,068); professional fidelity still open See [WP016 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP017 — Image editing and compositing

- **Institutional domain:** Studio and artistic production
- **Applicable layers:** 01, 02, 03, 04, 05, 07, 09, 10, 12, 13, 15
- **Matrix dependencies:** WP015
- **Matrix proposed lead:** CREATIVE / TECH
- **Required interface boundary:** Imported assets and layers → compositing operations, non-destructive state and export.
- **Implementation deliverable / missing work (matrix):** Implement layered image editing, transformations and compositing.
- **Verification and acceptance target (matrix):** Import, edit layers, undo, reopen and compare a known reference image.
- **Existing evidence and current status:** Matrix disposition: NOT VERIFIED. Matrix source evidence: No source evidence established See [WP017 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP018 — Artistic rendering

- **Institutional domain:** Studio and artistic production
- **Applicable layers:** 01, 02, 03, 04, 05, 07, 09, 10, 12, 13, 15
- **Matrix dependencies:** WP015
- **Matrix proposed lead:** CREATIVE / TECH
- **Required interface boundary:** Project and render settings → renderer, color handling, output image and reproducible comparison.
- **Implementation deliverable / missing work (matrix):** Implement supported rendering and color-management pipeline.
- **Verification and acceptance target (matrix):** Render controlled scenes across devices and compare fidelity with reference outputs.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [public/drawing.js](../public/drawing.js) — public/drawing.js + workspace: redo and PNG sizes (web033,068); professional fidelity still open See [WP018 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP019 — AI image-generation integration

- **Institutional domain:** Studio and artistic production
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 15
- **Matrix dependencies:** WP012, WP018
- **Matrix proposed lead:** CREATIVE / TECH
- **Required interface boundary:** Approved generation request → scoped provider adapter, source provenance and output receipt.
- **Implementation deliverable / missing work (matrix):** Recover approved provider contract and scoped sandbox; add an authorized generation adapter.
- **Verification and acceptance target (matrix):** Contract-test sandbox success, refusal, timeout, provenance and disabled live actions.
- **Existing evidence and current status:** Matrix disposition: BLOCKED. Matrix source evidence: No source evidence established See [WP019 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP020 — MAX Artistic Intelligence

- **Institutional domain:** Studio and artistic production
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 08, 10, 11, 12, 15
- **Matrix dependencies:** WP012, WP036
- **Matrix proposed lead:** CREATIVE / RESEARCH
- **Required interface boundary:** Creative brief and authorized source records → evidence-grounded assistance and uncertainty.
- **Implementation deliverable / missing work (matrix):** Implement evidence-grounded artistic assistance with governed recommendations.
- **Verification and acceptance target (matrix):** Evaluate representative briefs, trace evidence and reject unsupported claims.
- **Existing evidence and current status:** Matrix disposition: NOT VERIFIED. Matrix source evidence: No source evidence established See [WP020 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP021 — MAX Lexicon

- **Institutional domain:** Studio and artistic production
- **Applicable layers:** 01, 02, 03, 04, 05, 07, 10, 12, 15
- **Matrix dependencies:** WP036
- **Matrix proposed lead:** RESEARCH / CREATIVE
- **Required interface boundary:** Lexicon entry and source → versioned vocabulary retrieval and attribution.
- **Implementation deliverable / missing work (matrix):** Recover or author approved lexicon entries with sources and versions.
- **Verification and acceptance target (matrix):** Search and retrieve entries; verify attribution, history and uncertainty labels.
- **Existing evidence and current status:** Matrix disposition: NOT VERIFIED. Matrix source evidence: No source evidence established See [WP021 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP022 — Artistic identity consistency

- **Institutional domain:** Studio and artistic production
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 08, 10, 11, 12, 15
- **Matrix dependencies:** WP021, WP062
- **Matrix proposed lead:** CREATIVE / TECH
- **Required interface boundary:** Shared identity contract → creative identity references and access-scoped consistency checks.
- **Implementation deliverable / missing work (matrix):** Use one shared MAX Identity contract to preserve artistic identity across authorized workflows.
- **Verification and acceptance target (matrix):** Compare same-identity versions and reject unauthorized cross-identity access.
- **Existing evidence and current status:** Matrix disposition: NOT VERIFIED. Matrix source evidence: No source evidence established See [WP022 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP023 — Figure and intimate fine-art engines

- **Institutional domain:** Studio and artistic production
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 09, 10, 12, 13, 15
- **Matrix dependencies:** WP016, WP018
- **Matrix proposed lead:** CREATIVE / EDUCATION
- **Required interface boundary:** Figure-art input and tools → editable production state and Q1–Q5 evidence.
- **Implementation deliverable / missing work (matrix):** Develop accepted figure and intimate fine-art tools and qualification criteria.
- **Verification and acceptance target (matrix):** Run approved anatomy, editing and figure-art Q1–Q5 review cases.
- **Existing evidence and current status:** Matrix disposition: NOT VERIFIED. Matrix source evidence: No source evidence established See [WP023 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP024 — 3D sculpting and spatial creation

- **Institutional domain:** Studio and artistic production
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 09, 10, 12, 13, 15
- **Matrix dependencies:** WP018
- **Matrix proposed lead:** CREATIVE / TECH
- **Required interface boundary:** Spatial project and synthetic assets → edit, persistence, render and export.
- **Implementation deliverable / missing work (matrix):** Build spatial creation and 3D sculpting tools with persistent assets.
- **Verification and acceptance target (matrix):** Create, edit, save, reopen and export a synthetic 3D object on supported devices.
- **Existing evidence and current status:** Matrix disposition: NOT VERIFIED. Matrix source evidence: No source evidence established See [WP024 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP025 — Artwork export and production validation

- **Institutional domain:** Studio and artistic production
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 09, 10, 12, 13, 14, 15
- **Matrix dependencies:** WP016, WP017, WP018
- **Matrix proposed lead:** CREATIVE / TECH
- **Required interface boundary:** Pinned artwork and export settings → output bytes, dimensions, profile and provenance.
- **Implementation deliverable / missing work (matrix):** Qualify export resolutions, fidelity, profiles, non-destructive edits and lineage.
- **Verification and acceptance target (matrix):** Compare rendered 1×/3×/6× PNG dimensions and image content; test reopening and rights metadata.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [public/drawing.js](../public/drawing.js), [public/workspace.js](../public/workspace.js), [src/workspace.js](../src/workspace.js) — Basic canvas tools and pinned workspace revisions; PNG shown in source, professional artistic qualification unverified.; public/drawing.js + workspace: redo and PNG sizes (web033,068); professional fidelity still open See [WP025 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP026 — School interface

- **Institutional domain:** School and education
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 09, 10, 12, 13, 15
- **Matrix dependencies:** WP008, WP013
- **Matrix proposed lead:** EDUCATION / TECH
- **Required interface boundary:** Authenticated student/instructor → authorized navigation, School records and privacy states.
- **Implementation deliverable / missing work (matrix):** Complete student and instructor portal on authenticated durable backend.
- **Verification and acceptance target (matrix):** Test role-specific navigation and privacy from discovery through enrolled access.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/server.js](../src/server.js), [src/public-site.js](../src/public-site.js), [public/workspace.html](../public/workspace.html) — Existing rendered HTML and private hooks; no new framework adopted or full School lifecycle accepted. See [WP026 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP027 — Curriculum management

- **Institutional domain:** School and education
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 12, 14, 15
- **Matrix dependencies:** WP010, WP012
- **Matrix proposed lead:** EDUCATION
- **Required interface boundary:** Instructor authority → curriculum drafts, version, approval and course consumers.
- **Implementation deliverable / missing work (matrix):** Implement versioned curricula, approval, publication and course management.
- **Verification and acceptance target (matrix):** Exercise owner grants, curriculum versions and denied edits.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/school.js](../src/school.js), [src/school-access.js](../src/school-access.js), [test/server.test.js](../test/server.test.js) — Local private lesson drafts require a separately provisioned author grant; assigned lessons persist across restart and recovery. See [WP027 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP028 — Courses and lessons

- **Institutional domain:** School and education
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 12, 14, 15
- **Matrix dependencies:** WP026, WP027
- **Matrix proposed lead:** EDUCATION
- **Required interface boundary:** Curriculum version → course, lesson, enrollment and ordered learner access.
- **Implementation deliverable / missing work (matrix):** Replace illustrative local lessons with approved course and lesson lifecycle.
- **Verification and acceptance target (matrix):** Create, revise and enroll in a course; verify lesson order and persistence.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/school.js](../src/school.js), [src/school-access.js](../src/school-access.js), [public/workspace.js](../public/workspace.js) — Private lessons can be authored, assigned and assessed locally; courses, approved curriculum and independent educational qualification remain unverified. See [WP028 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP029 — Interactive artistic instruction

- **Institutional domain:** School and education
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 09, 10, 12, 13, 15
- **Matrix dependencies:** WP028
- **Matrix proposed lead:** EDUCATION / CREATIVE
- **Required interface boundary:** Lesson and student progress → interactive instruction and resumable state.
- **Implementation deliverable / missing work (matrix):** Add interactive instruction tied to lessons, progress and accessibility.
- **Verification and acceptance target (matrix):** Complete an accessible interactive lesson and resume after restart.
- **Existing evidence and current status:** Matrix disposition: NOT VERIFIED. Matrix source evidence: No source evidence established See [WP029 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP030 — Figure drawing and anatomy education

- **Institutional domain:** School and education
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 12, 15
- **Matrix dependencies:** WP028
- **Matrix proposed lead:** EDUCATION / CREATIVE
- **Required interface boundary:** Approved anatomy curriculum → figure exercise, instruction and educational review.
- **Implementation deliverable / missing work (matrix):** Develop and approve figure and anatomy learning materials and exercises.
- **Verification and acceptance target (matrix):** Review curriculum for educational accuracy; complete and assess a representative exercise.
- **Existing evidence and current status:** Matrix disposition: NOT VERIFIED. Matrix source evidence: No source evidence established See [WP030 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP031 — Artistic exercises and assignments

- **Institutional domain:** School and education
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 12, 15
- **Matrix dependencies:** WP028
- **Matrix proposed lead:** EDUCATION
- **Required interface boundary:** Instructor grant and lesson → assignment, student-owned study and pinned submission.
- **Implementation deliverable / missing work (matrix):** Integrate version-pinned exercises and assignments with course enrollment.
- **Verification and acceptance target (matrix):** Assign, submit and retrieve exact revision; reject ungranted instructor and student.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/school.js](../src/school.js), [src/school-access.js](../src/school-access.js), [public/workspace.js](../public/workspace.js) — Local assignments can use immutable private lessons and saved artwork studies; course enrollment and independent qualification remain unverified. See [WP031 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP032 — Student portfolios

- **Institutional domain:** School and education
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 12, 15
- **Matrix dependencies:** WP012, WP031
- **Matrix proposed lead:** EDUCATION / TECH
- **Required interface boundary:** Student and assessed work → access-scoped portfolio, exact revisions and visibility policy.
- **Implementation deliverable / missing work (matrix):** Complete portfolio organization and secure access, including revision history.
- **Verification and acceptance target (matrix):** Add a graded artifact, reopen it and deny cross-student reads.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [public/workspace.js](../public/workspace.js) — public/workspace.js: private assessed portfolio and counts; graded portfolio UI not exercised See [WP032 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP033 — Instructor tools

- **Institutional domain:** School and education
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 12, 14, 15
- **Matrix dependencies:** WP012, WP031
- **Matrix proposed lead:** EDUCATION
- **Required interface boundary:** Instructor–student grant → roster, assignment, feedback and revocation controls.
- **Implementation deliverable / missing work (matrix):** Extend instructor tools for roster, assignments, feedback and course administration.
- **Verification and acceptance target (matrix):** Exercise granted roster access, assignment lifecycle and grant revocation.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/school.js](../src/school.js), [src/school-access.js](../src/school-access.js), [public/workspace.js](../public/workspace.js) — Local assignments, saved submission and grading; approved curriculum and independent educational qualification unverified. See [WP033 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP034 — Assessment and artistic critique

- **Institutional domain:** School and education
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 12, 15
- **Matrix dependencies:** WP033
- **Matrix proposed lead:** EDUCATION
- **Required interface boundary:** Submitted study revision → assessment, critique history and student feedback.
- **Implementation deliverable / missing work (matrix):** Support governed critique, assessment revisions and feedback delivery.
- **Verification and acceptance target (matrix):** Grade and revise feedback; verify exact submitted revision, audit trail and isolation.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/school.js](../src/school.js), [src/school-access.js](../src/school-access.js), [public/workspace.js](../public/workspace.js) — Local assignments, saved submission and grading; approved curriculum and independent educational qualification unverified. See [WP034 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP035 — Student progression and records

- **Institutional domain:** School and education
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 12, 14, 15
- **Matrix dependencies:** WP034
- **Matrix proposed lead:** EDUCATION / TECH
- **Required interface boundary:** Enrollment and assessment → progression events and durable student history.
- **Implementation deliverable / missing work (matrix):** Implement enrollment, completion and durable student progression history.
- **Verification and acceptance target (matrix):** Complete a course, restart and recover progress and assessment history.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [public/workspace.js](../public/workspace.js) — public/workspace.js: private assessed portfolio and counts; graded portfolio UI not exercised See [WP035 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP036 — Art Facts knowledge system

- **Institutional domain:** Art Facts and research
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 11, 12, 15
- **Matrix dependencies:** WP010, WP012
- **Matrix proposed lead:** RESEARCH / TECH
- **Required interface boundary:** Permission-aware source and knowledge records → index, classification and retrieval.
- **Implementation deliverable / missing work (matrix):** Build a shared searchable, permission-aware knowledge system.
- **Verification and acceptance target (matrix):** Index/retrieve records by classification and source with cross-user access denial.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/workspace.js](../src/workspace.js), [public/workspace.js](../public/workspace.js) — src/workspace.js + UI: searchable revisable research, unverified citations (test, web043–045) See [WP036 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP037 — Artistic research library

- **Institutional domain:** Art Facts and research
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 11, 12, 15
- **Matrix dependencies:** WP036
- **Matrix proposed lead:** RESEARCH
- **Required interface boundary:** Research collections and references → source/version, author and retrieval interface.
- **Implementation deliverable / missing work (matrix):** Create governed research collections and import/reference workflows.
- **Verification and acceptance target (matrix):** Add and retrieve versioned research with source, author and access rights.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/workspace.js](../src/workspace.js), [public/workspace.js](../public/workspace.js) — src/workspace.js + UI: searchable revisable research, unverified citations (test, web043–045) See [WP037 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP038 — Historical art references

- **Institutional domain:** Art Facts and research
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 12, 15
- **Matrix dependencies:** WP036
- **Matrix proposed lead:** RESEARCH
- **Required interface boundary:** Historical source → citation, author, reliability and conflict record.
- **Implementation deliverable / missing work (matrix):** Recover and attribute historical references with source reliability.
- **Verification and acceptance target (matrix):** Trace representative claims to documented sources and record conflicts.
- **Existing evidence and current status:** Matrix disposition: NOT VERIFIED. Matrix source evidence: No source evidence established See [WP038 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP039 — Jurreauism conceptual archive

- **Institutional domain:** Art Facts and research
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 12, 15
- **Matrix dependencies:** WP036
- **Matrix proposed lead:** RESEARCH
- **Required interface boundary:** Jurreauism source → versioned conceptual record and theory classification.
- **Implementation deliverable / missing work (matrix):** Reconcile Jurreauism conceptual records and distinguish artistic theory from facts.
- **Verification and acceptance target (matrix):** Review original sources and verify search, versioning and classification.
- **Existing evidence and current status:** Matrix disposition: NOT VERIFIED. Matrix source evidence: No source evidence established See [WP039 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP040 — Research provenance and citations

- **Institutional domain:** Art Facts and research
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 11, 12, 15
- **Matrix dependencies:** WP036
- **Matrix proposed lead:** RESEARCH / GOVERNANCE
- **Required interface boundary:** Research claim → citation locator, source version, attribution and provenance history.
- **Implementation deliverable / missing work (matrix):** Expand citation validation, source revision and provenance relationships.
- **Verification and acceptance target (matrix):** Edit research and recover original citation, author, time and source linkage.
<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:437354ad9844b8198c5c0e4d14781d0cb5c29ac6ced68291c333bbfc3c27a5aa -->

- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [Workspace](../src/workspace.js), [snapshot verifier](../src/database-integrity.js), [regression](../test/server.test.js) — Private research revisions can link an exact Recovery record revision; snapshot verification checks the link and workspace ownership. Source authenticity and production custody remain unverified. See [WP040 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

<!-- /coderabbit-ai-generated:v1 -->

## WP041 — Artistic analysis and interpretation

- **Institutional domain:** Art Facts and research
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 08, 10, 12, 15
- **Matrix dependencies:** WP040
- **Matrix proposed lead:** RESEARCH / CREATIVE
- **Required interface boundary:** Research evidence and creative work → analysis, interpretation, uncertainty and review.
- **Implementation deliverable / missing work (matrix):** Develop transparent artistic analysis with evidence and interpretation boundaries.
- **Verification and acceptance target (matrix):** Review sample analyses for citations, uncertainty and separation from historical facts.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/workspace.js](../src/workspace.js) — src/workspace.js + UI: searchable revisable research, unverified citations (test, web043–045) See [WP041 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP042 — Research publication workflows

- **Institutional domain:** Art Facts and research
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 11, 12, 14, 15
- **Matrix dependencies:** WP012, WP040
- **Matrix proposed lead:** RESEARCH / PUBLISHING
- **Required interface boundary:** Research revision and rights decision → editorial review and authorized publication.
- **Implementation deliverable / missing work (matrix):** Add editorial review, approval and controlled research release.
- **Verification and acceptance target (matrix):** Route a pinned draft for independent review; reject unauthorized publication.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/workforce.js](../src/workforce.js), [src/workspace.js](../src/workspace.js), [docs/milestone-16-workflows.md](../docs/milestone-16-workflows.md) — Private editorial review handoff; release remains unauthorized. See [WP042 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP043 — JAS Gallery

- **Institutional domain:** Gallery, Museum and Archive
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 09, 10, 12, 13, 15
- **Matrix dependencies:** WP008, WP013
- **Matrix proposed lead:** CULTURE / CREATIVE
- **Required interface boundary:** Approved artwork revision → accessible gallery display, identity and rights check.
- **Implementation deliverable / missing work (matrix):** Connect gallery display to approved artwork and public access controls.
- **Verification and acceptance target (matrix):** Browse authenticated, rights-cleared fixtures; ensure private records are absent.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/exhibition.js](../src/exhibition.js), [public/exhibition.js](../public/exhibition.js), [public/exhibition.css](../public/exhibition.css), [src/cloudflare-worker.js](../src/cloudflare-worker.js), [wrangler.jsonc](../wrangler.jsonc) — Seven-stop private placement control; rendered performance, art rights and professional spatial assessment are separate. See [WP043 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP044 — Digital exhibitions

- **Institutional domain:** Gallery, Museum and Archive
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 09, 10, 12, 13, 15
- **Matrix dependencies:** WP043, WP045
- **Matrix proposed lead:** CULTURE / TECH
- **Required interface boundary:** Curatorial exhibition and artwork versions → room placement, 2D and immersive views.
- **Implementation deliverable / missing work (matrix):** Complete exhibition lifecycle and revision-consistent 2D/immersive experiences.
- **Verification and acceptance target (matrix):** Verify all seven rooms, pinned revisions, navigation and 2D parity.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/exhibition.js](../src/exhibition.js), [public/exhibition.js](../public/exhibition.js), [public/exhibition.css](../public/exhibition.css) — Seven-stop private placement control; rendered performance, art rights and professional spatial assessment are separate. See [WP044 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP045 — Artwork collections

- **Institutional domain:** Gallery, Museum and Archive
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 12, 15
- **Matrix dependencies:** WP010, WP012
- **Matrix proposed lead:** CULTURE / GOVERNANCE
- **Required interface boundary:** Archive/artwork revision → collection membership, search and scoped retrieval.
- **Implementation deliverable / missing work (matrix):** Implement governed durable artwork collection management and search.
- **Verification and acceptance target (matrix):** Create a collection and recover exact artwork revisions with scoped access.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/workspace.js](../src/workspace.js), [public/workspace.js](../public/workspace.js) — Workspace archive: collections, pinned inspection and artwork copy lineage (test, web097); public museum and authentic inventory open See [WP045 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP046 — Curatorial workflows

- **Institutional domain:** Gallery, Museum and Archive
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 12, 15
- **Matrix dependencies:** WP044, WP049
- **Matrix proposed lead:** CULTURE / GOVERNANCE
- **Required interface boundary:** Exhibition draft and rights evidence → curator review and approval decision.
- **Implementation deliverable / missing work (matrix):** Complete curatorial selection, review and approval with rights evidence.
- **Verification and acceptance target (matrix):** Place a draft, review provenance and refuse publication without approval.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/exhibition.js](../src/exhibition.js), [public/exhibition.js](../public/exhibition.js), [public/exhibition.css](../public/exhibition.css) — Seven-stop private placement control; rendered performance, art rights and professional spatial assessment are separate. See [WP046 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP047 — Museum presentation

- **Institutional domain:** Gallery, Museum and Archive
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 12, 13, 15
- **Matrix dependencies:** WP045, WP046
- **Matrix proposed lead:** CULTURE / RESEARCH
- **Required interface boundary:** Collection and research sources → interpretation, museum view and accessible presentation.
- **Implementation deliverable / missing work (matrix):** Implement museum collections, interpretation and accessible public presentation.
- **Verification and acceptance target (matrix):** Navigate a representative collection and verify citations, permissions and accessible view.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/public-content.js](../src/public-content.js) — Workspace archive: collections, pinned inspection and artwork copy lineage (test, web097); public museum and authentic inventory open See [WP047 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP048 — Historical preservation

- **Institutional domain:** Gallery, Museum and Archive
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 09, 10, 12, 13, 14, 15
- **Matrix dependencies:** WP049, WP050
- **Matrix proposed lead:** GOVERNANCE / TECH
- **Required interface boundary:** Preserved source bytes and custody → integrity checks, backup and restored copy.
- **Implementation deliverable / missing work (matrix):** Establish long-term preservation, checksums, custody and recovery procedures.
- **Verification and acceptance target (matrix):** Restore preserved source bytes and revisions from a verified backup.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/recovery.js](../src/recovery.js), [src/source-integrity.js](../src/source-integrity.js), [src/workspace.js](../src/workspace.js) — Private source intake and recovery; historical archive completeness is unverified. See [WP048 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP049 — Artwork provenance

- **Institutional domain:** Gallery, Museum and Archive
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 12, 15
- **Matrix dependencies:** WP010, WP012
- **Matrix proposed lead:** GOVERNANCE
- **Required interface boundary:** Artwork and source revisions → provenance, creator assertions, rights review and approval.
- **Implementation deliverable / missing work (matrix):** Authenticate original artwork, authorship, rights and version chain.
- **Verification and acceptance target (matrix):** Trace an approved original to source and verify rights before release.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/workspace.js](../src/workspace.js), [src/source-integrity.js](../src/source-integrity.js), [src/commerce.js](../src/commerce.js) — Revision and rights reports remain private; no determination of ownership or licensing authorization.; Workspace archive: collections, pinned inspection and artwork copy lineage (test, web097); public museum and authentic inventory open See [WP049 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP050 — Institutional archive

- **Institutional domain:** Gallery, Museum and Archive
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 09, 10, 12, 13, 14, 15
- **Matrix dependencies:** WP010, WP012
- **Matrix proposed lead:** GOVERNANCE / TECH
- **Required interface boundary:** Source/record revisions → archive classification, custody, search and recovery.
- **Implementation deliverable / missing work (matrix):** Integrate archive classification, retrieval, versioning and durable storage.
- **Verification and acceptance target (matrix):** Recover each classification and exact revision after restore; test access isolation.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/recovery.js](../src/recovery.js), [src/source-integrity.js](../src/source-integrity.js), [src/workspace.js](../src/workspace.js) — Private source intake and recovery; historical archive completeness is unverified.; Workspace archive: collections, pinned inspection and artwork copy lineage (test, web097); public museum and authentic inventory open See [WP050 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP051 — Artist profiles

- **Institutional domain:** Community and commerce
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 12, 15
- **Matrix dependencies:** WP011, WP012
- **Matrix proposed lead:** MARKETING / GOVERNANCE
- **Required interface boundary:** Account identity and consent → artist profile, ownership and visibility.
- **Implementation deliverable / missing work (matrix):** Add artist profile lifecycle with ownership, consent and visibility controls.
- **Verification and acceptance target (matrix):** Create, edit, restrict and retrieve profiles as authorized and unauthorized users.
- **Existing evidence and current status:** Matrix disposition: NOT VERIFIED. Matrix source evidence: No source evidence established See [WP051 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP052 — Community interaction

- **Institutional domain:** Community and commerce
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 09, 10, 12, 13, 15
- **Matrix dependencies:** WP051
- **Matrix proposed lead:** MARKETING / OPERATIONS
- **Required interface boundary:** Authorized profile and content → post, moderation decision and history.
- **Implementation deliverable / missing work (matrix):** Implement moderated community interactions with explicit participant permissions.
- **Verification and acceptance target (matrix):** Exercise posting, moderation, deletion policy and user isolation.
- **Existing evidence and current status:** Matrix disposition: NOT VERIFIED. Matrix source evidence: No source evidence established See [WP052 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP053 — Portfolio publishing

- **Institutional domain:** Community and commerce
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 11, 12, 14, 15
- **Matrix dependencies:** WP032, WP049, WP051
- **Matrix proposed lead:** CREATIVE / GOVERNANCE
- **Required interface boundary:** Portfolio revision and rights decision → publication approval and destination receipt.
- **Implementation deliverable / missing work (matrix):** Publish portfolios only with artist, provenance and publication approval.
- **Verification and acceptance target (matrix):** Verify approved release and denial after rights or permission revocation.
- **Existing evidence and current status:** Matrix disposition: NOT VERIFIED. Matrix source evidence: No source evidence established See [WP053 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP054 — MAX Marketplace integration

- **Institutional domain:** Community and commerce
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 08, 09, 10, 11, 12, 13, 14, 15
- **Matrix dependencies:** WP055, WP056
- **Matrix proposed lead:** COMMERCE / TECH
- **Required interface boundary:** Approved commercial package → MAX Marketplace contract, idempotent handoff and receipt.
- **Implementation deliverable / missing work (matrix):** Recover MAX Marketplace contract and integrate only approved packages.
- **Verification and acceptance target (matrix):** Contract-test signed-off handoff, idempotency, failure and no unauthorized listing.
- **Existing evidence and current status:** Matrix disposition: BLOCKED. Matrix source evidence: No source evidence established See [WP054 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP055 — Artwork licensing

- **Institutional domain:** Community and commerce
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 12, 14, 15
- **Matrix dependencies:** WP012, WP049
- **Matrix proposed lead:** GOVERNANCE / COMMERCE
- **Required interface boundary:** Artwork rights evidence → license terms, scoped decision and revocation history.
- **Implementation deliverable / missing work (matrix):** Implement reviewable license terms and rights controls without granting unapproved rights.
- **Verification and acceptance target (matrix):** Deny missing/expired rights and retain immutable review and permission history.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/workspace.js](../src/workspace.js), [src/source-integrity.js](../src/source-integrity.js), [src/commerce.js](../src/commerce.js) — Revision and rights reports remain private; no determination of ownership or licensing authorization. See [WP055 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP056 — Commercial asset catalog

- **Institutional domain:** Community and commerce
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 11, 12, 14, 15
- **Matrix dependencies:** WP045, WP049
- **Matrix proposed lead:** COMMERCE / GOVERNANCE
- **Required interface boundary:** Artwork/edition revision and approved price → catalog, availability and order input.
- **Implementation deliverable / missing work (matrix):** Complete controlled catalogue, editions and availability linked to archive revisions.
- **Verification and acceptance target (matrix):** Test catalog integrity, approval changes and concurrent edition availability.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/commerce.js](../src/commerce.js), [src/commerce-api.js](../src/commerce-api.js), [src/sandbox-payments.js](../src/sandbox-payments.js) — Local simulated orders, refunds and reconciliation; no provider or commerce release. See [WP056 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP057 — Transaction integration

- **Institutional domain:** Community and commerce
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 09, 10, 11, 12, 13, 14, 15
- **Matrix dependencies:** WP054, WP056
- **Matrix proposed lead:** COMMERCE / TECH
- **Required interface boundary:** Order and approved price → provider sandbox request, receipt, refund and reconciliation.
- **Implementation deliverable / missing work (matrix):** Connect approved payment sandbox, fulfillment and reconciliation; keep live disabled.
- **Verification and acceptance target (matrix):** Test declined, duplicate, refunded and canceled payments and reconcile orders.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/commerce.js](../src/commerce.js), [src/commerce-api.js](../src/commerce-api.js), [src/sandbox-payments.js](../src/sandbox-payments.js) — Local simulated orders, refunds and reconciliation; no provider or commerce release. See [WP057 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP058 — Commercial reporting

- **Institutional domain:** Community and commerce
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 11, 12, 13, 14, 15
- **Matrix dependencies:** WP057
- **Matrix proposed lead:** COMMERCE / OPERATIONS
- **Required interface boundary:** Orders, ledger, currency and fees → scoped financial report and reconciliation.
- **Implementation deliverable / missing work (matrix):** Complete reconciled reporting with fees, taxes, refunds and access control.
- **Verification and acceptance target (matrix):** Compare report totals to ledger by currency and deny unauthorized access.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/commerce.js](../src/commerce.js), [src/commerce-api.js](../src/commerce-api.js), [src/sandbox-payments.js](../src/sandbox-payments.js) — Local simulated orders, refunds and reconciliation; no provider or commerce release. See [WP058 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP059 — Portal-OS integration

- **Institutional domain:** MAX ecosystem integration
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 08, 09, 10, 11, 12, 13, 15
- **Matrix dependencies:** WP011, WP013
- **Matrix proposed lead:** TECH / EXEC
- **Required interface boundary:** JAS session → approved Portal-OS identity mapping, handoff and revocation.
- **Implementation deliverable / missing work (matrix):** Recover Portal-OS1 contract, identity mapping and integration authorization.
- **Verification and acceptance target (matrix):** Run contract tests for sign-in, handoffs, failure and revoked access.
- **Existing evidence and current status:** Matrix disposition: BLOCKED. Matrix source evidence: No source evidence established See [WP059 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP060 — BEEMAX orchestration

- **Institutional domain:** MAX ecosystem integration
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15
- **Matrix dependencies:** WP009, WP010, WP012
- **Matrix proposed lead:** EXEC / TECH
- **Required interface boundary:** Input and decision → dependencies, authorized adapter dispatch and execution receipt.
- **Implementation deliverable / missing work (matrix):** Connect BEEMAX to authorized execution contracts and a durable workflow runtime.
- **Verification and acceptance target (matrix):** Run governed multi-step dispatch, dependency and recovery tests with real receipts.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/workforce.js](../src/workforce.js), [src/workforce-access.js](../src/workforce-access.js), [src/programme.js](../src/programme.js) — Human rehearsals and held work only; no live adapter or identity mapping. See [WP060 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP061 — ICV role coordination

- **Institutional domain:** MAX ecosystem integration
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 08, 09, 10, 11, 12, 13, 14, 15
- **Matrix dependencies:** WP060
- **Matrix proposed lead:** EXEC / GOVERNANCE
- **Required interface boundary:** ICV identity and grants → scoped assignment, adapter capability and revocation.
- **Implementation deliverable / missing work (matrix):** Reconcile eleven ICV identities, accountable operators, scopes and adapters.
- **Verification and acceptance target (matrix):** Qualify each ICV independently for granted execution, audit and revocation.
- **Existing evidence and current status:** Matrix disposition: BLOCKED. Matrix source evidence: [src/workforce.js](../src/workforce.js), [src/workforce-access.js](../src/workforce-access.js), [src/programme.js](../src/programme.js) — Human rehearsals and held work only; no live adapter or identity mapping. See [WP061 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP062 — MAX-IDENTITY integration

- **Institutional domain:** MAX ecosystem integration
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 08, 09, 10, 11, 12, 13, 15
- **Matrix dependencies:** WP011, WP012
- **Matrix proposed lead:** TECH / GOVERNANCE
- **Required interface boundary:** JAS principal and shared identity → approved mapping, scoped session and failure response.
- **Implementation deliverable / missing work (matrix):** Recover shared MAX Identity contract and approved identity mapping.
- **Verification and acceptance target (matrix):** Test identity mapping, scoped sessions, revocation and failure handling.
- **Existing evidence and current status:** Matrix disposition: BLOCKED. Matrix source evidence: No source evidence established See [WP062 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP063 — MAX-MEMORY integration

- **Institutional domain:** MAX ecosystem integration
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 08, 09, 10, 11, 12, 13, 15
- **Matrix dependencies:** WP010, WP012
- **Matrix proposed lead:** TECH / GOVERNANCE
- **Required interface boundary:** Versioned memory record → authorized retrieval, correction and supersession.
- **Implementation deliverable / missing work (matrix):** Connect approved MAX Memory service with authorized versioned updates.
- **Verification and acceptance target (matrix):** Test scoped retrieval, correction history and blocked unauthorized updates.
- **Existing evidence and current status:** Matrix disposition: BLOCKED. Matrix source evidence: No source evidence established See [WP063 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP064 — MAX-KNOWLEDGE integration

- **Institutional domain:** MAX ecosystem integration
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 08, 09, 10, 11, 12, 13, 15
- **Matrix dependencies:** WP036
- **Matrix proposed lead:** RESEARCH / TECH
- **Required interface boundary:** Knowledge sources and claims → approved external retrieval, citations and access denial.
- **Implementation deliverable / missing work (matrix):** Connect MAX Knowledge with source traceability and access controls.
- **Verification and acceptance target (matrix):** Test retrieval, source attribution, conflict reporting and permission denial.
- **Existing evidence and current status:** Matrix disposition: BLOCKED. Matrix source evidence: No source evidence established See [WP064 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP065 — MAX-MEDIA integration

- **Institutional domain:** MAX ecosystem integration
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 09, 10, 11, 12, 13, 15
- **Matrix dependencies:** WP045, WP049
- **Matrix proposed lead:** TECH / GOVERNANCE
- **Required interface boundary:** Media artifact revision → approved file transfer, integrity and rights checks.
- **Implementation deliverable / missing work (matrix):** Connect MAX Media under approved file, rights and version contracts.
- **Verification and acceptance target (matrix):** Test upload/download integrity, version lineage and denied access.
- **Existing evidence and current status:** Matrix disposition: BLOCKED. Matrix source evidence: No source evidence established See [WP065 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP066 — MAX-REALITY verification

- **Institutional domain:** MAX ecosystem integration
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 09, 10, 11, 12, 14, 15
- **Matrix dependencies:** WP070
- **Matrix proposed lead:** Independent assessor
- **Required interface boundary:** Qualification evidence → independent assessor, findings, authority and signed decision.
- **Implementation deliverable / missing work (matrix):** Recover MAX-REALITY authority and appoint an independent assessor.
- **Verification and acceptance target (matrix):** Verify appointment, independence, evidence handoff and signed findings.
- **Existing evidence and current status:** Matrix disposition: BLOCKED. Matrix source evidence: [docs/qualification-preparation.md](../docs/qualification-preparation.md), [src/workspace.js](../src/workspace.js) — Draft record and independent decision boundary only. No signed qualification. See [WP066 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP067 — MAX-GOVERNANCE integration

- **Institutional domain:** MAX ecosystem integration
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 08, 09, 10, 11, 12, 13, 15
- **Matrix dependencies:** WP012, WP060
- **Matrix proposed lead:** GOVERNANCE / TECH
- **Required interface boundary:** JAS authority decision → external governance policy, reserved approval and enforcement.
- **Implementation deliverable / missing work (matrix):** Recover MAX Governance policy, decision and approval interface.
- **Verification and acceptance target (matrix):** Test policy enforcement and Founder-reserved actions across service boundaries.
- **Existing evidence and current status:** Matrix disposition: BLOCKED. Matrix source evidence: No source evidence established See [WP067 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP068 — Unit testing

- **Institutional domain:** Qualification and independent review
- **Applicable layers:** 01, 02, 03, 04, 05, 10, 12, 15
- **Matrix dependencies:** —
- **Matrix proposed lead:** TECH
- **Required interface boundary:** Component inputs and assertions → reproducible unit test results.
- **Implementation deliverable / missing work (matrix):** Expand unit coverage for new logic and edge conditions.
- **Verification and acceptance target (matrix):** Run all unit suites with declared versions and review missing branches.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [Test suite](../test) — Fresh clean-source regression: offline 34/34 and published 36/36; test results (task output: `JAS-CANONICAL-TEST-RESULTS.log`). Broader integrated qualification remains open. See [WP068 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP069 — Integration testing

- **Institutional domain:** Qualification and independent review
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 08, 09, 10, 11, 12, 13, 15
- **Matrix dependencies:** —
- **Matrix proposed lead:** TECH
- **Required interface boundary:** Domain handoffs and persistence → integration fixtures, outcomes and recovery evidence.
- **Implementation deliverable / missing work (matrix):** Expand multi-service integration tests for storage, authorization and recovery.
- **Verification and acceptance target (matrix):** Exercise transactional handoffs, failures and restored state across components.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [package.json](../package.json), [src/kernel.js](../src/kernel.js), [src/server.js](../src/server.js) — Fresh clean-source regression: offline 34/34 and published 36/36; test results (task output: `JAS-CANONICAL-TEST-RESULTS.log`). Broader integrated qualification remains open. See [WP069 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP070 — End-to-end application testing

- **Institutional domain:** Qualification and independent review
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 15
- **Matrix dependencies:** —
- **Matrix proposed lead:** TECH
- **Required interface boundary:** Browser user journeys and target environment → end-to-end results and isolation checks.
- **Implementation deliverable / missing work (matrix):** Run complete browser user journeys against an authorized integrated environment.
- **Verification and acceptance target (matrix):** Automate create-to-archive and School workflows with cross-user isolation.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [Qualification runbook](../docs/qualification-runbook.md); prior Preview evidence — Prior browser/performance evidence is scoped and historical. No fresh browser, accessibility or hardware benchmark in this turn. See [WP070 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP071 — Security testing

- **Institutional domain:** Qualification and independent review
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 15
- **Matrix dependencies:** WP011, WP012
- **Matrix proposed lead:** Independent security reviewer
- **Required interface boundary:** Identity, roles and protected operations → independent security test evidence.
- **Implementation deliverable / missing work (matrix):** Perform independent security assessment of deployed identity, access and data handling.
- **Verification and acceptance target (matrix):** Pass critical authorization cases and verify remediation and independent review.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/access.js](../src/access.js), [src/school-access.js](../src/school-access.js), [src/workforce-access.js](../src/workforce-access.js) — Scoped local access checks; no security certification or hosted identity assessment. See [WP071 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP072 — Accessibility testing

- **Institutional domain:** Qualification and independent review
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 12, 13, 15
- **Matrix dependencies:** WP013
- **Matrix proposed lead:** TECH / accessibility reviewer
- **Required interface boundary:** Interfaces and assistive technology → accessibility findings and remediation.
- **Implementation deliverable / missing work (matrix):** Complete keyboard, screen-reader, reduced-motion and responsive qualification.
- **Verification and acceptance target (matrix):** Record manual assistive testing and automated results on representative devices.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [Qualification runbook](../docs/qualification-runbook.md); prior sampled scans — Prior browser/performance evidence is scoped and historical. No fresh browser, accessibility or hardware benchmark in this turn. See [WP072 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP073 — Performance testing

- **Institutional domain:** Qualification and independent review
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 09, 10, 12, 13, 15
- **Matrix dependencies:** WP009
- **Matrix proposed lead:** TECH
- **Required interface boundary:** Workload and target runtime → measured performance, thresholds and reliability evidence.
- **Implementation deliverable / missing work (matrix):** Measure supported-device performance and field metrics against approved thresholds.
- **Verification and acceptance target (matrix):** Run repeatable 3D FPS, web vitals and load measurements with declared conditions.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [docs/qualification-runbook.md](../docs/qualification-runbook.md), [scripts/gallery-benchmark.mjs](../scripts/gallery-benchmark.mjs) — Prior browser/performance evidence is scoped and historical. No fresh browser, accessibility or hardware benchmark in this turn. See [WP073 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP074 — Artistic production qualification

- **Institutional domain:** Qualification and independent review
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 12, 15
- **Matrix dependencies:** WP025
- **Matrix proposed lead:** Independent artistic reviewer
- **Required interface boundary:** Creative output and representative briefs → independent weighted artistic review.
- **Implementation deliverable / missing work (matrix):** Apply MAX-CAEQPS-001 with representative briefs and independent artistic reviewers.
- **Verification and acceptance target (matrix):** Score nine dimensions on at least 30 briefs and document critical-failure overrides.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/art-quality.js](../src/art-quality.js), [public/art-quality.js](../public/art-quality.js) — Private weighted scoring only; approval and artistic acceptance separate. See [WP074 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP075 — Educational workflow qualification

- **Institutional domain:** Qualification and independent review
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 10, 12, 15
- **Matrix dependencies:** WP035
- **Matrix proposed lead:** Independent educator
- **Required interface boundary:** Enrollment, learning and assessment records → independent educational review.
- **Implementation deliverable / missing work (matrix):** Qualify complete enrollment-to-progression lifecycle against approved curriculum.
- **Verification and acceptance target (matrix):** Independent educator verifies instruction, privacy, assessment and portfolio outcomes.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/school.js](../src/school.js), [src/school-access.js](../src/school-access.js), [public/workspace.js](../public/workspace.js) — Local assignments, saved submission and grading; approved curriculum and independent educational qualification unverified. See [WP075 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP076 — Gallery and museum qualification

- **Institutional domain:** Qualification and independent review
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 09, 10, 12, 13, 15
- **Matrix dependencies:** WP047, WP049
- **Matrix proposed lead:** Independent curator / accessibility reviewer
- **Required interface boundary:** Exhibition, artwork rights and accessible views → independent curatorial assessment.
- **Implementation deliverable / missing work (matrix):** Qualify gallery and museum with authentic rights-cleared material.
- **Verification and acceptance target (matrix):** Independent reviewers verify seven rooms, provenance, accessibility and performance.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/exhibition.js](../src/exhibition.js), [public/exhibition.js](../public/exhibition.js), [public/exhibition.css](../public/exhibition.css) — Seven-stop private placement control; rendered performance, art rights and professional spatial assessment are separate. See [WP076 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP077 — Commercial workflow qualification

- **Institutional domain:** Qualification and independent review
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 09, 10, 11, 12, 13, 15
- **Matrix dependencies:** WP057
- **Matrix proposed lead:** Independent commerce reviewer
- **Required interface boundary:** Sandbox orders and provider receipts → independent reconciliation and commerce review.
- **Implementation deliverable / missing work (matrix):** Qualify controlled commercial provider sandbox and operational controls.
- **Verification and acceptance target (matrix):** Independently reconcile payments, refunds, fulfillment and authorization failures.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/commerce.js](../src/commerce.js), [src/commerce-api.js](../src/commerce-api.js), [src/sandbox-payments.js](../src/sandbox-payments.js) — Local simulated orders, refunds and reconciliation; no provider or commerce release. See [WP077 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP078 — Regression testing

- **Institutional domain:** Qualification and independent review
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 15
- **Matrix dependencies:** WP068, WP069, WP070
- **Matrix proposed lead:** TECH
- **Required interface boundary:** Changed inputs and prior accepted behavior → regression results and defect disposition.
- **Implementation deliverable / missing work (matrix):** Establish regression gates for all integrated paths and data migrations.
- **Verification and acceptance target (matrix):** Rerun impacted unit, integration, browser, security and recovery suites after changes.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [package.json](../package.json), [src/kernel.js](../src/kernel.js), [src/server.js](../src/server.js) — Fresh clean-source regression: offline 34/34 and published 36/36; test results (task output: `JAS-CANONICAL-TEST-RESULTS.log`). Broader integrated qualification remains open. See [WP078 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP079 — Independent release review

- **Institutional domain:** Qualification and independent review
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15
- **Matrix dependencies:** WP071, WP072, WP073, WP074, WP075, WP076, WP077, WP078
- **Matrix proposed lead:** Independent assessor
- **Required interface boundary:** Qualified evidence and unresolved defects → independent release review and findings.
- **Implementation deliverable / missing work (matrix):** Obtain appointed independent reviewer, conflict declaration and signed findings.
- **Verification and acceptance target (matrix):** Assessor reproduces critical evidence, verifies remediation and records disposition.
- **Existing evidence and current status:** Matrix disposition: BLOCKED. Matrix source evidence: [docs/qualification-preparation.md](../docs/qualification-preparation.md), [src/workspace.js](../src/workspace.js) — Draft record and independent decision boundary only. No signed qualification. See [WP079 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP080 — Source-code inventory

- **Institutional domain:** Repository and release
- **Applicable layers:** 01, 02, 03, 04, 09, 10, 12, 14, 15
- **Matrix dependencies:** —
- **Matrix proposed lead:** TECH / GOVERNANCE
- **Required interface boundary:** Tracked and external sources → source inventory, hashes and authorship evidence.
- **Implementation deliverable / missing work (matrix):** Inventory committed and external source, artifacts, authorship and provenance.
- **Verification and acceptance target (matrix):** Compare complete tracked tree and manifests to the verified source and artifacts.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [package.json](../package.json), [.github/workflows/ci.yml](../.github/workflows/ci.yml), [README.md](../README.md), [src/cloudflare-worker.js](../src/cloudflare-worker.js), [wrangler.jsonc](../wrangler.jsonc) — The 71-file offline and published root trees match; published HEAD contains 74 files, including three Worker additions. Canonical main is unresolved. See [WP080 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP081 — Dependency verification

- **Institutional domain:** Repository and release
- **Applicable layers:** 01, 02, 03, 04, 09, 10, 11, 12, 13, 14, 15
- **Matrix dependencies:** WP080
- **Matrix proposed lead:** TECH
- **Required interface boundary:** Dependency declarations and runtime → version, integrity and license inventory.
- **Implementation deliverable / missing work (matrix):** Audit runtime dependencies and pin/build inputs across environments.
- **Verification and acceptance target (matrix):** Recreate dependency set and verify integrity, licenses and vulnerability findings.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [package.json](../package.json), [README.md](../README.md), [docs/qualification-runbook.md](../docs/qualification-runbook.md) — Local dependency declaration and operating process; hosted build and launch approvals unresolved. See [WP081 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP082 — Build reproducibility

- **Institutional domain:** Repository and release
- **Applicable layers:** 01, 02, 03, 09, 10, 12, 13, 14, 15
- **Matrix dependencies:** WP081
- **Matrix proposed lead:** TECH
- **Required interface boundary:** Source and pinned inputs → repeatable builds and comparable artifact identities.
- **Implementation deliverable / missing work (matrix):** Make clean builds and environment provisioning repeatable for target runtime.
- **Verification and acceptance target (matrix):** Build twice from clean source and compare declared artifacts and test results.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [package.json](../package.json), [.github/workflows/ci.yml](../.github/workflows/ci.yml), [README.md](../README.md) — Published task ref and clean-extraction tests verified; hosted CI execution and reproducible target builds remain unverified. See [WP082 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP083 — Technical documentation

- **Institutional domain:** Repository and release
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 08, 09, 10, 11, 12, 13, 14, 15
- **Matrix dependencies:** —
- **Matrix proposed lead:** TECH
- **Required interface boundary:** Code and architecture contracts → reproducible developer documentation.
- **Implementation deliverable / missing work (matrix):** Complete current architecture, interface, migration and developer documentation.
- **Verification and acceptance target (matrix):** Reproduce developer setup, supported APIs and test instructions from clean checkout.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [package.json](../package.json), [README.md](../README.md), [docs/qualification-runbook.md](../docs/qualification-runbook.md) — Local dependency declaration and operating process; hosted build and launch approvals unresolved. See [WP083 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP084 — Operational documentation

- **Institutional domain:** Repository and release
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 08, 09, 10, 11, 12, 13, 14, 15
- **Matrix dependencies:** WP083
- **Matrix proposed lead:** OPERATIONS / TECH
- **Required interface boundary:** Runtime and operating roles → runbooks, incidents, monitoring and release controls.
- **Implementation deliverable / missing work (matrix):** Document operations, identity, monitoring, incidents and release controls.
- **Verification and acceptance target (matrix):** Operator rehearses documented procedures with synthetic isolated data.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [package.json](../package.json), [README.md](../README.md), [docs/qualification-runbook.md](../docs/qualification-runbook.md) — Local dependency declaration and operating process; hosted build and launch approvals unresolved. See [WP084 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP085 — Application recovery procedures

- **Institutional domain:** Repository and release
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 09, 10, 12, 13, 14, 15
- **Matrix dependencies:** WP010
- **Matrix proposed lead:** OPERATIONS / TECH
- **Required interface boundary:** Backup, storage and identity → isolated restore, reconciliation and rollback evidence.
- **Implementation deliverable / missing work (matrix):** Extend recovery to durable database and object storage and verify rollback.
- **Verification and acceptance target (matrix):** Restore a known backup in isolation and compare data, files and checksums.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/verify-snapshot.js](../src/verify-snapshot.js), [src/database-integrity.js](../src/database-integrity.js), [src/snapshot.js](../src/snapshot.js) — Synthetic restoration and corruption checks; read-only verification now checks selected owner-scoped artwork and archive revision links. Hosted recovery remains unverified. See [WP085 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP086 — Deployment package preparation

- **Institutional domain:** Repository and release
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 09, 10, 11, 12, 13, 14, 15
- **Matrix dependencies:** WP014, WP082
- **Matrix proposed lead:** TECH / OPERATIONS
- **Required interface boundary:** Source, build, configuration and credentials references → authorized deployment package.
- **Implementation deliverable / missing work (matrix):** Prepare immutable deployment package with configuration and rollback evidence.
- **Verification and acceptance target (matrix):** Build and install package in authorized staging; verify health and rollback.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [package.json](../package.json), [README.md](../README.md), [docs/qualification-runbook.md](../docs/qualification-runbook.md), [src/cloudflare-worker.js](../src/cloudflare-worker.js), [wrangler.jsonc](../wrangler.jsonc) — Local dependency declaration and operating process; hosted build and launch approvals unresolved. See [WP086 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP087 — Release candidate

- **Institutional domain:** Repository and release
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 09, 10, 11, 12, 13, 14, 15
- **Matrix dependencies:** WP079, WP085, WP086
- **Matrix proposed lead:** EXEC / independent reviewer
- **Required interface boundary:** Qualified build, test evidence and approvals → identified release candidate.
- **Implementation deliverable / missing work (matrix):** Assemble candidate only after mandatory independent and operational gates.
- **Verification and acceptance target (matrix):** Verify artifact identities, signed findings, dependencies and unresolved defects.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/programme.js](../src/programme.js), [docs/execution-baseline.md](../docs/execution-baseline.md) — Preserved candidate and held decisions; no qualified release, handover or Founder approval. See [WP087 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP088 — MAX-REALITY completion audit

- **Institutional domain:** Repository and release
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 08, 09, 10, 11, 12, 13, 14, 15
- **Matrix dependencies:** WP066, WP087
- **Matrix proposed lead:** Independent assessor
- **Required interface boundary:** Complete candidate and evidence → independent MAX-REALITY review disposition.
- **Implementation deliverable / missing work (matrix):** Complete independent MAX-REALITY assessment under verified authority.
- **Verification and acceptance target (matrix):** Assessor checks evidence and signs a traceable qualification disposition.
- **Existing evidence and current status:** Matrix disposition: BLOCKED. Matrix source evidence: [docs/qualification-preparation.md](../docs/qualification-preparation.md), [src/workspace.js](../src/workspace.js) — Draft record and independent decision boundary only. No signed qualification. See [WP088 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP089 — Final implementation report

- **Institutional domain:** Repository and release
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 08, 09, 10, 11, 12, 13, 14, 15
- **Matrix dependencies:** WP080, WP088
- **Matrix proposed lead:** EXEC / TECH
- **Required interface boundary:** Package, implementation, test and qualification records → final report.
- **Implementation deliverable / missing work (matrix):** Produce final evidence-backed implementation and risk report after audit.
- **Verification and acceptance target (matrix):** Reconcile every package, commit, test result, exception and approval.
- **Existing evidence and current status:** Matrix disposition: PARTIAL. Matrix source evidence: [src/programme.js](../src/programme.js), [docs/execution-baseline.md](../docs/execution-baseline.md) — Preserved candidate and held decisions; no qualified release, handover or Founder approval. See [WP089 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.

## WP090 — Authorized repository handover

- **Institutional domain:** Repository and release
- **Applicable layers:** 01, 02, 03, 04, 05, 06, 09, 10, 12, 13, 14, 15
- **Matrix dependencies:** WP089
- **Matrix proposed lead:** Founder / authorized recipient
- **Required interface boundary:** Approved source, operations and recipient authority → authorized handover receipt.
- **Implementation deliverable / missing work (matrix):** Deliver approved source, recovery material and operations handover.
- **Verification and acceptance target (matrix):** Authorized recipient verifies source, provenance, access and handover receipt.
- **Existing evidence and current status:** Matrix disposition: BLOCKED. Matrix source evidence: [src/programme.js](../src/programme.js), [docs/execution-baseline.md](../docs/execution-baseline.md) — Preserved candidate and held decisions; no qualified release, handover or Founder approval. See [WP090 in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.



<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->