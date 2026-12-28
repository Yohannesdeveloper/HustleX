/**
 * HustleX - Complete SEO Configuration
 * Premium Freelancing Marketplace SEO Settings
 * Optimized for Google, Bing, AI Search, ChatGPT Search, and Voice Search
 */

export const SITE_URL = "https://hustlexet.com";

export const siteConfig = {
  name: "HustleX Ethiopia",
  tagline: "Hire Elite Freelancers Worldwide",
  url: SITE_URL,
  logo: `${SITE_URL}/Logo.png`,
  favicon: "/favicon-48x48.png",
  locale: "en_US",
  twitterHandle: "@HustleX",
  facebookAppId: "",
  themeColor: "#0ea5e9",
};

// ============================================
// 1. HOMEPAGE SEO
// ============================================
export const homepageSEO = {
  // Title: Under 60 characters, brand-first, unambiguous entity
  title: "HustleX Ethiopia — Ethiopian Freelance Marketplace",
  
  // Meta Description: Under 155 characters, high-trust, conversion focused
  description: "HustleX Ethiopia is an Ethiopian freelance marketplace connecting businesses with vetted web developers, UI/UX designers, and AI specialists.",
  
  // Keywords: High-ranking brand & category keywords
  keywords: [
    "hustlex",
    "HustleX",
    "hustle x",
    "Hustle X",
    "husttle",
    "hustle-x",
    "hustlex ethiopia",
    "freelance marketplace ethiopia",
    "hire freelancers ethiopia",
    "hustlexet",
    "hustlexet.com",
    "freelancing platform",
    "hire freelancers",
    "freelance marketplace",
    "hire MERN developer",
    "hire web developer",
    "hire UI UX designer",
    "hire graphic designer",
    "hire video editor",
    "hire digital marketer",
    "hire AI developer",
    "Upwork alternative",
    "Fiverr alternative",
    "Toptal alternative",
    "premium freelancers",
    "elite freelancers",
    "remote developers",
    "freelance developers",
    "hire remote team",
    "best freelancing website",
    "top freelance platform",
    "hire Python developer",
    "hire React developer",
    "hire Node.js developer",
    "hire full stack developer",
  ],
  
  // Canonical URL
  canonical: "https://hustlexet.com/",
  
  // Robots
  robots: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
};

// ============================================
// 2. OPEN GRAPH SETTINGS (Social Media)
// ============================================
export const openGraph = {
  homepage: {
    title: "HustleX Ethiopia — Ethiopian Freelance Marketplace",
    description: "Ethiopia's leading freelance marketplace. Hire skilled developers, UI/UX designers, and AI specialists in Ethiopia. Connect with top talent on HustleX (Hustle X).",
    image: "https://hustlexet.com/Logo.png",
    url: "https://hustlexet.com/",
    type: "website",
    siteName: "HustleX (Hustle X)",
    locale: "en_US",
  },
  hire: {
    title: "Hire Top Freelancers | HustleX",
    description: "Post your project and hire top-tier freelancers in 24 hours. Access verified talent in development, design, marketing & AI.",
    image: "https://hustlexet.com/Logo.png",
    url: "https://hustlexet.com/post-job",
    type: "website",
  },
  becomeFreelancer: {
    title: "Become a Freelancer | HustleX",
    description: "Join the elite network. Get high-paying clients, work on exciting projects, and grow your freelance career with HustleX.",
    image: "https://hustlexet.com/Logo.png",
    url: "https://hustlexet.com/signup",
    type: "website",
  },
  jobs: {
    title: "Browse Freelance Jobs | HustleX",
    description: "Discover high-quality freelance opportunities. Remote jobs for developers, designers, marketers & AI specialists.",
    image: "https://hustlexet.com/Logo.png",
    url: "https://hustlexet.com/job-listings",
    type: "website",
  },
};

// ============================================
// 3. TWITTER CARD SETTINGS
// ============================================
export const twitterCard = {
  card: "summary_large_image",
  site: "@HustleX",
  creator: "@HustleX",
  homepage: {
    title: "HustleX Ethiopia — Ethiopian Freelance Marketplace",
    description: "Connect with top freelancers in web development, MERN stack, UI/UX design & AI services in Ethiopia on HustleX (Hustle X).",
    image: "https://hustlexet.com/Logo.png",
  },
  hire: {
    title: "Hire Top Freelancers | HustleX",
    description: "Post your project and hire top-tier freelancers in 24 hours on HustleX.",
    image: "https://hustlexet.com/Logo.png",
  },
  becomeFreelancer: {
    title: "Become a Freelancer | HustleX",
    description: "Join the elite network. Get high-paying clients and grow your freelance career with HustleX.",
    image: "https://hustlexet.com/Logo.png",
  },
};

