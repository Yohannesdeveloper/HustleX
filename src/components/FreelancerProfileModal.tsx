import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppSelector, useAuth } from "../store/hooks";
import { useTranslation } from "../hooks/useTranslation";
import {
  X,
  MapPin,

  Mail,
  Phone,
  Calendar,
  CheckCircle,
  Star,
  Award,
  Briefcase,
  Globe,
  Clock,
  Download,
  FileText,
  ExternalLink,
  Linkedin,
  Github,
  MessageCircle,
  Send,
  Lock,
} from "lucide-react";
import StatusIndicator from "./StatusIndicator";
import { AchievementBadge } from "./AchievementBadge";
import FreelancerFeedbackList from "./FreelancerFeedbackList";
import apiService from "../services/api";
import { User } from "../types";
import { useNavigate } from "react-router-dom";

interface FreelancerProfileModalProps {
  freelancer: User & {
    status?: "online" | "offline" | "available" | "busy";
    lastActive?: string;
    engagementStatus?: "engaged" | "invited" | "none";
    contactUnlocked?: boolean;
  };
  onClose: () => void;
  onMessage?: () => void;
  onInvite?: () => void;
}

const FreelancerProfileModal: React.FC<FreelancerProfileModalProps> = ({
  freelancer,
  onClose,
  onMessage,
  onInvite,
}) => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const t = useTranslation();
  const { user: currentUser } = useAuth();
  const [feedbacks, setFeedbacks] = useState(freelancer?.profile?.feedbacks || []);

  useEffect(() => {
    setFeedbacks(freelancer?.profile?.feedbacks || []);
  }, [freelancer?._id, freelancer?.profile?.feedbacks]);

  if (!freelancer) return null;

  const isAdmin = Boolean(
    (Array.isArray(currentUser?.roles) && currentUser.roles.includes("admin")) ||
    currentUser?.currentRole === "admin"
  );

  const profile = freelancer.profile || {};
  const fullName = `${profile.firstName || ""} ${profile.lastName || ""}`.trim() || freelancer.email;
  const skills = profile.skills || [];
  const primarySkill = profile.primarySkill || "";
  const location = profile.location || "Not specified";
  const monthlyRate = profile.monthlyRate || "0";
  const currency = profile.currency || "ETB";
  const bio = profile.bio || "No bio available";
  const isProfileComplete = profile.isProfileComplete || false;
  const experience = profile.experience || (profile as any).workExperience || "";
  const education = profile.education || "Not specified";
  const educationList = Array.isArray((profile as any).educationList) ? (profile as any).educationList : [];
  const workExperienceList = Array.isArray((profile as any).workExperienceList) ? (profile as any).workExperienceList : [];
  const portfolioUrl = profile.portfolioUrl || profile.portfolio || "";
  const availability = profile.availability || "Not specified";
  const yearsOfExperience = profile.yearsOfExperience || "";
  const certifications = profile.certifications || [];
  const certificationFiles = Array.isArray((profile as any).certificationFiles) ? (profile as any).certificationFiles : [];
  const cvUrl = profile.cvUrl || "";
  const completedWorks = Number(freelancer.completedWorks ?? profile.completedWorks ?? 0);
  const avatarUrl = profile.avatar ? apiService.getFileUrl(profile.avatar) : null;

  return (
    <AnimatePresence>
      <link
        href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <style>{`
        .font-display { font-family: 'Space Grotesk', sans-serif; }
        .font-body { font-family: 'Inter', sans-serif; }
        /* Scoped to this modal so we don't override Tailwind's bg-* classes globally */
        .profile-modal .glass-card {
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(6,242,242,0.15);
        }
        .profile-modal.mode-dark .glass-card { background: rgba(0,0,0,0.4); }
        .profile-modal.mode-light .glass-card { background: rgba(255,255,255,0.85); }
      `}</style>
      <div className={`profile-modal fixed inset-0 bg-black/60 backdrop-blur-xl z-50 flex items-center justify-center p-4 ${darkMode ? 'mode-dark' : 'mode-light'}`}>
        <motion.div
          className={`w-full max-w-5xl max-h-[90vh] overflow-hidden rounded-2xl glass-card shadow-[0_0_60px_rgba(6,242,242,0.12)] ${darkMode ? "bg-black/70 border-cyan-500/20 text-white" : "bg-white/80 border-cyan-400/20 text-gray-900"
            }`}
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: -30 }}
          transition={{ duration: 0.3, type: "spring", damping: 25, stiffness: 300 }}
        >
          {/* Ambient blobs inside modal */}
          <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
            <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-cyan-500/10 blur-[80px]" />
            <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-blue-500/10 blur-[80px]" />
          </div>

          {/* Header */}
          <div
            className={`sticky top-0 z-10 glass-card backdrop-blur-xl border-b ${darkMode ? "bg-black/60 border-cyan-500/20" : "bg-white/80 border-cyan-400/20"
              }`}
          >
            <div className="max-w-5xl mx-auto px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-center gap-1.5 shrink-0">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={fullName}
                        className="w-16 h-16 rounded-full object-cover border-2 border-cyan-500/40 shadow-lg shadow-cyan-500/20"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-2xl font-bold text-white shadow-lg shadow-cyan-500/20">
                        {fullName.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <AchievementBadge
                      completedWorks={completedWorks}
                      specialBadge={profile.specialBadge}
                      fullName={fullName}
                      darkMode={darkMode}
                      size="md"
                    />
                  </div>
                  <div>
                    <h1 className={`text-2xl font-bold font-display flex items-center gap-2 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`}>
                      {fullName}
                      {isProfileComplete && (
                        <CheckCircle className="w-5 h-5 text-emerald-500" />
                      )}
                    </h1>
                    <p className={`text-sm font-body ${darkMode ? "text-cyan-400" : "text-cyan-700"}`}>{primarySkill || "Freelancer"}</p>
                    {freelancer.status && (
                      <div className="mt-1">
                        <StatusIndicator
                          status={freelancer.status}
                          size="sm"
                          showLabel={true}
                          lastActive={freelancer.lastActive}
                          labelClassName={darkMode ? "text-cyan-300" : "text-cyan-700"}
                          lastActiveClassName="text-gray-400"
                        />
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {onMessage ? (
                    <motion.button
                      onClick={onMessage}
                      className="px-4 py-2 rounded-xl font-bold font-body bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500 transition-all duration-300 shadow-lg shadow-cyan-500/20 flex items-center gap-2"
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <MessageCircle className="w-4 h-4" />
                      Message
                    </motion.button>
                  ) : onInvite ? (
                    <motion.button
                      onClick={onInvite}
                      className="px-4 py-2 rounded-xl font-bold font-body bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500 transition-all duration-300 shadow-lg shadow-cyan-500/20 flex items-center gap-2"
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Send className="w-4 h-4" />
                      {freelancer.engagementStatus === "invited" ? "Invite to Another Job" : "Invite to Job"}
                    </motion.button>
                  ) : null}
                  <button
                    onClick={onClose}
                    className={`p-2 rounded-xl glass-card transition-all hover:bg-cyan-500/10 ${darkMode ? "text-cyan-400 border-cyan-500/30" : "text-cyan-600 border-cyan-400/50"} border`}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="overflow-y-auto max-h-[calc(90vh-120px)] custom-scrollbar">
            <div className="max-w-5xl mx-auto px-6 py-8">
              <div className="space-y-6">
                {/* Bio Section */}
                <div className={`rounded-2xl p-6 glass-card ${darkMode ? "bg-black/40 border-cyan-500/20" : "bg-white/70 border-cyan-400/20"
                  }`}>
                  <h3 className={`text-xl font-bold font-display mb-3 flex items-center gap-2 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`}>
                    <Briefcase className={`w-5 h-5 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`} />
                    About
                  </h3>
                  <p className={`leading-relaxed font-body ${darkMode ? "text-gray-300" : "text-gray-700"}`}>{bio}</p>
                </div>

                {/* Portfolio & Resume/CV */}
                {(portfolioUrl || cvUrl) && (
                  <div className={`grid grid-cols-1 ${portfolioUrl && cvUrl ? "md:grid-cols-2" : ""} gap-6`}>
                    {portfolioUrl && (
                      <div className={`rounded-2xl p-6 glass-card ${darkMode ? "bg-black/40 border-cyan-500/20" : "bg-white/70 border-cyan-400/20"
                        }`}>
                        <h3 className={`text-xl font-bold font-display mb-3 flex items-center gap-2 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`}>
                          <Globe className={`w-5 h-5 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`} />
                          Portfolio
                        </h3>
                        <a
                          href={portfolioUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold font-body bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500 transition-all duration-300 shadow-lg shadow-cyan-500/20"
                        >
                          View Portfolio
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    )}

                    {cvUrl && (
                      <div className={`rounded-2xl p-6 glass-card ${darkMode ? "bg-black/40 border-cyan-500/20" : "bg-white/70 border-cyan-400/20"
                        }`}>
                        <h3 className={`text-xl font-bold font-display mb-3 flex items-center gap-2 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`}>
                          <FileText className={`w-5 h-5 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`} />
                          Resume/CV
                        </h3>
                        <a
                          href={apiService.getFileUrl(cvUrl)}
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold font-body bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500 transition-all duration-300 shadow-lg shadow-cyan-500/20"
                        >
                          <Download className="w-4 h-4" />
                          Download CV
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {/* Skills Section */}
                {skills.length > 0 && (
                  <div className={`rounded-2xl p-6 glass-card ${darkMode ? "bg-black/40 border-cyan-500/20" : "bg-white/70 border-cyan-400/20"
                    }`}>
                    <h3 className={`text-xl font-bold font-display mb-3 flex items-center gap-2 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`}>
                      <Award className={`w-5 h-5 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`} />
                      Skills & Expertise
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {skills.map((skill, index) => (
                        <span
                          key={index}
                          className={`px-3 py-1 rounded-full text-sm font-body glass-card border border-cyan-500/30 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Experience & Education */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {(yearsOfExperience || workExperienceList.length > 0 || experience) && (
                    <div className={`rounded-2xl p-6 glass-card ${darkMode ? "bg-black/40 border-cyan-500/20" : "bg-white/70 border-cyan-400/20"
                      }`}>
                      <h3 className={`text-lg font-bold font-display mb-3 flex items-center gap-2 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`}>
                        <Clock className={`w-5 h-5 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`} />
                        {t.profilesAndApps?.workExperience || "Work Experience"}
                      </h3>
                      {yearsOfExperience && (
                        <p className={`text-xs font-semibold mb-3 font-body ${darkMode ? "text-cyan-300" : "text-cyan-700"}`}>
                          {yearsOfExperience} years total experience
                        </p>
                      )}
                      {workExperienceList.length > 0 ? (
                        <div className="space-y-3">
                          {workExperienceList.map((exp: any, idx: number) => (
                            <div
                              key={idx}
                              className={`p-3.5 rounded-xl border ${darkMode ? "bg-white/[0.03] border-cyan-500/20" : "bg-white/80 border-cyan-200/70"
                                }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h4 className={`font-bold text-sm ${darkMode ? "text-white" : "text-gray-900"}`}>
                                  {exp.title || exp.company || `Experience #${idx + 1}`}
                                </h4>
                                {(exp.startDate || exp.endDate || exp.current) && (
                                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 border border-cyan-500/25">
                                    {exp.startDate || "—"} – {exp.current ? "Present" : exp.endDate || "—"}
                                  </span>
                                )}
                              </div>
                              {exp.company && exp.title && (
                                <p className={`text-xs font-semibold mt-0.5 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`}>
                                  {exp.company}
                                </p>
                              )}
                              {exp.description && (
                                <p className={`mt-1.5 text-xs font-body whitespace-pre-line ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
                                  {exp.description}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : experience ? (
                        <p className={`mt-2 font-body whitespace-pre-line ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
                          {experience}
                        </p>
                      ) : null}
                    </div>
                  )}

                  {(educationList.length > 0 || (education && education !== "Not specified")) && (
                    <div className={`rounded-2xl p-6 glass-card ${darkMode ? "bg-black/40 border-cyan-500/20" : "bg-white/70 border-cyan-400/20"
                      }`}>
                      <h3 className={`text-lg font-bold font-display mb-3 flex items-center gap-2 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`}>
                        <Award className={`w-5 h-5 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`} />
                        Education
                      </h3>
                      {educationList.length > 0 ? (
                        <div className="space-y-3">
                          {educationList.map((edu: any, idx: number) => (
                            <div
                              key={idx}
                              className={`p-3.5 rounded-xl border ${darkMode ? "bg-white/[0.03] border-cyan-500/20" : "bg-white/80 border-cyan-200/70"
                                }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h4 className={`font-bold text-sm ${darkMode ? "text-white" : "text-gray-900"}`}>
                                  {[edu.degree, edu.field].filter(Boolean).join(" — ") || edu.school || `Education #${idx + 1}`}
                                </h4>
                                {(edu.startDate || edu.endDate || edu.current) && (
                                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 border border-cyan-500/25">
                                    {edu.startDate || "—"} – {edu.current ? "Present" : edu.endDate || "—"}
                                  </span>
                                )}
                              </div>
                              {edu.school && (edu.degree || edu.field) && (
                                <p className={`text-xs font-semibold mt-0.5 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`}>
                                  {edu.school}
                                </p>
                              )}
                              {edu.cgpa && (
                                <span className="inline-block mt-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                                  CGPA: {edu.cgpa}
                                </span>
                              )}
                              {edu.description && (
                                <p className={`mt-1.5 text-xs font-body whitespace-pre-line ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
                                  {edu.description}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className={`font-body whitespace-pre-line ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
                          {education}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Certifications */}
                {(certifications.length > 0 || certificationFiles.length > 0) && (
                  <div className={`rounded-2xl p-6 glass-card ${darkMode ? "bg-black/40 border-cyan-500/20" : "bg-white/70 border-cyan-400/20"
                    }`}>
                    <h3 className={`text-xl font-bold font-display mb-3 flex items-center gap-2 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`}>
                      <Star className={`w-5 h-5 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`} />
                      Certifications
                    </h3>
                    {certifications.length > 0 && (
                      <ul className="space-y-2 mb-3">
                        {certifications.map((cert, index) => (
                          <li key={index} className={`font-body flex items-center gap-2 ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                            {cert}
                          </li>
                        ))}
                      </ul>
                    )}
                    {certificationFiles.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {certificationFiles.map((cf: any, index: number) => {
                          const resolvedUrl = apiService.getFileUrl(cf.fileUrl);
                          const isPdf = cf.fileType === "pdf" || String(cf.fileUrl || "").toLowerCase().endsWith(".pdf");
                          return (
                            <a
                              key={index}
                              href={resolvedUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`flex items-center gap-3 p-3 rounded-xl border transition-all hover:border-cyan-400/50 ${darkMode ? "bg-white/[0.03] border-cyan-500/20" : "bg-white/80 border-cyan-200/70"
                                }`}
                            >
                              {isPdf ? (
                                <div className="w-11 h-11 rounded-lg bg-red-500/15 border border-red-500/30 flex items-center justify-center shrink-0">
                                  <FileText className="w-5 h-5 text-red-400" />
                                </div>
                              ) : (
                                <img
                                  src={resolvedUrl}
                                  alt={cf.title || cf.fileName || "Certification"}
                                  className="w-11 h-11 rounded-lg object-cover border border-cyan-500/30 shrink-0"
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <p className={`text-sm font-semibold truncate ${darkMode ? "text-white" : "text-gray-900"}`}>
                                  {cf.title || cf.fileName || "Certification"}
                                </p>
                                <p className="text-xs text-cyan-400 flex items-center gap-1 mt-0.5">
                                  <span>{isPdf ? "View PDF" : "View Image"}</span>
                                  <ExternalLink className="w-3 h-3" />
                                </p>
                              </div>
                            </a>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Availability & Location */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className={`rounded-2xl p-6 glass-card ${darkMode ? "bg-black/40 border-cyan-500/20" : "bg-white/70 border-cyan-400/20"
                    }`}>
                    <h3 className={`text-lg font-bold font-display mb-3 flex items-center gap-2 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`}>
                      <Calendar className={`w-5 h-5 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`} />
                      Availability
                    </h3>
                    <p className={`font-body ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
                      {availability}
                    </p>
                  </div>

                  <div className={`rounded-2xl p-6 glass-card ${darkMode ? "bg-black/40 border-cyan-500/20" : "bg-white/70 border-cyan-400/20"
                    }`}>
                    <h3 className={`text-lg font-bold font-display mb-3 flex items-center gap-2 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`}>
                      <MapPin className={`w-5 h-5 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`} />
                      Location
                    </h3>
                    <p className={`font-body ${darkMode ? "text-gray-300" : "text-gray-700"}`}>{location}</p>
                  </div>
                </div>

                {/* Client Feedback */}
                <FreelancerFeedbackList
                  feedbacks={feedbacks}
                  darkMode={darkMode}
                  currentUserId={currentUser?._id}
                  isAdmin={isAdmin}
                  canAddFeedback={Boolean(
                    currentUser?._id &&
                    freelancer?._id &&
                    String(currentUser._id) !== String(freelancer._id) &&
                    (freelancer.contactUnlocked ||
                      freelancer.engagementStatus === "engaged" ||
                      isAdmin)
                  )}
                  onAddFeedback={async (comment, rating, jobTitle) => {
                    if (!freelancer?._id) return;
                    const res = await apiService.addProfileFeedback(
                      freelancer._id,
                      comment,
                      rating,
                      jobTitle
                    );
                    setFeedbacks(res.feedbacks || []);
                  }}
                  onEditFeedback={async (fb, comment, rating) => {
                    if (!fb._id || !freelancer?._id) return;
                    const res = await apiService.updateProfileFeedback(
                      freelancer._id,
                      fb._id,
                      comment,
                      rating
                    );
                    setFeedbacks(res.feedbacks || []);
                  }}
                  onDeleteFeedback={async (fb) => {
                    if (!fb._id || !freelancer?._id) return;
                    const res = await apiService.deleteProfileFeedback(
                      freelancer._id,
                      fb._id
                    );
                    setFeedbacks(res.feedbacks || []);
                  }}
                />

                {/* Contact & Social Links */}
                <div className={`rounded-2xl p-6 glass-card ${darkMode ? "bg-black/40 border-cyan-500/20" : "bg-white/70 border-cyan-400/20"
                  }`}>
                  <h3 className={`text-xl font-bold font-display mb-3 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`}>{t.components?.contactAndLinks || "Contact & Links"}</h3>
                  {freelancer.contactUnlocked === false && freelancer.engagementStatus !== "engaged" ? (
                    <div className={`flex items-start gap-2.5 text-sm font-body ${darkMode ? "text-gray-300" : "text-gray-600"}`}>
                      <Lock className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                      <span>
                        Direct contact details, CV download, and messaging unlock once this freelancer accepts your job invitation or applies to your open job.
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {freelancer.email && (
                        <div className="flex items-center gap-2">
                          <Mail className={`w-4 h-4 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`} />
                          <span className={`font-body ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
                            {freelancer.email}
                          </span>
                        </div>
                      )}
                      {profile.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className={`w-4 h-4 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`} />
                          <span className={`font-body ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
                            {profile.phone}
                          </span>
                        </div>
                      )}
                      {(profile.linkedinUrl || profile.linkedin) && (
                        <a
                          href={profile.linkedinUrl || profile.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`flex items-center gap-2 font-body transition-colors ${darkMode ? "text-cyan-400 hover:text-cyan-300" : "text-cyan-700 hover:text-cyan-800"}`}
                        >
                          <Linkedin className="w-4 h-4" />
                          LinkedIn Profile
                        </a>
                      )}
                      {(profile.githubUrl || profile.github) && (
                        <a
                          href={profile.githubUrl || profile.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`flex items-center gap-2 font-body transition-colors ${darkMode ? "text-cyan-400 hover:text-cyan-300" : "text-cyan-700 hover:text-cyan-800"}`}
                        >
                          <Github className="w-4 h-4" />
                          GitHub Profile
                        </a>
                      )}
                      {profile.websiteUrl && (
                        <a
                          href={profile.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`flex items-center gap-2 font-body transition-colors ${darkMode ? "text-cyan-400 hover:text-cyan-300" : "text-cyan-700 hover:text-cyan-800"}`}
                        >
                          <Globe className="w-4 h-4" />
                          Website
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default FreelancerProfileModal;
