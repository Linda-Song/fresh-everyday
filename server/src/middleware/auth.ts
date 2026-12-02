import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

// Checkpoint 1: must be logged in.
// The client sends the token in the header:  Authorization: Bearer <token>
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ error: "Login required" });
    return;
  }

  try {
    const payload = jwt.verify(
      header.slice(7),
      process.env.JWT_SECRET as string,
    ) as jwt.JwtPayload;
    res.locals.user = { id: Number(payload.sub), role: payload.role };
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

// Checkpoint 2: must be an admin (use AFTER requireAuth).
export function requireAdmin(_req: Request, res: Response, next: NextFunction) {
  if (res.locals.user?.role !== "admin") {
    res.status(403).json({ error: "Admin only" });
    return;
  }
  next();
}
