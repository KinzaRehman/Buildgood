# Healthy Lifestyle Companion
https://buildgood.onrender.com 
**Live a healthy lifestyle based on the Sunnah. Pick one habit, take small steps, and memorize a hadith a day.**

A person picks **one** habit to work on — sleep, eating, movement, calm, smiling, patience, or cleanliness. Each habit comes with a short hadith to memorize and three tiny daily steps. Check in once a day, build a streak, XP levels, daily quests, and badges, and when the habit sticks, move on to the next one.

## Who it is for

Anyone who wants to live a little better, one small step at a time, guided by the Sunnah. It is made for ordinary days: a busy morning, a long commute, a tired evening. No streak-shaming, no noise, just one habit and one hadith.

## The 7 habits

| Habit | Hadith |
|---|---|
| Sleep & Waking Early | "The two rak'ahs before Fajr are better than the world and everything in it." — Sahih Muslim 725 |
| Eating in Moderation | "The son of Adam does not fill any vessel worse than his stomach..." — Jami` at-Tirmidhi 2380 |
| Movement & Strength | "The strong believer is better and more beloved to Allah than the weak believer, and in each there is good." — Sahih Muslim 2664 |
| Calm & Remembering Allah | "Keep your tongue moist with the remembrance of Allah." — Jami` at-Tirmidhi 3375 |
| Smiling & Kindness | "Your smile for your brother is charity." — Jami` at-Tirmidhi 1956 |
| Patience | "Patience is light." — Sahih Muslim 223 |
| Cleanliness | "Purity is half of faith." — Sahih Muslim 223 |

Hadith wordings are shown exactly as written here, with their source on every card. Please double-check wording against sunnah.com — the sources are given so anyone can verify them.

## Features

- Browse all 7 habits, each with its hadith and three small daily steps.
- Start one habit as your active habit.
- Daily check-in (one per habit per day) with a consecutive-day streak.
- Hadith practice card: hide the text to test yourself, reveal it, and mark it memorized.
- Dashboard: active habit, streak, total check-ins, hadiths memorized, and a 7-day view.
- Accounts with hashed passwords. Progress is per user.

## Demo login (for judges)

The app seeds a demo account with a little sample progress (a 3-day streak on Smiling & Kindness, and that hadith marked memorized), so you can see it working right away:

- Email: `demo@buildgood.demo`
- Password: `Demo1234!`

These are fictional demo credentials, not a real secret.

## Tech stack

- **Client:** React + Vite
- **Server:** Node.js + Express + Mongoose
- **Auth:** bcrypt password hashing, JWT in an httpOnly cookie
- **Database:** MongoDB when `MONGO_URI` is set. Without it, the app runs in **in-memory demo mode** (habits and the demo account are seeded, but progress resets when the server restarts).

## Run it locally

```bash
# install everything (root, server, client)
npm install
npm run build

# start both the server (port 5001) and the client (port 5173)
npm run dev
```

Then open http://localhost:5173.

Or run the two parts by hand:

```bash
npm --prefix server install
npm --prefix client install
npm --prefix client run build   # or `npm --prefix client run dev` for hot reload
node server/index.js            # serves the API on :5001 and the built client
```

To use a real database, copy `.env.example` to `.env` and set `MONGO_URI` to your MongoDB Atlas connection string.

## Deploy on Render (free tier)

1. Push this repo to GitHub.
2. In Render, create a **Web Service** from the repo (or use the included `render.yaml` Blueprint).
3. Build command: `npm run build`. Start command: `npm start`.
4. `JWT_SECRET` is generated for you by `render.yaml`. Leave `MONGO_URI` unset for demo mode, or add your Atlas URI in the dashboard for real persistence.

## Project structure

```
client/                 React + Vite frontend
  src/
    pages/              Home, HabitDetail, Dashboard, Auth
    lib/api.js          API client (fetch, cookies included)
server/                 Node + Express backend
  data/habits.js        The 7 habits (hadith text + source + steps)
  db/store.js           Data layer: MongoDB when MONGO_URI is set,
                        in-memory store otherwise
  routes/               auth + habit routes
  middleware/auth.js    JWT cookie auth
render.yaml             Render free-tier web service
```


After the seven habit hadiths, the app includes a 40 Hadith of Imam al-Nawawi library (42 hadiths, linked to 40hadithnawawi.com for full text and commentary) with memorization tracking, XP, and badges.


Community features: XP leaderboard with medals and levels, add friends and compare XP head to head, a friends-only board, and a community feed with encouragement posts, Ameen reactions, and recent check-ins.
