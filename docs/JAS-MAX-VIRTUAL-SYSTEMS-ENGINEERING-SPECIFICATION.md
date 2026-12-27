<!-- coderabbit-ai-generated:v1 -->

# MAX-VIRTUAL systems engineering specification

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:5eed4139baaf4aad972fbaef5e7ed80638f3c51f5ad182c29e0a60ea8d809369 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:6e539e1c3996ca1f06601b8df1c510cb5648bd7c79be56847f575c40b25c0920 -->

**Status:** NO-GO pending technical review and qualification of the v2 design. The Founder has supplied the ordered 15-layer register. Layer 01 is newly reconstructed; the referenced historical blueprint is unavailable. The current [execution matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) controls package status, dependencies and acceptance. This document combines an existing local School contract with proposed target contracts; domain review and unresolved interfaces prevent declaring Layer 02 complete or authorizing Layer 03 implementation.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:f60729f87da3f7144a773441ec34d7291b95f80be336c056ae8d1a861daf912e -->

## Governing integration controls

**MAX-GOV-IMPLEMENTATION-001 R1 — Founder approved.** Source: Founder confirmation in the JAS Layer 02 acceptance review directive. Apply the completeness, dependency and evidence requirements here. Technical registration in MAX/ and propagation to other projects are unverified. This corrects the earlier proposal-only assessment without changing the historical report. Approval of the directive does not approve this design, appoint its reviewer or grant authority to begin Layer 03. Continue unrelated authorized work; qualify each affected prerequisite before progression.

<!-- /coderabbit-ai-generated:v1 -->

1. Trace every original WP001–WP090 to each applicable layer and retain links to the controlling requirement, responsible component, implemented source, verification, and unresolved dependencies. A missing link is an open item, not evidence of completion.
2. Identify each shared service and its consumers once. Specify data ownership, authorization, failure behavior, contract version, and dependencies before integrating a new service or adapter. Preserve the existing application and its interfaces during migrations.
3. Reconcile MAX-VIRTUAL targets against actual source, deployed behavior, test evidence, and approvals. Label a proposed contract separately from implemented, verified, approved, and operational behavior. Independently qualified outcomes require an authorized assessor.

For each applicable layer, the architecture must cover requirements; systems and components; data and interfaces; business rules and workflows; experience; security and governance; infrastructure; integration; verification; operations and recovery; WP traceability; evidence and blockers. A global consistency gate remains open until these are reconciled for all 90 packages and no material gap or conflict remains unexplained.

## Initial engineering contract: private School and recovery

**Traceability:** WP010, WP011, WP012, WP027–WP028, WP031, WP033–WP034, WP068–WP069, WP078, and WP085. These packages remain open in the controlling matrix. This slice describes the local Node/SQLite implementation, including changes pending publication; it is not a hosted-service contract.

### Responsibility and boundaries

[School](../src/school.js) owns local lesson drafts, explicit instructor access to students, assignments, submission links, and one assessment per assignment. [Workspace](../src/workspace.js) owns private studies and artwork revisions. School refers to a student's study; it does not own or transfer that artwork. The [local HTTP server](../src/server.js) authenticates workspace sessions and exposes School operations. The Cloudflare Worker currently does not serve these private APIs; hosted identity, persistence, and security remain to be engineered and verified.

### Data and invariants

| Local record | Key and links | Enforced behavior |
|---|---|---|
| Instructor grant | `(instructor, student)`; both reference provisioned accounts | Separate accounts; a current grant is required for instructor access and assignment. |
| Lesson-author grant | `instructor`, referencing a provisioned account | Separate from instructor–student access; required to create or newly assign an authored lesson. |
| Lesson | `id`, `instructor`, `title`, `instruction`, `created_at` | Append-only through triggers; instructor owns it; assigned students can retrieve it. |
| Assignment | `id`, `instructor`, `student`, `lesson`, `title`, `brief`, `created_at` | Immutable after creation; authorized instructor and student access is scoped. |
| Submission | `assignment` as primary/foreign key; `study_id`, `submitted_at` | One submission per assignment; the study must belong to its student and match the assigned lesson. |
| Assessment | `assignment` as primary/foreign key to submission; `score`, `feedback`, `graded_at` | One assessment; score is an integer from 0 through 100; changes and deletion are rejected by triggers. |
| Studio study | `owner`, `kind`, `id`, `version` composite key; JSON payload | Study pins the owner's artwork ID and revision, lesson ID, and reflection. |

Direct database edits can bypass application and trigger controls. The tables do not constitute a complete, tamper-proof audit record; grants can be changed without an attributed event. Hosted governance and a migration design are outstanding.

### HTTP and execution contract

All routes below require an authenticated local workspace session. Existing write-origin checks and per-request session validation apply. The server returns JSON and rejects invalid inputs or permissions rather than creating partial records. [School access administration](../src/school-access.js) is a local operator CLI, not a hosted administration API.

| Method and route | Input / result | Authority |
|---|---|---|
| `GET /api/lessons` | Available sample lessons and authored or assigned private lessons | Requesting account only. |
| `GET /api/school/lessons` | Own lesson drafts and `mayAuthor` | Requesting account only. |
| `POST /api/school/lessons` | `title`, `instruction` → immutable draft | Current lesson-author grant. |
| `GET /api/school/assignments` | Visible assignments and granted roster | Assigned student, or instructor with a current student grant. |
| `POST /api/school/assignments` | `studentId`, `lessonId`, `brief` → assignment | Current instructor–student grant; authored lesson must be owned by instructor and author grant current. |
| `POST /api/school/assignments/:id/submit` | `studyId` → submitted assignment | Assigned student; study owner and lesson must match. |
| `GET /api/school/assignments/:id/study` | Pinned artwork and reflection | Assigned student, or assigned instructor while the grant is current. |
| `POST /api/school/assignments/:id/grade` | Integer `score`, `feedback` → assessment | Assigned instructor with current grant; only after submission. |

The application wraps lesson creation, assignment, submission, and grading in SQLite transactions. The local assignment lifecycle is `assigned → submitted → graded`; duplicate submission or grading is rejected. Grant revocation removes instructor access; the student's record remains. Regrading, appeal, course enrollment, curriculum approval, and publication are not implemented by this contract.

### Recovery, failure and evidence

[Snapshot verification](../src/verify-snapshot.js) opens a copy read-only and checks SQLite integrity and foreign keys, selected owner-scoped artwork revision references, School lesson ownership, and School submission links. A study link fails verification if missing, owned by another account, or associated with a different lesson. The CLI prints a generic failure, preserving private record contents. Legacy copies without lesson tables remain supported for built-in lessons. These checks do not prove authenticity, rights, complete historical data, hosted durability, or protection from privileged database alteration.

The local regression command is `npm test`; focused recovery tests are `node --test test/verify-snapshot.test.js`. Acceptance for the School and recovery packages additionally requires hosted persistence, independent educational and security assessment, documented operational recovery, and the remaining acceptance criteria in the matrix. A passing local test is not package acceptance.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:5dc3abd3258266e226704618d199b78c9eace6bba885d89c2c8d05429a247a81 -->

## Reconciliation and contract status

The [new Layer 01 blueprint](JAS-MAX-VIRTUAL-COMPLETE-IMPLEMENTATION-BLUEPRINT.md) is reconstructed from the current directive and repository, not recovered historical text. The [ordered register](JAS-MAX-VIRTUAL-15-LAYER-ARCHITECTURE-REGISTER.md) contains the Founder-supplied names. The [90-package mapping](JAS-MAX-VIRTUAL-90-WP-TRACEABILITY.md) links each original matrix row to applicable engineering layers and retains its actual dependencies and acceptance targets. The [matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) remains authoritative for package status and proposed leads. Inclusion here does not change package status.

The contracts in the remainder of this section are **proposed target behavior**, unless explicitly described as current local behavior. They provide a design basis for later review, not claims of endpoints, queues, services, policies or operations already running. In particular, database and provider selection, hosted identity, policy approval, deployment and independent qualification remain unresolved. The pre-existing School contract above remains a description of the local implementation, including pending changes.

## System context and responsibility

