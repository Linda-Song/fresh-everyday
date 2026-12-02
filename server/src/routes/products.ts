import { Router } from "express";
import { pool } from "../db";

const router = Router();

//GET /products
router.get("/", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT p.id,
              p.sku,
              p.name,
              p.description,
              c.name AS category,
              p.price_cents,
              COALESCE(pr.promo_price_cents, p.price_cents) AS effective_price_cents
         FROM products p
         JOIN categories c ON c.id = p.category_id
    LEFT JOIN promotions pr
           ON pr.product_id = p.id
          AND now() >= pr.starts_at
          AND now() <  pr.ends_at
        WHERE p.is_active
        ORDER BY p.id`,
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load products" });
  }
});

export default router;
