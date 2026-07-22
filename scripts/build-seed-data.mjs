// Parses scraped/json/*.json (firecrawl markdown+rawHtml) into prisma/seed-data.json
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const jsonDir = path.join(__dirname, "scraped", "json");
const outPath = path.join(__dirname, "..", "prisma", "seed-data.json");

function slugify(s) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function titleCase(slug) {
  return slug
    .split("-")
    .map((w) => (w.length ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");
}

const files = fs
  .readdirSync(jsonDir)
  .filter((f) => f.endsWith(".json"))
  .sort();

const categories = [];
let categorySort = 0;
const globalSlugCounts = {};

function uniqueSlug(slug) {
  const n = (globalSlugCounts[slug] = (globalSlugCounts[slug] || 0) + 1);
  return n === 1 ? slug : `${slug}-${n}`;
}

for (const file of files) {
  const data = JSON.parse(fs.readFileSync(path.join(jsonDir, file), "utf-8"));
  const { markdown, rawHtml } = data;

  const catSlug = file.replace(/\.json$/, "");
  const headingMatch = markdown.match(/^#\s+(.+)$/m);
  const catName = headingMatch ? headingMatch[1].trim() : titleCase(catSlug);

  // Ordered unique product anchor slugs from rawHtml: <a id="slug" class="namePlace"
  const anchorRe = /<a id="([a-z0-9-]+)" class="namePlace/g;
  const anchorSlugs = [];
  let m;
  while ((m = anchorRe.exec(rawHtml))) {
    anchorSlugs.push(m[1]);
  }

  // For each anchor slug (in order, duplicates allowed), find its title (h2) + first real image src.
  const items = [];
  const seenCounts = {};
  for (const slug of anchorSlugs) {
    const occurrence = (seenCounts[slug] = (seenCounts[slug] || 0) + 1);
    const marker = `id="${slug}"><div class="styk`;
    let searchFrom = 0;
    let idx = -1;
    for (let n = 0; n < occurrence; n++) {
      idx = rawHtml.indexOf(marker, searchFrom);
      if (idx === -1) break;
      searchFrom = idx + marker.length;
    }
    if (idx === -1) {
      searchFrom = 0;
      for (let n = 0; n < occurrence; n++) {
        idx = rawHtml.indexOf(`id="${slug}"`, searchFrom);
        if (idx === -1) break;
        searchFrom = idx + slug.length;
      }
    }
    if (idx === -1) continue;
    const chunk = rawHtml.slice(idx, idx + 1500);
    const h2 = chunk.match(/<h2[^>]*>\s*([^<]+?)\s*<\/h2>/);
    const img = chunk.match(/<img[^>]*\bsrc="(https:\/\/[^"]+?-500x500\.jpg)"/) ||
      chunk.match(/<img[^>]*\bsrc="(https:\/\/[^"]+?\.(?:jpg|jpeg|png))"/);
    items.push({
      slug,
      name: h2 ? h2[1].trim() : titleCase(slug),
      image: img ? img[1] : "",
    });
  }

  // Prices in document order: "Approx. Price: Rs 35 / Meter" or "Product Price :Get Latest Price"
  const priceRe = /Approx\.\s*Price:\s*Rs\s*([\d,]+(?:\.\d+)?)\s*\/\s*([A-Za-z]+?)(?=Get Latest Price)|Product Price\s*:Get Latest Price/g;
  const prices = [];
  let pm;
  while ((pm = priceRe.exec(markdown))) {
    if (pm[1]) prices.push({ price: parseFloat(pm[1].replace(/,/g, "")), unit: pm[2] });
    else prices.push({ price: null, unit: "piece" });
  }

  // Description blocks split by the "Yes! I am Interested" delimiter, in order.
  const blocks = markdown.split(/Yes! I am Interested/);
  const descriptions = blocks.slice(0, -1).map((block) => {
    // Take the last paragraph before "Request" that isn't part of a table/list.
    const beforeRequest = block.split(/\n\nRequest\n/)[0];
    const lines = beforeRequest
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .filter((l) => !l.startsWith("|") && !l.startsWith("Approx.") && !l.startsWith("Product Price") && l !== "Product Brochure" && l !== "**Product Details:**");
    // Drop leading "Features:" bullet headers, keep prose + bullets as description.
    return lines.join("\n").trim();
  });

  const products = items.map((item, i) => ({
    slug: uniqueSlug(item.slug),
    name: item.name,
    image: item.image,
    price: prices[i]?.price ?? null,
    priceUnit: (prices[i]?.unit || "piece").toLowerCase(),
    description: descriptions[i] || "",
  }));

  if (products.length === 0) continue;

  categories.push({
    name: catName,
    slug: catSlug,
    sortOrder: categorySort++,
    products,
  });
}

fs.writeFileSync(outPath, JSON.stringify({ categories }, null, 2));
const totalProducts = categories.reduce((n, c) => n + c.products.length, 0);
console.log(`Wrote ${categories.length} categories, ${totalProducts} products to ${outPath}`);