| System | Controls and authoritative records | Consumes / publishes | Boundary and failure |
|---|---|---|---|
| Institutional governance | Institution, human account, membership, grants, policy version, reserved decision and decision history. | Supplies an authorization decision scoped to principal, action, resource, context and policy version to all write/read boundaries. | Unknown, expired or revoked authority denies the action. A local account or ICV label is not institutional appointment. |
| BEEMAX and workforce | Request, context references, proposed decision, work package, prerequisites, assignment, event and execution evidence. | Reads permitted domain evidence; requests authorized execution through a scoped adapter; reports evidence to verification. | A proposal or human rehearsal is held coordination. An adapter is unavailable until it has an actual contract, grant and receipt. |
| Studio | Project, artwork identity, artwork revision, tool state, assets and render/export jobs. | Supplies pinned artwork revisions to School, Gallery, Archive and rights review. | Saves do not publish or change rights. A consumer cannot update the originating revision. |
| School | Curriculum, enrollment, lesson, assignment, submission, assessment and progression. | Resolves a student's exact Studio revision under a current grant; shares approved course references with public discovery. | Revoke an instructor's access immediately without erasing the student's record. Local assessment behavior is specified above. |
| Research and Art Facts | Source references, claim, evidence, citation, interpretation and research revisions. | Supplies research editions to Publishing and interpretation to Museum, linked to source versions. | Preserve uncertainty, conflicting sources and theoretical claims. Missing citations block a claim's verification, not unrelated work. |
| Archive and provenance | Source custody, original bytes, artifact registration, relationships, classification and rights reports. | Accepts references from Studio, Research, School and Publishing; supplies evidence to governance and consuming domains. | Rights assertions remain assertions until reviewed by authorized humans; an integrity fingerprint is not authenticity. |
| Gallery and Museum | Collection membership, curatorial selection, exhibition version, room placement and visitor interpretation. | Resolves exact artwork and archive versions; obtains approval and rights decisions for a specific delivery destination. | A private draft cannot become public merely by being selected or rendered; provide a 2D accessible alternative. |
| Publishing | Manuscript, editorial version, review, edition and delivery record. | Consumes immutable research/archive versions and required rights/approval. | Preserve withdrawn and corrected editions; a submitted job is not proof of distribution. |
| Commerce | Product, edition, price version, order, payment reconciliation, fulfillment and refund record. | Receives an authorized package; exchanges scoped commands and receipts with a separately contracted provider. | Sandbox and live mode must be physically/configurationally distinguishable; absence of authorization prevents live action. |
| Platform and operations | Configuration, runtime, persistence, storage, observability, backups, recovery and integration adapters. | Hosts private APIs and public presentation; supplies authenticated storage and operational evidence. | Isolate environments; keep unavailable providers explicitly unavailable; restore copies in isolation. |

The three institutional dimensions cross these systems: GENERATION includes Studio, Research and curriculum creation; OPERATION includes School delivery, Gallery, Publishing and Commerce; INFRASTRUCTURE supplies governance, coordination and preservation. They are perspectives over one system, not separate authorities or duplicate storage.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:e8698d7cf6d983753b33cf103d6458ceb035341faff39e8cfbd84d0bf3327b94 -->

## Proposed subsystem decomposition

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:447aaf27cd898acfda8bb6b9ba1f2d07275af9d5bd4b84e7d0f64a8f35222e01 -->

The following contracts are target design decisions at system level. They reuse the ownership rules above; the v2 catalogue below defines internal types. Approval policies and external provider behavior require authorized profiles. No new endpoint or service is asserted to exist.

<!-- /coderabbit-ai-generated:v1 -->

| Subsystem | Responsibility / input | Output and key invariant |
|---|---|---|
| Identity and membership | Resolve authenticated person/service and active institutional membership. | Scoped principal and session; deny inactive or unverified membership. |
| Policy and approval | Evaluate principal, action, object, policy version and reserved-decision rules. | Permit, deny or hold with a reason and evidence reference. A held decision is not permission. |
| Account administration | Provision, rotate, revoke and record grants under authorized operators. | Grant history and immediate removal of access through protected operations. |
| Intake and context | Preserve original request and fetch only authorized references, recording source and uncertainty. | Stable request, context set and conflicts; missing context cannot be silently promoted to fact. |
| Decision and planning | Classify goal, select a strategy, produce evidence-linked tasks and acceptance criteria. | Decision proposal and dependency graph; proposed ICV names do not grant execution. |
| Assignment and adapter boundary | Validate grants, dependencies and adapter contract before sending a scoped task. | Attempt record and actual receipt; failed or unknown outcomes remain observable. |
| Creative project manager | Create projects, assets, versions and explicit artwork ownership relationships. | An artifact reference pinned to an owner and revision; a stale save is rejected. |
| Canvas and editing | Transform input events and editable layers into a recoverable project state. | Deterministic revision data and accessible controls; undo/redo must not overwrite prior accepted versions. |
| Renderer and export | Consume a project revision, output settings and permitted assets. | Versioned output and job result with dimensions/profile where supported; preserve source lineage. |
| Generation and spatial adapters | Submit authorized creative jobs with scoped inputs and provenance to supported local or external engines. | Correlated result or failure, documented license and source references; no claim of a live provider without evidence. |
| Curriculum and enrollment | Author and version learning materials, enroll learners under approved policy. | Controlled access to a specific curriculum and lesson version; enrollment is not inferred from enquiry. |
| Assignments and assessment | Assign a lesson to a permitted learner, pin a submission, record authorized assessment. | Private progression/evidence; grant revocation affects access without deleting prior history. |
| Source and claim library | Preserve sources, citations, reliability, claims, interpretation and conflict. | Searchable authorized records with source revisions and uncertainty labels. |
| Archive and rights | Register source custody, artifact lineage, attribution, rights assertions and relevant decisions. | Immutable prior revisions and a decision reference; an assertion alone does not authorize use. |
| Collection and exhibition | Organize source revisions, curation, room placements, interpretation and review. | Versioned exhibition with matching 2D and immersive references where both are supported. |
| Editorial and distribution | Manage drafts, independent review, editions and destination receipts. | A versioned editorial record; distribution success only after destination confirmation. |
| Catalog and licensing | Bind a product or edition to rights, approved terms, price and available stock. | An eligible commercial package; missing or revoked approval prevents purchase. |
| Order and provider connector | Validate price/availability, invoke an authorized provider and reconcile the response. | Durable order/ledger transitions; duplicate or unknown provider results do not trigger double effects. |
| Audit and evidence | Associate an actor, operation, resource version, outcome and supporting evidence. | An access-controlled history with no fabricated reviewer, signature or independent decision. |
| Storage, migration and recovery | Persist data and bytes; preserve revision identity when migrating or restoring. | Verified copy and restore report; a failed integrity or owner-scope check holds cutover. |
| Public and workspace presentation | Render authorized journeys, visible state, error and accessible alternatives. | No private record is exposed by public routes; presentation alone never grants authority. |
| Observability and incident operations | Collect authorized health/operational signals and route failures to responsible operators. | Actionable incident record, evidence preservation and tested recovery path, with sensitive data minimized. |

### Proposed cross-service envelope

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:0d8715b13b30d1202751aa1a1f018cf83aa0488b75b8734bf7fe97daee561451 -->

A contract review for a future write or event must define at least `contractVersion`, `requestId`, `principalRef`, `scopeRef`, `action`, `resourceRef` (including exact revision where relevant), `occurredAt`, `correlationId`, and the action-specific payload. A side-effecting command additionally needs an idempotency key and explicit authorization reference. The receiver returns a stable result reference and `accepted`, `completed`, `rejected`, `held` or `unknown` only when those terms are defined by the individual contract. `accepted` means the receiver accepted a request; it does not mean an external effect completed. The authoritative owner checks scope and current authority on each protected read or write; a downstream replica must not become the owner of another domain's record. The v2 design below supplies transport, types, errors and compatibility rules.

<!-- /coderabbit-ai-generated:v1 -->

### Integration scenarios for review

- **Creative-to-gallery:** Studio commits `(owner, artwork, revision)` → Archive records its own reference and reported rights → Gallery selects those exact revisions → governance evaluates evidence and authorized human approval → a distribution adapter returns a destination receipt. Changing or revoking an approval before release must hold the relevant action; no earlier private revision is erased.
- **Student assessment:** an active instructor grant authorizes assignment → student submits a study owned by that student and tied to the assigned lesson → School pins its artwork revision → authorized instructor assesses → student retains the record after grant revocation. The existing local implementation limits assessment to one grade; regrading is not implied.
- **Provider reconciliation:** Commerce verifies the specific approved package and price → an authorized adapter submits one idempotent operation → a trusted response is matched to that order → ledger and inventory are updated under a documented transaction boundary. An unknown response requires state reconciliation before retry; sandbox outcomes cannot be promoted to live payment evidence.
- **Backup and migration:** an operator takes a consistent isolated copy → checks integrity, owner-scoped references and source bytes → restores to a separate environment → compares authorized representative workflows → records disposition. A mismatch holds cutover and preserves the source and failure evidence.


## Proposed logical data and ownership

<!-- /coderabbit-ai-generated:v1 -->

These entities are target contracts, not a migration or an assertion that corresponding tables exist. The exact types, database, indexes, retention and migration must be selected and reviewed before implementation. Every row has a stable identifier, owning scope and creation time. Where versioned, `(scope, id, revision)` is unique; revisions are immutable through supported interfaces and carry a predecessor or explicit supersession reference. References include the source scope, type, identifier and revision; enforce ownership and permission at read and write. Corrections append records. Administrative access and deletion/retention obligations require an approved policy and must not be represented as tamper-proof storage.

