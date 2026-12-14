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
    friends: user.friends || [],
  };
}

// Sample community members seeded in demo mode so the leaderboard and feed
// feel alive for judges. Real signups join the same leaderboard.
const COMMUNITY_SEED = [
  { name: "Fatima", habit: "cleanliness", streak: 12, extra: 2, memorized: ["cleanliness","sleep","eating","calm","nawawi-1","nawawi-2","nawawi-3","nawawi-4","nawawi-5","nawawi-6"] },
  { name: "Yusuf", habit: "sleep", streak: 9, extra: 2, memorized: ["sleep","movement","patience","nawawi-1","nawawi-2","nawawi-3"] },
  { name: "Maryam", habit: "calm", streak: 7, extra: 2, memorized: ["calm","smiling","nawawi-1","nawawi-7"] },
  { name: "Bilal", habit: "movement", streak: 5, extra: 3, memorized: ["movement","sleep"] },
  { name: "Aisha", habit: "eating", streak: 4, extra: 2, memorized: ["eating","nawawi-1"] },
  { name: "Hamza", habit: "patience", streak: 3, extra: 1, memorized: ["patience"] },
  { name: "Noor", habit: "smiling", streak: 2, extra: 1, memorized: ["smiling"] },
  { name: "Ibrahim", habit: "sleep", streak: 1, extra: 1, memorized: [] },
];
const POST_SEED = [
  { name: "Fatima", text: "Day 12 of Cleanliness. Making wudu before bed changed my whole night routine, alhamdulillah.", likes: 6 },
  { name: "Yusuf", text: "Waking for Fajr got easier when I started sleeping right after Isha. Small step, big difference.", likes: 4 },
  { name: "Maryam", text: "Memorized Hadith 7 today, the religion is sincere advice. Who else is on the Nawawi path?", likes: 3 },
];

function xpOf(checkinCount, memorizedCount) {
  return checkinCount * 10 + memorizedCount * 25;
}

