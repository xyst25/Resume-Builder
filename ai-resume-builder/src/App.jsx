import { useEffect, useState } from "react";
import LandingPage from "./components/src/components/LandingPage";
import ResumeEditor from "./components/src/components/ResumeEditor";
import ResumePreview from "./components/src/components/ResumePreview";
import TemplateSelector from "./components/src/components/TemplateSelector";
import AuthForm from "./components/src/components/AuthForm";
import { api } from "./api";

const blankResume = {
  personal: { name: "", title: "", email: "", phone: "", location: "", linkedin: "", github: "" },
  summary: "",
  education: [{ institution: "", degree: "", start: "", end: "", grade: "" }],
  experience: [{ company: "", position: "", start: "", end: "", description: "" }],
  projects: [{ name: "", description: "", technologies: "", link: "" }],
  skills: [],
};

const snapshot = (resume, template) => JSON.stringify({ resume, template });

function App() {
  const [page, setPage] = useState("home");
  const [template, setTemplate] = useState("classic");
  const [resume, setResume] = useState(blankResume);
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [owner, setOwner] = useState(null);
  const [resumeId, setResumeId] = useState(null);
  const [saved, setSaved] = useState(() => snapshot(blankResume, "classic"));
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  const dirty = snapshot(resume, template) !== saved;

  const updateResume = (section, field, value) => {
    setResume((currentResume) => ({
      ...currentResume,
      [section]: { ...currentResume[section], [field]: value },
    }));
  };

  useEffect(() => {
    // Keeps what is on screen, so logging in again does not lose edits.
    const expire = () => {
      localStorage.removeItem("token");
      setToken(null);
    };
    window.addEventListener("session-expired", expire);
    return () => window.removeEventListener("session-expired", expire);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // The editor stays hidden until this succeeds, so a failed load can't overwrite saved work.
  useEffect(() => {
    if (!token || loaded) return;
    let cancelled = false;
    Promise.all([api("/auth/me"), api("/resumes")])
      .then(([{ user }, { resumes }]) => {
        if (cancelled) return;
        const found = resumes[0];
        if (found) {
          const data = found.resumeData;
          const next = { ...blankResume, ...data, personal: { ...blankResume.personal, ...data.personal } };
          setResume(next);
          setTemplate(found.template);
          setResumeId(found.id);
          setSaved(snapshot(next, found.template));
        }
        setOwner(user.id);
        setError("");
        setLoaded(true);
      })
      .catch((err) => !cancelled && setError(err.message));
    return () => { cancelled = true; };
  }, [token, loaded, attempt]);

  const login = ({ token: newToken, user }) => {
    // A different person on the same tab must not see the previous resume.
    if (owner && owner !== user.id) {
      setResume(blankResume);
      setTemplate("classic");
      setResumeId(null);
      setSaved(snapshot(blankResume, "classic"));
      setLoaded(false);
    }
    localStorage.setItem("token", newToken);
    setError("");
    setToken(newToken);
  };

  const save = async () => {
    const sent = snapshot(resume, template);
    setSaving(true);
    setError("");
    try {
      const data = await api(resumeId ? `/resumes/${resumeId}` : "/resumes", {
        method: resumeId ? "PUT" : "POST",
        body: { title: resume.personal.name || "My Resume", template, resumeData: resume },
      });
      setResumeId(data.resume.id);
      setSaved(sent);
    } catch (err) {
      setError(err.message);
    }
    setSaving(false);
  };

  const logout = () => {
    if (dirty && !window.confirm("You have unsaved changes. Log out anyway?")) return;
    setSaved(snapshot(resume, template));
    localStorage.removeItem("token");
    // Reload clears all resume data from memory.
    setTimeout(() => window.location.reload());
  };

  if (page === "home") {
    return <LandingPage onStart={() => setPage("builder")} />;
  }

  if (!token) {
    return <AuthForm onLogin={login} onBack={() => setPage("home")} />;
  }

  if (!loaded) {
    return (
      <div className="auth-page">
        {error ? (
          <div className="editor-card auth-card">
            <p className="error" role="alert">{error}</p>
            <button className="primary-button" onClick={() => { setError(""); setAttempt(attempt + 1); }}>Try again</button>
            <button className="link-button" onClick={logout}>Log out</button>
          </div>
        ) : (
          <p>Loading your resume...</p>
        )}
      </div>
    );
  }

  return (
    <div className="builder-page">
      <header className="builder-header">
        <h2>AI Resume Builder</h2>
        <div className="header-actions">
          {error && <span className="error" role="alert">{error}</span>}
          <button type="button" onClick={save} disabled={saving || !dirty}>
            {saving ? "Saving..." : dirty ? "Save" : "Saved"}
          </button>
          <button type="button" onClick={() => window.print()}>Download PDF</button>
          <button type="button" onClick={() => setPage("home")}>Home</button>
          <button type="button" onClick={logout}>Log out</button>
        </div>
      </header>

      <div className="builder-layout">
        <div className="editor-section">
          <ResumeEditor resume={resume} updateResume={updateResume} setResume={setResume} />
          <TemplateSelector template={template} setTemplate={setTemplate} />
        </div>

        <div className="preview-section">
          <ResumePreview resume={resume} template={template} />
        </div>
      </div>
    </div>
  );
}

export default App;
