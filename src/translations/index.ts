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


const en: Translations = {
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
};

const translationCache: Partial<Record<Language, Translations>> = {
  en,
};

export const loadTranslations = async (language: Language): Promise<Translations> => {
  if (translationCache[language]) {
    return translationCache[language]!;
  }
  let loaded: Translations;
  switch (language) {
    case "am":
      loaded = (await import("./am")).default;
      break;
    case "ti":
      loaded = (await import("./ti")).default;
      break;
    case "om":
      loaded = (await import("./om")).default;
      break;
    default:
      loaded = en;
  }
  translationCache[language] = loaded;
  return loaded;
};

export const getTranslations = (language: Language): Translations => {
  return translationCache[language] || en;
};

export default translationCache;
