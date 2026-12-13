import { useEffect, useState } from "react";
import { getHabits } from "../lib/api";

export default function Home({ user, progress, onOpen, onGoDashboard, onGoNawawi }) {
  const [habits, setHabits] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getHabits()
      .then((d) => setHabits(d.habits))
      .catch((e) => setError(e.message));
  }, []);

  const active = progress && progress.activeHabit;
  const activeHabit = active ? habits.find((h) => h.slug === active) : null;

  return (
    <div>
      <section className="hero">
        <div className="rule" />
        <h1>Live well, the way the Prophet lived.</h1>
        <p>
          Pick one habit. Take one small step a day. Memorize one hadith at a
          time. Small steps, kept up, change a life.
        </p>
        {user && activeHabit ? (
          <div className="notice">
            You are working on <strong>{activeHabit.name}</strong> —{" "}
            {progress.streak}-day streak. Keep going.
            <div style={{ marginTop: 10 }}>
              <button className="btn green" onClick={onGoDashboard}>
                See my dashboard
              </button>
            </div>
          </div>
        ) : (
          <p className="muted">
            Seven habits, drawn from the Sunnah. Choose one to start with.
          </p>
        )}
      </section>

      {error && <div className="error">{error}</div>}

      <div className="grid">
        {habits.map((h) => (
          <article key={h.slug} className="card habit-card" onClick={() => onOpen(h.slug)}>
            {user && progress && progress.activeHabit === h.slug && (
              <span className="pill">Your active habit</span>
            )}
            {user && progress && progress.memorized.includes(h.slug) && (
              <span className="pill gold">Hadith memorized</span>
            )}
            <h3>{h.name}</h3>
            <p className="tagline">{h.tagline}</p>
            <p className="hadith-preview">“{h.hadith}”</p>
            <span className="muted">{h.hadithSource}</span>
          </article>
        ))}
      </div>

      <div className="level-card" style={{ marginTop: 26 }}>
        <div className="level-top">
          <div>
            <div className="level-title">Then keep going: the 40 Hadith of Imam al-Nawawi</div>
            <div className="muted">
              42 short hadiths that cover the whole religion, one at a time,
              +25 XP each. {user && progress
                ? `${progress.memorized.filter((m) => m.startsWith("nawawi-")).length} of 42 memorized so far.`
                : ""}
            </div>
          </div>
          <button className="btn green" onClick={onGoNawawi}>
            Open the library
          </button>
        </div>
      </div>
    </div>
  );
}
