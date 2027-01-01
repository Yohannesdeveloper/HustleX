import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import { useAuth } from "../store/hooks";
import { checkAuth } from "../store/authSlice";
import { setLanguage, Language } from "../store/languageSlice";
import { useTranslation } from "../hooks/useTranslation";
import FloatingDarkModeToggle from "../components/FloatingDarkModeToggle";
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
  FaFlask,
  FaCheckCircle,
  FaLock,
  FaExternalLinkAlt,
  FaInfoCircle,
  FaBolt,
  FaClock,
  FaCopy,
} from "react-icons/fa";
import apiService from "../services/api";
import { paymentWizardTranslations } from "../translations/paymentWizard";

type PaymentMethodType = "chapa" | "melapays" | "telebirr_manual";
type PaymentChannel = "telebirr" | "cbebirr" | "awash" | "card";
type BillingCycle = "monthly" | "yearly";

const WIZARD_PLANS: Record<
  string,
  { id: string; name: string; jobs: number; monthlyPrice: number; yearlyPrice: number; description: string }
> = {
  starter: {
    id: "starter",
    name: "Starter",
    jobs: 10,
    monthlyPrice: 299,
    yearlyPrice: 2990,
    description: "10 job posts • Unused paid credits stay valid during subscription",
  },
  business: {
    id: "business",
    name: "Business",
    jobs: 25,
    monthlyPrice: 699,
    yearlyPrice: 6990,
    description: "25 job posts • Unused paid credits stay valid during subscription",
  },
  enterprise: {
    id: "enterprise",
    name: "Enterprise",
    jobs: 50,
    monthlyPrice: 1499,
    yearlyPrice: 14990,
    description: "50 job posts • Unused paid credits stay valid during subscription",
  },
};

function normalizeWizardPlanId(raw: string | null): string {
  const key = String(raw || "starter").toLowerCase();
  if (key === "basic") return "starter";
  if (key === "premium") return "enterprise";
  return WIZARD_PLANS[key] ? key : "starter";
}

const TEST_MELAPAYS_PUBLIC_KEY =
  import.meta.env.VITE_MELAPAYS_PUBLIC_KEY ||
  "pk_test_HnRz9DujEj2eBVeYVQvU8HGRJIJEfddMjvhTLEUc";

const TEST_CHAPA_PUBLIC_KEY =
  import.meta.env.VITE_CHAPA_PUBLIC_KEY ||
  "CHAPUBK_TEST-FUumlSXqLi3dIz4jHCN2AQjnXFIGoHBX";

