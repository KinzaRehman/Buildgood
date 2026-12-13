// Gamification: XP, levels, and badges computed from real progress.
// Check-in = 10 XP, memorized hadith = 25 XP. No extra storage needed.
export const XP_PER_CHECKIN = 10;
export const XP_PER_HADITH = 25;

const LEVELS = [
  { level: 1, title: "Seedling", xp: 0 },
  { level: 2, title: "Sprout", xp: 50 },
  { level: 3, title: "Growing", xp: 120 },
  { level: 4, title: "Rooted", xp: 220 },
  { level: 5, title: "Flourishing", xp: 350 },
  { level: 6, title: "Radiant", xp: 520 },
  { level: 7, title: "Exemplar", xp: 750 },
];

export function gameState(progress) {
  const totalCheckins = progress.totalCheckins || 0;
  const memorizedCount = (progress.memorized || []).length;
  const xp = totalCheckins * XP_PER_CHECKIN + memorizedCount * XP_PER_HADITH;

  let current = LEVELS[0];
  let next = null;
  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].xp) {
      current = LEVELS[i];
      next = LEVELS[i + 1] || null;
    }
  }
  const intoLevel = xp - current.xp;
  const levelSpan = next ? next.xp - current.xp : 1;
  const pct = next ? Math.min(100, Math.round((intoLevel / levelSpan) * 100)) : 100;

  const distinctHabits = new Set((progress.checkins || []).map((c) => c.habit)).size;
  const badges = [
    {
      id: "first-step",
      icon: "🌱",
      name: "First Step",
      desc: "First check-in",
      earned: totalCheckins >= 1,
    },
    {
      id: "on-fire",
      icon: "🔥",
      name: "On Fire",
      desc: "3-day streak",
      earned: progress.streak >= 3,
    },
    {
      id: "week-warrior",
      icon: "🏆",
      name: "Week Warrior",
      desc: "7-day streak",
      earned: progress.streak >= 7,
    },
    {
      id: "hadith-keeper",
      icon: "📖",
      name: "Hadith Keeper",
      desc: "Memorize 1 hadith",
      earned: memorizedCount >= 1,
    },
    {
      id: "hadith-scholar",
      icon: "🎓",
      name: "Hadith Scholar",
      desc: "Memorize 3 hadiths",
      earned: memorizedCount >= 3,
    },
    {
      id: "consistent",
      icon: "💪",
      name: "Consistent",
      desc: "10 total check-ins",
      earned: totalCheckins >= 10,
    },
    {
      id: "explorer",
      icon: "🧭",
      name: "Explorer",
      desc: "Check in on 3 habits",
      earned: distinctHabits >= 3,
    },
    {
      id: "nawawi-path",
      icon: "📚",
      name: "Nawawi Path",
      desc: "Memorize 10 Nawawi hadiths",
      earned: (progress.memorized || []).filter((m) => m.startsWith("nawawi-")).length >= 10,
    },
    {
      id: "all-seven",
      icon: "⭐",
      name: "Complete the Sunnah Set",
      desc: "Memorize all 7 hadiths",
      earned: memorizedCount >= 7,
    },
  ];

  const today = progress.last7 && progress.last7[progress.last7.length - 1];
  const quests = [
    {
      id: "checkin",
      label: "Do today's small step and check in",
      xp: XP_PER_CHECKIN,
      done: Boolean(today && today.done),
    },
    {
      id: "hadith",
      label: "Memorize your active habit's hadith",
      xp: XP_PER_HADITH,
      done: Boolean(
        progress.activeHabit && (progress.memorized || []).includes(progress.activeHabit)
      ),
    },
  ];

  return { xp, level: current, next, pct, intoLevel, levelSpan, badges, quests };
}
