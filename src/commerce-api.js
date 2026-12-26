import { productKinds } from './commerce.js';
import { WorkspaceError } from './workspace.js';

export async function commerceApi({ commerce, actor, method, path, read }) {
  if (!commerce) throw new WorkspaceError(403, 'Commerce sandbox is disabled.');
  if (method === 'GET') {
    if (path === '/api/commerce') return [200, {
      mode: 'sandbox', grants: commerce.grants(actor), kinds: productKinds, catalogue: commerce.catalogue(),
      profile: commerce.profile(actor), orders: commerce.orders(actor)
    }];
    if (path === '/api/commerce/drafts') return [200, commerce.drafts(actor)];
    if (path === '/api/commerce/operations') return [200, { orders: commerce.orders(actor, true), report: commerce.report(actor) }];
  }
  if (method === 'POST') {
    if (path === '/api/commerce/profile') return [200, commerce.saveProfile(actor, await read())];
    if (path === '/api/commerce/drafts') return [201, commerce.createProduct(actor, await read())];
    if (path === '/api/commerce/orders') return [201, commerce.createOrder(actor, await read())];
    const draft = /^\/api\/commerce\/drafts\/([a-f0-9-]{36})\/(price|review)$/.exec(path);
    if (draft) {
      const input = await read();
      return [201, draft[2] === 'price' ? commerce.setPrice(actor, draft[1], input) : commerce.review(actor, draft[1], input)];
    }
    const order = /^\/api\/commerce\/orders\/([a-f0-9-]{36})$/.exec(path);
    if (order) return [200, commerce.changeOrder(actor, order[1], await read())];
  }
  return [404, { error: 'Not found.' }];
}