| Entity | Minimum fields / relationship | Owner and invariants |
|---|---|---|
| Principal, membership, grant | principal ID, institution or account scope, role, resource scope, actions, validity, grant/revocation record | Governance defines authority. A service or ICV acts through a scoped identity; no name is itself a grant. |
| Request, context, decision | request ID, original input and source, restrictions, source references with versions, uncertainty, strategy, recommended actions | BEEMAX preserves original input; a recommendation is not execution or approval. |
| Work package and assignment | parent request, responsible identity, supporting identities, dependencies, deliverables, evidence criteria, scope, status, event history | BEEMAX validates references, acyclic dependencies and granted action. Each dependency concerns the specific required result. |
| Project, artwork, revision, asset | project parent, artwork ID, creator assertion, revision, asset references, metadata and prior revision | Studio owns revisions. Save uses expected revision to reject stale overwrites; asset bytes and source history remain recoverable. |
| Archive source, entry, rights report | source reference and custody metadata, artifact revision, reported creator/owner, classification, rights statement, supporting evidence and supersession | Archive records reported evidence; governance evaluates authority. Missing original or rights leaves affected release on hold. |
| Curriculum, lesson, enrollment | versioned curriculum and lesson, learner and enrolled state, authorization and dates | School owns education records; enrollment requires policy and identity that are not yet established. |
| Assignment, submission, assessment | course/lesson version, instructor, learner, deadlines where applicable, pinned study revision, feedback and assessment history | School validates role and learner ownership; assessment changes, appeals and retention need approved policy. |
| Research source, claim, citation | source/version, author or reported author, claim, type, citation locator, reliability and conflicts | Research distinguishes fact, hypothesis, interpretation and original theory; citation is not automatic verification. |
| Collection, exhibition, placement | collection/exhibition version, artifact revision, room, interpretation, review and release references | Gallery owns curation; a placement cannot mutate an artwork or imply release. |
| Publication, edition, distribution | source versions, editorial version, rights and approval references, destination and actual receipt | Publishing controls edition; distribution outcome follows destination confirmation. |
| Product, edition, order, ledger | archive revision, license/rights decision, approved price revision, currency, order state, provider reference, fulfillment and refunds | Commerce controls orders; no external payment state is inferred from a local request. Prices and inventory changes need atomic validation. |
| Evidence, audit and qualification | subject, version, actor, action, time, outcome, input evidence, verification method and reviewer authority | Each owner records its facts; qualification records must not let a preparer invent independent authority or sign-off. |

## Interface and consistency contracts

Existing routes remain as implemented in `src/server.js`; this section specifies obligations for any future or extended interface, not currently available endpoints. A new interface specification must define method, version, request and response schemas, size limits, accepted content, authorization action and resource, idempotency scope, transaction boundary, error codes, audit behavior, pagination and compatibility. A response must not expose whether a private resource exists to an unauthorized principal unless the security policy explicitly permits that distinction. Invalid input, denied access, stale revision, missing dependency and unavailable external provider must produce distinct documented outcomes without persisting partial changes.

| Producer → consumer | Request or event content | Checks and result |
|---|---|---|
| Identity → domain operation | principal, action, object/scope, grant version and relevant context | Decision applies on the server at the operation boundary and is checked again when access is revoked. Missing decision denies access. |
| Studio → School / Gallery / Archive | owner scope, artwork ID and exact revision, permitted metadata | Resolve one authorized revision; reject nonexistent, cross-owner or inaccessible references. Later edits never rewrite prior references. |
| Archive → rights / Publishing / Commerce | archive ID and revision, source reference, reported rights and supporting evidence | Consumer verifies the applicable human decision and scope; the existence of a report does not itself grant rights. |
| Research → Publishing | research revision, source/citation references and uncertainty | Editorial review pins the source revision; revision or rights changes require renewed review when policy applies. |
| BEEMAX → adapter | request/work ID, exact dependency evidence, permitted action and scope, deadline, idempotency key | Before dispatch, validate actual authorization and prerequisites; persist attempt and correlated receipt. No adapter result is assumed from dispatch. |
| Provider → Commerce / distribution | authenticated provider event or receipt, external reference, correlation and version | Verify origin by the approved integration contract, deduplicate events, compare amounts and destination to the expected request, then record the reconciled outcome. |
| Domain → verification | artifact identifier/revision, requirements, method, environment, inputs, actual result, reviewer identity and authority | Evidence refers to immutable versions; qualification remains separate from implementation and from a self-reported pass. |

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:5e58f466877746d0f1e082a2c311e3cc6517ebe07ddedbaf991ffaef5bdbee51 -->

For a future asynchronous operation, the system must persist the initiating command and its state before attempting a side effect; use an agreed unique idempotency key and record each attempt and outcome. Retry only if the operation's contract supports safe replay. For an unknown outcome, inspect the provider's current state before repeating an action. A failure must retain the original error and preserve unrelated work. An event envelope must include a stable event ID, type and version, producer, occurred time, correlation/causation references, subject scope and revision; event consumers enforce scope and handle duplicate delivery. The v2 design defines retry limits and event schemas; queue product and retention remain unapproved. Do not imply an event queue is currently deployed.

<!-- /coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:f452911fdd62fdd506e76128137cc104b9a05faa8f49d8dde9ff77396a93d725 -->

## Proposed domain operations and data contracts

These are engineering proposals for review, not implemented API claims. Each operation is performed within a verified scope and returns an opaque stable resource reference, resulting version and explicit outcome. Any chosen HTTP route, message protocol or schema must preserve these semantics. Authorization decisions, accepted input formats, storage providers and institutional policies must be settled before implementation.

| Operation | Required inputs and preconditions | Commit, result and failure behavior |
|---|---|---|
| Register input | Source, original content, actor or reported origin, time and restrictions; authenticated intake authority where applicable. | Assign ID and preserve original plus intake event atomically. Reject invalid or unauthorized input without a partial record. |
| Construct context and plan | Request ID, permitted source references with version and reliability, known restrictions and objective. | Create a traceable proposal with strategy, uncertainty, acceptance criteria and dependency references. Missing/conflicting evidence remains visible and may hold the affected action. |
| Create assignment | Request/plan revision, accountable operator, proposed ICV, task scope, dependencies, deliverable and evidence criteria, approved execution grant. | Persist assignment only if references are valid and grant covers the action. Unmet dependency remains held; no external dispatch is inferred. |
| Dispatch and record execution | Assignment revision, current authorization, approved adapter contract, idempotency key and exact inputs. | Save intent and attempts, then correlate actual adapter receipt. Reject revoked authority and reconcile unknown outcomes before retry. |
| Create or revise artwork | Project ID, creator scope, content/assets and expected current revision for an edit. | Commit a new immutable revision with source references; reject a stale edit without overwriting the prior revision. |
| Render or export | Exact project/artwork revision, output format and settings, permission to access source assets. | Record a job and output reference with settings and lineage; a failed job does not change the input or imply an approved artwork. |
| Preserve source or register provenance | Permitted source bytes or citation, source identity, reported creator and artifact reference, custody metadata and restrictions. | Preserve original or link to a versioned source; record classification and integrity evidence without claiming authorship or rights. |
| Review rights | Pinned source and artifact, proposed use and destination, supporting evidence, authorized reviewer and applicable authority. | Record decision and conditions separately from the source assertion. Missing authority or evidence holds the proposed use. |
| Author curriculum / enroll | Curriculum or learner identity, author/enrollment grant, content revision and applicable approval. | Store version and enrollment history; unapproved material stays private. A public enquiry does not enroll a learner. |
| Assign / submit / assess | Instructor–student grant, lesson version, student-owned study revision; instructor authority and feedback for assessment. | Preserve submission and assessment history under School ownership. Reject cross-user references, revoked grants and duplicate actions contrary to the approved policy. |
| Register research and citation | Source version, claim and its classification, locator, author or reported origin, and uncertainty. | Store source and claim references; unverified citation or interpretation is not automatically established as fact. |
| Curate / approve exhibition | Exact artwork and archive versions, room/collection, curatorial notes, rights evidence and required decisions. | Save a private version; release requires approvals applicable to the selected destination and preserves a receipt. |
| Prepare / distribute edition | Source version, editorial review, rights and approval, destination and idempotency reference. | Preserve edition history. Record confirmed delivery or a specific failure; never equate submission with publication. |
| Prepare commercial package | Exact archive and rights revisions, product/edition, approved price, currency, stock and commercial authority. | Create a versioned eligible listing or a held draft. Rights, price or grant revocation prevents a later unauthorized transaction. |
| Create / reconcile order | Approved listing and quote, customer scope, provider contract, expected price and idempotency key. | Recheck approval, terms and inventory atomically at the defined commitment point; correlate provider result and preserve ledger/fulfillment history. |
| Verify / approve / preserve result | Exact deliverable revision, criteria, reproducible evidence, reviewer identity/authority and proposed decision. | Record evidence, reviewer disposition and conditions separately; an unauthorized or unverified reviewer cannot issue an independent acceptance. |
| Restore and resume | Identified snapshot, authorized operator, isolated target and expected source/revision evidence. | Verify, restore, compare workflows and record outcome; failed validation preserves originals and prevents cutover. |

