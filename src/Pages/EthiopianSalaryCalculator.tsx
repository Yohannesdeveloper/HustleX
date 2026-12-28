import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAppSelector } from "../store/hooks";
import SEO from "../components/SEO";
import {
  calculateGrossToNet,
  calculateNetToGross,
} from "../utils/ethiopianTax";
import { trackEvent } from "../utils/analytics";

const formatEtb = (val: number) =>
  new Intl.NumberFormat("en-ET", { style: "currency", currency: "ETB", maximumFractionDigits: 0 }).format(val);

const EthiopianSalaryCalculator: React.FC = () => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const [mode, setMode] = useState<"gross-to-net" | "net-to-gross">("gross-to-net");
  const [amountInput, setAmountInput] = useState("25000");
  const [allowanceInput, setAllowanceInput] = useState("0");
  const [includePension, setIncludePension] = useState(true);

  const parsedAmount = Math.max(0, Number(amountInput) || 0);
  const parsedAllowance = Math.max(0, Number(allowanceInput) || 0);

  const result = useMemo(() => {
    const opts = { includePension, nonTaxableAllowance: parsedAllowance };
    return mode === "gross-to-net"
      ? calculateGrossToNet(parsedAmount, opts)
      : calculateNetToGross(parsedAmount, opts);
  }, [mode, parsedAmount, parsedAllowance, includePension]);

  const canonicalUrl = "https://hustlexet.com/ethiopian-salary-calculator";
  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "Ethiopian Salary & Tax Calculator",
      url: canonicalUrl,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
      offers: { "@type": "Offer", price: "0", priceCurrency: "ETB" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://hustlexet.com/" },
        { "@type": "ListItem", position: 2, name: "Salary Calculator", item: canonicalUrl },
      ],
    },
  ];

  return (
    <main className={`min-h-screen pt-28 pb-20 px-4 sm:px-6 ${darkMode ? "bg-black text-white" : "bg-slate-50 text-slate-900"}`}>
      <SEO
        title="Ethiopian Salary & Tax Calculator | HustleX"
        description="Calculate your monthly take-home pay in Ethiopia after income tax and pension."
        keywords={["ethiopian salary calculator", "ethiopian income tax calculator", "net to gross ethiopia"]}
        canonical={canonicalUrl}
        structuredData={schemas}
      />

      <div className="max-w-3xl mx-auto">
        <nav aria-label="Breadcrumb" className="text-sm mb-4 text-slate-500">
          <Link to="/" className="hover:text-cyan-500">Home</Link>
          <span className="mx-2">/</span>
          <span>Salary Calculator</span>
        </nav>

        <h1 className="text-3xl font-extrabold mb-2">Ethiopian Salary Calculator</h1>
        <p className={`text-sm sm:text-base mb-8 ${darkMode ? "text-slate-300" : "text-slate-600"}`}>
          Check your monthly take-home pay in ETB after income tax and pension.
        </p>

        <div className={`p-6 rounded-2xl border space-y-6 mb-6 ${darkMode ? "bg-white/[0.03] border-white/10" : "bg-white border-slate-200"}`}>
          <div className="flex rounded-xl p-1 bg-slate-200/70 dark:bg-white/5">
            {(["gross-to-net", "net-to-gross"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  trackEvent("tool_calculate", { tool: "ethiopian_salary_calculator", mode: m });
                }}
                className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${
                  mode === m ? "bg-cyan-600 text-white" : darkMode ? "text-slate-300" : "text-slate-700"
                }`}
              >
                {m === "gross-to-net" ? "Gross to Net" : "Net to Gross"}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="salary-amount" className="block text-sm font-semibold mb-1.5">
              {mode === "gross-to-net" ? "Monthly Gross Salary (ETB)" : "Target Take-Home Pay (ETB)"}
            </label>
            <input
              id="salary-amount"
              type="number"
              min="0"
              step="100"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border text-base ${darkMode ? "bg-black/50 border-white/15 text-white" : "bg-slate-50 border-slate-300 text-slate-900"}`}
            />
          </div>

          <div className="flex items-center justify-between">
            <label htmlFor="pension-toggle" className="text-sm">
              Deduct employee pension (7%)
            </label>
            <input
              id="pension-toggle"
              type="checkbox"
              checked={includePension}
              onChange={(e) => setIncludePension(e.target.checked)}
              className="h-4 w-4 accent-cyan-500"
            />
          </div>

          <details className="text-sm">
            <summary className="cursor-pointer text-cyan-500 font-medium">Optional: Non-taxable allowance</summary>
            <div className="mt-3">
              <label htmlFor="non-taxable" className="block text-xs mb-1 text-slate-400">
                Allowance (ETB)
              </label>
              <input
                id="non-taxable"
                type="number"
                min="0"
                step="50"
                value={allowanceInput}
                onChange={(e) => setAllowanceInput(e.target.value)}
                className={`w-full px-3.5 py-2 rounded-xl border text-sm ${darkMode ? "bg-black/50 border-white/15 text-white" : "bg-slate-50 border-slate-300 text-slate-900"}`}
              />
            </div>
          </details>

          <div className="border-t border-white/10 pt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className={`p-4 rounded-xl ${darkMode ? "bg-cyan-500/10" : "bg-cyan-50"}`}>
              <div className="text-xs text-slate-400">{mode === "gross-to-net" ? "Take-Home Pay" : "Gross Needed"}</div>
              <div className="text-xl font-extrabold text-cyan-500 mt-0.5">
                {formatEtb(mode === "gross-to-net" ? result.netSalary : result.grossSalary)}
              </div>
            </div>
            <div className={`p-4 rounded-xl ${darkMode ? "bg-white/5" : "bg-slate-100"}`}>
              <div className="text-xs text-slate-400">Income Tax</div>
              <div className="text-xl font-bold mt-0.5">{formatEtb(result.incomeTax)}</div>
            </div>
            <div className={`p-4 rounded-xl ${darkMode ? "bg-white/5" : "bg-slate-100"}`}>
              <div className="text-xs text-slate-400">Pension (7%)</div>
              <div className="text-xl font-bold mt-0.5">{formatEtb(result.employeePension)}</div>
            </div>
          </div>

          <p className={`text-xs ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
            Based on Ethiopian Federal Income Tax Proclamation No. 979/2016 and Private Organization Employees Pension Proclamation No. 715/2011. Last updated: December 2026.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/jobs-in-ethiopia" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm">
            Browse Jobs in Ethiopia <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/free-cv-builder" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-cyan-500/30 text-cyan-500 font-semibold text-sm">
            Free CV Builder
          </Link>
        </div>
      </div>
    </main>
  );
};

export default EthiopianSalaryCalculator;
