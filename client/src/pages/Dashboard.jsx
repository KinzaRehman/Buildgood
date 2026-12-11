import { useEffect, useState } from "react";
import { getHabits, getProgress } from "../lib/api";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function dayLabel(dateStr) {
  const d = new Date(dateStr + "T00:00:00Z");
  return DAY_NAMES[d.getUTCDay()];
}

export default function Dashboard({ user, onOpen }) {
  const [habits, setHabits] = useState([]);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getHabits()
      .then((d) => setHabits(d.habits))
      .catch((e) => setError(e.message));
    getProgress()
      .then((d) => setProgress(d.progress))
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="error">{error}</div>;
  if (!progress) return <p className="muted">Loading…</p>;

  const activeHabit = habits.find((h) => h.slug === progress.activeHabit);

  return (
    <div>
      <div className="detail-head">
        <h1>Your dashboard</h1>
        <p>
          {user.name ? `Assalamu alaikum, ${user.name}. ` : ""}
          Small steps, kept up, change a life.
        </p>
      </div>

      <div className="stats">
        <div className="stat">
          <div className="big">{progress.streak}</div>
          <div className="cap">day streak</div>
        </div>
        <div className="stat">
          <div className="big green">{progress.totalCheckins}</div>
          <div className="cap">total check-ins</div>
        </div>
        <div className="stat">
          <div className="big">{progress.memorized.length}</div>
          <div className="cap">hadiths memorized</div>
        </div>
        <div className="stat">
          <div className="big green">7</div>
          <div className="cap">habits to explore</div>
        </div>
      </div>

      {activeHabit ? (
        <div className="card" style={{ marginBottom: 18 }}>
          <span className="pill">Your active habit</span>
          <h3>{activeHabit.name}</h3>
          <p className="tagline">{activeHabit.tagline}</p>
          <p className="hadith-preview">“{activeHabit.hadith}”</p>
          <button className="btn" onClick={() => onOpen(activeHabit.slug)}>
            Open it and check in
          </button>
        </div>
      ) : (
        <div className="notice">
          You have not picked a habit yet. Choose one from the home page and
          start today.
        </div>
      )}

      <h2 className="section-title">This week</h2>
      <p className="muted">Check-ins for your active habit, last 7 days.</p>
      <div className="week">
        {progress.last7.map((d) => (
          <div key={d.date} className={d.done ? "day done" : "day"}>
            {dayLabel(d.date)}
            <span className="mark">{d.done ? "✓" : "·"}</span>
            <span>{d.date.slice(5)}</span>
          </div>
        ))}
      </div>

      {progress.memorized.length > 0 && (
        <>
          <h2 className="section-title">Hadiths you have memorized</h2>
          <div className="grid">
            {progress.memorized.map((slug) => {
              const h = habits.find((x) => x.slug === slug);
              if (!h) return null;
              return (
                <article key={slug} className="card">
                  <span className="pill gold">Memorized</span>
                  <h3>{h.name}</h3>
                  <p className="hadith-preview">“{h.hadith}”</p>
                  <span className="muted">{h.hadithSource}</span>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
