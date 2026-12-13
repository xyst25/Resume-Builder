import { useState } from "react";
import { Sparkles } from "lucide-react";
import { api } from "../../../api";

// Shows the AI text as a suggestion; the user's own text changes only on "Use this".
function AiButton({ label = "Improve with AI", source, path, body, onApply }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [suggestion, setSuggestion] = useState(null);

  const run = async () => {
    setBusy(true);
    setError("");
    setSuggestion(null);
    try {
      const { result } = await api(path, { method: "POST", body });
      setSuggestion({ source, result });
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  return (
    <div className="ai-block">
      <button type="button" className="ai-button" onClick={run} disabled={busy}>
        <Sparkles size={15} />
        {busy ? "Thinking..." : label}
      </button>
      {error && <p className="error" role="alert">{error}</p>}
      {/* Hidden if the text changed since the request, so it can't overwrite newer edits. */}
      {suggestion?.source === source && (
        <div className="suggestion">
          <p>{suggestion.result}</p>
          <button type="button" className="add-button" onClick={() => { onApply(suggestion.result); setSuggestion(null); }}>
            Use this
          </button>
          <button type="button" className="ai-button" onClick={() => setSuggestion(null)}>Discard</button>
        </div>
      )}
    </div>
  );
}

export default AiButton;
