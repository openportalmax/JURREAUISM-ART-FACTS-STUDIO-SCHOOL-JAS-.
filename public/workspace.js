import { setupExhibition } from './exhibition.js';
import { render, setupDrawing } from './drawing.js';
import { setupWorkforce } from './workforce.js';
import { setupInstitution } from './institution.js';
import { setupArtQuality } from './art-quality.js';
import { setupCourses } from './school-courses.js';

const el = id => document.getElementById(id);
const show = (id, visible) => { el(id).hidden = !visible; };
const notify = message => { el('status').textContent = message; };
const recordPath = kind => '/api/records/' + kind;
const fields = form => Object.fromEntries(new FormData(form));
let artList = [];
let lessons = [];
let authoredLessonEvidence = [];
let submissions = [];
let researchRecords = [];
let exhibitions = [];
let exhibitionTour;
let displayedExhibition;
let recoveryEntries = [];
let archiveEntries = [];
let editedRights;
let editedRecovery;
let programme;
let currentRequest;
let editedArchive;
let editedGap;
let selected;
let studySource;
let generation = 0;
let savedGeneration = 0;
let busy = false;
const drawing = setupDrawing(el('canvas'), el('brush-color'), el('brush-width'), changed, notify);

function changed() {
  generation += 1;
  el('revision').textContent = 'Unsaved changes';
}

function run(action) {
  return async event => {
    event?.preventDefault();
    if (busy) return;
    busy = true;
    const button = event?.submitter ?? (event?.currentTarget instanceof HTMLButtonElement ? event.currentTarget : null);
    if (button) button.disabled = true;
    try { await action(); }
    catch (error) {
      notify(error.message);
      if (error.status === 401) {
        const signedIn = !el('workspace').hidden;
        if (signedIn) {
          show('workspace', false);
          show('section-navigation', false);
          show('logout', false);
          const reload = node('a', 'Reload to open a workspace');
          reload.href = '/workspace';
          el('status').append(' ', reload);
        }
      }
    } finally {
      if (button) button.disabled = false;
      busy = false;
    }
  };
}

async function api(path, input) {
  const response = await fetch(path, input === undefined ? {} : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input)
  });
  const result = await response.json();
  if (response.ok) return result;
  throw Object.assign(new Error(result.error || 'The request failed.'), { status: response.status });
}

function node(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}
function button(label, action) {
  const element = node('button', label);
  element.type = 'button';
  element.addEventListener('click', run(action));
  return element;
}
function list(id, entries, item, empty) {
  el(id).replaceChildren(...(entries.length ? entries.map(item) : [node('li', empty)]));
}
function options(select, entries, placeholder) {
  const previous = select.value;
  select.replaceChildren(new Option(placeholder, ''), ...entries.map(({ value, label }) => new Option(label, value)));
  if (entries.some(entry => entry.value === previous)) select.value = previous;
}
function linkedArtwork(value) {
  const art = artList.find(item => `${item.id}:${item.version}` === value);
  if (!art) throw new Error('Choose a saved artwork.');
  return { artworkId: art.id, artworkVersion: art.version };
}
function updateVersions() {
  const art = artList.find(item => item.id === el('saved-art').value);
  const versions = el('art-version');
  versions.replaceChildren(new Option('Latest', ''));
  for (let i = (art?.version ?? 1) - 1; i > 0; i--) {
    versions.add(new Option('Revision ' + i + ' · open as a new copy', String(i)));
  }
}
el('saved-art').addEventListener('change', updateVersions);

async function refreshArtwork() {
  artList = await api(recordPath('artwork'));
  artQuality.updateTargets();
  options(el('saved-art'), artList.map(item => ({ value: item.id, label: `${item.title} · v${item.version}` })), 'Choose an artwork');
  updateVersions();
  updateArchiveTargets();
  for (const select of document.querySelectorAll('.art-link')) {
    options(select, artList.map(item => ({ value: `${item.id}:${item.version}`, label: `${item.title} · v${item.version}` })), 'Choose an artwork revision');
  }
}

async function refreshSubmissions() {
  const entries = submissions = await api(recordPath('submission'));
  el('progress').textContent = `${new Set(entries.map(entry => entry.lessonId)).size} lessons with studies submitted.`;
  list('submission-list', entries, entry => {
    const item = node('li', '');
    item.append(node('strong', entry.title), node('p', `${entry.artworkTitle} · v${entry.artworkVersion}`), node('p', entry.reflection));
    return item;
  }, 'No studies submitted yet.');
}

const schoolPath = '/api/school/assignments';
const courses = setupCourses({ el, api, node, button, run, notify, refreshAssignments });

async function refreshLessons() {
  const [available, authored] = await Promise.all([api('/api/lessons'), api('/api/school/lessons')]);
  lessons = available;
  authoredLessonEvidence = authored.mayAuthor ? authored.lessons.map(lesson => ({
    value: 'lesson:' + lesson.id, kind: 'lesson', id: lesson.id, version: 1, label: lesson.title + ' · private lesson'
  })) : [];
  options(el('lesson'), lessons.map(item => ({ value: item.id, label: item.title })), 'Choose a lesson');
  options(el('assign-form').elements.lessonId, lessons.filter(item => item.assignable !== false)
    .map(item => ({ value: item.id, label: item.title })), 'Choose a lesson');
  show('lesson-authoring', authored.mayAuthor || authored.lessons.length > 0);
  show('lesson-create-form', authored.mayAuthor);
  list('authored-lesson-list', authored.lessons, lesson => {
    const item = node('li', '');
    item.append(node('strong', lesson.title), node('p', lesson.instruction));
    if (lesson.researchSource) item.append(node('p', 'Private research: ' + citationLabel(lesson.researchSource)));
    return item;
  }, 'No private lessons yet.');
  paintLesson();
  return authored.lessons;
}

