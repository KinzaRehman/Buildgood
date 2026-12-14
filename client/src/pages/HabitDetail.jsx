import { useEffect, useState } from "react";
import {
  getHabit,
  setActiveHabit,
  checkin,
  markMemorized,
  unmarkMemorized,
  getProgress,
} from "../lib/api";
import Confetti from "../components/Confetti";
import { XP_PER_CHECKIN, XP_PER_HADITH } from "../lib/game";

export default function HabitDetail({ slug, user, onNeedAuth, onProgress }) {
  const [habit, setHabit] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [hidden, setHidden] = useState(false);
  const [progress, setProgress] = useState(null);
  const [busy, setBusy] = useState(false);
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    setHabit(null);
    setError("");
    setNotice("");
    setHidden(false);
    getHabit(slug)
      .then((d) => setHabit(d.habit))
      .catch((e) => setError(e.message));
    if (user) {
      getProgress()
        .then((d) => setProgress(d.progress))
        .catch(() => {});
    }
  }, [slug, user]);

  if (error) return <div className="error">{error}</div>;
  if (!habit) return <p className="muted">Loading…</p>;

  const isActive = user && progress && progress.activeHabit === slug;
  const memorized = user && progress && progress.memorized.includes(slug);
  const checkedToday =
    isActive &&
    progress &&
    progress.last7.length > 0 &&
    progress.last7[progress.last7.length - 1].done;

  async function handleStart() {
    if (!user) return onNeedAuth();
    setBusy(true);
    setError("");
    try {
      await setActiveHabit(slug);
      const d = await getProgress();
      setProgress(d.progress);
      onProgress(d.progress);
      setNotice("This is your active habit now. One small step a day.");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleCheckin() {
    setBusy(true);
    setError("");
    try {
      const d = await checkin(slug);
      setProgress(d.progress);
      onProgress(d.progress);
      if (!d.already) setBurst(Date.now());
      setNotice(
        d.already
          ? "You already checked in today. Nicely done, see you tomorrow."
          : `Checked in. +${XP_PER_CHECKIN} XP. Streak: ${d.progress.streak} day${d.progress.streak === 1 ? "" : "s"} 🔥`
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleUnmemorized() {
    setBusy(true);
    setError("");
    try {
      await unmarkMemorized(slug);
      const d = await getProgress();
      setProgress(d.progress);
      onProgress(d.progress);
      setNotice("No problem, unmarked. Practice it a little more, then mark it again.");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleMemorized() {
    setBusy(true);
    setError("");
    try {
      await markMemorized(slug);
      const d = await getProgress();
      setProgress(d.progress);
      onProgress(d.progress);
      setBurst(Date.now());
      setNotice(`MashaAllah, memorized. +${XP_PER_HADITH} XP. That hadith is yours now.`);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <Confetti burst={burst} />
      <div className="detail-head">
        <span className="pill">One habit at a time</span>
        <h1>{habit.name}</h1>
        <p>{habit.description}</p>
      </div>

      <div className="hadith-card">
        <div className="label">Hadith to memorize</div>
        <blockquote className={hidden ? "hidden-text" : ""}>
          “{habit.hadith}”
        </blockquote>
        <div className="source">— {habit.hadithSource}</div>
        <div className="row" style={{ marginTop: 14 }}>
          <button className="btn ghost" onClick={() => setHidden(!hidden)}>
            {hidden ? "Reveal it" : "Hide it and test yourself"}
          </button>
          {user && !memorized && (
            <button className="btn green" disabled={busy} onClick={handleMemorized}>
              I memorized it
            </button>
          )}
          {user && memorized && (
            <>
              <span className="pill gold">Hadith memorized</span>
              <button className="btn ghost" disabled={busy} onClick={handleUnmemorized}>
                Undo
              </button>
            </>
          )}
        </div>
      </div>

      <h2 className="section-title">Three small steps</h2>
      <ol className="steps">
        {habit.steps.map((step, i) => (
          <li key={i}>
            <span className="num">{i + 1}</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>

      {notice && <div className="notice">{notice}</div>}
      {error && <div className="error">{error}</div>}

      <div className="row">
        {!user && (
          <button className="btn" onClick={onNeedAuth}>
            Sign in to start this habit
          </button>
        )}
        {user && !isActive && (
          <button className="btn" disabled={busy} onClick={handleStart}>
            Start this habit
          </button>
        )}
        {user && isActive && (
          <>
            <button className="btn green" disabled={busy || checkedToday} onClick={handleCheckin}>
              {checkedToday ? "Checked in today" : "I did my step today"}
            </button>
            <span className="muted">
              Current streak: {progress ? progress.streak : 0} day
              {progress && progress.streak === 1 ? "" : "s"}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
