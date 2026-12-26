import { Commerce } from './commerce.js';

export function seedCommerceDemo(workspace) {
  const commerce = new Commerce(workspace);
  const maker = 'Sandbox catalogue operator';
  const reviewer = 'Sandbox rights reviewer';
  workspace.issueKey(maker);
  workspace.issueKey(reviewer);
  const makerId = commerce.setGrant(maker, 'catalogue', true);
  const reviewerId = commerce.setGrant(reviewer, 'review', true);
  const study = workspace.save(makerId, 'artwork', { title: 'Form and shadow study', strokes: [] });
  const archive = workspace.save(makerId, 'archive', {
    artifactKind: 'artwork', artifactId: study.id, artifactVersion: study.version,
    attribution: 'JAS demo fixture', source: 'Synthetic archive record created for this sandbox.', classification: 'working'
  });
  const { id } = commerce.createProduct(makerId, {
    kind: 'edition', title: 'Form and shadow · sample edition',
    description: 'A synthetic edition used to rehearse an order, without a sale or delivery.',
    archiveId: archive.id, archiveVersion: archive.version, stock: 10
  });
  const { revision } = commerce.setPrice(makerId, id, { currency: 'USD', unit: 1200, tax: 100, discount: 200 });
  commerce.review(reviewerId, id, { revision, decision: 'approve', evidence: 'Synthetic fixture approved for local exercises only.' });
  return commerce;
}