async function showStudy(id) {
  const study = await api(`${schoolPath}/${id}/study`);
  render(el('study-canvas'), study.strokes);
  el('study-canvas').setAttribute('aria-label', `Submitted artwork: ${study.title}`);
  el('study-caption').textContent = `${study.title} · Revision ${study.version} — ${study.reflection}`;
  show('study-preview', true);
  el('study-preview').scrollIntoView({ block: 'nearest' });
  notify(`Showing ${study.title}, revision ${study.version}.`);
}

function assessmentForm(entry) {
  const form = document.createElement('form');
  const score = document.createElement('input');
  Object.assign(score, { name: 'score', type: 'number', required: true, min: '0', max: '100', step: '1' });
  const scoreLabel = node('label', 'Score (0–100)');
  scoreLabel.append(score);
  const feedback = document.createElement('textarea');
  Object.assign(feedback, { name: 'feedback', required: true, maxLength: 2000 });
  const feedbackLabel = node('label', 'Assessment feedback');
  feedbackLabel.append(feedback);
  const submit = node('button', 'Record assessment');
  form.append(scoreLabel, feedbackLabel, submit);
  form.addEventListener('submit', run(async () => {
    await api(`${schoolPath}/${entry.id}/grade`, { score: score.valueAsNumber, feedback: feedback.value });
    await refreshAssignments(entry.id);
    notify('Assessment recorded.');
  }));
  return form;
}

function attachStudyForm(entry, eligible) {
  const form = document.createElement('form');
  const select = document.createElement('select');
  select.required = true;
  const label = node('label', 'Study for this assignment');
  label.append(select);
  options(select, eligible.map(study => ({
    value: study.id, label: `${study.artworkTitle} · v${study.artworkVersion} · ${new Date(study.created_at).toLocaleString()}`
  })), 'Choose a submitted study');
  form.append(label, node('button', 'Submit to instructor'));
  form.addEventListener('submit', run(async () => {
    await api(`${schoolPath}/${entry.id}/submit`, { studyId: select.value });
    await refreshAssignments(entry.id);
    notify('Study sent to the assigned instructor.');
  }));
  return form;
}

async function refreshAssignments(focusId) {
  const authored = await refreshLessons();
  const { assignments, roster } = await api(schoolPath);
  await courses.refresh(authored, roster);
  const form = el('assign-form');
  options(form.elements.studentId, roster.map(student => ({ value: student.id, label: student.name })), 'Choose a student');
  show('assign-form', roster.length > 0);
  show('study-preview', false);
  const mine = assignments.filter(entry => entry.role === 'student');
  const graded = mine.filter(entry => entry.status === 'graded');
  show('portfolio', mine.length > 0);
  el('progress-summary').textContent = `${graded.length} of ${mine.length} assignments graded · ${mine.filter(entry => entry.status === 'submitted').length} awaiting critique`;
  list('portfolio-list', graded, entry => {
    const item = node('li', '');
    const study = submissions.find(record => record.id === entry.studyId);
    item.append(node('strong', entry.title), node('p', `${entry.score}/100 · ${entry.feedback}`));
    if (study) item.append(node('p', `${study.artworkTitle} · v${study.artworkVersion} · ${study.reflection}`));
    item.append(button('Inspect study: ' + entry.title, () => showStudy(entry.id)));
    return item;
  }, 'Your graded studies will appear here.');
  let focus;
  list('assignment-list', assignments, entry => {
    const item = node('li', '');
    const status = { assigned: 'Assigned', submitted: 'Submitted', graded: 'Graded' }[entry.status];
    const heading = node('strong', `${entry.title} · ${status}`);
    item.append(heading, node('p', entry.role === 'student' ? `Instructor: ${entry.instructor}` : `Student: ${entry.student}`),
      node('p', entry.brief));
    if (entry.id === focusId) {
      heading.tabIndex = -1;
      focus = heading;
    }
    if (entry.withdrawn) item.append(node('p', 'Course access ended. Your assignment history is retained.'));
    if (entry.studyId) item.append(button('View submitted artwork', () => showStudy(entry.id)));
    if (entry.score !== null) item.append(node('p', `Score: ${entry.score}/100`), node('p', entry.feedback));
    if (entry.role === 'student' && entry.status === 'assigned' && !entry.withdrawn) {
      const eligible = submissions.filter(study => study.lessonId === entry.lessonId);
      item.append(eligible.length ? attachStudyForm(entry, eligible) : node('p', 'Submit a study for this lesson above to answer the assignment.'));
    }
    if (entry.role === 'instructor' && entry.status === 'submitted') item.append(assessmentForm(entry));
    return item;
  }, 'No assignments yet.');
  focus?.focus();
}

const classifications = { 'source-claim': 'Claim from a source', interpretation: 'Interpretation', 'original-theory': 'Original theory' };
async function refreshResearch() {
  researchRecords = await api(recordPath('research'));
  const select = el('lesson-create-form').elements.researchSource;
  const choices = researchRecords.map(note => ({ value: citationKey(note), label: citationLabel(note) }));
  if (select.value && !choices.some(option => option.value === select.value)) {
    choices.push({ value: select.value, label: select.selectedOptions[0].text });
  }
  options(select, choices, 'No research reference');
  updateArchiveTargets();
  showNotes();
}

