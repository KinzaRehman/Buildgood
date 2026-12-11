const express = require("express");
const { hashPassword, checkPassword } = require("../db/store");
const { signToken, setTokenCookie, requireAuth } = require("../middleware/auth");

function authRoutes(store) {
  const router = express.Router();

  router.post("/signup", async (req, res) => {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email and password are all needed." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password needs to be at least 6 characters." });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const existing = await store.findUserByEmail(cleanEmail);
    if (existing) {
      return res.status(400).json({ error: "That email already has an account. Try signing in." });
    }
    const passwordHash = await hashPassword(password);
    const user = await store.createUser({
      name: String(name).trim(),
      email: cleanEmail,
      passwordHash,
    });
    setTokenCookie(res, signToken(user.id));
    res.status(201).json({ user });
  });

  router.post("/login", async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are both needed." });
    }
    const user = await store.findUserByEmail(String(email).trim().toLowerCase());
    if (!user) {
      return res.status(401).json({ error: "No account with that email. Try signing up." });
    }
    const ok = await checkPassword(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: "That password does not match. Try again." });
    }
    setTokenCookie(res, signToken(user.id));
    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        activeHabit: user.activeHabit || null,
        memorized: user.memorized || [],
      },
    });
  });

  router.post("/logout", (req, res) => {
    res.clearCookie("token");
    res.json({ ok: true });
  });

  router.get("/me", requireAuth, async (req, res) => {
    const user = await store.findUserById(req.userId);
    if (!user) return res.status(401).json({ error: "Please sign in." });
    res.json({ user });
  });

  return router;
}

module.exports = { authRoutes };