### Target record relationships and indexes

A candidate logical model has `Principal → Membership → Grant`, `Request → Decision → WorkPackage → Assignment → Attempt/Evidence`, `Project → Artwork → ArtworkRevision → Asset`, `Source → SourceRevision → ArchiveEntry → RightsReport/Decision`, `Curriculum → CurriculumRevision → LessonRevision → Enrollment/Assignment → Submission → Assessment`, `ResearchRecord → Claim/Citation → SourceRevision`, `Collection → ExhibitionRevision → Placement → ArtworkRevision`, `Publication → Edition → DistributionAttempt`, and `Product/Edition → PriceRevision → Order → LedgerEntry/Fulfillment`. Each arrow denotes an explicit reference; it does not require a particular database or imply that current tables match this model.

Require uniqueness of each stable ID within its owning scope and of each revision within its artifact; an assignment and its pinned submission must refer to the correct learner and lesson. Index the owner/scope and stable ID for authorized retrieval, revision for history, and each foreign reference used by a dependent lookup. Index request/assignment state and scheduled time only if an operational worker requires them. Define retention, deletion, legal hold, storage quotas, transaction isolation and indexing choices through documented policy and workload evidence; do not infer these from a local SQLite implementation.

### Error and audit behavior for future contracts

A rejected operation records an appropriate authorized audit event where policy requires one, without returning restricted record content. Domain contracts must distinguish invalid input, unauthenticated identity, denied/revoked grant, missing reference, stale version, unmet prerequisite, conflicting or missing evidence, and unavailable provider. A current or retried external operation can also be `unknown` pending reconciliation. These are semantic categories; an implementation must specify their transport status, retryability and information-disclosure behavior for each interface. A consumer must not treat a timeout as success or as proof that an external effect failed.

Every protected transition needs a correlation ID, actor, target and version, event time, previous/resulting state, authorization decision reference, evidence references and outcome. Audit access itself must be scoped. Corrections create a new attributable event and preserve the prior history where the applicable retention policy permits it. Local database administrators can bypass application controls, so append-only application records alone do not prove independent custody or tamper-proof evidence.


## Target workflow and exception behavior

<!-- /coderabbit-ai-generated:v1 -->

| Workflow | Allowed transition and required evidence | Failure or hold |
|---|---|---|
| Institutional request | intake → context → decision proposal → ownership/plan → authorized assignment → execution → verification → governance → human approval when required → confirmed delivery → preservation → evaluation | Missing context is documented; conflict, missing authority, execution failure or rejected review is held/escalated. Local proposals have no dispatch transition. |
| Artwork | concept → revision(s) → review → provenance/rights report → human authorization → preservation or authorized delivery | No reported provenance proves ownership. Failed review creates a correction request; original and prior versions remain. |
| Education | discovery → application → enrollment → lesson → assignment → submission → assessment → portfolio/progression | No grant means no instructor access; no valid learner-owned revision means no submission. Reassessment is a target needing policy; the present local contract permits one grade. |
| Publication and exhibition | private draft → revision-pinned review → rights check → decision → authorized distribution → verified receipt → archive | Any unresolved rights, approval, destination or delivery failure keeps the affected version unpublished. |
| Commercial order | approved package and price → pending order → provider authorization/capture → confirmed ledger → fulfillment → refund/closure where authorized | No approved provider or live authorization means no real transaction. Unknown provider outcome must be reconciled before another request. |
| Recovery | evidence preservation → isolated backup verification → isolated restore → record and access reconciliation → authorized resumption | Failed integrity or cross-owner checks stop the affected restore; do not overwrite the sole source. |

The five production lanes—artistic, research, education, publishing and exhibitions—use these shared record and authority rules while maintaining distinct owners. Every transition must record actor, target/version, timestamp, decision/evidence reference and resulting state where the applicable policy requires an audit trail.

## Deployment, migration and operational architecture

The current local system uses Node.js and SQLite, local account keys, browser session cookies, revisioned workspace records and private routes. The existing Cloudflare Worker is public-only and fails closed for private paths; it is not a hosted backend. A future hosted design must explicitly decide identity provider, durable database/object storage, networking, key and secret management, session revocation, data retention, observability and operational ownership. The proposed topology is public presentation → authenticated application boundary → domain services → durable storage, with external adapters isolated behind scoped contracts. No named hosting product or migration is approved by this document.

A migration plan must inventory existing tables and source bytes, map identity and owner scopes, define forward and rollback compatibility, preserve exact revision identifiers and checksums, perform isolated copies, validate foreign keys and owner-scoped links, and compare representative authorized workflows after restoration. Failed or incomplete verification prevents cutover. Monitor readiness, error rates, queue age if a queue exists, storage health, restore recency and integration failures without recording private secrets or content unnecessarily. Incident procedures must identify the operator, escalation, evidence custody, communications and recovery criteria before hosted operation. Approved performance budgets and retention periods remain decisions, not invented numbers.

## Verification and unresolved decisions

For each domain, test authorized and unauthorized reads/writes, cross-owner references, stale revisions, revocation, dependency failure, duplicate requests, provider failure, review holds and recovery with representative synthetic records. Verify keyboard and screen-reader access, responsive states and reduced motion against supported environments. For content, review rights and source provenance with authorized people. Require reproducible test inputs and outcomes, a reviewer with demonstrated authority and independence, and explicit decisions for the relevant acceptance gates.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:5fac4b8923944ad19f9dbdfd8dd4b08d711638936b30e2d0fe07fb4521830e9e -->

Unresolved decisions include canonical history and historic sources, human and ICV authority mappings, MAX service/provider contracts, hosted identity and storage, retention and observability policy, approved curriculum and real artwork rights, supported-device performance targets, independent MAX-REALITY appointment, and production/distribution approvals. Each is scoped to affected actions; it does not prevent independent engineering or source preservation. The internal v2 contract below requires domain review, external binding evidence and operational validation before acceptance.

<!-- /coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:d81c01bacf14a9fcf48023b9f4b51a9623178a90900906eaba9a183c2524daf4 -->

## Layer 02 binding design for review

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:cf14825ecbcde90cf8d06f03fbaa466363fd67f5a2ab127773eb82ab680dc40a -->

**NEW IMPLEMENTATION SPECIFICATION · v2.1 · local design only.** Source: Founder Layer 02 remediation, [reconstructed Layer 01](JAS-MAX-VIRTUAL-COMPLETE-IMPLEMENTATION-BLUEPRINT.md), [ordered register](JAS-MAX-VIRTUAL-15-LAYER-ARCHITECTURE-REGISTER.md) and [package records](JAS-MAX-VIRTUAL-90-WP-TRACEABILITY.md). The following resolves the preliminary design questions above at the JAS boundary. Types, limits, retry budgets and routes below are new engineering choices for review, never recovered policy, provider promises or existing route documentation. Preserve the local contract above and existing clients. No automatic conversion of local grants, rehearsals, simulated transactions or reported rights into institutional records of authority.

<!-- /coderabbit-ai-generated:v1 -->

### Responsibility and transport

One JAS tenant namespace per institution; account is the private record owner within it. The owning service in each row alone appends its aggregate. These are logical boundaries; require one transactional database for coupled changes below. Consumers read through scoped projections, never write another owner's tables. Browser handles focus, keyboard equivalents, reduced motion, draft state and conflict comparison; on conflict retain unsaved work and offer reload or a distinct copy with lineage. No optimistic display of grades, external success or approval. Public Worker serves approved projections only, never forwards private calls; current private paths remain unavailable there.

For the target private origin use HTTPS JSON UTF-8, maximum 256 KiB per command, exact case, closed objects, no nulls, duplicate keys or undeclared fields. Reject unsupported media (415), oversized (413), malformed (400), invalid values (422). Major version in path and envelope must agree; reject unknown version (400 version). Within v1 change neither required fields nor meanings; negotiate optional additions before sending, otherwise maintain parallel readers until consumer replay and rollback pass.

- POST /api/v1/commands/{operation} accepts {contractVersion:1, requestId:id, correlationId:id, idempotencyKey:id, authorizationRef:pin, base:pin?, payload:object}. Use operation and payload from the catalogue. Omit base for create; require latest base for correction of the same mutable series. Transition inputs naming the affected record require its current pin, independent of base. Never take tenant, actor, claimed authority or resulting status from the caller.
<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:9da21d01307df488188376aeca0b9298d4357e9491267c6e3a7829e0b2db49e2 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:5a174992e11ea93b2a9d5b7de59e52adbc64c8c5cdbce86476bd16699f5d0d4e -->

