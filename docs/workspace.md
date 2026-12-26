<!-- coderabbit-ai-generated:v1 -->

# Local JAS workspace

The public presentation and `/workspace` run from the same Node.js 24+ application. The public presentation does not publish private records. MAX Canvas, School, Research, Curation and Operations are working local slices, not qualification of the full JAS programme.

## Start and sign in

```sh
npm test
node src/access.js "Local artist"
npm start
```

Open `http://127.0.0.1:3000/workspace` and enter the access key printed by the provisioning command. Keep it private. Running the command again with the same name rotates the key and revokes that account's active sessions without changing its records. The web session lasts 12 hours. <!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:e0ccade232372e8fc93ec88200d47aebd3d4e392615a91111b8acaeb480d55f0 -->

Members can read and create their own workspace records. A separately granted [School assessment permission](school-assessment.md) allows an instructor to review only the study linked to an assignment for the granted student. Membership alone does not grant institutional roles or imply Founder approval.

<!-- /coderabbit-ai-generated:v1 -->

The default database is `.jas-data/kernel.sqlite`. If you use `JAS_DATABASE`, set it to the same local path for provisioning, the app and the BEEMAX CLI. The HTTP server listens on loopback only. The cookie and provisioned access keys are intended for local use; hosted operation needs a separately approved HTTPS, identity and revocation model, and production operations procedures.

Run `JAS_DEMO=1 npm start` to open an isolated sample workspace from Preview. This uses an in-memory database that does not read or update the normal database. Sample data is lost on server restart. The sample user path needs no credentials; use synthetic records.

## Available workflows

- Studio: draw with a pointer or the keyboard, change color and width, undo, save and reopen the latest revision, and export a PNG. Artwork edits create a new revision. A stale client must reopen the latest saved revision before it can save over that artwork's history.
<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:a2ab5ea5753ce85106348a6afc859668397947195765ad01d0556978de5f1d9f -->

- School: follow an illustrative lesson, submit a saved artwork revision with a reflection, and use a [local assignment and assessment](school-assessment.md) when an instructor is granted access. Enrollment and approved JAS curriculum are outside this increment.

<!-- /coderabbit-ai-generated:v1 -->
- Research: distinguish a source claim, interpretation and original theory. Notes require a citation or origin and remain unverified.
- Curation: create and view a private exhibition draft referencing an exact artwork revision. Neither new artwork revisions nor a private draft publish or grant rights to any work.
- Operations: register an original request, record restrictions and propose a BEEMAX strategy held for review. Server-side ownership keeps browser requests separate from other accounts and old CLI records. No dispatch route exists.

The normal database preserves previous revisions during regular application use. Database administration and backup handling remain operator responsibilities; the application does not claim tamper-proof records, rights verification or production readiness.

## Pending external evidence

Recovered architecture and governance records, the approved artistic and school content, artwork rights, integration contracts for the MAX ecosystem, an authorized staging environment and independent MAX-REALITY evidence must be supplied or linked before their respective gates can be qualified. Production release, real commerce and external dispatch remain restricted.
