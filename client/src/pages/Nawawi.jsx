import { useEffect, useState } from "react";
import { NAWAWI } from "../data/nawawi";
import { getProgress, markMemorized, unmarkMemorized } from "../lib/api";
import { XP_PER_HADITH } from "../lib/game";
import Confetti from "../components/Confetti";

export default function Nawawi({ user, onNeedAuth, onProgress }) {
  const [progress, setProgress] = useState(null);
  const [burst, setBurst] = useState(0);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");

  useEffect(() => {
    if (user) {
      getProgress()
        .then((d) => setProgress(d.progress))
        .catch(() => {});
    }
  }, [user]);

  const memorized = new Set(progress ? progress.memorized : []);
  const doneCount = NAWAWI.filter((h) => memorized.has(h.slug)).length;
  const next = NAWAWI.find((h) => !memorized.has(h.slug));

  async function handleMemorized(h) {
    if (!user) return onNeedAuth();
    setBusy(h.slug);
    try {
      await markMemorized(h.slug);
      const d = await getProgress();
      setProgress(d.progress);
      onProgress(d.progress);
      setBurst(Date.now());
      setNotice(
        `MashaAllah, Hadith ${h.n} memorized. +${XP_PER_HADITH} XP. ${doneCount + 1} of 42 done.`
      );
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy("");
    }
  }

  async function handleUnmemorized(h) {
    setBusy(h.slug);
    try {
      await unmarkMemorized(h.slug);
      const d = await getProgress();
      setProgress(d.progress);
      onProgress(d.progress);
      setNotice(`Hadith ${h.n} unmarked. Practice it a little more, then mark it again.`);
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy("");
    }
  }

  return (
    <div>
      <Confetti burst={burst} />
      <div className="detail-head">
        <span className="pill gold">Hadith library</span>
        <h1>The Forty Hadith of Imam al-Nawawi</h1>
        <p>
          After your seven habit hadiths, keep going. Imam al-Nawawi gathered
          42 short, comprehensive hadiths that cover the whole religion, made
          to be memorized one at a time. Read each one in full, practice it,
          then mark it memorized here for +{XP_PER_HADITH} XP.
        </p>
        <p className="muted">
          Full text and commentary for every hadith:{" "}
          <a href="https://40hadithnawawi.com/" target="_blank" rel="noreferrer">
            40hadithnawawi.com
          </a>
        </p>
      </div>

      <div className="level-card">
        <div className="level-top">
          <div>
            <div className="level-title">
              {doneCount} of 42 memorized
            </div>
            <div className="muted">
              {next
                ? `Next up: Hadith ${next.n}, ${next.title}`
                : "All 42 memorized. MashaAllah."}
            </div>
          </div>
          <div className="xp-badge">{doneCount * XP_PER_HADITH} XP</div>
        </div>
        <div className="xp-bar">
          <div
            className="xp-fill"
            style={{ width: `${Math.round((doneCount / 42) * 100)}%` }}
          />
        </div>
      </div>

      {notice && <div className="notice">{notice}</div>}

      <div className="grid">
        {NAWAWI.map((h) => {
          const done = memorized.has(h.slug);
          return (
            <article key={h.slug} className="card">
              <span className={done ? "pill gold" : "pill"}>
                {done ? "Memorized" : `Hadith ${h.n}`}
              </span>
              <h3>{h.title}</h3>
              <div className="row" style={{ marginTop: 10 }}>
                <a
                  className="btn ghost"
                  href={h.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{ textDecoration: "none" }}
                >
                  Read it
                </a>
                {!done ? (
                  <button
                    className="btn green"
                    disabled={busy === h.slug}
                    onClick={() => handleMemorized(h)}
                  >
                    I memorized it
                  </button>
                ) : (
                  <button
                    className="btn ghost"
                    disabled={busy === h.slug}
                    onClick={() => handleUnmemorized(h)}
                  >
                    Undo
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
