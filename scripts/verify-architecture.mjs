import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// An optional root allows this same audit to be run against an isolated fixture.
const root = resolve(process.argv[2] ?? resolve(dirname(fileURLToPath(import.meta.url)), '..'));
const read = (name) => readFileSync(resolve(root, name), 'utf8');
const matrix = read('docs/JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md');
const map = read('docs/JAS-MAX-VIRTUAL-90-WP-TRACEABILITY.md');
const register = read('docs/JAS-MAX-VIRTUAL-15-LAYER-ARCHITECTURE-REGISTER.md');
const names = [
  'Complete Institutional Implementation Blueprint',
  'Systems Engineering and Internal Architecture',
  'Component, Module and Service Specification',
  'Data Architecture, Database Schema and Interface Contracts',
  'Functional Logic, Business Rules and Application Behavior',
  'End-to-End Workflow, Process Engineering and Institutional Orchestration',
  'User Experience, Interface, Interaction and Presentation Engineering',
  'Intelligence, Automation and Orchestration Engineering',
  'Infrastructure, Runtime and Deployment Engineering',
  'Security, Privacy, Governance and Intellectual Property Protection',
  'External Integrations and Provider Engineering',
  'Testing, Verification and Quality Engineering',
  'Performance, Reliability, Recovery and Scalability',
  'Operational Readiness, Administration and Distribution',
  'Integrated Qualification, Acceptance and MAX-REALITY Reconciliation',
];
const requireCheck = (condition, message) => {
  if (!condition) throw new Error(message);
};
const expected = Array.from({ length: 90 }, (_, index) => `WP${String(index + 1).padStart(3, '0')}`);
const table = new Map();
for (const line of matrix.split('\n').filter((entry) => /^\| \*\*WP\d{3}\*\*/.test(entry))) {
  const columns = line.slice(1, -1).split('|').map((value) => value.trim());
  const heading = /^\*\*(WP\d{3})\*\* (.+)$/.exec(columns[0]);
  requireCheck(columns.length === 7 && heading, `Malformed matrix row: ${line}`);
  requireCheck(!table.has(heading[1]), `Duplicate matrix row: ${heading[1]}`);
  table.set(heading[1], { title: heading[2], status: columns[1], deps: columns[2], lead: columns[3], evidence: columns[4], gap: columns[5], acceptance: columns[6] });
}
requireCheck(JSON.stringify([...table.keys()]) === JSON.stringify(expected), 'Matrix IDs are missing, duplicated or out of order');

