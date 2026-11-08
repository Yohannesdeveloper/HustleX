import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import { useAuth } from "../store/hooks";
import { checkAuth } from "../store/authSlice";
import { setLanguage, Language } from "../store/languageSlice";
import {
  FaCheck,
  FaArrowLeft,
  FaGlobe,
  FaCloudUploadAlt,
  FaTimes,
  FaSpinner,
  FaCreditCard,
  FaMobileAlt,
  FaShieldAlt,
  FaBolt,
  FaFlask,
  FaCheckCircle,
  FaLock,
  FaExternalLinkAlt,
  FaInfoCircle,
} from "react-icons/fa";
import apiService from "../services/api";

type PaymentMethodType = "melapays" | "telebirr_manual";
type MelapayChannel = "telebirr" | "cbebirr" | "card";

const TEST_PUBLIC_KEY =
  import.meta.env.VITE_MELAPAYS_PUBLIC_KEY ||
  "pk_test_HnRz9DujEj2eBVeYVQvU8HGRJIJEfddMjvhTLEUc";

const PaymentWizard: React.FC = () => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const language = useAppSelector((s) => s.language.language);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, user } = useAuth();

  // Wizard state
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [planId, setPlanId] = useState<string>("basic");
  const [planDetails, setPlanDetails] = useState<any>(null);

  // Method selection: default to melapays unless explicitly telebirr in query
  const queryMethod = searchParams.get("method");
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodType>(
    queryMethod === "telebirr" ? "telebirr_manual" : "melapays"
  );
  const [selectedChannel, setSelectedChannel] =
    useState<MelapayChannel>("telebirr");

  // MelaPays form inputs
  const [customerPhone, setCustomerPhone] = useState<string>(
    user?.profile?.phoneNumber || "0912345678"
  );
  const [cardNumber, setCardNumber] = useState<string>("4242 •••• •••• 4242");
  const [cardExpiry, setCardExpiry] = useState<string>("12/28");
  const [cardCvv, setCardCvv] = useState<string>("123");
  const [isProcessingMelapay, setIsProcessingMelapay] = useState<boolean>(false);
  const [showMelapayModal, setShowMelapayModal] = useState<boolean>(false);
  const [activeTxRef, setActiveTxRef] = useState<string>("");
  const [melapaySuccessData, setMelapaySuccessData] = useState<any>(null);

  // Manual Telebirr receipt upload state
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate(
        "/signup?redirect=" +
          encodeURIComponent(window.location.pathname + window.location.search)
      );
      return;
    }

    const plan = searchParams.get("plan") || "basic";
    setPlanId(plan);

    const fetchPlanDetails = async () => {
      try {
        const { getBackendUrlSync } = await import("../utils/portDetector");
        const baseUrl = getBackendUrlSync();
        const response = await fetch(`${baseUrl}/api/pricing/plans/${plan}`);
        const data = await response.json();
        setPlanDetails(data.plan);
      } catch (error) {
        console.error("Error fetching plan details:", error);
      }
    };
    fetchPlanDetails();
  }, [isAuthenticated, navigate, searchParams]);

  // Handlers for manual Telebirr receipt
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please upload an image file (JPG, PNG, etc.)");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage("File size must be less than 10MB");
      return;
    }

    setErrorMessage("");
    setReceiptFile(file);
    setReceiptPreview(URL.createObjectURL(file));
  };

  const handleRemoveFile = () => {
    if (receiptPreview) URL.revokeObjectURL(receiptPreview);
    setReceiptFile(null);
    setReceiptPreview(null);
    setErrorMessage("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleManualReceiptSubmit = async () => {
    if (!receiptFile) {
      setErrorMessage("Please upload your Telebirr receipt image");
      return;
    }

    setIsUploading(true);
    setErrorMessage("");

    try {
      // Step 1: Upload receipt image
      const uploadResult = await apiService.uploadReceipt(receiptFile);
      const receiptUrl = uploadResult.fileUrl;

      // Step 2: Subscribe with the receipt URL (Telebirr => pending_approval)
      await apiService.subscribeToPlan(planId, "telebirr", receiptUrl);

      // Move to confirmation step
      setCurrentStep(2);
    } catch (error: any) {
      console.error("Receipt upload error:", error);
      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Failed to submit receipt. Please try again."
      );
    } finally {
      setIsUploading(false);
    }
  };

  // Quick fill test data helper
  const handleFillTestData = () => {
    if (selectedChannel === "card") {
      setCardNumber("4242 4242 4242 4242");
      setCardExpiry("12/28");
      setCardCvv("888");
    } else if (selectedChannel === "cbebirr") {
      setCustomerPhone("0922334455");
    } else {
      setCustomerPhone("0911223344");
    }
    setErrorMessage("");
  };

  // MelaPays payment initiation
  const handleStartMelapaysPayment = async () => {
    setErrorMessage("");

    // Validate phone number for mobile money channels
    if (selectedChannel !== "card") {
      const cleaned = customerPhone.replace(/\s+/g, "");
      if (!/^(09|07|\+2519|\+2517)\d{8}$/.test(cleaned)) {
        setErrorMessage("Please enter a valid Ethiopian phone number (e.g., 0911223344)");
        return;
      }
    }

    setIsProcessingMelapay(true);
    try {
      const initRes = await apiService.initializeMelapaysPayment(
        planId,
        selectedChannel,
        customerPhone
      );

      if (initRes.success && initRes.transactionRef) {
        setActiveTxRef(initRes.transactionRef);
        setShowMelapayModal(true);
      } else {
        throw new Error(initRes.message || "Could not initialize MelaPays session");
      }
    } catch (error: any) {
      console.error("MelaPays init error:", error);
      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Could not initialize MelaPays checkout. Please try again."
      );
    } finally {
      setIsProcessingMelapay(false);
    }
  };

  // MelaPays complete / verify payment
  const handleAuthorizeTestPayment = async () => {
    setIsProcessingMelapay(true);
    setErrorMessage("");

    try {
      const verifyRes = await apiService.verifyMelapaysPayment(
        activeTxRef,
        planId,
        selectedChannel
      );

      if (verifyRes.success) {
        setMelapaySuccessData({
          transactionRef: activeTxRef,
          planName: planDetails?.name || "HustleX Plan",
          amount: planDetails?.price || 0,
          currency: planDetails?.currency || "ETB",
          channel: selectedChannel,
          paidAt: new Date(),
        });
        setShowMelapayModal(false);
        setCurrentStep(2);

        // Refresh authentication state in redux
        try {
          dispatch(checkAuth());
        } catch (e) {
          console.warn("Failed to refresh auth state after payment:", e);
        }
      } else {
        throw new Error(verifyRes.message || "Payment verification failed");
      }
    } catch (error: any) {
      console.error("MelaPays verification error:", error);
      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Payment verification failed. Please try again."
      );
    } finally {
      setIsProcessingMelapay(false);
    }
  };

  const handleLanguageChange = (lang: Language) => {
    dispatch(setLanguage(lang));
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className={`min-h-screen ${darkMode ? "bg-gray-950 text-white" : "bg-gray-50 text-gray-900"}`}>
      {/* Top Navigation Bar */}
      <div className="bg-gray-900 border-b border-gray-800 h-14 flex items-center justify-between px-6">
        <button
          onClick={() => navigate("/pricing")}
          className="text-gray-300 hover:text-white flex items-center gap-2 text-sm font-medium transition-colors"
        >
          <FaArrowLeft />
          <span>Back to Pricing</span>
        </button>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-3 py-1 rounded-full">
            <FaLock className="text-xs" />
            <span className="font-medium">256-Bit Encrypted Checkout</span>
          </div>

          <div className="flex items-center gap-2">
            <FaGlobe className="text-gray-400" />
            <select
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value as Language)}
              className="bg-gray-800 text-gray-200 border border-gray-700 text-xs rounded-md px-2 py-1 outline-none cursor-pointer"
            >
              <option value="en">English</option>
              <option value="am">አማርኛ</option>
              <option value="ti">ትግርኛ</option>
              <option value="om">Afan Oromo</option>
            </select>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Header Title */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight mb-2">
            Complete Your Subscription
          </h1>
          <p className="text-sm text-gray-500">
            Activate your hiring membership to publish jobs, message top freelancers, and hire effortlessly.
          </p>
        </div>

        {/* Progress Step Bar */}
        <div className="mb-8 max-w-md mx-auto">
          <div className="flex items-center justify-between">
            {[
              { number: 1, label: "Choose & Pay" },
              { number: 2, label: "Active Access" },
            ].map((step, idx, arr) => (
              <React.Fragment key={step.number}>
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all shadow-sm ${
                      currentStep > step.number
                        ? "bg-emerald-500 text-white"
                        : currentStep === step.number
                        ? "bg-cyan-600 text-white ring-4 ring-cyan-500/20"
                        : "bg-gray-300 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                    }`}
                  >
                    {currentStep > step.number ? <FaCheck /> : step.number}
                  </div>
                  <span
                    className={`text-xs mt-2 font-medium ${
                      currentStep === step.number
                        ? "text-cyan-600 dark:text-cyan-400"
                        : "text-gray-500"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {idx < arr.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-3 transition-colors ${
                      currentStep > step.number ? "bg-emerald-500" : "bg-gray-300 dark:bg-gray-800"
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* STEP 1: PAYMENT SELECTION & CHECKOUT */}
        {currentStep === 1 && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Selected Plan Summary Banner */}
            {planDetails && (
              <div
                className={`p-5 rounded-2xl border transition-all ${
                  darkMode
                    ? "bg-gray-900 border-gray-800 text-gray-100"
                    : "bg-white border-gray-200 shadow-sm"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-cyan-500">
                        Selected Plan
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300 font-semibold">
                        {planDetails.period}
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold mt-1 text-gray-900 dark:text-white">
                      {planDetails.name}
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {planDetails.description}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <div className="text-3xl font-black text-cyan-600 dark:text-cyan-400">
                      {planDetails.price.toLocaleString()} {planDetails.currency}
                    </div>
                    <p className="text-xs text-gray-400">Billed monthly • Cancel anytime</p>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Method Selector Cards */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Choose Payment Method
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Method 1: MelaPays (Instant Checkout) */}
                <div
                  onClick={() => {
                    setSelectedMethod("melapays");
                    setErrorMessage("");
                  }}
                  className={`relative p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                    selectedMethod === "melapays"
                      ? "border-cyan-500 bg-cyan-50/50 dark:bg-cyan-950/20 shadow-md ring-2 ring-cyan-500/20"
                      : "border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-gray-300"
                  }`}
                >
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <FaBolt className="text-[9px]" /> Instant
                    </span>
                    <span className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <FaFlask className="text-[9px]" /> Test Mode
                    </span>
                  </div>

                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-sm">
                      M
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-base">
                        MelaPays Gateway
                      </h3>
                      <p className="text-xs text-gray-500">
                        Telebirr, CBE Birr & Card
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                    Pay automatically with instant membership activation. Supports local mobile wallets and bank cards.
                  </p>

                  <div className="mt-3 flex items-center gap-2">
                    <img
                      src="/logos/telebirr.jpg"
                      alt="Telebirr"
                      className="w-6 h-6 rounded object-contain border border-gray-200 dark:border-gray-700 bg-white"
                    />
                    <img
                      src="/logos/cbe.png"
                      alt="CBE"
                      className="w-6 h-6 rounded object-contain border border-gray-200 dark:border-gray-700 bg-white"
                    />
                    <div className="w-6 h-6 rounded bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center text-[10px] text-gray-600 dark:text-gray-300 font-bold">
                      💳
                    </div>
                  </div>
                </div>

                {/* Method 2: Manual Telebirr Transfer */}
                <div
                  onClick={() => {
                    setSelectedMethod("telebirr_manual");
                    setErrorMessage("");
                  }}
                  className={`p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                    selectedMethod === "telebirr_manual"
                      ? "border-cyan-500 bg-cyan-50/50 dark:bg-cyan-950/20 shadow-md ring-2 ring-cyan-500/20"
                      : "border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <img
                      src="/logos/telebirr.jpg"
                      alt="Telebirr"
                      className="w-10 h-10 rounded-xl object-contain border border-gray-200 dark:border-gray-700 bg-white shadow-sm"
                    />
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-base">
                        Manual Telebirr
                      </h3>
                      <p className="text-xs text-gray-500">
                        Upload receipt screenshot
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                    Transfer money directly to our Telebirr account and upload your payment confirmation receipt for review.
                  </p>

                  <div className="mt-3 text-[11px] text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                    <FaInfoCircle className="text-gray-400" />
                    <span>Verified manually by our team within 24 hours</span>
                  </div>
                </div>
              </div>
            </div>

            {/* TAB CONTENT: MELAPAYS GATEWAY (Instant) */}
            {selectedMethod === "melapays" && (
              <div
                className={`p-6 rounded-2xl border ${
                  darkMode
                    ? "bg-gray-900 border-gray-800"
                    : "bg-white border-gray-200 shadow-sm"
                }`}
              >
                {/* Test Mode Notification Banner */}
                <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <FaFlask className="text-base text-amber-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-bold">MelaPays Sandbox Test Mode Active</p>
                        <p className="mt-0.5 text-amber-700/90 dark:text-amber-400/90">
                          Transactions will be processed in test mode using key:
                          <code className="ml-1 px-1.5 py-0.5 bg-amber-500/20 rounded font-mono text-[11px]">
                            {TEST_PUBLIC_KEY}
                          </code>
                        </p>
                        <p className="mt-1 text-[11px] text-amber-600/80 dark:text-amber-400/70">
                          No real money will be charged. Subscriptions are activated immediately for testing.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleFillTestData}
                      className="px-2.5 py-1 text-[11px] font-semibold bg-amber-500/20 hover:bg-amber-500/30 text-amber-700 dark:text-amber-200 rounded-lg transition-colors whitespace-nowrap"
                    >
                      Fill Test Data
                    </button>
                  </div>
                </div>

                {/* Sub-channel selection (Telebirr, CBE Birr, Card) */}
                <div className="mb-6">
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">
                    Select Channel
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedChannel("telebirr");
                        setErrorMessage("");
                      }}
                      className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-semibold ${
                        selectedChannel === "telebirr"
                          ? "border-cyan-500 bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 shadow-sm"
                          : "border-gray-200 dark:border-gray-800 hover:border-gray-300 text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      <img
                        src="/logos/telebirr.jpg"
                        alt="Telebirr"
                        className="w-6 h-6 rounded object-contain"
                      />
                      <span>Telebirr</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedChannel("cbebirr");
                        setErrorMessage("");
                      }}
                      className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-semibold ${
                        selectedChannel === "cbebirr"
                          ? "border-cyan-500 bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 shadow-sm"
                          : "border-gray-200 dark:border-gray-800 hover:border-gray-300 text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      <img
                        src="/logos/cbe.png"
                        alt="CBE Birr"
                        className="w-6 h-6 rounded object-contain"
                      />
                      <span>CBE Birr</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedChannel("card");
                        setErrorMessage("");
                      }}
                      className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-semibold ${
                        selectedChannel === "card"
                          ? "border-cyan-500 bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 shadow-sm"
                          : "border-gray-200 dark:border-gray-800 hover:border-gray-300 text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      <FaCreditCard className="text-xl text-indigo-500" />
                      <span>Bank Card</span>
                    </button>
                  </div>
                </div>

                {/* Channel-specific input fields */}
                <div className="space-y-4 mb-6">
                  {selectedChannel !== "card" ? (
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                        {selectedChannel === "telebirr"
                          ? "Telebirr Mobile Number"
                          : "CBE Birr Account / Phone Number"}
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                          <FaMobileAlt />
                        </span>
                        <input
                          type="text"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="0911223344"
                          className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                            darkMode
                              ? "bg-gray-800 border-gray-700 text-white focus:border-cyan-500"
                              : "bg-white border-gray-300 text-gray-900 focus:border-cyan-500"
                          }`}
                        />
                      </div>
                      <p className="text-[11px] text-gray-500 mt-1">
                        In test mode, enter any Ethiopian mobile number (e.g. 0911223344).
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                          Card Number
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                            <FaCreditCard />
                          </span>
                          <input
                            type="text"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            placeholder="4242 4242 4242 4242"
                            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                              darkMode
                                ? "bg-gray-800 border-gray-700 text-white focus:border-cyan-500"
                                : "bg-white border-gray-300 text-gray-900 focus:border-cyan-500"
                            }`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                            Expiration (MM/YY)
                          </label>
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="12/28"
                            className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                              darkMode
                                ? "bg-gray-800 border-gray-700 text-white focus:border-cyan-500"
                                : "bg-white border-gray-300 text-gray-900 focus:border-cyan-500"
                            }`}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                            CVV
                          </label>
                          <input
                            type="text"
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            placeholder="123"
                            className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                              darkMode
                                ? "bg-gray-800 border-gray-700 text-white focus:border-cyan-500"
                                : "bg-white border-gray-300 text-gray-900 focus:border-cyan-500"
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Error Banner */}
                {errorMessage && (
                  <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-600 dark:text-red-400 text-xs">
                    {errorMessage}
                  </div>
                )}

                {/* CTA Button */}
                <button
                  type="button"
                  onClick={handleStartMelapaysPayment}
                  disabled={isProcessingMelapay}
                  className="w-full py-3.5 px-6 rounded-xl font-bold text-white text-sm bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-700 hover:to-indigo-700 shadow-md shadow-cyan-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessingMelapay ? (
                    <>
                      <FaSpinner className="animate-spin text-base" />
                      Connecting to MelaPays Gateway...
                    </>
                  ) : (
                    <>
                      <FaLock className="text-xs" />
                      Pay{" "}
                      {planDetails
                        ? `${planDetails.price.toLocaleString()} ${planDetails.currency}`
                        : "Now"}{" "}
                      with MelaPays
                    </>
                  )}
                </button>

                <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-gray-400 text-center">
                  <FaShieldAlt className="text-emerald-500" />
                  <span>
                    Secured by MelaPays Payments &bull; Instant activation
                  </span>
                </div>
              </div>
            )}

            {/* TAB CONTENT: MANUAL TELEBIRR RECEIPT UPLOAD */}
            {selectedMethod === "telebirr_manual" && (
              <div
                className={`p-6 rounded-2xl border ${
                  darkMode
                    ? "bg-gray-900 border-gray-800"
                    : "bg-white border-gray-200 shadow-sm"
                }`}
              >
                <div className="mb-6">
                  <h3 className="text-base font-bold text-gray-900 dark:text-white mb-2">
                    Telebirr Manual Transfer Instructions
                  </h3>
                  <ol className="text-xs text-gray-600 dark:text-gray-400 space-y-2 list-decimal list-inside bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl">
                    <li>Open your <strong>Telebirr</strong> mobile application</li>
                    <li>
                      Send{" "}
                      <strong>
                        {planDetails
                          ? `${planDetails.price.toLocaleString()} ${planDetails.currency}`
                          : "the exact plan amount"}
                      </strong>{" "}
                      to the official HustleX merchant account
                    </li>
                    <li>Take a screenshot of the completed transfer confirmation</li>
                    <li>Upload the receipt image below for verification</li>
                  </ol>
                </div>

                {/* Upload Zone */}
                <div className="mb-6">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="receipt-upload"
                  />

                  {!receiptPreview ? (
                    <label
                      htmlFor="receipt-upload"
                      className={`flex flex-col items-center justify-center w-full h-44 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                        darkMode
                          ? "border-gray-700 hover:border-cyan-500 bg-gray-800/30"
                          : "border-gray-300 hover:border-cyan-500 bg-gray-50"
                      }`}
                    >
                      <FaCloudUploadAlt className="text-4xl text-gray-400 mb-2" />
                      <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Click to upload Telebirr receipt
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        JPG, PNG, WebP (max 10MB)
                      </p>
                    </label>
                  ) : (
                    <div className="relative">
                      <img
                        src={receiptPreview}
                        alt="Receipt preview"
                        className="w-full h-48 object-contain bg-gray-100 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveFile}
                        className="absolute top-2 right-2 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-colors shadow-md"
                      >
                        <FaTimes className="text-xs" />
                      </button>
                      <div className="mt-2 flex items-center gap-2 text-xs text-emerald-600 font-medium">
                        <FaCheck />
                        <span>{receiptFile?.name}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Error Banner */}
                {errorMessage && (
                  <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-600 dark:text-red-400 text-xs">
                    {errorMessage}
                  </div>
                )}

                {/* Manual Submit Button */}
                <button
                  type="button"
                  onClick={handleManualReceiptSubmit}
                  disabled={!receiptFile || isUploading}
                  className={`w-full py-3.5 px-6 rounded-xl font-bold text-white text-sm transition-all flex items-center justify-center gap-2 ${
                    receiptFile && !isUploading
                      ? "bg-blue-600 hover:bg-blue-700 cursor-pointer shadow-md"
                      : "bg-gray-400 dark:bg-gray-800 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  {isUploading ? (
                    <>
                      <FaSpinner className="animate-spin text-base" />
                      Uploading & Submitting Receipt...
                    </>
                  ) : (
                    "Submit Receipt for Admin Review"
                  )}
                </button>
              </div>
            )}
          </motion.div>
        )}

        {/* STEP 2: CONFIRMATION & ACCESS */}
        {currentStep === 2 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`p-8 rounded-3xl border text-center shadow-lg ${
              darkMode
                ? "bg-gray-900 border-gray-800"
                : "bg-white border-gray-200"
            }`}
          >
            {selectedMethod === "melapays" ? (
              // MelaPays Instant Success Screen
              <div>
                <div className="w-20 h-20 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center justify-center mx-auto mb-5 text-4xl shadow-inner">
                  <FaCheckCircle />
                </div>

                <div className="inline-block px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-bold mb-3">
                  ⚡ Instant Activation Complete
                </div>

                <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">
                  Payment Confirmed!
                </h2>
                <p className="text-sm text-gray-500 max-w-md mx-auto mb-6">
                  Your <strong>{planDetails?.name || "Membership"}</strong> has been activated through MelaPays in Test Mode. You now have full access to hiring tools!
                </p>

                {/* Transaction Receipt Card */}
                <div
                  className={`max-w-md mx-auto p-4 rounded-2xl border text-left text-xs space-y-2.5 mb-6 ${
                    darkMode ? "bg-gray-800/50 border-gray-700" : "bg-gray-50 border-gray-200"
                  }`}
                >
                  <div className="flex justify-between py-1 border-b border-gray-200 dark:border-gray-700">
                    <span className="text-gray-500">Plan:</span>
                    <span className="font-bold text-gray-900 dark:text-white">
                      {planDetails?.name}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-gray-200 dark:border-gray-700">
                    <span className="text-gray-500">Amount Paid:</span>
                    <span className="font-bold text-cyan-600 dark:text-cyan-400">
                      {planDetails?.price.toLocaleString()} {planDetails?.currency}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-gray-200 dark:border-gray-700">
                    <span className="text-gray-500">Gateway:</span>
                    <span className="font-semibold text-gray-800 dark:text-gray-200">
                      MelaPays (Sandbox Test Mode)
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-gray-200 dark:border-gray-700">
                    <span className="text-gray-500">Channel:</span>
                    <span className="font-semibold uppercase text-gray-800 dark:text-gray-200">
                      {selectedChannel}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-gray-500">Transaction Ref:</span>
                    <span className="font-mono text-[11px] text-gray-800 dark:text-gray-300">
                      {melapaySuccessData?.transactionRef || activeTxRef || "MP_TEST_CONFIRMED"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    onClick={() => navigate("/dashboard/hiring")}
                    className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-bold text-sm rounded-xl shadow-md transition-all cursor-pointer"
                  >
                    Go to Hiring Dashboard
                  </button>
                  <button
                    onClick={() => navigate("/post-job")}
                    className="w-full sm:w-auto px-6 py-3 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-200 font-semibold text-sm rounded-xl transition-all cursor-pointer"
                  >
                    Post a Job Now
                  </button>
                </div>
              </div>
            ) : (
              // Manual Telebirr Pending Review Screen
              <div>
                <div className="w-20 h-20 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-5 text-4xl font-bold">
                  !
                </div>

                <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">
                  Receipt Submitted!
                </h2>
                <p className="text-sm text-gray-500 max-w-md mx-auto mb-6">
                  Your Telebirr payment receipt has been submitted for review. Your subscription will be activated once verified by our team.
                </p>

                <div className="max-w-md mx-auto p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-300 mb-6 text-left">
                  <p className="font-bold mb-1">What happens next?</p>
                  <p>
                    Our administrative team will review and verify your receipt within 24 hours. You will receive an email confirmation once approved.
                  </p>
                </div>

                <button
                  onClick={() => navigate("/dashboard/hiring")}
                  className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-all shadow-md cursor-pointer"
                >
                  Go to Dashboard
                </button>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* INTERACTIVE MELAPAYS MODAL SIMULATION */}
      <AnimatePresence>
        {showMelapayModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl shadow-2xl max-w-md w-full overflow-hidden"
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 p-5 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center font-black text-lg">
                    M
                  </div>
                  <div>
                    <h3 className="font-bold text-base leading-tight">
                      MelaPays Checkout
                    </h3>
                    <p className="text-[11px] text-cyan-100 flex items-center gap-1">
                      <FaFlask className="text-[10px]" /> Sandbox Test Gateway
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setShowMelapayModal(false)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors text-sm"
                >
                  <FaTimes />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-5">
                {/* Merchant & Order Overview */}
                <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-gray-400">Merchant:</span>
                    <p className="font-bold text-sm text-gray-800 dark:text-gray-200">
                      HustleX Ethiopia
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-gray-400">Total Due:</span>
                    <p className="font-black text-base text-cyan-600 dark:text-cyan-400">
                      {planDetails?.price.toLocaleString()} {planDetails?.currency}
                    </p>
                  </div>
                </div>

                {/* Simulated Channel Flow Prompt */}
                <div className="text-center py-2 space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-100 dark:bg-cyan-950 flex items-center justify-center mx-auto text-cyan-600 text-xl">
                    {selectedChannel === "card" ? <FaCreditCard /> : <FaMobileAlt />}
                  </div>

                  <h4 className="font-bold text-gray-900 dark:text-white text-sm">
                    {selectedChannel === "telebirr" && "Telebirr USSD Authorization"}
                    {selectedChannel === "cbebirr" && "CBE Birr Push Notification"}
                    {selectedChannel === "card" && "3D Secure Card Verification"}
                  </h4>

                  <p className="text-xs text-gray-500 max-w-xs mx-auto">
                    {selectedChannel !== "card"
                      ? `Simulating mobile money request sent to ${customerPhone}. In live mode, the customer receives a PIN prompt on their phone.`
                      : `Simulating 3D Secure verification for card ending in ${cardNumber.slice(-4)}.`}
                  </p>
                </div>

                {/* Test Key & Reference info */}
                <div className="text-[11px] p-3 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 space-y-1 font-mono">
                  <div className="flex justify-between">
                    <span>Key:</span>
                    <span className="truncate max-w-[200px]">{TEST_PUBLIC_KEY}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Ref:</span>
                    <span className="truncate max-w-[200px]">{activeTxRef}</span>
                  </div>
                </div>

                {/* Modal Buttons */}
                <div className="space-y-2 pt-2">
                  <button
                    onClick={handleAuthorizeTestPayment}
                    disabled={isProcessingMelapay}
                    className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isProcessingMelapay ? (
                      <>
                        <FaSpinner className="animate-spin text-sm" />
                        Verifying Transaction...
                      </>
                    ) : (
                      <>
                        <FaCheck className="text-xs" />
                        Authorize Test Payment (Success)
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => setShowMelapayModal(false)}
                    disabled={isProcessingMelapay}
                    className="w-full py-2.5 text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 font-medium transition-colors"
                  >
                    Cancel Transaction
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PaymentWizard;
