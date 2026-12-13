import { useEffect, useState } from "react";
import {
  getLeaderboard,
  toggleFriend,
  getFeed,
  createPost,
  likePost,
  getHabits,
} from "../lib/api";

const MEDALS = ["🥇", "🥈", "🥉"];

function levelTitle(xp) {
  const levels = [
    [750, "Exemplar"], [520, "Radiant"], [350, "Flourishing"],
    [220, "Rooted"], [120, "Growing"], [50, "Sprout"], [0, "Seedling"],
  ];
  const found = levels.find(([min]) => xp >= min);
  return found ? found[1] : "Seedling";
}

export default function Community({ user, onNeedAuth }) {
  const [tab, setTab] = useState("leaderboard");
  const [rows, setRows] = useState([]);
  const [friends, setFriends] = useState([]);
  const [feed, setFeed] = useState(null);
  const [habitNames, setHabitNames] = useState({});
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  function load() {
    getLeaderboard()
      .then((d) => {
        setRows(d.rows);
        setFriends(d.friends);
      })
      .catch((e) => setError(e.message));
    getFeed()
      .then(setFeed)
      .catch(() => {});
  }

  useEffect(() => {
    getHabits()
      .then((d) => {
        const map = {};
        d.habits.forEach((h) => (map[h.slug] = h.name));
        setHabitNames(map);
      })
      .catch(() => {});
    if (user) load();
  }, [user]);

  if (!user) {
    return (
      <div>
        <div className="detail-head">
          <span className="pill gold">Community</span>
          <h1>Grow together</h1>
          <p>
            See the leaderboard, follow friends, compare XP, and cheer each
            other on. Sign in to join in.
          </p>
        </div>
        <button className="btn green" onClick={onNeedAuth}>
          Sign in to see the community
        </button>
      </div>
    );
  }

  const me = rows.find((r) => r.isMe);
  const friendRows = rows.filter((r) => r.isMe || friends.includes(r.id));
  const shown = tab === "friends" ? friendRows : rows;
  const weekTotal = rows.reduce((sum, r) => sum + r.totalCheckins, 0);

  async function handleFriend(row) {
    setBusy(row.id);
    try {
      const d = await toggleFriend(row.id);
      setFriends(d.friends);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  }

  async function handlePost() {
    if (!draft.trim()) return;
    setBusy("post");
    try {
      await createPost(draft.trim());
      setDraft("");
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  }

  async function handleLike(post) {
    try {
      await likePost(post.id);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div>
      <div className="detail-head">
        <span className="pill gold">Community</span>
        <h1>Grow together</h1>
        <p>
          {me
            ? `You are #${me.rank} of ${rows.length} with ${me.xp} XP. `
            : ""}
          Together the community has {weekTotal} check-ins. One habit, small
          steps, better with friends.
        </p>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="tabs">
        {[
          ["leaderboard", "🏆 Leaderboard"],
          ["friends", "👥 Friends"],
          ["feed", "💬 Feed"],
        ].map(([id, label]) => (
          <button
            key={id}
            className={tab === id ? "tab active" : "tab"}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab !== "feed" && (
        <div className="board">
          {shown.map((r) => {
            const isFriend = friends.includes(r.id);
            const gap = me && !r.isMe ? r.xp - me.xp : 0;
            return (
              <div key={r.id} className={r.isMe ? "board-row me" : "board-row"}>
                <div className="board-rank">{MEDALS[r.rank - 1] || `#${r.rank}`}</div>
                <div className="board-main">
                  <div className="board-name">
                    {r.name}
                    {r.isMe ? " (you)" : ""} · {levelTitle(r.xp)}
                  </div>
                  <div className="muted">
                    🔥 {r.streak}-day streak · {r.totalCheckins} check-ins ·{" "}
                    {r.memorized} hadiths
                    {r.activeHabit && habitNames[r.activeHabit]
                      ? ` · ${habitNames[r.activeHabit]}`
                      : ""}
                    {gap > 0 ? ` · ${gap} XP ahead of you` : ""}
                    {gap < 0 ? ` · ${-gap} XP behind you` : ""}
                  </div>
                  <div className="xp-bar small">
                    <div
                      className="xp-fill"
                      style={{
                        width: `${rows[0] ? Math.round((r.xp / rows[0].xp) * 100) : 0}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="board-xp">{r.xp} XP</div>
                {!r.isMe && (
                  <button
                    className={isFriend ? "btn ghost small" : "btn green small"}
                    disabled={busy === r.id}
                    onClick={() => handleFriend(r)}
                  >
                    {isFriend ? "Following" : "Add friend"}
                  </button>
                )}
              </div>
            );
          })}
          {tab === "friends" && friendRows.length <= 1 && (
            <p className="muted">
              No friends yet. Add some from the leaderboard and compare XP here.
            </p>
          )}
        </div>
      )}

      {tab === "feed" && feed && (
        <div>
          <div className="card" style={{ marginBottom: 18 }}>
            <h3>Encourage the community</h3>
            <textarea
              className="post-box"
              rows={3}
              maxLength={280}
              placeholder="Share a small win or a kind word…"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button
              className="btn green"
              disabled={busy === "post" || !draft.trim()}
              onClick={handlePost}
            >
              Post
            </button>
          </div>

          {feed.posts.map((p) => (
            <article key={p.id} className="card" style={{ marginBottom: 12 }}>
              <span className="pill">{p.name}</span>
              <p style={{ margin: "10px 0" }}>{p.text}</p>
              <button className="btn ghost small" onClick={() => handleLike(p)}>
                🤲 {p.likes} · Ameen
              </button>
            </article>
          ))}

          <h2 className="section-title">Recent check-ins</h2>
          <div className="quests">
            {feed.activity.slice(0, 12).map((a, i) => (
              <div key={i} className="quest done">
                <span className="quest-check">✓</span>
                <span className="quest-label">
                  {a.name} checked in
                  {habitNames[a.habit] ? ` for ${habitNames[a.habit]}` : ""}
                </span>
                <span className="quest-xp">+10 XP</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
