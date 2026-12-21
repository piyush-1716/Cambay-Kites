/**
 * scripts/prerender.mjs
 *
 * Post-build static prerender script for Khambhati Kites.
 *
 * Run AFTER `vite build`. Reads dist/index.html as a template and writes
 * one HTML file per route with the correct page-specific:
 *   - <title>
 *   - <meta name="description">
 *   - <link rel="canonical">
 *   - OG / Twitter meta tags
 *
 * Usage: node scripts/prerender.mjs
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DIST = path.resolve(ROOT, "dist");
const SITE_URL = "https://www.khambhatikites.shop";
const DEFAULT_DESC =
  "Buy handcrafted kites, tournament-grade pure cotton Manja & wooden firkis from Khambhat, Gujarat. Free delivery across India on orders over ₹499.";

// ─── helpers ─────────────────────────────────────────────────────────────────

function escAttr(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/\u2014/g, "&#8212;")
    .replace(/\u2013/g, "&#8211;")
    .replace(/\u2019/g, "&#8217;");
}

function injectMeta(template, { title, description, canonical, ogImage }) {
  const t   = escAttr(title);
  const d   = escAttr(description.slice(0, 160));
  const c   = escAttr(canonical);
  const img = escAttr(ogImage || `${SITE_URL}/web-app-manifest-512x512.png`);

  let html = template;

  html = html.replace(/<title>[^<]*<\/title>/, `<title>${t}</title>`);
  html = html.replace(
    /<meta name="description"[^>]*\/?>/,
    `<meta name="description" content="${d}" />`
  );
  html = html.replace(
    /<meta name="robots"[^>]*\/?>/,
    `<meta name="robots" content="index, follow" />`
  );
  html = html.replace(/<link rel="canonical"[^>]*\/?>\s*/g, "");
  html = html.replace("</head>", `  <link rel="canonical" href="${c}" />\n</head>`);
  html = html.replace(/<meta property="og:title"[^>]*\/?>/, `<meta property="og:title" content="${t}" />`);
  html = html.replace(/<meta property="og:description"[^>]*\/?>/, `<meta property="og:description" content="${d}" />`);
  html = html.replace(/<meta property="og:url"[^>]*\/?>/, `<meta property="og:url" content="${c}" />`);
  html = html.replace(/<meta property="og:image"[^>]*\/?>/, `<meta property="og:image" content="${img}" />`);
  html = html.replace(/<meta name="twitter:title"[^>]*\/?>/, `<meta name="twitter:title" content="${t}" />`);
  html = html.replace(/<meta name="twitter:description"[^>]*\/?>/, `<meta name="twitter:description" content="${d}" />`);

  return html;
}

function writeRoute(urlPath, html) {
  const rel = urlPath === "/" ? "" : urlPath.replace(/^\//, "");
  const dir = path.join(DIST, rel);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html, { encoding: "utf8" });
  console.log(`  OK  ${urlPath}`);
}

const STATIC_ROUTES = [
  {
    path: "/",
    title: "Kite Shop and Manja Shop Online — Khambhati Kites | Pure Cotton Manjha India",
    description: DEFAULT_DESC,
  },
  {
    path: "/categories",
    title: "All Kite & Manja Categories — Khambhati Kites",
    description: "Browse 6 cord, 9 cord, 12 cord manja, Addhi & Pauni patangs, wooden firkis, and combo kits.",
  },
  {
    path: "/faq",
    title: "FAQ — Khambhati Kites | Questions Flyers Ask",
    description: "Answers about manja cord strengths, rigid box packaging, shipping times, and kite sizes.",
  },
  {
    path: "/about-us",
    title: "About Us — Khambhati Kites | Khambhat's Authentic Kite House",
    description: "Preserving Gujarat's kite craft since 2010. Handcrafted paper kites and tournament cotton thread.",
  },
  {
    path: "/contact-us",
    title: "Contact Us — Khambhati Kites | Phone & WhatsApp",
    description: "Contact Khambhati Kites for order support and wholesale enquiries by phone or WhatsApp at +91 9724617640.",
  },
  {
    path: "/wholesale",
    title: "Wholesale & Bulk Kite Orders — Khambhati Kites",
    description: "Tiered wholesale discounts for kite clubs, retail stores, and corporate Uttarayan events.",
  },
  {
    path: "/bulk-order",
    title: "Bulk Kite Orders & Corporate Event Supply — Khambhati Kites",
    description: "Order bulk kites, customized corporate branding kites, and tournament manja spools directly from Gujarat with pan-India transport.",
  },
  {
    path: "/festival-collections",
    title: "Makar Sankranti & Uttarayan Festival Kits — Khambhati Kites",
    description: "Ready-to-fly complete kite packages with firki and sharpened cotton manja.",
  },
  {
    path: "/order-tracking",
    title: "Track Your Order — Khambhati Kites",
    description: "Check live delivery status for your Khambhati Kites package.",
  },
  {
    path: "/kite-guide",
    title: "Kite & Manja Guide — Khambhati Kites",
    description: "Learn how to choose between 6, 9, 12 cord manja and Addhi vs Pauni kites.",
  },
  {
    path: "/privacy-policy",
    title: "Privacy Policy — Khambhati Kites",
    description: "How Khambhati Kites protects your privacy and personal information.",
  },
  {
    path: "/terms-conditions",
    title: "Terms & Conditions — Khambhati Kites",
    description: "Terms and conditions for purchasing from Khambhati Kites.",
  },
  {
    path: "/shipping-policy",
    title: "Shipping & Damage-Proof Packaging Policy — Khambhati Kites",
    description: "Free shipping over ₹499 across India with rigid hardboard kite carton packaging.",
  },
  {
    path: "/returns-refund-policy",
    title: "Returns & Refund Policy — Khambhati Kites",
    description: "Our policy on returns, refunds, and damaged transit replacements.",
  },
];

async function main() {
  console.log("\n--- Khambhati Kites Static Prerender ---\n");

  const templatePath = path.join(DIST, "index.html");
  if (!fs.existsSync(templatePath)) {
    console.error("ERROR: dist/index.html not found. Run `vite build` first.");
    process.exit(1);
  }
  const template = fs.readFileSync(templatePath, "utf8");

  console.log("Static pages:");
  for (const route of STATIC_ROUTES) {
    const html = injectMeta(template, {
      title: route.title,
      description: route.description,
      canonical: `${SITE_URL}${route.path}`,
    });
    writeRoute(route.path, html);
  }

  console.log("\n--- Prerender complete ---\n");
}

main().catch((err) => {
  console.error("Fatal prerender error:", err);
  process.exit(1);
});
