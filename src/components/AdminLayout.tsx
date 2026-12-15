import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, LogOut, Moon, ShieldCheck, Sun } from "lucide-react";
import { useAppDispatch, useAppSelector, useAuth } from "../store/hooks";
import { toggleTheme } from "../store/themeSlice";
import { useTranslation } from "../hooks/useTranslation";

interface AdminLayoutProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  backTo?: string;
  backLabel?: string;
  children: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({
  title,
  subtitle,
  icon,
  backTo = "/admin/dashboard",
  backLabel = "Admin Dashboard",
  children,
}) => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const t = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 relative overflow-hidden ${
        darkMode ? "bg-[#05070a] text-white" : "bg-slate-50 text-slate-900"
      }`}
    >
      {/* Subtle cyan ambient glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div
          className={`absolute w-[560px] h-[560px] rounded-full blur-[120px] -top-40 -left-32 ${
            darkMode ? "bg-cyan-500/12" : "bg-cyan-300/25"
          }`}
        />
        <div
          className={`absolute w-[440px] h-[440px] rounded-full blur-[120px] -bottom-32 -right-24 ${
            darkMode ? "bg-cyan-400/10" : "bg-cyan-200/30"
          }`}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl border p-5 sm:p-6 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 backdrop-blur-xl ${
            darkMode
              ? "bg-black/70 border-cyan-500/25 shadow-[0_0_40px_rgba(6,182,212,0.08)]"
              : "bg-white/90 border-cyan-200/80 shadow-sm"
          }`}
        >
          <div className="flex items-center gap-3 sm:gap-4">
            {backTo && (
              <button
                type="button"
                onClick={() => navigate(backTo)}
                title={backLabel}
                aria-label={backLabel}
                className={`p-2.5 rounded-xl border transition-all hover:scale-105 ${
                  darkMode
                    ? "bg-white/[0.04] border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/15 hover:border-cyan-400"
                    : "bg-slate-100 border-slate-200 text-cyan-700 hover:bg-cyan-50 hover:border-cyan-300"
                }`}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div
              className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center border flex-shrink-0 ${
                darkMode
                  ? "bg-cyan-500/15 border-cyan-500/40 text-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.2)]"
                  : "bg-cyan-50 border-cyan-200 text-cyan-600"
              }`}
            >
              {icon || <ShieldCheck className="w-6 h-6" />}
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1
                  className={`text-xl sm:text-3xl font-extrabold tracking-tight ${
                    darkMode
                      ? "bg-gradient-to-r from-white via-cyan-200 to-cyan-400 bg-clip-text text-transparent"
                      : "text-slate-900"
                  }`}
                >
                  {title}
                </h1>
                <span
                  className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    darkMode
                      ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-300"
                      : "bg-cyan-50 border-cyan-200 text-cyan-700"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  Live
                </span>
              </div>
              <p className={`text-xs sm:text-sm mt-1 ${darkMode ? "text-gray-400" : "text-slate-600"}`}>
                {subtitle || (
                  <>
                    Signed in as{" "}
                    <span className={`font-semibold ${darkMode ? "text-cyan-400" : "text-cyan-700"}`}>
                      {user?.profile?.firstName || user?.email || "Admin"}
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => dispatch(toggleTheme())}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all hover:scale-[1.03] active:scale-[0.98] ${
                darkMode
                  ? "bg-white/[0.04] border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/15 hover:border-cyan-400"
                  : "bg-slate-100 border-slate-200 text-slate-800 hover:bg-cyan-50 hover:border-cyan-300 hover:text-cyan-800"
              }`}
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-cyan-400" />
              ) : (
                <Moon className="w-4 h-4 text-cyan-600" />
              )}
              <span>{darkMode ? (t.components?.lightMode || "Light Mode") : (t.components?.darkMode || "Dark Mode")}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all hover:scale-[1.03] active:scale-[0.98] ${
                darkMode
                  ? "bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20"
                  : "bg-red-50 border-red-200 text-red-600 hover:bg-red-100"
              }`}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.components?.signOut || "Sign Out"}</span>
            </button>
          </div>
        </motion.div>

        {children}
      </div>
    </div>
  );
};

export default AdminLayout;
