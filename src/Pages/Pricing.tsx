import React, { useState } from "react";
import { motion } from "framer-motion";
import { useAuth, useAppSelector } from "../store/hooks";
import { useNavigate } from "react-router-dom";
import { FaCheck, FaRocket, FaCrown, FaGem, FaBriefcase } from "react-icons/fa";
import { useTranslation } from "../hooks/useTranslation";
import { pricingPlansTranslations } from "../translations/pricingPlans";
import Footer from "../components/Footer";
import { PricingSEO } from "../components/SEO";

const Pricing: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const language = useAppSelector((s) => s.language.language);
  const navigate = useNavigate();
  const t = useTranslation();
  const pt = pricingPlansTranslations[language] || pricingPlansTranslations.en;
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("yearly");

  const pricingPlans = [
    {
      id: "free",
      name: t.pricing.freeTrial || pt.freeName,
      price: "0",
      monthlyEquivalent: null as string | null,
      yearlySavings: null as string | null,
      currency: t.pricing.currency || "ETB",
      period: t.pricing.forever || "forever",
      jobQuota: pt.freeQuota,
      description: pt.freeDesc,
      icon: <FaRocket className="text-3xl" />,
      color: "from-blue-500 to-cyan-500",
      features: pt.freeFeatures,
      buttonText: t.pricing.getStarted || "Get Started",
      popular: false,
    },
    {
      id: "starter",
      name: pt.starterName,
      price: billingCycle === "yearly" ? "2,990" : "299",
      monthlyEquivalent: billingCycle === "yearly" ? pt.billedYearly("249") : null,
      yearlySavings: billingCycle === "yearly" ? pt.saveAmount("598") : null,
      currency: t.pricing.currency || "ETB",
      period: billingCycle === "yearly" ? pt.perYear : pt.perMonth,
      jobQuota: pt.starterQuota,
      description: pt.starterDesc,
      icon: <FaBriefcase className="text-3xl" />,
      color: "from-cyan-500 to-sky-600",
      features: pt.starterFeatures,
      buttonText: t.pricing.choosePlan || "Choose Plan",
      popular: false,
    },
    {
      id: "business",
      name: pt.businessName,
      price: billingCycle === "yearly" ? "6,990" : "699",
      monthlyEquivalent: billingCycle === "yearly" ? pt.billedYearly("583") : null,
      yearlySavings: billingCycle === "yearly" ? pt.saveAmount("1,398") : null,
      currency: t.pricing.currency || "ETB",
      period: billingCycle === "yearly" ? pt.perYear : pt.perMonth,
      jobQuota: pt.businessQuota,
      description: pt.businessDesc,
      icon: <FaCrown className="text-3xl" />,
      color: "from-cyan-500 to-blue-600",
      features: pt.businessFeatures,
      buttonText: t.pricing.choosePlan || "Choose Plan",
      popular: true,
    },
    {
      id: "enterprise",
      name: pt.enterpriseName,
      price: billingCycle === "yearly" ? "14,990" : "1,499",
      monthlyEquivalent: billingCycle === "yearly" ? pt.billedYearly("1,249") : null,
      yearlySavings: billingCycle === "yearly" ? pt.saveAmount("2,998") : null,
      currency: t.pricing.currency || "ETB",
      period: billingCycle === "yearly" ? pt.perYear : pt.perMonth,
      jobQuota: pt.enterpriseQuota,
      description: pt.enterpriseDesc,
      icon: <FaGem className="text-3xl" />,
      color: "from-blue-600 to-indigo-700",
      features: pt.enterpriseFeatures,
      buttonText: t.pricing.choosePlan || "Choose Plan",
      popular: false,
    },
  ];

  const handleSelectPlan = (planId: string) => {
    if (planId === "free") {
      if (isAuthenticated) {
        navigate("/dashboard/freelancer");
      } else {
        navigate("/signup");
      }
      return;
    }

    const paymentUrl = `/payment-wizard?plan=${planId}&billing=${billingCycle}&method=telebirr`;
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(paymentUrl)}`);
      return;
    }

    navigate(paymentUrl);
  };

  return (
    <>
      <PricingSEO />
      <div
        className={`relative min-h-screen transition-colors duration-300 ${darkMode ? "bg-black" : "bg-white"
          }`}
      >
        {/* Background */}
        {darkMode ? (
          <div className="fixed inset-0 z-0 bg-black" />
        ) : (
          <div className="fixed inset-0 z-0 bg-white" />
        )}

        <div className="relative z-10 pt-24 sm:pt-28 pb-16">
          {/* Header Section */}
          <motion.div
            className="text-center mb-12 sm:mb-16 px-4"
            initial={{ y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.h1
              className={`text-4xl sm:text-5xl lg:text-6xl xl:text-[4.25rem] font-extrabold tracking-tight leading-[1.08] mb-4 sm:mb-6 ${darkMode ? "text-white" : "text-slate-900"
                }`}
              initial={{ scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              {t.pricing.chooseYourPlan}{" "}
              <span className="bg-gradient-to-r from-cyan-400 via-cyan-500 to-sky-500 bg-clip-text text-transparent">
                {t.pricing.plan}
              </span>
            </motion.h1>
            <motion.p
              className={`text-lg sm:text-xl md:text-2xl max-w-3xl mx-auto ${darkMode ? "text-gray-300" : "text-gray-600"
                }`}
              initial={false}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              {t.pricing.selectPerfectPlan}
            </motion.p>

            {/* Monthly / Yearly Toggle */}
            <div
              className={`mt-8 inline-flex items-center gap-2 p-1.5 rounded-full border ${darkMode
                ? "border-white/15 bg-white/5"
                : "border-slate-300 bg-slate-100"
                }`}
            >
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${billingCycle === "monthly"
                  ? "bg-cyan-700 text-white shadow"
                  : darkMode
                    ? "text-gray-200 hover:text-white"
                    : "text-slate-800 hover:text-black"
                  }`}
              >
                {pt.monthly}
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("yearly")}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all inline-flex items-center gap-2 ${billingCycle === "yearly"
                  ? "bg-cyan-700 text-white shadow"
                  : darkMode
                    ? "text-gray-200 hover:text-white"
                    : "text-slate-800 hover:text-black"
                  }`}
              >
                <span>{pt.yearly}</span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-600 text-white font-bold">
                  {pt.saveApprox17}
                </span>
              </button>
            </div>
          </motion.div>

          {/* Pricing Cards */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
              {pricingPlans.map((plan, idx) => (
                <motion.div
                  key={plan.id}
                  initial={{ y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: idx * 0.12 }}
                  className={`relative rounded-2xl overflow-hidden flex flex-col ${plan.popular
                    ? darkMode
                      ? "bg-gradient-to-br from-cyan-950/60 to-blue-950/50 border-2 border-cyan-500/60"
                      : "bg-gradient-to-br from-cyan-50 to-sky-50 border-2 border-cyan-500"
                    : darkMode
                      ? "bg-black/40 border border-white/10"
                      : "bg-white border border-black/10"
                    } shadow-2xl`}
                >
                  {plan.popular && (
                    <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-xs font-bold py-1 text-center">
                      {t.pricing.mostPopular || "Most Popular"}
                    </div>
                  )}

                  <div className="p-6 sm:p-7 flex-1 flex flex-col">
                    {/* Icon */}
                    <div
                      className={`w-14 h-14 rounded-full bg-gradient-to-r ${plan.color} flex items-center justify-center text-white mb-4 mx-auto mt-2`}
                    >
                      {plan.icon}
                    </div>

                    {/* Plan Name */}
                    <h3
                      className={`text-2xl font-bold text-center mb-2 ${darkMode ? "text-white" : "text-black"
                        }`}
                    >
                      {plan.name}
                    </h3>

                    {/* Description */}
                    <p
                      className={`text-sm text-center mb-5 ${darkMode ? "text-gray-400" : "text-gray-600"
                        }`}
                    >
                      {plan.description}
                    </p>

                    {/* Price */}
                    <div className="text-center mb-6">
                      <div className="flex items-baseline justify-center gap-1">
                        <span
                          className={`text-4xl font-extrabold ${darkMode ? "text-white" : "text-black"
                            }`}
                        >
                          {plan.price}
                        </span>
                        <span
                          className={`text-base ${darkMode ? "text-gray-400" : "text-gray-600"
                            }`}
                        >
                          {plan.currency}
                        </span>
                      </div>
                      <p
                        className={`text-sm mt-1 ${darkMode ? "text-gray-400" : "text-gray-600"
                          }`}
                      >
                        {plan.period}
                      </p>
                      {plan.monthlyEquivalent && (
                        <p
                          className={`text-xs font-medium mt-1 ${darkMode ? "text-gray-300" : "text-slate-700"
                            }`}
                        >
                          {plan.monthlyEquivalent}
                        </p>
                      )}
                      {plan.yearlySavings && (
                        <span
                          className={`inline-block mt-2 text-xs font-bold px-3 py-1 rounded-full border ${darkMode
                            ? "bg-cyan-950 text-cyan-200 border-cyan-500/60"
                            : "bg-cyan-100 text-cyan-900 border-cyan-400"
                            }`}
                        >
                          {plan.yearlySavings}
                        </span>
                      )}
                    </div>

                    {/* Features */}
                    <ul className="space-y-2.5 mb-8 flex-1">
                      {plan.features.map((feature, featureIdx) => (
                        <li key={featureIdx} className="flex items-start gap-2">
                          <FaCheck
                            className={`mt-1 flex-shrink-0 ${plan.popular ? "text-cyan-400" : "text-cyan-500"
                              }`}
                          />
                          <span
                            className={`text-sm ${darkMode ? "text-gray-300" : "text-gray-700"
                              }`}
                          >
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {/* CTA Button */}
                    <motion.button
                      onClick={() => handleSelectPlan(plan.id)}
                      className={`w-full py-3 px-6 rounded-full font-semibold text-white transition-all duration-300 bg-gradient-to-r ${plan.color} hover:shadow-lg`}
                      whileHover={{ scale: 1.03, y: -1 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      {plan.buttonText}
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* How Subscriptions Work */}
            <div
              className={`mt-12 p-6 sm:p-8 rounded-2xl border ${darkMode
                ? "bg-slate-900/80 border-white/15"
                : "bg-slate-100 border-slate-300"
                }`}
            >
              <h2 className={`text-xl font-bold mb-4 ${darkMode ? "text-white" : "text-slate-900"}`}>
                {pt.howItWorksTitle}
              </h2>
              <ul className={`grid grid-cols-1 md:grid-cols-2 gap-3 text-sm ${darkMode ? "text-gray-200" : "text-slate-800"}`}>
                {pt.howItWorksItems.map((item, i) => (
                  <li key={i}>• <strong>{item.label}</strong> {item.text}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* FAQ Section */}
          <motion.div
            className="max-w-4xl mx-auto mt-20 px-4"
            initial={false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.8 }}
          >
            <h2
              className={`text-3xl sm:text-4xl font-bold text-center mb-8 ${darkMode ? "text-white" : "text-black"
                }`}
            >
              {t.pricing.frequentlyAskedQuestions}
            </h2>
            <div className="space-y-4">
              {[
                {
                  q: t.pricing.canIChangePlansLater,
                  a: t.pricing.canIChangePlansLaterAnswer,
                },
                {
                  q: t.pricing.whatPaymentMethodsDoYouAccept,
                  a: t.pricing.whatPaymentMethodsDoYouAcceptAnswer,
                },
                {
                  q: t.pricing.isThereAContract,
                  a: t.pricing.isThereAContractAnswer,
                },
                {
                  q: t.pricing.doYouOfferRefunds,
                  a: t.pricing.doYouOfferRefundsAnswer,
                },
              ].map((faq, idx) => (
                <motion.div
                  key={idx}
                  className={`p-4 sm:p-6 rounded-xl ${darkMode
                    ? "bg-black/40 border border-white/10"
                    : "bg-white border border-black/10"
                    }`}
                  initial={{ x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.9 + idx * 0.1 }}
                >
                  <h3
                    className={`font-semibold mb-2 ${darkMode ? "text-white" : "text-black"
                      }`}
                  >
                    {faq.q}
                  </h3>
                  <p
                    className={`text-sm ${darkMode ? "text-gray-300" : "text-gray-600"
                      }`}
                  >
                    {faq.a}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
        <Footer />
      </div>
    </>
  );
};

export default Pricing;