const noteForm = el('research-form');
let editingNote;
const citationKey = ref => ref ? ref.id + ':' + ref.version : '';
const citationLabel = ref => ref.title + ' · v' + ref.version;
function updateCitationSources() {
  const select = noteForm.elements.citationSource;
  const entries = recoveryEntries.map(ref => ({ value: citationKey(ref), label: citationLabel(ref) }));
  // Retain a selected earlier revision across corrections to the recovery record.
  if (select.value && !entries.some(entry => entry.value === select.value)) {
    entries.push({ value: select.value, label: select.selectedOptions[0].text });
  }
  const ref = editingNote?.citationSource;
  if (ref && !entries.some(entry => entry.value === citationKey(ref))) {
    entries.push({ value: citationKey(ref), label: citationLabel(ref) });
  }
  options(select, entries, 'No recovery record linked');
}

function appendCitationSource(container, entry) {
  if (entry.citationSource) container.append(node('p', 'Recovery reference: ' + citationLabel(entry.citationSource)));
}

function editNote(entry) {
  noteForm.reset();
  editingNote = entry;
  updateCitationSources();
  noteForm.elements.citationSource.value = citationKey(entry?.citationSource);
  if (entry) {
    for (const key of ['title', 'classification', 'citation', 'notes']) noteForm.elements[key].value = entry[key];
  }
  el('save-note').textContent = entry ? 'Save revision ' + (entry.version + 1) : 'Record research note';
  show('cancel-note', Boolean(entry));
  noteForm.elements.title.focus();
}
el('cancel-note').addEventListener('click', run(() => editNote()));
noteForm.addEventListener('submit', run(async () => {
  const path = recordPath('research') + (editingNote ? '/' + editingNote.id : '');
  const input = fields(noteForm);
  const [id, revision] = input.citationSource.split(':');
  const citationSource = id ? { id, version: Number(revision) } : null;
  const saved = await api(path, { ...input, citationSource, baseVersion: editingNote?.version });
  editNote();
  el('note-search').value = '';
  await refreshResearch();
  notify('Research note recorded. Revision ' + saved.version + '.');
}));
el('note-search').addEventListener('input', showNotes);
function showNotes() {
  const query = el('note-search').value.trim().toLowerCase();
  const matches = researchRecords.filter(note =>
    [note.title, note.citation, note.notes, classifications[note.classification], note.citationSource?.title]
      .some(value => value?.toLowerCase().includes(query)));
  list('research-list', matches, entry => {
    const item = node('li', '');
    item.append(node('strong', entry.title), node('p', `${classifications[entry.classification]} · Unverified`),
      node('p', entry.citation), node('p', entry.notes));
    appendCitationSource(item, entry);
    item.append(button('Revise ' + entry.title + ' · v' + entry.version, () => {
      if (noteForm.elements.title.value || noteForm.elements.notes.value || noteForm.elements.citation.value) {
        if (!window.confirm('Replace the current research draft?')) return;
      }
      editNote(entry);
    }));
    if (entry.version > 1) {
      const history = node('div', '');
      let previous = entry.version - 1;
      const older = button('Show earlier revision', async () => {
        const note = await api(recordPath('research') + '/' + entry.id + '?version=' + previous);
        history.append(node('strong', note.title + ' · v' + previous),
          node('p', classifications[note.classification] + ' · Unverified'), node('p', note.citation), node('p', note.notes));
        appendCitationSource(history, note);
        if (--previous === 0) older.hidden = true;
        notify('Showing revision ' + note.version + ' of ' + note.title);
      });
      item.append(history, older);
    }
    return item;
  }, query ? 'No matching notes.' : 'No research notes yet.');
}

async function displayExhibition(id) {
  const index = exhibitions.findIndex(item => item.id === id);
  if (index < 0) return;
  const entry = exhibitions[index];
  const artwork = await api(`${recordPath('artwork')}/${entry.artworkId}?version=${entry.artworkVersion}`);
  render(el('exhibition-canvas'), artwork.strokes);
  el('exhibition-canvas').setAttribute('aria-label', `Saved artwork: ${artwork.title}`);
  el('exhibition-caption').textContent = `${entry.title} — ${entry.label} · Artwork revision ${artwork.version}`;
  el('tour-position').textContent = `Draft ${index + 1} of ${exhibitions.length}: ${entry.title}`;
  displayedExhibition = id;
  show('exhibition-preview', true);
}

function moveTour(offset) {
  const index = exhibitions.findIndex(item => item.id === displayedExhibition);
  if (index < 0) return;
  const next = exhibitions[index + offset];
  return next ? displayExhibition(next.id) : notify(offset < 0 ? 'First gallery draft.' : 'Last gallery draft.');
}

async function refreshExhibitions() {
  exhibitions = await api(recordPath('exhibition'));
  updateArchiveTargets();
  list('exhibition-list', exhibitions, entry => {
    const item = node('li', '');
    item.append(node('strong', entry.title), node('p', `${entry.artworkTitle} · v${entry.artworkVersion}`), button('View private draft', () => displayExhibition(entry.id)));
    return item;
  }, 'No exhibition drafts yet.');
  if (displayedExhibition) await displayExhibition(displayedExhibition);
  await exhibitionTour?.setDrafts(exhibitions);
}

function archiveTargets() {
  return [['artwork', artList], ['research', researchRecords], ['exhibition', exhibitions]]
    .flatMap(([kind, records]) => records.map(item => ({
      value: `${kind}:${item.id}:${item.version}`, label: `${item.title} · ${kind} v${item.version}`,
      kind, id: item.id, version: item.version
    })));
}
const workforce = setupWorkforce({ el, api, node, button, list, run, notify, evidenceTargets: role => [
  ...archiveTargets(), ...archiveEntries.map(item => ({ value: `archive:${item.id}:${item.version}`, label: `${item.title} · archive v${item.version}`,
    kind: 'archive', id: item.id, version: item.version })),
  ...institution.publicationEvidence(),
  ...(role === 'ICV-EDUCATION' ? authoredLessonEvidence : [])
] });
const institution = setupInstitution({ el, api, node, button, list, options, run, notify,
  archiveEntries: () => archiveEntries, recoveryEntries: () => recoveryEntries,
  openRequest: async id => {
    await refreshRequests();
    await viewRequest(id);
    el('request-detail').scrollIntoView();
  }
});
const artQuality = setupArtQuality({ el, api, node, button, list, options, run, notify, artworks: () => artList });
function updateArchiveTargets() {
  const form = el('archive-form');
  if (!editedArchive) options(form.elements.artifact, archiveTargets(), 'Choose an artifact revision');
}

