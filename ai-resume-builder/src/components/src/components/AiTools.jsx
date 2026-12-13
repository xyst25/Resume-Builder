import { useState } from "react";
import { api } from "../../../api";
import CountUp from "../../../reactbits/CountUp";

const list = (value) => (Array.isArray(value) ? value.map(String) : []);

export function SkillSuggestions({ resume, onAdd }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [found, setFound] = useState(null);

  const run = async () => {
    setBusy(true);
    setError("");
    try {
      const data = await api("/ai/suggest-skills", {
        method: "POST",
        body: {
          experienceText: resume.experience.map((e) => e.description).join("\n"),
          projectsText: resume.projects.map((p) => `${p.description} ${p.technologies}`).join("\n"),
        },
      });
      setFound(list(data.suggestions));
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  const have = new Set(resume.skills.map((s) => s.trim().toLowerCase()));
  const fresh = found?.filter((s) => !have.has(s.toLowerCase()));

  return (
    <div className="ai-block">
      <button type="button" className="ai-button" onClick={run} disabled={busy}>
        {busy ? "Thinking..." : "Suggest skills"}
      </button>
      {error && <p className="error" role="alert">{error}</p>}
      {fresh?.length === 0 && <p>No new skills found. Describe your experience or projects in more detail.</p>}
      {fresh?.map((skill) => (
        <button type="button" key={skill} className="chip" onClick={() => onAdd(skill)}>+ {skill}</button>
      ))}
    </div>
  );
}

export function ResumeCheck({ resume }) {
  const [job, setJob] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState(null);

  const run = async (path, body) => {
    setBusy(true);
    setError("");
    setReport(null);
    try {
      setReport(await api(path, { method: "POST", body }));
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  const score = report?.matchScore ?? report?.overallScore;

  return (
    <div className="editor-card">
      <h2>Check your resume</h2>
      <textarea
        rows="4"
        aria-label="Job description"
        placeholder="Paste a job description to compare against..."
        value={job}
        onChange={(e) => setJob(e.target.value)}
      />
      <div className="ai-block">
        <button type="button" className="ai-button" disabled={busy || !job.trim()}
          onClick={() => run("/ai/analyze-job", { resumeData: resume, jobDescription: job })}>
          Match this job
        </button>
        <button type="button" className="ai-button" disabled={busy}
          onClick={() => run("/ai/score-resume", { resumeData: resume })}>
          Score my resume
        </button>
      </div>
      {busy && <p>Analysing...</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {report && (
        <div className="suggestion">
          {Number.isFinite(Number(score)) && (
            <strong className="score">
              <small>Score </small>
              <CountUp to={Number(score)} duration={1.2} trigger="load" />
              <small>/100</small>
            </strong>
          )}
          {list(report.matchedKeywords).length > 0 && <p>Matched: {list(report.matchedKeywords).join(", ")}</p>}
          {list(report.missingKeywords).length > 0 && <p>Missing: {list(report.missingKeywords).join(", ")}</p>}
          <ul>{list(report.suggestions).map((s, i) => <li key={i}>{s}</li>)}</ul>
        </div>
      )}
    </div>
  );
}
