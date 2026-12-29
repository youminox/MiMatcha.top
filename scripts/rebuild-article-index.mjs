#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");

const files = fs.existsSync(ARTICLES_DIR)
  ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort()
  : [];

const index = [];
for (const file of files) {
  const art = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8"));
  index.push({
    slug: art.slug,
    type: art.type,
    transactionalSubtype: art.transactionalSubtype ?? null,
    cluster: art.cluster,
    title: art.title,
    metaDescription: art.metaDescription,
    primaryKeyword: art.primaryKeyword,
    wordCount: art.wordCount || 0,
    requiresImage: Boolean(art.requiresImage && art.image),
    image: art.requiresImage ? art.image : null,
    imageWidth: art.requiresImage && art.image ? art.imageWidth || 840 : null,
    imageHeight: art.requiresImage && art.image ? art.imageHeight || 560 : null,
    imageAlt: art.requiresImage && art.image ? art.imageAlt || art.title : null,
    readTime: art.readTime || `${Math.max(4, Math.ceil((art.wordCount || 1100) / 210))} min de lectura`,
    seoStatus: art.seoStatus || "indexed",
    releaseAt: art.releaseAt || art.publishedAt || "2026-12-29",
    publishedAt: art.publishedAt || art.releaseAt || "2026-12-29",
    updatedAt: art.updatedAt || art.releaseAt || "2026-12-29",
  });
}

fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2) + "\n", "utf8");
console.log(`Rebuilt data/article-index.json with ${index.length} entries.`);