function artworkClasses(select, current) {
  const entries = Object.entries(programme.archiveClasses).map(([value, label]) => ({ value, label }));
  if (current === 'deferred') entries.push({ value: 'deferred', label: 'Paused or deferred (legacy)' });
  options(select, entries, 'Choose a classification');
}

function editRecovery(entry) {
  editedRecovery = entry;
  const form = el('recovery-form');
  form.reset();
  artworkClasses(form.elements.classification, entry?.classification);
  if (entry) {
    for (const name of ['target', 'title', 'classification', 'attribution', 'source', 'notes']) {
      form.elements[name].value = entry[name] ?? '';
    }
    form.elements.title.focus();
  }
  show('recovery-cancel', Boolean(entry));
}

function recoveryDownload(id) {
  return `/api/recovery/${id}/original`;
}

async function refreshRecovery() {
  recoveryEntries = await api(recordPath('recovery'));
  updateCitationSources();
  institution.updateTargets();
  updateRightsTargets();
  options(el('original-form').elements.record, recoveryEntries.filter(entry => !entry.original)
    .map(entry => ({ value: entry.id, label: entry.title })), 'Choose an entry without a file');
  list('recovery-list', recoveryEntries, entry => {
    const item = node('li', '');
    const target = programme.recovery.targets.find(candidate => candidate.id === entry.target);
    item.append(node('strong', entry.title),
      node('p', `${programme.archiveClasses[entry.classification] ?? 'Paused or deferred (legacy)'} (reported) · Register revision ${entry.version}`),
      node('p', target ? `Historical reference: ${target.title} · ${target.parent}` : 'No historical reference selected'),
      node('p', `${entry.attribution} — ${entry.source}`), node('p', entry.notes));
    if (entry.original) {
      const file = node('a', `Download preserved file: ${entry.original.file_name}`);
      file.href = recoveryDownload(entry.id);
      const fingerprint = node('p', 'SHA-256: ');
      fingerprint.append(node('code', entry.original.sha256));
      item.append(file, node('p', `${entry.original.byte_length} bytes preserved`), fingerprint);
    } else item.append(node('p', 'No source file preserved.'));
    item.append(node('p', 'Identity and rights unverified · Release not authorized'),
      button('Revise recovery record', () => editRecovery(entry)));
    return item;
  }, 'No item-level recovery records yet.');
}

function renderRecovery() {
  el('recovery-note').textContent = programme.recovery.note;
  list('inventory-claims', programme.recovery.counts, entry => {
    const item = node('li', '');
    item.append(node('strong', `${entry.count} ${entry.unit}`), node('p', `${entry.scope} · Reported`));
    return item;
  }, 'No inventory reports.');
  list('recovery-backlog', programme.recovery.backlog, entry => node('li', entry), 'No reported backlog.');
  const form = el('recovery-form');
  options(form.elements.target, programme.recovery.targets.map(item => ({ value: item.id, label: `${item.title} · ${item.parent}` })), 'No reported reference');
  artworkClasses(form.elements.classification);
}

function editArchive(entry) {
  editedArchive = entry;
  const form = el('archive-form');
  form.reset();
  artworkClasses(form.elements.classification, entry?.classification);
  const target = form.elements.artifact;
  target.disabled = Boolean(entry);
  if (entry) {
    target.replaceChildren(new Option(`${entry.title} · ${entry.artifactKind} v${entry.artifactVersion}`, 'retained', true, true));
    for (const name of ['classification', 'attribution', 'source', 'collection']) form.elements[name].value = entry[name] ?? '';
    form.elements.classification.focus();
  } else updateArchiveTargets();
  show('archive-cancel', Boolean(entry));
}

async function refreshArchive() {
  archiveEntries = await api(recordPath('archive'));
  institution.updateTargets();
  updateRightsTargets();
  const names = [...new Set(archiveEntries.map(entry => entry.collection).filter(Boolean))].sort();
  options(el('collection-filter'), names.map(value => ({ value, label: value })), 'All collections');
  el('collection-names').replaceChildren(...names.map(value => new Option(value, value)));
  displayCollection();
}
el('collection-filter').addEventListener('change', displayCollection);

