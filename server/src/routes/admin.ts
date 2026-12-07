import { Router } from "express";
import { pool } from "../db";

// router.post("/products", async(req,res))
const router = Router();

// 1) Add a product : POST / admin/products
// create the products, then create stock rows for every store.
router.post("/products", async (req, res) => {
  const {
    sku,
    name,
    description,
    categoryId,
    priceCents,
    initialStock = 0,
  } = req.body ?? {};

  // Slot 1: validate
  if (
    typeof sku !== "string" ||
    !sku.trim() ||
    typeof name !== "string" ||
    !name.trim()
  ) {
    res.status(400).json({ error: "sku and name are required" });
    return;
  }
  if (!Number.isInteger(categoryId)) {
    res.status(400).json({ error: "categoryId must be an integer" });
    return;
  }
  if (!Number.isInteger(priceCents) || priceCents < 0) {
    res.status(400).json({ error: "priceCents must be an integer >= 0" });
    return;
  }
  if (!Number.isInteger(initialStock) || initialStock < 0) {
    res.status(400).json({ error: "initialStock must be an integer >= 0" });
    return;
  }

  // Slot 2: query (product + stock are saved together = one transaction)
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const p = await client.query(
      `INSERT INTO products (sku, name, description, category_id, price_cents)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, sku, name, category_id, price_cents, is_active`,
      [sku.trim(), name.trim(), description ?? null, categoryId, priceCents],
    );
    await client.query(
      `INSERT INTO inventory (store_id, product_id, quantity)
       SELECT id, $1::bigint, $2::int FROM stores`,
      [p.rows[0].id, initialStock],
    );
    await client.query("COMMIT");
    res.status(201).json(p.rows[0]);
  } catch (err: any) {
    await client.query("ROLLBACK");
    // 3) Set stock (insert if missing, overwrite if it exists)
    if (err.code === "23505") {
      res.status(409).json({ error: "SKU already exists" });
    } else if (err.code === "23503") {
      res.status(400).json({ error: "category not found" });
    } else {
      console.error(err);
      res.status(500).json({ error: "server error" });
    }
  } finally {
    client.release();
  }
});

//상품 일부 수정
router.patch("/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { name, description, priceCents, isActive } = req.body ?? {};

  if (!Number.isInteger(id)) {
    res.status(400).json({ error: "invalid id" });
    return;
  }
  if (
    priceCents !== undefined &&
    (!Number.isInteger(priceCents) || priceCents < 0)
  ) {
    res.status(400).json({ error: "priceCents must be an integer >= 0" });
    return;
  }
  if (isActive !== undefined && typeof isActive !== "boolean") {
    res.status(400).json({ error: "isActive must be true or false" });
    return;
  }

  try {
    const result = await pool.query(
      `UPDATE products
          SET name        = COALESCE($2, name),
              description = COALESCE($3, description),
              price_cents = COALESCE($4, price_cents),
              is_active   = COALESCE($5, is_active)
        WHERE id = $1
        RETURNING id, sku, name, description, price_cents, is_active`,
      [
        id,
        name ?? null,
        description ?? null,
        priceCents ?? null,
        isActive ?? null,
      ],
    );
    if (result.rowCount === 0) {
      res.status(404).json({ error: "product not found" });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

//3. 재고수량 설정.
router.put("/inventory", async (req, res) => {
  const { storeId, productId, quantity } = req.body ?? {};

  if (!Number.isInteger(storeId) || !Number.isInteger(productId)) {
    res.status(400).json({ error: "storeId and productId must be integers" });
    return;
  }
  if (!Number.isInteger(quantity) || quantity < 0) {
    res.status(400).json({ error: "quantity must be an integer >= 0" });
    return;
  }

  try {
    const result = await pool.query(
      `INSERT INTO inventory (store_id, product_id, quantity)
       VALUES ($1, $2, $3)
       ON CONFLICT (store_id, product_id)
       DO UPDATE SET quantity = EXCLUDED.quantity, updated_at = now()
       RETURNING store_id, product_id, quantity`,
      [storeId, productId, quantity],
    );
    res.json(result.rows[0]);
  } catch (err: any) {
    if (err.code === "23503") {
      res.status(404).json({ error: "store or product not found" });
    } else {
      console.error(err);
      res.status(500).json({ error: "server error" });
    }
  }
});

// GET /admin/inventory
router.get("/inventory", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT p.id AS product_id, p.sku, p.name, c.name AS category,
              p.price_cents, p.is_active,
              s.id AS store_id, s.name AS store_name,
              i.quantity
         FROM inventory i
         JOIN products p ON p.id = i.product_id
         JOIN stores s ON s.id = i.store_id
         JOIN categories c ON c.id = p.category_id
        ORDER BY s.name, p.sku`,
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load inventory" });
  }
});

// GET /admin/categories
router.get("/categories", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name FROM categories ORDER BY name`,
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load categories" });
  }
});

export default router;
