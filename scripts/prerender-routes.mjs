import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const distIndex = join(root, "dist", "index.html");

const routes = [
  {
    path: "job-listings",
    title: "Job Listings | HustleX",
    description: "Browse freelance jobs in web development, design, marketing, and AI on HustleX.",
  },
  {
    path: "post-job",
    title: "Post a Job | HustleX",
    description: "Post a project and hire verified freelancers on HustleX.",
    noindex: true,
  },
  {
    path: "how-it-works",
    title: "How It Works | HustleX",
    description: "Learn how HustleX connects clients with freelance talent.",
  },
  {
    path: "pricing",
    title: "Pricing | HustleX",
    description: "Simple, transparent pricing for clients and freelancers on HustleX.",
  },
  {
    path: "about-us",
    title: "About | HustleX",
    description: "HustleX is Ethiopia's freelance marketplace connecting businesses with top talent.",
  },
  {
    path: "blog",
    title: "Blog | HustleX",
    description: "Tips and insights for freelancers and businesses on HustleX.",
  },
  {
    path: "faq",
    title: "FAQ | HustleX",
    description: "Answers to common questions about hiring and working on HustleX.",
  },
  {
    path: "contact-us",
    title: "Contact | HustleX",
    description: "Get in touch with HustleX support.",
  },
  {
    path: "help-center",
    title: "Help Center | HustleX",
    description: "Guides and support for using HustleX.",
  },
  {
    path: "signup",
    title: "Sign Up | HustleX",
    description: "Create a free HustleX account to hire talent or find freelance work.",
  },
];

const rawIndexHtml = readFileSync(distIndex, "utf8");
let indexHtml = rawIndexHtml;

// Inline the main Vite-generated stylesheet to eliminate render-blocking CSS requests
const stylesheetMatch = rawIndexHtml.match(
  /<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/
);
if (stylesheetMatch) {
  const cssRelPath = stylesheetMatch[1].replace(/^\//, "");
  const cssFullPath = join(root, "dist", cssRelPath);
  const cssContent = readFileSync(cssFullPath, "utf8");
  if (!/<\/style/i.test(cssContent) && !/url\(\s*['"]?\.\.?\//i.test(cssContent)) {
    indexHtml = rawIndexHtml.replace(
      stylesheetMatch[0],
      () => `<style data-inlined="${stylesheetMatch[1]}">${cssContent}</style>`
    );
    writeFileSync(distIndex, indexHtml);
    console.log(`Inlined stylesheet ${stylesheetMatch[1]} (${cssContent.length} bytes)`);
  }
}

// Preload responsive hero LCP images on the homepage only so they are discoverable in initial HTML
const assetsDir = join(root, "dist", "assets");
const assetFiles = readdirSync(assetsDir);
const heroDesktopFile = assetFiles.find((f) => /^Herobg-(?!mobile-).*\.webp$/.test(f));
const heroMobileFile = assetFiles.find((f) => /^Herobg-mobile-.*\.webp$/.test(f));
const heroPreloads = [
  heroMobileFile
    ? `  <link rel="preload" as="image" href="/assets/${heroMobileFile}" media="(max-width: 767px)" fetchpriority="high" />`
    : "",
  heroDesktopFile
    ? `  <link rel="preload" as="image" href="/assets/${heroDesktopFile}" media="(min-width: 768px)" fetchpriority="high" />`
    : "",
]
  .filter(Boolean)
  .join("\n");

if (heroPreloads) {
  const homepageHtml = indexHtml.replace("</head>", `${heroPreloads}\n</head>`);
  writeFileSync(distIndex, homepageHtml);
  console.log(`Added homepage hero preloads: ${[heroMobileFile, heroDesktopFile].filter(Boolean).join(", ")}`);
}

for (const route of routes) {
  const url = `https://hustlexet.com/${route.path}`;
  let html = indexHtml
    .replace(/<title>[^<]*<\/title>/, `<title>${route.title}</title>`)
    .replace(
      /<meta name="title" content="[^"]*" \/>/,
      `<meta name="title" content="${route.title}" />`
    )
    .replace(
      /<meta name="description"([^>]*) content="[^"]*"/,
      `<meta name="description"$1 content="${route.description}"`
    )
    .replace(
      /rel="canonical" href="[^"]*"/,
      `rel="canonical" href="${url}"`
    )
    .replace(
      /property="og:url" content="[^"]*"/,
      `property="og:url" content="${url}"`
    )
    .replace(
      /property="og:title" content="[^"]*"/,
      `property="og:title" content="${route.title}"`
    )
    .replace(
      /property="og:description" content="[^"]*"/,
      `property="og:description" content="${route.description}"`
    )
    .replace(
      /<!-- Structured Data: WebSite[\s\S]*?<\/script>\s*/i,
      ""
    );

  if (route.noindex) {
    html = html
      .replace(
        /<meta name="robots" content="[^"]*"/,
        `<meta name="robots" content="noindex, nofollow"`
      )
      .replace(
        /<meta name="googlebot" content="[^"]*"/,
        `<meta name="googlebot" content="noindex, nofollow"`
      );
  }

  const outFile = join(root, "dist", route.path, "index.html");
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, html);
  console.log(`Prerendered /${route.path}`);
}