function displayCollection() {
  const collection = el('collection-filter').value;
  const entries = archiveEntries.filter(entry => !collection || entry.collection === collection);
  list('archive-list', entries, entry => {
    const item = node('li', '');
    item.append(node('strong', entry.title),
      node('p', `${programme.archiveClasses[entry.classification] ?? 'Paused or deferred (legacy)'} (reported) · Archive revision ${entry.version}`),
      node('p', `${entry.artifactKind} v${entry.artifactVersion} · ${entry.attribution}`),
      node('p', `Source: ${entry.source}`),
      node('p', 'Rights unverified · Release not authorized'),
      button('Correct archive entry', () => editArchive(entry)));
    if (entry.collection) item.append(node('p', 'Collection: ' + entry.collection));
    const preview = node('div', '');
    const inspect = button('Inspect saved revision', async () => {
      if (preview.childElementCount) {
        preview.replaceChildren();
        inspect.textContent = 'Inspect saved revision';
        return;
      }
      const saved = await api(recordPath(entry.artifactKind) + '/' + entry.artifactId + '?version=' + entry.artifactVersion);
      if (entry.artifactKind === 'research') {
        preview.append(node('p', classifications[saved.classification] + ' · Unverified'),
          node('p', saved.citation), node('p', saved.notes));
        appendCitationSource(preview, saved);
      } else {
        const artwork = entry.artifactKind === 'artwork' ? saved :
          await api(recordPath('artwork') + '/' + saved.artworkId + '?version=' + saved.artworkVersion);
        const canvas = node('canvas', '');
        canvas.width = 720;
        canvas.height = 480;
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', artwork.title + ' · revision ' + artwork.version);
        render(canvas, artwork.strokes);
        preview.append(canvas);
        if (entry.artifactKind === 'exhibition') preview.append(node('p', saved.label));
      }
      inspect.textContent = 'Close saved revision';
    });
    item.append(inspect, preview);
    return item;
  }, 'No archive entries yet.');
}

function rightsRef(id, revision) { return `${id}:${revision}`; }
function updateRightsTargets() {
  const form = el('rights-form');
  if (editedRights) {
    form.elements.archive.replaceChildren(new Option(
      `${editedRights.title} · archive v${editedRights.archiveVersion}`, '', true, true));
  } else {
    options(form.elements.archive, archiveEntries.filter(entry => entry.artifactKind === 'artwork').map(entry => ({
      value: rightsRef(entry.id, entry.version), label: `${entry.title} · archive v${entry.version}`
    })), 'Choose an artwork archive entry');
  }
  const sources = recoveryEntries.filter(entry => entry.original).map(entry => ({
    value: rightsRef(entry.id, entry.version), label: `${entry.title} · recovery v${entry.version}`
  }));
  if (editedRights) {
    const value = rightsRef(editedRights.recoveryId, editedRights.recoveryVersion);
    if (!sources.some(entry => entry.value === value)) {
      sources.push({ value, label: `${editedRights.recoveryTitle} · recovery v${editedRights.recoveryVersion} (previous)` });
    }
  }
  options(form.elements.recovery, sources, 'Choose a recovery entry with a file');
}

function editRights(entry) {
  editedRights = entry;
  const form = el('rights-form');
  form.reset();
  form.elements.archive.disabled = Boolean(entry);
  updateRightsTargets();
  if (entry) {
    form.elements.recovery.value = rightsRef(entry.recoveryId, entry.recoveryVersion);
    for (const name of ['rightsPosition', 'reportedHolder', 'documentRef', 'scope']) form.elements[name].value = entry[name];
    form.elements.rightsPosition.focus();
  }
  show('rights-cancel', Boolean(entry));
}

function rightsSummary(entry) {
  const region = node('div', '');
  const fingerprint = node('p', 'Preserved SHA-256: ');
  fingerprint.append(node('code', entry.sha256));
  region.append(
    node('p', `Evidence v${entry.version} · Archive v${entry.archiveVersion} · Artwork v${entry.artifactVersion}`),
    node('p', `${entry.recoveryTitle} · Recovery v${entry.recoveryVersion} · ${entry.fileName} (${entry.byteLength} bytes)`),
    fingerprint,
    node('p', `${programme.rightsPositions[entry.rightsPosition]} · Unverified · Release not authorized`),
    node('p', `Reported scope: ${entry.scope}`)
  );
  if (entry.reportedHolder) region.append(node('p', `Reported holder: ${entry.reportedHolder}`));
  if (entry.documentRef) region.append(node('p', `Document reference: ${entry.documentRef}`));
  return region;
}

async function refreshRights() {
  list('rights-list', await api(recordPath('rights-evidence')), entry => {
    const item = node('li', '');
    item.append(node('strong', entry.title), rightsSummary(entry), button('Correct rights evidence', () => editRights(entry)));
    if (entry.version > 1) {
      const history = node('div', '');
      history.setAttribute('aria-live', 'polite');
      const select = document.createElement('select');
      select.replaceChildren(...Array.from({ length: entry.version - 1 }, (_, index) =>
        new Option(`Evidence v${entry.version - index - 1}`, String(entry.version - index - 1))));
      const label = node('label', 'Earlier evidence revision');
      label.append(select);
      item.append(label, button('View earlier evidence', async () => {
        const previous = await api(`${recordPath('rights-evidence')}/${entry.id}?version=${select.value}`);
        history.replaceChildren(rightsSummary(previous));
      }), history);
    }
    return item;
  }, 'No rights evidence recorded yet.');
}

function sourceItem(entry) {
  const item = node('li', '');
  item.append(node('strong', entry.title ?? entry.name),
    node('p', `${entry.classification} — ${programme.gapClasses[entry.classification]} · ${entry.scope}`),
    node('p', entry.action));
  return item;
}
function editGap(entry) {
  editedGap = entry;
  const form = el('gap-form');
  form.reset();
  if (entry) {
    for (const name of ['title', 'classification', 'scope', 'action']) form.elements[name].value = entry[name];
    form.elements.title.focus();
  }
  show('gap-cancel', Boolean(entry));
}
async function refreshGaps() {
  list('gap-list', await api(recordPath('source-gap')), entry => {
    const item = sourceItem(entry);
    item.append(node('p', `Register revision ${entry.version}`), button('Revise source entry', () => editGap(entry)));
    return item;
  }, 'No additional source entries yet.');
}

