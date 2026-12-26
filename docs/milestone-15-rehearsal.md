<!-- coderabbit-ai-generated:v1 -->

# Milestone 15: local workforce rehearsal and exhibition review

The existing BEEMAX proposal stays held for review. A private rehearsal assignment records a handoff between two named humans with local grants. The rehearsal gives no canonical organizational authority and does not call the external dispatch path.

## Set up a disposable rehearsal

Use a new local database with synthetic records. In each terminal set `JAS_DATABASE` to the same disposable path. Create two named accounts using `node src/access.js "Account name"`. Access keys should stay private. From the local operator terminal, where access to the database is already authorized:

```sh
node src/workforce-access.js grant "Rehearsal coordinator" coordinator
node src/workforce-access.js grant "Rehearsal operator" ICV-CREATIVE
JAS_WORKFORCE_REHEARSAL=1 npm start
```

Anonymous sample accounts cannot receive grants. The flag is off by default and ignored when running the ordinary sample Preview. Local grant history records the named account affected and the scope; it does not infer the identity of the database operator.

## Rehearse an assignment

1. Sign in as the coordinator. In **Operations**, register a private request, prepare a decision, and record a held work proposal naming ICV-CREATIVE. In the proposal choose **Prepare local assignment**, then choose the granted operator. If the proposal has dependencies, review their rehearsal assignments before assigning it.
2. Sign in separately as the operator. Make and save a synthetic study. In **Local workforce rehearsal**, accept the assignment and submit the exact study revision with a note. The coordinator receives the handoff fields, revision reference, title and note; the source record remains restricted to its owner.
3. Sign in as the coordinator and refresh the queue. Review the evidence reference or request changes. The assignment history records the actors, evidence revision, timestamps and decisions. **Reviewed locally** does not assert independent verification of the output, or grant rights or publication approval.
4. Use `node src/workforce-access.js revoke "Rehearsal operator" ICV-CREATIVE` to withdraw the grant. Revocation stops the operator from viewing and updating the assignment. A coordinator can record cancellation and assign a new qualified operator.

## Prepare the private Exhibition 001 walkthrough

In **Curation**, place saved artwork revisions in the planned rooms. Link supporting records under **Artwork rights**. Select **Load Exhibition 001 inventory** to see all seven rooms, unplaced drafts, and rights evidence counts for each exact artwork revision. The same view stays private to the owner and does not publish artwork. A report counts as evidence of what was reported; the interface continues to show rights unverified and release not authorized.

Use the room walkthrough, 2D view and the inventory together to prepare a review. Authentic installation, approved room narratives, authoritative rights decisions, supported-device qualification, independent acceptance and Founder release decisions belong to separate gates. The rehearsal database and credentials are excluded from the candidate.