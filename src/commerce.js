import { randomUUID } from 'node:crypto';
import { WorkspaceError } from './workspace.js';
import { installCommerceSchema } from './commerce-schema.js';
import { sandboxPayments } from './sandbox-payments.js';

export const productKinds = Object.freeze({
  original: 'Original artwork', edition: 'Limited edition', digital: 'Digital publication',
  physical: 'Physical publication', education: 'Education', membership: 'Membership', experience: 'Experience'
});
const roles = ['catalogue', 'review', 'operations'];
const currencies = ['USD', 'EUR', 'GBP'];
const now = () => new Date().toISOString();
const fail = (status, message) => { throw new WorkspaceError(status, message); };
function object(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(400, 'Use a single input record.');
  return value;
}
function text(value, label, max = 240) {
  if (typeof value !== 'string' || !value.trim() || value.length > max) fail(400, `${label} is required (max ${max} characters).`);
  return value.trim();
}
function integer(value, label, min, max) {
  if (!Number.isSafeInteger(value) || value < min || value > max) fail(400, `${label} must be a whole number from ${min} to ${max}.`);
  return value;
}
const totals = (price, quantity) => ({
  subtotal: price.unit * quantity, tax: price.tax * quantity, discount: price.discount * quantity,
  total: (price.unit + price.tax - price.discount) * quantity
});

export class Commerce {
  constructor(workspace) {
    this.workspace = workspace;
    this.db = workspace.db;
    this.kernel = workspace.kernel;
    installCommerceSchema(this.db);
  }

  grants(actor) {
    return this.db.prepare('SELECT role FROM commerce_roles WHERE actor = ? ORDER BY role').all(actor).map(row => row.role);
  }

  // Local database operators only. There is no HTTP endpoint to self-grant a role.
  setGrant(name, role, allowed) {
    if (!roles.includes(role)) fail(400, 'Unknown sandbox commerce role.');
    const actor = this.db.prepare('SELECT id FROM studio_accounts WHERE name = ? AND key_digest IS NOT NULL').get(name)?.id;
    if (!actor) fail(404, 'Local account not found.');
    this.kernel.transaction(() => {
      const updated = allowed
        ? this.db.prepare('INSERT OR IGNORE INTO commerce_roles VALUES (?, ?)').run(actor, role)
        : this.db.prepare('DELETE FROM commerce_roles WHERE actor = ? AND role = ?').run(actor, role);
      if (updated.changes) this.#audit(null, actor, allowed ? 'grant.provisioned' : 'grant.revoked', { role, origin: 'local-cli' });
    });
    return actor;
  }

