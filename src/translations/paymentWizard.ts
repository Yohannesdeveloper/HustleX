import { Language } from "../store/languageSlice";

export interface PaymentWizardTranslations {
  backToPricing: string;
  encryptedCheckout: string;
  completeSubscription: string;
  subtitle: string;
  step1: string;
  step2: string;
  selectedPlan: string;
  perMonth: string;
  monthlyLabel: string;
  yearlyDiscountLabel: string;
  yearlyBadge: string;
  jobsShort: (n: number) => string;
  planNames: {
    starter: string;
    business: string;
    enterprise: string;
  };
  planDesc: (jobs: number) => string;
  currencyLabel: string;
  premiumPlan: string;
  forEnterprise: string;
  billedMonthly: string;
  choosePaymentMethod: string;
  instant: string;
  testMode: string;
  chapaGateway: string;
  chapaChannels: string;
  chapaDesc: string;
  payWithChapa: (amount: string) => string;
  chapaCheckout: string;
  securedByChapa: string;
  awashbirr: string;
  awashBirrNumber: string;
  testModeActiveChapa: string;
  melapaysGateway: string;
  melapaysChannels: string;
  melapaysDesc: string;
  manualTelebirr: string;
  uploadReceipt: string;
  manualTelebirrDesc: string;
  verifiedIn24Hours: string;
  instructionsTitle: string;
  instruction1: string;
  instruction2: (amount: string) => string;
  instruction3: string;
  instruction4: string;
  clickToUpload: string;
  uploadFormat: string;
  officialMerchantAccount: string;
  uploadReceiptAbove: string;
  submitReceipt: string;
  uploadingReceipt: string;
  receiptSubmitted: string;
  receiptSubmittedDesc: string;
  whatHappensNext: string;
  reviewNotice: string;
  goToDashboard: string;
  goToHiringDashboard: string;
  postJobNow: string;
  paymentConfirmed: string;
  instantActivationComplete: string;
  plan: string;
  amountPaid: string;
  gateway: string;
  channel: string;
  transactionRef: string;
  selectChannel: string;
  telebirr: string;
  cbebirr: string;
  bankCard: string;
  telebirrMobileNumber: string;
  cbeBirrNumber: string;
  cardNumber: string;
  cardExpiration: string;
  cvv: string;
  connectingGateway: string;
  payWithMelapays: (amount: string) => string;
  securedBy: string;
  cancelTransaction: string;
  authorizeTestPayment: string;
  verifyingTransaction: string;
  melapaysCheckout: string;
  sandboxTestGateway: string;
  merchant: string;
  totalDue: string;
  testModeActive: string;
  testModeKeyNotice: string;
  testModeNoRealMoney: string;
  fillTestData: string;
  phoneHelperTestMode: string;
  comingSoon: string;
}

