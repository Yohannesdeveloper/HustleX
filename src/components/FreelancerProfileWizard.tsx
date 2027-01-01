import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FaArrowLeft, FaPlus, FaTrash } from 'react-icons/fa';
import { RootState } from '../store';
import { User } from '../types';
import apiService from '../services/api';
import { useAuth } from '../store/hooks';
import { useTranslation } from '../hooks/useTranslation';
import PhoneInput from './PhoneInput';
import CountrySelect from './CountrySelect';
import CitySelect from './CitySelect';
import { formatLocation, parseLocation } from '../utils/location';
import { isFreelancerProfileComplete, getPendingJobRedirect, setPendingJobRedirect, clearPendingJobRedirect } from '../utils/activeRole';
import { EditableField } from './ui/EditableField';
import { JOB_CATEGORIES } from '../constants/jobCategories';

interface EducationEntry {
  school: string;
  degree: string;
  field: string;
  cgpa: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

interface WorkExperienceEntry {
  title: string;
  company: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

const emptyEducationEntry = (): EducationEntry => ({
  school: '',
  degree: '',
  field: '',
  cgpa: '',
  startDate: '',
  endDate: '',
  current: false,
  description: '',
});

const emptyWorkExperienceEntry = (): WorkExperienceEntry => ({
  title: '',
  company: '',
  startDate: '',
  endDate: '',
  current: false,
  description: '',
});

const formatDateRange = (startDate?: string, endDate?: string, current?: boolean) => {
  if (!startDate && !endDate && !current) return '';
  const start = startDate || '—';
  const end = current ? 'Present' : endDate || '—';
  return `${start} – ${end}`;
};

const summarizeEducation = (entries: EducationEntry[], fallback: string) => {
  const valid = entries.filter((e) => e.school || e.degree || e.field || e.description);
  if (valid.length === 0) return fallback;
  return valid
    .map((e) => {
      const head = [e.degree, e.field, e.school].filter(Boolean).join(' • ');
      const cgpa = e.cgpa ? `CGPA: ${e.cgpa}` : '';
      const dates = formatDateRange(e.startDate, e.endDate, e.current);
      return [head, cgpa, dates ? `(${dates})` : '', e.description].filter(Boolean).join(' ');
    })
    .join('\n');
};

const summarizeWorkExperience = (entries: WorkExperienceEntry[], fallback: string) => {
  const valid = entries.filter((e) => e.title || e.company || e.description);
  if (valid.length === 0) return fallback;
  return valid
    .map((e) => {
      const head = [e.title, e.company ? `at ${e.company}` : ''].filter(Boolean).join(' ');
      const dates = formatDateRange(e.startDate, e.endDate, e.current);
      return [head, dates ? `(${dates})` : '', e.description].filter(Boolean).join(' ');
    })
    .join('\n');
};

interface CertificationFileEntry {
  title: string;
  fileUrl: string;
  fileName: string;
  fileType: 'pdf' | 'image';
  file?: File | null;
  previewUrl?: string;
}

interface FreelancerProfileData {
  // Basic Information
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  city: string;
  country: string;
  profilePicture: File | null;
  profilePicturePreview: string | null;

  // Professional Details
  experienceLevel: string;
  portfolioUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  cvFile: File | null;
  existingCvUrl: string;

  // Additional required fields for API
  bio: string;
  education: string;
  workExperience: string;
  educationList: EducationEntry[];
  workExperienceList: WorkExperienceEntry[];
  skills: string[];
  category: string;
  primarySkill: string;
  yearsOfExperience: string;
  certifications: string[];
  certificationFiles: CertificationFileEntry[];
  availability: string;
  monthlyRate: string;
  currency: string;
  preferredJobTypes: string[];
  workLocation: string;
  websiteUrl: string;
}

interface StepProps {
  data: FreelancerProfileData;
  updateData: (field: keyof FreelancerProfileData, value: any) => void;
  onNext: () => void;
  onPrev: () => void;
  isFirst: boolean;
  isLast: boolean;
  onSubmit?: () => void;
  navigate?: any;
  refreshUser?: () => Promise<any>;
  redirectParam?: string | null;
  errors?: Record<string, string>;
  touched?: Record<string, boolean>;
  handleBlur?: (field: string) => void;
}

// Telegram WebApp Storage Utilities
const isTelegramWebApp = (): boolean => {
  return typeof window !== 'undefined' && window.Telegram?.WebApp !== undefined;
};

const tgCloud = () => (isTelegramWebApp() ? window.Telegram!.WebApp!.CloudStorage : null);

const cloudSetItem = (key: string, value: string): Promise<void> => {
  return new Promise((resolve) => {
    const cs = tgCloud();
    if (!cs) return resolve();
    cs.setItem(key, value, () => resolve(), () => resolve());
    setTimeout(() => resolve(), 3000);
  });
};

const cloudGetItem = (key: string): Promise<string | null> => {
  return new Promise((resolve) => {
    const cs = tgCloud();
    if (!cs) return resolve(null);
    cs.getItem(key, (val: string) => resolve(val ?? null));
    setTimeout(() => resolve(null), 3000);
  });
};

const cloudRemoveItem = (key: string): Promise<void> => {
  return new Promise((resolve) => {
    const cs = tgCloud();
    if (!cs) return resolve();
    cs.removeItem(key, () => resolve(), () => resolve());
    setTimeout(() => resolve(), 3000);
  });
};

const saveToStorage = async (key: string, value: string, isAuthenticated: boolean): Promise<boolean> => {
  let saved = false;
  try {
    localStorage.setItem(key, value);
    saved = true;
  } catch (e) {}
  
  try {
    sessionStorage.setItem(key, value);
    saved = true;
  } catch (e) {}

  // Persist across Mini App sessions via Telegram CloudStorage
  try {
    await cloudSetItem(key, value);
    saved = true;
  } catch (e) {}

  if (isAuthenticated) {
    try {
      const parsed = JSON.parse(value);
      await apiService.saveFreelancerProfileDraft(parsed);
      saved = true;
    } catch (e) {
      console.warn('Failed to save draft to backend:', e);
    }
  }

  return saved;
};

const loadFromStorage = async (key: string, isAuthenticated: boolean): Promise<string | null> => {
  // Prefer backend if authenticated
  if (isAuthenticated) {
    try {
      const draft = await apiService.getFreelancerProfileDraft();
      if (draft && Object.keys(draft).length > 0) {
        const strVal = JSON.stringify(draft);
        try { localStorage.setItem(key, strVal); } catch (e) {}
        return strVal;
      }
    } catch (e) {
      console.warn('Failed to load draft from backend:', e);
    }
  }

  // Fallback to browser storage
  try {
    const localVal = localStorage.getItem(key);
    if (localVal) return localVal;
  } catch (e) {}

  try {
    const sessionVal = sessionStorage.getItem(key);
    if (sessionVal) return sessionVal;
  } catch (e) {}

  // Last resort: Telegram CloudStorage (persists across Mini App sessions)
  try {
    const cloudVal = await cloudGetItem(key);
    if (cloudVal) return cloudVal;
  } catch (e) {}

  return null;
};

const removeFromStorage = async (key: string, isAuthenticated: boolean): Promise<void> => {
  try { localStorage.removeItem(key); } catch (e) {}
  try { sessionStorage.removeItem(key); } catch (e) {}
  try { await cloudRemoveItem(key); } catch (e) {}
  
  if (isAuthenticated) {
    try {
      await apiService.saveFreelancerProfileDraft({});
    } catch (e) {}
  }
};

const steps = [
  { id: 1, title: 'Basic Information', description: 'Tell us about yourself' },
  { id: 2, title: 'Professional Details', description: 'Share your experience and links' },
  { id: 3, title: 'Review & Save', description: 'Review and save your profile' },
];

const getFieldClass = (darkMode: boolean, hasError: boolean) => {
  const theme = darkMode
    ? 'bg-white/[0.04] text-white placeholder-gray-500'
    : 'bg-white/80 text-gray-900 placeholder-gray-500';
  const border = hasError
    ? 'border-red-500 focus:ring-red-500'
    : darkMode
      ? 'border-cyan-500/30 focus:ring-cyan-500/20 focus:border-cyan-400 focus:bg-white/[0.08]'
      : 'border-cyan-200/60 focus:ring-cyan-500/20 focus:border-cyan-400 focus:bg-white';
  return `w-full pl-4 pr-12 py-4 min-h-[56px] text-base leading-relaxed rounded-xl font-body backdrop-blur-xl border ${theme} ${border} focus:outline-none focus:ring-2 transition-all`;
};

const FreelancerProfileWizard: React.FC = () => {
  const darkMode = useSelector((state: RootState) => state.theme.darkMode);
  const t = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated, loading, refreshUser } = useAuth();
  const [currentStep, setCurrentStep] = useState<number>(() => {
    try {
      const savedStep = Number(localStorage.getItem('freelancerProfileStep'));
      return savedStep >= 1 && savedStep <= 3 ? savedStep : 1;
    } catch {
      return 1;
    }
  });
  const hasHydratedDraftRef = React.useRef(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [showSaveIndicator, setShowSaveIndicator] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(true);
  const [profileData, setProfileData] = useState<FreelancerProfileData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    location: '',
    city: '',
    country: '',
    profilePicture: null,
    profilePicturePreview: null,
    experienceLevel: '',
    portfolioUrl: '',
    linkedinUrl: '',
    githubUrl: '',
    cvFile: null,
    existingCvUrl: '',
    // Additional required fields with default values
    bio: '',
    education: '',
    workExperience: '',
    educationList: [emptyEducationEntry()],
    workExperienceList: [emptyWorkExperienceEntry()],
    skills: [],
    category: '',
    primarySkill: '',
    yearsOfExperience: '',
    certifications: [],
    certificationFiles: [],
    availability: 'Available',
    monthlyRate: '',
    currency: 'USD',
    preferredJobTypes: [],
    workLocation: 'Remote',
    websiteUrl: '',
  });

