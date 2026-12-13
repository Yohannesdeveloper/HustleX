import React, { useState, useRef, useEffect, useMemo } from "react";
import ReactCountryFlag from "react-country-flag";
import { COUNTRIES } from "../constants/countries";

const DIAL_CODE_MAP: Record<string, string> = {
  AF: "+93", AL: "+355", DZ: "+213", AD: "+376", AO: "+244", AR: "+54", AM: "+374", AU: "+61",
  AT: "+43", AZ: "+994", BH: "+973", BD: "+880", BY: "+375", BE: "+32", BZ: "+501", BJ: "+229",
  BT: "+975", BO: "+591", BA: "+387", BW: "+267", BR: "+55", BG: "+359", BF: "+226", BI: "+257",
  KH: "+855", CM: "+237", CA: "+1", CV: "+238", CF: "+236", TD: "+235", CL: "+56", CN: "+86",
  CO: "+57", KM: "+269", CG: "+242", CR: "+506", HR: "+385", CU: "+53", CY: "+357", CZ: "+420",
  DK: "+45", DJ: "+253", DM: "+1-767", DO: "+1-809", EC: "+593", EG: "+20", SV: "+503", GQ: "+240",
  ER: "+291", EE: "+372", ET: "+251", FJ: "+679", FI: "+358", FR: "+33", GA: "+241", GM: "+220",
  GE: "+995", DE: "+49", GH: "+233", GR: "+30", GT: "+502", GN: "+224", GW: "+245", GY: "+592",
  HT: "+509", HN: "+504", HU: "+36", IS: "+354", IN: "+91", ID: "+62", IR: "+98", IQ: "+964",
  IE: "+353", IL: "+972", IT: "+39", CI: "+225", JM: "+1-876", JP: "+81", JO: "+962", KZ: "+7",
  KE: "+254", KW: "+965", KG: "+996", LA: "+856", LV: "+371", LB: "+961", LS: "+266", LR: "+231",
  LY: "+218", LI: "+423", LT: "+370", LU: "+352", MG: "+261", MW: "+265", MY: "+60", MV: "+960",
  ML: "+223", MT: "+356", MR: "+222", MU: "+230", MX: "+52", MD: "+373", MC: "+377", MN: "+976",
  ME: "+382", MA: "+212", MZ: "+258", MM: "+95", NA: "+264", NP: "+977", NL: "+31", NZ: "+64",
  NI: "+505", NE: "+227", NG: "+234", MK: "+389", NO: "+47", OM: "+968", PK: "+92", PS: "+970",
  PA: "+507", PY: "+595", PE: "+51", PH: "+63", PL: "+48", PT: "+351", QA: "+974", RO: "+40",
  RU: "+7", RW: "+250", SA: "+966", SN: "+221", RS: "+381", SC: "+248", SL: "+232", SG: "+65",
  SK: "+421", SI: "+386", SO: "+252", ZA: "+27", KR: "+82", SS: "+211", ES: "+34", LK: "+94",
  SD: "+249", SR: "+597", SZ: "+268", SE: "+46", CH: "+41", SY: "+963", TW: "+886", TJ: "+992",
  TZ: "+255", TH: "+66", TG: "+228", TO: "+676", TN: "+216", TR: "+90", TM: "+993", UG: "+256",
  UA: "+380", AE: "+971", GB: "+44", US: "+1", UY: "+598", UZ: "+998", VE: "+58", VN: "+84",
  YE: "+967", ZM: "+260", ZW: "+263",
};

interface CountrySelectProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  darkMode?: boolean;
  hasError?: boolean;
  placeholder?: string;
}

