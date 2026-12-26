// Private intake and editorial screens share the existing workspace revision APIs.
export function setupInstitution({ el, api, node, button, list, options, run, notify, archiveEntries, recoveryEntries, openRequest }) {
  const orgForm = el('org-source-form');
  const publicationForm = el('publication-form');
  const orgPath = '/api/records/org-source';
  const publicationPath = '/api/records/publication';
  const ref = (id, revision) => `${id}:${revision}`;
  let orgIds = [];
  let formats = {};
  let editedOrg;
  let editedPublication;
  let publications = [];

  function populate(select, entries, prior, placeholder) {
    if (prior && !entries.some(entry => entry.value === prior.value)) entries.push(prior);
    options(select, entries, placeholder);
  }

  function updateTargets() {
    populate(orgForm.elements.recovery, recoveryEntries().filter(entry => entry.original).map(entry => ({
      value: ref(entry.id, entry.version), label: `${entry.title} · recovery v${entry.version}`
    })), editedOrg && {
      value: ref(editedOrg.recoveryId, editedOrg.recoveryVersion), label: `${editedOrg.recoveryTitle} · recovery v${editedOrg.recoveryVersion}`
    }, 'Choose a recovery entry with a file');
    populate(publicationForm.elements.archive, archiveEntries().map(entry => ({
      value: ref(entry.id, entry.version), label: `${entry.title} · archive v${entry.version}`
    })), editedPublication && {
      value: ref(editedPublication.archiveId, editedPublication.archiveVersion),
      label: `${editedPublication.archiveTitle} · archive v${editedPublication.archiveVersion}`
    }, 'Choose an archive revision');
  }

  function editOrg(entry) {
    editedOrg = entry;
    orgForm.reset();
    orgForm.elements.recordKey.disabled = Boolean(entry);
    updateTargets();
    if (entry) {
      for (const name of ['recordKey', 'reportedEdition', 'provenance', 'comparisonNote']) orgForm.elements[name].value = entry[name];
      orgForm.elements.recovery.value = ref(entry.recoveryId, entry.recoveryVersion);
      orgForm.elements.reportedEdition.focus();
    }
    el('org-source-cancel').hidden = !entry;
  }

  function editPublication(entry) {
    editedPublication = entry;
    publicationForm.reset();
    updateTargets();
    if (entry) {
      for (const name of ['title', 'format', 'synopsis']) publicationForm.elements[name].value = entry[name];
      publicationForm.elements.archive.value = ref(entry.archiveId, entry.archiveVersion);
      publicationForm.elements.title.focus();
    }
    el('publication-cancel').hidden = !entry;
  }

  function orgSummary(entry) {
    const summary = node('div', '');
    const digest = node('p', 'Preserved SHA-256: ');
    digest.append(node('code', entry.sha256));
    summary.append(node('p', `Intake v${entry.version} · Reported edition: ${entry.reportedEdition}`),
      node('p', `${entry.recoveryTitle} · recovery v${entry.recoveryVersion} · ${entry.fileName}`), digest,
      node('p', `Origin: ${entry.provenance}`), node('p', entry.comparisonNote),
      node('p', 'Authority unverified · Department and ICV mappings unreconciled'));
    return summary;
  }

  function publicationSummary(entry) {
    const summary = node('div', '');
    summary.append(node('p', `${formats[entry.format]} · Publication v${entry.version}`), node('p', entry.synopsis),
      node('p', `Source: ${entry.archiveTitle} · archive v${entry.archiveVersion} · ${entry.artifactKind} v${entry.artifactVersion}`),
      node('p', 'Private draft · Rights unverified · Release not authorized'));
    return summary;
  }

  function history(parent, path, entry, title, summary) {
    if (entry.version <= 1) return;
    const label = node('label', `Earlier ${title} revision`);
    const select = document.createElement('select');
    select.append(...Array.from({ length: entry.version - 1 }, (_, index) => {
      const revision = entry.version - index - 1;
      return new Option(`Revision ${revision}`, String(revision));
    }));
    const result = node('div', '');
    result.setAttribute('aria-live', 'polite');
    label.append(select);
    parent.append(label, button(`View earlier ${title}`, async () => {
      result.replaceChildren(summary(await api(`${path}/${entry.id}?version=${select.value}`)));
    }), result);
  }

  async function refreshOrg() {
    const records = await api(orgPath);
    const counts = new Map();
    for (const entry of records) counts.set(entry.recordKey, (counts.get(entry.recordKey) ?? 0) + 1);
    list('org-coverage', orgIds, id => node('li', `${id} · ${counts.get(id) ?? 0} submitted source(s) · Reconciliation unverified`),
      'No institutional record identifiers are configured.');
    list('org-source-list', records, entry => {
      const row = node('li', '');
      row.append(node('strong', entry.recordKey), orgSummary(entry), button('Correct source submission', () => editOrg(entry)));
      history(row, orgPath, entry, 'source submission', orgSummary);
      return row;
    }, 'No organizational sources submitted yet.');
  }

  async function refreshPublications() {
    publications = await api(publicationPath);
    list('publication-list', publications, entry => {
      const row = node('li', '');
      row.append(node('strong', entry.title), publicationSummary(entry), button('Revise publication draft', () => editPublication(entry)),
        button('Request editorial review in BEEMAX', async () => {
          const receipt = await api(`/api/editorial-review/${entry.id}`, { revision: entry.version });
          await openRequest(receipt.id);
          notify(receipt.existing ? 'Opened the existing editorial review request.' : 'Private editorial review request recorded. Release remains unauthorized.');
        }));
      history(row, publicationPath, entry, 'publication draft', publicationSummary);
      return row;
    }, 'No private publication drafts yet.');
  }

  orgForm.addEventListener('submit', run(async () => {
    const { recovery, ...input } = Object.fromEntries(new FormData(orgForm));
    const [recoveryId, recoveryVersion] = recovery.split(':');
    await api(editedOrg ? `${orgPath}/${editedOrg.id}` : orgPath,
      { ...input, baseVersion: editedOrg?.version, recoveryId, recoveryVersion: Number(recoveryVersion) });
    editOrg();
    await refreshOrg();
    notify('Private organizational source recorded. Authority remains unverified.');
  }));
  publicationForm.addEventListener('submit', run(async () => {
    const { archive, ...input } = Object.fromEntries(new FormData(publicationForm));
    const [archiveId, archiveVersion] = archive.split(':');
    await api(editedPublication ? `${publicationPath}/${editedPublication.id}` : publicationPath,
      { ...input, baseVersion: editedPublication?.version, archiveId, archiveVersion: Number(archiveVersion) });
    editPublication();
    await refreshPublications();
    notify('Private publication draft saved.');
  }));
  el('org-source-cancel').addEventListener('click', () => { editOrg(); orgForm.elements.recordKey.focus(); });
  el('publication-cancel').addEventListener('click', () => { editPublication(); publicationForm.elements.title.focus(); });

  return {
    updateTargets,
    publicationEvidence() {
      return publications.map(item => ({
        value: `publication:${item.id}:${item.version}`, label: `${item.title} · publication v${item.version}`,
        kind: 'publication', id: item.id, version: item.version
      }));
    },
    async load(programme) {
      orgIds = programme.orgRecordIds;
      formats = programme.publicationFormats;
      options(orgForm.elements.recordKey, orgIds.map(value => ({ value, label: value })), 'Choose a JAS-ORG record');
      options(publicationForm.elements.format, Object.entries(formats).map(([value, label]) => ({ value, label })), 'Choose a publication format');
      await Promise.all([refreshOrg(), refreshPublications()]);
    }
  };
}
