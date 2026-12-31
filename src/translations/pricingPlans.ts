import { Language } from "../store/languageSlice";

export interface PricingPlansTranslation {
  monthly: string;
  yearly: string;
  saveApprox17: string;
  perYear: string;
  perMonth: string;
  billedYearly: (monthlyEq: string) => string;
  saveAmount: (amount: string) => string;
  freeName: string;
  starterName: string;
  businessName: string;
  enterpriseName: string;
  freeQuota: string;
  starterQuota: string;
  businessQuota: string;
  enterpriseQuota: string;
  freeDesc: string;
  starterDesc: string;
  businessDesc: string;
  enterpriseDesc: string;
  freeFeatures: string[];
  starterFeatures: string[];
  businessFeatures: string[];
  enterpriseFeatures: string[];
  howItWorksTitle: string;
  howItWorksItems: { label: string; text: string }[];
}

export const pricingPlansTranslations: Record<Language, PricingPlansTranslation> = {
  en: {
    monthly: "Monthly",
    yearly: "Yearly",
    saveApprox17: "Save ~17%",
    perYear: "per year",
    perMonth: "per month",
    billedYearly: (monthlyEq: string) => `${monthlyEq} ETB/mo billed yearly`,
    saveAmount: (amount: string) => `Save ${amount} ETB (~17% off)`,
    freeName: "Free",
    starterName: "Starter",
    businessName: "Business",
    enterpriseName: "Enterprise",
    freeQuota: "3 lifetime job posts",
    starterQuota: "10 job posts",
    businessQuota: "25 job posts",
    enterpriseQuota: "50 job posts",
    freeDesc: "3 lifetime job posts per verified account",
    starterDesc: "10 job posts for growing teams and active hiring",
    businessDesc: "25 job posts for scaling companies and agencies",
    enterpriseDesc: "50 job posts for high-volume hiring organizations",
    freeFeatures: [
      "3 lifetime job posts per verified account",
      "Multi-platform posting",
      "Browse freelancer profiles",
      "Basic messaging",
      "Standard support",
      "Featured & urgent posts available separately",
    ],
    starterFeatures: [
      "10 job posts included",
      "Unused paid job credits stay valid during subscription",
      "Multi-platform posting",
      "Unlimited freelancer browsing",
      "Priority messaging & support",
      "Featured & urgent posts available separately",
    ],
    businessFeatures: [
      "25 job posts included",
      "Unused paid job credits stay valid during subscription",
      "Multi-platform posting",
      "Unlimited freelancer browsing",
      "Priority messaging & support",
      "Advanced search filters & job analytics",
      "Featured & urgent posts available separately",
    ],
    enterpriseFeatures: [
      "50 job posts included",
      "Unused paid job credits stay valid during subscription",
      "Multi-platform posting",
      "Unlimited freelancer access",
      "Premium messaging & video calls",
      "Dedicated support & account manager",
      "API access & custom branding",
      "Featured & urgent posts available separately",
    ],
    howItWorksTitle: "How Subscriptions Work",
    howItWorksItems: [
      { label: "Free:", text: "3 lifetime job posts per verified account." },
      { label: "Monthly:", text: "Subscription renews every month." },
      { label: "Yearly:", text: "One payment for 12 months with an ~17% discount." },
      { label: "Job Credits:", text: "Unused paid job credits remain valid during the subscription period." },
    ],
  },

  am: {
    monthly: "ወርሃዊ",
    yearly: "ዓመታዊ",
    saveApprox17: "~17% ይቆጥቡ",
    perYear: "በዓመት",
    perMonth: "በወር",
    billedYearly: (monthlyEq: string) => `በዓመት ሲከፈል በወር ${monthlyEq} ብር`,
    saveAmount: (amount: string) => `${amount} ብር ይቆጥቡ (~17% ቅናሽ)`,
    freeName: "ነፃ",
    starterName: "ጀማሪ (Starter)",
    businessName: "ቢዝነስ (Business)",
    enterpriseName: "ኢንተርፕራይዝ (Enterprise)",
    freeQuota: "3 የዕድሜ ልክ የሥራ ማስታወቂያዎች",
    starterQuota: "10 የሥራ ማስታወቂያዎች",
    businessQuota: "25 የሥራ ማስታወቂያዎች",
    enterpriseQuota: "50 የሥራ ማስታወቂያዎች",
    freeDesc: "ለተረጋገጠ መለያ 3 የዕድሜ ልክ የሥራ ማስታወቂያዎች",
    starterDesc: "ለማደግ ላይ ያሉ ቡድኖች 10 የሥራ ማስታወቂያዎች",
    businessDesc: "ለሚስፋፉ ኩባንያዎች እና ኤጀንሲዎች 25 የሥራ ማስታወቂያዎች",
    enterpriseDesc: "ብዙ ባለሙያዎችን ለሚቀጥሩ ትላልቅ ድርጅቶች 50 የሥራ ማስታወቂያዎች",
    freeFeatures: [
      "ለተረጋገጠ መለያ 3 የዕድሜ ልክ የሥራ ማስታወቂያዎች",
      "በብዙ መድረኮች ላይ ማጋራት",
      "የባለሙያዎችን መገለጫ መመልከት",
      "መሠረታዊ መልእክት መላላኪያ",
      "መደበኛ ድጋፍ",
      "ተለይተው የሚታዩ (Featured) እና አስቸኳይ ልጥፎች ለብቻ ይገኛሉ",
    ],
    starterFeatures: [
      "10 የሥራ ማስታወቂያዎችን ያካትታል",
      "ያልተጠቀሙባቸው የሥራ ክሬዲቶች በደንበኝነት ጊዜው ሁሉ ያገለግላሉ",
      "በብዙ መድረኮች ላይ ማጋራት",
      "ያልተገደበ የባለሙያዎች ፍለጋ",
      "ቅድሚያ የሚሰጠው መልእክት እና ድጋፍ",
      "ተለይተው የሚታዩ (Featured) እና አስቸኳይ ልጥፎች ለብቻ ይገኛሉ",
    ],
    businessFeatures: [
      "25 የሥራ ማስታወቂያዎችን ያካትታል",
      "ያልተጠቀሙባቸው የሥራ ክሬዲቶች በደንበኝነት ጊዜው ሁሉ ያገለግላሉ",
      "በብዙ መድረኮች ላይ ማጋራት",
      "ያልተገደበ የባለሙያዎች ፍለጋ",
      "ቅድሚያ የሚሰጠው መልእክት እና ድጋፍ",
      "የላቁ የፍለጋ ማጣሪያዎች እና የሥራ ትንታኔ",
      "ተለይተው የሚታዩ (Featured) እና አስቸኳይ ልጥፎች ለብቻ ይገኛሉ",
    ],
    enterpriseFeatures: [
      "50 የሥራ ማስታወቂያዎችን ያካትታል",
      "ያልተጠቀሙባቸው የሥራ ክሬዲቶች በደንበኝነት ጊዜው ሁሉ ያገለግላሉ",
      "በብዙ መድረኮች ላይ ማጋራት",
      "ያልተገደበ የባለሙያዎች መዳረሻ",
      "የላቀ መልእክት እና የቪዲዮ ጥሪ",
      "ልዩ ድጋፍ እና የአካውንት ኃላፊ",
      "የAPI መዳረሻ እና ብጁ ብራንዲንግ",
      "ተለይተው የሚታዩ (Featured) እና አስቸኳይ ልጥፎች ለብቻ ይገኛሉ",
    ],
    howItWorksTitle: "የደንበኝነት ምዝገባዎች እንዴት እንደሚሠሩ",
    howItWorksItems: [
      { label: "ነፃ:", text: "ለተረጋገጠ መለያ 3 የዕድሜ ልክ የሥራ ማስታወቂያዎች።" },
      { label: "ወርሃዊ:", text: "የደንበኝነት ምዝገባው በየወሩ ይታደሳል።" },
      { label: "ዓመታዊ:", text: "ለ12 ወራት በአንድ ጊዜ ክፍያ ~17% ቅናሽ።" },
      { label: "የሥራ ክሬዲቶች:", text: "ያልተጠቀሙባቸው የተከፈለባቸው ክሬዲቶች በደንበኝነት ጊዜው ውስጥ ያገለግላሉ።" },
    ],
  },

  om: {
    monthly: "Ji'a ji'aan",
    yearly: "Waggaa",
    saveApprox17: "~17% qusadhaa",
    perYear: "waggatti",
    perMonth: "ji'atti",
    billedYearly: (monthlyEq: string) => `Waggatti yoo kaffalamu ji'atti ETB ${monthlyEq}`,
    saveAmount: (amount: string) => `ETB ${amount} qusadhaa (~17% hir'ina)`,
    freeName: "Bilisa",
    starterName: "Jalqabaa (Starter)",
    businessName: "Daldalaa (Business)",
    enterpriseName: "Dhaabbataa (Enterprise)",
    freeQuota: "Maxxansa hojii bara dheeraa 3",
    starterQuota: "Maxxansa hojii 10",
    businessQuota: "Maxxansa hojii 25",
    enterpriseQuota: "Maxxansa hojii 50",
    freeDesc: "Akkaawuntii mirkanaa'eef maxxansa hojii 3",
    starterDesc: "Garee guddachaa jiraniif maxxansa hojii 10",
    businessDesc: "Dhaabbilee guddachaa jiraniif maxxansa hojii 25",
    enterpriseDesc: "Dhaabbilee qacarii guddaa qabaniif maxxansa hojii 50",
    freeFeatures: [
      "Akkaawuntii mirkanaa'eef maxxansa hojii 3",
      "Waltajjiiwwan hedduurratti maxxansuu",
      "Piroofaayila ogeeyyii ilaaluu",
      "Ergaa bu'uuraa",
      "Deeggarsa idilee",
      "Maxxansa addaa (Featured) fi ariifachiisaa kophaatti argama",
    ],
    starterFeatures: [
      "Maxxansa hojii 10 dabalata",
      "Kireediitiin hojii hin fayyadamne yeroo miseensummaa keessatti tura",
      "Waltajjiiwwan hedduurratti maxxansuu",
      "Ogeeyyii daangaa malee sakatta'uu",
      "Ergaa fi deeggarsa dursa qabu",
      "Maxxansa addaa (Featured) fi ariifachiisaa kophaatti argama",
    ],
    businessFeatures: [
      "Maxxansa hojii 25 dabalata",
      "Kireediitiin hojii hin fayyadamne yeroo miseensummaa keessatti tura",
      "Waltajjiiwwan hedduurratti maxxansuu",
      "Ogeeyyii daangaa malee sakatta'uu",
      "Ergaa fi deeggarsa dursa qabu",
      "Calaltuu barbaachaa fi xiinxala hojii",
      "Maxxansa addaa (Featured) fi ariifachiisaa kophaatti argama",
    ],
    enterpriseFeatures: [
      "Maxxansa hojii 50 dabalata",
      "Kireediitiin hojii hin fayyadamne yeroo miseensummaa keessatti tura",
      "Waltajjiiwwan hedduurratti maxxansuu",
      "Fayyadama ogeeyyii daangaa malee",
      "Ergaa olaanaa fi bilbila viidiyoo",
      "Deeggarsa addaa fi bulchaa herregaa",
      "Fayyadama API fi biraandii dhuunfaa",
      "Maxxansa addaa (Featured) fi ariifachiisaa kophaatti argama",
    ],
    howItWorksTitle: "Miseensummaan Akkamitti Hojjeta",
    howItWorksItems: [
      { label: "Bilisa:", text: "Akkaawuntii mirkanaa'eef maxxansa hojii 3." },
      { label: "Ji'a ji'aan:", text: "Miseensummaan ji'a ji'aan haaromfama." },
      { label: "Waggaa:", text: "Ji'oota 12f kaffaltii tokkoon hir'ina ~17%." },
      { label: "Kireediitii Hojii:", text: "Kireediitiin kaffalame yeroo miseensummaa keessatti tura." },
    ],
  },

  ti: {
    monthly: "ወርሓዊ",
    yearly: "ዓመታዊ",
    saveApprox17: "~17% ቆጥቡ",
    perYear: "ኣብ ዓመት",
    perMonth: "ኣብ ወርሒ",
    billedYearly: (monthlyEq: string) => `ብዓመት ምስ ዝኽፈል ኣብ ወርሒ ${monthlyEq} ብር`,
    saveAmount: (amount: string) => `${amount} ብር ቆጥቡ (~17% ቅናሽ)`,
    freeName: "ነጻ",
    starterName: "ጀማሪ (Starter)",
    businessName: "ቢዝነስ (Business)",
    enterpriseName: "ኢንተርፕራይዝ (Enterprise)",
    freeQuota: "3 ናይ ዕድመ ልክዕ ምልክታ ስራሕቲ",
    starterQuota: "10 ምልክታ ስራሕቲ",
    businessQuota: "25 ምልክታ ስራሕቲ",
    enterpriseQuota: "50 ምልክታ ስራሕቲ",
    freeDesc: "ንዝተረጋገጸ ሕሳብ 3 ናይ ዕድመ ልክዕ ምልክታ ስራሕቲ",
    starterDesc: "ንዝዓብዩ ጉጅለታት 10 ምልክታ ስራሕቲ",
    businessDesc: "ንዝሰፍሑ ትካላትን ኤጀንሲታትን 25 ምልክታ ስራሕቲ",
    enterpriseDesc: "ብዙሕ ምቑጻር ንዘካይዱ ትካላት 50 ምልክታ ስራሕቲ",
    freeFeatures: [
      "ንዝተረጋገጸ ሕሳብ 3 ናይ ዕድመ ልክዕ ምልክታ ስራሕቲ",
      "ኣብ ብዙሓት መድረኻት ምዝርጋሕ",
      "ፕሮፋይል ሰራሕተኛታት ምርኣይ",
      "መሰረታዊ መልእኽቲ",
      "ስሩዕ ደገፍ",
      "ፍሉያት (Featured) እና ህጹጻት ልጥፋት በይኖም ይርከቡ",
    ],
    starterFeatures: [
      "10 ምልክታ ስራሕቲ ይሓቁፍ",
      "ዘይተጠቀምኩምሎም ክሬዲታት ኣብ እዋን ኣባልነትኩም ይጸንሑ",
      "ኣብ ብዙሓት መድረኻት ምዝርጋሕ",
      "ዘይተገደበ ምድላይ ሰራሕተኛታት",
      "ቀዳምነት ዘለዎ መልእኽትን ደገፍን",
      "ፍሉያት (Featured) እና ህጹጻት ልጥፋት በይኖም ይርከቡ",
    ],
    businessFeatures: [
      "25 ምልክታ ስራሕቲ ይሓቁፍ",
      "ዘይተጠቀምኩምሎም ክሬዲታት ኣብ እዋን ኣባልነትኩም ይጸንሑ",
      "ኣብ ብዙሓት መድረኻት ምዝርጋሕ",
      "ዘይተገደበ ምድላይ ሰራሕተኛታት",
      "ቀዳምነት ዘለዎ መልእኽትን ደገፍን",
      "ዝማዕበለ መጻረዪ ምድላይን ትንተና ስራሕን",
      "ፍሉያት (Featured) እና ህጹጻት ልጥፋት በይኖም ይርከቡ",
    ],
    enterpriseFeatures: [
      "50 ምልክታ ስራሕቲ ይሓቁፍ",
      "ዘይተጠቀምኩምሎም ክሬዲታት ኣብ እዋን ኣባልነትኩም ይጸንሑ",
      "ኣብ ብዙሓት መድረኻት ምዝርጋሕ",
      "ዘይተገደበ መእተዊ ሰራሕተኛታት",
      "ላዕለዋይ መልእኽትን ቪድዮ ጻውዒትን",
      "ፍሉይ ደገፍን ኣካውንት ሓላፊን",
      "መእተዊ API እና ብጁ ብራንዲንግ",
      "ፍሉያት (Featured) እና ህጹጻት ልጥፋት በይኖም ይርከቡ",
    ],
    howItWorksTitle: "ኣባልነታት ከመይ ይሰርሑ",
    howItWorksItems: [
      { label: "ነጻ:", text: "ንዝተረጋገጸ ሕሳብ 3 ናይ ዕድመ ልክዕ ምልክታ ስራሕቲ።" },
      { label: "ወርሓዊ:", text: "ኣባልነት በብወርሑ ይሕደስ።" },
      { label: "ዓመታዊ:", text: "ን12 ኣዋርሕ ብሓደ ክፍሊት ~17% ቅናሽ።" },
      { label: "ክሬዲት ስራሕ:", text: "ዘይተጠቀምኩምሎም ክሬዲታት ኣብ እዋን ኣባልነትኩም ይጸንሑ።" },
    ],
  },
};
