require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const { createMemoryStore, createMongoStore, hashPassword } = require("./db/store");
const { authRoutes } = require("./routes/auth");
const { habitRoutes } = require("./routes/habits");
const { communityRoutes } = require("./routes/community");

const PORT = process.env.PORT || 5001;
const DEMO_EMAIL = "demo@buildgood.demo";
const DEMO_PASSWORD = "Demo1234!";

async function buildStore() {
  const uri = process.env.MONGO_URI;
  if (uri) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
      console.log("Connected to MongoDB.");
      return createMongoStore(mongoose);
    } catch (err) {
      console.warn("Could not connect to MongoDB, falling back to in-memory demo mode:", err.message);
    }
  } else {
    console.log("No MONGO_URI set. Running in in-memory demo mode.");
  }
  return createMemoryStore();
}

async function main() {
  const store = await buildStore();

  // Seed the demo account for judges, with a little sample progress.
  try {
    const demoHash = await hashPassword(DEMO_PASSWORD);
    await store.ensureDemoUser(demoHash);
    console.log("Demo account ready:", DEMO_EMAIL);
  } catch (err) {
    console.warn("Demo seed failed:", err.message);
  }

  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  if (process.env.NODE_ENV !== "production") {
    app.use(cors({ origin: "http://localhost:5173", credentials: true }));
  }

  app.get("/api/health", (req, res) => {
    res.json({ ok: true, db: store.kind, demo: DEMO_EMAIL });
  });
  app.use("/api/auth", authRoutes(store));
  app.use("/api/habits", habitRoutes(store));
  app.use("/api/community", communityRoutes(store));

  // Serve the built client in production (single Render web service).
  const distDir = path.join(__dirname, "..", "client", "dist");
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api")) return next();
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, () => {
    console.log(`Healthy Lifestyle Companion server on port ${PORT} (db: ${store.kind})`);
  });
}

main().catch((err) => {
  console.error("Server failed to start:", err);
  process.exit(1);
});
