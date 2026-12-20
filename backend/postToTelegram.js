const axios = require("axios");
const Company = require("./models/Company");
const User = require("./models/User");

function normalizeChatId(chatId) {
  if (!chatId) return null;
  const trimmed = String(chatId).trim();
  if (!trimmed) return null;
  return trimmed;
}

function getTargetChatIds() {
  // Split by comma so users can put multiple IDs in either env var
  const fromPrimary = (process.env.TELEGRAM_CHAT_ID || "")
    .split(",")
    .map((s) => normalizeChatId(s))
    .filter(Boolean);

  const fromExtra = (process.env.TELEGRAM_CHAT_IDS || "")
    .split(",")
    .map((s) => normalizeChatId(s))
    .filter(Boolean);

  const fromChannel = (process.env.TELEGRAM_CHANNEL_ID || "")
    .split(",")
    .map((s) => normalizeChatId(s))
    .filter(Boolean);

  return Array.from(new Set([...fromPrimary, ...fromExtra, ...fromChannel]));
}

async function sendTelegramMessage({ botToken, chatId, message, inlineKeyboard = null }) {
  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
  const payload = {
    chat_id: chatId,
    text: message,
    parse_mode: "HTML",
    disable_web_page_preview: true,
  };

  if (inlineKeyboard) {
    payload.reply_markup = {
      inline_keyboard: inlineKeyboard
    };
  }

  const safeUrl = url.replace(/\/bot[^/]+\//, "/bot****/");
  console.log(`[sendTelegramMessage] SENDING to ${chatId}:`, JSON.stringify({ url: safeUrl, payload }));
  try {
    const res = await axios.post(url, payload);
    console.log(`[sendTelegramMessage] OK ${chatId}:`, JSON.stringify(res.data));
    return res;
  } catch (err) {
    console.error(`[sendTelegramMessage] ERROR ${chatId}:`, err?.response?.data || err?.message);
    throw err;
  }
}

function escapeHtml(str) {
  if (str == null || str === "") return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function toHashtag(value) {
  if (!value) return null;
  const cleaned = String(value)
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
  return cleaned ? `#${cleaned}` : null;
}

/**
 * Posts an approved job to Telegram chats with full job details.
 *
 * Configure:
 * - TELEGRAM_BOT_TOKEN
 * - TELEGRAM_CHAT_ID (channel username like @YourChannel OR numeric chat id)
 * - TELEGRAM_CHAT_IDS (optional, comma-separated additional chat ids/usernames)
 * - CLIENT_URL (optional, e.g. https://www.hustlex.com for job links)
 */
async function postJobToTelegram(job) {
  console.log("📤 postJobToTelegram called for job:", job?._id);
  const botToken = String(process.env.TELEGRAM_BOT_TOKEN || "").trim();
  const chatIds = getTargetChatIds();

  console.log("Telegram config:");
  console.log("  TELEGRAM_BOT_TOKEN set?", !!botToken);
  console.log("  TELEGRAM_CHAT_IDs:", chatIds);

  if (!botToken) {
    console.warn("Telegram: TELEGRAM_BOT_TOKEN not set; skipping post.");
    return { ok: false, skipped: true, error: "TELEGRAM_BOT_TOKEN is not set" };
  }

  // Determine the public-facing URL for Telegram inline keyboard links.
  // Telegram requires HTTPS for web_app buttons. CLIENT_URL is often localhost
  // on Railway, so we always prefer PRODUCTION_CLIENT_URL or the hardcoded domain.
  const baseUrl = (
    process.env.PRODUCTION_CLIENT_URL ||
    process.env.CLIENT_URL_PRODUCTION ||
    'https://hustlexet.com'
  ).replace(/\/+$/, "");
  const jobId = job?._id ? String(job._id) : "";
  const jobLink = jobId ? `${baseUrl}/job-details/${jobId}` : "";
  console.log("Job details:");
  console.log("  baseUrl (from env):", baseUrl);
  console.log("  Job ID:", jobId);
  console.log("  Job title:", job?.title);
  console.log("  Job link:", jobLink);

  // Check if company has valid tax ID and name
  let hasValidTaxId = false;
  let companyName = job?.company ? String(job.company).trim() : "";
  try {
    const company = await Company.findOne({ userId: job?.postedBy });
    hasValidTaxId = !!(company?.taxId && String(company.taxId).trim());
    if (!companyName && company?.companyName) {
      companyName = String(company.companyName).trim();
    }
  } catch (err) {
    console.warn("Telegram: could not check company taxId:", err?.message);
  }

  const taxBadge = hasValidTaxId ? " ✅ (Verified Tax ID)" : "";

  const descPreview = job?.description
    ? String(job.description).replace(/\s+/g, " ").trim().slice(0, 350) + (job.description.length > 350 ? "…" : "")
    : "";

  const locationParts = [job?.city, job?.country].filter((v) => v && String(v).trim());
  const locationText = locationParts.length > 0 ? locationParts.join(", ") : "Not specified";
  const workMode = job?.workLocation || job?.jobSite || "";

  const budgetText = [
    job?.budget || job?.compensationAmount || "Not specified",
    job?.currency && !String(job?.budget || "").includes(job.currency) ? job.currency : "",
    job?.compensationType ? `(${job.compensationType})` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const skillsText =
    Array.isArray(job?.skills) && job.skills.length > 0
      ? job.skills.slice(0, 6).map((s) => escapeHtml(s)).join(", ")
      : "";

  const hashtags = Array.from(
    new Set(
      [
        "#HustleX",
        "#HustleXJobs",
        "#JobAlert",
        "#Hiring",
        "#EthiopiaJobs",
        "#Freelance",
        toHashtag(job?.category),
        toHashtag(job?.jobType),
        toHashtag(workMode),
        toHashtag(job?.city),
        ...(Array.isArray(job?.skills) ? job.skills.slice(0, 3).map(toHashtag) : []),
      ].filter(Boolean)
    )
  ).join(" ");

  const lines = [
    `🚀 <b>New Job Approved on HustleX!</b>`,
    `✨ <i>A new opportunity is now open for applications. Review the details below and apply directly!</i>`,
    "",
    `💼 <b>Job Title:</b> ${escapeHtml(job?.title || "Not specified")}${taxBadge}`,
    companyName ? `🏢 <b>Company:</b> ${escapeHtml(companyName)}` : null,
    job?.category ? `📂 <b>Category:</b> ${escapeHtml(job.category)}` : null,
    `📌 <b>Job Type:</b> ${escapeHtml(job?.jobType || "Not specified")}${workMode ? ` • ${escapeHtml(workMode)}` : ""}`,
    job?.jobSector ? `🏭 <b>Job Sector:</b> ${escapeHtml(job.jobSector)}` : null,
    job?.experience ? `🎯 <b>Experience:</b> ${escapeHtml(job.experience)}` : null,
    job?.education && job.education !== "Not specified" ? `🎓 <b>Education:</b> ${escapeHtml(job.education)}` : null,
    job?.vacancies && Number(job.vacancies) > 1 ? `👥 <b>Vacancies:</b> ${escapeHtml(job.vacancies)}` : null,
    skillsText ? `🛠 <b>Skills:</b> ${skillsText}` : null,
    "",
    `📝 <b>Short Description:</b>`,
    `${descPreview ? escapeHtml(descPreview) : "Not specified"}`,
    "",
    `📍 <b>Location:</b> ${escapeHtml(locationText)}`,
    `💰 <b>Budget / Salary:</b> ${escapeHtml(budgetText)}`,
    job?.duration ? `⏳ <b>Duration:</b> ${escapeHtml(job.duration)}` : null,
    job?.deadline ? `📅 <b>Deadline:</b> ${escapeHtml(job.deadline)}` : null,
    jobLink ? `🌐 <b>Job Page:</b> <a href="${escapeHtml(jobLink)}">View Full Details</a>` : null,
    job?.jobLink ? `🔗 <b>External Link:</b> <a href="${escapeHtml(job.jobLink)}">${escapeHtml(job.jobLink)}</a>` : null,
    "",
    "—",
    `📢 <b>From HustleX — Ethiopia's #1 Freelance Marketplace</b>`,
    `🌐 <a href="https://hustlexet.com">hustlexet.com</a> | 💼 <a href="https://hustlexet.com/job-listings">Job Listings</a> | 🤖 <a href="https://t.me/HustleXet_bot">@HustleXet_bot</a>`,
    `📣 <a href="https://t.me/HustleXet">Channel</a> | 💬 <a href="https://t.me/HustleXsupport">Support</a> | 📘 <a href="https://www.facebook.com/HustleXeth">Facebook</a> | 📸 <a href="https://www.instagram.com/hustlexeth">Instagram</a> | 💼 <a href="https://www.linkedin.com/in/hustlex-ethio-hustle-359bb7452">LinkedIn</a> | 🐦 <a href="https://www.twitter.com/HustleX123">X</a> | 🎵 <a href="https://www.tiktok.com/@hustlex90">TikTok</a> | 📌 <a href="https://www.pinterest.com/hustlexet/">Pinterest</a>`,
    "",
    hashtags,
  ].flat().filter((x) => x != null);

  const message = lines.join("\n");

  const botUsername = (process.env.TELEGRAM_BOT_USERNAME || 'HustleXet_bot').replace(/^@/, '');
  const miniAppShortName = (process.env.TELEGRAM_MINI_APP_SHORTNAME || '').trim();
  const jobUrl = `${baseUrl}/job-details/${jobId}`;
  const applyRedirectUrl = `${baseUrl}/ApplyRedirect?redirect=${encodeURIComponent(`/job-details/${jobId}`)}`;
  const channelMiniAppUrl = miniAppShortName
    ? `https://t.me/${botUsername}/${miniAppShortName}?startapp=apply_${jobId}`
    : `https://t.me/${botUsername}?startapp=apply_${jobId}`;
  console.log("  ╔═══════════════════════════════════════════════════╗");
  console.log("  ║             CHANNEL BUTTON DEBUG                  ║");
  console.log("  ╠═══════════════════════════════════════════════════╣");
  console.log(`  ║  Bot:       t.me/${botUsername}                      `);
  console.log(`  ║  Mini App:  ${channelMiniAppUrl}`);
  console.log(`  ║  Fallback:  ${applyRedirectUrl}`);
  console.log(`  ║  Job ID:    ${jobId}`);
  if (!miniAppShortName) {
    console.warn("  ⚠️  TELEGRAM_MINI_APP_SHORTNAME not set. Configure Main Mini App in @BotFather or set the short name in .env");
  }
  console.log("  ╚═══════════════════════════════════════════════════╝");

  if (chatIds.length === 0) {
    console.warn("Telegram: TELEGRAM_CHAT_ID not set; will only notify linked bot users.");
  }

  const results = await Promise.allSettled(
    chatIds.map((chatId) => {
      const isChannel = String(chatId).startsWith("-100") || String(chatId).startsWith("@");
      const button = isChannel
        ? { text: "🚀 Apply for this job", url: channelMiniAppUrl }
        : { text: "🚀 Apply for this job", web_app: { url: applyRedirectUrl } };
      const inlineKeyboard = [[button]];
      console.log(`  Chat ${chatId} (${isChannel ? "channel" : "private"}): ${isChannel ? "t.me(mini-app)" : "web_app"} button`);
      return sendTelegramMessage({ botToken, chatId, message, inlineKeyboard });
    })
  );

  const okCount = results.filter((r) => r.status === "fulfilled").length;
  const failCount = results.length - okCount;

  if (okCount > 0) {
    console.log(`Telegram: successfully posted job ${jobId} to ${okCount} chat(s).`);
  }
  if (failCount > 0) {
    const errors = results
      .filter((r) => r.status === "rejected")
      .map((r, idx) => ({ chatId: chatIds[idx], detail: r.reason?.response?.data || r.reason?.message || r.reason }));
    errors.forEach((e) => console.error(`Telegram: failed to post job ${jobId} to chat ${e.chatId}.`, e.detail));
  }

  // Also broadcast directly to all users who have linked @HustleXet_bot (private DMs)
  let botSent = 0;
  let botFailed = 0;
  try {
    const existingSet = new Set(chatIds.map(String));
    const usersWithTg = await User.find({ "telegram.id": { $exists: true, $ne: null } })
      .select("telegram.id")
      .lean();
    const userChatIds = Array.from(
      new Set(
        usersWithTg
          .map((u) => normalizeChatId(u?.telegram?.id))
          .filter((id) => id && !existingSet.has(id))
      )
    );

    if (userChatIds.length > 0) {
      const dmKeyboard = [[{ text: "🚀 Apply for this job", web_app: { url: applyRedirectUrl } }]];
      const BATCH_SIZE = 20;
      for (let i = 0; i < userChatIds.length; i += BATCH_SIZE) {
        const batch = userChatIds.slice(i, i + BATCH_SIZE);
        const batchResults = await Promise.allSettled(
          batch.map((uid) => sendTelegramMessage({ botToken, chatId: uid, message, inlineKeyboard: dmKeyboard }))
        );
        for (const r of batchResults) {
          if (r.status === "fulfilled") botSent += 1;
          else botFailed += 1;
        }
        if (i + BATCH_SIZE < userChatIds.length) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      }
      console.log(`Telegram bot DM broadcast for job ${jobId}: sent=${botSent}, failed=${botFailed} (of ${userChatIds.length} user(s)).`);
    } else {
      console.log(`Telegram bot DM broadcast for job ${jobId}: no additional linked users found.`);
    }
  } catch (err) {
    console.warn("Telegram bot DM broadcast skipped due to error:", err?.message || err);
  }

  if (okCount === 0 && botSent === 0 && chatIds.length > 0 && failCount === chatIds.length) {
    const errors = results
      .filter((r) => r.status === "rejected")
      .map((r) => JSON.stringify(r.reason?.response?.data || r.reason?.message || r.reason));
    throw new Error(errors.join("; "));
  }

  return { ok: okCount > 0 || botSent > 0 || (chatIds.length === 0 && botFailed === 0), sent: okCount, failed: failCount, botSent, botFailed };
}

module.exports = postJobToTelegram;
