import React, { useEffect, useState, useMemo, useCallback } from "react";
import apiService from "../services/api";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import { useWebSocket } from "../context/WebSocketContext";
import { useTranslation } from "../hooks/useTranslation";
import { JobRowSkeleton, Skeleton } from "../components/Skeleton";
// import Messaging from "../components/Messaging";
import {
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Download,
  Mail,
  Calendar,
  FileText,
  User,
  Filter,
  Search,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Globe,
  Star,
  X,
  Loader2,
  Pencil,
  Trash2,
  Plus,
} from "lucide-react";
import MessageModal from "../components/MessageModal";
import { FreelancerFeedback } from "../types";

interface Application {
  _id: string;
  job: string;
  jobTitle: string;
  company?: string;
  applicant: {
    _id: string;
    email: string;
    profile?: {
      firstName?: string;
      lastName?: string;
      phone?: string;
      skills?: string[];
      experience?: string;
      education?: string;
      feedbacks?: FreelancerFeedback[];
    };
  };
  applicantEmail: string;
  coverLetter: string;
  cvUrl: string;
  portfolioUrl?: string;
  appliedAt: string;
  status: "pending" | "in_review" | "hired" | "rejected";
  notes?: string;
  clientFeedback?: {
    comment?: string;
    rating?: number;
    submittedAt?: string;
    updatedAt?: string;
  };
}

// Error Boundary Component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 text-red-500 bg-red-100 rounded-lg">
          Something went wrong. Please try again later.
        </div>
      );
    }
    return this.props.children;
  }
}

