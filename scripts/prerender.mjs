/**
 * scripts/prerender.mjs
 *
 * Runs after `vite build`. Writes one HTML file per page with that page's own title,
 * description, canonical and social tags, read from the route's head() in src/routes.
 * The page body is still rendered in the browser.
 *
 * Products added after a deploy work straight away; their static tags appear on the next deploy.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory } from "@tanstack/react-router";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");

// Locally the API address is empty (Vite's dev proxy handles it), which Node cannot fetch.
process.env.VITE_API_BASE_URL ||= "https://www.khambhatikites.shop";

const PAGES = [
  "/categories",
  "/faq",
  "/about-us",
  "/contact-us",
  "/wholesale",
  "/bulk-order",
  "/order-tracking",
  "/kite-guide",
  "/privacy-policy",
  "/terms-conditions",
  "/shipping-policy",
  "/returns-refund-policy",
];

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const tag = (name, attrs) =>
  `<${name} data-static-seo ${Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(" ")} />`;

const template = fs.readFileSync(path.join(DIST, "index.html"), "utf8");
const SEO_BLOCK = /<!--seo-->[\s\S]*?<!--\/seo-->/;
if (!SEO_BLOCK.test(template)) throw new Error("dist/index.html has no <!--seo--> block to fill");

const vite = await createServer({
  root: ROOT,
  mode: "production",
  logLevel: "error",
  appType: "custom",
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});

try {
  const { getRouter } = await vite.ssrLoadModule("/src/router.tsx");
  const { fetchProducts } = await vite.ssrLoadModule("/src/lib/products.ts");

  const queryClient = new QueryClient(); // shared, so the product list is downloaded once

  async function readHead(url) {
    const router = getRouter();
    router.update({ ...router.options, context: { queryClient }, history: createMemoryHistory({ initialEntries: [url] }) });
    await router.load();
    const page = router.state.matches.at(-1);
    const meta = (page.meta ?? []).filter(Boolean);
    const title = meta.find((m) => m.title)?.title;
    if (page.status !== "success" || !title) return null;
    return { title, meta: meta.filter((m) => !m.title), links: page.links ?? [] };
  }

  const render = ({ title, meta, links }) =>
    template.replace(SEO_BLOCK, () =>
      [
        `<title data-static-seo>${esc(title)}</title>`,
        ...meta.map((m) => tag("meta", m)),
        ...links.map((l) => tag("link", l)),
      ].join("\n    "),
    );

  // index.html also answers every URL without its own file, so it must not claim to be the home page.
  const home = await readHead("/");
  if (!home) throw new Error("Could not read the home page tags");
  home.links = [];
  home.meta = home.meta.filter((m) => m.property !== "og:url");
  fs.writeFileSync(path.join(DIST, "index.html"), render(home));

  const products = await fetchProducts();
  if (!products.length) console.warn("[prerender] No products from the API: product pages keep browser-only tags this deploy.");
  const urls = [
    ...PAGES,
    ...new Set(products.filter((p) => p.categorySlug).map((p) => `/category/${p.categorySlug}`)),
    ...products.map((p) => `/product/${p.slug}`),
  ];

  let written = 0;
  const writePage = async (url) => {
    const head = await readHead(url);
    if (!head) {
      // A static page has no reason to fail; a product can (backend hiccup) and still works without its file.
      if (PAGES.includes(url)) throw new Error(`Could not read tags for ${url}`);
      console.warn(`[prerender] skipped ${url}`);
      return;
    }
    const canonical = head.links.find((l) => l.rel === "canonical")?.href;
    if (canonical && new URL(canonical).pathname !== url) throw new Error(`Wrong canonical on ${url}: ${canonical}`);
    const dir = path.join(DIST, url);
    if (!dir.startsWith(DIST + path.sep)) throw new Error(`Unsafe path ${url}`);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), render(head));
    written++;
  };
  // 8 at a time, so a build never floods the live backend.
  for (let i = 0; i < urls.length; i += 8) await Promise.all(urls.slice(i, i + 8).map(writePage));
  console.log(`[prerender] ${written} of ${urls.length} pages + home`);
} finally {
  await vite.close();
}
