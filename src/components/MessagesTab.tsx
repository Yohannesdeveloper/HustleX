import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppSelector } from "../store/hooks";
import { useAuth } from "../store/hooks";
import { useLocation, useNavigate } from "react-router-dom";
import { useWebSocket } from "../context/WebSocketContext";
import { useTranslation } from "../hooks/useTranslation";
import { Send, MessageSquare, X, Smile, Check, CheckCheck, CheckCircle2, Paperclip, Mic, MicOff, Video, Phone, FileText, Image, File, Trash2, Play, Pause, Square, Music, Film, Archive, Code, Database, FileSpreadsheet, Presentation, MoreVertical, Copy, Forward, Reply, Pencil, Download, Pin, User, ChevronLeft, ChevronUp, ChevronDown, ArrowLeft, Lock, Briefcase, Search, ExternalLink } from "lucide-react";
import FloatingDarkModeToggle from "./FloatingDarkModeToggle";
import {
  isPushSupported,
  subscribeToPushNotifications,
} from "../utils/pushNotifications";
import EmojiPicker, { Theme } from "emoji-picker-react";
import {
  appleEmojiImgUrl,
  buildAppleEmojiHtml,
  extractTextFromChatInput,
  renderTextWithPickerEmojis,
} from "../utils/appleEmoji";
import type { EmojiClickData } from "emoji-picker-react";
import apiService from "../services/api";
import { Skeleton } from "./Skeleton";
import { FreelancerWithStatus } from "../types";
import FreelancerProfileModal from "./FreelancerProfileModal";
import {
  fetchFreelancerDirectory,
  getFreelancerDisplayName,
  resolveFreelancerById,
} from "../utils/freelancerDirectory";

interface Conversation {
  id: string;
  freelancerId: string;
  freelancerName: string;
  freelancerEmail: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  freelancer?: FreelancerWithStatus;
}

interface UserProfile {
  firstName?: string;
  lastName?: string;
}

interface ChatUser {
  _id?: string;
  id?: string;
  email?: string;
  profile?: UserProfile;
}

interface FileAttachment {
  name: string;
  size: number;
  type: string;
  dataUrl: string;
}

interface StoredMessage {
  _id?: string;
  id?: string;
  clientMessageId?: string;
  senderId?: string | ChatUser;
  receiverId?: string | ChatUser;
  conversationId?: string;
  message: string;
  messageType?: string;
  voiceData?: string | null;
  voiceDuration?: number;
  files?: FileAttachment[];
  createdAt?: string;
  timestamp?: string;
  sender?: ChatUser;
  receiver?: ChatUser;
  senderEmail?: string;
  senderName?: string;
  receiverEmail?: string;
  receiverName?: string;
  editedAt?: string;
  isEdited?: boolean;
  read?: boolean;
  readAt?: string;
  replyTo?: {
    messageId: string;
    text: string;
    senderName?: string;
  } | null;
  action?: string;
  isEdit?: boolean;
  messageId?: string;
}

interface PendingForwardPayload {
  text?: string;
  files?: FileAttachment[];
  voiceData?: string | null;
  voiceDuration?: number;
  previewLabel: string;
}

const dataUrlToBlob = (dataUrl: string): Blob | null => {
  try {
    const parts = dataUrl.split(",");
    if (parts.length < 2) return null;
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : "application/octet-stream";
    const binary = atob(parts[1]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  } catch {
    return null;
  }
};

const getNormalizedConversationKey = (userId: string, otherId: string) =>
  `conversation_${[userId, otherId].sort().join("_")}`;

const normalizeEmail = (email?: string) => email?.trim().toLowerCase();
const normalizeName = (name?: string) =>
  name?.trim().toLowerCase().replace(/\s+/g, " ");

const getConversationKey = (conv: Conversation) => {
  // freelancerId is the most stable identity; prefer it so two entries that refer
  // to the same user (even with differing email/name fields) collapse into one.
  if (conv.freelancerId) return `id:${String(conv.freelancerId)}`;
  const emailKey = normalizeEmail(conv.freelancerEmail);
  if (emailKey) return `email:${emailKey}`;
  const nameKey = normalizeName(conv.freelancerName);
  if (nameKey) return `name:${nameKey}`;
  if (conv.id?.startsWith("conversation_")) {
    const parts = conv.id.replace("conversation_", "").split("_");
    if (parts.length >= 2) {
      return `id:${parts.sort().join("_")}`;
    }
  }
  return "";
};

/** Same-identity check used by setConversations lookups (freelancerId only). */
const isConvForFreelancer = (conv: Conversation, freelancerId: unknown): boolean => {
  if (!conv?.freelancerId || freelancerId == null) return false;
  return String(conv.freelancerId) === String(freelancerId);
};

const getConversationKeyFromData = (data: {
  freelancerId?: string;
  freelancerEmail?: string;
  freelancerName?: string;
}) => data.freelancerId || normalizeEmail(data.freelancerEmail) || normalizeName(data.freelancerName);

const extractId = (value: unknown) => {
  if (value == null) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return String(value);
  if (typeof value === "object") {
    const candidate = value as { _id?: unknown; id?: unknown; toString?: () => string };
    if (candidate._id != null) {
      if (typeof candidate._id === "string") return candidate._id.trim();
      if (typeof candidate._id === "object" && candidate._id !== null && "toString" in candidate._id) {
        const nested = String((candidate._id as { toString: () => string }).toString()).trim();
        if (nested && nested !== "[object Object]") return nested;
      }
    }
    if (typeof candidate.id === "string") return candidate.id.trim();
    if (typeof candidate.toString === "function") {
      const asString = candidate.toString().trim();
      if (/^[a-f0-9]{24}$/i.test(asString)) return asString;
    }
  }
  return "";
};

const getUserId = (value?: string | ChatUser) => extractId(value);

const isSameUser = (a: unknown, b: unknown) => {
  const idA = getUserId(a as string | ChatUser);
  const idB = getUserId(b as string | ChatUser);
  return idA.length > 0 && idB.length > 0 && idA === idB;
};

const isMessageInConversation = (
  msg: StoredMessage,
  userId: string,
  otherId: string
): boolean => {
  const senderId = getUserId(msg.senderId);
  const receiverId = getUserId(msg.receiverId);
  if (senderId && receiverId) {
    return (
      (senderId === String(userId) && receiverId === String(otherId)) ||
      (senderId === String(otherId) && receiverId === String(userId))
    );
  }
  const expectedConvId = [String(userId), String(otherId)].sort().join("_");
  if (msg.conversationId) {
    return (
      msg.conversationId === expectedConvId ||
      msg.conversationId === `conversation_${expectedConvId}`
    );
  }
  return false;
};

/** Turn a lastSeen ISO date into a compact "last seen" label. */
const formatLastSeen = (value?: string | null): string => {
  if (!value) return "Offline";
  const date = new Date(value);
  if (isNaN(date.getTime())) return "Offline";
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return "Last seen just now";
  if (diffSec < 3600) return `Last seen ${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `Last seen ${Math.floor(diffSec / 3600)}h ago`;
  return `Last seen ${Math.floor(diffSec / 86400)}d ago`;
};

const getNameFromChatUser = (chatUser?: ChatUser, fallback = ""): string => {
  if (!chatUser) return fallback;
  const profile = chatUser.profile || {};
  const name = `${profile.firstName || ""} ${profile.lastName || ""}`.trim();
  return name || chatUser.email || fallback;
};

const getOtherPartyNameFromMessage = (
  message: StoredMessage,
  currentUserId: string,
  otherUserId: string,
  directoryEntry?: FreelancerWithStatus
): string => {
  let fromProfile = "";
  if (isSameUser(message.senderId, otherUserId)) {
    fromProfile = getNameFromChatUser(message.sender);
  } else if (isSameUser(message.receiverId, otherUserId)) {
    fromProfile = getNameFromChatUser(message.receiver);
  }

  const fromStoredName = isSameUser(message.senderId, currentUserId)
    ? message.receiverName
    : message.senderName;

  return getFreelancerDisplayName(
    directoryEntry,
    fromProfile || fromStoredName || "Unknown"
  );
};

const getMessageAvatarInitial = (
  msg: StoredMessage,
  isOwn: boolean,
  currentUser: { _id?: string; email?: string; profile?: UserProfile } | null | undefined,
  otherPartyName: string
): string => {
  if (isOwn) {
    const ownName =
      getNameFromChatUser(
        currentUser
          ? { _id: currentUser._id, email: currentUser.email, profile: currentUser.profile }
          : undefined,
        currentUser?.email || "You"
      );
    return ownName.charAt(0).toUpperCase() || "U";
  }

  const senderName = getNameFromChatUser(msg.sender, msg.senderName || otherPartyName);
  return senderName.charAt(0).toUpperCase() || "?";
};

const parseStoredMessages = (raw: string | null): StoredMessage[] => {
  try {
    const parsed = JSON.parse(raw ?? "[]");
    return Array.isArray(parsed) ? (parsed as StoredMessage[]) : [];
  } catch (parseError) {
    console.warn("Failed to parse stored messages:", parseError);
    return [];
  }
};

const getStoredMessages = (key: string) => parseStoredMessages(localStorage.getItem(key));

const getConversationClearedKey = (userId: string, otherId: string) =>
  `conversation_cleared_${[userId, otherId].sort().join("_")}`;

const persistMessageToLocalStorage = (
  conversationKey: string,
  message: StoredMessage
) => {
  try {
    const existing = getStoredMessages(conversationKey);
    const exists = existing.some((m) =>
      (m._id && message._id && m._id === message._id) ||
      (m.id && message.id && m.id === message.id) ||
      (m.message === message.message &&
        m.senderId === message.senderId &&
        m.receiverId === message.receiverId &&
        (m.createdAt || m.timestamp) === (message.createdAt || message.timestamp))
    );
    if (!exists) {
      existing.push(message);
      localStorage.setItem(conversationKey, JSON.stringify(existing));
    }
  } catch (error) {
    console.error("Failed to persist message to localStorage:", error);
  }
};

const dedupeConversations = (list: Conversation[]) => {
  const map = new Map<string, Conversation>();
  for (const conv of list) {
    const key = getConversationKey(conv);
    if (!key) {
      continue;
    }
    const existing = map.get(key);
    if (!existing) {
      map.set(key, conv);
      continue;
    }
    const existingTime = new Date(existing.lastMessageTime).getTime();
    const currentTime = new Date(conv.lastMessageTime).getTime();
    if (currentTime >= existingTime) {
      map.set(key, conv);
    }
  }
  return Array.from(map.values());
};

const URL_REGEX = /((?:https?:\/\/|www\.)[^\s<>"{}|\\^`[\]]+)/gi;

const normalizeHref = (raw: string) => {
  const cleaned = raw.replace(/[),.!?;:]+$/, "");
  return /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
};

