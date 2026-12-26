<!-- coderabbit-ai-generated:v1 -->

# NEW IMPLEMENTATION SPECIFICATION: Preserved source integrity

**Identifier and version:** JAS-SOURCE-INTEGRITY-001 v1.  
**Authority:** Founder M18/M19 qualification and M20 infrastructure directive.  
**Scope:** Local recovery originals and SQLite snapshots.  
**Approval status:** Local engineering specification; institutional and release qualification remain open.  
**Assumptions:** The stored intake fingerprint and byte length are the available integrity reference. An authenticated original or independent record would require separate evidence.

On download, the local application compares the stored bytes with their intake length and SHA-256 fingerprint. A mismatch returns an integrity error without returning the file. Workspace access restrictions still apply.

The snapshot command checks each preserved source in the consistent SQLite copy in addition to the SQLite and foreign-key checks. It refuses to create a destination if a source does not match its stored fingerprint or length. This tightens the previous snapshot behavior: a structurally valid database containing a mismatched preserved source is now rejected. The original database is not modified. Investigate and preserve the affected database and obtain a trusted backup before recovery; do not overwrite the only copy.

A matching fingerprint detects a difference from the recorded intake bytes. It does not prove authorship, rights, authenticity, completeness, independent custody, or protection against an actor who can alter both data and fingerprint. It does not establish staging, production readiness, or a successful hosted restore.
