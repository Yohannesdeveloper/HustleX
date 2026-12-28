import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();

test("SEO files and IndexNow key exist and are valid", () => {
  assert.equal(existsSync(join(root, "public", "47d7324b72a7493d99a39665ac6fb8e4.txt")), true);
  assert.equal(
    readFileSync(join(root, "public", "47d7324b72a7493d99a39665ac6fb8e4.txt"), "utf8").trim(),
    "47d7324b72a7493d99a39665ac6fb8e4"
  );
  assert.equal(existsSync(join(root, "public", "llms.txt")), true);
  assert.equal(existsSync(join(root, "public", ".well-known", "ai-catalog.json")), true);
  JSON.parse(readFileSync(join(root, "public", ".well-known", "ai-catalog.json"), "utf8"));
  assert.equal(existsSync(join(root, "public", ".well-known", "ard.json")), true);
  JSON.parse(readFileSync(join(root, "public", ".well-known", "ard.json"), "utf8"));
});

test("robots.txt references dynamic sitemap and blocks private routes", () => {
  const robots = readFileSync(join(root, "public", "robots.txt"), "utf8");
  assert.match(robots, /Sitemap:\s*https:\/\/hustlexet\.com\/sitemap\.xml/);
  assert.match(robots, /Disallow:\s*\/admin/);
  assert.match(robots, /Disallow:\s*\/dashboard\//);
});

test("public/sitemap.xml exists and contains valid urlset", () => {
  const sitemapPath = join(root, "public", "sitemap.xml");
  assert.equal(existsSync(sitemapPath), true);
  const xml = readFileSync(sitemapPath, "utf8");
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(xml, /https:\/\/hustlexet\.com\/privacy-policy/);
  assert.match(xml, /https:\/\/hustlexet\.com\/terms-of-service/);
});
