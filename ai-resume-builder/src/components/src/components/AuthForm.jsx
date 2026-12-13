import { useState } from "react";
import { api } from "../../../api";
import Aurora from "../../../reactbits/Aurora";

const steps = ["Create your account", "Add your details", "Download your resume"];

function AuthForm({ onLogin, onBack }) {
  const [isNew, setIsNew] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reveal, setReveal] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body = Object.fromEntries(new FormData(e.target));
      onLogin(await api(`/auth/${isNew ? "register" : "login"}`, { method: "POST", body }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="auth-split">
      <aside className="auth-hero">
        <div className="aurora-back">
          <Aurora colorStops={["#635bff", "#22d3ee", "#a855f7"]} amplitude={1.2} />
        </div>
        <div className="auth-hero-content">
          <div className="logo">Resume<span>AI</span></div>
          <p>Three quick steps to a resume you are proud of.</p>
          <ol>
            {steps.map((step, i) => (
              <li key={step} className={i === (isNew ? 0 : 1) ? "active" : ""}>
                <b>{i + 1}</b>
                {step}
              </li>
            ))}
          </ol>
        </div>
      </aside>

      <main className="auth-side">
      <form className="auth-card" onSubmit={submit}>
        <h2>{isNew ? "Create your account" : "Log in"}</h2>
        {isNew && <input name="name" aria-label="Name" placeholder="Name" required />}
        <input name="email" type="email" aria-label="Email" placeholder="Email" required />
        <div className="password-field">
        <input
          name="password"
          type={reveal ? "text" : "password"}
          aria-label="Password"
          placeholder={isNew ? "Password (8+ characters)" : "Password"}
          minLength={isNew ? 8 : undefined}
          required
        />
        <button type="button" className="link-button" aria-pressed={reveal} onClick={() => setReveal(!reveal)}>
          {reveal ? "Hide" : "Show"}
        </button>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary-button" disabled={busy}>
          {busy ? "Please wait..." : isNew ? "Sign up" : "Log in"}
        </button>
        <button type="button" className="link-button" onClick={() => { setIsNew(!isNew); setError(""); }}>
          {isNew ? "I already have an account" : "Create an account"}
        </button>
        <button type="button" className="link-button" onClick={onBack}>Back to Home</button>
      </form>
      </main>
    </div>
  );
}

export default AuthForm;