// ============================================
// 4. STRUCTURED DATA (JSON-LD)
// ============================================
export const structuredData = {
  // Organization Schema
  organization: {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "HustleX Ethiopia",
    legalName: "HustleX Ethiopia",
    alternateName: [
      "HustleX"
    ],
    url: "https://hustlexet.com/",
    logo: {
      "@type": "ImageObject",
      url: "https://hustlexet.com/favicon-512x512.png",
      width: 512,
      height: 512,
    },
    sameAs: [
      "https://github.com/Yohannesdeveloper/HustleX",
      "https://maps.app.goo.gl/KRBwmbeUmN4fJeZe7",
      "https://www.tiktok.com/@hustlex90",
      "https://www.pinterest.com/hustlexet/",
      "https://www.facebook.com/HustleXeth",
      "https://www.twitter.com/HustleX123",
      "https://www.instagram.com/hustlexeth",
      "https://youtube.com/@HustleXeth",
      "https://t.me/HustleXeth",
      "https://www.linkedin.com/in/hustlex-ethio-hustle-359bb7452"
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "hustlexet@gmail.com",
      availableLanguage: ["English", "Amharic"],
      areaServed: "Worldwide",
    },
    description: "HustleX is Ethiopia's premier freelance marketplace connecting businesses with top freelance talent in web development, MERN stack, UI/UX design, and AI services.",
    foundingDate: "2024",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Addis Ababa",
      addressCountry: "ET",
    },
  },

  // Website Schema with Search Action (Site Name Signal for Google)
  website: {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://hustlexet.com/#website",
    name: "HustleX Ethiopia",
    alternateName: [
      "HustleX"
    ],
    url: "https://hustlexet.com/",
    publisher: {
      "@type": "Organization",
      "@id": "https://hustlexet.com/#organization",
      name: "HustleX Ethiopia",
      url: "https://hustlexet.com/",
      logo: {
        "@type": "ImageObject",
        url: "https://hustlexet.com/favicon-512x512.png",
        width: 512,
        height: 512
      }
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: "https://hustlexet.com/job-listings?search={search_term_string}",
      },
      "query-input": "required name=search_term_string",
    },
    description: "Find and hire top freelancers in Ethiopia and worldwide on HustleX.",
    inLanguage: "en-US",
    hasPart: [
      { "@type": "WebPage", name: "Job Listings", url: "https://hustlexet.com/job-listings" },
      { "@type": "WebPage", name: "How It Works", url: "https://hustlexet.com/how-it-works" },
      { "@type": "WebPage", name: "Pricing", url: "https://hustlexet.com/pricing" },
      { "@type": "WebPage", name: "About", url: "https://hustlexet.com/about-us" },
      { "@type": "WebPage", name: "Blog", url: "https://hustlexet.com/blog" },
      { "@type": "WebPage", name: "Contact", url: "https://hustlexet.com/contact-us" },
    ],
  },

  // Professional Service Schema
  professionalService: {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": "https://hustlexet.com/#localbusiness",
    name: "HustleX",
    alternateName: [
      "HustleX Freelance Services",
      "Hustle X"
    ],
    image: "https://hustlexet.com/Logo.png",
    url: "https://hustlexet.com/",
    hasMap: "https://maps.app.goo.gl/KRBwmbeUmN4fJeZe7",
    sameAs: [
      "https://github.com/Yohannesdeveloper/HustleX",
      "https://maps.app.goo.gl/KRBwmbeUmN4fJeZe7",
      "https://www.tiktok.com/@hustlex90",
      "https://www.pinterest.com/hustlexet/",
      "https://www.facebook.com/HustleXeth",
      "https://www.twitter.com/HustleX123",
      "https://www.instagram.com/hustlexeth",
      "https://youtube.com/@HustleXeth",
      "https://t.me/HustleXeth",
      "https://www.linkedin.com/in/hustlex-ethio-hustle-359bb7452"
    ],
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Addis Ababa",
      addressCountry: "ET",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: "9.0245",
      longitude: "38.7468",
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "00:00",
      closes: "23:59",
    },
  },

  // JobPosting Schema (for job listings page)
  jobPosting: {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: "Freelance Opportunities",
    description: "Find high-quality freelance jobs in web development, design, marketing, and AI.",
    hiringOrganization: {
      "@type": "Organization",
      name: "HustleX",
      sameAs: "https://hustlexet.com",
    },
    employmentType: "CONTRACTOR",
    jobLocationType: "TELECOMMUTE",
    applicantLocationRequirements: {
      "@type": "Country",
      name: "Worldwide",
    },
  },

  // BreadcrumbList Schema
  breadcrumbList: (items: { name: string; url: string }[]) => ({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }),

  // FAQPage Schema
  faqPage: (faqs: { question: string; answer: string }[]) => ({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  }),
};

