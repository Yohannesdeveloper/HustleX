import React, { useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { CheckCircle2, Circle, ImagePlus, Plus, Printer, Trash2 } from "lucide-react";
import { useAppSelector } from "../store/hooks";
import SEO from "../components/SEO";
import { evaluateCvForAts, type CvInput } from "../utils/cvAts";
import { trackEvent } from "../utils/analytics";

interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  period: string;
  details: string;
}

interface EducationEntry {
  id: string;
  degree: string;
  school: string;
  year: string;
  cgpa: string;
}

interface ExtendedCvInput extends CvInput {
  website: string;
}

function isHeadingLine(line: string): boolean {
  return /[—–|]|\(\s*\d{4}/.test(line) && line.length <= 120;
}

function renderFormattedLines(text: string, highlightHeadings = false) {
  const lines = text.split(/\r?\n/);
  const elements: React.ReactNode[] = [];
  let bullets: string[] = [];

  const flushBullets = (keyPrefix: string) => {
    if (bullets.length === 0) return;
    elements.push(
      <ul key={`${keyPrefix}-ul`} className="list-disc pl-5 space-y-1 text-[12.5px] leading-relaxed text-slate-700 my-1.5 break-words [overflow-wrap:anywhere]">
        {bullets.map((b, i) => (
          <li key={i} className="break-words [overflow-wrap:anywhere]">{b}</li>
        ))}
      </ul>
    );
    bullets = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushBullets(`empty-${idx}`);
      return;
    }
    const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
    if (bulletMatch) {
      bullets.push(bulletMatch[1]);
    } else {
      flushBullets(`p-${idx}`);
      const isTitle = highlightHeadings && isHeadingLine(line);
      elements.push(
        <p
          key={`p-${idx}`}
          className={
            isTitle
              ? "font-sans text-[13px] font-bold text-slate-900 mt-3 first:mt-0 break-words [overflow-wrap:anywhere]"
              : "text-[12.5px] leading-relaxed text-slate-700 mt-1.5 first:mt-0 break-words [overflow-wrap:anywhere]"
          }
        >
          {line}
        </p>
      );
    }
  });

  flushBullets("end");
  return elements;
}

