export function setupArtQuality({ el, api, node, button, list, options, run, notify, artworks }) {
  const form = el('art-review-form');
  const reviewPath = '/api/records/art-review';
  let dimensions = [];
  let edited;

  function updateTargets() {
    const entries = artworks().map(art => ({ value: `${art.id}:${art.version}`, label: `${art.title} · v${art.version}` }));
    if (edited) {
      const value = `${edited.artworkId}:${edited.artworkVersion}`;
      if (!entries.some(entry => entry.value === value)) entries.push({ value, label: `${edited.title} · v${edited.artworkVersion} (pinned)` });
    }
    options(form.elements.artwork, entries, 'Choose an artwork revision');
    if (edited) form.elements.artwork.value = `${edited.artworkId}:${edited.artworkVersion}`;
  }

  function edit(entry) {
    edited = entry;
    form.reset();
    form.elements.artwork.disabled = Boolean(entry);
    updateTargets();
    if (entry) {
      form.elements.notes.value = entry.notes;
      for (const dimension of dimensions) form.elements[dimension.id].value = entry.scores[dimension.id];
      form.elements[dimensions[0].id].focus();
    }
    el('art-review-cancel').hidden = !entry;
  }

  function summary(entry) {
    const detail = node('div', '');
    detail.append(node('p', `Artwork revision ${entry.artworkVersion} · Review v${entry.version} · ${entry.reviewer}`),
      node('p', `Private score: ${entry.total}/100 · Qualification unverified · Release not authorized`));
    const scores = node('ul', '');
    for (const dimension of dimensions) {
      scores.append(node('li', `${dimension.label}: ${entry.scores[dimension.id]}/${dimension.weight}`));
    }
    detail.append(scores, node('p', entry.notes));
    return detail;
  }

  async function refresh() {
    list('art-review-list', await api(reviewPath), entry => {
      const row = node('li', '');
      row.append(node('strong', entry.title), summary(entry), button('Correct artwork review', () => edit(entry)));
      if (entry.version > 1) {
        const earlier = document.createElement('select');
        earlier.append(...Array.from({ length: entry.version - 1 }, (_, index) =>
          new Option(`Review v${entry.version - index - 1}`, String(entry.version - index - 1))));
        const label = node('label', 'Earlier review revision');
        label.append(earlier);
        const output = node('div', '');
        output.setAttribute('aria-live', 'polite');
        row.append(label, button('View earlier artwork review', async () => {
          output.replaceChildren(summary(await api(`${reviewPath}/${entry.id}?version=${earlier.value}`)));
        }), output);
      }
      return row;
    }, 'No artwork reviews yet.');
  }

  form.addEventListener('submit', run(async () => {
    const [artworkId, artworkVersion] = form.elements.artwork.value.split(':');
    const scores = Object.fromEntries(dimensions.map(({ id }) => [id, form.elements[id].valueAsNumber]));
    await api(edited ? `${reviewPath}/${edited.id}` : reviewPath, {
      artworkId, artworkVersion: Number(artworkVersion), baseVersion: edited?.version, scores, notes: form.elements.notes.value
    });
    edit();
    await refresh();
    notify('Private artwork review saved.');
  }));
  el('art-review-cancel').addEventListener('click', () => { edit(); form.elements.artwork.focus(); });

  return {
    updateTargets,
    async load(config) {
      dimensions = config.qualityDimensions;
      const group = el('art-review-scores');
      group.replaceChildren(...dimensions.map(({ id, label, weight }) => {
        const wrapper = node('label', `${label} (0–${weight})`);
        const input = document.createElement('input');
        Object.assign(input, { name: id, type: 'number', min: '0', max: String(weight), step: '1', required: true });
        wrapper.append(input);
        return wrapper;
      }));
      updateTargets();
      await refresh();
    }
  };
}
