import { Language } from "../store/languageSlice";

export interface Translations {
  // Navigation
  nav: {
    home: string;
    aboutUs: string;
    exploreJobs: string;
    pricing: string;
    blog: string;
    faq: string;
    howItWorks: string;
    contact: string;
    findFreelancers: string;
    logIn: string;
    signUp: string;
  };

  // Hero Section
  hero: {
    title: string;
    titleHighlight: string;
    subtitle: string;
    subtitleHighlight: string;
    getStarted: string;
    findTalent: string;
    joinAsFreelancer: string;
    findJobs: string;
    hireTalent: string;
    workTypes: {
      all: string;
      remote: string;
      fullTime: string;
      contract: string;
    };
    searchPlaceholderJobs: string;
    searchPlaceholderTalent: string;
    exploreJobs: string;
    signInToHire: string;
    popularLabel: string;
    popularChips: {
      reactNext: string;
      uiUxDesign: string;
      mobileApps: string;
      aiData: string;
      videoEditing: string;
    };
    recentSearches: string;
    clear: string;
    matchingSuggestions: string;
    trendingSkills: string;
    postAJob: string;
    signInRequired: string;
    myDashboard: string;
  };

  // Features
  features: {
    title: string;
    subtitle: string;
    postJobs: { title: string; desc: string };
    findTalent: { title: string; desc: string };
    securePayments: { title: string; desc: string };
    realTimeChat: { title: string; desc: string };
  };

  // Categories
  categories: {
    title: string;
    subtitle: string;
    freelancers: string;
    popularCategories: string;
    development: string;
    design: string;
    marketing: string;
    mobile: string;
    writing: string;
    translation: string;
    business: string;
    consulting: string;
    adminSupport: string;
    eliteFreelancers: string;
    aiAndData: string;
    videoAndAudio: string;
    ecommerce: string;
    customerSupport: string;
    lifestyleAndHealth: string;
    financeAndLegal: string;
    engineeringAndArch: string;
    cybersecurityAndIT: string;
    educationAndTutoring: string;
    photographyAndVisuals: string;
    exploreSubtitle: string;
    viewMore: string;
    showLess: string;
    viewProfile: string;
    signInToViewProfile: string;
    searchFreelancersPlaceholder: string;
    topRated: string;
    viewAndHireTalent: string;
    signInToHire: string;
    freelancersSuffix: string;
    clickViewProfile: string;
    signInToViewFull: string;
    noFreelancersIn: string;
    noFreelancersMatching: string;
  };

  // Testimonials
  testimonials: {
    title: string;
    subtitle: string;
    user1: { name: string; role: string; quote: string };
    user2: { name: string; role: string; quote: string };
    user3?: { name: string; role: string; quote: string };
  };

  // CTA Section
  cta: {
    title: string;
    subtitle: string;
    subtitleHighlight: string;
    getStarted: string;
    learnMore: string;
    findDreamWork: string;
  };

  // Footer
  footer: {
    description: string;
    quickLinks: string;
    resources: string;
    followUs: string;
    allRightsReserved: string;
    forClients: string;
    forFreelancers: string;
    company: string;
    howToHire: string;
    talentMarketplace: string;
    howToFindWork: string;
    freelanceJobs: string;
    aboutUs: string;
    careers: string;
    contactUs: string;
    helpCenter: string;
    blog: string;
    community: string;
    api: string;
    siteMap?: string;
    madeWith: string;
    inEthiopia: string;
  };

  // ChatBot
  chatBot: {
    greeting: string;
    placeholder: string;
    thinking: string;
    online: string;
    aiThinking: string;
  };

  // How It Works
  howItWorks: {
    title: string;
    subtitle: string;
    videoSubtitle: string;
    steps: {
      step1: { title: string; desc: string };
      step2: { title: string; desc: string };
      step3: { title: string; desc: string };
      step4: { title: string; desc: string };
    };
    findJobs: string;
    postAJob: string;
  };

  // Companies
  companies: {
    trustedBy: string;
    companies: string;
  };

  // Common
  common: {
    language: string;
    darkMode: string;
    loading: string;
    error: string;
    success: string;
  };

  // Payment
  payment: {
    backToPricing: string;
    completePayment: string;
    choosePaymentMethod: string;
    payWithTelebirr: string;
    phoneNumber: string;
    enterPhoneNumber: string;
    enterPhoneNumberPlaceholder: string;
    continue: string;
    paymentRequestSent: string;
    paymentRequestSentTo: string;
    checkPhoneAndEnterPin: string;
    waitingForConfirmation: string;
    paymentSuccessful: string;
    subscriptionActivated: string;
    redirectingToDashboard: string;
    planSummary: string;
    mobileMoneyPayment: string;
    back: string;
    stepPhoneNumber: string;
    stepPaymentProcess: string;
    stepConfirmation: string;
    confirmPayment: string;
    paymentPendingApproval: string;
    selectBank: string;
  };

  // Stats
  stats: {
    happyClients: string;
    successProjects: string;
    projectsCompleted: string;
    successRate: string;
  };

  // Help Center
  helpCenter: {
    title?: string;
    subtitle?: string;
    searchPlaceholder: string;
    gettingStarted: string;
    gettingStartedDesc: string;
    usingHustleX: string;
    usingHustleXDesc: string;
    billingPayments: string;
    billingPaymentsDesc: string;
    securitySafety: string;
    securitySafetyDesc: string;
    freelancerSuccess: string;
    freelancerSuccessDesc: string;
    forClients: string;
    forClientsDesc: string;
    popularArticles: string;
    allCategories: string;
    browseByCategory?: string;
    frequentlyAskedQuestions?: string;
    views: string;
    helpful: string;
    explore?: string;
    email?: string;
    responseTime?: string;
    within24Hours?: string;
    available?: string;
    support247?: string;
    viewFaq?: string;
    readMore: string;
    backToHelpCenter: string;
    noResultsFound: string;
    tryDifferentSearch: string;
  };

  // About Us
  aboutUs: {
    activeFreelancers: string;
    ourStory: string;
    ourStoryDescription: string;
    ourMission: string;
    ourMissionDescription: string;
    ourValues: string;
    innovation: string;
    innovationDesc: string;
    community: string;
    communityDesc: string;
    excellence: string;
    excellenceDesc: string;
    globalReach: string;
    globalReachDesc: string;
    meetOurTeam: string;
    teamFounderName: string;
    teamFrontendName: string;
    teamFullstackName: string;
    meetOurFounder: string;
    founderVisionary: string; // Used for "The visionary behind..."
    founderBio: string; // Long bio
    founderName: string;
    founderRole: string;
    ourStoryFull: string;
    joinCommunity: string;
    joinCommunityDesc: string;
    getStartedToday: string;
    gotQuestions: string;
    gotQuestionsDesc: string;
    stillHaveQuestions: string;
    stillHaveQuestionsDesc: string;
    contactSupport: string;
    visitHelpCenter: string;
    founderCEO: string;
    frontendDeveloper: string;
    fullstackDeveloper: string;
    visionaryLeaderBio: string; // Short bio for team card
    frontendDeveloperBio: string;
    fullstackDeveloperBio: string;
  };

  // Signup
  signup: {
    createAccount: string;
    signUpWithGoogle: string;
    signUpWithApple: string;
    comingSoon: string;
    useYourEmail: string;
    email: string;
    password: string;
    confirmPassword: string;
    firstName: string;
    lastName: string;
    iWantTo: string;
    findWork: string;
    hireFreelancers: string;
    creatingAccount: string;
    alreadyHaveAccount: string;
    signIn: string;
    adminAccount?: string;
    adminPanel?: string;
    welcomeBack?: string;
    signInToYourAccount?: string;
    joinToGetStarted?: string;
    alreadyHaveAccountShort?: string;
    forgotPassword: string;
    signingIn: string;
    accountFound: string;
    accountExistsMessage: string;
    continueWithExistingRole: string;
    account: string;
    orAddNewRole: string;
    addFreelancerRole: string;
    offerServices: string;
    add: string;
    addClientRole: string;
    hireFreelancersAndPost: string;
    backToAccountSelection: string;
    signInToAddRole: string;
    signInToContinue: string;
    pleaseEnterPassword: string;
    passwordsDoNotMatch: string;
    passwordRequirements: string;
    accountAlreadyExists: string;
    failedToCreateAccount: string;
    tooManyRequests: string;
    invalidEmailOrPassword: string;
    googleSignupFailed: string;
    googleSignupComingSoon: string;
  };

  // Login
  login: {
    login: string;
    signInWithGoogle: string;
    signInWithApple: string;
    comingSoon: string;
    useYourEmail: string;
    email: string;
    password: string;
    forgotPassword: string;
    signingIn: string;
    signIn: string;
    dontHaveAccount: string;
    signUp: string;
    incorrectEmailOrPassword: string;
    googleLoginFailed: string;
    googleLoginComingSoon: string;
    failedToAddRole: string;
  };

  // PostJob
  postJob: {
    postAJob: string;
    createJobListing: string;
    checkingAuthentication: string;
    jobTitle: string;
    enterJobTitle: string;
    companyName: string;
    enterCompanyName: string;
    category: string;
    selectCategory: string;
    jobType: string;
    selectJobType: string;
    experienceLevel: string;
    selectExperience: string;
    salaryRange: string;
    enterSalaryRange: string;
    description: string;
    enterDescription: string;
    deadline: string;
    selectDeadline: string;
    workLocation: string;
    selectWorkLocation: string;
    skills: string;
    selectSkills: string;
    gender: string;
    selectGender: string;
    vacancies: string;
    enterVacancies: string;
    address: string;
    enterAddress: string;
    country: string;
    selectCountry: string;
    city: string;
    enterCity: string;
    jobLink: string;
    enterJobLink: string;
    visibility: string;
    public: string;
    private: string;
    postJob: string;
    posting: string;
    errorPostingJob: string;
    lifetimeLimitReached: string;
    upgradeToPostMore: string;
    upgradePlan: string;
    required: string;
    createAttractiveListing: string;
    canPostJobs: string;
    cannotPostJobs: string;
    lifetimeJobsPosted: string;
    totalJobsPosted: string;
    monthlyJobsPosted: string;
    unlimitedLabel: string;
    remainingLabel: string;
    expiresLabel: string;
    upgradeMessage: string;
    freeTrialLimitReached: string;
    upgradeRequired: string;
    jobLimitMessage: string;
    needHelp: string;
    contactSupport: string;
    jobDetails: string;
    jobSite: string;
    selectJobSite: string;
    jobSector: string;
    selectJobSector: string;
    educationalQualification: string;
    selectEducation: string;
    highSchool: string;
    associateDegree: string;
    bachelorsDegree: string;
    mastersDegree: string;
    professionalCertification: string;
    otherEducation: string;
    genderPreferenceLabel: string;
    selectGenderPref: string;
    jobDeadlineOptional: string;
    defaultDays: string;
    vacanciesOptional: string;
    numberOfVacancies: string;
    skillsAndExpertise: string;
    maxLeft: string;
    maximumSkillsReached: string;
    typeToSearchSkills: string;
    noSkillsMatching: string;
    allSkillsSelected: string;
    tellUsAboutJob: string;
    jobDescriptionLabel: string;
    quickTip: string;
    charsLeft: string;
    workLocationSection: string;
    countryLabel: string;
    cityLabel: string;
    enterCityPlaceholder: string;
    workAddressOptional: string;
    enterWorkAddress: string;
    additionalInfo: string;
    compensationTypeLabel: string;
    selectCompensationType: string;
    compensationAmountLabel: string;
    addSalaryPlaceholder: string;
    publicLabel: string;
    jobLinkOptional: string;
    goBack: string;
    continueBtn: string;
    postingBtn: string;
    freeTrial: string;
  };

  // FAQ
  faq: {
    whatIsHustleX: string;
    whatIsHustleXAnswer: string;
    howDoIGetStartedAsFreelancer: string;
    howDoIGetStartedAsFreelancerAnswer: string;
    howDoIPostJobAsClient: string;
    howDoIPostJobAsClientAnswer: string;
    whatAreTheFees: string;
    whatAreTheFeesAnswer: string;
    whatCategoriesAvailable: string;
    whatCategoriesAvailableAnswer: string;
    howDoICommunicate: string;
    howDoICommunicateAnswer: string;
    whatIfNotSatisfied: string;
    whatIfNotSatisfiedAnswer: string;
    canIWorkInternationally: string;
    canIWorkInternationallyAnswer: string;
    isCustomerSupportAvailable: string;
    isCustomerSupportAvailableAnswer: string;
    ratePlatform: string;
    ratePlatformAnswer: string;
    viewAllFaqs: string;
  };

  // Contact Us
  contactUs: {
    getInTouch: string;
    getInTouchWith: string;
    haveQuestions: string;
    phone: string;
    email: string;
    office: string;
    businessHours: string;
    monFriHours: string;
    respondWithin24Hours: string;
    weekendSupportAvailable: string;
    sendUsMessage: string;
    fullName: string;
    emailAddress: string;
    subject: string;
    message: string;
    selectSubject: string;
    generalInquiry: string;
    technicalSupport: string;
    partnership: string;
    billingPayments: string;
    feedback: string;
    other: string;
    yourFullName: string;
    yourEmailPlaceholder: string;
    tellUsHowWeCanHelp: string;
    sending: string;
    sendMessage: string;
    visitOurOffice: string;
    hustleXHQ: string;
    officeLocationDescription: string;
    openInGoogleMaps: string;
    followUs: string;
    needQuickAnswers: string;
    checkOutFAQ: string;
    visitFAQ: string;
    validationFailed: string;
    failedToSendMessage: string;
    failedToSendMessageCheckConnection: string;
  };

  // Pricing
  pricing: {
    chooseYourPlan: string;
    plan: string;
    currency: string;
    selectPerfectPlan: string;
    startFreeOrUpgrade: string;
    freeTrial: string;
    basicPlan: string;
    premiumPlan: string;
    forever: string;
    perMonth: string;
    perfectForGettingStarted: string;
    forGrowingBusinesses: string;
    forEnterpriseNeeds: string;
    mostPopular: string;
    getStarted: string;
    choosePlan: string;
    postUpTo3JobsLifetime: string;
    multiPlatformPosting: string;
    browseFreelancerProfiles: string;
    basicMessaging: string;
    standardSupport: string;
    accessToJobListings: string;
    postUpTo10JobsPerMonth: string;
    unlimitedFreelancerBrowsing: string;
    priorityMessaging: string;
    prioritySupport: string;
    advancedSearchFilters: string;
    jobAnalyticsDashboard: string;
    featuredJobListings: string;
    unlimitedJobPosts: string;
    unlimitedFreelancerAccess: string;
    premiumMessagingVideoCalls: string;
    dedicatedSupport: string;
    advancedAnalyticsInsights: string;
    featuredPromotedListings: string;
    customBrandingOptions: string;
    apiAccess: string;
    dedicatedAccountManager: string;
    earlyAccessToNewFeatures: string;
    frequentlyAskedQuestions: string;
    canIChangePlansLater: string;
    canIChangePlansLaterAnswer: string;
    isThereAContract: string;
    isThereAContractAnswer: string;
    whatPaymentMethodsDoYouAccept: string;
    whatPaymentMethodsDoYouAcceptAnswer: string;
    doYouOfferRefunds: string;
    doYouOfferRefundsAnswer: string;
  };

  // Role Selection
  roleSelection?: {
    chooseYourRole: string;
    selectHowToUse: string;
    freelancerTitle: string;
    freelancerDesc: string;
    clientTitle: string;
    clientDesc: string;
    adminTitle: string;
    adminDesc: string;
    failedToSetRole: string;
    notAuthorizedAdmin: string;
  };

  // Blog
  blog?: {
    searchPostsPlaceholder: string;
    loading: string;
    noPostsFound: string;
    edit: string;
    delete: string;
    deleting: string;
    confirmDelete: string;
    deleteFailed: string;
    all: string;
  };

  // Account Settings
  accountSettings?: {
    title: string;
    profilePicture: string;
    uploadProfilePicture: string;
    recommendedSize: string;
    chooseImage: string;
    uploadCv: string;
    portfolioUrl: string;
    profileInformation: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    enterPhone: string;
    location: string;
    locationPlaceholder: string;
    linkedin: string;
    github: string;
    accountStatus: string;
    selectYourStatus: string;
    freelancerLabel: string;
    freelancerDesc: string;
    clientLabel: string;
    clientDesc: string;
    saving: string;
    completeRegistration: string;
    isRequired: string;
    profilePictureRequired: string;
    cvRequired: string;
    portfolioUrlRequired: string;
    savedSuccess: string;
    saveFailed: string;
  };

  // Dashboards (Freelancer & Hiring)
  dashboards?: {
    overview: string;
    browseJobs: string;
    myApplications: string;
    messages: string;
    profile: string;
    applications: string;
    myJobs: string;
    findFreelancers: string;
    freelancerTitle: string;
    freelancerSubtitle: string;
    jobsAvailable: string;
    jobsWon: string;
    rating: string;
    availability: string;
    notSet: string;
    recentActivity: string;
    noRecentActivity: string;
    skillDemand: string;
    openings: string;
    topLocations: string;
    opportunities: string;
    performanceOverview: string;
    profileViews: string;
    completed: string;
    successRate: string;
    earnings: string;
    loadingJobs: string;
    noJobsFound: string;
    hiringTitle: string;
    hiringSubtitle: string;
    activeJobs: string;
    hired: string;
    responseTime: string;
    monthlyTrends: string;
    categoryPerformance: string;
    quickActions: string;
    viewApplications: string;
    reviewPendingApps: string;
    postNewJob: string;
    createJobPosting: string;
    activeOpportunities: string;
    avgMarketRate: string;
    myJobsSubtitle: string;
    noJobsPostedYet: string;
    startByPostingFirstJob: string;
    postYourFirstJob: string;
  };

  // Job Listings
  jobListings?: {
    smartFilters: string;
    findPerfectMatch: string;
    searchPlaceholder: string;
    clearAllFilters: string;
    categories: string;
    jobTypes: string;
    workLocation: string;
    experienceLevel: string;
    educationLevel: string;
    genderPreference: string;
    budgetRange: string;
    duration: string;
    visibility: string;
    openFilters: string;
    premiumJobListings: string;
    discoverFreelancer: string;
    discoverClient: string;
    jobsFound: string;
    allJobs: string;
  };

  // Job Details
  jobDetails?: {
    backToJobs: string;
    publicJob: string;
    privateJob: string;
    type: string;
    positions: string;
    additionalInformation: string;
    jobSite: string;
    jobSector: string;
    applicationDeadline: string;
    jobNotFound: string;
    linkCopied: string;
  };

  // Profiles, Applications & Payments
  profilesAndApps?: {
    loadingCompanyProfile: string;
    companyNotFound: string;
    industry: string;
    openJobs: string;
    memberSince: string;
    connect: string;
    visitWebsite: string;
    noActiveJobsByClient: string;
    budgetPay: string;
    companyProfileTitle: string;
    verified: string;
    companyLogo: string;
    companyInformation: string;
    privateClient: string;
    selectIndustry: string;
    selectCompanySize: string;
    legalDocuments: string;
    tradeLicenseUploaded: string;
    companyVerified: string;
    saveCompanyProfile: string;
    loadingProProfile: string;
    profileNotFound: string;
    goBack: string;
    messageFreelancer: string;
    inviteToJob: string;
    jobPendingApproval: string;
    postJobToInvite: string;
    rate: string;
    tenure: string;
    status: string;
    education: string;
    connectAndContact: string;
    portfolioSite: string;
    linkedinProfile: string;
    githubProfile: string;
    personalWebsite: string;
    downloadCvResume: string;
    professionalBiography: string;
    coreTechStack: string;
    category: string;
    companyLabel: string;
    appliedLabel: string;
    locationLabel: string;
    noAdditionalDetails: string;
    fetchingApplications: string;
    myApplications: string;
    noApplicationsFound: string;
    downloadCv: string;
    viewPortfolio: string;
    portfolio: string;
    message: string;
    feedback: string;
    edit: string;
    delete: string;
    applicationsManagement: string;
    manageApplicationsSubtitle: string;
    searchAppsPlaceholder: string;
    filters: string;
    allApplications: string;
    pending: string;
    inReview: string;
    hired: string;
    rejected: string;
    tryAdjustingSearchFilters: string;
    applicationsWillAppear: string;
    allJobs: string;
    copiedToClipboard: string;
    copyPhoneNumber: string;
    loadingDashboard: string;
    matched: string;
    totalApplications: string;
    liveData: string;
    completedProjects: string;
    totalEarnings: string;
    profileViews: string;
    about: string;
    workExperience: string;
    workSetupAndPreferences: string;
    experienceLevel: string;
    preferredArrangement: string;
    contractFullTime: string;
    skills: string;
    certifications: string;
    preferredJobTypes: string;
    links: string;
  };

  // Secondary Pages (Job/Blog/Registration/Directory)
  secondaryPages?: {
    lessThan1Month: string;
    moreThan3Months: string;
    visibilityLabel: string;
    publicLabel: string;
    privateLabel: string;
    experience: string;
    education: string;
    gender: string;
    category: string;
    jobSite: string;
    jobSector: string;
    compensation: string;
    visibility: string;
    enterAdminBlog: string;
    title: string;
    featuredImage: string;
    content: string;
    loading: string;
    blogPostNotFound: string;
    loadingBlogPost: string;
    editBlogPost: string;
    backToBlog: string;
    loadingAccount: string;
    sharePhoneTitle: string;
    registrationSuccessful: string;
    fillDetails: string;
    email: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    country: string;
    city: string;
    loadingDirectory: string;
    directoryLandingPage: string;
    activePool: string;
    averagePay: string;
    avgOnboarding: string;
  };

  // Admin Pages
  adminPages?: {
    signOut: string;
    openModule: string;
    enterBlogStudio: string;
    freelancer: string;
    primarySkill: string;
    location: string;
    completed: string;
    joined: string;
    actions: string;
    view: string;
    delete: string;
    enterJobModeration: string;
    loadingPendingJobs: string;
    approve: string;
    decline: string;
    emailLabel: string;
    nameLabel: string;
    phoneLabel: string;
    roleLabel: string;
    paymentReceipt: string;
    failedToLoadImage: string;
  };

  apiDocs?: {
    badge: string;
    title: string;
    subtitle: string;
    letterHeading: string;
    letterGreeting: string;
    letterBody1: string;
    letterBody2: string;
    letterClosing: string;
    letterSignature: string;
    credentialsTitle: string;
    apiKeyLabel: string;
    showKey: string;
    hideKey: string;
    copyKey: string;
    copiedKey: string;
    securityNoticeLabel: string;
    securityNoticeText: string;
    usageTitle: string;
    rulesTitle: string;
    rulesSubtitle: string;
    rule1Title: string;
    rule1Desc: string;
    rule2Title: string;
    rule2Desc: string;
    rule3Title: string;
    rule3Desc: string;
    rule4Title: string;
    rule4Desc: string;
    rule5Title: string;
    rule5Desc: string;
    endpointsTitle: string;
    endpointsSubtitle: string;
    statusCodesTitle: string;
    generateNewKey: string;
    keyNamePlaceholder: string;
    createdAtLabel: string;
    revokeKey: string;
    activeKeyBadge: string;
  };

  // Shared UI Components
  components?: {
    achievementBadges: string;
    signOut: string;
    loadingProfile: string;
    completeClientProfile: string;
    clientProfileSetup: string;
    companyInformation: string;
    addLogo: string;
    clickUploadLogo: string;
    fileSizeLimit: string;
    removeLogo: string;
    findEliteFreelancers: string;
    viewMyJobs: string;
    postAJob: string;
    checkStatus: string;
    message: string;
    freelancerMode: string;
    clientMode: string;
    switchToClient: string;
    switchToFreelancer: string;
    addRole: string;
    modeSuffix: string;
    hrDashboard: string;
    freelancerDashboard: string;
    profile: string;
    lightMode: string;
    darkMode: string;
    logout: string;
    clientFeedback: string;
    edit: string;
    delete: string;
    contactAndLinks: string;
    reviewYourProfile: string;
    basicInformation: string;
    nameLabel: string;
    emailLabel: string;
    phoneLabel: string;
    locationLabel: string;
    professionalDetails: string;
    categoryLabel: string;
    completeFreelancerProfile: string;
    freelancerProfileSetup: string;
    addPhoto: string;
    clickUploadPhoto: string;
    fieldOfStudyRequired: string;
    addWorkExperience: string;
    sendMessage: string;
    reply: string;
    copy: string;
    forward: string;
    pin: string;
    pinnedMessage: string;
    download: string;
    prev: string;
    next: string;
    loading: string;
  };
}

