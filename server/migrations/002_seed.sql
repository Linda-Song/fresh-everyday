-- 002_seed.sql
-- Sample data for local development.
-- NOTE: password_hash values are placeholders. The API's register endpoint
-- (bcrypt) should be used to create real users; replace these before demoing.

BEGIN;

INSERT INTO users (email, password_hash, name, role) VALUES
  ('admin@example.com',    '$2b$10$REPLACE_WITH_REAL_BCRYPT_HASH', 'Admin User',    'admin'),
  ('staff@example.com',    '$2b$10$REPLACE_WITH_REAL_BCRYPT_HASH', 'Store Staff',   'staff'),
  ('customer@example.com', '$2b$10$REPLACE_WITH_REAL_BCRYPT_HASH', 'Sample Customer','customer');

INSERT INTO categories (name) VALUES
  ('Fruit & Veg'), ('Dairy & Eggs'), ('Bakery'), ('Pantry'), ('Drinks');

INSERT INTO stores (name, suburb, state, postcode, latitude, longitude) VALUES
  ('Sydney CBD',   'Sydney',   'NSW', '2000', -33.868820, 151.209296),
  ('Parramatta',   'Parramatta','NSW','2150', -33.815000, 151.001000),
  ('Melbourne CBD','Melbourne','VIC', '3000', -37.813600, 144.963100);

INSERT INTO products (sku, name, description, category_id, price_cents) VALUES
  ('FV-001', 'Strawberries 250g',  'Fresh strawberries',          1,  450),
  ('FV-002', 'Watermelon Half',    'Sweet seedless watermelon',   1,  599),
  ('FV-003', 'Blueberries 125g',   'Fresh blueberries',           1,  550),
  ('DE-001', 'Full Cream Milk 2L', 'Fresh full cream milk',       2,  380),
  ('DE-002', 'Free Range Eggs 12', 'Dozen free range eggs',       2,  720),
  ('BK-001', 'Sourdough Loaf',     'Baked fresh in store',        3,  550),
  ('PN-001', 'Spaghetti 500g',     'Durum wheat pasta',           4,  200),
  ('DR-001', 'Sparkling Water 1.25L','Natural mineral water',     5,  250);

-- Stock for every product in every store (quantities vary)
INSERT INTO inventory (store_id, product_id, quantity)
SELECT s.id, p.id, 20 + ((s.id * 7 + p.id * 3) % 30)
FROM stores s CROSS JOIN products p;

-- A "special": strawberries on sale for one week starting now
INSERT INTO promotions (product_id, promo_price_cents, starts_at, ends_at)
VALUES (1, 300, now() - interval '1 day', now() + interval '6 days');

COMMIT;