- Success returns {requestId:id, correlationId:id, result:pin, status:state}. Sync returns 201 completed after commit. Async returns 202 accepted with durable job pin. Held (202 held) creates only a documented hold without dispatch; unknown (202 unknown) means an attempted effect requires reconciliation. Resource IDs are unique across owners within each tenant and kind. Resolve tenant only from authenticated membership; verify the full composite key on every reference. Read current state via GET /api/v1/records/{kind}/{id}, or exact revision with ?version=uint. Return 200 {ref:pin, previous:pin?, actor:id, occurredAt:time, status:state, payload:object, evidence:pin[]}. Payload is the stored operation input excluding secrets, or the job schema below. Ref kind is the operation name, job, receipt, asset or a read-only import kind defined below. Evidence contains validated reference pins, empty if none. Transition rows create linked records; latest state of the subject is derived by folding committed transitions in sequence. Never replace the historical payload.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->
- GET /api/v1/records/{kind}?limit=uint&cursor=id&q=text returns {items:pin[], next:id?}; parameters optional, default 25, max 100. Restrict by actor and scope before title/token search and pagination. Sort commit sequence descending, stable ID ascending; opaque cursor binds snapshot, filter and principal, expires after five minutes; reject mismatches (400 cursor), recheck access on every page. All private responses no-store. Readers need owner membership or explicit read grant for that kind and object, plus the domain restrictions below. Never grant recursive access through pins.
- Error {requestId:id, correlationId:id, status:"rejected", code:token, retryable:bool}; generate IDs for malformed headers/body. 401 session, 403 denied for action, 404 absent for missing or concealed object, 409 stale/keyConflict/prerequisite, 422 evidence, 429 limit, 503 unavailable, 504 timeout. Only last three retryable under replay rules. Reject atomically; retain denial audit separately. If commit uncertain, query by repeating the same key, never issue a new effect.
<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:ed0f4497ae5900d5d95b8de74c5eecf1fa0e93d8a7dc771a8475617855e97e28 -->

- id = canonical lowercase UUID; pin = {tenant:id, owner:id, kind:token, id:id, version:uint}; time = UTC RFC3339 seconds ending Z; uint = integer 1..2147483647; nat = 0..2147483647; bool = JSON boolean; originalText = nonblank Unicode (1..4096 scalar values), preserve exact decoded sequence without normalization; text = NFC plain Unicode 1..4096 code points, nonblank; token = ASCII letter then up to 63 letters, digits or hyphens; digest = 64 lowercase SHA-256 hex digits. Arrays [] ordered, 1..100 distinct elements for command inputs unless explicitly empty allowed. Suffix ? means optional. State = accepted, completed, held, unknown, failed, cancelled or rejected; business stages are separate.

<!-- /coderabbit-ai-generated:v1 -->
- Session service validates an approved identity assertion (issuer, audience, nonce, signature, expiry and unique issuer/subject binding), rotates opaque session on sign-in or privilege change and invalidates it at logout, membership removal, revocation or expiry. Host-only Secure HttpOnly SameSite=Strict cookie, exact Origin and session-bound CSRF header for writes. No hosted login until identity profile, session limits and recovery process approved. Service callers use scoped, short-lived audience-bound workload identities. Require active membership, current policy and exact action grant on tenant, owner, object, purpose and time for every command, read, queued attempt and delivery. Grant labels below denote required capabilities, never automatic roles. Missing authority denies; owner alone cannot approve. Resolve authorizationRef to current scoped grant; bootstrap only from independently authorized operator provisioning.

### Operation catalogue

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:11b4daead270242933baef3839343db70e5975c1b43578a2210acf9b89d6325d -->

Each row defines one POST operation, required grant, complete payload and result kind (sync operation record or async job). All pins must resolve within tenant to the named source type and authorized version. Only explicit scoped sharing permits a different account; references never convey rights. Use append-only corrections only for descriptive drafts, reports, course material and project content; all decisions, financial events, evidence and attempts are immutable, superseded by new linked actions.

| Operation | Owner / subsystem | Grant | Mode | Payload | Required behavior |
|---|---|---|---|---|---|
| membership | Administration / directory | administer | sync | subject:id active:bool decision:pin | Bind verified identity once per tenant; disabling removes sessions and grants atomically. |
| grant | Governance / policy | delegate | sync | member:pin action:token scope:id purpose:token expires:time decision:pin | Active membership, exact resource or parent scope for creates; no self-delegation or scope expansion. |
| revoke | Governance / policy | administer | sync | target:pin reason:text | Invalidate grant or decision immediately, suppress queued effects and withdraw affected projections. |
| decide | Governance / human review | adjudicate | sync | subject:pin action:token destination:token policy:pin evidence:pin[] outcome:token expires:time | approve, deny or hold only; verify signed human evidence, exact subject and independence; reserved actions require verified Founder. |
| project | Studio / projects | create | sync | parent:pin title:text identity:pin | Parent is institutional root or project; prevent cycles and preserve shared MAX Identity. |
| artwork | Studio / editor | create | sync | project:pin title:text layers:pin[] source:pin? | Ordered asset layers bottom first; retain source artwork when copying. Undo and redo save new versions. |
| render | Studio / renderer | render | async | artwork:pin width:uint height:uint profile:token format:token | Require supported profile and dimensions, lossless PNG or supported spatial export; verify decoded dimensions for raster and fingerprint before return. |
| generate | Studio / AI adapter | generate | async | project:pin brief:text sources:pin[] model:token decision:pin | Approved model, input licences, data destination and budget required; quarantine output with model and source lineage. |
| course | School / curriculum | teach | sync | title:text lessons:pin[] | Pin ordered lesson revisions; changes never silently affect existing enrollment. |
| lesson | School / instruction | teach | sync | title:text objective:text exercise:text materials:pin[] | Restrict to authorized materials; require curriculum review before instruction. |
| apply | School / admissions | apply | sync | course:pin statement:text | Applicant is actor; one active application per learner and approved course revision. |
| enroll | School / admissions | enroll | sync | application:pin decision:pin | Admission decision must cover applicant and course; unique active enrollment. |
| assign | School / instruction | teach | sync | enrollment:pin lesson:pin due:time | Current instructor–learner grant and lesson in enrolled version required. |
| submit | School / practice | study | sync | assignment:pin artwork:pin reflection:text | Assigned learner and own artwork only; one submission; late attempts held for instructor review. |
| assess | School / critique | teach | sync | submission:pin score:nat feedback:text | Assigned current instructor only, score ≤100, one score; feedback-only revisions require current base and unchanged score and submission. |
| portfolio | School / progress | study | sync | assessment:pin title:text | Learner only; resolve exact submitted version; count each assessed lesson once, never infer certification. |
| source | Archive / custody | preserve | sync | asset:pin origin:text attribution:text | Preserve original bytes unchanged and record custody actor and intake time. |
| claim | Art Facts / citations | research | sync | source:pin locator:text statement:text category:token | claim, interpretation, theory or hypothesis; default unverified, retain conflicting citations. |
| research | Research / library | research | sync | title:text claims:pin[] analysis:text | Preserve each citation and uncertainty on search and export; independent evidence needed for factual endorsement. |
| archive | Archive / register | preserve | sync | item:pin sources:pin[] classification:token attribution:text | Pin artwork, research, exhibition or edition; use one of seven classifications below. Corrections cannot repoint item. |
| rights | Archive / rights | document | sync | archive:pin source:pin holder:text terms:text expires:time | Report only; never substitutes for a decision. |
| collection | Museum / collections | curate | sync | title:text entries:pin[] narrative:text | Pin archive entries; interpretation remains separate from accession history. |
| exhibition | Gallery / rooms | curate | sync | collection:pin title:text placements:placement[] | Only member entries; 2D and spatial views use identical order and labels, empty rooms remain empty. |
| edition | Publishing / editorial | edit | sync | archive:pin manuscript:pin title:text format:token | Pin manuscript asset and source; one editorial intake per edition revision. |
| release | Publishing / distribution | distribute | async | item:pin destination:token rights:pin[] decision:pin | Edition, exhibition, collection or portfolio only; check all underlying rights and destination before distribution. |
| profile | Community / consent | participate | sync | name:text consent:pin | Private by default; withdrawal hides profile and associated posts. |
| post | Community / moderation | participate | sync | profile:pin group:id body:text | Own profile only; restrict to consenting group after independent moderation decision. |
| listing | Marketplace / catalogue | catalogue | sync | archive:pin rights:pin licence:text edition:token stock:uint currency:token price:uint tax:nat discount:nat | Original stock one, unique per artwork; limited stock bounded by edition approval. Price in USD, EUR or GBP minor units. New terms need new approval. |
| listExternally | Marketplace / handoff | distribute | async | listing:pin destination:token decision:pin | Match rights and independently approved terms exactly; receipt required before offering. |
| order | Commerce / quotes | buy | sync | listing:pin units:uint total:uint currency:token cancel:pin? | Customer is actor; require approved (price + tax − discount) × units equals total, currency matches, reject overflow. No reservation yet. |
| capture | Commerce / payments | charge | async | order:pin decision:pin | One settled capture per order, at most one unresolved attempt; reserve available inventory transactionally before submitting. |
| fulfill | Commerce / delivery | fulfill | async | order:pin destination:token decision:pin | Require settled, unrefunded order and verified customer destination alias; record carrier receipt. |
| refund | Commerce / returns | refund | async | order:pin reason:text decision:pin | One full refund against confirmed capture; restore stock only if never fulfilled. |
| intake | BEEMAX / requests | intake | sync | origin:text original:originalText restrictions:text subject:pin? | Preserve original without normalization; reject invalid encoding. Never infer consent from enquiry. |
| plan | BEEMAX / context | plan | sync | request:pin sources:pin[] strategy:token goal:text uncertainty:text criteria:text lead:token | Sources may be empty; document reliability and conflicts; unresolved authority leaves proposal held. |
| allocate | BEEMAX / assignments | allocate | sync | plan:pin operator:id icv:token grant:pin dependencies:pin[] deliverable:text deadline:time | Dependencies may be empty; only earlier assignments in this request; verify accountable operator and grant. |
| dispatch | ICV / adapter | execute | async | assignment:pin adapter:token inputs:pin[] decision:pin | Require qualified prerequisites, current exact scope and adapter registration; preserve execution evidence. |
| interrupt | BEEMAX / recovery | coordinate | sync | assignment:pin reason:text action:token | pause, resume or cancel; retain stage and attempts. Never cancel an unknown external effect as if reversed. |
| review | Verification / evidence | review | sync | subject:pin criteria:text method:text environment:text inputs:pin[] actual:text finding:token | pass, partial, fail, blocked or unverified. Record independence separately; no approval by implication. |
| exchange | Platform / MAX gateway | integrate | async | provider:token purpose:token subject:pin decision:pin | Use only approved binding below. Never convert imported evidence into authority. |
| restore | Operations / recovery | recover | async | manifest:pin isolatedTarget:id decision:pin | Require empty isolated target distinct from source; compare manifest before resumption. |

