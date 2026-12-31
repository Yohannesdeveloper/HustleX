import React from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import { useAuth } from "../store/hooks";
import { useTranslation } from "../hooks/useTranslation";
import { Language } from "../store/languageSlice";

const FOOTER_EXTRA_LINKS: Record<
  Language,
  {
    jobsInEthiopia: string;
    remoteJobsInEthiopia: string;
    salaryCalculator: string;
    freeCvBuilder: string;
    trustAndSafety: string;
    editorialPolicy: string;
    privacyPolicy: string;
    termsOfService: string;
    marketReport: string;
  }
> = {
  en: {
    jobsInEthiopia: "Jobs in Ethiopia",
    remoteJobsInEthiopia: "Remote Jobs in Ethiopia",
    salaryCalculator: "Salary & Tax Calculator",
    freeCvBuilder: "Free CV Builder & ATS",
    trustAndSafety: "Trust & Safety",
    editorialPolicy: "Editorial Policy",
    privacyPolicy: "Privacy Policy",
    termsOfService: "Terms of Service",
    marketReport: "Ethiopia Market Report",
  },
  am: {
    jobsInEthiopia: "በኢትዮጵያ ውስጥ ያሉ ሥራዎች",
    remoteJobsInEthiopia: "በኢትዮጵያ የርቀት (Remote) ሥራዎች",
    salaryCalculator: "የደመወዝ እና የግብር ማስያ",
    freeCvBuilder: "ነፃ የCV መገንቢያ እና ATS",
    trustAndSafety: "እምነት እና ደህንነት",
    editorialPolicy: "የአርትኦት መመሪያ",
    privacyPolicy: "የግላዊነት መመሪያ",
    termsOfService: "የአገልግሎት ውል",
    marketReport: "የኢትዮጵያ የገበያ ሪፖርት",
  },
  om: {
    jobsInEthiopia: "Hojiiwwan Itoophiyaa Keessaa",
    remoteJobsInEthiopia: "Hojiiwwan Fageenyaa (Remote) Itoophiyaa",
    salaryCalculator: "Shallaggii Mindaa fi Gibiraa",
    freeCvBuilder: "Ijaarsa CV Bilisaa fi ATS",
    trustAndSafety: "Amantaa fi Nageenya",
    editorialPolicy: "Qajeelfama Gulaallii",
    privacyPolicy: "Imaammata Dhuunfaa",
    termsOfService: "Haala Tajaajilaa",
    marketReport: "Gabaasa Gabaa Itoophiyaa",
  },
  ti: {
    jobsInEthiopia: "ኣብ ኢትዮጵያ ዘለዉ ስራሕቲ",
    remoteJobsInEthiopia: "ኣብ ኢትዮጵያ ናይ ርሑቕ (Remote) ስራሕቲ",
    salaryCalculator: "መስርሒ ደሞዝን ግብርን",
    freeCvBuilder: "ነጻ መስርሒ CV እና ATS",
    trustAndSafety: "እምነትን ደሕንነትን",
    editorialPolicy: "መምርሒ ኣርትኦት",
    privacyPolicy: "መምርሒ ብሕትውና",
    termsOfService: "ውዕል ኣገልግሎት",
    marketReport: "ጸብጻብ ዕዳጋ ኢትዮጵያ",
  },
};
import {
  FaFacebook,
  FaLinkedin,
  FaInstagram,
  FaYoutube,
  FaTelegramPlane,
  FaHeart,
  FaPinterest,
} from "react-icons/fa";
import { FaXTwitter, FaTiktok } from "react-icons/fa6";

