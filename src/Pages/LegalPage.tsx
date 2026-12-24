import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import SEO from "../components/SEO";

interface LegalSection {
  heading: string;
  paragraphs: string[];
  items?: string[];
}

interface LegalDocument {
  title: string;
  metaTitle: string;
  metaDescription: string;
  effectiveDate: string;
  intro: string;
  sections: LegalSection[];
}

const LEGAL_DOCUMENTS: Record<string, LegalDocument> = {
  "/privacy-policy": {
    title: "Privacy Policy",
    metaTitle: "Privacy Policy | HustleX Ethiopia",
    metaDescription:
      "How HustleX collects, uses, stores, and protects your personal information on hustlexet.com.",
    effectiveDate: "December 24, 2026",
    intro:
      "HustleX (\"we\", \"our\", or \"us\") operates the job discovery and freelance marketplace at https://hustlexet.com. This Privacy Policy explains what information we collect when you use our website, mobile views, or Telegram Mini App, how we use that information, and the choices available to you.",
    sections: [
      {
        heading: "1. Information We Collect",
        paragraphs: [
          "We collect information you provide directly when you register an account, complete a profile, post a job, or apply for work, as well as limited technical information generated while you browse the platform.",
        ],
        items: [
          "Account and profile information: your full name, email address, phone number, password (stored in hashed form), account role (freelancer or client), location, skills, portfolio items, company details, and any profile photo you upload.",
          "Job and application records: job descriptions, budgets, deadlines, applications, cover notes, and attachments you submit through HustleX.",
          "Communications: messages sent through our on-platform chat, support requests sent to hustlexet@gmail.com, and reports submitted against job listings.",
          "Payment and subscription records: billing plan selections and transaction references submitted when paying through supported local payment providers such as Telebirr, CBE Birr, or Awash Bank. We do not store your private bank PINs or mobile money passwords.",
          "Browser-only career tools: information you enter into our Free CV Builder (including optional profile photos) and Ethiopian Salary Calculator stays in your browser. Those inputs are not uploaded to or saved on HustleX servers.",
          "Technical and usage data: IP address, browser type, device information, pages visited, search queries, and interaction events collected through standard server logs, Google Analytics 4, and Microsoft Clarity.",
        ],
      },
      {
        heading: "2. How We Use Your Information",
        paragraphs: [
          "We use the information we collect to run the marketplace, connect freelancers with clients, and keep the platform safe.",
        ],
        items: [
          "To create and maintain your account, authenticate logins, and display your public freelancer or company profile.",
          "To publish job listings, deliver job applications to employers, and enable direct messaging between clients and applicants.",
          "To review listings for duplicate, expired, or fraudulent content and respond to user reports.",
          "To send service messages, application updates, or optional notifications you have requested.",
          "To measure site performance, fix bugs, and improve search and page usability.",
          "To comply with applicable Ethiopian laws and respond to valid legal requests.",
        ],
      },
      {
        heading: "3. How Information Is Shared",
        paragraphs: [
          "We do not sell your personal information to third parties. We share information only in the situations below.",
        ],
        items: [
          "With other users on the platform: when you publish a job or a freelancer profile, or when you apply to a listing, the relevant details you chose to include are visible to the intended audience.",
          "With infrastructure and analytics providers: we use hosting, database, email delivery, and analytics services (including Google Analytics 4 and Microsoft Clarity) to operate hustlexet.com. These providers process data only on our behalf and subject to their security terms.",
          "With Telegram: if you open HustleX through Telegram, basic Telegram Mini App initialization data is used to identify your session.",
          "For legal and safety reasons: we may disclose information if required by Ethiopian law, court order, or to investigate fraud, abuse, or threats to platform security.",
        ],
      },
      {
        heading: "4. Cookies, Local Storage, and Analytics",
        paragraphs: [
          "HustleX uses browser local storage and cookies to keep you signed in, remember your language and dark-mode preferences, and save bookmarks, recent searches, or recently viewed jobs locally on your device.",
          "We use Google Analytics 4 and Microsoft Clarity to understand aggregate traffic patterns, broken pages, and usability issues. Both scripts load asynchronously. You can clear cookies or browser storage at any time through your browser settings, or block analytics scripts using standard browser privacy controls.",
        ],
      },
      {
        heading: "5. Data Retention and Security",
        paragraphs: [
          "We keep your account and job records for as long as your account remains active or as needed to operate the platform, resolve disputes, and meet legal obligations. Expired job postings are closed automatically.",
          "We protect data using HTTPS encryption in transit, hashed passwords, role-based access controls, and rate limiting on sensitive endpoints. No online service can guarantee absolute security, so we encourage you to use a strong, unique password and keep your login credentials private.",
        ],
      },
      {
        heading: "6. Your Rights and Choices",
        paragraphs: [
          "You can review and update most of your profile details at any time from your account settings. You may also request access to, correction of, or deletion of your account and personal data by emailing hustlexet@gmail.com.",
          "If you request account deletion, we will remove or anonymize your personal data unless we are required to retain specific records for fraud prevention, active dispute resolution, or legal compliance.",
        ],
      },
      {
        heading: "7. Younger Users and Privacy",
        paragraphs: [
          "HustleX is open to students, interns, freelancers, and job seekers. If you are under 18, please ask a parent or guardian before creating an account or sharing personal contact details. Parents or guardians may contact hustlexet@gmail.com at any time to review or request removal of a minor's account data.",
        ],
      },
      {
        heading: "8. Changes to This Policy",
        paragraphs: [
          "We may update this Privacy Policy from time to time to reflect changes in our services or legal requirements. When we make changes, we will update the effective date at the top of this page.",
        ],
      },
      {
        heading: "9. Contact Us",
        paragraphs: [
          "If you have questions or requests regarding your privacy or personal data, contact us at hustlexet@gmail.com or +251 942 927 999 (Addis Ababa, Ethiopia).",
        ],
      },
    ],
  },
  "/terms-of-service": {
    title: "Terms of Service",
    metaTitle: "Terms of Service | HustleX Ethiopia",
    metaDescription:
      "The terms and rules governing your use of HustleX (hustlexet.com) as a freelancer, client, or visitor.",
    effectiveDate: "December 24, 2026",
    intro:
      "These Terms of Service (\"Terms\") govern your access to and use of HustleX (https://hustlexet.com), including our web platform, career tools, and Telegram Mini App. By creating an account or using HustleX, you agree to follow these Terms.",
    sections: [
      {
        heading: "1. Eligibility and Accounts",
        paragraphs: [
          "HustleX is open to anyone seeking jobs, internships, or freelance work, as well as businesses and individuals hiring talent. If you are under the legal age to enter into agreements in your area, you should have a parent or guardian's permission before applying for paid work or accepting a contract.",
          "When you create an account, you agree to provide accurate and complete information and to keep your contact details up to date. You are responsible for all activity under your account and for keeping your password secure. Notify us promptly at hustlexet@gmail.com if you suspect unauthorized access.",
        ],
      },
      {
        heading: "2. Role of HustleX",
        paragraphs: [
          "HustleX is an online marketplace that connects businesses and individual clients with freelancers and job seekers in Ethiopia and abroad. HustleX is not an employer, staffing agency, or party to any employment or freelance contract formed between users.",
          "Clients and freelancers are solely responsible for negotiating scope, deliverables, deadlines, taxes, and payment terms, as well as complying with applicable Ethiopian labor, tax, and business laws.",
        ],
      },
      {
        heading: "3. Rules for Employers and Job Postings",
        paragraphs: [
          "Every job posted on HustleX must represent a genuine, lawful opportunity with accurate compensation, requirements, and application instructions.",
        ],
        items: [
          "No upfront fees: employers may never charge applicants money to apply, interview, or be considered for a job.",
          "No duplicate or spam listings: posting identical jobs repeatedly or misleading titles is not permitted.",
          "Third-party listings: if you share a role on behalf of another organization, you must have authorization and provide clear attribution and application instructions.",
          "Moderation: HustleX reviews listings and reserves the right to edit, hide, expire, or remove any job posting that violates these rules or receives credible abuse reports.",
        ],
      },
      {
        heading: "4. Rules for Freelancers and Applicants",
        paragraphs: [
          "Freelancers and job applicants must represent their skills, education, work history, and portfolio samples honestly. Do not submit plagiarized work, fabricated credentials, or automated spam applications.",
        ],
      },
      {
        heading: "5. Payments, Subscriptions, and Disputes",
        paragraphs: [
          "HustleX may offer paid plans or featured listing options priced transparently on our Pricing page. Plan payments made through supported local methods (such as Telebirr, CBE Birr, or Awash Bank) are subject to verification before activation.",
          "Unless otherwise stated in writing, direct project payments between clients and freelancers are arranged between the parties. If a dispute arises on an active contract, you may report it to hustlexet@gmail.com for review, though HustleX does not guarantee recovery of funds.",
        ],
      },
      {
        heading: "6. Free Career Tools Disclaimer",
        paragraphs: [
          "Tools on HustleX, including the Free CV Builder and the Ethiopian Salary Calculator, are provided for general informational and convenience purposes only. Tax and take-home pay estimates are based on standard Ethiopian employment tax brackets and may not account for special allowances or individual tax situations. Consult a qualified accountant for official tax filings.",
        ],
      },
      {
        heading: "7. Acceptable Use and Prohibited Conduct",
        paragraphs: [
          "When using HustleX, you agree not to:",
        ],
        items: [
          "Post false, defamatory, harassing, discriminatory, or illegal content.",
          "Attempt to bypass authentication, rate limits, moderation controls, or security protections.",
          "Scrape, harvest, or bulk-collect user emails, phone numbers, or listings without written permission.",
          "Upload malware, deceptive links, or content that infringes another party's copyright or trademark.",
        ],
      },
      {
        heading: "8. Intellectual Property",
        paragraphs: [
          "The HustleX name, logo, website design, and platform code belong to HustleX. You retain ownership of the content you upload (such as your profile, portfolio, and job descriptions), and you grant HustleX a non-exclusive license to display and distribute that content as needed to operate the platform.",
        ],
      },
      {
        heading: "9. Suspension and Termination",
        paragraphs: [
          "We may suspend or terminate your account if you violate these Terms, post fraudulent jobs, harass other users, or pose a security risk to the platform. You may stop using HustleX at any time and request account deletion by contacting hustlexet@gmail.com.",
        ],
      },
      {
        heading: "10. Disclaimers and Limitation of Liability",
        paragraphs: [
          "HustleX is provided on an \"as is\" and \"as available\" basis. While we review listings and verify select accounts, we cannot guarantee the accuracy of every user profile, the quality of freelance work, or that every listing will result in a hire.",
          "To the fullest extent permitted by law, HustleX is not liable for indirect, incidental, or consequential damages, lost profits, or disputes arising between clients and freelancers.",
        ],
      },
      {
        heading: "11. Governing Law",
        paragraphs: [
          "These Terms are governed by the laws of the Federal Democratic Republic of Ethiopia. Any disputes that cannot be resolved informally shall be brought before the competent courts in Addis Ababa, Ethiopia.",
        ],
      },
      {
        heading: "12. Changes and Contact",
        paragraphs: [
          "We may update these Terms from time to time. Continued use of HustleX after updated Terms are posted means you accept the revised Terms. Questions may be directed to hustlexet@gmail.com or +251 942 927 999.",
        ],
      },
    ],
  },
};