<!-- /coderabbit-ai-generated:v1 -->

### Record and authority invariants

- placement = {entry:pin, room:uint, position:uint, label:text}. Exhibition 001 rooms 1–7, unique room/position, sorted numerically. Archive classification tokens completed, inProgress, workingMaterial, concept, planned, unknown, locatedUnverified are reported metadata. Preserve earlier vocabulary and original label on import; ambiguous mapping → unknown with discrepancy. A portfolio release projects approved artwork and label only, never feedback or enrollment.
- A tenant has many accounts; one active membership per principal per tenant, many scoped grants. Institutional root, policy, identity binding, signed decision evidence, consent and backup manifest are read-only imports from authorized custodians. Each uses a pin with corresponding kind (root, policy, identity, signature, consent, manifest), plus {issuer:id, issuedAt:time, asset:pin, fingerprint:digest}. Check approved issuer and document profile against the exact bytes. Unknown issuer, unreadable content or missing verification profile disables use. Initial trust and grants cannot be created via ordinary commands.
- Every series has one owner and 1..N contiguous immutable revisions starting at 1. Composite foreign keys include tenant, owner, kind, ID and version. Enforce actor-to-owner grant on each edge at commit. No cascade deletes. One parent per project, many child projects and artworks. One enrollment per admitted application, many assignments; each has zero or one submitted study with zero or one grade. Instructor access limited to assigned submission and referenced artwork while grant active; progress belongs to learner. No educational data in public search, AI prompts or commercial exports.
- Asset service: POST /api/v1/assets requires preserve grant, same correlation, request, grant and idempotency fields as commands in headers X-Correlation-Id, X-Request-Id, X-Authorization-Ref (base64url JSON pin), Idempotency-Key. Body application/octet-stream, 1..67108864 bytes. Stage privately, verify actual length, digest and allowed content before atomic metadata commit; store {object:id, length:uint, fingerprint:digest, media:text}. GET /api/v1/assets/{id}?version=uint streams authorized verified bytes as attachment; mismatch → 409 evidence and quarantine, no bytes. Never execute uploaded material. Return ordinary sync envelope on upload. Garbage collect only proven unreferenced staging objects after custody check.
- Creative asset contract: each layer is an immutable raster or supported scene asset with documented format and revision. Transform, brush and composite changes produce replacement layers, never edit original bytes. Scene assets must carry renderer/version, ordered objects, coordinate units, camera, lights and timeline; unsupported decoder or missing resources reject before rendering. Preserve edit history via base pins. For Lexicon, use versioned research with term as title and cited meanings as claims. Artistic recommendations use plan with pinned terms, conflict disclosure and human review. Figure, spatial and generation paths share project identity, asset controls and independent artistic review.
- Rights must cover every source, use, destination, edition, time and territory in approved terms. Match current signed decision to actor authority, policy, exact subject, action, evidence and destination (token internal for local use); newest valid superseding decision controls, conflict or lapse holds. Reviewers must be independent of implementer and beneficiary. Expiry or revocation invalidates dependent projections synchronously; queue withdrawal and reconcile third-party confirmation. Release, live payment, rights transfer, model invocation and dispatch are separately disabled by default. No operation here transfers title.
- Retain originals, revisions, decisions, immutable audit and financial history under versioned purpose-specific schedules. Missing approved schedule prevents hosted intake; no automatic purge of existing records. On expiry remove access, check holds and inbound references, require authorized disposition before erasure including replicas and backup expiry. Keep permitted tombstones and reapply deletion/revocation journal before restored access. Encrypt transport, storage, snapshots and audit copies with environment-separated managed keys, rotated under dual control. No tokens, student details, source text, customer addresses or payment credentials in logs or events. Use hosted payment references only.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:a1ccbaf04f92632e64ffa673f20809ee22a4d3d0b66ec627726bb06c0ad7450f -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:95b1bfefe912a0fa4b8152eaafb32bd1740cc5c307c626a2b2442be2f4377e74 -->

### Resolution and read models

#### Acceptance review corrections (target v2.1)

These clarify the unpublished design before adoption of the proposed v1 wire format. Existing local endpoints and SQLite invariants are unchanged. A result is a committed record, not proof of the underlying claim.

- **Identity and grants.** Membership is a single series per tenant and verified subject. Require current base on activation changes and a new authorization; never reactivate old grants. For initial membership the decision subject is the imported identity pin; for delegation it is the membership pin. Signed evidence must bind the intended action, beneficiary, full proposed fields except decision itself, policy, expiry and destination. Require acting delegate to hold the delegated action on the same scope through grant expiry. Validate delegation ancestry on use, including expiry and revocation; reject cycles. A create authorization covers only its named parent and allowed child type. Revoke accepts grant or decision only; consent withdrawal comes from the verified consent custodian. Hide dependent profiles and posts on withdrawal, expiry or unknown consent. Require author and reader to be current consenting members of the specified group. Enforce explicit scoped read permission even for owners, in addition to membership.
- **Education.** Late submissions consume the single submission slot but remain held. An assigned instructor with current grant may decide only under a separate adjudication grant and independence rules. Require an active approve decision on the submission for late acceptance before grading; deny leaves an ungraded retained record. Feedback correction is the sole exception to immutable assessment content: append a successor with original score and submitted artwork pin, retained prior text, time and actor. Reject changed score or submission (409 stale); notify the learner via private assignment projection, never expose critique in public portfolio. Existing local triggers still prohibit updates. WP034 remains open for approved reassessment policy.
- **Quotes and stock.** Tax and discount are approved per-unit minor amounts; require discount ≤ price and positive total, check intermediate overflow. Quote creation omits cancel. With cancel present, require a pin to the caller's original pending order and identical quote fields; ignore subsequent listing price changes for cancellation. Serialize cancellation with capture and reject cancellation after reservation, attempted charge or settlement. Cancellation appends a terminal transition, never a new quote. Before capture require unchanged approved terms, current rights and stock, and no cancellation, confirmed capture, unresolved attempt or prior refund. Inventory lock covers the shared edition across listing revisions. Confirmed full refunds reverse retained tax once; retainedTax is captured tax less refunded tax. Net is before tax remittance. Never treat missing fee evidence as zero.
- **Scope of records.** At intake preserve decoded originalText; reject malformed Unicode. On reads, never project raw consent, grants, signatures, address aliases or private sources to consumers through linked records. Only authorized evidence custodians may retrieve underlying imports. A reported rights correction invalidates affected release eligibility until a new decision covers the latest report; pinned drafts and earlier evidence remain unchanged. An approval must cover every selected source and destination; a newer unreviewed edition cannot inherit approval.
- **Jobs and recovery.** Local render and isolated restore settle through a fenced internal worker result with verified output asset or comparison report as evidence, without an external provider receipt. For external effects commit intent before send. A valid late receipt after grant loss goes to reconciliation under the service's own restricted authority; record actual effects without renewing a grant or releasing output. Never let a revoked user read that receipt. Timeouts following possible send remain unknown, including at deadline; freeze affected resources until reconciliation. During restore suppress outbox delivery until revocations, original effect keys, receipts and consumer offsets have been reconciled. A missing journal or unmatched effect prevents resumption.


