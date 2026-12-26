<!-- coderabbit-ai-generated:v1 -->

# Sprint 12: public institutional platform

**Work package:** JAS-PUBLIC-PLATFORM-WP001 · **Node:** JAS-CANONICAL-FRESH-BUILD.

## Review in local Preview

Run `JAS_DEMO=1 npm start` with Node.js 24 or later, then open `http://127.0.0.1:3000/`. Use **Explore** for the ten area links and directory search. Exhibition 001 lists the planned rooms. Its curatorial walkthrough, School records, research notes and archive stay in the private workspace. The isolated sample uses in-memory records, including enquiries, and resets on restart. Use synthetic details there.

## Public content and private handoffs

The public directory is supplied by the Sprint 12 brief. It does not query workspace tables. The School, Research Centre, Exhibitions and Archive provide links into the existing protected workspace. Research publications, gallery artwork, publishing titles and Marketplace listings have explicit empty states until approved material is supplied. This slice does not contain a public asset publication workflow or grant new roles.

The Connect page handles general, partnership, School, research, editorial, acquisition and archive enquiries. The form shows a reference on receipt. It stores the contact details and original message in a private BEEMAX request and records an intake event marked pending review. It sends no email, dispatches no work, and creates no order or enrolment.

## Review enquiries in a controlled environment

Enquiries are off in the normal service. For authorized local testing with persistent data, set `JAS_PUBLIC_ENQUIRIES=1` and use a disposable database. Use the same `JAS_DATABASE` path for these commands:

```sh
JAS_DATABASE=/path/to/disposable.sqlite JAS_PUBLIC_ENQUIRIES=1 npm start
JAS_DATABASE=/path/to/disposable.sqlite node src/cli.js enquiries
JAS_DATABASE=/path/to/disposable.sqlite node src/cli.js show REQUEST_ID
```

Only approved local operators with appropriate database access should use the CLI. The listing displays references, topics and timestamps; `show` reads the underlying request and contains contact details. The local queue accepts up to 100 submissions across all topics in a rolling 24-hour window. It is not a production abuse control. Before hosted operation, establish intake ownership, privacy and retention procedures, abuse controls, monitoring and tested identity controls.

## Release status

**Ready for private Preview review.** Hosted private staging, authentic artwork and approved catalogue content, independent qualification and public release remain open. Payments and external publishing remain subject to separate approval.