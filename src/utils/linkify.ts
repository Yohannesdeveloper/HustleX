const URL_PATTERN = /((?:https?:\/\/|www\.)[^\s<>"{}|\\^`[\]]+)/gi;
const EMAIL_PATTERN = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;

/**
 * Converts plain-text URLs and email addresses inside HTML/text blog content
 * into clickable links without modifying existing anchor tags or tag attributes.
 */
export function linkifyHtml(content: string): string {
  if (!content) return "";

  const tokens = content.split(/(<[^>]+>)/g);
  let insideAnchor = false;

  return tokens
    .map((token) => {
      if (!token) return "";

      if (token.startsWith("<") && token.endsWith(">")) {
        if (/^<a[\s>]/i.test(token)) {
          insideAnchor = true;
        } else if (/^<\/a>/i.test(token)) {
          insideAnchor = false;
        }
        return token;
      }

      if (insideAnchor) {
        return token.replace(/\n/g, "<br />");
      }

      let linked = token.replace(URL_PATTERN, (rawUrl) => {
        const cleaned = rawUrl.replace(/[),.!?;:]+$/, "");
        const trailing = rawUrl.slice(cleaned.length);
        const href = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
        return `<a href="${href}" target="_blank" rel="noopener noreferrer" class="text-cyan-500 hover:text-cyan-400 underline underline-offset-2 break-all cursor-pointer">${cleaned}</a>${trailing}`;
      });

      linked = linked.replace(EMAIL_PATTERN, (email, _p1, offset, str) => {
        const before = str.slice(Math.max(0, offset - 7), offset);
        if (/mailto:$/i.test(before) || /href="$/i.test(before)) {
          return email;
        }
        return `<a href="mailto:${email}" class="text-cyan-500 hover:text-cyan-400 underline underline-offset-2 break-all cursor-pointer">${email}</a>`;
      });

      return linked.replace(/\n/g, "<br />");
    })
    .join("");
}
