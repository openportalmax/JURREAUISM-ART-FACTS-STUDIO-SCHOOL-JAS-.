const el = id => document.getElementById(id);
const node = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
const notice = text => { el('commerce-status').textContent = text; };
const base = '/api/commerce';
let data;

async function api(path, input) {
  const response = await fetch(path, input === undefined ? {} : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

function money(value, currency) {
  return new Intl.NumberFormat('en', { style: 'currency', currency }).format(value / 100);
}
const priceText = (entry, field = 'total') => money(entry[field], entry.currency);

function fields(form) { return Object.fromEntries(new FormData(form)); }

function button(label, click) {
  const element = node('button', label);
  element.type = 'button';
  element.addEventListener('click', () => action(element, click));
  return element;
}

async function action(disable, execute) {
  if (disable.disabled) return;
  disable.disabled = true;
  try { await execute(); }
  catch (error) { notice(error.message); }
  finally { disable.disabled = false; }
}

function formAction(form, send) {
  form.addEventListener('submit', event => {
    event.preventDefault();
    action(form.querySelector('button[type="submit"]'), () => send(fields(form)));
  });
}
function options(select, pairs, blank) {
  const entries = pairs.map(([value, label]) => new Option(label, value));
  select.replaceChildren(...(blank ? [new Option(blank, '')] : []), ...entries);
}
function field(form, label, name, type, value, limit) {
  const parent = node('label', label);
  const input = document.createElement('input');
  Object.assign(input, { name, type, value, required: true });
  if (limit && type === 'number') Object.assign(input, { min: limit[0], max: limit[1], step: 1 });
  if (limit && type === 'text') input.maxLength = limit;
  parent.append(input);
  form.append(parent);
}
function submit(form, label) {
  const control = node('button', label);
  control.type = 'submit';
  form.append(control);
}
function fieldSelect(form, label, name, pairs) {
  const parent = node('label', label);
  const select = document.createElement('select');
  select.name = name;
  options(select, pairs);
  parent.append(select);
  form.append(parent);
}
function list(id, entries, empty, render) {
  const result = el(id);
  result.replaceChildren(...(entries.length ? entries.map(render) : [node('li', empty)]));
}
function tools() {
  const row = document.createElement('div');
  row.className = 'tools';
  return row;
}

function renderCatalogue() {
  const term = el('catalogue-search').value.trim().toLowerCase();
  const kind = el('catalogue-kind').value;
  const found = data.catalogue.filter(p => (!kind || p.kind === kind) &&
    [p.title, p.creator, p.description].join(' ').toLowerCase().includes(term));
  list('catalogue-list', found, 'No sandbox products match.', item => {
    const entry = document.createElement('li');
    const detail = document.createElement('details');
    const label = node('summary', item.title);
    detail.append(label, node('p', `${data.kinds[item.kind]} · ${item.creator}`), node('p', item.description),
      node('p', `${priceText(item)} per unit · ${item.available} available · Price revision ${item.revision}`),
      node('p', `Includes simulated tax ${priceText(item, 'tax')} and discount ${priceText(item, 'discount')} per unit.`));
    if (item.available > 0) {
      const form = document.createElement('form');
      field(form, 'Quantity', 'quantity', 'number', 1, [1, Math.min(100, item.available)]);
      submit(form, 'Create sandbox order');
      let quantity = 0;
      let key;
      formAction(form, async value => {
        if (!data.profile) {
          el('commerce-profile').elements.name.focus();
          notice('Save a synthetic customer profile before creating an order.');
          return;
        }
        const requested = Number(value.quantity);
        // Keep the key for a retry with the same quantity if the response is interrupted.
        if (requested !== quantity) { key = crypto.randomUUID(); quantity = requested; }
        const order = await api(base + '/orders', { product: item.id, revision: item.revision, quantity, key });
        await refresh();
        announce(`Sandbox order created · ${priceText(order)}.`, 'commerce-orders', order.id);
      });
      detail.append(form);
    }
    entry.append(detail);
    return entry;
  });
}

// After a workflow replaces its controls, move keyboard focus to its updated record.
function announce(message, listId, itemId) {
  notice(message);
  const item = document.getElementById(`${listId}-${itemId}`);
  if (item) item.focus();
  else {
    el(listId).tabIndex = -1;
    el(listId).focus();
  }
}

function orderEntry(order, operator) {
  const entry = document.createElement('li');
  const listId = operator ? 'operations-orders' : 'commerce-orders';
  entry.id = `${listId}-${order.id}`;
  entry.tabIndex = -1;
  entry.append(node('h3', order.title), node('p', `${order.quantity} ${order.quantity === 1 ? 'unit' : 'units'} · ${priceText(order)} · ${order.status}`),
    node('p', `Order reference: ${order.id}`));
  if (order.tracking) entry.append(node('p', `Fulfillment reference: ${order.tracking}`));
  const updates = document.createElement('details');
  const timeline = document.createElement('ol');
  for (const update of order.history) {
    const date = new Date(update.recordedAt).toLocaleString();
    timeline.append(node('li', `${update.status} · ${date}`));
  }
  updates.append(node('summary', 'Order updates'), timeline);
  entry.append(updates);
  const row = tools();
  const update = async (action, more = {}) => {
    const changed = await api(`${base}/orders/${order.id}`, { action, ...more });
    await refresh();
    announce(`Sandbox order is ${changed.status}.`, listId, order.id);
  };
  if (!operator && order.status === 'pending') {
    row.append(button('Simulate successful payment', () => update('pay', { outcome: 'approve' })),
      button('Simulate declined payment', () => update('pay', { outcome: 'decline' })),
      button('Cancel sandbox order', () => update('cancel')));
  }
  if (operator && ['paid', 'fulfilled'].includes(order.status)) row.append(button('Record full sandbox refund', () => update('refund')));
  if (row.childElementCount) entry.append(row);
  if (operator && order.status === 'paid') {
    const form = document.createElement('form');
    field(form, 'Fulfillment reference', 'tracking', 'text', '', 160);
    submit(form, 'Record sandbox fulfillment');
    formAction(form, values => update('fulfill', values));
    entry.append(form);
  }
  return entry;
}

function draftEntry(draft) {
  const entry = document.createElement('li');
  entry.id = `commerce-draft-list-${draft.id}`;
  entry.tabIndex = -1;
  entry.append(node('h3', draft.title), node('p', `Sandbox status: ${draft.status} · ${draft.creator}`),
    node('p', `Source: ${draft.source}`));
  if (draft.archive_id) entry.append(node('p', `Private archive reference: ${draft.archive_id} · revision ${draft.archive_version}`));
  if (draft.prices.length) {
    const history = document.createElement('details');
    history.append(node('summary', 'Price and review history'));
    for (const price of draft.prices) history.append(node('p',
      `Revision ${price.revision}: ${priceText(price, 'unit')} + ${priceText(price, 'tax')} tax − ${priceText(price, 'discount')} discount`));
    for (const review of draft.reviews) history.append(node('p', `Revision ${review.revision} · ${review.decision}: ${review.evidence}`));
    entry.append(history);
  }
  if (draft.canPrice) {
    const price = document.createElement('form');
    fieldSelect(price, 'Currency', 'currency', ['USD', 'EUR', 'GBP'].map(currency => [currency, currency]));
    field(price, 'Unit price (minor units)', 'unit', 'number', '', [1, 100000000]);
    field(price, 'Tax (minor units)', 'tax', 'number', 0, [0, 100000000]);
    field(price, 'Discount (minor units)', 'discount', 'number', 0, [0, 99999999]);
    submit(price, 'Propose a price revision');
    formAction(price, async values => {
      const result = await api(`${base}/drafts/${draft.id}/price`, { ...values, unit: Number(values.unit), tax: Number(values.tax), discount: Number(values.discount) });
      await refresh();
      announce(`Price revision ${result.revision} awaits independent sandbox review.`, 'commerce-draft-list', draft.id);
    });
    entry.append(price);
  }
  if (draft.canReview && draft.prices.length) {
    const review = document.createElement('form');
    fieldSelect(review, 'Sandbox review decision', 'decision', [['approve', 'Approve sandbox listing'], ['hold', 'Hold sandbox listing']]);
    field(review, 'Rights and provenance evidence', 'evidence', 'text', '', 1000);
    submit(review, 'Record sandbox review');
    formAction(review, async values => {
      const result = await api(`${base}/drafts/${draft.id}/review`, { ...values, revision: draft.prices[0].revision });
      await refresh();
      announce(`Listing is ${result.status}.`, 'commerce-draft-list', draft.id);
    });
    entry.append(review);
  }
  return entry;
}

function renderBalance(balance) {
  const entry = document.createElement('li');
  if (balance.title) entry.append(node('strong', balance.title));
  entry.append(node('p', `${balance.currency} · Gross ${money(balance.gross, balance.currency)} · Refunds ${money(balance.refunds, balance.currency)} · Fees ${money(balance.fees, balance.currency)}`),
    node('p', `Net before tax remittance ${money(balance.net, balance.currency)} · Tax after refunds ${money(balance.tax, balance.currency)}`));
  return entry;
}

async function refresh() {
  data = await api(base);
  el('commerce-content').hidden = false;
  const filter = el('catalogue-kind');
  const prior = filter.value;
  options(filter, Object.entries(data.kinds), 'All categories');
  filter.value = prior;
  renderCatalogue();
  list('commerce-orders', data.orders, 'No sandbox orders yet.', item => orderEntry(item, false));
  const manage = data.grants.includes('catalogue');
  const review = data.grants.includes('review');
  if (manage || review) {
    el('commerce-drafts').hidden = false;
    const drafts = await api(base + '/drafts');
    list('commerce-draft-list', drafts, 'No draft listings.', draftEntry);
    const form = el('commerce-draft-form');
    if (manage && form.hidden) {
      const archive = await api('/api/records/archive');
      options(form.elements.kind, Object.entries(data.kinds), 'Choose a category');
      options(form.elements.archive, archive.map(a => [`${a.id}:${a.version}`, `${a.title} · archive revision ${a.version}`]), 'No archive reference');
      form.hidden = false;
    }
  }
  if (data.grants.includes('operations')) {
    el('commerce-operations').hidden = false;
    const { orders, report } = await api(base + '/operations');
    list('operations-orders', orders, 'No sandbox orders yet.', order => orderEntry(order, true));
    el('commerce-reconciliation').textContent = report.reconciled ? 'Orders match the local sandbox ledger.' : `${report.discrepancies} order records need review.`;
    list('commerce-balances', report.balances, 'No sandbox ledger entries.', renderBalance);
    list('commerce-products', report.products, 'No product activity.', renderBalance);
  }
}

formAction(el('commerce-profile'), async values => {
  await api(base + '/profile', { ...values, updates: values.updates === 'on' });
  await refresh();
  notice('Sandbox profile saved.');
});
formAction(el('commerce-draft-form'), async values => {
  const [archiveId, version] = values.archive.split(':');
  const drafted = await api(base + '/drafts', { ...values, stock: Number(values.stock), archiveId, archiveVersion: Number(version) });
  el('commerce-draft-form').reset();
  await refresh();
  announce('Private listing created.', 'commerce-draft-list', drafted.id);
});
el('catalogue-search').addEventListener('input', renderCatalogue);
el('catalogue-kind').addEventListener('change', renderCatalogue);
el('commerce-sample').addEventListener('click', () => action(el('commerce-sample'), async () => {
  await api('/api/session', { sample: true });
  location.reload();
}));
el('commerce-logout').addEventListener('click', () => action(el('commerce-logout'), async () => {
  await api('/api/logout', {});
  location.reload();
}));

try {
  const session = await api('/api/session');
  if (session.account) {
    el('commerce-logout').hidden = false;
    await refresh();
    if (data.profile) {
      const form = el('commerce-profile');
      form.elements.name.value = data.profile.name;
      form.elements.email.value = data.profile.email;
      form.elements.updates.checked = data.profile.updates;
    }
  } else {
    el('commerce-access').hidden = false;
    el('commerce-sample').hidden = !session.sample;
  }
} catch (error) {
  notice(error.message);
}