export const paymentWizardTranslations: Record<Language, PaymentWizardTranslations> = {
  en: {
    backToPricing: "Back to Pricing",
    encryptedCheckout: "256-Bit Encrypted Checkout",
    completeSubscription: "Complete Your Subscription",
    subtitle:
      "Activate your membership to post jobs, message freelancers, and manage hiring in one place.",
    step1: "Choose & Pay",
    step2: "Active Access",
    selectedPlan: "Selected Plan",
    perMonth: "per month",
    monthlyLabel: "Monthly",
    yearlyDiscountLabel: "Yearly (-17%)",
    yearlyBadge: "12 months (~17% off)",
    jobsShort: (n: number) => `${n} jobs`,
    planNames: {
      starter: "Starter",
      business: "Business",
      enterprise: "Enterprise",
    },
    planDesc: (jobs: number) =>
      `${jobs} job posts • Unused paid credits stay valid during your subscription`,
    currencyLabel: "ETB",
    premiumPlan: "Premium Plan",
    forEnterprise: "For large organizations",
    billedMonthly: "Billed monthly • Cancel anytime",
    choosePaymentMethod: "Choose Payment Method",
    instant: "Instant",
    testMode: "Test Mode",
    chapaGateway: "Chapa Gateway",
    chapaChannels: "Telebirr, CBE, Awash & Cards",
    chapaDesc:
      "Pay through Chapa using Telebirr, CBE Birr, Awash Bank, or bank cards with immediate activation.",
    payWithChapa: (amount: string) => `Pay ${amount} with Chapa`,
    chapaCheckout: "Chapa Checkout",
    securedByChapa: "Secured by Chapa Payments • Instant activation",
    awashbirr: "Awash Birr",
    awashBirrNumber: "Awash Birr / Account Number",
    testModeActiveChapa: "Chapa Sandbox Test Mode Active",
    melapaysGateway: "MelaPays Gateway",
    melapaysChannels: "Telebirr, CBE Birr & Card",
    melapaysDesc:
      "Pay automatically with instant membership activation. Supports local mobile wallets and bank cards.",
    manualTelebirr: "Manual Telebirr",
    uploadReceipt: "Upload receipt screenshot",
    manualTelebirrDesc:
      "Transfer the amount directly to our Telebirr phone number and upload your confirmation receipt for review.",
    verifiedIn24Hours: "Reviewed by our team within 24 hours",
    instructionsTitle: "Telebirr Manual Transfer Instructions",
    instruction1: "Open your Telebirr mobile application",
    instruction2: (amount: string) =>
      `Send ${amount} to the official HustleX Telebirr phone number: 0942927999`,
    instruction3: "Take a screenshot of the completed transfer confirmation",
    instruction4: "Upload the receipt image below for verification",
    clickToUpload: "Click to upload Telebirr receipt",
    uploadFormat: "JPG, PNG, WebP (max 10MB)",
    officialMerchantAccount: "Official HustleX Telebirr Phone Number",
    uploadReceiptAbove: "Upload Receipt Above to Submit",
    submitReceipt: "Submit Receipt for Review",
    uploadingReceipt: "Uploading & Submitting Receipt...",
    receiptSubmitted: "Receipt Submitted",
    receiptSubmittedDesc:
      "Your Telebirr payment receipt has been submitted for review. Your subscription will be activated once verified by our team.",
    whatHappensNext: "What happens next?",
    reviewNotice:
      "Our administrative team will review and verify your receipt within 24 hours. You will receive an email confirmation once approved.",
    goToDashboard: "Go to Dashboard",
    goToHiringDashboard: "Go to Hiring Dashboard",
    postJobNow: "Post a Job Now",
    paymentConfirmed: "Payment Confirmed",
    instantActivationComplete: "⚡ Instant Activation Complete",
    plan: "Plan:",
    amountPaid: "Amount Paid:",
    gateway: "Gateway:",
    channel: "Channel:",
    transactionRef: "Transaction Ref:",
    selectChannel: "Select Channel",
    telebirr: "Telebirr",
    cbebirr: "CBE Birr",
    bankCard: "Bank Card",
    telebirrMobileNumber: "Telebirr Mobile Number",
    cbeBirrNumber: "CBE Birr Account / Phone Number",
    cardNumber: "Card Number",
    cardExpiration: "Expiration (MM/YY)",
    cvv: "CVV",
    connectingGateway: "Connecting to MelaPays Gateway...",
    payWithMelapays: (amount: string) => `Pay ${amount} with MelaPays`,
    securedBy: "Secured by MelaPays Payments • Instant activation",
    cancelTransaction: "Cancel Transaction",
    authorizeTestPayment: "Authorize Test Payment (Success)",
    verifyingTransaction: "Verifying Transaction...",
    melapaysCheckout: "MelaPays Checkout",
    sandboxTestGateway: "Sandbox Test Gateway",
    merchant: "Merchant:",
    totalDue: "Total Due:",
    testModeActive: "MelaPays Sandbox Test Mode Active",
    testModeKeyNotice: "Transactions will be processed in test mode using key:",
    testModeNoRealMoney:
      "No real money will be charged. Subscriptions are activated immediately for testing.",
    fillTestData: "Fill Test Data",
    phoneHelperTestMode:
      "In test mode, enter any Ethiopian mobile number (e.g. 0911223344).",
    comingSoon: "Coming Soon",
  },

  am: {
    backToPricing: "ወደ ዋጋዎች ተመለስ",
    encryptedCheckout: "256-ቢት የተመሰጠረ የክፍያ ገጽ",
    completeSubscription: "የደንበኝነት ምዝገባዎን ያጠናቅቁ",
    subtitle:
      "ሥራዎችን ለመለጠፍ፣ ባለሙያዎችን ለማነጋገር እና የቅጥር ሂደትዎን በአንድ ቦታ ለማስተዳደር አባልነትዎን ያግብሩ።",
    step1: "ይምረጡ እና ይክፈሉ",
    step2: "ንቁ መዳረሻ",
    selectedPlan: "የተመረጠ ዕቅድ",
    perMonth: "በወር",
    monthlyLabel: "ወርሃዊ",
    yearlyDiscountLabel: "ዓመታዊ (-17%)",
    yearlyBadge: "12 ወራት (~17% ቅናሽ)",
    jobsShort: (n: number) => `${n} ሥራዎች`,
    planNames: {
      starter: "ጀማሪ (Starter)",
      business: "ቢዝነስ (Business)",
      enterprise: "ኢንተርፕራይዝ (Enterprise)",
    },
    planDesc: (jobs: number) =>
      `${jobs} የሥራ ማስታወቂያዎች • ያልተጠቀሙባቸው ክሬዲቶች በደንበኝነት ጊዜው ሁሉ ያገለግላሉ`,
    currencyLabel: "ብር",
    premiumPlan: "የላቀ ዕቅድ",
    forEnterprise: "ለትላልቅ ድርጅቶች",
    billedMonthly: "በየወሩ ይከፈላል • በማንኛውም ጊዜ መሰረዝ ይቻላል",
    choosePaymentMethod: "የክፍያ ዘዴ ይምረጡ",
    instant: "ፈጣን",
    testMode: "የሙከራ ሁነታ",
    chapaGateway: "ቻፓ (Chapa) ጌትዌይ",
    chapaChannels: "ቴሌብር፣ ሲቢኢ፣ አዋሽ እና ካርዶች",
    chapaDesc:
      "በቴሌብር፣ በሲቢኢ ብር፣ በአዋሽ ባንክ ወይም በባንክ ካርዶች በChapa በኩል ይክፈሉ፤ አባልነትዎም ወዲያውኑ ይነቃል።",
    payWithChapa: (amount: string) => `በChapa ${amount} ይክፈሉ`,
    chapaCheckout: "የChapa የክፍያ ገጽ",
    securedByChapa: "በChapa ደህንነቱ የተጠበቀ ክፍያ • ፈጣን ማግበር",
    awashbirr: "አዋሽ ብር",
    awashBirrNumber: "የአዋሽ ብር / ሂሳብ ቁጥር",
    testModeActiveChapa: "የChapa ሳንድቦክስ የሙከራ ሁነታ ነቅቷል",
    melapaysGateway: "MelaPays ጌትዌይ",
    melapaysChannels: "ቴሌብር፣ ሲቢኢ ብር እና ካርድ",
    melapaysDesc:
      "አባልነትዎ ወዲያውኑ በሚገለጽበት ሁኔታ በራስ-ሰር ይክፈሉ። የአገር ውስጥ የሞባይል ቦርሳዎችን እና የባንክ ካርዶችን ይደግፋል።",
    manualTelebirr: "በእጅ የሚከፈል ቴሌብር",
    uploadReceipt: "የደረሰኝ ቅጽበታዊ ገጽ እይታ (ስክሪንሾት) ይጫኑ",
    manualTelebirrDesc:
      "ክፍያውን በቀጥታ ወደ ቴሌብር ስልክ ቁጥራችን ያስተላልፉ እና ለማረጋገጫ የክፍያ ደረሰኝዎን ይጫኑ።",
    verifiedIn24Hours: "በቡድናችን በ24 ሰዓታት ውስጥ ይረጋገጣል",
    instructionsTitle: "የቴሌብር የእጅ ዝውውር መመሪያዎች",
    instruction1: "የቴሌብር ሞባይል መተግበሪያዎን ይክፈቱ",
    instruction2: (amount: string) =>
      `${amount} ወደ ዋናው የHustleX ቴሌብር ስልክ ቁጥር (0942927999) ይላኩ`,
    instruction3: "የተጠናቀቀውን የዝውውር ማረጋገጫ ስክሪንሾት ያንሱ",
    instruction4: "ለማረጋገጥ የደረሰኝ ምስሉን ከታች ይጫኑ",
    clickToUpload: "የቴሌብር ደረሰኝ ለመጫን እዚህ ይጫኑ",
    uploadFormat: "JPG, PNG, WebP (ከፍተኛ 10ሜባ)",
    officialMerchantAccount: "የHustleX ዋና የቴሌብር ስልክ ቁጥር",
    uploadReceiptAbove: "ለማስገባት ከላይ ደረሰኝ ይጫኑ",
    submitReceipt: "ደረሰኝን ለግምገማ ያስገቡ",
    uploadingReceipt: "ደረሰኝ በመጫን እና በማስገባት ላይ...",
    receiptSubmitted: "ደረሰኝ ገብቷል",
    receiptSubmittedDesc:
      "የቴሌብር ክፍያ ደረሰኝዎ ለግምገማ ቀርቧል። አባልነትዎ በቡድናችን እንደተረጋገጠ ይነቃል።",
    whatHappensNext: "ቀጥሎ ምን ይሆናል?",
    reviewNotice:
      "የአስተዳዳሪ ቡድናችን ደረሰኝዎን በ24 ሰዓታት ውስጥ ገምግሞ ያረጋግጣል። እንደጸደቀ የኢሜይል ማረጋገጫ ይደርስዎታል።",
    goToDashboard: "ወደ ዳሽቦርድ ይሂዱ",
    goToHiringDashboard: "ወደ ቅጥር ዳሽቦርድ ይሂዱ",
    postJobNow: "አሁን ሥራ ይለጥፉ",
    paymentConfirmed: "ክፍያው ተረጋግጧል",
    instantActivationComplete: "⚡ ፈጣን ማግበር ተጠናቋል",
    plan: "ዕቅድ:",
    amountPaid: "የተከፈለው መጠን:",
    gateway: "ጌትዌይ:",
    channel: "ቻናል:",
    transactionRef: "የግብይት መለያ (Ref):",
    selectChannel: "ቻናል ይምረጡ",
    telebirr: "ቴሌብር",
    cbebirr: "ሲቢኢ ብር",
    bankCard: "የባንክ ካርድ",
    telebirrMobileNumber: "የቴሌብር ሞባይል ቁጥር",
    cbeBirrNumber: "የሲቢኢ ብር ሂሳብ / ስልክ ቁጥር",
    cardNumber: "የካርድ ቁጥር",
    cardExpiration: "የሚያበቃበት (ወር/ዓመት)",
    cvv: "ሲቪቪ (CVV)",
    connectingGateway: "ወደ MelaPays ጌትዌይ በመገናኘት ላይ...",
    payWithMelapays: (amount: string) => `በMelaPays ${amount} ይክፈሉ`,
    securedBy: "በMelaPays ደህንነቱ የተጠበቀ ክፍያ • ፈጣን ማግበር",
    cancelTransaction: "ግብይቱን ሰርዝ",
    authorizeTestPayment: "የሙከራ ክፍያ ፍቀድ (ስኬት)",
    verifyingTransaction: "ግብይቱ በመረጋገጥ ላይ...",
    melapaysCheckout: "MelaPays የክፍያ ገጽ",
    sandboxTestGateway: "የሳንድቦክስ የሙከራ ጌትዌይ",
    merchant: "ነጋዴ:",
    totalDue: "ጠቅላላ የሚከፈል:",
    testModeActive: "የMelaPays ሳንድቦክስ የሙከራ ሁነታ ነቅቷል",
    testModeKeyNotice: "ግብይቶች በዚህ የሙከራ ቁልፍ በኩል ይስተናገዳሉ:",
    testModeNoRealMoney:
      "ምንም እውነተኛ ገንዘብ አይከፈልም። ለሙከራ ሲባል አባልነቶች ወዲያውኑ ይነቃሉ።",
    fillTestData: "የሙከራ መረጃ ሙላ",
    phoneHelperTestMode: "በሙከራ ሁነታ ማንኛውንም የኢትዮጵያ ስልክ ቁጥር ያስገቡ (ለምሳሌ፡ 0911223344)።",
    comingSoon: "በቅርቡ ይጠብቁ",
  },

  om: {
    backToPricing: "Gara Gatiitti Deebi'i",
    encryptedCheckout: "Kaffaltii 256-Bit'n Dhoksaa Ta'e (Encrypted)",
    completeSubscription: "Galmee Miseensummaa Keessanii Xumuraa",
    subtitle:
      "Hojiiwwan maxxansuuf, ogeeyyii bilisaa quunnamuuf, fi adeemsa qacarii iddoo tokkotti bulchuuf miseensummaa keessan hojiitti hiikaa.",
    step1: "Filadhuu fi Kaffali",
    step2: "Fayyadama Si'aawaa",
    selectedPlan: "Karoora Filatame",
    perMonth: "ji'atti",
    monthlyLabel: "Ji'a ji'aan",
    yearlyDiscountLabel: "Waggaa (-17%)",
    yearlyBadge: "Ji'oota 12 (~17% hir'ina)",
    jobsShort: (n: number) => `Hojii ${n}`,
    planNames: {
      starter: "Jalqabaa (Starter)",
      business: "Daldalaa (Business)",
      enterprise: "Dhaabbataa (Enterprise)",
    },
    planDesc: (jobs: number) =>
      `Maxxansa hojii ${jobs} • Kireediitiin hin fayyadamne yeroo miseensummaa keessatti tura`,
    currencyLabel: "ETB",
    premiumPlan: "Karoora Ol'aanaa",
    forEnterprise: "Dhaabbilee gurguddaaf",
    billedMonthly: "Ji'a ji'aan kaffalama • Yeroo barbaaddan haquu ni dandeessu",
    choosePaymentMethod: "Mala Kaffaltii Filadhaa",
    instant: "Battalatti",
    testMode: "Haalata Qormaataa (Test Mode)",
    chapaGateway: "Chapa Gateway",
    chapaChannels: "Telebirr, CBE, Awash fi Kaardota",
    chapaDesc:
      "Telebirr, CBE Birr, Baankii Awash ykn kaardii baankiitiin karaa Chapa kaffaluun battalatti hojiitti hiikaa.",
    payWithChapa: (amount: string) => `Chapa'n ${amount} Kaffalaa`,
    chapaCheckout: "Chapa Checkout",
    securedByChapa: "Kaffaltii Chapa'n kan eegame • Hojiitti hiikuu battalaa",
    awashbirr: "Awash Birr",
    awashBirrNumber: "Lakk. Herregaa / Bilbilaa Awash Birr",
    testModeActiveChapa: "Chapa Sandbox Haalata Qormaataa Ni Hojjeta",
    melapaysGateway: "MelaPays Gateway",
    melapaysChannels: "Telebirr, CBE Birr fi Kaardii",
    melapaysDesc:
      "Kaffaltii ofumaan raawwachuun miseensummaa battalatti hojiitti hiikaa. Wallee mobaayilaa biyya keessaa fi kaardii baankii ni deggera.",
    manualTelebirr: "Telebirr Harkaatiin",
    uploadReceipt: "Suuraa nagahee (screenshot) ol fe'aa",
    manualTelebirrDesc:
      "Kaffaltii kallattiin gara lakkoofsa bilbilaa Telebirr keenyaatti dabarsaa, fi nagahee mirkaneessaa xiinxalaaf ol fe'aa.",
    verifiedIn24Hours: "Garee keenyaan sa'aatii 24 keessatti ni mirkanaa'a",
    instructionsTitle: "Qajeelfama Dabarsoo Telebirr Harkaatiin",
    instruction1: "Appilikeeshinii mobaayilaa Telebirr keessanii banaa",
    instruction2: (amount: string) =>
      `Qarshii ${amount} gara lakkoofsa bilbilaa Telebirr HustleX (0942927999) isa sirrii ergaa`,
    instruction3: "Mirkaneessa dabarsoo xumuramee suuraa ka'aa (screenshot)",
    instruction4: "Mirkaneessaaf suuraa nagahee armaan gadiitti ol fe'aa",
    clickToUpload: "Nagahee Telebirr ol fe'uuf as tuqaa",
    uploadFormat: "JPG, PNG, WebP (hanga 10MB olaanaa)",
    officialMerchantAccount: "Lakkoofsa Bilbilaa Telebirr HustleX Isa Sirrii",
    uploadReceiptAbove: "Erguuf Nagahee Armaan Olitti Ol Fe'aa",
    submitReceipt: "Nagahee Xiinxalaaf Dhiyeessaa",
    uploadingReceipt: "Nagahee ol fe'uu fi dhiyeessaa jira...",
    receiptSubmitted: "Nagaheen Dhiyaateera",
    receiptSubmittedDesc:
      "Nagaheen kaffaltii Telebirr keessanii xiinxalaaf dhiyaateera. Miseensummaan keessan erga garee keenyaan mirkanaa'ee booda hojiitti hiikama.",
    whatHappensNext: "Itti ansee maaltu ta'a?",
    reviewNotice:
      "Gareen bulchiinsaa keenya sa'aatii 24 keessatti nagahee keessan xiinxalee mirkaneessa. Erga mirkanaa'ee booda ergaa mirkaneessaa imayilii ni argattu.",
    goToDashboard: "Gara Daashboordiitti Deebi'i",
    goToHiringDashboard: "Gara Daashboordii Qacaruutti Deebi'i",
    postJobNow: "Amma Hojii Maxxansaa",
    paymentConfirmed: "Kaffaltiin Mirkanaa'eera",
    instantActivationComplete: "⚡ Hojiitti Hiikuun Battalaa Xumurameera",
    plan: "Karoora:",
    amountPaid: "Hanga Kaffalame:",
    gateway: "Gateway:",
    channel: "Chaanaalii:",
    transactionRef: "Lakk. Dabarsoo (Ref):",
    selectChannel: "Chaanaalii Filadhaa",
    telebirr: "Telebirr",
    cbebirr: "CBE Birr",
    bankCard: "Kaardii Baankii",
    telebirrMobileNumber: "Lakk. Mobaayilaa Telebirr",
    cbeBirrNumber: "Lakk. Herregaa / Bilbilaa CBE Birr",
    cardNumber: "Lakk. Kaardii",
    cardExpiration: "Yeroo Itti Darbu (Ji'a/Waggaa)",
    cvv: "CVV",
    connectingGateway: "Gara MelaPays Gateway'tti walqabsiisaa jira...",
    payWithMelapays: (amount: string) => `MelaPays'n ${amount} Kaffalaa`,
    securedBy: "Kaffaltii MelaPays'n kan eegame • Hojiitti hiikuu battalaa",
    cancelTransaction: "Daldala Haqi",
    authorizeTestPayment: "Kaffaltii Qormaataa Mirkaneessi (Milkaa'ina)",
    verifyingTransaction: "Daldala Mirkaneessaa Jira...",
    melapaysCheckout: "MelaPays Checkout",
    sandboxTestGateway: "Sandbox Test Gateway",
    merchant: "Daldalaa:",
    totalDue: "Waliigala Kaffalamu:",
    testModeActive: "MelaPays Sandbox Haalata Qormaataa Ni Hojjeta",
    testModeKeyNotice: "Daldalli haalata qormaataatiin koodii kanaan raawwatama:",
    testModeNoRealMoney:
      "Maallaqni dhugaa hin kaffalamu. Miseensummaan qormaataaf battalatti hojiitti hiikama.",
    fillTestData: "Oodeeffannoo Qormaataa Guuti",
    phoneHelperTestMode: "Haalata qormaataatiin lakk. bilbilaa Itoophiyaa kamiyyuu galchaa (fkn. 0911223344).",
    comingSoon: "Dhiyootti",
  },

  ti: {
    backToPricing: "ናብ ዋጋታት ተመለስ",
    encryptedCheckout: "256-ቢት ዝተመስጠረ (Encrypted) ገጽ ክፍሊት",
    completeSubscription: "ምዝገባ ኣባልነትኩም ዛዝሙ",
    subtitle:
      "ስራሕቲ ንምዝርጋሕ፣ ነጻ ሰራሕተኛታት ንምዝራብን መስርሕ ምቑጻር ኣብ ሓደ ቦታ ንምምሕዳርን ኣባልነትኩም ኣንቀሳቕሱ።",
    step1: "ምረጹን ክፈሉን",
    step2: "ንጡፍ መእተዊ",
    selectedPlan: "ዝተመርጸ መደብ",
    perMonth: "ኣብ ወርሒ",
    monthlyLabel: "ወርሓዊ",
    yearlyDiscountLabel: "ዓመታዊ (-17%)",
    yearlyBadge: "12 ኣዋርሕ (~17% ቅናሽ)",
    jobsShort: (n: number) => `${n} ስራሕቲ`,
    planNames: {
      starter: "ጀማሪ (Starter)",
      business: "ቢዝነስ (Business)",
      enterprise: "ኢንተርፕራይዝ (Enterprise)",
    },
    planDesc: (jobs: number) =>
      `${jobs} ምልክታ ስራሕቲ • ዘይተጠቀምኩምሎም ክሬዲታት ኣብ እዋን ኣባልነትኩም ይጸንሑ`,
    currencyLabel: "ብር",
    premiumPlan: "ላዕለዋይ መደብ",
    forEnterprise: "ንዓበይቲ ትካላት",
    billedMonthly: "በብወርሑ ይኽፈል • ኣብ ዝኾነ እዋን ክስረዝ ይኽእል እዩ",
    choosePaymentMethod: "ሜላ ክፍሊት ምረጹ",
    instant: "ቅጽበታዊ",
    testMode: "ኩነታት ፈተነ (Test Mode)",
    chapaGateway: "ቻፓ (Chapa) ጌትዌይ",
    chapaChannels: "ቴሌብር፣ ሲቢኢ፣ ኣዋሽን ካርድታትን",
    chapaDesc:
      "ብቴሌብር፣ ሲቢኢ ብር፣ ኣዋሽ ባንክ ወይ ናይ ባንክ ካርድታት ብChapa ኣቢልኩም ብቕጽበት ክፈሉ።",
    payWithChapa: (amount: string) => `ብChapa ${amount} ክፈሉ`,
    chapaCheckout: "Chapa ናይ ክፍሊት ገጽ",
    securedByChapa: "ብChapa ዝተሓለወ ክፍሊት • ቅጽበታዊ ምንቃሕ",
    awashbirr: "ኣዋሽ ብር",
    awashBirrNumber: "ናይ ኣዋሽ ብር ሒሳብ / ስልኪ ቁጽሪ",
    testModeActiveChapa: "Chapa ሳንድቦክስ ናይ ፈተነ ኩነታት ንጡፍ እዩ",
    melapaysGateway: "MelaPays ጌትዌይ",
    melapaysChannels: "ቴሌብር፣ ሲቢኢ ብርን ካርድን",
    melapaysDesc:
      "ኣባልነትኩም ብቕጽበት እናተኸፍተ ብኣውቶማቲክ ክፈሉ። ናይ ውሽጢ ዓዲ ሞባይል ዋሌታትን ናይ ባንክ ካርድታትን ይድግፍ እዩ።",
    manualTelebirr: "ብኢድ ዝኽፈል ቴሌብር",
    uploadReceipt: "ቅጽበታዊ ናይ ስክሪን ስእሊ (screenshot) ደረሰኝ ጽዓኑ",
    manualTelebirrDesc:
      "ክፍሊት ብቀጥታ ናብ ናይ ቴሌብር ስልኪ ቁጽርና ኣመሓላልፉ፣ ንምርግጋጽ ድማ ደረሰኝ ክፍሊትኩም ጽዓኑ።",
    verifiedIn24Hours: "ብጋንታና ኣብ ውሽጢ 24 ሰዓታት ይረጋገጽ እዩ",
    instructionsTitle: "መምርሒ ምትሕልላፍ ገንዘብ ቴሌብር ብኢድ",
    instruction1: "ናይ ቴሌብር ሞባይል ኣፕሊኬሽንኩም ክፈቱ",
    instruction2: (amount: string) =>
      `${amount} ናብ ቀንዲ ናይ HustleX ቴሌብር ስልኪ ቁጽሪ (0942927999) ስደዱ`,
    instruction3: "ናይ ዝተወድአ ምትሕልላፍ መረጋገጺ ስክሪንሾት (screenshot) ውሰዱ",
    instruction4: "ንምርግጋጽ ናይ ደረሰኝ ስእሊ ኣብ ታሕቲ ጽዓኑ",
    clickToUpload: "ደረሰኝ ቴሌብር ንምጽዓን ኣብዚ ጠውቑ",
    uploadFormat: "JPG, PNG, WebP (ዝበዝሐ 10MB)",
    officialMerchantAccount: "ቀንዲ ናይ HustleX ቴሌብር ስልኪ ቁጽሪ",
    uploadReceiptAbove: "ንምቕራብ ኣብ ላዕሊ ደረሰኝ ጽዓኑ",
    submitReceipt: "ደረሰኝ ንምርመራ ኣቕርቡ",
    uploadingReceipt: "ደረሰኝ ይስቀልን ይቐርብን ኣሎ...",
    receiptSubmitted: "ደረሰኝ ቀሪቡ ኣሎ",
    receiptSubmittedDesc:
      "ናይ ቴሌብር ክፍሊት ደረሰኝኩም ንምርመራ ቀሪቡ ኣሎ። ኣባልነትኩም ብጋንታና ምስ ተረጋገጸ ክነቅሕ እዩ።",
    whatHappensNext: "ቀጺሉ እንታይ ይኸውን?",
    reviewNotice:
      "ናይ ምምሕዳር ጋንታና ኣብ ውሽጢ 24 ሰዓታት ደረሰኝኩም መርሚራ ከተረጋግጽ እያ። ምስ ጸደቐ ድማ ናይ ኢመይል መረጋገጺ ክበጽሓኩም እዩ።",
    goToDashboard: "ናብ ዳሽቦርድ ኪዱ",
    goToHiringDashboard: "ናብ ናይ ምቑጻር ዳሽቦርድ ኪዱ",
    postJobNow: "ሕጂ ስራሕ ዘርግሑ",
    paymentConfirmed: "ክፍሊት ተረጋጊጹ",
    instantActivationComplete: "⚡ ቅጽበታዊ ምንቃሕ ተወዲኡ",
    plan: "መደብ:",
    amountPaid: "ዝተኸፍለ መጠን:",
    gateway: "ጌትዌይ:",
    channel: "ቻናል:",
    transactionRef: "መወከሲ ግብይት (Ref):",
    selectChannel: "ቻናል ምረጹ",
    telebirr: "ቴሌብር",
    cbebirr: "ሲቢኢ ብር",
    bankCard: "ናይ ባንክ ካርድ",
    telebirrMobileNumber: "ናይ ቴሌብር ሞባይል ቁጽሪ",
    cbeBirrNumber: "ናይ ሲቢኢ ብር ሒሳብ / ስልኪ ቁጽሪ",
    cardNumber: "ናይ ካርድ ቁጽሪ",
    cardExpiration: "ዝወድቐሉ (ወርሒ/ዓመት)",
    cvv: "ሲቪቪ (CVV)",
    connectingGateway: "ናብ MelaPays ጌትዌይ ይራኸብ ኣሎ...",
    payWithMelapays: (amount: string) => `ብMelaPays ${amount} ክፈሉ`,
    securedBy: "ብMelaPays ዝተሓለወ ክፍሊት • ቅጽበታዊ ምንቃሕ",
    cancelTransaction: "ግብይት ሰርዝ",
    authorizeTestPayment: "ናይ ፈተነ ክፍሊት ኣፍቅድ (ዕዉት)",
    verifyingTransaction: "ግብይት ይረጋገጽ ኣሎ...",
    melapaysCheckout: "MelaPays ናይ ክፍሊት ገጽ",
    sandboxTestGateway: "ሳንድቦክስ ናይ ፈተነ ጌትዌይ",
    merchant: "ነጋዳይ:",
    totalDue: "ጠቕላላ ዝኽፈል:",
    testModeActive: "MelaPays ሳንድቦክስ ናይ ፈተነ ኩነታት ንጡፍ እዩ",
    testModeKeyNotice: "ግብይታት በዚ መፍትሕ ፈተነ ይስርሑ:",
    testModeNoRealMoney:
      "ዝኾነ ሓቀኛ ገንዘብ ኣይክፈልን። ኣባልነታት ንፈተነ ብቕጽበት ይነቕሑ።",
    fillTestData: "ናይ ፈተነ ሓበሬታ ምላእ",
    phoneHelperTestMode: "ኣብ ናይ ፈተነ ኩነታት ዝኾነ ናይ ኢትዮጵያ ስልኪ ቁጽሪ የእትዉ (ንኣብነት፡ 0911223344)።",
    comingSoon: "ቀረባ እዋን",
  },
};