// ============================================
// 5. PAGE-LEVEL SEO CONFIGURATIONS
// ============================================
export const pageSEO = {
  // Homepage
  home: {
    title: "HustleX — Ethiopian Freelance Marketplace | Hire Talent",
    description: "HustleX connects businesses in Ethiopia and worldwide with skilled freelancers in web development, MERN stack, UI/UX design, and AI services.",
    keywords: homepageSEO.keywords,
    canonical: `${SITE_URL}/`,
  },

  // Hire Freelancer Page (/post-job)
  hireFreelancer: {
    title: "Post a Job | HustleX",
    description: "Post your project for free. Hire verified freelancers in web development, MERN stack, UI/UX design, video editing & AI. 100% secure payments.",
    keywords: [
      "hire freelancers",
      "post a project",
      "hire developers",
      "hire designers",
      "freelance hiring",
      "remote hiring",
      "hire talent",
      "find freelancers",
      "project posting",
      "hire web developer",
      "hire app developer",
      "hire software engineer",
    ],
    canonical: `${SITE_URL}/post-job`,
  },

  // Become Freelancer Page (/signup with freelancer intent)
  becomeFreelancer: {
    title: "Become a Freelancer | Join Elite Talent Network — HustleX",
    description: "Join HustleX and access high-paying clients worldwide. Work on premium projects in development, design, marketing & AI. Start earning today.",
    keywords: [
      "become a freelancer",
      "freelance jobs",
      "freelance work",
      "remote work",
      "work from home",
      "freelance opportunities",
      "find freelance clients",
      "freelancer registration",
      "join freelance platform",
      "start freelancing",
    ],
    canonical: `${SITE_URL}/signup`,
  },

  // Login Page
  login: {
    title: "Sign In | HustleX — Access Your Account",
    description: "Sign in to HustleX to manage your projects, connect with freelancers, or find new opportunities. Secure & fast access.",
    keywords: [
      "HustleX login",
      "sign in",
      "freelancer login",
      "client login",
      "account access",
    ],
    canonical: `${SITE_URL}/login`,
    robots: "noindex, follow", // Don't index login page
  },

  // Register Page
  register: {
    title: "Create Account | Join HustleX — Hire or Work",
    description: "Create your free HustleX account. Join as a client to hire elite freelancers or as a freelancer to find premium opportunities.",
    keywords: [
      "HustleX signup",
      "create account",
      "register",
      "join HustleX",
      "freelancer signup",
      "client signup",
    ],
    canonical: `${SITE_URL}/signup`,
  },

  // Job Listings Page
  jobListings: {
    title: "Find Jobs | HustleX",
    description: "Discover 1000+ freelance jobs in web development, design, marketing & AI. Remote opportunities for elite freelancers worldwide.",
    keywords: [
      "freelance jobs",
      "remote jobs",
      "work from home jobs",
      "developer jobs",
      "designer jobs",
      "marketing jobs",
      "AI jobs",
      "freelance opportunities",
      "contract jobs",
      "gig economy jobs",
    ],
    canonical: `${SITE_URL}/job-listings`,
  },

  // About Us Page
  aboutUs: {
    title: "About | HustleX",
    description: "HustleX connects businesses with the world's top 1% freelancers. Learn about our mission, values, and commitment to excellence.",
    keywords: [
      "about HustleX",
      "freelance marketplace",
      "our mission",
      "company values",
      "about us",
    ],
    canonical: `${SITE_URL}/about-us`,
  },

  // Contact Us Page
  contactUs: {
    title: "Contact HustleX Ethiopia — Support, Email & Phone",
    description: "Reach HustleX support in Addis Ababa by email (hustlexet@gmail.com), phone (+251 942 927 999), or Telegram (@HustleXeth). Fast help for clients and freelancers.",
    keywords: [
      "contact HustleX",
      "HustleX support Ethiopia",
      "help center",
      "customer service",
      "contact us",
    ],
    canonical: `${SITE_URL}/contact-us`,
  },

  // FAQ Page
  faq: {
    title: "HustleX Ethiopia FAQ — Hiring, Freelancing & Payments",
    description: "Answers on how to find freelance jobs in Ethiopia, hire verified talent, pay with Telebirr or CBE Birr, and stay safe on HustleX.",
    keywords: [
      "HustleX FAQ",
      "frequently asked questions",
      "freelance jobs Ethiopia FAQ",
      "how to hire Ethiopia",
      "how to get paid",
      "support",
    ],
    canonical: `${SITE_URL}/faq`,
  },

  // Pricing Page
  pricing: {
    title: "Pricing | HustleX",
    description: "Simple, transparent pricing for clients and freelancers. No hidden fees. Start for free and scale as you grow.",
    keywords: [
      "HustleX pricing",
      "freelance platform fees",
      "commission rates",
      "pricing plans",
      "subscription",
    ],
    canonical: `${SITE_URL}/pricing`,
  },

  // Blog Page
  blog: {
    title: "Blog | HustleX",
    description: "Expert tips, industry insights, and success stories for freelancers and businesses. Level up your freelance career or hiring strategy.",
    keywords: [
      "freelance blog",
      "hiring tips",
      "freelance tips",
      "remote work",
      "business growth",
    ],
    canonical: `${SITE_URL}/blog`,
  },

  // How It Works Page
  howItWorks: {
    title: "How It Works | HustleX",
    description: "Learn how HustleX works. Post projects, hire elite freelancers, and manage work seamlessly. Or join as a freelancer and start earning.",
    keywords: [
      "how HustleX works",
      "how to hire freelancers",
      "how to find work",
      "getting started",
      "platform guide",
    ],
    canonical: `${SITE_URL}/how-it-works`,
  },

  // Help Center Page
  helpCenter: {
    title: "Help Center | HustleX — Support & Documentation",
    description: "Comprehensive guides, tutorials, and support resources for clients and freelancers. Get the most out of HustleX.",
    keywords: [
      "HustleX help",
      "support center",
      "documentation",
      "guides",
      "tutorials",
    ],
    canonical: `${SITE_URL}/help-center`,
  },

  // Dashboard Pages
  hiringDashboard: {
    title: "Hiring Dashboard | Manage Your Projects — HustleX",
    description: "Manage your projects, review proposals, and communicate with freelancers. Your central hub for hiring on HustleX.",
    keywords: ["hiring dashboard", "project management", "client dashboard"],
    canonical: `${SITE_URL}/dashboard/hiring`,
    robots: "noindex, nofollow", // Private page
  },

  freelancerDashboard: {
    title: "Freelancer Dashboard | Manage Your Work — HustleX",
    description: "View job opportunities, submit proposals, track earnings, and manage your freelance business on HustleX.",
    keywords: ["freelancer dashboard", "my jobs", "earnings", "proposals"],
    canonical: `${SITE_URL}/dashboard/freelancer`,
    robots: "noindex, nofollow", // Private page
  },
};

