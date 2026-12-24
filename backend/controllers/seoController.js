const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const User = require("../models/User");
const Job = require("../models/Job");
const Blog = require("../models/Blog");
const Skill = require("../models/Skill");
const Category = require("../models/Category");
const Project = require("../models/Project");
const { getCache, setCache } = require("../middleware/cache");
const { isJobExpired } = require("../lib/clientAccess");

// Static SEO configs for default pages
const staticPageSEO = {
  home: {
    title: "HustleX — Freelance Marketplace",
    description: "HustleX is Ethiopia's #1 freelance marketplace. Hire skilled developers, UI/UX designers, and AI specialists. Connect with top Ethiopian talent for web development and digital services.",
    keywords: ["hustlex", "HustleX", "hustle x", "hustlex ethiopia", "freelance marketplace ethiopia", "hire freelancers ethiopia", "remote developers"],
    canonicalUrl: "https://hustlexet.com/",
    ogImage: "https://hustlexet.com/Logo.png",
    structuredData: [
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": "https://hustlexet.com/#website",
        "name": "HustleX",
        "alternateName": [
          "Hustle X",
          "HustleX Ethiopia",
          "HustleX Marketplace"
        ],
        "url": "https://hustlexet.com/",
        "potentialAction": {
          "@type": "SearchAction",
          "target": {
            "@type": "EntryPoint",
            "urlTemplate": "https://hustlexet.com/job-listings?search={search_term_string}"
          },
          "query-input": "required name=search_term_string"
        }
      },
      {
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": "https://hustlexet.com/#organization",
        "name": "HustleX",
        "url": "https://hustlexet.com/",
        "logo": "https://hustlexet.com/favicon-512x512.png",
        "sameAs": [
          "https://github.com/Yohannesdeveloper/HustleX",
          "https://maps.app.goo.gl/KRBwmbeUmN4fJeZe7",
          "https://www.tiktok.com/@hustlex90",
          "https://www.facebook.com/share/14YUagDZDNE/",
          "https://x.com/HustleX123",
          "https://www.instagram.com/hustlex123",
          "https://youtube.com/@HustleXet",
          "https://t.me/HustleXeth"
        ]
      }
    ],
  },
  postJob: {
    title: "Post a Job | HustleX",
    description: "Post your project for free. Hire verified freelancers in web development, MERN stack, UI/UX design & AI services.",
    keywords: ["post a job", "hire freelancers", "freelance project", "hire developers"],
    canonicalUrl: "https://hustlexet.com/post-job",
    ogImage: "https://hustlexet.com/Logo.png",
    noindex: true,
  },
  jobListings: {
    title: "Job Listings | Remote & Local Freelance Jobs — HustleX",
    description: "Browse verified freelance jobs in web development, design, marketing & AI on HustleX. Remote and local opportunities.",
    keywords: ["freelance jobs", "remote work", "MERN jobs", "developer opportunities"],
    canonicalUrl: "https://hustlexet.com/job-listings",
    ogImage: "https://hustlexet.com/Logo.png",
  },
  about: {
    title: "About Us | HustleX — Ethiopian Freelance Marketplace",
    description: "HustleX connects businesses with skilled freelancers in Ethiopia and worldwide. Learn about our mission and values.",
    keywords: ["about HustleX", "our mission", "freelance network", "Ethiopian freelancers"],
    canonicalUrl: "https://hustlexet.com/about-us",
    ogImage: "https://hustlexet.com/Logo.png",
  },
  contact: {
    title: "Contact Us | HustleX Support & Inquiries",
    description: "Get in touch with HustleX for support, partnership inquiries, and platform assistance.",
    keywords: ["contact HustleX", "support", "help", "customer service"],
    canonicalUrl: "https://hustlexet.com/contact-us",
    ogImage: "https://hustlexet.com/Logo.png",
  },
  faq: {
    title: "FAQ | HustleX — Frequently Asked Questions",
    description: "Find answers to common questions about hiring freelancers, getting paid, account management, and using HustleX.",
    keywords: ["HustleX FAQ", "help center", "freelancer guides", "payment security"],
    canonicalUrl: "https://hustlexet.com/faq",
    ogImage: "https://hustlexet.com/Logo.png",
  },
  pricing: {
    title: "Pricing | HustleX — Transparent Marketplace Fees",
    description: "Simple, transparent pricing for clients and freelancers on HustleX. Start for free and scale as you grow.",
    keywords: ["HustleX pricing", "service fee", "freelance commissions", "billing"],
    canonicalUrl: "https://hustlexet.com/pricing",
    ogImage: "https://hustlexet.com/Logo.png",
  },
  howItWorks: {
    title: "How It Works | HustleX — Hire or Work in 3 Steps",
    description: "Learn how HustleX works. Post projects, hire verified freelancers, or join as a freelancer and start earning.",
    keywords: ["how HustleX works", "how to hire", "getting hired", "freelance marketplace"],
    canonicalUrl: "https://hustlexet.com/how-it-works",
    ogImage: "https://hustlexet.com/Logo.png",
  },
  helpCenter: {
    title: "Help Center | HustleX — Support & Documentation",
    description: "Comprehensive guides, tutorials, and support resources for clients and freelancers on HustleX.",
    keywords: ["help center", "documentation", "guides", "user tutorials"],
    canonicalUrl: "https://hustlexet.com/help-center",
    ogImage: "https://hustlexet.com/Logo.png",
  }
};

// Clean text helper
const cleanText = (str) => {
  if (!str) return "";
  return str.replace(/<[^>]*>/g, "").replace(/"/g, "&quot;").replace(/\s+/g, " ").trim();
};

// Injects metadata and pre-rendered body into base index.html
const injectMetadata = (html, meta, bodyHtml = "") => {
  // Strip existing title, description, keywords, canonical, OG, Twitter tags, and structured data
  let cleanHtml = html
    .replace(/<title>[\s\S]*?<\/title>/gi, "")
    .replace(/<meta name="title"[\s\S]*?>/gi, "")
    .replace(/<meta name="description"[\s\S]*?>/gi, "")
    .replace(/<meta name="keywords"[\s\S]*?>/gi, "")
    .replace(/<meta name="robots"[\s\S]*?>/gi, "")
    .replace(/<link rel="canonical"[\s\S]*?>/gi, "")
    .replace(/<meta property="og:[\s\S]*?>/gi, "")
    .replace(/<meta name="twitter:[\s\S]*?>/gi, "")
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, "");

  const title = meta.title || "HustleX — Hire Elite Freelancers Worldwide";
  const desc = cleanText(meta.description || "Premium Freelancing Marketplace");
  const keywords = Array.isArray(meta.keywords) ? meta.keywords.join(", ") : (meta.keywords || "");
  const canonical = meta.canonicalUrl || "https://hustlexet.com/";
  const ogImg = meta.ogImage || "https://hustlexet.com/Logo.png";

  // Build the new HEAD tags
  let headTags = `
  <title>${title}</title>
  <meta name="title" content="${title}" />
  <meta name="description" content="${desc}" />
  ${meta.noindex ? `<meta name="robots" content="noindex, nofollow" />` : ""}
  ${keywords ? `<meta name="keywords" content="${keywords}" />` : ""}
  <link rel="canonical" href="${canonical}" />
  
  <!-- Open Graph -->
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${desc}" />
  <meta property="og:image" content="${ogImg}" />
  <meta property="og:image:alt" content="${title}" />
  <meta property="og:site_name" content="HustleX" />
  <meta property="og:locale" content="en_US" />

  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@HustleX" />
  <meta name="twitter:creator" content="@HustleX" />
  <meta name="twitter:url" content="${canonical}" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${desc}" />
  <meta name="twitter:image" content="${ogImg}" />
  <meta name="twitter:image:alt" content="${title}" />

  <!-- Dynamic hreflang tags -->
  <link rel="alternate" hreflang="en" href="${canonical}" />
  <link rel="alternate" hreflang="x-default" href="${canonical}" />
  `;

  // Inject structured data script if provided
  if (meta.structuredData) {
    const list = Array.isArray(meta.structuredData) ? meta.structuredData : [meta.structuredData];
    list.forEach((data) => {
      headTags += `\n  <script type="application/ld+json">\n  ${JSON.stringify(data, null, 2).replace(/</g, "\\u003c")}\n  </script>`;
    });
  }

  // Insert headTags at the top of <head>
  cleanHtml = cleanHtml.replace(/<head>/i, `<head>${headTags}`);

  // Inject pre-rendered body snapshot inside <div id="root">
  if (bodyHtml) {
    cleanHtml = cleanHtml.replace(/<div id="root"><\/div>/i, `<div id="root">${bodyHtml}</div>`);
  }

  return cleanHtml;
};

// Generates BreadcrumbList JSON-LD
const makeBreadcrumbSchema = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": items.map((item, index) => ({
    "@type": "ListItem",
    "position": index + 1,
    "name": item.name,
    "item": item.url,
  })),
});

