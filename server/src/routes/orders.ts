import { Router } from "express";
import { pool } from "../db";

const router = Router();

class OrderError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// POST /orders
// body: { "storeId": 1, "items": [ { "productId": 1, "quantity": 2 } ] }
router.post("/", async (req, res) => {
  const userId: number = res.locals.user.id;
  const { storeId, items } = req.body ?? {};

  // 1) validate input
  if (
    !Number.isInteger(storeId) ||
    !Array.isArray(items) ||
    items.length === 0
  ) {
    res
      .status(400)
      .json({ error: "storeId and a non-empty items list are required" });
    return;
  }

  // merge duplicates: product 1 twice (1 + 2) becomes product 1 x 3
  const wanted = new Map<number, number>();
  for (const item of items) {
    if (
      !Number.isInteger(item?.productId) ||
      !Number.isInteger(item?.quantity) ||
      item.quantity <= 0
    ) {
      res.status(400).json({
        error:
          "Each item needs an integer productId and a positive integer quantity",
      });
      return;
    }
    wanted.set(
      item.productId,
      (wanted.get(item.productId) ?? 0) + item.quantity,
    );
  }
  const productIds = [...wanted.keys()].sort((a, b) => a - b);

  // A transaction must run on ONE connection, so we borrow one from the pool.
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // 2) lock the stock rows (sorted by product id so two orders cannot deadlock)
    const stock = await client.query(
      `SELECT product_id, quantity
         FROM inventory
        WHERE store_id = $1 AND product_id = ANY($2::bigint[])
        ORDER BY product_id
          FOR UPDATE`,
      [storeId, productIds],
    );
    const stockById = new Map<number, number>();
    for (const row of stock.rows)
      stockById.set(Number(row.product_id), row.quantity);

    // 3) current prices (promotion price if a special is running)
    const priced = await client.query(
      `SELECT p.id,
              COALESCE(pr.promo_price_cents, p.price_cents) AS price_cents
         FROM products p
    LEFT JOIN promotions pr
           ON pr.product_id = p.id
          AND now() >= pr.starts_at
          AND now() <  pr.ends_at
        WHERE p.id = ANY($1::bigint[]) AND p.is_active`,
      [productIds],
    );
    const priceById = new Map<number, number>();
    for (const row of priced.rows)
      priceById.set(Number(row.id), row.price_cents);

    // 4) check everything and work out the total
    let total = 0;
    for (const [productId, quantity] of wanted) {
      const available = stockById.get(productId);
      const price = priceById.get(productId);
      if (available === undefined || price === undefined) {
        throw new OrderError(
          404,
          `Product ${productId} is not available at this store`,
        );
      }
      if (available < quantity) {
        throw new OrderError(409, `Not enough stock for product ${productId}`);
      }
      total += price * quantity;
    }

    // 5) take the stock (the WHERE is a second safety net)
    for (const [productId, quantity] of wanted) {
      const result = await client.query(
        `UPDATE inventory
            SET quantity = quantity - $3, updated_at = now()
          WHERE store_id = $1 AND product_id = $2 AND quantity >= $3`,
        [storeId, productId, quantity],
      );
      if (result.rowCount !== 1) {
        throw new OrderError(409, `Not enough stock for product ${productId}`);
      }
    }

    // 6) save the order and its lines
    const orderResult = await client.query(
      `INSERT INTO orders (user_id, store_id, total_cents)
       VALUES ($1, $2, $3)
       RETURNING id, store_id, status, total_cents, created_at`,
      [userId, storeId, total],
    );
    const order = orderResult.rows[0];

    for (const [productId, quantity] of wanted) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price_cents)
         VALUES ($1, $2, $3, $4)`,
        [order.id, productId, quantity, priceById.get(productId)],
      );
    }

    await client.query("COMMIT");
    res.status(201).json(order);
  } catch (err) {
    await client.query("ROLLBACK"); // undo everything done since BEGIN
    if (err instanceof OrderError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    console.error(err);
    res.status(500).json({ error: "Could not place order" });
  } finally {
    client.release(); // give the connection back to the pool
  }
});

// GET /orders  (my orders, newest first)
router.get("/", async (_req, res) => {
  const userId: number = res.locals.user.id;
  try {
    const { rows } = await pool.query(
      `SELECT o.id, o.store_id, s.name AS store_name, o.status, o.total_cents, o.created_at,
              json_agg(
                json_build_object(
                  'productId', oi.product_id,
                  'name', p.name,
                  'quantity', oi.quantity,
                  'unitPriceCents', oi.unit_price_cents
                ) ORDER BY oi.id
              ) AS items
         FROM orders o
         JOIN stores s ON s.id = o.store_id
         JOIN order_items oi ON oi.order_id = o.id
         JOIN products p ON p.id = oi.product_id
        WHERE o.user_id = $1
        GROUP BY o.id, s.name
        ORDER BY o.created_at DESC`,
      [userId],
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load orders" });
  }
});

export default router;
