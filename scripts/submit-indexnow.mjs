import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const KEY = "47d7324b72a7493d99a39665ac6fb8e4";
const HOST = "hustlexet.com";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const sitemap = readFileSync(join(root, "public", "sitemap.xml"), "utf8");
const urlList = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1].trim());

if (urlList.length === 0) {
  console.error("No URLs found in public/sitemap.xml");
  process.exit(1);
}

const payload = {
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList,
};

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(payload),
});

console.log(`IndexNow response: ${res.status} ${res.statusText} (${urlList.length} URLs)`);
if (!res.ok) {
  console.error(await res.text());
  process.exit(1);
}
