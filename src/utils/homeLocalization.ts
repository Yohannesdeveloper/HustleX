import type { Language } from "../store/languageSlice";

type LocalizedPair = { title: string; count: string };

const CATEGORY_MAP: Record<string, Record<Exclude<Language, "en">, LocalizedPair>> = {
  "Technology & Software": {
    am: { title: "ቴክኖሎጂ እና ሶፍትዌር", count: "ሶፍትዌር አልሚ፣ IT ድጋፍ፣ DevOps" },
    ti: { title: "ቴክኖሎጂን ሶፍትዌርን", count: "ኣማዕባሊ፣ IT ደገፍ፣ DevOps" },
    om: { title: "Teeknoolojii fi Sooftiweerii", count: "Ogeessa Sooftiweerii, Deeggarsa IT, DevOps" },
  },
  "Artificial Intelligence & Data Science": {
    am: { title: "አርቲፊሻል ኢንተለጀንስ እና ዳታ ሳይንስ", count: "AI መሐንዲስ፣ ዳታ ተንታኝ" },
    ti: { title: "AIን ዳታ ሳይንስን", count: "መሃንዲስ AI፣ ተንታኒ ዳታ" },
    om: { title: "AI fi Saayinsii Daataa", count: "Injinara AI, Xiinxalaa Daataa" },
  },
  "Design & Creative": {
    am: { title: "ዲዛይን እና ፈጠራ", count: "ግራፊክ ዲዛይነር፣ UI/UX ዲዛይነር" },
    ti: { title: "ዲዛይንን ፈጠራን", count: "ግራፊክ ዲዛይነር፣ UI/UX ዲዛይነር" },
    om: { title: "Dizaayinii fi Uumamaa", count: "Dizaayinara Giraafikii, UI/UX" },
  },
  "Marketing & Advertising": {
    am: { title: "ግብይት እና ማስታወቂያ", count: "ዲጂታል ማርኬተር፣ SEO ባለሙያ" },
    ti: { title: "ዕዳጋን መወዓውዕን", count: "ዲጂታል ማርኬተር፣ ክኢላ SEO" },
    om: { title: "Maarkeetingii fi Beeksisa", count: "Maarkeetingii Diijitaalaa, SEO" },
  },
  "Sales & Business Development": {
    am: { title: "ሽያጭ እና የንግድ ልማት", count: "የሽያጭ ወኪል፣ የአካውንት ማናጀር" },
    ti: { title: "ሽያጥን ምዕባለ ንግድን", count: "ወኪል ሽያጥ፣ ኣካውንት ማናጀር" },
    om: { title: "Gurgurtaa fi Guddina Daldalaa", count: "Bakka Bu'aa Gurgurtaa, Hoogganaa" },
  },
  "Accounting & Finance": {
    am: { title: "ሂሳብ እና ፋይናንስ", count: "የሂሳብ ባለሙያ፣ ኦዲተር፣ ባንከር" },
    ti: { title: "ሕሳብን ፋይናንስን", count: "ኣካውንታንት፣ ኦዲተር፣ ባንከር" },
    om: { title: "Herregaa fi Faayinaansii", count: "Ogeessa Herregaa, Odiitara, Baankii" },
  },
  "Business & Management": {
    am: { title: "ንግድ እና አስተዳደር", count: "ማናጀር፣ የንግድ ተንታኝ" },
    ti: { title: "ንግድን ምምሕዳርን", count: "ማናጀር፣ ተንታኒ ንግዲ" },
    om: { title: "Daldala fi Bulchiinsa", count: "Hoogganaa, Xiinxalaa Daldalaa" },
  },
  "Human Resources & Recruitment": {
    am: { title: "የሰው ኃይል እና ቅጥር", count: "የHR ባለሙያ፣ መልማይ" },
    ti: { title: "ሓይሊ ሰብን ምቑጻርን", count: "ክኢላ HR፣ መልማሊ" },
    om: { title: "Qabeenya Namaa fi Qacarii", count: "Ogeessa HR, Qacaraa" },
  },
  "Administration & Office Support": {
    am: { title: "አስተዳደር እና የቢሮ ድጋፍ", count: "እንግዳ ተቀባይ፣ ጸሐፊ" },
    ti: { title: "ምምሕዳርን ደገፍ ቤት ጽሕፈትን", count: "ተቐባሊ ኣጋይሽ፣ ጸሓፊ" },
    om: { title: "Bulchiinsa fi Deeggarsa Biiroo", count: "Simataa, Barreessaa" },
  },
  "Customer Service & Support": {
    am: { title: "የደንበኞች አገልግሎት እና ድጋፍ", count: "የጥሪ ማዕከል ወኪል፣ የድጋፍ ባለሙያ" },
    ti: { title: "ኣገልግሎት ዓሚልን ደገፍን", count: "ወኪል ማእከል ጻውዒት፣ ወሃቢ ደገፍ" },
    om: { title: "Tajaajila Maamilaa fi Deeggarsa", count: "Bakka Bu'aa Bilbilaa, Deeggarsa" },
  },
  "Healthcare & Medical": {
    am: { title: "ጤና እና ህክምና", count: "ዶክተር፣ ነርስ፣ ፋርማሲስት" },
    ti: { title: "ጥዕናን ሕክምናን", count: "ዶክተር፣ ነርስ፣ ፋርማሲስት" },
    om: { title: "Fayyaa fi Yaala", count: "Doktora, Narsii, Faarmaasii" },
  },
  "Education & Training": {
    am: { title: "ትምህርት እና ስልጠና", count: "መምህር፣ አስጠኚ፣ ሌክቸረር" },
    ti: { title: "ትምህርትን ስልጠናን", count: "መምህር፣ ኣሰልጣኒ፣ መምህር ዩኒቨርሲቲ" },
    om: { title: "Barnoota fi Leenjii", count: "Barsiisaa, Qajeelchaa, Leenjisaa" },
  },
  Engineering: {
    am: { title: "ምህንድስና", count: "ሲቪል፣ መካኒካል፣ ኤሌክትሪካል" },
    ti: { title: "ምህንድስና", count: "ሲቪል፣ መካኒካል፣ ኤሌክትሪካል" },
    om: { title: "Injinariingii", count: "Siiviilii, Makaanikaalaa, Elektirikaalaa" },
  },
  "Construction & Architecture": {
    am: { title: "ኮንስትራክሽን እና አርክቴክቸር", count: "አርክቴክት፣ ኮንትራክተር፣ ግንበኛ" },
    ti: { title: "ህንጻን ኣርክቴክቸርን", count: "ኣርክቴክት፣ ኮንትራክተር፣ ነዳቂ" },
    om: { title: "Ijaarsa fi Arkiteekcharii", count: "Arkiteektii, Kontiraaktara, Ijaaraa" },
  },
  "Legal & Compliance": {
    am: { title: "ህግ እና ተገዢነት", count: "ጠበቃ፣ የህግ አማካሪ" },
    ti: { title: "ሕግን ተገዛእነትን", count: "ጠበቓ፣ ኣማኻሪ ሕጊ" },
    om: { title: "Seera fi Seera-kabajaa", count: "Abukaatoo, Gorsaa Seeraa" },
  },
  "Media & Entertainment": {
    am: { title: "ሚዲያ እና መዝናኛ", count: "ፎቶግራፈር፣ ተዋናይ፣ የቪዲዮ አርታኢ" },
    ti: { title: "ሚድያን መዘናግዕን", count: "ፎቶግራፈር፣ ተዋሳኣይ፣ ኣርታዒ ቪድዮ" },
    om: { title: "Miidiyaa fi Bashannanaa", count: "Kaastuu Suuraa, Taatoo, Gulaalaa Viidiyoo" },
  },
  "Writing & Translation": {
    am: { title: "ጽሁፍ እና ትርጉም", count: "ኮፒራይተር፣ ተርጓሚ፣ አርታኢ" },
    ti: { title: "ጽሑፍን ትርጉምን", count: "ጸሓፊ፣ ተርጓሚ፣ ኣርታዒ" },
    om: { title: "Barreessuu fi Hiika", count: "Barreessaa, Hiikaa, Gulaalaa" },
  },
  "Hospitality & Tourism": {
    am: { title: "መስተንግዶ እና ቱሪዝም", count: "የሆቴል ሰራተኛ፣ አስጎብኚ" },
    ti: { title: "እንግዶትን ቱሪዝምን", count: "ሰራሕተኛ ሆቴል፣ መራሒ ቱሪስት" },
    om: { title: "Keessummeessuu fi Tuuriizimii", count: "Hojjataa Hoteelaa, Qajeelchaa Tuuristii" },
  },
  "Food & Beverage": {
    am: { title: "ምግብ እና መጠጥ", count: "ሼፍ፣ አስተናጋጅ፣ ባሪስታ" },
    ti: { title: "መግብን መስተን", count: "ሼፍ፣ ኣሰላፊ፣ ባሪስታ" },
    om: { title: "Nyaata fi Dhugaatii", count: "Sheefii, Keessummeessaa, Baaristaa" },
  },
  "Transportation & Logistics": {
    am: { title: "ትራንስፖርት እና ሎጂስቲክስ", count: "ሹፌር፣ ኩሪየር፣ ዲስፓቸር" },
    ti: { title: "መጓዓዝያን ሎጂስቲክስን", count: "መራሒ መኪና፣ መብጽሒ፣ ዲስፓቸር" },
    om: { title: "Geejjiba fi Loojistikii", count: "Konkolaachisaa, Ergamtuu, Qindeessaa" },
  },
  "Manufacturing & Production": {
    am: { title: "ማምረቻ እና ምርት", count: "የማሽን ኦፕሬተር፣ የፋብሪካ ሰራተኛ" },
    ti: { title: "ምፍራይን ፍርያትን", count: "ኦፕሬተር ማሽን፣ ሰራሕተኛ ፋብሪካ" },
    om: { title: "Oomisha fi Warshaa", count: "Ogeessa Maashinii, Hojjataa Warshaa" },
  },
  "Agriculture & Livestock": {
    am: { title: "ግብርና እና እንስሳት እርባታ", count: "ገበሬ፣ አግሮኖሚስት፣ የእንስሳት ሐኪም" },
    ti: { title: "ሕርሻን ምርባሕ እንስሳትን", count: "ሓረስታይ፣ ኣግሮኖሚስት፣ ሓኪም እንስሳት" },
    om: { title: "Qonna fi Horsisa Beelladaa", count: "Qonnaan Bulaa, Agironoomistii, Ogeessa Beelladaa" },
  },
  "Retail & E-commerce": {
    am: { title: "ችርቻሮ እና ኢ-ኮሜርስ", count: "ገንዘብ ተቀባይ፣ የመደብር ኃላፊ" },
    ti: { title: "ቸርቻሮን ኢ-ኮሜርስን", count: "ተቐባሊ ገንዘብ፣ ሓላፊ ድኳን" },
    om: { title: "Daldaala fi I-koomarsii", count: "Fudhattuu Maallaqaa, Hoogganaa Dukaanichaa" },
  },
  "Skilled Trades & Maintenance": {
    am: { title: "የእጅ ሙያ እና ጥገና", count: "ኤሌክትሪሻን፣ የቧንቧ ሰራተኛ፣ መካኒክ" },
    ti: { title: "ኢደ-ጥበብን ጽገናን", count: "ኤሌክትሪሻን፣ ሰራሕተኛ ቧንቧ፣ መካኒክ" },
    om: { title: "Ogummaa Harkaa fi Suphaa", count: "Elektirishaanii, Ogeessa Ujummoo, Makaanikii" },
  },
  "Domestic & Personal Services": {
    am: { title: "የቤት ውስጥ እና የግል አገልግሎቶች", count: "ጽዳት፣ ሞግዚት፣ የቤት ሰራተኛ" },
    ti: { title: "ናይ ገዛን ውልቃውን ኣገልግሎታት", count: "ኣጽራዪ፣ መዕበዪ ቆልዑ፣ ሰራሕተኛ ገዛ" },
    om: { title: "Tajaajila Manaa fi Dhuunfaa", count: "Qulqulleessaa, Gargaartuu Daa'immanii" },
  },
  "Beauty, Fashion & Wellness": {
    am: { title: "ውበት፣ ፋሽን እና ጤንነት", count: "ፀጉር ቆራጭ፣ ሜካፕ አርቲስት፣ ልብስ ሰፊ" },
    ti: { title: "ጽባቐ፣ ፋሽንን ጥዕናን", count: "ቀራጺ ጸጉሪ፣ ሜካፕ ኣርቲስት፣ ሰፋዪ ክዳን" },
    om: { title: "Bareedina, Faashinii fi Fayyummaa", count: "Muraa Rifeensaa, Miidhagsaa, Hodhaa Uffataa" },
  },
  "Security & Safety": {
    am: { title: "ጥበቃ እና ደህንነት", count: "የጥበቃ ሰራተኛ፣ የደህንነት ባለሙያ" },
    ti: { title: "ሓለዋን ድሕነትን", count: "ሓላዊ፣ ክኢላ ድሕነት" },
    om: { title: "Eegumsaa fi Nageenya", count: "Eegduu, Ogeessa Nageenyaa" },
  },
  "NGO & Humanitarian Services": {
    am: { title: "መንግስታዊ ያልሆኑ ድርጅቶች እና ሰብአዊ አገልግሎት", count: "የፕሮጀክት ኦፊሰር፣ ማህበራዊ ሰራተኛ" },
    ti: { title: "ዘይመንግስታዊ ትካላትን ሰብኣዊ ኣገልግሎትን", count: "ኦፊሰር ፕሮጀክት፣ ማሕበራዊ ሰራሕተኛ" },
    om: { title: "Dhaabbilee Mit-Mootummaa fi Gargaarsa Namoomaa", count: "Ogeessa Proojektii, Hojjataa Hawaasummaa" },
  },
  "Government & Public Services": {
    am: { title: "መንግስታዊ እና የህዝብ አገልግሎቶች", count: "የመንግስት ሰራተኛ፣ የፖሊሲ ኦፊሰር" },
    ti: { title: "መንግስታዊን ህዝባውን ኣገልግሎታት", count: "ሰራሕተኛ መንግስቲ፣ ኦፊሰር ፖሊሲ" },
    om: { title: "Tajaajila Mootummaa fi Uummataa", count: "Hojjataa Mootummaa, Ogeessa Imaammataa" },
  },
  "Sports & Fitness": {
    am: { title: "ስፖርት እና የአካል ብቃት", count: "አሰልጣኝ፣ የግል አሰልጣኝ" },
    ti: { title: "ስፖርትን ብቕዓት ኣካልን", count: "ኣሰልጣኒ፣ ውልቃዊ ኣሰልጣኒ" },
    om: { title: "Ispoortii fi Cimina Qaamaa", count: "Leenjisaa, Leenjisaa Dhuunfaa" },
  },
};

