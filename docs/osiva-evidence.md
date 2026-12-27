<!-- coderabbit-ai-generated:v1 -->

# MAX / MAX-INSTITUTE / OSIVA-WP001 — local evidence adapter v1

NEW IMPLEMENTATION SPECIFICATION · JAS Layer 02 · local engineering only. The [establishment assessment](https://github.com/openportalmax/max-portal1/blob/9dc32e17d5eb9db58dacefa4aaeb0e686ccc4972/docs/architecture/governance/MAX-INSTITUTE-OSIVA-WP001.md) records incomplete authority, procedures and custody. This adapter does not create institutional offices.

## Reproduce

Use Node 24, a trusted JAS checkout with the reviewed working files, canonical HTTPS origin and the original R1 review manifest from the closure archive. The commit alone lacks some inputs. From the checkout:

    node scripts/osiva.mjs /private/path/jas-layer02-review-inputs.sha256 /private/path/new-review.json

Use a new destination outside the repository in a private directory. The command runs the pinned checker and regression in a temporary copy. Exit 0 means collection succeeded; inspect recommendation separately. Exit 1 means invalid invocation, evidence or execution failure; check stderr and any new report. No approval arguments. Keep the returned report checksum separately. Original manifest SHA-256: 04a420a65110d1e02e585d1545b0367edb09e57ecab47e428fa93408c27bf613. Unlisted files are outside this assessment. Record adapter hashes separately from the assessed inputs.

## Contract and limits

- Project adapter → [collector](../src/assurance.js): project, layer, HEAD, branch and independently pinned manifest. Each direct, unique relative file must match its digest. New revisions require a new reviewed pin and fresh assessment, never substitution into a previous record. For another project supply its own adapter, approved criteria, origin, version and tests. No cross-project decisions.
- Collector → [local checks](../scripts/osiva.mjs): file hashes, checker and regression output, exit status, textual correction anchors, UTC event history, disclosed contributors and holds. Text presence cannot verify runtime behavior. Use the [private draft workflow](qualification-preparation.md) only for supported record targets; these repository checks do not import private notes, create a new target or bypass workspace ownership.
- Assurance → MAX-INSTITUTE: **BLOCKED**. The actor prepared the specification and implements this adapter. No appointment source is connected. The preflight checks only normalized trusted identities, project, revision, declared independence, contributor completeness, validity interval (epoch milliseconds, end exclusive) and revocation. Empty conflict list never grants access. Do not supply identity from client input. Automated review cannot sign.
- Required upstream contract before activation: authenticated appointment issuer, charter and current mandate, complete contribution ledger and conflict challenge process, revocation lookup, independent access grant and custody. The reviewer must bind evidence, criteria, findings, severity, corrective-action receipts, remaining exceptions and dated signed recommendation to the same revision. Recheck authority and currency at decision time. Keep each superseded decision; require a new reviewer examination for changed material.
- Only MAX-INSTITUTE records acceptance under its governing procedure. THE ARCHITECT separately authorizes progression. Neither transition is exposed. Exclusive creation prevents accidental overwrite through this tool; administrators can still change local files. Independent retention, protected decision storage, audit access and signature validation require an approved institutional service. No hosted endpoint or release path.
