// MAX-CAEQPS-001 dimensions and weights supplied in the institutional brief.
// A private score is not a qualification or a release decision.
export const qualityDimensions = Object.freeze([
  Object.freeze({ id: 'comprehension', label: 'Description comprehension', weight: 15 }),
  Object.freeze({ id: 'integrity', label: 'Visual integrity', weight: 15 }),
  Object.freeze({ id: 'composition', label: 'Composition and lighting', weight: 10 }),
  Object.freeze({ id: 'material', label: 'Material and detail', weight: 10 }),
  Object.freeze({ id: 'originality', label: 'Originality', weight: 10 }),
  Object.freeze({ id: 'identity', label: 'Identity consistency', weight: 15 }),
  Object.freeze({ id: 'editing', label: 'Editing and refinement', weight: 10 }),
  Object.freeze({ id: 'production', label: 'Production and export', weight: 10 }),
  Object.freeze({ id: 'provenance', label: 'Provenance and traceability', weight: 5 })
]);