  // Inherit existing profile data when editing (from user.profile - same source as dashboard)
  useEffect(() => {
    if (!user?.profile) return;

    const p = user.profile;
    const avatarUrl = p.avatar ? (p.avatar.startsWith('http') || p.avatar.startsWith('data:') ? p.avatar : apiService.getFileUrl(p.avatar)) : null;
    const cvUrl = p.cvUrl ? (p.cvUrl.startsWith('http') || p.cvUrl.startsWith('data:') ? p.cvUrl : apiService.getFileUrl(p.cvUrl)) : p.cvUrl || '';
    const savedLocation = p.location ?? '';
    const { city, country } = parseLocation(savedLocation);

    setProfileData(prev => ({
      ...prev,
      firstName: p.firstName ?? prev.firstName,
      lastName: p.lastName ?? prev.lastName,
      email: p.email ?? (user as any).email ?? prev.email,
      phone: p.phone ?? prev.phone,
      location: savedLocation || prev.location,
      city: city || prev.city,
      country: country || prev.country,
      profilePicturePreview: avatarUrl ?? prev.profilePicturePreview,
      existingCvUrl: cvUrl || prev.existingCvUrl,
      experienceLevel: p.experienceLevel ?? prev.experienceLevel,
      portfolioUrl: p.portfolioUrl ?? p.portfolio ?? prev.portfolioUrl,
      linkedinUrl: p.linkedinUrl ?? p.linkedin ?? prev.linkedinUrl,
      githubUrl: p.githubUrl ?? p.github ?? prev.githubUrl,
      websiteUrl: p.websiteUrl ?? p.website ?? prev.websiteUrl,
      bio: p.bio ?? prev.bio,
      education: p.education ?? prev.education,
      workExperience: p.experience ?? p.workExperience ?? prev.workExperience,
      educationList:
        Array.isArray(p.educationList) && p.educationList.length > 0
          ? p.educationList.map((item: any) => ({ ...emptyEducationEntry(), ...item }))
          : p.education
            ? [{ ...emptyEducationEntry(), degree: p.education }]
            : prev.educationList,
      workExperienceList:
        Array.isArray(p.workExperienceList) && p.workExperienceList.length > 0
          ? p.workExperienceList.map((item: any) => ({ ...emptyWorkExperienceEntry(), ...item }))
          : p.experience || p.workExperience
            ? [{ ...emptyWorkExperienceEntry(), title: p.experience || p.workExperience }]
            : prev.workExperienceList,
      skills: Array.isArray(p.skills) ? p.skills : prev.skills,
      category: p.category ?? prev.category,
      primarySkill: p.primarySkill ?? prev.primarySkill,
      yearsOfExperience: p.yearsOfExperience ?? prev.yearsOfExperience,
      certifications: Array.isArray(p.certifications) ? p.certifications : prev.certifications,
      certificationFiles: Array.isArray(p.certificationFiles)
        ? p.certificationFiles.map((cf: any) => ({
            title: cf.title || cf.fileName || 'Certification',
            fileUrl: cf.fileUrl || '',
            fileName: cf.fileName || '',
            fileType: cf.fileType === 'pdf' || String(cf.fileUrl || '').toLowerCase().endsWith('.pdf') ? 'pdf' : 'image',
          }))
        : prev.certificationFiles,
      availability: p.availability ?? prev.availability,
      monthlyRate: p.monthlyRate ?? prev.monthlyRate,
      currency: p.currency ?? prev.currency,
      preferredJobTypes: Array.isArray(p.preferredJobTypes) ? p.preferredJobTypes : prev.preferredJobTypes,
      workLocation: p.workLocation ?? prev.workLocation,
    }));
  }, [user?._id, user?.email]); // Run when user loads; avoid re-running on every profile field change

  // If profile is already complete and we have a pending job redirect, push straight to job details
  useEffect(() => {
    if (loading) return;

    const urlRedirect = searchParams.get('redirect');
    const redirectParam = urlRedirect || getPendingJobRedirect();
    const isEditMode = searchParams.get('edit') === 'true';

    if (redirectParam) {
      setPendingJobRedirect(redirectParam);
    }

    if (isEditMode || !user) return;

    if (isFreelancerProfileComplete(user) && redirectParam) {
      clearPendingJobRedirect();
      navigate(redirectParam, { replace: true });
    }
  }, [loading, user, searchParams, navigate]);

  // Load saved data from Telegram WebApp storage or localStorage on mount
  useEffect(() => {
    const loadSavedData = async () => {
      try {
        const savedData = await loadFromStorage('freelancerProfileData', isAuthenticated);

        if (savedData) {
          const parsedData = JSON.parse(savedData);

          setProfileData(prev => {
            const merged = { ...prev };

            Object.keys(parsedData).forEach(key => {
              if (key === 'profilePicture' || key === 'cvFile' || key === 'profilePicturePreview') return;
              const typedKey = key as keyof FreelancerProfileData;
              const savedValue = parsedData[typedKey];

              if (Array.isArray(savedValue)) {
                if (savedValue.length > 0) {
                  if (typedKey === 'certificationFiles') {
                    const validFiles = savedValue.filter((cf: any) => cf && cf.fileUrl);
                    if (validFiles.length > 0) {
                      (merged as any)[typedKey] = validFiles;
                    }
                  } else {
                    (merged as any)[typedKey] = savedValue;
                  }
                }
              } else if (
                savedValue !== null &&
                savedValue !== undefined &&
                savedValue !== '' &&
                typeof savedValue !== 'object'
              ) {
                (merged as any)[typedKey] = savedValue;
              }
            });

            return {
              ...merged,
              profilePicture: prev.profilePicture,
              cvFile: prev.cvFile,
            };
          });
        }
      } catch (error) {
        // Silently handle parse/storage errors
      } finally {
        hasHydratedDraftRef.current = true;
      }
    };

    loadSavedData();

    // Initialize Telegram WebApp if available
    if (isTelegramWebApp() && window.Telegram?.WebApp) {
      window.Telegram.WebApp.ready();
      window.Telegram.WebApp.expand();
    }
  }, [isAuthenticated]); // Re-hydrate if auth status finishes initializing

  // Persist current wizard step across refreshes
  useEffect(() => {
    if (!hasHydratedDraftRef.current) return;
    try {
      localStorage.setItem('freelancerProfileStep', String(currentStep));
    } catch {
      /* ignore */
    }
  }, [currentStep]);

  // Save profile data to storage whenever it changes (for persistence across refreshes)
  useEffect(() => {
    if (!hasHydratedDraftRef.current) return;

    const timer = setTimeout(() => {
      setIsSavingDraft(true);
      setShowSaveIndicator(true);
      setSaveSuccess(false);

      // Create a copy of profileData without unserializable File objects or large base64 previews
      const dataToSave = {
        ...profileData,
        profilePicturePreview: undefined,
        profilePicture: undefined,
        cvFile: undefined,
        certificationFiles: profileData.certificationFiles
          .filter((cf) => cf.fileUrl)
          .map(({ title, fileUrl, fileName, fileType }) => ({ title, fileUrl, fileName, fileType })),
      };

      const dataString = JSON.stringify(dataToSave);

      saveToStorage('freelancerProfileData', dataString, isAuthenticated).then((success) => {
        setSaveSuccess(success);

        setTimeout(() => {
          setIsSavingDraft(false);
          setTimeout(() => {
            setShowSaveIndicator(false);
          }, success ? 2000 : 1000);
        }, 400);
      });
    }, 250);

    return () => clearTimeout(timer);
  }, [profileData, isAuthenticated]);





  const updateData = (field: keyof FreelancerProfileData, value: any) => {
    // Auto-format URLs to add https:// if missing
    if (['portfolioUrl', 'linkedinUrl', 'githubUrl', 'websiteUrl'].includes(field) && value) {
      const trimmedValue = value.trim();
      if (trimmedValue && !trimmedValue.startsWith('http://') && !trimmedValue.startsWith('https://')) {
        value = 'https://' + trimmedValue;
      }
    }
    setProfileData(prev => ({ ...prev, [field]: value }));
  };

  const validateStep = (step: number): { isValid: boolean; newErrors: Record<string, string> } => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      // Basic Information validation - ONLY truly required fields
      if (!profileData.firstName.trim()) {
        newErrors.firstName = "First name is required";
      } else if (profileData.firstName.trim().length < 2) {
        newErrors.firstName = "First name must be at least 2 characters";
      }

      if (!profileData.lastName.trim()) {
        newErrors.lastName = "Last name is required";
      } else if (profileData.lastName.trim().length < 2) {
        newErrors.lastName = "Last name must be at least 2 characters";
      }