// ============================================
// 6. VOICE SEARCH OPTIMIZATION
// ============================================
export const voiceSearchOptimization = {
  // Natural language phrases for voice search
  phrases: [
    "how to hire a freelancer on HustleX",
    "best platform to hire developers",
    "where to find elite freelancers",
    "how much does HustleX cost",
    "is HustleX better than Upwork",
    "how to become a freelancer on HustleX",
    "hire MERN stack developer",
    "find remote web developers",
    "best freelance marketplace",
    "hire UI UX designer online",
  ],
  
  // FAQ content optimized for voice search
  voiceOptimizedFAQs: [
    {
      question: "What is HustleX?",
      answer: "HustleX is a premium global freelancing marketplace that connects businesses with elite freelancers specializing in web development, MERN stack, UI/UX design, graphic design, video editing, digital marketing, and AI services.",
    },
    {
      question: "How do I hire a freelancer on HustleX?",
      answer: "To hire a freelancer on HustleX, simply post your project with detailed requirements, review proposals from verified freelancers, interview your top candidates, and hire the best fit. You only pay when work is delivered and approved.",
    },
    {
      question: "Is HustleX free to use?",
      answer: "Yes, HustleX is free to join. Clients can post projects for free, and freelancers can create profiles and apply to jobs at no cost. We charge a small service fee only when a project is completed successfully.",
    },
    {
      question: "What makes HustleX different from Upwork and Fiverr?",
      answer: "HustleX focuses on quality over quantity. We vet our freelancers to ensure only top-tier talent joins the platform. Our clients enjoy faster hiring, better communication, and premium support that other platforms don't provide.",
    },
    {
      question: "How do I become a freelancer on HustleX?",
      answer: "To become a freelancer on HustleX, create a free account, complete your profile with portfolio samples, pass our verification process, and start applying to high-quality projects from global clients.",
    },
  ],
};

