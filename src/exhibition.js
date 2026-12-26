// Draft architectural sequence from the JAS build brief. Contains no approval or artwork records.
export const exhibition001 = Object.freeze([
  { id: 'entrance', title: 'Monumental entrance', note: 'Begin outside the exhibition. Take in the scale and choose how to enter.' },
  { id: 'threshold', title: 'Cinematic threshold', note: 'Pause between the entrance and the galleries. The transition from shadow toward light sets the pace.' },
  { id: 'encounter', title: 'Gallery I — Encounter', note: 'Give the first work time to register before looking for an explanation.' },
  { id: 'duality', title: 'Gallery II — Duality', note: 'Consider how adjacent works can reflect, oppose, or complicate each other.' },
  { id: 'transformation', title: 'Gallery III — Transformation', note: 'Look for shifts in form, material, or point of view as the sequence unfolds.' },
  { id: 'becoming', title: 'Gallery IV — Becoming', note: 'Read the work as a point in a continuing process and consider what might follow.' },
  { id: 'the-artist', title: 'Final Chamber — The Artist', note: 'Close the journey with attention to the artist’s choices and the evidence behind the works.' }
].map(Object.freeze));

// An owner's private inventory for collecting review evidence; this grants no approval.
export function exhibitionReview(workspace, owner) {
  const drafts = workspace.list(owner, 'exhibition');
  const evidence = workspace.list(owner, 'rights-evidence');
  const key = record => `${record.artworkId}:${record.artworkVersion}`;
  const counts = new Map();
  for (const report of evidence) {
    const ref = `${report.artifactId}:${report.artifactVersion}`;
    counts.set(ref, (counts.get(ref) ?? 0) + 1);
  }
  const draftedRooms = new Set(exhibition001.map(room => room.id));
  return {
    title: 'Exhibition 001', status: 'private-review-inventory', release: 'not-authorized',
    unplaced: drafts.filter(draft => !draftedRooms.has(draft.roomId)).length,
    rooms: exhibition001.map(room => ({
      id: room.id, title: room.title,
      drafts: drafts.filter(draft => draft.roomId === room.id).map(draft => ({
        id: draft.id, title: draft.title, artworkTitle: draft.artworkTitle, artworkVersion: draft.artworkVersion,
        rightsEvidenceCount: counts.get(key(draft)) ?? 0, rights: 'unverified'
      }))
    }))
  };
}
