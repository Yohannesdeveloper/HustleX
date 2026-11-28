import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../store/hooks';
import { getBackendUrlSync } from '../utils/portDetector';

const SubscriptionAdmin: React.FC = () => {
    const { user } = useAuth();
    const token = localStorage.getItem("token");
    const [subscriptions, setSubscriptions] = useState<any[]>([]);
    const [melapayTransactions, setMelapayTransactions] = useState<any[]>([]);
    const [activeTab, setActiveTab] = useState<'pending' | 'melapays'>('pending');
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
            console.log("No token found, stopping load.");
            setLoading(false);
            return;
        }
        try {
            const baseUrl = getBaseUrl();
            const response = await axios.get(`${baseUrl}/api/pricing/admin/pending-subscriptions`, {
                headers: { Authorization: `Bearer ${token}`, "x-admin-code": "JobModeration" }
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
                headers: { Authorization: `Bearer ${token}`, "x-admin-code": "JobModeration" }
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
            await axios.post(`${baseUrl}/api/pricing/admin/approve/${userId}`, {}, {
                headers: { Authorization: `Bearer ${token}`, "x-admin-code": "JobModeration" }
            });
            alert("Approved!");
            fetchSubscriptions();
        } catch (error) {
            console.error(error);
            alert("Failed to approve");
        }
    }

    const handleReject = async (userId: string) => {
        try {
            const baseUrl = getBaseUrl();
            await axios.post(`${baseUrl}/api/pricing/admin/reject/${userId}`, {}, {
                headers: { Authorization: `Bearer ${token}`, "x-admin-code": "JobModeration" }
            });
            alert("Rejected!");
            fetchSubscriptions();
        } catch (error) {
            console.error(error);
            alert("Failed to reject");
        }
    }

    const handlePasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (passwordInput === "0991313700Yf@") {
            setIsPasswordVerified(true);
            setPasswordError("");
        } else {
            setPasswordError("Incorrect password. Access denied.");
        }
    };

    // Resolve receipt URL to absolute URL
    // Always extract just the path and resolve against current base URL
    // to avoid broken localhost URLs when accessed from different hostnames
    const getReceiptUrl = (receiptUrl: string) => {
        if (!receiptUrl) return "";
        // If it's already a full URL, extract just the path portion
        let urlPath = receiptUrl;
        try {
            const parsed = new URL(receiptUrl);
            urlPath = parsed.pathname;
        } catch {
            // Not a full URL, use as-is
        }
        const baseUrl = getBaseUrl();
        return urlPath.startsWith("/")
            ? `${baseUrl}${urlPath}`
            : `${baseUrl}/${urlPath}`;
    };

    if (!isPasswordVerified) {
        return (
            <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
                <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
                    <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">Admin Verification</h1>
                    <p className="text-gray-600 mb-6 text-center">Please enter the admin password to view subscription requests.</p>

                    <form onSubmit={handlePasswordSubmit}>
                        <div className="mb-4">
                            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
                                Password
                            </label>
                            <input
                                id="password"
                                type="password"
                                value={passwordInput}
                                onChange={(e) => setPasswordInput(e.target.value)}
                                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-blue-500"
                                placeholder="Enter password"
                                autoFocus
                            />
                        </div>

                        {passwordError && (
                            <div className="mb-4 text-red-500 text-sm font-semibold text-center">
                                {passwordError}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline transition-colors"
                        >
                            Verify & Access
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-3xl font-bold">Subscription & Payment Management</h1>
                    <p className="text-sm text-gray-500">Monitor manual Telebirr receipts and MelaPays transactions</p>
                </div>

                <div className="flex items-center gap-2 bg-gray-200 p-1 rounded-lg">
                    <button
                        onClick={() => setActiveTab('pending')}
                        className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
                            activeTab === 'pending'
                                ? 'bg-white text-blue-600 shadow'
                                : 'text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        Pending Receipts ({subscriptions.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('melapays')}
                        className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
                            activeTab === 'melapays'
                                ? 'bg-white text-blue-600 shadow'
                                : 'text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        Online Gateways (Chapa & MelaPays) ({melapayTransactions.length})
                    </button>
                </div>
            </div>

            {/* Receipt Preview Modal */}
            {viewingReceipt && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4"
                    onClick={() => setViewingReceipt(null)}
                >
                    <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-auto p-4 relative" onClick={(e) => e.stopPropagation()}>
                        <button
                            onClick={() => setViewingReceipt(null)}
                            className="absolute top-3 right-3 text-gray-500 hover:text-gray-800 text-2xl font-bold"
                        >
                            ×
                        </button>
                        <h3 className="text-lg font-bold mb-4">Payment Receipt</h3>
                        <img
                            src={viewingReceipt}
                            alt="Payment Receipt"
                            className="w-full h-auto rounded-lg border"
                            onError={(e) => {
                                const img = e.target as HTMLImageElement;
                                img.style.display = 'none';
                                const errorMsg = document.createElement('div');
                                errorMsg.className = 'p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-center';
                                errorMsg.innerHTML = '<strong>Failed to load image</strong><br><small>' + viewingReceipt + '</small>';
                                img.parentNode?.insertBefore(errorMsg, img.nextSibling);
                            }}
                        />
                    </div>
                </div>
            )}

            <div className="bg-white rounded-lg shadow overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center bg-white">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
                        <p className="mt-2 text-gray-500">Loading subscriptions...</p>
                    </div>
                ) : activeTab === 'pending' ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Plan</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Requested At</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Receipt</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {subscriptions.length > 0 ? (
                                    subscriptions.map(sub => {
                                        const receiptUrl = sub.subscription?.paymentReceipt || sub.receiptUrl;
                                        const fullReceiptUrl = receiptUrl ? getReceiptUrl(receiptUrl) : null;
                                        return (
                                            <tr key={sub._id}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">{sub.profile?.firstName} {sub.profile?.lastName || 'N/A'}</div>
                                                    <div className="text-sm text-gray-500">{sub.email}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                                        {sub.subscription.planName}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {sub.subscription.price} {sub.subscription.currency}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {new Date(sub.subscription.subscribedAt).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    {fullReceiptUrl ? (
                                                        <div className="flex items-center gap-2">
                                                            <img
                                                                src={fullReceiptUrl}
                                                                alt="Receipt thumbnail"
                                                                className="w-12 h-12 object-cover rounded border cursor-pointer hover:opacity-80"
                                                                onClick={() => setViewingReceipt(fullReceiptUrl)}
                                                                onError={(e) => {
                                                                    console.error("Failed to load receipt image:", fullReceiptUrl);
                                                                    (e.target as HTMLImageElement).style.display = 'none';
                                                                }}
                                                            />
                                                            <button
                                                                onClick={() => setViewingReceipt(fullReceiptUrl)}
                                                                className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-medium text-xs"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                                </svg>
                                                                View
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <span className="text-gray-400 italic text-xs">No receipt</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    <button
                                                        onClick={() => handleApprove(sub._id)}
                                                        className="text-white bg-green-600 hover:bg-green-700 px-3 py-1 rounded mr-3 transition-colors"
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleReject(sub._id)}
                                                        className="text-white bg-red-600 hover:bg-red-700 px-3 py-1 rounded transition-colors"
                                                    >
                                                        Reject
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                                            No pending subscriptions found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    /* MelaPays Transactions Table */
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transaction Ref</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Plan & Amount</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Gateway / Channel</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {melapayTransactions.length > 0 ? (
                                    melapayTransactions.map((tx) => (
                                        <tr key={tx._id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {tx.customerInfo?.name || tx.userId?.profile?.name || tx.userId?.email || 'N/A'}
                                                </div>
                                                <div className="text-xs text-gray-500">{tx.customerInfo?.email || tx.userId?.email}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="font-mono text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">
                                                    {tx.transactionRef}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-bold text-gray-900">{tx.planName || tx.planId}</div>
                                                <div className="text-xs text-cyan-600 font-semibold">{tx.amount} {tx.currency || 'ETB'}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-1.5">
                                                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                                                        tx.gateway === 'chapa'
                                                            ? 'bg-emerald-100 text-emerald-800'
                                                            : 'bg-cyan-100 text-cyan-800'
                                                    }`}>
                                                        {tx.gateway === 'chapa' ? 'Chapa' : 'MelaPays'} ({tx.mode || 'test'})
                                                    </span>
                                                    <span className="text-xs text-gray-500 uppercase">
                                                        {tx.paymentChannel || 'telebirr'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                    tx.status === 'completed'
                                                        ? 'bg-green-100 text-green-800'
                                                        : tx.status === 'pending'
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-red-100 text-red-800'
                                                }`}>
                                                    {tx.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500">
                                                {new Date(tx.createdAt || tx.paidAt).toLocaleString()}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                                            No MelaPays transactions recorded yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SubscriptionAdmin;