function renderPhase() {
  list('programme-list', programme.packages.filter(entry => entry.phase === el('programme-phase').value), entry => {
    const item = node('li', '');
    item.append(node('strong', `${entry.id} — ${entry.title}`));
    if (entry.prerequisites.length) item.append(node('p', `Verification prerequisites: ${entry.prerequisites.join(', ')}`));
    if (entry.verificationGate) item.append(node('p', entry.verificationGate));
    item.append(node('p', entry.localEvidence ? `Local evidence: ${entry.localEvidence}` : 'Specified · No local implementation evidence recorded.'));
    return item;
  }, 'Choose a phase.');
}

function renderProgramme() {
  list('source-reference-list', programme.openSources, sourceItem, 'No known source gaps.');
  list('action-list', programme.actions, action => {
    const item = node('li', '');
    item.append(node('strong', `${action.status} · ${action.packages.join(', ')}`), node('p', action.target));
    if (action.prerequisite) item.append(node('p', action.prerequisite));
    return item;
  }, 'No actions yet.');
  const phases = new Map(programme.packages.map(entry => [entry.phase, entry.phaseName]));
  el('programme-phase').replaceChildren(...[...phases].map(([value, label]) => new Option(label, value)));
  renderPhase();
}
async function refreshOverview() {
  const overview = await api('/api/institution/overview');
  const fill = (id, values) => el(id).replaceChildren(...values.map(value => node('li', value)));
  const g = overview.generation;
  fill('overview-generation', [
    `${g.artworks} saved artworks`, `${g.research} research notes`,
    `${g.publicationDrafts} private publication drafts`, `${g.exhibitionDrafts} exhibition drafts`
  ]);
  const op = overview.operation;
  const rehearsal = op.rehearsal.enabled
    ? `Local rehearsal: ${op.rehearsal.shown} visible (up to ${op.rehearsal.limit}), ${op.rehearsal.states['evidence-submitted'] ?? 0} awaiting coordinator review, ${op.rehearsal.states.blocked ?? 0} interrupted`
    : 'Local workforce rehearsal is disabled';
  fill('overview-operation', [
    `${op.requests} requests; ${op.awaitingDecision} without a decision proposal`,
    `${op.heldProposals} held work proposals`,
    `School assignments: ${op.school.assigned} assigned, ${op.school.submitted} submitted, ${op.school.graded} graded`,
    rehearsal
  ]);
  const infrastructure = overview.infrastructure;
  fill('overview-infrastructure', [
    `${infrastructure.archiveEntries} archive entries`, `${infrastructure.rightsReports} rights reports`,
    `${infrastructure.recoveryRecords} recovery records`,
    `${infrastructure.orgSourceSubmissions} organizational source submissions across ${infrastructure.orgRecordsWithSubmissions} identifiers`
  ]);
  el('overview-status').textContent = `Updated ${new Date(overview.generatedAt).toLocaleString()} · current account`;
}
el('overview-refresh').addEventListener('click', run(refreshOverview));

async function refreshRequests() {
  list('request-list', await api('/api/requests'), entry => {
    const item = node('li', '');
    item.append(node('p', `${entry.type} · ${new Date(entry.created_at).toLocaleString()}`),
      button('View request', () => viewRequest(entry.id)));
    return item;
  }, 'No requests registered yet.');
}

function syncSupportingICVs() {
  const form = el('work-form');
  for (const option of form.elements.supporting.options) {
    option.disabled = option.value === form.elements.responsible.value;
    if (option.disabled) option.selected = false;
  }
}
el('work-form').elements.responsible.addEventListener('change', syncSupportingICVs);

async function viewRequest(id) {
  const record = await api(`/api/requests/${id}`);
  currentRequest = id;
  const form = el('work-form');
  form.reset();
  syncSupportingICVs();
  const prior = record.events.filter(event => event.kind === 'work.proposed').map(event => event.payload);
  form.elements.dependencies.replaceChildren(...prior.map(entry => new Option(entry.deliverable, entry.id)));
  const decision = record.events.findLast(event => event.kind === 'decision.proposed')?.payload;
  el('request-detail').replaceChildren(node('h3', 'Request details'), node('p', record.original),
    node('p', `Restrictions: ${record.restrictions}`),
    decision ? node('p', `Proposed strategy: ${decision.strategy}. Held for review. ${decision.recommendation}`)
      : button('Prepare decision proposal', async () => {
        await api(`/api/requests/${id}/decision`, {});
        await viewRequest(id);
        notify('Decision proposal recorded and held for review.');
      }));
  if (prior.length) {
    const proposals = node('ul', '');
    for (const entry of prior) {
      const proposal = node('li', `${entry.deliverable} · ${entry.responsible} · Held for review. ${entry.dependencies.length} prerequisites.`);
      const detail = node('details', '');
      detail.append(node('summary', 'Review proposal details'));
      const supporting = Array.isArray(entry.supporting) ? entry.supporting : [];
      const dependencies = entry.dependencies.map(dependency => prior.find(item => item.id === dependency)?.deliverable ?? dependency);
      detail.append(node('p', `Supporting ICVs: ${supporting.length ? supporting.join(', ') : 'None'}`),
        node('p', `Prerequisites: ${dependencies.length ? dependencies.join('; ') : 'None'}`),
        node('p', `Acceptance criteria: ${entry.acceptance}`),
        node('p', `Evidence required: ${entry.evidence}`),
        node('p', `Authorization boundaries: ${entry.boundaries}`),
        node('p', 'Authority: unverified.'));
      proposal.append(detail);
      workforce.proposalControls(proposal, entry);
      proposals.append(proposal);
    }
    el('request-detail').append(node('h4', 'Held work proposals'), proposals);
  }
  show('request-detail', true);
  show('work-form', Boolean(decision));
}

