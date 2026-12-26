<!-- coderabbit-ai-generated:v1 -->

# Milestone 16: organizational evidence and editorial review

Milestone 16 permits build-out and controlled validation. It gives no permission to deploy to production, publish, transfer rights, process live payments, or bind JAS commercially.

## Submit an organizational source

1. In the private Workspace, record a source under **Historical recovery** and preserve its file. The attachment is stored separately from the editable note.
2. In **Organizational sources**, select one of the ten recognized identifiers, JAS-ORG-001 through JAS-ORG-010. Select the exact recovery revision and record the reported edition, reported origin and comparison notes.
3. Review private coverage counts. They show submissions in the current workspace. They do not select a canonical edition or reconcile a department or ICV mapping.
4. Correct a submission when needed. The earlier revision stays readable, the JAS-ORG identifier is fixed, and every revision retains the source reference and stored SHA-256 fingerprint. Submit an alternative record separately when comparing competing originals.

Safe evidence collection is available while the originals are missing. Do not label a brief, digest, synthetic fixture or recovered conversation excerpt as an authoritative source document. Adoption and workforce permissions require separate authorized reconciliation.

## Hand off a private publication revision

1. Create an artwork, research note or exhibition draft. Create an Archive entry that pins the source revision.
2. In **Editorial Studio**, create a private publication draft with the archive revision, format and synopsis. Correcting it appends a revision and does not change the earlier source link.
3. Choose **Request editorial review in BEEMAX**. This creates one private request per saved publication revision, or opens the existing request. A later saved revision can receive its own review request. The request links to the exact draft without copying the synopsis into the register.
4. Prepare a held decision and work proposal in Operations. In a disposable environment with named local grants and the [Milestone 15 rehearsal procedure](milestone-15-rehearsal.md), an ICV-PUBLISHING operator can accept a rehearsal assignment and attach their own saved private publication revision. The coordinator sees the shared reference and note, not the operator’s private source record.

Review requests and rehearsal decisions leave rights unverified and release unauthorized. The public Publishing House still shows only public information and the editorial enquiry path. There is no release or external dispatch implementation in this workflow.

## Reproduce safely

Run `npm test` from a clean candidate extraction using Node.js 24. For cloud Preview run `JAS_DEMO=1 npm start` and use synthetic files. Use a separate disposable database for named roster and backup tests. Check `/healthz`, then restore a verified copy with the [qualification and recovery runbook](qualification-runbook.md). That exercise does not establish hosted staging or production rollback.