import { recoveryDirective, recoveryRegister } from './recovery.js';

// Targets and IDs follow MAX-JAS-MIIAAS-MASTER-001. The edges express
// prerequisites for verifying the full target, not a prohibition on starting it.
const phases = [
  ['A', 'Recovery and architecture', [
    ['Repository source recovery'],
    ['Historical project reconciliation', [1]],
    ['Canonical architecture reconstruction', [1, 2]],
    ['Requirements inventory'],
    ['Dependency and integration mapping', [3, 4]],
    ['Technical implementation specification', [4, 5]]
  ]],
  ['B', 'Application foundation', [
    ['Repository structure'],
    ['Frontend application framework', [7]],
    ['Backend application services', [7]],
    ['Database and persistence', [7]],
    ['Identity and authentication', [9, 10]],
    ['Authorization and access control', [11]],
    ['Application navigation and routing', [8]],
    ['Configuration and environment management', [7]]
  ]],
  ['C', 'Artistic production', [
    ['MAX Canvas Art Engine', [8]],
    ['Professional painting tools', [15]],
    ['Image editing and compositing', [15]],
    ['Artistic rendering', [15]],
    ['AI image-generation integration', [12, 18], 'generation-provider'],
    ['MAX Artistic Intelligence', [12, 36]],
    ['MAX Lexicon', [36]],
    ['Artistic identity consistency', [21, 62]],
    ['Figure and intimate fine-art engines', [16, 18]],
    ['3D sculpting and spatial creation', [18]],
    ['Artwork export and production validation', [16, 17, 18]]
  ]],
  ['D', 'JAS School', [
    ['School interface', [8, 13]],
    ['Curriculum management', [10, 12]],
    ['Courses and lessons', [26, 27]],
    ['Interactive artistic instruction', [28]],
    ['Figure drawing and anatomy education', [28]],
    ['Artistic exercises and assignments', [28]],
    ['Student portfolios', [12, 31]],
    ['Instructor tools', [12, 31]],
    ['Assessment and artistic critique', [33]],
    ['Student progression and records', [34]]
  ]],
  ['E', 'Art Facts and research', [
    ['Art Facts knowledge system', [10, 12]],
    ['Artistic research library', [36]],
    ['Historical art references', [36]],
    ['Jurreauism conceptual archive', [36]],
    ['Research provenance and citations', [36]],
    ['Artistic analysis and interpretation', [40]],
    ['Research publication workflows', [12, 40]]
  ]],
  ['F', 'Gallery, Museum and Archive', [
    ['JAS Gallery', [8, 13]],
    ['Digital exhibitions', [43, 45]],
    ['Artwork collections', [10, 12]],
    ['Curatorial workflows', [44, 49]],
    ['Museum presentation', [45, 46]],
    ['Historical preservation', [49, 50]],
    ['Artwork provenance', [10, 12]],
    ['Institutional archive', [10, 12]]
  ]],
  ['G', 'Community and commerce', [
    ['Artist profiles', [11, 12]],
    ['Community interaction', [51]],
    ['Portfolio publishing', [32, 49, 51]],
    ['MAX Marketplace integration', [55, 56], 'marketplace-contract'],
    ['Artwork licensing', [12, 49]],
    ['Commercial asset catalog', [45, 49]],
    ['Transaction integration', [54, 56], 'payments'],
    ['Commercial reporting', [57]]
  ]],
  ['H', 'MAX ecosystem integration', [
    ['Portal-OS integration', [11, 13], 'max-contracts'],
    ['BEEMAX orchestration', [9, 10, 12]],
    ['ICV role coordination', [60], 'icv-authority'],
    ['MAX-IDENTITY integration', [11, 12], 'max-contracts'],
    ['MAX-MEMORY integration', [10, 12], 'max-contracts'],
    ['MAX-KNOWLEDGE integration', [36], 'max-contracts'],
    ['MAX-MEDIA integration', [45, 49], 'max-contracts'],
    ['MAX-REALITY verification', [70], 'independent-review'],
    ['MAX-GOVERNANCE integration', [12, 60], 'max-contracts']
  ]],
  ['I', 'Application qualification', [
    ['Unit testing'],
    ['Integration testing'],
    ['End-to-end application testing'],
    ['Security testing', [11, 12]],
    ['Accessibility testing', [13]],
    ['Performance testing', [9]],
    ['Artistic production qualification', [25], 'artistic-benchmark'],
    ['Educational workflow qualification', [35]],
    ['Gallery and museum qualification', [47, 49], 'artwork-rights'],
    ['Commercial workflow qualification', [57], 'payments'],
    ['Regression testing', [68, 69, 70]],
    ['Independent release review', [71, 72, 73, 74, 75, 76, 77, 78], 'independent-review']
  ]],
  ['J', 'Repository completion', [
    ['Source-code inventory'],
    ['Dependency verification', [80]],
    ['Build reproducibility', [81]],
    ['Technical documentation'],
    ['Operational documentation', [83]],
    ['Application recovery procedures', [10]],
    ['Deployment package preparation', [14, 82]],
    ['Release candidate', [79, 85, 86]],
    ['MAX-REALITY completion audit', [66, 87], 'independent-review'],
    ['Final implementation report', [80, 88]],
    ['Authorized repository handover', [89], 'founder-release']
  ]]
];