const Footer: React.FC = () => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const language = useAppSelector((s) => s.language.language);
  const { isAuthenticated } = useAuth();
  const t = useTranslation();
  const extra = FOOTER_EXTRA_LINKS[language] || FOOTER_EXTRA_LINKS.en;
  const navigate = useNavigate();

  return (
    <motion.footer
      className={`pt-16 sm:pt-20 pb-20 lg:pb-10 ${darkMode
        ? "bg-gradient-to-br from-black/95 to-gray-900/95"
        : "bg-gradient-to-br from-gray-800 to-gray-900"
        } text-white relative overflow-hidden`}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-12 sm:mb-16">
          {[
            {
              title: t.footer.forClients,
              links: [
                { text: t.footer.howToHire, href: "/how-it-works" },
                { text: t.postJob.postAJob, href: "/post-job" },
                { text: t.footer.talentMarketplace, href: "/post-job" },
              ],
            },
            {
              title: t.footer.forFreelancers,
              links: [
                { text: t.footer.howToFindWork, href: "/how-it-works" },
                { text: t.footer.freelanceJobs, href: "/job-listings" },
                { text: extra.jobsInEthiopia, href: "/jobs-in-ethiopia" },
                { text: extra.remoteJobsInEthiopia, href: "/remote-jobs-in-ethiopia" },
                { text: extra.salaryCalculator, href: "/ethiopian-salary-calculator" },
                { text: extra.freeCvBuilder, href: "/free-cv-builder" },
              ],
            },
            {
              title: t.footer.company,
              links: [
                { text: t.footer.aboutUs, href: "/about-us" },
                { text: t.footer.contactUs, href: "/contact-us" },
                { text: t.nav.pricing, href: "/pricing" },
                { text: t.nav.faq, href: "/faq" },
                { text: extra.trustAndSafety, href: "/trust-and-safety" },
                { text: extra.editorialPolicy, href: "/editorial-policy" },
                { text: extra.privacyPolicy, href: "/privacy-policy" },
                { text: extra.termsOfService, href: "/terms-of-service" },
              ],
            },
            {
              title: t.footer.resources,
              links: [
                { text: t.footer.helpCenter, href: "/help-center" },
                { text: t.footer.blog, href: "/blog" },
                { text: extra.marketReport, href: "/salary-report-ethiopia" },
                { text: t.footer.siteMap, href: "/sitemap.html" },
                { text: t.footer.community, href: "https://t.me/HustleXeth" },
                { text: t.footer.api, href: "/api", isInternal: true },
              ],
            },
          ].map((section, idx) => (
            <motion.div
              key={section.title}
              initial={{ y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.6 }}
            >
              <h3 className="text-lg sm:text-xl font-medium mb-4 sm:mb-6 bg-gradient-to-r from-slate-300 to-gray-400 bg-clip-text text-transparent">
                {section.title}
              </h3>
              <ul className="space-y-2 sm:space-y-3">
                {section.links.map((link, linkIdx) => (
                  <motion.li key={linkIdx}>
                    {(link as any).isInternal ? (
                      <Link
                        to={link.href}
                        onClick={(e) => {
                          if (!isAuthenticated) {
                            e.preventDefault();
                            navigate(`/signup?redirect=${link.href}`);
                          }
                        }}
                        className="text-gray-400 hover:text-white transition-all duration-300 hover:translate-x-2 inline-block text-sm sm:text-base"
                      >
                        {link.text}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="text-gray-400 hover:text-white transition-all duration-300 hover:translate-x-2 inline-block text-sm sm:text-base"
                      >
                        {link.text}
                      </a>
                    )}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Google Preferred Sources button (rendered by news.google.com publisher.js loaded in index.html) */}
        <div className="flex justify-center mb-8 sm:mb-10">
          <div google-add-preferred-source-btn="" data-theme="dark" />
        </div>

        <motion.div
          className="border-t border-gray-800/50 pt-6 sm:pt-8 flex flex-col lg:flex-row justify-between items-center gap-4 sm:gap-6"
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="text-gray-500 order-2 lg:order-1 text-center lg:text-left">
            <p className="mb-1 sm:mb-2 text-sm sm:text-base">
              © {new Date().getFullYear()} HustleX. {t.footer.allRightsReserved}
            </p>
            <p className="text-xs sm:text-sm">
              {t.footer.madeWith} <FaHeart className="inline text-red-500 mx-1" />{" "}
              {t.footer.inEthiopia}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 order-1 lg:order-2 lg:pr-20">
            <span className="text-gray-400 font-normal text-sm sm:text-base">
              {t.footer.followUs}:
            </span>
            <div className="flex gap-3 sm:gap-4">
              {[
                {
                  icon: <FaFacebook />,
                  color: "hover:text-blue-400",
                  label: "Facebook",
                  href: "https://www.facebook.com/HustleXeth",
                },
                {
                  icon: <FaXTwitter />,
                  color: "hover:text-cyan-400",
                  label: "X",
                  href: "https://www.twitter.com/HustleX123",
                },
                {
                  icon: <FaLinkedin />,
                  color: "hover:text-blue-500",
                  label: "LinkedIn",
                  href: "https://www.linkedin.com/in/hustlex-ethio-hustle-359bb7452",
                },
                {
                  icon: <FaInstagram />,
                  color: "hover:text-pink-400",
                  label: "Instagram",
                  href: "https://www.instagram.com/hustlexeth",
                },
                {
                  icon: <FaYoutube />,
                  color: "hover:text-red-400",
                  label: "YouTube",
                  href: "https://youtube.com/@HustleXeth",
                },
                {
                  icon: <FaTelegramPlane />,
                  color: "hover:text-sky-400",
                  label: "Telegram",
                  href: "https://t.me/HustleXeth",
                },
                {
                  icon: <FaTiktok />,
                  color: "hover:text-pink-500",
                  label: "TikTok",
                  href: "https://www.tiktok.com/@hustlex90",
                },
                {
                  icon: <FaPinterest />,
                  color: "hover:text-red-500",
                  label: "Pinterest",
                  href: "https://www.pinterest.com/hustlexet/",
                },
              ].map((social, idx) => (
                <motion.a
                  key={social.label}
                  href={(social as any).href || "#"}
                  target={(social as any).href ? "_blank" : undefined}
                  rel={(social as any).href ? "noopener noreferrer" : undefined}
                  className={`text-gray-500 ${social.color} transition-all duration-300 p-2 rounded-full hover:bg-white/5`}
                  aria-label={social.label}
                  whileHover={{ scale: 1.2, y: -2 }}
                  whileTap={{ scale: 0.9 }}
                  initial={{ y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1, duration: 0.5 }}
                >
                  <span className="text-xl">{social.icon}</span>
                </motion.a>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.footer>
  );
};

export default Footer;
