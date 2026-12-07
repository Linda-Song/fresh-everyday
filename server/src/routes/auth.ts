import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db";

const router = Router();

//POST /auth/register
router.post("/register", async (req, res) => {
  const { email, password, name } = req.body ?? {};

  if (!email || !password || !name) {
    res.status(400).json({ error: "email,password and name are required" });
    return;
  }
  if (String(password).length < 8) {
    res.status(400).json({ error: "Password must be at least 8 characters" });
    return;
  }
  try {
    const passwordHash = await bcrypt.hash(String(password), 10);
    //new users are always 'customer'
    const { rows } = await pool.query(
      `INSERT INTO users (email, password_hash, name)
      VALUES ($1,$2,$3)
      RETURNING id, email, name, role`,
      [email, passwordHash, name],
    );
    res.status(201).json(rows[0]);
  } catch (err: any) {
    if (err.code === "23505") {
      res.status(409).json({ error: "Email already registered" });
      return;
    }
    console.error(err);
    res.status(500).json({ error: "Could not register" });
  }
});

//POST /auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    res.status(400).json({ error: "email and password are required" });
    return;
  }
  try {
    const { rows } = await pool.query(
      `SELECT id, email, name, password_hash, role FROM users WHERE email = $1`,
      [email],
    );
    const user = rows[0];
    const ok = user
      ? await bcrypt.compare(String(password), user.password_hash)
      : false;

    if (!ok) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const token = jwt.sign(
      { role: user.role },
      process.env.JWT_SECRET as string,
      {
        subject: String(user.id),
        expiresIn: "1h",
      },
    );
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Could not log in" });
  }
});
export default router;
