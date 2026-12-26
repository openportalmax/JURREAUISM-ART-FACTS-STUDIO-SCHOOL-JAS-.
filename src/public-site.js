import { enquiryTopics, publicAreas } from './public-content.js';

const areasByPath = new Map(publicAreas.map(area => ['/' + area.id, area]));
const topicsById = new Map(enquiryTopics.map(topic => [topic.id, topic]));
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

function shell({ title, description, path, content }) {
  const nav = [
    ['/#areas', 'Explore'], ['/gallery', 'Gallery'], ['/jurreauism', 'Jurreauism'],
    ['/research', 'Research'], ['/school', 'School'], ['/publishing', 'Publications'], ['/institution', 'Institution']
  ].map(([href, label]) => `<a href="${href}"${path === href ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(description)}">
  <title>${escape(title)} — JAS</title>
  <link rel="stylesheet" href="/design-tokens.css">
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/public-site.css">
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <a class="brand" href="/" aria-label="JAS home"><span class="brand-mark" aria-hidden="true">J<span>A</span>S<span class="brand-dot">.</span></span><span class="brand-name" aria-hidden="true">JURREAUISM<br>ART-FACTS STUDIO &amp; SCHOOL</span></a>
    <nav aria-label="Main navigation">${nav}</nav>
    <div class="site-services"><a href="/workspace">Workspace</a><a href="/connect"${path === '/connect' ? ' aria-current="page"' : ''}>Connect with JAS</a></div>
  </header>
  <main id="main" tabindex="-1">${content}</main>
  <footer>
    <div class="footer-brand"><span aria-hidden="true">JAS<span>.</span></span><p>JURREAUISM ART-FACTS<br>STUDIO &amp; SCHOOL</p></div>
    <nav class="public-footer-links" aria-label="Footer"><a href="/#areas">All areas</a><a href="/connect">Connect with JAS</a><a href="/workspace">Member sign in</a></nav>
    <div class="footer-bottom"><span>ART / IDEAS / EDUCATION</span><a href="#main">Back to top ↑</a></div>
  </footer>
</body>
</html>`;
}

function searchForm(query = '') {
  return `<form class="public-search" action="/search" method="get" role="search">
    <label for="site-search">Search the institution</label>
    <div><input id="site-search" name="q" type="search" maxlength="100" value="${escape(query)}" required>
    <button type="submit">Search</button></div>
  </form>`;
}

function areaCards(areas) {
  return `<ul class="public-directory">${areas.map(area => `<li><span class="directory-number">${String(publicAreas.indexOf(area) + 1).padStart(2, '0')}</span>
    <h3><a href="/${area.id}">${escape(area.title)} <span aria-hidden="true">↗</span></a></h3>
    <p>${escape(area.description)}</p></li>`).join('')}</ul>`;
}

export function publicHome(intro) {
  return shell({
    title: 'Jurreauism Art-Facts Studio & School',
    description: 'A space for art, inquiry and education.', path: '/',
    content: `${intro}<section class="section-wrap area-directory" id="areas" aria-labelledby="areas-heading">
      <div class="directory-intro"><div><p class="eyebrow dark-eyebrow">THE INSTITUTION / INDEX</p>
      <h2 id="areas-heading">Explore JAS.</h2></div>${searchForm()}</div>
      ${areaCards(publicAreas)}
    </section>`
  });
}

function areaHero(title, heading, description) {
  return `<header class="area-hero"><ol class="area-crumbs" aria-label="Breadcrumb"><li><a href="/">Home</a></li><li aria-current="page">${escape(title)}</li></ol>
    <div class="area-heading"><p class="eyebrow">${escape(title)}</p><h1>${escape(heading)}</h1><p class="area-lede">${escape(description)}</p></div></header>`;
}

function enquiriesForm(enabled, values, error, receipt) {
  if (!enabled) return '<h2>Enquiries are closed</h2><p>The enquiry form is unavailable in this environment.</p>';
  if (receipt) return `<h2>Enquiry received</h2><p>Your reference is <strong>${escape(receipt)}</strong>. JAS has recorded your message for review.</p><p><a href="/connect">Send another enquiry</a></p>`;
  const options = enquiryTopics.map(topic => `<option value="${topic.id}"${values.topic === topic.id ? ' selected' : ''}>${escape(topic.label)}</option>`).join('');
  return `<h2>Send an enquiry</h2>
    <p>JAS will record your email and message in its private enquiries queue for review. Do not include payment details or confidential files.</p>
    ${error ? `<p id="enquiry-error" class="enquiry-error" role="alert">${escape(error)}</p>` : ''}
    <form class="enquiry-form" method="post" action="/connect/enquiry"${error ? ' aria-describedby="enquiry-error"' : ''}>
      <label for="enquiry-topic">Topic</label>
      <select id="enquiry-topic" name="topic" required><option value="">Choose a topic</option>${options}</select>
      <label for="enquiry-name">Name</label>
      <input id="enquiry-name" name="name" autocomplete="name" maxlength="100" value="${escape(values.name ?? '')}" required>
      <label for="enquiry-email">Email</label>
      <input id="enquiry-email" name="email" type="email" autocomplete="email" maxlength="254" value="${escape(values.email ?? '')}" required>
      <label for="enquiry-message">Message</label>
      <textarea id="enquiry-message" name="message" rows="6" maxlength="1600" required>${escape(values.message ?? '')}</textarea>
      <button type="submit">Send enquiry</button>
    </form>`;
}

export function publicPage(path, params, { enquiries = false, receipt, error, values } = {}) {
  if (path === '/search') {
    const query = (params.get('q') ?? '').slice(0, 100).trim();
    const terms = query.toLowerCase().split(/\s+/);
    const matches = query ? publicAreas.filter(area => {
      const indexed = [area.title, area.description, area.heading, ...area.sections.flat(), ...(area.rooms ?? [])].join(' ').toLowerCase();
      return terms.every(term => indexed.includes(term));
    }) : [];
    return shell({
      path, title: 'Search', description: 'Find a public area of JAS.',
      content: `${areaHero('Search', 'Discover JAS.', 'Search institutional pages, exhibition plans and services.')}
        <section class="section-wrap area-directory">${searchForm(query)}
        <h2>${query ? 'Search results' : 'Browse public areas'}</h2>
        ${query && matches.length === 0 ? '<p>No areas match your search.</p>' : areaCards(query ? matches : publicAreas)}</section>`
    });
  }

  const area = areasByPath.get(path);
  if (!area) return null;
  const details = area.sections.map(([title, body]) => `<section><h2>${escape(title)}</h2><p>${escape(body)}</p></section>`).join('');
  const rooms = area.rooms ? `<section><h2>Planned visitor journey</h2><ol class="room-index">${area.rooms.map(room => `<li>${escape(room)}</li>`).join('')}</ol></section>` : '';
  const links = area.links ? `<nav class="area-links" aria-label="Related areas">${area.links.map(([href, label]) =>
    `<a href="${escape(href)}">${escape(label)} <span aria-hidden="true">↗</span></a>`).join('')}</nav>` : '';
  const form = path === '/connect' ? enquiriesForm(enquiries, values ?? { topic: params.get('topic') }, error, receipt) : '';
  return shell({
    path, title: area.title, description: area.description,
    content: `${areaHero(area.title, area.heading, area.description)}<div class="section-wrap area-content">${details}${rooms}${form}${links}</div>`
  });
}

export function parseEnquiry(fields) {
  const values = Object.fromEntries(['topic', 'name', 'email', 'message'].map(name => [name, fields.get(name) ?? '']));
  const topic = topicsById.get(values.topic);
  if (!topic) return { error: 'Choose an enquiry topic.', values };
  if (!values.name.trim() || values.name.length > 100 || /[\r\n\0]/.test(values.name)) {
    return { error: 'Enter a name of up to 100 characters on one line.', values };
  }
  const email = values.email.trim();
  if (email.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email) || /\0/.test(email)) {
    return { error: 'Enter a valid email address.', values };
  }
  if (!values.message.trim() || values.message.length > 1600 || /\0/.test(values.message)) {
    return { error: 'Enter a message of up to 1600 characters.', values };
  }
  return {
    topic: topic.id,
    input: {
      source: `Public enquiry: ${topic.label}`,
      type: topic.requestType,
      original: `Name: ${values.name}\nEmail: ${email}\n\n${values.message}`,
      restrictions: 'Private visitor contact details. Manual review only; no automated dispatch or external delivery.'
    }
  };
}
