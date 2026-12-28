import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import tailwindcss from "tailwindcss";
import autoprefixer from "autoprefixer";
import { transform as esbuildTransform } from "esbuild";
import tailwindConfig from "../tailwind.config.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const distIndex = join(root, "dist", "index.html");

const routes = [
  {
    path: "job-listings",
    title: "Job Listings | HustleX Ethiopia",
    description: "Browse freelance jobs in web development, design, marketing, and AI on HustleX Ethiopia.",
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
    title: "Blog | HustleX Ethiopia",
    description: "Tips and insights for freelancers and businesses on HustleX Ethiopia.",
    noindex: true,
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
    path: "am",
    lang: "am",
    title: "HustleX Ethiopia — የኢትዮጵያ የነጻ ስራ መድረክ",
    description: "HustleX Ethiopia ንግዶችን ከኢትዮጵያውያን ባለሙያ ፍሪላንሰሮች ጋር የሚያገናኝ የነጻ ስራ መድረክ ነው።",
  },
  {
    path: "free-cv-builder",
    title: "Free CV Builder & PDF Export | HustleX Ethiopia",
    description: "Build a clean formal CV for jobs in Ethiopia and export it as a PDF in your browser.",
  },
  {
    path: "ethiopian-salary-calculator",
    title: "Ethiopian Salary & Tax Calculator | HustleX Ethiopia",
    description: "Calculate Ethiopian Gross-to-Net and Net-to-Gross take-home pay in ETB with income tax and pension estimates.",
  },
  {
    path: "trust-and-safety",
    title: "Trust & Safety | HustleX Ethiopia",
    description: "How HustleX Ethiopia keeps hiring and freelancing safe with verified accounts and no upfront fees.",
  },
  {
    path: "editorial-policy",
    title: "Editorial Policy | HustleX Ethiopia",
    description: "How HustleX Ethiopia reviews, attributes, and expires job listings.",
  },
  {
    path: "salary-report-ethiopia",
    title: "Ethiopia Job & Freelance Market Overview | HustleX Ethiopia",
    description: "In-demand skills and hiring trends across Ethiopia on HustleX.",
  },
  {
    path: "privacy-policy",
    title: "Privacy Policy | HustleX Ethiopia",
    description: "How HustleX collects, uses, and protects personal information on hustlexet.com.",
  },
  {
    path: "terms-of-service",
    title: "Terms of Service | HustleX Ethiopia",
    description: "Terms and rules governing your use of HustleX Ethiopia (hustlexet.com).",
  },
  {
    path: "signup",
    title: "Sign Up | HustleX Ethiopia",
    description: "Create a free HustleX account to hire talent or find freelance work.",
    noindex: true,
  },
];

const rawIndexHtml = readFileSync(distIndex, "utf8");
let indexHtml = rawIndexHtml;
let fullRouteHtml = rawIndexHtml;

// Inline the main Vite-generated stylesheet to eliminate render-blocking CSS requests
const stylesheetMatch = rawIndexHtml.match(
  /<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/
);
if (stylesheetMatch) {
  const cssHref = stylesheetMatch[1];
  const cssRelPath = cssHref.replace(/^\//, "");
  const cssFullPath = join(root, "dist", cssRelPath);
  const cssContent = readFileSync(cssFullPath, "utf8");

  // Full CSS for prerendered sub-routes
  if (!/<\/style/i.test(cssContent) && !/url\(\s*['"]?\.\.?\//i.test(cssContent)) {
    fullRouteHtml = rawIndexHtml.replace(
      stylesheetMatch[0],
      () => `<style data-inlined="${cssHref}">${cssContent}</style>`
    );
  }

  // Homepage-only critical CSS to eliminate unused CSS from dashboards/modals/other routes
  const homeCssInput = readFileSync(join(root, "src", "index.css"), "utf8");
  const homeConfig = {
    ...tailwindConfig,
    content: [
      join(root, "index.html"),
      join(root, "src", "main.tsx"),
      join(root, "src", "App.tsx"),
      join(root, "src", "Pages", "HomeFinal.tsx"),
      join(root, "src", "components", "home", "HomeBelowFold.tsx"),
      join(root, "src", "components", "HomeNavbar.tsx"),
      join(root, "src", "components", "FloatingDarkModeToggle.tsx"),
      join(root, "src", "components", "FloatingChatBot.tsx"),
      join(root, "src", "components", "home", "HeroSearchBar.tsx"),
      join(root, "src", "components", "ui", "SpotlightCard.tsx"),
      join(root, "src", "components", "ui", "AnimatedCounter.tsx"),
      join(root, "src", "components", "ui", "MagneticButton.tsx"),
      join(root, "src", "components", "ui", "CyanCursorGlow.tsx"),
      join(root, "src", "components", "TextLoop.tsx"),
      join(root, "src", "components", "FoldText.tsx"),
      join(root, "src", "components", "AchievementBadge.tsx"),
      join(root, "src", "components", "StarRating.tsx"),
      join(root, "src", "components", "Skeleton.tsx"),
    ],
  };
  const processed = await postcss([tailwindcss(homeConfig), autoprefixer()]).process(
    homeCssInput,
    { from: join(root, "src", "index.css") }
  );
  const minifiedHomeCss = (
    await esbuildTransform(processed.css, { loader: "css", minify: true })
  ).code.trim();

  if (!/<\/style/i.test(minifiedHomeCss) && !/url\(\s*['"]?\.\.?\//i.test(minifiedHomeCss)) {
    const fullCssLoader = `<script>window.__FULL_CSS_URL__=${JSON.stringify(cssHref)};if(location.pathname!=="/"&&location.pathname!=="/index.html"){var l=document.createElement("link");l.rel="stylesheet";l.href=${JSON.stringify(cssHref)};document.head.appendChild(l);}</script>`;
    indexHtml = rawIndexHtml.replace(
      stylesheetMatch[0],
      () => `<style data-inlined-home="${cssHref}">${minifiedHomeCss}</style>${fullCssLoader}`
    );
    writeFileSync(distIndex, indexHtml);
    console.log(
      `Inlined homepage CSS (${minifiedHomeCss.length} bytes vs ${cssContent.length} bytes full)`
    );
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
  let html = fullRouteHtml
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

  if (route.lang) {
    html = html.replace(/<html lang="[^"]*"/, `<html lang="${route.lang}"`);
  }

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
