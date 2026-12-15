import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Crown,
  KeyRound,
  Eye,
  CheckCircle2,
  XCircle,
  Receipt,
  CreditCard,
  X,
} from "lucide-react";
import { useAppSelector } from "../store/hooks";
import { useTranslation } from "../hooks/useTranslation";
import { getBackendUrlSync } from "../utils/portDetector";
import AdminLayout from "../components/AdminLayout";

const SubscriptionAdmin: React.FC = () => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const t = useTranslation();
  const token = localStorage.getItem("token");
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [melapayTransactions, setMelapayTransactions] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"pending" | "melapays">("pending");
  const [loading, setLoading] = useState(true);
  const [viewingReceipt, setViewingReceipt] = useState<string | null>(null);

  // Password protection state
  const [isPasswordVerified, setIsPasswordVerified] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    if (isPasswordVerified) {
      fetchSubscriptions();
      fetchMelapayTransactions();
    }
  }, [token, isPasswordVerified]);

  const getBaseUrl = () => {
    return window.location.hostname.includes("devtunnels")
      ? `https://${window.location.hostname}`
      : process.env.NODE_ENV === "production"
      ? "https://your-domain.com"
      : getBackendUrlSync();
  };

  const fetchSubscriptions = async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const baseUrl = getBaseUrl();
      const response = await axios.get(`${baseUrl}/api/pricing/admin/pending-subscriptions`, {
        headers: { Authorization: `Bearer ${token}`, "x-admin-code": "BillingPost123" },
      });
      const data = response.data as any;
      setSubscriptions(data.subscriptions || []);
    } catch (error: any) {
      console.error("Error fetching subscriptions", error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        alert("Session expired or unauthorized. Please login again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchMelapayTransactions = async () => {
    if (!token) return;
    try {
      const baseUrl = getBaseUrl();
      const response = await axios.get(`${baseUrl}/api/pricing/admin/transactions`, {
        headers: { Authorization: `Bearer ${token}`, "x-admin-code": "BillingPost123" },
      });
      const data = response.data as any;
      setMelapayTransactions(data.transactions || []);
    } catch (error) {
      console.error("Error fetching MelaPays transactions:", error);
    }
  };

  const handleApprove = async (userId: string) => {
    try {
      const baseUrl = getBaseUrl();
      await axios.post(
        `${baseUrl}/api/pricing/admin/approve/${userId}`,
        {},
        { headers: { Authorization: `Bearer ${token}`, "x-admin-code": "BillingPost123" } }
      );
      alert("Approved!");
      fetchSubscriptions();
    } catch (error) {
      console.error(error);
      alert("Failed to approve");
    }
  };

  const handleReject = async (userId: string) => {
    try {
      const baseUrl = getBaseUrl();
      await axios.post(
        `${baseUrl}/api/pricing/admin/reject/${userId}`,
        {},
        { headers: { Authorization: `Bearer ${token}`, "x-admin-code": "BillingPost123" } }
      );
      alert("Rejected!");
      fetchSubscriptions();
    } catch (error) {
      console.error(error);
      alert("Failed to reject");
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === "BillingPost123") {
      setIsPasswordVerified(true);
      setPasswordError("");
    } else {
      setPasswordError("Incorrect password. Access denied.");
    }
  };

  const getReceiptUrl = (receiptUrl: string) => {
    if (!receiptUrl) return "";
    let urlPath = receiptUrl;
    try {
      const parsed = new URL(receiptUrl);
      urlPath = parsed.pathname;
    } catch {
      // Relative path
    }
    if (!urlPath.startsWith("/")) {
      urlPath = "/" + urlPath;
    }
    return `${getBaseUrl()}${urlPath}`;
  };

  return (
    <AdminLayout
      title="Subscription & Billing"
      subtitle="Monitor manual Telebirr receipts and online gateway transactions"
      icon={<Crown className="w-6 h-6" />}
    >
      {!isPasswordVerified ? (
        <div className="max-w-md mx-auto pt-8">
          <div
            className={`rounded-2xl border p-6 sm:p-8 backdrop-blur-xl ${
              darkMode
                ? "bg-white/[0.03] border-cyan-500/25 shadow-[0_0_40px_rgba(6,182,212,0.08)]"
                : "bg-white border-slate-200 shadow-sm"
            }`}
          >
            <div className="flex items-center gap-3 mb-5">
              <div
                className={`p-2.5 rounded-xl border ${
                  darkMode
                    ? "bg-cyan-500/15 border-cyan-500/30 text-cyan-400"
                    : "bg-cyan-50 border-cyan-200 text-cyan-600"
                }`}
              >
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h2 className={`text-lg font-bold ${darkMode ? "text-white" : "text-slate-900"}`}>
                  Billing Verification
                </h2>
                <p className={`text-xs ${darkMode ? "text-gray-400" : "text-slate-500"}`}>
                  Enter your billing admin password to continue
                </p>
              </div>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="password"
                  className={`block text-xs font-bold uppercase tracking-wider mb-2 ${
                    darkMode ? "text-cyan-300" : "text-slate-700"
                  }`}
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-cyan-500/30 ${
                    darkMode
                      ? "bg-black/60 text-white border-cyan-500/30 placeholder-gray-500 focus:border-cyan-400"
                      : "bg-slate-50 text-slate-900 border-slate-200 placeholder-slate-400 focus:border-cyan-500 focus:bg-white"
                  }`}
                  placeholder="Enter password"
                  autoFocus
                />
              </div>

              {passwordError && (
                <div className="text-xs font-semibold text-red-500 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-xl text-center">
                  {passwordError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-400 hover:to-sky-400 text-black font-bold text-sm transition-all shadow-lg shadow-cyan-500/20"
              >
                Verify & Access
              </button>
            </form>
          </div>
        </div>
      ) : (
        <>
          {/* Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div
              className={`inline-flex items-center gap-1.5 p-1.5 rounded-2xl border ${
                darkMode
                  ? "bg-white/[0.03] border-cyan-500/20"
                  : "bg-white border-slate-200 shadow-sm"
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveTab("pending")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === "pending"
                    ? "bg-gradient-to-r from-cyan-500 to-sky-500 text-black shadow-md shadow-cyan-500/20"
                    : darkMode
                    ? "text-gray-400 hover:text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Receipt className="w-4 h-4" />
                <span>Pending Receipts ({subscriptions.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("melapays")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === "melapays"
                    ? "bg-gradient-to-r from-cyan-500 to-sky-500 text-black shadow-md shadow-cyan-500/20"
                    : darkMode
                    ? "text-gray-400 hover:text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>Online Gateways ({melapayTransactions.length})</span>
              </button>
            </div>
          </div>

          {/* Receipt Preview Modal */}
          {viewingReceipt && (
            <div
              className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
              onClick={() => setViewingReceipt(null)}
            >
              <div
                className={`rounded-2xl border shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-auto p-5 relative ${
                  darkMode
                    ? "bg-[#0a0f16] border-cyan-500/30 text-white"
                    : "bg-white border-slate-200 text-slate-900"
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold">{t.adminPages?.paymentReceipt || "Payment Receipt"}</h3>
                  <button
                    type="button"
                    onClick={() => setViewingReceipt(null)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      darkMode ? "hover:bg-white/10 text-gray-400" : "hover:bg-slate-100 text-slate-600"
                    }`}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <img
                  src={viewingReceipt}
                  alt="Payment Receipt"
                  className={`w-full h-auto rounded-xl border ${
                    darkMode ? "border-cyan-500/20" : "border-slate-200"
                  }`}
                  onError={(e) => {
                    const img = e.target as HTMLImageElement;
                    img.style.display = "none";
                    const errorMsg = document.createElement("div");
                    errorMsg.className =
                      "p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-center text-sm";
                    errorMsg.innerHTML =
                      "<strong>Failed to load image</strong><br><small>" + viewingReceipt + "</small>";
                    img.parentNode?.insertBefore(errorMsg, img.nextSibling);
                  }}
                />
              </div>
            </div>
          )}

          {/* Table Card */}
          <div
            className={`rounded-2xl border overflow-hidden backdrop-blur-xl ${
              darkMode
                ? "bg-white/[0.03] border-cyan-500/20"
                : "bg-white border-slate-200 shadow-sm"
            }`}
          >
            {loading ? (
              <div className="p-12 text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-cyan-500 border-t-transparent" />
                <p className={`mt-3 text-sm ${darkMode ? "text-gray-400" : "text-slate-500"}`}>
                  Loading subscriptions...
                </p>
              </div>
            ) : activeTab === "pending" ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-cyan-500/15">
                  <thead className={darkMode ? "bg-black/40" : "bg-slate-50"}>
                    <tr>
                      {["User", "Plan", "Price", "Requested At", "Receipt", "Actions"].map((h) => (
                        <th
                          key={h}
                          className={`px-6 py-3.5 text-left text-xs font-bold uppercase tracking-wider ${
                            darkMode ? "text-cyan-300" : "text-slate-600"
                          }`}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${darkMode ? "divide-white/5" : "divide-slate-100"}`}>
                    {subscriptions.length > 0 ? (
                      subscriptions.map((sub) => {
                        const receiptUrl = sub.subscription?.paymentReceipt || sub.receiptUrl;
                        const fullReceiptUrl = receiptUrl ? getReceiptUrl(receiptUrl) : null;
                        return (
                          <tr
                            key={sub._id}
                            className={darkMode ? "hover:bg-white/[0.02]" : "hover:bg-slate-50/80"}
                          >
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className={`text-sm font-semibold ${darkMode ? "text-white" : "text-slate-900"}`}>
                                {sub.profile?.firstName} {sub.profile?.lastName || "N/A"}
                              </div>
                              <div className={`text-xs ${darkMode ? "text-gray-400" : "text-slate-500"}`}>
                                {sub.email}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span
                                className={`px-2.5 py-1 inline-flex text-xs font-semibold rounded-full border ${
                                  darkMode
                                    ? "bg-cyan-500/15 border-cyan-500/30 text-cyan-300"
                                    : "bg-cyan-50 border-cyan-200 text-cyan-700"
                                }`}
                              >
                                {sub.subscription.planName}
                              </span>
                            </td>
                            <td className={`px-6 py-4 whitespace-nowrap text-sm ${darkMode ? "text-gray-300" : "text-slate-700"}`}>
                              {sub.subscription.price} {sub.subscription.currency}
                            </td>
                            <td className={`px-6 py-4 whitespace-nowrap text-sm ${darkMode ? "text-gray-400" : "text-slate-500"}`}>
                              {new Date(sub.subscription.subscribedAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              {fullReceiptUrl ? (
                                <div className="flex items-center gap-2">
                                  <img
                                    src={fullReceiptUrl}
                                    alt="Receipt thumbnail"
                                    className={`w-11 h-11 object-cover rounded-lg border cursor-pointer hover:opacity-80 ${
                                      darkMode ? "border-cyan-500/30" : "border-slate-200"
                                    }`}
                                    onClick={() => setViewingReceipt(fullReceiptUrl)}
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).style.display = "none";
                                    }}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setViewingReceipt(fullReceiptUrl)}
                                    className={`inline-flex items-center gap-1 font-semibold text-xs ${
                                      darkMode ? "text-cyan-400 hover:text-cyan-300" : "text-cyan-600 hover:text-cyan-800"
                                    }`}
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    View
                                  </button>
                                </div>
                              ) : (
                                <span className={`italic text-xs ${darkMode ? "text-gray-500" : "text-slate-400"}`}>
                                  No receipt
                                </span>
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-xs font-semibold">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleApprove(sub._id)}
                                  className="inline-flex items-center gap-1 bg-emerald-500/90 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg transition-colors"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleReject(sub._id)}
                                  className="inline-flex items-center gap-1 bg-red-500/90 hover:bg-red-500 text-white px-3 py-1.5 rounded-lg transition-colors"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  Reject
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td
                          colSpan={6}
                          className={`px-6 py-10 text-center text-sm ${
                            darkMode ? "text-gray-400" : "text-slate-500"
                          }`}
                        >
                          No pending subscriptions found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-cyan-500/15">
                  <thead className={darkMode ? "bg-black/40" : "bg-slate-50"}>
                    <tr>
                      {["User", "Transaction Ref", "Plan & Amount", "Gateway / Channel", "Status", "Date"].map((h) => (
                        <th
                          key={h}
                          className={`px-6 py-3.5 text-left text-xs font-bold uppercase tracking-wider ${
                            darkMode ? "text-cyan-300" : "text-slate-600"
                          }`}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${darkMode ? "divide-white/5" : "divide-slate-100"}`}>
                    {melapayTransactions.length > 0 ? (
                      melapayTransactions.map((tx) => (
                        <tr
                          key={tx._id}
                          className={darkMode ? "hover:bg-white/[0.02]" : "hover:bg-slate-50/80"}
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className={`text-sm font-semibold ${darkMode ? "text-white" : "text-slate-900"}`}>
                              {tx.customerInfo?.name || tx.userId?.profile?.name || tx.userId?.email || "N/A"}
                            </div>
                            <div className={`text-xs ${darkMode ? "text-gray-400" : "text-slate-500"}`}>
                              {tx.customerInfo?.email || tx.userId?.email}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`font-mono text-xs px-2.5 py-1 rounded-lg ${
                                darkMode ? "bg-white/10 text-cyan-300" : "bg-slate-100 text-slate-800"
                              }`}
                            >
                              {tx.transactionRef}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className={`text-sm font-bold ${darkMode ? "text-white" : "text-slate-900"}`}>
                              {tx.planName || tx.planId}
                            </div>
                            <div className={`text-xs font-semibold ${darkMode ? "text-cyan-400" : "text-cyan-600"}`}>
                              {tx.amount} {tx.currency || "ETB"}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                                  tx.gateway === "chapa"
                                    ? darkMode
                                      ? "bg-emerald-500/15 text-emerald-300"
                                      : "bg-emerald-100 text-emerald-800"
                                    : darkMode
                                    ? "bg-cyan-500/15 text-cyan-300"
                                    : "bg-cyan-100 text-cyan-800"
                                }`}
                              >
                                {tx.gateway === "chapa" ? "Chapa" : "MelaPays"} ({tx.mode || "test"})
                              </span>
                              <span className={`text-xs uppercase ${darkMode ? "text-gray-400" : "text-slate-500"}`}>
                                {tx.paymentChannel || "telebirr"}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-2.5 py-0.5 inline-flex text-xs font-semibold rounded-full ${
                                tx.status === "completed"
                                  ? darkMode
                                    ? "bg-emerald-500/15 text-emerald-300"
                                    : "bg-green-100 text-green-800"
                                  : tx.status === "pending"
                                  ? darkMode
                                    ? "bg-amber-500/15 text-amber-300"
                                    : "bg-yellow-100 text-yellow-800"
                                  : darkMode
                                  ? "bg-red-500/15 text-red-300"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {tx.status}
                            </span>
                          </td>
                          <td className={`px-6 py-4 whitespace-nowrap text-xs ${darkMode ? "text-gray-400" : "text-slate-500"}`}>
                            {new Date(tx.createdAt || tx.paidAt).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={6}
                          className={`px-6 py-10 text-center text-sm ${
                            darkMode ? "text-gray-400" : "text-slate-500"
                          }`}
                        >
                          No MelaPays transactions recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </AdminLayout>
  );
};

export default SubscriptionAdmin;
