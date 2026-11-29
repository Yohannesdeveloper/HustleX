const nodemailer = require("nodemailer");
const { isQueueEnabled } = require("../lib/redis-config");

let transporter = null;

function useSes() {
  return process.env.EMAIL_PROVIDER === "ses";
}

function getFromAddress() {
  return process.env.EMAIL_FROM || process.env.EMAIL_USER;
}

function getTransporter() {
  if (useSes()) {
    if (!process.env.AWS_ACCESS_KEY_ID) return null;
    if (!transporter) {
      const { SESClient } = require("@aws-sdk/client-ses");
      const ses = new SESClient({
        region: process.env.AWS_REGION || "us-east-1",
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        },
      });
      transporter = nodemailer.createTransport({
        SES: { ses, aws: require("@aws-sdk/client-ses") },
      });
    }
    return transporter;
  }

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return transporter;
}

function isEmailConfigured() {
  if (useSes()) {
    const from = getFromAddress();
    return Boolean(from && process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY);
  }
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  if (!user || !pass) return false;
  if (user === "your-email@gmail.com" || pass === "your-app-password") return false;
  return true;
}

async function deliverMail({ to, subject, html, text }) {
  const transport = getTransporter();
  if (!transport) throw new Error("Email transport not configured");

  await transport.sendMail({
    from: `"HustleX" <${getFromAddress()}>`,
    to,
    subject,
    html,
    text: text || (html ? html.replace(/<[^>]+>/g, "") : ""),
  });
}

async function sendMail({ to, subject, html, text, priority = "normal" }) {
  if (!to || !isEmailConfigured()) {
    return { skipped: true, reason: "email_not_configured" };
  }

  const payload = {
    to,
    subject,
    html,
    text: text || (html ? html.replace(/<[^>]+>/g, "") : ""),
  };

  if (isQueueEnabled()) {
    const { sendEmail } = require("./queue-helpers");
    const job = await sendEmail({ ...payload, priority });
    return { queued: true, jobId: job.id };
  }

  await deliverMail(payload);
  return { sent: true };
}

function sendMailAsync(options) {
  sendMail(options).catch((err) => {
    console.error(`❌ sendMailAsync failed (${options.to}):`, err.message);
  });
}

function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

/**
 * Build a formal, Google-style HustleX email (HTML + plain text) with sender metadata.
 */
