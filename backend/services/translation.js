const axios = require("axios");

const GEMINI_MODELS = [
  "gemini-2.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.7-flash",
  "gemini-2.5-flash-lite",
  "gemma-4-31b-it",
];

const getGeminiEndpoint = (model) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

const TARGET_LANGUAGES = ["am", "om", "ti"];

/**
 * Normalizes a translated language block to ensure all expected fields exist.
 */
function normalizeTranslatedBlock(block, fallback) {
  const safe = block && typeof block === "object" ? block : {};
  return {
    title: typeof safe.title === "string" && safe.title.trim() ? safe.title.trim() : fallback.title || "",
    description:
      typeof safe.description === "string" && safe.description.trim()
        ? safe.description.trim()
        : fallback.description || "",
    category:
      typeof safe.category === "string" && safe.category.trim()
        ? safe.category.trim()
        : fallback.category || "",
    requirements: Array.isArray(safe.requirements)
      ? safe.requirements.map((item) => String(item || "").trim()).filter(Boolean)
      : fallback.requirements || [],
    benefits: Array.isArray(safe.benefits)
      ? safe.benefits.map((item) => String(item || "").trim()).filter(Boolean)
      : fallback.benefits || [],
  };
}

/**
 * Checks whether a job already has translations for Amharic, Afaan Oromo, and Tigrigna.
 */
function hasCompleteTranslations(job) {
  if (!job || !job.translations) return false;
  return TARGET_LANGUAGES.every(
    (lang) =>
      job.translations[lang] &&
      typeof job.translations[lang].title === "string" &&
      job.translations[lang].title.trim().length > 0 &&
      typeof job.translations[lang].description === "string" &&
      job.translations[lang].description.trim().length > 0
  );
}

/**
 * Translates job fields formally into Amharic (am), Afaan Oromo (om), and Tigrigna (ti)
 * using the Google Gemini API.
 */
async function translateJobFields({
  title = "",
  description = "",
  category = "",
  requirements = [],
  benefits = [],
}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("⚠️  GEMINI_API_KEY is not set; skipping job translation.");
    return null;
  }

  const sourcePayload = {
    title: String(title || "").trim(),
    description: String(description || "").trim(),
    category: String(category || "").trim(),
    requirements: Array.isArray(requirements) ? requirements.filter(Boolean) : [],
    benefits: Array.isArray(benefits) ? benefits.filter(Boolean) : [],
  };

  if (!sourcePayload.title && !sourcePayload.description) {
    return null;
  }

  const prompt = [
    "You are an expert professional translator for an Ethiopian freelance and employment platform (HustleX).",
    "Translate the following job posting fields into formal, professional, and grammatically accurate:",
    "1. Amharic (key: 'am', using Ge'ez script)",
    "2. Afaan Oromo (key: 'om', using standard Qubee orthography)",
    "3. Tigrigna (key: 'ti', using Ge'ez script)",
    "",
    "Rules:",
    "- Use a formal, respectful, business-appropriate register in all three languages.",
    "- Preserve technical terms, software/tool names (e.g., React, Python, UI/UX, AutoCAD), company names, currencies (ETB, USD), and numbers accurately.",
    "- Keep array lengths matching for 'requirements' and 'benefits'. If an input array is empty, return [].",
    "- Return ONLY a valid JSON object with exact top-level keys 'am', 'om', and 'ti', each containing: title, description, category, requirements, benefits.",
    "",
    "Source job JSON:",
    JSON.stringify(sourcePayload),
  ].join("\n");

  let lastError = null;
  for (const model of GEMINI_MODELS) {
    try {
      const generationConfig = {
        temperature: 0.2,
        maxOutputTokens: 8192,
      };
      if (model.startsWith("gemini-")) {
        generationConfig.responseMimeType = "application/json";
      }
      if (model.includes("2.5")) {
        generationConfig.thinkingConfig = { thinkingBudget: 0 };
      }

      const response = await axios.post(
        `${getGeminiEndpoint(model)}?key=${encodeURIComponent(apiKey)}`,
        {
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig,
        },
        {
          headers: { "Content-Type": "application/json" },
          timeout: 45000,
        }
      );

      const rawText =
        response.data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      if (!rawText) {
        throw new Error(`Empty translation response from ${model}`);
      }

      const cleanedText = rawText
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

      const parsed = JSON.parse(cleanedText);
      return {
        am: normalizeTranslatedBlock(parsed.am, sourcePayload),
        om: normalizeTranslatedBlock(parsed.om, sourcePayload),
        ti: normalizeTranslatedBlock(parsed.ti, sourcePayload),
      };
    } catch (error) {
      lastError = error;
      const status = error.response?.status;
      // Fall back to next model on quota (429), model not found (404), malformed JSON, or transient 5xx/timeout
      if (
        error instanceof SyntaxError ||
        status === 429 ||
        status === 404 ||
        status >= 500 ||
        error.code === "ECONNABORTED"
      ) {
        console.warn(`⚠️  Model ${model} unavailable (${status || error.message}), trying fallback...`);
        continue;
      }
      break;
    }
  }

  const detail = lastError?.response?.data || lastError?.message || lastError;
  console.error("❌ Job translation failed:", detail);
  return null;
}

/**
 * Translates a batch of jobs missing complete translations, persists them to MongoDB,
 * and returns a map of jobId -> translations.
 */
async function translateJobsBatch(jobs, JobModel, concurrency = 4) {
  const translationsById = {};
  let translatedCount = 0;

  if (!Array.isArray(jobs) || jobs.length === 0) {
    return { translationsById, translatedCount };
  }

  // Include any already-complete translations in the map
  const pending = [];
  for (const job of jobs) {
    const id = String(job._id || job.id || "");
    if (!id) continue;
    if (hasCompleteTranslations(job)) {
      translationsById[id] = job.translations;
    } else {
      pending.push(job);
    }
  }

  for (let i = 0; i < pending.length; i += concurrency) {
    const chunk = pending.slice(i, i + concurrency);
    await Promise.all(
      chunk.map(async (job) => {
        const id = String(job._id || job.id);
        const translations = await translateJobFields({
          title: job.title,
          description: job.description,
          category: job.category,
          requirements: job.requirements,
          benefits: job.benefits,
        });
        if (translations) {
          translationsById[id] = translations;
          translatedCount += 1;
          if (JobModel) {
            await JobModel.updateOne({ _id: job._id }, { $set: { translations } });
          }
        }
      })
    );
  }

  return { translationsById, translatedCount };
}

module.exports = {
  translateJobFields,
  translateJobsBatch,
  hasCompleteTranslations,
  TARGET_LANGUAGES,
};
