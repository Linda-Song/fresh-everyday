import { Router } from "express";
import { pool } from "../db";

const router = Router();

// GET /farms?category=Eggs
// Farms that currently have stock in the category. "tags" lists every category the farm sells.
router.get("/", async (req, res) => {
  const category =
    typeof req.query.category === "string" && req.query.category !== ""
      ? req.query.category
      : null;

  const result = await pool.query(
    `SELECT s.id, s.name, s.suburb, s.state, s.postcode, s.image_url,
            s.latitude::float8  AS lat,
            s.longitude::float8 AS lng,
            COALESCE(array_agg(DISTINCT c.name) FILTER (WHERE c.id IS NOT NULL), '{}') AS tags
       FROM stores s
       LEFT JOIN inventory  i ON i.store_id = s.id AND i.quantity > 0
       LEFT JOIN products   p ON p.id = i.product_id AND p.is_active
       LEFT JOIN categories c ON c.id = p.category_id
      WHERE s.latitude IS NOT NULL AND s.longitude IS NOT NULL
      GROUP BY s.id
     HAVING $1::text IS NULL OR bool_or(c.name = $1::text)
      ORDER BY s.name`,
    [category],
  );
  res.json(result.rows);
});

// GET /farms/:id  (farm + what it sells right now)
router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: "Invalid farm id" });
    return;
  }

  const farm = await pool.query(
    `SELECT id, name, suburb, state, postcode, description, image_url,
            latitude::float8 AS lat, longitude::float8 AS lng
       FROM stores WHERE id = $1`,
    [id],
  );
  if (farm.rowCount === 0) {
    res.status(404).json({ error: "Farm not found" });
    return;
  }

  const items = await pool.query(
    `SELECT p.id, p.sku, p.name, p.description, p.price_cents, i.quantity, c.name AS category
       FROM inventory i
       JOIN products   p ON p.id = i.product_id AND p.is_active
       JOIN categories c ON c.id = p.category_id
      WHERE i.store_id = $1 AND i.quantity > 0
      ORDER BY c.name, p.name`,
    [id],
  );

  res.json({ ...farm.rows[0], products: items.rows });
});

export default router;