// ============================================
// 7. AI SEARCH OPTIMIZATION
// ============================================
export const aiSearchOptimization = {
  // Entity definitions for AI understanding
  entities: {
    brand: "HustleX",
    category: "Freelance Marketplace",
    services: [
      "Web Development",
      "MERN Stack Development",
      "UI/UX Design",
      "Graphic Design",
      "Video Editing",
      "Digital Marketing",
      "AI Services",
    ],
    targetAudience: [
      "Startups",
      "Small Businesses",
      "Enterprise Companies",
      "Entrepreneurs",
      "Marketing Agencies",
      "Tech Companies",
    ],
    valueProposition: "Connect businesses with elite freelancers in 24 hours",
    differentiators: [
      "Vetted elite talent only",
      "Premium quality assurance",
      "Fast hiring process",
      "Secure payments",
      "24/7 dedicated support",
    ],
  },
  
  // Contextual content for AI understanding
  contextualData: {
    industry: "Freelance Marketplace / Gig Economy",
    founded: "2024",
    headquarters: "Addis Ababa, Ethiopia",
    businessModel: "B2B and B2C marketplace",
    competitors: ["Upwork", "Fiverr", "Toptal", "Freelancer.com"],
    uniqueSellingPoints: [
      "Verified freelancer profiles",
      "Clear project and proposal workflow",
      "AI-assisted job matching",
      "Transparent pricing",
      "Local and global talent pool",
    ],
  },
};

// ============================================
// 8. TECHNICAL SEO SETTINGS
// ============================================
export const technicalSEO = {
  // Robots meta tags by page type
  robots: {
    public: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
    private: "noindex, nofollow",
    auth: "noindex, follow",
    search: "noindex, follow",
  },
  
  // Viewport settings
  viewport: "width=device-width, initial-scale=1.0, maximum-scale=5.0",
  
  // Theme colors
  themeColor: {
    light: "#ffffff",
    dark: "#0f172a",
  },
  
  // Language and locale
  language: "en",
  locale: "en_US",
  
  // Geo targeting
  geoRegion: "ET",
  geoPlacename: "Addis Ababa, Ethiopia",
  geoPosition: "9.0245;38.7468",
  ICBM: "9.0245, 38.7468",
};

// ============================================
// 9. BRAND POSITIONING KEYWORDS
// ============================================
export const brandPositioning = {
  // Premium positioning
  premium: [
    "elite freelancers",
    "premium marketplace",
    "top-tier talent",
    "exclusive network",
    "high-end freelancers",
    "luxury service",
    "white-glove support",
  ],
  
  // Luxury positioning
  luxury: [
    "concierge service",
    "bespoke matching",
    "curated talent",
    "executive level",
    "enterprise grade",
    "VIP experience",
  ],
  
  // Trust positioning
  trusted: [
    "verified freelancers",
    "secure payments",
    "verified profiles",
    "direct client messaging",
    "project tracking",
  ],
  
  // Modern positioning
  modern: [
    "AI-powered matching",
    "next-gen platform",
    "cutting-edge technology",
    "seamless experience",
    "modern interface",
    "real-time collaboration",
  ],
  
  // Fast positioning
  fast: [
    "hire in 24 hours",
    "instant matching",
    "quick onboarding",
    "fast proposals",
    "rapid deployment",
    "same-day hiring",
  ],
  
  // Global positioning
  global: [
    "worldwide talent",
    "global marketplace",
    "international freelancers",
    "remote workforce",
    "borderless hiring",
    "24/7 availability",
  ],
};

// ============================================
// 10. EXPORT HELPERS
// ============================================
export const getPageSEO = (pageName: keyof typeof pageSEO) => {
  return pageSEO[pageName] || pageSEO.home;
};

export const generateKeywordsString = (keywords: string[]) => {
  return keywords.join(", ");
};

export const generateStructuredDataScript = (data: object) => {
  return JSON.stringify(data, null, 2).replace(/</g, "\\u003c");
};

export default {
  siteConfig,
  homepageSEO,
  openGraph,
  twitterCard,
  structuredData,
  pageSEO,
  voiceSearchOptimization,
  aiSearchOptimization,
  technicalSEO,
  brandPositioning,
  getPageSEO,
  generateKeywordsString,
  generateStructuredDataScript,
};
