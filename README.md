<!-- coderabbit-ai-generated:v1 -->

# JAS fresh build

This is an initial local foundation for the JAS platform. The starting checkout had no HEAD or source files. The Founder-directed fresh build proceeds despite the earlier blueprint's source-recovery prerequisite; existing institutional architecture, permissions and department mappings could not be verified from this repository.

## Run locally

Node.js 24 or later is required. No external packages are needed.

```sh
npm test
npm start
```

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:ee36a839dd5adacde506d7b19f194eb39195a81030a2815c4227824360b61a8f -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:f10e5d5e8cd643bbfd109710897187cae0a8b291a987b4512b584a5b3adf5aed -->

Open `http://127.0.0.1:3000` for the [public institutional directory and enquiry guide](docs/public-platform.md). Use the [workspace guide](docs/workspace.md) for private studio, school, research, curation and BEEMAX workflows. <!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:b1ff15ef6b776f2db9c11f5761e35c578a62d3645734612d5c447480f064b511 -->

The public gallery shows an architectural illustration; Exhibition 001 is in preparation. See the [commerce sandbox guide](docs/commerce-sandbox.md) to rehearse catalogue review and order operations.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

## Local BEEMAX foundation

The local CLI can record an input and propose a simple strategy. The original text and restrictions are preserved, and decisions remain held for review. The input type is supplied by the operator; the selection is a deterministic routing suggestion, not independent reasoning, verified classification or contextual retrieval.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:c3d7e83c4f900c4fa134ddec5126ef491c4441ca67c7946dec33dada5d5912c2 -->

```sh
printf '%s' '{"source":"local operator","type":"research","original":"A question to investigate","restrictions":"Internal only"}' | node src/cli.js intake
```

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:ac3584e361b0071238e687c314a3eb019026d6736505027b038308e253efc551 -->

```sh
node src/cli.js plan REQUEST_ID
printf '%s' '{"responsible":"ICV-RESEARCH","supporting":[],"deliverable":"Research package","acceptance":"Sources identified","evidence":"Source list","boundaries":"No external action","dependencies":[]}' | node src/cli.js propose REQUEST_ID
node src/cli.js show REQUEST_ID
```

<!-- /coderabbit-ai-generated:v1 -->

```sh
node src/cli.js catalog
```

<!-- /coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:96f4e01e28db5f95e9559ef890dd5b89e592c977ecb6add29d2da7dfeaaf2bfa -->

Supported types: `question`, `research`, `creative`, `analysis`, `education`, `project`, `incident`, `other`. The default database is `.jas-data/kernel.sqlite`; set `JAS_DATABASE` to choose a local path. SQLite triggers protect request and event rows against ordinary updates and deletions. Local CLI operators with database access can inspect browser requests as well as CLI requests. Protect the database with filesystem permissions. It is not encrypted or tamper proof.

<!-- /coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:65d45c5cdcd813a082ec56a28aa59e1a7dc63182c104b2fb4344604f8683614c -->

Work-package proposals require a decision proposal first. They record suggested ICVs, deliverable, acceptance criteria, evidence, boundaries and dependencies on earlier proposals for the same request. Every proposal remains held for review, and none is dispatched. The eleven ICV names are a provisional catalog from the supplied blueprint, not active agents or grants of authority.

<!-- /coderabbit-ai-generated:v1 --> No automated assignment, dispatch, approval, external action, publication, payment or deployment is enabled. The coding-agent adapter is not connected. A request and its decision are local records, not evidence that institutional work happened.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:e7fcb67727bee247f6527c7d5815fc9b204e739a2969dc7c7de7c7392de275f2 -->

## Architecture documentation

The [Layer 01 institutional blueprint](docs/JAS-MAX-VIRTUAL-COMPLETE-IMPLEMENTATION-BLUEPRINT.md) is a new reconstruction. The [15-layer register](docs/JAS-MAX-VIRTUAL-15-LAYER-ARCHITECTURE-REGISTER.md), [90-package traceability](docs/JAS-MAX-VIRTUAL-90-WP-TRACEABILITY.md), and [Layer 02 engineering draft](docs/JAS-MAX-VIRTUAL-SYSTEMS-ENGINEERING-SPECIFICATION.md) describe the target and outstanding verification. <!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:440782b4eb9a7b03831329c17efe14a2f9c8abb856e13ee76beded49b580644d -->

The [execution matrix](docs/JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) controls package status and acceptance. Run `node scripts/verify-architecture.mjs` to check the document structure, matrix fields and links. This check does not establish design completeness or independent acceptance.

<!-- /coderabbit-ai-generated:v1 -->

## Qualification and outstanding work

<!-- /coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:9f0003b9cc9513ed8fc4bca4140c86e2a5cbde7257e5eefca8584a66db74d660 -->

The private workspace supports local access keys, isolated member data and limited institutional workflows. Canonical identities, governance, production integrations, adaptive learning, immersive exhibition, live commerce, independent qualification and staging deployment are still unverified. Use the [workspace guide](docs/workspace.md) for operating limits and remaining prerequisites.

<!-- /coderabbit-ai-generated:v1 -->
