<!-- coderabbit-ai-generated:v1 -->

# JAS qualification and recovery runbook

**Node:** JAS-CANONICAL-FRESH-BUILD · **Work package:** JAS-Q5PLUS-WP001.

## Reproduce the local candidate

Use Node.js 24. From a fresh candidate extraction, run `npm test`. There are no application dependencies to install. The suite uses synthetic fixtures and temporary databases. Run `JAS_DEMO=1 npm start` for the isolated sample, or set `JAS_DATABASE` to a disposable copy for a named operator drill. The service listens on local loopback. `GET /healthz` checks that the account store can be read and returns only readiness status. It does not check external dependencies or replace monitoring.

Verify the public platform and authenticated workspaces through the existing Preview. Use separate instructor and student test accounts, synthetic artwork, and the private commerce simulator. Be sure to test public data isolation, revocation of access, and that release and dispatch remain unavailable. Keep credentials and fixture databases out of the source snapshot.

## Restore rehearsal

1. Snapshot a controlled candidate database with `node src/snapshot.js SOURCE.sqlite NEW_COPY.sqlite`. The destination must be new. Save the copy and record its source and timestamp.
2. Launch a separate local service using the snapshot and a spare port; never point the drill at the current live database. Confirm `GET /healthz`, authorized access, pinned School and archive revisions, source-file integrity, and the commerce reconciliation totals from the same snapshot.
3. Stop the drill and return Preview to the sample configuration. For hosted staging, validate deployment and database rollback independently before enabling public access. A source backup and a SQLite snapshot serve different purposes.

## Evidence required before hosted release

- Obtain the approved JAS-ORG authority records, ICV adapters and contracts, and exercise the institutional workflows in private staging.
- Record stakeholder assessments of the institution, gallery and curatorial experience using authentic approved work.
- Run declared desktop and mobile Lighthouse profiles, collect field Core Web Vitals where available, and test assistive technology and supported-device gallery performance. Lab samples and automated accessibility scans are supplemental evidence.
- Verify hosted identity, operations monitoring, incident ownership, backup retention and rollback with the staging operator.
- Complete the independent MAX-REALITY review, then obtain explicit Founder authorization for any public production release or live commercial activity.

If recovery, reporting, or authority checks fail, preserve the evidence and leave staging or production release on hold. Do not overwrite suspect source data during a drill.