const PaymentWizard: React.FC = () => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const language = useAppSelector((s) => s.language.language);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, user, loading: authLoading } = useAuth();
  const t = paymentWizardTranslations[language] || paymentWizardTranslations.en;
  const globalT = useTranslation();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      const target = `${window.location.pathname}${window.location.search}`;
      navigate(`/login?redirect=${encodeURIComponent(target)}`, { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  // Wizard state
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [planId, setPlanId] = useState<string>(() => normalizeWizardPlanId(searchParams.get("plan")));
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(() =>
    searchParams.get("billing") === "monthly" ? "monthly" : "yearly"
  );
  const [planDetails, setPlanDetails] = useState<any>(() => {
    const initialId = normalizeWizardPlanId(searchParams.get("plan"));
    const initialCycle = searchParams.get("billing") === "monthly" ? "monthly" : "yearly";
    const p = WIZARD_PLANS[initialId];
    return {
      ...p,
      price: initialCycle === "yearly" ? p.yearlyPrice : p.monthlyPrice,
      currency: "ETB",
      period: initialCycle === "yearly" ? "per year" : "per month",
      billingCycle: initialCycle,
    };
  });

  // Method selection: default to telebirr_manual (Chapa and MelaPays are coming soon)
  const [selectedMethod, setSelectedMethod] =
    useState<PaymentMethodType>("telebirr_manual");
  const [selectedChannel, setSelectedChannel] =
    useState<PaymentChannel>("telebirr");

  // Form inputs
  const [customerEmail, setCustomerEmail] = useState<string>(
    user?.email || "customer@hustlex.com"
  );
  const [customerPhone, setCustomerPhone] = useState<string>(
    user?.profile?.phoneNumber || "0912345678"
  );
  const [cardNumber, setCardNumber] = useState<string>("4242 •••• •••• 4242");
  const [cardExpiry, setCardExpiry] = useState<string>("12/28");
  const [cardCvv, setCardCvv] = useState<string>("123");

  // Keep customerEmail synced if user loads
  useEffect(() => {
    if (user?.email) {
      setCustomerEmail(user.email);
    }
    if (user?.profile?.phoneNumber) {
      setCustomerPhone(user.profile.phoneNumber);
    }
  }, [user]);

  // Chapa state
  const [isProcessingChapa, setIsProcessingChapa] = useState<boolean>(false);
  const [showChapaModal, setShowChapaModal] = useState<boolean>(false);
  const [chapaCheckoutUrl, setChapaCheckoutUrl] = useState<string | null>(null);
  const [chapaSuccessData, setChapaSuccessData] = useState<any>(null);

  // MelaPays state
  const [isProcessingMelapay, setIsProcessingMelapay] = useState<boolean>(false);
  const [showMelapayModal, setShowMelapayModal] = useState<boolean>(false);
  const [activeTxRef, setActiveTxRef] = useState<string>("");
  const [melapaySuccessData, setMelapaySuccessData] = useState<any>(null);

  // Manual Telebirr receipt upload state
  const [copiedMerchantPhone, setCopiedMerchantPhone] = useState<boolean>(false);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const plan = normalizeWizardPlanId(searchParams.get("plan"));
    const cycle: BillingCycle = searchParams.get("billing") === "monthly" ? "monthly" : "yearly";
    setPlanId(plan);
    setBillingCycle(cycle);
  }, [searchParams]);

  useEffect(() => {
    const localPlan = WIZARD_PLANS[planId] || WIZARD_PLANS.starter;
    setPlanDetails({
      ...localPlan,
      price: billingCycle === "yearly" ? localPlan.yearlyPrice : localPlan.monthlyPrice,
      currency: "ETB",
      period: billingCycle === "yearly" ? "per year" : "per month",
      billingCycle,
    });

    const fetchPlanDetails = async () => {
      try {
        const { getBackendUrlSync } = await import("../utils/portDetector");
        const baseUrl = getBackendUrlSync();
        const response = await fetch(`${baseUrl}/api/pricing/plans/${planId}?billing=${billingCycle}`);
        const data = await response.json();
        if (data?.plan) {
          setPlanDetails(data.plan);
        }
      } catch (error) {
        console.error("Error fetching plan details:", error);
      }
    };
    fetchPlanDetails();
  }, [planId, billingCycle]);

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
      await apiService.subscribeToPlan(planId, "telebirr", receiptUrl, billingCycle);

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
    } else if (selectedChannel === "awash") {
      setCustomerPhone("0933445566");
    } else {
      setCustomerPhone("0911223344");
    }
    setErrorMessage("");
  };

  // Chapa payment initiation
  const handleStartChapaPayment = async () => {
    setErrorMessage("");

    // Validate phone number for mobile money channels
    if (selectedChannel !== "card") {
      const cleaned = customerPhone.replace(/\s+/g, "");
      if (!/^(09|07|\+2519|\+2517)\d{8}$/.test(cleaned)) {
        setErrorMessage("Please enter a valid Ethiopian phone number (e.g., 0911223344)");
        return;
      }
    }

    setIsProcessingChapa(true);
    try {
      const initRes = await apiService.initializeChapaPayment(
        planId,
        selectedChannel,
        customerPhone,
        customerEmail || user?.email || "customer@hustlex.com",
        billingCycle
      );

      if (initRes.success && initRes.transactionRef) {
        setActiveTxRef(initRes.transactionRef);
        if (initRes.checkoutUrl) {
          setChapaCheckoutUrl(initRes.checkoutUrl);
        }
        setShowChapaModal(true);
      } else {
        throw new Error(initRes.message || "Could not initialize Chapa session");
      }
    } catch (error: any) {
      console.error("Chapa init error:", error);
      setErrorMessage(
        error.response?.data?.message ||
        error.message ||
        "Could not initialize Chapa checkout. Please try again."
      );
    } finally {
      setIsProcessingChapa(false);
    }
  };

  // Chapa complete / verify payment
  const handleAuthorizeChapaTestPayment = async () => {
    setIsProcessingChapa(true);
    setErrorMessage("");

    try {
      const verifyRes = await apiService.verifyChapaPayment(
        activeTxRef,
        planId,
        selectedChannel,
        billingCycle
      );

      if (verifyRes.success) {
        setChapaSuccessData({
          transactionRef: activeTxRef,
          planName: planDetails?.name || "HustleX Plan",
          amount: planDetails?.price || 0,
          currency: planDetails?.currency || "ETB",
          channel: selectedChannel,
          paidAt: new Date(),
        });
        setShowChapaModal(false);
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
      console.error("Chapa verification error:", error);
      setErrorMessage(
        error.response?.data?.message ||
        error.message ||
        "Payment verification failed. Please try again."
      );
    } finally {
      setIsProcessingChapa(false);
    }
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
        customerPhone,
        customerEmail || user?.email || "customer@hustlex.com",
        billingCycle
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
        selectedChannel,
        billingCycle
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

  return (
    <div className={`min-h-screen ${darkMode ? "bg-gray-950 text-white" : "bg-gray-50 text-gray-900"}`}>
      {/* Top Navigation Bar */}
      <div
        className={`h-14 flex items-center justify-between px-6 border-b transition-colors ${darkMode ? "bg-gray-900 border-gray-800" : "bg-white border-gray-200 shadow-xs"
          }`}
      >
        <button
          onClick={() => navigate("/pricing")}
          className={`flex items-center gap-2 text-sm font-medium transition-colors cursor-pointer ${darkMode ? "text-gray-300 hover:text-white" : "text-gray-600 hover:text-gray-900"
            }`}
        >
          <FaArrowLeft />
          <span>{t.backToPricing}</span>
        </button>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <FaGlobe className={darkMode ? "text-gray-400" : "text-gray-500"} />
            <select
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value as Language)}
              className={`text-xs rounded-md px-2.5 py-1 outline-none cursor-pointer border transition-colors ${darkMode
                ? "bg-gray-800 text-gray-200 border-gray-700 focus:border-cyan-500"
                : "bg-gray-50 text-gray-800 border-gray-300 focus:border-cyan-500"
                }`}
            >
              <option value="en">English</option>
              <option value="am">አማርኛ</option>
              <option value="ti">ትግርኛ</option>
              <option value="om">Afan Oromo</option>
            </select>
          </div>
          <FloatingDarkModeToggle />
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {authLoading || !isAuthenticated ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-sm">
            <FaSpinner className="animate-spin text-2xl text-cyan-500" />
            <span className={darkMode ? "text-gray-300" : "text-gray-600"}>
              Redirecting to sign in...
            </span>
          </div>
        ) : (
          <>

            {/* Header Title */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-extrabold tracking-tight mb-2">
                {t.completeSubscription}
              </h1>
              <p className="text-sm text-gray-500">
                {t.subtitle}
              </p>
            </div>

            {/* Progress Step Bar */}
            <div className="mb-8 max-w-md mx-auto">
              <div className="flex items-center justify-between">
                {[
                  { number: 1, label: t.step1 },
                  { number: 2, label: t.step2 },
                ].map((step, idx, arr) => (
                  <React.Fragment key={step.number}>
                    <div className="flex flex-col items-center flex-1">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all shadow-sm ${currentStep > step.number
                          ? "bg-emerald-500 text-white"
                          : currentStep === step.number
                            ? "bg-cyan-600 text-white ring-4 ring-cyan-500/20"
                            : darkMode
                              ? "bg-gray-800 text-gray-400"
                              : "bg-gray-200 text-gray-600"
                          }`}
                      >
                        {currentStep > step.number ? <FaCheck /> : step.number}
                      </div>
                      <span
                        className={`text-xs mt-2 font-medium ${currentStep === step.number
                          ? darkMode
                            ? "text-cyan-400 font-semibold"
                            : "text-cyan-600 font-semibold"
                          : darkMode
                            ? "text-gray-400"
                            : "text-gray-500"
                          }`}
                      >
                        {step.label}
                      </span>
                    </div>
                    {idx < arr.length - 1 && (
                      <div
                        className={`flex-1 h-0.5 mx-3 transition-colors ${currentStep > step.number
                          ? "bg-emerald-500"
                          : darkMode
                            ? "bg-gray-800"
                            : "bg-gray-200"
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
                    className={`p-5 rounded-2xl border transition-all space-y-4 ${darkMode
                      ? "bg-gray-900 border-gray-800 text-gray-100"
                      : "bg-white border-gray-200 shadow-sm text-gray-900"
                      }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-2">
                        {Object.values(WIZARD_PLANS).map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setPlanId(p.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${planId === p.id
                              ? "bg-cyan-700 text-white border-cyan-600"
                              : darkMode
                                ? "border-gray-700 text-gray-200 hover:bg-gray-800"
                                : "border-slate-300 text-slate-800 hover:bg-slate-100"
                              }`}
                          >
                            {t.planNames[p.id as "starter" | "business" | "enterprise"] || p.name} ({t.jobsShort(p.jobs)})
                          </button>
                        ))}
                      </div>
                      <div
                        className={`inline-flex rounded-lg border p-0.5 ${darkMode
                          ? "border-gray-700 bg-gray-800/70"
                          : "border-slate-300 bg-slate-100"
                          }`}
                      >
                        <button
                          type="button"
                          onClick={() => setBillingCycle("monthly")}
                          className={`px-3 py-1 rounded-md text-xs font-semibold ${billingCycle === "monthly"
                            ? "bg-cyan-700 text-white"
                            : darkMode
                              ? "text-gray-200"
                              : "text-slate-800"
                            }`}
                        >
                          {t.monthlyLabel}
                        </button>
                        <button
                          type="button"
                          onClick={() => setBillingCycle("yearly")}
                          className={`px-3 py-1 rounded-md text-xs font-semibold ${billingCycle === "yearly"
                            ? "bg-cyan-700 text-white"
                            : darkMode
                              ? "text-gray-200"
                              : "text-slate-800"
                            }`}
                        >
                          {t.yearlyDiscountLabel}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? "text-cyan-300" : "text-cyan-700"
                              }`}
                          >
                            {t.selectedPlan}
                          </span>
                          <span
                            className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${darkMode
                              ? "bg-cyan-950 text-cyan-200 border-cyan-500/60"
                              : "bg-cyan-100 text-cyan-900 border-cyan-400"
                              }`}
                          >
                            {billingCycle === "yearly" ? t.yearlyBadge : t.perMonth}
                          </span>
                        </div>
                        <h2
                          className={`text-2xl font-bold mt-1 ${darkMode ? "text-white" : "text-gray-900"
                            }`}
                        >
                          {t.planNames[planDetails.id as "starter" | "business" | "enterprise"] || planDetails.name}
                        </h2>
                        <p
                          className={`text-xs mt-0.5 ${darkMode ? "text-gray-400" : "text-gray-500"
                            }`}
                        >
                          {t.planDesc(planDetails.jobs || WIZARD_PLANS[planId]?.jobs || 10)}
                        </p>
                      </div>
                      <div className="text-left sm:text-right">
                        <div
                          className={`text-3xl font-black ${darkMode ? "text-cyan-400" : "text-cyan-600"
                            }`}
                        >
                          {Number(planDetails.price || 0).toLocaleString()}{" "}
                          {planDetails.currency === "ETB" ? t.currencyLabel : planDetails.currency}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Payment Method Selector Cards */}
                <div>
                  <label
                    className={`block text-sm font-semibold mb-3 ${darkMode ? "text-gray-200" : "text-gray-800"
                      }`}
                  >
                    {t.choosePaymentMethod}
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Method 1: Chapa Gateway (Coming Soon - Unclickable) */}
                    <div
                      className={`relative p-5 rounded-2xl border-2 transition-all opacity-65 cursor-not-allowed select-none ${darkMode
                        ? "border-gray-800 bg-gray-900/40"
                        : "border-gray-200 bg-gray-50/80"
                        }`}
                      title="Chapa Gateway is coming soon"
                    >
                      <div className="absolute top-3 right-3 flex items-center gap-1.5">
                        <span
                          className={`border text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-sm ${darkMode
                            ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
                            : "bg-purple-50 text-purple-700 border-purple-300"
                            }`}
                        >
                          <FaClock className="text-[9px]" /> {t.comingSoon || "Coming Soon"}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 mb-2 pt-2">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-green-600 flex items-center justify-center text-white font-black text-xl shadow-sm overflow-hidden p-1 opacity-70">
                          <img
                            src="/logos/chapa.svg"
                            alt="Chapa"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div>
                          <h3
                            className={`font-bold text-base ${darkMode ? "text-gray-300" : "text-gray-700"
                              }`}
                          >
                            {t.chapaGateway}
                          </h3>
                          <p
                            className={`text-xs ${darkMode ? "text-gray-400" : "text-gray-500"
                              }`}
                          >
                            {t.chapaChannels}
                          </p>
                        </div>
                      </div>

                      <p
                        className={`text-xs mt-2 ${darkMode ? "text-gray-400" : "text-gray-500"
                          }`}
                      >
                        {t.chapaDesc}
                      </p>

                      <div className="mt-3 flex items-center gap-2 opacity-50">
                        <img
                          src="/logos/telebirr.jpg"
                          alt="Telebirr"
                          className={`w-6 h-6 rounded object-contain border bg-white ${darkMode ? "border-gray-700" : "border-gray-200"
                            }`}
                        />
                        <img
                          src="/logos/cbe.png"
                          alt="CBE"
                          className={`w-6 h-6 rounded object-contain border bg-white ${darkMode ? "border-gray-700" : "border-gray-200"
                            }`}
                        />
                        <img
                          src="/logos/Awash.png"
                          alt="Awash"
                          className={`w-6 h-6 rounded object-contain border bg-white ${darkMode ? "border-gray-700" : "border-gray-200"
                            }`}
                        />
                        <div
                          className={`w-6 h-6 rounded border flex items-center justify-center text-[10px] font-bold ${darkMode
                            ? "bg-gray-800 border-gray-700 text-gray-300"
                            : "bg-gray-100 border-gray-200 text-gray-600"
                            }`}
                        >
                          💳
                        </div>
                      </div>
                    </div>

                    {/* Method 2: MelaPays (Coming Soon - Unclickable) */}
                    <div
                      className={`relative p-5 rounded-2xl border-2 transition-all opacity-65 cursor-not-allowed select-none ${darkMode
                        ? "border-gray-800 bg-gray-900/40"
                        : "border-gray-200 bg-gray-50/80"
                        }`}
                      title="MelaPays Gateway is coming soon"
                    >
                      <div className="absolute top-3 right-3 flex items-center gap-1.5">
                        <span
                          className={`border text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-sm ${darkMode
                            ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
                            : "bg-purple-50 text-purple-700 border-purple-300"
                            }`}
                        >
                          <FaClock className="text-[9px]" /> {t.comingSoon || "Coming Soon"}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 mb-2 pt-2">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-sm opacity-70">
                          M
                        </div>
                        <div>
                          <h3
                            className={`font-bold text-base ${darkMode ? "text-gray-300" : "text-gray-700"
                              }`}
                          >
                            {t.melapaysGateway}
                          </h3>
                          <p
                            className={`text-xs ${darkMode ? "text-gray-400" : "text-gray-500"
                              }`}
                          >
                            {t.melapaysChannels}
                          </p>
                        </div>
                      </div>

                      <p
                        className={`text-xs mt-2 ${darkMode ? "text-gray-400" : "text-gray-500"
                          }`}
                      >
                        {t.melapaysDesc}
                      </p>

                      <div className="mt-3 flex items-center gap-2 opacity-50">
                        <img
                          src="/logos/telebirr.jpg"
                          alt="Telebirr"
                          className={`w-6 h-6 rounded object-contain border bg-white ${darkMode ? "border-gray-700" : "border-gray-200"
                            }`}
                        />
                        <img
                          src="/logos/cbe.png"
                          alt="CBE"
                          className={`w-6 h-6 rounded object-contain border bg-white ${darkMode ? "border-gray-700" : "border-gray-200"
                            }`}
                        />
                        <div
                          className={`w-6 h-6 rounded border flex items-center justify-center text-[10px] font-bold ${darkMode
                            ? "bg-gray-800 border-gray-700 text-gray-300"
                            : "bg-gray-100 border-gray-200 text-gray-600"
                            }`}
                        >
                          💳
                        </div>
                      </div>
                    </div>

                    {/* Method 3: Manual Telebirr Transfer */}
                    <div
                      onClick={() => {
                        setSelectedMethod("telebirr_manual");
                        setErrorMessage("");
                      }}
                      className={`relative p-5 rounded-2xl border-2 cursor-pointer transition-all ${selectedMethod === "telebirr_manual"
                        ? darkMode
                          ? "border-cyan-500 ring-4 ring-cyan-500/25 bg-cyan-950/25 shadow-lg shadow-cyan-500/10"
                          : "border-cyan-500 ring-4 ring-cyan-500/20 bg-cyan-50/70 shadow-lg shadow-cyan-500/10"
                        : darkMode
                          ? "border-gray-800 hover:border-gray-700 bg-gray-900"
                          : "border-gray-200 hover:border-gray-300 bg-white"
                        }`}
                    >
                      {/* Active selection checkmark */}
                      {selectedMethod === "telebirr_manual" && (
                        <div className="absolute top-3 left-3 w-5 h-5 rounded-full bg-cyan-500 text-white flex items-center justify-center text-[10px] shadow-sm">
                          <FaCheck />
                        </div>
                      )}

                      <div className="flex items-center gap-3 mb-2 pt-2">
                        <img
                          src="/logos/telebirr.jpg"
                          alt="Telebirr"
                          className={`w-10 h-10 rounded-xl object-contain border bg-white shadow-sm ${darkMode ? "border-gray-700" : "border-gray-200"
                            }`}
                        />
                        <div>
                          <h3
                            className={`font-bold text-base ${selectedMethod === "telebirr_manual"
                              ? darkMode
                                ? "text-cyan-300 font-extrabold"
                                : "text-cyan-900 font-extrabold"
                              : darkMode
                                ? "text-white"
                                : "text-gray-900"
                              }`}
                          >
                            {t.manualTelebirr}
                          </h3>
                          <p
                            className={`text-xs ${darkMode ? "text-gray-400" : "text-gray-500"
                              }`}
                          >
                            {t.uploadReceipt}
                          </p>
                        </div>
                      </div>

                      <p
                        className={`text-xs mt-2 ${darkMode ? "text-gray-300" : "text-gray-600"
                          }`}
                      >
                        {t.manualTelebirrDesc}
                      </p>

                      <div
                        className={`mt-3 text-[11px] flex items-center gap-1.5 ${darkMode ? "text-gray-400" : "text-gray-500"
                          }`}
                      >
                        <FaInfoCircle className="text-gray-400" />
                        <span>{t.verifiedIn24Hours}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* TAB CONTENT: CHAPA GATEWAY (Instant) */}
                {selectedMethod === "chapa" && (
                  <div
                    className={`p-6 rounded-2xl border ${darkMode
                      ? "bg-gray-900 border-gray-800 text-white"
                      : "bg-white border-gray-200 shadow-sm text-gray-900"
                      }`}
                  >
                    {/* Test Mode Notification Banner */}
                    <div
                      className={`mb-6 p-4 rounded-xl border text-xs ${darkMode
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                        : "bg-emerald-50 border-emerald-300 text-emerald-800"
                        }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <FaFlask className="text-base text-emerald-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="font-bold">{t.testModeActiveChapa}</p>
                            <p
                              className={`mt-0.5 ${darkMode ? "text-emerald-400/90" : "text-emerald-700/90"
                                }`}
                            >
                              {t.testModeKeyNotice}
                              <code
                                className={`ml-1 px-1.5 py-0.5 rounded font-mono text-[11px] font-semibold ${darkMode ? "bg-emerald-500/20 text-emerald-200" : "bg-emerald-100 text-emerald-900"
                                  }`}
                              >
                                {TEST_CHAPA_PUBLIC_KEY}
                              </code>
                            </p>
                            <p
                              className={`mt-1 text-[11px] ${darkMode ? "text-emerald-400/70" : "text-emerald-600/80"
                                }`}
                            >
                              {t.testModeNoRealMoney}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleFillTestData}
                          className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${darkMode
                            ? "bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200"
                            : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                            }`}
                        >
                          {t.fillTestData}
                        </button>
                      </div>
                    </div>

                    {/* Sub-channel selection (Telebirr, CBE Birr, Awash Birr, Card) */}
                    <div className="mb-6">
                      <label
                        className={`block text-xs font-bold uppercase tracking-wider mb-2.5 ${darkMode ? "text-gray-300" : "text-gray-700"
                          }`}
                      >
                        {t.selectChannel}
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {/* Telebirr Channel */}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedChannel("telebirr");
                            setErrorMessage("");
                          }}
                          className={`p-3.5 rounded-xl border-2 flex flex-col items-center gap-1.5 transition-all text-xs cursor-pointer ${selectedChannel === "telebirr"
                            ? darkMode
                              ? "border-cyan-500 ring-4 ring-cyan-500/25 bg-cyan-950/40 text-cyan-300 font-bold shadow-md shadow-cyan-500/15"
                              : "border-cyan-500 ring-4 ring-cyan-500/20 bg-cyan-50 text-cyan-800 font-bold shadow-md shadow-cyan-500/15"
                            : darkMode
                              ? "border-gray-700/60 hover:border-gray-600 bg-gray-800/60 text-gray-300"
                              : "border-gray-200 hover:border-gray-300 bg-gray-50 text-gray-700"
                            }`}
                        >
                          <img
                            src="/logos/telebirr.jpg"
                            alt="Telebirr"
                            className="w-7 h-7 rounded object-contain bg-white shadow-sm"
                          />
                          <span
                            className={
                              selectedChannel === "telebirr"
                                ? darkMode
                                  ? "text-cyan-300 font-bold"
                                  : "text-cyan-800 font-bold"
                                : darkMode
                                  ? "text-gray-300"
                                  : "text-gray-700"
                            }
                          >
                            {t.telebirr}
                          </span>
                        </button>

                        {/* CBE Birr Channel */}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedChannel("cbebirr");
                            setErrorMessage("");
                          }}
                          className={`p-3.5 rounded-xl border-2 flex flex-col items-center gap-1.5 transition-all text-xs cursor-pointer ${selectedChannel === "cbebirr"
                            ? darkMode
                              ? "border-cyan-500 ring-4 ring-cyan-500/25 bg-cyan-950/40 text-cyan-300 font-bold shadow-md shadow-cyan-500/15"
                              : "border-cyan-500 ring-4 ring-cyan-500/20 bg-cyan-50 text-cyan-800 font-bold shadow-md shadow-cyan-500/15"
                            : darkMode
                              ? "border-gray-700/60 hover:border-gray-600 bg-gray-800/60 text-gray-300"
                              : "border-gray-200 hover:border-gray-300 bg-gray-50 text-gray-700"
                            }`}
                        >
                          <img
                            src="/logos/cbe.png"
                            alt="CBE Birr"
                            className="w-7 h-7 rounded object-contain bg-white shadow-sm"
                          />
                          <span
                            className={
                              selectedChannel === "cbebirr"
                                ? darkMode
                                  ? "text-cyan-300 font-bold"
                                  : "text-cyan-800 font-bold"
                                : darkMode
                                  ? "text-gray-300"
                                  : "text-gray-700"
                            }
                          >
                            {t.cbebirr}
                          </span>
                        </button>

                        {/* Awash Birr Channel */}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedChannel("awash");
                            setErrorMessage("");
                          }}
                          className={`p-3.5 rounded-xl border-2 flex flex-col items-center gap-1.5 transition-all text-xs cursor-pointer ${selectedChannel === "awash"
                            ? darkMode
                              ? "border-cyan-500 ring-4 ring-cyan-500/25 bg-cyan-950/40 text-cyan-300 font-bold shadow-md shadow-cyan-500/15"
                              : "border-cyan-500 ring-4 ring-cyan-500/20 bg-cyan-50 text-cyan-800 font-bold shadow-md shadow-cyan-500/15"
                            : darkMode
                              ? "border-gray-700/60 hover:border-gray-600 bg-gray-800/60 text-gray-300"
                              : "border-gray-200 hover:border-gray-300 bg-gray-50 text-gray-700"
                            }`}
                        >
                          <img
                            src="/logos/Awash.png"
                            alt="Awash Birr"
                            className="w-7 h-7 rounded object-contain bg-white shadow-sm"
                          />
                          <span
                            className={
                              selectedChannel === "awash"
                                ? darkMode
                                  ? "text-cyan-300 font-bold"
                                  : "text-cyan-800 font-bold"
                                : darkMode
                                  ? "text-gray-300"
                                  : "text-gray-700"
                            }
                          >
                            {t.awashbirr}
                          </span>
                        </button>

                        {/* Card Channel */}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedChannel("card");
                            setErrorMessage("");
                          }}
                          className={`p-3.5 rounded-xl border-2 flex flex-col items-center gap-1.5 transition-all text-xs cursor-pointer ${selectedChannel === "card"
                            ? darkMode
                              ? "border-cyan-500 ring-4 ring-cyan-500/25 bg-cyan-950/40 text-cyan-300 font-bold shadow-md shadow-cyan-500/15"
                              : "border-cyan-500 ring-4 ring-cyan-500/20 bg-cyan-50 text-cyan-800 font-bold shadow-md shadow-cyan-500/15"
                            : darkMode
                              ? "border-gray-700/60 hover:border-gray-600 bg-gray-800/60 text-gray-300"
                              : "border-gray-200 hover:border-gray-300 bg-gray-50 text-gray-700"
                            }`}
                        >
                          <FaCreditCard className="text-2xl text-cyan-500" />
                          <span
                            className={
                              selectedChannel === "card"
                                ? darkMode
                                  ? "text-cyan-300 font-bold"
                                  : "text-cyan-800 font-bold"
                                : darkMode
                                  ? "text-gray-300"
                                  : "text-gray-700"
                            }
                          >
                            {t.bankCard}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Channel-specific input fields */}
                    <div className="space-y-4 mb-6">
                      {selectedChannel !== "card" ? (
                        <div>
                          <label
                            className={`block text-xs font-semibold mb-1.5 ${darkMode ? "text-gray-200" : "text-gray-800"
                              }`}
                          >
                            {selectedChannel === "telebirr"
                              ? t.telebirrMobileNumber
                              : selectedChannel === "awash"
                                ? t.awashBirrNumber
                                : t.cbeBirrNumber}
                          </label>
                          <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                              <FaMobileAlt />
                            </span>
                            <input
                              type="text"
                              value={customerPhone}
                              onChange={(e) => setCustomerPhone(e.target.value)}
                              placeholder="0911223344"
                              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border-2 text-sm outline-none transition-all ${darkMode
                                ? "bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-cyan-500"
                                : "bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-cyan-500"
                                }`}
                            />
                          </div>
                          <p
                            className={`text-[11px] mt-1 ${darkMode ? "text-gray-400" : "text-gray-500"
                              }`}
                          >
                            {t.phoneHelperTestMode}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div>
                            <label
                              className={`block text-xs font-semibold mb-1.5 ${darkMode ? "text-gray-200" : "text-gray-800"
                                }`}
                            >
                              {t.cardNumber}
                            </label>
                            <div className="relative">
                              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                                <FaCreditCard />
                              </span>
                              <input
                                type="text"
                                value={cardNumber}
                                onChange={(e) => setCardNumber(e.target.value)}
                                placeholder="4242 4242 4242 4242"
                                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border-2 text-sm outline-none transition-all ${darkMode
                                  ? "bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-cyan-500"
                                  : "bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-cyan-500"
                                  }`}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label
                                className={`block text-xs font-semibold mb-1.5 ${darkMode ? "text-gray-200" : "text-gray-800"
                                  }`}
                              >
                                {t.cardExpiration}
                              </label>
                              <input
                                type="text"
                                value={cardExpiry}
                                onChange={(e) => setCardExpiry(e.target.value)}
                                placeholder="12/28"
                                className={`w-full px-4 py-2.5 rounded-xl border-2 text-sm outline-none transition-all ${darkMode
                                  ? "bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-cyan-500"
                                  : "bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-cyan-500"
                                  }`}
                              />
                            </div>

                            <div>
                              <label
                                className={`block text-xs font-semibold mb-1.5 ${darkMode ? "text-gray-200" : "text-gray-800"
                                  }`}
                              >
                                {t.cvv}
                              </label>
                              <input
                                type="text"
                                value={cardCvv}
                                onChange={(e) => setCardCvv(e.target.value)}
                                placeholder="123"
                                className={`w-full px-4 py-2.5 rounded-xl border-2 text-sm outline-none transition-all ${darkMode
                                  ? "bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-cyan-500"
                                  : "bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-cyan-500"
                                  }`}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Error Banner */}
                    {errorMessage && (
                      <div
                        className={`mb-4 p-3.5 border rounded-xl text-xs font-medium ${darkMode
                          ? "bg-red-500/10 border-red-500/30 text-red-400"
                          : "bg-red-50 border-red-300 text-red-700"
                          }`}
                      >
                        {errorMessage}
                      </div>
                    )}

                    {/* CTA Pay Button */}
                    <button
                      type="button"
                      onClick={handleStartChapaPayment}
                      disabled={isProcessingChapa}
                      className="w-full py-4 px-6 rounded-xl font-black text-white text-base bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 shadow-xl shadow-cyan-600/30 transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed border border-cyan-400/30"
                    >
                      {isProcessingChapa ? (
                        <>
                          <FaSpinner className="animate-spin text-base" />
                          Connecting to Chapa Gateway...
                        </>
                      ) : (
                        <>
                          <FaLock className="text-sm" />
                          {typeof t.payWithChapa === "function"
                            ? t.payWithChapa(
                              planDetails
                                ? `${planDetails.price.toLocaleString()} ${planDetails.currency}`
                                : "1,500 ETB"
                            )
                            : `Pay ${planDetails
                              ? `${planDetails.price.toLocaleString()} ${planDetails.currency}`
                              : "1,500 ETB"
                            } with Chapa`}
                        </>
                      )}
                    </button>

                    <div
                      className={`mt-3 flex items-center justify-center gap-2 text-[11px] text-center ${darkMode ? "text-gray-400" : "text-gray-500"
                        }`}
                    >
                      <FaShieldAlt className="text-emerald-500" />
                      <span>{t.securedByChapa}</span>
                    </div>
                  </div>
                )}

                {/* TAB CONTENT: MELAPAYS GATEWAY (Instant) */}
                {selectedMethod === "melapays" && (
                  <div
                    className={`p-6 rounded-2xl border ${darkMode
                      ? "bg-gray-900 border-gray-800 text-white"
                      : "bg-white border-gray-200 shadow-sm text-gray-900"
                      }`}
                  >
                    {/* Test Mode Notification Banner */}
                    <div
                      className={`mb-6 p-4 rounded-xl border text-xs ${darkMode
                        ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                        : "bg-amber-50 border-amber-300 text-amber-800"
                        }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <FaFlask className="text-base text-amber-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="font-bold">{t.testModeActive}</p>
                            <p
                              className={`mt-0.5 ${darkMode ? "text-amber-400/90" : "text-amber-700/90"
                                }`}
                            >
                              {t.testModeKeyNotice}
                              <code
                                className={`ml-1 px-1.5 py-0.5 rounded font-mono text-[11px] font-semibold ${darkMode ? "bg-amber-500/20 text-amber-200" : "bg-amber-100 text-amber-900"
                                  }`}
                              >
                                {TEST_MELAPAYS_PUBLIC_KEY}
                              </code>
                            </p>
                            <p
                              className={`mt-1 text-[11px] ${darkMode ? "text-amber-400/70" : "text-amber-600/80"
                                }`}
                            >
                              {t.testModeNoRealMoney}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleFillTestData}
                          className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${darkMode
                            ? "bg-amber-500/20 hover:bg-amber-500/30 text-amber-200"
                            : "bg-amber-600 hover:bg-amber-700 text-white shadow-sm"
                            }`}
                        >
                          {t.fillTestData}
                        </button>
                      </div>
                    </div>

                    {/* Sub-channel selection (Telebirr, CBE Birr, Card) */}
                    <div className="mb-6">
                      <label
                        className={`block text-xs font-bold uppercase tracking-wider mb-2.5 ${darkMode ? "text-gray-300" : "text-gray-700"
                          }`}
                      >
                        {t.selectChannel}
                      </label>
                      <div className="grid grid-cols-3 gap-2.5">
                        {/* Telebirr Channel */}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedChannel("telebirr");
                            setErrorMessage("");
                          }}
                          className={`p-3.5 rounded-xl border-2 flex flex-col items-center gap-1.5 transition-all text-xs cursor-pointer ${selectedChannel === "telebirr"
                            ? darkMode
                              ? "border-cyan-500 ring-4 ring-cyan-500/25 bg-cyan-950/40 text-cyan-300 font-bold shadow-md shadow-cyan-500/15"
                              : "border-cyan-500 ring-4 ring-cyan-500/20 bg-cyan-50 text-cyan-800 font-bold shadow-md shadow-cyan-500/15"
                            : darkMode
                              ? "border-gray-700/60 hover:border-gray-600 bg-gray-800/60 text-gray-300"
                              : "border-gray-200 hover:border-gray-300 bg-gray-50 text-gray-700"
                            }`}
                        >
                          <img
                            src="/logos/telebirr.jpg"
                            alt="Telebirr"
                            className="w-7 h-7 rounded object-contain bg-white shadow-sm"
                          />
                          <span
                            className={
                              selectedChannel === "telebirr"
                                ? darkMode
                                  ? "text-cyan-300 font-bold"
                                  : "text-cyan-800 font-bold"
                                : darkMode
                                  ? "text-gray-300"
                                  : "text-gray-700"
                            }
                          >
                            {t.telebirr}
                          </span>
                        </button>

                        {/* CBE Birr Channel */}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedChannel("cbebirr");
                            setErrorMessage("");
                          }}
                          className={`p-3.5 rounded-xl border-2 flex flex-col items-center gap-1.5 transition-all text-xs cursor-pointer ${selectedChannel === "cbebirr"
                            ? darkMode
                              ? "border-cyan-500 ring-4 ring-cyan-500/25 bg-cyan-950/40 text-cyan-300 font-bold shadow-md shadow-cyan-500/15"
                              : "border-cyan-500 ring-4 ring-cyan-500/20 bg-cyan-50 text-cyan-800 font-bold shadow-md shadow-cyan-500/15"
                            : darkMode
                              ? "border-gray-700/60 hover:border-gray-600 bg-gray-800/60 text-gray-300"
                              : "border-gray-200 hover:border-gray-300 bg-gray-50 text-gray-700"
                            }`}
                        >
                          <img
                            src="/logos/cbe.png"
                            alt="CBE Birr"
                            className="w-7 h-7 rounded object-contain bg-white shadow-sm"
                          />
                          <span
                            className={
                              selectedChannel === "cbebirr"
                                ? darkMode
                                  ? "text-cyan-300 font-bold"
                                  : "text-cyan-800 font-bold"
                                : darkMode
                                  ? "text-gray-300"
                                  : "text-gray-700"
                            }
                          >
                            {t.cbebirr}
                          </span>
                        </button>

                        {/* Card Channel */}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedChannel("card");
                            setErrorMessage("");
                          }}
                          className={`p-3.5 rounded-xl border-2 flex flex-col items-center gap-1.5 transition-all text-xs cursor-pointer ${selectedChannel === "card"
                            ? darkMode
                              ? "border-cyan-500 ring-4 ring-cyan-500/25 bg-cyan-950/40 text-cyan-300 font-bold shadow-md shadow-cyan-500/15"
                              : "border-cyan-500 ring-4 ring-cyan-500/20 bg-cyan-50 text-cyan-800 font-bold shadow-md shadow-cyan-500/15"
                            : darkMode
                              ? "border-gray-700/60 hover:border-gray-600 bg-gray-800/60 text-gray-300"
                              : "border-gray-200 hover:border-gray-300 bg-gray-50 text-gray-700"
                            }`}
                        >
                          <FaCreditCard className="text-2xl text-cyan-500" />
                          <span
                            className={
                              selectedChannel === "card"
                                ? darkMode
                                  ? "text-cyan-300 font-bold"
                                  : "text-cyan-800 font-bold"
                                : darkMode
                                  ? "text-gray-300"
                                  : "text-gray-700"
                            }
                          >
                            {t.bankCard}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Channel-specific input fields */}
                    <div className="space-y-4 mb-6">
                      {selectedChannel !== "card" ? (
                        <div>
                          <label
                            className={`block text-xs font-semibold mb-1.5 ${darkMode ? "text-gray-200" : "text-gray-800"
                              }`}
                          >
                            {selectedChannel === "telebirr"
                              ? t.telebirrMobileNumber
                              : t.cbeBirrNumber}
                          </label>
                          <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                              <FaMobileAlt />
                            </span>
                            <input
                              type="text"
                              value={customerPhone}
                              onChange={(e) => setCustomerPhone(e.target.value)}
                              placeholder="0911223344"
                              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border-2 text-sm outline-none transition-all ${darkMode
                                ? "bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-cyan-500"
                                : "bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-cyan-500"
                                }`}
                            />
                          </div>
                          <p
                            className={`text-[11px] mt-1 ${darkMode ? "text-gray-400" : "text-gray-500"
                              }`}
                          >
                            {t.phoneHelperTestMode}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div>
                            <label
                              className={`block text-xs font-semibold mb-1.5 ${darkMode ? "text-gray-200" : "text-gray-800"
                                }`}
                            >
                              {t.cardNumber}
                            </label>
                            <div className="relative">
                              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                                <FaCreditCard />
                              </span>
                              <input
                                type="text"
                                value={cardNumber}
                                onChange={(e) => setCardNumber(e.target.value)}
                                placeholder="4242 4242 4242 4242"
                                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border-2 text-sm outline-none transition-all ${darkMode
                                  ? "bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-cyan-500"
                                  : "bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-cyan-500"
                                  }`}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label
                                className={`block text-xs font-semibold mb-1.5 ${darkMode ? "text-gray-200" : "text-gray-800"
                                  }`}
                              >
                                {t.cardExpiration}
                              </label>
                              <input
                                type="text"
                                value={cardExpiry}
                                onChange={(e) => setCardExpiry(e.target.value)}
                                placeholder="12/28"
                                className={`w-full px-4 py-2.5 rounded-xl border-2 text-sm outline-none transition-all ${darkMode
                                  ? "bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-cyan-500"
                                  : "bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-cyan-500"
                                  }`}
                              />
                            </div>

                            <div>
                              <label
                                className={`block text-xs font-semibold mb-1.5 ${darkMode ? "text-gray-200" : "text-gray-800"
                                  }`}
                              >
                                {t.cvv}
                              </label>
                              <input
                                type="text"
                                value={cardCvv}
                                onChange={(e) => setCardCvv(e.target.value)}
                                placeholder="123"
                                className={`w-full px-4 py-2.5 rounded-xl border-2 text-sm outline-none transition-all ${darkMode
                                  ? "bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-cyan-500"
                                  : "bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-cyan-500"
                                  }`}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Error Banner */}
                    {errorMessage && (
                      <div
                        className={`mb-4 p-3.5 border rounded-xl text-xs font-medium ${darkMode
                          ? "bg-red-500/10 border-red-500/30 text-red-400"
                          : "bg-red-50 border-red-300 text-red-700"
                          }`}
                      >
                        {errorMessage}
                      </div>
                    )}

                    {/* CTA Pay Button */}
                    <button
                      type="button"
                      onClick={handleStartMelapaysPayment}
                      disabled={isProcessingMelapay}
                      className="w-full py-4 px-6 rounded-xl font-black text-white text-base bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 shadow-xl shadow-cyan-600/30 transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed border border-cyan-400/30"
                    >
                      {isProcessingMelapay ? (
                        <>
                          <FaSpinner className="animate-spin text-base" />
                          {t.connectingGateway}
                        </>
                      ) : (
                        <>
                          <FaLock className="text-sm" />
                          {typeof t.payWithMelapays === "function"
                            ? t.payWithMelapays(
                              planDetails
                                ? `${planDetails.price.toLocaleString()} ${planDetails.currency}`
                                : "1,500 ETB"
                            )
                            : `Pay ${planDetails
                              ? `${planDetails.price.toLocaleString()} ${planDetails.currency}`
                              : "1,500 ETB"
                            } with MelaPays`}
                        </>
                      )}
                    </button>

                    <div
                      className={`mt-3 flex items-center justify-center gap-2 text-[11px] text-center ${darkMode ? "text-gray-400" : "text-gray-500"
                        }`}
                    >
                      <FaShieldAlt className="text-emerald-500" />
                      <span>{t.securedBy}</span>
                    </div>
                  </div>
                )}

                {/* TAB CONTENT: MANUAL TELEBIRR RECEIPT UPLOAD */}
                {selectedMethod === "telebirr_manual" && (
                  <div
                    className={`p-6 rounded-2xl border ${darkMode
                      ? "bg-gray-900 border-gray-800 text-white"
                      : "bg-white border-gray-200 shadow-sm text-gray-900"
                      }`}
                  >
                    {/* Official Telebirr Merchant Account Card */}
                    <div
                      className={`p-4 sm:p-5 rounded-2xl border-2 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm ${darkMode
                        ? "bg-gray-800/80 border-cyan-500/40 text-white"
                        : "bg-cyan-50/70 border-cyan-400 text-gray-900"
                        }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-xl bg-white p-1 border border-cyan-500/30 shadow-sm flex items-center justify-center flex-shrink-0">
                          <img
                            src="/logos/telebirr.jpg"
                            alt="Telebirr"
                            className="w-full h-full object-contain rounded-lg"
                          />
                        </div>
                        <div>
                          <p
                            className={`text-xs font-bold uppercase tracking-wider ${darkMode ? "text-cyan-400" : "text-cyan-800"
                              }`}
                          >
                            {t.officialMerchantAccount}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xl sm:text-2xl font-mono font-black tracking-wider text-cyan-500">
                              0942927999
                            </span>
                            <span
                              className={`text-[11px] px-2 py-0.5 rounded-md font-semibold ${darkMode
                                ? "bg-cyan-950 text-cyan-300 border border-cyan-800/50"
                                : "bg-cyan-100 text-cyan-800 border border-cyan-200"
                                }`}
                            >
                              HustleX
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText("0942927999");
                          setCopiedMerchantPhone(true);
                          setTimeout(() => setCopiedMerchantPhone(false), 2000);
                        }}
                        className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-md self-start sm:self-auto ${copiedMerchantPhone
                          ? "bg-emerald-600 text-white shadow-emerald-600/20"
                          : "bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-cyan-600/20 active:scale-95"
                          }`}
                      >
                        {copiedMerchantPhone ? (
                          <>
                            <FaCheck className="text-sm" />
                            <span>{globalT.profilesAndApps?.copiedToClipboard || "Copied to Clipboard!"}</span>
                          </>
                        ) : (
                          <>
                            <FaCopy className="text-sm" />
                            <span>{globalT.profilesAndApps?.copyPhoneNumber || "Copy Phone Number"}</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="mb-6">
                      <h3
                        className={`text-base font-bold mb-2 ${darkMode ? "text-white" : "text-gray-900"
                          }`}
                      >
                        {t.instructionsTitle}
                      </h3>
                      <ol
                        className={`text-xs space-y-2.5 list-decimal list-inside p-4 rounded-xl border ${darkMode
                          ? "bg-gray-800/60 text-gray-200 border-gray-700"
                          : "bg-gray-50 text-gray-700 border-gray-200"
                          }`}
                      >
                        <li>{t.instruction1}</li>
                        <li className="leading-relaxed">
                          <span>
                            {t.instruction2(
                              planDetails
                                ? `${planDetails.price.toLocaleString()} ${planDetails.currency}`
                                : "1,500 ETB"
                            )}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText("0942927999");
                              setCopiedMerchantPhone(true);
                              setTimeout(() => setCopiedMerchantPhone(false), 2000);
                            }}
                            className={`inline-flex items-center gap-1 ml-2 px-2 py-0.5 text-[11px] font-bold rounded cursor-pointer transition-colors ${copiedMerchantPhone
                              ? "bg-emerald-600/20 text-emerald-400"
                              : "bg-cyan-600/20 text-cyan-400 hover:bg-cyan-600/30"
                              }`}
                            title="Click to copy 0942927999"
                          >
                            {copiedMerchantPhone ? (
                              <FaCheck className="text-[10px]" />
                            ) : (
                              <FaCopy className="text-[10px]" />
                            )}
                            <span>{copiedMerchantPhone ? "Copied!" : "Copy"}</span>
                          </button>
                        </li>
                        <li>{t.instruction3}</li>
                        <li>{t.instruction4}</li>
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
                          className={`flex flex-col items-center justify-center w-full h-44 border-2 border-dashed rounded-xl cursor-pointer transition-all ${darkMode
                            ? "border-gray-700 hover:border-cyan-500 bg-gray-800/30"
                            : "border-gray-300 hover:border-cyan-500 bg-gray-50"
                            }`}
                        >
                          <FaCloudUploadAlt className="text-4xl text-gray-400 mb-2" />
                          <p
                            className={`text-sm font-semibold ${darkMode ? "text-gray-200" : "text-gray-800"
                              }`}
                          >
                            {t.clickToUpload}
                          </p>
                          <p
                            className={`text-xs mt-1 ${darkMode ? "text-gray-400" : "text-gray-500"
                              }`}
                          >
                            {t.uploadFormat}
                          </p>
                        </label>
                      ) : (
                        <div className="relative">
                          <img
                            src={receiptPreview}
                            alt="Receipt preview"
                            className={`w-full h-48 object-contain rounded-xl border ${darkMode ? "bg-gray-800 border-gray-700" : "bg-gray-100 border-gray-200"
                              }`}
                          />
                          <button
                            type="button"
                            onClick={handleRemoveFile}
                            className="absolute top-2 right-2 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-colors shadow-md cursor-pointer"
                          >
                            <FaTimes className="text-xs" />
                          </button>
                          <div className="mt-2 flex items-center gap-2 text-xs text-emerald-600 font-semibold">
                            <FaCheck />
                            <span>{receiptFile?.name}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Error Banner */}
                    {errorMessage && (
                      <div
                        className={`mb-4 p-3.5 border rounded-xl text-xs font-medium ${darkMode
                          ? "bg-red-500/10 border-red-500/30 text-red-400"
                          : "bg-red-50 border-red-300 text-red-700"
                          }`}
                      >
                        {errorMessage}
                      </div>
                    )}

                    {/* Manual Submit Button */}
                    <button
                      type="button"
                      onClick={handleManualReceiptSubmit}
                      disabled={!receiptFile || isUploading}
                      className={`w-full py-4 px-6 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2.5 ${receiptFile && !isUploading
                        ? "bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white cursor-pointer shadow-lg shadow-cyan-600/25"
                        : darkMode
                          ? "bg-gray-800 text-gray-400 border border-gray-700 cursor-not-allowed"
                          : "bg-gray-200 text-gray-500 border border-gray-300 cursor-not-allowed"
                        }`}
                    >
                      {isUploading ? (
                        <>
                          <FaSpinner className="animate-spin text-base" />
                          {t.uploadingReceipt}
                        </>
                      ) : receiptFile ? (
                        <>
                          <FaCheck className="text-sm" />
                          {t.submitReceipt}
                        </>
                      ) : (
                        <>
                          <FaCloudUploadAlt className="text-base" />
                          {t.uploadReceiptAbove}
                        </>
                      )}
                    </button>
                  </div>
                )}
              </motion.div>
            )}

            {/* STEP 2: CONFIRMATION & ACCESS (PAYMENT ACCEPTED SCREEN) */}
            {currentStep === 2 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`p-8 rounded-3xl border text-center shadow-xl ${darkMode
                  ? "bg-gray-900 border-gray-800 text-white"
                  : "bg-white border-gray-200 text-gray-900"
                  }`}
              >
                {selectedMethod === "chapa" ? (
                  // Chapa Instant Success Screen
                  <div>
                    <div className="w-20 h-20 rounded-full bg-emerald-500/15 text-emerald-500 border-2 border-emerald-500/30 flex items-center justify-center mx-auto mb-5 text-4xl shadow-inner">
                      <FaCheckCircle />
                    </div>

                    <div
                      className={`inline-block px-3.5 py-1 border rounded-full text-xs font-bold mb-3 ${darkMode
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                        : "bg-emerald-50 text-emerald-700 border-emerald-300"
                        }`}
                    >
                      {t.instantActivationComplete}
                    </div>

                    <h2
                      className={`text-2xl font-black mb-2 ${darkMode ? "text-white" : "text-gray-900"
                        }`}
                    >
                      {t.paymentConfirmed}
                    </h2>
                    <p
                      className={`text-sm max-w-md mx-auto mb-6 ${darkMode ? "text-gray-300" : "text-gray-600"
                        }`}
                    >
                      Your <strong className={darkMode ? "text-white" : "text-gray-900"}>{planDetails?.name || "Membership"}</strong> has been activated through Chapa in Test Mode. You now have full access to hiring tools!
                    </p>

                    {/* Transaction Receipt Card */}
                    <div
                      className={`max-w-md mx-auto p-5 rounded-2xl border text-left text-xs space-y-3 mb-6 ${darkMode
                        ? "bg-gray-800/80 border-gray-700 shadow-md"
                        : "bg-gray-50 border-gray-200 shadow-sm"
                        }`}
                    >
                      <div
                        className={`flex justify-between py-1.5 border-b ${darkMode ? "border-gray-700" : "border-gray-200"
                          }`}
                      >
                        <span className={darkMode ? "text-gray-400" : "text-gray-600"}>{t.plan}</span>
                        <span
                          className={`font-bold ${darkMode ? "text-white" : "text-gray-900"
                            }`}
                        >
                          {planDetails?.name || "HustleX Membership"}
                        </span>
                      </div>
                      <div
                        className={`flex justify-between py-1.5 border-b ${darkMode ? "border-gray-700" : "border-gray-200"
                          }`}
                      >
                        <span className={darkMode ? "text-gray-400" : "text-gray-600"}>{t.amountPaid}</span>
                        <span
                          className={`font-bold text-sm ${darkMode ? "text-emerald-400" : "text-emerald-600"
                            }`}
                        >
                          {planDetails?.price
                            ? `${planDetails.price.toLocaleString()} ${planDetails.currency}`
                            : "1,500 ETB"}
                        </span>
                      </div>
                      <div
                        className={`flex justify-between py-1.5 border-b ${darkMode ? "border-gray-700" : "border-gray-200"
                          }`}
                      >
                        <span className={darkMode ? "text-gray-400" : "text-gray-600"}>{t.gateway}</span>
                        <span
                          className={`font-semibold ${darkMode ? "text-gray-200" : "text-gray-800"
                            }`}
                        >
                          Chapa (Sandbox Test Mode)
                        </span>
                      </div>
                      <div
                        className={`flex justify-between py-1.5 border-b ${darkMode ? "border-gray-700" : "border-gray-200"
                          }`}
                      >
                        <span className={darkMode ? "text-gray-400" : "text-gray-600"}>{t.channel}</span>
                        <span
                          className={`font-semibold uppercase ${darkMode ? "text-gray-200" : "text-gray-800"
                            }`}
                        >
                          {selectedChannel}
                        </span>
                      </div>
                      <div className="flex justify-between py-1.5 items-center">
                        <span className={darkMode ? "text-gray-400" : "text-gray-600"}>{t.transactionRef}</span>
                        <span
                          className={`font-mono text-[11px] px-2 py-0.5 rounded border ${darkMode
                            ? "text-emerald-300 bg-gray-900 border-gray-700"
                            : "text-emerald-800 bg-emerald-50 border-emerald-300"
                            }`}
                        >
                          {chapaSuccessData?.transactionRef || activeTxRef || "CHAPA_TEST_CONFIRMED"}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => navigate("/dashboard/hiring")}
                        className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-sm rounded-xl shadow-md transition-all cursor-pointer"
                      >
                        {t.goToHiringDashboard}
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate("/post-job")}
                        className={`w-full sm:w-auto px-6 py-3 border font-semibold text-sm rounded-xl transition-all cursor-pointer ${darkMode
                          ? "border-gray-700 text-gray-200 hover:bg-gray-800"
                          : "border-gray-300 text-gray-800 hover:bg-gray-100"
                          }`}
                      >
                        {t.postJobNow}
                      </button>
                    </div>
                  </div>
                ) : selectedMethod === "melapays" ? (
                  // MelaPays Instant Success Screen
                  <div>
                    <div className="w-20 h-20 rounded-full bg-cyan-500/15 text-cyan-500 border-2 border-cyan-500/30 flex items-center justify-center mx-auto mb-5 text-4xl shadow-inner">
                      <FaCheckCircle />
                    </div>

                    <div
                      className={`inline-block px-3.5 py-1 border rounded-full text-xs font-bold mb-3 ${darkMode
                        ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/30"
                        : "bg-cyan-50 text-cyan-700 border-cyan-300"
                        }`}
                    >
                      {t.instantActivationComplete}
                    </div>

                    <h2
                      className={`text-2xl font-black mb-2 ${darkMode ? "text-white" : "text-gray-900"
                        }`}
                    >
                      {t.paymentConfirmed}
                    </h2>
                    <p
                      className={`text-sm max-w-md mx-auto mb-6 ${darkMode ? "text-gray-300" : "text-gray-600"
                        }`}
                    >
                      Your <strong className={darkMode ? "text-white" : "text-gray-900"}>{planDetails?.name || "Membership"}</strong> has been activated through MelaPays in Test Mode. You now have full access to hiring tools!
                    </p>

                    {/* Transaction Receipt Card */}
                    <div
                      className={`max-w-md mx-auto p-5 rounded-2xl border text-left text-xs space-y-3 mb-6 ${darkMode
                        ? "bg-gray-800/80 border-gray-700 shadow-md"
                        : "bg-gray-50 border-gray-200 shadow-sm"
                        }`}
                    >
                      <div
                        className={`flex justify-between py-1.5 border-b ${darkMode ? "border-gray-700" : "border-gray-200"
                          }`}
                      >
                        <span className={darkMode ? "text-gray-400" : "text-gray-600"}>{t.plan}</span>
                        <span
                          className={`font-bold ${darkMode ? "text-white" : "text-gray-900"
                            }`}
                        >
                          {planDetails?.name || "HustleX Membership"}
                        </span>
                      </div>
                      <div
                        className={`flex justify-between py-1.5 border-b ${darkMode ? "border-gray-700" : "border-gray-200"
                          }`}
                      >
                        <span className={darkMode ? "text-gray-400" : "text-gray-600"}>{t.amountPaid}</span>
                        <span
                          className={`font-bold text-sm ${darkMode ? "text-cyan-400" : "text-cyan-600"
                            }`}
                        >
                          {planDetails?.price
                            ? `${planDetails.price.toLocaleString()} ${planDetails.currency}`
                            : "1,500 ETB"}
                        </span>
                      </div>
                      <div
                        className={`flex justify-between py-1.5 border-b ${darkMode ? "border-gray-700" : "border-gray-200"
                          }`}
                      >
                        <span className={darkMode ? "text-gray-400" : "text-gray-600"}>{t.gateway}</span>
                        <span
                          className={`font-semibold ${darkMode ? "text-gray-200" : "text-gray-800"
                            }`}
                        >
                          MelaPays (Sandbox Test Mode)
                        </span>
                      </div>
                      <div
                        className={`flex justify-between py-1.5 border-b ${darkMode ? "border-gray-700" : "border-gray-200"
                          }`}
                      >
                        <span className={darkMode ? "text-gray-400" : "text-gray-600"}>{t.channel}</span>
                        <span
                          className={`font-semibold uppercase ${darkMode ? "text-gray-200" : "text-gray-800"
                            }`}
                        >
                          {selectedChannel}
                        </span>
                      </div>
                      <div className="flex justify-between py-1.5 items-center">
                        <span className={darkMode ? "text-gray-400" : "text-gray-600"}>{t.transactionRef}</span>
                        <span
                          className={`font-mono text-[11px] px-2 py-0.5 rounded border ${darkMode
                            ? "text-cyan-300 bg-gray-900 border-gray-700"
                            : "text-cyan-800 bg-cyan-50 border-cyan-300"
                            }`}
                        >
                          {melapaySuccessData?.transactionRef || activeTxRef || "MP_TEST_CONFIRMED"}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => navigate("/dashboard/hiring")}
                        className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-bold text-sm rounded-xl shadow-md transition-all cursor-pointer"
                      >
                        {t.goToHiringDashboard}
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate("/post-job")}
                        className={`w-full sm:w-auto px-6 py-3 border font-semibold text-sm rounded-xl transition-all cursor-pointer ${darkMode
                          ? "border-gray-700 text-gray-200 hover:bg-gray-800"
                          : "border-gray-300 text-gray-800 hover:bg-gray-100"
                          }`}
                      >
                        {t.postJobNow}
                      </button>
                    </div>
                  </div>
                ) : (
                  // Manual Telebirr Pending Review Screen
                  <div>
                    <div className="w-20 h-20 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-5 text-4xl font-bold">
                      !
                    </div>

                    <h2
                      className={`text-2xl font-black mb-2 ${darkMode ? "text-white" : "text-gray-900"
                        }`}
                    >
                      {t.receiptSubmitted}
                    </h2>
                    <p
                      className={`text-sm max-w-md mx-auto mb-6 ${darkMode ? "text-gray-300" : "text-gray-600"
                        }`}
                    >
                      {t.receiptSubmittedDesc}
                    </p>

                    <div
                      className={`max-w-md mx-auto p-4 rounded-2xl border text-xs mb-6 text-left ${darkMode
                        ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                        : "bg-amber-50 border-amber-200 text-amber-800"
                        }`}
                    >
                      <p className="font-bold mb-1">{t.whatHappensNext}</p>
                      <p>{t.reviewNotice}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate("/dashboard/hiring")}
                      className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-all shadow-md cursor-pointer"
                    >
                      {t.goToDashboard}
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </>
        )}
      </div>

      {/* INTERACTIVE CHAPA MODAL SIMULATION */}
      <AnimatePresence>
        {showChapaModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className={`border-2 rounded-3xl shadow-2xl max-w-md w-full overflow-hidden ${darkMode ? "bg-gray-900 border-gray-700 text-white" : "bg-white border-gray-300 text-gray-900"
                }`}
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-green-600 p-5 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center p-1">
                    <img src="/logos/chapa.svg" alt="Chapa" className="w-full h-full object-contain" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base leading-tight text-white">
                      {t.chapaCheckout}
                    </h3>
                    <p className="text-[11px] text-emerald-100 flex items-center gap-1 font-medium">
                      <FaFlask className="text-[10px]" /> {t.sandboxTestGateway}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowChapaModal(false)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors text-sm cursor-pointer"
                >
                  <FaTimes />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-5">
                {/* Merchant & Order Overview */}
                <div
                  className={`p-4 rounded-2xl border flex items-center justify-between text-xs ${darkMode ? "bg-gray-800/80 border-gray-700" : "bg-gray-100 border-gray-200"
                    }`}
                >
                  <div>
                    <span className={darkMode ? "text-gray-400" : "text-gray-500"}>{t.merchant}</span>
                    <p className={`font-bold text-sm ${darkMode ? "text-white" : "text-gray-900"}`}>
                      HustleX Ethiopia
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={darkMode ? "text-gray-400" : "text-gray-500"}>{t.totalDue}</span>
                    <p
                      className={`font-black text-base ${darkMode ? "text-emerald-400" : "text-emerald-600"
                        }`}
                    >
                      {planDetails?.price
                        ? `${planDetails.price.toLocaleString()} ${planDetails.currency}`
                        : "1,500 ETB"}
                    </p>
                  </div>
                </div>

                {/* Simulated Channel Flow Prompt */}
                <div className="text-center py-2 space-y-2">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto text-xl ${darkMode
                      ? "bg-emerald-950/80 text-emerald-400 border border-emerald-800"
                      : "bg-emerald-100 text-emerald-700 border border-emerald-200"
                      }`}
                  >
                    {selectedChannel === "card" ? <FaCreditCard /> : <FaMobileAlt />}
                  </div>

                  <h4 className={`font-bold text-sm ${darkMode ? "text-white" : "text-gray-900"}`}>
                    {selectedChannel === "telebirr" && "Chapa - Telebirr USSD Authorization"}
                    {selectedChannel === "cbebirr" && "Chapa - CBE Birr Push Notification"}
                    {selectedChannel === "awash" && "Chapa - Awash Birr Push Notification"}
                    {selectedChannel === "card" && "Chapa - 3D Secure Card Verification"}
                  </h4>

                  <p className={`text-xs max-w-xs mx-auto ${darkMode ? "text-gray-300" : "text-gray-600"}`}>
                    {selectedChannel !== "card"
                      ? `Simulating mobile money payment request sent to ${customerPhone} via Chapa. In live mode, customer enters PIN on mobile phone.`
                      : `Simulating 3D Secure card authorization for card ending in ${cardNumber.slice(-4)} via Chapa.`}
                  </p>
                </div>

                {/* If live Chapa checkout link exists */}
                {chapaCheckoutUrl && (
                  <div className="text-center pb-1">
                    <a
                      href={chapaCheckoutUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${darkMode ? "text-emerald-400 hover:text-emerald-300" : "text-emerald-700 hover:text-emerald-800"
                        } hover:underline`}
                    >
                      <FaExternalLinkAlt className="text-[10px]" /> Open Hosted Chapa Checkout Page
                    </a>
                  </div>
                )}

                {/* Test Key & Reference info */}
                <div
                  className={`text-[11px] p-3 rounded-xl space-y-1 font-mono border ${darkMode ? "bg-gray-800/90 text-gray-200 border-gray-700" : "bg-gray-100 text-gray-800 border-gray-200"
                    }`}
                >
                  <div className="flex justify-between">
                    <span className={darkMode ? "text-gray-400" : "text-gray-500"}>Key:</span>
                    <span className="truncate max-w-[200px] font-semibold">{TEST_CHAPA_PUBLIC_KEY}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={darkMode ? "text-gray-400" : "text-gray-500"}>Ref:</span>
                    <span className="truncate max-w-[200px] font-semibold">{activeTxRef || "CHAPA_TEST_SESSION"}</span>
                  </div>
                </div>

                {/* Modal Buttons */}
                <div className="space-y-2 pt-2">
                  <button
                    type="button"
                    onClick={handleAuthorizeChapaTestPayment}
                    disabled={isProcessingChapa}
                    className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isProcessingChapa ? (
                      <>
                        <FaSpinner className="animate-spin text-sm" />
                        {t.verifyingTransaction}
                      </>
                    ) : (
                      <>
                        <FaCheck className="text-xs" />
                        {t.authorizeTestPayment}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowChapaModal(false)}
                    disabled={isProcessingChapa}
                    className={`w-full py-2.5 text-xs font-semibold transition-colors cursor-pointer ${darkMode ? "text-gray-400 hover:text-white" : "text-gray-600 hover:text-gray-900"
                      }`}
                  >
                    {t.cancelTransaction}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* INTERACTIVE MELAPAYS MODAL SIMULATION */}
      <AnimatePresence>
        {showMelapayModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className={`border-2 rounded-3xl shadow-2xl max-w-md w-full overflow-hidden ${darkMode ? "bg-gray-900 border-gray-700 text-white" : "bg-white border-gray-300 text-gray-900"
                }`}
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 p-5 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center font-black text-lg text-white">
                    M
                  </div>
                  <div>
                    <h3 className="font-bold text-base leading-tight text-white">
                      {t.melapaysCheckout}
                    </h3>
                    <p className="text-[11px] text-cyan-100 flex items-center gap-1 font-medium">
                      <FaFlask className="text-[10px]" /> {t.sandboxTestGateway}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowMelapayModal(false)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors text-sm cursor-pointer"
                >
                  <FaTimes />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-5">
                {/* Merchant & Order Overview */}
                <div
                  className={`p-4 rounded-2xl border flex items-center justify-between text-xs ${darkMode ? "bg-gray-800/80 border-gray-700" : "bg-gray-100 border-gray-200"
                    }`}
                >
                  <div>
                    <span className={darkMode ? "text-gray-400" : "text-gray-500"}>{t.merchant}</span>
                    <p className={`font-bold text-sm ${darkMode ? "text-white" : "text-gray-900"}`}>
                      HustleX Ethiopia
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={darkMode ? "text-gray-400" : "text-gray-500"}>{t.totalDue}</span>
                    <p
                      className={`font-black text-base ${darkMode ? "text-cyan-400" : "text-cyan-600"
                        }`}
                    >
                      {planDetails?.price
                        ? `${planDetails.price.toLocaleString()} ${planDetails.currency}`
                        : "1,500 ETB"}
                    </p>
                  </div>
                </div>

                {/* Simulated Channel Flow Prompt */}
                <div className="text-center py-2 space-y-2">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto text-xl ${darkMode
                      ? "bg-cyan-950/80 text-cyan-400 border border-cyan-800"
                      : "bg-cyan-100 text-cyan-700 border border-cyan-200"
                      }`}
                  >
                    {selectedChannel === "card" ? <FaCreditCard /> : <FaMobileAlt />}
                  </div>

                  <h4 className={`font-bold text-sm ${darkMode ? "text-white" : "text-gray-900"}`}>
                    {selectedChannel === "telebirr" && "Telebirr USSD Authorization"}
                    {selectedChannel === "cbebirr" && "CBE Birr Push Notification"}
                    {selectedChannel === "card" && "3D Secure Card Verification"}
                  </h4>

                  <p className={`text-xs max-w-xs mx-auto ${darkMode ? "text-gray-300" : "text-gray-600"}`}>
                    {selectedChannel !== "card"
                      ? `Simulating mobile money request sent to ${customerPhone}. In live mode, the customer receives a PIN prompt on their phone.`
                      : `Simulating 3D Secure verification for card ending in ${cardNumber.slice(-4)}.`}
                  </p>
                </div>

                {/* Test Key & Reference info */}
                <div
                  className={`text-[11px] p-3 rounded-xl space-y-1 font-mono border ${darkMode ? "bg-gray-800/90 text-gray-200 border-gray-700" : "bg-gray-100 text-gray-800 border-gray-200"
                    }`}
                >
                  <div className="flex justify-between">
                    <span className={darkMode ? "text-gray-400" : "text-gray-500"}>Key:</span>
                    <span className="truncate max-w-[200px] font-semibold">{TEST_MELAPAYS_PUBLIC_KEY}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={darkMode ? "text-gray-400" : "text-gray-500"}>Ref:</span>
                    <span className="truncate max-w-[200px] font-semibold">{activeTxRef || "MP_TEST_SESSION"}</span>
                  </div>
                </div>

                {/* Modal Buttons */}
                <div className="space-y-2 pt-2">
                  <button
                    type="button"
                    onClick={handleAuthorizeTestPayment}
                    disabled={isProcessingMelapay}
                    className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isProcessingMelapay ? (
                      <>
                        <FaSpinner className="animate-spin text-sm" />
                        {t.verifyingTransaction}
                      </>
                    ) : (
                      <>
                        <FaCheck className="text-xs" />
                        {t.authorizeTestPayment}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowMelapayModal(false)}
                    disabled={isProcessingMelapay}
                    className={`w-full py-2.5 text-xs font-semibold transition-colors cursor-pointer ${darkMode ? "text-gray-400 hover:text-white" : "text-gray-600 hover:text-gray-900"
                      }`}
                  >
                    {t.cancelTransaction}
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
