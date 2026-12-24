export interface CvAtsCheck {
  id: string;
  label: string;
  passed: boolean;
  tip: string;
}

export interface CvAtsResult {
  score: number;
  checks: CvAtsCheck[];
  matchedKeywords: string[];
  missingKeywords: string[];
}

export interface CvInput {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  skills: string;
  experience: string;
  education: string;
  targetKeywords?: string;
}

export function evaluateCvForAts(cv: CvInput): CvAtsResult {
  const skillsList = cv.skills
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const checks: CvAtsCheck[] = [
    {
      id: "contact",
      label: "Complete contact details (name, email, phone)",
      passed: Boolean(cv.fullName.trim() && /@/.test(cv.email) && cv.phone.trim().length >= 7),
      tip: "Include your full name, a professional email, and a reachable phone number.",
    },
    {
      id: "headline",
      label: "Clear role headline",
      passed: cv.headline.trim().length >= 4,
      tip: "Add a target role title (e.g., 'Full-Stack React & Node.js Developer').",
    },
    {
      id: "summary",
      label: "Professional summary",
      passed: cv.summary.trim().length >= 15,
      tip: "Write a short summary of your background and strengths.",
    },
    {
      id: "skills",
      label: "At least 3 skills listed",
      passed: skillsList.length >= 3,
      tip: "List 3+ skills separated by commas.",
    },
    {
      id: "experience",
      label: "Work experience included",
      passed: cv.experience.trim().length >= 20,
      tip: "Add your role, company, and what you worked on.",
    },
    {
      id: "education",
      label: "Education included",
      passed: cv.education.trim().length >= 5,
      tip: "Add your degree, school, or certification.",
    },
  ];

  const fullText = `${cv.headline} ${cv.summary} ${cv.skills} ${cv.experience} ${cv.education}`.toLowerCase();
  const targetTokens = (cv.targetKeywords || "")
    .split(/[,;\n]+/)
    .map((k) => k.trim())
    .filter(Boolean);

  const matchedKeywords = targetTokens.filter((k) => fullText.includes(k.toLowerCase()));
  const missingKeywords = targetTokens.filter((k) => !fullText.includes(k.toLowerCase()));

  const baseScore = Math.round((checks.filter((c) => c.passed).length / checks.length) * 100);
  const keywordPenalty =
    targetTokens.length > 0
      ? Math.round((missingKeywords.length / targetTokens.length) * 20)
      : 0;
  const score = Math.max(0, Math.min(100, baseScore - keywordPenalty));

  return { score, checks, matchedKeywords, missingKeywords };
}