const extractFirstUrl = (text?: string): string | null => {
  if (!text) return null;
  const match = text.match(/((?:https?:\/\/|www\.)[^\s<>"{}|\\^`[\]]+)/i);
  if (!match || !match[1]) return null;
  return normalizeHref(match[1]);
};

const renderMessageTextWithLinks = (text: string, isOwnMessage: boolean, darkMode: boolean) => {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const regex = new RegExp(URL_REGEX.source, "gi");

  while ((match = regex.exec(text)) !== null) {
    const start = match.index;
    const rawMatched = match[0];
    const cleaned = rawMatched.replace(/[),.!?;:]+$/, "");
    const trailing = rawMatched.slice(cleaned.length);

    if (start > lastIndex) {
      parts.push(
        <React.Fragment key={`txt-${lastIndex}`}>
          {renderTextWithPickerEmojis(text.slice(lastIndex, start))}
        </React.Fragment>
      );
    }

    const href = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
    parts.push(
      <a
        key={`lnk-${start}`}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        className={`underline underline-offset-2 font-semibold break-all transition-opacity hover:opacity-80 ${isOwnMessage
          ? "text-white decoration-white/80"
          : darkMode
            ? "text-cyan-300 decoration-cyan-400/70"
            : "text-cyan-700 decoration-cyan-600/70"
          }`}
      >
        {cleaned}
      </a>
    );

    if (trailing) {
      parts.push(<React.Fragment key={`trl-${start}`}>{trailing}</React.Fragment>);
    }
    lastIndex = start + rawMatched.length;
  }

  if (lastIndex < text.length) {
    parts.push(
      <React.Fragment key={`txt-end-${lastIndex}`}>
        {renderTextWithPickerEmojis(text.slice(lastIndex))}
      </React.Fragment>
    );
  }

  return parts.length > 0 ? parts : renderTextWithPickerEmojis(text);
};

interface LinkPreviewData {
  url: string;
  siteName: string;
  title: string;
  description: string;
  image?: string;
}

const clientLinkPreviewCache = new Map<string, LinkPreviewData>();

const LinkPreviewCard: React.FC<{
  url: string;
  isOwnMessage: boolean;
  darkMode: boolean;
}> = ({ url, isOwnMessage, darkMode }) => {
  const [preview, setPreview] = useState<LinkPreviewData | null>(
    () => clientLinkPreviewCache.get(url) || null
  );

  useEffect(() => {
    let cancelled = false;
    if (clientLinkPreviewCache.has(url)) {
      setPreview(clientLinkPreviewCache.get(url) || null);
      return;
    }
    apiService.getLinkPreview(url).then((data) => {
      if (cancelled) return;
      if (data) {
        clientLinkPreviewCache.set(url, data);
        setPreview(data);
      } else {
        try {
          const parsed = new URL(url);
          const fallback: LinkPreviewData = {
            url,
            siteName: parsed.hostname.replace(/^www\./, ""),
            title: parsed.hostname.replace(/^www\./, ""),
            description: parsed.pathname && parsed.pathname !== "/" ? parsed.pathname : url,
          };
          clientLinkPreviewCache.set(url, fallback);
          setPreview(fallback);
        } catch {
          // ignore invalid url
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [url]);

  if (!preview) return null;

  return (
    <a
      href={preview.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className={`mt-2 block rounded-xl border-l-2 p-2.5 transition-colors max-w-[280px] sm:max-w-[320px] ${isOwnMessage
        ? "bg-white/15 hover:bg-white/25 border-white/80 text-white"
        : darkMode
          ? "bg-white/[0.06] hover:bg-white/10 border-cyan-400 text-gray-100"
          : "bg-white hover:bg-gray-50 border-cyan-500 text-slate-900 shadow-xs"
        }`}
    >
      <div className="flex items-start gap-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 mb-0.5">
            <span className={`text-[10px] font-bold uppercase tracking-wide truncate font-display ${isOwnMessage ? "text-cyan-100" : darkMode ? "text-cyan-300" : "text-cyan-600"}`}>
              {preview.siteName}
            </span>
            <ExternalLink className="w-2.5 h-2.5 shrink-0 opacity-70" />
          </div>
          <p className="text-xs font-bold line-clamp-2 leading-snug font-display">
            {preview.title}
          </p>
          {preview.description && (
            <p className={`text-[11px] line-clamp-2 mt-0.5 leading-snug font-body ${isOwnMessage ? "text-white/85" : darkMode ? "text-gray-300" : "text-slate-600"}`}>
              {preview.description}
            </p>
          )}
        </div>
        {preview.image && (
          <img
            src={preview.image}
            alt={preview.title}
            loading="lazy"
            className="w-12 h-12 rounded-lg object-cover shrink-0"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
          />
        )}
      </div>
    </a>
  );
};

interface VoicePlayerProps {
  src: string;
  duration: number;
  isOwnMessage: boolean;
  darkMode: boolean;
}

const VoicePlayer: React.FC<VoicePlayerProps> = ({ src, duration, isOwnMessage, darkMode }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(duration || 0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio(src);
    audioRef.current = audio;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const handleEnded = () => setIsPlaying(false);
    const handleLoadedMetadata = () => {
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
        setAudioDuration(audio.duration);
      }
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);

    if (audio.readyState >= 1 && audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
      setAudioDuration(audio.duration);
    }

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
    };
  }, [src]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(err => console.error("Error playing audio:", err));
      setIsPlaying(true);
    }
  };

  const percentage = audioDuration > 0 ? (currentTime / audioDuration) * 100 : 0;

  return (
    <div className="flex items-center gap-2 flex-1 min-w-0">
      <button
        type="button"
        onClick={togglePlay}
        className={`p-1.5 rounded-full flex-shrink-0 transition-all ${isOwnMessage
          ? "bg-white/20 hover:bg-white/30 text-white"
          : darkMode
            ? "bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400"
            : "bg-cyan-100 hover:bg-cyan-200 text-cyan-600"
          }`}
      >
        {isPlaying ? (
          <Pause className="w-3.5 h-3.5 fill-current" />
        ) : (
          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
        )}
      </button>

      <div className="flex-1 min-w-0">
        {/* Progress Bar Container */}
        <div className={`h-1 w-full rounded-full relative overflow-hidden ${isOwnMessage ? "bg-white/20" : darkMode ? "bg-white/10" : "bg-gray-200"
          }`}>
          <div
            className={`h-full rounded-full transition-all duration-100 ${isOwnMessage ? "bg-white" : "bg-cyan-500"
              }`}
            style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
          />
        </div>

        {/* Time Labels */}
        <div className="flex items-center justify-between mt-0.5 text-[8px] font-body">
          <span className={isOwnMessage ? "text-white/70" : "text-gray-500"}>
            {Math.floor(currentTime / 60)}:{(Math.floor(currentTime) % 60).toString().padStart(2, '0')}
          </span>
          <span className={isOwnMessage ? "text-white/70" : "text-gray-500"}>
            {Math.floor(audioDuration / 60)}:{(Math.floor(audioDuration) % 60).toString().padStart(2, '0')}
          </span>
        </div>
      </div>
    </div>
  );
};

interface MessagesTabProps {
  availableFreelancers?: FreelancerWithStatus[];
  freelancersLoading?: boolean;
  isClient?: boolean;
  onGoToFindFreelancers?: () => void;
  onFreelancersLoaded?: (freelancers: FreelancerWithStatus[]) => void;
}

const MessagesTab: React.FC<MessagesTabProps> = ({
  availableFreelancers = [],
  freelancersLoading = false,
  isClient = true,
  onGoToFindFreelancers,
  onFreelancersLoaded,
}) => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const t = useTranslation();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const ws = useWebSocket();
  const { socket, connected, joinUser, sendMessage, onMessage, offMessage, onMessageError, offMessageError, watchPresence, unwatchPresence, onPresence, offPresence } = ws;
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    if (!user?._id) return [];
    try {
      const raw = localStorage.getItem(`hustlex_convs_${user._id}`);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(() => {
    if (!user?._id) return null;
    const state = location.state as { freelancerId?: string; freelancer?: FreelancerWithStatus } | null;
    const queryUserId = new URLSearchParams(location.search).get("userId");
    const targetId = state?.freelancerId || queryUserId;
    if (!targetId || targetId === user._id) return null;

    try {
      const raw = localStorage.getItem(`hustlex_convs_${user._id}`);
      const cachedConvs: Conversation[] = raw ? JSON.parse(raw) : [];
      const existing = Array.isArray(cachedConvs)
        ? cachedConvs.find((c) => isConvForFreelancer(c, targetId))
        : undefined;
      if (existing) return existing;
    } catch {
      // ignore cache parse errors
    }

    const conversationKey = getNormalizedConversationKey(user._id, targetId);
    const cachedMsgs = getStoredMessages(conversationKey);
    const lastMsg = cachedMsgs[cachedMsgs.length - 1];
    const profile = state?.freelancer?.profile;
    const stateName = state?.freelancer
      ? `${profile?.firstName || ""} ${profile?.lastName || ""}`.trim() || state.freelancer.email
      : "";

    let cachedPeerName = "";
    if (lastMsg) {
      const peerObj =
        (typeof lastMsg.senderId === "object" && String(lastMsg.senderId?._id) === String(targetId)
          ? lastMsg.senderId
          : typeof lastMsg.receiverId === "object" && String(lastMsg.receiverId?._id) === String(targetId)
            ? lastMsg.receiverId
            : lastMsg.sender && String(lastMsg.sender?._id) === String(targetId)
              ? lastMsg.sender
              : null);
      cachedPeerName =
        getNameFromChatUser(peerObj || undefined, "") ||
        lastMsg.receiverName ||
        lastMsg.senderName ||
        "";
    }

    return {
      id: conversationKey,
      freelancerId: targetId,
      freelancerName: stateName || cachedPeerName || "Conversation",
      freelancerEmail:
        state?.freelancer?.email || lastMsg?.receiverEmail || lastMsg?.senderEmail || "",
      lastMessage: lastMsg?.message || "",
      lastMessageTime:
        lastMsg?.timestamp || lastMsg?.createdAt || new Date().toISOString(),
      unreadCount: 0,
      freelancer: state?.freelancer,
    };
  });

  // Live presence of the open chat partner: userId -> { online, lastSeen }
  const [presence, setPresence] = useState<Record<string, { online: boolean; lastSeen?: string | null }>>({});
  const [messages, setMessages] = useState<StoredMessage[]>(() => {
    if (!user?._id) return [];
    const state = location.state as { freelancerId?: string } | null;
    const queryUserId = new URLSearchParams(location.search).get("userId");
    const targetId = state?.freelancerId || queryUserId;
    if (!targetId || targetId === user._id) return [];
    const conversationKey = getNormalizedConversationKey(user._id, targetId);
    return getStoredMessages(conversationKey).filter(
      (msg) =>
        isMessageInConversation(msg, user._id, targetId) &&
        msg.action !== "conversation_started" &&
        (msg.message || msg.voiceData || (msg.files && msg.files.length > 0))
    );
  });

  // In-memory message cache & background prefetcher for instant (0ms) thread switching
  const prefetchedMessagesRef = useRef<Record<string, StoredMessage[]>>({});
  const prefetchingKeysRef = useRef<Set<string>>(new Set());

  const prefetchConversationMessages = React.useCallback(
    async (conv: Conversation) => {
      if (!user?._id || !conv?.freelancerId) return;
      const conversationKey = getNormalizedConversationKey(user._id, conv.freelancerId);
      if (prefetchedMessagesRef.current[conversationKey] || prefetchingKeysRef.current.has(conversationKey)) {
        return;
      }
      prefetchingKeysRef.current.add(conversationKey);
      try {
        const backendConversationId = conversationKey.replace("conversation_", "");
        const apiMessages = (await apiService.getConversationMessages(backendConversationId)) as StoredMessage[];
        if (Array.isArray(apiMessages)) {
          const clearedKey = getConversationClearedKey(user._id, conv.freelancerId);
          const clearedAtRaw = localStorage.getItem(clearedKey);
          const clearedAt = clearedAtRaw ? new Date(clearedAtRaw).getTime() : null;
          const filtered = apiMessages
            .filter((msg) => isMessageInConversation(msg, user._id, conv.freelancerId))
            .filter((msg) => msg.action !== "conversation_started" && (msg.message || msg.voiceData || (msg.files && msg.files.length > 0)))
            .filter((msg) => {
              if (!clearedAt) return true;
              const timestamp = msg.createdAt || msg.timestamp || "";
              return new Date(timestamp).getTime() > clearedAt;
            });
          prefetchedMessagesRef.current[conversationKey] = filtered;
          try {
            localStorage.setItem(conversationKey, JSON.stringify(filtered));
          } catch {
            // ignore quota errors
          }
        }
      } catch {
        // ignore background prefetch errors
      } finally {
        prefetchingKeysRef.current.delete(conversationKey);
      }
    },
    [user?._id]
  );

  // Prefetch top conversations in the background once the list is ready
  useEffect(() => {
    if (!user?._id || conversations.length === 0) return;
    conversations.slice(0, 8).forEach((conv) => {
      void prefetchConversationMessages(conv);
    });
  }, [user?._id, conversations, prefetchConversationMessages]);

  // Persist conversations cache for instant next-open hydration
  useEffect(() => {
    if (!user?._id) return;
    try {
      if (conversations.length === 0) {
        localStorage.removeItem(`hustlex_convs_${user._id}`);
      } else {
        localStorage.setItem(`hustlex_convs_${user._id}`, JSON.stringify(conversations));
      }
    } catch {
      // ignore storage quota errors
    }
  }, [user?._id, conversations]);
  const [newMessage, setNewMessage] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const columnsContainerRef = useRef<HTMLDivElement>(null);
  const [leftColWidth, setLeftColWidth] = useState<number>(340);
  const [rightColWidth, setRightColWidth] = useState<number>(340);
  const [activeResizer, setActiveResizer] = useState<"left" | "right" | null>(null);
  const [sending, setSending] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlayingRecording, setIsPlayingRecording] = useState(false);
  const [showVideoCallModal, setShowVideoCallModal] = useState(false);

  // Silently ensure Web Push is always subscribed for the logged-in user
  useEffect(() => {
    if (!user || !isPushSupported()) return;

    let cancelled = false;
    const trySubscribe = async () => {
      if (cancelled || Notification.permission === "denied") return;
      await subscribeToPushNotifications().catch(() => { });
    };

    trySubscribe();

    if (Notification.permission === "default") {
      const onFirstClick = () => {
        trySubscribe();
      };
      window.addEventListener("click", onFirstClick, { once: true });
      return () => {
        cancelled = true;
        window.removeEventListener("click", onFirstClick);
      };
    }

    return () => {
      cancelled = true;
    };
  }, [user]);
  const [callStatus, setCallStatus] = useState<'idle' | 'calling' | 'connected' | 'ended'>('idle');
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [callDuration, setCallDuration] = useState(0);
  const [callDialog, setCallDialog] = useState<{ phone: string; name: string } | null>(null);
  const [messageMenuOpen, setMessageMenuOpen] = useState<string | null>(null);
  const [chatHeaderMenuOpen, setChatHeaderMenuOpen] = useState(false);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [replyToMessage, setReplyToMessage] = useState<{ id: string; text: string; senderName?: string } | null>(null);
  const [highlightedMessageId, setHighlightedMessageId] = useState<string | null>(null);

  const scrollToMessageById = (targetId: string) => {
    if (!targetId) return;
    const el = document.querySelector(`[data-message-id="${targetId}"]`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      setHighlightedMessageId(targetId);
      setTimeout(() => {
        setHighlightedMessageId((curr) => (curr === targetId ? null : curr));
      }, 1600);
    }
  };
  const [pinnedMessageIds, setPinnedMessageIds] = useState<string[]>([]);
  const [selectedMessageIds, setSelectedMessageIds] = useState<string[]>([]);
  const [activePinnedIndex, setActivePinnedIndex] = useState(0);
  const [showPinnedList, setShowPinnedList] = useState(false);

  useEffect(() => {
    setSelectedMessageIds([]);
    setActivePinnedIndex(0);
    setShowPinnedList(false);
    if (!selectedConversation?.id) {
      setPinnedMessageIds([]);
      return;
    }
    try {
      const raw = localStorage.getItem(`hustlex_pinned_${selectedConversation.id}`);
      const parsed = raw ? JSON.parse(raw) : [];
      setPinnedMessageIds(Array.isArray(parsed) ? parsed : []);
    } catch {
      setPinnedMessageIds([]);
    }
  }, [selectedConversation?.id]);

  useEffect(() => {
    if (!selectedConversation?.id) return;
    try {
      localStorage.setItem(
        `hustlex_pinned_${selectedConversation.id}`,
        JSON.stringify(pinnedMessageIds)
      );
    } catch {
      // ignore storage quota errors
    }
  }, [selectedConversation?.id, pinnedMessageIds]);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileFreelancer, setProfileFreelancer] = useState<FreelancerWithStatus | null>(null);
  const [previewImage, setPreviewImage] = useState<{ url: string; name: string } | null>(null);
  const freelancersDirectoryRef = useRef<FreelancerWithStatus[]>([]);
  const messageMenuRef = useRef<HTMLDivElement>(null);

  const [browseFreelancers, setBrowseFreelancers] = useState<FreelancerWithStatus[]>([]);
  const [browseLoadError, setBrowseLoadError] = useState<string | null>(null);
  const [browseJobRequired, setBrowseJobRequired] = useState<{ locked: boolean; hasPendingJob: boolean }>({
    locked: false,
    hasPendingJob: false,
  });
  const [sendBlockError, setSendBlockError] = useState<{
    message: string;
    code?: string;
    hasPendingJob?: boolean;
  } | null>(null);
  const [threadLock, setThreadLock] = useState<{
    locked: boolean;
    code?: string;
    message?: string;
    hasPendingJob?: boolean;
  }>({ locked: false });

  const loadMessagingDirectory = async (): Promise<FreelancerWithStatus[]> => {
    if (availableFreelancers.length > 0) {
      return availableFreelancers;
    }
    if (isClient) {
      return fetchFreelancerDirectory();
    }
    const clients = await apiService.getClients();
    return clients.map((c) => ({
      ...c,
      status: "offline" as const,
      lastActive: undefined,
    })) as unknown as FreelancerWithStatus[];
  };

  useEffect(() => {
    if (availableFreelancers.length > 0) {
      freelancersDirectoryRef.current = availableFreelancers;
      setBrowseFreelancers([]);
    }
  }, [availableFreelancers, user?._id]);

  useEffect(() => {
    if (availableFreelancers.length > 0 || freelancersLoading) return;
    if (!user?._id) return;

    let cancelled = false;
    (async () => {
      try {
        const list = await loadMessagingDirectory();
        if (cancelled) return;
        freelancersDirectoryRef.current = list;
        setBrowseFreelancers([]);
        onFreelancersLoaded?.(list);
        setBrowseLoadError(null);
        setBrowseJobRequired({ locked: false, hasPendingJob: false });
      } catch (error: unknown) {
        if (!cancelled) {
          const err = error as {
            response?: { data?: { message?: string; code?: string; hasPendingJob?: boolean }; status?: number };
            message?: string;
          };
          const isJobGate =
            err?.response?.status === 403 && err?.response?.data?.code === "JOB_REQUIRED";
          if (isJobGate) {
            try {
              localStorage.removeItem("freelancers_cache");
            } catch {
              // ignore storage errors
            }
            setBrowseJobRequired({
              locked: true,
              hasPendingJob: Boolean(err?.response?.data?.hasPendingJob),
            });
          } else {
            setBrowseJobRequired({ locked: false, hasPendingJob: false });
          }
          setBrowseLoadError(
            err?.response?.data?.message ||
            (err?.response?.status === 403
              ? isClient
                ? "You need a client account to message freelancers."
                : "You need a freelancer account to message clients."
              : isClient
                ? "Could not load freelancers. Start the backend and sign in as a client."
                : "Could not load clients. Start the backend and sign in as a freelancer.")
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isClient, user?._id, availableFreelancers.length, freelancersLoading, onFreelancersLoaded]);

  const startConversationWithFreelancer = (freelancer: FreelancerWithStatus) => {
    if (!user?._id || freelancer._id === user._id) return;

    const conversationKey = getNormalizedConversationKey(user._id, freelancer._id);
    const conv: Conversation = {
      id: conversationKey,
      freelancerId: freelancer._id,
      freelancerName: getFreelancerDisplayName(freelancer),
      freelancerEmail: freelancer.email || "",
      lastMessage: "",
      lastMessageTime: new Date().toISOString(),
      unreadCount: 0,
      freelancer,
    };

    if (!localStorage.getItem(conversationKey)) {
      localStorage.setItem(conversationKey, JSON.stringify([]));
    }

    setConversations((prev) => {
      const existing = prev.find((c) => c.freelancerId === freelancer._id);
      if (existing) return prev;
      return [conv, ...prev];
    });
    setSelectedConversation(conv);
    const clearedAtRaw = localStorage.getItem(getConversationClearedKey(user._id, freelancer._id));
    const clearedAt = clearedAtRaw ? new Date(clearedAtRaw).getTime() : null;
    setMessages(
      getStoredMessages(conversationKey).filter(
        (msg) =>
          isMessageInConversation(msg, user._id, freelancer._id) &&
          msg.action !== "conversation_started" &&
          (msg.message || msg.voiceData || (msg.files && msg.files.length > 0)) &&
          (!clearedAt || new Date(msg.createdAt || msg.timestamp || "").getTime() > clearedAt)
      )
    );
  };

  const openFreelancerProfile = (conversation: Conversation) => {
    if (!conversation?.freelancerId) {
      alert("Could not load this user's profile.");
      return;
    }
    const targetPath = isClient
      ? `/freelancers/${conversation.freelancerId}`
      : `/clients/${conversation.freelancerId}`;
    navigate(targetPath);
  };
  const chatHeaderMenuRef = useRef<HTMLDivElement>(null);
  const emojiPickerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Request notification permission on mount
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  // Listen for message edit events from WebSocket (works for both sender and receiver)
  useEffect(() => {
    if (!socket) return;

    const handleMessageEdit = (data: StoredMessage) => {
      console.log("📝 Received message edit event:", data);

      // Check if we have a selected conversation
      if (!selectedConversation || !user?._id) {
        console.log("⏭️ No selected conversation, skipping edit");
        return;
      }

      const conversationKey = getNormalizedConversationKey(user._id, selectedConversation.freelancerId);
      const backendConversationId = [user._id, selectedConversation.freelancerId].sort().join("_");

      // Extract IDs for comparison
      const dataSenderId = getUserId(data.senderId);
      const dataReceiverId = getUserId(data.receiverId);
      const dataConversationId = data.conversationId;

      // Check if this edit is for the current conversation
      const isCurrentConversation =
        dataConversationId === backendConversationId ||
        dataConversationId === conversationKey ||
        (dataSenderId && dataReceiverId && (
          (dataSenderId.toString() === user._id.toString() && dataReceiverId.toString() === selectedConversation.freelancerId.toString()) ||
          (dataReceiverId.toString() === user._id.toString() && dataSenderId.toString() === selectedConversation.freelancerId.toString())
        ));

      if (isCurrentConversation) {
        const editId = data.messageId || data._id || data.id;
        console.log("✅ Updating message in current conversation:", editId, "New text:", data.message);

        // Update message in state immediately (real-time)
        setMessages((prev) => {
          const updated = prev.map((msg) => {
            const msgId = (msg._id || msg.id)?.toString();
            const editIdStr = editId?.toString();

            if (msgId === editIdStr) {
              console.log("🔄 Found matching message, updating:", msgId);
              return {
                ...msg,
                message: data.message,
                editedAt: data.editedAt || new Date().toISOString(),
                isEdited: true,
              };
            }
            return msg;
          });

          // Log if message wasn't found
          const found = updated.some((msg) => {
            const msgId = (msg._id || msg.id)?.toString();
            return msgId === editId?.toString();
          });
          if (!found) {
            console.warn("⚠️ Message not found in current messages list:", editId);
          }

          // Update conversation list if this is the last message
          const lastMessage = updated[updated.length - 1];
          if (lastMessage && (lastMessage._id?.toString() === editId?.toString() || lastMessage.id?.toString() === editId?.toString())) {
            setConversations((prevConvs) =>
              prevConvs.map((conv) => {
                if (isConvForFreelancer(conv, selectedConversation.freelancerId)) {
                  return {
                    ...conv,
                    lastMessage: data.message,
                  };
                }
                return conv;
              })
            );
          }

          return updated;
        });

        // Update localStorage
        try {
          const storedMessages = getStoredMessages(conversationKey);
          const updatedMessages = storedMessages.map((msg) => {
            const msgId = (msg._id || msg.id)?.toString();
            const editIdStr = editId?.toString();

            if (msgId === editIdStr) {
              return {
                ...msg,
                message: data.message,
                editedAt: data.editedAt || new Date().toISOString(),
                isEdited: true,
              };
            }
            return msg;
          });
          localStorage.setItem(conversationKey, JSON.stringify(updatedMessages));
          console.log("💾 Updated localStorage");
        } catch (error) {
          console.error("❌ Error updating localStorage for edit:", error);
        }
      } else {
        console.log("⏭️ Edit is for different conversation, skipping");
      }
    };

    socket.on("messageEdited", handleMessageEdit);

    return () => {
      socket.off("messageEdited", handleMessageEdit);
    };
  }, [socket, selectedConversation, user?._id]);

  // Real-time delete/clear broadcasts from the backend — mirror the local removal
  // so both participants see the same view without needing a refresh.
  useEffect(() => {
    if (!socket || !user?._id) return;

    const handleMessageDeleted = (data: { messageId: string; conversationId: string }) => {
      if (!data?.messageId) return;
      setMessages((prev) =>
        prev.filter((msg) => {
          const mId = msg._id || msg.id;
          return !(mId && String(mId) === String(data.messageId));
        })
      );
      // Sync localStorage even if the conversation is not currently open
      const convKeyFromEvent = data.conversationId
        ? `conversation_${data.conversationId}`
        : selectedConversation
          ? getNormalizedConversationKey(user._id, selectedConversation.freelancerId)
          : "";
      if (convKeyFromEvent) {
        const stored = getStoredMessages(convKeyFromEvent);
        if (stored.length > 0) {
          const next = stored.filter((msg) => {
            const mId = msg._id || msg.id;
            return !(mId && String(mId) === String(data.messageId));
          });
          localStorage.setItem(convKeyFromEvent, JSON.stringify(next));
        }
      }
    };

    const handleConversationCleared = (data: { conversationId: string; clearedBy?: string }) => {
      if (!data?.conversationId) return;
      const targetConvKey = `conversation_${data.conversationId}`;
      localStorage.removeItem(targetConvKey);
      setConversations((prev) =>
        prev.filter((conv) => {
          const convBackendId = getNormalizedConversationKey(user._id, conv.freelancerId).replace(/^conversation_/, "");
          return convBackendId !== data.conversationId;
        })
      );
      if (selectedConversation) {
        const myBackendId = getNormalizedConversationKey(user._id, selectedConversation.freelancerId).replace(/^conversation_/, "");
        if (myBackendId === data.conversationId) {
          setMessages([]);
          setSelectedConversation(null);
          const clearedAt = new Date().toISOString();
          localStorage.setItem(getConversationClearedKey(user._id, selectedConversation.freelancerId), clearedAt);
          lastProcessedFreelancerIdRef.current = null;
          try { window.history.replaceState({}, ""); } catch { /* no-op */ }
        }
      }
    };

    const handleMessagesRead = (data: { conversationId?: string; readerId?: string; readAt?: string }) => {
      if (!selectedConversation || !user?._id) return;
      const expectedConvId = [user._id, selectedConversation.freelancerId].sort().join("_");
      if (
        data?.conversationId === expectedConvId ||
        isSameUser(data?.readerId, selectedConversation.freelancerId)
      ) {
        setMessages((prev) =>
          prev.map((m) =>
            isSameUser(m.senderId ?? m.sender, user._id) && !m.read
              ? { ...m, read: true, readAt: data.readAt || new Date().toISOString() }
              : m
          )
        );
        const convKey = getNormalizedConversationKey(user._id, selectedConversation.freelancerId);
        const stored = getStoredMessages(convKey);
        if (stored.length > 0) {
          localStorage.setItem(
            convKey,
            JSON.stringify(
              stored.map((m) =>
                isSameUser(m.senderId ?? m.sender, user._id) && !m.read
                  ? { ...m, read: true, readAt: data.readAt || new Date().toISOString() }
                  : m
              )
            )
          );
        }
      }
    };

    socket.on("messageDeleted", handleMessageDeleted);
    socket.on("conversationCleared", handleConversationCleared);
    socket.on("messagesRead", handleMessagesRead);

    return () => {
      socket.off("messageDeleted", handleMessageDeleted);
      socket.off("conversationCleared", handleConversationCleared);
      socket.off("messagesRead", handleMessagesRead);
    };
  }, [socket, selectedConversation, user?._id]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const callTimerRef = useRef<NodeJS.Timeout | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastProcessedFreelancerIdRef = useRef<string | null>(null);
  const conversationsRef = useRef<Conversation[]>([]);
  const selectedConversationRef = useRef<Conversation | null>(null);
  const processedMessageIdsRef = useRef<Set<string>>(new Set());
  const userRef = useRef<typeof user>(user);

  // Keep refs in sync with state
  useEffect(() => {
    selectedConversationRef.current = selectedConversation;
  }, [selectedConversation]);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  // Join user to WebSocket when connected
  useEffect(() => {
    if (connected && user?._id) {
      console.log("✅ Joining WebSocket room for user:", user._id);
      joinUser(user._id);
    }
  }, [connected, user?._id, joinUser]);

  // Subscribe to live presence updates coming from the server
  useEffect(() => {
    const handlePresence = (data: { userId: string; online: boolean; lastSeen?: string | null }) => {
      if (!data?.userId) return;
      const key = String(data.userId);
      setPresence((prev) => ({
        ...prev,
        [key]: { online: !!data.online, lastSeen: data.lastSeen ?? prev[key]?.lastSeen },
      }));
    };
    onPresence(handlePresence);
    return () => offPresence(handlePresence);
  }, [onPresence, offPresence]);

  // Watch the currently open chat partner so the header shows real presence
  useEffect(() => {
    const targetId = selectedConversation?.freelancerId;
    if (!targetId || !connected) return;
    watchPresence(targetId);
    return () => unwatchPresence(targetId);
  }, [connected, selectedConversation?.freelancerId, watchPresence, unwatchPresence]);

  // Listen for real-time messages - uses refs to avoid re-registration
  useEffect(() => {
    const handleNewMessage = (messageData: StoredMessage) => {
      console.log("📨 MessagesTab handleNewMessage called!");
      console.log("📨 Received message via WebSocket:", messageData);

      // Get current values from refs
      const currentUser = userRef.current;
      const currentSelectedConv = selectedConversationRef.current;

      console.log("📥 Message details:", {
        messageId: messageData._id || messageData.id,
        senderId: getUserId(messageData.senderId),
        receiverId: getUserId(messageData.receiverId),
        message: messageData.message,
        currentUserId: currentUser?._id,
        selectedConvFreelancerId: currentSelectedConv?.freelancerId,
      });

      // Check if this is an edit action
      if (messageData.action === 'edit' || messageData.isEdit) {
        console.log("📝 Received message edit event");
        // Update existing message instead of adding new one
        setMessages((prev) =>
          prev.map((msg) =>
            (msg._id || msg.id) === (messageData.messageId || messageData._id)
              ? {
                ...msg,
                message: messageData.message,
                editedAt: messageData.editedAt || new Date().toISOString(),
                isEdited: true,
              }
              : msg
          )
        );

        // Update in localStorage
        if (currentSelectedConv && currentUser?._id) {
          const conversationKey = getNormalizedConversationKey(currentUser._id, currentSelectedConv.freelancerId);
          const storedMessages = getStoredMessages(conversationKey);
          const updatedMessages = storedMessages.map((msg) =>
            (msg._id || msg.id) === (messageData.messageId || messageData._id)
              ? {
                ...msg,
                message: messageData.message,
                editedAt: messageData.editedAt || new Date().toISOString(),
                isEdited: true,
              }
              : msg
          );
          localStorage.setItem(conversationKey, JSON.stringify(updatedMessages));
        }
        return;
      }

      // Normalize conversationId format
      const senderId = getUserId(messageData.senderId);
      const receiverId = getUserId(messageData.receiverId);
      const backendConversationId = messageData.conversationId || [senderId, receiverId].sort().join("_");
      const targetFreelancerId = senderId === currentUser?._id ? receiverId : senderId;
      const frontendConversationId = getNormalizedConversationKey(currentUser?._id || "", targetFreelancerId || "");

      // Check if this is our own message (sender receiving confirmation)
      const isOwnMessage = isSameUser(messageData.senderId, currentUser?._id);

      // Check for duplicates using message ID only
      const messageId = messageData._id || messageData.id;
      if (messageId) {
        if (processedMessageIdsRef.current.has(messageId)) {
          console.log("⏭️ Duplicate message detected (ID:", messageId + "), skipping");
          return;
        }
        processedMessageIdsRef.current.add(messageId);
      }

      // Check if this message belongs to the currently selected conversation
      const isCurrentConversation = Boolean(
        currentSelectedConv && (
          getConversationKey(currentSelectedConv) === frontendConversationId ||
          getConversationKey(currentSelectedConv) === backendConversationId ||
          currentSelectedConv.freelancerId === targetFreelancerId
        )
      );

      // For sender's own messages: try to replace temp message instead of adding new one (only if viewing that conversation)
      if (isOwnMessage && isCurrentConversation) {
        console.log("📨 Sender receiving confirmation for own message:", {
          messageId: messageData._id || messageData.id,
          message: messageData.message,
          senderId,
          receiverId,
        });

        setMessages((prev) => {
          console.log("🔍 Searching for temp message in state, total messages:", prev.length);

          // Find temp message with matching content
          const tempIndex = prev.findIndex((m, idx) => {
            const mId = m._id || m.id;
            const clientId = messageData.clientMessageId;
            if (clientId && (mId === clientId || m.clientMessageId === clientId)) {
              return true;
            }
            const isTemp = mId && String(mId).startsWith("temp_");
            const matchesSender = isSameUser(m.senderId, senderId);
            const matchesReceiver = isSameUser(m.receiverId, receiverId);
            const matchesContent = m.message === messageData.message;

            if (isTemp) {
              console.log(`  Message ${idx}: temp=${isTemp}, sender=${matchesSender}, receiver=${matchesReceiver}, content=${matchesContent}`, mId);
            }

            return isTemp && matchesSender && matchesReceiver && matchesContent;
          });

          if (tempIndex !== -1) {
            console.log("✅ Found temp message at index", tempIndex, "- replacing with confirmed message");
            const updated = [...prev];
            updated[tempIndex] = {
              ...messageData,
              files: messageData.files || [],
              voiceData: messageData.voiceData,
              voiceDuration: messageData.voiceDuration,
              messageType: messageData.messageType,
            };
            return updated;
          }

          console.log("⚠️ No temp message found, checking if real message already exists");
          // If no temp message found, check if real message already exists
          const exists = prev.some(m => {
            const mId = m._id || m.id;
            const matches = mId === messageId;
            if (matches) {
              console.log("  Found existing message with ID:", mId);
            }
            return matches;
          });

          if (exists) {
            console.log("⏭️ Message already exists, skipping");
            return prev;
          }

          console.log("➕ Adding confirmed message (no temp found)");
          return [...prev, {
            ...messageData,
            files: messageData.files || [],
            voiceData: messageData.voiceData,
            voiceDuration: messageData.voiceDuration,
            messageType: messageData.messageType,
          }];
        });

        // Scroll to bottom
        setTimeout(() => {
          messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);

        // Still need to persist and update conversation list, so don't return here
        // Continue to the persistence logic below
      }

      console.log("🔍 Message analysis:", {
        isCurrentConversation,
        isOwnMessage,
        targetFreelancerId,
        selectedConvId: currentSelectedConv?.freelancerId,
      });

      // If this message belongs to the current conversation, add/replace it in messages
      if (isCurrentConversation) {
        console.log("✅ Message belongs to current conversation, adding to UI");

        // Show browser notification (only for received messages, not own)
        if (!isOwnMessage && Notification.permission === "granted") {
          new Notification("New Message", {
            body: messageData.message,
            icon: "/Logo.png",
          });
        }

        // For sender's own messages: handled above (temp message replacement)
        // For receiver's messages: add to state and mark as read in real time
        if (!isOwnMessage) {
          if (socket && connected) {
            socket.emit("markRead", {
              conversationId: backendConversationId,
              peerId: senderId,
            });
          }
          setMessages((prev) => {
            // Check if message already exists (avoid duplicates)
            const exists = prev.some(m =>
              (m._id || m.id) === (messageData._id || messageData.id)
            );
            if (exists) {
              console.log("⏭️ Message already exists in state, skipping");
              return prev;
            }
            console.log("➕ Adding new message to current conversation");
            return [...prev, {
              ...messageData,
              files: messageData.files || [],
              voiceData: messageData.voiceData,
              voiceDuration: messageData.voiceDuration,
              messageType: messageData.messageType,
            }];
          });
          // Scroll to bottom
          setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
          }, 100);
        }
      } else {
        console.log("ℹ️ Message for different conversation, updating conversation list only");
      }

      // Persist incoming message to localStorage (always, even if not current conversation)
      const localKey = getNormalizedConversationKey(currentUser?._id || "", targetFreelancerId || "");
      persistMessageToLocalStorage(localKey, {
        _id: messageData._id,
        id: messageData.id,
        senderId,
        receiverId,
        message: messageData.message,
        messageType: messageData.messageType,
        voiceData: messageData.voiceData,
        voiceDuration: messageData.voiceDuration,
        files: messageData.files || [],
        createdAt: messageData.createdAt || new Date().toISOString(),
        senderName: getNameFromChatUser(messageData.sender, messageData.sender?.email || ""),
        receiverName: getNameFromChatUser(messageData.receiver, messageData.receiver?.email || ""),
        sender: messageData.sender,
        receiver: messageData.receiver,
      });

      // Always update conversation list (even for non-current conversations)
      const isSenderOwnMessage = isSameUser(messageData.senderId, currentUser?._id);
      const shouldIncrementUnread = !isSenderOwnMessage && !isCurrentConversation;

      setConversations((prev) => {
        const normalizedKey = getNormalizedConversationKey(currentUser?._id || "", targetFreelancerId || "");
        const existingConv = prev.find(
          (conv) => isConvForFreelancer(conv, targetFreelancerId)
        );

        if (existingConv) {
          const updated = prev.map((conv) =>
            isConvForFreelancer(conv, targetFreelancerId)
              ? {
                ...conv,
                lastMessage: messageData.message,
                lastMessageTime: messageData.createdAt || new Date().toISOString(),
                unreadCount: isCurrentConversation
                  ? 0
                  : (conv.unreadCount || 0) + (shouldIncrementUnread ? 1 : 0),
              }
              : conv
          );
          // Remove duplicates
          const seen = new Set<string>();
          return updated.filter(conv => {
            if (conv.freelancerId && seen.has(String(conv.freelancerId))) return false;
            if (conv.freelancerId) seen.add(String(conv.freelancerId));
            return true;
          }).sort((a, b) =>
            new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
          );
        } else {
          const alreadyExists = prev.some(
            (conv) => isConvForFreelancer(conv, targetFreelancerId)
          );
          if (alreadyExists) {
            return prev.map((conv) =>
              isConvForFreelancer(conv, targetFreelancerId)
                ? {
                  ...conv,
                  lastMessage: messageData.message,
                  lastMessageTime: messageData.createdAt || new Date().toISOString(),
                  unreadCount: isCurrentConversation
                    ? 0
                    : (conv.unreadCount || 0) + (shouldIncrementUnread ? 1 : 0),
                }
                : conv
            ).sort((a, b) =>
              new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
            );
          }

          const profile = messageData.sender?.profile || {};
          const senderName = `${profile.firstName || ""} ${profile.lastName || ""}`.trim() || messageData.sender?.email || "Unknown";
          const fallbackName = currentSelectedConv?.freelancerName || senderName;
          const fallbackEmail = currentSelectedConv?.freelancerEmail || messageData.sender?.email || "";

          const newConv = {
            id: normalizedKey,
            freelancerId: targetFreelancerId,
            freelancerName: isSenderOwnMessage ? fallbackName : senderName,
            freelancerEmail: isSenderOwnMessage ? fallbackEmail : (messageData.sender?.email || ""),
            lastMessage: messageData.message,
            lastMessageTime: messageData.createdAt || new Date().toISOString(),
            unreadCount: shouldIncrementUnread ? 1 : 0,
          };

          const seen = new Set<string>();
          const deduplicated = prev.filter(conv => {
            if (conv.freelancerId && seen.has(String(conv.freelancerId))) return false;
            if (conv.freelancerId) seen.add(String(conv.freelancerId));
            return true;
          });

          return [newConv, ...deduplicated].sort((a, b) =>
            new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
          );
        }
      });
    };

    onMessage(handleNewMessage);
    console.log("✅ WebSocket message listener registered");

    const handleSocketMessageError = (payload: any) => {
      if (!payload) return;
      const errMsg = payload.error || payload.message || "Unable to send message.";
      if (["JOB_REQUIRED", "INVITE_REQUIRED", "JOB_CLOSED"].includes(payload.code)) {
        setThreadLock({
          locked: true,
          code: payload.code,
          message: errMsg,
          hasPendingJob: Boolean(payload.hasPendingJob),
        });
      }
      setSendBlockError({
        message: errMsg,
        code: payload.code,
        hasPendingJob: Boolean(payload.hasPendingJob),
      });

      const failedClientId = payload.clientMessageId;
      if (failedClientId) {
        setMessages((prev) =>
          prev.filter((m) => (m._id || m.id) !== failedClientId && m.clientMessageId !== failedClientId)
        );
        const currentUser = userRef.current;
        const currentSel = selectedConversationRef.current;
        if (currentUser?._id && currentSel?.freelancerId) {
          const convKey = getNormalizedConversationKey(currentUser._id, currentSel.freelancerId);
          const stored = getStoredMessages(convKey).filter(
            (m) => m.id !== failedClientId && m._id !== failedClientId
          );
          try {
            localStorage.setItem(convKey, JSON.stringify(stored));
          } catch {
            // ignore storage errors
          }
        }
      }
    };
    onMessageError(handleSocketMessageError);

    return () => {
      offMessage(handleNewMessage);
      offMessageError(handleSocketMessageError);
      console.log("🔌 WebSocket message listener removed");
    };
  }, [user?._id, onMessage, offMessage, onMessageError, offMessageError]); // Removed selectedConversation from dependencies!

  useEffect(() => {
    setSendBlockError(null);
    setThreadLock({ locked: false });
  }, [selectedConversation?.freelancerId]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Load conversations from localStorage
  useEffect(() => {
    if (!user?._id) return;

    const loadConversations = async () => {
      if (freelancersDirectoryRef.current.length === 0) {
        if (availableFreelancers.length > 0) {
          freelancersDirectoryRef.current = availableFreelancers;
        } else {
          try {
            freelancersDirectoryRef.current = await loadMessagingDirectory();
          } catch (err) {
            console.warn("Could not load messaging directory, continuing with localStorage only:", err);
            freelancersDirectoryRef.current = [];
          }
        }
      }
      const directory = freelancersDirectoryRef.current;

      const allKeys = Object.keys(localStorage);
      const conversationKeys = allKeys.filter(
        (key) =>
          key.startsWith("conversation_") &&
          !key.startsWith("conversation_cleared_") &&
          key.includes(user._id)
      );

      const convs: Conversation[] = [];
      const processedOtherIds = new Set<string>();

      for (const key of conversationKeys) {
        const parts = key.split("_");
        const id1 = parts[1];
        const id2 = parts[2];
        if (!id1 || !id2) continue;
        // Skip self-conversations (same ID twice)
        if (id1 === id2) {
          localStorage.removeItem(key);
          continue;
        }
        const otherId = id1 === user._id ? id2 : id1;
        if (!otherId || otherId === user._id) continue;

        const normalizedKey = getNormalizedConversationKey(user._id, otherId);
        const rawConversationMessages = getStoredMessages(key).filter((m) =>
          isMessageInConversation(m, user._id, otherId)
        );

        // If this conversation was cleared, drop messages older than the clearedAt marker.
        const clearedKeyForPair = getConversationClearedKey(user._id, otherId);
        const clearedAtRaw = localStorage.getItem(clearedKeyForPair);
        const clearedAtTs = clearedAtRaw ? new Date(clearedAtRaw).getTime() : null;
        const conversationMessages = clearedAtTs
          ? rawConversationMessages.filter((m) => {
            const t = m.createdAt || m.timestamp || "";
            return new Date(t).getTime() > clearedAtTs;
          })
          : rawConversationMessages;

        // If explicitly cleared and no new messages arrived, skip
        if (clearedAtTs && conversationMessages.length === 0) {
          if (rawConversationMessages.length > 0) {
            localStorage.removeItem(normalizedKey);
          }
          continue;
        }

        const realMessages = conversationMessages.filter(
          (m) => m.action !== "conversation_started" && (m.message || m.voiceData || (m.files && m.files.length > 0))
        );
        const lastMessage = realMessages.length > 0 ? realMessages[realMessages.length - 1] : null;

        // Migrate to normalized key if needed (merge messages)
        if (key !== normalizedKey) {
          const existing = getStoredMessages(normalizedKey);
          const merged = [...existing, ...conversationMessages].sort((a, b) => {
            const aTime = a.createdAt || a.timestamp || 0;
            const bTime = b.createdAt || b.timestamp || 0;
            return new Date(aTime).getTime() - new Date(bTime).getTime();
          });
          localStorage.setItem(normalizedKey, JSON.stringify(merged));
          localStorage.removeItem(key);
        }

        if (processedOtherIds.has(otherId)) continue;
        processedOtherIds.add(otherId);

        let freelancer =
          directory.find((f: FreelancerWithStatus) => f._id === otherId) ||
          (await resolveFreelancerById(otherId, directory));

        if (freelancer && !directory.some((f) => f._id === otherId)) {
          directory.push(freelancer);
          freelancersDirectoryRef.current = directory;
        }

        const freelancerName = lastMessage
          ? getOtherPartyNameFromMessage(lastMessage, user._id, otherId, freelancer)
          : getFreelancerDisplayName(freelancer);

        convs.push({
          id: normalizedKey,
          freelancerId: otherId,
          freelancerName,
          freelancerEmail:
            freelancer?.email || lastMessage?.receiverEmail || lastMessage?.senderEmail || "",
          lastMessage: lastMessage?.message || "",
          lastMessageTime:
            lastMessage?.timestamp || lastMessage?.createdAt || new Date().toISOString(),
          unreadCount: 0,
          freelancer,
        });
      }

      // Also merge backend conversations from MongoDB so cross-device and server messages always show
      try {
        const backendConvs = await apiService.getConversations();
        for (const bConv of backendConvs) {
          const lm = bConv?.lastMessage;
          if (!lm) continue;
          const senderIdStr = String(lm.senderId?._id || lm.senderId);
          const receiverIdStr = String(lm.receiverId?._id || lm.receiverId);
          const otherId = senderIdStr === String(user._id) ? receiverIdStr : senderIdStr;
          if (!otherId || otherId === String(user._id)) continue;

          // Check if conversation was cleared after last message
          const clearedKeyForPair = getConversationClearedKey(user._id, otherId);
          const clearedAtRaw = localStorage.getItem(clearedKeyForPair);
          const clearedAtTs = clearedAtRaw ? new Date(clearedAtRaw).getTime() : null;
          const msgTime = new Date(lm.createdAt || lm.timestamp || 0).getTime();
          if (clearedAtTs && msgTime <= clearedAtTs) continue;

          const normalizedKey = getNormalizedConversationKey(user._id, otherId);
          const otherUser = senderIdStr === String(user._id) ? lm.receiverId : lm.senderId;
          let freelancer = directory.find((f: FreelancerWithStatus) => f._id === otherId);

          if (!freelancer && otherUser && typeof otherUser === "object" && otherUser._id) {
            freelancer = {
              _id: String(otherUser._id),
              email: otherUser.email || "",
              profile: otherUser.profile || {},
              roles: [],
              currentRole: "freelancer",
              createdAt: "",
              status: "offline",
              lastActive: undefined,
            } as unknown as FreelancerWithStatus;
          }

          if (!freelancer) {
            freelancer = await resolveFreelancerById(otherId, directory);
          }

          if (freelancer && !directory.some((f) => f._id === otherId)) {
            directory.push(freelancer);
            freelancersDirectoryRef.current = directory;
          }

          if (processedOtherIds.has(otherId)) {
            const existingIdx = convs.findIndex((c) => c.freelancerId === otherId);
            if (existingIdx !== -1) {
              const existing = convs[existingIdx];
              const mergedProfile = {
                ...(existing.freelancer?.profile || {}),
                ...(otherUser && typeof otherUser === "object" ? otherUser.profile || {} : {}),
                ...(freelancer?.profile || {}),
              };
              const mergedFreelancer = (freelancer || existing.freelancer || otherUser)
                ? ({
                  ...(existing.freelancer || {}),
                  ...(otherUser && typeof otherUser === "object" ? otherUser : {}),
                  ...(freelancer || {}),
                  profile: mergedProfile,
                } as FreelancerWithStatus)
                : undefined;
              const serverTs = new Date(lm.createdAt || lm.timestamp || 0).getTime();
              const localTs = new Date(existing.lastMessageTime || 0).getTime();
              convs[existingIdx] = {
                ...existing,
                freelancer: mergedFreelancer,
                freelancerEmail: existing.freelancerEmail || freelancer?.email || otherUser?.email || "",
                unreadCount: bConv.unreadCount ?? existing.unreadCount,
                ...(serverTs > localTs && lm.message
                  ? {
                    lastMessage: lm.message,
                    lastMessageTime: lm.createdAt || lm.timestamp || existing.lastMessageTime,
                  }
                  : {}),
              };
            }
            continue;
          }
          processedOtherIds.add(otherId);

          const freelancerName = getFreelancerDisplayName(
            freelancer,
            otherUser?.profile?.firstName
              ? `${otherUser.profile.firstName || ""} ${otherUser.profile.lastName || ""}`.trim()
              : otherUser?.email || "Unknown"
          );

          convs.push({
            id: normalizedKey,
            freelancerId: otherId,
            freelancerName,
            freelancerEmail: freelancer?.email || otherUser?.email || "",
            lastMessage: lm.message || "",
            lastMessageTime: lm.createdAt || lm.timestamp || new Date().toISOString(),
            unreadCount: bConv.unreadCount || 0,
            freelancer: freelancer || otherUser,
          });
        }
      } catch (err) {
        console.warn("Could not fetch server conversations:", err);
      }

      // Sort by last message time
      const deduped = dedupeConversations(convs).sort(
        (a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
      );
      conversationsRef.current = deduped;
      setConversations(deduped);
      setSelectedConversation((prev) => {
        if (!prev) return prev;
        const matched = deduped.find((c) => isConvForFreelancer(c, prev.freelancerId));
        if (!matched?.freelancer) return prev;
        const prevAvatar = prev.freelancer?.profile?.avatar;
        const nextAvatar = matched.freelancer?.profile?.avatar;
        if (prevAvatar || !nextAvatar) return prev;
        return {
          ...prev,
          freelancer: {
            ...(prev.freelancer || {}),
            ...matched.freelancer,
            profile: {
              ...(prev.freelancer?.profile || {}),
              ...(matched.freelancer.profile || {}),
            },
          } as FreelancerWithStatus,
        };
      });
    };

    loadConversations();

    // Listen for new messages
    const handleMessageSent = () => {
      loadConversations();
    };

    window.addEventListener('messageSent', handleMessageSent);
    return () => {
      window.removeEventListener('messageSent', handleMessageSent);
    };
  }, [user?._id, availableFreelancers]);

  const displayConversations = useMemo(
    () =>
      dedupeConversations(conversations).sort(
        (a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
      ),
    [conversations]
  );

  const [conversationSearch, setConversationSearch] = useState("");
  const [showHeaderSearch, setShowHeaderSearch] = useState(false);
  const headerSearchInputRef = useRef<HTMLInputElement>(null);
  const [showMessageSearch, setShowMessageSearch] = useState(false);
  const [messageSearch, setMessageSearch] = useState("");
  const messageSearchInputRef = useRef<HTMLInputElement>(null);
  const [activeSearchMatchIndex, setActiveSearchMatchIndex] = useState(0);
  const [pendingForward, setPendingForward] = useState<PendingForwardPayload | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    type: "single" | "selected" | "conversation";
    messageId?: string;
    messageIds?: string[];
    conv?: Conversation;
    peerName: string;
    title: string;
  } | null>(null);

  const searchMatchIds = useMemo(() => {
    const mq = messageSearch.trim().toLowerCase();
    if (!mq) return [] as string[];
    return messages
      .filter(
        (m) =>
          (m.message || "").toLowerCase().includes(mq) ||
          (m.files || []).some((f) => (f.name || "").toLowerCase().includes(mq))
      )
      .map((m) => m._id || m.id || `msg_${m.createdAt}_${getUserId(m.senderId ?? m.sender)}`);
  }, [messages, messageSearch]);

  useEffect(() => {
    setActiveSearchMatchIndex(searchMatchIds.length > 0 ? searchMatchIds.length - 1 : 0);
  }, [messageSearch, searchMatchIds.length]);

  useEffect(() => {
    if (searchMatchIds.length === 0) return;
    const targetId = searchMatchIds[activeSearchMatchIndex];
    if (!targetId) return;
    const el = document.querySelector(`[data-message-id="${targetId}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [activeSearchMatchIndex, searchMatchIds]);

  useEffect(() => {
    setShowMessageSearch(false);
    setMessageSearch("");
    setActiveSearchMatchIndex(0);
    if (selectedConversation?.freelancerId) {
      setConversations((prev) =>
        prev.map((c) =>
          isConvForFreelancer(c, selectedConversation.freelancerId) && c.unreadCount > 0
            ? { ...c, unreadCount: 0 }
            : c
        )
      );
    }
  }, [selectedConversation?.id, selectedConversation?.freelancerId]);
  const filteredConversations = useMemo(() => {
    const q = conversationSearch.trim().toLowerCase();
    if (!q) return displayConversations;
    return displayConversations.filter(
      (c) =>
        (c.freelancerName || "").toLowerCase().includes(q) ||
        (c.lastMessage || "").toLowerCase().includes(q)
    );
  }, [displayConversations, conversationSearch]);

  // Update conversations ref when conversations change
  useEffect(() => {
    if (displayConversations.length !== conversations.length) {
      setConversations(displayConversations);
    }
    conversationsRef.current = displayConversations;
  }, [conversations, displayConversations]);

  const getPeerAvatarUrl = (convOrUser: any, fallbackObj?: any): string | null => {
    const raw =
      convOrUser?.freelancer?.profile?.avatar ||
      convOrUser?.freelancer?.profile?.photoUrl ||
      convOrUser?.freelancer?.profile?.profileImage ||
      convOrUser?.freelancer?.companyProfile?.logo ||
      convOrUser?.freelancer?.company?.logo ||
      convOrUser?.profile?.avatar ||
      convOrUser?.profile?.photoUrl ||
      convOrUser?.profile?.profileImage ||
      convOrUser?.companyProfile?.logo ||
      convOrUser?.company?.logo ||
      convOrUser?.avatar ||
      convOrUser?.photoUrl ||
      fallbackObj?.profile?.avatar ||
      fallbackObj?.profile?.photoUrl ||
      fallbackObj?.profile?.profileImage ||
      fallbackObj?.companyProfile?.logo ||
      fallbackObj?.company?.logo ||
      fallbackObj?.avatar ||
      "";
    return raw ? apiService.getFileUrl(raw) : null;
  };

  // Watch live presence for everyone in the conversation list so dots stay honest
  const listPresenceIds = useMemo(
    () => Array.from(new Set(displayConversations.map((c) => c.freelancerId).filter(Boolean).map(String))),
    [displayConversations]
  );
  useEffect(() => {
    if (!connected || listPresenceIds.length === 0) return;
    listPresenceIds.forEach((id) => watchPresence(id));
    return () => listPresenceIds.forEach((id) => unwatchPresence(id));
  }, [connected, listPresenceIds, watchPresence, unwatchPresence]);

  // Auto-select conversation when navigating with freelancer ID
  useEffect(() => {
    console.log("MessagesTab: Checking location.state...", location.state);
    const state = location.state as { freelancerId?: string; freelancer?: FreelancerWithStatus } | null;
    const queryUserId = new URLSearchParams(location.search).get("userId");
    const freelancerId = state?.freelancerId || queryUserId || undefined;
    console.log("MessagesTab: freelancerId is", freelancerId);
    if (freelancerId && user?._id) {
      // Prevent messaging yourself
      if (freelancerId === user._id) {
        console.warn("Cannot message yourself");
        return;
      }

      // Skip if we've already processed this freelancer ID
      if (lastProcessedFreelancerIdRef.current === freelancerId) {
        console.log("MessagesTab: Already processed this freelancerId", freelancerId);
        return;
      }

      const conversationKey = getNormalizedConversationKey(user._id, freelancerId);
      console.log("MessagesTab: conversationKey is", conversationKey);

      const createAndSelectConversation = async () => {
        // Respect a prior "clear chat history": don't resurrect a deleted conversation
        // just because router state survived the reload.
        const clearedKey = getConversationClearedKey(user._id, freelancerId);
        const clearedAtRaw = localStorage.getItem(clearedKey);
        const clearedAt = clearedAtRaw ? new Date(clearedAtRaw).getTime() : null;

        // Check if conversation already exists in conversations list using ref
        const existingConv = conversationsRef.current.find(
          (c) => isConvForFreelancer(c, freelancerId)
        );
        if (existingConv) {
          console.log("MessagesTab: Found existing conversation!");
          setSelectedConversation(existingConv);
          lastProcessedFreelancerIdRef.current = freelancerId;
          return;
        }

        // Check localStorage for existing messages
        const existingMessages = getStoredMessages(conversationKey);
        const liveExistingMessages = clearedAt
          ? existingMessages.filter((m) => {
            const t = m.createdAt || m.timestamp || "";
            return new Date(t).getTime() > clearedAt;
          })
          : existingMessages;
        console.log("MessagesTab: existingMessages in localStorage", existingMessages.length, "live", liveExistingMessages.length);
        let conv: Conversation | null = null;

        if (liveExistingMessages.length > 0) {
          // Select immediately from localStorage cache so messages render without waiting for directory fetch
          const lastMessage = liveExistingMessages[liveExistingMessages.length - 1];
          const cachedName = lastMessage.receiverName || lastMessage.senderName || "Conversation";
          conv = {
            id: conversationKey,
            freelancerId: freelancerId,
            freelancerName: cachedName,
            freelancerEmail: lastMessage.receiverEmail || lastMessage.senderEmail || "",
            lastMessage: lastMessage.message,
            lastMessageTime: lastMessage.timestamp || lastMessage.createdAt || new Date().toISOString(),
            unreadCount: 0,
          };

          // Enrich freelancer metadata in the background without blocking UI
          (async () => {
            if (freelancersDirectoryRef.current.length === 0) {
              freelancersDirectoryRef.current =
                availableFreelancers.length > 0
                  ? availableFreelancers
                  : await loadMessagingDirectory();
            }
            const resolved = await resolveFreelancerById(
              freelancerId,
              freelancersDirectoryRef.current
            );
            if (!resolved) return;
            const resolvedName = getFreelancerDisplayName(resolved, cachedName);
            setConversations((prev) =>
              prev.map((c) =>
                isConvForFreelancer(c, freelancerId)
                  ? { ...c, freelancerName: resolvedName, freelancer: resolved }
                  : c
              )
            );
            setSelectedConversation((prev) =>
              prev && isConvForFreelancer(prev, freelancerId)
                ? { ...prev, freelancerName: resolvedName, freelancer: resolved }
                : prev
            );
          })().catch(() => { });
        } else {
          if (clearedAt) {
            localStorage.removeItem(clearedKey);
          }
          const initialFreelancer: FreelancerWithStatus | undefined = state?.freelancer;
          const profile = initialFreelancer?.profile || {};
          const fullName = initialFreelancer
            ? `${profile.firstName || ""} ${profile.lastName || ""}`.trim() || initialFreelancer.email
            : "Loading...";

          conv = {
            id: conversationKey,
            freelancerId: freelancerId,
            freelancerName: fullName,
            freelancerEmail: initialFreelancer?.email || "",
            lastMessage: "",
            lastMessageTime: new Date().toISOString(),
            unreadCount: 0,
            freelancer: initialFreelancer,
          };

          localStorage.setItem(conversationKey, JSON.stringify([]));

          if (!initialFreelancer) {
            apiService
              .getFreelancersWithStatus()
              .then((freelancers) => {
                const found = freelancers.find((f: FreelancerWithStatus) => f._id === freelancerId);
                if (!found) return;
                const p = found.profile || {};
                const name = `${p.firstName || ""} ${p.lastName || ""}`.trim() || found.email;
                setConversations((prev) =>
                  prev.map((c) =>
                    isConvForFreelancer(c, freelancerId)
                      ? { ...c, freelancerName: name, freelancerEmail: found.email || "", freelancer: found }
                      : c
                  )
                );
                setSelectedConversation((prev) =>
                  prev && isConvForFreelancer(prev, freelancerId)
                    ? { ...prev, freelancerName: name, freelancerEmail: found.email || "", freelancer: found }
                    : prev
                );
              })
              .catch(() => { });
          }
        }

        if (conv) {
          console.log("MessagesTab: Adding conversation to state", conv);
          // Add to conversations list if not already there
          setConversations(prev => {
            const exists = prev.some(
              (c) => getConversationKey(c) === getConversationKey(conv!)
            );
            if (!exists) {
              console.log("MessagesTab: Conversation did NOT exist in prev, adding now!");
              return [conv!, ...prev];
            }
            console.log("MessagesTab: Conversation already exists in prev!");
            return prev;
          });

          // Select the conversation
          setSelectedConversation(conv);
          lastProcessedFreelancerIdRef.current = freelancerId;
        }
      };

      createAndSelectConversation();
    }

    // Reset ref when location state changes to a different freelancer
    if (!freelancerId) {
      lastProcessedFreelancerIdRef.current = null;
    }
  }, [location.state, location.search, user?._id, availableFreelancers]);

  // Load messages for selected conversation
  useEffect(() => {
    if (!selectedConversation || !user?._id) {
      setMessages([]);
      return;
    }

    let cancelled = false;

    const loadMessages = async () => {
      const clearedKey = getConversationClearedKey(user._id, selectedConversation.freelancerId);
      const clearedAtRaw = localStorage.getItem(clearedKey);
      const clearedAt = clearedAtRaw ? new Date(clearedAtRaw).getTime() : null;
      const conversationKey = getNormalizedConversationKey(user._id, selectedConversation.freelancerId);

      // 1. Render cached/prefetched messages immediately (0ms) before network fetch,
      //    always clearing previous conversation's messages if cache is empty.
      const inMemoryCached = prefetchedMessagesRef.current[conversationKey];
      if (inMemoryCached) {
        const filteredMem = inMemoryCached.filter((msg) => {
          if (!clearedAt) return true;
          const timestamp = msg.createdAt || msg.timestamp || "";
          return new Date(timestamp).getTime() > clearedAt;
        });
        setMessages(filteredMem);
      } else {
        const rawStored = getStoredMessages(conversationKey);
        const validStored = rawStored.filter((msg) =>
          isMessageInConversation(msg, user._id, selectedConversation.freelancerId)
        );
        if (validStored.length !== rawStored.length) {
          localStorage.setItem(conversationKey, JSON.stringify(validStored));
        }

        const cachedMessages = validStored
          .filter((msg) => msg.action !== "conversation_started" && (msg.message || msg.voiceData || (msg.files && msg.files.length > 0)))
          .filter((msg) => {
            if (!clearedAt) return true;
            const timestamp = msg.createdAt || msg.timestamp || "";
            return new Date(timestamp).getTime() > clearedAt;
          });
        setMessages(cachedMessages);
      }

      // 2. Sync latest messages from API in the background and check send permission
      apiService
        .getCanSendMessage(selectedConversation.freelancerId)
        .then((perm) => {
          if (cancelled) return;
          if (perm && perm.allowed === false) {
            setThreadLock({
              locked: true,
              code: perm.code,
              message: perm.message,
              hasPendingJob: Boolean(perm.hasPendingJob),
            });
          } else {
            setThreadLock({ locked: false });
          }
        })
        .catch(() => { });

      try {
        const backendConversationId = conversationKey.replace("conversation_", "");
        const apiMessages = await apiService.getConversationMessages(backendConversationId) as StoredMessage[];
        if (cancelled) return;
        if (apiMessages && Array.isArray(apiMessages)) {
          const filteredApiMessages = apiMessages
            .filter((msg) => isMessageInConversation(msg, user._id, selectedConversation.freelancerId))
            .filter((msg) => msg.action !== "conversation_started" && (msg.message || msg.voiceData || (msg.files && msg.files.length > 0)))
            .filter((msg) => {
              if (!clearedAt) return true;
              const timestamp = msg.createdAt || msg.timestamp || "";
              return new Date(timestamp).getTime() > clearedAt;
            });
          prefetchedMessagesRef.current[conversationKey] = filteredApiMessages;
          setMessages(filteredApiMessages);
          localStorage.setItem(conversationKey, JSON.stringify(filteredApiMessages));

          // Also resolve peer display name from populated API messages if still placeholder
          const sampleWithPeer = filteredApiMessages.find((m) => {
            const s = typeof m.senderId === "object" ? m.senderId : null;
            const r = typeof m.receiverId === "object" ? m.receiverId : null;
            return (
              (s && String(s._id) === String(selectedConversation.freelancerId)) ||
              (r && String(r._id) === String(selectedConversation.freelancerId))
            );
          });
          if (sampleWithPeer) {
            const s = typeof sampleWithPeer.senderId === "object" ? sampleWithPeer.senderId : null;
            const r = typeof sampleWithPeer.receiverId === "object" ? sampleWithPeer.receiverId : null;
            const peerUser =
              s && String(s._id) === String(selectedConversation.freelancerId) ? s : r;
            const resolvedPeerName = getNameFromChatUser(peerUser || undefined, "");
            if (resolvedPeerName || peerUser?.profile) {
              setSelectedConversation((prev) => {
                if (!prev || !isConvForFreelancer(prev, selectedConversation.freelancerId)) return prev;
                const needsName = prev.freelancerName === "Conversation" || prev.freelancerName === "Loading...";
                const needsAvatar = !prev.freelancer?.profile?.avatar && Boolean((peerUser?.profile as { avatar?: string } | undefined)?.avatar);
                if (!needsName && !needsAvatar) return prev;
                return {
                  ...prev,
                  ...(needsName && resolvedPeerName ? { freelancerName: resolvedPeerName } : {}),
                  freelancerEmail: peerUser?.email || prev.freelancerEmail,
                  ...(peerUser?.profile
                    ? {
                      freelancer: {
                        ...(prev.freelancer || { _id: String(peerUser._id) }),
                        email: peerUser.email || prev.freelancer?.email || prev.freelancerEmail,
                        profile: {
                          ...(prev.freelancer?.profile || {}),
                          ...peerUser.profile,
                        },
                      } as FreelancerWithStatus,
                    }
                    : {}),
                };
              });
              setConversations((prev) =>
                prev.map((c) => {
                  if (!isConvForFreelancer(c, selectedConversation.freelancerId)) return c;
                  const needsName = c.freelancerName === "Conversation" || c.freelancerName === "Loading...";
                  const needsAvatar = !c.freelancer?.profile?.avatar && Boolean((peerUser?.profile as { avatar?: string } | undefined)?.avatar);
                  if (!needsName && !needsAvatar) return c;
                  return {
                    ...c,
                    ...(needsName && resolvedPeerName ? { freelancerName: resolvedPeerName } : {}),
                    freelancerEmail: peerUser?.email || c.freelancerEmail,
                    ...(peerUser?.profile
                      ? {
                        freelancer: {
                          ...(c.freelancer || { _id: String(peerUser._id) }),
                          email: peerUser.email || c.freelancer?.email || c.freelancerEmail,
                          profile: {
                            ...(c.freelancer?.profile || {}),
                            ...peerUser.profile,
                          },
                        } as FreelancerWithStatus,
                      }
                      : {}),
                  };
                })
              );
            }
          }
        }
      } catch (error) {
        if (!cancelled) {
          console.log("Error loading from API, keeping cached messages:", error);
        }
      }
    };

    loadMessages();
    return () => {
      cancelled = true;
    };
  }, [selectedConversation, user?._id]);

  // Backup messages to localStorage whenever they change (extra safety layer)
  useEffect(() => {
    if (!selectedConversation || !user?._id || messages.length === 0) {
      return;
    }

    try {
      const validMessages = messages.filter((msg) =>
        isMessageInConversation(msg, user._id, selectedConversation.freelancerId)
      );
      if (validMessages.length === 0) {
        return;
      }

      const conversationKey = getNormalizedConversationKey(user._id, selectedConversation.freelancerId);
      const existingMessages = getStoredMessages(conversationKey);

      // Only save if we have new messages or different count
      if (validMessages.length !== existingMessages.length) {
        localStorage.setItem(conversationKey, JSON.stringify(validMessages));
        console.log("Backed up", validMessages.length, "messages to localStorage");
      }
    } catch (error) {
      console.error("Failed to backup messages to localStorage:", error);
    }
  }, [messages, selectedConversation, user?._id]);

  const handleSendMessage = async () => {
    if (threadLock.locked) return;
    // Check if there's anything to send
    const hasText = newMessage.trim().length > 0;
    const hasVoice = audioBlob !== null;
    const hasFiles = attachedFiles.length > 0;

    if ((!hasText && !hasVoice && !hasFiles) || !selectedConversation || !user?._id || sending) return;

    setSending(true);
    const messageText = newMessage.trim();

    // Handle editing existing message
    if (editingMessageId) {
      const updatedMessage = {
        message: messageText,
        editedAt: new Date().toISOString(),
        isEdited: true,
      };

      // Update message in state
      setMessages((prev) =>
        prev.map((msg) =>
          (msg._id || msg.id) === editingMessageId
            ? { ...msg, ...updatedMessage }
            : msg
        )
      );

      // Update in localStorage
      if (selectedConversation && user?._id) {
        const conversationKey = getNormalizedConversationKey(user._id, selectedConversation.freelancerId);
        const storedMessages = getStoredMessages(conversationKey);
        const updatedMessages = storedMessages.map((msg) =>
          (msg._id || msg.id) === editingMessageId
            ? { ...msg, ...updatedMessage }
            : msg
        );
        localStorage.setItem(conversationKey, JSON.stringify(updatedMessages));
      }

      // Send edit via WebSocket if connected, otherwise use REST API
      if (connected && socket) {
        const backendConversationId = [user._id, selectedConversation.freelancerId].sort().join("_");
        // Emit edit event instead of regular sendMessage to avoid creating new message
        console.log("Sending edit via WebSocket:", {
          senderId: user._id,
          receiverId: selectedConversation.freelancerId,
          message: messageText,
          conversationId: backendConversationId,
          messageId: editingMessageId,
        });
        socket.emit("editMessage", {
          senderId: user._id,
          receiverId: selectedConversation.freelancerId,
          message: messageText,
          conversationId: backendConversationId,
          messageId: editingMessageId,
        });
      } else {
        // Fallback to REST API if WebSocket not connected
        try {
          console.log("WebSocket not connected, using REST API to edit message");
          await apiService.editMessage(editingMessageId, messageText);
        } catch (error) {
          console.error("Error editing message via API:", error);
          setSending(false);
          return;
        }
      }

      // Reset edit state
      handleCancelEdit();
      setSending(false);
      return;
    }

    setNewMessage("");
    setShowEmojiPicker(false);

    const conversationId = getNormalizedConversationKey(user._id, selectedConversation.freelancerId);

    // Build message content based on what's being sent
    let displayMessage = messageText;
    let messageType = 'text';
    let voiceDataUrl: string | null = null;
    const fileAttachments: FileAttachment[] = [];

    // Handle voice recording
    if (hasVoice && audioBlob) {
      messageType = hasText ? 'text_and_voice' : 'voice';
      // Convert blob to base64 for storage
      voiceDataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(audioBlob);
      });
      if (!hasText) {
        displayMessage = '🎤 Voice Message';
      }
    }

    // Handle file attachments
    if (hasFiles) {
      messageType = hasVoice ? 'mixed' : (hasText ? 'text_and_files' : 'files');
      // Convert files to base64 for storage
      for (const file of attachedFiles) {
        const dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
        fileAttachments.push({
          name: file.name,
          size: file.size,
          type: file.type,
          dataUrl
        });
      }
      if (!hasText && !hasVoice) {
        displayMessage = `📎 ${attachedFiles.length} ${attachedFiles.length === 1 ? 'file' : 'files'} attached`;
      } else if (!hasText && hasVoice) {
        displayMessage = `🎤 Voice + 📎 ${attachedFiles.length} ${attachedFiles.length === 1 ? 'file' : 'files'}`;
      }
    }

    // Always add optimistic message to UI for instant feedback
    const tempMessageId = `temp_${Date.now()}`;
    const replyPayload = replyToMessage
      ? {
          messageId: replyToMessage.id,
          text: replyToMessage.text,
          senderName: replyToMessage.senderName,
        }
      : undefined;
    const tempMessage: StoredMessage = {
      _id: tempMessageId,
      id: tempMessageId,
      conversationId,
      senderId: user._id,
      receiverId: selectedConversation.freelancerId,
      message: displayMessage,
      messageType,
      voiceData: voiceDataUrl,
      voiceDuration: recordingTime,
      files: fileAttachments,
      replyTo: replyPayload,
      createdAt: new Date().toISOString(),
      sender: {
        _id: user._id,
        email: user.email,
        profile: user.profile,
      },
    };

    setMessages((prev) => [...prev, tempMessage]);

    // Persist optimistic message to localStorage for refresh safety
    persistMessageToLocalStorage(conversationId, {
      id: tempMessageId,
      senderId: user._id,
      receiverId: selectedConversation.freelancerId,
      message: displayMessage,
      messageType,
      voiceData: voiceDataUrl,
      voiceDuration: recordingTime,
      files: fileAttachments,
      replyTo: replyPayload,
      timestamp: tempMessage.createdAt,
      senderName: `${user?.profile?.firstName || ""} ${user?.profile?.lastName || ""}`.trim() || user?.email,
      receiverName: selectedConversation.freelancerName,
    });

    // Always call sendMessage — WebSocketContext reads live socketRef directly
    // (avoiding stale `connected`/`socket` destructured closures).
    const backendConversationId = [user._id, selectedConversation.freelancerId].sort().join("_");
    console.log("Sending message via WebSocket:", {
      senderId: user._id,
      receiverId: selectedConversation.freelancerId,
      conversationId: backendConversationId,
      messageType,
    });
    sendMessage({
      senderId: user._id,
      receiverId: selectedConversation.freelancerId,
      message: displayMessage,
      messageType,
      voiceData: voiceDataUrl,
      voiceDuration: recordingTime,
      files: fileAttachments,
      conversationId: backendConversationId,
      clientMessageId: tempMessageId,
      replyTo: replyPayload,
    });

    // Clear reply state after sending
    if (replyToMessage) {
      setReplyToMessage(null);
    }

    // Clear voice recording after sending
    if (hasVoice) {
      setAudioBlob(null);
      setAudioUrl(null);
      setRecordingTime(0);
    }

    // Clear attached files after sending
    if (hasFiles) {
      setAttachedFiles([]);
    }

    // Update conversation list - ensure no duplicates
    setConversations((prev) => {
      const updated = prev.map((conv) =>
        isConvForFreelancer(conv, selectedConversation.freelancerId)
          ? {
            ...conv,
            id: conversationId,
            freelancerName: selectedConversation.freelancerName,
            freelancerEmail: selectedConversation.freelancerEmail,
            lastMessage: displayMessage,
            lastMessageTime: new Date().toISOString(),
          }
          : conv
      );

      // Remove duplicates by freelancerId (keep first occurrence)
      const seen = new Set<string>();
      const deduplicated = updated.filter(conv => {
        if (seen.has(conv.freelancerId)) {
          return false;
        }
        seen.add(conv.freelancerId);
        return true;
      });

      return deduplicated.sort((a, b) =>
        new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
      );
    });

    setSending(false);
  };

  const chatInputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = chatInputRef.current;
    if (!el) return;
    if (extractTextFromChatInput(el) !== newMessage) {
      el.innerHTML = buildAppleEmojiHtml(newMessage);
    }
  }, [newMessage, selectedConversation?.id]);

  useEffect(() => {
    if (selectedConversation?.id && pendingForward) {
      if (pendingForward.text) {
        const forwardedText = `Fwd: ${pendingForward.text}`;
        setNewMessage((prev) => (prev ? `${prev}\n\n${forwardedText}` : forwardedText));
      }
      if (pendingForward.files && pendingForward.files.length > 0) {
        const convertedFiles: globalThis.File[] = [];
        for (const f of pendingForward.files) {
          if (!f.dataUrl) continue;
          const blob = dataUrlToBlob(f.dataUrl);
          if (blob) {
            convertedFiles.push(
              new window.File([blob], f.name || "attachment", {
                type: f.type || blob.type || "application/octet-stream",
              })
            );
          }
        }
        if (convertedFiles.length > 0) {
          setAttachedFiles((prev) => [...prev, ...convertedFiles]);
        }
      }
      if (pendingForward.voiceData) {
        const vBlob = dataUrlToBlob(pendingForward.voiceData);
        if (vBlob) {
          setAudioBlob(vBlob);
          setRecordingTime(pendingForward.voiceDuration || 0);
        }
      }
      setPendingForward(null);
      setTimeout(() => chatInputRef.current?.focus(), 80);
    }
  }, [selectedConversation?.id, pendingForward]);

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    const el = chatInputRef.current;
    if (!el) {
      setNewMessage((prev) => prev + emojiData.emoji);
      return;
    }

    el.focus();
    const img = document.createElement("img");
    img.src = appleEmojiImgUrl(emojiData.unified);
    img.alt = emojiData.emoji;
    img.setAttribute("data-emoji", emojiData.emoji);
    img.draggable = false;
    img.className = "inline-block w-[18px] h-[18px] align-text-bottom mx-[1px] select-none";

    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && el.contains(sel.anchorNode)) {
      const range = sel.getRangeAt(0);
      range.deleteContents();
      range.insertNode(img);
      range.setStartAfter(img);
      range.setEndAfter(img);
      sel.removeAllRanges();
      sel.addRange(range);
    } else {
      el.appendChild(img);
    }

    setNewMessage(extractTextFromChatInput(el));
  };

  // File attachment handlers
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newFiles = Array.from(files);
      setAttachedFiles(prev => [...prev, ...newFiles]);
    }
    // Reset input so the same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeAttachedFile = (index: number) => {
    setAttachedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const getFileIcon = (file: File) => {
    const type = file.type.toLowerCase();
    const name = file.name.toLowerCase();

    // Images
    if (type.startsWith('image/')) return Image;

    // Videos
    if (type.startsWith('video/') || ['.mp4', '.avi', '.mov', '.mkv', '.webm', '.flv', '.wmv'].some(ext => name.endsWith(ext))) return Film;

    // Audio
    if (type.startsWith('audio/') || ['.mp3', '.wav', '.ogg', '.flac', '.aac', '.wma', '.m4a'].some(ext => name.endsWith(ext))) return Music;

    // Documents
    if (type.includes('pdf') || name.endsWith('.pdf')) return FileText;
    if (type.includes('document') || type.includes('msword') || ['.doc', '.docx', '.rtf', '.odt'].some(ext => name.endsWith(ext))) return FileText;

    // Spreadsheets
    if (type.includes('spreadsheet') || type.includes('excel') || ['.xls', '.xlsx', '.csv', '.ods'].some(ext => name.endsWith(ext))) return FileSpreadsheet;

    // Presentations
    if (type.includes('presentation') || type.includes('powerpoint') || ['.ppt', '.pptx', '.odp'].some(ext => name.endsWith(ext))) return Presentation;

    // Code files
    if (['.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.cpp', '.c', '.h', '.cs', '.php', '.rb', '.go', '.rs', '.swift', '.kt', '.html', '.css', '.scss', '.sass', '.less', '.json', '.xml', '.yaml', '.yml', '.md', '.sql', '.sh', '.bat', '.ps1'].some(ext => name.endsWith(ext))) return Code;

    // Archives
    if (type.includes('zip') || type.includes('rar') || type.includes('tar') || type.includes('compressed') || ['.zip', '.rar', '.7z', '.tar', '.gz', '.bz2', '.xz', '.iso'].some(ext => name.endsWith(ext))) return Archive;

    // Database
    if (['.db', '.sqlite', '.sql', '.mdb', '.accdb'].some(ext => name.endsWith(ext))) return Database;

    // Text files
    if (type.startsWith('text/') || name.endsWith('.txt') || name.endsWith('.log')) return FileText;

    // Default
    return File;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
  };

  // Voice recording handlers
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(audioBlob);
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Could not access microphone. Please ensure you have granted permission.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }
    }
  };

  const cancelRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    setAudioBlob(null);
    setAudioUrl(null);
    setRecordingTime(0);
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = null;
    }
  };

  const playRecording = () => {
    if (audioUrl) {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
      }
      const audio = new Audio(audioUrl);
      audioPlayerRef.current = audio;
      audio.onended = () => setIsPlayingRecording(false);
      audio.play();
      setIsPlayingRecording(true);
    }
  };

  const pauseRecording = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      setIsPlayingRecording(false);
    }
  };

  const formatRecordingTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // ─── Phone Call (via tel: / WhatsApp) ──────────────────────────────────
  const initiatePhoneCall = () => {
    const freelancer = selectedConversation?.freelancer;
    let phone = freelancer?.profile?.phone || (freelancer as any)?.phone || "";

    if (!phone && selectedConversation?.freelancerId) {
      const dir = freelancersDirectoryRef.current;
      const match = dir.find((f) => String(f._id) === String(selectedConversation.freelancerId));
      phone = match?.profile?.phone || (match as any)?.phone || "";
    }

    if (!phone) {
      alert(`${selectedConversation?.freelancerName || "This user"} hasn't added a phone number to their profile.`);
      return;
    }

    const cleaned = phone.replace(/[\s\-().]/g, "");
    const formatted = cleaned.startsWith("+") ? cleaned : `+${cleaned}`;
    setCallDialog({ phone: formatted, name: selectedConversation?.freelancerName || "User" });
  };

  // ─── WebRTC Video Call ──────────────────────────────────────────────────────
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const [videoCallActive, setVideoCallActive] = useState(false);
  const [isCaller, setIsCaller] = useState(false);
  const [incomingCall, setIncomingCall] = useState<{ callerId: string; callerInfo: { name: string; avatar?: string }; isVideo: boolean } | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [callTargetName, setCallTargetName] = useState("");
  const [isCallConnecting, setIsCallConnecting] = useState(false);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const localVideoCallRef = useRef<HTMLVideoElement>(null);
  const callTargetIdRef = useRef<string>("");
  const callTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // ─── Ringtone (Web Audio API — no external files) ────────────────────────
  const audioCtxRef = useRef<AudioContext | null>(null);
  const ringIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const playRingtone = (mode: 'outgoing' | 'incoming') => {
    // Stop any existing ring before starting a new one
    stopRingtone();
    try {
      if (!audioCtxRef.current) {
        const AC = window.AudioContext || (window as any).webkitAudioContext;
        if (!AC) return;
        audioCtxRef.current = new AC();
      }
      const ctx = audioCtxRef.current!;
      if (ctx.state === 'suspended') ctx.resume();

      const beep = () => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';

        if (mode === 'outgoing') {
          // Ringback tone: 440+480 Hz dual-tone, 0.5s on / 1s off
          osc.frequency.setValueAtTime(440, ctx.currentTime);
          gain.gain.setValueAtTime(0, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.02);
          gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.45);
          osc.start(ctx.currentTime);
          osc.stop(ctx.currentTime + 0.5);
        } else {
          // Incoming: bright two-tone "beep beep"
          osc.frequency.setValueAtTime(880, ctx.currentTime);
          osc.frequency.setValueAtTime(1100, ctx.currentTime + 0.12);
          gain.gain.setValueAtTime(0, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.02);
          gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.22);
          osc.start(ctx.currentTime);
          osc.stop(ctx.currentTime + 0.25);
        }
      };

      beep();
      const interval = mode === 'outgoing' ? 1500 : 700;
      ringIntervalRef.current = setInterval(beep, interval);
    } catch (e) {
      console.warn("Ringtone failed:", e);
    }
  };

  const stopRingtone = () => {
    if (ringIntervalRef.current) {
      clearInterval(ringIntervalRef.current);
      ringIntervalRef.current = null;
    }
  };

  const ICE_SERVERS: RTCConfiguration = {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
    ],
  };

  const createPeerConnection = (targetUserId: string) => {
    const pc = new RTCPeerConnection(ICE_SERVERS);

    pc.onicecandidate = (event) => {
      if (event.candidate && socket) {
        socket.emit("webrtcIce", { targetUserId, candidate: event.candidate });
      }
    };

    pc.ontrack = (event) => {
      const [stream] = event.streams;
      setRemoteStream(stream);
      setIsCallConnecting(false);
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = stream;
      }
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "failed" || pc.connectionState === "disconnected") {
        cleanupCall();
      }
    };

    peerConnectionRef.current = pc;
    return pc;
  };

  const getLocalMedia = async (): Promise<MediaStream> => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    setLocalStream(stream);
    // Attach to local preview
    setTimeout(() => {
      if (localVideoCallRef.current) {
        localVideoCallRef.current.srcObject = stream;
      }
    }, 50);
    return stream;
  };

  const startVideoCall = async (targetUserId: string, targetName: string) => {
    const activeSocket = ws.socket;
    if (!activeSocket || !user?._id) {
      alert("Call connection is not ready yet. Please refresh the page and try again.");
      return;
    }

    setIsCaller(true);
    setVideoCallActive(true);
    setCallTargetName(targetName);
    setIsCallConnecting(true);
    callTargetIdRef.current = targetUserId;

    try {
      const stream = await getLocalMedia();
      const pc = createPeerConnection(targetUserId);
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      // Just invite the callee; offer will be sent after they accept
      activeSocket.emit("callUser", {
        targetUserId,
        from: user._id,
        callerInfo: { name: `${user.profile?.firstName || ""} ${user.profile?.lastName || ""}`.trim() || user.email },
        isVideo: true,
      });

      // Play ringback tone while waiting for answer
      playRingtone('outgoing');

      // 30s timeout if callee doesn't accept
      callTimeoutRef.current = setTimeout(() => {
        stopRingtone();
        alert("No answer.");
        cleanupCall();
      }, 30000);
    } catch (err: any) {
      console.error("Video call failed:", err);
      alert("Could not access camera/microphone. " + (err?.message || ""));
      cleanupCall();
    }
  };

  const initiateVideoCall = () => {
    const freelancerId = selectedConversation?.freelancerId;
    const freelancerName = selectedConversation?.freelancerName || "User";
    if (!freelancerId) {
      alert("No conversation selected.");
      return;
    }
    startVideoCall(String(freelancerId), freelancerName);
  };

  const acceptIncomingCall = async () => {
    stopRingtone();
    if (callTimeoutRef.current) { clearTimeout(callTimeoutRef.current); callTimeoutRef.current = null; }
    const activeSocket = ws.socket;
    if (!incomingCall || !activeSocket || !user?._id) return;
    const { callerId } = incomingCall;

    setCallTargetName(incomingCall.callerInfo.name);
    setIsCaller(false);
    setVideoCallActive(true);
    setIsCallConnecting(true);
    callTargetIdRef.current = callerId;

    try {
      const stream = await getLocalMedia();
      const pc = createPeerConnection(callerId);

      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      activeSocket.emit("acceptCall", { fromUserId: callerId, userId: user._id });
    } catch (err: any) {
      console.error("Accept call failed:", err);
      cleanupCall();
    }

    setIncomingCall(null);
  };

  const declineIncomingCall = () => {
    stopRingtone();
    if (callTimeoutRef.current) { clearTimeout(callTimeoutRef.current); callTimeoutRef.current = null; }
    const activeSocket = ws.socket;
    if (!incomingCall || !activeSocket) return;
    activeSocket.emit("declineCall", { fromUserId: incomingCall.callerId });
    setIncomingCall(null);
  };

  const cleanupCall = () => {
    stopRingtone();
    if (callTimeoutRef.current) {
      clearTimeout(callTimeoutRef.current);
      callTimeoutRef.current = null;
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    if (localStream) {
      localStream.getTracks().forEach((t) => t.stop());
      setLocalStream(null);
    }
    setRemoteStream(null);
    setVideoCallActive(false);
    setIsCallConnecting(false);
    setCallTargetName("");
  };

  const hangUpCall = () => {
    const targetId = callTargetIdRef.current;
    const activeSocket = ws.socket;
    if (activeSocket && targetId) {
      activeSocket.emit("endCall", { targetUserId: targetId });
    }
    cleanupCall();
  };

  // Socket listeners for incoming calls & WebRTC signaling
  useEffect(() => {
    if (!socket) return;

    const handleIncoming = (data: any) => {
      // Don't show incoming if we're already in a call
      if (videoCallActive) {
        socket.emit("declineCall", { fromUserId: data.callerId });
        return;
      }
      setIncomingCall({
        callerId: data.callerId,
        callerInfo: data.callerInfo || { name: "Unknown" },
        isVideo: data.isVideo !== false,
      });
      // Play urgent incoming ring until accept/decline
      playRingtone('incoming');
      // Auto-dismiss after 20s if not answered
      callTimeoutRef.current = setTimeout(() => {
        stopRingtone();
        setIncomingCall(null);
      }, 20000);
    };

    const handleAccepted = async () => {
      // Caller side: callee accepted, now create and send offer
      stopRingtone();
      if (callTimeoutRef.current) { clearTimeout(callTimeoutRef.current); callTimeoutRef.current = null; }
      const pc = peerConnectionRef.current;
      const targetId = callTargetIdRef.current;
      if (!pc || !targetId || !socket || !user?._id) return;
      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit("webrtcOffer", { targetUserId: targetId, from: user._id, sdp: offer });
      } catch (e) {
        console.error("createOffer failed:", e);
        cleanupCall();
      }
    };

    const handleDeclined = () => {
      alert("Call declined.");
      cleanupCall();
    };

    const handleOffer = async (data: any) => {
      // Callee side: received offer after accepting
      if (!peerConnectionRef.current) return;
      const pc = peerConnectionRef.current;
      await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit("webrtcAnswer", { targetUserId: data.from, from: user?._id, sdp: answer });
    };

    const handleAnswer = async (data: any) => {
      // Caller side: received answer
      if (!peerConnectionRef.current) return;
      await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(data.sdp));
    };

    const handleIce = async (data: any) => {
      if (!peerConnectionRef.current || !data.candidate) return;
      try {
        await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(data.candidate));
      } catch (e) {
        // Ignore ICE errors after call ended
      }
    };

    const handleEnded = () => {
      cleanupCall();
    };

    socket.on("incomingCall", handleIncoming);
    socket.on("callAccepted", handleAccepted);
    socket.on("callDeclined", handleDeclined);
    socket.on("webrtcOffer", handleOffer);
    socket.on("webrtcAnswer", handleAnswer);
    socket.on("webrtcIce", handleIce);
    socket.on("callEnded", handleEnded);

    return () => {
      socket.off("incomingCall", handleIncoming);
      socket.off("callAccepted", handleAccepted);
      socket.off("callDeclined", handleDeclined);
      socket.off("webrtcOffer", handleOffer);
      socket.off("webrtcAnswer", handleAnswer);
      socket.off("webrtcIce", handleIce);
      socket.off("callEnded", handleEnded);
    };
  }, [socket, videoCallActive, user?._id]);

  // Attach remote stream when it changes
  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  const endVideoCall = () => {
    // Stop all tracks
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
      setLocalStream(null);
    }

    // Clear timer
    if (callTimerRef.current) {
      clearInterval(callTimerRef.current);
      callTimerRef.current = null;
    }

    setCallStatus('ended');
    setCallDuration(0);

    // Close modal after showing "call ended" message
    setTimeout(() => {
      setShowVideoCallModal(false);
      setCallStatus('idle');
    }, 1500);
  };

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoEnabled(videoTrack.enabled);
      }
    }
  };

  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioEnabled(audioTrack.enabled);
      }
    }
  };

  const formatCallDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Message action handlers
  const performDeleteMessage = (messageId: string, forEveryone: boolean) => {
    const isSyntheticId = typeof messageId === "string" && messageId.startsWith("msg_");

    setMessages((prev) =>
      prev.filter((msg) => {
        const mId = msg._id || msg.id;
        return mId !== messageId && String(mId) !== String(messageId);
      })
    );

    if (selectedConversation && user?._id) {
      const conversationKey = getNormalizedConversationKey(user._id, selectedConversation.freelancerId);
      const storedMessages = getStoredMessages(conversationKey);
      const updatedMessages = storedMessages.filter((msg) => {
        const mId = msg._id || msg.id;
        return mId !== messageId && String(mId) !== String(messageId);
      });
      localStorage.setItem(conversationKey, JSON.stringify(updatedMessages));
    }

    if (!isSyntheticId && messageId) {
      apiService.deleteMessage(String(messageId), forEveryone).catch((err) => {
        console.warn("Backend deleteMessage failed:", err?.message || err);
      });
    }
  };

  const handleDeleteMessage = (messageId: string) => {
    setMessageMenuOpen(null);
    const peerName = selectedConversation?.freelancerName || "this user";
    setDeleteConfirm({
      type: "single",
      messageId,
      peerName,
      title: "Delete message?",
    });
  };

  const handleCopyMessage = (messageText: string) => {
    navigator.clipboard.writeText(messageText).then(() => {
      // Could add a toast notification here
      console.log('Message copied to clipboard');
    }).catch(err => {
      console.error('Failed to copy message:', err);
    });
    setMessageMenuOpen(null);
  };

  const handleEditMessage = (messageId: string, messageText: string) => {
    // Double-check that this message belongs to the current user
    const message = messages.find(msg => (msg._id || msg.id) === messageId);
    if (!message) {
      console.error("Message not found");
      return;
    }

    const isOwnMessage = isSameUser(message.senderId, user?._id);
    if (!isOwnMessage) {
      console.error("Unauthorized: Cannot edit other user's message");
      return;
    }

    setEditingMessageId(messageId);
    setNewMessage(messageText);
    setMessageMenuOpen(null);
  };

  const handleReplyToMessage = (messageId: string, messageText: string, senderName?: string) => {
    const previewText = messageText.length > 80 ? `${messageText.slice(0, 77)}...` : messageText;
    setReplyToMessage({ id: messageId, text: previewText, senderName });
    setMessageMenuOpen(null);
    setTimeout(() => chatInputRef.current?.focus(), 60);
  };

  const handleCancelReply = () => {
    setReplyToMessage(null);
  };

  const togglePinMessage = (messageId: string) => {
    setPinnedMessageIds((prev) =>
      prev.includes(messageId)
        ? prev.filter((id) => id !== messageId)
        : [...prev, messageId]
    );
    setMessageMenuOpen(null);
  };

  const toggleSelectMessage = (messageId: string) => {
    setSelectedMessageIds((prev) =>
      prev.includes(messageId)
        ? prev.filter((id) => id !== messageId)
        : [...prev, messageId]
    );
  };

  const getSelectedMessageRecords = () =>
    messages
      .map((m, idx) => ({
        id: m._id || m.id || `msg_${m.createdAt}_${getUserId(m.senderId)}` || `msg-${idx}`,
        msg: m,
      }))
      .filter((item) => selectedMessageIds.includes(item.id));

  const handleCopySelectedMessages = () => {
    const text = getSelectedMessageRecords()
      .map(({ msg }) => msg.message)
      .filter(Boolean)
      .join("\n");
    if (text) {
      navigator.clipboard.writeText(text).catch(() => { });
    }
    setSelectedMessageIds([]);
  };

  const handleForwardSelectedMessages = () => {
    const records = getSelectedMessageRecords();
    if (records.length === 0) {
      setSelectedMessageIds([]);
      return;
    }
    const texts: string[] = [];
    const allFiles: FileAttachment[] = [];
    let firstVoice: { data: string; duration?: number } | null = null;

    for (const { msg } of records) {
      const rawText = (msg.message || "").trim();
      const isPlaceholder = rawText.startsWith("🎤") || rawText.startsWith("📎");
      if (rawText && !isPlaceholder) {
        texts.push(rawText);
      }
      if (msg.files && msg.files.length > 0) {
        allFiles.push(...msg.files);
      }
      if (!firstVoice && msg.voiceData) {
        firstVoice = { data: msg.voiceData, duration: msg.voiceDuration };
      }
    }

    const joinedText = texts.join("\n");
    if (joinedText && navigator.clipboard) {
      navigator.clipboard.writeText(joinedText).catch(() => { });
    }

    const labelParts: string[] = [];
    if (joinedText) labelParts.push(joinedText);
    if (allFiles.length > 0) labelParts.push(`📎 ${allFiles.length} file${allFiles.length > 1 ? "s" : ""}`);
    if (firstVoice) labelParts.push("🎤 Voice message");

    if (labelParts.length > 0) {
      setPendingForward({
        text: joinedText || undefined,
        files: allFiles.length > 0 ? allFiles : undefined,
        voiceData: firstVoice?.data || null,
        voiceDuration: firstVoice?.duration,
        previewLabel: labelParts.join(" · "),
      });
      setSelectedConversation(null);
    }
    setSelectedMessageIds([]);
  };

  const handleReplySelectedMessage = () => {
    const first = getSelectedMessageRecords()[0];
    if (first) {
      const preview =
        first.msg.message ||
        (first.msg.voiceData
          ? "🎤 Voice message"
          : first.msg.files?.length
            ? `📎 ${first.msg.files[0]?.name || "Attachment"}`
            : "Message");
      const currentUserId = getUserId(user as unknown as ChatUser) || user?._id || "";
      const isOwn = isSameUser(first.msg.senderId ?? first.msg.sender, currentUserId);
      handleReplyToMessage(first.id, preview, isOwn ? "You" : selectedConversation?.freelancerName);
    }
    setSelectedMessageIds([]);
  };

  const handlePinSelectedMessages = () => {
    setPinnedMessageIds((prev) => {
      const next = [...prev];
      for (const id of selectedMessageIds) {
        if (!next.includes(id)) next.push(id);
      }
      return next;
    });
    setSelectedMessageIds([]);
  };

  const handleDeleteSelectedMessages = () => {
    const ids = [...selectedMessageIds];
    if (ids.length === 0) return;
    const peerName = selectedConversation?.freelancerName || "this user";
    setDeleteConfirm({
      type: "selected",
      messageIds: ids,
      peerName,
      title: `Delete ${ids.length} message${ids.length > 1 ? "s" : ""}?`,
    });
  };

  const handleForwardMessage = (msg: StoredMessage) => {
    const rawText = (msg.message || "").trim();
    const hasFiles = Boolean(msg.files && msg.files.length > 0);
    const hasVoice = Boolean(msg.voiceData);
    const isPlaceholder = rawText.startsWith("🎤") || rawText.startsWith("📎");
    const realText = rawText && !isPlaceholder ? rawText : "";

    if (!realText && !hasFiles && !hasVoice) {
      setMessageMenuOpen(null);
      return;
    }

    if (realText && navigator.clipboard) {
      navigator.clipboard.writeText(realText).catch(() => { });
    }

    const labelParts: string[] = [];
    if (realText) labelParts.push(realText);
    if (hasFiles && msg.files) {
      labelParts.push(
        msg.files.length === 1
          ? `📎 ${msg.files[0].name || "Attachment"}`
          : `📎 ${msg.files.length} files`
      );
    }
    if (hasVoice) labelParts.push("🎤 Voice message");

    setPendingForward({
      text: realText || undefined,
      files: hasFiles ? msg.files : undefined,
      voiceData: msg.voiceData || null,
      voiceDuration: msg.voiceDuration,
      previewLabel: labelParts.join(" · "),
    });
    setMessageMenuOpen(null);
    setSelectedConversation(null);
  };

  const handleCancelEdit = () => {
    setEditingMessageId(null);
    setNewMessage("");
  };

  const toggleMessageMenu = (messageId: string) => {
    setMessageMenuOpen(prev => prev === messageId ? null : messageId);
  };

  const performDeleteConversation = (targetConv: Conversation, forEveryone: boolean) => {
    if (!user?._id) return;

    if (selectedConversation && isConvForFreelancer(selectedConversation, targetConv.freelancerId)) {
      setMessages([]);
      setSelectedConversation(null);
    }

    const conversationKey = getNormalizedConversationKey(user._id, targetConv.freelancerId);
    const legacyConversationKey = `conversation_${user._id}_${targetConv.freelancerId}`;
    const legacyReverseKey = `conversation_${targetConv.freelancerId}_${user._id}`;
    localStorage.removeItem(conversationKey);
    localStorage.removeItem(legacyConversationKey);
    localStorage.removeItem(legacyReverseKey);

    const clearedAt = new Date().toISOString();
    const clearedKey = getConversationClearedKey(user._id, targetConv.freelancerId);
    localStorage.setItem(clearedKey, clearedAt);

    setConversations((prev) =>
      prev.filter((conv) => !isConvForFreelancer(conv, targetConv.freelancerId))
    );

    if (lastProcessedFreelancerIdRef.current === targetConv.freelancerId) {
      lastProcessedFreelancerIdRef.current = null;
      try { window.history.replaceState({}, ""); } catch { /* no-op */ }
    }

    setChatHeaderMenuOpen(false);

    const backendConversationId = conversationKey.replace(/^conversation_/, "");
    apiService.clearConversationMessages(backendConversationId, forEveryone).catch((err) => {
      console.warn("Backend clearConversationMessages failed:", err?.message || err);
    });
  };

  const deleteConversation = (targetConv: Conversation, confirmMessage: string) => {
    if (!user?._id) return;
    setChatHeaderMenuOpen(false);
    setDeleteConfirm({
      type: "conversation",
      conv: targetConv,
      peerName: targetConv.freelancerName || "this user",
      title: confirmMessage,
    });
  };

  const handleClearChatHistory = () => {
    if (!selectedConversation) return;
    deleteConversation(
      selectedConversation,
      "Are you sure you want to clear all chat history? This action cannot be undone."
    );
  };

  const handleDeleteConversationFromList = (e: React.MouseEvent, conv: Conversation) => {
    e.stopPropagation();
    deleteConversation(
      conv,
      `Delete conversation with ${conv.freelancerName}? This action cannot be undone.`
    );
  };

  // Close message menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (messageMenuRef.current && !messageMenuRef.current.contains(event.target as Node)) {
        setMessageMenuOpen(null);
      }
      if (chatHeaderMenuRef.current && !chatHeaderMenuRef.current.contains(event.target as Node)) {
        setChatHeaderMenuOpen(false);
      }
    };

    if (messageMenuOpen || chatHeaderMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [messageMenuOpen, chatHeaderMenuOpen]);

  // Live timer for WebRTC video calls
  useEffect(() => {
    if (!videoCallActive || isCallConnecting) {
      if (!videoCallActive) {
        setCallDuration(0);
      }
      return;
    }
    const interval = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [videoCallActive, isCallConnecting]);

  // Cleanup video call on unmount or modal close
  useEffect(() => {
    return () => {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
      if (callTimerRef.current) {
        clearInterval(callTimerRef.current);
      }
    };
  }, [localStream]);

  // Update video element when stream changes
  useEffect(() => {
    const attachStream = () => {
      if (localVideoRef.current && localStream) {
        console.log('Attaching stream to video element');
        localVideoRef.current.srcObject = localStream;
        // Ensure video plays
        localVideoRef.current.play().catch(err => {
          console.log('Video autoplay was prevented:', err);
        });
      }
    };

    // Try immediately
    attachStream();

    // Also try after a short delay to handle race conditions
    const timeoutId = setTimeout(attachStream, 200);

    return () => clearTimeout(timeoutId);
  }, [localStream, showVideoCallModal, callStatus]);

  // Close emoji picker when clicking outside (mobile floating popover only; desktop uses a docked 3rd column)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (window.innerWidth >= 768) return;
      if (
        emojiPickerRef.current &&
        !emojiPickerRef.current.contains(event.target as Node)
      ) {
        setShowEmojiPicker(false);
      }
    };

    if (showEmojiPicker) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showEmojiPicker]);

  // Drag-resize handlers & responsive clamping for the 3-column desktop/tablet layout
  useEffect(() => {
    const MIN_LEFT = 240;
    const MAX_LEFT = 520;
    const MIN_RIGHT = 260;
    const MAX_RIGHT = 520;
    const MIN_MIDDLE = 280;

    const clampWidths = () => {
      if (window.innerWidth < 768) return;
      const containerW = columnsContainerRef.current?.clientWidth || window.innerWidth;
      const rightReserved = selectedConversation && showEmojiPicker ? rightColWidth : 0;
      const maxLeft = Math.max(MIN_LEFT, Math.min(MAX_LEFT, containerW - rightReserved - MIN_MIDDLE));
      setLeftColWidth((prev) => Math.min(maxLeft, Math.max(MIN_LEFT, prev)));

      if (selectedConversation && showEmojiPicker) {
        const maxRight = Math.max(MIN_RIGHT, Math.min(MAX_RIGHT, containerW - Math.min(maxLeft, leftColWidth) - MIN_MIDDLE));
        setRightColWidth((prev) => Math.min(maxRight, Math.max(MIN_RIGHT, prev)));
      }
    };

    clampWidths();
    window.addEventListener("resize", clampWidths);
    return () => window.removeEventListener("resize", clampWidths);
  }, [selectedConversation, showEmojiPicker, leftColWidth, rightColWidth]);

  useEffect(() => {
    if (!activeResizer) return;
    const MIN_LEFT = 240;
    const MAX_LEFT = 520;
    const MIN_RIGHT = 260;
    const MAX_RIGHT = 520;
    const MIN_MIDDLE = 280;

    const prevUserSelect = document.body.style.userSelect;
    const prevCursor = document.body.style.cursor;
    document.body.style.userSelect = "none";
    document.body.style.cursor = "col-resize";

    const handlePointerMove = (e: PointerEvent) => {
      const container = columnsContainerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();

      if (activeResizer === "left") {
        const rightReserved = selectedConversation && showEmojiPicker ? rightColWidth : 0;
        const maxAllowed = Math.max(MIN_LEFT, Math.min(MAX_LEFT, rect.width - rightReserved - MIN_MIDDLE));
        const nextWidth = Math.min(maxAllowed, Math.max(MIN_LEFT, e.clientX - rect.left));
        setLeftColWidth(Math.round(nextWidth));
      } else if (activeResizer === "right") {
        const maxAllowed = Math.max(MIN_RIGHT, Math.min(MAX_RIGHT, rect.width - leftColWidth - MIN_MIDDLE));
        const nextWidth = Math.min(maxAllowed, Math.max(MIN_RIGHT, rect.right - e.clientX));
        setRightColWidth(Math.round(nextWidth));
      }
    };

    const handlePointerUp = () => {
      setActiveResizer(null);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    return () => {
      document.body.style.userSelect = prevUserSelect;
      document.body.style.cursor = prevCursor;
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [activeResizer, leftColWidth, rightColWidth, selectedConversation, showEmojiPicker]);


  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", hour12: true });
    } else if (days === 1) {
      return "Yesterday";
    } else if (days < 7) {
      return date.toLocaleDateString([], { weekday: "short" });
    } else {
      return date.toLocaleDateString([], { month: "short", day: "numeric" });
    }
  };

  // Resolve live presence for the open chat partner (falls back to directory status)
  const peerId = selectedConversation?.freelancerId ? String(selectedConversation.freelancerId) : "";
  const peerPresence = peerId ? presence[peerId] : undefined;
  const peerOnline = peerPresence
    ? peerPresence.online
    : selectedConversation?.freelancer?.status === "online";
  const peerLastSeenLabel = peerOnline
    ? "Online"
    : formatLastSeen(peerPresence?.lastSeen ?? selectedConversation?.freelancer?.lastActive);

  return (
    <div
      className={`h-full flex flex-col relative overflow-hidden rounded-2xl border ${darkMode ? "border-cyan-500/25" : "bg-white text-gray-900 border-gray-200"
        }`}
    >
      <link
        href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <style>{`
        :root {
          --cyan: #06f2f2;
          --cyan-dark: #05b8b8;
          --cyan-glow: 0 0 20px rgba(6, 242, 242, 0.3), 0 0 60px rgba(6, 242, 242, 0.1);
          --glass-bg: rgba(255, 255, 255, 0.03);
          --glass-border: rgba(6, 242, 242, 0.15);
        }
        .font-display { font-family: 'Space Grotesk', sans-serif; }
        .font-body { font-family: 'Inter', sans-serif; }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes glow-pulse {
          0%, 100% { box-shadow: 0 0 20px rgba(6, 242, 242, 0.2); }
          50% { box-shadow: 0 0 40px rgba(6, 242, 242, 0.4); }
        }
        @keyframes border-shimmer {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes bubble-rise {
          0% { opacity: 0; transform: translateY(12px) scale(0.95); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes check-appear {
          0% { opacity: 0; transform: scale(0); }
          50% { transform: scale(1.3); }
          100% { opacity: 1; transform: scale(1); }
        }
        .animate-shimmer { background-size: 200% auto; animation: shimmer 3s linear infinite; }
        .animate-float { animation: float 4s ease-in-out infinite; }
        .animate-glow-pulse { animation: glow-pulse 3s ease-in-out infinite; }
        .animate-border-shimmer { background-size: 200% 200%; animation: border-shimmer 4s linear infinite; }
        .animate-bubble-rise { animation: bubble-rise 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-check-appear { animation: check-appear 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .glass-card {
          background: var(--glass-bg);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid var(--glass-border);
        }
        .cyan-gradient-text {
          background: linear-gradient(135deg, #06f2f2 0%, #0af 50%, #06f2f2 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .dark .glass-card { background: rgba(0, 0, 0, 0.4); }
      `}</style>

      {darkMode && (
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <motion.div
            className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-cyan-500/10 blur-[120px]"
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-blue-500/10 blur-[150px]"
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute top-1/3 left-1/4 w-64 h-64 rounded-full bg-cyan-500/5 blur-[100px]"
            animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.3, 0.2] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          />
        </div>
      )}

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className={`px-5 py-3.5 border-b relative z-10 ${darkMode
          ? "bg-black/60 backdrop-blur-xl border-cyan-500/20"
          : "bg-white border-gray-100"
          }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {location.pathname === "/chat" && (
              <button
                type="button"
                onClick={() =>
                  navigate(isClient ? "/dashboard/hiring" : "/dashboard/freelancer/overview")
                }
                title={isClient ? "Back to Hiring Dashboard" : "Back to Dashboard"}
                aria-label={isClient ? "Back to Hiring Dashboard" : "Back to Dashboard"}
                className={`p-2 rounded-xl border transition-all ${darkMode
                  ? "bg-white/5 border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/15 hover:border-cyan-400"
                  : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300"
                  }`}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <motion.div
              className={`p-2.5 rounded-xl ${darkMode
                ? "bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30"
                : "bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-sm shadow-cyan-500/20"
                }`}
              whileHover={{ scale: 1.05, rotate: -5 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <MessageSquare className={`w-5 h-5 ${darkMode ? "text-cyan-400" : "text-white"
                }`} />
            </motion.div>
            <div>
              <h2 className={`text-lg font-bold font-display tracking-tight ${darkMode ? "cyan-gradient-text" : "text-gray-900"}`}>
                Messages
              </h2>
              <p className={`text-xs font-body ${darkMode ? "text-gray-400" : "text-gray-500"
                }`}>
                {displayConversations.length} {displayConversations.length === 1 ? "conversation" : "conversations"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              onClick={() => {
                if (selectedConversation) {
                  setSelectedConversation(null);
                  setShowHeaderSearch(true);
                  setTimeout(() => headerSearchInputRef.current?.focus(), 60);
                } else {
                  setShowHeaderSearch((prev) => {
                    const next = !prev;
                    if (next) {
                      setTimeout(() => headerSearchInputRef.current?.focus(), 60);
                    } else {
                      setConversationSearch("");
                    }
                    return next;
                  });
                }
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="Search conversations"
              aria-label="Search conversations"
              className={`p-2 rounded-xl border transition-all ${showHeaderSearch
                ? darkMode
                  ? "bg-cyan-500/20 border-cyan-400 text-cyan-300"
                  : "bg-cyan-50 border-cyan-400 text-cyan-600"
                : darkMode
                  ? "bg-white/5 border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/15 hover:border-cyan-400"
                  : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300"
                }`}
            >
              <Search className="w-4 h-4" />
            </motion.button>
            <FloatingDarkModeToggle />
          </div>
        </div>
        <AnimatePresence>
          {showHeaderSearch && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: "auto", marginTop: 10 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              className="overflow-hidden"
            >
              <div className="relative">
                <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${darkMode ? "text-gray-400" : "text-gray-400"}`} />
                <input
                  ref={headerSearchInputRef}
                  type="text"
                  value={conversationSearch}
                  onChange={(e) => {
                    if (selectedConversation) setSelectedConversation(null);
                    setConversationSearch(e.target.value);
                  }}
                  placeholder="Search conversations by name, email, or message..."
                  className={`w-full pl-9 pr-8 py-2 rounded-xl text-xs font-body border transition-all focus:outline-none ${darkMode
                    ? "bg-white/[0.06] border-cyan-500/30 text-white placeholder-gray-400 focus:border-cyan-400"
                    : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:bg-white focus:border-cyan-500"
                    }`}
                />
                <button
                  type="button"
                  onClick={() => {
                    setConversationSearch("");
                    setShowHeaderSearch(false);
                  }}
                  aria-label="Close search"
                  className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full ${darkMode ? "text-gray-400 hover:text-white" : "text-gray-400 hover:text-gray-700"}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div ref={columnsContainerRef} className="flex-1 flex overflow-hidden min-h-0">
        {/* Conversations List — full screen on mobile until a profile is clicked; always left column on tablet/PC */}
        <div
          style={{ ["--left-col-w" as string]: `${leftColWidth}px` }}
          className={`w-full md:w-[var(--left-col-w)] md:shrink-0 flex flex-col overflow-hidden ${darkMode
            ? "bg-black/30 backdrop-blur-xl"
            : "bg-white"
            } ${selectedConversation ? "hidden md:flex" : "flex"}`}
        >
          {pendingForward && (
            <div className={`px-4 py-2.5 border-b flex items-center justify-between gap-3 ${darkMode
              ? "bg-cyan-500/15 border-cyan-500/30 text-cyan-200"
              : "bg-cyan-50 border-cyan-200 text-cyan-900"
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Forward className="w-4 h-4 shrink-0 text-cyan-500" />
                <div className="min-w-0">
                  <p className="text-xs font-bold font-display">Forwarding message — click a profile to send</p>
                  <p className={`text-[11px] truncate font-body ${darkMode ? "text-cyan-300/80" : "text-cyan-700"}`}>
                    {pendingForward.previewLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingForward(null)}
                aria-label="Cancel forward"
                className={`p-1 rounded-lg transition-colors shrink-0 ${darkMode ? "hover:bg-white/10 text-cyan-300" : "hover:bg-cyan-100 text-cyan-700"}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {displayConversations.length === 0 ? (
              <div className="p-4 h-full flex flex-col">
                <p className={`text-sm font-semibold mb-1 font-display ${darkMode ? "text-gray-200" : "text-gray-800"}`}>
                  No messages yet
                </p>
                <p className={`text-xs mb-4 font-body ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
                  {isClient ? "Go to Find Freelancers to start a conversation" : "Go to Find Jobs to start a conversation"}
                </p>

                {freelancersLoading ? (
                  <div className="space-y-2 text-left">
                    {Array.from({ length: 4 }).map((_, idx) => (
                      <div key={idx} className={`p-3 rounded-xl border flex items-center gap-3 ${darkMode ? "bg-gray-800/50 border-gray-700" : "bg-white border-gray-200"}`}>
                        <Skeleton darkMode={darkMode} className="w-10 h-10 rounded-full shrink-0" />
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <Skeleton darkMode={darkMode} className="h-3.5 w-32" />
                          <Skeleton darkMode={darkMode} className="h-3 w-20" />
                        </div>
                        <Skeleton darkMode={darkMode} className="h-3 w-12 shrink-0" />
                      </div>
                    ))}
                  </div>
                ) : browseLoadError ? (
                  <div className="space-y-3">
                    <p className={`text-sm font-body ${darkMode ? (browseJobRequired.locked ? "text-amber-300" : "text-red-400") : (browseJobRequired.locked ? "text-amber-700" : "text-red-600")}`}>
                      {browseLoadError}
                    </p>
                    {browseJobRequired.locked ? (
                      <button
                        type="button"
                        onClick={() =>
                          browseJobRequired.hasPendingJob
                            ? navigate("/hiring-dashboard", { state: { tab: "jobs" } })
                            : navigate("/post-job")
                        }
                        className="w-full py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-bold font-body hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/20 inline-flex items-center justify-center gap-2"
                      >
                        <Briefcase className="w-4 h-4" />
                        <span>{browseJobRequired.hasPendingJob ? "View My Jobs" : "Post a Job"}</span>
                      </button>
                    ) : onGoToFindFreelancers ? (
                      <button
                        type="button"
                        onClick={onGoToFindFreelancers}
                        className="w-full py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-bold font-body hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/20"
                      >
                        Open Find Freelancers
                      </button>
                    ) : null}
                  </div>
                ) : browseFreelancers.length === 0 ? (
                  <div className="space-y-3 text-center">
                    <p className={`text-sm font-body ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
                      {isClient ? "No freelancers registered yet." : "No clients registered yet."}
                    </p>
                    {onGoToFindFreelancers && (
                      <button
                        type="button"
                        onClick={onGoToFindFreelancers}
                        className="w-full py-2 rounded-lg glass-card border-2 border-cyan-500/50 text-cyan-500 text-sm font-bold font-body hover:bg-cyan-500/10 hover:shadow-[0_0_20px_rgba(6,242,242,0.15)]"
                      >
                        Browse Find Freelancers
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar min-h-0">
                    {browseFreelancers.map((freelancer) => {
                      const profile = freelancer.profile || {};
                      const name = getFreelancerDisplayName(freelancer);
                      const skill = profile.primarySkill || profile.skills?.[0] || "Freelancer";
                      const browseAvatarUrl = getPeerAvatarUrl(freelancer);
                      return (
                        <button
                          key={freelancer._id}
                          type="button"
                          onClick={() => startConversationWithFreelancer(freelancer)}
                          className={`w-full text-left p-3 rounded-xl border transition-colors glass-card ${darkMode
                            ? "bg-gray-800/50 border-gray-700 hover:border-cyan-500/50 hover:bg-gray-800"
                            : "bg-white border-gray-200 hover:border-cyan-400 hover:bg-cyan-50/50"
                            }`}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-10 h-10 rounded-full overflow-hidden flex items-center justify-center font-bold shrink-0 font-display ${darkMode ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40" : "bg-cyan-100 text-cyan-700 border border-cyan-200"
                                }`}
                            >
                              {browseAvatarUrl ? (
                                <img src={browseAvatarUrl} alt={name} className="w-full h-full object-cover" />
                              ) : (
                                name.charAt(0).toUpperCase()
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className={`font-semibold text-sm truncate font-display ${darkMode ? "text-white" : "text-gray-900"}`}>
                                {name}
                              </p>
                              <p className={`text-xs truncate font-body ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
                                {skill}
                              </p>
                            </div>
                            <span className="text-xs font-medium text-cyan-500 shrink-0 font-body">Message</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-2 space-y-1">
                {filteredConversations.length === 0 ? (
                  <p className={`text-center py-8 text-xs font-body ${darkMode ? "text-gray-500" : "text-gray-400"}`}>
                    No conversations matching "{conversationSearch}"
                  </p>
                ) : filteredConversations.map((conv, index) => (
                  <motion.div
                    key={conv.id}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: Math.min(index * 0.03, 0.25), type: "spring", stiffness: 220, damping: 26 }}
                    onMouseEnter={() => prefetchConversationMessages(conv)}
                    onFocus={() => prefetchConversationMessages(conv)}
                    onClick={() => setSelectedConversation(conv)}
                    className={`p-3 cursor-pointer transition-all duration-200 relative group rounded-2xl border ${selectedConversation?.id === conv.id
                      ? darkMode
                        ? "bg-gradient-to-r from-cyan-500/20 via-blue-500/10 to-transparent border-cyan-500/40 shadow-lg shadow-cyan-500/10"
                        : "bg-slate-50 border-slate-200 shadow-sm"
                      : darkMode
                        ? "border-transparent hover:bg-white/[0.04] hover:border-white/10"
                        : "border-transparent hover:bg-gray-50"
                      }`}
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="relative flex-shrink-0">
                        {(() => {
                          const convAvatarUrl = getPeerAvatarUrl(conv);
                          return (
                            <motion.div
                              className={`w-11 h-11 rounded-full overflow-hidden ${darkMode
                                ? "bg-gradient-to-br from-cyan-500/30 to-blue-500/30 border border-cyan-500/50"
                                : "bg-gradient-to-br from-cyan-100 to-blue-100 border border-cyan-300"
                                } flex items-center justify-center shadow-sm`}
                              whileHover={{ scale: 1.05 }}
                              transition={{ type: "spring", stiffness: 400 }}
                            >
                              {convAvatarUrl ? (
                                <img
                                  src={convAvatarUrl}
                                  alt={conv.freelancerName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className={`text-base font-bold font-display ${darkMode ? "text-cyan-300" : "text-cyan-700"
                                  }`}>
                                  {conv.freelancerName.charAt(0).toUpperCase()}
                                </span>
                              )}
                            </motion.div>
                          );
                        })()}
                        <motion.div
                          className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 ${darkMode ? "border-gray-900" : "border-white"} ${(presence[String(conv.freelancerId)]?.online ?? conv.freelancer?.status === "online") ? "bg-green-500" : "bg-gray-400"}`}
                          animate={(presence[String(conv.freelancerId)]?.online ?? conv.freelancer?.status === "online") ? { scale: [1, 1.15, 1] } : {}}
                          transition={{ duration: 2, repeat: Infinity }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5 gap-2">
                          <h3 className={`font-bold text-sm truncate font-display ${darkMode ? "text-white" : "text-gray-900"
                            }`}>
                            {renderTextWithPickerEmojis(conv.freelancerName, 16)}
                          </h3>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <motion.span
                              className={`text-[9px] font-medium px-1.5 py-0.5 rounded-full font-body ${darkMode
                                ? "bg-white/10 text-gray-400"
                                : "bg-gray-200/80 text-gray-600"
                                }`}
                              whileHover={{ scale: 1.05 }}
                            >
                              {formatTime(conv.lastMessageTime)}
                            </motion.span>
                            <button
                              type="button"
                              onClick={(e) => handleDeleteConversationFromList(e, conv)}
                              title={`Delete conversation with ${conv.freelancerName}`}
                              aria-label={`Delete conversation with ${conv.freelancerName}`}
                              className={`p-1 rounded-lg transition-all opacity-100 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 ${darkMode
                                ? "text-gray-400 hover:text-red-400 hover:bg-red-500/20"
                                : "text-gray-500 hover:text-red-600 hover:bg-red-50"
                                }`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <p className={`text-xs truncate font-body min-w-0 flex-1 ${conv.unreadCount > 0
                            ? darkMode ? "text-white font-medium" : "text-gray-900 font-medium"
                            : darkMode ? "text-gray-400" : "text-gray-600"
                            }`}>
                            {conv.lastMessage ? renderTextWithPickerEmojis(conv.lastMessage, 14) : "Start a conversation..."}
                          </p>
                          {conv.unreadCount > 0 && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="shrink-0 min-w-[20px] h-[20px] rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-[10px] font-bold font-body flex items-center justify-center px-1.5 shadow-md shadow-cyan-500/30"
                            >
                              {conv.unreadCount > 99 ? '99+' : conv.unreadCount}
                            </motion.div>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Draggable Vertical Divider 1 (Left Profiles <-> Middle Chat, Desktop & Tablet only) */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize conversations panel"
          title="Drag to resize"
          onPointerDown={(e) => {
            e.preventDefault();
            setActiveResizer("left");
          }}
          className="hidden md:flex w-1.5 cursor-col-resize items-center justify-center group shrink-0 select-none relative z-20 touch-none"
        >
          <div
            className={`w-px h-full transition-colors ${activeResizer === "left"
              ? "bg-cyan-400"
              : darkMode
                ? "bg-cyan-500/20 group-hover:bg-cyan-400/70"
                : "bg-gray-200 group-hover:bg-cyan-500/70"
              }`}
          />
          <div
            className={`absolute w-1 h-8 rounded-full transition-all ${activeResizer === "left"
              ? "bg-cyan-400 opacity-100 scale-y-110"
              : darkMode
                ? "bg-cyan-400/70 opacity-0 group-hover:opacity-100"
                : "bg-cyan-500/70 opacity-0 group-hover:opacity-100"
              }`}
          />
        </div>

        {/* Chat Area — middle column on tablet/PC, full screen on mobile when a profile is clicked */}
        {!selectedConversation && (
          <div className={`hidden md:flex flex-1 min-w-0 flex-col items-center justify-center p-8 text-center ${darkMode ? "bg-black/20" : "bg-gray-50/60"}`}>
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${darkMode ? "bg-cyan-500/10 border border-cyan-500/30 text-cyan-400" : "bg-cyan-50 border border-cyan-200 text-cyan-600"}`}>
              <MessageSquare className="w-8 h-8" />
            </div>
            <h3 className={`text-lg font-bold font-display mb-1 ${darkMode ? "text-white" : "text-gray-900"}`}>
              Select a conversation
            </h3>
            <p className={`text-sm font-body max-w-xs ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
              Choose a profile from the left panel to start messaging.
            </p>
          </div>
        )}
        {selectedConversation && (
          <div
            key={selectedConversation.id}
            className="flex-1 min-w-0 flex flex-col relative rounded-2xl overflow-hidden"
          >
            {/* Chat Header */}
            <div
              className={`px-5 py-3.5 border-b flex items-center justify-between relative z-30 ${darkMode
                ? "bg-black/50 backdrop-blur-xl border-cyan-500/20"
                : "bg-white border-gray-100"
                }`}
            >
                <div className="flex items-center gap-2">
                  {/* Back button — returns to profiles list on mobile */}
                  <motion.button
                    className={`md:hidden p-2 rounded-lg mr-0.5 glass-card ${darkMode ? "text-gray-300 hover:bg-white/10" : "text-gray-600 hover:bg-gray-100"}`}
                    onClick={() => setSelectedConversation(null)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    title="Back to profiles"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </motion.button>
                  <div className="relative flex-shrink-0">
                    {(() => {
                      const headerAvatarUrl = getPeerAvatarUrl(selectedConversation);
                      return (
                        <motion.div
                          className={`w-10 h-10 rounded-full overflow-hidden ${darkMode
                            ? "bg-gradient-to-br from-cyan-500/30 to-blue-500/30 border border-cyan-500/50"
                            : "bg-gradient-to-br from-cyan-100 to-blue-100 border border-cyan-200"
                            } flex items-center justify-center shadow-sm cursor-pointer`}
                          whileHover={{ scale: 1.05 }}
                          transition={{ type: "spring", stiffness: 400 }}
                          onClick={() => openFreelancerProfile(selectedConversation)}
                        >
                          {headerAvatarUrl ? (
                            <img
                              src={headerAvatarUrl}
                              alt={selectedConversation.freelancerName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className={`text-base font-bold font-display ${darkMode ? "text-cyan-300" : "text-cyan-700"
                              }`}>
                              {selectedConversation.freelancerName.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </motion.div>
                      );
                    })()}
                  </div>
                  <div
                    className="cursor-pointer"
                    onClick={() => openFreelancerProfile(selectedConversation)}
                  >
                    <h3 className={`font-bold text-base mb-0.5 hover:underline font-display ${darkMode ? "text-white" : "text-gray-900"
                      }`}>
                      {renderTextWithPickerEmojis(selectedConversation.freelancerName, 18)}
                    </h3>
                    <p className={`text-xs font-body flex items-center gap-1.5 ${darkMode ? "text-gray-400" : "text-gray-600"
                      }`}>
                      <span
                        className={`inline-block w-1.5 h-1.5 rounded-full ${peerOnline ? "bg-green-500 animate-pulse" : "bg-gray-400"
                          }`}
                      />
                      {peerLastSeenLabel}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 relative">
                  {/* Search Messages Button */}
                  <motion.button
                    type="button"
                    onClick={() => {
                      setShowMessageSearch((prev) => {
                        const next = !prev;
                        if (next) {
                          setTimeout(() => messageSearchInputRef.current?.focus(), 60);
                        } else {
                          setMessageSearch("");
                        }
                        return next;
                      });
                    }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`p-2 rounded-lg transition-all glass-card ${showMessageSearch
                      ? darkMode
                        ? "bg-cyan-500/30 text-cyan-300 border border-cyan-400"
                        : "bg-cyan-100 text-cyan-700 border border-cyan-400"
                      : darkMode
                        ? "bg-gradient-to-r from-cyan-500/20 to-teal-500/20 hover:from-cyan-500/30 hover:to-teal-500/30 text-cyan-400 border border-cyan-500/30"
                        : "bg-gradient-to-r from-cyan-50 to-teal-50 hover:from-cyan-100 hover:to-teal-100 text-cyan-600 border border-cyan-200"
                      }`}
                    title="Search messages"
                    aria-label="Search messages"
                  >
                    <Search className="w-4 h-4" />
                  </motion.button>

                  {/* Call Buttons */}
                  <motion.button
                    onClick={initiateVideoCall}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`p-2 rounded-lg transition-all glass-card ${darkMode
                      ? "bg-gradient-to-r from-cyan-500/20 to-teal-500/20 hover:from-cyan-500/30 hover:to-teal-500/30 text-cyan-400 border border-cyan-500/30"
                      : "bg-gradient-to-r from-cyan-50 to-teal-50 hover:from-cyan-100 hover:to-teal-100 text-cyan-600 border border-cyan-200"
                      }`}
                    title="Video Call"
                  >
                    <Video className="w-4 h-4" />
                  </motion.button>

                  <motion.button
                    onClick={initiatePhoneCall}
                    whileHover={{ scale: 1.05, rotate: -3 }}
                    whileTap={{ scale: 0.95 }}
                    className={`p-2 rounded-lg transition-all glass-card ${darkMode
                      ? "bg-gradient-to-r from-cyan-500/20 to-teal-500/20 hover:from-cyan-500/30 hover:to-teal-500/30 text-cyan-400 border border-cyan-500/30"
                      : "bg-gradient-to-r from-cyan-50 to-teal-50 hover:from-cyan-100 hover:to-teal-100 text-cyan-600 border border-cyan-200"
                      }`}
                    title="Phone Call"
                  >
                    <Phone className="w-4 h-4" />
                  </motion.button>

                  {/* 3-Dot Menu Button */}
                  <div className="relative z-50">
                    <motion.button
                      onClick={() => setChatHeaderMenuOpen(!chatHeaderMenuOpen)}
                      whileHover={{ scale: 1.05, rotate: 90 }}
                      whileTap={{ scale: 0.95 }}
                      className={`p-2 rounded-lg transition-all glass-card ${darkMode
                        ? "bg-white/10 hover:bg-white/20 text-gray-300"
                        : "bg-gray-100 hover:bg-gray-200 text-gray-600"
                        }`}
                      title="More options"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </motion.button>

                    {/* Dropdown Menu */}
                    <AnimatePresence>
                      {chatHeaderMenuOpen && (
                        <motion.div
                          ref={chatHeaderMenuRef}
                          initial={{ opacity: 0, scale: 0.9, y: -10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9, y: -10 }}
                          className={`absolute right-0 top-full mt-1 z-50 min-w-[180px] rounded-xl shadow-2xl overflow-hidden ${darkMode
                            ? "bg-black border border-white/15"
                            : "bg-white border border-gray-200"
                            }`}
                          style={{
                            boxShadow: darkMode
                              ? "0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(6,242,242,0.08)"
                              : "0 20px 60px rgba(0,0,0,0.12), 0 0 40px rgba(6,242,242,0.06)"
                          }}
                        >

                          {/* View Profile Option */}
                          <button
                            onClick={() => {
                              if (selectedConversation) {
                                openFreelancerProfile(selectedConversation);
                              }
                              setChatHeaderMenuOpen(false);
                            }}
                            className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors ${darkMode
                              ? "text-gray-300 hover:bg-white/10"
                              : "text-gray-700 hover:bg-gray-50"
                              }`}
                          >
                            <User className="w-4 h-4" />
                            View Profile
                          </button>

                          {/* Clear Chat History Option */}
                          <button
                            onClick={handleClearChatHistory}
                            className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors ${darkMode
                              ? "text-red-400 hover:bg-red-500/20"
                              : "text-red-500 hover:bg-red-50"
                              }`}
                          >
                            <Trash2 className="w-4 h-4" />
                            Clear Chat History
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <motion.button
                    onClick={() => setSelectedConversation(null)}
                    whileHover={{ scale: 1.05, rotate: 90 }}
                    whileTap={{ scale: 0.95 }}
                    className={`md:hidden p-2 rounded-lg transition-all ${darkMode
                      ? "bg-white/10 hover:bg-white/20 text-white"
                      : "bg-gray-100 hover:bg-gray-200 text-black"
                      }`}
                  >
                    <X className="w-4 h-4" />
                </motion.button>
                </div>
              </div>

              {/* In-Chat Message Search Bar */}
              <AnimatePresence>
                {showMessageSearch && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className={`px-4 py-2.5 border-b overflow-hidden ${darkMode
                      ? "bg-black/40 border-cyan-500/20"
                      : "bg-gray-50/80 border-gray-100"
                      }`}
                  >
                    <div className="relative flex items-center gap-2">
                      <div className="relative flex-1">
                        <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${darkMode ? "text-gray-400" : "text-gray-400"}`} />
                        <input
                          ref={messageSearchInputRef}
                          type="text"
                          value={messageSearch}
                          onChange={(e) => setMessageSearch(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && searchMatchIds.length > 0) {
                              e.preventDefault();
                              setActiveSearchMatchIndex((prev) =>
                                e.shiftKey
                                  ? (prev + 1) % searchMatchIds.length
                                  : (prev - 1 + searchMatchIds.length) % searchMatchIds.length
                              );
                            }
                          }}
                          placeholder="Search messages in this chat..."
                          className={`w-full pl-9 pr-8 py-2 rounded-xl text-xs font-body border transition-all focus:outline-none ${darkMode
                            ? "bg-white/[0.06] border-cyan-500/30 text-white placeholder-gray-400 focus:border-cyan-400"
                            : "bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-cyan-500"
                            }`}
                        />
                        {messageSearch && (
                          <button
                            type="button"
                            onClick={() => setMessageSearch("")}
                            aria-label="Clear message search"
                            className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full ${darkMode ? "text-gray-400 hover:text-white" : "text-gray-400 hover:text-gray-700"}`}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      {messageSearch.trim() && (
                        <div className="flex items-center gap-1 shrink-0">
                          <span className={`text-[11px] font-medium font-body px-1.5 ${darkMode ? "text-gray-300" : "text-gray-600"}`}>
                            {searchMatchIds.length > 0 ? `${activeSearchMatchIndex + 1} / ${searchMatchIds.length}` : "0 / 0"}
                          </span>
                          <button
                            type="button"
                            disabled={searchMatchIds.length === 0}
                            onClick={() =>
                              setActiveSearchMatchIndex((prev) =>
                                (prev - 1 + searchMatchIds.length) % searchMatchIds.length
                              )
                            }
                            title="Previous (older) match"
                            aria-label="Previous match"
                            className={`p-1.5 rounded-lg border transition-colors disabled:opacity-40 ${darkMode
                              ? "bg-white/5 border-white/10 text-gray-200 hover:bg-white/10"
                              : "bg-white border-gray-200 text-gray-700 hover:bg-gray-100"
                              }`}
                          >
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={searchMatchIds.length === 0}
                            onClick={() =>
                              setActiveSearchMatchIndex((prev) =>
                                (prev + 1) % searchMatchIds.length
                              )
                            }
                            title="Next (newer) match"
                            aria-label="Next match"
                            className={`p-1.5 rounded-lg border transition-colors disabled:opacity-40 ${darkMode
                              ? "bg-white/5 border-white/10 text-gray-200 hover:bg-white/10"
                              : "bg-white border-gray-200 text-gray-700 hover:bg-gray-100"
                              }`}
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setMessageSearch("");
                          setShowMessageSearch(false);
                        }}
                        aria-label="Close message search"
                        className={`px-2.5 py-2 rounded-xl text-xs font-medium border transition-colors ${darkMode
                          ? "bg-white/5 border-white/10 text-gray-300 hover:bg-white/10"
                          : "bg-white border-gray-200 text-gray-600 hover:bg-gray-100"
                          }`}
                      >
                        Cancel
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Multi-Select Action Bar */}
              {selectedMessageIds.length > 0 && (
                <div
                  className={`mx-3 mt-2 px-3 py-2 rounded-2xl border flex items-center justify-between gap-2 backdrop-blur-xl z-20 ${darkMode
                    ? "bg-cyan-500/15 border-cyan-500/35 text-white"
                    : "bg-cyan-50 border-cyan-300 text-slate-900"
                    }`}
                >
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedMessageIds([])}
                      title="Clear selection"
                      className={`p-1 rounded-lg transition-colors ${darkMode ? "hover:bg-white/10 text-gray-300" : "hover:bg-cyan-100 text-slate-700"
                        }`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-bold font-body">
                      {selectedMessageIds.length} selected
                    </span>
                  </div>
                  <div className="flex items-center gap-1 flex-wrap">
                    {selectedMessageIds.length === 1 && (
                      <button
                        type="button"
                        onClick={handleReplySelectedMessage}
                        title="Reply"
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${darkMode ? "hover:bg-white/10 text-cyan-300" : "hover:bg-cyan-100 text-cyan-800"
                          }`}
                      >
                        <Reply className="w-3.5 h-3.5" />
                        <span>{t.components?.reply || "Reply"}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleCopySelectedMessages}
                      title="Copy"
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${darkMode ? "hover:bg-white/10 text-gray-200" : "hover:bg-cyan-100 text-slate-800"
                        }`}
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.components?.copy || "Copy"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleForwardSelectedMessages}
                      title="Forward"
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${darkMode ? "hover:bg-white/10 text-gray-200" : "hover:bg-cyan-100 text-slate-800"
                        }`}
                    >
                      <Forward className="w-3.5 h-3.5" />
                      <span>{t.components?.forward || "Forward"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handlePinSelectedMessages}
                      title="Pin"
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${darkMode ? "hover:bg-white/10 text-yellow-300" : "hover:bg-yellow-100 text-yellow-800"
                        }`}
                    >
                      <Pin className="w-3.5 h-3.5" />
                      <span>{t.components?.pin || "Pin"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteSelectedMessages}
                      title="Delete"
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${darkMode ? "hover:bg-red-500/20 text-red-400" : "hover:bg-red-100 text-red-600"
                        }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t.components?.delete || "Delete"}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Pinned Message Banner attached at top of chat interface */}
              {(() => {
                const pinnedMessages = messages.filter((m, idx) =>
                  pinnedMessageIds.includes(m._id || m.id || `msg-${idx}`)
                );
                if (pinnedMessages.length === 0) return null;

                const safeIndex = Math.min(
                  Math.max(0, activePinnedIndex),
                  pinnedMessages.length - 1
                );
                const activePinned = pinnedMessages[safeIndex];
                const getPinnedId = (m: StoredMessage) =>
                  m._id || m.id || `msg-${messages.indexOf(m)}`;
                const getPinnedPreview = (m: StoredMessage) =>
                  m.message ||
                  (m.voiceData
                    ? "🎤 Voice message"
                    : m.files?.length
                      ? "📎 Attachment"
                      : "Pinned message");

                const activePinnedId = getPinnedId(activePinned);
                const pinnedPreview = getPinnedPreview(activePinned);

                const scrollToPinned = (id: string) => {
                  const target = document.querySelector(`[data-message-id="${id}"]`);
                  target?.scrollIntoView({ behavior: "smooth", block: "center" });
                };

                return (
                  <div className="relative z-20 px-3 pt-2">
                    <div
                      className={`flex items-center justify-between gap-2 px-4 py-2 rounded-2xl border backdrop-blur-xl ${darkMode
                        ? "bg-cyan-500/10 border-cyan-500/25 text-gray-100"
                        : "bg-cyan-50/90 border-cyan-200 text-gray-800"
                        }`}
                    >
                      <button
                        type="button"
                        onClick={() => scrollToPinned(activePinnedId)}
                        className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                      >
                        <Pin
                          className={`w-3.5 h-3.5 flex-shrink-0 ${darkMode ? "text-cyan-400" : "text-cyan-600"
                            }`}
                        />
                        <div className="min-w-0 flex-1">
                          <span
                            className={`text-[10px] font-semibold uppercase tracking-wide block font-body ${darkMode ? "text-cyan-300" : "text-cyan-700"
                              }`}
                          >
                            Pinned Message
                            {pinnedMessages.length > 1
                              ? ` (${safeIndex + 1} of ${pinnedMessages.length})`
                              : ""}
                          </span>
                          <span className="text-xs truncate block font-body">
                            {renderTextWithPickerEmojis(pinnedPreview, 14)}
                          </span>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 flex-shrink-0">
                        {pinnedMessages.length > 1 && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setActivePinnedIndex(
                                  (safeIndex - 1 + pinnedMessages.length) %
                                  pinnedMessages.length
                                )
                              }
                              title="Previous pinned message"
                              className={`px-1.5 py-0.5 rounded text-xs font-bold transition-colors ${darkMode
                                ? "text-cyan-300 hover:bg-white/10"
                                : "text-cyan-700 hover:bg-cyan-100"
                                }`}
                            >
                              ‹
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setActivePinnedIndex(
                                  (safeIndex + 1) % pinnedMessages.length
                                )
                              }
                              title="Next pinned message"
                              className={`px-1.5 py-0.5 rounded text-xs font-bold transition-colors ${darkMode
                                ? "text-cyan-300 hover:bg-white/10"
                                : "text-cyan-700 hover:bg-cyan-100"
                                }`}
                            >
                              ›
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowPinnedList((v) => !v)}
                              title="Choose from all pinned messages"
                              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${darkMode
                                ? "bg-white/10 text-cyan-200 hover:bg-white/20"
                                : "bg-cyan-100 text-cyan-800 hover:bg-cyan-200"
                                }`}
                            >
                              All
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => togglePinMessage(activePinnedId)}
                          title="Unpin message"
                          className={`p-1 rounded-lg transition-colors flex-shrink-0 ${darkMode
                            ? "text-gray-400 hover:text-white hover:bg-white/10"
                            : "text-gray-500 hover:text-gray-800 hover:bg-gray-200/70"
                            }`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {showPinnedList && pinnedMessages.length > 1 && (
                      <div
                        className={`absolute left-3 right-3 top-full mt-1 max-h-56 overflow-y-auto rounded-2xl border shadow-xl backdrop-blur-xl ${darkMode
                          ? "bg-gray-900/95 border-cyan-500/30 text-gray-100"
                          : "bg-white/95 border-cyan-200 text-gray-800"
                          }`}
                      >
                        {pinnedMessages.map((pm, idx) => {
                          const pmId = getPinnedId(pm);
                          const isCurrent = idx === safeIndex;
                          return (
                            <div
                              key={pmId}
                              className={`flex items-center justify-between gap-2 px-4 py-2 border-b last:border-b-0 ${darkMode ? "border-white/5" : "border-gray-100"
                                } ${isCurrent
                                  ? darkMode
                                    ? "bg-cyan-500/15"
                                    : "bg-cyan-50"
                                  : ""
                                }`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setActivePinnedIndex(idx);
                                  setShowPinnedList(false);
                                  scrollToPinned(pmId);
                                }}
                                className="flex items-center gap-2 min-w-0 flex-1 text-left"
                              >
                                <span
                                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${darkMode
                                    ? "bg-white/10 text-cyan-300"
                                    : "bg-cyan-100 text-cyan-700"
                                    }`}
                                >
                                  #{idx + 1}
                                </span>
                                <span className="text-xs truncate block font-body">
                                  {renderTextWithPickerEmojis(getPinnedPreview(pm), 14)}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => togglePinMessage(pmId)}
                                title="Unpin"
                                className={`p-1 rounded transition-colors ${darkMode
                                  ? "text-gray-400 hover:text-red-400"
                                  : "text-gray-400 hover:text-red-600"
                                  }`}
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Messages */}
              <div className={`flex-1 min-h-0 overflow-y-auto overflow-x-visible p-4 pb-12 space-y-3 custom-scrollbar-chat ${darkMode ? "bg-gradient-to-b from-transparent via-transparent to-transparent" : "bg-white"}`}>
                {messages.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center justify-center h-full"
                  >
                    <div className="text-center px-8">
                      <motion.div
                        className={`w-24 h-24 rounded-2xl mx-auto mb-5 relative overflow-hidden ${darkMode
                          ? "bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-2 border-cyan-500/20"
                          : "bg-gradient-to-br from-gray-100/80 to-gray-200/80 border-2 border-cyan-200/60"
                          } flex items-center justify-center`}
                        animate={{ scale: [1, 1.08, 1] }}
                        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                      >
                        <div className={`absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-blue-500/10`} />
                        <MessageSquare className={`w-12 h-12 relative z-10 ${darkMode ? "text-cyan-400/50" : "text-cyan-500/50"
                          }`} />
                        <motion.div
                          className="absolute -bottom-8 -right-8 w-16 h-16 rounded-full bg-cyan-500/20 blur-xl"
                          animate={{ scale: [1, 1.4, 1], opacity: [0.2, 0.5, 0.2] }}
                          transition={{ duration: 3, repeat: Infinity }}
                        />
                      </motion.div>
                      <p className={`text-xl font-bold font-display mb-2 ${darkMode ? "text-gray-300" : "text-gray-700"
                        }`}>
                        No messages yet
                      </p>
                      <p className={`text-sm font-body ${darkMode ? "text-gray-500" : "text-gray-500"
                        }`}>
                        Start the conversation!
                      </p>
                    </div>
                  </motion.div>
                ) : (
                  messages.map((msg, index) => {
                    const currentUserId = getUserId(user as unknown as ChatUser) || user?._id || "";
                    const resolvedSenderId = getUserId(msg.senderId ?? msg.sender);
                    const isOwnMessage = resolvedSenderId
                      ? isSameUser(resolvedSenderId, currentUserId)
                      : isSameUser(msg.receiverId, selectedConversation.freelancerId);
                    const messageId = msg._id || msg.id || `msg_${msg.createdAt}_${resolvedSenderId}`;
                    const avatarInitial = getMessageAvatarInitial(
                      msg,
                      isOwnMessage,
                      user,
                      selectedConversation.freelancerName
                    );
                    // Show edited text in real-time if this message is being edited
                    const messageText = editingMessageId === messageId ? newMessage : msg.message;
                    const timestamp = msg.createdAt || msg.timestamp || new Date().toISOString();
                    const hasVoice = msg.voiceData;
                    const hasFiles = msg.files && msg.files.length > 0;
                    const voiceDuration = msg.voiceDuration || 0;
                    const isPinned = pinnedMessageIds.includes(messageId);
                    const isSelected = selectedMessageIds.includes(messageId);
                    const isSearchMatch = searchMatchIds.includes(messageId);
                    const isActiveSearchMatch =
                      searchMatchIds.length > 0 && searchMatchIds[activeSearchMatchIndex] === messageId;
                    const msgDayKey = new Date(timestamp).toDateString();
                    const prevMsg = index > 0 ? messages[index - 1] : null;
                    const prevDayKey = prevMsg
                      ? new Date(prevMsg.createdAt || prevMsg.timestamp || timestamp).toDateString()
                      : null;
                    const showDateSeparator = index === 0 || msgDayKey !== prevDayKey;
                    const dateLabel = (() => {
                      const d = new Date(timestamp);
                      const today = new Date();
                      const yesterday = new Date();
                      yesterday.setDate(today.getDate() - 1);
                      if (d.toDateString() === today.toDateString()) return "Today";
                      if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
                      return d.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
                    })();

                    return (
                      <React.Fragment key={messageId}>
                        {showDateSeparator && (
                          <div className="flex justify-center my-3">
                            <span className={`px-3 py-1 rounded-full text-[11px] font-semibold font-body border ${darkMode
                              ? "bg-white/[0.04] border-white/10 text-gray-400"
                              : "bg-gray-50 border-gray-200 text-gray-500"
                              }`}>
                              {dateLabel}
                            </span>
                          </div>
                        )}
                        <motion.div
                          data-message-id={messageId}
                          initial={{ opacity: 0, y: 20, scale: 0.9 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ delay: index * 0.02 }}
                          onClick={(e: React.MouseEvent<HTMLDivElement>) => {
                            const target = e.target as HTMLElement;
                            if (target.closest("button, a, audio, video, input, [role='button']")) return;
                            const selection = window.getSelection()?.toString();
                            if (selection && selection.length > 0) return;
                            toggleSelectMessage(messageId);
                          }}
                          className={`flex ${isOwnMessage ? "justify-end" : "justify-start"} items-end gap-1.5 cursor-pointer rounded-xl px-2 py-0.5 transition-colors ${isSelected
                            ? darkMode
                              ? "bg-cyan-500/15 ring-1 ring-cyan-400/40"
                              : "bg-cyan-100/80 ring-1 ring-cyan-400/50"
                            : highlightedMessageId === messageId
                              ? darkMode
                                ? "bg-cyan-500/25 ring-2 ring-cyan-400"
                                : "bg-cyan-100 ring-2 ring-cyan-500"
                              : isActiveSearchMatch
                                ? darkMode
                                  ? "bg-cyan-500/20 ring-2 ring-cyan-400/70"
                                  : "bg-cyan-100/90 ring-2 ring-cyan-500/70"
                                : isSearchMatch
                                  ? darkMode
                                    ? "bg-amber-500/10 ring-1 ring-amber-400/35"
                                    : "bg-amber-50 ring-1 ring-amber-300"
                                  : ""
                            }`}
                        >
                          {selectedMessageIds.length > 0 && (
                            <div className={`flex-shrink-0 self-center mr-1 ${isOwnMessage ? "order-first" : ""}`}>
                              <div
                                className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected
                                  ? "bg-cyan-500 border-cyan-500 text-white"
                                  : darkMode
                                    ? "border-gray-500"
                                    : "border-gray-400"
                                  }`}
                              >
                                {isSelected && <CheckCircle2 className="w-3 h-3" />}
                              </div>
                            </div>
                          )}
                          {!isOwnMessage && (() => {
                            const msgAvatarUrl = getPeerAvatarUrl(selectedConversation, msg.senderId);
                            return (
                              <motion.div
                                className={`w-7 h-7 rounded-full overflow-hidden ${darkMode
                                  ? "bg-gradient-to-br from-cyan-500/30 to-blue-500/30 border border-cyan-500/30"
                                  : "bg-gradient-to-br from-cyan-100 to-blue-100 border border-cyan-200"
                                  } flex items-center justify-center flex-shrink-0`}
                                whileHover={{ scale: 1.05 }}
                              >
                                {msgAvatarUrl ? (
                                  <img
                                    src={msgAvatarUrl}
                                    alt={selectedConversation.freelancerName}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <span className={`text-[10px] font-bold ${darkMode ? "text-cyan-300" : "text-cyan-700"
                                    }`}>
                                    {avatarInitial}
                                  </span>
                                )}
                              </motion.div>
                            );
                          })()}
                          {/* Message Container with Options Menu */}
                          <div className="relative group max-w-[75%]">
                            {/* 3-Dot Options Menu Button */}
                            <div className={`absolute ${isOwnMessage ? '-left-8' : '-right-8'} top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-10`}>
                              <motion.button
                                onClick={() => toggleMessageMenu(messageId)}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                className={`p-1.5 rounded-full ${darkMode
                                  ? "bg-gray-700/80 hover:bg-gray-600 text-gray-300"
                                  : "bg-gray-200/80 hover:bg-gray-300 text-gray-600"
                                  }`}
                              >
                                <MoreVertical className="w-4 h-4" />
                              </motion.button>
                            </div>

                            {/* Options Dropdown Menu */}
                            <AnimatePresence>
                              {messageMenuOpen === messageId && (
                                <motion.div
                                  ref={messageMenuRef}
                                  initial={{ opacity: 0, scale: 0.9, y: -10 }}
                                  animate={{ opacity: 1, scale: 1, y: 0 }}
                                  exit={{ opacity: 0, scale: 0.9, y: -10 }}
                                  className={`absolute ${isOwnMessage ? 'right-0' : 'left-0'} top-2 z-20 min-w-[160px] rounded-xl shadow-xl overflow-hidden ${darkMode
                                    ? "bg-black border border-white/15"
                                    : "bg-white border border-gray-200"
                                    }`}
                                >
                                  {/* Reply Option */}
                                  <button
                                    onClick={() => {
                                      const preview =
                                        (messageText && !messageText.startsWith("🎤") && !messageText.startsWith("📎") ? messageText : "") ||
                                        (hasVoice
                                          ? "🎤 Voice message"
                                          : hasFiles
                                            ? `📎 ${msg.files?.[0]?.name || "Attachment"}`
                                            : "Message");
                                      handleReplyToMessage(
                                        messageId,
                                        preview,
                                        isOwnMessage ? "You" : selectedConversation.freelancerName
                                      );
                                    }}
                                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors ${darkMode
                                      ? "text-gray-300 hover:bg-gray-700"
                                      : "text-gray-700 hover:bg-gray-100"
                                      }`}
                                  >
                                    <Reply className="w-4 h-4" />
                                    Reply
                                  </button>

                                  {/* Forward Option */}
                                  <button
                                    onClick={() => handleForwardMessage(msg)}
                                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors ${darkMode
                                      ? "text-gray-300 hover:bg-gray-700"
                                      : "text-gray-700 hover:bg-gray-100"
                                      }`}
                                  >
                                    <Forward className="w-4 h-4" />
                                    Forward
                                  </button>

                                  {/* Pin / Unpin Option */}
                                  <button
                                    onClick={() => togglePinMessage(messageId)}
                                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors ${darkMode
                                      ? "text-yellow-300 hover:bg-yellow-500/10"
                                      : "text-yellow-700 hover:bg-yellow-50"
                                      }`}
                                  >
                                    <Pin className="w-4 h-4" />
                                    {pinnedMessageIds.includes(messageId) ? "Unpin" : "Pin"}
                                  </button>

                                  {/* Copy Option */}
                                  <button
                                    onClick={() => handleCopyMessage(messageText || '')}
                                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors ${darkMode
                                      ? "text-gray-300 hover:bg-gray-700"
                                      : "text-gray-700 hover:bg-gray-100"
                                      }`}
                                  >
                                    <Copy className="w-4 h-4" />
                                    Copy
                                  </button>

                                  {/* Edit Option - Only for own messages */}
                                  {isOwnMessage && messageText && !hasVoice && !hasFiles && (
                                    <button
                                      onClick={() => handleEditMessage(messageId, messageText)}
                                      className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors ${darkMode
                                        ? "text-cyan-400 hover:bg-cyan-500/20"
                                        : "text-cyan-600 hover:bg-cyan-50"
                                        }`}
                                    >
                                      <Pencil className="w-4 h-4" />
                                      Edit
                                    </button>
                                  )}

                                  {/* Delete Option */}
                                  <button
                                    onClick={() => handleDeleteMessage(messageId)}
                                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors ${darkMode
                                      ? "text-red-400 hover:bg-red-500/20"
                                      : "text-red-500 hover:bg-red-50"
                                      }`}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                    Delete
                                  </button>
                                </motion.div>
                              )}
                            </AnimatePresence>

                            <motion.div
                              className={`min-w-[140px] px-4 py-2.5 ${hasVoice ? "w-[220px] sm:w-[260px]" : "w-fit"
                                } ${isOwnMessage
                                  ? darkMode
                                    ? "rounded-2xl rounded-br-sm bg-gradient-to-br from-cyan-500 via-cyan-400 to-blue-500 text-white"
                                    : "rounded-2xl rounded-br-sm bg-gradient-to-br from-cyan-600 to-blue-600 text-white shadow-sm"
                                  : darkMode
                                    ? "rounded-2xl rounded-bl-sm glass-card bg-gray-800/70 backdrop-blur-xl text-white border border-white/10"
                                    : "rounded-2xl rounded-bl-sm bg-slate-50 text-slate-900 border border-slate-200/80 shadow-xs"
                                }`}
                              whileHover={{ scale: 1.01 }}
                              transition={{ type: "spring", stiffness: 400 }}
                              style={{
                                minHeight: 'min-content',
                                boxShadow: isOwnMessage
                                  ? darkMode
                                    ? "0 6px 22px rgba(6, 182, 212, 0.22), inset 0 1px 0 rgba(255,255,255,0.2)"
                                    : "0 2px 10px rgba(8, 145, 178, 0.18)"
                                  : darkMode
                                    ? "0 4px 16px rgba(0,0,0,0.25)"
                                    : "0 1px 4px rgba(15,23,42,0.04)"
                              }}
                            >
                              {isPinned && (
                                <div className="flex items-center gap-1 mb-1 text-[10px] text-yellow-100/90 dark:text-yellow-200/90">
                                  <Pin className="w-3 h-3" />
                                  <span>Pinned message</span>
                                </div>
                              )}
                              {/* Attached Reply Quote — click to slide to original message */}
                              {msg.replyTo && (
                                <div
                                  role="button"
                                  tabIndex={0}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (msg.replyTo?.messageId) {
                                      scrollToMessageById(msg.replyTo.messageId);
                                    }
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      if (msg.replyTo?.messageId) {
                                        scrollToMessageById(msg.replyTo.messageId);
                                      }
                                    }
                                  }}
                                  title="Click to jump to replied message"
                                  className={`mb-2 px-2.5 py-1.5 rounded-lg border-l-2 cursor-pointer transition-colors ${isOwnMessage
                                    ? "bg-white/15 hover:bg-white/25 border-white/80 text-white"
                                    : darkMode
                                      ? "bg-white/[0.06] hover:bg-white/10 border-cyan-400 text-gray-200"
                                      : "bg-cyan-50/90 hover:bg-cyan-100/80 border-cyan-500 text-slate-800"
                                    }`}
                                >
                                  {msg.replyTo.senderName && (
                                    <p className={`text-[10px] font-bold truncate font-display ${isOwnMessage ? "text-cyan-100" : darkMode ? "text-cyan-300" : "text-cyan-700"}`}>
                                      {msg.replyTo.senderName}
                                    </p>
                                  )}
                                  <p className={`text-[11px] truncate font-body ${isOwnMessage ? "text-white/90" : darkMode ? "text-gray-300" : "text-slate-600"}`}>
                                    {renderTextWithPickerEmojis(msg.replyTo.text, 13)}
                                  </p>
                                </div>
                              )}
                              {/* Voice Message Player */}
                              {hasVoice && (
                                <div className={`mb-1.5 p-2 rounded-xl border ${isOwnMessage
                                  ? "bg-white/20 border-white/20"
                                  : darkMode
                                    ? "bg-white/10 border-white/10"
                                    : "bg-gray-100 border-gray-200"
                                  }`}>
                                  <div className="flex items-center gap-2 justify-between w-full">
                                    <VoicePlayer
                                      src={msg.voiceData || ""}
                                      duration={voiceDuration}
                                      isOwnMessage={isOwnMessage}
                                      darkMode={darkMode}
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (!msg.voiceData) return;
                                        try {
                                          const link = document.createElement('a');
                                          link.href = msg.voiceData;
                                          link.download = `voice-message-${messageId}.webm`;
                                          document.body.appendChild(link);
                                          link.click();
                                          document.body.removeChild(link);
                                        } catch (e) {
                                          console.error("Failed to download voice message:", e);
                                        }
                                      }}
                                      className={`p-1.5 rounded-full flex-shrink-0 ${isOwnMessage
                                        ? "bg-white/30 hover:bg-white/40 text-white"
                                        : darkMode
                                          ? "bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300"
                                          : "bg-cyan-100 hover:bg-cyan-200 text-cyan-700"
                                        }`}
                                      title="Download voice message"
                                    >
                                      <Download className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              )}

                              {/* File Attachments */}
                              {hasFiles && (
                                <div className="mb-1.5 space-y-1.5">
                                  {(msg.files ?? []).map((file, fileIndex) => {
                                    const type = file.type?.toLowerCase() || '';
                                    const name = file.name?.toLowerCase() || '';
                                    const isImageFile =
                                      type.startsWith('image/') ||
                                      /\.(png|jpe?g|gif|webp|svg|bmp|avif)$/i.test(name);

                                    if (isImageFile && file.dataUrl) {
                                      return (
                                        <div
                                          key={fileIndex}
                                          className="relative group/img rounded-xl overflow-hidden cursor-zoom-in"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setPreviewImage({ url: file.dataUrl, name: file.name || 'image' });
                                          }}
                                        >
                                          <img
                                            src={file.dataUrl}
                                            alt={file.name || 'Image attachment'}
                                            loading="lazy"
                                            className="max-w-[240px] sm:max-w-[320px] max-h-[360px] w-auto h-auto rounded-xl object-contain block"
                                          />
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              const link = document.createElement('a');
                                              link.href = file.dataUrl;
                                              link.download = file.name || 'image';
                                              link.click();
                                            }}
                                            title="Download original image"
                                            aria-label="Download original image"
                                            className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white opacity-0 group-hover/img:opacity-100 transition-opacity shadow-md"
                                          >
                                            <Download className="w-3.5 h-3.5" />
                                          </button>
                                        </div>
                                      );
                                    }

                                    const FileIcon = (() => {
                                      if (type.startsWith('image/')) return Image;
                                      if (type.startsWith('video/')) return Film;
                                      if (type.startsWith('audio/')) return Music;
                                      if (type.includes('pdf')) return FileText;
                                      if (type.includes('zip') || type.includes('rar')) return Archive;
                                      if (['.js', '.ts', '.py', '.java', '.html', '.css'].some(ext => name.endsWith(ext))) return Code;
                                      return File;
                                    })();

                                    return (
                                      <div
                                        key={fileIndex}
                                        className={`flex items-center gap-1.5 p-1.5 rounded ${isOwnMessage
                                          ? "bg-white/20 hover:bg-white/30"
                                          : darkMode
                                            ? "bg-white/10 hover:bg-white/20"
                                            : "bg-gray-100 hover:bg-gray-200"
                                          } cursor-pointer transition-all`}
                                        onClick={() => {
                                          // Download file
                                          const link = document.createElement('a');
                                          link.href = file.dataUrl;
                                          link.download = file.name;
                                          link.click();
                                        }}
                                      >
                                        <FileIcon className={`w-3 h-3 flex-shrink-0 ${isOwnMessage ? "text-white" : darkMode ? "text-cyan-400" : "text-cyan-600"
                                          }`} />
                                        <div className="flex-1 min-w-0">
                                          <p className={`text-[10px] font-medium truncate ${isOwnMessage ? "text-white" : darkMode ? "text-white" : "text-gray-900"
                                            }`}>
                                            {file.name}
                                          </p>
                                          <p className={`text-[10px] ${isOwnMessage ? "text-white/70" : darkMode ? "text-gray-400" : "text-gray-500"
                                            }`}>
                                            {formatFileSize(file.size)}
                                          </p>
                                        </div>
                                        <span className={`text-[10px] ${isOwnMessage ? "text-white/70" : darkMode ? "text-cyan-400" : "text-cyan-600"
                                          }`}>
                                          Download
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}

                              {/* Text Message + Linkify + Telegram-style Link Preview */}
                              {messageText && !messageText.startsWith('🎤') && !messageText.startsWith('📎') && (() => {
                                const firstUrl = extractFirstUrl(messageText);
                                return (
                                  <div>
                                    <div className="flex items-start gap-1">
                                      <p className="text-xs whitespace-pre-wrap break-words font-medium leading-snug flex-1 font-body">
                                        {renderMessageTextWithLinks(messageText, isOwnMessage, darkMode)}
                                      </p>
                                      {msg.isEdited && (
                                        <span className={`text-[9px] flex-shrink-0 font-body ${isOwnMessage ? "text-cyan-100/60" : darkMode ? "text-gray-500" : "text-gray-400"}`} title="Edited">
                                          (edited)
                                        </span>
                                      )}
                                    </div>
                                    {firstUrl && (
                                      <LinkPreviewCard
                                        url={firstUrl}
                                        isOwnMessage={isOwnMessage}
                                        darkMode={darkMode}
                                      />
                                    )}
                                  </div>
                                );
                              })()}

                              <div className="flex items-center justify-end gap-1.5 mt-2 pt-1 w-full">
                                <p className={`text-[10px] whitespace-nowrap flex-shrink-0 px-2 py-0.5 rounded-full font-body ${isOwnMessage
                                  ? darkMode
                                    ? "text-cyan-100/90 bg-white/15"
                                    : "text-white/95 bg-black/15"
                                  : darkMode
                                    ? "text-gray-300 bg-white/10"
                                    : "text-slate-600 bg-slate-200/80"
                                  }`}>
                                  {formatTime(timestamp)}
                                </p>
                                {isOwnMessage && (
                                  msg.read ? (
                                    <CheckCheck
                                      className={`w-3.5 h-3.5 flex-shrink-0 ${darkMode ? "text-cyan-100" : "text-white"}`}
                                      aria-label="Seen"
                                    />
                                  ) : (
                                    <Check
                                      className={`w-3.5 h-3.5 flex-shrink-0 ${darkMode ? "text-cyan-200/75" : "text-white/75"}`}
                                      aria-label="Sent"
                                    />
                                  )
                                )}
                              </div>
                            </motion.div>
                          </div>
                          {isOwnMessage && (() => {
                            const ownAvatarUrl = getPeerAvatarUrl(user, msg.senderId ?? msg.sender);
                            return (
                              <motion.div
                                className={`w-7 h-7 rounded-full overflow-hidden ${darkMode
                                  ? "bg-gradient-to-br from-cyan-500/30 to-blue-500/30 border border-cyan-500/30"
                                  : "bg-gradient-to-br from-cyan-100 to-blue-100 border border-cyan-200"
                                  } flex items-center justify-center flex-shrink-0`}
                                whileHover={{ scale: 1.05 }}
                              >
                                {ownAvatarUrl ? (
                                  <img
                                    src={ownAvatarUrl}
                                    alt="You"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <span className={`text-[10px] font-bold ${darkMode ? "text-cyan-300" : "text-cyan-700"
                                    }`}>
                                    {avatarInitial}
                                  </span>
                                )}
                              </motion.div>
                            );
                          })()}
                        </motion.div>
                      </React.Fragment>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mx-3 mb-3 p-2.5 border rounded-2xl shadow-sm ${darkMode
                  ? "bg-white/[0.04] backdrop-blur-xl border-cyan-500/25"
                  : "bg-white border-gray-200"
                  }`}
              >
                {/* Edit Mode Indicator */}
                {editingMessageId && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className={`mb-2 flex items-center justify-between px-3 py-2 rounded-lg ${darkMode
                      ? "bg-cyan-500/20 border border-cyan-500/30"
                      : "bg-cyan-50 border border-cyan-200"
                      }`}
                  >
                    <div className="flex items-center gap-2">
                      <Pencil className={`w-4 h-4 ${darkMode ? "text-cyan-400" : "text-cyan-600"}`} />
                      <span className={`text-sm font-medium font-body ${darkMode ? "text-cyan-300" : "text-cyan-700"}`}>
                        Editing message
                      </span>
                    </div>
                    <motion.button
                      onClick={handleCancelEdit}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`p-1 rounded-lg ${darkMode ? "hover:bg-cyan-500/30 text-cyan-400" : "hover:bg-cyan-100 text-cyan-600"}`}
                      title="Cancel editing"
                    >
                      <X className="w-4 h-4" />
                    </motion.button>
                  </motion.div>
                )}
                {sendBlockError && (
                  <div
                    className={`mb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-xs ${darkMode
                      ? "bg-amber-500/15 border-amber-500/35 text-amber-200"
                      : "bg-amber-50 border-amber-300 text-amber-800"
                      }`}
                  >
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4 shrink-0 text-amber-400" />
                      <span>{sendBlockError.message}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {sendBlockError.code === "JOB_REQUIRED" && (
                        <button
                          type="button"
                          onClick={() =>
                            sendBlockError.hasPendingJob
                              ? navigate("/hiring-dashboard", { state: { tab: "jobs" } })
                              : navigate("/post-job")
                          }
                          className="px-3 py-1 rounded-lg font-bold bg-gradient-to-r from-cyan-500 to-blue-600 text-white"
                        >
                          {sendBlockError.hasPendingJob ? "View My Jobs" : "Post a Job"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSendBlockError(null)}
                        className="p-1 opacity-70 hover:opacity-100"
                        aria-label="Dismiss message error"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
                {replyToMessage && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className={`mb-2 flex items-center justify-between px-3 py-2 rounded-lg ${darkMode
                      ? "bg-purple-500/15 border border-purple-500/40"
                      : "bg-purple-50 border border-purple-300"
                      }`}
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => scrollToMessageById(replyToMessage.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          scrollToMessageById(replyToMessage.id);
                        }
                      }}
                      title="Click to jump to message"
                      className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer"
                    >
                      <Reply className={`w-4 h-4 shrink-0 ${darkMode ? "text-purple-300" : "text-purple-600"}`} />
                      <div className="min-w-0">
                        <span className={`text-xs font-semibold block font-body ${darkMode ? "text-purple-200" : "text-purple-700"}`}>
                          Replying to {replyToMessage.senderName || "message"}
                        </span>
                        <span className={`text-xs truncate block font-body ${darkMode ? "text-gray-200" : "text-gray-700"}`}>
                          {renderTextWithPickerEmojis(replyToMessage.text, 14)}
                        </span>
                      </div>
                    </div>
                    <motion.button
                      onClick={handleCancelReply}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`p-1 rounded-lg ${darkMode ? "hover:bg-purple-500/25 text-purple-200" : "hover:bg-purple-100 text-purple-700"}`}
                      title="Cancel reply"
                    >
                      <X className="w-4 h-4" />
                    </motion.button>
                  </motion.div>
                )}
                {/* Attached Files Preview */}
                <AnimatePresence>
                  {attachedFiles.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mb-2"
                    >
                      {/* Files Header with Count and Clear All */}
                      <div className={`flex items-center justify-between mb-2 px-2 ${darkMode ? "text-gray-300" : "text-gray-700"
                        }`}>
                        <div className="flex items-center gap-2">
                          <Paperclip className="w-4 h-4" />
                          <span className="text-sm font-medium font-body">
                            {attachedFiles.length} {attachedFiles.length === 1 ? 'file' : 'files'} attached
                          </span>
                          <span className={`text-xs font-body ${darkMode ? "text-gray-500" : "text-gray-500"}`}>
                            ({formatFileSize(attachedFiles.reduce((acc, f) => acc + f.size, 0))} total)
                          </span>
                        </div>
                        <motion.button
                          onClick={() => setAttachedFiles([])}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className={`text-xs font-medium px-2 py-1 rounded-lg ${darkMode
                            ? "text-red-400 hover:bg-red-500/20"
                            : "text-red-500 hover:bg-red-50"
                            }`}
                        >
                          Clear All
                        </motion.button>
                      </div>

                      {/* Scrollable Files Container */}
                      <div className={`flex flex-wrap gap-2 max-h-32 overflow-y-auto custom-scrollbar p-1 rounded-xl ${darkMode ? "bg-white/5" : "bg-gray-50"
                        }`}>
                        {attachedFiles.map((file, index) => {
                          const FileIcon = getFileIcon(file);
                          return (
                            <motion.div
                              key={`${file.name}-${index}`}
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.8 }}
                              className={`flex items-center gap-2 px-3 py-2 rounded-xl ${darkMode
                                ? "bg-white/10 border border-white/20"
                                : "bg-white border border-gray-200 shadow-sm"
                                }`}
                            >
                              <FileIcon className={`w-4 h-4 flex-shrink-0 ${darkMode ? "text-cyan-400" : "text-cyan-600"}`} />
                              <div className="flex flex-col min-w-0">
                                <span className={`text-xs font-medium truncate max-w-[100px] ${darkMode ? "text-white" : "text-gray-900"
                                  }`} title={file.name}>
                                  {file.name}
                                </span>
                                <span className={`text-xs ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                                  {formatFileSize(file.size)}
                                </span>
                              </div>
                              <motion.button
                                onClick={() => removeAttachedFile(index)}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                className={`p-1 rounded-full flex-shrink-0 ${darkMode ? "hover:bg-red-500/30 text-gray-400 hover:text-red-400" : "hover:bg-red-100 text-gray-500 hover:text-red-500"
                                  }`}
                              >
                                <X className="w-3 h-3" />


                              </motion.button>
                            </motion.div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Voice Recording Preview */}
                <AnimatePresence>
                  {(isRecording || audioBlob) && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mb-2"
                    >
                      <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${isRecording
                        ? darkMode
                          ? "bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/30"
                          : "bg-gradient-to-r from-red-50 to-orange-50 border border-red-200"
                        : darkMode
                          ? "bg-gradient-to-r from-green-500/20 to-cyan-500/20 border border-green-500/30"
                          : "bg-gradient-to-r from-green-50 to-cyan-50 border border-green-200"
                        }`}>
                        {isRecording ? (
                          <>
                            <motion.div
                              className="w-2 h-2 rounded-full bg-red-500"
                              animate={{ scale: [1, 1.2, 1], opacity: [1, 0.5, 1] }}
                              transition={{ duration: 1, repeat: Infinity }}
                            />
                            <span className={`text-sm font-body ${darkMode ? "text-white" : "text-gray-900"}`}>
                              Recording... {formatRecordingTime(recordingTime)}
                            </span>
                            <div className="flex-1" />
                            <motion.button
                              onClick={stopRecording}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              className={`p-1.5 rounded-lg ${darkMode
                                ? "bg-red-500/30 hover:bg-red-500/50 text-red-400"
                                : "bg-red-100 hover:bg-red-200 text-red-600"
                                }`}
                              title="Stop Recording"
                            >
                              <Square className="w-3.5 h-3.5" />
                            </motion.button>
                            <motion.button
                              onClick={cancelRecording}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              className={`p-1.5 rounded-lg ${darkMode
                                ? "bg-gray-500/30 hover:bg-gray-500/50 text-gray-400"
                                : "bg-gray-100 hover:bg-gray-200 text-gray-600"
                                }`}
                              title="Cancel"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </motion.button>
                          </>
                        ) : (
                          <>
                            <motion.div
                              className={`p-1.5 rounded-full ${darkMode ? "bg-green-500/30" : "bg-green-100"
                                }`}
                            >
                              <Mic className={`w-3.5 h-3.5 ${darkMode ? "text-green-400" : "text-green-600"}`} />
                            </motion.div>
                            <span className={`text-sm font-body ${darkMode ? "text-white" : "text-gray-900"}`}>
                              Voice • {formatRecordingTime(recordingTime)}
                            </span>
                            <div className="flex-1" />
                            <motion.button
                              onClick={isPlayingRecording ? pauseRecording : playRecording}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              className={`p-1.5 rounded-lg ${darkMode
                                ? "bg-cyan-500/30 hover:bg-cyan-500/50 text-cyan-400"
                                : "bg-cyan-100 hover:bg-cyan-200 text-cyan-600"
                                }`}
                              title={isPlayingRecording ? "Pause" : "Play"}
                            >
                              {isPlayingRecording ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                            </motion.button>
                            <motion.button
                              onClick={cancelRecording}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              className={`p-1.5 rounded-lg ${darkMode
                                ? "bg-red-500/30 hover:bg-red-500/50 text-red-400"
                                : "bg-red-100 hover:bg-red-200 text-red-600"
                                }`}
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </motion.button>
                            {/* Send Voice Message Button */}
                            <motion.button
                              onClick={handleSendMessage}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              disabled={sending}
                              className={`p-1.5 rounded-lg ${darkMode
                                ? "bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white shadow-sm"
                                : "bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-sm"
                                }`}
                              title="Send Voice Message"
                            >
                              <Send className="w-3.5 h-3.5" />
                            </motion.button>
                          </>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {threadLock.locked ? (
                  <div
                    className={`rounded-xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${darkMode
                      ? "bg-amber-500/10 border-amber-500/30 text-amber-200"
                      : "bg-amber-50 border-amber-200 text-amber-900"
                      }`}
                  >
                    <div className="flex items-start sm:items-center gap-2.5 text-xs sm:text-sm">
                      <Lock className="w-4 h-4 shrink-0 text-amber-400 mt-0.5 sm:mt-0" />
                      <span>
                        {threadLock.message ||
                          "This conversation is read-only. Post a new job to continue messaging."}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (threadLock.code === "INVITE_REQUIRED") {
                          if (onGoToFindFreelancers) {
                            onGoToFindFreelancers();
                          } else {
                            navigate("/hiring-dashboard", { state: { tab: "freelancers" } });
                          }
                          return;
                        }
                        if (threadLock.hasPendingJob) {
                          navigate("/hiring-dashboard", { state: { tab: "jobs" } });
                          return;
                        }
                        navigate("/post-job");
                      }}
                      className="px-4 py-2 rounded-lg text-xs font-bold bg-gradient-to-r from-cyan-500 to-blue-600 text-white shrink-0"
                    >
                      {threadLock.code === "INVITE_REQUIRED"
                        ? "Invite from Find Freelancers"
                        : threadLock.hasPendingJob
                          ? "View My Jobs"
                          : "Post a New Job"}
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 relative">
                    {/* Hidden File Input - Accepts ALL file types with no limits */}
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      onChange={handleFileSelect}
                      className="hidden"
                    />

                    {/* Emoji Picker Button */}
                    <motion.button
                      onClick={() => setShowEmojiPicker((prev) => !prev)}
                      className={`p-2 rounded-lg transition-all glass-card ${showEmojiPicker
                        ? darkMode
                          ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-md shadow-cyan-500/20"
                          : "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-md shadow-cyan-500/20"
                        : darkMode
                          ? "bg-white/10 hover:bg-white/20 text-gray-300"
                          : "bg-gray-100 hover:bg-gray-200 text-gray-600"
                        }`}
                      whileHover={{ scale: 1.05, rotate: 10 }}
                      whileTap={{ scale: 0.95 }}
                      title="Add Emoji"
                    >
                      <Smile className="w-4 h-4" />
                    </motion.button>

                    {/* File Attachment Button */}
                    <div className="relative">
                      <motion.button
                        onClick={() => fileInputRef.current?.click()}
                        className={`p-2 rounded-lg transition-all glass-card ${attachedFiles.length > 0
                          ? darkMode
                            ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md shadow-purple-500/20"
                            : "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md shadow-purple-500/20"
                          : darkMode
                            ? "bg-white/10 hover:bg-white/20 text-gray-300"
                            : "bg-gray-100 hover:bg-gray-200 text-gray-600"
                          }`}
                        whileHover={{ scale: 1.05, rotate: -10 }}
                        whileTap={{ scale: 0.95 }}
                        title={`Attach Files (${attachedFiles.length} attached)`}
                      >
                        <Paperclip className="w-4 h-4" />
                      </motion.button>
                      {/* File Count Badge */}
                      {attachedFiles.length > 0 && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gradient-to-r from-red-500 to-orange-500 text-white text-[10px] font-bold flex items-center justify-center shadow-lg shadow-red-500/30"
                        >
                          {attachedFiles.length > 99 ? '99+' : attachedFiles.length}
                        </motion.div>
                      )}
                    </div>

                    {/* Voice Recording Button */}
                    <motion.button
                      onClick={isRecording ? stopRecording : startRecording}
                      className={`p-2 rounded-lg transition-all glass-card ${isRecording
                        ? darkMode
                          ? "bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-md shadow-red-500/20"
                          : "bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-md shadow-red-500/20"
                        : audioBlob
                          ? darkMode
                            ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-md shadow-green-500/20"
                            : "bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-md shadow-green-500/20"
                          : darkMode
                            ? "bg-white/10 hover:bg-white/20 text-gray-300"
                            : "bg-gray-100 hover:bg-gray-200 text-gray-600"
                        }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      title={isRecording ? "Stop Recording" : "Start Voice Recording"}
                    >
                      {isRecording ? (
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 0.5, repeat: Infinity }}
                        >
                          <MicOff className="w-4 h-4" />
                        </motion.div>
                      ) : (
                        <Mic className="w-4 h-4" />
                      )}
                    </motion.button>

                    {/* Emoji Picker (mobile floating popover) */}
                    <AnimatePresence>
                      {showEmojiPicker && (
                        <motion.div
                          ref={emojiPickerRef}
                          initial={{ opacity: 0, y: 20, scale: 0.9 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 20, scale: 0.9 }}
                          className="md:hidden absolute bottom-full left-0 mb-3 z-50 max-w-[calc(100vw-2rem)]"
                        >
                          <div className={`glass-emoji-picker rounded-2xl overflow-hidden shadow-2xl border backdrop-blur-2xl ${darkMode
                            ? "bg-white/[0.04] border-white/15"
                            : "bg-white/25 border-white/40"
                            }`}
                            style={{
                              boxShadow: darkMode
                                ? "0 20px 60px rgba(0,0,0,0.45)"
                                : "0 20px 60px rgba(0,0,0,0.12)"
                            }}
                          >
                            <EmojiPicker
                              onEmojiClick={handleEmojiClick}
                              theme={darkMode ? Theme.DARK : Theme.LIGHT}
                              width="100%"
                              height={350}
                              style={{ width: '100%', maxWidth: '350px', maxHeight: '400px' }}
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="relative flex-1 min-w-0">
                      {!newMessage && (
                        <span
                          className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-body ${darkMode ? "text-gray-500" : "text-gray-500"
                            }`}
                        >
                          Type your message...
                        </span>
                      )}
                      <div
                        ref={chatInputRef}
                        contentEditable
                        suppressContentEditableWarning
                        role="textbox"
                        aria-label="Type your message"
                        onInput={(e) => {
                          const text = extractTextFromChatInput(e.currentTarget);
                          setNewMessage(text);
                        }}
                        onPaste={(e) => {
                          e.preventDefault();
                          const pasted = e.clipboardData.getData("text/plain");
                          document.execCommand("insertHTML", false, buildAppleEmojiHtml(pasted));
                          if (chatInputRef.current) {
                            setNewMessage(extractTextFromChatInput(chatInputRef.current));
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        className={`w-full min-h-[42px] max-h-28 overflow-y-auto px-4 py-2.5 rounded-xl border text-sm backdrop-blur-xl transition-all font-body break-words ${darkMode
                          ? "bg-white/[0.04] border-cyan-500/30 text-white focus:border-cyan-400 focus:bg-white/[0.08]"
                          : "bg-white/80 border-cyan-200 text-black focus:border-cyan-400 focus:bg-white"
                          } focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:shadow-[0_0_20px_rgba(6,242,242,0.08)]`}
                        style={{
                          boxShadow: darkMode
                            ? "inset 0 2px 4px rgba(0,0,0,0.2)"
                            : "inset 0 1px 3px rgba(0,0,0,0.04)"
                        }}
                      />
                    </div>
                    <motion.button
                      onClick={handleSendMessage}
                      disabled={(!newMessage.trim() && attachedFiles.length === 0 && !audioBlob) || sending}
                      className={`p-2.5 rounded-xl transition-all relative overflow-hidden ${(newMessage.trim() || attachedFiles.length > 0 || audioBlob) && !sending
                        ? darkMode
                          ? "bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/25"
                          : "bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-lg shadow-cyan-500/25"
                        : darkMode
                          ? "bg-white/10 text-gray-500 cursor-not-allowed"
                          : "bg-gray-200 text-gray-400 cursor-not-allowed"
                        }`}
                      whileHover={(newMessage.trim() || attachedFiles.length > 0 || audioBlob) && !sending ? { scale: 1.05 } : {}}
                      whileTap={(newMessage.trim() || attachedFiles.length > 0 || audioBlob) && !sending ? { scale: 0.95 } : {}}
                      title={editingMessageId ? "Save changes" : "Send message"}
                    >
                      {(newMessage.trim() || attachedFiles.length > 0 || audioBlob) && !sending && (
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                          animate={{ x: ["-200%", "200%"] }}
                          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                        />
                      )}
                      {sending ? (
                        <motion.div
                          className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        />
                      ) : (
                        <Send className="w-4 h-4 relative z-10" />
                      )}
                    </motion.button>
                  </div>
                )}
              </motion.div>
            </div>
          )}

        {/* Right 3rd Column: Docked Emoji Panel + Draggable Divider 2 (Desktop & Tablet only) */}
        <AnimatePresence>
          {selectedConversation && showEmojiPicker && (
            <>
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize emoji panel"
                title="Drag to resize"
                onPointerDown={(e) => {
                  e.preventDefault();
                  setActiveResizer("right");
                }}
                className="hidden md:flex w-1.5 cursor-col-resize items-center justify-center group shrink-0 select-none relative z-20 touch-none"
              >
                <div
                  className={`w-px h-full transition-colors ${activeResizer === "right"
                    ? "bg-cyan-400"
                    : darkMode
                      ? "bg-white/15 group-hover:bg-cyan-400/70"
                      : "bg-gray-200 group-hover:bg-cyan-500/70"
                    }`}
                />
                <div
                  className={`absolute w-1 h-8 rounded-full transition-all ${activeResizer === "right"
                    ? "bg-cyan-400 opacity-100 scale-y-110"
                    : darkMode
                      ? "bg-white/60 opacity-0 group-hover:opacity-100"
                      : "bg-cyan-500/70 opacity-0 group-hover:opacity-100"
                    }`}
                />
              </div>
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: rightColWidth, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: activeResizer === "right" ? 0 : 0.22, ease: "easeOut" }}
                className={`hidden md:flex flex-col shrink-0 overflow-hidden backdrop-blur-2xl ${darkMode
                  ? "bg-white/[0.03]"
                  : "bg-white/20"
                  }`}
              >
              <div
                className={`px-4 py-3 border-b flex items-center justify-between shrink-0 bg-transparent ${darkMode
                  ? "border-white/10"
                  : "border-black/10"
                  }`}
              >
                <div className="flex items-center gap-2">
                  <Smile className={`w-4 h-4 ${darkMode ? "text-gray-200" : "text-gray-700"}`} />
                  <span className={`text-sm font-bold font-display ${darkMode ? "text-white" : "text-gray-900"}`}>
                    Emojis
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker(false)}
                  aria-label="Close emoji panel"
                  className={`p-1 rounded-lg transition-colors ${darkMode
                    ? "text-gray-400 hover:text-white hover:bg-white/10"
                    : "text-gray-500 hover:text-gray-800 hover:bg-black/5"
                    }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="glass-emoji-picker flex-1 min-h-0 overflow-hidden">
                <EmojiPicker
                  onEmojiClick={handleEmojiClick}
                  theme={darkMode ? Theme.DARK : Theme.LIGHT}
                  width="100%"
                  height="100%"
                />
              </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {/* ─── Delete Confirmation Modal ─────────────────────────────────── */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDeleteConfirm(null)}
            className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
              className={`w-full max-w-sm rounded-2xl border p-5 shadow-2xl ${darkMode
                ? "bg-black border-white/15 text-white"
                : "bg-white border-gray-200 text-gray-900"
                }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${darkMode ? "bg-red-500/20 text-red-400" : "bg-red-50 text-red-600"}`}>
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold font-display">{deleteConfirm.title}</h3>
                  <p className={`text-xs font-body mt-0.5 ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
                    Do you want to delete for <span className="font-semibold">{deleteConfirm.peerName}</span> too?
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => {
                    const current = deleteConfirm;
                    setDeleteConfirm(null);
                    if (current.type === "single" && current.messageId) {
                      performDeleteMessage(current.messageId, true);
                    } else if (current.type === "selected" && current.messageIds) {
                      setSelectedMessageIds([]);
                      for (const id of current.messageIds) {
                        performDeleteMessage(id, true);
                      }
                    } else if (current.type === "conversation" && current.conv) {
                      performDeleteConversation(current.conv, true);
                    }
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold font-body transition-colors"
                >
                  Delete for me and {deleteConfirm.peerName}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const current = deleteConfirm;
                    setDeleteConfirm(null);
                    if (current.type === "single" && current.messageId) {
                      performDeleteMessage(current.messageId, false);
                    } else if (current.type === "selected" && current.messageIds) {
                      setSelectedMessageIds([]);
                      for (const id of current.messageIds) {
                        performDeleteMessage(id, false);
                      }
                    } else if (current.type === "conversation" && current.conv) {
                      performDeleteConversation(current.conv, false);
                    }
                  }}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold font-body border transition-colors ${darkMode
                    ? "bg-white/5 hover:bg-white/10 border-white/15 text-gray-200"
                    : "bg-gray-100 hover:bg-gray-200 border-gray-200 text-gray-800"
                    }`}
                >
                  Delete for me only
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteConfirm(null)}
                  className={`w-full py-2 px-4 rounded-xl text-xs font-medium font-body transition-colors ${darkMode
                    ? "text-gray-400 hover:text-white hover:bg-white/5"
                    : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"
                    }`}
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Image Lightbox Modal ──────────────────────────────────────── */}
      <AnimatePresence>
        {previewImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewImage(null)}
            className="fixed inset-0 z-[110] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4"
          >
            <div
              className="absolute top-4 right-4 flex items-center gap-2 z-10"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => {
                  const link = document.createElement('a');
                  link.href = previewImage.url;
                  link.download = previewImage.name || 'image';
                  link.click();
                }}
                title="Download original image"
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-medium backdrop-blur-md border border-white/15 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                title="Close preview"
                aria-label="Close preview"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/15 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <motion.img
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              src={previewImage.url}
              alt={previewImage.name}
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
              className="max-w-[92vw] max-h-[86vh] w-auto h-auto object-contain rounded-xl shadow-2xl"
            />
            {previewImage.name && (
              <p className="mt-3 text-xs text-gray-300 font-body truncate max-w-[80vw]">
                {previewImage.name}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Video Call Modal ──────────────────────────────────────────── */}
      <AnimatePresence>
        {videoCallActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-b from-black/70 to-transparent absolute top-0 left-0 right-0 z-10">
              <div>
                <p className="text-white font-semibold text-lg">{callTargetName}</p>
                <p className="text-gray-300 text-sm tabular-nums">
                  {isCallConnecting
                    ? "Connecting..."
                    : `In Call • ${formatCallDuration(callDuration)}`}
                </p>
              </div>
              <motion.button
                onClick={hangUpCall}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="p-3 rounded-full bg-red-500 hover:bg-red-600 text-white"
                title="End Call"
              >
                <Phone className="w-5 h-5 rotate-[135deg]" />
              </motion.button>
            </div>

            {/* Remote Video (full screen) */}
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />

            {/* Local Video (picture-in-picture) */}
            <div className="absolute bottom-6 right-6 w-40 h-56 md:w-48 md:h-64 rounded-xl overflow-hidden shadow-2xl border-2 border-white/20">
              <video
                ref={localVideoCallRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            </div>

            {/* Bottom Call Timer */}
            {!isCallConnecting && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 px-4 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-white text-sm font-mono tabular-nums shadow-lg">
                {formatCallDuration(callDuration)}
              </div>
            )}

            {/* Connecting overlay */}
            {isCallConnecting && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                <div className="text-center">
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="w-16 h-16 rounded-full bg-purple-500/30 flex items-center justify-center mx-auto mb-4"
                  >
                    <Video className="w-8 h-8 text-purple-400" />
                  </motion.div>
                  <p className="text-white text-lg font-medium">Calling {callTargetName}...</p>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Incoming Call Dialog ──────────────────────────────────────── */}
      <AnimatePresence>
        {incomingCall && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              className={`rounded-3xl p-8 w-full max-w-sm mx-4 text-center shadow-2xl ${darkMode ? "bg-gray-800 border border-gray-700" : "bg-white"}`}
            >
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                className="w-20 h-20 rounded-full bg-cyan-500/20 flex items-center justify-center mx-auto mb-4"
              >
                <Video className="w-10 h-10 text-cyan-500" />
              </motion.div>

              <h3 className={`text-xl font-bold mb-1 ${darkMode ? "text-white" : "text-gray-900"}`}>
                Incoming Video Call
              </h3>
              <p className={`text-sm mb-6 ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                from <span className="font-semibold">{incomingCall.callerInfo.name}</span>
              </p>

              <div className="flex gap-4 justify-center">
                {/* Decline */}
                <motion.button
                  onClick={declineIncomingCall}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex flex-col items-center gap-1 px-6 py-3 rounded-2xl bg-red-500 hover:bg-red-600 text-white font-medium"
                >
                  <Phone className="w-6 h-6 rotate-[135deg]" />
                  <span className="text-xs">Decline</span>
                </motion.button>

                {/* Accept */}
                <motion.button
                  onClick={acceptIncomingCall}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex flex-col items-center gap-1 px-6 py-3 rounded-2xl bg-green-500 hover:bg-green-600 text-white font-medium"
                >
                  <Video className="w-6 h-6" />
                  <span className="text-xs">Accept</span>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Call Confirmation Dialog (Phone) */}
      <AnimatePresence>
        {callDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            onClick={() => setCallDialog(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e: any) => e.stopPropagation()}
              className={`rounded-2xl p-6 w-full max-w-sm mx-4 shadow-2xl ${darkMode ? "bg-gray-800 border border-gray-700" : "bg-white"}`}
            >
              <div className="text-center mb-6">
                <div className={`w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center ${darkMode ? "bg-green-500/20" : "bg-green-50"}`}>
                  <Phone className="w-8 h-8 text-green-500" />
                </div>
                <h3 className={`text-lg font-bold ${darkMode ? "text-white" : "text-gray-900"}`}>
                  Call {callDialog.name}
                </h3>
                <p className={`text-sm mt-1 font-mono ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                  {callDialog.phone}
                </p>
              </div>

              <div className="space-y-3">
                {/* Phone Call */}
                <a
                  href={`tel:${callDialog.phone}`}
                  className="flex items-center justify-center gap-3 w-full py-3 px-4 rounded-xl bg-green-500 hover:bg-green-600 text-white font-semibold transition-colors"
                >
                  <Phone className="w-5 h-5" />
                  Call Phone
                </a>

                {/* WhatsApp */}
                <a
                  href={`https://wa.me/${callDialog.phone.replace(/\+/, "")}?text=${encodeURIComponent("Hi, this is a message from HustleX!")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-3 w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold transition-colors"
                >
                  <MessageSquare className="w-5 h-5" />
                  WhatsApp
                </a>

                {/* Cancel */}
                <button
                  onClick={() => setCallDialog(null)}
                  className={`w-full py-2.5 px-4 rounded-xl font-medium transition-colors ${darkMode
                    ? "bg-gray-700 hover:bg-gray-600 text-gray-300"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-600"
                    }`}
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Profile Modal */}
      {showProfileModal && profileFreelancer && (
        <FreelancerProfileModal
          freelancer={profileFreelancer}
          onClose={() => {
            setShowProfileModal(false);
            setProfileFreelancer(null);
          }}
        />
      )}
    </div>
  );
};

export default MessagesTab;