      if (!profileData.email.trim()) {
        newErrors.email = "Email is required";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileData.email)) {
        newErrors.email = "Please enter a valid email address";
      }

      if (!profileData.city.trim()) {
        newErrors.city = "City is required";
      }
      if (!profileData.country.trim()) {
        newErrors.country = "Country is required";
      }

      // Phone is OPTIONAL - only validate if provided
      if (profileData.phone && profileData.phone.length < 10) {
        newErrors.phone = "Please enter a valid phone number";
      }
    }

    if (step === 2) {
      // Professional Details validation - ONLY truly required fields
      // Bio is required but make minimum length reasonable
      if (!profileData.bio.trim()) {
        newErrors.bio = "Professional bio is required";
      } else if (profileData.bio.trim().length < 20) {
        newErrors.bio = "Bio must be at least 20 characters";
      }

      // These fields are required for a complete profile
      if (!profileData.experienceLevel) {
        newErrors.experienceLevel = "Experience level is required";
      }

      if (!profileData.yearsOfExperience.trim()) {
        newErrors.yearsOfExperience = "Years of experience is required";
      }

      if (!profileData.availability) {
        newErrors.availability = "Availability status is required";
      }

      if (profileData.skills.length === 0) {
        newErrors.skills = "Please select at least one skill";
      }

      // Optional URL validations - only validate if provided
      if (profileData.portfolioUrl && profileData.portfolioUrl.trim()) {
        const portfolioUrl = profileData.portfolioUrl.trim();
        if (!portfolioUrl.startsWith('http://') && !portfolioUrl.startsWith('https://')) {
          newErrors.portfolioUrl = "URL must start with http:// or https://";
        }
      }

      if (profileData.linkedinUrl && profileData.linkedinUrl.trim()) {
        const linkedinUrl = profileData.linkedinUrl.trim();
        if (!linkedinUrl.includes('linkedin.com')) {
          newErrors.linkedinUrl = "Please enter a valid LinkedIn URL (e.g., https://linkedin.com/in/yourname)";
        }
      }

      if (profileData.githubUrl && profileData.githubUrl.trim()) {
        const githubUrl = profileData.githubUrl.trim();
        if (!githubUrl.includes('github.com')) {
          newErrors.githubUrl = "Please enter a valid GitHub URL (e.g., https://github.com/username)";
        }
      }

      if (profileData.websiteUrl && profileData.websiteUrl.trim()) {
        const websiteUrl = profileData.websiteUrl.trim();
        if (!websiteUrl.startsWith('http://') && !websiteUrl.startsWith('https://')) {
          newErrors.websiteUrl = "URL must start with http:// or https://";
        }
      }

      if (profileData.monthlyRate && (isNaN(Number(profileData.monthlyRate)) || Number(profileData.monthlyRate) < 0)) {
        newErrors.monthlyRate = "Please enter a valid amount";
      }

      const missingFieldIndex = profileData.educationList.findIndex(
        (edu) => (edu.school || edu.degree || edu.startDate || edu.endDate || edu.description) && !edu.field.trim()
      );
      if (missingFieldIndex !== -1) {
        newErrors.educationField = `Field of Study is required for Education #${missingFieldIndex + 1}`;
      }
    }

    console.log('Validation errors:', newErrors);
    setErrors(newErrors);
    return {
      isValid: Object.keys(newErrors).length === 0,
      newErrors
    };
  };

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const nextStep = () => {
    console.log('Attempting to proceed from step', currentStep);
    const { isValid, newErrors } = validateStep(currentStep);
    if (isValid) {
      console.log('Validation passed, moving to next step');
      if (currentStep < steps.length) {
        setCurrentStep(currentStep + 1);
      }
    } else {
      // Mark all fields in current step as touched
      const stepFields = currentStep === 1 
        ? ['firstName', 'lastName', 'email', 'city', 'country', 'phone']
        : [
            'bio', 
            'experienceLevel', 
            'yearsOfExperience', 
            'availability', 
            'skills', 
            'cvFile', 
            'portfolioUrl', 
            'linkedinUrl', 
            'githubUrl', 
            'websiteUrl', 
            'monthlyRate',
            'educationField'
          ];
      
      const allTouched: Record<string, boolean> = {};
      stepFields.forEach(field => allTouched[field] = true);
      setTouched(prev => ({ ...prev, ...allTouched }));
      
      // Show specific error message
      const errorCount = Object.keys(newErrors).length;
      console.log(`Validation failed with ${errorCount} error(s):`, newErrors);
      
      // Don't show alert - errors will be displayed inline
      // The user can see which fields have errors from the red borders and messages
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderStep = () => {
    const stepProps = {
      data: profileData,
      updateData,
      onNext: nextStep,
      onPrev: prevStep,
      isFirst: currentStep === 1,
      isLast: currentStep === steps.length,
      errors,
      touched,
      handleBlur,
    };

    switch (currentStep) {
      case 1:
        return <BasicInfoStep {...stepProps} />;
      case 2:
        return <ProfessionalDetailsStep {...stepProps} />;
      case 3:
        const jobId = searchParams.get('job_id');
        const redirectParam = jobId
          ? `/job-details/${jobId}`
          : searchParams.get('redirect') || sessionStorage.getItem('pendingJobRedirect');
        return <ReviewStep {...stepProps} onSubmit={() => {}} navigate={navigate} refreshUser={refreshUser} redirectParam={redirectParam} />;
      default:
        return <BasicInfoStep {...stepProps} />;
    }
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-black text-white' : 'bg-white text-black'} overflow-y-auto`}>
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

      {/* Animated Background Blobs */}
      <motion.div
        className="fixed inset-0 pointer-events-none overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: "-2s" }} />
      </motion.div>

      {/* Header */}
      <div className={`sticky top-0 z-10 backdrop-blur-xl border-b ${darkMode ? 'bg-black/60 border-cyan-500/10' : 'bg-white/70 border-black/10 shadow-sm shadow-black/5'}`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4">
          {/* Important Notice */}
          <div className={`mb-4 p-3 rounded-xl glass-card ${darkMode ? 'bg-cyan-500/10 border-cyan-500/20' : 'bg-cyan-50/80 border-black/10'}`}>
            <p className="text-sm font-medium font-body flex items-center gap-2">
              <span className="text-xl">ℹ️</span>
              <span className={darkMode ? 'text-white' : 'text-gray-800'}>{t.components?.completeFreelancerProfile || 'Please complete your freelancer profile to access the dashboard'}</span>
            </p>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.button
                type="button"
                onClick={() => navigate(-1)}
                aria-label="Go back"
                className={`p-2 rounded-xl ${darkMode ? 'hover:bg-white/5 text-cyan-400' : 'hover:bg-slate-100 text-cyan-600'} transition-colors`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <FaArrowLeft className="w-5 h-5" />
              </motion.button>
              {/* Profile Picture in Header */}
              {profileData.profilePicturePreview ? (
                <img
                  src={profileData.profilePicturePreview}
                  alt="Profile"
                  className="w-12 h-12 rounded-full object-cover border-2 border-cyan-500/50"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold font-display shadow-lg shadow-cyan-500/20">
                  {profileData.firstName?.charAt(0)}{profileData.lastName?.charAt(0)}
                </div>
              )}
              <div>
                <h1 className="text-xl sm:text-2xl font-bold font-display">
                  <span className="cyan-gradient-text animate-shimmer">{t.components?.freelancerProfileSetup || 'Freelancer Profile Setup'}</span>
                </h1>
                <p className={`text-sm font-body ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Step {currentStep} of {steps.length}: {steps[currentStep - 1].title}
                </p>
                {/* Save Indicator */}
                <AnimatePresence>
                  {showSaveIndicator && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className={`mt-1 text-xs font-body flex items-center gap-1 ${
                        isSavingDraft ? 'text-yellow-500' : saveSuccess ? 'text-green-500' : 'text-red-500'
                      }`}
                    >
                      {isSavingDraft ? (
                        <>
                          <span className="animate-pulse">●</span>
                          Saving draft...
                        </>
                      ) : saveSuccess ? (
                        <>
                          <span>✓</span>
                          Draft saved
                        </>
                      ) : (
                        <>
                          <span>✗</span>
                          Save failed - storage not available
                        </>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {steps.map((step) => (
                <div
                  key={step.id}
                  className={`w-3 h-3 rounded-full ${step.id < currentStep
                    ? 'bg-cyan-500'
                    : step.id === currentStep
                      ? 'bg-cyan-400 shadow-[0_0_8px_rgba(6,242,242,0.5)]'
                      : darkMode
                        ? 'bg-gray-600'
                        : 'bg-gray-300'
                    }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className={`h-1 ${darkMode ? 'bg-gray-800' : 'bg-gray-200'}`}>
        <motion.div
          className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 shadow-[0_0_8px_rgba(6,242,242,0.3)]"
          initial={{ width: 0 }}
          animate={{ width: `${(currentStep / steps.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

// Step Components
const BasicInfoStep: React.FC<StepProps> = ({ data, updateData, onNext, isFirst, isLast, errors = {}, touched = {}, handleBlur }) => {
  const darkMode = useSelector((state: RootState) => state.theme.darkMode);
  const t = useTranslation();

  const inputClass = (field: string) =>
    getFieldClass(darkMode, Boolean(touched[field] && errors[field]));

  const handleCityChange = (city: string) => {
    updateData('city', city);
    updateData('location', formatLocation(city, data.country));
  };

  const handleCountryChange = (country: string) => {
    updateData('city', '');
    updateData('country', country);
    updateData('location', formatLocation('', country));
  };

  const handleProfilePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file.');
        return;
      }

      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB.');
        return;
      }

      updateData('profilePicture', file);

      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        updateData('profilePicturePreview', e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold font-display cyan-gradient-text mb-2">{t.components?.basicInformation || 'Basic Information'}</h2>
        <p className={`font-body ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          Let's start with your personal details
        </p>
      </div>

      {/* Profile Picture Upload */}
      <div className="flex justify-center mb-8">
        <div className="text-center">
          <div className={`relative w-32 h-32 mx-auto mb-4 rounded-full border-4 border-dashed ${
            darkMode
              ? 'border-cyan-500/30 hover:border-cyan-500/50'
              : 'border-cyan-400/30 hover:border-cyan-400/50'
          } transition-colors overflow-hidden`}>
            {data.profilePicturePreview ? (
              <img
                src={data.profilePicturePreview}
                alt="Profile Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className={`w-full h-full flex items-center justify-center ${darkMode ? 'bg-black/40' : 'bg-gray-100'}`}>
                <div className="text-center">
                  <div className={`text-4xl mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>👤</div>
                  <p className={`text-xs font-body ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t.components?.addPhoto || 'Add Photo'}</p>
                </div>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleProfilePictureChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
          <p className={`text-sm font-body ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t.components?.clickUploadPhoto || 'Click to upload profile picture'}</p>
          <p className={`text-xs mt-1 font-body ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{t.components?.fileSizeLimit || 'JPG, PNG up to 5MB'}</p>
          {data.profilePicture && (
            <button
              onClick={() => {
                updateData('profilePicture', null);
                updateData('profilePicturePreview', null);
              }}
              className="mt-2 text-red-500 hover:text-red-600 text-sm font-body"
            >
              Remove photo
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className={`block text-sm font-medium font-body mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
            First Name *
          </label>
          <EditableField darkMode={darkMode} label="Edit first name">
            <input
              type="text"
              value={data.firstName}
              onChange={(e) => updateData('firstName', e.target.value)}
              onBlur={() => handleBlur && handleBlur('firstName')}
              className={`w-full pl-4 pr-12 py-4 min-h-[56px] text-base rounded-xl font-body backdrop-blur-xl border transition-all ${
                touched.firstName && errors.firstName
                  ? 'border-red-500 focus:ring-red-500'
                  : darkMode
                    ? 'bg-white/[0.04] border-cyan-500/30 text-white placeholder-gray-500 focus:border-cyan-400 focus:bg-white/[0.08]'
                    : 'bg-white/80 border-cyan-200/60 text-gray-900 placeholder-gray-500 focus:border-cyan-400 focus:bg-white'
              } focus:outline-none focus:ring-2 focus:ring-cyan-500/20`}
              placeholder="Enter your first name"
            />
          </EditableField>
          {touched.firstName && errors.firstName && (
            <p className="text-red-500 text-xs mt-1 font-body">{errors.firstName}</p>
          )}
        </div>

        <div>
          <label className={`block text-sm font-medium font-body mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
            Last Name *
          </label>
          <EditableField darkMode={darkMode} label="Edit last name">
            <input
              type="text"
              value={data.lastName}
              onChange={(e) => updateData('lastName', e.target.value)}
              onBlur={() => handleBlur && handleBlur('lastName')}
              className={`w-full pl-4 pr-12 py-4 min-h-[56px] text-base rounded-xl font-body backdrop-blur-xl border transition-all ${
                touched.lastName && errors.lastName
                  ? 'border-red-500 focus:ring-red-500'
                  : darkMode
                    ? 'bg-white/[0.04] border-cyan-500/30 text-white placeholder-gray-500 focus:border-cyan-400 focus:bg-white/[0.08]'
                    : 'bg-white/80 border-cyan-200/60 text-gray-900 placeholder-gray-500 focus:border-cyan-400 focus:bg-white'
              } focus:outline-none focus:ring-2 focus:ring-cyan-500/20`}
              placeholder="Enter your last name"
            />
          </EditableField>
          {touched.lastName && errors.lastName && (
            <p className="text-red-500 text-xs mt-1 font-body">{errors.lastName}</p>
          )}
        </div>

        <div>
          <label className={`block text-sm font-medium font-body mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
            Email *
          </label>
          <EditableField darkMode={darkMode} label="Edit email">
            <input
              type="email"
              value={data.email}
              onChange={(e) => updateData('email', e.target.value)}
              onBlur={() => handleBlur && handleBlur('email')}
              className={`w-full pl-4 pr-12 py-4 min-h-[56px] text-base rounded-xl font-body backdrop-blur-xl border transition-all ${
                touched.email && errors.email
                  ? 'border-red-500 focus:ring-red-500'
                  : darkMode
                    ? 'bg-white/[0.04] border-cyan-500/30 text-white placeholder-gray-500 focus:border-cyan-400 focus:bg-white/[0.08]'
                    : 'bg-white/80 border-cyan-200/60 text-gray-900 placeholder-gray-500 focus:border-cyan-400 focus:bg-white'
              } focus:outline-none focus:ring-2 focus:ring-cyan-500/20`}
              placeholder="your.email@example.com"
            />
          </EditableField>
          {touched.email && errors.email && (
            <p className="text-red-500 text-xs mt-1 font-body">{errors.email}</p>
          )}
        </div>

        <div>
          <label className={`block text-sm font-medium font-body mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
            Phone
          </label>
          <PhoneInput
            value={data.phone}
            onChange={(value) => updateData('phone', value)}
            placeholder="XXX XXX XXX"
            darkMode={darkMode}
          />
          {touched.phone && errors.phone && (
            <p className="text-red-500 text-xs mt-1 font-body">{errors.phone}</p>
          )}
        </div>

        <div className="md:col-span-2">
          <label className={`block text-sm font-medium font-body mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
            Location *
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <CitySelect
                selectedCountry={data.country}
                value={data.city}
                onChange={handleCityChange}
                onBlur={() => handleBlur && handleBlur('city')}
                darkMode={darkMode}
                hasError={Boolean(touched.city && errors.city)}
                placeholder="City"
              />
              {touched.city && errors.city && (
                <p className="text-red-500 text-xs mt-1 font-body">{errors.city}</p>
              )}
            </div>
            <div>
              <CountrySelect
                value={data.country}
                onChange={(val) => handleCountryChange(val)}
                onBlur={() => handleBlur && handleBlur('country')}
                darkMode={darkMode}
                hasError={Boolean(touched.country && errors.country)}
              />
              {touched.country && errors.country && (
                <p className="text-red-500 text-xs mt-1 font-body">{errors.country}</p>
              )}
            </div>
          </div>
          <p className={`text-xs mt-2 font-body ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            Saved as: {data.location || 'City, Country'}
          </p>
        </div>
      </div>

      <div className="flex justify-end pt-6">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onNext}
          disabled={!data.firstName || !data.lastName || !data.email || !data.city.trim() || !data.country}
          className="px-8 py-3 rounded-xl font-bold font-body bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg shadow-cyan-500/20"
        >
          Next Step
        </motion.button>
      </div>
    </div>
  );
};

const TagInput: React.FC<{
  values: string[];
  onChange: (values: string[]) => void;
  placeholder: string;
  darkMode: boolean;
  hasError?: boolean;
  maxItems?: number;
}> = ({ values, onChange, placeholder, darkMode, hasError, maxItems = 20 }) => {
  const [inputValue, setInputValue] = useState('');

  const addTag = (raw: string) => {
    const tag = raw.trim();
    if (tag && !values.includes(tag) && values.length < maxItems) {
      onChange([...values, tag]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(inputValue);
      setInputValue('');
    } else if (e.key === 'Backspace' && !inputValue && values.length > 0) {
      onChange(values.slice(0, -1));
    }
  };

  const handleBlur = () => {
    if (inputValue.trim()) {
      addTag(inputValue);
      setInputValue('');
    }
  };

  const removeTag = (idx: number) => {
    onChange(values.filter((_, i) => i !== idx));
  };

  const borderClass = hasError
    ? 'border-red-500 focus:ring-red-500'
    : darkMode
      ? 'border-cyan-500/30 focus:ring-cyan-500/20'
      : 'border-cyan-200/60 focus:ring-cyan-500/20';

  return (
    <div className={`flex flex-wrap gap-2 p-2 rounded-xl border backdrop-blur-xl ${borderClass} ${darkMode ? 'bg-white/[0.04]' : 'bg-white/80'} focus-within:ring-2 focus-within:ring-cyan-500/20 transition-all`}>
      {values.map((tag, idx) => (
        <span
          key={`${tag}-${idx}`}
          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium font-body ${
            darkMode
              ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
              : 'bg-cyan-100/80 text-cyan-700 border border-cyan-200 shadow-sm'
          }`}
        >
          {tag}
          <button
            type="button"
            onClick={() => removeTag(idx)}
            className={`ml-1 hover:text-red-500 transition-colors ${darkMode ? 'text-cyan-300' : 'text-cyan-600'}`}
          >
            &times;
          </button>
        </span>
      ))}
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        className={`flex-1 min-w-[120px] px-2 py-1 border-none outline-none font-body ${darkMode ? 'bg-transparent text-white placeholder-gray-500' : 'bg-transparent text-gray-900 placeholder-gray-500'}`}
        placeholder={values.length === 0 ? placeholder : 'Add more...'}
      />
    </div>
  );
};

const ProfessionalDetailsStep: React.FC<StepProps> = ({ data, updateData, onNext, onPrev, isFirst, isLast, errors, touched, handleBlur }) => {
  const darkMode = useSelector((state: RootState) => state.theme.darkMode);
  const t = useTranslation();

  const experienceLevels = [
    'Beginner (0-2 years)',
    'Intermediate (2-5 years)',
    'Advanced (5-10 years)',
    'Expert (10+ years)',
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      updateData('cvFile', file);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold font-display cyan-gradient-text mb-2">{t.components?.professionalDetails || 'Professional Details'}</h2>
        <p className={`font-body ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          Share your experience and professional links
        </p>
      </div>

      <div className="space-y-6">
        {/* Bio */}
        <div>
          <label className={`block text-sm font-medium font-body mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
            Bio *
          </label>
          <EditableField darkMode={darkMode} multiline label="Edit bio">
            <textarea
              value={data.bio}
              onChange={(e) => updateData('bio', e.target.value)}
              onBlur={() => handleBlur && handleBlur('bio')}
              rows={10}
              className={`${getFieldClass(darkMode, Boolean(touched?.bio && errors?.bio))} min-h-[260px] resize-y`}
              placeholder="Tell us about yourself, your background, and what makes you unique..."
            />
          </EditableField>
          {touched?.bio && errors?.bio && (
            <p className="text-red-500 text-xs mt-1 font-body">{errors.bio}</p>
          )}
        </div>

        {/* Education (Multiple entries with Start/End dates) */}
        <div>
          <div className="flex items-center justify-between gap-3 mb-3">
            <label className={`block text-sm font-medium font-body ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
              Education *
            </label>
            <button
              type="button"
              onClick={() => updateData('educationList', [...data.educationList, emptyEducationEntry()])}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                darkMode
                  ? 'bg-cyan-500/15 border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/25'
                  : 'bg-cyan-50 border-cyan-200 text-cyan-700 hover:bg-cyan-100'
              }`}
            >
              <FaPlus className="w-3 h-3" /> Add Education
            </button>
          </div>
          <div className="space-y-4">
            {data.educationList.map((edu, idx) => {
              const updateEdu = (patch: Partial<EducationEntry>) => {
                const next = data.educationList.map((item, i) => (i === idx ? { ...item, ...patch } : item));
                updateData('educationList', next);
                updateData('education', summarizeEducation(next, data.education));
              };
              return (
                <div
                  key={idx}
                  className={`rounded-xl p-4 border space-y-3 ${
                    darkMode ? 'bg-white/[0.03] border-cyan-500/20' : 'bg-white/70 border-cyan-200/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-cyan-400' : 'text-cyan-700'}`}>
                      Education #{idx + 1}
                    </span>
                    {data.educationList.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = data.educationList.filter((_, i) => i !== idx);
                          updateData('educationList', next);
                          updateData('education', summarizeEducation(next, ''));
                        }}
                        className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 transition-colors"
                      >
                        <FaTrash className="w-3 h-3" /> Remove
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={`block text-xs font-body mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        School / University
                      </label>
                      <input
                        type="text"
                        value={edu.school}
                        onChange={(e) => updateEdu({ school: e.target.value })}
                        className={getFieldClass(darkMode, false)}
                        placeholder="e.g., Addis Ababa University"
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-body mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Degree / Certificate
                      </label>
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) => updateEdu({ degree: e.target.value })}
                        className={getFieldClass(darkMode, false)}
                        placeholder="e.g., BSc in Computer Science"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={`block text-xs font-body mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Field of Study *
                      </label>
                      <input
                        type="text"
                        required
                        value={edu.field}
                        onChange={(e) => updateEdu({ field: e.target.value })}
                        onBlur={() => handleBlur && handleBlur('educationField')}
                        className={getFieldClass(darkMode, Boolean(touched?.educationField && !edu.field.trim() && (edu.school || edu.degree || edu.startDate || edu.endDate || edu.description)))}
                        placeholder="e.g., Software Engineering"
                      />
                      {touched?.educationField && !edu.field.trim() && (edu.school || edu.degree || edu.startDate || edu.endDate || edu.description) && (
                        <p className="text-red-500 text-xs mt-1 font-body">Field of Study is required</p>
                      )}
                    </div>
                    <div>
                      <label className={`block text-xs font-body mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        CGPA (Optional)
                      </label>
                      <input
                        type="text"
                        value={edu.cgpa}
                        onChange={(e) => updateEdu({ cgpa: e.target.value })}
                        className={getFieldClass(darkMode, false)}
                        placeholder="e.g., 3.85 / 4.00"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={`block text-xs font-body mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={edu.startDate}
                        onChange={(e) => updateEdu({ startDate: e.target.value })}
                        style={{ colorScheme: darkMode ? 'dark' : 'light' }}
                        className={getFieldClass(darkMode, false)}
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-body mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        End Date
                      </label>
                      <input
                        type="date"
                        value={edu.current ? '' : edu.endDate}
                        disabled={edu.current}
                        onChange={(e) => updateEdu({ endDate: e.target.value })}
                        style={{ colorScheme: darkMode ? 'dark' : 'light' }}
                        className={`${getFieldClass(darkMode, false)} ${edu.current ? 'opacity-50 cursor-not-allowed' : ''}`}
                      />
                    </div>
                  </div>
                  <label className={`inline-flex items-center gap-2 text-xs cursor-pointer ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    <input
                      type="checkbox"
                      checked={edu.current}
                      onChange={(e) => updateEdu({ current: e.target.checked, endDate: e.target.checked ? '' : edu.endDate })}
                      className="rounded border-cyan-500/40 text-cyan-500 focus:ring-cyan-500/30"
                    />
                    Currently studying here
                  </label>
                  <div>
                    <label className={`block text-xs font-body mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      Description (Optional)
                    </label>
                    <textarea
                      value={edu.description}
                      onChange={(e) => updateEdu({ description: e.target.value })}
                      rows={2}
                      className={`${getFieldClass(darkMode, false)} min-h-[72px] resize-y`}
                      placeholder="Honors, coursework, or notable achievements..."
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Work Experience (Multiple entries with Start/End dates) */}
        <div>
          <div className="flex items-center justify-between gap-3 mb-3">
            <label className={`block text-sm font-medium font-body ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
              {t.profilesAndApps?.workExperience || "Work Experience"} *
            </label>
            <button
              type="button"
              onClick={() => updateData('workExperienceList', [...data.workExperienceList, emptyWorkExperienceEntry()])}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                darkMode
                  ? 'bg-cyan-500/15 border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/25'
                  : 'bg-cyan-50 border-cyan-200 text-cyan-700 hover:bg-cyan-100'
              }`}
            >
              <FaPlus className="w-3 h-3" /> {t.components?.addWorkExperience || "Add Work Experience"}
            </button>
          </div>
          <div className="space-y-4">
            {data.workExperienceList.map((exp, idx) => {
              const updateExp = (patch: Partial<WorkExperienceEntry>) => {
                const next = data.workExperienceList.map((item, i) => (i === idx ? { ...item, ...patch } : item));
                updateData('workExperienceList', next);
                updateData('workExperience', summarizeWorkExperience(next, data.workExperience));
              };
              return (
                <div
                  key={idx}
                  className={`rounded-xl p-4 border space-y-3 ${
                    darkMode ? 'bg-white/[0.03] border-cyan-500/20' : 'bg-white/70 border-cyan-200/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-cyan-400' : 'text-cyan-700'}`}>
                      Experience #{idx + 1}
                    </span>
                    {data.workExperienceList.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = data.workExperienceList.filter((_, i) => i !== idx);
                          updateData('workExperienceList', next);
                          updateData('workExperience', summarizeWorkExperience(next, ''));
                        }}
                        className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 transition-colors"
                      >
                        <FaTrash className="w-3 h-3" /> Remove
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={`block text-xs font-body mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Job Title / Role
                      </label>
                      <input
                        type="text"
                        value={exp.title}
                        onChange={(e) => updateExp({ title: e.target.value })}
                        className={getFieldClass(darkMode, false)}
                        placeholder="e.g., Full-Stack Developer"
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-body mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Company / Organization
                      </label>
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) => updateExp({ company: e.target.value })}
                        className={getFieldClass(darkMode, false)}
                        placeholder="e.g., HustleX / Freelance"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={`block text-xs font-body mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={exp.startDate}
                        onChange={(e) => updateExp({ startDate: e.target.value })}
                        style={{ colorScheme: darkMode ? 'dark' : 'light' }}
                        className={getFieldClass(darkMode, false)}
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-body mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        End Date
                      </label>
                      <input
                        type="date"
                        value={exp.current ? '' : exp.endDate}
                        disabled={exp.current}
                        onChange={(e) => updateExp({ endDate: e.target.value })}
                        style={{ colorScheme: darkMode ? 'dark' : 'light' }}
                        className={`${getFieldClass(darkMode, false)} ${exp.current ? 'opacity-50 cursor-not-allowed' : ''}`}
                      />
                    </div>
                  </div>
                  <label className={`inline-flex items-center gap-2 text-xs cursor-pointer ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    <input
                      type="checkbox"
                      checked={exp.current}
                      onChange={(e) => updateExp({ current: e.target.checked, endDate: e.target.checked ? '' : exp.endDate })}
                      className="rounded border-cyan-500/40 text-cyan-500 focus:ring-cyan-500/30"
                    />
                    Currently working here
                  </label>
                  <div>
                    <label className={`block text-xs font-body mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      Responsibilities & Achievements
                    </label>
                    <textarea
                      value={exp.description}
                      onChange={(e) => updateExp({ description: e.target.value })}
                      rows={3}
                      className={`${getFieldClass(darkMode, false)} min-h-[88px] resize-y`}
                      placeholder="Describe your role, key projects, and achievements..."
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Skills */}
        <div>
          <label className={`block text-sm font-medium font-body mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
            Skills *
          </label>
          <TagInput
            values={data.skills}
            onChange={(skills) => updateData('skills', skills)}
            placeholder="Type a skill and press Enter or comma (e.g., JavaScript, C++, C#)"
            darkMode={darkMode}
            hasError={Boolean(touched?.skills && errors?.skills)}
            maxItems={20}
          />
          <p className={`text-xs mt-1 font-body ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            Press <kbd className={`px-1 py-0.5 rounded text-xs ${darkMode ? 'bg-cyan-500/20 text-cyan-300' : 'bg-cyan-100 text-cyan-700'}`}>Enter</kbd> or <kbd className={`px-1 py-0.5 rounded text-xs ${darkMode ? 'bg-cyan-500/20 text-cyan-300' : 'bg-cyan-100 text-cyan-700'}`}>,</kbd> to add a skill
          </p>
          {touched?.skills && errors?.skills && (
            <p className="text-red-500 text-xs mt-1 font-body">{errors.skills}</p>
          )}
        </div>

        {/* Job Category */}
        <div>
          <label className={`block text-sm font-medium font-body mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
            Job Category *
          </label>
          <select
            value={data.category}
            onChange={(e) => updateData('category', e.target.value)}
            onBlur={() => handleBlur && handleBlur('category')}
            style={{ colorScheme: darkMode ? 'dark' : 'light' }}
            className={`w-full px-4 py-4 min-h-[56px] text-base rounded-xl font-body backdrop-blur-xl border transition-all focus:outline-none focus:ring-2 focus:ring-cyan-500/20 ${
              darkMode
                ? 'bg-white/[0.04] border-cyan-500/30 text-white focus:border-cyan-400 focus:bg-white/[0.08]'
                : 'bg-white/80 border-cyan-200/60 text-gray-900 focus:border-cyan-400 focus:bg-white'
            }`}
          >
            <option value="" className={darkMode ? 'bg-black text-gray-400' : 'bg-white text-gray-500'}>
              Select your job category
            </option>
            {JOB_CATEGORIES.map((cat) => (
              <option
                key={cat.title}
                value={cat.title}
                className={darkMode ? 'bg-black text-white' : 'bg-white text-gray-900'}
              >
                {cat.title} — {cat.examples}
              </option>
            ))}
          </select>
          <p className={`text-xs mt-1 font-body ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            Used to list your profile under the right category on the homepage.
          </p>
        </div>

        {/* Certifications */}
        <div>
          <label className={`block text-sm font-medium font-body mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
            Certifications (Optional)
          </label>

          {/* Certification Documents (PDF or Image) */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`text-xs font-medium font-body ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Upload Certificate Files (PDF or Image)
              </span>
              <label
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all border ${
                  darkMode
                    ? 'bg-cyan-500/15 border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/25'
                    : 'bg-cyan-50 border-cyan-200 text-cyan-700 hover:bg-cyan-100'
                }`}
              >
                <FaPlus className="w-3 h-3" /> Add PDF / Image
                <input
                  type="file"
                  accept=".pdf,application/pdf,image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const selected = Array.from(e.target.files || []);
                    if (selected.length === 0) return;
                    const valid = selected.filter((f) => {
                      const isPdf = f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf');
                      const isImg = f.type.startsWith('image/');
                      if (!isPdf && !isImg) {
                        alert(`${f.name}: Please select a PDF or image file.`);
                        return false;
                      }
                      if (f.size > 10 * 1024 * 1024) {
                        alert(`${f.name}: File must be smaller than 10MB.`);
                        return false;
                      }
                      return true;
                    });
                    const newEntries: CertificationFileEntry[] = valid.map((f) => {
                      const isPdf = f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf');
                      return {
                        title: f.name.replace(/\.[^/.]+$/, ''),
                        fileUrl: '',
                        fileName: f.name,
                        fileType: isPdf ? 'pdf' : 'image',
                        file: f,
                        previewUrl: isPdf ? undefined : URL.createObjectURL(f),
                      };
                    });
                    if (newEntries.length > 0) {
                      updateData('certificationFiles', [...data.certificationFiles, ...newEntries]);
                    }
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            {data.certificationFiles.length > 0 && (
              <div className="space-y-2.5">
                {data.certificationFiles.map((cf, idx) => {
                  const thumbUrl = cf.previewUrl || (cf.fileUrl ? apiService.getFileUrl(cf.fileUrl) : '');
                  return (
                    <div
                      key={idx}
                      className={`flex items-center gap-3 p-3 rounded-xl border ${
                        darkMode ? 'bg-white/[0.03] border-cyan-500/20' : 'bg-white/70 border-cyan-200/70'
                      }`}
                    >
                      {cf.fileType === 'image' && thumbUrl ? (
                        <img
                          src={thumbUrl}
                          alt={cf.title || cf.fileName}
                          className="w-12 h-12 rounded-lg object-cover border border-cyan-500/30 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400 text-xs font-bold shrink-0">
                          PDF
                        </div>
                      )}
                      <div className="flex-1 min-w-0 space-y-1">
                        <input
                          type="text"
                          value={cf.title}
                          onChange={(e) => {
                            const next = data.certificationFiles.map((item, i) =>
                              i === idx ? { ...item, title: e.target.value } : item
                            );
                            updateData('certificationFiles', next);
                          }}
                          placeholder="Certificate title"
                          className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-body ${
                            darkMode
                              ? 'bg-white/[0.04] border-cyan-500/25 text-white placeholder-gray-500'
                              : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'
                          } focus:outline-none focus:border-cyan-400`}
                        />
                        <p className={`text-[11px] truncate ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                          {cf.fileName || cf.fileUrl}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (cf.previewUrl) URL.revokeObjectURL(cf.previewUrl);
                          updateData(
                            'certificationFiles',
                            data.certificationFiles.filter((_, i) => i !== idx)
                          );
                        }}
                        aria-label="Remove certification file"
                        className="p-2 text-red-400 hover:text-red-300 transition-colors shrink-0"
                      >
                        <FaTrash className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div>
          <label className={`block text-sm font-medium font-body mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
            Experience Level *
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {experienceLevels.map((level) => (
              <button
                key={level}
                onClick={() => {
                  updateData('experienceLevel', level);
                  handleBlur && handleBlur('experienceLevel');
                }}
                className={`p-3 rounded-xl border text-sm font-medium font-body transition-all backdrop-blur-xl ${
                  data.experienceLevel === level
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 border-cyan-500 text-white shadow-lg shadow-cyan-500/20'
                    : darkMode
                      ? 'bg-white/[0.04] border-cyan-500/30 text-gray-300 hover:bg-white/[0.08] hover:border-cyan-500/50'
                      : 'bg-white/80 border-cyan-200/60 text-gray-700 hover:bg-white hover:border-cyan-400'
                } ${touched?.experienceLevel && errors?.experienceLevel ? 'border-red-500' : ''}`}
              >
                {level}
              </button>
            ))}
          </div>
          {touched?.experienceLevel && errors?.experienceLevel && (
            <p className="text-red-500 text-xs mt-1 font-body">{errors.experienceLevel}</p>
          )}
        </div>

        <div>
          <label className={`block text-sm font-medium font-body mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
            Years of Experience *
          </label>
          <EditableField darkMode={darkMode} label="Edit years of experience">
            <input
              type="text"
              value={data.yearsOfExperience}
              onChange={(e) => updateData('yearsOfExperience', e.target.value)}
              onBlur={() => handleBlur && handleBlur('yearsOfExperience')}
              className={getFieldClass(darkMode, Boolean(touched?.yearsOfExperience && errors?.yearsOfExperience))}
              placeholder="e.g., 3 years"
            />
          </EditableField>
          {touched?.yearsOfExperience && errors?.yearsOfExperience && (
            <p className="text-red-500 text-xs mt-1 font-body">{errors.yearsOfExperience}</p>
          )}
        </div>

        <div>
          <label className={`block text-sm font-medium font-body mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
            Availability Status *
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {['Available', 'Busy', 'Part-time', 'Not Available'].map((status) => (
              <button
                key={status}
                onClick={() => {
                  updateData('availability', status);
                  handleBlur && handleBlur('availability');
                }}
                className={`p-3 rounded-xl border text-sm font-medium font-body transition-all backdrop-blur-xl ${
                  data.availability === status
                    ? 'bg-gradient-to-r from-green-500 to-emerald-600 border-green-500 text-white shadow-lg shadow-green-500/20'
                    : darkMode
                      ? 'bg-white/[0.04] border-cyan-500/30 text-gray-300 hover:bg-white/[0.08] hover:border-cyan-500/50'
                      : 'bg-white/80 border-cyan-200/60 text-gray-700 hover:bg-white hover:border-cyan-400'
                } ${touched?.availability && errors?.availability ? 'border-red-500' : ''}`}
              >
                {status}
              </button>
            ))}
          </div>
          {touched?.availability && errors?.availability && (
            <p className="text-red-500 text-xs mt-1 font-body">{errors.availability}</p>
          )}
        </div>

        <div>
          <label className={`block text-sm font-medium font-body mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
            Portfolio URL
          </label>
          <EditableField darkMode={darkMode} label="Edit portfolio URL">
            <input
              type="url"
              value={data.portfolioUrl}
              onChange={(e) => updateData('portfolioUrl', e.target.value)}
              onBlur={() => handleBlur && handleBlur('portfolioUrl')}
              className={getFieldClass(darkMode, Boolean(touched?.portfolioUrl && errors?.portfolioUrl))}
              placeholder="https://yourportfolio.com"
            />
          </EditableField>
          {touched?.portfolioUrl && errors?.portfolioUrl && (
            <p className="text-red-500 text-xs mt-1 font-body">{errors.portfolioUrl}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={`block text-sm font-medium font-body mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
              LinkedIn URL <span className={`text-xs font-normal ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>(Optional)</span>
            </label>
            <EditableField darkMode={darkMode} label="Edit LinkedIn URL">
              <input
                type="url"
                value={data.linkedinUrl}
                onChange={(e) => updateData('linkedinUrl', e.target.value)}
                onBlur={() => handleBlur && handleBlur('linkedinUrl')}
                className={getFieldClass(darkMode, Boolean(touched?.linkedinUrl && errors?.linkedinUrl))}
                placeholder="https://linkedin.com/in/yourprofile"
              />
            </EditableField>
            {touched?.linkedinUrl && errors?.linkedinUrl && (
              <p className="text-red-500 text-xs mt-1 font-body">{errors.linkedinUrl}</p>
            )}
          </div>

          <div>
            <label className={`block text-sm font-medium font-body mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
              GitHub URL <span className={`text-xs font-normal ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>(Optional)</span>
            </label>
            <EditableField darkMode={darkMode} label="Edit GitHub URL">
              <input
                type="url"
                value={data.githubUrl}
                onChange={(e) => updateData('githubUrl', e.target.value)}
                onBlur={() => handleBlur && handleBlur('githubUrl')}
                className={getFieldClass(darkMode, Boolean(touched?.githubUrl && errors?.githubUrl))}
                placeholder="https://github.com/yourusername"
              />
            </EditableField>
            {touched?.githubUrl && errors?.githubUrl && (
              <p className="text-red-500 text-xs mt-1 font-body">{errors.githubUrl}</p>
            )}
          </div>
        </div>

        <div>
          <label className={`block text-sm font-medium font-body mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
            CV/Resume
          </label>

          {/* Show existing CV if available */}
          {data.existingCvUrl && !data.cvFile && (
            <div className={`mb-4 p-4 rounded-xl glass-card border ${
              darkMode ? 'bg-white/[0.02] border-cyan-500/20' : 'bg-white/50 border-black/10'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${darkMode ? 'bg-white/5' : 'bg-gray-100'}`}>📄</div>
                  <div>
                    <p className={`text-sm font-medium font-body ${darkMode ? 'text-white' : 'text-gray-700'}`}>Current CV/Resume</p>
                    <a href={apiService.getFileUrl(data.existingCvUrl)} target="_blank" rel="noopener noreferrer" className="text-cyan-500 hover:text-cyan-600 text-sm font-body">
                      View current CV
                    </a>
                  </div>
                </div>
                <button onClick={() => updateData('existingCvUrl', '')} className="text-red-500 hover:text-red-600 text-sm font-body">Remove</button>
              </div>
            </div>
          )}

          <div className={`rounded-xl p-6 text-center border-2 border-dashed backdrop-blur-xl transition-all ${
            touched?.cvFile && errors?.cvFile
              ? 'border-red-500 bg-red-500/5'
              : darkMode
                ? 'border-cyan-500/30 hover:border-cyan-500/50 bg-white/[0.02]'
                : 'border-cyan-200/60 hover:border-cyan-400 bg-white/50'
            }`}>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => {
                handleFileChange(e);
                handleBlur && handleBlur('cvFile');
              }}
              className="hidden"
              id="cv-upload"
            />
            <label htmlFor="cv-upload" className="cursor-pointer">
              <div className={`w-12 h-12 mx-auto mb-4 rounded-full flex items-center justify-center ${darkMode ? 'bg-white/5' : 'bg-gray-100'}`}>📄</div>
              <p className={`text-sm mb-2 font-body ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                {data.cvFile
                  ? data.cvFile.name
                  : data.existingCvUrl
                    ? 'Click to upload a new CV/Resume'
                    : 'Click to upload your CV/Resume'
                }
              </p>
              <p className={`text-xs font-body ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>PDF, DOC, DOCX up to 10MB</p>
            </label>
          </div>

          {data.cvFile && (
            <button onClick={() => updateData('cvFile', null)} className="mt-2 text-red-500 hover:text-red-600 text-sm font-body">Remove new file</button>
          )}

          {touched?.cvFile && errors?.cvFile && (
            <p className="text-red-500 text-xs mt-2 font-body">{errors.cvFile}</p>
          )}
        </div>
      </div>

      <div className="flex justify-between pt-6">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onPrev}
          className={`px-8 py-3 rounded-xl font-bold font-body transition-all duration-300 ${
            darkMode
              ? 'bg-white/[0.04] text-gray-300 hover:bg-white/[0.08] border border-cyan-500/30'
              : 'bg-white/80 text-gray-700 hover:bg-white border border-cyan-200/60'
          }`}
        >
          Previous
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onNext}
          disabled={!data.bio || !data.skills.length || !data.experienceLevel || !data.yearsOfExperience || !data.availability}
          className="px-8 py-3 rounded-xl font-bold font-body bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg shadow-cyan-500/20"
        >
          Next Step
        </motion.button>
      </div>
    </div>
  );
};



const ReviewStep: React.FC<StepProps> = ({ data, updateData, onPrev, onSubmit, isFirst, isLast, navigate, refreshUser, redirectParam }) => {
  const darkMode = useSelector((state: RootState) => state.theme.darkMode);
  const t = useTranslation();
  const { isAuthenticated } = useAuth();
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      let cvUrl = "";
      let avatarUrl = "";

      // Upload profile picture first if a new file was selected
      if (data.profilePicture) {
        try {
          const uploadResponse = await apiService.uploadAvatar(data.profilePicture);
          avatarUrl = uploadResponse.fileUrl;
          console.log('Profile picture uploaded successfully:', avatarUrl);
          updateData('profilePicturePreview', avatarUrl);
          updateData('profilePicture', null);
        } catch (uploadError) {
          console.error('Error uploading profile picture:', uploadError);
          alert('Failed to upload profile picture. Please try again.');
          setIsSaving(false);
          return;
        }
      } else if (
        data.profilePicturePreview &&
        (data.profilePicturePreview.startsWith('http') || data.profilePicturePreview.startsWith('/uploads/'))
      ) {
        // Preserve existing avatar URL when editing without re-uploading
        avatarUrl = data.profilePicturePreview;
      }

      // Upload CV file if it exists, otherwise use existing CV URL
      if (data.cvFile) {
        try {
          console.log('Uploading CV file:', data.cvFile.name);
          const uploadResponse = await apiService.uploadCV(data.cvFile);
          cvUrl = uploadResponse.fileUrl;
          console.log('CV uploaded successfully:', cvUrl);
        } catch (uploadError) {
          console.error('Error uploading CV:', uploadError);
          alert('Failed to upload CV. Please try again.');
          setIsSaving(false);
          return;
        }
      } else if (data.existingCvUrl) {
        // Use existing CV URL if no new file was uploaded
        cvUrl = data.existingCvUrl;
        console.log('Using existing CV URL:', cvUrl);
      }

      // Log CV URL being saved
      if (cvUrl) {
        console.log('Saving CV URL to profile:', cvUrl);
      }

      // Upload any new certification PDF/image files first
      const uploadedCertFiles: Array<{
        title: string;
        fileUrl: string;
        fileName: string;
        fileType: 'pdf' | 'image';
      }> = [];
      for (const cf of data.certificationFiles) {
        if (cf.file) {
          const uploaded = await apiService.uploadCertification(cf.file);
          uploadedCertFiles.push({
            title: cf.title || cf.fileName || 'Certification',
            fileUrl: uploaded.fileUrl,
            fileName: cf.fileName,
            fileType: cf.fileType,
          });
        } else if (cf.fileUrl) {
          uploadedCertFiles.push({
            title: cf.title || cf.fileName || 'Certification',
            fileUrl: cf.fileUrl,
            fileName: cf.fileName,
            fileType: cf.fileType,
          });
        }
      }

      // Map wizard data to full profile payload expected by the API
      const payload = {
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        email: data.email || "",
        phone: data.phone || "",
        location: formatLocation(data.city, data.country) || data.location || "",
        bio: data.bio || "",
        education: summarizeEducation(data.educationList, data.education || ""),
        experience: summarizeWorkExperience(data.workExperienceList, data.workExperience || ""),
        workExperience: summarizeWorkExperience(data.workExperienceList, data.workExperience || ""),
        educationList: data.educationList.filter((e) => e.school || e.degree || e.field || e.description),
        workExperienceList: data.workExperienceList.filter((e) => e.title || e.company || e.description),
        skills: data.skills || [],
        category: data.category || "",
        primarySkill: data.primarySkill || data.skills?.[0] || "",
        experienceLevel: data.experienceLevel || "",
        yearsOfExperience: data.yearsOfExperience || "",
        portfolioUrl: data.portfolioUrl || "",
        certifications: data.certifications || [],
        certificationFiles: uploadedCertFiles,
        availability: data.availability || "Available",
        monthlyRate: data.monthlyRate || "",
        currency: data.currency || "",
        preferredJobTypes: data.preferredJobTypes || [],
        workLocation: data.workLocation || "",
        linkedinUrl: data.linkedinUrl || "",
        githubUrl: data.githubUrl || "",
        websiteUrl: data.websiteUrl || "",
        cvUrl: cvUrl, // Include the uploaded CV URL
        avatar: avatarUrl, // Include the uploaded avatar URL
      };

      const response = await apiService.saveFreelancerProfile(payload);
      alert(response.message || 'PROFILE SAVED SUCCESSFULLY');

      // Clear local and remote storage after successful save to avoid conflicts
      removeFromStorage('freelancerProfileData', isAuthenticated);
      try { localStorage.removeItem('freelancerProfileStep'); } catch { /* ignore */ }

      // Refresh user data in auth context to get updated profile information
      // Don't block the redirect if refresh fails — profile is saved
      if (refreshUser) {
        try { await refreshUser(); } catch (e) { console.log('User refresh failed after profile save:', e); }
      }

      console.log('redirectParam:', redirectParam);
      console.log('isTelegramWebApp:', isTelegramWebApp());
      console.log('window.Telegram?.WebApp:', window.Telegram?.WebApp);

      if (redirectParam) {
        // Opened from Telegram Channel job post → navigate directly to job details (stay in Mini App)
        clearPendingJobRedirect();
        navigate(redirectParam, { replace: true });
      } else {
        // Opened from bot menu (no redirect) → send data to bot then close if in Mini App
        let shouldCloseMiniApp = false;
        try {
          if (window.Telegram?.WebApp && isTelegramWebApp()) {
            window.Telegram.WebApp.sendData(JSON.stringify({
              action: 'profile_complete',
              status: 'success',
              timestamp: Date.now()
            }));
            shouldCloseMiniApp = true;
          }
        } catch (e) {
          console.log('Telegram Mini App sendData not available:', e);
        }

        if (shouldCloseMiniApp) {
          try { window.Telegram?.WebApp?.close(); } catch (e) {}
        } else {
          window.location.href = '/dashboard/freelancer';
        }
      }
    } catch (error: any) {
      console.error('Error saving freelancer profile:', error);

      // Handle error without authentication check
      const errorMessage = error?.response?.data?.message || 'Failed to save profile. Please try again.';
      alert(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold font-display cyan-gradient-text mb-2">Review Your Profile</h2>
        <p className={`font-body ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          Please review your information before saving
        </p>
      </div>

      {/* Profile Header Section */}
      <div className={`rounded-xl p-6 glass-card border ${
        darkMode ? 'bg-black/50 border-cyan-500/20' : 'bg-white/70 border-black/10 shadow-sm shadow-black/5'
      }`}>
        <div className="text-center mb-6">
          <h3 className={`text-xl font-bold font-display mb-2`}>
            <span className="cyan-gradient-text">{data.firstName} {data.lastName}'s Profile</span>
          </h3>
          <p className={`text-sm font-body ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            {data.experienceLevel} • {data.location}
          </p>
        </div>

        {/* Profile Picture and Name Header */}
        <div className="flex flex-col items-center mb-6">
          {data.profilePicturePreview ? (
            <div className="relative mb-4">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-cyan-500/50 shadow-lg shadow-cyan-500/20">
                <img
                  src={data.profilePicturePreview}
                  alt={`${data.firstName} ${data.lastName}'s Profile`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className={`absolute -bottom-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center border-2 shadow-md ${
                darkMode ? 'bg-black border-cyan-500/30' : 'bg-white border-gray-300'
              }`}>
                <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          ) : (
            <div className={`w-32 h-32 rounded-full flex items-center justify-center mb-4 border-4 ${
              darkMode ? 'bg-black/40 border-cyan-500/30' : 'bg-gray-100 border-gray-300'
            }`}>
              <span className="text-4xl font-bold font-display cyan-gradient-text">
                {data.firstName?.charAt(0)}{data.lastName?.charAt(0)}
              </span>
            </div>
          )}
        </div>

        {/* Basic Information Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm font-body">
          <div className={`flex justify-between items-center py-2 border-b ${darkMode ? 'border-cyan-500/10' : 'border-black/10'}`}>
            <span className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Email:</span>
            <span className={`text-right ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{data.email}</span>
          </div>
          <div className={`flex justify-between items-center py-2 border-b ${darkMode ? 'border-cyan-500/10' : 'border-black/10'}`}>
            <span className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Phone:</span>
            <span className={`text-right ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{data.phone || 'Not provided'}</span>
          </div>
          <div className={`flex justify-between items-center py-2 border-b ${darkMode ? 'border-cyan-500/10' : 'border-black/10'}`}>
            <span className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Location:</span>
            <span className={`text-right ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{data.location}</span>
          </div>
          <div className={`flex justify-between items-center py-2 border-b ${darkMode ? 'border-cyan-500/10' : 'border-black/10'}`}>
            <span className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Availability:</span>
            <span className={`text-right px-2 py-1 rounded-full text-xs font-medium ${
              data.availability === 'Available'
                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
            }`}>
              {data.availability}
            </span>
          </div>
        </div>
      </div>

      <div className={`rounded-xl p-6 glass-card border ${
        darkMode ? 'bg-black/50 border-cyan-500/20' : 'bg-white/70 border-black/10 shadow-sm shadow-black/5'
      }`}>
        <h3 className={`text-lg font-bold font-display mb-4 cyan-gradient-text`}>Professional Details</h3>
        <div className="space-y-3 font-body text-sm">
          {data.bio && (
            <div>
              <span className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Bio:</span>
              <p className={`mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'} whitespace-pre-wrap`}>{data.bio}</p>
            </div>
          )}
          {(data.educationList.some((e) => e.school || e.degree || e.field || e.description) || data.education) && (
            <div>
              <span className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Education:</span>
              {data.educationList.some((e) => e.school || e.degree || e.field || e.description) ? (
                <div className="mt-1.5 space-y-2">
                  {data.educationList
                    .filter((e) => e.school || e.degree || e.field || e.description)
                    .map((edu, i) => {
                      const dates = formatDateRange(edu.startDate, edu.endDate, edu.current);
                      return (
                        <div key={i} className={`p-2.5 rounded-lg border ${darkMode ? 'bg-white/[0.03] border-white/10' : 'bg-gray-50 border-gray-200'}`}>
                          <div className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                            {[edu.degree, edu.field].filter(Boolean).join(' — ') || edu.school}
                          </div>
                          {edu.school && (edu.degree || edu.field) && (
                            <div className={`text-xs ${darkMode ? 'text-cyan-400' : 'text-cyan-700'}`}>{edu.school}</div>
                          )}
                          {edu.cgpa && (
                            <div className={`text-xs mt-0.5 ${darkMode ? 'text-emerald-400' : 'text-emerald-700'}`}>CGPA: {edu.cgpa}</div>
                          )}
                          {dates && (
                            <div className={`text-xs mt-0.5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{dates}</div>
                          )}
                          {edu.description && (
                            <p className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{edu.description}</p>
                          )}
                        </div>
                      );
                    })}
                </div>
              ) : (
                <p className={`mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'} whitespace-pre-wrap`}>{data.education}</p>
              )}
            </div>
          )}
          {(data.workExperienceList.some((e) => e.title || e.company || e.description) || data.workExperience) && (
            <div>
              <span className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{t.profilesAndApps?.workExperience || "Work Experience"}:</span>
              {data.workExperienceList.some((e) => e.title || e.company || e.description) ? (
                <div className="mt-1.5 space-y-2">
                  {data.workExperienceList
                    .filter((e) => e.title || e.company || e.description)
                    .map((exp, i) => {
                      const dates = formatDateRange(exp.startDate, exp.endDate, exp.current);
                      return (
                        <div key={i} className={`p-2.5 rounded-lg border ${darkMode ? 'bg-white/[0.03] border-white/10' : 'bg-gray-50 border-gray-200'}`}>
                          <div className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                            {exp.title || exp.company}
                          </div>
                          {exp.company && exp.title && (
                            <div className={`text-xs ${darkMode ? 'text-cyan-400' : 'text-cyan-700'}`}>{exp.company}</div>
                          )}
                          {dates && (
                            <div className={`text-xs mt-0.5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{dates}</div>
                          )}
                          {exp.description && (
                            <p className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{exp.description}</p>
                          )}
                        </div>
                      );
                    })}
                </div>
              ) : (
                <p className={`mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'} whitespace-pre-wrap`}>{data.workExperience}</p>
              )}
            </div>
          )}
          {data.skills.length > 0 && (
            <div>
              <span className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Skills:</span>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {data.skills.map((s, i) => (
                  <span key={i} className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    darkMode
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                      : 'bg-cyan-100/80 text-cyan-700 border border-cyan-200 shadow-sm'
                  }`}>{s}</span>
                ))}
              </div>
            </div>
          )}
          {(data.certifications.length > 0 || data.certificationFiles.length > 0) && (
            <div>
              <span className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Certifications:</span>
              {data.certifications.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {data.certifications.map((c, i) => (
                    <span key={i} className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      darkMode
                        ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                        : 'bg-cyan-100/80 text-cyan-700 border border-cyan-200 shadow-sm'
                    }`}>{c}</span>
                  ))}
                </div>
              )}
              {data.certificationFiles.length > 0 && (
                <div className="mt-2 space-y-1">
                  {data.certificationFiles.map((cf, i) => (
                    <div key={i} className={`text-xs ${darkMode ? 'text-cyan-300' : 'text-cyan-700'}`}>
                      {cf.fileType === 'pdf' ? '📄' : '🖼️'} {cf.title || cf.fileName}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          <div>
            <span className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Experience Level:</span>
            <span className={`ml-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{data.experienceLevel}</span>
          </div>
          <div>
            <span className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Years of Experience:</span>
            <span className={`ml-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{data.yearsOfExperience || 'Not specified'}</span>
          </div>
          <div>
            <span className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Availability:</span>
            <span className={`ml-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{data.availability}</span>
          </div>
          {data.portfolioUrl && (
            <div>
              <span className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>Portfolio:</span>
              <a href={data.portfolioUrl} target="_blank" rel="noopener noreferrer" className="ml-2 text-cyan-500 hover:text-cyan-600">{data.portfolioUrl}</a>
            </div>
          )}
          {data.linkedinUrl && (
            <div>
              <span className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>LinkedIn:</span>
              <a href={data.linkedinUrl} target="_blank" rel="noopener noreferrer" className="ml-2 text-cyan-500 hover:text-cyan-600">{data.linkedinUrl}</a>
            </div>
          )}
          {data.githubUrl && (
            <div>
              <span className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>GitHub:</span>
              <a href={data.githubUrl} target="_blank" rel="noopener noreferrer" className="ml-2 text-cyan-500 hover:text-cyan-600">{data.githubUrl}</a>
            </div>
          )}
          <div>
            <span className={`font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>CV/Resume:</span>
            <span className={`ml-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              {data.cvFile ? data.cvFile.name : data.existingCvUrl ? 'Current CV available' : 'No file uploaded'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-6">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onPrev}
          className={`px-8 py-3 rounded-xl font-bold font-body transition-all duration-300 ${
            darkMode
              ? 'bg-white/[0.04] text-gray-300 hover:bg-white/[0.08] border border-cyan-500/30'
              : 'bg-white/80 text-gray-700 hover:bg-white border border-cyan-200/60'
          }`}
        >
          Previous
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSave}
          disabled={isSaving}
          className="px-8 py-3 rounded-xl font-bold font-body bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg shadow-cyan-500/20"
        >
          {isSaving ? 'Saving...' : 'Save Profile'}
        </motion.button>
      </div>
    </div>
  );
};

export default FreelancerProfileWizard;