  #require(actor, role) {
    if (!this.grants(actor).includes(role)) fail(403, 'An explicit sandbox commerce grant is required.');
  }

  #audit(actor, subject, action, detail = {}) {
    this.db.prepare('INSERT INTO commerce_audit(actor, subject, action, detail, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(actor, subject, action, JSON.stringify(detail), now());
  }

  createProduct(actor, input) {
    object(input);
    return this.kernel.transaction(() => {
      this.#require(actor, 'catalogue');
      if (typeof input.kind !== 'string' || !Object.hasOwn(productKinds, input.kind)) fail(400, 'Choose a product kind.');
      const fineArt = input.kind === 'original' || input.kind === 'edition';
      const stock = integer(input.stock, 'Inventory', 1, input.kind === 'original' ? 1 : 10000);
      const archiveId = input.archiveId || null;
      let archive = null;
      if (archiveId !== null) archive = this.workspace.get(actor, 'archive', text(archiveId, 'Archive record', 36),
        integer(input.archiveVersion, 'Archive revision', 1, 10000));
      if (fineArt && archive?.artifactKind !== 'artwork') fail(400, 'Fine art requires a saved artwork archive revision.');
      if (input.kind === 'original' && this.db.prepare(`
        SELECT 1 FROM commerce_products p JOIN studio_records r
          ON r.owner = p.owner AND r.kind = p.archive_kind AND r.id = p.archive_id AND r.version = p.archive_version
        WHERE p.owner = ? AND p.kind = 'original' AND json_extract(r.payload, '$.artifactId') = ?`
      ).get(actor, archive.artifactId)) fail(409, 'This artwork already has an original listing.');
      const { total } = this.db.prepare('SELECT count(*) AS total FROM commerce_products WHERE owner = ?').get(actor);
      if (total >= 100) fail(409, 'This catalogue has reached its private draft limit.');
      const id = randomUUID();
      this.db.prepare(`INSERT INTO commerce_products
        (id,owner,kind,title,creator,description,source,stock,archive_id,archive_version) VALUES (?,?,?,?,?,?,?,?,?,?)`)
        .run(id, actor, input.kind, text(input.title, 'Title'), text(archive?.attribution ?? input.creator, 'Creator'),
          text(input.description, 'Description', 1200), text(archive?.source ?? input.source, 'Provenance', 500),
          stock, archive?.id ?? null, archive?.version ?? null);
      this.#audit(actor, id, 'product.drafted', { archiveId: archive?.id ?? null, archiveVersion: archive?.version ?? null });
      return { id };
    });
  }

  setPrice(actor, id, input) {
    object(input);
    return this.kernel.transaction(() => {
      this.#require(actor, 'catalogue');
      const product = this.#product(id);
      if (product.owner !== actor) fail(404, 'Product not found.');
      if (!currencies.includes(input.currency)) fail(400, 'Choose USD, EUR or GBP.');
      const unit = integer(input.unit, 'Unit price in minor units', 1, 100000000);
      const tax = integer(input.tax ?? 0, 'Tax in minor units', 0, 100000000);
      const discount = integer(input.discount ?? 0, 'Discount in minor units', 0, unit - 1);
      const revision = (this.#price(id)?.revision ?? 0) + 1;
      if (revision > 100) fail(409, 'This product has reached its sandbox price history limit.');
      this.db.prepare('INSERT INTO commerce_prices VALUES (?, ?, ?, ?, ?, ?)').run(id, revision, input.currency, unit, tax, discount);
      this.#audit(actor, id, 'price.proposed', { revision });
      return { revision };
    });
  }

  review(actor, id, input) {
    object(input);
    return this.kernel.transaction(() => {
      this.#require(actor, 'review');
      const product = this.#product(id);
      const price = this.#price(id);
      if (product.owner === actor) fail(403, 'The maker cannot approve or hold their own listing.');
      if (!price || price.revision !== input.revision) fail(409, 'Review the current price revision.');
      if (!['approve', 'hold'].includes(input.decision)) fail(400, 'Choose approve or hold.');
      const evidence = text(input.evidence, 'Rights and provenance review evidence', 1000);
      this.db.prepare('INSERT INTO commerce_reviews(product, revision, reviewer, decision, evidence) VALUES (?, ?, ?, ?, ?)')
        .run(id, price.revision, actor, input.decision, evidence);
      this.#audit(actor, id, `sandbox.${input.decision}`, { revision: price.revision });
      return { status: this.#status(id, price.revision) };
    });
  }

  #product(id) {
    const product = this.db.prepare('SELECT * FROM commerce_products WHERE id = ?').get(id);
    if (!product) fail(404, 'Product not found.');
    return product;
  }

  #price(id, revision) {
    return revision === undefined
      ? this.db.prepare('SELECT * FROM commerce_prices WHERE product = ? ORDER BY revision DESC LIMIT 1').get(id)
      : this.db.prepare('SELECT * FROM commerce_prices WHERE product = ? AND revision = ?').get(id, revision);
  }

  #status(id, revision) {
    const latest = this.db.prepare('SELECT decision FROM commerce_reviews WHERE product = ? AND revision = ? ORDER BY id DESC LIMIT 1')
      .get(id, revision)?.decision;
    return latest === 'approve' ? 'sandbox-approved' : latest === 'hold' ? 'held' : 'draft';
  }

  #available(product) {
    const { used } = this.db.prepare('SELECT coalesce(sum(inventory), 0) AS used FROM commerce_orders WHERE product = ?').get(product.id);
    return product.stock - used;
  }

  // Catalogue responses explicitly exclude archive links, evidence, and draft prices.
  catalogue() {
    return this.db.prepare(`
      SELECT p.*, c.revision, c.currency, c.unit, c.tax, c.discount
      FROM commerce_products p JOIN commerce_prices c ON c.product = p.id
      WHERE c.revision = (SELECT max(revision) FROM commerce_prices WHERE product = p.id)
      AND (SELECT decision FROM commerce_reviews WHERE product = p.id AND revision = c.revision ORDER BY id DESC LIMIT 1) = 'approve'
      ORDER BY p.title, p.id LIMIT 250`).all().map(p => ({
      id: p.id, title: p.title, kind: p.kind, creator: p.creator, description: p.description, revision: p.revision,
      currency: p.currency, ...totals(p, 1), available: this.#available(p)
    }));
  }

  drafts(actor) {
    const accesses = this.grants(actor);
    if (!accesses.includes('review') && !accesses.includes('catalogue')) fail(403, 'Catalogue or review grant required.');
    const results = accesses.includes('review')
      ? this.db.prepare('SELECT * FROM commerce_products ORDER BY rowid DESC LIMIT 100').all()
      : this.db.prepare('SELECT * FROM commerce_products WHERE owner = ? ORDER BY rowid DESC LIMIT 100').all(actor);
    return results.map(p => {
      const prices = this.db.prepare('SELECT revision, currency, unit, tax, discount FROM commerce_prices WHERE product = ? ORDER BY revision DESC').all(p.id);
      const price = prices[0];
      const reviews = this.db.prepare('SELECT revision, decision, evidence FROM commerce_reviews WHERE product = ? ORDER BY id DESC LIMIT 100').all(p.id);
      const { owner, archive_kind: _kind, ...details } = p;
      return { ...details, prices, reviews, status: price ? this.#status(p.id, price.revision) : 'draft',
        canPrice: accesses.includes('catalogue') && owner === actor, canReview: accesses.includes('review') && owner !== actor };
    });
  }

  saveProfile(actor, input) {
    object(input);
    const email = text(input.email, 'Email', 254);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof input.updates !== 'boolean') fail(400, 'Provide an email and an explicit updates preference.');
    const name = text(input.name, 'Display name', 100);
    return this.kernel.transaction(() => {
      this.db.prepare(`INSERT INTO commerce_profiles VALUES (?, ?, ?, ?)
        ON CONFLICT(customer) DO UPDATE SET name = excluded.name, email = excluded.email, updates = excluded.updates`)
        .run(actor, name, email, Number(input.updates));
      this.#audit(actor, actor, 'profile.saved', { updates: input.updates });
      return this.profile(actor);
    });
  }

  profile(actor) {
    const row = this.db.prepare('SELECT name, email, updates FROM commerce_profiles WHERE customer = ?').get(actor);
    return row ? { ...row, updates: Boolean(row.updates) } : null;
  }

  #order(id) {
    const order = this.db.prepare('SELECT * FROM commerce_orders WHERE id = ?').get(id);
    if (!order) fail(404, 'Order not found.');
    return order;
  }

  #orderView(order) {
    const price = this.#price(order.product, order.revision);
    const history = this.db.prepare(`SELECT substr(action, 7) AS status, created_at AS recordedAt
      FROM commerce_audit WHERE subject = ? AND action LIKE 'order.%' ORDER BY id`).all(order.id);
    return {
      id: order.id, product: order.product, title: this.#product(order.product).title,
      revision: order.revision, quantity: order.quantity, currency: price.currency, ...totals(price, order.quantity),
      mode: 'sandbox', status: order.status, tracking: order.tracking, createdAt: order.created_at, history
    };
  }

  orders(actor, operations = false) {
    if (operations) this.#require(actor, 'operations');
    return (operations
      ? this.db.prepare('SELECT * FROM commerce_orders ORDER BY rowid DESC LIMIT 100').all()
      : this.db.prepare('SELECT * FROM commerce_orders WHERE customer = ? ORDER BY rowid DESC LIMIT 100').all(actor))
      .map(row => this.#orderView(row));
  }

  #bookable(product, price, quantity) {
    if (!price || this.#price(product.id)?.revision !== price.revision || this.#status(product.id, price.revision) !== 'sandbox-approved') {
      fail(409, 'This price revision is no longer available for sandbox checkout.');
    }
    if (this.#available(product) < quantity) fail(409, 'This quantity is no longer available.');
  }

  createOrder(actor, input) {
    object(input);
    const key = text(input.key, 'Order request key', 80);
    const productId = text(input.product, 'Product', 36);
    const quantity = integer(input.quantity, 'Quantity', 1, 100);
    const revision = integer(input.revision, 'Price revision', 1, 100);
    return this.kernel.transaction(() => {
      const prior = this.db.prepare('SELECT * FROM commerce_orders WHERE customer = ? AND requested_key = ?').get(actor, key);
      if (prior) {
        if (prior.product !== productId || prior.quantity !== quantity || prior.revision !== revision) fail(409, 'This request key was already used for a different order.');
        return this.#orderView(prior);
      }
      if (!this.profile(actor)) fail(400, 'Save a sandbox customer profile first.');
      const product = this.#product(productId);
      this.#bookable(product, this.#price(product.id, revision), quantity);
      const { count } = this.db.prepare('SELECT count(*) AS count FROM commerce_orders WHERE customer = ?').get(actor);
      if (count >= 100) fail(409, 'This customer has reached the sandbox order limit.');
      const id = randomUUID();
      this.db.prepare(`INSERT INTO commerce_orders(id,customer,product,revision,requested_key,quantity,status,created_at)
        VALUES (?,?,?,?,?,?,'pending',?)`).run(id, actor, product.id, revision, key, quantity, now());
      this.#audit(actor, id, 'order.created', { revision, quantity });
      return this.#orderView(this.#order(id));
    });
  }

  changeOrder(actor, id, input) {
    object(input);
    return this.kernel.transaction(() => {
      const order = this.#order(id);
      const operation = ['fulfill', 'refund'].includes(input.action);
      if (operation) this.#require(actor, 'operations');
      if (!operation && order.customer !== actor) fail(404, 'Order not found.');
      const price = this.#price(order.product, order.revision);
      let next;
      let stock = order.inventory;
      let tracking = order.tracking;
      if (input.action === 'pay') {
        if (!['approve', 'decline'].includes(input.outcome)) fail(400, 'Choose a simulated payment outcome.');
        if (['paid', 'declined', 'fulfilled', 'refunded'].includes(order.status)) return this.#orderView(order);
        if (order.status !== 'pending') fail(409, 'Only a pending order can attempt payment.');
        this.#bookable(this.#product(order.product), price, order.quantity);
        const result = sandboxPayments.capture(id, totals(price, order.quantity).total, input.outcome);
        next = result.status;
        if (next === 'paid') {
          this.#ledger(id, 'capture', result);
          stock = order.quantity;
        }
      } else if (input.action === 'cancel') {
        if (order.status === 'cancelled') return this.#orderView(order);
        if (order.status !== 'pending') fail(409, 'Only a pending order can be cancelled.');
        next = 'cancelled';
      } else if (input.action === 'fulfill') {
        const reference = text(input.tracking, 'Sandbox fulfillment reference', 160);
        if (order.status === 'fulfilled' && tracking === reference) return this.#orderView(order);
        if (order.status !== 'paid') fail(409, 'Only a paid order can be fulfilled.');
        tracking = reference;
        next = 'fulfilled';
      } else if (input.action === 'refund') {
        if (order.status === 'refunded') return this.#orderView(order);
        if (!['paid', 'fulfilled'].includes(order.status)) fail(409, 'Only a paid or fulfilled order can be refunded.');
        const capture = this.db.prepare("SELECT amount FROM commerce_ledger WHERE order_id = ? AND kind = 'capture'").get(id);
        if (!capture) fail(409, 'Sandbox capture is missing.');
        this.#ledger(id, 'refund', sandboxPayments.refund(id, capture.amount));
        if (order.status === 'paid') stock = 0;
        next = 'refunded';
      } else {
        fail(400, 'Unknown sandbox order action.');
      }
      this.db.prepare('UPDATE commerce_orders SET status = ?, inventory = ?, tracking = ? WHERE id = ?').run(next, stock, tracking, id);
      this.#audit(actor, id, `order.${next}`);
      return this.#orderView(this.#order(id));
    });
  }

  #ledger(order, kind, result) {
    this.db.prepare('INSERT INTO commerce_ledger VALUES (?, ?, ?, ?, ?)')
      .run(result.reference, order, kind, result.amount, result.fee);
  }

  report(actor) {
    this.#require(actor, 'operations');
    const rows = this.db.prepare(`
      SELECT price.currency, o.product, p.title, ledger.kind, count(*) AS count,
        sum(ledger.amount) AS amount, sum(ledger.fee) AS fees, sum(o.quantity * price.tax) AS tax
      FROM commerce_ledger ledger JOIN commerce_orders o ON o.id = ledger.order_id
      JOIN commerce_prices price ON price.revision = o.revision AND price.product = o.product
      JOIN commerce_products p ON p.id = o.product
      GROUP BY o.product, price.currency, ledger.kind ORDER BY price.currency, p.title, o.product, ledger.kind
    `).all();
    const balances = new Map();
    const products = new Map();
    for (const row of rows) {
      const balance = balances.get(row.currency) ?? { currency: row.currency, gross: 0, tax: 0, refunds: 0, fees: 0, net: 0 };
      const key = row.product + ':' + row.currency;
      const product = products.get(key) ?? { id: row.product, title: row.title, ...balance, gross: 0, tax: 0, refunds: 0, fees: 0, net: 0, captures: 0 };
      for (const target of [balance, product]) {
        if (row.kind === 'capture') target.gross += row.amount;
        else target.refunds += row.amount;
        target.tax += row.kind === 'capture' ? row.tax : -row.tax;
        target.fees += row.fees;
        target.net = target.gross - target.refunds - target.fees;
      }
      if (row.kind === 'capture') product.captures += row.count;
      balances.set(row.currency, balance);
      products.set(key, product);
    }
    const { discrepancies } = this.db.prepare(`
      SELECT count(*) AS discrepancies FROM commerce_orders o
      JOIN commerce_prices p ON p.product = o.product AND p.revision = o.revision
      LEFT JOIN commerce_ledger c ON c.order_id = o.id AND c.kind = 'capture'
      LEFT JOIN commerce_ledger r ON r.order_id = o.id AND r.kind = 'refund'
      WHERE (c.reference IS NOT NULL) <> (o.status IN ('paid','fulfilled','refunded'))
      OR (r.reference IS NOT NULL) <> (o.status = 'refunded')
      OR (c.reference IS NOT NULL AND (c.amount <> o.quantity * (p.unit + p.tax - p.discount)
        OR c.fee <> c.amount / 50 OR c.reference <> 'sandbox_capture_' || o.id))
      OR (r.reference IS NOT NULL AND (r.amount <> c.amount OR r.fee <> 0 OR r.reference <> 'sandbox_refund_' || o.id))
    `).get();
    return { mode: 'sandbox', reconciled: discrepancies === 0, discrepancies, balances: [...balances.values()], products: [...products.values()] };
  }
}