function buildFormalEmail({
  subtitle = "Platform Notification",
  title,
  greeting = "Hello,",
  paragraphs = [],
  highlight = null,
  details = [],
  notice = null,
  closing = "Sincerely,",
  signature = "The HustleX Team",
  recipientEmail,
}) {
  const senderEmail = getFromAddress() || "no-reply@hustlex.com";
  const currentYear = new Date().getFullYear();

  const textLines = [greeting, ""];
  for (const p of paragraphs) {
    textLines.push(p, "");
  }
  if (highlight && highlight.value) {
    if (highlight.label) textLines.push(`${highlight.label}: ${highlight.value}`);
    else textLines.push(String(highlight.value));
    if (highlight.subtext) textLines.push(highlight.subtext);
    textLines.push("");
  }
  if (details.length > 0) {
    for (const d of details) {
      if (d && d.value !== undefined && d.value !== null && String(d.value).trim() !== "") {
        textLines.push(`${d.label}: ${d.value}`);
      }
    }
    textLines.push("");
  }
  if (notice && notice.body) {
    if (notice.title) textLines.push(notice.title);
    textLines.push(notice.body, "");
  }
  textLines.push(closing, signature, `Sender Email: ${senderEmail}`, `© ${currentYear} HustleX. All rights reserved.`);

  const paragraphsHtml = paragraphs
    .map(
      (p) =>
        `<p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#3c4043;">${escapeHtml(p)}</p>`
    )
    .join("");

  const highlightHtml =
    highlight && highlight.value
      ? `
      <div style="margin:22px 0;padding:18px 20px;background-color:#f8f9fa;border:1px solid #dadce0;border-radius:6px;text-align:center;">
        ${
          highlight.label
            ? `<div style="font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#5f6368;margin-bottom:8px;">${escapeHtml(highlight.label)}</div>`
            : ""
        }
        <div style="font-size:20px;font-weight:700;color:#202124;">${escapeHtml(highlight.value)}</div>
        ${
          highlight.subtext
            ? `<div style="font-size:12px;color:#5f6368;margin-top:6px;">${escapeHtml(highlight.subtext)}</div>`
            : ""
        }
      </div>`
      : "";

  const validDetails = details.filter(
    (d) => d && d.value !== undefined && d.value !== null && String(d.value).trim() !== ""
  );
  const detailsHtml =
    validDetails.length > 0
      ? `
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:18px 0 20px;background-color:#f8f9fa;border:1px solid #e8eaed;border-radius:6px;">
        ${validDetails
          .map((d, idx) => {
            const border = idx < validDetails.length - 1 ? "border-bottom:1px solid #e8eaed;" : "";
            const valStr = String(d.value);
            const valHtml = d.isLink
              ? `<a href="${escapeHtml(valStr)}" style="color:#0891b2;text-decoration:none;word-break:break-all;">${escapeHtml(valStr)}</a>`
              : escapeHtml(valStr).replace(/\n/g, "<br />");
            return `
            <tr>
              <td style="padding:10px 14px;font-size:13px;color:#5f6368;font-weight:600;width:140px;vertical-align:top;${border}">${escapeHtml(d.label)}</td>
              <td style="padding:10px 14px;font-size:13px;color:#202124;vertical-align:top;${border}">${valHtml}</td>
            </tr>`;
          })
          .join("")}
      </table>`
      : "";

  const noticeHtml =
    notice && notice.body
      ? `
      <p style="margin:0 0 18px;font-size:13px;line-height:1.6;color:#5f6368;">
        ${notice.title ? `<strong>${escapeHtml(notice.title)}</strong><br />` : ""}
        ${escapeHtml(notice.body)}
      </p>`
      : "";

  const safeSender = escapeHtml(senderEmail);
  const recipientLine = recipientEmail
    ? `This notification was sent to <strong>${escapeHtml(recipientEmail)}</strong> from `
    : `This notification was sent from `;

  const html = `
    <div style="margin:0;padding:24px 16px;background-color:#f4f6f8;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#202124;">
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:560px;margin:0 auto;background-color:#ffffff;border:1px solid #dadce0;border-radius:8px;overflow:hidden;">
        <tr>
          <td style="padding:26px 32px 18px;border-bottom:1px solid #e8eaed;text-align:left;">
            <span style="font-size:22px;font-weight:700;color:#0891b2;letter-spacing:-0.3px;">HustleX</span>
            <div style="font-size:13px;color:#5f6368;margin-top:4px;">${escapeHtml(subtitle)}</div>
          </td>
        </tr>
        <tr>
          <td style="padding:26px 32px;">
            ${title ? `<h1 style="margin:0 0 16px;font-size:20px;font-weight:600;color:#202124;">${escapeHtml(title)}</h1>` : ""}
            <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#3c4043;">${escapeHtml(greeting)}</p>
            ${paragraphsHtml}
            ${highlightHtml}
            ${detailsHtml}
            ${noticeHtml}
            <p style="margin:6px 0 0;font-size:14px;line-height:1.6;color:#3c4043;">
              ${escapeHtml(closing)}<br />
              <strong>${escapeHtml(signature)}</strong>
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:18px 32px;background-color:#f8f9fa;border-top:1px solid #e8eaed;font-size:12px;line-height:1.5;color:#5f6368;">
            <div>${recipientLine}<a href="mailto:${safeSender}" style="color:#0891b2;text-decoration:none;">${safeSender}</a>.</div>
            <div style="margin-top:6px;">If you need assistance, please contact <a href="mailto:${safeSender}" style="color:#0891b2;text-decoration:none;">${safeSender}</a>.</div>
            <div style="margin-top:6px;">&copy; ${currentYear} HustleX. All rights reserved.</div>
          </td>
        </tr>
      </table>
    </div>
  `;

  return {
    text: textLines.join("\n"),
    html,
  };
}

module.exports = {
  sendMail,
  sendMailAsync,
  deliverMail,
  isEmailConfigured,
  getFromAddress,
  buildFormalEmail,
  escapeHtml,
  getTransporter,
  useSes,
};
