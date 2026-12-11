import { useState } from "react";
import { login, signup } from "../lib/api";

export default function Auth({ mode, onDone, onSwitch }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const isSignup = mode === "signup";

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = isSignup
        ? await signup(name, email, password)
        : await login(email, password);
      onDone(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function fillDemo() {
    setEmail("demo@buildgood.demo");
    setPassword("Demo1234!");
  }

  return (
    <div className="form">
      <h1>{isSignup ? "Create your account" : "Welcome back"}</h1>
      <p>
        {isSignup
          ? "Your progress saves to your account, one habit at a time."
          : "Sign in to see your habit, your streak, and your memorized hadiths."}
      </p>
      <form onSubmit={submit}>
        {isSignup && (
          <>
            <label htmlFor="name">Your name</label>
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          </>
        )}
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 6 characters"
        />
        {error && <div className="error">{error}</div>}
        <button className="btn" type="submit" disabled={busy} style={{ width: "100%" }}>
          {busy ? "Please wait…" : isSignup ? "Create account" : "Sign in"}
        </button>
      </form>
      <p style={{ marginTop: 14, fontSize: 14 }}>
        {isSignup ? (
          <>
            Already have an account?{" "}
            <a href="#" onClick={(e) => { e.preventDefault(); onSwitch("login"); }}>
              Sign in
            </a>
          </>
        ) : (
          <>
            New here?{" "}
            <a href="#" onClick={(e) => { e.preventDefault(); onSwitch("signup"); }}>
              Create an account
            </a>
          </>
        )}
      </p>
      {!isSignup && (
        <div className="demo-box">
          Just looking around? Use the demo account:
          <br />
          Email: <code>demo@buildgood.demo</code>
          <br />
          Password: <code>Demo1234!</code>
          <br />
          <button className="btn ghost" type="button" onClick={fillDemo} style={{ marginTop: 8 }}>
            Fill demo login
          </button>
        </div>
      )}
    </div>
  );
}
