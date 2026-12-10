import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db";

// Auth routes: sign-up and login.
// Passwords are never stored as plain text (only a bcrypt hash), and a
// successful login returns a JWT token that the client sends with later requests.
const router = Router();

//POST /auth/register
// Create a new customer account.
router.post("/register", async (req, res) => {
  const { email, password, name } = req.body ?? {};

  // Step 1: check the input.
  if (!email || !password || !name) {
    res.status(400).json({ error: "email,password and name are required" });
    return;
  }
  if (String(password).length < 8) {
    res.status(400).json({ error: "Password must be at least 8 characters" });
    return;
  }
  try {
    // Step 2: hash the password, then save the user.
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
    // 23505 is Postgres' "duplicate value" error: the email is already taken.
    if (err.code === "23505") {
      res.status(409).json({ error: "Email already registered" });
      return;
    }
    console.error(err);
    res.status(500).json({ error: "Could not register" });
  }
});

//POST /auth/login
// Check the email and password, then return a token and the user info.
router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    res.status(400).json({ error: "email and password are required" });
    return;
  }
  try {
    // Step 1: find the user by email.
    const { rows } = await pool.query(
      `SELECT id, email, name, password_hash, role FROM users WHERE email = $1`,
      [email],
    );
    const user = rows[0];

    // Step 2: compare the typed password with the saved hash.
    const ok = user
      ? await bcrypt.compare(String(password), user.password_hash)
      : false;

    // Same message for "no such email" and "wrong password",
    // so attackers cannot find out which emails exist.
    if (!ok) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    // Step 3: create a token that expires in 1 hour. It holds the user id
    // (as `subject`) and the role, and is signed with the secret from .env.
    const token = jwt.sign(
      { role: user.role },
      process.env.JWT_SECRET as string,
      {
        subject: String(user.id),
        expiresIn: "1h",
      },
    );

    // Step 4: send the token and the user info (never the password hash).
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
