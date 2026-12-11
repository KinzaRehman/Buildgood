const bcrypt = require("bcryptjs");
const { HABITS } = require("../data/habits");

// Shared date helpers (UTC dates, YYYY-MM-DD).
function todayStr(offsetDays = 0) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

function computeStreak(dates, today = todayStr()) {
  const set = new Set(dates);
  let streak = 0;
  // A streak counts back from today, or from yesterday if today is not done yet.
  let cursor = set.has(today) ? today : todayStr(-1);
  while (set.has(cursor)) {
    streak += 1;
    const d = new Date(cursor + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() - 1);
    cursor = d.toISOString().slice(0, 10);
  }
  return streak;
}

function last7Days(checkinDates) {
  const set = new Set(checkinDates);
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const date = todayStr(-i);
    days.push({ date, done: set.has(date) });
  }
  return days;
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    activeHabit: user.activeHabit || null,
    memorized: user.memorized || [],
  };
}

function buildProgress(user, checkins) {
  const activeHabit = user.activeHabit || null;
  const mine = activeHabit
    ? checkins.filter((c) => c.habit === activeHabit).map((c) => c.date)
    : [];
  return {
    activeHabit,
    streak: computeStreak(mine),
    totalCheckins: checkins.length,
    memorized: user.memorized || [],
    last7: last7Days(mine),
    checkins: checkins
      .slice()
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .slice(0, 30),
  };
}

// ---------------- In-memory store (used when MONGO_URI is not set) ----------------
function createMemoryStore() {
  const users = new Map();
  const byEmail = new Map();
  const checkins = [];
  let nextId = 1;

  return {
    kind: "memory",
    async getHabits() {
      return HABITS;
    },
    async getHabit(slug) {
      return HABITS.find((h) => h.slug === slug) || null;
    },
    async createUser({ name, email, passwordHash }) {
      const user = {
        id: String(nextId++),
        name,
        email,
        passwordHash,
        activeHabit: null,
        memorized: [],
      };
      users.set(user.id, user);
      byEmail.set(email, user);
      return publicUser(user);
    },
    async findUserByEmail(email) {
      return byEmail.get(email) || null;
    },
    async findUserById(id) {
      const user = users.get(id);
      return user ? publicUser(user) : null;
    },
    async setActiveHabit(userId, slug) {
      const user = users.get(userId);
      if (!user) return null;
      user.activeHabit = slug;
      return publicUser(user);
    },
    async addCheckin(userId, slug, date) {
      const existing = checkins.find(
        (c) => c.userId === userId && c.habit === slug && c.date === date
      );
      if (existing) return { already: true, checkin: existing };
      const checkin = { userId, habit: slug, date };
      checkins.push(checkin);
      return { already: false, checkin };
    },
    async listCheckins(userId) {
      return checkins
        .filter((c) => c.userId === userId)
        .map((c) => ({ habit: c.habit, date: c.date }));
    },
    async markMemorized(userId, slug) {
      const user = users.get(userId);
      if (!user) return null;
      if (!user.memorized.includes(slug)) user.memorized.push(slug);
      return publicUser(user);
    },
    async getProgress(userId) {
      const user = users.get(userId);
      if (!user) return null;
      const mine = await this.listCheckins(userId);
      return buildProgress(user, mine);
    },
    async ensureDemoUser(passwordHash) {
      const email = "demo@buildgood.demo";
      let user = byEmail.get(email);
      if (!user) {
        user = {
          id: String(nextId++),
          name: "Demo",
          email,
          passwordHash,
          activeHabit: "smiling",
          memorized: ["smiling"],
        };
        users.set(user.id, user);
        byEmail.set(email, user);
        for (const offset of [0, -1, -2]) {
          checkins.push({ userId: user.id, habit: "smiling", date: todayStr(offset) });
        }
      }
      return publicUser(user);
    },
  };
}

// ---------------- MongoDB store (used when MONGO_URI is set) ----------------
function createMongoStore(mongoose) {
  const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    activeHabit: { type: String, default: null },
    memorized: { type: [String], default: [] },
  });
  const checkinSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    habit: { type: String, required: true },
    date: { type: String, required: true },
  });
  checkinSchema.index({ userId: 1, habit: 1, date: 1 }, { unique: true });

  const User = mongoose.models.BuildgoodUser || mongoose.model("BuildgoodUser", userSchema);
  const Checkin =
    mongoose.models.BuildgoodCheckin || mongoose.model("BuildgoodCheckin", checkinSchema);

  function toPublic(doc) {
    return {
      id: String(doc._id),
      name: doc.name,
      email: doc.email,
      activeHabit: doc.activeHabit || null,
      memorized: doc.memorized || [],
    };
  }

  return {
    kind: "mongo",
    async getHabits() {
      return HABITS;
    },
    async getHabit(slug) {
      return HABITS.find((h) => h.slug === slug) || null;
    },
    async createUser({ name, email, passwordHash }) {
      const doc = await User.create({ name, email, passwordHash });
      return toPublic(doc);
    },
    async findUserByEmail(email) {
      const doc = await User.findOne({ email });
      if (!doc) return null;
      const pub = toPublic(doc);
      pub.passwordHash = doc.passwordHash;
      return pub;
    },
    async findUserById(id) {
      const doc = await User.findById(id);
      return doc ? toPublic(doc) : null;
    },
    async setActiveHabit(userId, slug) {
      const doc = await User.findByIdAndUpdate(
        userId,
        { activeHabit: slug },
        { new: true }
      );
      return doc ? toPublic(doc) : null;
    },
    async addCheckin(userId, slug, date) {
      const existing = await Checkin.findOne({ userId, habit: slug, date });
      if (existing) {
        return { already: true, checkin: { habit: existing.habit, date: existing.date } };
      }
      const doc = await Checkin.create({ userId, habit: slug, date });
      return { already: false, checkin: { habit: doc.habit, date: doc.date } };
    },
    async listCheckins(userId) {
      const docs = await Checkin.find({ userId }).sort({ date: -1 });
      return docs.map((d) => ({ habit: d.habit, date: d.date }));
    },
    async markMemorized(userId, slug) {
      const doc = await User.findByIdAndUpdate(
        userId,
        { $addToSet: { memorized: slug } },
        { new: true }
      );
      return doc ? toPublic(doc) : null;
    },
    async getProgress(userId) {
      const doc = await User.findById(userId);
      if (!doc) return null;
      const mine = await this.listCheckins(userId);
      return buildProgress(toPublic(doc), mine);
    },
    async ensureDemoUser(passwordHash) {
      const email = "demo@buildgood.demo";
      let doc = await User.findOne({ email });
      if (!doc) {
        doc = await User.create({
          name: "Demo",
          email,
          passwordHash,
          activeHabit: "smiling",
          memorized: ["smiling"],
        });
        for (const offset of [0, -1, -2]) {
          await Checkin.create({ userId: doc._id, habit: "smiling", date: todayStr(offset) });
        }
      }
      return toPublic(doc);
    },
  };
}

module.exports = {
  createMemoryStore,
  createMongoStore,
  todayStr,
  publicUser,
  hashPassword: (pw) => bcrypt.hash(pw, 10),
  checkPassword: (pw, hash) => bcrypt.compare(pw, hash),
};
