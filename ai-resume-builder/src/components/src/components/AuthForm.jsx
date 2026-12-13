import { useState } from "react";
import { api } from "../../../api";

function AuthForm({ onLogin, onBack }) {
  const [isNew, setIsNew] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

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
    <div className="auth-page">
      <form className="editor-card auth-card" onSubmit={submit}>
        <h2>{isNew ? "Create your account" : "Log in"}</h2>
        {isNew && <input name="name" aria-label="Name" placeholder="Name" required />}
        <input name="email" type="email" aria-label="Email" placeholder="Email" required />
        <input
          name="password"
          type="password"
          aria-label="Password"
          placeholder={isNew ? "Password (8+ characters)" : "Password"}
          minLength={isNew ? 8 : undefined}
          required
        />
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary-button" disabled={busy}>
          {busy ? "Please wait..." : isNew ? "Sign up" : "Log in"}
        </button>
        <button type="button" className="link-button" onClick={() => { setIsNew(!isNew); setError(""); }}>
          {isNew ? "I already have an account" : "Create an account"}
        </button>
        <button type="button" className="link-button" onClick={onBack}>Back to Home</button>
      </form>
    </div>
  );
}

export default AuthForm;