const evidence = new Map([
  [3, 'Private JAS-ORG source intake pins preserved evidence; authoritative mappings remain unreconciled.'],
  [7, 'Node application, public assets, tests and guides are organized in one checkout.'],
  [9, 'Local same-origin JSON routes support private workspace workflows.'],
  [10, 'Local SQLite records and restart persistence are covered by tests.'],
  [11, 'Local access keys and workspace sessions exist; hosted identity is not established.'],
  [12, 'Workspace ownership and scoped School and sandbox commerce grants are enforced locally; canonical institutional authority is unverified.'],
  [13, 'Ten public institutional pages and search connect to the authenticated local workspace.'],
  [14, 'Loopback startup, local database selection and isolated sample mode are documented.'],
  [15, 'Local drawing, revision save/reopen and PNG export are available.'],
  [25, 'Local PNG export was demonstrated; the artistic production standard is unqualified.'],
  [31, 'Sample lesson submissions pin one saved artwork revision.'],
  [33, 'Local instructors with explicit student grants can assign an illustrative lesson.'],
  [34, 'A granted instructor can record a score and feedback on the study attached to an assignment.'],
  [40, 'Local research notes require a citation or origin and remain unverified.'],
  [42, 'A pinned private publication revision can enter the BEEMAX review register without authorizing publication.'],
  [43, 'A public gallery illustration and a private seven-space walkthrough with spatial and 2D views exist.'],
  [44, 'Private exhibition drafts can place a saved artwork revision in a room.'],
  [46, 'Private draft placements preserve artwork revisions and wall labels across both walkthrough views.'],
  [49, 'Private rights evidence pins an archived artwork revision to a preserved source reference and stored digest. Reported rights cannot authorize release.'],
  [50, 'Private archive entries and historical intake preserve reported source information and optional source bytes.'],
  [55, 'Sandbox review records evidence and can hold listings without authorizing rights transfer.'],
  [56, 'The private sandbox catalogue supports archive-linked originals and editions, plus institutional product categories.'],
  [57, 'Sandbox orders reconcile with deterministic simulated payments and refunds; no provider is connected.'],
  [58, 'Sandbox reporting separates captures, taxes, refunds, fees and net by currency and product.'],
  [60, 'Local human assignment rehearsals record attributed evidence, interruption and coordinator resume. External dispatch is disabled.'],
  [61, 'Eleven ICV names are defined; execution authority is not established.'],
  [74, 'Private artwork reviews record the nine supplied MAX-CAEQPS-001 dimension scores against a pinned revision; qualification remains unverified.'],
  [68, 'Local unit and kernel tests exist.'],
  [69, 'Local HTTP and SQLite integration tests exist.'],
  [70, 'Selected local workspace journeys have been exercised in cloud Preview.'],
  [72, 'Automated scans cover selected local pages. Full conformance remains unverified.'],
  [80, 'A candidate source manifest exists; historical and published source inventories remain separate.']
]);

export const gapClasses = Object.freeze({
  A: 'Recoverable', B: 'Unavailable', C: 'Obsolete', D: 'Incomplete',
  E: 'Superseded', F: 'Not required', G: 'Rights-sensitive', H: 'Founder decision required'
});