const FreeCvBuilder: React.FC = () => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [printError, setPrintError] = useState<string>("");
  const [photoUrl, setPhotoUrl] = useState<string>("");
  const [cv, setCv] = useState<ExtendedCvInput>({
    fullName: "",
    headline: "",
    email: "",
    phone: "",
    location: "Addis Ababa, Ethiopia",
    website: "",
    summary: "",
    skills: "",
    experience: "",
    education: "",
  });

  const [experiences, setExperiences] = useState<ExperienceEntry[]>([
    { id: "exp-1", role: "", company: "", period: "", details: "" },
  ]);
  const [educations, setEducations] = useState<EducationEntry[]>([
    { id: "edu-1", degree: "", school: "", year: "", cgpa: "" },
  ]);

  const combinedExperience = useMemo(() => {
    return experiences
      .map((item) => {
        const headerParts = [item.role.trim(), item.company.trim()].filter(Boolean).join(" — ");
        const header = item.period.trim()
          ? headerParts
            ? `${headerParts} (${item.period.trim()})`
            : item.period.trim()
          : headerParts;
        return [header, item.details.trim()].filter(Boolean).join("\n");
      })
      .filter(Boolean)
      .join("\n\n");
  }, [experiences]);

  const combinedEducation = useMemo(() => {
    return educations
      .map((item) => {
        const main = [item.degree.trim(), item.school.trim()].filter(Boolean).join(" — ");
        const withYear = item.year.trim() ? (main ? `${main} (${item.year.trim()})` : item.year.trim()) : main;
        if (!item.cgpa.trim()) return withYear;
        const cgpaText = `CGPA: ${item.cgpa.trim()}`;
        return withYear ? `${withYear} | ${cgpaText}` : cgpaText;
      })
      .filter(Boolean)
      .join("\n");
  }, [educations]);

  const effectiveCv = useMemo<ExtendedCvInput>(
    () => ({
      ...cv,
      experience: combinedExperience,
      education: combinedEducation,
    }),
    [cv, combinedExperience, combinedEducation]
  );

  const ats = useMemo(() => evaluateCvForAts(effectiveCv), [effectiveCv]);

  const updateField = (field: keyof ExtendedCvInput, value: string) => {
    if (printError) setPrintError("");
    setCv((prev) => ({ ...prev, [field]: value }));
  };

  const addExperience = () => {
    setExperiences((prev) => [
      ...prev,
      { id: `exp-${Date.now()}`, role: "", company: "", period: "", details: "" },
    ]);
  };

  const updateExperience = (id: string, field: keyof Omit<ExperienceEntry, "id">, value: string) => {
    if (printError) setPrintError("");
    setExperiences((prev) => prev.map((e) => (e.id === id ? { ...e, [field]: value } : e)));
  };

  const removeExperience = (id: string) => {
    setExperiences((prev) => (prev.length > 1 ? prev.filter((e) => e.id !== id) : prev));
  };

  const addEducation = () => {
    setEducations((prev) => [
      ...prev,
      { id: `edu-${Date.now()}`, degree: "", school: "", year: "", cgpa: "" },
    ]);
  };

  const updateEducation = (id: string, field: keyof Omit<EducationEntry, "id">, value: string) => {
    if (printError) setPrintError("");
    setEducations((prev) => prev.map((ed) => (ed.id === id ? { ...ed, [field]: value } : ed)));
  };

  const removeEducation = (id: string) => {
    setEducations((prev) => (prev.length > 1 ? prev.filter((ed) => ed.id !== id) : prev));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setPrintError("Please choose a photo smaller than 5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoUrl(reader.result);
        setPrintError("");
      }
    };
    reader.readAsDataURL(file);
  };

  const parsedSkills = useMemo(
    () =>
      cv.skills
        .split(/[,;\n]+/)
        .map((s) => s.trim())
        .filter(Boolean),
    [cv.skills]
  );

  const hasPrintableContent = Boolean(
    effectiveCv.fullName.trim() ||
      effectiveCv.headline.trim() ||
      effectiveCv.summary.trim() ||
      parsedSkills.length > 0 ||
      effectiveCv.experience.trim() ||
      effectiveCv.education.trim()
  );

  const contactItems = [cv.email.trim(), cv.phone.trim(), cv.location.trim(), cv.website.trim()].filter(Boolean);

  const handlePrintPdf = () => {
    if (!hasPrintableContent) {
      setPrintError("Please fill in your name or CV details before exporting.");
      return;
    }

    setPrintError("");
    trackEvent("tool_calculate", { tool: "free_cv_builder", action: "export_pdf", ats_score: ats.score });
    window.print();
  };

  const canonicalUrl = "https://hustlexet.com/free-cv-builder";
  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "Free CV Builder",
      url: canonicalUrl,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      offers: { "@type": "Offer", price: "0", priceCurrency: "ETB" },
    },
  ];

  const inputClass = `w-full px-3.5 py-2.5 rounded-xl border text-sm transition-colors ${
    darkMode
      ? "bg-slate-900/90 border-white/15 text-white placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
      : "bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-cyan-600 focus:outline-none"
  }`;

  return (
    <main className={`min-h-screen pt-28 pb-20 px-4 sm:px-6 ${darkMode ? "bg-black text-white" : "bg-slate-50 text-slate-900"}`}>
      <SEO
        title="Free CV Builder & PDF Export | HustleX"
        description="Build a clean CV for jobs in Ethiopia and save it as a PDF right in your browser."
        keywords={["free cv builder ethiopia", "resume builder addis ababa"]}
        canonical={canonicalUrl}
        structuredData={schemas}
      />

      <style>{`
        .cv-dark-form input:-webkit-autofill,
        .cv-dark-form input:-webkit-autofill:hover,
        .cv-dark-form input:-webkit-autofill:focus,
        .cv-dark-form textarea:-webkit-autofill {
          -webkit-box-shadow: 0 0 0 1000px #0f172a inset !important;
          -webkit-text-fill-color: #ffffff !important;
          caret-color: #ffffff !important;
          transition: background-color 5000s ease-in-out 0s;
        }
        @page {
          size: A4;
          margin: 0;
        }
        #cv-print-portal {
          display: none;
        }
        @media print {
          html, body {
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            color: #0f172a !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body > *:not(#cv-print-portal) {
            display: none !important;
          }
          #cv-print-portal {
            display: block !important;
            position: static !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            color: #1e293b !important;
          }
        }
      `}</style>

      <div className="max-w-5xl mx-auto">
        <nav aria-label="Breadcrumb" className="no-print text-sm mb-4 text-slate-500">
          <Link to="/" className="hover:text-cyan-500">Home</Link>
          <span className="mx-2">/</span>
          <span>Free CV Builder</span>
        </nav>

        <div className="no-print mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold mb-2">Free CV Builder</h1>
            <p className={`text-sm sm:text-base ${darkMode ? "text-slate-300" : "text-slate-600"}`}>
              Enter your details, add an optional photo, and export a formal A4 PDF. Everything stays on your device.
            </p>
            {printError && <p className="text-sm text-rose-400 mt-2">{printError}</p>}
          </div>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm shrink-0"
          >
            <Printer className="w-4 h-4" />
            Save as PDF
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section
            style={{ colorScheme: darkMode ? "dark" : "light" }}
            className={`no-print lg:col-span-6 p-6 rounded-2xl border space-y-4 ${darkMode ? "cv-dark-form bg-white/[0.03] border-white/10" : "bg-white border-slate-200"}`}
          >
            <div className="flex items-center gap-4 pb-2 border-b border-white/10">
              <div className="w-16 h-20 rounded-lg border border-dashed border-slate-500/50 overflow-hidden flex items-center justify-center bg-slate-900/30 shrink-0">
                {photoUrl ? (
                  <img src={photoUrl} alt="CV Portrait" className="w-full h-full object-cover" />
                ) : (
                  <ImagePlus className="w-5 h-5 text-slate-400" />
                )}
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-semibold">Profile Photo (Optional)</p>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg border border-cyan-500/40 text-xs font-semibold text-cyan-400 hover:bg-cyan-500/10"
                  >
                    {photoUrl ? "Change Photo" : "Upload Photo"}
                  </button>
                  {photoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoUrl("");
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-rose-400 hover:bg-rose-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="cv-name" className="block text-xs font-semibold mb-1">Full Name</label>
                <input id="cv-name" type="text" value={cv.fullName} onChange={(e) => updateField("fullName", e.target.value)} placeholder="Full name" className={inputClass} />
              </div>
              <div>
                <label htmlFor="cv-headline" className="block text-xs font-semibold mb-1">Headline / Job Title</label>
                <input id="cv-headline" type="text" value={cv.headline} onChange={(e) => updateField("headline", e.target.value)} placeholder="Job title" className={inputClass} />
              </div>
              <div>
                <label htmlFor="cv-email" className="block text-xs font-semibold mb-1">Email</label>
                <input id="cv-email" type="email" value={cv.email} onChange={(e) => updateField("email", e.target.value)} placeholder="you@example.com" className={inputClass} />
              </div>
              <div>
                <label htmlFor="cv-phone" className="block text-xs font-semibold mb-1">Phone</label>
                <input id="cv-phone" type="tel" value={cv.phone} onChange={(e) => updateField("phone", e.target.value)} placeholder="+251..." className={inputClass} />
              </div>
              <div>
                <label htmlFor="cv-location" className="block text-xs font-semibold mb-1">City</label>
                <input id="cv-location" type="text" value={cv.location} onChange={(e) => updateField("location", e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor="cv-website" className="block text-xs font-semibold mb-1">Website / LinkedIn (Optional)</label>
                <input id="cv-website" type="text" value={cv.website} onChange={(e) => updateField("website", e.target.value)} placeholder="Website or LinkedIn" className={inputClass} />
              </div>
            </div>
            <div>
              <label htmlFor="cv-summary" className="block text-xs font-semibold mb-1">Professional Summary</label>
              <textarea id="cv-summary" rows={3} value={cv.summary} onChange={(e) => updateField("summary", e.target.value)} placeholder="Short summary..." className={inputClass} />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="cv-skills" className="block text-xs font-semibold">Skills (comma separated)</label>
                <span className={`text-[11px] ${parsedSkills.length >= 3 ? "text-emerald-400" : "text-slate-400"}`}>
                  {parsedSkills.length}/3+ skills
                </span>
              </div>
              <input id="cv-skills" type="text" value={cv.skills} onChange={(e) => updateField("skills", e.target.value)} placeholder="React, Excel, SQL..." className={inputClass} />
            </div>
            <div className="space-y-3 pt-2 border-t border-white/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Work Experience</span>
                <button
                  type="button"
                  onClick={addExperience}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-xs font-semibold text-cyan-400 hover:bg-cyan-500/20"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Experience
                </button>
              </div>
              {experiences.map((exp, index) => (
                <div
                  key={exp.id}
                  className={`p-3.5 rounded-xl border space-y-2.5 ${darkMode ? "bg-white/[0.02] border-white/10" : "bg-slate-50/70 border-slate-200"}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Experience #{index + 1}
                    </span>
                    {experiences.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeExperience(exp.id)}
                        className="inline-flex items-center gap-1 text-[11px] text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="w-3 h-3" />
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={exp.role}
                      onChange={(e) => updateExperience(exp.id, "role", e.target.value)}
                      placeholder="Job title"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) => updateExperience(exp.id, "company", e.target.value)}
                      placeholder="Company"
                      className={inputClass}
                    />
                  </div>
                  <input
                    type="text"
                    value={exp.period}
                    onChange={(e) => updateExperience(exp.id, "period", e.target.value)}
                    placeholder="2022 – Present"
                    className={inputClass}
                  />
                  <textarea
                    rows={3}
                    value={exp.details}
                    onChange={(e) => updateExperience(exp.id, "details", e.target.value)}
                    placeholder="- Key tasks and results..."
                    className={inputClass}
                  />
                </div>
              ))}
              <p className="text-[11px] text-slate-400">Use - for bullets.</p>
            </div>

            <div className="space-y-3 pt-2 border-t border-white/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Education &amp; Qualifications</span>
                <button
                  type="button"
                  onClick={addEducation}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-xs font-semibold text-cyan-400 hover:bg-cyan-500/20"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Education
                </button>
              </div>
              {educations.map((edu, index) => (
                <div
                  key={edu.id}
                  className={`p-3.5 rounded-xl border space-y-2.5 ${darkMode ? "bg-white/[0.02] border-white/10" : "bg-slate-50/70 border-slate-200"}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Education #{index + 1}
                    </span>
                    {educations.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeEducation(edu.id)}
                        className="inline-flex items-center gap-1 text-[11px] text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="w-3 h-3" />
                        Remove
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) => updateEducation(edu.id, "degree", e.target.value)}
                    placeholder="Degree or certificate"
                    className={inputClass}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={edu.school}
                      onChange={(e) => updateEducation(edu.id, "school", e.target.value)}
                      placeholder="School or university"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={edu.year}
                      onChange={(e) => updateEducation(edu.id, "year", e.target.value)}
                      placeholder="2021 – 2025"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={edu.cgpa}
                      onChange={(e) => updateEducation(edu.id, "cgpa", e.target.value)}
                      placeholder="CGPA (optional)"
                      className={inputClass}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="lg:col-span-6 min-w-0 space-y-5">
            <div className={`no-print p-4 rounded-2xl border space-y-2.5 ${darkMode ? "bg-white/[0.03] border-white/10" : "bg-white border-slate-200"}`}>
              <div className="text-sm font-semibold">CV Readiness: <span className="text-cyan-500">{ats.score}%</span></div>
              <div className="flex flex-wrap gap-2.5 text-xs">
                {ats.checks.map((c) => (
                  <span
                    key={c.id}
                    title={c.tip}
                    className={`inline-flex items-center gap-1 ${c.passed ? "text-emerald-400" : "text-slate-400"}`}
                  >
                    {c.passed ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Circle className="w-3.5 h-3.5" />}
                    {c.id === "skills" && !c.passed ? `skills (${parsedSkills.length}/3)` : c.id}
                  </span>
                ))}
              </div>
              {ats.score < 100 && (
                <p className="text-[11px] text-slate-400">
                  Next: {ats.checks.find((c) => !c.passed)?.tip}
                </p>
              )}
            </div>

            <article
              id="cv-printable-sheet"
              className="w-full overflow-hidden break-words [overflow-wrap:anywhere] rounded-xl bg-white text-slate-800 border border-slate-200 shadow-lg min-h-[560px] font-serif"
            >
              <header className="cv-header bg-slate-900 text-white px-7 py-6 flex items-center justify-between gap-5">
                <div className="min-w-0 flex-1">
                  <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-wider text-white break-words [overflow-wrap:anywhere]">
                    {cv.fullName.trim() || "Your Full Name"}
                  </h2>
                  <p className="font-sans text-sm font-semibold text-slate-300 mt-1 break-words [overflow-wrap:anywhere]">
                    {cv.headline.trim() || "Professional Title"}
                  </p>
                  <p className="font-sans text-xs text-slate-200 mt-2.5 leading-relaxed break-words [overflow-wrap:anywhere]">
                    {contactItems.join("  •  ") || "email@example.com  •  +251 900 000 000  •  Addis Ababa, Ethiopia"}
                  </p>
                </div>
                {photoUrl && (
                  <img
                    src={photoUrl}
                    alt="Profile"
                    className="w-20 h-24 rounded-md object-cover border-2 border-white/30 shrink-0 bg-slate-800"
                  />
                )}
              </header>

              <div className="p-7 space-y-5">
                {cv.summary.trim() && (
                  <section>
                    <h3 className="font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-slate-900 border-b-2 border-slate-900 pb-1 mb-2.5">
                      Professional Summary
                    </h3>
                    {renderFormattedLines(cv.summary)}
                  </section>
                )}

                {parsedSkills.length > 0 && (
                  <section>
                    <h3 className="font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-slate-900 border-b-2 border-slate-900 pb-1 mb-2.5">
                      Core Competencies
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {parsedSkills.map((skill, idx) => (
                        <span
                          key={`${skill}-${idx}`}
                          className="font-sans text-xs font-semibold text-slate-900 bg-slate-100 border border-slate-300 rounded px-2.5 py-0.5 break-words [overflow-wrap:anywhere]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </section>
                )}

                {effectiveCv.experience.trim() && (
                  <section>
                    <h3 className="font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-slate-900 border-b-2 border-slate-900 pb-1 mb-2.5">
                      Professional Experience
                    </h3>
                    {renderFormattedLines(effectiveCv.experience, true)}
                  </section>
                )}

                {effectiveCv.education.trim() && (
                  <section>
                    <h3 className="font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-slate-900 border-b-2 border-slate-900 pb-1 mb-2.5">
                      Education &amp; Qualifications
                    </h3>
                    {renderFormattedLines(effectiveCv.education, true)}
                  </section>
                )}
              </div>
            </article>
          </div>
        </div>
      </div>
      {typeof document !== "undefined" &&
        createPortal(
          <div id="cv-print-portal">
            <article className="w-full overflow-hidden break-words [overflow-wrap:anywhere] bg-white text-slate-800 font-serif">
              <div className="bg-slate-900 text-white px-8 py-6 flex items-center justify-between gap-5">
                <div className="min-w-0 flex-1">
                  <h1 className="text-2xl font-bold uppercase tracking-wider text-white break-words [overflow-wrap:anywhere]">
                    {cv.fullName.trim() || "Curriculum Vitae"}
                  </h1>
                  {cv.headline.trim() && (
                    <p className="font-sans text-sm font-semibold text-slate-300 mt-1 break-words [overflow-wrap:anywhere]">
                      {cv.headline.trim()}
                    </p>
                  )}
                  {contactItems.length > 0 && (
                    <p className="font-sans text-xs text-slate-200 mt-2.5 leading-relaxed break-words [overflow-wrap:anywhere]">
                      {contactItems.join("  •  ")}
                    </p>
                  )}
                </div>
                {photoUrl && (
                  <img
                    src={photoUrl}
                    alt="Profile"
                    className="w-20 h-24 rounded-md object-cover border-2 border-white/30 shrink-0 bg-slate-800"
                  />
                )}
              </div>

              <div className="p-8 space-y-5">
                {cv.summary.trim() && (
                  <section>
                    <h2 className="font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-slate-900 border-b-2 border-slate-900 pb-1 mb-2.5">
                      Professional Summary
                    </h2>
                    {renderFormattedLines(cv.summary)}
                  </section>
                )}

                {parsedSkills.length > 0 && (
                  <section>
                    <h2 className="font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-slate-900 border-b-2 border-slate-900 pb-1 mb-2.5">
                      Core Competencies
                    </h2>
                    <div className="flex flex-wrap gap-1.5">
                      {parsedSkills.map((skill, idx) => (
                        <span
                          key={`print-${skill}-${idx}`}
                          className="font-sans text-xs font-semibold text-slate-900 bg-slate-100 border border-slate-300 rounded px-2.5 py-0.5 break-words [overflow-wrap:anywhere]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </section>
                )}

                {effectiveCv.experience.trim() && (
                  <section>
                    <h2 className="font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-slate-900 border-b-2 border-slate-900 pb-1 mb-2.5">
                      Professional Experience
                    </h2>
                    {renderFormattedLines(effectiveCv.experience, true)}
                  </section>
                )}

                {effectiveCv.education.trim() && (
                  <section>
                    <h2 className="font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-slate-900 border-b-2 border-slate-900 pb-1 mb-2.5">
                      Education &amp; Qualifications
                    </h2>
                    {renderFormattedLines(effectiveCv.education, true)}
                  </section>
                )}
              </div>
            </article>
          </div>,
          document.body
        )}
    </main>
  );
};

export default FreeCvBuilder;
