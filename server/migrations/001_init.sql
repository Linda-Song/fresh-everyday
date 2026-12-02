-- 001_init.sql
-- Retail shop schema (PostgreSQL 16)
-- All money is stored as integer cents to avoid floating-point errors.

BEGIN;

CREATE EXTENSION IF NOT EXISTS btree_gist;  -- needed for the promotion overlap constraint

-- ---------------------------------------------------------------
-- Users and roles
-- ---------------------------------------------------------------
CREATE TABLE users (
    id            BIGSERIAL PRIMARY KEY,
    email         TEXT        NOT NULL UNIQUE,
    password_hash TEXT        NOT NULL,
    name          TEXT        NOT NULL,
    role          TEXT        NOT NULL DEFAULT 'customer'
                  CHECK (role IN ('customer', 'staff', 'admin')),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------
-- Catalogue
-- ---------------------------------------------------------------
CREATE TABLE categories (
    id        BIGSERIAL PRIMARY KEY,
    name      TEXT   NOT NULL UNIQUE,
    parent_id BIGINT REFERENCES categories(id) ON DELETE SET NULL
);

CREATE TABLE products (
    id          BIGSERIAL PRIMARY KEY,
    sku         TEXT        NOT NULL UNIQUE,
    name        TEXT        NOT NULL,
    description TEXT,
    category_id BIGINT      NOT NULL REFERENCES categories(id),
    price_cents INTEGER     NOT NULL CHECK (price_cents >= 0),
    image_url   TEXT,
    is_active   BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_products_category ON products (category_id);
-- Full-text search on name + description
CREATE INDEX idx_products_search ON products
    USING GIN (to_tsvector('english', name || ' ' || coalesce(description, '')));

-- ---------------------------------------------------------------
-- Stores and per-store inventory
-- ---------------------------------------------------------------
CREATE TABLE stores (
    id        BIGSERIAL PRIMARY KEY,
    name      TEXT NOT NULL,
    suburb    TEXT NOT NULL,
    state     TEXT NOT NULL,
    postcode  TEXT NOT NULL,
    latitude  NUMERIC(9, 6),
    longitude NUMERIC(9, 6)
);

CREATE TABLE inventory (
    store_id   BIGINT      NOT NULL REFERENCES stores(id)   ON DELETE CASCADE,
    product_id BIGINT      NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity   INTEGER     NOT NULL DEFAULT 0 CHECK (quantity >= 0),  -- stock can never go negative
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (store_id, product_id)
);

CREATE INDEX idx_inventory_product ON inventory (product_id);

-- ---------------------------------------------------------------
-- Promotions ("Specials")
-- ---------------------------------------------------------------
CREATE TABLE promotions (
    id                BIGSERIAL PRIMARY KEY,
    product_id        BIGINT      NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    promo_price_cents INTEGER     NOT NULL CHECK (promo_price_cents >= 0),
    starts_at         TIMESTAMPTZ NOT NULL,
    ends_at           TIMESTAMPTZ NOT NULL,
    CHECK (ends_at > starts_at),
    -- the same product cannot have two overlapping promotions
    EXCLUDE USING gist (
        product_id WITH =,
        tstzrange(starts_at, ends_at) WITH &&
    )
);

-- ---------------------------------------------------------------
-- Orders (Click & Collect: each order is for one store)
-- ---------------------------------------------------------------
CREATE TABLE orders (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT      NOT NULL REFERENCES users(id),
    store_id    BIGINT      NOT NULL REFERENCES stores(id),
    status      TEXT        NOT NULL DEFAULT 'placed'
                CHECK (status IN ('placed', 'preparing', 'ready', 'completed', 'cancelled')),
    total_cents INTEGER     NOT NULL CHECK (total_cents >= 0),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_orders_user_created ON orders (user_id, created_at DESC);
CREATE INDEX idx_orders_store_status ON orders (store_id, status);

CREATE TABLE order_items (
    id               BIGSERIAL PRIMARY KEY,
    order_id         BIGINT  NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id       BIGINT  NOT NULL REFERENCES products(id),
    quantity         INTEGER NOT NULL CHECK (quantity > 0),
    unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents >= 0),  -- price at purchase time (snapshot)
    UNIQUE (order_id, product_id)
);

CREATE INDEX idx_order_items_product ON order_items (product_id);

-- ---------------------------------------------------------------
-- Audit log for admin/staff changes
-- ---------------------------------------------------------------
CREATE TABLE audit_logs (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT      REFERENCES users(id) ON DELETE SET NULL,
    action     TEXT        NOT NULL,          -- e.g. 'product.update', 'order.status_change'
    entity     TEXT        NOT NULL,          -- e.g. 'product', 'order'
    entity_id  BIGINT,
    details    JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_entity ON audit_logs (entity, entity_id);

COMMIT;
