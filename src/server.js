import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { EnquiryCapacityError, ICV_CATALOG, Kernel, WorkProposalError } from './kernel.js';
import { Workspace, WorkspaceError, archiveClasses, orgRecordIds, originalLimit, publicationFormats, rightsPositions } from './workspace.js';
import { gapClasses, programme } from './programme.js';
import { School } from './school.js';
import { exhibition001, exhibitionReview } from './exhibition.js';
import { WorkforceRehearsal } from './workforce.js';
import { parseEnquiry, publicHome, publicPage } from './public-site.js';
import { Commerce } from './commerce.js';
import { commerceApi } from './commerce-api.js';
import { seedCommerceDemo } from './commerce-demo.js';
import { institutionalOverview } from './overview.js';
import { qualityDimensions } from './art-quality.js';

const publicDirectory = new URL('../public/', import.meta.url);
const html = 'text/html; charset=utf-8';
const js = 'text/javascript; charset=utf-8';
const files = new Map([
  ['/commerce', ['commerce.html', html]],
  ['/commerce.js', ['commerce.js', js]],
  ['/commerce.css', ['commerce.css', 'text/css; charset=utf-8']],
  ['/workspace', ['workspace.html', html]],
  ['/design-tokens.css', ['design-tokens.css', 'text/css; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/public-site.css', ['public-site.css', 'text/css; charset=utf-8']],
  ['/workspace.css', ['workspace.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', js]],
  ['/workspace.js', ['workspace.js', js]],
  ['/workforce.js', ['workforce.js', js]],
  ['/school-courses.js', ['school-courses.js', js]],
  ['/art-quality.js', ['art-quality.js', js]],
  ['/institution.js', ['institution.js', js]],
  ['/drawing.js', ['drawing.js', js]],
  ['/exhibition.js', ['exhibition.js', js]],
  ['/exhibition.css', ['exhibition.css', 'text/css; charset=utf-8']]
]);

const bodyLimit = 180000;
function json(response, status, payload) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(payload));
}

function page(request, response, status, markup, cacheControl) {
  response.writeHead(status, { 'Content-Type': html, 'Cache-Control': cacheControl });
  return response.end(request.method === 'HEAD' ? undefined : markup);
}

function requireWriteOrigin(request) {
  if (request.headers['sec-fetch-site'] === 'cross-site') throw new WorkspaceError(403, 'Cross-site changes are not allowed.');
  const origin = request.headers.origin;
  if (origin && !['http', 'https'].some(protocol => origin === `${protocol}://${request.headers.host}`)) {
    throw new WorkspaceError(403, 'Cross-site changes are not allowed.');
  }
}

async function readBytes(request, limit) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > limit) {
      request.resume();
      throw new WorkspaceError(413, 'Request is too large.');
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, size);
}

async function readJson(request) {
  if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new WorkspaceError(415, 'Use application/json.');
  }
  requireWriteOrigin(request);
  const data = await readBytes(request, bodyLimit);
  try { return JSON.parse(data.toString('utf8')); }
  catch { throw new WorkspaceError(400, 'Invalid JSON.'); }
}