const translations: Record<Language, Translations> = {
  en: {
    nav: {
      home: "Home",
      aboutUs: "About Us",
      exploreJobs: "Explore Jobs",
      pricing: "Pricing",
      blog: "Blog",
      faq: "FAQ",
      howItWorks: "How it works",
      contact: "Contact",
      findFreelancers: "Find Freelancers",
      logIn: "Log In",
      signUp: "Sign Up",
    },
    hero: {
      title: "Work smarter.",
      titleHighlight: "Hustle faster.",
      subtitle: "We connect businesses with Ethiopian talent",
      subtitleHighlight: "across 200+ skills.",
      getStarted: "Get Started",
      findTalent: "Find Talent",
      joinAsFreelancer: "Join as Freelancer",
      findJobs: "Find Jobs",
      hireTalent: "Hire Talent",
      workTypes: {
        all: "All",
        remote: "Remote",
        fullTime: "Full-Time",
        contract: "Contract",
      },
      searchPlaceholderJobs: "Search skills, roles, or projects (e.g. React, UI/UX)...",
      searchPlaceholderTalent: "Search freelancers by skill (Sign in required)...",
      exploreJobs: "Explore Jobs",
      signInToHire: "Sign in to Hire",
      popularLabel: "Popular:",
      popularChips: {
        reactNext: "React & Next.js",
        uiUxDesign: "UI/UX Design",
        mobileApps: "Mobile Apps",
        aiData: "AI & Data",
        videoEditing: "Video Editing",
      },
      recentSearches: "Recent Searches",
      clear: "Clear",
      matchingSuggestions: "Matching Suggestions",
      trendingSkills: "Trending Skills",
      postAJob: "Post a Job",
      signInRequired: "Sign in required",
      myDashboard: "My Dashboard",
    },
    features: {
      title: "Why Choose HustleX?",
      subtitle: "Everything you need to succeed in the freelance marketplace",
      postJobs: {
        title: "Post Jobs Easily",
        desc: "Create and publish job listings in minutes. Find the perfect freelancer for your project.",
      },
      findTalent: {
        title: "Find Top Talent",
        desc: "Browse through thousands of skilled professionals ready to work on your projects.",
      },
      securePayments: {
        title: "Secure Payments",
        desc: "Safe and reliable payment system for both parties.",
      },
      realTimeChat: {
        title: "Real-Time Communication",
        desc: "Chat, video call, and collaborate seamlessly with your team and freelancers.",
      },
    },
    categories: {
      title: "Browse by Category",
      subtitle: "Find freelancers in your field",
      freelancers: "Freelancers",
      popularCategories: "Popular Freelance Categories",
      development: "Development",
      design: "Design",
      marketing: "Marketing",
      mobile: "Mobile",
      writing: "Writing",
      translation: "Translation",
      business: "Business",
      consulting: "Consulting",
      adminSupport: "Admin Support",
      eliteFreelancers: "Elite Freelancers",
      aiAndData: "AI & Data Science",
      videoAndAudio: "Video & Audio",
      ecommerce: "E-commerce",
      customerSupport: "Customer Support",
      lifestyleAndHealth: "Lifestyle & Health",
      financeAndLegal: "Finance & Legal",
      engineeringAndArch: "Engineering & Architecture",
      cybersecurityAndIT: "Cybersecurity & IT",
      educationAndTutoring: "Education & Tutoring",
      photographyAndVisuals: "Photography & Visuals",
      exploreSubtitle: "Pick a category to browse open roles and verified freelancers.",
      viewMore: "View More",
      showLess: "Show Less",
      viewProfile: "View Profile",
      signInToViewProfile: "Sign in to View Profile",
      searchFreelancersPlaceholder: "Search name, skill, location...",
      topRated: "Top Rated",
      viewAndHireTalent: "View & Hire Talent",
      signInToHire: "Sign in to Hire",
      freelancersSuffix: "Freelancers",
      clickViewProfile: "Click View Profile to see full details.",
      signInToViewFull: "Sign in to view full freelancer profiles and start hiring.",
      noFreelancersIn: "No freelancers listed in {category} yet.",
      noFreelancersMatching: 'No freelancers matching "{query}" in {category}.',
    },
    testimonials: {
      title: "What Users Say",
      subtitle: "Feedback from freelancers and teams hiring on HustleX.",
      user1: {
        name: "Messay A.",
        role: "CEO, Tonetor",
        quote: "We found the developer we needed in three days instead of spending weeks screening."
      },
      user2: {
        name: "Messeret A.",
        role: "Web Developer",
        quote: "I tripled my freelance income while choosing projects I actually wanted to build."
      },
      user3: {
        name: "Natnael M.",
        role: "Project Manager",
        quote: "Every freelancer I've hired through HustleX has delivered clean work on schedule."
      }
    },
    cta: {
      title: "Ready to start?",
      subtitle: "Join freelancers and businesses across Ethiopia already working together on HustleX.",
      subtitleHighlight: "Create your account in minutes.",
      getStarted: "Get Started Today",
      learnMore: "Learn More",
      findDreamWork: "Find Dream Work",
    },
    howItWorks: {
      title: "How It Works",
      subtitle: "Four steps from posting a job or profile to getting paid.",
      videoSubtitle: "HustleX",
      steps: {
        step1: { title: "🔍 Browse Jobs", desc: "Browse freelance jobs posted by employers and filter by the skills you have." },
        step2: { title: "📝 Apply or Post", desc: "Freelancers apply to roles that match their skills. Clients post jobs with their scope, budget, and timeline." },
        step3: { title: "💬 Connect & Work", desc: "Message each other on the platform, track progress, and share finished work." },
        step4: { title: "💰 Get Paid", desc: "Once the client approves the work, arrange payment directly with them." },
      },
      findJobs: "Find Jobs",
      postAJob: "Post a Job",
    },
    companies: {
      trustedBy: "Trusted by Top",
      companies: "Companies",
    },
    footer: {
      description: "HustleX connects Ethiopian freelancers with clients locally and abroad.",
      quickLinks: "Quick Links",
      resources: "Resources",
      followUs: "Follow Us",
      allRightsReserved: "All rights reserved.",
      forClients: "For Clients",
      forFreelancers: "For Freelancers",
      company: "Company",
      howToHire: "How to Hire",
      talentMarketplace: "Talent Marketplace",
      howToFindWork: "How to Find Work",
      freelanceJobs: "Freelance Jobs",
      aboutUs: "About Us",
      careers: "Careers",
      contactUs: "Contact Us",
      helpCenter: "Help Center",
      blog: "Blog",
      community: "Community",
      api: "API Documentation",
      siteMap: "Site map",
      madeWith: "Made with",
      inEthiopia: "in Ethiopia",
    },
    chatBot: {
      greeting: "Hello! 👋 I'm HustleX AI, your intelligent assistant. I can help you with posting jobs, finding freelancers, creating contracts, managing milestones, payments, profile optimization, bidding strategies, and much more. What would you like to know?",
      placeholder: "Ask me anything about HustleX...",
      thinking: "Thinking...",
      online: "Sarara Irratti",
      aiThinking: "AI is thinking..."
    },
    common: {
      language: "Language",
      darkMode: "Dark Mode",
      loading: "Loading...",
      error: "Error",
      success: "Success",
    },
    payment: {
      backToPricing: "Back to Pricing",
      completePayment: "Complete Your Payment",
      choosePaymentMethod: "Choose your preferred payment method to subscribe",
      payWithTelebirr: "Pay with Telebirr mobile money",
      phoneNumber: "Phone Number",
      enterPhoneNumber: "Enter your Phone number",
      enterPhoneNumberPlaceholder: "Enter your Phone number",
      continue: "Continue",
      paymentRequestSent: "Payment Request Sent",
      paymentRequestSentTo: "A payment request has been sent to",
      checkPhoneAndEnterPin: "Please check your phone and enter your PIN to confirm the payment.",
      waitingForConfirmation: "Waiting for payment confirmation...",
      paymentSuccessful: "Payment Successful!",
      subscriptionActivated: "Your subscription has been activated.",
      redirectingToDashboard: "Redirecting to dashboard...",
      planSummary: "Plan Summary",
      mobileMoneyPayment: "Mobile money payment",
      back: "Back",
      stepPhoneNumber: "Phone Number",
      stepPaymentProcess: "Payment in Process",
      stepConfirmation: "Confirmation",
      confirmPayment: "I have completed payment",
      paymentPendingApproval: "Payment submitted for review. Your subscription will be active once approved.",
      selectBank: "Select your payment method",
    },
    stats: {
      happyClients: "Happy Clients",
      successProjects: "Success Projects",
      projectsCompleted: "Projects Completed",
      successRate: "Success Rate",
    },
    pricing: {
      chooseYourPlan: "Choose Your",
      plan: "Plan",
      currency: "ETB",
      selectPerfectPlan: "Select the plan that best fits your organization. Begin at no cost and upgrade whenever needed.",
      startFreeOrUpgrade: "Begin at no cost and upgrade whenever needed.",
      freeTrial: "Free Trial",
      basicPlan: "Basic Plan",
      premiumPlan: "Premium Plan",
      forever: "forever",
      perMonth: "per month",
      perfectForGettingStarted: "Suitable for new accounts",
      forGrowingBusinesses: "For expanding teams",
      forEnterpriseNeeds: "For large organizations",
      mostPopular: "MOST POPULAR",
      getStarted: "Get Started",
      choosePlan: "Choose Plan",
      postUpTo3JobsLifetime: "Post up to 3 jobs (lifetime limit)",
      multiPlatformPosting: "Multi-platform posting",
      browseFreelancerProfiles: "Browse freelancer profiles",
      basicMessaging: "Basic messaging",
      standardSupport: "Standard support",
      accessToJobListings: "Access to job listings",
      postUpTo10JobsPerMonth: "Post up to 10 jobs per month",
      unlimitedFreelancerBrowsing: "Unlimited freelancer browsing",
      priorityMessaging: "Priority messaging",
      prioritySupport: "Priority support",
      advancedSearchFilters: "Advanced search filters",
      jobAnalyticsDashboard: "Job analytics dashboard",
      featuredJobListings: "Featured job listings",
      unlimitedJobPosts: "Unlimited job posts",
      unlimitedFreelancerAccess: "Unlimited freelancer access",
      premiumMessagingVideoCalls: "Premium messaging & video calls",
      dedicatedSupport: "24/7 dedicated support",
      advancedAnalyticsInsights: "Advanced analytics & insights",
      featuredPromotedListings: "Featured & promoted listings",
      customBrandingOptions: "Custom branding options",
      apiAccess: "API access",
      dedicatedAccountManager: "Dedicated account manager",
      earlyAccessToNewFeatures: "Early access to new features",
      frequentlyAskedQuestions: "Frequently Asked Questions",
      canIChangePlansLater: "Can I change plans later?",
      canIChangePlansLaterAnswer: "Yes. You may upgrade or downgrade your plan at any time, and the change takes effect in your next billing cycle.",
      isThereAContract: "Is there a contract?",
      isThereAContractAnswer: "No long-term contract is required. You may cancel your subscription at any time without penalty.",
      whatPaymentMethodsDoYouAccept: "What payment methods do you accept?",
      whatPaymentMethodsDoYouAcceptAnswer: "We currently accept mobile payments through Telebirr, CBE Birr, and Awash Bank, with additional local and international options planned.",
      doYouOfferRefunds: "Do you offer refunds?",
      doYouOfferRefundsAnswer: "Yes. All paid plans include a 30-day refund policy.",
    },
    contactUs: {
      getInTouch: "Get In Touch",
      getInTouchWith: "Get In Touch With",
      haveQuestions: "Please contact us with questions about your account, billing, or using HustleX.",
      phone: "Phone",
      email: "Email",
      office: "Office",
      businessHours: "Business Hours",
      monFriHours: "Mon-Fri 9AM-6PM EAT",
      respondWithin24Hours: "We respond within 24 hours",
      weekendSupportAvailable: "Weekend support available",
      sendUsMessage: "Send Us a Message",
      fullName: "Full Name",
      emailAddress: "Email Address",
      subject: "Subject",
      message: "Message",
      selectSubject: "Select a subject",
      generalInquiry: "General Inquiry",
      technicalSupport: "Technical Support",
      partnership: "Partnership",
      billingPayments: "Billing & Payments",
      feedback: "Feedback",
      other: "Other",
      yourFullName: "Your full name",
      yourEmailPlaceholder: "your.email@example.com",
      tellUsHowWeCanHelp: "Please describe how we may assist you...",
      sending: "Sending...",
      sendMessage: "Send Message",
      visitOurOffice: "Visit Our Office",
      hustleXHQ: "HustleX HQ",
      officeLocationDescription: "Our office is located in Addis Ababa and supports freelancers, clients, and partners across Ethiopia.",
      openInGoogleMaps: "Open in Google Maps",
      followUs: "Follow Us",
      needQuickAnswers: "Need Quick Answers?",
      checkOutFAQ: "Review our FAQ page for answers to common questions.",
      visitFAQ: "Visit FAQ",
      validationFailed: "Validation failed:",
      failedToSendMessage: "Failed to send message. Please try again.",
      failedToSendMessageCheckConnection: "Failed to send message. Please check your connection and try again.",
    },
    faq: {
      whatIsHustleX: "What is HustleX?",
      whatIsHustleXAnswer: "HustleX is an Ethiopian freelance marketplace connecting local professionals with businesses around the world. Clients use it to find and hire skilled people, and freelancers use it to share their work and get hired.",
      howDoIGetStartedAsFreelancer: "How do I start as a freelancer?",
      howDoIGetStartedAsFreelancerAnswer: "Create a free account, fill out your profile with your skills and experience, and browse open projects. You can also add portfolio work so clients can see what you've built.",
      howDoIPostJobAsClient: "How do I post a job as a client?",
      howDoIPostJobAsClientAnswer: "Create an account, open the Post Job section, and add your project details—requirements, budget, timeline, and needed skills. We'll match your listing with qualified freelancers.",
      whatAreTheFees: "What are the fees for using HustleX?",
      whatAreTheFeesAnswer: "Freelancers pay no service fee. Clients can post jobs for free, and paid plans are available for extra features.",
      whatCategoriesAvailable: "What categories of work are available?",
      whatCategoriesAvailableAnswer: "We support over 200 different skills across major categories including Development, Design, Marketing, Writing, Mobile Development, Business Consulting, Translation, and many more specialized services.",
      howDoICommunicate: "How do I message a freelancer or client?",
      howDoICommunicateAnswer: "Use HustleX's built-in messaging to chat directly on the platform, or reach out by email.",
      whatIfNotSatisfied: "What if I'm not satisfied with the work?",
      whatIfNotSatisfiedAnswer: "We have a dispute resolution process to handle any issues. If you're not satisfied, you can request revisions or file a dispute. Our support team will mediate and work towards a fair resolution for both parties.",
      canIWorkInternationally: "Can I work with international clients/freelancers?",
      canIWorkInternationallyAnswer: "Absolutely! HustleX connects Ethiopian talent with clients worldwide.",
      isCustomerSupportAvailable: "Is there customer support available?",
      isCustomerSupportAvailableAnswer: "Yes! We provide 24/7 customer support through our help center, live chat, and email. Our support team is knowledgeable about both freelancer and client needs and can help resolve any issues quickly.",
      ratePlatform: "How do you ensure platform quality and safety?",
      ratePlatformAnswer: "We review user profiles, track work quality through client and freelancer reviews, and provide built-in messaging with support assistance when issues arise.",
      viewAllFaqs: "View All FAQs",
    },
    helpCenter: {
      title: "Help Center",
      subtitle: "Find answers fast, explore guides, watch tutorials, and get the most out of HustleX.",
      searchPlaceholder: "Search for help articles...",
      gettingStarted: "Getting Started",
      gettingStartedDesc: "Create account, set up profile, and basics.",
      usingHustleX: "Using HustleX",
      usingHustleXDesc: "Jobs, proposals, messaging, and hiring.",
      billingPayments: "Billing & Payments",
      billingPaymentsDesc: "Invoices, payouts, and disputes.",
      securitySafety: "Security & Safety",
      securitySafetyDesc: "Account protection and best practices.",
      freelancerSuccess: "Freelancer Success",
      freelancerSuccessDesc: "Tips to stand out and win work.",
      forClients: "For Clients",
      forClientsDesc: "Hiring, managing projects, and payments.",
      popularArticles: "Popular Articles",
      allCategories: "All Categories",
      views: "views",
      helpful: "helpful",
      explore: "Explore",
      email: "Email",
      responseTime: "Response Time",
      within24Hours: "Within 24 hours",
      available: "Available",
      support247: "24/7 Support",
      viewFaq: "View FAQ",
      readMore: "Read More",
      backToHelpCenter: "Back to Help Center",
      noResultsFound: "No results found",
      tryDifferentSearch: "Try a different search term",
    },
    aboutUs: {
      activeFreelancers: "Active Freelancers",
      ourStory: "Our Story",
      ourStoryDescription: "Founded in 2026, HustleX began with a clear goal: to help skilled Ethiopian professionals reach global work opportunities. Having seen the limits of the traditional job market firsthand, our founder built a platform that makes freelance work accessible, fair, and dependable.",
      ourMission: "Our Mission",
      ourMissionDescription: "Although HustleX is still growing, we are building a trusted network that connects qualified Ethiopian professionals with clients around the world. Our goal is to support Ethiopia's digital workforce with fair, reliable access to international work.",
      ourValues: "Our Values",
      innovation: "Innovation",
      innovationDesc: "We continually improve our platform to offer practical, modern tools for freelancers and clients.",
      community: "Community",
      communityDesc: "We foster a respectful, supportive community where professionals and businesses can work together across Ethiopia and abroad.",
      excellence: "Excellence",
      excellenceDesc: "We uphold high standards of quality and support steady professional growth.",
      globalReach: "Global Reach",
      globalReachDesc: "We connect Ethiopian professionals with clients and organizations around the world.",
      meetOurTeam: "Meet Our Team",
      teamFounderName: "Yohannes Fikre",
      teamFrontendName: "Messeret Ayalew",
      teamFullstackName: "Dagim Debebe",
      meetOurFounder: "Meet Our Founder",
      founderVisionary: "Founder of HustleX, committed to supporting Ethiopia's digital workforce.",
      founderBio: "I started HustleX to help connect skilled professionals in Ethiopia with clients who value their work. My aim is straightforward: to make finding work and hiring talent clear, fair, and reliable for everyone involved.",
      founderName: "Yohannes Fikre",
      founderRole: "Founder & Chief Executive Officer",
      ourStoryFull: "",
      joinCommunity: "Join Our Growing Community",
      joinCommunityDesc: "Whether you are a freelancer seeking new projects or an organization looking for qualified talent, we welcome you to HustleX.",
      getStartedToday: "Get Started Today",
      gotQuestions: "Have a question? Here are the answers.",
      gotQuestionsDesc: "Answers to the questions people ask most. Need help with something else? Contact our support team.",
      stillHaveQuestions: "Still Have Questions?",
      stillHaveQuestionsDesc: "Our support team is ready to assist you on HustleX.",
      contactSupport: "Contact Support",
      visitHelpCenter: "Visit Help Center",
      founderCEO: "Founder & Chief Executive Officer",
      frontendDeveloper: "Frontend Developer",
      fullstackDeveloper: "Full-Stack Developer",
      visionaryLeaderBio: "Technology entrepreneur with over 5 years of experience, dedicated to expanding opportunities for Ethiopian professionals.",
      frontendDeveloperBio: "Frontend developer experienced in React, JavaScript, HTML, and CSS, focused on building clear, responsive web applications.",
      fullstackDeveloperBio: "Full-stack developer building reliable, scalable systems for our platform and community.",
    },
    signup: {
      createAccount: "Create Account",
      signUpWithGoogle: "Sign up with Google",
      signUpWithApple: "Sign up with Apple",
      comingSoon: "",
      useYourEmail: "Use your email",
      email: "Email",
      password: "Password",
      confirmPassword: "Confirm Password",
      firstName: "First Name",
      lastName: "Last Name",
      iWantTo: "I want to:",
      findWork: "Find Work",
      hireFreelancers: "Hire Freelancers",
      creatingAccount: "Creating Account...",
      alreadyHaveAccount: "Already have an account? Enter your email above to sign in.",
      signIn: "Sign In",
      adminAccount: "Administrator Account",
      adminPanel: "HustleX Admin Panel",
      welcomeBack: "Welcome Back",
      signInToYourAccount: "Sign in to your HustleX account",
      joinToGetStarted: "Join HustleX to get started",
      alreadyHaveAccountShort: "Already have an account? ",
      forgotPassword: "Forgot password?",
      signingIn: "Signing In...",
      accountFound: "Account Found",
      accountExistsMessage: "An account with this email already exists. You can:",
      continueWithExistingRole: "Continue with existing role:",
      account: "Account",
      orAddNewRole: "Or add a new role to your account:",
      addFreelancerRole: "Add Freelancer Role",
      offerServices: "Offer your services and find work",
      add: "Add",
      addClientRole: "Add Client Role",
      hireFreelancersAndPost: "Hire freelancers and post jobs",
      backToAccountSelection: "Back to account selection",
      signInToAddRole: "Sign in to add {role} role to your account",
      signInToContinue: "Sign in to continue as {role}",
      pleaseEnterPassword: "Please enter your password",
      passwordsDoNotMatch: "Passwords do not match",
      passwordRequirements: "Password must be at least 8 characters long and contain at least one letter and one number",
      accountAlreadyExists: "An account with this email already exists. Please choose from existing accounts above.",
      failedToCreateAccount: "Failed to create account. Please try again.",
      tooManyRequests: "Too many requests. Please wait a moment and try again.",
      invalidEmailOrPassword: "Invalid email or password. Please try again.",
      googleSignupFailed: "Google sign-up failed: {error}",
      googleSignupComingSoon: "Google signup will be implemented soon. Please use email/password.",
    },
    login: {
      login: "Login",
      signInWithGoogle: "Sign in with Google",
      signInWithApple: "Sign in with Apple",
      comingSoon: "",
      useYourEmail: "Use your email",
      email: "Email",
      password: "Password",
      forgotPassword: "Forgot Password?",
      signingIn: "Signing in...",
      signIn: "Sign In",
      dontHaveAccount: "Don't have an account?",
      signUp: "Sign up",
      incorrectEmailOrPassword: "Incorrect email or password. Please try again.",
      googleLoginFailed: "Failed to sign in with Google",
      googleLoginComingSoon: "Google login will be implemented soon. Please use email/password.",
      failedToAddRole: "Failed to add role. Please try again.",
    },
    postJob: {
      postAJob: "Post a Job",
      createJobListing: "Create Your Job Listing",
      checkingAuthentication: "Checking authentication...",
      jobTitle: "Job Title *",
      enterJobTitle: "Enter job title",
      companyName: "Company Name *",
      enterCompanyName: "Enter company name",
      category: "Category *",
      selectCategory: "Select a category",
      jobType: "Job Type *",
      selectJobType: "Select job type",
      experienceLevel: "Experience Level *",
      selectExperience: "Select experience level",
      salaryRange: "Salary Range *",
      enterSalaryRange: "Enter salary range (e.g., 50,000-70,000 ETB)",
      description: "Description *",
      enterDescription: "Enter job description",
      deadline: "Deadline *",
      selectDeadline: "Select deadline",
      workLocation: "Work Location *",
      selectWorkLocation: "Select work location",
      skills: "Required Skills",
      selectSkills: "Select required skills",
      gender: "Gender Preference",
      selectGender: "Select gender preference",
      vacancies: "Number of Vacancies",
      enterVacancies: "Enter number of vacancies",
      address: "Address",
      enterAddress: "Enter address",
      country: "Country *",
      selectCountry: "Select country",
      city: "City",
      enterCity: "Enter city",
      jobLink: "Job Link (Optional)",
      enterJobLink: "Enter job link (if applicable)",
      visibility: "Visibility",
      public: "Public",
      private: "Private",
      postJob: "Post Job",
      posting: "Posting...",
      errorPostingJob: "Error posting job.",
      lifetimeLimitReached: "This is a lifetime limit. You must upgrade to a paid plan to post any more jobs.",
      upgradeToPostMore: "Please upgrade your plan to continue posting jobs.",
      upgradePlan: "Upgrade Plan",
      required: "Required",
      createAttractiveListing: "Create an attractive job listing to find the best talent",
      canPostJobs: "✅ You can post jobs",
      cannotPostJobs: "❌ Cannot post jobs",
      lifetimeJobsPosted: "Lifetime jobs posted:",
      totalJobsPosted: "Total jobs posted:",
      monthlyJobsPosted: "Monthly jobs posted:",
      unlimitedLabel: "Unlimited",
      remainingLabel: "remaining",
      expiresLabel: "Expires:",
      upgradeMessage: "Please upgrade your plan to post jobs.",
      freeTrialLimitReached: "Free Trial Limit Reached",
      upgradeRequired: "Upgrade Required",
      jobLimitMessage: "You've reached your job posting limit. Upgrade to a paid plan to continue hiring the best talent on HustleX.",
      needHelp: "Need help?",
      contactSupport: "Contact our support team",
      jobDetails: "Job Details",
      jobSite: "Job Site",
      selectJobSite: "Select Job Site",
      jobSector: "Job Sector",
      selectJobSector: "Select Job Sector",
      educationalQualification: "Educational Qualification (optional)",
      selectEducation: "Select Education",
      highSchool: "High School",
      associateDegree: "Associate Degree",
      bachelorsDegree: "Bachelor's Degree",
      mastersDegree: "Master's Degree",
      professionalCertification: "Professional Certification",
      otherEducation: "Other",
      genderPreferenceLabel: "Gender Preference *",
      selectGenderPref: "Select Gender",
      jobDeadlineOptional: "Job Deadline (optional)",
      defaultDays: "Default: 15 days",
      vacanciesOptional: "Vacancies (optional)",
      numberOfVacancies: "Number of Vacancies",
      skillsAndExpertise: "Skills and Expertise",
      maxLeft: "Max 9",
      maximumSkillsReached: "Maximum skills reached",
      typeToSearchSkills: "Type to search skills...",
      noSkillsMatching: "No skills matching",
      allSkillsSelected: "All skills selected",
      tellUsAboutJob: "Tell us about your job",
      jobDescriptionLabel: "Job Description *",
      quickTip: "Quick Tip! Create a high quality job post to attract top talents on HustleX!!",
      charsLeft: "chars left",
      workLocationSection: "Work Location",
      countryLabel: "Country",
      cityLabel: "City *",
      enterCityPlaceholder: "Enter city",
      workAddressOptional: "Work Address (optional)",
      enterWorkAddress: "Enter work address",
      additionalInfo: "Additional Information",
      compensationTypeLabel: "Salary/Compensation Type *",
      selectCompensationType: "Select Compensation Type",
      compensationAmountLabel: "Salary/Compensation Amount & Currency (optional)",
      addSalaryPlaceholder: "Please add the salary...",
      publicLabel: "Public",
      jobLinkOptional: "Job Link (Optional)",
      goBack: "Go Back",
      continueBtn: "Continue",
      postingBtn: "Posting...",
      freeTrial: "Free Trial",
    },
    roleSelection: {
      chooseYourRole: "Choose Your Role",
      selectHowToUse: "Select how you want to use HustleX",
      freelancerTitle: "Freelancer",
      freelancerDesc: "Find work, build your portfolio, and grow your career",
      clientTitle: "Client",
      clientDesc: "Post jobs, hire top talent, and manage your team",
      adminTitle: "Admin",
      adminDesc: "Manage the platform, users, and content",
      failedToSetRole: "Failed to set role. Please try again.",
      notAuthorizedAdmin: "You are not authorized to access admin features.",
    },
    blog: {
      searchPostsPlaceholder: "Search posts...",
      loading: "Loading…",
      noPostsFound: "No posts found.",
      edit: "Edit",
      delete: "Delete",
      deleting: "Deleting...",
      confirmDelete: "Are you sure you want to delete this blog post?",
      deleteFailed: "Failed to delete blog post: ",
      all: "All",
    },
    accountSettings: {
      title: "Account Settings",
      profilePicture: "Profile Picture *",
      uploadProfilePicture: "Upload Profile Picture",
      recommendedSize: "Choose a photo that represents you. Recommended size: 400x400px",
      chooseImage: "Choose Image",
      uploadCv: "Upload CV (PDF/DOC) *",
      portfolioUrl: "Portfolio URL *",
      profileInformation: "Profile Information",
      firstName: "First Name *",
      lastName: "Last Name *",
      email: "Email *",
      phone: "Phone *",
      enterPhone: "Enter phone number",
      location: "Location *",
      locationPlaceholder: "City, Country",
      linkedin: "LinkedIn",
      github: "GitHub",
      accountStatus: "Account Status",
      selectYourStatus: "Select Your Status *",
      freelancerLabel: "Freelancer",
      freelancerDesc: "Offer your skills and services",
      clientLabel: "Client",
      clientDesc: "Hire talented freelancers",
      saving: "Saving...",
      completeRegistration: "Complete Registration",
      isRequired: "is required",
      profilePictureRequired: "Profile picture is required",
      cvRequired: "CV is required",
      portfolioUrlRequired: "Portfolio URL is required",
      savedSuccess: "Settings saved successfully! You are now registered as a freelancer.",
      saveFailed: "Failed to save settings",
    },
    dashboards: {
      overview: "Overview",
      browseJobs: "Browse Jobs",
      myApplications: "My Applications",
      messages: "Messages",
      profile: "Profile",
      applications: "Applications",
      myJobs: "My Jobs",
      findFreelancers: "Find Freelancers",
      freelancerTitle: "Freelancer's Dashboard",
      freelancerSubtitle: "Track your applications, browse open roles, and manage your work.",
      jobsAvailable: "Jobs Available",
      jobsWon: "Jobs Won",
      rating: "Rating",
      availability: "Availability",
      notSet: "Not Set",
      recentActivity: "Recent Activity",
      noRecentActivity: "No recent activity yet. Browse open jobs to submit an application.",
      skillDemand: "Skill Demand",
      openings: "openings",
      topLocations: "Top Locations",
      opportunities: "opportunities",
      performanceOverview: "Performance Overview",
      profileViews: "Profile Views",
      completed: "Completed",
      successRate: "Success Rate",
      earnings: "Earnings",
      loadingJobs: "Loading jobs...",
      noJobsFound: "No jobs are currently available. Please check back later.",
      hiringTitle: "Hiring Dashboard",
      hiringSubtitle: "Manage job postings, review applicants, and oversee your hiring.",
      activeJobs: "Active Jobs",
      hired: "Hired",
      responseTime: "Response Time",
      monthlyTrends: "Monthly Trends",
      categoryPerformance: "Category Performance",
      quickActions: "Quick Actions",
      viewApplications: "View Applications",
      reviewPendingApps: "Review submitted applications",
      postNewJob: "Post New Job",
      createJobPosting: "Publish a new job listing",
      activeOpportunities: "active opportunities",
      avgMarketRate: "avg. market rate",
      myJobsSubtitle: "Manage and track your posted job listings.",
      noJobsPostedYet: "No jobs posted yet",
      startByPostingFirstJob: "Publish your first job listing to begin receiving applications.",
      postYourFirstJob: "Post Your First Job",
    },
    jobListings: {
      smartFilters: "Smart Filters",
      findPerfectMatch: "Find your perfect job match",
      searchPlaceholder: "Search jobs or categories...",
      clearAllFilters: "Clear All Filters",
      categories: "Categories",
      jobTypes: "Job Types",
      workLocation: "Work Location",
      experienceLevel: "Experience Level",
      educationLevel: "Education Level",
      genderPreference: "Gender Preference",
      budgetRange: "Budget Range",
      duration: "Duration",
      visibility: "Visibility",
      openFilters: "Open Filters",
      premiumJobListings: "Premium Job Listings",
      discoverFreelancer: "Discover opportunities tailored for you",
      discoverClient: "Discover top talent for your projects",
      jobsFound: "Jobs Found",
      allJobs: "All Jobs",
    },
    jobDetails: {
      backToJobs: "Back to Jobs",
      publicJob: "Public Job",
      privateJob: "Private Job",
      type: "Type",
      positions: "Positions",
      additionalInformation: "Additional Information",
      jobSite: "Job Site",
      jobSector: "Job Sector",
      applicationDeadline: "Application Deadline",
      jobNotFound: "Job not found. It may have been removed or doesn't exist.",
      linkCopied: "Job link copied to clipboard!",
    },
    profilesAndApps: {
      loadingCompanyProfile: "Loading company profile...",
      companyNotFound: "Company Not Found",
      industry: "Industry",
      openJobs: "Open Jobs",
      memberSince: "Member Since",
      connect: "Connect",
      visitWebsite: "Visit Website",
      noActiveJobsByClient: "No active job listings posted by this client at the moment.",
      budgetPay: "Budget / Pay",
      companyProfileTitle: "Company Profile",
      verified: "Verified",
      companyLogo: "Company Logo",
      companyInformation: "Company Information",
      privateClient: "Private Client",
      selectIndustry: "Select Industry",
      selectCompanySize: "Select Company Size",
      legalDocuments: "Legal Documents",
      tradeLicenseUploaded: "Trade License Uploaded",
      companyVerified: "Company Verified",
      saveCompanyProfile: "Save Company Profile",
      loadingProProfile: "Loading professional profile...",
      profileNotFound: "Profile Not Found",
      goBack: "Go Back",
      messageFreelancer: "Message Freelancer",
      inviteToJob: "Invite to Job",
      jobPendingApproval: "Job Pending Approval",
      postJobToInvite: "Post a Job to Invite",
      rate: "Rate",
      tenure: "Tenure",
      status: "Status",
      education: "Education",
      connectAndContact: "Connect & Contact",
      portfolioSite: "Portfolio Site",
      linkedinProfile: "LinkedIn Profile",
      githubProfile: "GitHub Profile",
      personalWebsite: "Personal Website",
      downloadCvResume: "Download CV / Resume",
      professionalBiography: "Professional Biography",
      coreTechStack: "Core Tech Stack & Expertise",
      category: "Category",
      companyLabel: "Company:",
      appliedLabel: "Applied:",
      locationLabel: "Location:",
      noAdditionalDetails: "No additional details available.",
      fetchingApplications: "Fetching your applications...",
      myApplications: "My Applications",
      noApplicationsFound: "No applications found",
      downloadCv: "Download CV",
      viewPortfolio: "View Portfolio",
      portfolio: "Portfolio",
      message: "Message",
      feedback: "Feedback",
      edit: "Edit",
      delete: "Delete",
      applicationsManagement: "Applications Management",
      manageApplicationsSubtitle: "Review and manage job applications submitted by freelancers.",
      searchAppsPlaceholder: "Search by job title, email, or cover letter...",
      filters: "Filters",
      allApplications: "All Applications",
      pending: "Pending",
      inReview: "In Review",
      hired: "Hired",
      rejected: "Rejected",
      tryAdjustingSearchFilters: "No matching results. Please adjust your search or filters.",
      applicationsWillAppear: "Applications will appear here once freelancers apply to your job postings.",
      allJobs: "All Jobs",
      copiedToClipboard: "Copied to Clipboard!",
      copyPhoneNumber: "Copy Phone Number",
      loadingDashboard: "Loading your dashboard...",
      matched: "Matched:",
      totalApplications: "Total Applications",
      liveData: "Live data",
      completedProjects: "Completed Projects",
      totalEarnings: "Total Earnings",
      profileViews: "Profile Views",
      about: "About",
      workExperience: "Work Experience",
      workSetupAndPreferences: "Work Setup & Preferences",
      experienceLevel: "Experience Level",
      preferredArrangement: "Preferred Arrangement",
      contractFullTime: "Contract / Full-time",
      skills: "Skills",
      certifications: "Certifications",
      preferredJobTypes: "Preferred Job Types",
      links: "Links",
    },
    secondaryPages: {
      lessThan1Month: "Less than 1 month",
      moreThan3Months: "More than 3 months",
      visibilityLabel: "Visibility:",
      publicLabel: "Public",
      privateLabel: "Private",
      experience: "Experience",
      education: "Education",
      gender: "Gender",
      category: "Category",
      jobSite: "Job Site",
      jobSector: "Job Sector",
      compensation: "Compensation",
      visibility: "Visibility",
      enterAdminBlog: "Enter Admin Blog",
      title: "Title",
      featuredImage: "Featured Image",
      content: "Content",
      loading: "Loading...",
      blogPostNotFound: "Blog Post Not Found",
      loadingBlogPost: "Loading blog post...",
      editBlogPost: "Edit Blog Post",
      backToBlog: "Back to Blog",
      loadingAccount: "Loading your account...",
      sharePhoneTitle: "Share Your Phone Number?",
      registrationSuccessful: "Registration Successful!",
      fillDetails: "Fill in your details to get started",
      email: "Email",
      firstName: "First Name",
      lastName: "Last Name",
      dateOfBirth: "Date of Birth",
      country: "Country",
      city: "City",
      loadingDirectory: "Loading custom directory...",
      directoryLandingPage: "Directory Landing Page",
      activePool: "Active Pool",
      averagePay: "Average Pay",
      avgOnboarding: "Avg. Onboarding",
    },
    adminPages: {
      signOut: "Sign Out",
      openModule: "Open module",
      enterBlogStudio: "Enter Blog Studio",
      freelancer: "Freelancer",
      primarySkill: "Primary Skill",
      location: "Location",
      completed: "Completed",
      joined: "Joined",
      actions: "Actions",
      view: "View",
      delete: "Delete",
      enterJobModeration: "Enter Job Moderation",
      loadingPendingJobs: "Loading pending jobs...",
      approve: "Approve",
      decline: "Decline",
      emailLabel: "Email:",
      nameLabel: "Name:",
      phoneLabel: "Phone:",
      roleLabel: "Role:",
      paymentReceipt: "Payment Receipt",
      failedToLoadImage: "Failed to load image",
    },
    apiDocs: {
      badge: "Official Developer Documentation",
      title: "HustleX API & Integration Guidelines",
      subtitle: "Authentication credentials, usage policies, and technical reference for authorized HustleX account holders.",
      letterHeading: "Official Notice to Developers & Integration Partners",
      letterGreeting: "Dear Developer,",
      letterBody1: "Thank you for integrating with HustleX. Access to the HustleX API is granted strictly to authenticated account holders who agree to follow our technical standards, security requirements, and acceptable use rules.",
      letterBody2: "Please review the policies below before deploying any integration. Your API key represents your account on our platform, and all requests made with it remain your responsibility.",
      letterClosing: "Respectfully,",
      letterSignature: "HustleX Platform Operations",
      credentialsTitle: "Your API Key",
      apiKeyLabel: "Bearer Token / API Key",
      showKey: "Show API Key",
      hideKey: "Hide API Key",
      copyKey: "Copy API Key",
      copiedKey: "Copied",
      securityNoticeLabel: "Security Notice:",
      securityNoticeText: "Keep this key confidential and never expose it in frontend code, mobile binaries, or public repositories. Anyone holding this key can act on behalf of your account.",
      usageTitle: "Authentication Example",
      rulesTitle: "API Rules & Acceptable Use Policy",
      rulesSubtitle: "All integrations must comply with the following operational and legal standards:",
      rule1Title: "1. Credential Confidentiality",
      rule1Desc: "Store your API key in secure server-side environment variables. Do not share credentials across third parties or commit them to version control.",
      rule2Title: "2. Rate Limits & Fair Usage",
      rule2Desc: "Keep requests within reasonable operational limits. Automated scraping, aggressive polling, or deliberate traffic spikes that degrade platform stability are prohibited.",
      rule3Title: "3. Data Privacy & Consent",
      rule3Desc: "Use job, profile, and application data only for your authorized workflow. Storing, reselling, or redistributing user data without explicit permission is strictly forbidden.",
      rule4Title: "4. Prohibited Conduct",
      rule4Desc: "Do not use the API for unsolicited bulk messaging, spam, bypassing platform hiring rules, or probing undocumented endpoints.",
      rule5Title: "5. Enforcement",
      rule5Desc: "HustleX reserves the right to revoke API access, suspend accounts, or take further action if these guidelines are violated.",
      endpointsTitle: "Core Reference Endpoints",
      endpointsSubtitle: "Include Authorization: Bearer <API_KEY> and Content-Type: application/json on every authenticated request.",
      statusCodesTitle: "Standard Response Codes",
      generateNewKey: "Generate New API Key",
      keyNamePlaceholder: "Key label (e.g. Production Server)",
      createdAtLabel: "Created",
      revokeKey: "Revoke",
      activeKeyBadge: "Active",
    },
    components: {
      achievementBadges: "Achievement Badges",
      signOut: "Sign Out",
      loadingProfile: "Loading profile...",
      completeClientProfile: "Please complete your company profile to access the client dashboard",
      clientProfileSetup: "Client Profile Setup",
      companyInformation: "Company Information",
      addLogo: "Add Logo",
      clickUploadLogo: "Click to upload company logo",
      fileSizeLimit: "JPG, PNG up to 5MB",
      removeLogo: "Remove logo",
      findEliteFreelancers: "Find Elite Freelancers",
      viewMyJobs: "View My Jobs",
      postAJob: "Post a Job",
      checkStatus: "Check Status",
      message: "Message",
      freelancerMode: "Freelancer Mode",
      clientMode: "Client Mode",
      switchToClient: "Switch to Client",
      switchToFreelancer: "Switch to Freelancer",
      addRole: "Add",
      modeSuffix: "Mode",
      hrDashboard: "HR Dashboard",
      freelancerDashboard: "Freelancer Dashboard",
      profile: "Profile",
      lightMode: "Light Mode",
      darkMode: "Dark Mode",
      logout: "Logout",
      clientFeedback: "Client Feedback",
      edit: "Edit",
      delete: "Delete",
      contactAndLinks: "Contact & Links",
      reviewYourProfile: "Review Your Profile",
      basicInformation: "Basic Information",
      nameLabel: "Name:",
      emailLabel: "Email:",
      phoneLabel: "Phone:",
      locationLabel: "Location:",
      professionalDetails: "Professional Details",
      categoryLabel: "Category:",
      completeFreelancerProfile: "Please complete your freelancer profile to access the dashboard",
      freelancerProfileSetup: "Freelancer Profile Setup",
      addPhoto: "Add Photo",
      clickUploadPhoto: "Click to upload profile picture",
      fieldOfStudyRequired: "Field of Study is required",
      addWorkExperience: "Add Work Experience",
      sendMessage: "Send Message",
      reply: "Reply",
      copy: "Copy",
      forward: "Forward",
      pin: "Pin",
      pinnedMessage: "Pinned message",
      download: "Download",
      prev: "Prev",
      next: "Next",
      loading: "Loading...",
    },
  },
  am: {
    nav: {
      home: "መነሻ",
      aboutUs: "ስለእኛ",
      exploreJobs: "ስራዎችን ያስሱ",
      pricing: "ዋጋ",
      blog: "ብሎግ",
      faq: "ጥያቄዎች",
      howItWorks: "እንዴት ይሠራል",
      contact: "ያግኙን",
      findFreelancers: "ነጻ ሰራተኞችን ያግኙ",
      logIn: "ግባ",
      signUp: "ተመዝገብ",
    },
    hero: {
      title: "በብልሃት ይሥሩ።",
      titleHighlight: "ፍጥነትዎን ይጨምሩ።",
      subtitle: "ድርጅቶችን ከኢትዮጵያ ብቁ ባለሙያዎች ጋር ያገናኛል",
      subtitleHighlight: "በ200+ ክህሎቶች።",
      getStarted: "ጀምር",
      findTalent: "ችሎታ ያግኙ",
      joinAsFreelancer: "እንደ ነጻ ሰራተኛ ይቀላቀሉ",
      findJobs: "ስራዎችን ያግኙ",
      hireTalent: "ባለሙያ ይቅጠሩ",
      workTypes: {
        all: "ሁሉም",
        remote: "በርቀት",
        fullTime: "ሙሉ ጊዜ",
        contract: "በኮንትራት",
      },
      searchPlaceholderJobs: "ክህሎቶችን፣ የስራ መደቦችን ወይም ፕሮጀክቶችን ይፈልጉ (ለምሳሌ React, UI/UX)...",
      searchPlaceholderTalent: "ነጻ ሰራተኞችን በክህሎት ይፈልጉ (መግባት ያስፈልጋል)...",
      exploreJobs: "ስራዎችን ያስሱ",
      signInToHire: "ለመቅጠር ይግቡ",
      popularLabel: "ታዋቂ:",
      popularChips: {
        reactNext: "React እና Next.js",
        uiUxDesign: "UI/UX ዲዛይን",
        mobileApps: "የሞባይል መተግበሪያዎች",
        aiData: "AI እና ዳታ",
        videoEditing: "የቪዲዮ አርትዖት",
      },
      recentSearches: "የቅርብ ጊዜ ፍለጋዎች",
      clear: "አጽዳ",
      matchingSuggestions: "ተዛማጅ ጥቆማዎች",
      trendingSkills: "ተፈላጊ ክህሎቶች",
      postAJob: "ስራ ይለጥፉ",
      signInRequired: "መግባት ያስፈልጋል",
      myDashboard: "የእኔ ዳሽቦርድ",
    },
    features: {
      title: "ለምን HustleX?",
      subtitle: "በነጻ ስራ ገበያ ውስጥ ለማሳካት የሚያስፈልጉዎ ሁሉ",
      postJobs: {
        title: "ስራዎችን በቀላሉ ይለጥፉ",
        desc: "ስራዎችን በደቂቃዎች ውስጥ ይፍጠሩ እና ይለጥፉ። ለፕሮጀክትዎ ተስማሚውን ነጻ ሰራተኛ ያግኙ።",
      },
      findTalent: {
        title: "ከፍተኛ ችሎታዎችን ያግኙ",
        desc: "በሺዎች የሚቆጠሩ የተሰለጡ ባለሙያዎችን ያስሱ እና በፕሮጀክቶችዎ ላይ ለመስራት ዝግጁ።",
      },
      securePayments: {
        title: "ደህንነቱ የተጠበቀ ክፍያ",
        desc: "ለሁለቱም ወገኖች ደህንነቱ የተጠበቀ እና አስተማማኝ የክፍያ ስርዓት።",
      },
      realTimeChat: {
        title: "በቀጥታ ግንኙነት",
        desc: "ከቡድንዎ እና ከነጻ ሰራተኞች ጋር በቀላሉ ያውሩ፣ ቪዲዮ ጥሪ ይጠቀሙ እና ይተባበሩ።",
      },
    },
    categories: {
      title: "በምድብ ያስሱ",
      subtitle: "በሜዳዎ ውስጥ ነጻ ሰራተኞችን ያግኙ",
      freelancers: "ነጻ ሰራተኞች",
      popularCategories: "የታዋቂ ነጻ ስራ ምድቦች",
      development: "ልማት",
      design: "ዲዛይን",
      marketing: "ግብይት",
      mobile: "ሞባይል",
      writing: "ጽሁፍ",
      translation: "ትርጉም",
      business: "ንግድ",
      consulting: "ምክክር",
      adminSupport: "የአስተዳደር ድጋፍ",
      eliteFreelancers: "ከፍተኛ ነጻ ሰራተኞች",
      aiAndData: "አርቲፊሻል ኢንተለጀንስ እና ዳታ",
      videoAndAudio: "ቪዲዮ እና ኦዲዮ",
      ecommerce: "ኢ-ኮሜርስ",
      customerSupport: "የደንበኞች ድጋፍ",
      lifestyleAndHealth: "የአኗኗር ዘይቤ እና ጤና",
      financeAndLegal: "ፋይናንስ እና ህግ",
      engineeringAndArch: "መሐንዲስነት እና አርክቴክቸር",
      cybersecurityAndIT: "ሳይበር ደህንነት እና አይቲ",
      educationAndTutoring: "ትምህርት እና ማስተማር",
      photographyAndVisuals: "ፎቶግራፍ እና ምስሎች",
      exploreSubtitle: "ንቁ እድሎችን እና የተረጋገጡ ባለሙያዎችን ለማሰስ ማንኛውንም ምድብ ይጫኑ።",
      viewMore: "ተጨማሪ ይመልከቱ",
      showLess: "ያነሰ አሳይ",
      viewProfile: "መገለጫ ይመልከቱ",
      signInToViewProfile: "መገለጫ ለማየት ይግቡ",
      searchFreelancersPlaceholder: "ስም፣ ክህሎት፣ ቦታ ይፈልጉ...",
      topRated: "ከፍተኛ ደረጃ",
      viewAndHireTalent: "ባለሙያ ይመልከቱ እና ይቅጠሩ",
      signInToHire: "ለመቅጠር ይግቡ",
      freelancersSuffix: "ነጻ ሰራተኞች",
      clickViewProfile: "ሙሉ ዝርዝሮችን ለማየት መገለጫ ይመልከቱን ይጫኑ።",
      signInToViewFull: "ሙሉ የነጻ ሰራተኛ መገለጫዎችን ለማየት እና መቅጠር ለመጀመር ይግቡ።",
      noFreelancersIn: "በ{category} ውስጥ ገና ምንም ነጻ ሰራተኞች አልተዘረዘሩም።",
      noFreelancersMatching: 'በ{category} ውስጥ ከ"{query}" ጋር የሚዛመድ ነጻ ሰራተኛ የለም።',
    },
    testimonials: {
      title: "የተጠቃሚዎቻችን አስተያየት",
      subtitle: "በሃስልኤክስ (HustleX) ላይ የሚሰሩ ነፃ ሙያተኞችን እና ድርጅቶችን ይቀላቀሉ",
      user1: {
        name: "መሳይ አ.",
        role: "ዋና ሥራ አስፈጻሚ፣ ቶኔተር (Tonetor)",
        quote: "በሳምንታት ፍለጋ ፈንታ የሚያስፈልገንን ሶፍትዌር አልሚ በ3 ቀን ውስጥ አገኘን።"
      },
      user2: {
        name: "መሠረት አ.",
        role: "የዌብ አልሚ (Web Developer)",
        quote: "በምወዳቸው ፕሮጀክቶች ላይ እየሠራሁ ገቢዬን በሦስት እጥፍ ማሳደግ ችያለሁ።"
      },
      user3: {
        name: "ሳራ ም.",
        role: "የፕሮጀክት ሥራ አስኪያጅ",
        quote: "በሃስልኤክስ የቀጠርኳቸው ባለሙያዎች ሁሉ ጥራት ያለው ስራ በሰዓቱ አስረክበዋል።"
      }
    },
    cta: {
      title: "ለመጀመር ዝግጁ ነዎት?",
      subtitle: "በኢትዮጵያ ውስጥ አብረው የሚሰሩ ነጻ ሰራተኞችን እና ድርጅቶችን ይቀላቀሉ።",
      subtitleHighlight: "መለያዎን በደቂቃዎች ውስጥ ይፍጠሩ።",
      getStarted: "ዛሬ ይጀምሩ",
      learnMore: "ተጨማሪ ይወቁ",
      findDreamWork: "የሚመኙትን ስራ ያግኙ",
    },
    howItWorks: {
      title: "አሠራሩ እንዴት ነው?",
      subtitle: "ከስራ መፈለግ እስከ ክፍያ በ4 ቀላል ደረጃዎች።",
      videoSubtitle: "HustleX",
      steps: {
        step1: { title: "🔍 ሥራዎችን ይፈልጉ", desc: "በአሠሪዎች የተለጠፉ የነፃ ሙያ ሥራዎችን ይመልከቱ፤ ከክህሎትዎ ጋር የሚስማሙትን ለመለየት ማጣሪያዎችን ይጠቀሙ።" },
        step2: { title: "📝 ያመልክቱ ወይም ይለጥፉ", desc: "ነፃ ሙያተኞች ከክህሎታቸው ጋር ለሚስማሙ ሥራዎች ያመለክታሉ፤ ደንበኞች ደግሞ የሥራ ዝርዝር፣ በጀት እና የጊዜ ሰሌዳ በማካተት ሥራ ይለጥፋሉ።" },
        step3: { title: "💬 ይገናኙ እና ይሥሩ", desc: "በመድረኩ ላይ በቀጥታ ይነጋገሩ፣ የሥራውን ሂደት ይከታተሉ እና የተጠናቀቀውን ሥራ ያስረክቡ።" },
        step4: { title: "💰 ክፍያዎን ይቀበሉ", desc: "ደንበኛው ሥራውን ካጸደቀ በኋላ ክፍያውን በቀጥታ ከደንበኛዎ ጋር ማመቻቸት ይችላሉ።" },
      },
      findJobs: "ሥራዎችን ይፈልጉ",
      postAJob: "ሥራ ይለጥፉ",
    },
    companies: {
      trustedBy: "ከከፍተኛ",
      companies: "ኩባንያዎች የታመነ",
    },
    footer: {
      description: "HustleX የኢትዮጵያ ነጻ ሰራተኞችን ከአገር ውስጥ እና ከዓለም አቀፍ ደንበኞች ጋር ያገናኛል።",
      quickLinks: "ፈጣን አገናኞች",
      resources: "መርጃዎች",
      followUs: "እኛን ይከተሉን",
      allRightsReserved: "ሁሉም መብቶች የተጠበቁ ናቸው።",
      forClients: "ለደንበኞች",
      forFreelancers: "ለነጻ ሰራተኞች",
      company: "ኩባንያ",
      howToHire: "እንዴት እንደሚቀጠሩ",
      talentMarketplace: "የችሎታ ገበያ",
      howToFindWork: "ስራ እንዴት እንደሚገኝ",
      freelanceJobs: "ነጻ ስራዎች",
      aboutUs: "ስለእኛ",
      careers: "ስራዎች",
      contactUs: "ያግኙን",
      helpCenter: "የእርዳታ ማዕከል",
      blog: "ብሎግ",
      community: "ማህበረሰብ",
      api: "API ሰነድ",
      siteMap: "የጣቢያ ካርታ",
      madeWith: "በ",
      inEthiopia: "ኢትዮጵያ ውስጥ ተሰራ",
    },
    chatBot: {
      greeting: "ሰላም! 👋 እኔ HustleX AI ነኝ። ስራ መለጠፍን፣ ነጻ ሰራተኛ መፈለግን፣ ኮንትራቶችን መፍጠርን፣ ማይልስቶኖችን ማስተዳደርን፣ ክፍያዎችን፣ ፕሮፋይል ማሻሻልን፣ የቢድ ስትራቴጂዎችን እና ሌሎችን ልረዳዎ እችላለሁ። ምን ማወቅ ይፈልጋሉ?",
      placeholder: "ስለ HustleX ማንኛውንም ጥያቄ ይጠይቁ...",
      thinking: "በማሰብ ላይ...",
      online: "በመስመር ላይ",
      aiThinking: "ኤአይ በማሰብ ላይ ነው..."
    },
    common: {
      language: "ቋንቋ",
      darkMode: "ጨለማ ሁነታ",
      loading: "በመጫን ላይ...",
      error: "ስህተት",
      success: "ተሳክቷል",
    },
    payment: {
      backToPricing: "ወደ ዋጋ ማዘጋጃ ተመለስ",
      completePayment: "ክፍያዎን ያጠናቅቁ",
      choosePaymentMethod: "ለመመዝገብ የሚመርጡትን የክፍያ ዘዴ ይምረጡ",
      payWithTelebirr: "በቴሌብር ሞባይል ገንዘብ ይክፈሉ",
      phoneNumber: "የስልክ ቁጥር",
      enterPhoneNumber: "የስልክ ቁጥርዎን ያስገቡ",
      enterPhoneNumberPlaceholder: "የስልክ ቁጥርዎን ያስገቡ",
      continue: "ቀጥል",
      paymentRequestSent: "የክፍያ ጥያቄ ተልኳል",
      paymentRequestSentTo: "የክፍያ ጥያቄ ወደ",
      checkPhoneAndEnterPin: "እባክዎ ስልክዎን ይመልከቱ እና ክፍያውን ለማረጋገጥ PIN ያስገቡ።",
      waitingForConfirmation: "የክፍያ ማረጋገጫ በመጠባበቅ ላይ...",
      paymentSuccessful: "ክፍያ በተሳካ ሁኔታ!",
      subscriptionActivated: "የደንበኝነት ምዝገባዎ ተግባራዊ ተደርጎታል።",
      redirectingToDashboard: "ወደ ዳሽቦርድ በመመለስ ላይ...",
      planSummary: "የዕቅድ ማጠቃለያ",
      mobileMoneyPayment: "የሞባይል ገንዘብ ክፍያ",
      back: "ተመለስ",
      stepPhoneNumber: "የስልክ ቁጥር",
      stepPaymentProcess: "ክፍያ በሂደት ላይ",
      stepConfirmation: "ማረጋገጫ",
      confirmPayment: "ክፍያ ፈጽሜያለሁ",
      paymentPendingApproval: "ክፍያው ለግምገማ ቀርቧል። እርስዎ ከጸደቀ በኋላ ምዝገባዎ ንቁ ይሆናል።",
      selectBank: "የክፍያ ዘዴዎን ይምረጡ",
    },
    stats: {
      happyClients: "ደስተኛ ደንበኞች",
      successProjects: "ስኬታማ ፕሮጀክቶች",
      projectsCompleted: "የተጠናቀቁ ፕሮጀክቶች",
      successRate: "የስኬት መጠን",
    },
    pricing: {
      chooseYourPlan: "ተስማሚ አገልግሎትዎን",
      plan: "ይምረጡ",
      currency: "ብር",
      selectPerfectPlan: "ለድርጅትዎ ፍላጎት ተስማሚ የሆነውን የአገልግሎት ዓይነት ይምረጡ። በነፃ ጀምረው በፈለጉት ጊዜ ደረጃዎን ማሳደግ ይችላሉ።",
      startFreeOrUpgrade: "በነፃ ጀምረው በፈለጉት ጊዜ ደረጃዎን ማሳደግ ይችላሉ።",
      freeTrial: "ነፃ የሙከራ ጊዜ",
      basicPlan: "መደበኛ አገልግሎት",
      premiumPlan: "የላቀ አገልግሎት",
      forever: "ለዘለቄታው",
      perMonth: "በወር",
      perfectForGettingStarted: "ለአዲስ ተጠቃሚዎች ተስማሚ",
      forGrowingBusinesses: "እያደጉ ላሉ ድርጅቶች",
      forEnterpriseNeeds: "ለትላልቅ ድርጅቶችና ተቋማት",
      mostPopular: "በጣም ተፈላጊ",
      getStarted: "ዛሬውኑ ይጀምሩ",
      choosePlan: "አገልግሎቱን ይምረጡ",
      postUpTo3JobsLifetime: "እስከ 3 ሥራዎችን መለጠፍ (ለአንድ ጊዜ የተገደበ)",
      multiPlatformPosting: "በበርካታ መድረኮች ላይ ሥራዎችን መለጠፍ",
      browseFreelancerProfiles: "የነፃ ሙያተኞችን መገለጫ ማሰስ",
      basicMessaging: "መሠረታዊ የጽሑፍ መልእክት ልውውጥ",
      standardSupport: "መደበኛ ድጋፍ",
      accessToJobListings: "የተለጠፉ ሥራዎችን የማየት ዕድል",
      postUpTo10JobsPerMonth: "በወር እስከ 10 ሥራዎችን መለጠፍ",
      unlimitedFreelancerBrowsing: "የነፃ ሙያተኞችን መገለጫ ያለገደብ ማሰስ",
      priorityMessaging: "ቅድሚያ የሚሰጠው የጽሑፍ መልእክት ልውውጥ",
      prioritySupport: "ቅድሚያ የሚሰጠው ድጋፍ",
      advancedSearchFilters: "የላቀ የፍለጋ ማጣሪያዎች",
      jobAnalyticsDashboard: "የሥራዎች ስታቲስቲክስ ዳሽቦርድ",
      featuredJobListings: "ጎልተው የሚታዩ የሥራ ማስታወቂያዎች",
      unlimitedJobPosts: "ያለገደብ ሥራዎችን መለጠፍ",
      unlimitedFreelancerAccess: "የነፃ ሙያተኞችን መረጃ ያለገደብ የማግኘት ዕድል",
      premiumMessagingVideoCalls: "የላቀ የጽሑፍና የቪዲዮ ጥሪ መልእክት ልውውጥ",
      dedicatedSupport: "የ24/7 ሰዓት ልዩ ድጋፍ",
      advancedAnalyticsInsights: "የላቀ የስታቲስቲክስና የመረጃ ትንተና",
      featuredPromotedListings: "ጎልተውና ተስተዋውቀው የሚወጡ ማስታወቂያዎች",
      customBrandingOptions: "የራስዎን ብራንድ የማስገባት አማራጮች",
      apiAccess: "የ-API አገልግሎት ማግኘት",
      dedicatedAccountManager: "የተመደበ ልዩ የደንበኞች አገልግሎት ማናጀር",
      earlyAccessToNewFeatures: "አዳዲስ አሠራሮችን አስቀድሞ የመጠቀም ዕድል",
      frequentlyAskedQuestions: "ተደጋጋሚ ጥያቄዎች (FAQ)",
      canIChangePlansLater: "ኋላ ላይ የአገልግሎት ዓይነት መቀየር እችላለሁ?",
      canIChangePlansLaterAnswer: "አዎን። በማንኛውም ጊዜ የአገልግሎት ዓይነትዎን ማሳደግ ወይም መቀነስ ይችላሉ፤ ለውጡም በቀጣዩ የክፍያ ጊዜ ተግባራዊ ይሆናል።",
      isThereAContract: "የውል ስምምነት አለ?",
      isThereAContractAnswer: "የረጅም ጊዜ ውል አያስፈልግም። ያለ ምንም ቅጣት በማንኛውም ጊዜ ምዝገባዎን መሰረዝ ይችላሉ።",
      whatPaymentMethodsDoYouAccept: "ምን ዓይነት የክፍያ መንገዶችን ትቀበላላችሁ?",
      whatPaymentMethodsDoYouAcceptAnswer: "በአሁኑ ወቅት በቴሌብር፣ በሲቢኢ ብር (CBE Birr) እና በአዋሽ ባንክ የሞባይል ክፍያዎችን እንቀበላለን፤ ተጨማሪ የሀገር ውስጥ እና ዓለም አቀፍ አማራጮችንም ለማካተት እየሠራን ነው።",
      doYouOfferRefunds: "ክፍያ ተመላሽ ታደርጋላችሁ?",
      doYouOfferRefundsAnswer: "አዎን። ለሁሉም ክፍያ የሚጠይቁ አገልግሎቶች የ30 ቀን የክፍያ ተመላሽ መብት ይሰጣል።",
    },
    contactUs: {
      getInTouch: "ያግኙን",
      getInTouchWith: "ያግኙን",
      haveQuestions: "ስለ መለያዎ፣ ስለ ክፍያ ወይም ስለ HustleX አጠቃቀም ጥያቄዎች ካሉዎት እባክዎ ያግኙን።",
      phone: "ስልክ",
      email: "ኢሜይል",
      office: "ቢሮ",
      businessHours: "የንግድ ሰዓታት",
      monFriHours: "ሰኞ-አርብ 9AM-6PM EAT",
      respondWithin24Hours: "በ24 ሰዓት ውስጥ እንመልሳለን",
      weekendSupportAvailable: "የሳምንት ማብቂያ ድጋፍ ይገኛል",
      sendUsMessage: "መልእክት ይላኩልን",
      fullName: "ሙሉ ስም",
      emailAddress: "የኢሜይል አድራሻ",
      subject: "ርዕስ",
      message: "መልእክት",
      selectSubject: "ርዕስ ይምረጡ",
      generalInquiry: "አጠቃላይ ጥያቄ",
      technicalSupport: "የቴክኒክ ድጋፍ",
      partnership: "አጋርነት",
      billingPayments: "ክፍያ እና ክፍያዎች",
      feedback: "ግብረመልስ",
      other: "ሌላ",
      yourFullName: "ሙሉ ስምዎ",
      yourEmailPlaceholder: "your.email@example.com",
      tellUsHowWeCanHelp: "እባክዎ እንዴት ልንረዳዎ እንደምንችል ይግለጹ...",
      sending: "በመላክ ላይ...",
      sendMessage: "መልእክት ላክ",
      visitOurOffice: "ቢሯችንን ይጎብኙ",
      hustleXHQ: "የHustleX ዋና ቢሮ",
      officeLocationDescription: "ቢሯችን በአዲስ አበባ የሚገኝ ሲሆን በመላው ኢትዮጵያ ለሚገኙ ነጻ ሰራተኞች፣ ደንበኞች እና አጋሮች ድጋፍ ይሰጣል።",
      openInGoogleMaps: "በGoogle Maps ውስጥ ክፈት",
      followUs: "ይከተሉን",
      needQuickAnswers: "ፈጣን መልሶች ይፈልጋሉ?",
      checkOutFAQ: "ለተለመዱ ጥያቄዎች መልስ ለማግኘት የጥያቄዎች (FAQ) ገጻችንን ይመልከቱ።",
      visitFAQ: "FAQ ይጎብኙ",
      validationFailed: "ማረጋገጥ አልተሳካም:",
      failedToSendMessage: "መልእክት ማስተላለፍ አልተሳካም። እባክዎ እንደገና ይሞክሩ።",
      failedToSendMessageCheckConnection: "መልእክት ማስተላለፍ አልተሳካም። እባክዎ ግንኙነትዎን ይፈትሹ እና እንደገና ይሞክሩ።",
    },
    faq: {
      whatIsHustleX: "HustleX ምንድን ነው?",
      whatIsHustleXAnswer: "HustleX የኢትዮጵያ ባለሙያዎችን በዓለም ዙሪያ ካሉ ድርጅቶች ጋር የሚያገናኝ የነጻ ስራ መድረክ ነው። ደንበኞች ብቁ ባለሙያዎችን ለማግኘት እና ለመቅጠር፣ ነጻ ሰራተኞች ደግሞ ስራቸውን ለማሳየት እና ስራ ለማግኘት ይጠቀሙበታል።",
      howDoIGetStartedAsFreelancer: "እንደ ነፃ ሙያተኛ ሥራ እንዴት መጀመር ይቻላል?",
      howDoIGetStartedAsFreelancerAnswer: "መጀመር ቀላል ነው! በቀላሉ ነጻ መለያ ይፍጠሩ፣ መገለጫዎን በክህሎቶችዎ እና በልምድዎ ይሙሉ፣ እና የሚገኙ ፕሮጀክቶችን ማሰስ ይጀምሩ። ለደንበኞች ስራዎን ለማሳየት ማራኪ ፖርትፎሊዮ መፍጠር ይችላሉ።",
      howDoIPostJobAsClient: "እንደ ደንበኛ ስራ እንዴት ማስቀመጥ እችላለሁ?",
      howDoIPostJobAsClientAnswer: "እንደ ደንበኛ፣ መለያ በመፍጠር፣ 'ስራ ማስቀመጥ' ክፍል ላይ በመሄድ፣ እና ስለ ፕሮጀክትዎ ዝርዝር መረጃ ማቅረብ ስራዎችን ማስቀመጥ ይችላሉ። ይህ ዝርዝር መረጃ የሚያካትተው መስፈርቶች፣ በጀት፣ የጊዜ ሰሌዳ፣ እና የሚያስፈልጉ ክህሎቶችን ያካትታል። መድረካችን ከብቁ ነጻ ሰራተኞች ጋር ያዛምድዎታል።",
      whatAreTheFees: "የሃስልኤክስ አገልግሎት ክፍያ ስንት ነው?",
      whatAreTheFeesAnswer: "ለነጻ ሰራተኞች፣ የአገልግሎት ክፍያ አናስከፍልም። ደንበኞች ስራዎችን በነጻ ማስቀመጥ ይችላሉ። ተጨማሪ ጥቅሞች እና ዝቅተኛ ክፍያዎች ያላቸውን ፕሪሚየም አባልነት እናቀርባለን።",
      whatCategoriesAvailable: "ምን ዓይነት የስራ ምድቦች ይገኛሉ?",
      whatCategoriesAvailableAnswer: "ከ200 በላይ የተለያዩ ክህሎቶችን በዋና ዋና ምድቦች እንደሚከተለው እንሸፍናለን፡ ልማት፣ ዲዛይን፣ ግብይት፣ ጽሁፍ፣ ሞባይል ልማት፣ የንግድ ምክክር፣ ትርጉም፣ እና ብዙ ሌሎች ልዩ አገልግሎቶች።",
      howDoICommunicate: "ከነጻ ሰራተኛዬ/ደንበኛዬ እንዴት እገናኛለሁ?",
      howDoICommunicateAnswer: "መድረካችን ለደህንነቱ የተጠበቀ ግንኙነት የተገነባ የመልእክት መሳሪያዎችን ያቀርባል። ነጻ ሰራተኛው እና ደንበኛው በዚህ የመልእክት መሳሪያዎች ወይም በቀጥታ በኢሜይል ሊገናኙ ይችላሉ።",
      whatIfNotSatisfied: "ከስራው ካልደሰትሁስ?",
      whatIfNotSatisfiedAnswer: "ማንኛውንም ችግር ለመፍታት የክርክር መፍትሄ ሂደት አለን። ካልተደሰቱ፣ ማሻሻያዎችን መጠየቅ ወይም ክርክር ማመልከት ይችላሉ። የድጋፍ ቡድናችን ይመራል እና ለሁለቱም ወገኖች ፍትሃዊ መፍትሄ ለማግኘት ይሠራል።",
      canIWorkInternationally: "ከዓለም አቀፍ ደንበኞች/ነጻ ሰራተኞች መስራት እችላለሁ?",
      canIWorkInternationallyAnswer: "በጣም! HustleX የኢትዮጵያ ችሎታን ከዓለም አቀፍ ደንበኞች ጋር ያገናኛል።",
      isCustomerSupportAvailable: "የደንበኛ ድጋፍ ይገኛል?",
      isCustomerSupportAvailableAnswer: "አዎ! በ24/7 የደንበኛ ድጋፍ እናቀርባለን በእርዳታ ማዕከላችን፣ ቀጥታ ውይይት፣ እና ኢሜይል። የድጋፍ ቡድናችን ስለ ነጻ ሰራተኞች እና ደንበኞች ፍላጎቶች የተማረ ነው እና ማንኛውንም ችግር በፍጥነት ለመፍታት ይረዳል።",
      ratePlatform: "የመድረኩን ደህንነት እና ጥራት እንዴት ታረጋግጣላችሁ?",
      ratePlatformAnswer: "የተጠቃሚ መገለጫዎችን እንገመግማለን፣ የሥራ ጥራትን በደንበኞችና በባለሙያዎች ግምገማ እንከታተላለን፣ እንዲሁም ችግሮች ሲያጋጥሙ የድጋፍ ቡድናችን እገዛ ይሰጣል።",
      viewAllFaqs: "ሁሉንም ጥያቄዎች ይመልከቱ",
    },
    helpCenter: {
      title: "እርዳታ ማዕከል",
      subtitle: "መልሶችን በፍጥነት ያግኙ፣ መመሪያዎችን ያስሱ፣ ትምህርታዊ ቪዲዮዎችን ይመልከቱ፣ እና ከHustleX የተሻለ ውጤት ያግኙ።",
      searchPlaceholder: "ለእርዳታ ጽሑፎች ይፈልጉ...",
      gettingStarted: "መጀመሪያ",
      gettingStartedDesc: "መለያ ፍጠር፣ መገለጫ አዘጋጅ፣ እና መሰረታዊ ነገሮች።",
      usingHustleX: "HustleXን መጠቀም",
      usingHustleXDesc: "ስራዎች፣ ሐሳቦች፣ መልእክት፣ እና ማሰማራት።",
      billingPayments: "ክፍያ እና ክፍያዎች",
      billingPaymentsDesc: "ክፍያ ሰነዶች፣ ክፍያዎች፣ እና ክርክሮች።",
      securitySafety: "ደህንነት እና ጥበቃ",
      securitySafetyDesc: "የመለያ ጥበቃ እና ምርጥ ልምዶች።",
      freelancerSuccess: "የነጻ ሰራተኛ ስኬት",
      freelancerSuccessDesc: "ጎልተው ለመታየት እና ስራ ለማሸነፍ ምክሮች።",
      forClients: "ለደንበኞች",
      forClientsDesc: "ማሰማራት፣ ፕሮጀክቶችን ማስተዳደር፣ እና ክፍያዎች።",
      popularArticles: "ታዋቂ ጽሑፎች",
      allCategories: "ሁሉም ምድቦች",
      browseByCategory: "በምድብ ያስሱ",
      frequentlyAskedQuestions: "ተደጋግሞ የሚጠየቁ ጥያቄዎች",
      views: "እይታዎች",
      helpful: "ጠቃሚ",
      explore: "ያስሱ",
      email: "ኢሜይል",
      responseTime: "የምላሽ ጊዜ",
      within24Hours: "በ24 ሰዓት ውስጥ",
      available: "ይገኛል",
      support247: "24/7 ድጋፍ",
      viewFaq: "ጥያቄዎችን ይመልከቱ",
      readMore: "ተጨማሪ ያንብቡ",
      backToHelpCenter: "ወደ እርዳታ ማዕከል ተመለስ",
      noResultsFound: "ምንም ውጤት አልተገኘም",
      tryDifferentSearch: "የተለየ የፍለጋ ቃል ይሞክሩ",
    },
    aboutUs: {
      activeFreelancers: "ንቁ የነፃ ሙያተኞች",
      ourStory: "ታሪካችን",
      ourStoryDescription: "በእ.ኤ.አ. 2026 የተመሠረተው ሃስልኤክስ (HustleX) የተጀመረው በአንድ ግልጽ ዓላማ ነው፤ ይኸውም ብቁ የኢትዮጵያ ባለሙያዎች ዓለም አቀፍ የሥራ ዕድሎችን በቀላሉ እንዲያገኙ ማገዝ ነው። መሥራቻችን የመደበኛውን የሥራ ገበያ ፈተናዎች በቅርበት ስለተገነዘቡ፣ የነፃ ሙያ (Freelance) ሥራዎችን ተዳራሽ፣ ፍትሐዊ እና አስተማማኝ የሚያደርግ መድረክ ገንብተዋል።",
      ourMission: "ተልዕኳችን",
      ourMissionDescription: "ሃስልኤክስ (HustleX) በማደግ ላይ ያለ መድረክ ቢሆንም፣ ብቁ የኢትዮጵያ ባለሙያዎችን በዓለም ዙሪያ ካሉ ደንበኞች ጋር የሚያገናኝ የታመነ መረብ በመገንባት ላይ ይገኛል። ተልዕኳችን የኢትዮጵያ የዲጂታል የሥራ ኃይል ዓለም አቀፍ የሥራ ዕድሎችን በፍትሐዊነትና በአስተማማኝ ሁኔታ እንዲያገኝ መደገፍ ነው።",
      ourValues: "እሴቶቻችን",
      innovation: "ፈጠራ",
      innovationDesc: "ለነፃ ሙያተኞች እና ለደንበኞች ጠቃሚና ዘመናዊ አገልግሎቶችን ለማቅረብ መድረካችንን በቀጣይነት እናሻሽላለን።",
      community: "ማኅበረሰብ",
      communityDesc: "በኢትዮጵያና በውጭ አገር የሚገኙ ባለሙያዎች እና ድርጅቶች በመከባበርና በመደጋገፍ የሚሰሩበትን ማኅበረሰብ እንገነባለን።",
      excellence: "ጥራት",
      excellenceDesc: "ከፍተኛ የሥራ ጥራት ደረጃን ለመጠበቅና ቀጣይነት ያለውን ሙያዊ እድገት ለመደገፍ እንሠራለን።",
      globalReach: "ዓለም አቀፍ ተደራሽነት",
      globalReachDesc: "የኢትዮጵያውያንን ባለሙያዎች በዓለም ዙሪያ ካሉ ደንበኞችና ድርጅቶች ጋር እናገናኛለን።",
      meetOurTeam: "የቡድን አባላቶቻችንን ይተዋወቁ",
      teamFounderName: "ዮሐንስ ፍቅሬ",
      teamFrontendName: "መሠረት አያሌው",
      teamFullstackName: "ዳግም ደበበ",
      meetOurFounder: "ከመሥራቻችን ጋር ይተዋወቁ",
      founderVisionary: "የኢትዮጵያን የዲጂታል የሥራ ኃይል ለመደገፍ የተጉት የሃስልኤክስ (HustleX) መሥራች።",
      founderBio: "በኢትዮጵያ የሚገኙ ብቁ ባለሙያዎችን ሥራቸውን ከሚያከብሩ ደንበኞች ጋር ለማገናኘት ሃስልኤክስን መሥርቻለሁ። ዓላማዬ ግልጽ ነው፤ ለሁሉም ወገኖች ሥራ ማግኘትና ባለሙያ መቅጠር ቀላል፣ ፍትሐዊ እና አስተማማኝ እንዲሆን ማድረግ ነው።",
      founderName: "ዮሐንስ ፍቅሬ",
      founderRole: "መሥራች እና ዋና ሥራ አስፈጻሚ",
      ourStoryFull: "",
      joinCommunity: "እያደገ የመጣው ማኅበረሰባችን አካል ይሁኑ",
      joinCommunityDesc: "አዳዲስ ፕሮጀክቶችን የሚፈልጉ የነፃ ሙያተኛ ይሁኑ ወይም ብቁ ባለሙያዎችን የሚፈልጉ ድርጅት፣ ወደ ሃስልኤክስ (HustleX) በአክብሮት እንጋብዝዎታለን።",
      getStartedToday: "ዛሬውኑ ይጀምሩ",
      gotQuestions: "ጥያቄ አለዎት? መልሶቹ እነሆ።",
      gotQuestionsDesc: "ሰዎች በብዛት ለሚጠይቋቸው ጥያቄዎች መልሶች። ሌላ እርዳታ ይፈልጋሉ? የድጋፍ ቡድናችንን ያግኙ።",
      stillHaveQuestions: "ተጨማሪ ጥያቄዎች አሉዎት?",
      stillHaveQuestionsDesc: "የድጋፍ ቡድናችን በሃስልኤክስ (HustleX) ላይ እርስዎን ለማገዝ ዝግጁ ነው።",
      contactSupport: "ድጋፍን ያግኙ",
      visitHelpCenter: "የእርዳታ ማዕከልን ይጎብኙ",
      founderCEO: "መሥራች እና ዋና ሥራ አስፈጻሚ",
      frontendDeveloper: "የፊት-መስመር ሶፍትዌር አልሚ",
      fullstackDeveloper: "ሙሉ-ስብስብ ሶፍትዌር አልሚ",
      visionaryLeaderBio: "በቴክኖሎጂ ሥራ ፈጠራ ዘርፍ ከ5 ዓመታት በላይ ልምድ ያላቸው፣ ለኢትዮጵያ ባለሙያዎች የሥራ ዕድሎችን ለማስፋት የሚተጉ መሪ።",
      frontendDeveloperBio: "በ React፣ JavaScript፣ HTML እና CSS ልምድ ያላት፣ ግልጽና ለአጠቃቀም ምቹ የሆኑ የዌብ መተግበሪያዎችን የምትገነባ የፊት-መስመር አልሚ።",
      fullstackDeveloperBio: "ለመድረካችን እና ለማኅበረሰባችን አስተማማኝና ሊያድጉ የሚችሉ የሶፍትዌር ሥርዓቶችን የሚገነባ ሙሉ-ስብስብ አልሚ።",
    },
    signup: {
      createAccount: "መለያ ፍጠር",
      signUpWithGoogle: "በGoogle ይመዝግቡ",
      signUpWithApple: "በApple ይመዝግቡ",
      comingSoon: "",
      useYourEmail: "ኢሜይልዎን ይጠቀሙ",
      email: "ኢሜይል",
      password: "የይለፍ ቃል",
      confirmPassword: "የይለፍ ቃል ያረጋግጡ",
      firstName: "የመጀመሪያ ስም",
      lastName: "የአያት ስም",
      iWantTo: "እፈልጋለሁ:",
      findWork: "ስራ ፈልግ",
      hireFreelancers: "ነጻ ሰራተኞችን ማሰማራት",
      creatingAccount: "መለያ እየተፈጠረ ነው...",
      alreadyHaveAccount: "አስቀድመው መለያ አሎት? ኢሜይልዎን ከላይ ያስገቡ እና ይግቡ።",
      signIn: "ግባ",
      adminAccount: "የአስተዳዳሪ መለያ",
      adminPanel: "የHustleX አስተዳደር ፓነል",
      welcomeBack: "እንኳን ደህና መጡ",
      signInToYourAccount: "ወደ HustleX መለያዎ ይግቡ",
      joinToGetStarted: "ለመጀመር HustleXን ይቀላቀሉ",
      alreadyHaveAccountShort: "አስቀድመው መለያ አሎት? ",
      forgotPassword: "የይለፍ ቃል ረሱ?",
      signingIn: "እየገባን ነው...",
      accountFound: "መለያ ተገኝቷል",
      accountExistsMessage: "በዚህ ኢሜይል የተመዘገበ መለያ አለ። ማድረግ ይችላሉ:",
      continueWithExistingRole: "ከነባሪ ሚና ይቀጥሉ:",
      account: "መለያ",
      orAddNewRole: "ወይም አዲስ ሚና ይጨምሩ:",
      addFreelancerRole: "የነጻ ሰራተኛ ሚና ይጨምሩ",
      offerServices: "አገልግሎቶችዎን ይስጡ እና ስራ ያግኙ",
      add: "ጨምር",
      addClientRole: "የደንበኛ ሚና ይጨምሩ",
      hireFreelancersAndPost: "ነጻ ሰራተኞችን ማሰማራት እና ስራዎችን ማስቀመጥ",
      backToAccountSelection: "ወደ መለያ ምርጫ ተመለስ",
      signInToAddRole: "የ{role} ሚናን ለመጨመር ይግቡ",
      signInToContinue: "እንደ {role} ለመቀጠል ይግቡ",
      pleaseEnterPassword: "እባክዎ የይለፍ ቃልዎን ያስገቡ",
      passwordsDoNotMatch: "የይለፍ ቃሎች አይጣጣሙም",
      passwordRequirements: "የይለፍ ቃል ቢያንስ 8 ቁምፊዎች ሊኖረው እና ቢያንስ አንድ ፊደል እና አንድ ቁጥር ሊይዝ ይገባል",
      accountAlreadyExists: "በዚህ ኢሜይል የተመዘገበ መለያ አለ። እባክዎ ከላይ ካሉት አካውንቶች ይምረጡ።",
      failedToCreateAccount: "መለያ መፍጠር አልተሳካም። እባክዎ እንደገና ይሞክሩ።",
      tooManyRequests: "በጣም ብዙ ጥያቄዎች። እባክዎ ትንሽ ይጠብቁ እና እንደገና ይሞክሩ።",
      invalidEmailOrPassword: "ልክ ያልሆነ ኢሜይል ወይም የይለፍ ቃል። እባክዎ እንደገና ይሞክሩ።",
      googleSignupFailed: "በGoogle መመዝገብ አልተሳካም: {error}",
      googleSignupComingSoon: "በGoogle መመዝገብ በቅርብ ጊዜ ይተገበራል። እባክዎ ኢሜይል/የይለፍ ቃል ይጠቀሙ።",
    },
    login: {
      login: "ግባ",
      signInWithGoogle: "በGoogle ይግቡ",
      signInWithApple: "በApple ይግቡ",
      comingSoon: "",
      useYourEmail: "ኢሜይልዎን ይጠቀሙ",
      email: "ኢሜይል",
      password: "የይለፍ ቃል",
      forgotPassword: "የይለፍ ቃል ረሱ?",
      signingIn: "እየገባን ነው...",
      signIn: "ግባ",
      dontHaveAccount: "መለያ የሎትም?",
      signUp: "ይመዝገቡ",
      incorrectEmailOrPassword: "ልክ ያልሆነ ኢሜይል ወይም የይለፍ ቃል። እባክዎ እንደገና ይሞክሩ።",
      googleLoginFailed: "በGoogle መግባት አልተሳካም",
      googleLoginComingSoon: "በGoogle መግባት በቅርብ ጊዜ ይተገበራል። እባክዎ ኢሜይል/የይለፍ ቃል ይጠቀሙ።",
      failedToAddRole: "ሚና ማከል አልተሳካም። እባክዎ እንደገና ይሞክሩ።",
    },
    postJob: {
      postAJob: "ስራ ለጥፍ",
      createJobListing: "የስራ ዝርዝርዎን ይፍጠሩ",
      checkingAuthentication: "ማረጋገጥ እየተፈተነ ነው...",
      jobTitle: "የስራ ርዕስ *",
      enterJobTitle: "የስራ ርዕስ ያስገቡ",
      companyName: "የኩባንያ ስም *",
      enterCompanyName: "የኩባንያ ስም ያስገቡ",
      category: "ምድብ *",
      selectCategory: "ምድብ ይምረጡ",
      jobType: "የስራ አይነት *",
      selectJobType: "የስራ አይነት ይምረጡ",
      experienceLevel: "የልምድ ደረጃ *",
      selectExperience: "የልምድ ደረጃ ይምረጡ",
      salaryRange: "የደመወዝ ክልል *",
      enterSalaryRange: "የደመወዝ ክልል ያስገቡ (ለምሳሌ: 50,000-70,000 ETB)",
      description: "መግለጫ *",
      enterDescription: "የስራ መግለጫ ያስገቡ",
      deadline: "መጨረሻ ቀን *",
      selectDeadline: "መጨረሻ ቀን ይምረጡ",
      workLocation: "የስራ ቦታ *",
      selectWorkLocation: "የስራ ቦታ ይምረጡ",
      skills: "የሚያስፈልጉ ችሎታዎች",
      selectSkills: "የሚያስፈልጉ ችሎታዎች ይምረጡ",
      gender: "የጾታ ምርጫ",
      selectGender: "የጾታ ምርጫ ይምረጡ",
      vacancies: "የባዶ ቦታዎች ብዛት",
      enterVacancies: "የባዶ ቦታዎች ብዛት ያስገቡ",
      address: "አድራሻ",
      enterAddress: "አድራሻ ያስገቡ",
      country: "ሀገር *",
      selectCountry: "ሀገር ይምረጡ",
      city: "ከተማ",
      enterCity: "ከተማ ያስገቡ",
      jobLink: "የስራ አገናኝ (አማራጭ)",
      enterJobLink: "የስራ አገናኝ ያስገቡ (ካለ)",
      visibility: "እይታ",
      public: "የህዝብ",
      private: "የግል",
      postJob: "ስራ ለጥፍ",
      posting: "እየተለጠፈ ነው...",
      errorPostingJob: "ስራ ለመለጠፍ ስህተት።",
      lifetimeLimitReached: "ይህ የህይወት ጊዜ ገደብ ነው። ተጨማሪ ስራዎችን ለመለጠፍ የክፍያ እቅድ ማሻሻል አለብዎት።",
      upgradeToPostMore: "ስራዎችን ለመቀጠል እቅድዎን ያሻሽሉ።",
      upgradePlan: "እቅድ አሻሽል",
      required: "ያስፈልጋል",
      createAttractiveListing: "ምርጥ ችሎታዎችን ለማግኘት ማራኪ የስራ ዝርዝር ይፍጠሩ",
      canPostJobs: "✅ ስራዎችን መለጠፍ ይችላሉ",
      cannotPostJobs: "❌ ስራዎችን መለጠፍ አይችሉም",
      lifetimeJobsPosted: "ለህይወት ጊዜ የተለጠፉ ስራዎች:",
      totalJobsPosted: "ጠቅላላ የተለጠፉ ስራዎች:",
      monthlyJobsPosted: "ወርሃዊ የተለጠፉ ስራዎች:",
      unlimitedLabel: "ገደብ የለሽ",
      remainingLabel: "ቀሪ",
      expiresLabel: "የሚያበቃ:",
      upgradeMessage: "ስራዎችን ለመለጠፍ እቅድዎን ያሻሽሉ።",
      freeTrialLimitReached: "ነጻ ሙከራ ገደብ ደረሰ",
      upgradeRequired: "ማሻሻያ ያስፈልጋል",
      jobLimitMessage: "የስራ መለጠፍ ገደብዎ ላይ ደርሰዋል። ምርጥ ችሎታዎችን ለመቅጠር የክፍያ እቅድ ያሻሽሉ።",
      needHelp: "እገዛ ይፈልጋሉ?",
      contactSupport: "የድጋፍ ቡድናችንን ያግኙ",
      jobDetails: "የስራ ዝርዝሮች",
      jobSite: "የስራ ገጽ",
      selectJobSite: "የስራ ገጽ ይምረጡ",
      jobSector: "የስራ ዘርፍ",
      selectJobSector: "የስራ ዘርፍ ይምረጡ",
      educationalQualification: "የትምህርት ብቃት (አማራጭ)",
      selectEducation: "ትምህርት ይምረጡ",
      highSchool: "ሁለተኛ ደረጃ ትምህርት ቤት",
      associateDegree: "አጋር ዲግሪ",
      bachelorsDegree: "የመጀመሪያ ዲግሪ",
      mastersDegree: "ማስተርስ ዲግሪ",
      professionalCertification: "ሙያዊ ምስክር ወረቀት",
      otherEducation: "ሌላ",
      genderPreferenceLabel: "የጾታ ምርጫ *",
      selectGenderPref: "ጾታ ይምረጡ",
      jobDeadlineOptional: "የስራ መጨረሻ ቀን (አማራጭ)",
      defaultDays: "ነባሪ: 15 ቀናት",
      vacanciesOptional: "ባዶ ቦታዎች (አማራጭ)",
      numberOfVacancies: "የባዶ ቦታዎች ብዛት",
      skillsAndExpertise: "ችሎታዎች እና ሙያ",
      maxLeft: "ከፍተኛ 6",
      maximumSkillsReached: "ከፍተኛ ችሎታዎች ደረሱ",
      typeToSearchSkills: "ችሎታዎችን ለመፈለግ ይተይቡ...",
      noSkillsMatching: "ችሎታዎች አልተገኙም",
      allSkillsSelected: "ሁሉም ችሎታዎች ተመርጠዋል",
      tellUsAboutJob: "ስለ ስራዎ ይንገሩን",
      jobDescriptionLabel: "የስራ መግለጫ *",
      quickTip: "ፈጣን ምክር! በHustleX ላይ ከፍተኛ ችሎታዎችን ለመሳብ ጥራት ያለው የስራ ማስታወቂያ ይፍጠሩ!!",
      charsLeft: "ፊደላት ቀሪ",
      workLocationSection: "የስራ ቦታ",
      countryLabel: "ሀገር",
      cityLabel: "ከተማ *",
      enterCityPlaceholder: "ከተማ ያስገቡ",
      workAddressOptional: "የስራ አድራሻ (አማራጭ)",
      enterWorkAddress: "የስራ አድራሻ ያስገቡ",
      additionalInfo: "ተጨማሪ መረጃ",
      compensationTypeLabel: "የደመወዝ/ካሳ አይነት *",
      selectCompensationType: "የካሳ አይነት ይምረጡ",
      compensationAmountLabel: "የደመወዝ/ካሳ መጠን እና ምንዛሬ (አማራጭ)",
      addSalaryPlaceholder: "ደመወዝ ያስገቡ...",
      publicLabel: "የህዝብ",
      jobLinkOptional: "የስራ አገናኝ (አማራጭ)",
      goBack: "ተመለስ",
      continueBtn: "ቀጥል",
      postingBtn: "እየተለጠፈ ነው...",
      freeTrial: "ነጻ ሙከራ",
    },
    roleSelection: {
      chooseYourRole: "ሚናዎን ይምረጡ",
      selectHowToUse: "HustleXን እንዴት መጠቀም እንደሚፈልጉ ይምረጡ",
      freelancerTitle: "ነጻ ሰራተኛ",
      freelancerDesc: "ስራ ያግኙ፣ ፖርትፎሊዮዎን ይገንቡ እና ስራዎን ያሳድጉ",
      clientTitle: "ደንበኛ",
      clientDesc: "ስራዎችን ይለጥፉ፣ ምርጥ ባለሙያዎችን ይቅጠሩ እና ቡድንዎን ያስተዳድሩ",
      adminTitle: "አስተዳዳሪ",
      adminDesc: "መድረኩን፣ ተጠቃሚዎችን እና ይዘቶችን ያስተዳድሩ",
      failedToSetRole: "ሚና ማዘጋጀት አልተሳካም። እባክዎ እንደገና ይሞክሩ።",
      notAuthorizedAdmin: "የአስተዳዳሪ ባህሪያትን ለመጠቀም ፈቃድ የለዎትም።",
    },
    blog: {
      searchPostsPlaceholder: "ጽሑፎችን ይፈልጉ...",
      loading: "በመጫን ላይ…",
      noPostsFound: "ምንም ጽሑፍ አልተገኘም።",
      edit: "አርትዕ",
      delete: "ሰርዝ",
      deleting: "በመሰረዝ ላይ...",
      confirmDelete: "ይህን የብሎግ ጽሑፍ መሰረዝ እንደሚፈልጉ እርግጠኛ ነዎት?",
      deleteFailed: "የብሎግ ጽሑፉን መሰረዝ አልተሳካም: ",
      all: "ሁሉም",
    },
    accountSettings: {
      title: "የመለያ ቅንብሮች",
      profilePicture: "የመገለጫ ፎቶ *",
      uploadProfilePicture: "የመገለጫ ፎቶ ይጫኑ",
      recommendedSize: "እርስዎን የሚወክል ፎቶ ይምረጡ። የሚመከር መጠን: 400x400px",
      chooseImage: "ምስል ይምረጡ",
      uploadCv: "CV ይጫኑ (PDF/DOC) *",
      portfolioUrl: "የፖርትፎሊዮ አድራሻ (URL) *",
      profileInformation: "የመገለጫ መረጃ",
      firstName: "የመጀመሪያ ስም *",
      lastName: "የአያት ስም *",
      email: "ኢሜይል *",
      phone: "ስልክ *",
      enterPhone: "የስልክ ቁጥር ያስገቡ",
      location: "ቦታ *",
      locationPlaceholder: "ከተማ፣ ሀገር",
      linkedin: "LinkedIn",
      github: "GitHub",
      accountStatus: "የመለያ ሁኔታ",
      selectYourStatus: "ሚናዎን ይምረጡ *",
      freelancerLabel: "ነጻ ሰራተኛ",
      freelancerDesc: "ክህሎትዎን እና አገልግሎትዎን ያቅርቡ",
      clientLabel: "ደንበኛ",
      clientDesc: "ብቁ ነጻ ሰራተኞችን ይቅጠሩ",
      saving: "በማስቀመጥ ላይ...",
      completeRegistration: "ምዝገባውን ያጠናቅቁ",
      isRequired: "ያስፈልጋል",
      profilePictureRequired: "የመገለጫ ፎቶ ያስፈልጋል",
      cvRequired: "CV ያስፈልጋል",
      portfolioUrlRequired: "የፖርትፎሊዮ አድራሻ ያስፈልጋል",
      savedSuccess: "ቅንብሮች በተሳካ ሁኔታ ተቀምጠዋል! አሁን እንደ ነጻ ሰራተኛ ተመዝግበዋል።",
      saveFailed: "ቅንብሮችን ማስቀመጥ አልተሳካም",
    },
    dashboards: {
      overview: "አጠቃላይ እይታ",
      browseJobs: "ስራዎችን ያስሱ",
      myApplications: "የእኔ ማመልከቻዎች",
      messages: "መልእክቶች",
      profile: "መገለጫ",
      applications: "ማመልከቻዎች",
      myJobs: "የእኔ ስራዎች",
      findFreelancers: "ነጻ ሰራተኞችን ያግኙ",
      freelancerTitle: "የነጻ ሰራተኛ ዳሽቦርድ",
      freelancerSubtitle: "ማመልከቻዎችዎን ይከታተሉ፣ ክፍት ሥራዎችን ይመልከቱ እና ሥራዎን ያስተዳድሩ።",
      jobsAvailable: "የሚገኙ ስራዎች",
      jobsWon: "ያሸነፏቸው ስራዎች",
      rating: "ደረጃ",
      availability: "ዝግጁነት",
      notSet: "አልተዘጋጀም",
      recentActivity: "የቅርብ ጊዜ እንቅስቃሴ",
      noRecentActivity: "እስካሁን የቅርብ ጊዜ እንቅስቃሴ የለም። ለማመልከት ክፍት ሥራዎችን ይመልከቱ።",
      skillDemand: "የክህሎት ፍላጎት",
      openings: "ክፍት ቦታዎች",
      topLocations: "ከፍተኛ አካባቢዎች",
      opportunities: "እድሎች",
      performanceOverview: "የአፈጻጸም አጠቃላይ እይታ",
      profileViews: "የመገለጫ እይታዎች",
      completed: "የተጠናቀቁ",
      successRate: "የስኬት መጠን",
      earnings: "ገቢ",
      loadingJobs: "ስራዎችን በመጫን ላይ...",
      noJobsFound: "በአሁኑ ጊዜ ምንም ሥራ አልተገኘም። እባክዎ ቆይተው ይመልከቱ።",
      hiringTitle: "የቅጥር ዳሽቦርድ",
      hiringSubtitle: "የሥራ ማስታወቂያዎችን ያስተዳድሩ፣ አመልካቾችን ይገምግሙ እና የቅጥር ሂደትዎን ይከታተሉ።",
      activeJobs: "ንቁ ስራዎች",
      hired: "የተቀጠሩ",
      responseTime: "የምላሽ ጊዜ",
      monthlyTrends: "ወርሃዊ አዝማሚያዎች",
      categoryPerformance: "የምድብ አፈጻጸም",
      quickActions: "ፈጣን እርምጃዎች",
      viewApplications: "ማመልከቻዎችን ይመልከቱ",
      reviewPendingApps: "የቀረቡ ማመልከቻዎችን ይገምግሙ",
      postNewJob: "አዲስ ስራ ይለጥፉ",
      createJobPosting: "አዲስ የሥራ ማስታወቂያ ያውጡ",
      activeOpportunities: "ንቁ እድሎች",
      avgMarketRate: "አማካይ የገበያ ዋጋ",
      myJobsSubtitle: "የለጠፏቸውን የሥራ ማስታወቂያዎች ያስተዳድሩ እና ይከታተሉ።",
      noJobsPostedYet: "እስካሁን የተለጠፈ ሥራ የለም",
      startByPostingFirstJob: "ማመልከቻዎችን መቀበል ለመጀመር የመጀመሪያውን የሥራ ማስታወቂያ ያውጡ።",
      postYourFirstJob: "የመጀመሪያ ሥራዎን ይለጥፉ",
    },
    jobListings: {
      smartFilters: "ብልህ ማጣሪያዎች",
      findPerfectMatch: "ለእርስዎ ተስማሚ የሆነውን ስራ ያግኙ",
      searchPlaceholder: "ስራዎችን ወይም ምድቦችን ይፈልጉ...",
      clearAllFilters: "ሁሉንም ማጣሪያዎች አጽዳ",
      categories: "ምድቦች",
      jobTypes: "የስራ አይነቶች",
      workLocation: "የስራ ቦታ",
      experienceLevel: "የልምድ ደረጃ",
      educationLevel: "የትምህርት ደረጃ",
      genderPreference: "የጾታ ምርጫ",
      budgetRange: "የበጀት ክልል",
      duration: "የጊዜ ቆይታ",
      visibility: "እይታ",
      openFilters: "ማጣሪያዎችን ክፈት",
      premiumJobListings: "የላቁ የስራ ዝርዝሮች",
      discoverFreelancer: "ለእርስዎ የተዘጋጁ እድሎችን ያግኙ",
      discoverClient: "ለፕሮጀክቶችዎ ምርጥ ባለሙያዎችን ያግኙ",
      jobsFound: "የተገኙ ስራዎች",
      allJobs: "ሁሉም ስራዎች",
    },
    jobDetails: {
      backToJobs: "ወደ ስራዎች ተመለስ",
      publicJob: "የህዝብ ስራ",
      privateJob: "የግል ስራ",
      type: "አይነት",
      positions: "ክፍት ቦታዎች",
      additionalInformation: "ተጨማሪ መረጃ",
      jobSite: "የስራ ገጽ",
      jobSector: "የስራ ዘርፍ",
      applicationDeadline: "የማመልከቻ መጨረሻ ቀን",
      jobNotFound: "ስራው አልተገኘም። ምናልባት ተሰርዟል ወይም የለም።",
      linkCopied: "የስራው አገናኝ ወደ ቅንጥብ ሰሌዳ ተቀድቷል!",
    },
    profilesAndApps: {
      loadingCompanyProfile: "የኩባንያ መገለጫ በመጫን ላይ...",
      companyNotFound: "ኩባንያው አልተገኘም",
      industry: "ዘርፍ",
      openJobs: "ክፍት ስራዎች",
      memberSince: "አባል የሆኑበት",
      connect: "ይገናኙ",
      visitWebsite: "ድር ጣቢያ ይጎብኙ",
      noActiveJobsByClient: "በአሁኑ ጊዜ በዚህ ደንበኛ የተለጠፉ ንቁ የስራ ማስታወቂያዎች የሉም።",
      budgetPay: "በጀት / ክፍያ",
      companyProfileTitle: "የኩባንያ መገለጫ",
      verified: "የተረጋገጠ",
      companyLogo: "የኩባንያ አርማ",
      companyInformation: "የኩባንያ መረጃ",
      privateClient: "የግል ደንበኛ",
      selectIndustry: "ዘርፍ ይምረጡ",
      selectCompanySize: "የኩባንያ መጠን ይምረጡ",
      legalDocuments: "ህጋዊ ሰነዶች",
      tradeLicenseUploaded: "የንግድ ፈቃድ ተጭኗል",
      companyVerified: "ኩባንያው ተረጋግጧል",
      saveCompanyProfile: "የኩባንያ መገለጫ አስቀምጥ",
      loadingProProfile: "የሙያ መገለጫ በመጫን ላይ...",
      profileNotFound: "መገለጫው አልተገኘም",
      goBack: "ተመለስ",
      messageFreelancer: "ለነጻ ሰራተኛው መልእክት ላክ",
      inviteToJob: "ወደ ስራ ይጋብዙ",
      jobPendingApproval: "ስራው ማረጋገጫ በመጠባበቅ ላይ ነው",
      postJobToInvite: "ለመጋበዝ ስራ ይለጥፉ",
      rate: "ዋጋ",
      tenure: "ልምድ",
      status: "የስራ ሁኔታ",
      education: "ትምህርት",
      connectAndContact: "ይገናኙ እና ያግኙ",
      portfolioSite: "የፖርትፎሊዮ ገጽ",
      linkedinProfile: "የLinkedIn መገለጫ",
      githubProfile: "የGitHub መገለጫ",
      personalWebsite: "የግል ድር ጣቢያ",
      downloadCvResume: "CV / Resume ያውርዱ",
      professionalBiography: "የሙያ ታሪክ",
      coreTechStack: "ዋና ክህሎቶች እና ቴክኖሎጂ",
      category: "ምድብ",
      companyLabel: "ኩባንያ:",
      appliedLabel: "ያመለከቱበት:",
      locationLabel: "ቦታ:",
      noAdditionalDetails: "ተጨማሪ ዝርዝር መረጃ የለም።",
      fetchingApplications: "ማመልከቻዎችዎን በመጫን ላይ...",
      myApplications: "የእኔ ማመልከቻዎች",
      noApplicationsFound: "ምንም ማመልከቻ አልተገኘም",
      downloadCv: "CV አውርድ",
      viewPortfolio: "ፖርትፎሊዮ ይመልከቱ",
      portfolio: "ፖርትፎሊዮ",
      message: "መልእክት",
      feedback: "ግብረመልስ",
      edit: "አርትዕ",
      delete: "ሰርዝ",
      applicationsManagement: "የማመልከቻዎች አስተዳደር",
      manageApplicationsSubtitle: "ከነጻ ሰራተኞች የቀረቡ የሥራ ማመልከቻዎችን ይገምግሙ እና ያስተዳድሩ።",
      searchAppsPlaceholder: "በሥራ ርዕስ፣ በኢሜይል ወይም በሽፋን ደብዳቤ ይፈልጉ...",
      filters: "ማጣሪያዎች",
      allApplications: "ሁሉም ማመልከቻዎች",
      pending: "በመጠባበቅ ላይ",
      inReview: "በግምገማ ላይ",
      hired: "ተቀጥሯል",
      rejected: "ውድቅ ተደርጓል",
      tryAdjustingSearchFilters: "ተዛማጅ ውጤት አልተገኘም። እባክዎ ፍለጋዎን ወይም ማጣሪያዎችን ያስተካክሉ።",
      applicationsWillAppear: "ነጻ ሰራተኞች ለሥራ ማስታወቂያዎችዎ ሲያመለክቱ ማመልከቻዎች እዚህ ይታያሉ።",
      allJobs: "ሁሉም ስራዎች",
      copiedToClipboard: "ወደ ቅንጥብ ሰሌዳ ተቀድቷል!",
      copyPhoneNumber: "የስልክ ቁጥር ቅዳ",
      loadingDashboard: "ዳሽቦርድዎን በመጫን ላይ...",
      matched: "ተዛማጅ:",
      totalApplications: "ጠቅላላ ማመልከቻዎች",
      liveData: "ቀጥታ መረጃ",
      completedProjects: "የተጠናቀቁ ፕሮጀክቶች",
      totalEarnings: "ጠቅላላ ገቢ",
      profileViews: "የመገለጫ እይታዎች",
      about: "ስለ እኔ",
      workExperience: "የስራ ልምድ",
      workSetupAndPreferences: "የስራ ሁኔታ እና ምርጫዎች",
      experienceLevel: "የልምድ ደረጃ",
      preferredArrangement: "ተመራጭ የስራ አቀማመጥ",
      contractFullTime: "ኮንትራት / የሙሉ ጊዜ",
      skills: "ክህሎቶች",
      certifications: "የምስክር ወረቀቶች",
      preferredJobTypes: "ተመራጭ የስራ አይነቶች",
      links: "አገናኞች",
    },
    secondaryPages: {
      lessThan1Month: "ከ1 ወር በታች",
      moreThan3Months: "ከ3 ወር በላይ",
      visibilityLabel: "እይታ:",
      publicLabel: "የህዝብ",
      privateLabel: "የግል",
      experience: "ልምድ",
      education: "ትምህርት",
      gender: "ጾታ",
      category: "ምድብ",
      jobSite: "የስራ ገጽ",
      jobSector: "የስራ ዘርፍ",
      compensation: "ክፍያ",
      visibility: "እይታ",
      enterAdminBlog: "ወደ አስተዳዳሪ ብሎግ ይግቡ",
      title: "ርዕስ",
      featuredImage: "ዋና ምስል",
      content: "ይዘት",
      loading: "በመጫን ላይ...",
      blogPostNotFound: "የብሎግ ጽሑፉ አልተገኘም",
      loadingBlogPost: "የብሎግ ጽሑፍ በመጫን ላይ...",
      editBlogPost: "የብሎግ ጽሑፍ አርትዕ",
      backToBlog: "ወደ ብሎግ ተመለስ",
      loadingAccount: "መለያዎን በመጫን ላይ...",
      sharePhoneTitle: "ስልክ ቁጥርዎን ያጋሩ?",
      registrationSuccessful: "ምዝገባው ተሳክቷል!",
      fillDetails: "ለመጀመር ዝርዝሮችዎን ይሙሉ",
      email: "ኢሜይል",
      firstName: "የመጀመሪያ ስም",
      lastName: "የአያት ስም",
      dateOfBirth: "የትውልድ ቀን",
      country: "ሀገር",
      city: "ከተማ",
      loadingDirectory: "ብጁ ማውጫ በመጫን ላይ...",
      directoryLandingPage: "የማውጫ መግቢያ ገጽ",
      activePool: "ንቁ ባለሙያዎች",
      averagePay: "አማካይ ክፍያ",
      avgOnboarding: "አማካይ መጀመሪያ ጊዜ",
    },
    adminPages: {
      signOut: "ውጣ",
      openModule: "ሞጁሉን ክፈት",
      enterBlogStudio: "ወደ ብሎግ ስቱዲዮ ይግቡ",
      freelancer: "ነጻ ሰራተኛ",
      primarySkill: "ዋና ክህሎት",
      location: "ቦታ",
      completed: "የተጠናቀቁ",
      joined: "የተቀላቀሉበት",
      actions: "እርምጃዎች",
      view: "ይመልከቱ",
      delete: "ሰርዝ",
      enterJobModeration: "ወደ ስራ ማጽደቂያ ይግቡ",
      loadingPendingJobs: "በመጠባበቅ ላይ ያሉ ስራዎችን በመጫን ላይ...",
      approve: "አጽድቅ",
      decline: "ውድቅ አድርግ",
      emailLabel: "ኢሜይል:",
      nameLabel: "ስም:",
      phoneLabel: "ስልክ:",
      roleLabel: "ሚና:",
      paymentReceipt: "የክፍያ ደረሰኝ",
      failedToLoadImage: "ምስሉን መጫን አልተቻለም",
    },
    apiDocs: {
      badge: "ኦፊሴላዊ የገንቢዎች ሰነድ",
      title: "የHustleX ኤፒአይ (API) እና የአጠቃቀም መመሪያ",
      subtitle: "ለተመዘገቡ የHustleX ተጠቃሚዎች የተዘጋጀ የማረጋገጫ ቁልፍ፣ የአጠቃቀም ደንቦች እና ቴክኒካዊ መመሪያ።",
      letterHeading: "ለገንቢዎች እና ለአጋር አካላት የተላለፈ ኦፊሴላዊ መልእክት",
      letterGreeting: "ውድ ገንቢ፣",
      letterBody1: "ከHustleX ጋር ስለሚያደርጉት ትብብር እናመሰግናለን። የHustleX ኤፒአይ አገልግሎት የሚሰጠው በአክብሮት ለተመዘገቡ እና የቴክኒክ፣ የደህንነት እና የአጠቃቀም ደንቦቻችንን ለሚያከብሩ ተጠቃሚዎች ብቻ ነው።",
      letterBody2: "ማንኛውንም አገልግሎት ከማገናኘትዎ በፊት ከዚህ በታች የተዘረዘሩትን ደንቦች በጥንቃቄ ያንብቡ። የኤፒአይ ቁልፍዎ መለያዎን የሚወክል በመሆኑ በቁልፍዎ ለሚላኩ ጥያቄዎች ሁሉ ኃላፊነት ይወስዳሉ።",
      letterClosing: "ከሰላምታ ጋር፣",
      letterSignature: "የHustleX መድረክ አስተዳደር",
      credentialsTitle: "የእርስዎ የኤፒአይ ቁልፍ",
      apiKeyLabel: "የማረጋገጫ ቁልፍ (API Key)",
      showKey: "ቁልፉን አሳይ",
      hideKey: "ቁልፉን ደብቅ",
      copyKey: "ቁልፉን ቅዳ",
      copiedKey: "ተቀድቷል",
      securityNoticeLabel: "የደህንነት ማሳሰቢያ:",
      securityNoticeText: "ይህን ቁልፍ በሚስጥር ይያዙት፤ በፍጹም በፊት-መስመር ኮድ ወይም በሕዝብ ማከማቻዎች ላይ አያጋሩት። ይህ ቁልፍ ያለው ማንኛውም ሰው በመለያዎ ስም መጠቀም ይችላል።",
      usageTitle: "የአጠቃቀም ምሳሌ",
      rulesTitle: "የኤፒአይ ደንቦች እና የአጠቃቀም መመሪያ",
      rulesSubtitle: "ሁሉም ውህደቶች የሚከተሉትን የአሠራር እና የደህንነት ደንቦች ማክበር አለባቸው፦",
      rule1Title: "1. የቁልፍ ሚስጥራዊነት",
      rule1Desc: "የኤፒአይ ቁልፍዎን ደህንነቱ በተጠበቀ የሰርቨር አካባቢ ውስጥ ብቻ ያስቀምጡ። ለሶስተኛ ወገኖች አያጋሩ ወይም በኮድ ማከማቻ ላይ አያስቀምጡ።",
      rule2Title: "2. የፍጥነት ገደብ እና ፍትሐዊ አጠቃቀም",
      rule2Desc: "ጥያቄዎችን በተመጣጣኝ መጠን ይላኩ። መረጃን በጅምላ መቅዳት (scraping) ወይም የመድረኩን አሠራር የሚያስተጓጉል ተደጋጋሚ ጥያቄ መላክ የተከለከለ ነው።",
      rule3Title: "3. የመረጃ ግላዊነት እና ፈቃድ",
      rule3Desc: "የሥራ፣ የመገለጫ እና የማመልከቻ መረጃዎችን ለተፈቀደለት ዓላማ ብቻ ይጠቀሙ። ያለ ፈቃድ የተጠቃሚ መረጃን ማከማቸት፣ መሸጥ ወይም ማሰራጨት በጥብቅ የተከለከለ ነው።",
      rule4Title: "4. የተከለከሉ ተግባራት",
      rule4Desc: "ኤፒአዩን ያልተፈለጉ የጅምላ መልእክቶችን ለመላክ፣ የቅጥር ደንቦችን ለመጣስ ወይም ያልተፈቀዱ የመድረክ ክፍሎችን ለመሞከር አይጠቀሙበት።",
      rule5Title: "5. የደንብ ማስከበር",
      rule5Desc: "እነዚህ ደንቦች ከተጣሱ HustleX የኤፒአይ መዳረሻን የመሰረዝ ወይም መለያውን የማገድ መብቱ የተጠበቀ ነው።",
      endpointsTitle: "ዋና ዋና የኤፒአይ መስመሮች",
      endpointsSubtitle: "በእያንዳንዱ ጥያቄ ላይ Authorization: Bearer <API_KEY> እና Content-Type: application/json ያካትቱ።",
      statusCodesTitle: "መደበኛ የምላሽ ኮዶች",
      generateNewKey: "አዲስ የኤፒአይ ቁልፍ ፍጠር",
      keyNamePlaceholder: "የቁልፍ ስም (ለምሳሌ፡ ዋና ሰርቨር)",
      createdAtLabel: "የተፈጠረበት ቀን",
      revokeKey: "ሰርዝ",
      activeKeyBadge: "ንቁ",
    },
    components: {
      achievementBadges: "የስኬት ባጆች",
      signOut: "ውጣ",
      loadingProfile: "መገለጫ በመጫን ላይ...",
      completeClientProfile: "የደንበኛ ዳሽቦርድን ለመጠቀም እባክዎ የኩባንያ መገለጫዎን ያጠናቅቁ",
      clientProfileSetup: "የደንበኛ መገለጫ ማዘጋጃ",
      companyInformation: "የኩባንያ መረጃ",
      addLogo: "አርማ ጨምር",
      clickUploadLogo: "የኩባንያ አርማ ለመጫን ይጫኑ",
      fileSizeLimit: "JPG, PNG እስከ 5MB",
      removeLogo: "አርማ አስወግድ",
      findEliteFreelancers: "ከፍተኛ ነጻ ሰራተኞችን ያግኙ",
      viewMyJobs: "ስራዎቼን ይመልከቱ",
      postAJob: "ስራ ይለጥፉ",
      checkStatus: "ሁኔታ ይመልከቱ",
      message: "መልእክት",
      freelancerMode: "የነጻ ሰራተኛ ሁነታ",
      clientMode: "የደንበኛ ሁነታ",
      switchToClient: "ወደ ደንበኛ ቀይር",
      switchToFreelancer: "ወደ ነጻ ሰራተኛ ቀይር",
      addRole: "ጨምር",
      modeSuffix: "ሁነታ",
      hrDashboard: "የቅጥር ዳሽቦርድ",
      freelancerDashboard: "የነጻ ሰራተኛ ዳሽቦርድ",
      profile: "መገለጫ",
      lightMode: "ብርሃን ሁነታ",
      darkMode: "ጨለማ ሁነታ",
      logout: "ውጣ",
      clientFeedback: "የደንበኛ ግብረመልስ",
      edit: "አርትዕ",
      delete: "ሰርዝ",
      contactAndLinks: "መገናኛ እና አገናኞች",
      reviewYourProfile: "መገለጫዎን ይገምግሙ",
      basicInformation: "መሰረታዊ መረጃ",
      nameLabel: "ስም:",
      emailLabel: "ኢሜይል:",
      phoneLabel: "ስልክ:",
      locationLabel: "ቦታ:",
      professionalDetails: "የሙያ ዝርዝሮች",
      categoryLabel: "ምድብ:",
      completeFreelancerProfile: "ዳሽቦርዱን ለመጠቀም እባክዎ የነጻ ሰራተኛ መገለጫዎን ያጠናቅቁ",
      freelancerProfileSetup: "የነጻ ሰራተኛ መገለጫ ማዘጋጃ",
      addPhoto: "ፎቶ ጨምር",
      clickUploadPhoto: "የመገለጫ ፎቶ ለመጫን ይጫኑ",
      fieldOfStudyRequired: "የትምህርት መስክ ያስፈልጋል",
      addWorkExperience: "የስራ ልምድ ጨምር",
      sendMessage: "መልእክት ላክ",
      reply: "መልስ",
      copy: "ቅዳ",
      forward: "አስተላልፍ",
      pin: "ሰካ",
      pinnedMessage: "የተሰካ መልእክት",
      download: "አውርድ",
      prev: "ቀዳሚ",
      next: "ቀጣይ",
      loading: "በመጫን ላይ...",
    },
  },
  ti: {
    nav: {
      home: "መንሳፈፍ",
      aboutUs: "ብዛትና",
      exploreJobs: "ስራታት ምርምር",
      pricing: "ዋጋ",
      blog: "ብሎግ",
      faq: "ሕቶታት",
      howItWorks: "ከመዓልቲ ይሰርሕ",
      contact: "ርኸብና",
      findFreelancers: "ናጻ ሰራሕተኛታት ርኸብ",
      logIn: "እቶ",
      signUp: "ተመዝግብ",
    },
    hero: {
      title: "ብብልሓት ስርሑ።",
      titleHighlight: "ብቕልጣፈ ተዓወቱ።",
      subtitle: "ንንግድታት ምስ ብቑዓት ኢትዮጵያውያን ሞያውያን የራኽብ",
      subtitleHighlight: "ብ200+ ክእለታት።",
      getStarted: "ጅምር",
      findTalent: "ክእለት ርኸብ",
      joinAsFreelancer: "ከነጻ ሰራተኛ እንደ ተቀላቀል",
      findJobs: "ስራታት ርኸብ",
      hireTalent: "ክኢላ ቆጽር",
      workTypes: {
        all: "ኩሉ",
        remote: "ብርሕቐት",
        fullTime: "ምሉእ ግዜ",
        contract: "ብውዕል",
      },
      searchPlaceholderJobs: "ክእለታት፣ ስራታት ወይ ፕሮጀክታት ድለ (ንኣብነት React, UI/UX)...",
      searchPlaceholderTalent: "ናጻ ሰራሕተኛታት ብክእለት ድለ (ምእታው የድሊ)...",
      exploreJobs: "ስራታት ዳህስስ",
      signInToHire: "ንምቑጻር እቶ",
      popularLabel: "ፍሉጣት:",
      popularChips: {
        reactNext: "React እና Next.js",
        uiUxDesign: "UI/UX ዲዛይን",
        mobileApps: "ናይ ሞባይል መተግበሪታት",
        aiData: "AI እና ዳታ",
        videoEditing: "ናይ ቪድዮ ኣርትዖት",
      },
      recentSearches: "ናይ ቀረባ ድለያታት",
      clear: "ኣጽሪ",
      matchingSuggestions: "ዝመሳሰሉ ሓሳባት",
      trendingSkills: "ህቡባት ክእለታት",
      postAJob: "ስራ ለጥፍ",
      signInRequired: "ምእታው የድሊ",
      myDashboard: "ዳሽቦርደይ",
    },
    features: {
      title: "ስለምን HustleX?",
      subtitle: "ኣብ ነጻ ስራ ዕዳጋ ንምዕዋት ዘድልየካ ዅሉ",
      postJobs: {
        title: "ስራታት ብቐሊል ኣርእይ",
        desc: "ስራታት ኣብ ደቂቃታት ውሽጢ ፍጠርን ኣሕተምን። ንፕሮጀክትካ ዝሰማማዕ ነጻ ሰራሕተኛ ርኸብ።",
      },
      findTalent: {
        title: "ዝለዓለ ክእለት ርኸብ",
        desc: "ኣብ ሺሕታት ዝቝጸር ብክእለት ዝተሰልጡ ባለሙያታት ምርምር እና ኣብ ፕሮጀክትታትካ ንምስራሕ ዝዳለዉ።",
      },
      securePayments: {
        title: "ዘረጋግጽ ክፍሊት",
        desc: "ንኽልቲ ወገናት ሰናይን ኣማኒን ናይ ክፍሊት ስርዓት።",
      },
      realTimeChat: {
        title: "ብቕጽበት ርክብ",
        desc: "ምስ ጋንታኻን ነጻ ሰራሕተኛታትን ብቐሊል ተዛረብ፣ ቪድዮ ጻውዒት ተጠቐምን ተተኣሳስርን።",
      },
    },
    categories: {
      title: "ብክፍሊ ምርምር",
      subtitle: "ኣብ ዓውድኻ ነጻ ሰራሕተኛታት ርኸብ",
      freelancers: "ነጻ ሰራሕተኛታት",
      popularCategories: "ዝዓበየ ነጻ ስራ ክፍሊታት",
      development: "ልማት",
      design: "ዲዛይን",
      marketing: "ግብይት",
      mobile: "ሞባይል",
      writing: "ጽሑፍ",
      translation: "ትርጉም",
      business: "ንግድ",
      consulting: "ምክክር",
      adminSupport: "ድጋፍ አስተዳደር",
      eliteFreelancers: "ዝለዓለ ነጻ ሰራሕተኛታት",
      aiAndData: "AI ን ዳታን",
      videoAndAudio: "ቪድዮን ኦድዮን",
      ecommerce: "ኢ-ኮሜርስ",
      customerSupport: "ደንበኛታት ድጋፍ",
      lifestyleAndHealth: "ኣነባብራን ጥዕናን",
      financeAndLegal: "ፋይናንስን ሕግን",
      engineeringAndArch: "ምህንድስናን አርክቴክቸርን",
      cybersecurityAndIT: "ሳይበር ድሕነትን ኣይቲን",
      educationAndTutoring: "ትምህርትን ምምሃርን",
      photographyAndVisuals: "ፎቶግራፍን ምስልታትን",
      exploreSubtitle: "ንጡፋት ዕድላትን ዝተረጋገጹ ክኢላታትን ንምርኣይ ዝኾነ ምድብ ይጠውቑ።",
      viewMore: "ተወሳኺ ርኣይ",
      showLess: "ዝወሓደ ኣርኢ",
      viewProfile: "መግለጺ ርኣይ",
      signInToViewProfile: "መግለጺ ንምርኣይ ይእተዉ",
      searchFreelancersPlaceholder: "ስም፣ ክእለት፣ ቦታ ድለዩ...",
      topRated: "ላዕለዋይ ደረጃ",
      viewAndHireTalent: "ክኢላ ርኣዩን ቁጸሩን",
      signInToHire: "ንምቑጻር ይእተዉ",
      freelancersSuffix: "ነጻ ሰራሕተኛታት",
      clickViewProfile: "ምሉእ ዝርዝር ንምርኣይ መግለጺ ርኣይ ይጠውቑ።",
      signInToViewFull: "ምሉእ መግለጺ ነጻ ሰራሕተኛታት ንምርኣይን ንምቑጻርን ይእተዉ።",
      noFreelancersIn: "ኣብ {category} ገና ዝተዘርዘሩ ነጻ ሰራሕተኛታት የለዉን።",
      noFreelancersMatching: 'ኣብ {category} ምስ "{query}" ዝሰማማዕ ነጻ ሰራሕተኛ የለን።',
    },
    testimonials: {
      title: "ተጠቀምቲ እንታይ ይብሉ?",
      subtitle: "ኣብ HustleX ዝሰርሑ ነጻ ሰራሕተኛታትን ንግድታትን ተቐላቐሉ",
      user1: {
        name: "መሳይ ኣ.",
        role: "ዋና ኣማሓዳሪ፡ ቶኔተር (Tonetor)",
        quote: "ኣብ ክንዲ ሰሙናት ምምራጽ፡ ዘድልየና ሶፍትዌር ኣማዕባሊ ኣብ 3 መዓልቲ ረኺብና።"
      },
      user2: {
        name: "መሰረት ኣ.",
        role: "ዌብ ኣልሚ (Web Developer)",
        quote: "ብዝፈትዎም ፕሮጀክታት እናሰራሕኩ ኣታዊይ ብሰለስተ ዕጽፊ ከዕብዮ ክኢለ እየ።"
      },
      user3: {
        name: "ሳራ ም.",
        role: "ኣመሓዳሪ ፕሮጀክት",
        quote: "ብHustleX ዝቖጸርክዎም ሞያውያን ኩሎም ጽፉፍ ስራሕ ብግዜኦም ኣረኪቦም።"
      }
    },
    howItWorks: {
      title: "ከመይ ይሰራሕ",
      subtitle: "ካብ ምድላይ ስራሕ ክሳብ ክፍሊት ብ4 ቀለልቲ ስጉምትታት።",
      videoSubtitle: "HustleX",
      steps: {
        step1: { title: "🔍 ስራሕቲ ድለዩ", desc: "ብኣስራሕቲ ዝወጹ ናጻ ስራሕቲ ተመልከቱ፤ ምስ ክእለትኩም ዝሰማማዕ ንምርካብ መጽረዪታት ተጠቐሙ።" },
        step2: { title: "📝 ኣመልክቱ ወይ ለጥፉ", desc: "ናጻ ሰራሕተኛታት ምስ ክእለቶም ንዝሰማማዕ ስራሕ የመልክቱ፤ ዓማዊል ድማ ዝርዝር፣ በጀትን ግዜን ብምእታው ስራሕ ይልጥፉ።" },
        step3: { title: "💬 ተራኸቡን ስርሑን", desc: "ኣብቲ መድረኽ ብቐጥታ ተዘራረቡ፣ ከይዲ ስራሕ ተኸታተሉ፣ ዝተወድአ ስራሕ ድማ ኣረክቡ።" },
        step4: { title: "💰 ክፍሊትኩም ተቐበሉ", desc: "ዓሚል ነቲ ስራሕ ምስ ኣጽደቖ፡ ክፍሊት ብቐጥታ ምስ ዓሚልኩም ክተሰማምዑ ትኽእሉ።" },
      },
      findJobs: "ስራሕቲ ድለዩ",
      postAJob: "ስራሕ ለጥፉ",
    },
    companies: {
      trustedBy: "ንዝለዓለ",
      companies: "ኩባንያታት ተኣማንዩ",
    },
    cta: {
      title: "ንመጀመሪያ ዝዳለኻ ዲኻ?",
      subtitle: "ኣብ ኢትዮጵያ ብሓባር ዝሰርሑ ነጻ ሰራሕተኛታትን ትካላትን ተቐላቐሉ።",
      subtitleHighlight: "ኣካውንትካ ኣብ ደቓይቕ ፍጠር።",
      getStarted: "ሎሚ ጀምር",
      learnMore: "ዝያዳ ምሕባር",
      findDreamWork: "ዕላማ ስራ ርኸብ",
    },
    footer: {
      api: "ኤፒአይ",
      siteMap: "ካርታ መርበብ",
      description: "HustleX - ክእለት ምስ ኣጋጣሚ ኣብ ኢትዮጵያን ካብኡ ንላዕሊ ምራኸብ።",
      quickLinks: "ቀልጢፍ ኣገናኝ",
      resources: "ምንጪ",
      followUs: "ተኸተልና",
      allRightsReserved: "ኩሉ መሰላት ዝተሓልዩ እዮም።",
      forClients: "ንደንበኛታት",
      forFreelancers: "ንነጻ ሰራሕተኛታት",
      company: "ኩባንያ",
      howToHire: "ከመይ ጌርካ ከቀጥር",
      talentMarketplace: "ክእለት ዕዳጋ",
      howToFindWork: "ከመይ ጌርካ ስራ ርኸብ",
      freelanceJobs: "ነጻ ስራታት",
      aboutUs: "ብዛትና",
      careers: "ስራታት",
      contactUs: "ርኸብና",
      helpCenter: "ማዕከል ሓገዝ",
      blog: "ብሎግ",
      community: "ማሕበረሰብ",
      madeWith: "ብ",
      inEthiopia: "ኢትዮጵያ ውስጥ ተሰርሐ",
    },
    chatBot: {
      greeting: "ሰላም! 👋 ኣነ HustleX AI እየ። ስራሕ ምልጣፍ፣ ሰራሕተኛ ምድላይ፣ ኮንትራት ምፍጣር፣ ማይልስቶን ምክትታል፣ ክፍሊት፣ ፕሮፋይል ምምሕያሽ፣ ናይ ቢድ ስትራተጂን ካልእን ክሕግዘኩም እኽእል። እንታይ ክትፈልጡ ትደልዩ?",
      placeholder: "ብዛዕባ HustleX ንኹሉ ሕቶ ሓቱ...",
      thinking: "ይሓስብ ኣሎ...",
      online: "ኣብ መስመር",
      aiThinking: "AI ይሓስብ ኣሎ..."
    },
    common: {
      language: "ቋንቋ",
      darkMode: "ጸሊም ሞድ",
      loading: "እትጭን...",
      error: "ጌጋ",
      success: "ተሳኪዑ",
    },
    payment: {
      backToPricing: "ናብ ዋጋ ምምላስ",
      completePayment: "ክፍሊትካ ዛዕም",
      choosePaymentMethod: "ንምቝጻር ዝተመርጽካ ናይ ክፍሊት መዳይ ምረጽ",
      payWithTelebirr: "ብቴሌብር ሞባይል ገንዘብ ክፍሊት",
      phoneNumber: "ቁጽሪ ስልኪ",
      enterPhoneNumber: "ቁጽሪ ስልኪኻ ኣእቱ",
      enterPhoneNumberPlaceholder: "ቁጽሪ ስልኪኻ ኣእቱ",
      continue: "ቀጻሊ",
      paymentRequestSent: "ናይ ክፍሊት ሕቶ ተልእኩ",
      paymentRequestSentTo: "ናይ ክፍሊት ሕቶ ናብ",
      checkPhoneAndEnterPin: "በጃኻ ስልኪኻ ርአን ነቲ ክፍሊት ንምርግጋጽ PIN ኣእቱ።",
      waitingForConfirmation: "ንምርግጋጽ ክፍሊት ተጠባበቕ...",
      paymentSuccessful: "ክፍሊት ተሳኪዑ!",
      subscriptionActivated: "ናይ ምቝጻር ምዝገባኻ ተግብሪ ኮይኑ ኣሎ።",
      redirectingToDashboard: "ናብ ዳሽቦርድ ይኸይድ ኣሎ...",
      planSummary: "ማጠቃለዊ ዕቅድ",
      mobileMoneyPayment: "ክፍሊት ሞባይል ገንዘብ",
      back: "ተመለስ",
      stepPhoneNumber: "ቁጽሪ ስልኪ",
      stepPaymentProcess: "ክፍሊት ኣብ ሂደት",
      stepConfirmation: "ምርግጋጽ",
      confirmPayment: "ክፍሊት ፈጽመ",
      paymentPendingApproval: "ክፍሊት ንግምገማ ቀሪቡ። እቲ ምዝገባ ምስ ጸደቀ ንጡፍ ክኸውን እዩ።",
      selectBank: "ናይ ክፍሊት መዳይ ምረጽ",
    },
    stats: {
      happyClients: "ደስ ዝብሉ ደንበኛታት",
      successProjects: "ዝዓወቱ ፕሮጀክትታት",
      projectsCompleted: "ዝዛዕሙ ፕሮጀክትታት",
      successRate: "ምዕራፍ ዕወት",
    },
    pricing: {
      chooseYourPlan: "ዝሰማማዐኩም ኣገልግሎት",
      plan: "ሓርዩ",
      currency: "ብር",
      selectPerfectPlan: "ንድልየት ትካልኩም ዝሰማማዕ ናይ ኣገልግሎት ዓይነት ሓርዩ። ብነፃ ጀሚርኩም ብዝደለኹም ጊዜ ደረጃኹም ከተዕብዩ ትኽእሉ።",
      startFreeOrUpgrade: "ብነፃ ጀሚርኩም ብዝደለኹም ጊዜ ደረጃኹም ከተዕብዩ ትኽእሉ።",
      freeTrial: "ነፃ ናይ ፈተነ ጊዜ",
      basicPlan: "መደበኛ ኣገልግሎት",
      premiumPlan: "ላዕለዋይ ኣገልግሎት",
      forever: "ንሓዋሩ",
      perMonth: "በቢወርሑ",
      perfectForGettingStarted: "ንሓደሽቲ ተጠቀምቲ ዝሰማማዕ",
      forGrowingBusinesses: "ንዝዓብዩ ዘለዉ ንግድታት",
      forEnterpriseNeeds: "ንዓበይቲ ትካላት",
      mostPopular: "ብጣዕሚ ፍሉጥ",
      getStarted: "ሕጂ ጀምሩ",
      choosePlan: "ኣገልግሎት ሓርዩ",
      postUpTo3JobsLifetime: "ክሳብ 3 ስራሕቲ ምልጣፍ (ንሓደ ጊዜ ዝተወሰነ)",
      multiPlatformPosting: "ብብዙሓት መድረኻት ስራሕቲ ምልጣፍ",
      browseFreelancerProfiles: "ናይ ናጻ ሰራሕተኛታት ፕሮፋይል ምርኣይ",
      basicMessaging: "መሠረታዊ ናይ ጽሑፍ መልእኽቲ ምልውዋጥ",
      standardSupport: "መደበኛ ሓገዝ",
      accessToJobListings: "ዝተለጥፉ ስራሕቲ ናይ ምርኣይ ዕድል",
      postUpTo10JobsPerMonth: "በቢወርሑ ክሳብ 10 ስራሕቲ ምልጣፍ",
      unlimitedFreelancerBrowsing: "ናይ ናጻ ሰራሕተኛታት ፕሮፋይል ብዘይገደብ ምርኣይ",
      priorityMessaging: "ቀዳምነት ዘለዎ ናይ ጽሑፍ መልእኽቲ ምልውዋጥ",
      prioritySupport: "ቀዳምነት ዘለዎ ሓገዝ",
      advancedSearchFilters: "ዝበለጸ ናይ ምድላይ መጽረዪታት (filters)",
      jobAnalyticsDashboard: "ናይ ስራሕቲ ስታቲስቲክስ ዳሽቦርድ",
      featuredJobListings: "ጎሊፆም ዝርኣዩ ናይ ስራሕ ማስታወቂያታት",
      unlimitedJobPosts: "ብዘይገደብ ስራሕቲ ምልጣፍ",
      unlimitedFreelancerAccess: "ናይ ናጻ ሰራሕተኛታት ሓበሬታ ብዘይገደብ ናይ ምርካብ ዕድል",
      premiumMessagingVideoCalls: "ዝበለጸ ናይ ጽሑፍን ቪዲዮ ጻውዒትን መልእኽቲ ምልውዋጥ",
      dedicatedSupport: "ናይ 24/7 ሰዓት ፍሉይ ሓገዝ",
      advancedAnalyticsInsights: "ዝበለጸ ናይ ስታቲስቲክስን ሓበሬታን ትንተና",
      featuredPromotedListings: "ጎሊፆም ተደጊፎም ዝወጹ ማስታወቂያታት",
      customBrandingOptions: "ናይ ባዕልኹም ብራንድ ናይ ምእታው ኣማራጽታት",
      apiAccess: "ናይ API ኣገልግሎት ምርካብ",
      dedicatedAccountManager: "ዝተመደበ ፍሉይ ናይ ደንበኛታት ኣገልግሎት ማናጀር",
      earlyAccessToNewFeatures: "ሓደሽቲ ኣሰራርሓታት ኣቐዲምካ ናይ ምጥቃም ዕድል",
      frequentlyAskedQuestions: "ተደጋጋሚ ሕቶታት (FAQ)",
      canIChangePlansLater: "ድሕሪ ሕጂ ናይ ኣገልግሎት ዓይነት ክቕይር እኽእልዶ?",
      canIChangePlansLaterAnswer: "እወ። ብዝደለኹም ጊዜ ናይ ኣገልግሎት ዓይነትኩም ከተዕብዩ ወይ ክትቅንሱ ትኽእሉ፤ ለውጡ ድማ ኣብ ዝቕጽል ናይ ክፍሊት ጊዜኹም ይትግበር።",
      isThereAContract: "ናይ ውዕል ስምምዕ ኣሎዶ?",
      isThereAContractAnswer: "ናይ ነዊሕ ጊዜ ውዕል ኣየድልን። ብዘይ ሓደ መቕጻዕቲ ብዝደለኹም ጊዜ ምዝገባኹም ከተቋርጹ ትኽእሉ።",
      whatPaymentMethodsDoYouAccept: "በየኖት ናይ ክፍሊት ኣገባባት ትቕበሉ?",
      whatPaymentMethodsDoYouAcceptAnswer: "ኣብዚ ሕጂ እዋን ብቴሌብር፣ ሲቢኢ ብር (CBE Birr) እና ኣዋሽ ባንክ ናይ ሞባይል ክፍሊት ንቕበል። ተወሳኺ ናይ ውሽጢ ዓድን ዓለምለኻውን ኣማራጺታት ንምውሳኽ ንሰርሕ ኣለና።",
      doYouOfferRefunds: "ክፍሊት ተመላሲ ትገብሩዶ?",
      doYouOfferRefundsAnswer: "እወ። ንኹሎም ክፍሊት ዝሓቱ ኣገልግሎታት ናይ 30 መዓልቲ መምለሲ ክፍሊት መሰል ይወሃብ።",
    },
    contactUs: {
      getInTouch: "ርኸብና",
      getInTouchWith: "ርኸብና",
      haveQuestions: "ብዛዕባ ሕሳብኩም፣ ክፍሊት ወይ ኣጠቓቕማ HustleX ሕቶታት እንተለኩም በጃኹም ርኸቡና።",
      phone: "ስልኪ",
      email: "ኢመይል",
      office: "ቢሮ",
      businessHours: "ናይ ንግዲ ሰዓታት",
      monFriHours: "ሰኑይ-ዓርቢ 9AM-6PM EAT",
      respondWithin24Hours: "ኣብ 24 ሰዓታት ውስጥ ንመልስ",
      weekendSupportAvailable: "ድጋፍ ናይ ሰንበት ኣሎ",
      sendUsMessage: "መልእኽቲ ሰዲዱልና",
      fullName: "ምሉእ ስም",
      emailAddress: "ኢመይል ኣድራሻ",
      subject: "ርእሲ",
      message: "መልእኽቲ",
      selectSubject: "ርእሲ ምረጥ",
      generalInquiry: "ናይ ሓፈሻዊ ሕቶ",
      technicalSupport: "ድጋፍ ቴክኒካዊ",
      partnership: "ኣጋርነት",
      billingPayments: "ክፍሊት እና ክፍሊት",
      feedback: "ርእይቶ",
      other: "ካልእ",
      yourFullName: "ምሉእ ስምኻ",
      yourEmailPlaceholder: "your.email@example.com",
      tellUsHowWeCanHelp: "በጃኹም ከመይ ከም እንሕግዘኩም ግለጹልና...",
      sending: "ይሰደድ ኣሎ...",
      sendMessage: "መልእኽቲ ስደዱ",
      visitOurOffice: "ቤት ጽሕፈትና ብጽሑ",
      hustleXHQ: "ዋና ቤት ጽሕፈት HustleX",
      officeLocationDescription: "ቤት ጽሕፈትና ኣብ ኣዲስ ኣበባ ዝርከብ ኮይኑ፡ ኣብ መላእ ኢትዮጵያ ንዝርከቡ ነጻ ሰራሕተኛታት፣ ዓማዊልን መሻርኽትን ይድግፍ።",
      openInGoogleMaps: "ኣብ Google Maps ክፈት",
      followUs: "ተኸተሉና",
      needQuickAnswers: "ቅልጡፍ መልሲ ትደልዩዶ?",
      checkOutFAQ: "ንተለመዱ ሕቶታት መልሲ ንምርካብ ገጽ ሕቶታት (FAQ) ተመልከቱ።",
      visitFAQ: "FAQ ተጎብኡ",
      validationFailed: "ማረጋገጥ ኣይተሳኪዑን:",
      failedToSendMessage: "መልእኽቲ ምስዳድ ኣይተሳኪዑን። በጃኻ እንደገና ፈትን።",
      failedToSendMessageCheckConnection: "መልእኽቲ ምስዳድ ኣይተሳኪዑን። በጃኻ ርክብኻ ፈትን እና እንደገና ፈትን።",
    },
    faq: {
      whatIsHustleX: "HustleX እንታይ እዩ?",
      whatIsHustleXAnswer: "HustleX ናይ ኢትዮጵያ ሞያውያን ምስ ኣብ መላእ ዓለም ዝርከቡ ትካላት ዘራኽብ መድረኽ ነጻ ስራሕ እዩ። ደንበኛታት ብቑዓት ሰባት ንምርካብን ንምቑጻርን፣ ነጻ ሰራሕተኛታት ድማ ስርሖም ንምርኣይን ስራሕ ንምርካብን ይጥቀሙሉ።",
      howDoIGetStartedAsFreelancer: "ከም ናጻ ሰራሕተኛ ብኸመይ ክጅምር ይኽእል?",
      howDoIGetStartedAsFreelancerAnswer: "መጀመሪያ ቀሊል እዩ! ብቐሊል ነጻ ኣካውንት ፍጠሩ፣ መገለጻኹም ብክህሎትኹም እና ብልምድኹም ምሉእ ግበሩ፣ ናይ ክፍሊት ሓበሬታኹም ኣዘውትሩ፣ እና ኣብ ትርከብ ፕሮጀክትታት ምድላይ ጀምሩ። ንምትኩ ደንበኛታት ስራኹም ንምርኣይ ኣስደሳቲ የስራ ማስታወሻ እውን ክፍጠሩ ትኽእሉ።",
      howDoIPostJobAsClient: "ከንግዳዊ ደንበኛ ከመይ ጌርኩም ስራ ክልጥፉ ይኽእሉ?",
      howDoIPostJobAsClientAnswer: "ከንግዳዊ ደንበኛ፣ ኣካውንት ብምፍጣር፣ 'ስራ ምልጥፍ' ክፍሊ ናብ ምኻድ፣ እና ብዛዕባ ፕሮጀክትኹም ዝርዝር ሓበሬታ ምሃብ ስራታት ክትልጥፉ ትኽእሉ። እዚ ዝርዝር ሓበሬታ መስፈርትታት፣ በጀት፣ ናይ ጊዜ ሰሌዳ፣ እና ዘድልዩ ክህሎታት የጠቓልል። መድረኻና ምስ ብቑዓት ነጻ ሰራሕተኛታት ይዛምድኩም።",
      whatAreTheFees: "ክፍሊት ኣገልግሎት ሃስልኤክስ ክንደይ እዩ?",
      whatAreTheFeesAnswer: "ንነጻ ሰራሕተኛታት፣ ናይ ኣገልግሎት ክፍሊት ኣይንከፍልን። ደንበኛታት ስራታት ብነጻ ክልጥፉ ይኽእሉ። ተወሳኺ ጥቕሚታት እና ዝቐንዐ ክፍሊትታት ዘለዎም ፕሪሚየም ኣባልነት እውን ንህብ። (ብቅርብ ጊዜ ይመጽእ)",
      whatCategoriesAvailable: "እንታይ ዓይነት የስራ ክፍሊታት ኣለዉ?",
      whatCategoriesAvailableAnswer: "ከ200 በላይ የተለያዩ ክህሎታት ኣብ ዋና ዋና ክፍሊታት ከም እዚ ዝስዕብ ንደግፍ፡ ልማት፣ ዲዛይን፣ ግብይት፣ ጽሑፍ፣ ሞባይል ልማት፣ ናይ ንግዲ ምክክር፣ ትርጉም፣ እና ብዙሕ ካልኦት ልዩ ኣገልግሎታት።",
      howDoICommunicate: "ምስ ነጻ ሰራሕተኛይ/ደንበኛይ ከመይ ጌርኩም ክገናኝ ይኽእሉ?",
      howDoICommunicateAnswer: "መድረኻና ንደህንነቱ ዝተጠበቀ ግንኙነት ዝተገንባ የመልእኽት መሳሪያታት የህብ። ነጻ ሰራሕተኛው እና ደንበኛው በዚ የመልእኽት መሳሪያታት ወይ በቀጥታ በኢመይል ክገናኙ ይኽእሉ።",
      whatIfNotSatisfied: "ካብ ስራ እንተ ዘይደስኩም?",
      whatIfNotSatisfiedAnswer: "ንኹሉ ጸገማት ንምቅልጥፍ ናይ ክርክር መፍትሒ ሂደት ኣለና። እንተ ዘይደስኩም፣ ማሻሻያታት ምሕታት ወይ ክርክር ምልኣኽ ትኽእሉ። ናይ ድጋፍ ጋንታና ይመራል እና ንክልቲኦም ወገናት ፍትሓዊ መፍትሒ ንምርካብ ይሰርሕ።",
      canIWorkInternationally: "ምስ ዓለም አቀፍ ደንበኛታት/ነጻ ሰራሕተኛታት ክሰርሕ ይኽእል ድየ?",
      canIWorkInternationallyAnswer: "ብግሁድ! HustleX ናይ ኢትዮጵያ ችሎታ ምስ ዓለም አቀፍ ደንበኛታት ይራኸብ።",
      isCustomerSupportAvailable: "የደንበኛ ድጋፍ ኣሎ?",
      isCustomerSupportAvailableAnswer: "እወ! በ24/7 የደንበኛ ድጋፍ ንህብ በእርዳታ ማእከላትና፣ ቀጥታ ውይይት፣ እና ኢመይል። ናይ ድጋፍ ጋንታና ብዛዕባ ነጻ ሰራሕተኛታት እና ደንበኛታት ድለይቲ ዝፈልጥ እዩ እና ንኹሉ ጸገማት ብፍጥነት ንምፍታሕ ይሕግዝ።",
      ratePlatform: "ጽሬትን ደህንነትን መድረኽ ከመይ ተረጋግፁ?",
      ratePlatformAnswer: "ፕሮፋይል ተጠቀምቲ ንምርምር፣ ጽሬት ስራሕ ብገምጋም ዓማዊልን ሰራሕተኛታትን ንከታተል፣ ጸገም እንተጋጠመ ድማ ጋንታ ደገፍና ይሕግዝ።",
      viewAllFaqs: "ኩሎም ሕቶታት ርኣዩ",
    },
    helpCenter: {
      searchPlaceholder: "ንጽሑፋት ሓገዝ ድለይ...",
      gettingStarted: "መጀመሪያ",
      gettingStartedDesc: "ኣካውንት ፍጠር፣ መገለጻ ኣዘውትር፣ እና መሰረታዊ ነገራት።",
      usingHustleX: "HustleX ምጥቃም",
      usingHustleXDesc: "ስራታት፣ ሐሳባት፣ መልእኽቲ፣ እና ምስማር።",
      billingPayments: "ክፍሊት እና ክፍሊት",
      billingPaymentsDesc: "ክፍሊት ሰነዳት፣ ክፍሊት፣ እና ክርክር።",
      securitySafety: "ደህንነት እና ደህንነት",
      securitySafetyDesc: "ናይ ኣካውንት ምክልኻል እና ምርጥ ልምዲታት።",
      freelancerSuccess: "ናይ ነጻ ሰራሕተኛ ስኬት",
      freelancerSuccessDesc: "ንምብራር እና ስራ ንምዕዋት ምክርታት።",
      forClients: "ንደንበኛታት",
      forClientsDesc: "ምስማር፣ ፕሮጀክትታት ምምሕዳር፣ እና ክፍሊት።",
      popularArticles: "ታዋቂ ጽሑፎች",
      allCategories: "ኩሎም ክፍሊታት",
      browseByCategory: "ብክፍሊ ምርምር",
      frequentlyAskedQuestions: "ብተደጋጊሞም ዚጠየቁ ሕቶታት",
      views: "እይታታት",
      helpful: "ሓጋዚ",
      explore: "ዳህስስ",
      email: "ኢመይል",
      responseTime: "ግዜ መልሲ",
      within24Hours: "ኣብ ውሽጢ 24 ሰዓት",
      available: "ይርከብ",
      support247: "24/7 ደገፍ",
      viewFaq: "ሕቶታት ርኣይ",
      readMore: "ተወሳኺ ኣንብብ",
      backToHelpCenter: "ናብ ማእከል ሓገዝ ተመለስ",
      noResultsFound: "ውጽኢት ኣይተረኽበን",
      tryDifferentSearch: "ካልእ ናይ ፍለጋ ቃል ፈትን",
    },
    aboutUs: {
      activeFreelancers: "ንጡፋት ነጻ ሰራሕተኛታት",
      ourStory: "ታሪኽና",
      ourStoryDescription: "ኣብ 2026 ዝተመስረተ HustleX ብንጹር ዕላማ እዩ ተጀሚሩ፦ ብቑዓት ኢትዮጵያውያን ሞያውያን ናብ ዓለምለኻዊ ዕድላት ስራሕ ክበጽሑ ንምሕጋዝ። መስራቲና ናይ ልሙድ ዕዳጋ ስራሕ ጸገማት ብቐረባ ስለ ዝረኣዩ፡ ነጻ ስራሕ ተበጻሒ፣ ፍትሓውን እሙንን ዝገብር መድረኽ ፈጢሮም።",
      ourMission: "ተልእኾና",
      ourMissionDescription: "HustleX ገና እናዓበየ ዝኸይድ ዘሎ መድረኽ እኳ እንተኾነ፡ ብቑዓት ኢትዮጵያውያን ሞያውያን ምስ ኣብ መላእ ዓለም ዝርከቡ ዓማዊል ዘራኽብ እሙን መርበብ ኣብ ምህናጽ ይርከብ። ዕላማና ንዲጂታላዊ ሓይሊ ስራሕ ኢትዮጵያ ብፍትሓውን እሙንን መንገዲ ናብ ዓለምለኻዊ ስራሕ ምድጋፍ እዩ።",
      ourValues: "ክብርታትና",
      innovation: "ምህዞ",
      innovationDesc: "ንነጻ ሰራሕተኛታትን ዓማዊልን ግብራውን ዘመናውን መሳርሒታት ንምቕራብ መድረኽና ብቐጻሊ ነመሓይሽ።",
      community: "ማሕበረሰብ",
      communityDesc: "ኣብ ኢትዮጵያን ካብኣ ወጻእን ሞያውያንን ትካላትን ብኣኽብሮትን ብምትሕግጋዝን ዝሰርሑሉ ማሕበረሰብ ንሃንጽ።",
      excellence: "ብሉጽነት",
      excellenceDesc: "ልዑል ደረጃ ጽሬት ንምሕላውን ቀጻሊ ሞያዊ ዕብየት ንምድጋፍን ንሰርሕ።",
      globalReach: "ዓለምለኻዊ ተበጻሕነት",
      globalReachDesc: "ኢትዮጵያውያን ሞያውያን ምስ ኣብ መላእ ዓለም ዝርከቡ ዓማዊልን ትካላትን ነራኽብ።",
      meetOurTeam: "ጋንታና ተላለዩ",
      teamFounderName: "Yohannes Fikre",
      teamFrontendName: "Messeret Ayalew",
      teamFullstackName: "Dagim Debebe",
      founderCEO: "መስራትን ዋና ፈጻሚ ስራሕን",
      frontendDeveloper: "ናይ ቅድሚት ገጽ ሶፍትዌር ኣማዕባሊ",
      fullstackDeveloper: "ሙሉእ ስብስብ ሶፍትዌር ኣማዕባሊ",
      visionaryLeaderBio: "ኣብ ቴክኖሎጂ ዕዮ ፈጠራ ልዕሊ 5 ዓመት ልምዲ ዘለዎም፣ ንኢትዮጵያውያን ሞያውያን ዕድላት ንምስፋሕ ዝጽዕሩ መራሒ።",
      frontendDeveloperBio: "ብReact፣ JavaScript፣ HTMLን CSSን ክእለት ዘለዋ፣ ንጹራትን ምላሽ ዝህቡን ናይ ዌብ መተግበሪታት እትሃንጽ ናይ ቅድሚት ገጽ ኣማዕባሊት።",
      fullstackDeveloperBio: "ንመድረኽናን ማሕበረሰብናን እሙናትን ክዓብዩ ዝኽእሉን መፍትሒታት ዝሃንጽ ሙሉእ ስብስብ ኣማዕባሊ።",
      meetOurFounder: "ምስ መስራቲና ተላለዩ",
      founderVisionary: "መስራቲ HustleX፡ ንዲጂታላዊ ሓይሊ ስራሕ ኢትዮጵያ ንምድጋፍ ዝተወፈየ።",
      founderBio: "ኣብ ኢትዮጵያ ዝርከቡ ብቑዓት ሞያውያን ምስቶም ስርሖም ዘኽብሩ ዓማዊል ንምርኻብ HustleX መስሪተ። ዕላማይ ንጹር እዩ፦ ስራሕ ምርካብን ሞያውያን ምቑጻርን ንኹሎም ወገናት ንጹር፣ ፍትሓውን እሙንን ምግባር እዩ።",
      founderName: "Yohannes Fikre",
      founderRole: "መስራትን ዋና ፈጻሚ ስራሕን",
      ourStoryFull: "",
      joinCommunity: "ኣብ ዝዓቢ ዘሎ ማሕበረሰብና ተጸንበሩ",
      joinCommunityDesc: "ሓደሽቲ ፕሮጀክትታት እትደልዩ ነጻ ሰራሕተኛታት ትኹኑ ወይ ብቑዓት ሞያውያን እትደልዩ ትካላት፡ ናብ HustleX ብኣኽብሮት ንዕድመኩም።",
      getStartedToday: "ሎሚ ጀምሩ",
      gotQuestions: "ሕቶ ኣለኩምዶ? መልስታት እነሆ።",
      gotQuestionsDesc: "ሰባት ብተደጋጋሚ ንዝሓትዎም ሕቶታት መልሲ። ካልእ ሓገዝ የድልየኩምዶ? ናይ ደገፍ ጋንታና ተራኸቡ።",
      stillHaveQuestions: "ተወሳኺ ሕቶታት ኣለኩምዶ?",
      stillHaveQuestionsDesc: "ናይ ደገፍ ጋንታና ኣብ HustleX ንምሕጋዝኩም ድሉው እዩ።",
      contactSupport: "ናይ ደገፍ ጋንታ ተራኸቡ",
      visitHelpCenter: "ማእከል ሓገዝ በጽሑ",
    },
    signup: {
      createAccount: "ኣካውንት ፍጠር",
      signUpWithGoogle: "ብGoogle ተመዝግብ",
      signUpWithApple: "ብApple ተመዝግብ",
      comingSoon: "(ኣብ ቀረባ እዋን ክመጽእ)",
      useYourEmail: "ኢመይልካ ተጠቐም",
      email: "ኢመይል",
      password: "መሕለፊ ቃል",
      confirmPassword: "መሕለፊ ቃል ኣረጋግጽ",
      firstName: "ናይ መጀመሪያ ስም",
      lastName: "ናይ ኣያት ስም",
      iWantTo: "ደልየ ኣለኹ:",
      findWork: "ስራ ረክብ",
      hireFreelancers: "ነጻ ሰራሕተኛታት ስማር",
      creatingAccount: "ኣካውንት ይፈጥር...",
      alreadyHaveAccount: "ኣካውንት ኣለካ? ኢመይልካ ኣብ ላዕሊ ኣእቱ እሞ እተዓቅብ",
      signIn: "እተዓቅብ",
      adminAccount: "ኣካውንት ኣመሓዳሪ",
      adminPanel: "ናይ HustleX ምምሕዳር ፓነል",
      welcomeBack: "እንቋዕ ብደሓን መጻእኩም",
      signInToYourAccount: "ናብ HustleX ኣካውንትኩም እተዉ",
      joinToGetStarted: "ንምጅማር ናብ HustleX ተጸንበሩ",
      alreadyHaveAccountShort: "ኣቐዲሙ ኣካውንት ኣለኩም? ",
      forgotPassword: "መሕለፊ ቃል ረሲዕካ?",
      signingIn: "እናተዓቅብ ኣለና...",
      accountFound: "ኣካውንት ተረኺቡ",
      accountExistsMessage: "ብዛዕባ እዚ ኢመይል ኣካውንት ኣሎ። ክትገብር ትኽእል:",
      continueWithExistingRole: "ብነባሪ ሚና ቀጻሊ:",
      account: "ኣካውንት",
      orAddNewRole: "ወይ ሓድሽ ሚና ወስኽ:",
      addFreelancerRole: "ናይ ነጻ ሰራሕተኛ ሚና ወስኽ",
      offerServices: "ኣገልግሎትካ ሃብ እሞ ስራ ረክብ",
      add: "ወስኽ",
      addClientRole: "ናይ ደንበኛ ሚና ወስኽ",
      hireFreelancersAndPost: "ነጻ ሰራሕተኛታት ስማር እሞ ስራታት ለጥፍ",
      backToAccountSelection: "ናብ ምርጫ ኣካውንት ተመለስ",
      signInToAddRole: "ናይ {role} ሚና ንምውሳኽ እተዓቅብ",
      signInToContinue: "ከም {role} ንምቀጻል እተዓቅብ",
      pleaseEnterPassword: "በጃኻ መሕለፊ ቃልካ ኣእቱ",
      passwordsDoNotMatch: "መሕለፊ ቃላት ኣይሰማማዕን",
      passwordRequirements: "መሕለፊ ቃል እንተወሓደ 8 ቁምፊታት ክኸውን እሞ እንተወሓደ ሓደ ፊደል እሞ ሓደ ቁጽሪ ክህልዎ ኣለዎ",
      accountAlreadyExists: "ብዛዕባ እዚ ኢመይል ኣካውንት ኣሎ። በጃኻ ካብ ላዕሊ ካሎ ኣካውንትታት ምረጽ",
      failedToCreateAccount: "ኣካውንት ምፍጣር ኣይተሳነየን። በጃኻ እንደገና ፈትን",
      tooManyRequests: "ዝያዳ ሕቶታት። በጃኻ ቁሩብ ተጸበይ እሞ እንደገና ፈትን",
      invalidEmailOrPassword: "ዘይቅኑዕ ኢመይል ወይ መሕለፊ ቃል። በጃኻ እንደገና ፈትን",
      googleSignupFailed: "ብGoogle ምመዝግብ ኣይተሳነየን: {error}",
      googleSignupComingSoon: "ብGoogle ምመዝግብ ኣብ ቀረባ እዋን ክተግበር እዩ። በጃኻ ኢመይል/መሕለፊ ቃል ተጠቐም",
    },
    login: {
      login: "እተዓቅብ",
      signInWithGoogle: "ብGoogle እተዓቅብ",
      signInWithApple: "ብApple እተዓቅብ",
      comingSoon: "(ኣብ ቀረባ እዋን ክመጽእ)",
      useYourEmail: "ኢመይልካ ተጠቐም",
      email: "ኢመይል",
      password: "መሕለፊ ቃል",
      forgotPassword: "መሕለፊ ቃል ረሲዕካ?",
      signingIn: "እናተዓቅብ ኣለና...",
      signIn: "እተዓቅብ",
      dontHaveAccount: "ኣካውንት የብልካን?",
      signUp: "ተመዝግብ",
      incorrectEmailOrPassword: "ዘይቅኑዕ ኢመይል ወይ መሕለፊ ቃል። በጃኻ እንደገና ፈትን",
      googleLoginFailed: "ብGoogle ምእታው ኣይተሳነየን",
      googleLoginComingSoon: "ብGoogle ምእታው ኣብ ቀረባ እዋን ክተግበር እዩ። በጃኻ ኢመይል/መሕለፊ ቃል ተጠቐም",
      failedToAddRole: "ሚና ምውሳኽ ኣይተሳነየን። በጃኻ እንደገና ፈትን",
    },
    postJob: {
      postAJob: "ስራ ለጥፍ",
      createJobListing: "ዝርዝር ስራኻ ፍጠር",
      checkingAuthentication: "ማረጋገጥ እየተፈተነ ነው...",
      jobTitle: "ዝርዝር ስራ *",
      enterJobTitle: "ዝርዝር ስራ ኣእቱ",
      companyName: "ዝርዝር ኩባንያ *",
      enterCompanyName: "ዝርዝር ኩባንያ ኣእቱ",
      category: "ምድብ *",
      selectCategory: "ምድብ ምረጽ",
      jobType: "ዓይነት ስራ *",
      selectJobType: "ዓይነት ስራ ምረጽ",
      experienceLevel: "ደረጃ ልምዲ *",
      selectExperience: "ደረጃ ልምዲ ምረጽ",
      salaryRange: "ክልል ደሞዝ *",
      enterSalaryRange: "ክልል ደሞዝ ኣእቱ (ንኣብነት: 50,000-70,000 ETB)",
      description: "መግለጺ *",
      enterDescription: "መግለጺ ስራ ኣእቱ",
      deadline: "ዕለት መወዳእታ *",
      selectDeadline: "ዕለት መወዳእታ ምረጽ",
      workLocation: "ከባቢ ስራ *",
      selectWorkLocation: "ከባቢ ስራ ምረጽ",
      skills: "ኣገዳስነት ብልሒታት",
      selectSkills: "ኣገዳስነት ብልሒታት ምረጽ",
      gender: "መረጋገጺ ጾታ",
      selectGender: "መረጋገጺ ጾታ ምረጽ",
      vacancies: "ቁጽሪ ባዶ ቦታታት",
      enterVacancies: "ቁጽሪ ባዶ ቦታታት ኣእቱ",
      address: "ኣድራሻ",
      enterAddress: "ኣድራሻ ኣእቱ",
      country: "ሃገር *",
      selectCountry: "ሃገር ምረጽ",
      city: "ከተማ",
      enterCity: "ከተማ ኣእቱ",
      jobLink: "ኣገናኝ ስራ (ኣማራጺ)",
      enterJobLink: "ኣገናኝ ስራ ኣእቱ (እንተ ኣሎ)",
      visibility: "ርእይቶ",
      public: "ወግዓዊ",
      private: "ውልቃዊ",
      postJob: "ስራ ለጥፍ",
      posting: "እናለግፍ ኣለና...",
      errorPostingJob: "ስራ ምለግፍ ጌጋ።",
      lifetimeLimitReached: "እዚ ድማ ዕለታዊ ገደብ እዩ። ተወሳኺ ስራታት ንምለግፍ ናይ ክፍሊት እቅድ ክትሻሽል ኣለኻ።",
      upgradeToPostMore: "ስራታት ንምቀጻል እቅድኻ ሻሽል።",
      upgradePlan: "እቅድ ሻሽል",
      required: "የድሊ",
      createAttractiveListing: "ዝበለጸ ክእለት ንምርካብ ስሒብ ዝርዝር ስራ ፍጠር",
      canPostJobs: "✅ ስራታት ክትለጥፍ ትኽእል",
      cannotPostJobs: "❌ ስራታት ክትለጥፍ ኣይትኽእልን",
      lifetimeJobsPosted: "ንህይወት ግዜ ዝተለጥፉ ስራታት:",
      totalJobsPosted: "ጠቕላላ ዝተለጥፉ ስራታት:",
      monthlyJobsPosted: "ወርሓዊ ዝተለጥፉ ስራታት:",
      unlimitedLabel: "ደረት ዘይብሉ",
      remainingLabel: "ዝተረፈ",
      expiresLabel: "ዝውድኣሉ:",
      upgradeMessage: "ስራታት ንምለጥፍ እቅድኻ ሻሽል።",
      freeTrialLimitReached: "ናጻ ፈተነ ገደብ በጺሑ",
      upgradeRequired: "ምሕያሽ የድሊ",
      jobLimitMessage: "ናይ ስራ ምልጣፍ ገደብካ በጺሕካ። ዝበለጸ ክእለት ንምቝጻር ናይ ክፍሊት እቅድ ሻሽል።",
      needHelp: "ሓገዝ የድልየካ?",
      contactSupport: "ምስ ጋንታ ደገፍና ተራኸብ",
      jobDetails: "ዝርዝር ስራ",
      jobSite: "ቦታ ስራ",
      selectJobSite: "ቦታ ስራ ምረጽ",
      jobSector: "ዓውዲ ስራ",
      selectJobSector: "ዓውዲ ስራ ምረጽ",
      educationalQualification: "ትምህርታዊ ብቕዓት (ኣማራጺ)",
      selectEducation: "ትምህርቲ ምረጽ",
      highSchool: "ካልኣይ ደረጃ ቤት ትምህርቲ",
      associateDegree: "ኣጋር ዲግሪ",
      bachelorsDegree: "ቀዳማይ ዲግሪ",
      mastersDegree: "ማስተርስ ዲግሪ",
      professionalCertification: "ሞያዊ ምስክር ወረቐት",
      otherEducation: "ካልእ",
      genderPreferenceLabel: "መረጋገጺ ጾታ *",
      selectGenderPref: "ጾታ ምረጽ",
      jobDeadlineOptional: "ዕለት መወዳእታ (ኣማራጺ)",
      defaultDays: "ነባሪ: 15 መዓልታት",
      vacanciesOptional: "ባዶ ቦታታት (ኣማራጺ)",
      numberOfVacancies: "ቁጽሪ ባዶ ቦታታት",
      skillsAndExpertise: "ብልሒታትን ሞያን",
      maxLeft: "ዝለዓለ 6",
      maximumSkillsReached: "ዝለዓለ ብልሒታት በጺሕካ",
      typeToSearchSkills: "ብልሒታት ንምድላይ ጸሓፍ...",
      noSkillsMatching: "ዝሰማማዕ ብልሒታት ኣይተረኽበን",
      allSkillsSelected: "ኩሎም ብልሒታት ተመሪጾም",
      tellUsAboutJob: "ብዛዕባ ስራኻ ንገረና",
      jobDescriptionLabel: "መግለጺ ስራ *",
      quickTip: "ቅልጡፍ ምኽሪ! ኣብ HustleX ዝበለጸ ክእለት ንምስሓብ ጽቡቕ ስራ ፍጠር!!",
      charsLeft: "ፊደላት ተረፈ",
      workLocationSection: "ከባቢ ስራ",
      countryLabel: "ሃገር",
      cityLabel: "ከተማ *",
      enterCityPlaceholder: "ከተማ ኣእቱ",
      workAddressOptional: "ኣድራሻ ስራ (ኣማራጺ)",
      enterWorkAddress: "ኣድራሻ ስራ ኣእቱ",
      additionalInfo: "ተወሳኺ ሓበሬታ",
      compensationTypeLabel: "ዓይነት ደሞዝ/ካሕሳ *",
      selectCompensationType: "ዓይነት ካሕሳ ምረጽ",
      compensationAmountLabel: "መጠን ደሞዝ/ካሕሳ & ምንዛሬ (ኣማራጺ)",
      addSalaryPlaceholder: "ደሞዝ ኣእቱ...",
      publicLabel: "ወግዓዊ",
      jobLinkOptional: "ኣገናኝ ስራ (ኣማራጺ)",
      goBack: "ተመለስ",
      continueBtn: "ቀጽል",
      postingBtn: "እናለግፍ ኣለና...",
      freeTrial: "ናጻ ፈተነ",
    },
    roleSelection: {
      chooseYourRole: "ግደኹም ምረጹ",
      selectHowToUse: "HustleX ብኸመይ ክትጥቀሙ ከም እትደልዩ ምረጹ",
      freelancerTitle: "ነጻ ሰራሕተኛ",
      freelancerDesc: "ስራሕ ርኸቡ፣ ፖርትፎሊዮኹም ህነጹን ሞያኹም ኣዕብዩን",
      clientTitle: "ደንበኛ",
      clientDesc: "ስራሓት ለጥፉ፣ ብሉጻት ክኢላታት ቁጸሩን ጋንታኹም ኣመሓድሩን",
      adminTitle: "ኣመሓዳሪ",
      adminDesc: "መድረኽ፣ ተጠቀምትን ትሕዝቶን ኣመሓድሩ",
      failedToSetRole: "ግደ ምምራጽ ኣይተሳኽዐን። በጃኹም እንደገና ፈትኑ።",
      notAuthorizedAdmin: "ናይ ኣመሓዳሪ ባህርያት ንምጥቃም ፍቓድ የብልኩምን።",
    },
    blog: {
      searchPostsPlaceholder: "ጽሑፋት ድለዩ...",
      loading: "ይጽዕን ኣሎ…",
      noPostsFound: "ዝኾነ ጽሑፍ ኣይተረኽበን።",
      edit: "ኣስተኻኽል",
      delete: "ሰርዝ",
      deleting: "ይስርዝ ኣሎ...",
      confirmDelete: "ነዚ ናይ ብሎግ ጽሑፍ ክትስርዝዎ ከም እትደልዩ ርግጸኛ ዲኹም?",
      deleteFailed: "ናይ ብሎግ ጽሑፍ ምስራዝ ኣይተሳኽዐን: ",
      all: "ኩሉ",
    },
    accountSettings: {
      title: "ቅንብራት ኣካውንት",
      profilePicture: "ስእሊ መግለጺ *",
      uploadProfilePicture: "ስእሊ መግለጺ ስቐሉ",
      recommendedSize: "ንዓኹም ዝውክል ስእሊ ምረጹ። ዝምከር ዓቐን: 400x400px",
      chooseImage: "ስእሊ ምረጹ",
      uploadCv: "CV ስቐሉ (PDF/DOC) *",
      portfolioUrl: "ኣድራሻ ፖርትፎሊዮ (URL) *",
      profileInformation: "ሓበሬታ መግለጺ",
      firstName: "ቀዳማይ ስም *",
      lastName: "ስም ኣቦ *",
      email: "ኢመይል *",
      phone: "ስልኪ *",
      enterPhone: "ቁጽሪ ስልኪ ኣእትዉ",
      location: "ቦታ *",
      locationPlaceholder: "ከተማ፣ ሃገር",
      linkedin: "LinkedIn",
      github: "GitHub",
      accountStatus: "ኩነታት ኣካውንት",
      selectYourStatus: "ኩነታትኩም ምረጹ *",
      freelancerLabel: "ነጻ ሰራሕተኛ",
      freelancerDesc: "ክእለትኩምን ኣገልግሎትኩምን ኣቕርቡ",
      clientLabel: "ደንበኛ",
      clientDesc: "ብቑዓት ነጻ ሰራሕተኛታት ቁጸሩ",
      saving: "ይዕቅብ ኣሎ...",
      completeRegistration: "ምዝገባ ዛዝሙ",
      isRequired: "የድሊ እዩ",
      profilePictureRequired: "ስእሊ መግለጺ የድሊ እዩ",
      cvRequired: "CV የድሊ እዩ",
      portfolioUrlRequired: "ኣድራሻ ፖርትፎሊዮ የድሊ እዩ",
      savedSuccess: "ቅንብራት ብዓወት ተዓቂቦም! ሕጂ ከም ነጻ ሰራሕተኛ ተመዝጊብኩም ኣለኹም።",
      saveFailed: "ቅንብራት ምዕቃብ ኣይተሳኽዐን",
    },
    dashboards: {
      overview: "ሓፈሻዊ ትርኢት",
      browseJobs: "ስራሓት ድለይ",
      myApplications: "ማመልከቻታተይ",
      messages: "መልእኽትታት",
      profile: "መግለጺ",
      applications: "ማመልከቻታት",
      myJobs: "ስራሓተይ",
      findFreelancers: "ነጻ ሰራሕተኛታት ርኸብ",
      freelancerTitle: "ዳሽቦርድ ነጻ ሰራሕተኛ",
      freelancerSubtitle: "ማመልከቻታትኩም ተኸታተሉ፣ ክፉት ስራሕቲ ርኣዩን ስራሕኩም ኣመሓድሩን።",
      jobsAvailable: "ዝርከቡ ስራሓት",
      jobsWon: "ዝተዓወትኩምሎም ስራሓት",
      rating: "ደረጃ",
      availability: "ድልውነት",
      notSet: "ኣይተቐመጠን",
      recentActivity: "ናይ ቀረባ ንጥፈት",
      noRecentActivity: "ክሳብ ሕጂ ናይ ቀረባ ንጥፈት የለን። ንምምልካት ክፉት ስራሕቲ ርኣዩ።",
      skillDemand: "ጠለብ ክእለት",
      openings: "ክፉት ቦታታት",
      topLocations: "ቀዳሞት ቦታታት",
      opportunities: "ዕድላት",
      performanceOverview: "ሓፈሻዊ ኣፈጻጽማ",
      profileViews: "ርእይቶታት መግለጺ",
      completed: "ዝተዛዘሙ",
      successRate: "መጠን ዓወት",
      earnings: "ኣታዊ",
      loadingJobs: "ስራሓት ይጽዕን ኣሎ...",
      noJobsFound: "ኣብዚ እዋን ዝርከብ ስራሕ የለን። በጃኹም ጸኒሕኩም ፈትሹ።",
      hiringTitle: "ዳሽቦርድ ምቑጻር",
      hiringSubtitle: "መወዓውዒ ስራሕ ኣመሓድሩ፣ ኣመልከትቲ ገምግሙን ከይዲ ምቑጻርኩም ተኸታተሉን።",
      activeJobs: "ንጡፋት ስራሓት",
      hired: "ዝተቖጽሩ",
      responseTime: "ግዜ መልሲ",
      monthlyTrends: "ወርሓዊ ኣንፈታት",
      categoryPerformance: "ኣፈጻጽማ ምድብ",
      quickActions: "ቅልጡፍ ስጉምትታት",
      viewApplications: "ማመልከቻታት ርኣዩ",
      reviewPendingApps: "ዝቐረቡ ማመልከቻታት ገምግሙ",
      postNewJob: "ሓድሽ ስራሕ ለጥፉ",
      createJobPosting: "ሓድሽ መወዓውዒ ስራሕ ዘርግሑ",
      activeOpportunities: "ንጡፋት ዕድላት",
      avgMarketRate: "ማእከላይ ዋጋ ዕዳጋ",
      myJobsSubtitle: "ዝለጠፍኩሞም መወዓውዒታት ስራሕ ኣመሓድሩን ተኸታተሉን።",
      noJobsPostedYet: "ክሳብ ሕጂ ዝተለጠፈ ስራሕ የለን",
      startByPostingFirstJob: "ማመልከቻታት ምቕባል ንምጅማር ናይ መጀመርታ መወዓውዒ ስራሕ ዘርግሑ።",
      postYourFirstJob: "ናይ መጀመርታ ስራሕኩም ለጥፉ",
    },
    jobListings: {
      smartFilters: "ብልሒ መጻረዪታት",
      findPerfectMatch: "ንዓኹም ዝሰማማዕ ስራሕ ርኸቡ",
      searchPlaceholder: "ስራሓት ወይ ምድባት ድለዩ...",
      clearAllFilters: "ኩሎም መጻረዪታት ኣጽሪ",
      categories: "ምድባት",
      jobTypes: "ዓይነታት ስራሕ",
      workLocation: "ቦታ ስራሕ",
      experienceLevel: "ደረጃ ልምዲ",
      educationLevel: "ደረጃ ትምህርቲ",
      genderPreference: "ምርጫ ጾታ",
      budgetRange: "ክልል በጀት",
      duration: "ንውሓት ግዜ",
      visibility: "ርእይቶ",
      openFilters: "መጻረዪታት ክፈት",
      premiumJobListings: "ብሉጻት ዝርዝራት ስራሕ",
      discoverFreelancer: "ንዓኹም ዝተዳለዉ ዕድላት ርኸቡ",
      discoverClient: "ንፕሮጀክትታትኩም ብሉጻት ክኢላታት ርኸቡ",
      jobsFound: "ዝተረኽቡ ስራሓት",
      allJobs: "ኩሎም ስራሓት",
    },
    jobDetails: {
      backToJobs: "ናብ ስራሓት ተመለስ",
      publicJob: "ናይ ህዝቢ ስራሕ",
      privateJob: "ናይ ብሕቲ ስራሕ",
      type: "ዓይነት",
      positions: "ቦታታት",
      additionalInformation: "ተወሳኺ ሓበሬታ",
      jobSite: "ገጽ ስራሕ",
      jobSector: "ዓውዲ ስራሕ",
      applicationDeadline: "መወዳእታ ዕለት ምምልካት",
      jobNotFound: "ስራሕ ኣይተረኽበን። ተደምሲሱ ወይ የለን ክኸውን ይኽእል እዩ።",
      linkCopied: "ሊንክ ስራሕ ተቐዲሑ!",
    },
    profilesAndApps: {
      loadingCompanyProfile: "መግለጺ ትካል ይጽዕን ኣሎ...",
      companyNotFound: "ትካል ኣይተረኽበን",
      industry: "ዓውዲ",
      openJobs: "ክፉታት ስራሓት",
      memberSince: "ኣባል ካብ",
      connect: "ተራኸቡ",
      visitWebsite: "መርበብ ሓበሬታ ርኣይ",
      noActiveJobsByClient: "ብዚ ደንበኛ ዝተለጠፉ ንጡፋት ስራሓት የለዉን።",
      budgetPay: "በጀት / ክፍሊት",
      companyProfileTitle: "መግለጺ ትካል",
      verified: "ዝተረጋገጸ",
      companyLogo: "ሎጎ ትካል",
      companyInformation: "ሓበሬታ ትካል",
      privateClient: "ናይ ብሕቲ ደንበኛ",
      selectIndustry: "ዓውዲ ምረጹ",
      selectCompanySize: "ዓቐን ትካል ምረጹ",
      legalDocuments: "ሕጋዊ ሰነዳት",
      tradeLicenseUploaded: "ፍቓድ ንግዲ ተሰቒሉ",
      companyVerified: "ትካል ተረጋጊጹ",
      saveCompanyProfile: "መግለጺ ትካል ዓቅብ",
      loadingProProfile: "መግለጺ ክኢላ ይጽዕን ኣሎ...",
      profileNotFound: "መግለጺ ኣይተረኽበን",
      goBack: "ተመለስ",
      messageFreelancer: "ንነጻ ሰራሕተኛ መልእኽቲ ስደድ",
      inviteToJob: "ናብ ስራሕ ዓድም",
      jobPendingApproval: "ስራሕ ምጽዳቕ ይጽበ ኣሎ",
      postJobToInvite: "ንምዕዳም ስራሕ ለጥፍ",
      rate: "ዋጋ",
      tenure: "ልምዲ",
      status: "ኩነታት",
      education: "ትምህርቲ",
      connectAndContact: "ተራኸቡን ኣግኙን",
      portfolioSite: "ገጽ ፖርትፎሊዮ",
      linkedinProfile: "መግለጺ LinkedIn",
      githubProfile: "መግለጺ GitHub",
      personalWebsite: "ውልቃዊ መርበብ ሓበሬታ",
      downloadCvResume: "CV / Resume ኣውርድ",
      professionalBiography: "ሞያዊ ታሪኽ",
      coreTechStack: "ቀንዲ ክእለታትን ቴክኖሎጂን",
      category: "ምድብ",
      companyLabel: "ትካል:",
      appliedLabel: "ዝተመልከተሉ:",
      locationLabel: "ቦታ:",
      noAdditionalDetails: "ተወሳኺ ዝርዝር የለን።",
      fetchingApplications: "ማመልከቻታትኩም ይጽዕን ኣሎ...",
      myApplications: "ማመልከቻታተይ",
      noApplicationsFound: "ዝኾነ ማመልከቻ ኣይተረኽበን",
      downloadCv: "CV ኣውርድ",
      viewPortfolio: "ፖርትፎሊዮ ርኣይ",
      portfolio: "ፖርትፎሊዮ",
      message: "መልእኽቲ",
      feedback: "ግብረመልሲ",
      edit: "ኣስተኻኽል",
      delete: "ሰርዝ",
      applicationsManagement: "ምምሕዳር ማመልከቻታት",
      manageApplicationsSubtitle: "ካብ ነጻ ሰራሕተኛታት ዝቐረቡ ማመልከቻታት ስራሕ ገምግሙን ኣመሓድሩን።",
      searchAppsPlaceholder: "ብኣርእስቲ ስራሕ፣ ኢመይል ወይ ደብዳቤ ድለዩ...",
      filters: "መጻረዪታት",
      allApplications: "ኩሎም ማመልከቻታት",
      pending: "ኣብ ትጽቢት",
      inReview: "ኣብ ግምገማ",
      hired: "ዝተቖጽሩ",
      rejected: "ዝተነጽጉ",
      tryAdjustingSearchFilters: "ዝሰማማዕ ውጽኢት ኣይተረኽበን። በጃኹም ምድላይኩም ወይ መጻረዪታት ኣስተኻኽሉ።",
      applicationsWillAppear: "ነጻ ሰራሕተኛታት ናብ ስራሕትኹም ምስ ኣመልከቱ ማመልከቻታት ኣብዚ ክረኣዩ እዮም።",
      allJobs: "ኩሎም ስራሓት",
      copiedToClipboard: "ተቐዲሑ ኣሎ!",
      copyPhoneNumber: "ቁጽሪ ስልኪ ቅዳሕ",
      loadingDashboard: "ዳሽቦርድኩም ይጽዕን ኣሎ...",
      matched: "ዝሰማማዕ:",
      totalApplications: "ጠቕላላ ማመልከቻታት",
      liveData: "ቀጥታ ሓበሬታ",
      completedProjects: "ዝተዛዘሙ ፕሮጀክትታት",
      totalEarnings: "ጠቕላላ ኣታዊ",
      profileViews: "ርእይቶታት መግለጺ",
      about: "ብዛዕባ",
      workExperience: "ልምዲ ስራሕ",
      workSetupAndPreferences: "ኩነታት ስራሕን ምርጫታትን",
      experienceLevel: "ደረጃ ልምዲ",
      preferredArrangement: "ዝምረጽ ኩነታት ስራሕ",
      contractFullTime: "ኮንትራት / ምሉእ ግዜ",
      skills: "ክእለታት",
      certifications: "ምስክር ወረቐታት",
      preferredJobTypes: "ዝምረጹ ዓይነታት ስራሕ",
      links: "ሊንክታት",
    },
    secondaryPages: {
      lessThan1Month: "ካብ 1 ወርሒ ንታሕቲ",
      moreThan3Months: "ካብ 3 ወርሒ ንላዕሊ",
      visibilityLabel: "ርእይቶ:",
      publicLabel: "ናይ ህዝቢ",
      privateLabel: "ናይ ብሕቲ",
      experience: "ልምዲ",
      education: "ትምህርቲ",
      gender: "ጾታ",
      category: "ምድብ",
      jobSite: "ገጽ ስራሕ",
      jobSector: "ዓውዲ ስራሕ",
      compensation: "ክፍሊት",
      visibility: "ርእይቶ",
      enterAdminBlog: "ናብ ናይ ኣመሓዳሪ ብሎግ እተው",
      title: "ኣርእስቲ",
      featuredImage: "ቀንዲ ስእሊ",
      content: "ትሕዝቶ",
      loading: "ይጽዕን ኣሎ...",
      blogPostNotFound: "ጽሑፍ ብሎግ ኣይተረኽበን",
      loadingBlogPost: "ጽሑፍ ብሎግ ይጽዕን ኣሎ...",
      editBlogPost: "ጽሑፍ ብሎግ ኣስተኻኽል",
      backToBlog: "ናብ ብሎግ ተመለስ",
      loadingAccount: "ኣካውንትኩም ይጽዕን ኣሎ...",
      sharePhoneTitle: "ቁጽሪ ስልክኹም ክተካፍሉ ዲኹም?",
      registrationSuccessful: "ምዝገባ ተዓዊቱ!",
      fillDetails: "ንምጅማር ዝርዝራትኩም ምልኡ",
      email: "ኢመይል",
      firstName: "ቀዳማይ ስም",
      lastName: "ስም ኣቦ",
      dateOfBirth: "ዕለተ ልደት",
      country: "ሃገር",
      city: "ከተማ",
      loadingDirectory: "ዝርዝር ይጽዕን ኣሎ...",
      directoryLandingPage: "ገጽ መእተዊ ዝርዝር",
      activePool: "ንጡፋት ክኢላታት",
      averagePay: "ማእከላይ ክፍሊት",
      avgOnboarding: "ማእከላይ ግዜ ምጅማር",
    },
    adminPages: {
      signOut: "ውጻእ",
      openModule: "ሞጁል ክፈት",
      enterBlogStudio: "ናብ ብሎግ ስቱድዮ እተው",
      freelancer: "ነጻ ሰራሕተኛ",
      primarySkill: "ቀንዲ ክእለት",
      location: "ቦታ",
      completed: "ዝተዛዘሙ",
      joined: "ዝተጸንበረሉ",
      actions: "ስጉምትታት",
      view: "ርኣይ",
      delete: "ሰርዝ",
      enterJobModeration: "ናብ ምጽዳቕ ስራሕ እተው",
      loadingPendingJobs: "ኣብ ትጽቢት ዘለዉ ስራሓት ይጽዕን ኣሎ...",
      approve: "ኣጽድቕ",
      decline: "ንጸግ",
      emailLabel: "ኢመይል:",
      nameLabel: "ስም:",
      phoneLabel: "ስልኪ:",
      roleLabel: "ግደ:",
      paymentReceipt: "ቅብሊት ክፍሊት",
      failedToLoadImage: "ስእሊ ምጽዓን ኣይተኻእለን",
    },
    apiDocs: {
      badge: "ወግዓዊ ሰነድ ኣማዕበልቲ",
      title: "HustleX API እና መምርሒ ኣጠቓቕማ",
      subtitle: "ንፍቑዳት ተጠቀምቲ HustleX ዝተዳለወ መፍትሕ መረጋገጺ፣ ሕግታት ኣጠቓቕማን ቴክኒካዊ መወከሲን።",
      letterHeading: "ንኣማዕበልትን መሻርኽቲ ውህደትን ዝተላእከ ወግዓዊ መልእኽቲ",
      letterGreeting: "ዝኸበርኩም ኣማዕባሊ፣",
      letterBody1: "ምስ HustleX ስለ እትሰርሑ ነመስግን። ናብ HustleX API መእተዊ ዝወሃብ ንዝተመዝገቡን ቴክኒካዊ ደረጃታትና፣ ናይ ደህንነት መምርሒታትናን ሕግታት ኣጠቓቕማን ንዘኽብሩ ተጠቀምቲ ጥራይ እዩ።",
      letterBody2: "ዝኾነ ውህደት ቅድሚ ምዝርጋሕኩም ነዞም ኣብ ታሕቲ ዘለዉ ሕግታት ብጥንቃቐ ኣንብቡ። መፍትሕ API ንመለለዪ ሕሳብኩም ስለ ዝውክል፡ ብእኡ ንዝግበሩ ኩሎም ሕቶታት ሓላፍነት ትወስዱ።",
      letterClosing: "ብኣኽብሮት፣",
      letterSignature: "ምምሕዳር መድረኽ HustleX",
      credentialsTitle: "ናይ API መፍትሕኩም",
      apiKeyLabel: "መፍትሕ መረጋገጺ (API Key)",
      showKey: "መፍትሕ ኣርኢ",
      hideKey: "መፍትሕ ሕባእ",
      copyKey: "መፍትሕ ቅዳሕ",
      copiedKey: "ተቐዲሑ",
      securityNoticeLabel: "ናይ ደህንነት መጠንቀቕታ:",
      securityNoticeText: "ነዚ መፍትሕ ብምስጢር ሓዝዎ፤ ኣብ ናይ ቅድሚት ገጽ ኮድ ወይ ህዝባዊ ማህደራት ፈጺምኩም ኣይተቃልዕዎ። ነዚ መፍትሕ ዝሓዘ ዝኾነ ሰብ ብስም ሕሳብኩም ክሰርሕ ይኽእል እዩ።",
      usageTitle: "ኣብነት ኣጠቓቕማ",
      rulesTitle: "ሕግታት API እና መምርሒ ቅቡል ኣጠቓቕማ",
      rulesSubtitle: "ኩሎም ውህደታት ነዞም ዝስዕቡ ናይ ኣሰራርሓን ደህንነትን ደረጃታት ከኽብሩ ኣለዎም፦",
      rule1Title: "1. ምስጢራውነት መፍትሕ",
      rule1Desc: "መፍትሕ API ኣብ ውሑስ ናይ ሰርቨር ከባቢ ጥራይ ኣቐምጥዎ። ንሳልሳይ ወገን ኣይተካፍሉ ወይ ኣብ ኮድ ኣይተእትዉ።",
      rule2Title: "2. ደረት ፍጥነትን ፍትሓዊ ኣጠቓቕማን",
      rule2Desc: "ሕቶታት ብዝተመጣጠነ መጠን ስደዱ። ዳታ ብጅምላ ምውሳድ (scraping) ወይ ንርግኣት መድረኽ ዝጎድእ ተደጋጋሚ ሕቶ ክልኩል እዩ።",
      rule3Title: "3. ግላውነት ሓበሬታን ፍቓድን",
      rule3Desc: "ሓበሬታ ስራሕ፣ ፕሮፋይልን ምምልካትን ንዝተፈቕደ ዕላማ ጥራይ ተጠቐሙሉ። ብዘይ ፍቓድ ሓበሬታ ተጠቀምቲ ምሻጥ ወይ ምዝርጋሕ ክልኩል እዩ።",
      rule4Title: "4. ክልኩላት ተግባራት",
      rule4Desc: "API ንዘይተደለዩ ጅምላ መልእኽቲ፣ ንሕግታት ምቑጻር ምጥሓስ ወይ ዘይተፈቕዱ መስመራት ንምፍታን ኣይትጠቐሙሉ።",
      rule5Title: "5. ምኽባር ሕጊ",
      rule5Desc: "እዞም ሕግታት እንተተጣሒሶም HustleX መእተዊ API ክሰርዝ ወይ ሕሳብ ክዓጹ መሰል ኣለዎ።",
      endpointsTitle: "ቀንዲ መወከሲ መስመራት",
      endpointsSubtitle: "ኣብ ነፍሲ ወከፍ ሕቶ Authorization: Bearer <API_KEY> ከምኡ'ውን Content-Type: application/json የእትዉ።",
      statusCodesTitle: "መደበኛ ኮዳት መልሲ",
      generateNewKey: "ሓድሽ መፍትሕ API ፍጠር",
      keyNamePlaceholder: "ስም መፍትሕ (ንኣብነት፡ ዋና ሰርቨር)",
      createdAtLabel: "ዝተፈጥረሉ ዕለት",
      revokeKey: "ሰርዝ",
      activeKeyBadge: "ንጡፍ",
    },
    components: {
      achievementBadges: "ባጃት ዓወት",
      signOut: "ውጻእ",
      loadingProfile: "መግለጺ ይጽዕን ኣሎ...",
      completeClientProfile: "ዳሽቦርድ ደንበኛ ንምጥቃም በጃኹም መግለጺ ትካልኩም ዛዝሙ",
      clientProfileSetup: "ምድላው መግለጺ ደንበኛ",
      companyInformation: "ሓበሬታ ትካል",
      addLogo: "ሎጎ ወስኽ",
      clickUploadLogo: "ሎጎ ትካል ንምስቃል ጠውቑ",
      fileSizeLimit: "JPG, PNG ክሳብ 5MB",
      removeLogo: "ሎጎ ኣልግስ",
      findEliteFreelancers: "ብሉጻት ነጻ ሰራሕተኛታት ርኸብ",
      viewMyJobs: "ስራሓተይ ርኣይ",
      postAJob: "ስራሕ ለጥፍ",
      checkStatus: "ኩነታት ርኣይ",
      message: "መልእኽቲ",
      freelancerMode: "ኩነታት ነጻ ሰራሕተኛ",
      clientMode: "ኩነታት ደንበኛ",
      switchToClient: "ናብ ደንበኛ ቀይር",
      switchToFreelancer: "ናብ ነጻ ሰራሕተኛ ቀይር",
      addRole: "ወስኽ",
      modeSuffix: "ኩነታት",
      hrDashboard: "ዳሽቦርድ ምቑጻር",
      freelancerDashboard: "ዳሽቦርድ ነጻ ሰራሕተኛ",
      profile: "መግለጺ",
      lightMode: "ብርሃን ኩነታት",
      darkMode: "ጸልማት ኩነታት",
      logout: "ውጻእ",
      clientFeedback: "ግብረመልሲ ደንበኛ",
      edit: "ኣስተኻኽል",
      delete: "ሰርዝ",
      contactAndLinks: "ርክብን ሊንክታትን",
      reviewYourProfile: "መግለጺኹም ገምግሙ",
      basicInformation: "መሰረታዊ ሓበሬታ",
      nameLabel: "ስም:",
      emailLabel: "ኢመይል:",
      phoneLabel: "ስልኪ:",
      locationLabel: "ቦታ:",
      professionalDetails: "ሞያዊ ዝርዝራት",
      categoryLabel: "ምድብ:",
      completeFreelancerProfile: "ዳሽቦርድ ንምጥቃም በጃኹም መግለጺ ነጻ ሰራሕተኛኹም ዛዝሙ",
      freelancerProfileSetup: "ምድላው መግለጺ ነጻ ሰራሕተኛ",
      addPhoto: "ስእሊ ወስኽ",
      clickUploadPhoto: "ስእሊ መግለጺ ንምስቃል ጠውቑ",
      fieldOfStudyRequired: "ዓውዲ ትምህርቲ የድሊ እዩ",
      addWorkExperience: "ልምዲ ስራሕ ወስኽ",
      sendMessage: "መልእኽቲ ስደድ",
      reply: "መልስ",
      copy: "ቅዳሕ",
      forward: "ኣሕልፍ",
      pin: "ጠብቕ",
      pinnedMessage: "ዝተጠብቐ መልእኽቲ",
      download: "ኣውርድ",
      prev: "ቀዳማይ",
      next: "ቀጻሊ",
      loading: "ይጽዕን ኣሎ...",
    },
  },
  om: {
    nav: {
      home: "Mana",
      aboutUs: "Waa'ee Keenya",
      exploreJobs: "Hojiiwwan Himaali",
      pricing: "Gatii",
      blog: "Blog",
      faq: "Gaaffilee",
      howItWorks: "Akka Itti Hojjattu",
      contact: "Nu Qunnamsiisi",
      findFreelancers: "Hojjattoota Bilisaa Himaali",
      logIn: "Seenu",
      signUp: "Galmaa'i",
    },
    hero: {
      title: "Tooftaan Hojjedhaa.",
      titleHighlight: "Saffisaan Milkaa'aa.",
      subtitle: "Daldaltoota ogeessota Itoophiyaa waliin wal qunnamsiisa",
      subtitleHighlight: "ogummaa 200+ ol irratti.",
      getStarted: "Eegalee",
      findTalent: "Ogummaa Himaali",
      joinAsFreelancer: "Hojjattaa Bilisaa Ta'uun Makamu",
      findJobs: "Hojii Barbaadi",
      hireTalent: "Ogeessa Qacari",
      workTypes: {
        all: "Hunda",
        remote: "Fageenyaan",
        fullTime: "Yeroo Guutuu",
        contract: "Kontiraata",
      },
      searchPlaceholderJobs: "Ogummaa, gahee hojii, ykn pirojektii barbaadi (fak. React, UI/UX)...",
      searchPlaceholderTalent: "Hojjattoota bilisaa ogummaan barbaadi (Seenuun barbaachisa)...",
      exploreJobs: "Hojiiwwan Sakatta'i",
      signInToHire: "Qacaruuf Seeni",
      popularLabel: "Jaalatamoo:",
      popularChips: {
        reactNext: "React & Next.js",
        uiUxDesign: "Dizaayinii UI/UX",
        mobileApps: "Appiiwwan Moobaayilaa",
        aiData: "AI fi Daataa",
        videoEditing: "Gulaallii Viidiyoo",
      },
      recentSearches: "Barbaacha Dhihoo",
      clear: "Haqi",
      matchingSuggestions: "Yaadawwan Walsiman",
      trendingSkills: "Ogummaawwan Beekamoo",
      postAJob: "Hojii Baasi",
      signInRequired: "Seenuun barbaachisa",
      myDashboard: "Daashboordii Koo",
    },
    features: {
      title: "Maaliif HustleX Filattu?",
      subtitle: "Hunduu bakka hojii bilisaa keessatti milkaa'uu barbaachisu",
      postJobs: {
        title: "Hojiiwwan Salphaan Baasii",
        desc: "Hojiiwwan dhibbaan keessatti uumuu fi baasuu. Hojjattaa gaarii projeektiif keessan argadhuu.",
      },
      findTalent: {
        title: "Ogummaa Guddaa Himaali",
        desc: "Hojjattoota kumootaan lakkaa'aman hojiiwwan keessan irratti hojjachuuf qophaa'aan himaali.",
      },
      securePayments: {
        title: "Kaffaltiinsa Nageenyaan",
        desc: "Sisteemiin kaffaltii nageenyaan fi amanamaa qabxiiwwan lamaanis qabu.",
      },
      realTimeChat: {
        title: "Haqqii Yeroo Haaqaawaa",
        desc: "Hojjattoota bilisaa fi garee keessan waliin haala salphaan haasawu, video call gochuufi walitti fufu.",
      },
    },
    categories: {
      title: "Gareen Himaali",
      subtitle: "Hojjattoota bilisaa bakka keessan keessatti himaali",
      freelancers: "Hojjattoota Bilisaa",
      popularCategories: "Gareewwan Hojii Bilisaa Beekamoo",
      development: "Fooyya'iinsa",
      design: "Dizaayinii",
      marketing: "Beeksisa fi Gurgurtaa",
      mobile: "Mobiilii",
      writing: "Barreessuu",
      translation: "Hiika",
      business: "Daldala",
      consulting: "Gorsa",
      adminSupport: "Gargaarsa Bulchiinsa",
      eliteFreelancers: "Hojjattoota Bilisaa Ol'aantummaa",
      aiAndData: "AI fi Data",
      videoAndAudio: "Viidiyoo fi Oodiyoo",
      ecommerce: "E-commerce",
      customerSupport: "Deeggarsa Maamiltootaa",
      lifestyleAndHealth: "Haala Jireenyaa fi Fayyaa",
      financeAndLegal: "Faayinaansii fi Seera",
      engineeringAndArch: "Injinariingii fi Arkiteektar",
      cybersecurityAndIT: "Nageenya Saayibarii fi IT",
      educationAndTutoring: "Barnoota fi Qajeelcha",
      photographyAndVisuals: "Suuraa fi Mul'ata",
      exploreSubtitle: "Carraa hojii fi ogeessota mirkanaa'an sakatta'uuf gosa kamiyyuu cuqaasaa.",
      viewMore: "Dabalata Ilaali",
      showLess: "Xiqqeessi Agarsiisi",
      viewProfile: "Profaayilii Ilaali",
      signInToViewProfile: "Profaayilii Ilaaluuf Seenaa",
      searchFreelancersPlaceholder: "Maqaa, ogummaa, bakka barbaadi...",
      topRated: "Sadarkaa Ol'aanaa",
      viewAndHireTalent: "Ogeessa Ilaalaatii Qacaraa",
      signInToHire: "Qacaruuf Seenaa",
      freelancersSuffix: "Hojjattoota Bilisaa",
      clickViewProfile: "Bal'ina guutuu ilaaluuf Profaayilii Ilaali cuqaasaa.",
      signInToViewFull: "Profaayilii guutuu ilaaluu fi qacaruu jalqabuuf seenaa.",
      noFreelancersIn: "Gosa {category} keessatti hojjataan bilisaa hin galmoofne.",
      noFreelancersMatching: 'Gosa {category} keessatti "{query}" waliin kan walsimu hin jiru.',
    },
    testimonials: {
      title: "Yaada Fayyadamtoota Keenyaa",
      subtitle: "Hojjattoota bilisaa fi daldaltoota HustleX irratti hojjetanitti makamaa",
      user1: {
        name: "Masay A.",
        role: "Hoogganaa Ol'aanaa, Tonetor",
        quote: "Torbanootaaf barbaaduu mannaa developer barbaannu guyyaa 3 keessatti arganne."
      },
      user2: {
        name: "Masaarat A.",
        role: "Ogeessa Marsariitii",
        quote: "Projeektoota jaalladhu irratti hojjechaa galii koo dacha sadiin guddisuu danda'eera."
      },
      user3: {
        name: "Saaraa M.",
        role: "Menejera Projeektii",
        quote: "Ogeessonni HustleX irratti qacare hundi hojii qulqulluu yeroosaatti dhiyeessaniiru."
      }
    },
    howItWorks: {
      title: "Akka Itti Hojjattu",
      subtitle: "Hojii maxxansuu hanga kaffaltii argachuutti tarkaanfii salphaa 4n.",
      videoSubtitle: "HustleX",
      steps: {
        step1: { title: "🔍 Hojiiwwan Ilaalaa", desc: "Hojiiwwan bilisaa hojjachiistotaan maxxansaman ilaalaa; kan ogummaa keessaniin wal simu argachuuf calaltuu fayyadamaa." },
        step2: { title: "📝 Iyyadhaa yokaan Maxxansaa", desc: "Hojjettoonni bilisaa hojii ogummaa isaaniin wal simutti iyyatu; maamiltoonni immoo bal'ina, baajeta fi yeroo waliin hojii maxxansu." },
        step3: { title: "💬 Wal-qunnamuun Hojjedhaa", desc: "Plaatformii irratti kallattiin wal qunnamaa, adeemsa hordofaa, fi hojii xumurame dhiheessaa." },
        step4: { title: "💰 Kaffaltii Argadhaa", desc: "Maamilli hojii erga mirkaneessee booda, kaffaltii kallattiin maamila keessan waliin qindeessuu dandeessu." },
      },
      findJobs: "Hojii Himaali",
      postAJob: "Hojii Maxxansaa",
    },
    companies: {
      trustedBy: "Ol'aantummaa",
      companies: "Kompaniiwwan Amantaa",
    },
    cta: {
      title: "Eegalee Qophaa'aa Ta'ee?",
      subtitle: "Hojjettoota bilisaa fi dhaabbilee Itoophiyaa keessaa waliin hojjetanitti makamaa.",
      subtitleHighlight: "Daqiiqaa muraasa keessatti akkaawuntii keessan uumaa.",
      getStarted: "Har'a Eegalee",
      learnMore: "Dabalataan Baradhuu",
      findDreamWork: "Hojii Hawwii Himaali",
    },
    footer: {
      description: "HustleX - Ogummaa waliin carraa Itoophiyaa fi alaatti qunnamsiisuu.",
      quickLinks: "Linkkeewwan Saffisaan",
      resources: "Qabeenya",
      followUs: "Nu Hordofaa",
      allRightsReserved: "Hundumtuu mirgaan kan eegamuudha.",
      forClients: "Daldaltootaaf",
      forFreelancers: "Hojjattoota Bilisaa",
      company: "Kompanii",
      howToHire: "Akka Hojjattaa Hire Gochu",
      talentMarketplace: "Ogummaa Baasii",
      howToFindWork: "Akka Hojii Argattu",
      freelanceJobs: "Hojiiwwan Bilisaa",
      aboutUs: "Waa'ee Keenya",
      careers: "Hojiiwwan",
      contactUs: "Nu Qunnamsiisi",
      helpCenter: "Gargaarsa",
      blog: "Blog",
      community: "Haala",
      api: "API Barreeffama",
      siteMap: "Kaartaa Marsariitii",
      madeWith: "Waliin",
      inEthiopia: "Itoophiyaa keessatti hojjame",
    },
    chatBot: {
      greeting: "Akkam! 👋 Ani HustleX AI, gargaaraa keessani. Hojii baasuu, hojjataa bilisaa barbaaduu, koontrat uumuu, maayilistoonii bulchuu, kaffaltii, pirofaayilii fooyyessuu, tarsiimoo biid fi kanneen biroo isin gargaara. Maal beekuu barbaaddu?",
      placeholder: "Waa'ee HustleX hundaa gaafadhuu...",
      thinking: "Yaadaa jira...",
      online: "Sarara Irratti",
      aiThinking: "AI yaadaa jira..."
    },
    common: {
      language: "Afaan",
      darkMode: "Moodi Garaacha",
      loading: "Fayyadamuu...",
      error: "Dogoggora",
      success: "Milkaa'ina",
    },
    payment: {
      backToPricing: "Gatii Deebi'i",
      completePayment: "Kaffaltiinsa Xumuri",
      choosePaymentMethod: "Galmee'uuf filatamte kaffaltiinsa filadhuu",
      payWithTelebirr: "Telebirr mobile moneyn kaffali",
      phoneNumber: "Lakkoofsi Bilbila",
      enterPhoneNumber: "Lakkoofsa bilbila keessan galchaa",
      enterPhoneNumberPlaceholder: "Lakkoofsa bilbila keessan galchaa",
      continue: "Itti Fufi",
      paymentRequestSent: "Gaaffii Kaffaltiinsa Ergame",
      paymentRequestSentTo: "Gaaffii kaffaltiinsa gara",
      checkPhoneAndEnterPin: "Mee bilbila keessan ilaalaa fi kaffaltiinsa mirkaneessuuf PIN galchaa.",
      waitingForConfirmation: "Mirkaneessuu kaffaltiinsa eegaa...",
      paymentSuccessful: "Kaffaltiinsa Milkaa'e!",
      subscriptionActivated: "Galmee'uu keessan hojjii irra ooleera.",
      redirectingToDashboard: "Dashboard deebi'aa...",
      planSummary: "Gidduu Karoora",
      mobileMoneyPayment: "Kaffaltiinsa mobile money",
      back: "Deebi'i",
      stepPhoneNumber: "Lakkoofsi Bilbila",
      stepPaymentProcess: "Kaffaltiinsa Hojjii Keessaa",
      stepConfirmation: "Mirkaneessuu",
      confirmPayment: "Kaffaltii raawwadheera",
      paymentPendingApproval: "Kaffaltiin gamaaggamaaf dhiyaateera. Galmeen keessan erga mirkanaa'ee booda hojii irra oola.",
      selectBank: "Mala kaffaltii keessan filadhaa",
    },
    stats: {
      happyClients: "Maamiltoota Gamman",
      successProjects: "Projeektoota Milkaa'an",
      projectsCompleted: "Projeektoota Xumuraman",
      successRate: "Sadarkaa Milkaa'inaa",
    },
    pricing: {
      chooseYourPlan: "Tajaajila Keessan",
      plan: "Filadhaa",
      currency: "ETB",
      selectPerfectPlan: "Karoora dhaabbata keessaniif mijatu filadhaa. Kaffaltii malee jalqabdanii yeroo barbaaddanitti sadarkaa keessan fooyyessuu dandeessu.",
      startFreeOrUpgrade: "Kaffaltii malee jalqabdanii yeroo barbaaddanitti sadarkaa keessan fooyyessuu dandeessu.",
      freeTrial: "Yaalii Bilisaa",
      basicPlan: "Karoora Bu'uuraa",
      premiumPlan: "Karoora Ol'aanaa",
      forever: "yeroo hundaaf",
      perMonth: "ji'atti",
      perfectForGettingStarted: "Fayyadamtoota haaraaf mijataa",
      forGrowingBusinesses: "Dhaabbilee guddachaa jiraniif",
      forEnterpriseNeeds: "Dhaabbilee gurguddaaf",
      mostPopular: "KAN BAAY'EE JALLATAMU",
      getStarted: "Jalqabaa",
      choosePlan: "Karoora Filadhaa",
      postUpTo3JobsLifetime: "Hojiiwwan hanga 3 maxxansuu (daangaa umrii guutuu)",
      multiPlatformPosting: "Mooraawwan baay'ee irratti maxxansuu",
      browseFreelancerProfiles: "Profila hojjettoota freelance sakatta'uu",
      basicMessaging: "Ergaa salphaa wal-jijjiiruu",
      standardSupport: "Deeggarsa idilee",
      accessToJobListings: "Tarree hojiiwwan jiran ilaaluu",
      postUpTo10JobsPerMonth: "Ji'atti hojiiwwan hanga 10 maxxansuu",
      unlimitedFreelancerBrowsing: "Profila hojjettoota freelance daangaa malee sakatta'uu",
      priorityMessaging: "Ergaa dursa kennamu",
      prioritySupport: "Deeggarsa dursa kennamu",
      advancedSearchFilters: "Calaltuu barbaachaa ammayyaa",
      jobAnalyticsDashboard: "Gabatee odeeffannoo hojiiwwanii (Dashboard)",
      featuredJobListings: "Hojiiwwan addatti beeksifaman",
      unlimitedJobPosts: "Hojiiwwan daangaa malee maxxansuu",
      unlimitedFreelancerAccess: "Odeeffannoo hojjettoota freelance daangaa malee argachuu",
      premiumMessagingVideoCalls: "Ergaa fi yaalii viidiyoo sadarkaa ol'aanaa",
      dedicatedSupport: "Deeggarsa addaa 24/7",
      advancedAnalyticsInsights: "Xiinxala odeeffannoo ammayyaa",
      featuredPromotedListings: "Beeksisa addaa fi ol-ka'aa",
      customBrandingOptions: "Filannoo beeksisa matayyaa (Branding)",
      apiAccess: "Tajaajila API argachuu",
      dedicatedAccountManager: "Bulchaa akaawuntii addaa (Account Manager)",
      earlyAccessToNewFeatures: "Amaloota haaraa dursee argachuu",
      frequentlyAskedQuestions: "Gaaffii Fi Deebii (FAQ)",
      canIChangePlansLater: "Booda karoora jijjiirachuu nan danda'aa?",
      canIChangePlansLaterAnswer: "Eeyyee. Yeroo kamiyyuu karoora keessan ol guddisuu yookaan gadi buusuu dandeessu; jijjiiramni isaa marsaa kaffaltii itti aanu irratti hojiirra oola.",
      isThereAContract: "Waliigalteen ni jiraa?",
      isThereAContractAnswer: "Waliigalteen yeroo dheeraa hin barbaachisu. Adabbii malee yeroo kamiyyuu galmee keessan haquu dandeessu.",
      whatPaymentMethodsDoYouAccept: "Mala kaffaltii akkamii fudhattu?",
      whatPaymentMethodsDoYouAcceptAnswer: "Yeroo ammaa kaffaltii moobaayilaa Telebirr, CBE Birr fi Baankii Awash ni fudhanna; filannoowwan biyya keessaa fi idil-addunyaa dabalataa dabaluuf hojjechaa jirra.",
      doYouOfferRefunds: "Kaffaltii ni deebistuu?",
      doYouOfferRefundsAnswer: "Eeyyee. Karoorawwan kaffaltii qaban hundi imaammata deebii kaffaltii guyyaa 30 qabu.",
    },
    helpCenter: {
      searchPlaceholder: "Odeeffannoo gargaarsa barbaadi...",
      gettingStarted: "Eegumsa",
      gettingStartedDesc: "Akkaawuntii uumaa, profilee saaxilaa, fi bu'uura.",
      usingHustleX: "HustleX Fayyadamuu",
      usingHustleXDesc: "Hojiiwwan, iyyannoonni, ergaasni, fi hirmaachisuu.",
      billingPayments: "Kaffaltiinsa & Kaffaltiinsa",
      billingPaymentsDesc: "Invoosii, baasii, fi wal'aansoo.",
      securitySafety: "Eegumsa & Nagaa",
      securitySafetyDesc: "Eegumsa akkaawuntii fi haala gaariidhaan hojjechuu.",
      freelancerSuccess: "Milkaa'ina Hojjattaa Bilisaa",
      freelancerSuccessDesc: "Gorsa hojii argachuuf adda baasuu fi milkaa'inaa.",
      forClients: "Daldaltootaaf",
      forClientsDesc: "Hirmaachisuu, projeektiwwan bulchiisuu, fi kaffaltiinsa.",
      popularArticles: "Odeeffannoonni Beekamoo",
      allCategories: "Gareewwan Hundaa",
      browseByCategory: "Garee Irratti Ilaali",
      frequentlyAskedQuestions: "Gaaffilee Yeroo Baay'ee Gaafataman",
      views: "ilaalannoo",
      helpful: "gargaaraa",
      explore: "Sakatta'i",
      email: "Imeelii",
      responseTime: "Yeroo Deebii",
      within24Hours: "Sa'aatii 24 keessatti",
      available: "Ni Argama",
      support247: "Deeggarsa 24/7",
      viewFaq: "FAQ Ilaali",
      readMore: "Dabalataan Dubbisi",
      backToHelpCenter: "Gargaarsa Deebi'i",
      noResultsFound: "Himannoon hin argamne",
      tryDifferentSearch: "Jecha barbaachisaa adda fayyadami",
    },
    aboutUs: {
      activeFreelancers: "Hojjettoota Bilisaa Si'atoo",
      ourStory: "Seenaa Keenya",
      ourStoryDescription: "Bara 2026 keessa kan hundaa'e HustleX kaayyoo ifaa tokkoon jalqabe: ogeessotni Itoophiyaa dandeettii qaban carraa hojii addunyaa akka argatan gargaaruu. Hundessaan keenya hanqina gabaa hojii baramaa keessa jiru erga argee booda, hojii bilisaa kan argamu, haqa qabeessa fi amanamaa ta'e uumuuf plaatformii kana ijaare.",
      ourMission: "Ergama Keenya",
      ourMissionDescription: "HustleX ammas guddachaa jiraatus, ogeessota Itoophiyaa gahumsa qaban maamiltoota addunyaa waliin kan wal qunnamsiisu hawaasa amanamaa ijaaraa jira. Ergamsi keenya humna hojii dijiitaalaa Itoophiyaaf karaa haqa qabeessa fi amanamaa ta'een carraa hojii idil-addunyaa deeggaruu dha.",
      ourValues: "Duudhaalee Keenya",
      innovation: "Kalaqa",
      innovationDesc: "Hojjettoota bilisaa fi maamiltootaaf meeshaalee ammayyaa fi fayyadamoo dhiyeessuuf plaatformii keenya yeroo hunda fooyyessina.",
      community: "Hawaasummaa",
      communityDesc: "Itoophiyaa fi biyyoota alaa keessatti ogeessotni fi dhaabbileen wal kabajuu fi wal deeggaruun itti hojjetan hawaasa ni ijaarra.",
      excellence: "Qulqullina Ol'aanaa",
      excellenceDesc: "Sadarkaa qulqullinaa ol'aanaa eeguu fi guddina ogeessummaa itti fufiinsa qabu deeggaruuf ni hojjenna.",
      globalReach: "Qaqqabummaa Idil-Addunyaa",
      globalReachDesc: "Ogeessota Itoophiyaa maamiltoota fi dhaabbilee addunyaa mara keessatti argaman waliin wal qunnamsiisna.",
      meetOurTeam: "Garee Keenya Wajjin Wal-Baraa",
      teamFounderName: "Yohaannis Fikre",
      teamFrontendName: "Masaarat Ayyaalawu",
      teamFullstackName: "Daagim Dabebe",
      founderCEO: "Hundeessaa fi Hoogganaa Ol'aanaa (CEO)",
      frontendDeveloper: "Ogeessa Fuulduraa (Front-end)",
      fullstackDeveloper: "Ogeessa Guutuu (Full-stack)",
      visionaryLeaderBio: "Ogummaa teeknoolojii fi hojii-uumuu irratti muuxannoo waggaa 5 ol kan qabu, ogeessota Itoophiyaaf carraa bal'isuuf kan hojjetu.",
      frontendDeveloperBio: "React, JavaScript, HTML fi CSS irratti dandeettii qabdu, applicasheenota web ifaa fi mijatoo ta'an kan ijaartu ogeettii fuulduraa.",
      fullstackDeveloperBio: "Plaatformii fi hawaasa keenyaaf sirna teeknoolojii amanamaa fi bal'achuu danda'u kan ijaaru ogeessa guutuu.",
      meetOurFounder: "Hundeessaa Keenya Wajjin Wal-Baraa",
      founderVisionary: "Hundeessaa HustleX, humna hojii dijiitaalaa Itoophiyaa deeggaruuf kan kutate.",
      founderBio: "Ogeessota Itoophiyaa gahumsa qaban maamiltoota hojii isaanii kabajan waliin wal qunnamsiisuuf HustleX nan uume. Galmi koo ifaa dha: hojii argachuun fi ogeessa qacaruun nama hundaaf salphaa, haqa qabeessa fi amanamaa akka ta'u gochuu dha.",
      founderName: "Yohaannis Fikre",
      founderRole: "Hundeessaa fi Hoogganaa Ol'aanaa (CEO)",
      ourStoryFull: "",
      joinCommunity: "Hawaasa Keenya Guddachaa Jirutti Makamaa",
      joinCommunityDesc: "Hojjetaa bilisaa proojektii haaraa barbaadu yookaan dhaabbata ogeessa gahumsa qabu barbaadu yoo taatan, gara HustleX baga nagaan dhuftan.",
      getStartedToday: "Har'uma Jalqabaa",
      gotQuestions: "Gaaffii qabduu? Deebiiwwan kunooti.",
      gotQuestionsDesc: "Deebiiwwan gaaffilee namoonni yeroo baay'ee gaafataniif. Gargaarsa biroo barbaadduu? Garee deeggarsa keenya quunnamaa.",
      stillHaveQuestions: "Gaaffii Dabalataa Qabduu?",
      stillHaveQuestionsDesc: "Gareen deeggarsa keenya HustleX irratti isin gargaaruuf qophii dha.",
      contactSupport: "Deeggarsa Quunnamaa",
      visitHelpCenter: "Giddu-gala Gargaarsaa Daawwadhaa",
    },
    signup: {
      createAccount: "Akkaawuntii Uumaa",
      signUpWithGoogle: "Google Waliin Galmaa'aa",
      signUpWithApple: "Apple Waliin Galmaa'aa",
      comingSoon: "(Fuula Duraan)",
      useYourEmail: "Imeelii Keessan Fayyadami",
      email: "Imeelii",
      password: "Jecha Iccitii",
      confirmPassword: "Jecha Iccitii Mirkaneessi",
      firstName: "Maqaa Jalqabaa",
      lastName: "Maqaa Waggaa",
      iWantTo: "Barbaada:",
      findWork: "Hojii Barbaadi",
      hireFreelancers: "Hojjattoota Bilisaa Hire",
      creatingAccount: "Akkaawuntii Hojjechuu...",
      alreadyHaveAccount: "Akkaawuntii qabdaa? Imeelii keessan ol kaasaa seenaa.",
      signIn: "Seenii",
      adminAccount: "Akkaawuntii Bulchaa",
      adminPanel: "Paanaalii Bulchiinsa HustleX",
      welcomeBack: "Baga Nagaan Deebitan",
      signInToYourAccount: "Gara akkaawuntii HustleX keessanii seenaa",
      joinToGetStarted: "Jalqabuuf HustleXtti makamaa",
      alreadyHaveAccountShort: "Duraan akkaawuntii qabduu? ",
      forgotPassword: "Jecha Iccitii Dagachaa?",
      signingIn: "Seenuu...",
      accountFound: "Akkaawuntii Argame",
      accountExistsMessage: "Akkaawuntii imeelii kana qaba. Odoo hin taane:",
      continueWithExistingRole: "Hojii jiruun itti fufi:",
      account: "Akkaawuntii",
      orAddNewRole: "Ykn hojii haaraa akkaawuntii keessan keessatti dabaluu:",
      addFreelancerRole: "Hojii Hojjattaa Bilisaa Dabaladhu",
      offerServices: "Tajaajila keessan kennadhaa fi hojii argadhaa",
      add: "Dabaladhu",
      addClientRole: "Hojii Daldalaa Dabaladhu",
      hireFreelancersAndPost: "Hojjattoota bilisaa hire fi hojiiwwan post",
      backToAccountSelection: "Filannoo Akkaawuntii Deebi'i",
      signInToAddRole: "Hojii {role} dabaluuf seenaa",
      signInToContinue: "Akkuma {role} itti fufuuf seenaa",
      pleaseEnterPassword: "Mee jecha iccitii keessan galchaa",
      passwordsDoNotMatch: "Jechootni iccitii wal hin qabatanu",
      passwordRequirements: "Jecha iccitii yeroo tokko 8 qaamolee qabaachuu qaba fi yeroo tokko herrega tokko fi lakkoofsi tokko qabaachuu qaba",
      accountAlreadyExists: "Akkaawuntii imeelii kana qaba. Mee ol jiru akkaawuntiiwwan irraa filadhu",
      failedToCreateAccount: "Akkaawuntii uumuu hin milkaa'ine. Mee irra deebi'i",
      tooManyRequests: "Gaaffilee baay'ee. Mee tursi'i fi irra deebi'i",
      invalidEmailOrPassword: "Imeelii ykn jecha iccitii dogoggora. Mee irra deebi'i",
      googleSignupFailed: "Google Waliin Galmaa'uu hin milkaa'ine: {error}",
      googleSignupComingSoon: "Google Waliin Galmaa'uu fuula duraan ni hojjata. Mee imeelii/jecha iccitii fayyadami",
    },
    login: {
      login: "Seenii",
      signInWithGoogle: "Google Waliin Seenii",
      signInWithApple: "Apple Waliin Seenii",
      comingSoon: "(Fuula Duraan)",
      useYourEmail: "Imeelii Keessan Fayyadami",
      email: "Imeelii",
      password: "Jecha Iccitii",
      forgotPassword: "Jecha Iccitii Dagachaa?",
      signingIn: "Seenuu...",
      signIn: "Seenii",
      dontHaveAccount: "Akkaawuntii hin qabduu?",
      signUp: "Galmaa'aa",
      incorrectEmailOrPassword: "Imeelii ykn jecha iccitii dogoggora. Mee irra deebi'i",
      googleLoginFailed: "Google Waliin Seenuu Hin Milkaa'ine",
      googleLoginComingSoon: "Google Waliin Seenuu fuula duraan ni hojjata. Mee imeelii/jecha iccitii fayyadami",
      failedToAddRole: "Hojii dabaluu hin milkaa'ine. Mee irra deebi'i",
    },
    postJob: {
      postAJob: "Hojii Post",
      createJobListing: "Gabaasa Hojii Keessan Uumaa",
      checkingAuthentication: "Mirkaneessuu...",
      jobTitle: "Maqaa Hojii *",
      enterJobTitle: "Maqaa hojii galchaa",
      companyName: "Maqaa Kompanii *",
      enterCompanyName: "Maqaa kompanii galchaa",
      category: "Garee *",
      selectCategory: "Garee filadhu",
      jobType: "Gosa Hojii *",
      selectJobType: "Gosa hojii filadhu",
      experienceLevel: "Guddina Odeeffannoo *",
      selectExperience: "Guddina odeeffannoo filadhu",
      salaryRange: "Giddugaleessa Hojii *",
      enterSalaryRange: "Giddugaleessa hojii galchaa (fakkaataa: 50,000-70,000 ETB)",
      description: "Ibsa *",
      enterDescription: "Ibsa hojii galchaa",
      deadline: "Guyyaa Xumuraa *",
      selectDeadline: "Guyyaa xumuraa filadhu",
      workLocation: "Bakka Hojii *",
      selectWorkLocation: "Bakka hojii filadhu",
      skills: "Odeeffannoo Barbaachisan",
      selectSkills: "Odeeffannoo barbaachisan filadhu",
      gender: "Filannoo Saala",
      selectGender: "Filannoo saala filadhu",
      vacancies: "Lakkoofsi Bakka Hojii",
      enterVacancies: "Lakkoofsa bakka hojii galchaa",
      address: "Teessoo",
      enterAddress: "Teessoo galchaa",
      country: "Biyyoolessaa *",
      selectCountry: "Biyyoolessaa filadhu",
      city: "Magaalaa",
      enterCity: "Magaalaa galchaa",
      jobLink: "Link Hojii (Filannoo)",
      enterJobLink: "Link hojii galchaa (yoo ta'e)",
      visibility: "Ilaalchisa",
      public: "Hundeen",
      private: "Ofii",
      postJob: "Hojii Post",
      posting: "Postuu...",
      errorPostingJob: "Dogoggora hojii postuu.",
      lifetimeLimitReached: "Kun giddugaleessa jireenyaa. Hojiiwwan dabalataa postuuf kaardii kaffaltii qabachuu qabda.",
      upgradeToPostMore: "Hojiiwwan itti fufuuf kaardii keessan guddisaa.",
      upgradePlan: "Kaardii Guddisaa",
      required: "Barbaachisa",
      createAttractiveListing: "Ogummaa gaarii argachuuf gabaasa hojii hawwataa uumaa",
      canPostJobs: "✅ Hojiiwwan maxxansuu dandeessu",
      cannotPostJobs: "❌ Hojiiwwan maxxansuu hin dandeessu",
      lifetimeJobsPosted: "Hojiiwwan yeroo hunda maxxansaman:",
      totalJobsPosted: "Hojiiwwan waliigalaa maxxansaman:",
      monthlyJobsPosted: "Hojiiwwan ji'aa maxxansaman:",
      unlimitedLabel: "Daangaa hin qabu",
      remainingLabel: "kan hafe",
      expiresLabel: "Yeroo xumuru:",
      upgradeMessage: "Hojiiwwan maxxansuuf kaardii keessan guddisaa.",
      freeTrialLimitReached: "Daangaan Yaalii Bilisaa Ga'e",
      upgradeRequired: "Guddisuun Barbaachisa",
      jobLimitMessage: "Daangaa maxxansa hojii keessan ga'eera. Ogummaa gaarii fuuldura itti fufuuf kaardii kaffaltii guddisaa.",
      needHelp: "Gargaarsa barbaadduu?",
      contactSupport: "Garee deeggarsa keenyaa qunnamaa",
      jobDetails: "Ibsa Hojii",
      jobSite: "Bakka Hojii",
      selectJobSite: "Bakka hojii filadhu",
      jobSector: "Qooda Hojii",
      selectJobSector: "Qooda hojii filadhu",
      educationalQualification: "Barnoota (filannoo)",
      selectEducation: "Barnoota filadhu",
      highSchool: "Mana Barnootaa Sadarkaa Lammaffaa",
      associateDegree: "Digirii Walitti Hidhamiinsa",
      bachelorsDegree: "Digirii Jalqabaa",
      mastersDegree: "Digirii Maastarii",
      professionalCertification: "Ragaa Ogummaa",
      otherEducation: "Kan biraa",
      genderPreferenceLabel: "Filannoo Saala *",
      selectGenderPref: "Saala filadhu",
      jobDeadlineOptional: "Guyyaa Xumuraa (filannoo)",
      defaultDays: "Durtii: Guyyaa 15",
      vacanciesOptional: "Bakka Hojii (filannoo)",
      numberOfVacancies: "Lakkoofsa Bakka Hojii",
      skillsAndExpertise: "Dandeettii fi Ogummaa",
      maxLeft: "Ol'aanaa 6",
      maximumSkillsReached: "Dandeettii ol'aanaa ga'e",
      typeToSearchSkills: "Dandeettii barbaaduuf barreessaa...",
      noSkillsMatching: "Dandeettii walsimu hin argamne",
      allSkillsSelected: "Dandeettii hunduu filataman",
      tellUsAboutJob: "Waa'ee hojii keessan nu himaa",
      jobDescriptionLabel: "Ibsa Hojii *",
      quickTip: "Gorsa Ariifachaa! HustleX irratti ogummaa guddaa hawwachuuf hojii qulqullina qabduu uumaa!!",
      charsLeft: "qubeewwan hafe",
      workLocationSection: "Bakka Hojii",
      countryLabel: "Biyyoolessaa",
      cityLabel: "Magaalaa *",
      enterCityPlaceholder: "Magaalaa galchaa",
      workAddressOptional: "Teessoo Hojii (filannoo)",
      enterWorkAddress: "Teessoo hojii galchaa",
      additionalInfo: "Odeeffannoo Dabalataa",
      compensationTypeLabel: "Gosa Mindaa/Kaffaltii *",
      selectCompensationType: "Gosa kaffaltii filadhu",
      compensationAmountLabel: "Hanga Mindaa/Kaffaltii & Qarshii (filannoo)",
      addSalaryPlaceholder: "Mindaa galchaa...",
      publicLabel: "Ummataaf",
      jobLinkOptional: "Linkii Hojii (Filannoo)",
      goBack: "Duubatti Deebi'i",
      continueBtn: "Itti Fufi",
      postingBtn: "Maxxansaa...",
      freeTrial: "Yaaliin Bilisaa",
    },
    contactUs: {
      getInTouch: "Nu Qunnamsiisi",
      getInTouchWith: "Nu Qunnamsiisi",
      haveQuestions: "Waa'ee akkaawuntii keessanii, kaffaltii ykn itti fayyadama HustleX irratti gaaffii yoo qabaattan maaloo nu quunnamaa.",
      phone: "Bilbila",
      email: "Imeelii",
      office: "Biroo",
      businessHours: "Sa'aatoota Hojii",
      monFriHours: "Wiixataa-Jimaataa 9AM-6PM EAT",
      respondWithin24Hours: "Sa'aatii 24 keessatti deebii ni kennina",
      weekendSupportAvailable: "Deeggarsi dhuma torbanii ni jira",
      sendUsMessage: "Ergaa Nuuf Ergaa",
      fullName: "Maqaa Guutuu",
      emailAddress: "Teessoo Imeelii",
      subject: "Mataa",
      message: "Ergaa",
      selectSubject: "Mataa filadhuu",
      generalInquiry: "Gaaffii Waliigalaa",
      technicalSupport: "Gargaarsa Teknikaa",
      partnership: "Waliigaltee",
      billingPayments: "Kaffaltii fi Baasii",
      feedback: "Deebii",
      other: "Kanaa",
      yourFullName: "Maqaa keessan guutuu",
      yourEmailPlaceholder: "your.email@example.com",
      tellUsHowWeCanHelp: "Maaloo akkamitti akka isin gargaarru nuuf ibsaa...",
      sending: "Ergamaa jira...",
      sendMessage: "Ergaa Ergi",
      visitOurOffice: "Biroo Keenya Daawwadhaa",
      hustleXHQ: "Biroo Muummicha HustleX",
      officeLocationDescription: "Biroon keenya Finfinnee keessatti kan argamu yoo ta'u, hojjettoota bilisaa, maamiltoota fi michoota Itoophiyaa mara keessatti argaman ni deeggara.",
      openInGoogleMaps: "Google Maps keessatti Bani",
      followUs: "Nu Hordofaa",
      needQuickAnswers: "Deebii Ariifataa Barbaadduu?",
      checkOutFAQ: "Deebii gaaffilee yeroo baay'ee gaafatamaniif fuula FAQ keenya ilaalaa.",
      visitFAQ: "FAQ Daawwadhaa",
      validationFailed: "Mirkaneessuu hin milkaane:",
      failedToSendMessage: "Ergaa erguu hin milkaane. Maaloo irra deebi'i.",
      failedToSendMessageCheckConnection: "Ergaa erguu hin milkaane. Maaloo qunnamtii keessan mirkaneessaa fi irra deebi'i.",
    },
    faq: {
      whatIsHustleX: "HustleX maali?",
      whatIsHustleXAnswer: "HustleX gabaa hojii bilisaa Itoophiyaa kan ogeessota naannoo daldaltoota addunyaa waliin walqunnamsiisuudha. Maamiltoonni ogeessota qaxaruuf, hojjettoonni bilisaa ammoo hojii isaanii agarsiisuun hojii argachuuf itti fayyadamu.",
      howDoIGetStartedAsFreelancer: "Akka hojjattaa bilisaa akkamitti eegalaa?",
      howDoIGetStartedAsFreelancerAnswer: "Eegumsa salphaadha! Akkaawuntii bilisummaa uumaa, profilee keessan ogummaa fi beekumsa keessan waliin guutaa, odeeffannoo kaffaltii keessan saaxilaa, fi projeektiwwan jiran hordofaa. Projeektiwwan jiran hordofachuu dandeessu. Daldaltoota jireenyaa hojii keessan agarsiisuuf portfolio gammachuu dandeessu.",
      howDoIPostJobAsClient: "Akka daldalaa hojii akkamitti galchisiisaa?",
      howDoIPostJobAsClientAnswer: "Akka daldalaa, akkaawuntii uumaa, 'Hojii Galchisiisuu' qabsiisaa, fi odeeffannoo gadi fagoo projeektiin keessan irratti kennitaniin hojiiwwan galchisiisuu dandeessu. Kun odeeffannoo gadi fagoo barbaachisaa, baajeta, yeroo, fi ogummaa barbaachisan hammata. Platformiin keenya hojjattoota bilisaa qophaa'een waliin walitti makuu.",
      whatAreTheFees: "Kaffaltiinsa HustleX fayyadamuuf maal ta'a?",
      whatAreTheFeesAnswer: "Hojjattoota bilisaaaf, kaffaltiinsa tajaajilaa hin baafnu. Daldaltoonni hojiiwwan bilisummaan galchisiisuu dandeessu. Galmee premium kan faayidaa dabalataa fi kaffaltiinsa gadi aanaa qabanis kennina. (dhufu jira)",
      whatCategoriesAvailable: "Gareewwan hojii maal jira?",
      whatCategoriesAvailableAnswer: "Ogummaa 200 ol kaayyoo gareewwan gurguddoo kan akka Development, Design, Marketing, Writing, Mobile Development, Business Consulting, Translation, fi tajaajiloota adda addaa baay'ee kanaa dhaabbina.",
      howDoICommunicate: "Hojjattaa bilisaa/daldalaa kiyya waliin akkamitti qunnamsiisaa?",
      howDoICommunicateAnswer: "Platformiin keenya qunnamtii eegumsa qabuuf meeshaalee ergaa gidduu gidduu kennina. Hojjattaan bilisaa fi daldalaan meeshaalee ergaa kanaatiin ykn tooraan imeelii waliin qunnamsiisuu dandeessu.",
      whatIfNotSatisfied: "Yoo hojii irratti hin gammaddhu?",
      whatIfNotSatisfiedAnswer: "Himannoo murteessuu kan raawwannoo adda addaa murteessuuf qabna. Yoo hin gammaddhu, fooyya'iiwwan gaafachuu ykn himannoo galchisuu dandeessu. Gareen deeggarsa keenya gidduu ta'aa fi haala haqaa lamaanis gidduu ta'uuf hojjata.",
      canIWorkInternationally: "Daldaltoota addunyaa/hojjattoota bilisaa addunyaa waliin hojjachuu danda'a?",
      canIWorkInternationallyAnswer: "Dhugumatti! HustleX ogummaa Itoophiyaa daldaltoota addunyaa waliin walitti makuu.",
      isCustomerSupportAvailable: "Deeggarsa daldalaa jira?",
      isCustomerSupportAvailableAnswer: "Eeyyee! Deeggarsa daldalaa 24/7 gidduu keenya deeggarsa, haasawa jireenyaa, fi imeelii kennina. Gareen deeggarsa keenya hojjattoota bilisaa fi daldaltoota barbaachisaa beekaa fi raawwannoo adda addaa ariifachisaa ni deeggara.",
      ratePlatform: "Qulqullina fi nageenya plaatformii akkamiin mirkaneessu?",
      ratePlatformAnswer: "Piroofayilii fayyadamtootaa ni ilaalla, qulqullina hojii yaada maamiltootaa fi hojjettootaatiin ni hordofna, yeroo rakkoon uumamus gareen deeggarsaa keenya ni gargaara.",
      viewAllFaqs: "Gaaffilee Hundaa Ilaali",
    },
    roleSelection: {
      chooseYourRole: "Gahee Keessan Filadhaa",
      selectHowToUse: "Akkaataa HustleX itti fayyadamuu barbaaddan filadhaa",
      freelancerTitle: "Hojjataa Bilisaa",
      freelancerDesc: "Hojii argadhaa, profaayilii keessan ijaaraa fi ogummaa keessan guddifadhaa",
      clientTitle: "Maamila",
      clientDesc: "Hojii maxxansaa, ogeessota ciccimoo qacaraa fi garee keessan bulchaa",
      adminTitle: "Bulchaa",
      adminDesc: "Plaatformii, fayyadamtootaa fi qabiyyee bulchaa",
      failedToSetRole: "Gahee kaa'uun hin milkoofne. Maaloo irra deebi'aa yaalaa.",
      notAuthorizedAdmin: "Tajaajila bulchaa fayyadamuuf hayyama hin qabdan.",
    },
    blog: {
      searchPostsPlaceholder: "Barreeffamoota barbaadi...",
      loading: "Fe'amaa jira…",
      noPostsFound: "Barreeffamni hin argamne.",
      edit: "Gulaali",
      delete: "Haqi",
      deleting: "Haqamaa jira...",
      confirmDelete: "Barreeffama biloogii kana haquu barbaaddaa?",
      deleteFailed: "Barreeffama biloogii haquun hin milkoofne: ",
      all: "Hunda",
    },
    accountSettings: {
      title: "Qindaa'ina Akkaawuntii",
      profilePicture: "Suuraa Profaayilii *",
      uploadProfilePicture: "Suuraa Profaayilii Ol-kaa'aa",
      recommendedSize: "Suuraa isin bakka bu'u filadhaa. Guddinni gorfamu: 400x400px",
      chooseImage: "Suuraa Filadhaa",
      uploadCv: "CV Ol-kaa'aa (PDF/DOC) *",
      portfolioUrl: "Teessoo Poortifooliyoo (URL) *",
      profileInformation: "Odeeffannoo Profaayilii",
      firstName: "Maqaa Jalqabaa *",
      lastName: "Maqaa Abbaa *",
      email: "Imeelii *",
      phone: "Bilbila *",
      enterPhone: "Lakkoofsa bilbilaa galchaa",
      location: "Bakka *",
      locationPlaceholder: "Magaalaa, Biyya",
      linkedin: "LinkedIn",
      github: "GitHub",
      accountStatus: "Haala Akkaawuntii",
      selectYourStatus: "Haala Keessan Filadhaa *",
      freelancerLabel: "Hojjataa Bilisaa",
      freelancerDesc: "Ogummaa fi tajaajila keessan dhiyeessaa",
      clientLabel: "Maamila",
      clientDesc: "Hojjattoota bilisaa dandeettii qaban qacaraa",
      saving: "Ol-kaa'amaa jira...",
      completeRegistration: "Galmee Xumuraa",
      isRequired: "barbaachisaa dha",
      profilePictureRequired: "Suuraan profaayilii barbaachisaa dha",
      cvRequired: "CV barbaachisaa dha",
      portfolioUrlRequired: "Teessoon poortifooliyoo barbaachisaa dha",
      savedSuccess: "Qindaa'inni milkaa'inaan ol-kaa'ameera! Amma akka hojjataa bilisaatti galmooftaniittu.",
      saveFailed: "Qindaa'ina ol-kaa'uun hin milkoofne",
    },
    dashboards: {
      overview: "Cuunfaa",
      browseJobs: "Hojii Sakatta'i",
      myApplications: "Iyyannoo Koo",
      messages: "Ergaawwan",
      profile: "Profaayilii",
      applications: "Iyyannoowwan",
      myJobs: "Hojiiwwan Koo",
      findFreelancers: "Hojjattoota Bilisaa Barbaadi",
      freelancerTitle: "Daashboordii Hojjataa Bilisaa",
      freelancerSubtitle: "Iyyannoo keessan hordofaa, hojiiwwan jiran ilaalaa fi hojii keessan bulchaa.",
      jobsAvailable: "Hojii Jiru",
      jobsWon: "Hojii Mo'ame",
      rating: "Sadarkaa",
      availability: "Qophummaa",
      notSet: "Hin Qindaa'in",
      recentActivity: "Sochii Dhihoo",
      noRecentActivity: "Ammatti sochiin dhihoo hin jiru. Iyyachuuf hojiiwwan jiran ilaalaa.",
      skillDemand: "Fedhii Ogummaa",
      openings: "bakka duwwaa",
      topLocations: "Bakka Filatamoo",
      opportunities: "carraa",
      performanceOverview: "Cuunfaa Raawwii",
      profileViews: "Ilaalcha Profaayilii",
      completed: "Xumurame",
      successRate: "Sadarkaa Milkaa'inaa",
      earnings: "Galii",
      loadingJobs: "Hojiiwwan fe'amaa jiru...",
      noJobsFound: "Yeroo ammaa hojiin hin argamne. Maaloo boodarra deebi'aa ilaalaa.",
      hiringTitle: "Daashboordii Qacarii",
      hiringSubtitle: "Beeksisa hojii bulchaa, iyyattoota gamaaggamaa fi adeemsa qacarii hordofaa.",
      activeJobs: "Hojiiwwan Si'atoo",
      hired: "Qacarame",
      responseTime: "Yeroo Deebii",
      monthlyTrends: "Haala Ji'aa",
      categoryPerformance: "Raawwii Gosaa",
      quickActions: "Tarkaanfii Ariifataa",
      viewApplications: "Iyyannoowwan Ilaalaa",
      reviewPendingApps: "Iyyannoowwan dhiyaatan gamaaggamaa",
      postNewJob: "Hojii Haaraa Maxxansaa",
      createJobPosting: "Beeksisa hojii haaraa baasaa",
      activeOpportunities: "carraa hojii",
      avgMarketRate: "gatii gabaa giddugaleessaa",
      myJobsSubtitle: "Beeksisa hojii maxxansitan bulchaa fi hordofaa.",
      noJobsPostedYet: "Ammatti hojiin maxxanfame hin jiru",
      startByPostingFirstJob: "Iyyannoo fudhachuu jalqabuuf beeksisa hojii keessan isa jalqabaa baasaa.",
      postYourFirstJob: "Hojii Keessan Isa Jalqabaa Maxxansaa",
    },
    jobListings: {
      smartFilters: "Calallii Qaxalee",
      findPerfectMatch: "Hojii isiniif mijaawaa ta'e argadhaa",
      searchPlaceholder: "Hojii ykn gosa barbaadi...",
      clearAllFilters: "Calallii Hunda Haqi",
      categories: "Gosawwan",
      jobTypes: "Gosa Hojii",
      workLocation: "Bakka Hojii",
      experienceLevel: "Sadarkaa Muuxannoo",
      educationLevel: "Sadarkaa Barnootaa",
      genderPreference: "Filannoo Saalaa",
      budgetRange: "Daangaa Baajataa",
      duration: "Turtii Yeroo",
      visibility: "Mul'ata",
      openFilters: "Calallii Bani",
      premiumJobListings: "Tarree Hojiiwwan Filatamoo",
      discoverFreelancer: "Carraa isiniif qophaa'e argadhaa",
      discoverClient: "Proojektoota keessaniif ogeessota ciccimoo argadhaa",
      jobsFound: "Hojiiwwan Argaman",
      allJobs: "Hojiiwwan Hunda",
    },
    jobDetails: {
      backToJobs: "Gara Hojiiwwaniitti Deebi'i",
      publicJob: "Hojii Hundaaf",
      privateJob: "Hojii Dhuunfaa",
      type: "Gosa",
      positions: "Bakka Duwwaa",
      additionalInformation: "Odeeffannoo Dabalataa",
      jobSite: "Marsariitii Hojii",
      jobSector: "Damee Hojii",
      applicationDeadline: "Guyyaa Xumuraa Iyyannoo",
      jobNotFound: "Hojiin hin argamne. Haqamee ykn hin jiru ta'a.",
      linkCopied: "Liinkiin hojii garagalfameera!",
    },
    profilesAndApps: {
      loadingCompanyProfile: "Profaayilii dhaabbataa fe'amaa jira...",
      companyNotFound: "Dhaabbanni Hin Argamne",
      industry: "Damee",
      openJobs: "Hojiiwwan Banaa",
      memberSince: "Miseensa Erga",
      connect: "Wal-qunnamaa",
      visitWebsite: "Marsariitii Daawwadhaa",
      noActiveJobsByClient: "Yeroo ammaa maamila kanaan hojiin maxxanfame hin jiru.",
      budgetPay: "Baajata / Kaffaltii",
      companyProfileTitle: "Profaayilii Dhaabbataa",
      verified: "Mirkanaa'e",
      companyLogo: "Loogoo Dhaabbataa",
      companyInformation: "Odeeffannoo Dhaabbataa",
      privateClient: "Maamila Dhuunfaa",
      selectIndustry: "Damee Filadhaa",
      selectCompanySize: "Guddina Dhaabbataa Filadhaa",
      legalDocuments: "Sanadoota Seeraa",
      tradeLicenseUploaded: "Hayyamni Daldalaa Ol-kaa'ameera",
      companyVerified: "Dhaabbanni Mirkanaa'eera",
      saveCompanyProfile: "Profaayilii Dhaabbataa Ol-kaa'i",
      loadingProProfile: "Profaayilii ogummaa fe'amaa jira...",
      profileNotFound: "Profaayiliin Hin Argamne",
      goBack: "Duubatti Deebi'i",
      messageFreelancer: "Hojjataa Bilisaaf Ergaa Ergi",
      inviteToJob: "Hojiif Afeeri",
      jobPendingApproval: "Hojiin Mirkanaa'ina Eegaa Jira",
      postJobToInvite: "Afeeruuf Hojii Maxxansi",
      rate: "Gatii",
      tenure: "Muuxannoo",
      status: "Haala",
      education: "Barnoota",
      connectAndContact: "Wal-qunnamaa fi Quunnamaa",
      portfolioSite: "Marsariitii Poortifooliyoo",
      linkedinProfile: "Profaayilii LinkedIn",
      githubProfile: "Profaayilii GitHub",
      personalWebsite: "Marsariitii Dhuunfaa",
      downloadCvResume: "CV / Resume Buufadhaa",
      professionalBiography: "Seenaa Ogummaa",
      coreTechStack: "Ogummaa fi Teeknoolojii Ijoo",
      category: "Gosa",
      companyLabel: "Dhaabbata:",
      appliedLabel: "Kan Iyyatame:",
      locationLabel: "Bakka:",
      noAdditionalDetails: "Bal'inni dabalataa hin jiru.",
      fetchingApplications: "Iyyannoowwan keessan fe'amaa jiru...",
      myApplications: "Iyyannoo Koo",
      noApplicationsFound: "Iyyannoon hin argamne",
      downloadCv: "CV Buufadhaa",
      viewPortfolio: "Poortifooliyoo Ilaali",
      portfolio: "Poortifooliyoo",
      message: "Ergaa",
      feedback: "Yaada",
      edit: "Gulaali",
      delete: "Haqi",
      applicationsManagement: "Bulchiinsa Iyyannoowwanii",
      manageApplicationsSubtitle: "Iyyannoowwan hojii hojjettoota bilisaatiin dhiyaatan gamaaggamaa fi bulchaa.",
      searchAppsPlaceholder: "Mata duree hojii, imeelii ykn xalayaa iyyannootiin barbaadi...",
      filters: "Calaltuu",
      allApplications: "Iyyannoo Hunda",
      pending: "Eegaa Jira",
      inReview: "Gamaaggama Irra",
      hired: "Qacarame",
      rejected: "Kuffifame",
      tryAdjustingSearchFilters: "Bu'aan wal simu hin argamne. Maaloo barbaacha ykn calaltuu sirreessaa.",
      applicationsWillAppear: "Yeroo hojjettoonni bilisaa beeksisa hojii keessan irratti iyyatan iyyannoowwan asitti mul'atu.",
      allJobs: "Hojiiwwan Hunda",
      copiedToClipboard: "Garagalfameera!",
      copyPhoneNumber: "Lakkoofsa Bilbilaa Garagalchi",
      loadingDashboard: "Daashboordiin keessan fe'amaa jira...",
      matched: "Kan Walsimu:",
      totalApplications: "Iyyannoowwan Waliigalaa",
      liveData: "Odeeffannoo kallattii",
      completedProjects: "Proojektoota Xumuraman",
      totalEarnings: "Galii Waliigalaa",
      profileViews: "Ilaalcha Profaayilii",
      about: "Waa'ee",
      workExperience: "Muuxannoo Hojii",
      workSetupAndPreferences: "Haala Hojii fi Filannoowwan",
      experienceLevel: "Sadarkaa Muuxannoo",
      preferredArrangement: "Haala Hojii Filatamaa",
      contractFullTime: "Kontiraata / Yeroo Guutuu",
      skills: "Ogummaawwan",
      certifications: "Ragaawwan",
      preferredJobTypes: "Gosa Hojii Filataman",
      links: "Liinkiiwwan",
    },
    secondaryPages: {
      lessThan1Month: "Ji'a 1 gadi",
      moreThan3Months: "Ji'a 3 ol",
      visibilityLabel: "Mul'ata:",
      publicLabel: "Hundaaf",
      privateLabel: "Dhuunfaa",
      experience: "Muuxannoo",
      education: "Barnoota",
      gender: "Saala",
      category: "Gosa",
      jobSite: "Marsariitii Hojii",
      jobSector: "Damee Hojii",
      compensation: "Kaffaltii",
      visibility: "Mul'ata",
      enterAdminBlog: "Biloogii Bulchaa Seeni",
      title: "Mata Duree",
      featuredImage: "Suuraa Ijoo",
      content: "Qabiyyee",
      loading: "Fe'amaa jira...",
      blogPostNotFound: "Barreeffamni Biloogii Hin Argamne",
      loadingBlogPost: "Barreeffamni biloogii fe'amaa jira...",
      editBlogPost: "Barreeffama Biloogii Gulaali",
      backToBlog: "Gara Biloogiitti Deebi'i",
      loadingAccount: "Akkaawuntiin keessan fe'amaa jira...",
      sharePhoneTitle: "Lakkoofsa Bilbilaa Qooduu?",
      registrationSuccessful: "Galmeen Milkaa'eera!",
      fillDetails: "Jalqabuuf odeeffannoo keessan guutaa",
      email: "Imeelii",
      firstName: "Maqaa Jalqabaa",
      lastName: "Maqaa Abbaa",
      dateOfBirth: "Guyyaa Dhalootaa",
      country: "Biyya",
      city: "Magaalaa",
      loadingDirectory: "Tarree fe'amaa jira...",
      directoryLandingPage: "Fuula Tarree",
      activePool: "Ogeessota Jiran",
      averagePay: "Kaffaltii Giddugaleessaa",
      avgOnboarding: "Yeroo Jalqabaa",
    },
    adminPages: {
      signOut: "Ba'i",
      openModule: "Mooduulii Bani",
      enterBlogStudio: "Istuudiyoo Biloogii Seeni",
      freelancer: "Hojjataa Bilisaa",
      primarySkill: "Ogummaa Ijoo",
      location: "Bakka",
      completed: "Xumurame",
      joined: "Kan Makame",
      actions: "Gochaalee",
      view: "Ilaali",
      delete: "Haqi",
      enterJobModeration: "Gamaaggama Hojii Seeni",
      loadingPendingJobs: "Hojiiwwan eegaa jiran fe'amaa jiru...",
      approve: "Mirkaneessi",
      decline: "Didi",
      emailLabel: "Imeelii:",
      nameLabel: "Maqaa:",
      phoneLabel: "Bilbila:",
      roleLabel: "Gahee:",
      paymentReceipt: "Nagahee Kaffaltii",
      failedToLoadImage: "Suuraa fe'uun hin danda'amne",
    },
    apiDocs: {
      badge: "Sanada Seera Qabeessa Ogeessotaa",
      title: "API HustleX fi Qajeelfama Itti Fayyadamaa",
      subtitle: "Fayyadamtoota hayyamamaniif furtuu mirkaneessaa, seera itti fayyadamaa fi ibsa teeknikaa.",
      letterHeading: "Beeksisa Seera Qabeessa Ogeessotaa fi Michootaaf",
      letterGreeting: "Kabajamoo Ogeessa,",
      letterBody1: "HustleX waliin hojjechuu keessaniif galatoomaa. Fayyadamni API HustleX fayyadamtoota galmaa'anii fi ulaagaalee teeknikaa, nageenyaa fi seera itti fayyadamaa keenya kabajaniif qofa kennama.",
      letterBody2: "Wal-hidhamiinsa kamiyyuu osoo hin jalqabin dura qajeelfamoota armaan gadii sirriitti dubbisaa. Furtuun API keessan akkaawuntii keessan waan bakka bu'uuf, gaaffiiwwan isaan ergaman hundaaf itti gaafatamummaa qabdu.",
      letterClosing: "Kabajaan,",
      letterSignature: "Bulchiinsa Plaatformii HustleX",
      credentialsTitle: "Furtuu API Keessan",
      apiKeyLabel: "Furtuu Mirkaneessaa (API Key)",
      showKey: "Furtuu Agarsiisi",
      hideKey: "Furtuu Dhoksi",
      copyKey: "Furtuu Garagalchi",
      copiedKey: "Garagalchameera",
      securityNoticeLabel: "Akeekkachiisa Nageenyaa:",
      securityNoticeText: "Furtuu kana iccitiin eegaa; koodii fuulduraa ykn kuusaa uummataa keessatti hin maxxansinaa. Namni furtuu kana qabu kamiyyuu maqaa akkaawuntii keessaniitiin hojjechuu danda'a.",
      usageTitle: "Fakkeenya Itti Fayyadamaa",
      rulesTitle: "Seera API fi Qajeelfama Itti Fayyadamaa",
      rulesSubtitle: "Wal-hidhamiinsi hundi ulaagaalee hojii fi nageenyaa armaan gadii kabajuu qaba:",
      rule1Title: "1. Iccitii Furtuu",
      rule1Desc: "Furtuu API keessan naannoo sarvarii nageenya qabu keessa qofa kaa'aa. Qaama sadaffaaf hin qoodinaa.",
      rule2Title: "2. Daangaa Saffisaa fi Fayyadama Haqa Qabeessa",
      rule2Desc: "Gaaffiiwwan hanga madaalawaa keessatti ergaa. Daataa tuutaan fudhachuun (scraping) ykn tasgabbii plaatformii jeequun dhorkaa dha.",
      rule3Title: "3. Iccitii Daataa fi Hayyama",
      rule3Desc: "Odeeffannoo hojii, piroofayilii fi iyyannoo hojii hayyamameef qofa fayyadamaa. Hayyama malee gurguruun ykn raabsuun dhorkaa dha.",
      rule4Title: "4. Gochoota Dhorkaman",
      rule4Desc: "API ergaa tuutaa hin barbaadamne erguuf, seera qacarii cabsuuf ykn karaa hin hayyamamne yaaluuf hin fayyadaminaa.",
      rule5Title: "5. Tarkaanfii Seera Kabachiisuu",
      rule5Desc: "Seeronni kun yoo caban HustleX hayyama API haquu ykn akkaawuntii dhaabuu mirga qaba.",
      endpointsTitle: "Karaalee API Ijoo",
      endpointsSubtitle: "Gaaffii hunda irratti Authorization: Bearer <API_KEY> fi Content-Type: application/json dabalaa.",
      statusCodesTitle: "Koodii Deebii Idilee",
      generateNewKey: "Furtuu API Haaraa Uumi",
      keyNamePlaceholder: "Maqaa furtuu (fkn. Sarvarii Ijoo)",
      createdAtLabel: "Yeroo Uumame",
      revokeKey: "Haqi",
      activeKeyBadge: "Si'aawaa",
    },
    components: {
      achievementBadges: "Baajii Milkaa'inaa",
      signOut: "Ba'i",
      loadingProfile: "Profaayiliin fe'amaa jira...",
      completeClientProfile: "Daashboordii maamilaa fayyadamuuf profaayilii dhaabbataa keessan guutaa",
      clientProfileSetup: "Qindaa'ina Profaayilii Maamilaa",
      companyInformation: "Odeeffannoo Dhaabbataa",
      addLogo: "Loogoo Dabali",
      clickUploadLogo: "Loogoo dhaabbataa ol-kaa'uuf cuqaasaa",
      fileSizeLimit: "JPG, PNG hanga 5MB",
      removeLogo: "Loogoo haqi",
      findEliteFreelancers: "Hojjattoota Bilisaa Ciccimoo Barbaadi",
      viewMyJobs: "Hojiiwwan Koo Ilaali",
      postAJob: "Hojii Maxxansi",
      checkStatus: "Haala Ilaali",
      message: "Ergaa",
      freelancerMode: "Haala Hojjataa Bilisaa",
      clientMode: "Haala Maamilaa",
      switchToClient: "Gara Maamilaatti Jijjiiri",
      switchToFreelancer: "Gara Hojjataa Bilisaatti Jijjiiri",
      addRole: "Dabali",
      modeSuffix: "Haala",
      hrDashboard: "Daashboordii Qacarii",
      freelancerDashboard: "Daashboordii Hojjataa Bilisaa",
      profile: "Profaayilii",
      lightMode: "Haala Ifaa",
      darkMode: "Haala Dukkanaa",
      logout: "Ba'i",
      clientFeedback: "Yaada Maamilaa",
      edit: "Gulaali",
      delete: "Haqi",
      contactAndLinks: "Quunnamtii fi Liinkiiwwan",
      reviewYourProfile: "Profaayilii Keessan Ilaalaa",
      basicInformation: "Odeeffannoo Bu'uuraa",
      nameLabel: "Maqaa:",
      emailLabel: "Imeelii:",
      phoneLabel: "Bilbila:",
      locationLabel: "Bakka:",
      professionalDetails: "Bal'ina Ogummaa",
      categoryLabel: "Gosa:",
      completeFreelancerProfile: "Daashboordii fayyadamuuf profaayilii hojjataa bilisaa keessan guutaa",
      freelancerProfileSetup: "Qindaa'ina Profaayilii Hojjataa Bilisaa",
      addPhoto: "Suuraa Dabali",
      clickUploadPhoto: "Suuraa profaayilii ol-kaa'uuf cuqaasaa",
      fieldOfStudyRequired: "Dameen barnootaa barbaachisaa dha",
      addWorkExperience: "Muuxannoo Hojii Dabali",
      sendMessage: "Ergaa Ergi",
      reply: "Deebisi",
      copy: "Garagalchi",
      forward: "Dabarsi",
      pin: "Maxxansi",
      pinnedMessage: "Ergaa maxxanfame",
      download: "Buufadhaa",
      prev: "Duraa",
      next: "Itti Aanu",
      loading: "Fe'amaa jira...",
    },
  },
};

export const getTranslations = (language: Language): Translations => {
  return translations[language] || translations.en;
};

export default translations;
