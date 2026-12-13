// Derives a rough completion percentage + checklist from resume_data.
// Kept intentionally simple and transparent (no magic/AI) since the
// frontend displays this as a literal checklist.
function calculateCompletion(resumeData = {}) {
  const filled = (list) =>
    Array.isArray(list) && list.some((item) => Object.values(item).some(Boolean));
  const checks = {
    personalInfo: Boolean(resumeData?.personal?.name && resumeData?.personal?.email),
    summary: Boolean(resumeData?.summary && resumeData.summary.trim().length > 20),
    education: filled(resumeData?.education),
    experience: filled(resumeData?.experience),
    projects: filled(resumeData?.projects),
    skills: Boolean(resumeData?.skills?.some?.((s) => s.trim())),
  };

  const total = Object.keys(checks).length;
  const completed = Object.values(checks).filter(Boolean).length;
  const percentage = Math.round((completed / total) * 100);

  return { percentage, checklist: checks };
}

module.exports = { calculateCompletion };
