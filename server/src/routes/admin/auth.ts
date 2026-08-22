import { Router } from "express";
import bcrypt from "bcryptjs";
import { requireAdmin, signAdminToken } from "../../middleware/adminAuth.js";

export const adminAuthRouter = Router();

const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH;

if (!ADMIN_USERNAME || !ADMIN_PASSWORD_HASH) {
  throw new Error("ADMIN_USERNAME / ADMIN_PASSWORD_HASH are not set — see server/.env.example");
}

adminAuthRouter.post("/login", async (req, res) => {
  const { username, password } = req.body as { username?: string; password?: string };

  if (!username || !password) {
    res.status(400).json({ error: "username and password are required" });
    return;
  }

  const validUsername = username === ADMIN_USERNAME;
  const validPassword = await bcrypt.compare(password, ADMIN_PASSWORD_HASH!);

  if (!validUsername || !validPassword) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const token = signAdminToken({ username });
  res.json({ token });
});

adminAuthRouter.get("/me", requireAdmin, (req, res) => {
  res.json({ username: req.admin!.username });
});
