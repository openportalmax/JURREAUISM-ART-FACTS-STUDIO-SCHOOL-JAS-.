// Additive local schema; every commerce record is confined to the sandbox.
export function installCommerceSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS commerce_roles (
      actor TEXT NOT NULL REFERENCES studio_accounts(id), role TEXT NOT NULL CHECK(role IN ('catalogue','review','operations')),
      PRIMARY KEY(actor, role)
    );
    CREATE TABLE IF NOT EXISTS commerce_products (
      id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES studio_accounts(id), kind TEXT NOT NULL,
      title TEXT NOT NULL, creator TEXT NOT NULL, description TEXT NOT NULL, source TEXT NOT NULL, stock INTEGER NOT NULL CHECK(stock > 0),
      archive_kind TEXT NOT NULL DEFAULT 'archive' CHECK(archive_kind = 'archive'), archive_id TEXT, archive_version INTEGER,
      CHECK((archive_id IS NULL) = (archive_version IS NULL)),
      FOREIGN KEY(owner, archive_kind, archive_id, archive_version) REFERENCES studio_records(owner, kind, id, version)
    );
    CREATE UNIQUE INDEX IF NOT EXISTS commerce_original_anchor ON commerce_products(owner, archive_id)
      WHERE kind = 'original';
    CREATE TABLE IF NOT EXISTS commerce_prices (
      product TEXT NOT NULL REFERENCES commerce_products(id), revision INTEGER NOT NULL,
      currency TEXT NOT NULL, unit INTEGER NOT NULL CHECK(unit > 0),
      tax INTEGER NOT NULL CHECK(tax >= 0), discount INTEGER NOT NULL CHECK(discount >= 0 AND discount < unit),
      PRIMARY KEY(product, revision)
    );
    CREATE TABLE IF NOT EXISTS commerce_reviews (
      id INTEGER PRIMARY KEY, product TEXT NOT NULL, revision INTEGER NOT NULL,
      reviewer TEXT NOT NULL REFERENCES studio_accounts(id), decision TEXT NOT NULL CHECK(decision IN ('approve','hold')),
      evidence TEXT NOT NULL, FOREIGN KEY(product, revision) REFERENCES commerce_prices(product, revision)
    );
    CREATE INDEX IF NOT EXISTS commerce_review_price ON commerce_reviews(product, revision, id);
    CREATE TABLE IF NOT EXISTS commerce_profiles (
      customer TEXT PRIMARY KEY REFERENCES studio_accounts(id), name TEXT NOT NULL, email TEXT NOT NULL,
      updates INTEGER NOT NULL CHECK(updates IN (0,1))
    );
    CREATE TABLE IF NOT EXISTS commerce_orders (
      id TEXT PRIMARY KEY, customer TEXT NOT NULL REFERENCES commerce_profiles(customer), product TEXT NOT NULL,
      revision INTEGER NOT NULL, requested_key TEXT NOT NULL, quantity INTEGER NOT NULL CHECK(quantity > 0),
      status TEXT NOT NULL CHECK(status IN ('pending','declined','paid','cancelled','fulfilled','refunded')),
      inventory INTEGER NOT NULL DEFAULT 0 CHECK(inventory >= 0 AND inventory <= quantity),
      created_at TEXT NOT NULL, tracking TEXT,
      UNIQUE(customer, requested_key),
      FOREIGN KEY(product, revision) REFERENCES commerce_prices(product, revision)
    );
    CREATE INDEX IF NOT EXISTS commerce_order_product ON commerce_orders(product);
    CREATE TABLE IF NOT EXISTS commerce_ledger (
      reference TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES commerce_orders(id),
      kind TEXT NOT NULL CHECK(kind IN ('capture','refund')), amount INTEGER NOT NULL CHECK(amount > 0),
      fee INTEGER NOT NULL CHECK(fee >= 0 AND fee <= amount), UNIQUE(order_id, kind)
    );
    CREATE TABLE IF NOT EXISTS commerce_audit (
      id INTEGER PRIMARY KEY, actor TEXT REFERENCES studio_accounts(id),
      subject TEXT NOT NULL, action TEXT NOT NULL, detail TEXT NOT NULL, created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS commerce_audit_subject ON commerce_audit(subject, id);
  `);
  for (const table of ['commerce_products', 'commerce_prices', 'commerce_reviews', 'commerce_ledger', 'commerce_audit']) {
    db.exec(`
      CREATE TRIGGER IF NOT EXISTS ${table}_no_update BEFORE UPDATE ON ${table}
        BEGIN SELECT RAISE(ABORT, 'commerce history is immutable'); END;
      CREATE TRIGGER IF NOT EXISTS ${table}_no_delete BEFORE DELETE ON ${table}
        BEGIN SELECT RAISE(ABORT, 'commerce history is immutable'); END;
    `);
  }
}