function paintLesson() {
  el('lesson-instruction').textContent = lessons.find(item => item.id === el('lesson').value)?.instruction || '';
}
function loadCanvas(record) {
  studySource = undefined;
  selected = record;
  drawing.load(record?.strokes ?? []);
  el('art-form').elements.title.value = record?.title ?? '';
  savedGeneration = generation;
  el('revision').textContent = record ? `Saved revision ${record.version}` : 'Unsaved canvas';
}
function canReplace() {
  return generation === savedGeneration || window.confirm('Discard unsaved changes to this canvas?');
}

el('signin-form').addEventListener('submit', run(async () => {
  const form = el('signin-form');
  await api('/api/session', fields(form));
  form.reset();
  location.reload();
}));
el('sample').addEventListener('click', run(async () => {
  await api('/api/session', { sample: true });
  location.reload();
}));
el('logout').addEventListener('click', run(async () => {
  if (!canReplace()) return;
  await api('/api/logout', {});
  location.reload();
}));
el('art-form').elements.title.addEventListener('input', changed);
el('undo').addEventListener('click', () => drawing.undo());
el('redo').addEventListener('click', () => drawing.redo());
el('new').addEventListener('click', run(() => { if (canReplace()) { loadCanvas(); notify('New canvas ready.'); } }));
el('export').addEventListener('click', run(async () => {
  const png = await drawing.exportPng(Number(el('png-scale').value));
  if (!png) throw new Error('Could not export the canvas.');
  const url = URL.createObjectURL(png);
  const download = node('a', '');
  download.href = url;
  download.download = (el('art-form').elements.title.value.trim().replace(/[^a-z\d-]+/gi, '-').replace(/^-|-$/g, '') || 'jas-artwork') + '.png';
  download.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notify('PNG exported.');
}));
el('art-form').addEventListener('submit', run(async () => {
  const saved = generation;
  const artwork = await api(recordPath('artwork') + (selected ? `/${selected.id}` : ''), {
    title: el('art-form').elements.title.value, strokes: drawing.read(), studySource, baseVersion: selected?.version
  });
  studySource = undefined;
  selected = artwork;
  savedGeneration = saved;
  el('revision').textContent = `Saved revision ${artwork.version}${saved !== generation ? ' · newer unsaved changes' : ''}`;
  await refreshArtwork();
  notify(`Artwork saved as revision ${artwork.version}.`);
}));
el('open-form').addEventListener('submit', run(async () => {
  if (!canReplace()) return;
  const atOpen = generation;
  const version = el('art-version').value;
  const suffix = version ? '?version=' + version : '';
  const record = await api(`${recordPath('artwork')}/${el('saved-art').value}${suffix}`);
  if (atOpen !== generation && !canReplace()) return;
  loadCanvas(record);
  if (version) {
    studySource = { id: record.id, version: record.version };
    selected = undefined;
    changed();
    notify(`Copied revision ${version}. Save to create a separate artwork.`);
    return;
  }
  const source = record.studySource;
  notify(`Opened ${record.title}, revision ${record.version}.` +
    (source ? ` Study based on ${source.title}, revision ${source.version}.` : ''));
}));
el('lesson').addEventListener('change', paintLesson);

for (const [id, kind, refresh, message] of [
  ['submission-form', 'submission', refreshSubmissions, 'Study submitted.'],
  ['exhibition-form', 'exhibition', refreshExhibitions, 'Private exhibition draft saved.']
]) {
  const form = el(id);
  form.addEventListener('submit', run(async () => {
    const { artwork, ...data } = fields(form);
    await api(recordPath(kind), { ...data, ...(artwork ? linkedArtwork(artwork) : {}) });
    form.reset();
    if (kind === 'submission') paintLesson();
    await refresh();
    if (kind === 'submission') await refreshAssignments();
    notify(message);
  }));
}

el('refresh-assignments').addEventListener('click', run(async () => {
  await refreshAssignments();
  notify('Assignments refreshed.');
}));
el('lesson-create-form').addEventListener('submit', run(async () => {
  const form = el('lesson-create-form');
  const { researchSource, ...input } = fields(form);
  if (researchSource) {
    const [id, revision] = researchSource.split(':');
    input.researchSource = { id, version: Number(revision) };
  }
  await api('/api/school/lessons', input);
  form.reset();
  await refreshAssignments();
  await workforce.refresh();
  notify('Private lesson saved.');
}));
el('assign-form').addEventListener('submit', run(async () => {
  const form = el('assign-form');
  const assignment = await api(schoolPath, fields(form));
  form.reset();
  await refreshAssignments(assignment.id);
  notify('Assignment created.');
}));

el('review-exhibition').addEventListener('click', run(async () => {
  const inventory = await api('/api/exhibition-001/review');
  el('exhibition-review-status').textContent = `${inventory.unplaced} unplaced drafts. Release not authorized.`;
  list('exhibition-review-list', inventory.rooms, room => {
    const item = node('li', '');
    item.append(node('strong', room.title));
    if (!room.drafts.length) item.append(node('p', 'No artwork draft is placed here.'));
    for (const draft of room.drafts) {
      const reports = draft.rightsEvidenceCount === 1 ? 'report' : 'reports';
      item.append(node('p', `${draft.title} · ${draft.artworkTitle} v${draft.artworkVersion} · ${draft.rightsEvidenceCount} rights ${reports} · Rights unverified`));
    }
    return item;
  }, 'No exhibition rooms.');
}));
el('tour-previous').addEventListener('click', run(() => moveTour(-1)));
el('tour-next').addEventListener('click', run(() => moveTour(1)));
el('recovery-cancel').addEventListener('click', () => { editRecovery(); el('recovery-form').elements.title.focus(); });
el('recovery-form').addEventListener('submit', run(async () => {
  const input = fields(el('recovery-form'));
  await api(recordPath('recovery') + (editedRecovery ? `/${editedRecovery.id}` : ''), { ...input, baseVersion: editedRecovery?.version });
  editRecovery();
  await refreshRecovery();
  notify('Private recovery record saved.');
}));
el('original-form').addEventListener('submit', run(async () => {
  const form = el('original-form');
  const file = form.elements.original.files[0];
  const id = form.elements.record.value;
  if (!id || !file?.size) throw new Error('Choose a recovery record and a non-empty source file.');
  if (file.size > 8 * 1024 * 1024) throw new Error('Source files must be 8 MiB or smaller.');
  const response = await fetch(recoveryDownload(id), {
    method: 'POST', body: file,
    headers: { 'Content-Type': 'application/octet-stream', 'JAS-Source-Name': encodeURIComponent(file.name) }
  });
  const result = await response.json();
  if (!response.ok) throw Object.assign(new Error(result.error || 'Could not preserve source file.'), { status: response.status });
  form.reset();
  await refreshRecovery();
  notify('Source bytes preserved. Identity and rights remain unverified.');
}));
el('programme-phase').addEventListener('change', renderPhase);
el('archive-cancel').addEventListener('click', () => { editArchive(); el('archive-form').elements.artifact.focus(); });
el('gap-cancel').addEventListener('click', () => { editGap(); el('gap-form').elements.title.focus(); });