function downloadName(name) {
  return encodeURIComponent(name).replace(/['()*]/g, char => '%' + char.charCodeAt(0).toString(16));
}

export function createJasServer({ kernel, sample = false, publicEnquiries = sample, commerceSandbox = sample, workforceRehearsal = false }) {
  const workspace = new Workspace(kernel);
  const school = new School(workspace);
  const workforce = workforceRehearsal ? new WorkforceRehearsal(workspace, { school }) : null;
  const commerce = commerceSandbox ? (sample ? seedCommerceDemo(workspace) : new Commerce(workspace)) : null;
  return createServer({ requestTimeout: 15000, headersTimeout: 10000 }, async (request, response) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Referrer-Policy', 'no-referrer');
    response.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
    let url;
    try { url = new URL(request.url, 'http://localhost'); }
    catch { return response.writeHead(400).end('Bad request'); }
    const { pathname } = url;
    if (pathname === '/healthz' && request.method === 'GET') {
      try {
        kernel.db.prepare('SELECT 1 FROM studio_accounts LIMIT 1').get();
        return json(response, 200, { status: 'ready' });
      } catch {
        return json(response, 503, { status: 'unavailable' });
      }
    }
    try {
      if (pathname.startsWith('/api/')) {
        const key = /(?:^|;\s*)jas_session=([A-Za-z0-9_-]{43})(?:;|$)/.exec(request.headers.cookie || '')?.[1] ?? '';
        const account = workspace.account(key);
        const method = request.method;
        if (pathname === '/api/session' && method === 'GET') return json(response, 200, { account: account ? { name: account.name } : null, sample });
        if (pathname === '/api/session' && method === 'POST') {
          const input = await readJson(request);
          if (account) throw new WorkspaceError(409, 'Sign out before starting another session.');
          const session = sample && input?.sample === true ? workspace.guest() : workspace.login(input?.key);
          if (!session) throw new WorkspaceError(401, 'This access key was not accepted.');
          response.setHeader('Set-Cookie', `jas_session=${session.key}; HttpOnly; SameSite=Strict; Path=/api/; Max-Age=${session.maxAge}`);
          return json(response, 201, { signedIn: true });
        }
        if (!account) throw new WorkspaceError(401, 'Open a workspace first.');
        const owner = account.id;
        async function readMemberJson() {
          const input = await readJson(request);
          if (workspace.account(key)?.id !== owner) throw new WorkspaceError(401, 'Open a workspace first.');
          return input;
        }
        if (pathname === '/api/commerce' || pathname.startsWith('/api/commerce/')) {
          const [status, result] = await commerceApi({ commerce, actor: owner, method, path: pathname, read: readMemberJson });
          return json(response, status, result);
        }
        if (pathname === '/api/logout' && method === 'POST') {
          await readJson(request);
          workspace.logout(key);
          response.setHeader('Set-Cookie', 'jas_session=; HttpOnly; SameSite=Strict; Path=/api/; Max-Age=0');
          return json(response, 200, { signedIn: false });
        }
        if (pathname === '/api/institution/overview' && method === 'GET') {
          return json(response, 200, institutionalOverview({ workspace, school, workforce }, owner));
        }
        if (pathname === '/api/workforce' && method === 'GET') {
          return json(response, 200, workforce ? workforce.list(owner) : { enabled: false });
        }
        const rehearsalProposal = /^\/api\/workforce\/proposals\/([a-f0-9-]{36})$/.exec(pathname);
        const rehearsalAssignment = /^\/api\/workforce\/assignments\/([a-f0-9-]{36})$/.exec(pathname);
        if (rehearsalProposal || rehearsalAssignment) {
          if (!workforce) throw new WorkspaceError(403, 'Workforce rehearsal is disabled.');
          if (rehearsalProposal && method === 'GET') return json(response, 200, workforce.proposal(owner, rehearsalProposal[1]));
          if (rehearsalProposal && method === 'POST') return json(response, 201, workforce.assign(owner, rehearsalProposal[1], await readMemberJson()));
          if (rehearsalAssignment && method === 'POST') return json(response, 200, workforce.advance(owner, rehearsalAssignment[1], await readMemberJson()));
        }
        if (pathname === '/api/exhibition-001/review' && method === 'GET') {
          return json(response, 200, exhibitionReview(workspace, owner));
        }
        if (pathname === '/api/exhibition-001' && method === 'GET') {
          return json(response, 200, { title: 'Exhibition 001', status: 'private-draft', rooms: exhibition001 });
        }
        if (pathname === '/api/lessons' && method === 'GET') return json(response, 200, school.availableLessons(owner));
        if (pathname === '/api/school/lessons') {
          if (method === 'GET') return json(response, 200, { mayAuthor: school.canAuthor(owner), lessons: school.authoredLessons(owner) });
          if (method === 'POST') return json(response, 201, school.createLesson(owner, await readMemberJson()));
        }
        if (pathname === '/api/school/curricula') {
          if (method === 'GET') return json(response, 200, school.courses.curricula(owner));
          if (method === 'POST') return json(response, 201, school.courses.save(owner, await readMemberJson()));
        }
        const curriculum = /^\/api\/school\/curricula\/([a-f0-9-]{36})$/.exec(pathname);
        if (curriculum) {
          if (method === 'GET') return json(response, 200, school.courses.curriculum(owner, curriculum[1],
            url.searchParams.has('version') ? Number(url.searchParams.get('version')) : undefined));
          if (method === 'POST') return json(response, 200, school.courses.save(owner, await readMemberJson(), curriculum[1]));
        }
        if (pathname === '/api/school/courses' && method === 'GET') return json(response, 200, school.courses.courses(owner));
        const course = /^\/api\/school\/courses\/([a-f0-9-]{36})\/(admissions|enrolments)$/.exec(pathname);
        if (course && method === 'POST') {
          const input = await readMemberJson();
          return course[2] === 'admissions'
            ? json(response, 200, school.courses.admissions(owner, course[1], input))
            : json(response, 201, school.courses.enrol(owner, course[1], input));
        }
        const withdraw = /^\/api\/school\/enrolments\/([a-f0-9-]{36})\/withdraw$/.exec(pathname);
        if (withdraw && method === 'POST') {
          return json(response, 200, school.courses.withdraw(owner, withdraw[1], await readMemberJson()));
        }
        if (pathname === '/api/school/assignments') {
          if (method === 'GET') return json(response, 200, { assignments: school.visibleAssignments(owner), roster: school.roster(owner) });
          if (method === 'POST') return json(response, 201, school.assign(owner, await readMemberJson()));
        }
        const assignment = /^\/api\/school\/assignments\/([a-f0-9-]{36})\/(study|submit|grade)$/.exec(pathname);
        if (assignment) {
          const [, id, action] = assignment;
          if (method === 'GET' && action === 'study') return json(response, 200, school.study(owner, id));
          if (method === 'POST' && action === 'submit') return json(response, 201, school.submit(owner, id, await readMemberJson()));
          if (method === 'POST' && action === 'grade') return json(response, 201, school.grade(owner, id, await readMemberJson()));
        }
        if (pathname === '/api/programme' && method === 'GET') {
          return json(response, 200, { ...programme(), archiveClasses, gapClasses, orgRecordIds, publicationFormats, rightsPositions, qualityDimensions, icvs: ICV_CATALOG });
        }
        const original = /^\/api\/recovery\/([a-f0-9-]{36})\/original$/.exec(pathname);
        if (original) {
          const id = original[1];
          if (method === 'POST') {
            requireWriteOrigin(request);
            if (request.headers['content-type'] !== 'application/octet-stream') {
              throw new WorkspaceError(415, 'Send source bytes as application/octet-stream.');
            }
            workspace.get(owner, 'recovery', id);
            if (workspace.originalMetadata(owner, id)) throw new WorkspaceError(409, 'An original is already preserved. Record a variant separately.');
            let name;
            try { name = decodeURIComponent(request.headers['jas-source-name'] || ''); }
            catch { throw new WorkspaceError(400, 'Invalid source file name.'); }
            const data = await readBytes(request, originalLimit);
            if (workspace.account(key)?.id !== owner) throw new WorkspaceError(401, 'Open a workspace first.');
            return json(response, 201, workspace.storeOriginal(owner, id, name, data));
          }
          if (method === 'GET') {
            const metadata = workspace.originalMetadata(owner, id);
            if (!metadata) throw new WorkspaceError(404, 'Preserved file not found.');
            const bytes = workspace.readOriginal(owner, id);
            response.writeHead(200, {
              'Content-Type': 'application/octet-stream',
              'Cache-Control': 'no-store',
              'Content-Disposition': "attachment; filename=jas-source; filename*=UTF-8''" + downloadName(metadata.file_name),
              'Content-Length': bytes.length
            });
            return response.end(bytes);
          }
        }
        const records = /^\/api\/records\/(artwork|research|exhibition|submission|archive|rights-evidence|source-gap|recovery|org-source|publication|art-review|qualification-draft)(?:\/([a-f0-9-]{36}))?$/.exec(pathname);
        if (records) {
          const [, kind, id] = records;
          if (method === 'GET') return json(response, 200, id
            ? workspace.get(owner, kind, id, url.searchParams.has('version') ? Number(url.searchParams.get('version')) : undefined)
            : workspace.list(owner, kind));
          if (method === 'POST') return json(response, id ? 200 : 201, workspace.save(owner, kind, await readMemberJson(), id, {
            lessonLookup: (member, lessonId) => school.lessonFor(member, lessonId)
          }));
        }
        const editorial = /^\/api\/editorial-review\/([a-f0-9-]{36})$/.exec(pathname);
        if (editorial && method === 'POST') {
          const input = await readMemberJson();
          try {
            const receipt = workspace.requestEditorialReview(owner, editorial[1], input?.revision, account.name);
            return json(response, receipt.existing ? 200 : 201, receipt);
          } catch (error) {
            if (error instanceof WorkProposalError) throw new WorkspaceError(409, error.message);
            throw error;
          }
        }
        if (pathname === '/api/requests') {
          if (method === 'GET') return json(response, 200, kernel.workspaceRequests(owner));
          if (method === 'POST') {
            const input = await readMemberJson();
            if (kernel.workspaceRequests(owner).length >= 100) throw new WorkspaceError(409, 'This workspace has reached its request limit.');
            return json(response, 201, kernel.registerInput({ ...input, source: account.name }, owner));
          }
        }
        const requestRoute = /^\/api\/requests\/([a-f0-9-]{36})(\/(?:decision|work))?$/.exec(pathname);
        if (requestRoute && kernel.ownsRequest(owner, requestRoute[1])) {
          if (method === 'GET' && !requestRoute[2]) return json(response, 200, kernel.getRequest(requestRoute[1]));
          if (method === 'POST' && requestRoute[2] === '/work') {
            const input = await readMemberJson();
            const proposals = kernel.getRequest(requestRoute[1]).events.filter(event => event.kind === 'work.proposed');
            if (proposals.length >= 50) throw new WorkspaceError(409, 'This request has reached its proposal limit.');
            try {
              return json(response, 201, kernel.proposeWork(requestRoute[1], input));
            } catch (error) {
              if (error instanceof TypeError || error instanceof WorkProposalError) throw new WorkspaceError(400, error.message);
              throw error;
            }
          }
          if (method === 'POST' && requestRoute[2] === '/decision') {
            await readMemberJson();
            const current = kernel.getRequest(requestRoute[1]);
            const existing = current.events.findLast(event => event.kind === 'decision.proposed');
            return json(response, existing ? 200 : 201, existing?.payload ?? kernel.prepareDecision(requestRoute[1]));
          }
        }
        return json(response, 404, { error: 'Not found.' });
      }
      // Native form navigation needs an Origin for the same-site write check.
      // This policy sends a referrer only to this origin.
      if (pathname === '/connect' || pathname === '/connect/enquiry') response.setHeader('Referrer-Policy', 'same-origin');
      if (pathname === '/connect/enquiry' && request.method === 'POST') {
        const showEnquiry = (status, details = {}) => page(request, response, status,
          publicPage('/connect', url.searchParams, { ...details, enquiries: publicEnquiries }), 'no-store');
        if (!publicEnquiries) return showEnquiry(403);
        try {
          requireWriteOrigin(request);
          if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/x-www-form-urlencoded') {
            return showEnquiry(415, { error: 'Use the enquiry form to send your message.' });
          }
          const form = new URLSearchParams((await readBytes(request, 24000)).toString('utf8'));
          const parsed = parseEnquiry(form);
          if (parsed.error) return showEnquiry(422, parsed);
          const { id } = kernel.registerPublicEnquiry(parsed.input, parsed.topic);
          return showEnquiry(201, { receipt: id });
        } catch (error) {
          if (error instanceof EnquiryCapacityError) return showEnquiry(429, { error: error.message });
          if (error instanceof WorkspaceError) return showEnquiry(error.status, { error: error.message });
          throw error;
        }
      }
      if (['GET', 'HEAD'].includes(request.method)) {
        const markup = pathname === '/'
          ? publicHome(await readFile(new URL('index.html', publicDirectory), 'utf8'))
          : publicPage(pathname, url.searchParams, { enquiries: publicEnquiries });
        if (markup) return page(request, response, 200, markup, pathname === '/connect' || pathname === '/search' ? 'no-store' : 'no-cache');
      }
      const file = files.get(pathname);
      if (!file || !['GET', 'HEAD'].includes(request.method)) return response.writeHead(404).end('Not found');
      const data = await readFile(new URL(file[0], publicDirectory));
      response.writeHead(200, { 'Content-Type': file[1], 'Cache-Control': 'no-cache' });
      return response.end(request.method === 'HEAD' ? undefined : data);
    } catch (error) {
      if (error instanceof WorkspaceError || error instanceof TypeError && pathname === '/api/requests') {
        return json(response, error.status || 400, { error: error.message });
      }
      console.error('JAS request failed:', error.code || error.name);
      return pathname.startsWith('/api/') ? json(response, 500, { error: 'Unable to complete this request.' })
        : response.writeHead(500).end('Unable to load page');
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const sample = process.env.JAS_DEMO === '1';
  const kernel = new Kernel(sample ? ':memory:' : process.env.JAS_DATABASE || '.jas-data/kernel.sqlite');
  const server = createJasServer({ kernel, sample,
    publicEnquiries: sample || process.env.JAS_PUBLIC_ENQUIRIES === '1',
    commerceSandbox: sample || process.env.JAS_COMMERCE_SANDBOX === '1',
    workforceRehearsal: !sample && process.env.JAS_WORKFORCE_REHEARSAL === '1' });
  server.on('close', () => kernel.close());
  // Local HTTP only. A hosted identity and HTTPS boundary requires a separate deployment design.
  server.listen(Number(process.env.PORT || 3000), '127.0.0.1', () => console.log(`JAS preview listening on ${server.address().port}`));
}
