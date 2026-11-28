import { JobTranslations } from "../types";
import { Language } from "../store/languageSlice";

interface TranslatableJob {
  title?: string;
  description?: string;
  category?: string;
  requirements?: string[];
  benefits?: string[];
  translations?: JobTranslations;
}

/**
 * Returns localized job fields for the selected UI language (am, om, ti),
 * falling back to the original job fields when English or missing.
 */
export function getLocalizedJobText(job: TranslatableJob, language: Language) {
  const base = {
    title: job.title || "Untitled Job",
    description: job.description || "No description provided",
    category: job.category || "Other",
    requirements: job.requirements || [],
    benefits: job.benefits || [],
  };

  if (language === "en" || !job.translations) {
    return base;
  }

  const translated = job.translations[language];
  if (!translated) {
    return base;
  }

  return {
    title: translated.title?.trim() ? translated.title : base.title,
    description: translated.description?.trim() ? translated.description : base.description,
    category: translated.category?.trim() ? translated.category : base.category,
    requirements:
      Array.isArray(translated.requirements) && translated.requirements.length > 0
        ? translated.requirements
        : base.requirements,
    benefits:
      Array.isArray(translated.benefits) && translated.benefits.length > 0
        ? translated.benefits
        : base.benefits,
  };
}