// Server-Side Pre-renderer Middleware
exports.prerenderPage = async (req, res, next) => {
  // If the request points to files or APIs, pass through
  if (req.path.startsWith("/api") || req.path.startsWith("/uploads") || req.path.includes(".")) {
    return next();
  }

  try {
    let templateHtml = "";
    const distPath = path.join(__dirname, "..", "dist", "index.html");
    const rootPath = path.join(__dirname, "..", "..", "index.html");

    // Read Vite HTML template
    if (fs.existsSync(distPath)) {
      templateHtml = fs.readFileSync(distPath, "utf-8");
    } else if (fs.existsSync(rootPath)) {
      templateHtml = fs.readFileSync(rootPath, "utf-8");
    } else {
      return res.status(500).send("index.html template not found");
    }

    let meta = { ...staticPageSEO.home };
    let bodyHtml = "";
    const pathSegments = req.path.split("/").filter(Boolean);

    // ─────────────────────────────────────────────────────────────
    // Route 1: JOB DETAILS (/job-details/:id)
    // ─────────────────────────────────────────────────────────────
    if (req.path.startsWith("/job-details/")) {
      const jobId = pathSegments[1];
      if (mongoose.Types.ObjectId.isValid(jobId)) {
        const job = await Job.findById(jobId).populate("postedBy", "email profile").lean();
        if (job) {
          meta.title = `${job.title} | ${job.company || "HustleX"} | Freelance Jobs`;
          meta.description = cleanText(job.description).substring(0, 150);
          meta.canonicalUrl = `https://hustlexet.com/job-details/${job._id}`;
          meta.keywords = job.skills || [];
          
          // JobPosting Structured Data (compliant with Google Rich Results)
          const isRemoteJob =
            /remote|telecommute|online|anywhere/i.test(String(job.workLocation || "")) ||
            /remote/i.test(String(job.jobSite || ""));
          const rawJobType = String(job.jobType || "").toLowerCase();
          const employmentType = rawJobType.includes("full")
            ? "FULL_TIME"
            : rawJobType.includes("part")
            ? "PART_TIME"
            : rawJobType.includes("intern")
            ? "INTERN"
            : rawJobType.includes("temp")
            ? "TEMPORARY"
            : "CONTRACTOR";

          const parsedDeadline = job.deadline ? new Date(job.deadline) : null;
          const validThrough =
            parsedDeadline && !Number.isNaN(parsedDeadline.getTime())
              ? parsedDeadline.toISOString()
              : undefined;

          const jobPostingSchema = {
            "@context": "https://schema.org",
            "@type": "JobPosting",
            "title": job.title,
            "description": job.description,
            "datePosted": job.createdAt ? new Date(job.createdAt).toISOString() : undefined,
            ...(validThrough ? { "validThrough": validThrough } : {}),
            "employmentType": employmentType,
            "directApply": true,
            "hiringOrganization": {
              "@type": "Organization",
              "name": job.company || "HustleX Client",
              "sameAs": job.companyWebsite || "https://hustlexet.com",
            },
            ...(isRemoteJob
              ? {
                  "jobLocationType": "TELECOMMUTE",
                  "applicantLocationRequirements": {
                    "@type": "Country",
                    "name": job.country || "Ethiopia",
                  },
                }
              : {
                  "jobLocation": {
                    "@type": "Place",
                    "address": {
                      "@type": "PostalAddress",
                      "addressLocality": job.city || "Addis Ababa",
                      "addressCountry": job.country || "ET",
                    },
                  },
                }),
          };

          const breadcrumbs = makeBreadcrumbSchema([
            { name: "Home", url: "https://hustlexet.com" },
            { name: "Jobs", url: "https://hustlexet.com/job-listings" },
            { name: job.title, url: meta.canonicalUrl }
          ]);

          meta.structuredData = [jobPostingSchema, breadcrumbs];

          // Fetch similar jobs for internal linking
          const similarJobs = await Job.find({
            category: job.category,
            _id: { $ne: job._id },
            isActive: true,
            approved: true
          }).limit(5).select("title slug").lean();

          // Render semantic HTML body
          bodyHtml = `
            <div class="seo-snapshot container mx-auto p-6">
              <nav class="breadcrumbs text-sm text-gray-500 mb-4">
                <a href="/">Home</a> &gt; <a href="/job-listings">Jobs</a> &gt; <span>${job.title}</span>
              </nav>
              <article class="job-article">
                <h1 class="text-3xl font-bold mb-4">${job.title}</h1>
                <div class="metadata mb-6 text-gray-600">
                  <p><strong>Company:</strong> ${job.company || "HustleX Client"}</p>
                  <p><strong>Budget:</strong> ${job.budget}</p>
                  <p><strong>Category:</strong> ${job.category}</p>
                </div>
                <div class="description mb-8">
                  <h2 class="text-xl font-semibold mb-2">Job Description</h2>
                  <div>${job.description}</div>
                </div>
                ${job.requirements?.length ? `
                <div class="requirements mb-6">
                  <h3 class="text-lg font-semibold mb-2">Requirements</h3>
                  <ul class="list-disc pl-5">${job.requirements.map(reqItem => `<li>${reqItem}</li>`).join("")}</ul>
                </div>` : ""}
              </article>
              <section class="internal-links mt-12 border-t pt-6">
                <h3 class="text-lg font-semibold mb-3">Similar Freelance Jobs</h3>
                <ul class="space-y-2">
                  ${similarJobs.map(sj => `<li><a href="/job-details/${sj._id}" class="text-sky-600 hover:underline">${sj.title}</a></li>`).join("")}
                </ul>
              </section>
            </div>
          `;
        }
      }
    }

    // ─────────────────────────────────────────────────────────────
    // Route 2: FREELANCER PUBLIC PROFILE (/freelancers/:slug)
    // ─────────────────────────────────────────────────────────────
    else if (req.path.startsWith("/freelancers/")) {
      const slug = pathSegments[1];
      const user = await User.findOne({ slug, isActive: { $ne: false } }).lean();

      if (user && user.profile) {
        const name = `${user.profile.firstName || ""} ${user.profile.lastName || ""}`.trim();
        meta.title = `${name} | Elite ${user.profile.primarySkill || "Freelancer"} | HustleX`;
        meta.description = cleanText(user.profile.bio).substring(0, 150) || `Hire ${name}, a professional freelancer on HustleX.`;
        meta.canonicalUrl = `https://hustlexet.com/freelancers/${user.slug}`;
        meta.keywords = user.profile.skills || [];

        // Person Structured Data
        const personSchema = {
          "@context": "https://schema.org",
          "@type": "Person",
          "name": name,
          "description": user.profile.bio,
          "jobTitle": user.profile.primarySkill,
          "address": {
            "@type": "PostalAddress",
            "addressLocality": user.profile.location || "Remote"
          },
          "knowsAbout": user.profile.skills,
          "workLocation": {
            "@type": "ContactPoint",
            "contactType": "Remote Work"
          }
        };

        const breadcrumbs = makeBreadcrumbSchema([
          { name: "Home", url: "https://hustlexet.com" },
          { name: "Freelancers", url: "https://hustlexet.com/freelancers" },
          { name: name, url: meta.canonicalUrl }
        ]);

        meta.structuredData = [personSchema, breadcrumbs];

        // Fetch similar freelancers for internal linking
        const similarFreelancers = await User.find({
          "profile.primarySkill": user.profile.primarySkill,
          slug: { $ne: user.slug },
          roles: { $in: ["freelancer"] },
          isActive: { $ne: false }
        }).limit(5).select("profile slug").lean();

        // Render profile body
        bodyHtml = `
          <div class="seo-snapshot container mx-auto p-6">
            <nav class="breadcrumbs text-sm text-gray-500 mb-4">
              <a href="/">Home</a> &gt; <a href="/freelancers">Freelancers</a> &gt; <span>${name}</span>
            </nav>
            <div class="profile-header flex items-center space-x-6 mb-8">
              <div>
                <h1 class="text-3xl font-bold">${name}</h1>
                <p class="text-xl text-gray-600">${user.profile.primarySkill || "Freelancer"}</p>
                <p class="text-gray-500">${user.profile.location || "Remote"}</p>
              </div>
            </div>
            <div class="bio mb-8">
              <h2 class="text-xl font-semibold mb-2">About Me</h2>
              <p>${user.profile.bio || "No biography available."}</p>
            </div>
            <div class="skills mb-8">
              <h3 class="text-lg font-semibold mb-2">Expertise</h3>
              <div class="flex flex-wrap gap-2">
                ${user.profile.skills?.map(skill => `<span class="bg-gray-100 px-3 py-1 rounded-full text-sm">${skill}</span>`).join("")}
              </div>
            </div>
            <section class="internal-links mt-12 border-t pt-6">
              <h3 class="text-lg font-semibold mb-3">Similar Freelancers</h3>
              <ul class="space-y-2">
                ${similarFreelancers.map(sf => {
                  const sfName = `${sf.profile?.firstName || ""} ${sf.profile?.lastName || ""}`.trim();
                  return `<li><a href="/freelancers/${sf.slug}" class="text-sky-600 hover:underline">${sfName} - ${sf.profile?.primarySkill}</a></li>`;
                }).join("")}
              </ul>
            </section>
          </div>
        `;
      }
    }

    // ─────────────────────────────────────────────────────────────
    // Route 3: BLOG POSTS (/blog/:idOrSlug)
    // ─────────────────────────────────────────────────────────────
    else if (req.path.startsWith("/blog/")) {
      const idOrSlug = pathSegments[1];
      let query = { slug: idOrSlug };
      
      // Support lookups by MongoDB ID as fallback
      if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
        query = { $or: [{ _id: idOrSlug }, { slug: idOrSlug }] };
      }

      const blog = await Blog.findOne(query).lean();
      if (blog) {
        meta.title = `${blog.title} | HustleX Blog`;
        meta.description = cleanText(blog.content).substring(0, 150);
        meta.canonicalUrl = `https://hustlexet.com/blog/${blog.slug || blog._id}`;
        meta.keywords = [blog.category, "freelance blog", "HustleX insights"];

        // Article Structured Data
        const articleSchema = {
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          "headline": blog.title,
          "image": blog.imageUrl || "https://hustlexet.com/og-image-home.jpg",
          "datePublished": blog.createdAt,
          "dateModified": blog.updatedAt,
          "author": {
            "@type": "Person",
            "name": blog.author || "HustleX Editor"
          }
        };

        const breadcrumbs = makeBreadcrumbSchema([
          { name: "Home", url: "https://hustlexet.com" },
          { name: "Blog", url: "https://hustlexet.com/blog" },
          { name: blog.title, url: meta.canonicalUrl }
        ]);

        meta.structuredData = [articleSchema, breadcrumbs];

        // Fetch related blogs
        const relatedBlogs = await Blog.find({
          category: blog.category,
          _id: { $ne: blog._id },
          isPublished: true
        }).limit(5).select("title slug").lean();

        // Render blog post body
        bodyHtml = `
          <div class="seo-snapshot container mx-auto p-6">
            <nav class="breadcrumbs text-sm text-gray-500 mb-4">
              <a href="/">Home</a> &gt; <a href="/blog">Blog</a> &gt; <span>${blog.title}</span>
            </nav>
            <article class="blog-post">
              <h1 class="text-4xl font-bold mb-4">${blog.title}</h1>
              <div class="blog-meta mb-6 text-gray-500">
                <span>By ${blog.author || "Admin"}</span> | <span>Published on ${new Date(blog.createdAt).toLocaleDateString()}</span>
              </div>
              ${blog.imageUrl ? `<img src="${blog.imageUrl}" alt="${blog.title}" class="max-w-full rounded mb-6"/>` : ""}
              <div class="blog-content leading-relaxed">${blog.content}</div>
            </article>
            <section class="internal-links mt-12 border-t pt-6">
              <h3 class="text-lg font-semibold mb-3">Related Articles</h3>
              <ul class="space-y-2">
                ${relatedBlogs.map(rb => `<li><a href="/blog/${rb.slug || rb._id}" class="text-sky-600 hover:underline">${rb.title}</a></li>`).join("")}
              </ul>
            </section>
          </div>
        `;
      }
    }

    // ─────────────────────────────────────────────────────────────
    // Route 4: PROGRAMMATIC LANDING PAGES (/hire-:skill-developers, etc.)
    // ─────────────────────────────────────────────────────────────
    // Supported formats:
    // - /hire-[skill]-developers
    // - /freelancers/[location-or-skill]
    // - /jobs/[job-title]
    // - /skills/[skill]
    else {
      const pathText = pathSegments[0] || "";
      let isProgrammatic = false;
      let pSeoType = "";
      let pSeoSlug = "";

      if (pathText.startsWith("hire-") && pathText.endsWith("-developers")) {
        isProgrammatic = true;
        pSeoType = "hire-developers";
        pSeoSlug = pathText.replace("hire-", "").replace("-developers", "");
      } else if (pathText === "freelancers" && pathSegments[1]) {
        // Exclude direct freelancer username pages by checking if the slug is a known location or skill
        const slugText = pathSegments[1];
        const isSkill = await Skill.findOne({ slug: slugText }).select("_id").lean();
        const isKnownLocation = ["ethiopia", "addis-ababa", "kenya", "nairobi", "nigeria", "lagos"].includes(slugText.toLowerCase());
        
        if (isSkill || isKnownLocation) {
          isProgrammatic = true;
          pSeoType = isSkill ? "freelancers-skill" : "freelancers-location";
          pSeoSlug = slugText;
        }
      } else if (pathText === "jobs" && pathSegments[1]) {
        isProgrammatic = true;
        pSeoType = "jobs-title";
        pSeoSlug = pathSegments[1];
      } else if (pathText === "skills" && pathSegments[1]) {
        isProgrammatic = true;
        pSeoType = "skills-page";
        pSeoSlug = pathSegments[1];
      }

      if (isProgrammatic) {
        // Query database data for programmatic landing pages
        const data = await queryProgrammaticData(pSeoType, pSeoSlug);
        if (data) {
          meta.title = data.metaTitle;
          meta.description = data.metaDescription;
          meta.canonicalUrl = `https://hustlexet.com${req.path}`;
          meta.keywords = data.keywords;
          
          // FAQ & Breadcrumbs
          const faqSchema = {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": data.faqs.map(faq => ({
              "@type": "Question",
              "name": faq.question,
              "acceptedAnswer": {
                "@type": "Answer",
                "text": faq.answer
              }
            }))
          };

          const breadcrumbs = makeBreadcrumbSchema([
            { name: "Home", url: "https://hustlexet.com" },
            { name: data.breadcrumbsName, url: meta.canonicalUrl }
          ]);

          meta.structuredData = [faqSchema, breadcrumbs];

          // Render programmatic HTML layout
          bodyHtml = `
            <div class="seo-snapshot container mx-auto p-6">
              <h1 class="text-4xl font-extrabold mb-4">${data.headline}</h1>
              <p class="text-lg text-gray-700 mb-8">${data.introduction}</p>
              
              <section class="stats grid grid-cols-3 gap-6 mb-12">
                <div class="bg-sky-50 p-4 rounded text-center border border-sky-100">
                  <span class="block text-2xl font-bold text-sky-800">${data.stats.count}</span>
                  <span class="text-sm text-gray-600">Available Specialists</span>
                </div>
                <div class="bg-sky-50 p-4 rounded text-center border border-sky-100">
                  <span class="block text-2xl font-bold text-sky-800">${data.stats.avgRate}</span>
                  <span class="text-sm text-gray-600">Average Hourly Rate</span>
                </div>
                <div class="bg-sky-50 p-4 rounded text-center border border-sky-100">
                  <span class="block text-2xl font-bold text-sky-800">24 Hours</span>
                  <span class="text-sm text-gray-600">Average Time to Hire</span>
                </div>
              </section>

              <section class="items-list mb-12">
                <h2 class="text-2xl font-bold mb-4">${data.listHeadline}</h2>
                <div class="space-y-4">
                  ${data.items.map(item => `
                    <div class="border p-4 rounded shadow-sm hover:shadow-md transition">
                      <h3 class="font-bold text-lg"><a href="${item.url}" class="text-sky-600 hover:underline">${item.title}</a></h3>
                      <p class="text-gray-600 mt-1">${item.subtitle}</p>
                      <p class="text-sm mt-2 text-gray-500">${item.snippet}</p>
                    </div>
                  `).join("")}
                </div>
              </section>

              <section class="faqs-section mb-12">
                <h2 class="text-2xl font-bold mb-4">Frequently Asked Questions</h2>
                <div class="space-y-4">
                  ${data.faqs.map(faq => `
                    <div class="faq-item">
                      <h4 class="font-bold text-gray-800 mb-1">${faq.question}</h4>
                      <p class="text-gray-600">${faq.answer}</p>
                    </div>
                  `).join("")}
                </div>
              </section>

              <section class="internal-links border-t pt-6">
                <h3 class="font-semibold text-lg mb-3">Related Skills & Categories</h3>
                <div class="flex flex-wrap gap-3">
                  ${data.relatedLinks.map(link => `<a href="${link.url}" class="bg-sky-50 hover:bg-sky-100 px-3 py-1 rounded text-sky-700 text-sm font-medium border border-sky-200 transition">${link.name}</a>`).join("")}
                </div>
              </section>
            </div>
          `;
        }
      } else {
        // ─────────────────────────────────────────────────────────────
        // Route 5: STATIC PAGES (Home, About, Pricing, FAQ, etc.)
        // ─────────────────────────────────────────────────────────────
        const pageKey = pathText === "" ? "home" : pathText;
        const pageMap = {
          "home": "home",
          "post-job": "postJob",
          "job-listings": "jobListings",
          "about-us": "about",
          "contact-us": "contact",
          "faq": "faq",
          "pricing": "pricing",
          "how-it-works": "howItWorks",
          "HowItWorks": "howItWorks",
          "help-center": "helpCenter",
        };
        
        const mappedKey = pageMap[pageKey];
        if (mappedKey && staticPageSEO[mappedKey]) {
          meta = { ...staticPageSEO[mappedKey] };
        }
      }
    }

    // Inject meta parameters & pre-rendered snapshot into the HTML layout
    const finalHtml = injectMetadata(templateHtml, meta, bodyHtml);
    res.set("Content-Type", "text/html");
    return res.send(finalHtml);
  } catch (error) {
    console.error("SEO Pre-render Middleware Error:", error);
    return next(); // Fallback to raw routing if engine crashes
  }
};