export function getLocalizedCategory(
  englishTitle: string,
  englishCount: string,
  language: Language
): LocalizedPair {
  if (language === "en") return { title: englishTitle, count: englishCount };
  return CATEGORY_MAP[englishTitle]?.[language] ?? { title: englishTitle, count: englishCount };
}

export interface ExtraTestimonial {
  name: string;
  role: string;
  quote: string;
  rating: number;
  bg: string;
}

const EXTRA_TESTIMONIALS: Record<Language, ExtraTestimonial[]> = {
  en: [
    {
      name: "Bereket Tadesse",
      role: "Full-Stack Developer, Addis Ababa",
      quote: "HustleX connected me with three long-term Ethiopian fintech clients in my first month. Fast payouts via Telebirr make all the difference.",
      rating: 5,
      bg: "linear-gradient(135deg, #06b6d4, #0284c7)",
    },
    {
      name: "Selamawit Bekele",
      role: "Product Manager, FinTech Startup",
      quote: "We hired two senior UI/UX designers on HustleX within 48 hours. The quality of local talent here is unmatched.",
      rating: 4.5,
      bg: "linear-gradient(135deg, #0ea5e9, #4f46e5)",
    },
    {
      name: "Dawit Mekonnen",
      role: "Mobile App Engineer",
      quote: "Having a platform built specifically for Ethiopia means transparent ETB pricing, local payment gateways, and serious clients.",
      rating: 3.5,
      bg: "linear-gradient(135deg, #0891b2, #0284c7)",
    },
    {
      name: "Rahel Girma",
      role: "Brand & Graphic Designer",
      quote: "My portfolio on HustleX brings steady inquiries every week. Clients appreciate clear milestones and verified profiles.",
      rating: 4.5,
      bg: "linear-gradient(135deg, #06b6d4, #0d9488)",
    },
    {
      name: "Abel Kebede",
      role: "HR Lead, Tech Consultancy",
      quote: "Posting roles and reviewing matched freelancers saves our recruiting team days of screening every single week.",
      rating: 5,
      bg: "linear-gradient(135deg, #059669, #0891b2)",
    },
    {
      name: "Hanna Tesfaye",
      role: "Digital Marketing Specialist",
      quote: "From social media campaigns to SEO audits, HustleX helped me turn freelance gigs into recurring monthly retainers.",
      rating: 4,
      bg: "linear-gradient(135deg, #0284c7, #2563eb)",
    },
    {
      name: "Robel Kebede",
      role: "Data & BI Analyst",
      quote: "The AI job matching surfaces projects that actually fit my stack. No more sifting through irrelevant listings.",
      rating: 4.5,
      bg: "linear-gradient(135deg, #6366f1, #06b6d4)",
    },
    {
      name: "Tigist Haile",
      role: "Operations Director, E-Commerce",
      quote: "We scaled our customer support and content team through HustleX without overhead. Reliable and easy to manage.",
      rating: 3.5,
      bg: "linear-gradient(135deg, #14b8a6, #0891b2)",
    },
    {
      name: "Yonas Desta",
      role: "Video Editor & Motion Designer",
      quote: "Clients on HustleX value creative work and pay on time. Best freelance marketplace I have used in East Africa.",
      rating: 5,
      bg: "linear-gradient(135deg, #0ea5e9, #2563eb)",
    },
  ],
  am: [
    {
      name: "በረከት ታደሰ",
      role: "ሙሉ-ስብስብ አልሚ፣ አዲስ አበባ",
      quote: "HustleX በመጀመሪያው ወር ከሦስት ዘላቂ የኢትዮጵያ ፊንቴክ ደንበኞች ጋር አገናኘኝ። በቴሌብር ፈጣን ክፍያ ትልቅ ለውጥ ያመጣል።",
      rating: 5,
      bg: "linear-gradient(135deg, #06b6d4, #0284c7)",
    },
    {
      name: "ሰላማዊት በቀለ",
      role: "የምርት ስራ አስኪያጅ፣ ፊንቴክ ስታርታፕ",
      quote: "በ48 ሰዓታት ውስጥ ሁለት ከፍተኛ የUI/UX ዲዛይነሮችን በHustleX ቀጠርን። የአገር ውስጥ ባለሙያዎች ጥራት ወደር የለውም።",
      rating: 4.5,
      bg: "linear-gradient(135deg, #0ea5e9, #4f46e5)",
    },
    {
      name: "ዳዊት መኮንን",
      role: "የሞባይል መተግበሪያ መሐንዲስ",
      quote: "ለኢትዮጵያ ተብሎ የተገነባ መድረክ መኖሩ ግልጽ የETB ዋጋ፣ የአገር ውስጥ ክፍያ እና ቁምነገረኛ ደንበኞችን ያመጣል።",
      rating: 3.5,
      bg: "linear-gradient(135deg, #0891b2, #0284c7)",
    },
    {
      name: "ራሄል ግርማ",
      role: "የብራንድ እና ግራፊክ ዲዛይነር",
      quote: "በHustleX ያለኝ ፖርትፎሊዮ በየሳምንቱ ቋሚ ጥያቄዎችን ያመጣል። ደንበኞች ግልጽ እርምጃዎችን እና የተረጋገጡ መገለጫዎችን ያደንቃሉ።",
      rating: 4.5,
      bg: "linear-gradient(135deg, #06b6d4, #0d9488)",
    },
    {
      name: "አቤል ከበደ",
      role: "የHR መሪ፣ የቴክኖሎጂ አማካሪ",
      quote: "ስራዎችን መለጠፍ እና የተዛመዱ ነጻ ሰራተኞችን መገምገም ለቅጥር ቡድናችን በየሳምንቱ ቀናትን ይቆጥብልናል።",
      rating: 5,
      bg: "linear-gradient(135deg, #059669, #0891b2)",
    },
    {
      name: "ሃና ተስፋዬ",
      role: "የዲጂታል ግብይት ባለሙያ",
      quote: "ከማህበራዊ ሚዲያ ዘመቻዎች እስከ SEO ፍተሻዎች፣ HustleX አነስተኛ ስራዎችን ወደ ወርሃዊ ቋሚ ገቢ እንድቀይር ረድቶኛል።",
      rating: 4,
      bg: "linear-gradient(135deg, #0284c7, #2563eb)",
    },
    {
      name: "ሮቤል ከበደ",
      role: "የዳታ እና BI ተንታኝ",
      quote: "የAI ስራ ማዛመጃው ከክህሎቴ ጋር በትክክል የሚሄዱ ፕሮጀክቶችን ያቀርባል። ተገቢ ባልሆኑ ዝርዝሮች ጊዜ አላጠፋም።",
      rating: 4.5,
      bg: "linear-gradient(135deg, #6366f1, #06b6d4)",
    },
    {
      name: "ትግስት ኃይሌ",
      role: "የኦፕሬሽን ዳይሬክተር፣ ኢ-ኮሜርስ",
      quote: "የደንበኞች ድጋፍ እና የይዘት ቡድናችንን በHustleX አማካኝነት ያለ ተጨማሪ ወጪ አሳደግን። አስተማማኝ እና ለማስተዳደር ቀላል ነው።",
      rating: 3.5,
      bg: "linear-gradient(135deg, #14b8a6, #0891b2)",
    },
    {
      name: "ዮናስ ደስታ",
      role: "የቪዲዮ አርታኢ እና ሞሽን ዲዛይነር",
      quote: "በHustleX ያሉ ደንበኞች የፈጠራ ስራን ያከብራሉ እና በሰዓቱ ይከፍላሉ። በምስራቅ አፍሪካ የተጠቀምኩት ምርጥ የነጻ ስራ ገበያ ነው።",
      rating: 5,
      bg: "linear-gradient(135deg, #0ea5e9, #2563eb)",
    },
  ],
  ti: [
    {
      name: "በረከት ታደሰ",
      role: "ሙሉእ ስብስብ ኣማዕባሊ፣ ኣዲስ ኣበባ",
      quote: "HustleX ኣብ ቀዳማይ ወርሐይ ምስ ሰለስተ ነዊሕ ግዜ ዝጸንሑ ዓማዊል ፊንቴክ ኢትዮጵያ ኣራኺቡኒ። ብቴሌብር ቅልጡፍ ክፍሊት ዓቢ ለውጢ የምጽእ።",
      rating: 5,
      bg: "linear-gradient(135deg, #06b6d4, #0284c7)",
    },
    {
      name: "ሰላማዊት በቀለ",
      role: "ኣካያዲት ፍርያት፣ ፊንቴክ ስታርታፕ",
      quote: "ኣብ ውሽጢ 48 ሰዓታት ክልተ ላዕለዎት UI/UX ዲዛይነራት ኣብ HustleX ቆጺርና። ጽሬት ውሽጣዊ ክኢላታት መወዳድርቲ የብሉን።",
      rating: 4.5,
      bg: "linear-gradient(135deg, #0ea5e9, #4f46e5)",
    },
    {
      name: "ዳዊት መኮንን",
      role: "መሃንዲስ ሞባይል መተግበሪ",
      quote: "ንኢትዮጵያ ተባሂሉ ዝተሃንጸ መድረኽ ምህላዉ ንጹር ዋጋ ETB፣ ውሽጣዊ ክፍሊትን ቁምነገረኛታት ዓማዊልን የምጽእ።",
      rating: 3.5,
      bg: "linear-gradient(135deg, #0891b2, #0284c7)",
    },
    {
      name: "ራሄል ግርማ",
      role: "ብራንድን ግራፊክ ዲዛይነርን",
      quote: "ኣብ HustleX ዘሎኒ ፖርትፎሊዮ ኣብ ነፍሲ ወከፍ ሰሙን ቀጻሊ ሕቶታት የምጽእ። ዓማዊል ንጹራት መድረኻትን ዝተረጋገጹ መግለጺታትን የድንቑ።",
      rating: 4.5,
      bg: "linear-gradient(135deg, #06b6d4, #0d9488)",
    },
    {
      name: "አቤል ከበደ",
      role: "መራሒ HR፣ ቴክ ኣማኻሪ",
      quote: "ስራሓት ምልጣፍን ዝተዛመዱ ነጻ ሰራሕተኛታት ምግምጋምን ንጋንታ ምቑጻርና ኣብ ነፍሲ ወከፍ ሰሙን መዓልታት የድሕነልና።",
      rating: 5,
      bg: "linear-gradient(135deg, #059669, #0891b2)",
    },
    {
      name: "ሃና ተስፋዬ",
      role: "ክኢላ ዲጂታል ዕዳጋ",
      quote: "ካብ ወፍሪ ማሕበራዊ ሚድያ ክሳብ SEO መርመራ፣ HustleX ንንኣሽቱ ስራሓት ናብ ወርሓዊ ቀጻሊ ኣታዊ ክቕይሮም ሓጊዙኒ።",
      rating: 4,
      bg: "linear-gradient(135deg, #0284c7, #2563eb)",
    },
    {
      name: "ሮቤል ከበደ",
      role: "ተንታኒ ዳታን BIን",
      quote: "ናይ AI ስራሕ ምትእስሳር ምስ ክእለተይ ብትኽክል ዝሰማምዑ ፕሮጀክትታት የቕርብ።",
      rating: 4.5,
      bg: "linear-gradient(135deg, #6366f1, #06b6d4)",
    },
    {
      name: "ትግስት ኃይሌ",
      role: "ዳይሬክተር ስርሒታት፣ ኢ-ኮሜርስ",
      quote: "ጋንታ ደገፍ ዓሚልን ትሕዝቶን ብHustleX ብዘይ ተወሳኺ ወጻኢ ኣዕቢና። እሙንን ንምምሕዳር ቀሊልን እዩ።",
      rating: 3.5,
      bg: "linear-gradient(135deg, #14b8a6, #0891b2)",
    },
    {
      name: "ዮናስ ደስታ",
      role: "ኣርታዒ ቪድዮን ሞሽን ዲዛይነርን",
      quote: "ኣብ HustleX ዘለዉ ዓማዊል ፈጠራዊ ስራሕ የኽብሩን ብግዜኦም ይኸፍሉን። ኣብ ምብራቕ ኣፍሪቃ ዝተጠቐምኩሉ ብሉጽ ዕዳጋ ነጻ ስራሕ እዩ።",
      rating: 5,
      bg: "linear-gradient(135deg, #0ea5e9, #2563eb)",
    },
  ],
  om: [
    {
      name: "Bereket Taaddasaa",
      role: "Ogeessa Sooftiweerii, Finfinnee",
      quote: "HustleX ji'a koo jalqabaa keessatti maamiltoota fintech Itoophiyaa sadii wajjin na wal qunnamsiise. Kaffaltiin saffisaan Telebirr jijjiirama guddaa fida.",
      rating: 5,
      bg: "linear-gradient(135deg, #06b6d4, #0284c7)",
    },
    {
      name: "Salaamawit Baqqalaa",
      role: "Hoogganaa Oomishaa, FinTech",
      quote: "Sa'aatii 48 keessatti dizaayinaroota UI/UX ciccimoo lama HustleX irratti qacarre. Qulqullinni ogeessota biyya keessaa dorgommii hin qabu.",
      rating: 4.5,
      bg: "linear-gradient(135deg, #0ea5e9, #4f46e5)",
    },
    {
      name: "Daawit Makonnin",
      role: "Injinara Appii Mobiilii",
      quote: "Plaatformiin Itoophiyaaf qophaa'e jiraachuun gatii ETB ifa ta'e, kaffaltii biyya keessaa fi maamiltoota ciccimoo argamsiisa.",
      rating: 3.5,
      bg: "linear-gradient(135deg, #0891b2, #0284c7)",
    },
    {
      name: "Raahel Girmaa",
      role: "Dizaayinara Biraandii fi Giraafikii",
      quote: "Poortifooliyoon koo HustleX irratti torban hunda gaaffii dhaabbataa fida. Maamiltoonni profaayilii mirkanaa'e ni dinqisiifatu.",
      rating: 4.5,
      bg: "linear-gradient(135deg, #06b6d4, #0d9488)",
    },
    {
      name: "Abeel Kabbadaa",
      role: "Hoogganaa HR, Gorsa Teeknoolojii",
      quote: "Hojii maxxansuu fi hojjattoota wal-siman ilaaluun garee qacarii keenyaaf torban hunda guyyoota hedduu qusata.",
      rating: 5,
      bg: "linear-gradient(135deg, #059669, #0891b2)",
    },
    {
      name: "Haannaa Tasfaayee",
      role: "Ogeessa Maarkeetingii Diijitaalaa",
      quote: "Duula miidiyaa hawaasaa hanga SEOtti, HustleX hojiiwwan xixiqqoo gara galii ji'aa dhaabbataatti akkan jijjiiru na gargaareera.",
      rating: 4,
      bg: "linear-gradient(135deg, #0284c7, #2563eb)",
    },
    {
      name: "Roobeel Kabbadaa",
      role: "Xiinxalaa Daataa fi BI",
      quote: "Wal-simsiisuun AI proojektoota ogummaa koo wajjin sirriitti deeman naaf dhiyeessa.",
      rating: 4.5,
      bg: "linear-gradient(135deg, #6366f1, #06b6d4)",
    },
    {
      name: "Tigist Haayilee",
      role: "Daarektara Hojii, I-koomarsii",
      quote: "Garee deeggarsa maamilaa fi qabiyyee keenya HustleXtiin baasii dabalataa malee guddifne. Amanamaa fi bulchuuf salphaadha.",
      rating: 3.5,
      bg: "linear-gradient(135deg, #14b8a6, #0891b2)",
    },
    {
      name: "Yoonaas Dastaa",
      role: "Gulaalaa Viidiyoo fi Motion Designer",
      quote: "Maamiltoonni HustleX hojii uumamaa ni kabaju, yeroosaattiis ni kaffalu. Baha Afrikaatti gabaa hojii bilisaa hundarra caalu dha.",
      rating: 5,
      bg: "linear-gradient(135deg, #0ea5e9, #2563eb)",
    },
  ],
};

