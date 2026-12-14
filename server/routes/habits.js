const express = require("express");
const { requireAuth } = require("../middleware/auth");
const { todayStr } = require("../db/store");

function habitRoutes(store) {
  const router = express.Router();

  // Public: list all habits.
  router.get("/", async (req, res) => {
    const habits = await store.getHabits();
    res.json({ habits });
  });

  // Public: one habit.
  router.get("/:slug", async (req, res) => {
    const habit = await store.getHabit(req.params.slug);
    if (!habit) return res.status(404).json({ error: "No habit with that name." });
    res.json({ habit });
  });

  // Authed: set my active habit.
  router.post("/me/active-habit", requireAuth, async (req, res) => {
    const { slug } = req.body || {};
    const habit = slug ? await store.getHabit(slug) : null;
    if (!habit) return res.status(400).json({ error: "Pick a real habit first." });
    const user = await store.setActiveHabit(req.userId, slug);
    res.json({ user });
  });

  // Authed: check in for today (one per habit per day).
  router.post("/me/checkin", requireAuth, async (req, res) => {
    const { slug } = req.body || {};
    const habit = slug ? await store.getHabit(slug) : null;
    if (!habit) return res.status(400).json({ error: "Pick a real habit first." });
    const date = todayStr();
    const { already, checkin } = await store.addCheckin(req.userId, slug, date);
    const progress = await store.getProgress(req.userId);
    res.json({ already, checkin, progress });
  });

  // Authed: mark a hadith memorized.
  router.post("/me/memorized", requireAuth, async (req, res) => {
    const { slug } = req.body || {};
    const habit = slug ? await store.getHabit(slug) : null;
    const isNawawi = typeof slug === "string" && /^nawawi-([1-9]|[12][0-9]|3[0-9]|4[0-2])$/.test(slug);
    if (!habit && !isNawawi) return res.status(400).json({ error: "Pick a real habit first." });
    const user = await store.markMemorized(req.userId, slug);
    res.json({ user });
  });

  // Authed: undo a memorized hadith (tapped by mistake).
  router.post("/me/unmemorized", requireAuth, async (req, res) => {
    const { slug } = req.body || {};
    if (!slug) return res.status(400).json({ error: "Pick a real habit first." });
    const user = await store.removeMemorized(req.userId, slug);
    res.json({ user });
  });

  // Authed: my progress (streak, totals, weekly view).
  router.get("/me/progress", requireAuth, async (req, res) => {
    const progress = await store.getProgress(req.userId);
    if (!progress) return res.status(401).json({ error: "Please sign in." });
    res.json({ progress });
  });

  return router;
}

module.exports = { habitRoutes };