// Generates dynamic XML Sitemap
exports.getSitemap = async (req, res) => {
  try {
    const cachedSitemap = await getCache("seo:sitemap");
    if (cachedSitemap) {
      res.header("Content-Type", "application/xml; charset=utf-8");
      res.header("Cache-Control", "public, max-age=3600");
      return res.send(cachedSitemap);
    }

    const domain = "https://hustlexet.com";

    // Core static & authority routes
    const staticRoutes = [
      { path: "", priority: "1.0", changefreq: "daily" },
      { path: "/job-listings", priority: "0.95", changefreq: "hourly" },
      { path: "/how-it-works", priority: "0.85", changefreq: "monthly" },
      { path: "/pricing", priority: "0.85", changefreq: "monthly" },
      { path: "/blog", priority: "0.85", changefreq: "daily" },
      { path: "/about-us", priority: "0.80", changefreq: "monthly" },
      { path: "/faq", priority: "0.80", changefreq: "monthly" },
      { path: "/help-center", priority: "0.75", changefreq: "monthly" },
      { path: "/contact-us", priority: "0.75", changefreq: "monthly" },
      { path: "/editorial-policy", priority: "0.60", changefreq: "monthly" },
      { path: "/trust-and-safety", priority: "0.60", changefreq: "monthly" },
      { path: "/salary-report-ethiopia", priority: "0.75", changefreq: "weekly" },
      { path: "/ethiopian-salary-calculator", priority: "0.85", changefreq: "monthly" },
      { path: "/free-cv-builder", priority: "0.85", changefreq: "monthly" },
      { path: "/ats-cv-checker", priority: "0.80", changefreq: "monthly" },
    ];

    const ethiopianKeywordSlugs = [
      "jobs-in-ethiopia",
      "jobs-in-addis-ababa",
      "latest-jobs-in-ethiopia",
      "freelance-jobs-in-ethiopia",
      "remote-jobs-in-ethiopia",
      "ngo-jobs-in-ethiopia",
      "it-jobs-in-ethiopia",
      "engineering-jobs-in-ethiopia",
      "accounting-jobs-in-ethiopia",
      "healthcare-jobs-in-ethiopia",
      "fresh-graduate-jobs-in-ethiopia",
      "internship-opportunities-in-ethiopia",
      "part-time-jobs-in-ethiopia",
      "software-developer-jobs-in-ethiopia",
    ];

    // Fetch dynamic URLs from DB
    const [jobs, users, blogs, skills, categories, projects] = await Promise.all([
      Job.find({
        isActive: true,
        approved: true,
        status: { $nin: ["expired", "filled", "declined"] },
      })
        .select("_id deadline updatedAt")
        .lean(),
      User.find({ "profile.isProfileComplete": true, isActive: { $ne: false } }).select("slug updatedAt").lean(),
      Blog.find({ isPublished: true }).select("slug updatedAt").lean(),
      Skill.find().select("slug updatedAt").lean(),
      Category.find().select("slug updatedAt").lean(),
      Project.find().select("slug updatedAt").lean(),
    ]);

    const activeJobs = jobs.filter((job) => !isJobExpired(job.deadline));

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

    // Static & authority pages
    staticRoutes.forEach(({ path: routePath, priority, changefreq }) => {
      xml += `  <url>\n    <loc>${domain}${routePath}</loc>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>\n`;
    });

    // Ethiopian keyword landing pages
    ethiopianKeywordSlugs.forEach((slug) => {
      xml += `  <url>\n    <loc>${domain}/${slug}</loc>\n    <changefreq>daily</changefreq>\n    <priority>0.85</priority>\n  </url>\n`;
    });

    // Dynamic active jobs
    activeJobs.forEach((job) => {
      xml += `  <url>\n    <loc>${domain}/job-details/${job._id}</loc>\n    <lastmod>${new Date(job.updatedAt || Date.now()).toISOString().split("T")[0]}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
    });

    // Dynamic freelancers
    users.forEach((user) => {
      if (user.slug) {
        xml += `  <url>\n    <loc>${domain}/freelancers/${user.slug}</loc>\n    <lastmod>${new Date(user.updatedAt || Date.now()).toISOString().split("T")[0]}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.6</priority>\n  </url>\n`;
      }
    });

    // Dynamic blogs
    blogs.forEach((blog) => {
      if (blog.slug) {
        xml += `  <url>\n    <loc>${domain}/blog/${blog.slug}</loc>\n    <lastmod>${new Date(blog.updatedAt || Date.now()).toISOString().split("T")[0]}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>\n`;
      }
    });

    // Programmatic skills (each URL in its own <url> element per Sitemap protocol)
    skills.forEach((skill) => {
      if (skill.slug) {
        [`/skills/${skill.slug}`, `/hire-${skill.slug}-developers`, `/freelancers/${skill.slug}`].forEach((u) => {
          xml += `  <url>\n    <loc>${domain}${u}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.6</priority>\n  </url>\n`;
        });
      }
    });

    // Dynamic categories
    categories.forEach((cat) => {
      if (cat.slug) {
        xml += `  <url>\n    <loc>${domain}/categories/${cat.slug}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.6</priority>\n  </url>\n`;
      }
    });

    // Dynamic projects
    projects.forEach((proj) => {
      if (proj.slug) {
        xml += `  <url>\n    <loc>${domain}/projects/${proj.slug}</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.5</priority>\n  </url>\n`;
      }
    });

    xml += `</urlset>`;

    // Cache sitemap for 1 hour (invalidated automatically on job/blog mutations)
    await setCache("seo:sitemap", xml, 3600);

    res.header("Content-Type", "application/xml; charset=utf-8");
    res.header("Cache-Control", "public, max-age=3600");
    res.send(xml);
  } catch (error) {
    console.error("Sitemap Generation Error:", error);
    res.status(500).send("Failed to generate sitemap");
  }
};

// Generates Robots.txt
exports.getRobots = async (req, res) => {
  const robots = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/
Allow: /api/jobs$
Allow: /api/jobs?

Sitemap: https://hustlexet.com/sitemap.xml
Agentmap: https://hustlexet.com/.well-known/ard.json
`;
  res.header("Content-Type", "text/plain");
  res.send(robots);
};

// API Endpoint to fetch programmatic SEO page data
exports.getProgrammaticPageData = async (req, res) => {
  const { type, slug } = req.params;
  try {
    const data = await queryProgrammaticData(type, slug);
    if (!data) {
      return res.status(404).json({ message: "Landing page data not found" });
    }
    res.json(data);
  } catch (error) {
    console.error("Programmatic Data API Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Queries and structures data for programmatic pages
async function queryProgrammaticData(type, slug) {
  const cleanSlug = slug.toLowerCase();
  
  if (type === "hire-developers" || type === "freelancers-skill") {
    // 1. Skill landing page (e.g. react)
    const skill = await Skill.findOne({ slug: cleanSlug }).lean() || { name: slug.toUpperCase() };
    const skillName = skill.name;

    // Fetch freelancers with this skill
    const freelancers = await User.find({
      $or: [
        { "profile.primarySkill": new RegExp(`^${skillName}$`, "i") },
        { "profile.skills": new RegExp(`^${skillName}$`, "i") }
      ],
      isActive: { $ne: false }
    }).limit(6).select("profile slug").lean();

    if (freelancers.length === 0) return null; // No freelancers found for this keyword cluster

    const avgHourlyRate = "ETB 500 - 1,500/hr";
    const mappedItems = freelancers.map(f => {
      const name = `${f.profile?.firstName || ""} ${f.profile?.lastName || ""}`.trim();
      return {
        title: name,
        subtitle: f.profile?.primarySkill || `${skillName} Expert`,
        snippet: f.profile?.bio ? f.profile.bio.substring(0, 120) + "..." : `Vetted freelance ${skillName} specialist available for hiring.`,
        url: `/freelancers/${f.slug}`
      };
    });

    return {
      metaTitle: `Hire Best ${skillName} Developers | Vetted Remote Talent - HustleX`,
      metaDescription: `Looking to hire ${skillName} developers? Connect with the top 1% remote ${skillName} specialists in 24 hours. Verified portfolios, competitive rates.`,
      keywords: [skillName, `hire ${skillName.toLowerCase()} developer`, `${skillName.toLowerCase()} freelancers`, `remote ${skillName.toLowerCase()} developers`],
      headline: `Hire Vetted ${skillName} Developers`,
      introduction: `Access our network of verified global ${skillName} developers. Post your project specifications and receive custom proposals in less than 24 hours.`,
      stats: {
        count: freelancers.length,
        avgRate: "Based on verified freelancer profiles"
      },
      listHeadline: `Top Rated ${skillName} Freelancers`,
      items: mappedItems,
      faqs: [
        {
          question: `How do I hire a remote ${skillName} developer on HustleX?`,
          answer: `Hiring a ${skillName} developer is simple: sign up as a client, post your project specifications with details of the technical stack, review quotes and profiles of verified freelancers, interview selected candidates, and secure work using our escrow service.`
        },
        {
          question: `What is the average cost to hire a ${skillName} developer?`,
          answer: `Hourly rates vary depending on experience. Top-tier specialists charge between ${avgHourlyRate}, while fixed-price project quotes depend directly on development timelines and requirements.`
        },
        {
          question: `How does HustleX verify the skills of ${skillName} developers?`,
          answer: `We perform code audits, verify past client ratings, review portfolios, and evaluate project case studies before approving freelancers to represent our network.`
        }
      ],
      breadcrumbsName: `Hire ${skillName} Developers`,
      relatedLinks: [
        { name: "Hire Node.js Developers", url: "/hire-nodejs-developers" },
        { name: "Hire React Developers", url: "/hire-react-developers" },
        { name: "Hire MERN stack Developers", url: "/hire-mern-developers" },
        { name: "Freelancers in Addis Ababa", url: "/freelancers/addis-ababa" },
        { name: "Freelancers in Ethiopia", url: "/freelancers/ethiopia" }
      ]
    };
  } 
  
  else if (type === "freelancers-location") {
    // 2. Location landing page (e.g. ethiopia, addis-ababa)
    const formattedLocation = slug.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
    
    // Fetch freelancers in location
    const freelancers = await User.find({
      "profile.location": new RegExp(formattedLocation, "i"),
      isActive: { $ne: false }
    }).limit(6).select("profile slug").lean();

    if (freelancers.length === 0) return null;

    const mappedItems = freelancers.map(f => {
      const name = `${f.profile?.firstName || ""} ${f.profile?.lastName || ""}`.trim();
      return {
        title: name,
        subtitle: f.profile?.primarySkill || "Freelancer",
        snippet: f.profile?.bio ? f.profile.bio.substring(0, 120) + "..." : `Top rated freelancer based in ${formattedLocation} available for remote work.`,
        url: `/freelancers/${f.slug}`
      };
    });

    return {
      metaTitle: `Hire Best Freelancers in ${formattedLocation} | Top Remote Talent - HustleX`,
      metaDescription: `Connect with vetted remote freelancers in ${formattedLocation}. Find experts in web development, design, and marketing. Fast hiring, secure escrow.`,
      keywords: [`freelancers in ${cleanSlug}`, `hire developers ${cleanSlug}`, `remote work ${cleanSlug}`],
      headline: `Top Rated Freelancers in ${formattedLocation}`,
      introduction: `Hire local and remote specialists in ${formattedLocation} on HustleX. Review qualifications, chat live, and contract top talent for your business.`,
      stats: {
        count: freelancers.length,
        avgRate: "Based on verified regional profiles"
      },
      listHeadline: `Available Specialists in ${formattedLocation}`,
      items: mappedItems,
      faqs: [
        {
          question: `Can I hire remote freelancers in ${formattedLocation}?`,
          answer: `Yes, all freelancers listed on HustleX in ${formattedLocation} are available for remote, contract, and hybrid job opportunities worldwide.`
        },
        {
          question: `How are payments handled on HustleX for regional freelancers?`,
          answer: `HustleX manages local payments securely through integrated mobile banking transfers, credit cards, and secure escrow contracts.`
        }
      ],
      breadcrumbsName: `Freelancers in ${formattedLocation}`,
      relatedLinks: [
        { name: "Freelancers in Addis Ababa", url: "/freelancers/addis-ababa" },
        { name: "Freelancers in Ethiopia", url: "/freelancers/ethiopia" },
        { name: "Hire MERN stack Developers", url: "/hire-mern-developers" }
      ]
    };
  }
  
  else if (type === "jobs-title") {
    // 3. Job title search page (e.g. react-developer)
    const titleQuery = slug.split("-").join(" ");
    
    // Fetch jobs by title query
    const jobs = await Job.find({
      title: new RegExp(titleQuery, "i"),
      isActive: true,
      approved: true
    }).limit(6).select("title budget description postedBy").lean();

    if (jobs.length === 0) return null;

    const mappedItems = jobs.map(j => ({
      title: j.title,
      subtitle: `Budget: ${j.budget}`,
      snippet: j.description ? j.description.replace(/<[^>]*>/g, "").substring(0, 120) + "..." : "Remote freelance position.",
      url: `/job-details/${j._id}`
    }));

    return {
      metaTitle: `Remote ${titleQuery.toUpperCase()} Freelance Jobs | Apply on HustleX`,
      metaDescription: `Find and apply to remote ${titleQuery} jobs. Freelance, contract, and full-time opportunities. Top budgets, instant payouts, daily listings.`,
      keywords: [`${cleanSlug} jobs`, `remote ${cleanSlug} gigs`, `apply ${cleanSlug} freelance`],
      headline: `Remote ${titleQuery} Jobs`,
      introduction: `Browse verified freelance and contract positions for ${titleQuery} specialists. Set up an account and apply with your custom proposal.`,
      stats: {
        count: jobs.length,
        avgRate: "See individual job budgets"
      },
      listHeadline: `Latest Open ${titleQuery} Gigs`,
      items: mappedItems,
      faqs: [
        {
          question: `How do I apply for a ${titleQuery} gig on HustleX?`,
          answer: `Create a freelancer account, build out a portfolio profile showcasing similar work, review the requirements of open positions, and apply by submitting a detailed proposal explaining how you will complete the job.`
        }
      ],
      breadcrumbsName: `${titleQuery} Jobs`,
      relatedLinks: [
        { name: "Browse React Gigs", url: "/jobs/react-developer" },
        { name: "Browse Node.js Gigs", url: "/jobs/nodejs-developer" },
        { name: "Browse MERN stack Gigs", url: "/jobs/mern-developer" }
      ]
    };
  }
  
  else if (type === "skills-page") {
    // 4. Skill details page
    const skill = await Skill.findOne({ slug: cleanSlug }).lean() || { name: slug.toUpperCase(), description: "" };
    const skillName = skill.name;

    // Fetch related jobs and freelancers
    const [jobs, freelancers] = await Promise.all([
      Job.find({ skills: new RegExp(`^${skillName}$`, "i"), isActive: true, approved: true }).limit(3).select("title").lean(),
      User.find({ "profile.skills": new RegExp(`^${skillName}$`, "i"), isActive: { $ne: false } }).limit(3).select("profile slug").lean()
    ]);

    const mappedItems = [];
    freelancers.forEach(f => {
      const name = `${f.profile?.firstName || ""} ${f.profile?.lastName || ""}`.trim();
      mappedItems.push({
        title: `${name} (Freelancer)`,
        subtitle: f.profile?.primarySkill || `${skillName} Specialist`,
        snippet: f.profile?.bio ? f.profile.bio.substring(0, 100) + "..." : "Available for remote work.",
        url: `/freelancers/${f.slug}`
      });
    });

    jobs.forEach(j => {
      mappedItems.push({
        title: `${j.title} (Open Job)`,
        subtitle: "Freelance Position",
        snippet: `Remote gig requiring validated expertise in ${skillName}.`,
        url: `/job-details/${j._id}`
      });
    });

    return {
      metaTitle: `Learn about ${skillName} | Hire Experts & Find Gigs - HustleX`,
      metaDescription: `Discover professional resources for ${skillName}. Hire certified ${skillName} experts, browse active jobs, and review rates on HustleX.`,
      keywords: [skillName, `what is ${cleanSlug}`, `${cleanSlug} developers`, `${cleanSlug} projects`],
      headline: `The Ultimate ${skillName} Resource Hub`,
      introduction: `Explore ${skillName} resources, browse active projects requiring this expertise, and connect with top-rated remote freelancers specializing in this domain.`,
      stats: {
        count: freelancers.length + jobs.length,
        avgRate: "ETB 600/hr avg"
      },
      listHeadline: `Related Freelancers and Open Gigs`,
      items: mappedItems,
      faqs: [
        {
          question: `Why hire a ${skillName} expert?`,
          answer: `Hiring a dedicated ${skillName} expert ensures that your software builds, integrations, or workflows follow modern industry best practices, accelerating project delivery and performance.`
        }
      ],
      breadcrumbsName: `${skillName} Skill Hub`,
      relatedLinks: [
        { name: "Hire React Experts", url: "/hire-react-developers" },
        { name: "React Developer Jobs", url: "/jobs/react-developer" }
      ]
    };
  }

  return null;
}


// Ethiopian Keyword Landing Page Configurations (14 target keyword clusters)
const ETHIOPIAN_LANDING_CONFIGS = {
  "jobs-in-ethiopia": {
    metaTitle: "Jobs in Ethiopia (2026) | Latest Verified Vacancies — HustleX",
    metaDescription: "Browse the latest verified jobs in Ethiopia across IT, NGO, engineering, finance, and remote freelance roles on HustleX.",
    keywords: ["jobs in ethiopia", "ethiopia job vacancies", "ethiopian jobs", "hustlex ethiopia"],
    headline: "Jobs in Ethiopia",
    introduction: "Discover verified full-time, contract, and freelance job openings across Ethiopia. Browse active vacancies from local companies, NGOs, and international employers.",
    breadcrumbsName: "Jobs in Ethiopia",
    filter: {},
  },
  "jobs-in-addis-ababa": {
    metaTitle: "Jobs in Addis Ababa | Latest Vacancies & Opportunities — HustleX",
    metaDescription: "Find active jobs in Addis Ababa across tech, NGOs, engineering, banking, and creative industries. Apply directly on HustleX.",
    keywords: ["jobs in addis ababa", "addis ababa vacancies", "work in addis ababa"],
    headline: "Jobs in Addis Ababa",
    introduction: "Explore current job openings in Addis Ababa, Ethiopia's commercial and diplomatic hub—spanning on-site, hybrid, and remote positions.",
    breadcrumbsName: "Jobs in Addis Ababa",
    filter: {
      $or: [
        { city: /addis\s*ababa/i },
        { address: /addis\s*ababa/i },
        { workLocation: /addis\s*ababa/i },
      ],
    },
  },
  "latest-jobs-in-ethiopia": {
    metaTitle: "Latest Jobs in Ethiopia Today | Freshly Posted Vacancies — HustleX",
    metaDescription: "View the newest job vacancies posted today in Ethiopia. Updated continuously with verified employers and clear application deadlines.",
    keywords: ["latest jobs in ethiopia", "new jobs ethiopia", "today jobs in ethiopia"],
    headline: "Latest Jobs in Ethiopia",
    introduction: "Stay ahead with the most recently published and approved job vacancies in Ethiopia, ordered newest first.",
    breadcrumbsName: "Latest Jobs in Ethiopia",
    filter: {},
  },
  "freelance-jobs-in-ethiopia": {
    metaTitle: "Freelance Jobs in Ethiopia | Contract & Project Work — HustleX",
    metaDescription: "Find verified freelance jobs in Ethiopia for developers, designers, writers, marketers, and consultants on HustleX.",
    keywords: ["freelance jobs in ethiopia", "ethiopian freelancers", "contract jobs ethiopia"],
    headline: "Freelance Jobs in Ethiopia",
    introduction: "Browse project-based and contract freelance opportunities open to Ethiopian professionals with local and global clients.",
    breadcrumbsName: "Freelance Jobs in Ethiopia",
    filter: {
      $or: [
        { jobType: /freelance|contract|project/i },
        { compensationType: /project|hourly|milestone/i },
      ],
    },
  },
  "remote-jobs-in-ethiopia": {
    metaTitle: "Remote Jobs in Ethiopia | Work From Home & Online Roles — HustleX",
    metaDescription: "Explore verified remote jobs in Ethiopia. Work online with Ethiopian and international companies from anywhere.",
    keywords: ["remote jobs in ethiopia", "work from home ethiopia", "online jobs ethiopia"],
    headline: "Remote Jobs in Ethiopia",
    introduction: "Discover remote and work-from-home opportunities accessible from Ethiopia across software, design, support, and operations.",
    breadcrumbsName: "Remote Jobs in Ethiopia",
    filter: {
      $or: [
        { workLocation: /remote|telecommute|online/i },
        { jobSite: /remote/i },
      ],
    },
  },
  "ngo-jobs-in-ethiopia": {
    metaTitle: "NGO Jobs in Ethiopia | Humanitarian & Development Roles — HustleX",
    metaDescription: "Find active NGO and humanitarian job openings in Ethiopia across project management, health, logistics, and community development.",
    keywords: ["ngo jobs in ethiopia", "humanitarian jobs ethiopia", "un ngo ethiopia"],
    headline: "NGO Jobs in Ethiopia",
    introduction: "Browse verified positions with NGOs, non-profits, and humanitarian organizations operating across Ethiopia.",
    breadcrumbsName: "NGO Jobs in Ethiopia",
    filter: {
      $or: [
        { category: /ngo|humanitarian/i },
        { jobSector: /ngo|humanitarian|non-?profit/i },
        { title: /\b(ngo|humanitarian|program officer|project officer|grant)\b/i },
      ],
    },
  },
  "it-jobs-in-ethiopia": {
    metaTitle: "IT Jobs in Ethiopia | Tech, Support & Systems Roles — HustleX",
    metaDescription: "Browse IT jobs in Ethiopia including software engineering, IT support, networking, cybersecurity, and DevOps.",
    keywords: ["it jobs in ethiopia", "tech jobs ethiopia", "information technology ethiopia"],
    headline: "IT Jobs in Ethiopia",
    introduction: "Explore information technology vacancies in Ethiopia covering software, infrastructure, cloud, data, and technical support.",
    breadcrumbsName: "IT Jobs in Ethiopia",
    filter: {
      $or: [
        { category: /technology|software|artificial intelligence|it/i },
        { title: /\b(it|software|developer|network|devops|sysadmin|cyber|data)\b/i },
      ],
    },
  },
  "engineering-jobs-in-ethiopia": {
    metaTitle: "Engineering Jobs in Ethiopia | Civil, Electrical & Mechanical — HustleX",
    metaDescription: "Find verified engineering jobs in Ethiopia across civil, construction, electrical, mechanical, and industrial sectors.",
    keywords: ["engineering jobs in ethiopia", "civil engineer ethiopia", "electrical engineer ethiopia"],
    headline: "Engineering Jobs in Ethiopia",
    introduction: "Browse active engineering vacancies in Ethiopia for civil, mechanical, electrical, site, and industrial engineers.",
    breadcrumbsName: "Engineering Jobs in Ethiopia",
    filter: {
      $or: [
        { category: /engineering|construction/i },
        { title: /\b(engineer|engineering|architect|surveyor)\b/i },
      ],
    },
  },
  "accounting-jobs-in-ethiopia": {
    metaTitle: "Accounting & Finance Jobs in Ethiopia | Auditor & CPA Roles — HustleX",
    metaDescription: "Explore accounting, auditing, banking, and finance job vacancies in Ethiopia on HustleX.",
    keywords: ["accounting jobs in ethiopia", "finance jobs ethiopia", "auditor jobs addis ababa"],
    headline: "Accounting & Finance Jobs in Ethiopia",
    introduction: "Discover verified accounting, auditing, financial analysis, and banking roles across Ethiopia.",
    breadcrumbsName: "Accounting Jobs in Ethiopia",
    filter: {
      $or: [
        { category: /accounting|finance/i },
        { title: /\b(accountant|accounting|finance|auditor|bookkeeper|cashier)\b/i },
      ],
    },
  },
  "healthcare-jobs-in-ethiopia": {
    metaTitle: "Healthcare & Medical Jobs in Ethiopia | Doctors, Nurses & Pharmacy — HustleX",
    metaDescription: "Find healthcare and medical vacancies in Ethiopia for doctors, nurses, pharmacists, public health officers, and lab technologists.",
    keywords: ["healthcare jobs in ethiopia", "medical jobs ethiopia", "nursing jobs addis ababa"],
    headline: "Healthcare Jobs in Ethiopia",
    introduction: "Browse verified medical, clinical, public health, and pharmaceutical vacancies across Ethiopia.",
    breadcrumbsName: "Healthcare Jobs in Ethiopia",
    filter: {
      $or: [
        { category: /healthcare|medical/i },
        { title: /\b(doctor|nurse|pharmacist|medical|clinical|health officer|lab)\b/i },
      ],
    },
  },
  "fresh-graduate-jobs-in-ethiopia": {
    metaTitle: "Fresh Graduate Jobs in Ethiopia | Entry-Level Vacancies — HustleX",
    metaDescription: "Start your career with fresh graduate and entry-level jobs in Ethiopia across tech, business, engineering, and finance.",
    keywords: ["fresh graduate jobs in ethiopia", "entry level jobs ethiopia", "junior jobs addis ababa"],
    headline: "Fresh Graduate Jobs in Ethiopia",
    introduction: "Find entry-level and junior opportunities designed for recent university and college graduates in Ethiopia.",
    breadcrumbsName: "Fresh Graduate Jobs in Ethiopia",
    filter: {
      $or: [
        { experience: /entry|junior|fresh|0-1|no experience/i },
        { title: /\b(fresh graduate|junior|entry[- ]level|trainee)\b/i },
      ],
    },
  },
  "internship-opportunities-in-ethiopia": {
    metaTitle: "Internship Opportunities in Ethiopia | Paid & Training Roles — HustleX",
    metaDescription: "Browse internship opportunities in Ethiopia for students and recent graduates looking for hands-on industry experience.",
    keywords: ["internship opportunities in ethiopia", "internships addis ababa", "student internship ethiopia"],
    headline: "Internship Opportunities in Ethiopia",
    introduction: "Explore current internships and trainee programs in Ethiopia to build practical experience and launch your career.",
    breadcrumbsName: "Internship Opportunities in Ethiopia",
    filter: {
      $or: [
        { jobType: /intern/i },
        { title: /\b(intern|internship|trainee|apprentice)\b/i },
      ],
    },
  },
  "part-time-jobs-in-ethiopia": {
    metaTitle: "Part-Time Jobs in Ethiopia | Flexible & Weekend Work — HustleX",
    metaDescription: "Find flexible part-time jobs in Ethiopia across tutoring, customer support, sales, content creation, and software.",
    keywords: ["part-time jobs in ethiopia", "flexible jobs ethiopia", "part time addis ababa"],
    headline: "Part-Time Jobs in Ethiopia",
    introduction: "Browse flexible part-time positions in Ethiopia ideal for students, freelancers, and professionals seeking supplementary income.",
    breadcrumbsName: "Part-Time Jobs in Ethiopia",
    filter: {
      $or: [
        { jobType: /part[- ]?time/i },
        { title: /\bpart[- ]?time\b/i },
      ],
    },
  },
  "software-developer-jobs-in-ethiopia": {
    metaTitle: "Software Developer Jobs in Ethiopia | React, Node, Python & Mobile — HustleX",
    metaDescription: "Apply to verified software developer jobs in Ethiopia for full-stack, frontend, backend, and mobile engineers.",
    keywords: ["software developer jobs in ethiopia", "software engineer addis ababa", "developer jobs ethiopia"],
    headline: "Software Developer Jobs in Ethiopia",
    introduction: "Browse active software engineering vacancies in Ethiopia across web, mobile, backend, and AI development.",
    breadcrumbsName: "Software Developer Jobs in Ethiopia",
    filter: {
      $or: [
        { title: /\b(software|developer|engineer|react|node|python|full[- ]?stack|frontend|backend|mobile|flutter)\b/i },
        { skills: { $in: [/react/i, /node/i, /javascript/i, /typescript/i, /python/i, /flutter/i] } },
      ],
    },
  },
};

exports.getEthiopianLandingPageData = async (req, res) => {
  const slug = String(req.params.slug || "").toLowerCase().trim();
  const config = ETHIOPIAN_LANDING_CONFIGS[slug];
  if (!config) {
    return res.status(404).json({ message: "Ethiopian job landing page not found" });
  }

  try {
    const baseQuery = {
      isActive: true,
      approved: true,
      status: { $nin: ["expired", "filled", "declined"] },
      ...config.filter,
    };

    const allMatching = await Job.find(baseQuery)
      .sort({ createdAt: -1 })
      .limit(50)
      .select("title company budget category city country workLocation jobType deadline createdAt")
      .lean();

    const activeJobs = allMatching.filter((j) => !isJobExpired(j.deadline));
    const displayJobs = activeJobs.slice(0, 12);

    const relatedLinks = Object.entries(ETHIOPIAN_LANDING_CONFIGS)
      .filter(([s]) => s !== slug)
      .slice(0, 6)
      .map(([s, c]) => ({ name: c.breadcrumbsName, url: `/${s}` }));

    res.json({
      slug,
      metaTitle: config.metaTitle,
      metaDescription: config.metaDescription,
      keywords: config.keywords,
      headline: config.headline,
      introduction: config.introduction,
      breadcrumbsName: config.breadcrumbsName,
      isEmpty: activeJobs.length === 0,
      stats: {
        count: activeJobs.length,
        avgRate: "Verified Employer Budgets",
      },
      listHeadline: `${config.headline} (${activeJobs.length} Active)`,
      items: displayJobs.map((j) => ({
        title: j.title,
        subtitle: [j.company || "Verified Client", j.city || j.workLocation || "Ethiopia", j.budget].filter(Boolean).join(" • "),
        snippet: `${j.category || "General"} • ${j.jobType || "Contract"}`,
        url: `/job-details/${j._id}`,
      })),
      faqs: [
        {
          question: `How do I apply for ${config.headline.toLowerCase()} on HustleX?`,
          answer: `Create a free HustleX account, complete your profile, and submit a tailored application directly on any open listing.`,
        },
        {
          question: `Are ${config.headline.toLowerCase()} on HustleX verified?`,
          answer: `Every job posting goes through moderation review before publishing, and listings include deadline tracking and user reporting.`,
        },
      ],
      relatedLinks,
    });
  } catch (error) {
    console.error("Ethiopian Landing Page API Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};


const { runSeoAndGrowthAudit } = require("../services/seoAuditService");

exports.getAdminSeoAudit = async (req, res) => {
  try {
    const report = await runSeoAndGrowthAudit();
    res.json(report);
  } catch (error) {
    console.error("Admin SEO Audit Error:", error);
    res.status(500).json({ message: "Failed to generate SEO and growth audit" });
  }
};
