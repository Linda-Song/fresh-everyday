-- example_queries.sql
-- Reference queries to show SQL skills (and to port into the API's service layer).

-- ================================================================
-- 1. Effective price: current promotion price if active, else normal price
-- ================================================================
SELECT p.id, p.name, p.price_cents,
       COALESCE(pr.promo_price_cents, p.price_cents) AS effective_price_cents
FROM products p
LEFT JOIN promotions pr
       ON pr.product_id = p.id
      AND now() >= pr.starts_at AND now() < pr.ends_at
WHERE p.is_active
ORDER BY p.name;

-- ================================================================
-- 2. Product search (full-text) with stock at a given store
-- ================================================================
SELECT p.id, p.name, i.quantity
FROM products p
JOIN inventory i ON i.product_id = p.id AND i.store_id = 1
WHERE to_tsvector('english', p.name || ' ' || coalesce(p.description, ''))
      @@ plainto_tsquery('english', 'strawberries');

-- ================================================================
-- 3. Place an order (run inside ONE transaction)
--    Example: customer 3 buys 2 x product 1 and 1 x product 4 at store 1.
--    FOR UPDATE locks the inventory rows, so two people buying the last
--    item at the same time cannot both succeed (no overselling).
-- ================================================================
BEGIN;

-- 3a. lock the stock rows we are about to change (consistent order avoids deadlocks)
SELECT product_id, quantity
FROM inventory
WHERE store_id = 1 AND product_id IN (1, 4)
ORDER BY product_id
FOR UPDATE;

-- 3b. decrement stock; the CHECK (quantity >= 0) constraint is the safety net.
--     The API should verify each UPDATE affected 1 row and otherwise ROLLBACK.
UPDATE inventory SET quantity = quantity - 2, updated_at = now()
WHERE store_id = 1 AND product_id = 1 AND quantity >= 2;

UPDATE inventory SET quantity = quantity - 1, updated_at = now()
WHERE store_id = 1 AND product_id = 4 AND quantity >= 1;

-- 3c. create the order and its items, snapshotting the effective price
WITH priced AS (
    -- price each line once (promotion price if active, else normal price)
    SELECT v.product_id, v.qty,
           COALESCE(pr.promo_price_cents, p.price_cents) AS unit_price
    FROM (VALUES (1, 2), (4, 1)) AS v(product_id, qty)
    JOIN products p ON p.id = v.product_id
    LEFT JOIN promotions pr
           ON pr.product_id = p.id AND now() >= pr.starts_at AND now() < pr.ends_at
),
new_order AS (
    INSERT INTO orders (user_id, store_id, total_cents)
    SELECT 3, 1, SUM(qty * unit_price) FROM priced
    RETURNING id
)
INSERT INTO order_items (order_id, product_id, quantity, unit_price_cents)
SELECT (SELECT id FROM new_order), product_id, qty, unit_price FROM priced;

COMMIT;
-- (On any failure: ROLLBACK;)

-- ================================================================
-- 4. Admin report: revenue by category
-- ================================================================
SELECT c.name AS category,
       SUM(oi.quantity * oi.unit_price_cents) / 100.0 AS revenue_dollars,
       SUM(oi.quantity)                               AS units_sold
FROM order_items oi
JOIN orders o     ON o.id = oi.order_id AND o.status <> 'cancelled'
JOIN products p   ON p.id = oi.product_id
JOIN categories c ON c.id = p.category_id
GROUP BY c.name
ORDER BY revenue_dollars DESC;

-- ================================================================
-- 5. Admin report: top 3 products per store (window function)
-- ================================================================
SELECT *
FROM (
    SELECT o.store_id, p.name, SUM(oi.quantity) AS units,
           RANK() OVER (PARTITION BY o.store_id ORDER BY SUM(oi.quantity) DESC) AS rnk
    FROM order_items oi
    JOIN orders o   ON o.id = oi.order_id AND o.status <> 'cancelled'
    JOIN products p ON p.id = oi.product_id
    GROUP BY o.store_id, p.name
) ranked
WHERE rnk <= 3
ORDER BY store_id, rnk;

-- ================================================================
-- 6. Low-stock alert for staff
-- ================================================================
SELECT s.name AS store, p.name AS product, i.quantity
FROM inventory i
JOIN stores s   ON s.id = i.store_id
JOIN products p ON p.id = i.product_id
WHERE i.quantity < 10
ORDER BY i.quantity, s.name;