export function getLocalizedExtraTestimonials(language: Language): ExtraTestimonial[] {
  return EXTRA_TESTIMONIALS[language] ?? EXTRA_TESTIMONIALS.en;
}

export interface LocalizedEliteFreelancer {
  name: string;
  title: string;
}

const ELITE_FREELANCERS: Record<Language, LocalizedEliteFreelancer[]> = {
  en: [
    { name: "Samuel T.", title: "Full-Stack Software Engineer" },
    { name: "Messie A.", title: "Frontend & UI Developer" },
    { name: "Dagim D.", title: "Frontend Specialist" },
  ],
  am: [
    { name: "ሳሙኤል ተ.", title: "ሙሉ-ስብስብ ሶፍትዌር መሐንዲስ" },
    { name: "መሠረት አ.", title: "የፊት-መስመር እና UI አልሚ" },
    { name: "ዳግም ደ.", title: "የፊት-መስመር ስፔሻሊስት" },
  ],
  ti: [
    { name: "ሳሙኤል ተ.", title: "ሙሉእ ስብስብ ሶፍትዌር መሃንዲስ" },
    { name: "መሠረት ኣ.", title: "ናይ ቅድሚት ገጽን UIን ኣማዕባሊ" },
    { name: "ዳግም ደ.", title: "ክኢላ ቅድሚት ገጽ" },
  ],
  om: [
    { name: "Saamu'eel T.", title: "Injinara Sooftiweerii Guutuu" },
    { name: "Masaarat A.", title: "Ogeessa Fuulduraa fi UI" },
    { name: "Daagim D.", title: "Ispeeshaalistii Fuulduraa" },
  ],
};

export function getLocalizedEliteFreelancers(language: Language): LocalizedEliteFreelancer[] {
  return ELITE_FREELANCERS[language] ?? ELITE_FREELANCERS.en;
}