const packageId = number => `WP${String(number).padStart(3, '0')}`;
const gates = Object.freeze({
  'generation-provider': 'An approved generation provider and scoped credentials.',
  'marketplace-contract': 'An approved MAX Marketplace contract and sandbox access.',
  payments: 'Approved payment sandbox access and verified authorization, security and fulfilment.',
  'max-contracts': 'The approved interface contract and scoped access for the relevant MAX service.',
  'icv-authority': 'An approved ICV tool policy, accountable human owners and authorized adapters.',
  'independent-review': 'An authorized independent MAX-REALITY review with artifacts.',
  'artistic-benchmark': 'The representative creative briefs, evidence and independent evaluation.',
  'artwork-rights': 'Originals and rights evidence for the exhibition being qualified.',
  'founder-release': 'Explicit authorization for handover or release.'
});

const openSources = [
  { name: 'Original JAS WP001–WP015 records', classification: 'B', scope: 'Historical reconciliation', action: 'Use the master directive for new work; reconcile originals if supplied.' },
  { name: 'WP-002 / WP-002B and the 17-asset / 31-file inventories', classification: 'B', scope: 'Historic archive counts', action: 'Preserve both reported counts as unresolved. Do not delay the private archive workflow.' },
  { name: 'JAS-ORG-001–010 revisions and original ICV contracts', classification: 'D', scope: 'Institutional role grants', action: 'Use the recovered names for planning. Require approved contracts before granting execution.' },
  { name: "Founder’s original artwork and rights records", classification: 'G', scope: 'Authentic exhibition and commerce release', action: 'Continue gallery and archive engineering. Hold release of the affected works.' },
  { name: 'Independent MAX-REALITY records', classification: 'D', scope: 'Institutional qualification', action: 'Record local tests and prepare evidence for independent qualification.' }
];

export function programme() {
  let number = 0;
  const packages = phases.flatMap(([phase, phaseName, entries]) => entries.map(([title, prerequisites = [], gate]) => {
    const index = ++number;
    return {
      id: packageId(index), phase, phaseName, title, prerequisites: prerequisites.map(packageId),
      verificationGate: gates[gate] ?? null, localEvidence: evidence.get(index) ?? null
    };
  }));
  return {
    directive: recoveryDirective,
    continuationPolicy: 'JAS-CONTINUOUS-EXECUTION-NO-BLOCKAGE-001',
    recovery: recoveryRegister(),
    specification: 'JAS-EXECUTION-BASELINE-001 v1',
    packages,
    openSources,
    // These are engineering actions, scoped below full work-package acceptance.
    actions: [
      { id: 'local-institution', packages: ['WP012', 'WP060', 'WP061'], status: 'READY', target: 'Rehearse a human assignment using explicit local grants, owner-scoped proposals and pinned revision evidence.' },
      { id: 'local-archive', packages: ['WP049', 'WP050'], status: 'READY', target: 'Register and inspect provenance for a saved artifact revision.' },
      { id: 'public-platform', packages: ['WP013', 'WP026', 'WP043'], status: 'READY', target: 'Review the public directory, private workspace entry points and optional manual enquiry intake.' },
      { id: 'gallery-engine', packages: ['WP043', 'WP044', 'WP046'], status: 'READY', target: 'Evaluate the private spatial walkthrough and 2D alternative using synthetic artwork.' },
      { id: 'commerce-sandbox', packages: ['WP055', 'WP056', 'WP057', 'WP058'], status: 'READY', target: 'Rehearse private catalogue approval and reconcile simulated checkout, fulfillment and refunds.' },
      { id: 'original-exhibition', packages: ['WP046', 'WP076'], status: 'BLOCKED', target: 'Approve display of the actual exhibition works.', prerequisite: gates['artwork-rights'] },
      { id: 'dispatch', packages: ['WP060', 'WP061'], status: 'NO-GO', target: 'Dispatch institutional execution.', prerequisite: gates['icv-authority'] },
      { id: 'release', packages: ['WP088', 'WP090'], status: 'NO-GO', target: 'Accept the application independently and authorize its release.', prerequisite: `${gates['independent-review']} ${gates['founder-release']}` }
    ]
  };
}
