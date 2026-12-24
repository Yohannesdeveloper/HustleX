const express = require("express");
const router = express.Router();
const seoController = require("../controllers/seoController");
const { adminAuth } = require("../middleware/auth");

// Dynamic XML Sitemap & Robots
router.get("/api/seo/sitemap.xml", seoController.getSitemap);
router.get("/sitemap.xml", seoController.getSitemap);
router.get("/api/seo/robots.txt", seoController.getRobots);

// Admin SEO Intelligence & Growth Analytics
router.get("/api/seo/admin/audit", adminAuth, seoController.getAdminSeoAudit);

// Programmatic SEO & Ethiopian Keyword Landing Pages
router.get("/api/seo/programmatic/:type/:slug", seoController.getProgrammaticPageData);
router.get("/api/seo/ethiopia/:slug", seoController.getEthiopianLandingPageData);

module.exports = router;