<!-- /coderabbit-ai-generated:v1 -->

Field names are semantic roles, not permission checks. Resolve member → membership, decision → decide, grant → grant, request → intake, assignment → assign for submit and allocate for dispatch/interrupt, enrollment → enroll, application → apply, submission → submit, assessment → assess, entries and entry → archive, layers and manuscript → asset. Materials are licensed assets, editorial intake subject is edition, claim sources are source records, plan sources and review inputs are scoped evidence, allocate dependencies are allocate pins. Dispatch inputs must match the adapter allowlist; generic subject/target pins must match the action and approved policy profile. Admission, enrollment and assignment use the same learner ID derived from the application actor. Require active teacher grant on reads too. Corrections cannot change subject identity, course enrollment, archived source, author or target decision. New publication revisions preserve the original archive pin. A changed revision requires a fresh decision.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:ba5c468b0f3635b093268ea8a9348614607261c2dbc9215e4f575c2c2062e5af -->

GET /api/v1/progress/{learnerId} returns {enrollment:pin, lessons:pin[], assessed:pin[], remaining:pin[]} per enrollment in an array, in enrollment creation order. Lesson lists retain course order; assessed and remaining partition that version by completed grade. Learner or currently assigned instructor only, filter instructor to authorized lessons. GET /api/v1/reconciliation requires finance grant and returns an array of {listing:pin, currency:token, captured:nat, refunded:nat, fees:nat, retainedTax:nat, net:signed} per listing revision and currency; signed is an integer within ±2147483647, reject overflow (422). Use a single committed snapshot per report. GET /api/v1/jobs/{id}/attempts returns authorized operator-only array of {job:pin, attempt:uint, started:time, ended:time?, status:state, receipt:pin?} in increasing order; do not expose binding secrets. All three use the record list cursor and limit rules with envelope {items:array, next:id?}. Response and event arrays may be empty. Receipt evidence must contain at least one independently resolvable reference.

<!-- /coderabbit-ai-generated:v1 -->

Only the current fenced attempt may settle a job. Allocate its number starting at one before send. Acknowledge identical duplicates before checking current attempt; isolate late receipts for a prior attempt, pause conflicting work and require reconciliation across all attempts. A job never changes the command pin. Keep a stable provider idempotency key across attempts, uniquely bind each external transaction to its originating command and distinguish refund from capture. The caller may poll the job after authorization; published read models consume only confirmed results with current approval.

### Transaction, events and failure protocol

<!-- /coderabbit-ai-generated:v1 -->

Serialize writes per affected aggregate, locking multiple IDs in ascending order. Recheck revision, unique constraints, grant, policy and prerequisites in the commit transaction. Persist domain change, prior/next state, authorization decision, audit, idempotency result and outbox atomically or roll back all. Scope key by tenant, actor and operation; bind to canonical payload, base and grant (asset digest for upload). Concurrent equal requests wait for original result; differing content → 409 keyConflict. Retain key tombstone for aggregate lifetime; reauthorize reads on replay. Store audit in append-only access-separated storage with independent checkpoint copies; missing audit write prevents transition.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:d46e008d48364777849a9640a926dec99e2c93fcb72ef8a1f9ae4e30fbed5877 -->

Async job payload = {operation:token, command:pin, attempt:nat, deadline:time, nextAttempt:time?, receipt:pin?, error:token?}. Command pins immutable input. One job per command; attempts unique by job and increasing number. POST /api/v1/receipts/{jobId} accepts authenticated adapter-only {eventId:id, correlationId:id, command:pin, attempt:uint, externalId:text, outcome:token, evidence:pin[], amount:nat?, currency:token?, fee:nat?, destination:token?}. Return sync result pointing at immutable receipt. Verify sender, origin signature, replay window, binding, expected command and outstanding attempt before accepting confirmed or declined. Require matching destination for delivery and exact amount, currency and fee evidence for money. Duplicate producer/eventId with identical body returns original receipt; mismatches or contradictory final outcomes quarantine for investigation. Never rely on browser redirects.

<!-- /coderabbit-ai-generated:v1 -->

Outbox event JSON = {contractVersion:1, eventId:id, type:token, producer:token, requestId:id, correlationId:id, causationId:id, principalRef:id, scopeRef:id, action:token, resourceRef:pin, occurredAt:time, sequence:uint, payload:{status:state, evidence:pin[]}}. Type committed, queued, interrupted, reconciled or failed; producer is owning service, scopeRef tenant, action catalogue operation, causationId initiating request or preceding event. Consumers deduplicate by producer/eventId in same transaction as projection; ordered per series, ignore applied sequences, buffer gaps and replay owner log. At least once delivery, no global order. Notifications trigger scoped reload, never authorize an action.

New internal budgets: synchronous deadline 5 s, adapter acknowledgement 10 s, job deadline earlier of assignment expiry and 15 minutes after enqueue. Claim via atomic 30 s lease renewed each 10 s; fence stale workers by lease generation. On lease loss after possible effect mark unknown. Retry transient pre-send failures and idempotent internal delivery after 1, 4 and 16 s with same key within deadline; otherwise isolate failed event, alert owner, preserve original attempt and block only affected successors. Never automatically replay ambiguous provider effects. Query by correlation and external ID, require verified receipt or confirmed absence before authorized retry. Unreachable status service → unknown and escalation. Revalidate grants on resume. Completed means durable result plus confirmed receipt for external work.

Reserve stock under listing lock; reject insufficient stock or changed quote. Decline frees reservation; unknown freezes it. Confirmation converts reservation to sale and appends balanced journal entries atomically, unique provider transaction and action; post refund as compensating entries. Serialize refund and fulfillment per order. Reconcile by product and currency: captured less confirmed refunds and fees; segregate tax, never aggregate currencies. No live acceptance without approved tax, licensing, settlement and refund rules.

### Orchestration and provider isolation

Use only the eleven identities in Layer 01 including ICV-EXEC. Bind one lead, named human and scoped grant per assignment; support via separate dependent assignments. BEEMAX records ownership before allocation; dependency pins reference immutable assignments, readiness uses current review and authority, not stale status. Reject cycles, duplicates and cross-request edges. Intake → ownership → planning → assignment → execution → independent verification → governance → required human approval → delivery → preservation → evaluation. Dispatch requires authorization to execute, distinct from later authorization to deliver. Predecessor must have passing independent evidence and any required decision; invalidation suspends downstream work and flags previously delivered effects. Failed review returns a new linked correction, never edits evidence. Operator may pause active work; coordinator alone resumes paused work to prior state or cancels before effect. Unknown outcome supersedes resume. Evaluation compares expected and recorded receipts, stores discrepancies as review evidence; a proposed strategy change creates a fresh plan, never alters policy or grants.

Exchange allows only Portal-OS1/sessionHandoff (Administration), MAX-IDENTITY/resolve (Administration), MAX-MEMORY/append (BEEMAX), MAX-KNOWLEDGE/lookup (Research), MAX-MEDIA/store (Archive), MAX-REALITY/submitEvidence (Verification) and MAX-GOVERNANCE/check (Governance). Respect the owner's separate approval for each purpose. Send only permitted projection of pinned subject with command correlation, scoped authorization and deadline. Require receipt with pinned result: subject binding for identity, version and origin for memory/knowledge, verified byte identity for media, signed findings or policy response for assurance. Never accept identity or permission solely from a handoff. Dedicated catalogue operations own marketplace, payment, model, dispatch and distribution. Until each owner supplies authenticated wire schema, version, retention, timeout and reconciliation profile with success, denial, duplicate and outage evidence, disable that binding (503 unavailable). No fallback to mock providers.

### Runtime and recovery

Separate local synthetic, test, staging and production identities, key stores, queues, data and destinations. Load validated allowlists, endpoints, quotas and secret references from environment-specific configuration; no secrets in bundles. On start validate schema compatibility, database, object access, clock, identity and audit before private traffic. Keep current local /healthz semantics. Target GET /livez checks process loop; GET /readyz returns 200 {"ready":true} only for healthy mandatory dependencies, otherwise 503 {"ready":false}. Optional outage disables only affected capabilities. On shutdown withdraw readiness, stop claims, drain for 30 s then release unsent jobs and reconcile uncertain ones. Alert Operations on readiness loss, queue deadline breach, unknown outcomes, checksum mismatch, audit gap or missed backup; record incident owner, affected IDs, times and recovery receipt. Track latency, backlog, retries, storage capacity and restore age by environment. Scale stateless frontends independently, partition workers by tenant and series; apply per-tenant admission limits before saturation.