// Memoized Application Card Component
const ApplicationCard = React.memo(
  ({
    application,
    darkMode,
    expandedApplication,
    setExpandedApplication,
    handleStatusUpdate,
    handleDownloadCV,
    handleOpenPortfolio,
    updating,
    notificationStatus,
    onMessageFreelancer,
    onOpenFeedback,
    onDeleteFeedback,
  }: {
    application: Application;
    darkMode: boolean;
    expandedApplication: string | null;
    setExpandedApplication: (id: string | null) => void;
    handleStatusUpdate: (
      id: string,
      status: Application["status"],
      notes?: string
    ) => void;
    handleDownloadCV: (cvUrl: string, applicantName: string) => void;
    handleOpenPortfolio: (portfolioUrl: string) => void;
    updating: { [key: string]: Application["status"] | undefined };
    notificationStatus: {
      [key: string]: { success: boolean; message: string } | null;
    };
    onMessageFreelancer: (receiverId: string, defaultMessage?: string) => void;
    onOpenFeedback: (application: Application, feedback?: FreelancerFeedback | null) => void;
    onDeleteFeedback: (application: Application, feedbackId: string) => void;
  }) => {
    const appFeedbacks = useMemo(() => {
      const list = Array.isArray(application.applicant?.profile?.feedbacks)
        ? application.applicant.profile!.feedbacks!
        : [];
      return list
        .filter((item) => String(item.applicationId) === String(application._id))
        .sort(
          (a, b) =>
            new Date(b.updatedAt || b.createdAt || 0).getTime() -
            new Date(a.updatedAt || a.createdAt || 0).getTime()
        );
    }, [application._id, application.applicant?.profile?.feedbacks]);
    const formatDate = useCallback((dateString: string) => {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    }, []);

    const getStatusColor = useCallback((status: string) => {
      switch (status) {
        case "pending":
          return "bg-gradient-to-r from-yellow-400 to-yellow-600 text-white border-yellow-400/20";
        case "in_review":
          return "bg-gradient-to-r from-blue-400 to-blue-600 text-white border-blue-400/20";
        case "hired":
          return "bg-gradient-to-r from-green-400 to-green-600 text-white border-green-400/20";
        case "rejected":
          return "bg-gradient-to-r from-red-400 to-red-600 text-white border-red-400/20";
        default:
          return "bg-gradient-to-r from-gray-400 to-gray-600 text-white border-gray-400/20";
      }
    }, []);

    const getStatusIcon = useCallback((status: string) => {
      switch (status) {
        case "pending":
          return Clock;
        case "in_review":
          return Eye;
        case "hired":
          return CheckCircle;
        case "rejected":
          return XCircle;
        default:
          return Clock;
      }
    }, []);

    const isExpanded = expandedApplication === application._id;
    const StatusIcon = getStatusIcon(application.status);

    const [messageText, setMessageText] = React.useState("Hello, thanks for applying. While this role wasn't a fit, I'd like to keep in touch.");

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className={`rounded-xl sm:rounded-2xl p-4 sm:p-6 glass-card transition-all duration-300 relative overflow-hidden group ${darkMode
          ? "bg-black/50 border-cyan-500/20"
          : "bg-white/70 border-cyan-400/20 shadow-sm shadow-cyan-400/5"
          }`}
        whileHover={{
          scale: 1.02,
          boxShadow: darkMode
            ? "0 25px 50px rgba(6, 242, 242, 0.1)"
            : "0 25px 50px rgba(6, 242, 242, 0.12)",
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-3">
              <h3
                className="text-lg sm:text-xl font-bold font-display cyan-gradient-text"
              >
                {application.jobTitle}
              </h3>
              <span
                className={`inline-flex items-center gap-1 px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium border ${getStatusColor(
                  application.status
                )} shadow-md`}
              >
                <StatusIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">{application.status.replace("_", " ").toUpperCase()}</span>
                <span className="sm:hidden">{application.status.split('_')[0]}</span>
              </span>
            </div>

            {application.status === "rejected" && (
              <div className={`mt-2 p-3 rounded-xl border glass-card ${darkMode ? "bg-black/30 border-cyan-500/20" : "bg-gray-50/80 border-cyan-400/20"}`}>
                <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                  <input
                    type="text"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    className={`flex-1 px-3 py-2 rounded-lg border text-sm font-body ${darkMode ? "bg-black/50 border-cyan-500/30 text-white placeholder-gray-500 focus:border-cyan-400" : "bg-white/80 border-gray-300 text-black placeholder-gray-500 focus:border-cyan-400"} focus:outline-none focus:ring-2 focus:ring-cyan-500/20 transition-all`}
                    placeholder="Write a quick message to the freelancer"
                  />
                  <motion.button
                    onClick={() => application.applicant?._id && onMessageFreelancer(application.applicant._id, messageText)}
                    className="px-4 py-2 rounded-lg font-medium font-body bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/20"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    Message freelancer
                  </motion.button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="flex items-center gap-2 font-body">
                <User className={`w-4 h-4 ${darkMode ? "text-cyan-400" : "text-cyan-600"}`} />
                <span className={`text-sm font-medium ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                  Applicant:
                </span>
                <span className={`text-sm font-medium ${darkMode ? "text-white" : "text-gray-900"}`}>
                  {application.applicant?.profile?.firstName || application.applicant?.profile?.lastName
                    ? `${application.applicant?.profile?.firstName ?? ""} ${application.applicant?.profile?.lastName ?? ""}`.trim()
                    : "Unknown Applicant"}{" "}
                  ({application.applicantEmail || application.applicant?.email || "No email"})
                </span>
              </div>
              <div className="flex items-center gap-2 font-body">
                <Calendar className={`w-4 h-4 ${darkMode ? "text-cyan-400" : "text-cyan-600"}`} />
                <span className={`text-sm font-medium ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                  Applied:
                </span>
                <span className={`text-sm font-medium ${darkMode ? "text-white" : "text-gray-900"}`}>
                  {formatDate(application.appliedAt)}
                </span>
              </div>
            </div>

            {application.coverLetter && (
              <div className={`mb-4 p-3 rounded-xl glass-card ${darkMode ? "bg-white/[0.02] border-cyan-500/10" : "bg-gray-50/50 border-cyan-400/10"} border`}>
                <p className={`text-xs font-semibold font-body mb-1.5 ${darkMode ? "text-cyan-400" : "text-cyan-600"}`}>
                  Cover Letter
                </p>
                <p className={`text-sm leading-relaxed font-body line-clamp-2 ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
                  {application.coverLetter}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 sm:gap-4">
              <motion.button
                onClick={() =>
                  setExpandedApplication(isExpanded ? null : application._id)
                }
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg glass-card font-body text-sm transition-all ${darkMode
                  ? "text-cyan-300 hover:text-white border border-cyan-500/30 hover:bg-cyan-500/10"
                  : "text-cyan-700 hover:text-cyan-600 border border-cyan-400/30 hover:bg-cyan-50/50"
                  }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <MessageSquare className="w-4 h-4" />
                <span className="hidden sm:inline">{isExpanded ? "Hide Details" : "View Details"}</span>
                <span className="sm:hidden">{isExpanded ? "Hide" : "View"}</span>
                {isExpanded ? (
                  <ChevronUp
                    className={`w-4 h-4 ${darkMode ? "text-white" : "text-black"
                      }`}
                  />
                ) : (
                  <ChevronDown
                    className={`w-4 h-4 ${darkMode ? "text-white" : "text-black"
                      }`}
                  />
                )}
              </motion.button>

              {application.cvUrl && (
                <motion.button
                  onClick={() =>
                    handleDownloadCV(
                      application.cvUrl,
                      `${application.applicant?.profile?.firstName ?? ""}_${application.applicant?.profile?.lastName ?? ""
                      }`
                    )
                  }
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg glass-card font-body text-sm transition-all ${darkMode
                    ? "text-cyan-300 hover:text-white border border-cyan-500/30 hover:bg-cyan-500/10"
                    : "text-cyan-700 hover:text-cyan-600 border border-cyan-400/30 hover:bg-cyan-50/50"
                    }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Download CV</span>
                  <span className="sm:hidden">CV</span>
                </motion.button>
              )}

              {application.portfolioUrl && (
                <motion.button
                  onClick={() => handleOpenPortfolio(application.portfolioUrl!)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg glass-card font-body text-sm transition-all ${darkMode
                    ? "text-emerald-300 hover:text-white border border-emerald-500/30 hover:bg-emerald-500/10"
                    : "text-emerald-700 hover:text-emerald-600 border border-emerald-400/30 hover:bg-emerald-50/50"
                    }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Globe className="w-4 h-4" />
                  <span className="hidden sm:inline">View Portfolio</span>
                  <span className="sm:hidden">Portfolio</span>
                </motion.button>
              )}

              {/* Message Button */}
              <motion.button
                onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                  e.stopPropagation();
                  if (application.applicant?._id) onMessageFreelancer(application.applicant._id);
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg glass-card font-body text-sm transition-all ${darkMode
                  ? "text-purple-300 hover:text-white border border-purple-500/30 hover:bg-purple-500/10"
                  : "text-purple-700 hover:text-purple-600 border border-purple-400/30 hover:bg-purple-50/50"
                  }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Mail className="w-4 h-4" />
                <span className="hidden sm:inline">Message</span>
                <span className="sm:hidden">Msg</span>
              </motion.button>
            </div>

            {notificationStatus[application._id] && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`mt-4 p-3 rounded-lg ${notificationStatus[application._id]?.success
                  ? "bg-green-500/20 text-green-500"
                  : "bg-red-500/20 text-red-500"
                  }`}
              >
                {notificationStatus[application._id]?.message}
              </motion.div>
            )}
          </div>

          <div className="flex flex-col gap-2 lg:ml-4 mt-4 lg:mt-0">
            {application.status === "pending" && (
              <>
                <motion.button
                  onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                    e.stopPropagation();
                    handleStatusUpdate(application._id, "in_review");
                  }}
                  disabled={Boolean(updating[application._id])}
                  className="px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold font-body bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500 transition-all duration-300 shadow-lg shadow-cyan-500/20 disabled:opacity-50"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {updating[application._id] === "in_review" ? "Updating..." : "In Review"}
                </motion.button>
                <motion.button
                  onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                    e.stopPropagation();
                    handleStatusUpdate(application._id, "hired");
                  }}
                  disabled={Boolean(updating[application._id])}
                  className="px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold font-body bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-400 hover:to-emerald-500 transition-all duration-300 shadow-lg shadow-green-500/20 disabled:opacity-50"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {updating[application._id] === "hired" ? "Hiring..." : "Hire"}
                </motion.button>
                <motion.button
                  onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                    e.stopPropagation();
                    handleStatusUpdate(application._id, "rejected");
                  }}
                  disabled={Boolean(updating[application._id])}
                  className="px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold font-body bg-gradient-to-r from-red-500 to-rose-600 text-white hover:from-red-400 hover:to-rose-500 transition-all duration-300 shadow-lg shadow-red-500/20 disabled:opacity-50"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {updating[application._id] === "rejected" ? "Rejecting..." : "Reject"}
                </motion.button>
                {application.applicant?._id && (
                  <motion.button
                    onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                      e.stopPropagation();
                      onOpenFeedback(application, null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold font-body bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-400 hover:to-orange-400 transition-all duration-300 shadow-lg shadow-amber-500/20"
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {appFeedbacks.length > 0 ? (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Feedback ({appFeedbacks.length})</span>
                      </>
                    ) : (
                      <span>Feedback</span>
                    )}
                  </motion.button>
                )}
              </>
            )}

            {application.status === "in_review" && (
              <>
                <motion.button
                  onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                    e.stopPropagation();
                    console.log(`Hire button clicked for application ${application._id}`);
                    handleStatusUpdate(application._id, "hired");
                  }}
                  disabled={Boolean(updating[application._id])}
                  className="px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold font-body bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-400 hover:to-emerald-500 transition-all duration-300 shadow-lg shadow-green-500/20 disabled:opacity-50"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {updating[application._id] === "hired" ? "Hiring..." : "Hire"}
                </motion.button>
                <motion.button
                  onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                    e.stopPropagation();
                    handleStatusUpdate(application._id, "rejected");
                  }}
                  disabled={Boolean(updating[application._id])}
                  className="px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold font-body bg-gradient-to-r from-red-500 to-rose-600 text-white hover:from-red-400 hover:to-rose-500 transition-all duration-300 shadow-lg shadow-red-500/20 disabled:opacity-50"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {updating[application._id] === "rejected" ? "Rejecting..." : "Reject"}
                </motion.button>
                {application.applicant?._id && (
                  <motion.button
                    onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                      e.stopPropagation();
                      onOpenFeedback(application, null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold font-body bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-400 hover:to-orange-400 transition-all duration-300 shadow-lg shadow-amber-500/20"
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {appFeedbacks.length > 0 ? (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Feedback ({appFeedbacks.length})</span>
                      </>
                    ) : (
                      <span>Feedback</span>
                    )}
                  </motion.button>
                )}
              </>
            )}

            {(application.status === "hired" ||
              application.status === "rejected") && (
              <>
                <motion.button
                  onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                    e.stopPropagation();
                    handleStatusUpdate(application._id, "pending");
                  }}
                  disabled={Boolean(updating[application._id])}
                  className="px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold font-body bg-gradient-to-r from-gray-500 to-gray-600 text-white hover:from-gray-400 hover:to-gray-500 transition-all duration-300 shadow-lg disabled:opacity-50"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {updating[application._id] === "pending" ? "Resetting..." : "Reset to Pending"}
                </motion.button>
                {application.applicant?._id && (application.status === "hired" || appFeedbacks.length > 0 || Boolean(application.clientFeedback?.comment)) && (
                  <motion.button
                    onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                      e.stopPropagation();
                      onOpenFeedback(application, null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold font-body bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-400 hover:to-orange-400 transition-all duration-300 shadow-lg shadow-amber-500/20"
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {appFeedbacks.length > 0 ? (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Feedback ({appFeedbacks.length})</span>
                      </>
                    ) : (
                      <span>Feedback</span>
                    )}
                  </motion.button>
                )}
              </>
            )}
          </div>
        </div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 pt-6 border-t border-cyan-500/20"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold font-display text-sm cyan-gradient-text mb-3">
                    Applicant Information
                  </h4>
                  <div className="space-y-2.5 text-sm font-body">
                    <div className={`flex items-center gap-2 p-2 rounded-lg glass-card ${darkMode ? "bg-white/[0.02]" : "bg-gray-50/50"}`}>
                      <Mail className={`w-4 h-4 ${darkMode ? "text-cyan-400" : "text-cyan-600"}`} />
                      <span className={`${darkMode ? "text-gray-300" : "text-gray-700"}`}>
                        {application.applicantEmail}
                      </span>
                    </div>
                    {application.applicant?.profile?.phone && (
                      <div className={`flex items-center gap-2 p-2 rounded-lg glass-card ${darkMode ? "bg-white/[0.02]" : "bg-gray-50/50"}`}>
                        <span className={`text-xs font-medium ${darkMode ? "text-gray-500" : "text-gray-400"}`}>
                          Phone:
                        </span>
                        <span className={`${darkMode ? "text-gray-200" : "text-gray-800"}`}>
                          {application.applicant.profile.phone}
                        </span>
                      </div>
                    )}
                    {application.applicant?.profile?.experience && (
                      <div className={`flex items-center gap-2 p-2 rounded-lg glass-card ${darkMode ? "bg-white/[0.02]" : "bg-gray-50/50"}`}>
                        <span className={`text-xs font-medium ${darkMode ? "text-gray-500" : "text-gray-400"}`}>
                          Experience:
                        </span>
                        <span className={`${darkMode ? "text-gray-200" : "text-gray-800"}`}>
                          {application.applicant.profile.experience}
                        </span>
                      </div>
                    )}
                    {application.applicant?.profile?.education && (
                      <div className={`flex items-center gap-2 p-2 rounded-lg glass-card ${darkMode ? "bg-white/[0.02]" : "bg-gray-50/50"}`}>
                        <span className={`text-xs font-medium ${darkMode ? "text-gray-500" : "text-gray-400"}`}>
                          Education:
                        </span>
                        <span className={`${darkMode ? "text-gray-200" : "text-gray-800"}`}>
                          {application.applicant.profile.education}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold font-display text-sm cyan-gradient-text mb-3">
                    Skills
                  </h4>
                  {application.applicant?.profile?.skills &&
                    application.applicant.profile.skills.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {application.applicant.profile.skills.map(
                        (skill, index) => (
                          <span
                            key={index}
                            className={`px-3 py-1.5 text-xs rounded-lg font-medium font-body ${darkMode
                              ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                              : "bg-cyan-100/80 text-cyan-700 border border-cyan-200 shadow-sm"
                              }`}
                          >
                            {skill}
                          </span>
                        )
                      )}
                    </div>
                  ) : (
                    <p
                      className={`${darkMode ? "text-gray-500" : "text-gray-400"
                        } text-sm font-body`}
                    >
                      No skills listed
                    </p>
                  )}
                </div>
              </div>

              {application.coverLetter && (
                <div className="mt-6">
                  <h4 className="font-semibold font-display text-sm cyan-gradient-text mb-3">
                    Cover Letter
                  </h4>
                  <div
                    className={`glass-card border rounded-xl p-4 ${darkMode
                      ? "bg-white/[0.02] border-cyan-500/20"
                      : "bg-white/70 border-cyan-400/20 shadow-sm shadow-cyan-400/5"
                      }`}
                  >
                    <p
                      className={`whitespace-pre-wrap text-sm font-body leading-relaxed ${darkMode ? "text-gray-300" : "text-gray-700"
                        }`}
                    >
                      {application.coverLetter}
                    </p>
                  </div>
                </div>
              )}

              {application.notes && (
                <div className="mt-6">
                  <h4 className="font-semibold font-display text-sm cyan-gradient-text mb-3">
                    Notes
                  </h4>
                  <div
                    className={`glass-card border rounded-xl p-4 ${darkMode
                      ? "bg-yellow-500/5 border-yellow-500/20"
                      : "bg-yellow-50/80 border-yellow-200/60 shadow-sm"
                      }`}
                  >
                    <p
                      className={`text-sm font-body leading-relaxed ${darkMode ? "text-gray-300" : "text-gray-700"
                        }`}
                    >
                      {application.notes}
                    </p>
                  </div>
                </div>
              )}

              {(appFeedbacks.length > 0 || application.clientFeedback?.comment) && (
                <div className="mt-6">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h4 className="font-semibold font-display text-sm cyan-gradient-text">
                      Feedback Published to Freelancer Profile ({appFeedbacks.length || 1})
                    </h4>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenFeedback(application, null);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-500/15 border border-amber-500/30 text-amber-400 hover:bg-amber-500/25 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Feedback
                    </button>
                  </div>
                  <div className="space-y-3">
                    {(appFeedbacks.length > 0
                      ? appFeedbacks
                      : [
                          {
                            _id: "legacy",
                            comment: application.clientFeedback!.comment || "",
                            rating: application.clientFeedback!.rating,
                            updatedAt: application.clientFeedback!.updatedAt,
                          } as FreelancerFeedback,
                        ]
                    ).map((fb, idx) => (
                      <div
                        key={fb._id || `legacy-${idx}`}
                        className={`glass-card border rounded-xl p-4 ${
                          darkMode
                            ? "bg-amber-500/10 border-amber-500/25"
                            : "bg-amber-50/80 border-amber-200 shadow-sm"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2">
                            {typeof fb.rating === "number" && fb.rating >= 1 && (
                              <div className="flex items-center gap-0.5">
                                {[1, 2, 3, 4, 5].map((n) => (
                                  <Star
                                    key={n}
                                    className={`w-3.5 h-3.5 ${
                                      n <= Number(fb.rating)
                                        ? "fill-amber-400 text-amber-400"
                                        : "text-gray-500"
                                    }`}
                                  />
                                ))}
                              </div>
                            )}
                            {(fb.updatedAt || fb.createdAt) && (
                              <span
                                className={`text-[11px] ${
                                  darkMode ? "text-gray-400" : "text-gray-600"
                                }`}
                              >
                                {new Date(
                                  fb.updatedAt || fb.createdAt || ""
                                ).toLocaleDateString("en-US", {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                })}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenFeedback(application, fb);
                              }}
                              title="Edit feedback"
                              aria-label="Edit feedback"
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors ${
                                darkMode
                                  ? "border-white/15 text-amber-300 hover:bg-amber-500/20"
                                  : "border-slate-200 text-amber-700 hover:bg-amber-100"
                              }`}
                            >
                              <Pencil className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteFeedback(application, fb._id || "legacy");
                              }}
                              title="Delete feedback"
                              aria-label="Delete feedback"
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors ${
                                darkMode
                                  ? "border-white/15 text-red-400 hover:bg-red-500/20"
                                  : "border-slate-200 text-red-600 hover:bg-red-50"
                              }`}
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                        <p
                          className={`text-sm font-body leading-relaxed whitespace-pre-wrap ${
                            darkMode ? "text-gray-200" : "text-gray-800"
                          }`}
                        >
                          {fb.comment}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  }
);

ApplicationCard.displayName = "ApplicationCard";

const ApplicationsManagementMongo: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const t = useTranslation();
  const { onNewApplication, offNewApplication } = useWebSocket();
  const [applications, setApplications] = useState<Application[]>(
    () => (apiService.peekMyJobsApplications() as Application[] | null) || []
  );
  const [loading, setLoading] = useState(
    () => apiService.peekMyJobsApplications() === null
  );
  const [activeTab, setActiveTab] = useState<
    "all" | "pending" | "in_review" | "hired" | "rejected"
  >("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedJob, setSelectedJob] = useState<string>("all");
  const [expandedApplication, setExpandedApplication] = useState<string | null>(
    null
  );
  const [showFilters, setShowFilters] = useState(false);
  const [updating, setUpdating] = useState<{ [key: string]: Application["status"] | undefined }>({});
  const [notificationStatus, setNotificationStatus] = useState<{
    [key: string]: { success: boolean; message: string } | null;
  }>({});
  const [showMessaging, setShowMessaging] = useState(false);
  const [messagingReceiverId, setMessagingReceiverId] = useState<string | undefined>(undefined);
  const [messagingInitialMessage, setMessagingInitialMessage] = useState<string | undefined>(undefined);

  const handleMessageFreelancer = useCallback((receiverId: string, defaultMessage?: string) => {
    setMessagingReceiverId(receiverId);
    setMessagingInitialMessage(defaultMessage || "");
    setShowMessaging(true);
  }, []);
  
  // Memoized freelancer object for the messaging modal
  const messagingFreelancer = useMemo(() => {
    if (!messagingReceiverId) return undefined;
    const app = applications.find((a) => a.applicant?._id === messagingReceiverId);
    if (!app || !app.applicant) return undefined;
    // Map applicant to FreelancerWithStatus shape
    return {
      _id: app.applicant._id,
      email: app.applicant.email,
      profile: app.applicant.profile || {},
    } as any;
  }, [messagingReceiverId, applications]);

  const tabs = [
    { id: "all", label: t.profilesAndApps?.allApplications || "All Applications", count: 0, icon: Users },
    { id: "pending", label: t.profilesAndApps?.pending || "Pending", count: 0, icon: Clock },
    { id: "in_review", label: t.profilesAndApps?.inReview || "In Review", count: 0, icon: Eye },
    { id: "hired", label: t.profilesAndApps?.hired || "Hired", count: 0, icon: CheckCircle },
    { id: "rejected", label: t.profilesAndApps?.rejected || "Rejected", count: 0, icon: XCircle },
  ];

  // Optimized data fetching - single API call instead of N+1 queries
  const fetchApplications = useCallback(async () => {
    // If user is not authenticated, ensure loading stops and optionally navigate to login
    if (!apiService.isAuthenticated()) {
      console.warn("Not authenticated: skipping applications fetch and stopping loading state.");
      setLoading(false);
      return;
    }

    const hasCached = apiService.peekMyJobsApplications() !== null;
    try {
      if (!hasCached) setLoading(true);
      const allApplications = await apiService.getMyJobsApplications(hasCached);
      setApplications(allApplications);
    } catch (error) {
      console.error("Error fetching applications:", error);
      if (!hasCached) {
        setNotificationStatus((prev) => ({
          ...prev,
          global: {
            success: false,
            message: "Failed to load applications. Please try again.",
          },
        }));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  // Listen for real-time new application events
  useEffect(() => {
    const handleNewApplication = (data: any) => {
      console.log('New application received:', data);
      if (data.application) {
        // Add the new application to the state
        setApplications(prev => [data.application, ...prev]);

        // Show a notification
        setNotificationStatus(prev => ({
          ...prev,
          global: {
            success: true,
            message: `New application received for "${data.application.jobTitle}" from ${data.application.applicantEmail}!`,
          },
        }));

        // Clear the notification after 5 seconds
        setTimeout(() => {
          setNotificationStatus(prev => {
            const newState = { ...prev };
            delete newState.global;
            return newState;
          });
        }, 5000);
      }
    };

    onNewApplication(handleNewApplication);

    return () => {
      offNewApplication(handleNewApplication);
    };
  }, [onNewApplication, offNewApplication]);

  // Auto-expand newly submitted application and optionally focus job
  useEffect(() => {
    const state = location.state as any;
    if (!applications.length || !state) return;
    const { previewApplicationId, focusJobId } = state;
    if (previewApplicationId) {
      setExpandedApplication(previewApplicationId);
      const app = applications.find((a) => a._id === previewApplicationId);
      if (app) {
        setSelectedJob(app.jobTitle);
      }
    } else if (focusJobId) {
      const appForJob = applications.find((a) => a.job === focusJobId);
      if (appForJob) {
        setSelectedJob(appForJob.jobTitle);
      }
    }
    // We do not clear navigation state here to preserve back navigation
  }, [applications, location.state]);

  // Memoized filtered applications
  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const matchesTab = activeTab === "all" || app.status === activeTab;
      const matchesSearch =
        (app.jobTitle || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (app.applicantEmail || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (app.coverLetter || "").toLowerCase().includes(searchTerm.toLowerCase());
      const matchesJob = selectedJob === "all" || app.jobTitle === selectedJob;
      return matchesTab && matchesSearch && matchesJob;
    });
  }, [applications, activeTab, searchTerm, selectedJob]);

  // Memoized tab counts
  const tabCounts = useMemo(() => {
    return tabs.map((tab) => {
      if (tab.id === "all") return applications.length;
      return applications.filter((app) => app.status === tab.id).length;
    });
  }, [applications]);

  // Memoized unique job titles for filter
  const uniqueJobTitles = useMemo(() => {
    return Array.from(new Set(applications.map((app) => app.jobTitle)));
  }, [applications]);

  // Close messaging modal and clear state
  const handleCloseMessaging = useCallback(() => {
    setShowMessaging(false);
    setMessagingReceiverId(undefined);
    setMessagingInitialMessage(undefined);
  }, []);

  const [feedbackTarget, setFeedbackTarget] = useState<Application | null>(null);
  const [editingFeedbackId, setEditingFeedbackId] = useState<string | null>(null);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [feedbackRating, setFeedbackRating] = useState<number | null>(null);
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const handleOpenFeedback = useCallback(
    (application: Application, feedback?: FreelancerFeedback | null) => {
      setFeedbackTarget(application);
      if (feedback && feedback._id) {
        setEditingFeedbackId(feedback._id);
        setFeedbackComment(feedback.comment || "");
        setFeedbackRating(typeof feedback.rating === "number" ? feedback.rating : null);
      } else {
        setEditingFeedbackId(null);
        setFeedbackComment("");
        setFeedbackRating(null);
      }
      setFeedbackError(null);
    },
    []
  );

  const syncApplicantFeedbacks = useCallback(
    (
      applicationId: string,
      applicantId: string | undefined,
      updatedFeedbacks: FreelancerFeedback[],
      updatedClientFeedback: Application["clientFeedback"]
    ) => {
      setApplications((prev) =>
        prev.map((app) => {
          const isSameApp = app._id === applicationId;
          const isSameApplicant =
            applicantId && app.applicant?._id && String(app.applicant._id) === String(applicantId);
          if (!isSameApp && !isSameApplicant) return app;
          return {
            ...app,
            ...(isSameApp ? { clientFeedback: updatedClientFeedback } : {}),
            applicant: {
              ...app.applicant,
              profile: {
                ...app.applicant?.profile,
                feedbacks: updatedFeedbacks,
              },
            },
          };
        })
      );
    },
    []
  );

  const handleDeleteFeedback = useCallback(
    async (application: Application, feedbackId: string) => {
      const confirmed = window.confirm(
        "Delete this feedback entry from the freelancer's profile? This cannot be undone."
      );
      if (!confirmed) return;

      try {
        const res = await apiService.deleteApplicationFeedback(
          application._id,
          feedbackId
        );
        syncApplicantFeedbacks(
          application._id,
          application.applicant?._id,
          res?.feedbacks || [],
          res?.application?.clientFeedback
        );
        setNotificationStatus((prev) => ({
          ...prev,
          [application._id]: {
            success: true,
            message: "Feedback deleted from the freelancer's profile.",
          },
        }));
      } catch (err: any) {
        setNotificationStatus((prev) => ({
          ...prev,
          [application._id]: {
            success: false,
            message:
              err?.response?.data?.message ||
              "Failed to delete feedback. Please try again.",
          },
        }));
      }
    },
    [syncApplicantFeedbacks]
  );

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackTarget) return;
    const trimmed = feedbackComment.trim();
    if (!trimmed) {
      setFeedbackError("Please write feedback before saving, or click Cancel.");
      return;
    }

    setFeedbackSubmitting(true);
    setFeedbackError(null);
    try {
      const res = editingFeedbackId
        ? await apiService.updateApplicationFeedback(
            feedbackTarget._id,
            editingFeedbackId,
            trimmed,
            feedbackRating
          )
        : await apiService.submitApplicationFeedback(
            feedbackTarget._id,
            trimmed,
            feedbackRating
          );
      const updatedApp = res?.application;
      syncApplicantFeedbacks(
        feedbackTarget._id,
        feedbackTarget.applicant?._id,
        res?.feedbacks || [],
        updatedApp?.clientFeedback || {
          comment: trimmed,
          rating: feedbackRating ?? undefined,
          updatedAt: new Date().toISOString(),
        }
      );
      setNotificationStatus((prev) => ({
        ...prev,
        [feedbackTarget._id]: {
          success: true,
          message: editingFeedbackId
            ? "Feedback updated successfully!"
            : "New feedback added to the freelancer's profile!",
        },
      }));
      setFeedbackTarget(null);
      setEditingFeedbackId(null);
    } catch (err: any) {
      setFeedbackError(
        err?.response?.data?.message || "Failed to save feedback. Please try again."
      );
    } finally {
      setFeedbackSubmitting(false);
    }
  };

  const handleStatusUpdate = useCallback(
    async (
      applicationId: string,
      newStatus: Application["status"],
      notes?: string
    ) => {
      if (updating[applicationId]) {
        return;
      }

      const previousApp = applications.find((app) => app._id === applicationId);
      if (!previousApp) return;

      const statusActionMessages: Record<Application["status"], string> = {
        hired: "Application marked as HIRED successfully!",
        rejected: "Application marked as REJECTED successfully!",
        in_review: "Application marked as IN REVIEW successfully!",
        pending: "Application marked as PENDING successfully!",
      };

      // Optimistic instant update so the UI switches immediately
      setUpdating((prev) => ({ ...prev, [applicationId]: newStatus }));
      setApplications((prev) =>
        prev.map((app) =>
          app._id === applicationId
            ? { ...app, status: newStatus, ...(notes !== undefined ? { notes } : {}) }
            : app
        )
      );
      setNotificationStatus((prev) => ({
        ...prev,
        [applicationId]: {
          success: true,
          message: statusActionMessages[newStatus],
        },
      }));

      try {
        // Backend updates DB, handles auto-fill on vacancies, and sends email asynchronously
        await apiService.updateApplicationStatus(applicationId, newStatus, notes);
      } catch (error: any) {
        console.error("Error updating application status:", error);
        // Roll back optimistic state on failure
        setApplications((prev) =>
          prev.map((app) =>
            app._id === applicationId ? previousApp : app
          )
        );
        const serverMsg =
          error?.response?.data?.message ||
          error?.message ||
          "Failed to update status. Please try again.";
        setNotificationStatus((prev) => ({
          ...prev,
          [applicationId]: {
            success: false,
            message: serverMsg,
          },
        }));
      } finally {
        setUpdating((prev) => {
          const newState = { ...prev };
          delete newState[applicationId];
          return newState;
        });

        setTimeout(() => {
          setNotificationStatus((prev) => {
            const newState = { ...prev };
            delete newState[applicationId];
            return newState;
          });
        }, 5000);
      }
    },
    [applications, updating]
  );

  const handleDownloadCV = useCallback(
    (cvUrl: string, applicantName: string) => {
      if (!cvUrl) {
        alert("No CV available for download.");
        return;
      }
      const link = document.createElement("a");
      link.href = apiService.getFileUrl(cvUrl);
      link.download = `${applicantName}_CV.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    []
  );

  const handleOpenPortfolio = useCallback(
    (portfolioUrl: string) => {
      console.log("Opening portfolio URL:", portfolioUrl);

      if (!portfolioUrl || portfolioUrl.trim() === "") {
        console.error("No portfolio URL provided or empty");
        alert("No portfolio link available.");
        return;
      }

      try {
        // Ensure the URL has a protocol
        let url = portfolioUrl.trim();
        console.log("Original URL:", url);

        if (!url.startsWith('http://') && !url.startsWith('https://')) {
          url = 'https://' + url;
          console.log("Added https protocol:", url);
        }

        // Validate URL before opening
        const validatedUrl = new URL(url);
        console.log("Validated URL:", validatedUrl.href);

        // Try to open in new tab first
        const newWindow = window.open(validatedUrl.href, '_blank', 'noopener,noreferrer');

        // If popup is blocked, try alternative methods
        if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
          // Method 1: Create a temporary link and click it
          const link = document.createElement('a');
          link.href = validatedUrl.href;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
      } catch (error) {
        console.error("Invalid portfolio URL:", portfolioUrl, "Error:", error);
        alert(`Invalid portfolio URL: ${portfolioUrl}. Please check the link format.`);
      }
    },
    []
  );

  if (loading) {
    return (
      <ErrorBoundary>
        <div
          className={`min-h-screen ${darkMode ? "bg-black" : "bg-white"
            } px-4 sm:px-6 lg:px-8 py-8`}
        >
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-2">
                <Skeleton darkMode={darkMode} className="h-8 w-64" />
                <Skeleton darkMode={darkMode} className="h-4 w-44" />
              </div>
              <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                <Skeleton darkMode={darkMode} className="h-11 w-full sm:w-72 rounded-xl" />
                <Skeleton darkMode={darkMode} className="h-11 w-28 rounded-xl shrink-0" />
              </div>
            </div>
            <JobRowSkeleton count={5} darkMode={darkMode} showActions={2} />
          </div>
        </div>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <link
        href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <style>{`
        :root {
          --cyan: #06f2f2;
          --cyan-dark: #05b8b8;
          --cyan-glow: 0 0 20px rgba(6, 242, 242, 0.3), 0 0 60px rgba(6, 242, 242, 0.1);
          --glass-bg: rgba(255, 255, 255, 0.03);
          --glass-border: rgba(6, 242, 242, 0.15);
        }
        .font-display { font-family: 'Space Grotesk', sans-serif; }
        .font-body { font-family: 'Inter', sans-serif; }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes glow-pulse {
          0%, 100% { box-shadow: 0 0 20px rgba(6, 242, 242, 0.2); }
          50% { box-shadow: 0 0 40px rgba(6, 242, 242, 0.4); }
        }
        .animate-shimmer { background-size: 200% auto; animation: shimmer 3s linear infinite; }
        .animate-float { animation: float 4s ease-in-out infinite; }
        .animate-glow-pulse { animation: glow-pulse 3s ease-in-out infinite; }
        .glass-card {
          background: var(--glass-bg);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid var(--glass-border);
        }
        .cyan-gradient-text {
          background: linear-gradient(135deg, #06f2f2 0%, #0af 50%, #06f2f2 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .dark .glass-card { background: rgba(0, 0, 0, 0.4); }
        :root:not(.dark) .glass-card { border-color: rgba(0,0,0,0.1); }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
      `}</style>
      <div
        className={`min-h-screen ${darkMode ? "bg-black text-white" : "bg-white text-black"
          }`}
      >
        <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
          <motion.div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-cyan-500/10 blur-[120px]" animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }} />
          <motion.div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-blue-500/10 blur-[150px]" animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.4, 0.2] }} transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }} />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 relative z-10">
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="min-w-0">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-display cyan-gradient-text mb-2">
                  <span className="animate-shimmer">{t.profilesAndApps?.applicationsManagement || "Applications Management"}</span>
                  <Users className="inline-block w-6 h-6 sm:w-7 sm:h-7 ml-2 md:ml-3 text-cyan-400 animate-float" />
                </h1>
                <p className={`font-body ${darkMode ? "text-gray-400" : "text-gray-600"
                  } text-base sm:text-lg`}>
                  {t.profilesAndApps?.manageApplicationsSubtitle || "Review and manage job applications submitted by freelancers."}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto lg:min-w-[440px]">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-cyan-400" />
                  <input
                    type="text"
                    placeholder={t.profilesAndApps?.searchAppsPlaceholder || "Search by job title, email, or cover letter..."}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm font-body backdrop-blur-xl transition-all ${darkMode
                      ? "bg-white/[0.04] border-cyan-500/30 text-white placeholder-gray-500 focus:border-cyan-400 focus:bg-white/[0.08]"
                      : "bg-white/80 border-cyan-200 text-black placeholder-gray-500 focus:border-cyan-400 focus:bg-white"
                      } focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:shadow-[0_0_20px_rgba(6,242,242,0.08)]`}
                    style={{ boxShadow: darkMode ? "inset 0 2px 4px rgba(0,0,0,0.2)" : "inset 0 1px 3px rgba(0,0,0,0.04)" }}
                  />
                </div>
                <motion.button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-body text-sm transition-all glass-card shrink-0 ${darkMode
                    ? "bg-white/[0.04] border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/10"
                    : "bg-white/80 border-cyan-200 text-cyan-700 hover:bg-cyan-50/50"
                    } border`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Filter className="w-5 h-5" />
                  {t.profilesAndApps?.filters || "Filters"}
                  {showFilters ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </motion.button>
              </div>
            </div>
          </motion.div>

          {notificationStatus.global && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`mb-4 p-3 rounded-lg ${notificationStatus.global.success
                ? "bg-green-500/20 text-green-500"
                : "bg-red-500/20 text-red-500"
                }`}
            >
              {notificationStatus.global.message}
            </motion.div>
          )}

          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className={`rounded-2xl p-6 mb-6 glass-card overflow-hidden ${darkMode
                  ? "bg-black/50 border-cyan-500/20"
                  : "bg-white/70 border-cyan-400/20 shadow-sm shadow-cyan-400/5"
                  }`}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium font-body text-cyan-400 mb-2">
                      Filter by Job
                    </label>
                    <select
                      value={selectedJob}
                      onChange={(e) => setSelectedJob(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border font-body text-sm backdrop-blur-xl transition-all ${darkMode
                        ? "bg-white/[0.04] border-cyan-500/30 text-white focus:border-cyan-400 focus:bg-white/[0.08]"
                        : "bg-white/80 border-cyan-200 text-black focus:border-cyan-400 focus:bg-white"
                        } focus:outline-none focus:ring-2 focus:ring-cyan-500/20`}
                    >
                      <option value="all">{t.profilesAndApps?.allJobs || "All Jobs"}</option>
                      {uniqueJobTitles.map((jobTitle) => (
                        <option key={jobTitle} value={jobTitle}>
                          {jobTitle}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent mb-6" />

          <div className="flex flex-wrap gap-2 sm:gap-3 mb-6 sm:mb-8">
            {tabs.map((tab, index) => {
              const Icon = tab.icon;
              const count = tabCounts[index];
              return (
                <motion.button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-3 rounded-xl font-medium font-body text-sm sm:text-base transition-all duration-300 glass-card ${activeTab === tab.id
                    ? darkMode
                      ? "bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border-cyan-500 text-cyan-300 shadow-md shadow-cyan-500/10"
                      : "bg-gradient-to-r from-cyan-50 to-blue-50 border-cyan-500 text-cyan-700 shadow-sm shadow-cyan-500/10"
                    : darkMode
                      ? "bg-white/[0.03] text-gray-400 hover:text-gray-200 border-cyan-500/20 hover:border-cyan-500/40"
                      : "bg-white/70 text-gray-600 hover:text-gray-800 border-cyan-400/20 hover:border-cyan-400/40"
                    }`}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Icon className={`w-4 h-4 sm:w-5 sm:h-5`} />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
                  <span
                    className={`text-[10px] px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full font-bold ${activeTab === tab.id
                      ? darkMode ? "bg-cyan-500/30 text-cyan-200" : "bg-cyan-200/80 text-cyan-800"
                      : darkMode ? "bg-white/10 text-gray-400" : "bg-gray-200 text-gray-600"
                      }`}
                  >
                    {count}
                  </span>
                </motion.button>
              );
            })}
          </div>

          <div className="h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent mb-6" />

          <div className="space-y-4">
            <AnimatePresence>
              {filteredApplications.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center py-12"
                >
                  <Users
                    className={`w-16 h-16 ${darkMode ? "text-gray-300" : "text-gray-400"
                      } mx-auto mb-4`}
                  />
                  <h3
                    className={`text-xl font-semibold bg-gradient-to-r ${darkMode
                      ? "from-blue-300 to-blue-500"
                      : "from-blue-400 to-blue-600"
                      } bg-clip-text text-transparent mb-2 font-inter tracking-tight`}
                  >
                    {t.profilesAndApps?.noApplicationsFound || "No applications found"}
                  </h3>
                  <p
                    className={`${darkMode ? "text-gray-400" : "text-gray-500"
                      }`}
                  >
                    {searchTerm || selectedJob !== "all"
                      ? (t.profilesAndApps?.tryAdjustingSearchFilters || "No matching results. Please adjust your search or filters.")
                      : (t.profilesAndApps?.applicationsWillAppear || "Applications will appear here once freelancers apply to your job postings.")}
                  </p>
                </motion.div>
              ) : (
                filteredApplications.map((application) => (
                  <ApplicationCard
                    key={application._id}
                    application={application}
                    darkMode={darkMode}
                    expandedApplication={expandedApplication}
                    setExpandedApplication={setExpandedApplication}
                    handleStatusUpdate={handleStatusUpdate}
                    handleDownloadCV={handleDownloadCV}
                    handleOpenPortfolio={handleOpenPortfolio}
                    updating={updating}
                    notificationStatus={notificationStatus}
                    onMessageFreelancer={handleMessageFreelancer}
                    onOpenFeedback={handleOpenFeedback}
                    onDeleteFeedback={handleDeleteFeedback}
                  />
                ))
              )}
            </AnimatePresence>
          </div>
          {showMessaging && messagingFreelancer && (
            <MessageModal
              freelancer={messagingFreelancer}
              initialMessage={messagingInitialMessage}
              onClose={handleCloseMessaging}
            />
          )}

          {feedbackTarget && (() => {
            const liveTarget =
              applications.find((a) => a._id === feedbackTarget._id) || feedbackTarget;
            const modalFeedbacks: FreelancerFeedback[] = (() => {
              const list = Array.isArray(liveTarget.applicant?.profile?.feedbacks)
                ? liveTarget.applicant.profile!.feedbacks!
                : [];
              const matched = list
                .filter((item) => String(item.applicationId) === String(liveTarget._id))
                .sort(
                  (a, b) =>
                    new Date(b.updatedAt || b.createdAt || 0).getTime() -
                    new Date(a.updatedAt || a.createdAt || 0).getTime()
                );
              if (matched.length > 0) return matched;
              if (liveTarget.clientFeedback?.comment) {
                return [
                  {
                    _id: "legacy",
                    comment: liveTarget.clientFeedback.comment,
                    rating: liveTarget.clientFeedback.rating,
                    updatedAt: liveTarget.clientFeedback.updatedAt,
                  },
                ];
              }
              return [];
            })();

            return (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
              role="dialog"
              aria-modal="true"
              aria-labelledby="feedback-modal-title"
              onClick={() => !feedbackSubmitting && setFeedbackTarget(null)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className={`w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border p-6 shadow-2xl ${
                  darkMode
                    ? "bg-[#0b1017] border-amber-500/30 text-white"
                    : "bg-white border-slate-200 text-slate-900"
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <h2 id="feedback-modal-title" className="text-lg font-bold">
                      {editingFeedbackId ? "Edit Freelancer Feedback" : "Freelancer Feedback"}
                    </h2>
                    <p className={`text-xs mt-1 ${darkMode ? "text-gray-400" : "text-slate-600"}`}>
                      For{" "}
                      <strong>
                        {liveTarget.applicant?.profile?.firstName ||
                        liveTarget.applicant?.profile?.lastName
                          ? `${liveTarget.applicant?.profile?.firstName || ""} ${liveTarget.applicant?.profile?.lastName || ""}`.trim()
                          : liveTarget.applicantEmail}
                      </strong>{" "}
                      • {liveTarget.jobTitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={feedbackSubmitting}
                    onClick={() => setFeedbackTarget(null)}
                    className={`p-1.5 rounded-lg border ${
                      darkMode ? "border-white/15 text-gray-400 hover:bg-white/10" : "border-slate-200 text-slate-500 hover:bg-slate-100"
                    }`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {modalFeedbacks.length > 0 && (
                  <div className="mb-5">
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-xs font-bold uppercase tracking-wider ${darkMode ? "text-gray-300" : "text-slate-700"}`}>
                        Submitted Feedback ({modalFeedbacks.length})
                      </span>
                      {editingFeedbackId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingFeedbackId(null);
                            setFeedbackComment("");
                            setFeedbackRating(null);
                            setFeedbackError(null);
                          }}
                          className="text-xs font-semibold text-amber-400 hover:underline"
                        >
                          + Write New Feedback instead
                        </button>
                      )}
                    </div>
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {modalFeedbacks.map((fb, idx) => {
                        const fbKey = fb._id || `legacy-${idx}`;
                        const isCurrentlyEditing = Boolean(editingFeedbackId && editingFeedbackId === (fb._id || "legacy"));
                        return (
                          <div
                            key={fbKey}
                            className={`rounded-xl border p-3 ${
                              isCurrentlyEditing
                                ? "border-amber-400 bg-amber-500/15"
                                : darkMode
                                  ? "bg-white/5 border-white/10"
                                  : "bg-slate-50 border-slate-200"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <div className="flex items-center gap-2">
                                {typeof fb.rating === "number" && fb.rating >= 1 && (
                                  <div className="flex items-center gap-0.5">
                                    {[1, 2, 3, 4, 5].map((n) => (
                                      <Star
                                        key={n}
                                        className={`w-3 h-3 ${
                                          n <= Number(fb.rating)
                                            ? "fill-amber-400 text-amber-400"
                                            : "text-gray-500"
                                        }`}
                                      />
                                    ))}
                                  </div>
                                )}
                                {(fb.updatedAt || fb.createdAt) && (
                                  <span className={`text-[10px] ${darkMode ? "text-gray-400" : "text-slate-500"}`}>
                                    {new Date(fb.updatedAt || fb.createdAt || "").toLocaleDateString("en-US", {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    })}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={feedbackSubmitting}
                                  onClick={() => handleOpenFeedback(liveTarget, fb)}
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${
                                    darkMode
                                      ? "border-white/15 text-amber-300 hover:bg-amber-500/20"
                                      : "border-slate-200 text-amber-700 hover:bg-amber-100"
                                  }`}
                                >
                                  <Pencil className="w-3 h-3" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  disabled={feedbackSubmitting}
                                  onClick={async () => {
                                    const targetId = fb._id || "legacy";
                                    await handleDeleteFeedback(liveTarget, targetId);
                                    if (editingFeedbackId === targetId) {
                                      setEditingFeedbackId(null);
                                      setFeedbackComment("");
                                      setFeedbackRating(null);
                                    }
                                  }}
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${
                                    darkMode
                                      ? "border-white/15 text-red-400 hover:bg-red-500/20"
                                      : "border-slate-200 text-red-600 hover:bg-red-50"
                                  }`}
                                >
                                  <Trash2 className="w-3 h-3" />
                                  Delete
                                </button>
                              </div>
                            </div>
                            <p className={`text-xs whitespace-pre-wrap ${darkMode ? "text-gray-200" : "text-slate-700"}`}>
                              {fb.comment}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmitFeedback} className="space-y-4">
                  <div>
                    <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${darkMode ? "text-gray-300" : "text-slate-700"}`}>
                      {editingFeedbackId ? "Edit Rating (Optional)" : "New Feedback Rating (Optional)"}
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() =>
                            setFeedbackRating(feedbackRating === star ? null : star)
                          }
                          className="p-1 rounded-lg hover:scale-110 transition-transform"
                          title={`Rate ${star} out of 5`}
                        >
                          <Star
                            className={`w-6 h-6 ${
                              feedbackRating && star <= feedbackRating
                                ? "fill-amber-400 text-amber-400"
                                : darkMode
                                  ? "text-gray-600"
                                  : "text-slate-300"
                            }`}
                          />
                        </button>
                      ))}
                      {feedbackRating && (
                        <span className={`ml-2 text-xs font-semibold ${darkMode ? "text-amber-300" : "text-amber-700"}`}>
                          {feedbackRating} / 5
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${darkMode ? "text-gray-300" : "text-slate-700"}`}>
                      Feedback (Shown on Freelancer Profile)
                    </label>
                    <textarea
                      rows={4}
                      maxLength={2000}
                      value={feedbackComment}
                      onChange={(e) => setFeedbackComment(e.target.value)}
                      placeholder="Write your feedback on how this freelancer performed. It will appear on their profile for clients to view."
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 ${
                        darkMode
                          ? "bg-black/60 border-amber-500/30 text-white placeholder-gray-500"
                          : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400"
                      }`}
                    />
                  </div>

                  {feedbackError && (
                    <p className="text-xs text-red-500 font-medium">{feedbackError}</p>
                  )}

                  <div className="flex items-center justify-between gap-2.5 pt-2">
                    <div>
                      {editingFeedbackId && (
                        <button
                          type="button"
                          disabled={feedbackSubmitting}
                          onClick={async () => {
                            if (!feedbackTarget || !editingFeedbackId) return;
                            await handleDeleteFeedback(feedbackTarget, editingFeedbackId);
                            setFeedbackTarget(null);
                            setEditingFeedbackId(null);
                          }}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold border transition-colors disabled:opacity-50 ${
                            darkMode
                              ? "border-red-500/40 text-red-400 hover:bg-red-500/15"
                              : "border-red-200 text-red-600 hover:bg-red-50"
                          }`}
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      disabled={feedbackSubmitting}
                      onClick={() => {
                        setFeedbackTarget(null);
                        setEditingFeedbackId(null);
                      }}
                      className={`px-4 py-2 rounded-xl text-sm font-semibold border ${
                        darkMode
                          ? "border-white/15 text-gray-300 hover:bg-white/10"
                          : "border-slate-200 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={feedbackSubmitting}
                      className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white disabled:opacity-50"
                    >
                      {feedbackSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <span>{editingFeedbackId ? "Update Feedback" : "Post Feedback"}</span>
                      )}
                    </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
            );
          })()}
        </div>
      </div>
    </ErrorBoundary>
  );
};

export default ApplicationsManagementMongo;
