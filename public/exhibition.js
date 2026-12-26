import { render } from './drawing.js';

export function setupExhibition({ rooms, loadArtwork, reportError }) {
  const el = id => document.getElementById(id);
  const roomSelect = el('journey-room-select');
  const workSelect = el('journey-work');
  const view = el('journey-view');
  const mode = el('journey-mode');
  const scene = el('journey-room');
  const stage = el('journey-stage');
  const spatialArtwork = el('journey-spatial-art');
  const flatArtwork = el('journey-flat-art');
  const artworkLabel = el('journey-art-label');
  let drafts = [];
  let inRoom = [];
  let roomIndex = 0;
  let renderRequest = 0;
  let selectedId = '';

  roomSelect.replaceChildren(...rooms.map(room => new Option(room.title, room.id)));
  el('draft-room').replaceChildren(new Option('Unplaced draft', ''), ...rooms.map(room => new Option(room.title, room.id)));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) view.value = 'flat';

  function updateControls() {
    const flat = view.value === 'flat';
    const guided = mode.value === 'guided';
    stage.hidden = flat;
    el('journey-flat').hidden = !flat;
    el('journey-camera').hidden = flat;
    el('journey-room-picker').hidden = guided;
    el('journey-guided').hidden = !guided;
  }

  function look(direction) {
    scene.dataset.look = direction;
    for (const point of ['left', 'center', 'right']) {
      el('look-' + point).setAttribute('aria-pressed', String(point === direction));
    }
  }

  async function showArtwork() {
    const request = ++renderRequest;
    selectedId = workSelect.value;
    const draft = inRoom.find(entry => entry.id === selectedId);
    spatialArtwork.hidden = true;
    flatArtwork.hidden = true;
    el('journey-flat-caption').textContent = draft ? 'Loading saved artwork…' : 'No private artwork is placed in this room yet.';
    artworkLabel.textContent = draft ? '' : 'No artwork is placed here yet.';
    if (!draft) return;
    try {
      const artwork = await loadArtwork(draft);
      if (request !== renderRequest) return;
      render(spatialArtwork, artwork.strokes);
      render(flatArtwork, artwork.strokes);
      flatArtwork.setAttribute('aria-label', `Saved artwork: ${artwork.title}`);
      el('journey-flat-caption').textContent = `${artwork.title} · Revision ${artwork.version}`;
      artworkLabel.textContent = `${draft.title} — ${draft.label} · ${artwork.title}, revision ${artwork.version}`;
      spatialArtwork.hidden = false;
      flatArtwork.hidden = false;
    } catch (error) {
      if (request !== renderRequest) return;
      el('journey-flat-caption').textContent = 'Could not open this revision.';
      artworkLabel.textContent = 'Could not open this revision.';
      reportError(error);
    }
  }

  function showRoom(index, resetView = true) {
    if (index < 0 || index >= rooms.length) return;
    if (index !== roomIndex) selectedId = '';
    roomIndex = index;
    const room = rooms[index];
    stage.dataset.room = room.id;
    if (resetView) look('center');
    el('journey-wall-number').textContent = String(index + 1).padStart(2, '0');
    el('journey-position').textContent = `Room ${index + 1} of ${rooms.length}`;
    el('journey-room-title').textContent = room.title;
    el('journey-note').textContent = room.note;
    roomSelect.value = room.id;
    el('journey-prev').setAttribute('aria-disabled', String(index === 0));
    el('journey-next').setAttribute('aria-disabled', String(index === rooms.length - 1));
    inRoom = drafts.filter(draft => draft.roomId === room.id);
    workSelect.replaceChildren(...inRoom.map(entry => new Option(entry.title, entry.id)));
    el('journey-work-picker').hidden = inRoom.length === 0;
    if (inRoom.some(draft => draft.id === selectedId)) workSelect.value = selectedId;
    return showArtwork();
  }

  view.addEventListener('change', updateControls);
  mode.addEventListener('change', updateControls);
  el('journey-prev').addEventListener('click', () => { void showRoom(roomIndex - 1); });
  el('journey-next').addEventListener('click', () => { void showRoom(roomIndex + 1); });
  roomSelect.addEventListener('change', () => { void showRoom(roomSelect.selectedIndex); });
  workSelect.addEventListener('change', () => { void showArtwork(); });
  for (const direction of ['left', 'center', 'right']) {
    el('look-' + direction).addEventListener('click', () => look(direction));
  }
  updateControls();
  void showRoom(0);
  el('exhibition-001').hidden = false;
  return {
    setDrafts(entries) {
      drafts = entries;
      return showRoom(roomIndex, false);
    }
  };
}
