import "dotenv/config";
import express from "express";
import productsRouter from "./routes/products";
import authRouter from "./routes/auth";
import { requireAuth, requireAdmin } from "./middleware/auth";
import ordersRouter from "./routes/orders";
import adminRouter from "./routes/admin";
import farmsRouter from "./routes/farms";
import cors from "cors";

const app = express();

app.use(express.json());
app.use(cors({ origin: "http://localhost:5173" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/products", productsRouter);
app.use("/auth", authRouter);
app.use("/orders", requireAuth, ordersRouter);
app.use("/admin", requireAuth, requireAdmin, adminRouter);
app.use("/farms", farmsRouter);

// temporary routes to test the checkpoints
app.get("/me", requireAuth, (_req, res) => {
  res.json(res.locals.user);
});
app.get("/admin/ping", requireAuth, requireAdmin, (_req, res) => {
  res.json({ message: "hello admin" });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`Server started: http://localhost:${port}`);
});