const CountrySelect: React.FC<CountrySelectProps> = ({
  value,
  onChange,
  onBlur,
  darkMode = false,
  hasError = false,
  placeholder = "Select country",
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selected = COUNTRIES.find((c) => c.name === value);

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES;
    const digitsOnly = q.replace(/[^\d]/g, "");
    const normalized = q === "uk" ? "gb" : q;

    return COUNTRIES.filter((c) => {
      const code = c.code.toLowerCase();
      const name = c.name.toLowerCase();
      const dial = (DIAL_CODE_MAP[c.code] || "").toLowerCase();
      const dialDigits = dial.replace(/[^\d]/g, "");

      return (
        code.includes(normalized) ||
        name.includes(q) ||
        (dial && dial.includes(q)) ||
        (digitsOnly.length > 0 && dialDigits.includes(digitsOnly))
      );
    }).sort((a, b) => {
      const aExact = a.code.toLowerCase() === normalized || (DIAL_CODE_MAP[a.code] || "").replace(/[^\d]/g, "") === digitsOnly;
      const bExact = b.code.toLowerCase() === normalized || (DIAL_CODE_MAP[b.code] || "").replace(/[^\d]/g, "") === digitsOnly;
      if (aExact !== bExact) return aExact ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }, [query]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
        onBlur?.();
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onBlur]);

  useEffect(() => {
    if (open) {
      setTimeout(() => searchRef.current?.focus(), 0);
    } else {
      setQuery("");
    }
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-xl transition-all text-left font-body ${
          hasError
            ? "border-red-500"
            : darkMode
              ? "bg-white/[0.04] border-cyan-500/30 text-white hover:bg-white/[0.08]"
              : "bg-white/80 border-cyan-200/60 text-gray-900 hover:bg-white"
        } focus:outline-none focus:ring-2 focus:ring-cyan-500/20`}
      >
        {selected ? (
          <>
            <ReactCountryFlag
              countryCode={selected.code}
              svg
              style={{ width: '1.25em', height: '1.25em' }}
              className="shrink-0"
            />
            <span className="flex-1 text-sm">{selected.name}</span>
            <span className={`text-xs ${darkMode ? "text-gray-500" : "text-gray-400"}`}>{selected.code}</span>
          </>
        ) : (
          <span className={`text-sm ${darkMode ? "text-gray-500" : "text-gray-400"}`}>{placeholder}</span>
        )}
        <svg
          className={`w-4 h-4 transition-transform shrink-0 ${open ? "rotate-180" : ""} ${darkMode ? "text-gray-500" : "text-gray-400"}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div
          className={`absolute left-0 right-0 mt-2 rounded-xl border shadow-xl z-30 backdrop-blur-xl overflow-hidden ${
            darkMode
              ? "bg-gray-900/95 border-cyan-500/20"
              : "bg-white/95 border-black/10"
          }`}
        >
          <div className={`p-2 border-b ${darkMode ? "border-cyan-500/20" : "border-gray-200"}`}>
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search country, code (ET), or +251..."
              className={`w-full px-3 py-2 text-sm rounded-lg border outline-none font-body ${
                darkMode
                  ? "bg-white/[0.06] border-cyan-500/25 text-white placeholder-gray-400 focus:border-cyan-400"
                  : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:border-cyan-500"
              }`}
            />
          </div>
          <div className="max-h-60 overflow-y-auto">
            {filteredCountries.length === 0 ? (
              <div className={`px-4 py-3 text-sm text-center ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                No matching countries
              </div>
            ) : (
              filteredCountries.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => { onChange(c.name); setOpen(false); setQuery(""); onBlur?.(); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-all text-left font-body ${
                    c.name === value
                      ? darkMode
                        ? "bg-cyan-500/15 text-cyan-300"
                        : "bg-cyan-50/80 text-cyan-700"
                      : darkMode
                        ? "text-gray-300 hover:bg-white/[0.04]"
                        : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <ReactCountryFlag
                    countryCode={c.code}
                    svg
                    style={{ width: '1.25em', height: '1.25em' }}
                    className="shrink-0"
                  />
                  <span className="flex-1">{c.name}</span>
                  <span className={`text-xs ${darkMode ? "text-gray-500" : "text-gray-400"}`}>
                    {c.code}{DIAL_CODE_MAP[c.code] ? ` • ${DIAL_CODE_MAP[c.code]}` : ""}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CountrySelect;
