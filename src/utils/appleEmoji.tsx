import React from "react";
import { Emoji } from "emoji-picker-react";

const EMOJI_REGEX =
  /(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*(?:\p{Emoji_Modifier})?)/gu;

export function emojiToUnified(emoji: string): string {
  return Array.from(emoji)
    .map((ch) => ch.codePointAt(0)?.toString(16) || "")
    .filter(Boolean)
    .join("-");
}

export function appleEmojiImgUrl(unified: string): string {
  return `https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/${unified}.png`;
}

function escapeHtmlText(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/\n/g, "<br>");
}

export function buildAppleEmojiHtml(text: string): string {
  if (!text) return "";
  const parts = text.split(EMOJI_REGEX);
  return parts
    .map((part, idx) => {
      if (!part) return "";
      if (idx % 2 === 1) {
        const unified = emojiToUnified(part);
        const safeAlt = escapeHtmlText(part);
        return `<img src="${appleEmojiImgUrl(unified)}" alt="${safeAlt}" data-emoji="${safeAlt}" draggable="false" class="inline-block w-[18px] h-[18px] align-text-bottom mx-[1px] select-none" />`;
      }
      return escapeHtmlText(part);
    })
    .join("");
}

export function extractTextFromChatInput(el: HTMLElement): string {
  let out = "";
  el.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      out += node.textContent || "";
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const element = node as HTMLElement;
      if (element.tagName === "IMG") {
        out += element.getAttribute("data-emoji") || element.getAttribute("alt") || "";
      } else if (element.tagName === "BR") {
        out += "\n";
      } else {
        out += extractTextFromChatInput(element);
      }
    }
  });
  return out;
}

export function renderTextWithPickerEmojis(text: string, size = 18): React.ReactNode {
  if (!text) return text;
  const parts = text.split(EMOJI_REGEX);
  if (parts.length <= 1) return text;

  return parts.map((part, idx) => {
    if (!part) return null;
    if (idx % 2 === 1) {
      return (
        <span
          key={idx}
          className="inline-flex items-center align-text-bottom mx-[1px]"
        >
          <Emoji unified={emojiToUnified(part)} size={size} />
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}
