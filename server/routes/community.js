const express = require("express");
const { requireAuth } = require("../middleware/auth");

function communityRoutes(store) {
  const router = express.Router();

  // Leaderboard: everyone ranked by XP, plus who I follow.
  router.get("/leaderboard", requireAuth, async (req, res) => {
    const data = await store.leaderboard(req.userId);
    res.json(data);
  });

  // Add or remove a friend.
  router.post("/friends", requireAuth, async (req, res) => {
    const { friendId } = req.body || {};
    const friends = friendId ? await store.toggleFriend(req.userId, String(friendId)) : null;
    if (!friends) return res.status(400).json({ error: "Pick a real member first." });
    res.json({ friends });
  });

  // Community feed: recent check-ins and encouragement posts.
  router.get("/feed", requireAuth, async (req, res) => {
    const data = await store.feed();
    res.json(data);
  });

  router.post("/posts", requireAuth, async (req, res) => {
    const text = ((req.body || {}).text || "").trim().slice(0, 280);
    if (!text) return res.status(400).json({ error: "Write something first." });
    const post = await store.createPost(req.userId, text);
    if (!post) return res.status(401).json({ error: "Please sign in." });
    res.json({ post });
  });

  router.post("/posts/:id/like", requireAuth, async (req, res) => {
    const post = await store.likePost(req.userId, req.params.id);
    if (!post) return res.status(404).json({ error: "No post with that id." });
    res.json({ post });
  });

  return router;
}

module.exports = { communityRoutes };