const sections = [...map.matchAll(/^## (WP\d{3}) — (.+)\n([\s\S]*?)(?=^## WP\d{3} — |$(?![\s\S]))/gm)];
requireCheck(JSON.stringify(sections.map((match) => match[1])) === JSON.stringify(expected), 'Mapping IDs are missing, duplicated or out of order');
const applicability = new Map();
for (const [, id, title, body] of sections) {
  const row = table.get(id);
  requireCheck(title === row.title, `${id}: title differs from matrix`);
  const field = (label) => {
    const prefix = `- **${label}:** `;
    const matches = body.split('\n').filter((line) => line.startsWith(prefix));
    requireCheck(matches.length === 1 && matches[0].length > prefix.length, `${id}: missing or duplicate ${label}`);
    return matches[0].slice(prefix.length);
  };
  requireCheck(field('Matrix dependencies') === row.deps, `${id}: dependencies differ from matrix`);
  requireCheck(field('Matrix proposed lead') === row.lead, `${id}: proposed lead differs from matrix`);
  requireCheck(field('Implementation deliverable / missing work (matrix)') === row.gap, `${id}: missing work differs from matrix`);
  requireCheck(field('Verification and acceptance target (matrix)') === row.acceptance, `${id}: acceptance differs from matrix`);
  field('Institutional domain');
  field('Required interface boundary');
  requireCheck(field('Existing evidence and current status') === `Matrix disposition: ${row.status}. Matrix source evidence: ${row.evidence} See [${id} in the controlling matrix](JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md) for its governing context; this transcription does not promote its status.`, `${id}: evidence or disposition differs from matrix`);
  const layers = field('Applicable layers').split(', ').map(Number);
  requireCheck(layers.length > 0 && new Set(layers).size === layers.length && layers.every((n) => Number.isInteger(n) && n >= 1 && n <= 15), `${id}: invalid layer list`);
  applicability.set(id, layers);
}

const layers = [...register.matchAll(/^## (\d{2})\. (.+)\n([\s\S]*?)(?=^## (?:\d{2}\. |Consistency)|$(?![\s\S]))/gm)];
requireCheck(layers.length === 15, 'Register must contain exactly 15 layers');
for (let index = 0; index < names.length; index += 1) {
  const [, number, title, body] = layers[index];
  requireCheck(Number(number) === index + 1 && title === names[index], `Wrong layer number, name or order: ${number} ${title}`);
  for (const label of ['Purpose and scope', 'Requirements', 'Inputs', 'Outputs and engineering deliverables', 'Dependencies and cross-layer interfaces', 'Applicable domains', 'Applicable original packages', 'Verification methods', 'Acceptance criteria']) {
    const prefix = `- **${label}:** `;
    requireCheck(body.split('\n').some((line) => line.startsWith(prefix) && line.slice(prefix.length).trim()), `Layer ${number}: missing ${label}`);
  }
  const packageLine = body.split('\n').find((line) => line.startsWith('- **Applicable original packages:** '));
  const actual = packageLine.match(/WP\d{3}/g) ?? [];
  const wanted = expected.filter((id) => applicability.get(id).includes(index + 1));
  requireCheck(JSON.stringify(actual) === JSON.stringify(wanted), `Layer ${number}: package mapping is not reciprocal`);
}

const design = read('docs/JAS-MAX-VIRTUAL-SYSTEMS-ENGINEERING-SPECIFICATION.md');
const blueprint = read('docs/JAS-MAX-VIRTUAL-COMPLETE-IMPLEMENTATION-BLUEPRINT.md');
const rows = (source) => source.split('\n').filter(line => line.startsWith('| ') && line.endsWith(' |'))
  .map(line => line.slice(1, -1).split('|').map(cell => cell.trim()));
// Require safety-critical fields even when a change remains syntactically valid.
const requiredPayload = new Map([
  ['grant', ['member:pin', 'scope:id', 'expires:time', 'decision:pin']],
  ['membership', ['subject:id', 'decision:pin']],
  ['decide', ['policy:pin', 'subject:pin', 'evidence:pin[]', 'expires:time']],
  ['intake', ['original:originalText']],
  ['post', ['group:id']],
  ['listing', ['rights:pin', 'price:uint', 'tax:nat', 'discount:nat']],
  ['order', ['listing:pin', 'total:uint', 'cancel:pin?']],
  ['dispatch', ['assignment:pin', 'adapter:token', 'inputs:pin[]']],
  ['release', ['rights:pin[]', 'destination:token']],
  ['allocate', ['operator:id', 'grant:pin', 'dependencies:pin[]']],
]);
const governedJobs = new Set(['generate', 'release', 'listExternally', 'capture', 'fulfill', 'refund', 'dispatch', 'exchange', 'restore']);
const operations = new Map();
const catalogue = design.split('### Operation catalogue')[1]?.split('### Record and authority')[0];
requireCheck(catalogue, 'Missing operation catalogue');
for (const [name, owner, grant, mode, payload, behavior, ...extra] of rows(catalogue).slice(1)) {
  requireCheck(!extra.length && behavior && /^[a-z][a-zA-Z]+$/.test(name) && !operations.has(name), 'Malformed or duplicate operation: ' + name);
  requireCheck(owner.includes(' / ') && /^[a-z]+$/.test(grant) && ['sync', 'async'].includes(mode), name + ': invalid service boundary');
  const fields = new Set();
  for (const declaration of payload.split(' ')) {
    const parts = /^([a-z][a-zA-Z]*):(id|pin|text|originalText|token|time|uint|nat|bool|digest|placement)(?:\[\])?\??$/.exec(declaration);
    requireCheck(parts && !fields.has(parts[1]), name + ': invalid or duplicate field ' + declaration);
    fields.add(parts[1]);
  }
  const mandatory = requiredPayload.get(name) ?? [];
  if (governedJobs.has(name)) {
    requireCheck(mode === 'async', name + ': governed effect must be asynchronous');
    requireCheck(payload.split(' ').includes('decision:pin'), name + ': missing mandatory decision');
  }
  for (const field of mandatory) {
    requireCheck(payload.split(' ').includes(field), name + ': missing contract field ' + field);
  }
  operations.set(name, owner.split(' / ')[0]);
}

for (const name of new Set([...requiredPayload.keys(), ...governedJobs])) {
  requireCheck(operations.has(name), 'Missing governed operation: ' + name);
}

// Keep the asynchronous correlation keys aligned across producer and consumer.
for (const [label, fields] of [
  ['Async job payload = ', ['operation:token', 'command:pin', 'attempt:nat', 'deadline:time']],
  ['accepts authenticated adapter-only ', ['eventId:id', 'correlationId:id', 'command:pin', 'attempt:uint', 'externalId:text', 'outcome:token', 'evidence:pin[]']],
  ['Outbox event JSON = ', ['contractVersion:1', 'eventId:id', 'producer:token', 'correlationId:id', 'causationId:id', 'scopeRef:id', 'resourceRef:pin', 'sequence:uint']],
]) {
  const body = design.split(label)[1]?.match(/^\{([^}]+)\}/);
  const declarations = body?.[1].split(', ') ?? [];
  for (const field of fields) {
    requireCheck(declarations.includes(field), label + 'missing ' + field);
  }
}

const domains = rows(blueprint.split('## Domain responsibilities and records')[1].split('## Institutional workflows')[0]).slice(1);
const coverage = new Map([
  ['Foundation and administration', ['Administration', 'Governance']],
  ['Studio and Canvas', ['Studio']],
  ['School and education', ['School']],
  ['Art Facts and research', ['Art Facts', 'Research']],
  ['Gallery and Museum', ['Gallery', 'Museum']],
  ['Archive, preservation and rights', ['Archive']],
  ['Publishing', ['Publishing']],
  ['Marketplace and services', ['Marketplace', 'Commerce']],
  ['BEEMAX and ICV coordination', ['BEEMAX', 'ICV']],
  ['Shared platform and operations', ['Platform', 'Operations', 'Verification']],
]);
const owners = new Set(operations.values());
requireCheck(domains.length === coverage.size && new Set(domains.map(([domain]) => domain)).size === coverage.size, 'Blueprint domain count changed');
for (const [domain] of domains) {
  requireCheck(coverage.get(domain)?.every(owner => owners.has(owner)), 'Missing service coverage for ' + domain);
}

const bindings = rows(design).filter(([id]) => /^WP\d+$/.test(id));
requireCheck(JSON.stringify(bindings.map(([id]) => id)) === JSON.stringify(expected), 'Layer 02 package order or coverage differs');
const used = new Set();
const visiting = new Set();
const visited = new Set();
function visit(id) {
  if (visited.has(id)) return;
  requireCheck(table.has(id) && !visiting.has(id), 'Unknown or cyclic dependency: ' + id);
  visiting.add(id);
  const deps = table.get(id).deps;
  if (deps !== '—') deps.split(', ').forEach(visit);
  visiting.delete(id);
  visited.add(id);
}
for (const [id, component, contracts, deps, ...extra] of bindings) {
  requireCheck(!extra.length && applicability.get(id).includes(2) && component.includes(' / '), id + ': missing Layer 02 subsystem');
  requireCheck(deps === table.get(id).deps, id + ': Layer 02 dependency drift');
  visit(id);
  for (const operation of contracts.split(' ')) {
    requireCheck(operations.has(operation), id + ': unknown operation ' + operation);
    used.add(operation);
  }
}
for (const name of operations.keys()) requireCheck(used.has(name), 'Unmapped operation: ' + name);
console.log('PASS: ' + domains.length + ' blueprint domains, ' + operations.size + ' command declarations, 90 subsystem bindings and acyclic dependencies.');

for (const file of ['README.md', 'docs/JAS-MASTER-004-FULL-BUILD-OUT-EXECUTION-MATRIX.md', 'docs/JAS-MAX-VIRTUAL-COMPLETE-IMPLEMENTATION-BLUEPRINT.md', 'docs/JAS-MAX-VIRTUAL-15-LAYER-ARCHITECTURE-REGISTER.md', 'docs/JAS-MAX-VIRTUAL-90-WP-TRACEABILITY.md', 'docs/JAS-MAX-VIRTUAL-SYSTEMS-ENGINEERING-SPECIFICATION.md']) {
  for (const [, target] of read(file).matchAll(/\]\(([^)]+)\)/g)) {
    if (/^(?:https?:|mailto:|#)/.test(target)) continue;
    const local = target.split('#')[0];
    requireCheck(existsSync(resolve(root, dirname(file), local)), `${file}: broken local link ${target}`);
  }
}
console.log('PASS: 90 matrix rows match mapping; 15 layers are ordered and reciprocal; local architecture links resolve.');
console.log('This structural audit does not assess semantic completeness, implementation, authority or independent qualification.');
