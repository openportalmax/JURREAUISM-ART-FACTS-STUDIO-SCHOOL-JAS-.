<!-- coderabbit-ai-generated:v1 -->

# NEW IMPLEMENTATION SPECIFICATION: Local backup verification

**Identifier/version:** JAS-BACKUP-VERIFICATION-001 v1.  
**Authority:** Founder M21 preparation directive.  
**Scope:** Existing local JAS SQLite workspace copies; not a hosted or production release procedure.  
**Approval status:** Local engineering implementation; independent qualification remains open.

For a recovery rehearsal, preserve the source and create a separate snapshot using the procedure in [recovery-baseline.md](recovery-baseline.md). Inspect the trusted offline copy, rather than the live database:

```sh
node src/verify-snapshot.js PATH_TO_EXISTING_COPY.sqlite
```

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:aaa1055ad46a8d80815432b323f0d0a6d2f7c1b6114282f2e15bbad9f4431863 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:ad5dcf261663c7bd368311176e44e28cd150df43034838b1f9186991f9e48353 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:1d0b9b9b853dc5f9797ce6b27182430028d0101ac48c0b56afe6f9bac8d9a72b -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:2755cdc99fa1dfc096b532b11e4acca6b7d98948c9794c93fe2511821eb381ef -->

The command opens the copy read-only, checks required core workspace tables, SQLite integrity and foreign keys, and checks preserved source bytes against their recorded length and fingerprint and their recovery-record association. It also checks that saved artwork study copies, submissions, exhibition drafts, artwork reviews and archive entries refer to existing revisions owned by the same workspace. Where School tables exist, assigned lessons must be known or owned by the assigned instructor, and submitted studies must belong to the assigned student and match the assigned lesson. It checks that each private rights-evidence revision refers to the same owner’s exact artwork archive and source revision, matches the preserved file metadata, and retains its fixed archive link across corrections. It checks qualification-draft evidence ownership, exact revision references, recorded source fingerprints, fixed targets and server-controlled decision fields. A draft recorded before a file was attached can retain its original empty fingerprint. It reports a generic pass or failure without printing record contents. It does not repair, overwrite, export, or delete the copy. An error means preserve the copy and investigate using authorized custody procedures. Copies may contain session state, access information and private material; protect them and do not commit them to Git.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

The checks are not a full application data or provenance reconciliation. In particular, they do not verify all JSON-stored revision links, completeness of all expected business records, ownership or rights, source authenticity, independent custody, or a simultaneous change to both stored bytes and fingerprint. They do not establish monitoring, hosted restore, deployment rollback, production safety, or Founder release approval. Validate recovery by separately restoring a verified copy and checking authorized workflows as described in [qualification-runbook.md](qualification-runbook.md); independently qualify hosted recovery when an authorized environment exists.