const LegalPage: React.FC = () => {
  const { pathname } = useLocation();
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const normalizedPath = pathname === "/terms" ? "/terms-of-service" : pathname;
  const doc = LEGAL_DOCUMENTS[normalizedPath] || LEGAL_DOCUMENTS["/privacy-policy"];
  const canonicalUrl = `https://hustlexet.com${normalizedPath === "/terms-of-service" ? "/terms-of-service" : "/privacy-policy"}`;

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: doc.title,
      description: doc.metaDescription,
      url: canonicalUrl,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://hustlexet.com/" },
        { "@type": "ListItem", position: 2, name: doc.title, item: canonicalUrl },
      ],
    },
  ];

  return (
    <main className={`min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 ${darkMode ? "bg-black text-white" : "bg-slate-50 text-slate-900"}`}>
      <SEO
        title={doc.metaTitle}
        description={doc.metaDescription}
        canonical={canonicalUrl}
        structuredData={schema}
      />

      <div className="max-w-3xl mx-auto">
        <nav aria-label="Breadcrumb" className="text-sm mb-6 text-slate-500">
          <Link to="/" className="hover:text-cyan-500">Home</Link>
          <span className="mx-2">/</span>
          <span>{doc.title}</span>
        </nav>

        <header className={`pb-6 mb-8 border-b ${darkMode ? "border-white/10" : "border-slate-200"}`}>
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-2">{doc.title}</h1>
          <p className="text-xs font-medium text-slate-400 mb-4">
            Effective Date: {doc.effectiveDate}
          </p>
          <p className={`text-base leading-relaxed ${darkMode ? "text-slate-300" : "text-slate-600"}`}>
            {doc.intro}
          </p>
        </header>

        <div className="space-y-8">
          {doc.sections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="text-xl font-bold">{section.heading}</h2>
              {section.paragraphs.map((p, idx) => (
                <p
                  key={idx}
                  className={`text-sm sm:text-base leading-relaxed ${darkMode ? "text-slate-300" : "text-slate-700"}`}
                >
                  {p}
                </p>
              ))}
              {section.items && (
                <ul className={`list-disc pl-5 space-y-2 text-sm sm:text-base leading-relaxed ${darkMode ? "text-slate-300" : "text-slate-700"}`}>
                  {section.items.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className={`mt-12 pt-6 border-t flex flex-wrap gap-4 text-sm ${darkMode ? "border-white/10" : "border-slate-200"}`}>
          <Link to="/privacy-policy" className="text-cyan-500 hover:underline">
            Privacy Policy
          </Link>
          <Link to="/terms-of-service" className="text-cyan-500 hover:underline">
            Terms of Service
          </Link>
          <Link to="/trust-and-safety" className="text-cyan-500 hover:underline">
            Trust &amp; Safety
          </Link>
          <Link to="/contact-us" className="text-cyan-500 hover:underline">
            Contact Us
          </Link>
        </div>
      </div>
    </main>
  );
};

export default LegalPage;
