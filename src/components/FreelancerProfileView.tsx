import React from "react";
import { motion } from "framer-motion";
import { useAppSelector } from "../store/hooks";
import { useTranslation } from "../hooks/useTranslation";
import {
  X,
  MapPin,
  DollarSign,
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
} from "lucide-react";

interface FreelancerProfileViewProps {
  freelancer: any;
  onClose: () => void;
}

const FreelancerProfileView: React.FC<FreelancerProfileViewProps> = ({
  freelancer,
  onClose,
}) => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const t = useTranslation();

  if (!freelancer) return null;

  const profile = freelancer.profile || {};
  const fullName = `${profile.firstName || ''} ${profile.lastName || ''}`.trim() || freelancer.email;
  const skills = profile.skills || [];
  const primarySkill = profile.primarySkill || '';
  const location = profile.location || 'Not specified';
  const monthlyRate = profile.monthlyRate || '0';
  const currency = profile.currency || 'ETB';
  const bio = profile.bio || 'No bio available';
  const isProfileComplete = profile.isProfileComplete || false;
  const experience = profile.experience || '';
  const education = profile.education || 'Not specified';
  const educationList = Array.isArray(profile.educationList) ? profile.educationList : [];
  const workExperienceList = Array.isArray(profile.workExperienceList) ? profile.workExperienceList : [];
  const certifications = Array.isArray(profile.certifications) ? profile.certifications : [];
  const certificationFiles = Array.isArray(profile.certificationFiles) ? profile.certificationFiles : [];
  const portfolio = profile.portfolio || [];
  const languages = profile.languages || [];
  const availability = profile.availability || 'Not specified';

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xl z-50 flex items-center justify-center p-4">
      <link
        href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <style>{`
        .font-display { font-family: 'Space Grotesk', sans-serif; }
        .font-body { font-family: 'Inter', sans-serif; }
        .glass-card {
          background: rgba(255,255,255,0.03);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(6,242,242,0.15);
        }
        .dark .glass-card { background: rgba(0,0,0,0.4); }
        .cyan-gradient-text {
          background: linear-gradient(135deg, #06f2f2 0%, #0af 50%, #06f2f2 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>
      <motion.div
        className={`w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl glass-card shadow-[0_0_60px_rgba(6,242,242,0.12)] ${
          darkMode ? "bg-black/70 border-cyan-500/20 text-white" : "bg-white/80 border-cyan-400/20 text-gray-900"
        }`}
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: -30 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
      >
        {/* Ambient blobs */}
        <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-cyan-500/10 blur-[80px]" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-blue-500/10 blur-[80px]" />
        </div>

        {/* Header */}
        <div className={`sticky top-0 z-10 glass-card backdrop-blur-xl border-b ${
          darkMode ? "bg-black/60 border-cyan-500/20" : "bg-white/80 border-cyan-400/20"
        }`}>
          <div className="max-w-4xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold font-display cyan-gradient-text">{t.components?.reviewYourProfile || "Review Your Profile"}</h1>
                <p className="text-sm font-body text-cyan-400">{fullName}'s professional profile</p>
              </div>
              <button
                onClick={onClose}
                className={`p-2 rounded-xl glass-card transition-all hover:bg-cyan-500/10 ${darkMode ? "text-cyan-400 border-cyan-500/30" : "text-cyan-600 border-cyan-400/50"} border`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-120px)] custom-scrollbar">
          <div className="max-w-4xl mx-auto px-6 py-8">
            <div className="space-y-6">
              {/* Basic Information Section */}
              <div className={`rounded-2xl p-6 glass-card ${
                darkMode ? "bg-black/40 border-cyan-500/20" : "bg-white/70 border-cyan-400/20"
              }`}>
                <h3 className="text-xl font-bold font-display mb-4 cyan-gradient-text">{t.components?.basicInformation || "Basic Information"}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className={`font-medium font-body ${darkMode ? 'text-cyan-300' : 'text-cyan-700'}`}>{t.components?.nameLabel || "Name:"}</span>
                    <span className={`ml-2 font-body ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{fullName}</span>
                  </div>
                  <div>
                    <span className={`font-medium font-body ${darkMode ? 'text-cyan-300' : 'text-cyan-700'}`}>{t.components?.emailLabel || "Email:"}</span>
                    <span className={`ml-2 font-body ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{freelancer.email}</span>
                  </div>
                  {profile.phone && (
                    <div>
                      <span className={`font-medium font-body ${darkMode ? 'text-cyan-300' : 'text-cyan-700'}`}>{t.components?.phoneLabel || "Phone:"}</span>
                      <span className={`ml-2 font-body ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{profile.phone}</span>
                    </div>
                  )}
                  {location && location !== 'Not specified' && (
                    <div>
                      <span className={`font-medium font-body ${darkMode ? 'text-cyan-300' : 'text-cyan-700'}`}>{t.components?.locationLabel || "Location:"}</span>
                      <span className={`ml-2 font-body ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{location}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Professional Details Section */}
              {(primarySkill || profile.category || experience || profile.yearsOfExperience || availability || monthlyRate !== '0' || profile.workLocation || (Array.isArray(profile.preferredJobTypes) && profile.preferredJobTypes.length > 0) || profile.portfolioUrl || profile.linkedinUrl || profile.githubUrl || profile.websiteUrl) && (
                <div className={`rounded-2xl p-6 glass-card ${
                  darkMode ? "bg-black/40 border-cyan-500/20" : "bg-white/70 border-cyan-400/20"
                }`}>
                  <h3 className="text-xl font-bold font-display mb-4 cyan-gradient-text">{t.components?.professionalDetails || "Professional Details"}</h3>
                  <div className="space-y-3">
                    {profile.category && (
                      <div>
                        <span className={`font-medium font-body ${darkMode ? 'text-cyan-300' : 'text-cyan-700'}`}>{t.components?.categoryLabel || "Category:"}</span>
                        <span className={`ml-2 font-body ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{profile.category}</span>
                      </div>
                    )}
                    {primarySkill && (
                      <div>
                        <span className={`font-medium font-body ${darkMode ? 'text-cyan-300' : 'text-cyan-700'}`}>Primary Skill:</span>
                        <span className={`ml-2 font-body ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{primarySkill}</span>
                      </div>
                    )}
                    {profile.experienceLevel && (
                      <div>
                        <span className={`font-medium font-body ${darkMode ? 'text-cyan-300' : 'text-cyan-700'}`}>Experience Level:</span>
                        <span className={`ml-2 font-body ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{profile.experienceLevel}</span>
                      </div>
                    )}
                    {profile.yearsOfExperience && (
                      <div>
                        <span className={`font-medium font-body ${darkMode ? 'text-cyan-300' : 'text-cyan-700'}`}>Years of Experience:</span>
                        <span className={`ml-2 font-body ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{profile.yearsOfExperience}</span>
                      </div>
                    )}
                    {availability && (
                      <div>
                        <span className={`font-medium font-body ${darkMode ? 'text-cyan-300' : 'text-cyan-700'}`}>Availability:</span>
                        <span className={`ml-2 font-body ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{availability}</span>
                      </div>
                    )}
                    {profile.workLocation && (
                      <div>
                        <span className={`font-medium font-body ${darkMode ? 'text-cyan-300' : 'text-cyan-700'}`}>Work Location:</span>
                        <span className={`ml-2 font-body ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{profile.workLocation}</span>
                      </div>
                    )}
                    {Array.isArray(profile.preferredJobTypes) && profile.preferredJobTypes.length > 0 && (
                      <div>
                        <span className={`font-medium font-body ${darkMode ? 'text-cyan-300' : 'text-cyan-700'}`}>Preferred Job Types:</span>
                        <span className={`ml-2 font-body ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{profile.preferredJobTypes.join(', ')}</span>
                      </div>
                    )}
                    {monthlyRate !== '0' && (
                      <div>
                        <span className={`font-medium font-body ${darkMode ? 'text-cyan-300' : 'text-cyan-700'}`}>Monthly Rate:</span>
                        <span className={`ml-2 font-body ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{currency} {monthlyRate}/month</span>
                      </div>
                    )}
                    {profile.portfolioUrl && (
                      <div>
                        <span className={`font-medium font-body ${darkMode ? 'text-cyan-300' : 'text-cyan-700'}`}>Portfolio:</span>
                        <a href={profile.portfolioUrl} target="_blank" rel="noopener noreferrer" className="ml-2 text-cyan-400 hover:text-cyan-300 font-body">
                          {profile.portfolioUrl}
                        </a>
                      </div>
                    )}
                    {profile.linkedinUrl && (
                      <div>
                        <span className={`font-medium font-body ${darkMode ? 'text-cyan-300' : 'text-cyan-700'}`}>LinkedIn:</span>
                        <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" className="ml-2 text-cyan-400 hover:text-cyan-300 font-body">
                          {profile.linkedinUrl}
                        </a>
                      </div>
                    )}
                    {profile.githubUrl && (
                      <div>
                        <span className={`font-medium font-body ${darkMode ? 'text-cyan-300' : 'text-cyan-700'}`}>GitHub:</span>
                        <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" className="ml-2 text-cyan-400 hover:text-cyan-300 font-body">
                          {profile.githubUrl}
                        </a>
                      </div>
                    )}
                    {profile.websiteUrl && (
                      <div>
                        <span className={`font-medium font-body ${darkMode ? 'text-cyan-300' : 'text-cyan-700'}`}>Website:</span>
                        <a href={profile.websiteUrl} target="_blank" rel="noopener noreferrer" className="ml-2 text-cyan-400 hover:text-cyan-300 font-body">
                          {profile.websiteUrl}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Skills Section */}
              {skills.length > 0 && (
                <div className={`rounded-2xl p-6 glass-card ${
                  darkMode ? "bg-black/40 border-cyan-500/20" : "bg-white/70 border-cyan-400/20"
                }`}>
                  <h3 className="text-xl font-bold font-display mb-4 cyan-gradient-text">Skills & Technologies</h3>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill: string, index: number) => (
                      <span
                        key={skill}
                        className="px-3 py-1 rounded-full text-sm font-body glass-card border border-cyan-500/30 text-cyan-400"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Bio Section */}
              {bio && bio !== 'No bio available' && (
                <div className={`rounded-2xl p-6 glass-card ${
                  darkMode ? "bg-black/40 border-cyan-500/20" : "bg-white/70 border-cyan-400/20"
                }`}>
                  <h3 className="text-xl font-bold font-display mb-4 cyan-gradient-text">About</h3>
                  <p className={`font-body leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    {bio}
                  </p>
                </div>
              )}

              {/* Languages Section */}
              {languages.length > 0 && (
                <div className={`rounded-2xl p-6 glass-card ${
                  darkMode ? "bg-black/40 border-cyan-500/20" : "bg-white/70 border-cyan-400/20"
                }`}>
                  <h3 className="text-xl font-bold font-display mb-4 cyan-gradient-text">Languages</h3>
                  <div className="flex flex-wrap gap-2">
                    {languages.map((language: string, index: number) => (
                      <span
                        key={language}
                        className="px-3 py-1 rounded-full text-sm font-body glass-card border border-emerald-500/30 text-emerald-400"
                      >
                        {language}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Work Experience Section */}
              {(workExperienceList.length > 0 || experience) && (
                <div className={`rounded-2xl p-6 glass-card ${
                  darkMode ? "bg-black/40 border-cyan-500/20" : "bg-white/70 border-cyan-400/20"
                }`}>
                  <h3 className="text-xl font-bold font-display mb-4 cyan-gradient-text">{t.profilesAndApps?.workExperience || "Work Experience"}</h3>
                  {workExperienceList.length > 0 ? (
                    <div className="space-y-3">
                      {workExperienceList.map((exp: any, idx: number) => (
                        <div key={idx} className={`p-4 rounded-xl border ${darkMode ? "bg-white/[0.03] border-cyan-500/20" : "bg-white/60 border-cyan-400/20"}`}>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className={`font-bold text-sm ${darkMode ? "text-white" : "text-gray-900"}`}>
                              {exp.title || exp.company || `Experience #${idx + 1}`}
                            </h4>
                            {(exp.startDate || exp.endDate || exp.current) && (
                              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 border border-cyan-500/25">
                                {exp.startDate || '—'} – {exp.current ? 'Present' : exp.endDate || '—'}
                              </span>
                            )}
                          </div>
                          {exp.company && exp.title && (
                            <p className="text-xs font-semibold text-cyan-400 mt-0.5">{exp.company}</p>
                          )}
                          {exp.description && (
                            <p className={`text-sm mt-1.5 font-body whitespace-pre-line ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{exp.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className={`font-body whitespace-pre-line ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {experience}
                    </p>
                  )}
                </div>
              )}

              {/* Education Section */}
              {(educationList.length > 0 || (education && education !== 'Not specified')) && (
                <div className={`rounded-2xl p-6 glass-card ${
                  darkMode ? "bg-black/40 border-cyan-500/20" : "bg-white/70 border-cyan-400/20"
                }`}>
                  <h3 className="text-xl font-bold font-display mb-4 cyan-gradient-text">Education</h3>
                  {educationList.length > 0 ? (
                    <div className="space-y-3">
                      {educationList.map((edu: any, idx: number) => (
                        <div key={idx} className={`p-4 rounded-xl border ${darkMode ? "bg-white/[0.03] border-cyan-500/20" : "bg-white/60 border-cyan-400/20"}`}>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className={`font-bold text-sm ${darkMode ? "text-white" : "text-gray-900"}`}>
                              {[edu.degree, edu.field].filter(Boolean).join(' — ') || edu.school || `Education #${idx + 1}`}
                            </h4>
                            {(edu.startDate || edu.endDate || edu.current) && (
                              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 border border-cyan-500/25">
                                {edu.startDate || '—'} – {edu.current ? 'Present' : edu.endDate || '—'}
                              </span>
                            )}
                          </div>
                          {edu.school && (edu.degree || edu.field) && (
                            <p className="text-xs font-semibold text-cyan-400 mt-0.5">{edu.school}</p>
                          )}
                          {edu.cgpa && (
                            <span className="inline-block mt-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                              CGPA: {edu.cgpa}
                            </span>
                          )}
                          {edu.description && (
                            <p className={`text-sm mt-1.5 font-body whitespace-pre-line ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{edu.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className={`font-body whitespace-pre-line ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {education}
                    </p>
                  )}
                </div>
              )}

              {/* Certifications Section */}
              {(certifications.length > 0 || certificationFiles.length > 0) && (
                <div className={`rounded-2xl p-6 glass-card ${
                  darkMode ? "bg-black/40 border-cyan-500/20" : "bg-white/70 border-cyan-400/20"
                }`}>
                  <h3 className="text-xl font-bold font-display mb-4 cyan-gradient-text">Certifications</h3>
                  {certifications.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {certifications.map((cert: string, i: number) => (
                        <span key={i} className="px-3 py-1 rounded-full text-sm font-body glass-card border border-cyan-500/30 text-cyan-400">
                          {cert}
                        </span>
                      ))}
                    </div>
                  )}
                  {certificationFiles.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {certificationFiles.map((cf: any, i: number) => (
                        <a
                          key={i}
                          href={cf.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`flex items-center gap-3 p-3 rounded-xl border ${darkMode ? "bg-white/[0.03] border-cyan-500/20" : "bg-white/60 border-cyan-400/20"}`}
                        >
                          <FileText className="w-5 h-5 text-cyan-400 shrink-0" />
                          <span className={`text-sm font-semibold truncate ${darkMode ? "text-white" : "text-gray-900"}`}>
                            {cf.title || cf.fileName || "Certification"}
                          </span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Portfolio Section */}
              {portfolio.length > 0 && (
                <div className={`rounded-2xl p-6 glass-card ${
                  darkMode ? "bg-black/40 border-cyan-500/20" : "bg-white/70 border-cyan-400/20"
                }`}>
                  <h3 className="text-xl font-bold font-display mb-4 cyan-gradient-text">Portfolio & Projects</h3>
                  <div className="space-y-3">
                    {portfolio.map((item: any, index: number) => (
                      <div key={index} className={`p-4 rounded-xl glass-card ${
                        darkMode ? "bg-black/20 border-cyan-500/20" : "bg-white/60 border-cyan-400/20"
                      } border`}>
                        <h4 className={`font-bold font-body ${darkMode ? "text-white" : "text-gray-900"}`}>
                          {item.title || 'Project Title'}
                        </h4>
                        <p className={`text-sm font-body ${darkMode ? "text-gray-300" : "text-gray-600"} mt-1`}>
                          {item.description || 'Project description'}
                        </p>
                        {item.url && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-cyan-400 hover:text-cyan-300 font-body text-sm mt-2 inline-block transition-colors"
                          >
                            View Project →
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Profile Status */}
              <div className={`rounded-2xl p-6 glass-card ${
                darkMode ? "bg-black/40 border-cyan-500/20" : "bg-white/70 border-cyan-400/20"
              }`}>
                <h3 className="text-xl font-bold font-display mb-4 cyan-gradient-text">Profile Status</h3>
                <div className="flex items-center gap-2">
                  {isProfileComplete && (
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                  )}
                  <span className={`text-sm px-3 py-1 rounded-full font-body font-bold ${
                    isProfileComplete
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                      : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                  }`}>
                    {isProfileComplete ? "Profile Complete" : "Profile Incomplete"}
                  </span>
                </div>
                <p className={`text-sm mt-2 font-body ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Member since {new Date(freelancer.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default FreelancerProfileView;