el('archive-form').addEventListener('submit', run(async () => {
  const { artifact, ...input } = fields(el('archive-form'));
  if (editedArchive) {
    await api(`${recordPath('archive')}/${editedArchive.id}`, { ...input, baseVersion: editedArchive.version });
  } else {
    const selected = archiveTargets().find(entry => entry.value === artifact);
    if (!selected) throw new Error('Choose an artifact revision.');
    await api(recordPath('archive'), { ...input, artifactKind: selected.kind, artifactId: selected.id, artifactVersion: selected.version });
  }
  editArchive();
  await refreshArchive();
  notify('Archive entry saved.');
}));
el('rights-cancel').addEventListener('click', () => { editRights(); el('rights-form').elements.archive.focus(); });
el('rights-form').addEventListener('submit', run(async () => {
  const { archive, recovery, ...input } = fields(el('rights-form'));
  const [recoveryId, recoveryVersion] = recovery.split(':');
  if (editedRights) {
    await api(`${recordPath('rights-evidence')}/${editedRights.id}`, {
      ...input, recoveryId, recoveryVersion: Number(recoveryVersion), baseVersion: editedRights.version
    });
  } else {
    const [archiveId, archiveVersion] = archive.split(':');
    await api(recordPath('rights-evidence'), {
      ...input, archiveId, archiveVersion: Number(archiveVersion), recoveryId, recoveryVersion: Number(recoveryVersion)
    });
  }
  editRights();
  await refreshRights();
  notify('Private rights evidence saved for review.');
}));
el('gap-form').addEventListener('submit', run(async () => {
  const input = fields(el('gap-form'));
  await api(recordPath('source-gap') + (editedGap ? `/${editedGap.id}` : ''), { ...input, baseVersion: editedGap?.version });
  editGap();
  await refreshGaps();
  notify('Source entry saved.');
}));
el('work-form').addEventListener('submit', run(async () => {
  const data = new FormData(el('work-form'));
  const input = { ...Object.fromEntries(data), supporting: data.getAll('supporting'), dependencies: data.getAll('dependencies') };
  await api(`/api/requests/${currentRequest}/work`, input);
  await viewRequest(currentRequest);
  notify('Work proposal recorded and held for review.');
}));

el('request-form').addEventListener('submit', run(async () => {
  const receipt = await api('/api/requests', fields(el('request-form')));
  el('request-form').reset();
  await refreshRequests();
  await viewRequest(receipt.id);
  notify('Request registered.');
}));

run(async () => {
  const state = await api('/api/session');
  if (!state.account) {
    show('signin', true);
    show('sample-access', state.sample);
    return;
  }
  el('identity').textContent = state.account.name;
  for (const id of ['identity', 'section-navigation', 'workspace', 'logout']) show(id, true);
  const [plan, exhibition] = await Promise.all([api('/api/programme'), api('/api/exhibition-001')]);
  programme = plan;
  exhibitionTour = setupExhibition({
    rooms: exhibition.rooms,
    loadArtwork: draft => api(`${recordPath('artwork')}/${draft.artworkId}?version=${draft.artworkVersion}`),
    reportError: error => notify(error.message)
  });
  artworkClasses(el('archive-form').elements.classification);
  renderRecovery();
  options(el('gap-form').elements.classification,
    Object.entries(programme.gapClasses).map(([value, label]) => ({ value, label: `${value} — ${label}` })), 'Choose a classification');
  options(el('work-form').elements.responsible,
    programme.icvs.map(icv => ({ value: icv, label: icv })), 'Choose a lead ICV');
  el('work-form').elements.supporting.replaceChildren(...programme.icvs.map(icv => new Option(icv, icv)));
  syncSupportingICVs();
  renderProgramme();
  await Promise.all([refreshArtwork(), refreshSubmissions(), refreshResearch(), refreshExhibitions(), refreshRequests(), refreshArchive(), refreshGaps(), refreshRecovery()]);
  options(el('rights-form').elements.rightsPosition, Object.entries(programme.rightsPositions)
    .map(([value, label]) => ({ value, label })), 'Choose a reported rights position');
  await Promise.all([refreshAssignments(), refreshRights(), institution.load(programme), artQuality.load(programme)]);
  await Promise.all([workforce.refresh(), refreshOverview()]);
  const target = document.getElementById(location.hash.slice(1));
  if (target) {
    const heading = target.querySelector(':scope > h2');
    if (heading && document.activeElement === document.body) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    target.scrollIntoView();
  }
})();
