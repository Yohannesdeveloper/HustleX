import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAppSelector, useAuth } from "../store/hooks";
import { useNavigate, Navigate } from "react-router-dom";
import {
  FaCode,
  FaCheck,
  FaCopy,
  FaKey,
  FaEye,
  FaEyeSlash,
  FaShieldAlt,
  FaFileContract,
  FaPlus,
  FaTrash,
  FaSyncAlt,
} from "react-icons/fa";
import { getBackendUrlSync } from "../utils/portDetector";
import { useTranslation } from "../hooks/useTranslation";
import { Skeleton } from "../components/Skeleton";
import apiService from "../services/api";

interface GeneratedApiKey {
  id: string;
  label: string;
  key?: string;
  maskedKey: string;
  createdAt: string;
  lastUsedAt?: string | null;
}

const API: React.FC = () => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const t = useTranslation();
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [apiKeys, setApiKeys] = useState<GeneratedApiKey[]>([]);
  const [selectedKeyId, setSelectedKeyId] = useState<string>("");
  const [newKeyLabel, setNewKeyLabel] = useState<string>("");
  const [showApiKey, setShowApiKey] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [creatingKey, setCreatingKey] = useState<boolean>(false);
  const [keyError, setKeyError] = useState<string>("");
  const [hasCheckedAuth, setHasCheckedAuth] = useState<boolean>(false);

  const apiCopy = t.apiDocs || {
    badge: "Official Developer Documentation",
    title: "HustleX API & Integration Guidelines",
    subtitle:
      "Authentication credentials, usage policies, and technical reference for authorized HustleX account holders.",
    letterHeading: "Official Notice to Developers & Integration Partners",
    letterGreeting: "Dear Developer,",
    letterBody1:
      "Thank you for integrating with HustleX. Access to the HustleX API is granted strictly to authenticated account holders who agree to follow our technical standards, security requirements, and acceptable use rules.",
    letterBody2:
      "Please review the policies below before deploying any integration. Your API key represents your account on our platform, and all requests made with it remain your responsibility.",
    letterClosing: "Respectfully,",
    letterSignature: "HustleX Platform Operations",
    credentialsTitle: "Your API Key",
    apiKeyLabel: "Bearer Token / API Key",
    showKey: "Show API Key",
    hideKey: "Hide API Key",
    copyKey: "Copy API Key",
    copiedKey: "Copied",
    securityNoticeLabel: "Security Notice:",
    securityNoticeText:
      "Keep this key confidential and never expose it in frontend code, mobile binaries, or public repositories. Anyone holding this key can act on behalf of your account.",
    usageTitle: "Authentication Example",
    rulesTitle: "API Rules & Acceptable Use Policy",
    rulesSubtitle:
      "All integrations must comply with the following operational and legal standards:",
    rule1Title: "1. Credential Confidentiality",
    rule1Desc:
      "Store your API key in secure server-side environment variables. Do not share credentials across third parties or commit them to version control.",
    rule2Title: "2. Rate Limits & Fair Usage",
    rule2Desc:
      "Keep requests within reasonable operational limits. Automated scraping, aggressive polling, or deliberate traffic spikes that degrade platform stability are prohibited.",
    rule3Title: "3. Data Privacy & Consent",
    rule3Desc:
      "Use job, profile, and application data only for your authorized workflow. Storing, reselling, or redistributing user data without explicit permission is strictly forbidden.",
    rule4Title: "4. Prohibited Conduct",
    rule4Desc:
      "Do not use the API for unsolicited bulk messaging, spam, bypassing platform hiring rules, or probing undocumented endpoints.",
    rule5Title: "5. Enforcement",
    rule5Desc:
      "HustleX reserves the right to revoke API access, suspend accounts, or take further action if these guidelines are violated.",
    endpointsTitle: "Core Reference Endpoints",
    endpointsSubtitle:
      "Include Authorization: Bearer <API_KEY> and Content-Type: application/json on every authenticated request.",
    statusCodesTitle: "Standard Response Codes",
    generateNewKey: "Generate New API Key",
    keyNamePlaceholder: "Key label (e.g. Production Server)",
    createdAtLabel: "Created",
    revokeKey: "Revoke",
    activeKeyBadge: "Active",
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/signup?redirect=/api", { replace: true });
      return;
    }

    if (authLoading) return;

    setHasCheckedAuth(true);

    if (!isAuthenticated) {
      navigate("/signup?redirect=/api", { replace: true });
      return;
    }

    let cancelled = false;
    const loadKeys = async () => {
      try {
        setLoading(true);
        setKeyError("");
        const data = await apiService.getApiKeys();
        const existing: GeneratedApiKey[] = Array.isArray(data?.keys) ? data.keys : [];
        if (existing.length > 0) {
          if (!cancelled) {
            setApiKeys(existing);
            setSelectedKeyId(existing[0].id);
          }
        } else {
          const createdRes = await apiService.createApiKey("Default Key #1");
          if (!cancelled && createdRes?.key) {
            setApiKeys([createdRes.key]);
            setSelectedKeyId(createdRes.key.id);
            setShowApiKey(true);
          }
        }
      } catch (err: any) {
        if (!cancelled) {
          setKeyError(err?.response?.data?.message || "Failed to load API keys");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadKeys();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, authLoading, navigate]);

  const handleGenerateKey = async () => {
    try {
      setCreatingKey(true);
      setKeyError("");
      const label = newKeyLabel.trim() || `API Key #${apiKeys.length + 1}`;
      const res = await apiService.createApiKey(label);
      if (res?.key) {
        const next = [res.key, ...apiKeys];
        setApiKeys(next);
        setSelectedKeyId(res.key.id);
        setNewKeyLabel("");
        setShowApiKey(true);
      }
    } catch (err: any) {
      setKeyError(err?.response?.data?.message || "Failed to generate API key");
    } finally {
      setCreatingKey(false);
    }
  };

  const handleRevokeKey = async (id: string) => {
    try {
      setKeyError("");
      await apiService.revokeApiKey(id);
      const next = apiKeys.filter((k) => k.id !== id);
      setApiKeys(next);
      if (selectedKeyId === id) {
        setSelectedKeyId(next[0]?.id || "");
      }
    } catch (err: any) {
      setKeyError(err?.response?.data?.message || "Failed to revoke API key");
    }
  };

  const handleRefreshKey = async () => {
    try {
      setCreatingKey(true);
      setKeyError("");
      const previousId = activeKeyObj?.id;
      const label = activeKeyObj?.label || `API Key #${apiKeys.length + 1}`;
      const res = await apiService.createApiKey(label);
      if (res?.key) {
        let next = [res.key, ...apiKeys];
        if (previousId) {
          await apiService.revokeApiKey(previousId).catch(() => {});
          next = next.filter((k) => k.id !== previousId);
        }
        setApiKeys(next);
        setSelectedKeyId(res.key.id);
        setShowApiKey(true);
      }
    } catch (err: any) {
      setKeyError(err?.response?.data?.message || "Failed to generate API key");
    } finally {
      setCreatingKey(false);
    }
  };

  const activeKeyObj = apiKeys.find((k) => k.id === selectedKeyId) || apiKeys[0];
  const apiKey = activeKeyObj?.key || "";
  const maskedApiKey = activeKeyObj?.maskedKey || "";

  const getApiBaseUrl = () => {
    if (process.env.NODE_ENV === "production") {
      return "https://api.hustlexet.com";
    }
    return getBackendUrlSync();
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode("api-key");
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const token = localStorage.getItem("token");
  if (!token) {
    return <Navigate to="/signup?redirect=/api" replace />;
  }

  if (authLoading) {
    return (
      <div
        className={`relative min-h-screen transition-colors duration-300 px-4 sm:px-6 lg:px-8 py-24 ${
          darkMode ? "bg-black" : "bg-white"
        }`}
      >
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex flex-col items-center space-y-4 pb-4">
            <Skeleton darkMode={darkMode} className="h-7 w-40 rounded-full" />
            <Skeleton darkMode={darkMode} className="h-11 w-80 max-w-full" />
            <Skeleton darkMode={darkMode} className="h-5 w-2/3" />
          </div>
          <Skeleton darkMode={darkMode} className="h-56 w-full rounded-2xl" />
          <Skeleton darkMode={darkMode} className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (hasCheckedAuth && !isAuthenticated) {
    return <Navigate to="/signup?redirect=/api" replace />;
  }

  const endpoints = [
    { method: "GET", path: "/api/api-keys/platform-info", desc: "HustleX platform overview, pricing, and live metrics" },
    { method: "GET", path: "/api/jobs", desc: "List active job postings" },
    { method: "POST", path: "/api/jobs", desc: "Create a new job posting" },
    { method: "GET", path: "/api/applications", desc: "Retrieve authorized applications" },
    { method: "GET", path: "/api/users/freelancers", desc: "Browse verified freelancer profiles" },
  ];

  const rules = [
    { title: apiCopy.rule1Title, desc: apiCopy.rule1Desc },
    { title: apiCopy.rule2Title, desc: apiCopy.rule2Desc },
    { title: apiCopy.rule3Title, desc: apiCopy.rule3Desc },
    { title: apiCopy.rule4Title, desc: apiCopy.rule4Desc },
    { title: apiCopy.rule5Title, desc: apiCopy.rule5Desc },
  ];

  const statusCodes = [
    { code: "200 OK", meaning: "Request succeeded" },
    { code: "401 Unauthorized", meaning: "Missing or invalid Bearer token" },
    { code: "403 Forbidden", meaning: "Account lacks permission for this resource" },
    { code: "429 Too Many Requests", meaning: "Rate limit exceeded; slow down requests" },
  ];

  return (
    <div
      className={`relative min-h-screen transition-colors duration-300 ${
        darkMode ? "bg-black text-white" : "bg-slate-50 text-slate-900"
      }`}
    >
      <div className="relative z-10 pt-20 sm:pt-24 pb-20">
        {/* Header */}
        <motion.div
          className="text-center mb-10 sm:mb-14 px-4"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider mb-4 border ${
              darkMode
                ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400"
                : "bg-cyan-50 border-cyan-200 text-cyan-700"
            }`}
          >
            <FaShieldAlt className="w-3.5 h-3.5" />
            <span>{apiCopy.badge}</span>
          </div>
          <h1
            className={`text-3xl sm:text-5xl font-extrabold mb-4 tracking-tight ${
              darkMode ? "text-white" : "text-slate-900"
            }`}
          >
            <FaKey className="inline mr-3 text-cyan-500 align-middle" />
            {apiCopy.title}
          </h1>
          <p
            className={`text-base sm:text-lg max-w-3xl mx-auto ${
              darkMode ? "text-gray-300" : "text-slate-600"
            }`}
          >
            {apiCopy.subtitle}
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Formal Developer Letter */}
          <motion.section
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className={`rounded-2xl border p-6 sm:p-8 shadow-sm ${
              darkMode
                ? "bg-zinc-950 border-white/10"
                : "bg-white border-slate-200"
            }`}
          >
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-current/10">
              <FaFileContract className="text-xl text-cyan-500 shrink-0" />
              <h2 className="text-lg sm:text-xl font-bold">
                {apiCopy.letterHeading}
              </h2>
            </div>
            <div
              className={`space-y-4 text-sm sm:text-base leading-relaxed ${
                darkMode ? "text-gray-300" : "text-slate-700"
              }`}
            >
              <p className="font-semibold">{apiCopy.letterGreeting}</p>
              <p>{apiCopy.letterBody1}</p>
              <p>{apiCopy.letterBody2}</p>
              <div className="pt-2">
                <p>{apiCopy.letterClosing}</p>
                <p className="font-bold text-cyan-500 mt-1">
                  {apiCopy.letterSignature}
                </p>
              </div>
            </div>
          </motion.section>

          {/* API Key Display */}
          <motion.section
            className={`rounded-2xl overflow-hidden border shadow-lg ${
              darkMode
                ? "bg-zinc-950 border-cyan-500/30"
                : "bg-white border-cyan-200"
            }`}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <FaCode className="text-2xl text-cyan-500" />
                  <h2 className="text-xl sm:text-2xl font-bold">
                    {apiCopy.credentialsTitle}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newKeyLabel}
                    onChange={(e) => setNewKeyLabel(e.target.value)}
                    placeholder={apiCopy.keyNamePlaceholder}
                    className={`px-3 py-2 rounded-xl text-xs sm:text-sm border focus:outline-none ${
                      darkMode
                        ? "bg-black border-white/15 text-white placeholder-gray-500 focus:border-cyan-500"
                        : "bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-cyan-500"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={handleGenerateKey}
                    disabled={creatingKey}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white transition-colors shrink-0 cursor-pointer"
                  >
                    <FaPlus className="w-3.5 h-3.5" />
                    <span>{apiCopy.generateNewKey}</span>
                  </button>
                </div>
              </div>

              {keyError && (
                <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 px-4 py-2.5 text-sm">
                  {keyError}
                </div>
              )}

              {loading ? (
                <div className="space-y-4 py-2">
                  <div className="space-y-2">
                    {Array.from({ length: 2 }).map((_, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                          darkMode ? "bg-black/40 border-white/10" : "bg-slate-50 border-slate-200"
                        }`}
                      >
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <Skeleton darkMode={darkMode} className="h-4 w-32" />
                            <Skeleton darkMode={darkMode} className="h-4 w-14 rounded-full" />
                          </div>
                          <Skeleton darkMode={darkMode} className="h-3 w-52 max-w-full" />
                        </div>
                        <Skeleton darkMode={darkMode} className="w-8 h-8 rounded-lg shrink-0" />
                      </div>
                    ))}
                  </div>
                  <Skeleton darkMode={darkMode} className="h-24 w-full rounded-xl" />
                </div>
              ) : (
                <div className="space-y-6">
                  {apiKeys.length > 0 && (
                    <div className="space-y-2">
                      {apiKeys.map((item) => {
                        const isSelected = item.id === activeKeyObj?.id;
                        const shortMask = item.maskedKey
                          ? `${item.maskedKey.slice(0, 12)}••••${item.maskedKey.slice(-4)}`
                          : "";
                        return (
                          <div
                            key={item.id}
                            onClick={() => setSelectedKeyId(item.id)}
                            className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between gap-3 transition-colors ${
                              isSelected
                                ? darkMode
                                  ? "bg-cyan-500/10 border-cyan-500/40"
                                  : "bg-cyan-50 border-cyan-300"
                                : darkMode
                                  ? "bg-black/40 border-white/10 hover:border-white/25"
                                  : "bg-slate-50 border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold truncate">{item.label}</span>
                                {isSelected && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-400">
                                    {apiCopy.activeKeyBadge}
                                  </span>
                                )}
                              </div>
                              <p className={`text-xs font-mono mt-0.5 ${darkMode ? "text-gray-400" : "text-slate-500"}`}>
                                {shortMask} • {apiCopy.createdAtLabel}: {new Date(item.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRevokeKey(item.id);
                              }}
                              title={apiCopy.revokeKey}
                              aria-label={apiCopy.revokeKey}
                              className={`p-2 rounded-lg text-xs font-semibold transition-colors ${
                                darkMode
                                  ? "text-red-400 hover:bg-red-500/15"
                                  : "text-red-600 hover:bg-red-50"
                              }`}
                            >
                              <FaTrash className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  <div>
                    <label
                      className={`block text-sm font-semibold mb-2 ${
                        darkMode ? "text-gray-300" : "text-slate-700"
                      }`}
                    >
                      {apiCopy.apiKeyLabel}
                    </label>
                    <div className="relative">
                      <div
                        className={`rounded-lg p-4 pr-32 overflow-x-auto border ${
                          darkMode
                            ? "bg-black border-cyan-500/40"
                            : "bg-slate-50 border-cyan-300"
                        }`}
                      >
                        <pre
                          className={`text-sm sm:text-base font-mono ${
                            darkMode ? "text-cyan-400" : "text-cyan-700"
                          }`}
                        >
                          <code>{showApiKey && apiKey ? apiKey : maskedApiKey}</code>
                        </pre>
                      </div>
                      <div className="absolute right-2 top-2 flex gap-1.5">
                        <button
                          type="button"
                          onClick={handleRefreshKey}
                          disabled={creatingKey}
                          className={`p-2 rounded-lg transition-all cursor-pointer disabled:opacity-50 ${
                            darkMode
                              ? "hover:bg-white/10 text-cyan-400 hover:text-cyan-300"
                              : "hover:bg-black/5 text-cyan-600 hover:text-cyan-700"
                          }`}
                          title={apiCopy.generateNewKey}
                          aria-label={apiCopy.generateNewKey}
                        >
                          <FaSyncAlt className={creatingKey ? "animate-spin" : ""} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowApiKey(!showApiKey)}
                          className={`p-2 rounded-lg transition-all ${
                            darkMode
                              ? "hover:bg-white/10 text-gray-400 hover:text-white"
                              : "hover:bg-black/5 text-slate-600 hover:text-black"
                          }`}
                          title={showApiKey ? apiCopy.hideKey : apiCopy.showKey}
                          aria-label={showApiKey ? apiCopy.hideKey : apiCopy.showKey}
                        >
                          {showApiKey ? <FaEyeSlash /> : <FaEye />}
                        </button>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(apiKey)}
                          className={`p-2 rounded-lg transition-all ${
                            darkMode
                              ? "hover:bg-white/10 text-gray-400 hover:text-white"
                              : "hover:bg-black/5 text-slate-600 hover:text-black"
                          }`}
                          title={apiCopy.copyKey}
                          aria-label={apiCopy.copyKey}
                        >
                          {copiedCode === "api-key" ? (
                            <FaCheck className="text-green-500" />
                          ) : (
                            <FaCopy />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`rounded-lg p-4 border ${
                      darkMode
                        ? "bg-amber-950/30 border-amber-500/30 text-amber-200"
                        : "bg-amber-50 border-amber-200 text-amber-900"
                    }`}
                  >
                    <p className="text-sm leading-relaxed">
                      <strong>{apiCopy.securityNoticeLabel}</strong>{" "}
                      {apiCopy.securityNoticeText}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-semibold mb-3">
                      {apiCopy.usageTitle}
                    </h3>
                    <div
                      className={`rounded-lg p-4 overflow-x-auto border ${
                        darkMode
                          ? "bg-black border-white/10"
                          : "bg-slate-900 border-slate-800"
                      }`}
                    >
                      <pre className="text-xs sm:text-sm font-mono text-gray-200">
                        <code>{`curl -X GET ${getApiBaseUrl()}/api/api-keys/platform-info \\
  -H "Authorization: Bearer ${apiKey ? (showApiKey ? apiKey : maskedApiKey) : (maskedApiKey || "YOUR_API_KEY")}" \\
  -H "Content-Type: application/json"`}</code>
                      </pre>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.section>

          {/* Rules & Guidelines */}
          <motion.section
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className={`rounded-2xl border p-6 sm:p-8 shadow-sm ${
              darkMode
                ? "bg-zinc-950 border-white/10"
                : "bg-white border-slate-200"
            }`}
          >
            <h2 className="text-xl sm:text-2xl font-bold mb-2">
              {apiCopy.rulesTitle}
            </h2>
            <p
              className={`text-sm mb-6 ${
                darkMode ? "text-gray-400" : "text-slate-600"
              }`}
            >
              {apiCopy.rulesSubtitle}
            </p>
            <div className="space-y-4">
              {rules.map((rule, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-xl border ${
                    darkMode
                      ? "bg-black/50 border-white/10"
                      : "bg-slate-50 border-slate-200/80"
                  }`}
                >
                  <h3 className="text-sm sm:text-base font-bold mb-1">
                    {rule.title}
                  </h3>
                  <p
                    className={`text-sm leading-relaxed ${
                      darkMode ? "text-gray-300" : "text-slate-600"
                    }`}
                  >
                    {rule.desc}
                  </p>
                </div>
              ))}
            </div>
          </motion.section>

          {/* Core Reference Endpoints & Status Codes */}
          <motion.section
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className={`rounded-2xl border p-6 sm:p-8 shadow-sm ${
              darkMode
                ? "bg-zinc-950 border-white/10"
                : "bg-white border-slate-200"
            }`}
          >
            <h2 className="text-xl sm:text-2xl font-bold mb-2">
              {apiCopy.endpointsTitle}
            </h2>
            <p
              className={`text-sm font-mono mb-5 ${
                darkMode ? "text-cyan-400" : "text-cyan-700"
              }`}
            >
              {apiCopy.endpointsSubtitle}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
              {endpoints.map((ep, idx) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                    darkMode
                      ? "bg-black/50 border-white/10"
                      : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <span className="px-2 py-0.5 rounded text-xs font-bold bg-cyan-500/15 text-cyan-500 shrink-0">
                    {ep.method}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-mono font-semibold truncate">
                      {ep.path}
                    </p>
                    <p
                      className={`text-xs mt-0.5 ${
                        darkMode ? "text-gray-400" : "text-slate-600"
                      }`}
                    >
                      {ep.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <h3 className="text-base sm:text-lg font-bold mb-3">
              {apiCopy.statusCodesTitle}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {statusCodes.map((st, idx) => (
                <div
                  key={idx}
                  className={`px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm flex items-center justify-between gap-2 ${
                    darkMode
                      ? "bg-black/40 border-white/10"
                      : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <span className="font-mono font-semibold text-cyan-500">
                    {st.code}
                  </span>
                  <span className={darkMode ? "text-gray-300" : "text-slate-600"}>
                    {st.meaning}
                  </span>
                </div>
              ))}
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  );
};

export default API;
