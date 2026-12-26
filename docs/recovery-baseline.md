<!-- coderabbit-ai-generated:v1 -->

# NEW IMPLEMENTATION SPECIFICATION: Revision 2.0 recovery and preservation

**Identifier/version:** JAS-RECOVERY-BASELINE-002 v1  
**Authority:** MAX-JAS-MIIAAS-MASTER-002, Revision 2.0.  
**Scope:** Streams A, B, C and E; A003–A006, C001–C003, WP043–WP050 and WP085. This is a new engineering implementation within authorized local work. It does not represent a historical original or approve rights, deployment or release.

## Reported inventory and historical references

The private Recovery section presents the six counts exactly as separately reported. No counts are added together. No item-level identity or preservation is implied by the reported inventory. MindHeart references MH-ART-001 through MH-ART-012 and the named original studies are lookup targets. The other lookup identifiers are local navigation keys, not canonical artwork IDs. A member can record separate items or variants against the same reference, record attribution/source/evidence, and revise those claims with history preserved. No manuscripts, filenames, ZIP contents or artwork images are fabricated for the reported counts.

## Classifications and local custody

New artwork classification choices are Completed, Partial / In Progress, Working Material, Concept, Planned, Unknown and Located / Unverified. Saved workspace archive codes continue to be readable, including the legacy paused/deferred label, which can be corrected into the current scheme. A user's classification is a reported status; it never promotes an artwork into an authenticated, approved, or released state.

A local member can preserve one authorized source file against a recovery record. This extends the earlier metadata-only contract. The service records its original filename, byte length, SHA-256 and intake timestamp. Source bytes are immutable through the application; a variant belongs in a separate recovery record. The application keeps source evidence separate from editable metadata. Filenames and bytes are accepted as untrusted. Source files are stored opaquely, never rendered or extracted, and are only downloaded as attachments from their owning workspace. Registering these bytes does not authenticate the artifact or grant rights. This local intake limits originals to 8 MiB each and 96 MiB per workspace; larger archives require a separately designed storage path.

## Private gallery

Existing private exhibition drafts stay tied to exact saved artwork revisions. The 2D tour uses previous and next controls to inspect the current collection and provides artwork titles, labels and revision numbers. It reads the same private records as curation. It does not use historical intake files as exhibition assets or publish them. Immersive rendering and institutional curation approval remain separate.

## Local snapshot and recovery

Use a new destination on a trusted local filesystem that supports hard links. The destination directory must already exist.

```sh
node src/snapshot.js .jas-data/kernel.sqlite .jas-data/backup.sqlite
node src/snapshot.js .jas-data/backup.sqlite .jas-data/recovered.sqlite
PORT=3001 JAS_DATABASE=.jas-data/recovered.sqlite npm start
```

SQLite creates a consistent snapshot, including committed WAL changes. The command checks database and foreign-key integrity and never overwrites a destination. Restoring to a fresh path permits checking the copy before a deliberate cutover. Snapshots contain account data, session state and private source bytes. Restrict custody, keep them out of Git, and validate hosted recovery and access revocation separately before a production rollout.