Freeze writes for migration; snapshot database and immutable object versions at one committed watermark. Manifest covers schema, counts, object lengths/digests, revision keys, policy/grant versions, outbox offsets and ledger totals. Expand schema first, backfill without changing IDs, dual-read old and new in isolation and compare. Reject orphaned scopes; retain original until rollback window closes. Restore into empty isolated storage with outbound effects disabled, compare every manifest field, replay revocations, check denied and permitted paths and reconcile pending effects before operator sign-off. On mismatch quarantine and revert routing to verified prior store; after new writes require journal replay and reconciliation before rollback. No hosted traffic until approved backup cadence, recovery time and loss limits, capacity and rollback drills are evidenced.

### Package contract join

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:87119c238ceea75c88f714352e987d7549bb44b04894f578e918d8c6701c2245 -->

Join each row below by exact ID to its package record in the linked traceability document. Its institutional domain, required interface, implementation delta, lead, evidence and acceptance test are normative inputs alongside the subsystem and operation references here. Dependencies reproduced below are matrix acceptance edges only. For each row test the named contracts with authorized fixtures and the negative cases above; attach revision, expected and observed result and independent disposition to the matrix criterion. A reference identifies a design dependency, never a pass.

| Package | System / subsystem | Operations to implement or inspect | Matrix prerequisites |
|---|---|---|---|
| WP001 | Repository / history comparison | source review | — |
| WP002 | Recovery / source discrepancy register | source archive | WP001 |
| WP003 | Governance / authority directory | membership grant | WP001, WP002 |
| WP004 | Architecture / requirements inventory | review | — |
| WP005 | Architecture / dependency graph | exchange review | WP003, WP004 |
| WP006 | Architecture / service catalogue | review restore | WP004, WP005 |
| WP007 | Repository / source layout | source review | — |
| WP008 | Presentation / authenticated shell | membership project | WP007 |
| WP009 | Platform / API gateway | intake grant | WP007 |
| WP010 | Persistence / revision store | source restore | WP007 |
| WP011 | Identity / session broker | membership revoke | WP009, WP010 |
| WP012 | Governance / policy evaluator | grant revoke decide | WP011 |
| WP013 | Presentation / route registry | membership exhibition | WP008 |
| WP014 | Operations / configuration loader | exchange restore | WP007 |
| WP015 | Studio / project revision store | project artwork | WP008 |
| WP016 | Canvas / brush and color history | artwork | WP015 |
| WP017 | Canvas / layer compositor | artwork source | WP015 |
| WP018 | Studio / render worker | render | WP015 |
| WP019 | Studio / model gateway | generate | WP012, WP018 |
| WP020 | Research / creative recommendations | plan research | WP012, WP036 |
| WP021 | Research / Lexicon index | claim research | WP036 |
| WP022 | Identity / shared artistic binding | project exchange | WP021, WP062 |
| WP023 | Canvas / figure study tools | artwork review | WP016, WP018 |
| WP024 | Studio / scene editor | artwork render | WP018 |
| WP025 | Studio / export validator | render archive | WP016, WP017, WP018 |
| WP026 | School / role portal | apply enroll | WP008, WP013 |
| WP027 | School / curriculum registry | course lesson decide | WP010, WP012 |
| WP028 | School / course sequencer | course lesson enroll | WP026, WP027 |
| WP029 | School / practice player | lesson submit | WP028 |
| WP030 | School / anatomy instruction | lesson review | WP028 |
| WP031 | School / assignment queue | assign submit | WP028 |
| WP032 | School / portfolio projection | portfolio | WP012, WP031 |
| WP033 | School / instructor roster | assign assess | WP012, WP031 |
| WP034 | School / critique journal | assess review | WP033 |
| WP035 | School / progression projection | enroll portfolio | WP034 |
| WP036 | Art Facts / claim index | claim | WP010, WP012 |
| WP037 | Research / collection search | research source | WP036 |
| WP038 | Art Facts / historical references | claim source | WP036 |
| WP039 | Research / conceptual archive | claim research | WP036 |
| WP040 | Art Facts / citation graph | claim source | WP036 |
| WP041 | Research / interpretation editor | research review | WP040 |
| WP042 | Publishing / research handoff | edition release | WP012, WP040 |
| WP043 | Gallery / visitor projection | exhibition release | WP008, WP013 |
| WP044 | Gallery / placement renderer | exhibition | WP043, WP045 |
| WP045 | Museum / collection index | collection | WP010, WP012 |
| WP046 | Gallery / curatorial review | exhibition rights decide | WP044, WP049 |
| WP047 | Museum / interpretation viewer | collection release | WP045, WP046 |
| WP048 | Archive / custody verification | source restore | WP049, WP050 |
| WP049 | Archive / attribution chain | archive rights | WP010, WP012 |
| WP050 | Archive / revision catalogue | archive source | WP010, WP012 |
| WP051 | Community / visibility controls | profile | WP011, WP012 |
| WP052 | Community / moderation queue | post profile | WP051 |
| WP053 | Publishing / portfolio projection | portfolio release | WP032, WP049, WP051 |
| WP054 | Marketplace / distribution adapter | listExternally | WP055, WP056 |
| WP055 | Governance / licence review | rights decide | WP012, WP049 |
| WP056 | Marketplace / edition inventory | listing | WP045, WP049 |
| WP057 | Commerce / transaction coordinator | order capture fulfill refund | WP054, WP056 |
| WP058 | Commerce / journal reconciliation | capture refund | WP057 |
| WP059 | Identity / Portal-OS1 gateway | exchange membership | WP011, WP013 |
| WP060 | BEEMAX / dependency scheduler | intake plan allocate dispatch interrupt | WP009, WP010, WP012 |
| WP061 | ICV / operator binding | allocate dispatch revoke | WP060 |
| WP062 | Identity / MAX-IDENTITY mapping | exchange membership | WP011, WP012 |
| WP063 | BEEMAX / MAX-MEMORY connector | exchange plan | WP010, WP012 |
| WP064 | Research / MAX-KNOWLEDGE connector | exchange research | WP036 |
| WP065 | Archive / MAX-MEDIA transport | exchange source | WP045, WP049 |
| WP066 | Verification / MAX-REALITY gateway | exchange review | WP070 |
| WP067 | Governance / MAX-GOVERNANCE decisions | exchange decide | WP012, WP060 |
| WP068 | Verification / unit harness | review | — |
| WP069 | Verification / service harness | exchange review | — |
| WP070 | Verification / browser journeys | artwork submit archive review | — |
| WP071 | Verification / permission assessment | grant revoke review | WP011, WP012 |
| WP072 | Verification / accessible interaction | exhibition review | WP013 |
| WP073 | Verification / performance probes | render exhibition review | WP009 |
| WP074 | Verification / artistic rubric | render review | WP025 |
| WP075 | Verification / educational review | assess portfolio review | WP035 |
| WP076 | Verification / curatorial review | collection exhibition review | WP047, WP049 |
| WP077 | Verification / commerce reconciliation | capture refund review | WP057 |
| WP078 | Verification / regression runner | review restore | WP068, WP069, WP070 |
| WP079 | Verification / independent findings | review decide | WP071, WP072, WP073, WP074, WP075, WP076, WP077, WP078 |
| WP080 | Repository / inventory manifest | source archive | — |
| WP081 | Build / dependency manifest | source review | WP080 |
| WP082 | Build / reproducibility comparison | source restore review | WP081 |
| WP083 | Architecture / developer contracts | review | — |
| WP084 | Operations / incident runbooks | review interrupt | WP083 |
| WP085 | Operations / restore coordinator | restore | WP010 |
| WP086 | Build / deployment packaging | restore decide | WP014, WP082 |
| WP087 | Release / candidate manifest | review decide | WP079, WP085, WP086 |
| WP088 | Verification / completion audit | exchange review | WP066, WP087 |
| WP089 | Release / evidence report | review archive | WP080, WP088 |
| WP090 | Release / authorized transfer | decide archive review | WP089 |

<!-- /coderabbit-ai-generated:v1 -->

### Dependency review and acceptance

Layer 01 defines authority and domain limits. Layer 02 hands service ownership to 03, pins and envelopes to 04, transitions to 05, orchestration to 06, projection and conflict behavior to 07, scoped adapters to 08, runtime to 09, policy to 10, bindings to 11, contract cases to 12, recovery budgets to 13, runbooks to 14 and evidence to 15. Changes to any consumer requirement reopen the affected boundary and its dependent rows. This describes interfaces only; no downstream work is authorized.

Review each boundary against its source revision, accountable authority, prerequisites, positive and negative traces, unresolved decisions and recorded sign-off. Require independent walkthroughs of learner submission after grant loss, source correction after curation, duplicate capture after timeout, failed prerequisite during dispatch and restore after revocation. Expected results: instructor denied with learner history intact; old placement unchanged and affected release held pending rights review; one reconciled capture; dependent suspended; restored access still denied. Record exceptions with owner, impact and explicit acceptance. Missing evidence or material ambiguity leaves Layer 02 NO-GO and Layer 03 blocked. Recheck changed inputs before reconsideration.


<!-- /coderabbit-ai-generated:v1 -->


<!-- /coderabbit-ai-generated:v1 -->