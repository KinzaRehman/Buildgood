import { useEffect, useState } from "react";
import { getMe, getProgress, logout } from "./lib/api";
import Home from "./pages/Home.jsx";
import HabitDetail from "./pages/HabitDetail.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Nawawi from "./pages/Nawawi.jsx";
import Community from "./pages/Community.jsx";
import Auth from "./pages/Auth.jsx";

export default function App() {
  const [user, setUser] = useState(null);
  const [checked, setChecked] = useState(false);
  const [view, setView] = useState({ page: "home" });
  const [progress, setProgress] = useState(null);

  useEffect(() => {
    getMe()
      .then((d) => {
        setUser(d.user);
        return getProgress();
      })
      .then((d) => setProgress(d.progress))
      .catch(() => {})
      .finally(() => setChecked(true));
  }, []);

  function goHome() {
    setView({ page: "home" });
    window.scrollTo(0, 0);
  }

  function openHabit(slug) {
    setView({ page: "habit", slug });
    window.scrollTo(0, 0);
  }

  function goDashboard() {
    if (!user) {
      setView({ page: "login" });
      return;
    }
    setView({ page: "dashboard" });
    window.scrollTo(0, 0);
  }

  async function handleLogout() {
    try {
      await logout();
    } catch (e) {
      // still clear local state
    }
    setUser(null);
    setProgress(null);
    goHome();
  }

  function handleAuthed(u) {
    setUser(u);
    getProgress()
      .then((d) => setProgress(d.progress))
      .catch(() => {});
    goDashboard();
  }

  if (!checked) {
    return (
      <div className="wrap">
        <p className="muted" style={{ marginTop: 40 }}>
          Loading…
        </p>
      </div>
    );
  }

  return (
    <div className="wrap">
      <nav className="nav">
        <button className="link brand" onClick={goHome}>
          Healthy Lifestyle <span>Companion</span>
        </button>
        <button className="link" onClick={goHome}>
          Habits
        </button>
        <button className="link" onClick={() => { setView({ page: "nawawi" }); window.scrollTo(0, 0); }}>
          40 Hadith
        </button>
        <button className="link" onClick={() => { setView({ page: "community" }); window.scrollTo(0, 0); }}>
          Community
        </button>
        <button className="link" onClick={goDashboard}>
          My dashboard
        </button>
        {user ? (
          <>
            <span className="hello">Hi, {user.name}</span>
            <button className="link" onClick={handleLogout}>
              Sign out
            </button>
          </>
        ) : (
          <>
            <button className="link" onClick={() => setView({ page: "login" })}>
              Sign in
            </button>
            <button className="link" onClick={() => setView({ page: "signup" })}>
              Create account
            </button>
          </>
        )}
      </nav>

      {view.page === "home" && (
        <Home
          user={user}
          progress={progress}
          onOpen={openHabit}
          onGoDashboard={goDashboard}
          onGoNawawi={() => { setView({ page: "nawawi" }); window.scrollTo(0, 0); }}
        />
      )}
      {view.page === "habit" && (
        <HabitDetail
          slug={view.slug}
          user={user}
          onNeedAuth={() => setView({ page: "login" })}
          onProgress={setProgress}
        />
      )}
      {view.page === "nawawi" && (
        <Nawawi user={user} onNeedAuth={() => setView({ page: "login" })} onProgress={setProgress} />
      )}
      {view.page === "community" && (
        <Community user={user} onNeedAuth={() => setView({ page: "login" })} />
      )}
      {view.page === "dashboard" && (
        <Dashboard user={user} onOpen={openHabit} onGoNawawi={() => { setView({ page: "nawawi" }); window.scrollTo(0, 0); }} />
      )}
      {(view.page === "login" || view.page === "signup") && (
        <Auth
          mode={view.page}
          onDone={handleAuthed}
          onSwitch={(m) => setView({ page: m })}
        />
      )}

      <footer className="footer">
        Healthy Lifestyle Companion — live a healthy life based on the Sunnah.
        One habit, small steps, one hadith at a time.
      </footer>
    </div>
  );
}