function leaderboardRows(entries, meId) {
  return entries
    .map(({ user, checkins }) => {
      const mine = user.activeHabit
        ? checkins.filter((c) => c.habit === user.activeHabit).map((c) => c.date)
        : [];
      return {
        id: String(user.id),
        name: user.name,
        activeHabit: user.activeHabit || null,
        streak: computeStreak(mine),
        totalCheckins: checkins.length,
        memorized: (user.memorized || []).length,
        xp: xpOf(checkins.length, (user.memorized || []).length),
        isMe: String(user.id) === String(meId),
      };
    })
    .sort((a, b) => b.xp - a.xp || b.streak - a.streak)
    .map((row, i) => ({ ...row, rank: i + 1 }));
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
  const posts = [];
  let nextId = 1;
  let nextPostId = 1;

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
        friends: [],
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
    async removeMemorized(userId, slug) {
      const user = users.get(userId);
      if (!user) return null;
      user.memorized = (user.memorized || []).filter((m) => m !== slug);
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
        user.friends = [];
        for (const seed of COMMUNITY_SEED) {
          const member = {
            id: String(nextId++),
            name: seed.name,
            email: `${seed.name.toLowerCase()}@buildgood.demo`,
            passwordHash: "seeded-demo-member",
            activeHabit: seed.habit,
            memorized: seed.memorized,
            friends: [],
          };
          users.set(member.id, member);
          byEmail.set(member.email, member);
          for (let i = 0; i < seed.streak; i++) {
            checkins.push({ userId: member.id, habit: seed.habit, date: todayStr(-i) });
          }
          for (let i = 0; i < seed.extra; i++) {
            checkins.push({ userId: member.id, habit: seed.habit, date: todayStr(-seed.streak - 2 - i) });
          }
          if (["Fatima", "Yusuf", "Maryam"].includes(seed.name)) user.friends.push(member.id);
        }
        for (const seed of POST_SEED) {
          const author = [...users.values()].find((u) => u.name === seed.name);
          posts.push({
            id: String(nextPostId++),
            userId: author.id,
            name: seed.name,
            text: seed.text,
            date: todayStr(),
            likes: seed.likes,
            likedBy: [],
          });
        }
      }
      return publicUser(user);
    },
    async leaderboard(meId) {
      const entries = [...users.values()].map((user) => ({
        user,
        checkins: checkins.filter((c) => c.userId === user.id),
      }));
      const me = users.get(meId);
      return { rows: leaderboardRows(entries, meId), friends: me ? me.friends || [] : [] };
    },
    async toggleFriend(meId, friendId) {
      const me = users.get(meId);
      if (!me || !users.get(friendId) || meId === friendId) return null;
      me.friends = me.friends || [];
      const i = me.friends.indexOf(friendId);
      if (i >= 0) me.friends.splice(i, 1);
      else me.friends.push(friendId);
      return me.friends;
    },
    async feed() {
      const activity = checkins
        .filter((c) => c.date === todayStr() || c.date === todayStr(-1))
        .map((c) => {
          const u = users.get(c.userId);
          return u ? { name: u.name, habit: c.habit, date: c.date } : null;
        })
        .filter(Boolean)
        .sort((a, b) => (a.date < b.date ? 1 : -1))
        .slice(0, 20);
      return { activity, posts: posts.slice().reverse() };
    },
    async createPost(meId, text) {
      const me = users.get(meId);
      if (!me) return null;
      const post = {
        id: String(nextPostId++),
        userId: meId,
        name: me.name,
        text,
        date: todayStr(),
        likes: 0,
        likedBy: [],
      };
      posts.push(post);
      return post;
    },
    async likePost(meId, postId) {
      const post = posts.find((p) => p.id === postId);
      if (!post) return null;
      if (!post.likedBy.includes(meId)) {
        post.likedBy.push(meId);
        post.likes += 1;
      }
      return post;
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
    friends: { type: [String], default: [] },
  });
  const postSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    name: { type: String, required: true },
    text: { type: String, required: true },
    date: { type: String, required: true },
    likes: { type: Number, default: 0 },
    likedBy: { type: [String], default: [] },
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
  const Post = mongoose.models.BuildgoodPost || mongoose.model("BuildgoodPost", postSchema);

  function toPublic(doc) {
    return {
      id: String(doc._id),
      name: doc.name,
      email: doc.email,
      activeHabit: doc.activeHabit || null,
      memorized: doc.memorized || [],
      friends: doc.friends || [],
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
    async removeMemorized(userId, slug) {
      const doc = await User.findByIdAndUpdate(
        userId,
        { $pull: { memorized: slug } },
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
    async leaderboard(meId) {
      const docs = await User.find({});
      const entries = [];
      for (const doc of docs) {
        entries.push({ user: toPublic(doc), checkins: await this.listCheckins(String(doc._id)) });
      }
      const me = docs.find((d) => String(d._id) === String(meId));
      return { rows: leaderboardRows(entries, meId), friends: me ? me.friends || [] : [] };
    },
    async toggleFriend(meId, friendId) {
      const me = await User.findById(meId);
      if (!me || String(meId) === String(friendId)) return null;
      const friends = me.friends || [];
      const i = friends.indexOf(friendId);
      if (i >= 0) friends.splice(i, 1);
      else friends.push(friendId);
      me.friends = friends;
      await me.save();
      return friends;
    },
    async feed() {
      const recent = await Checkin.find({ date: { $in: [todayStr(), todayStr(-1)] } }).sort({ date: -1 }).limit(20);
      const activity = [];
      for (const c of recent) {
        const u = await User.findById(c.userId);
        if (u) activity.push({ name: u.name, habit: c.habit, date: c.date });
      }
      const postDocs = await Post.find({}).sort({ _id: -1 }).limit(30);
      return {
        activity,
        posts: postDocs.map((p) => ({ id: String(p._id), userId: p.userId, name: p.name, text: p.text, date: p.date, likes: p.likes, likedBy: p.likedBy })),
      };
    },
    async createPost(meId, text) {
      const me = await User.findById(meId);
      if (!me) return null;
      const doc = await Post.create({ userId: String(meId), name: me.name, text, date: todayStr() });
      return { id: String(doc._id), userId: doc.userId, name: doc.name, text: doc.text, date: doc.date, likes: 0, likedBy: [] };
    },
    async likePost(meId, postId) {
      const doc = await Post.findById(postId);
      if (!doc) return null;
      if (!doc.likedBy.includes(String(meId))) {
        doc.likedBy.push(String(meId));
        doc.likes += 1;
        await doc.save();
      }
      return { id: String(doc._id), userId: doc.userId, name: doc.name, text: doc.text, date: doc.date, likes: doc.likes, likedBy: doc.likedBy };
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
