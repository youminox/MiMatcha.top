#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for MiMatcha.top
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project. Refuses any API call once 20 images exist.
 * 3. Calls Supabase Edge Function `mimatcha-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
 * 4. Compresses via `sharp` to strictly < 100 KB (< 102,400 bytes) at 840x560 and logs unique specs in data/used-image-prompts.json.
 *
 * Usage:
 *   node scripts/generate-image.mjs --slug <slug>
 *   node scripts/generate-image.mjs --all-required
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/mimatcha-images";
const TOKEN = process.env.MIMATCHA_IMG_TOKEN || "mimatcha-img-2026";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm three-quarter elevated tea-bar perspective capturing vibrant jade microfoam inside a dark ceramic chawan",
  "50mm eye-level macro shot focusing on fine ceremonial matcha powder cascading through a stainless mesh furui sifter",
  "85mm shallow depth-of-field close-up highlighting handcrafted bamboo chasen tines resting on a ceramic kusenaoshi stand",
  "45-degree editorial tabletop composition showing matte tea tin, bamboo chashaku scoop, and steaming matcha bowl",
  "wide horizontal sunlit wooden counter framing an iced matcha latte with crisp milk-to-jade layers",
  "clean side-profile natural studio shot showcasing a matte black gooseneck kettle pouring water at 75 C into a spouted katakuchi bowl",
  "tight editorial still life on textured travertine stone featuring an electric microfoam frother next to a glass double-wall cup",
  "overhead 60-degree flat-lay on hinoki cypress wood arranging a complete 7-piece Japanese matcha ceremony kit",
  "dynamic low three-quarter angle highlighting a digital 0.1g precision barista scale weighing 2 grams of ceremonial powder",
  "warm morning window framing of two different matcha grades side by side contrasting emerald ceremonial and culinary hues",
];

const LIGHTINGS = [
  "soft morning Kyoto sunlight streaming through shoji-like sheer linen curtains",
  "warm late-afternoon golden sunbeams glazing stoneware ceramic textures and rising steam",
  "bright overcast natural skylight delivering true-to-life emerald green powder colors without glare",
  "crisp directional side light inside a minimalist Scandinavian-Japanese tea studio",
  "gentle backlit morning glow illuminating layered iced matcha and condensation droplets on borosilicate glass",
  "diffused neutral daylight across pale oak wood highlighting fine bamboo grain and ceramic speckles",
  "soft warm amber café ambient light balanced with clean natural window fill",
];

const SETTINGS = [
  "minimalist pale hinoki wood tea counter with subtle linen runner and ceramic tray",
  "sunlit stone kitchen island in a modern Spanish apartment with muted beige plaster wall",
  "traditional tatami-inspired low dark walnut table overlooking a soft blurred garden",
  "clean slate-gray specialty café tasting bar with matte ceramic cups and precision tools",
  "bright Scandinavian marble countertop beside a glass carafe of filtered water",
  "warm travertine stone bench in a quiet sunlit home morning corner",
  "handcrafted weathered cedar tray resting on warm sand-colored linen fabric",
  "contemporary matte-concrete barista station with warm oak shelving in soft bokeh",
  "rustic dark charcoal ceramic coaster set on light oak dining table",
  "serene sunlit ceramic workshop table with natural clay textures",
];

const PALETTES = [
  "vibrant Uji jade green, matte charcoal stoneware, warm golden bamboo, pale washi cream",
  "deep emerald microfoam, speckled ivory ceramic glaze, brushed stainless steel, natural oak",
  "luminous spring matcha green, oat-milk ivory, clear borosilicate glass, subtle terracotta accent",
  "matte obsidian gooseneck kettle, vivid chlorophyll green powder, warm walnut wood, soft daylight",
  "earthy cobalt-glazed chawan, golden-tan madake bamboo, cream travertine, bright emerald tea",
  "soft sage linen, deep forest matcha froth, sleek anodized aluminum frother, crisp white stone",
  "warm ochre stoneware, rich emerald tea swirl, dark bronze tea caddy, sunlit cream wall",
  "minimalist matte white ceramic, bright imperial green powder mound, natural bamboo scoop, charcoal slate",
];

function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function countExistingImages() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

async function compressUnderLimit(inputBuf, outPath) {
  let quality = 80;
  let width = 840;
  let height = 560;
  let buf = await sharp(inputBuf)
    .resize(width, height, { fit: "cover", position: "center" })
    .webp({ quality, effort: 6 })
    .toBuffer();

  while (buf.length >= MAX_BYTES && quality > 38) {
    quality -= 6;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  if (buf.length >= MAX_BYTES) {
    width = 760;
    height = 506;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality: 52, effort: 6 })
      .toBuffer();
  }

  fs.writeFileSync(outPath, buf);
  return { bytes: buf.length, width, height, quality };
}

async function generateOne(item, idx, usedList) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath)) {
    const sz = fs.statSync(outPath).size;
    if (sz > 0 && sz < MAX_BYTES) {
      console.log(`[SKIP] ${item.slug}.webp already exists (${(sz / 1024).toFixed(1)} KB)`);
      return;
    }
  }

  const existingCount = countExistingImages();
  if (existingCount >= MAX_TOTAL_IMAGES) {
    throw new Error(
      `HARD CAP REACHED: ${existingCount}/${MAX_TOTAL_IMAGES} images already exist. Refusing API call.`
    );
  }

  if (item.type !== "transactional" || item.requiresImage !== true) {
    throw new Error(`REFUSED: ${item.slug} is not transactional with requiresImage=true.`);
  }

  const angle = CAMERA_ANGLES[idx % CAMERA_ANGLES.length];
  const lighting = LIGHTINGS[(idx * 3 + 1) % LIGHTINGS.length];
  const setting = SETTINGS[(idx * 7 + 2) % SETTINGS.length];
  const palette = PALETTES[(idx * 5 + 3) % PALETTES.length];

  const prompt = `${item.uniqueVisualBrief}. Camera angle: ${angle}. Setting: ${setting}. Lighting: ${lighting}. Color palette: ${palette}. Photorealistic DSLR editorial photography, zero text, zero logos, zero watermarks.`;

  console.log(`[GEN ${existingCount + 1}/${MAX_TOTAL_IMAGES}] ${item.slug}...`);
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-mimatcha-token": TOKEN,
    },
    body: JSON.stringify({
      slug: item.slug,
      prompt,
      size: "landscape",
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.b64_json) {
    throw new Error(`API error for ${item.slug}: ${JSON.stringify(data)}`);
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");
  const meta = await compressUnderLimit(rawBuf, outPath);
  if (meta.bytes >= MAX_BYTES) {
    throw new Error(`Compressed image ${item.slug}.webp still >= 100 KB (${meta.bytes} B)`);
  }

  const record = {
    slug: item.slug,
    subject: item.uniqueVisualBrief,
    cameraAngle: angle,
    setting,
    lighting,
    palette,
    model: "gpt-image-2.5-flare",
    quality: "low",
    width: meta.width,
    height: meta.height,
    bytes: meta.bytes,
    createdAt: new Date().toISOString(),
  };

  const existingIdx = usedList.findIndex((x) => x.slug === item.slug);
  if (existingIdx >= 0) usedList[existingIdx] = record;
  else usedList.push(record);
  saveUsedPrompts(usedList);

  console.log(
    `[OK] ${item.slug}.webp saved (${(meta.bytes / 1024).toFixed(1)} KB, ${meta.width}x${meta.height}, q=${meta.quality})`
  );
}

async function main() {
  const args = process.argv.slice(2);
  const allRequired = args.includes("--all-required");
  const slugIdx = args.indexOf("--slug");
  const targetSlug = slugIdx >= 0 ? args[slugIdx + 1] : null;

  if (!allRequired && !targetSlug) {
    console.error("Usage: node scripts/generate-image.mjs --slug <slug> | --all-required");
    process.exit(1);
  }

  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const requiredItems = plan.filter((p) => p.type === "transactional" && p.requiresImage === true);
  if (requiredItems.length > MAX_TOTAL_IMAGES) {
    throw new Error(`Plan has ${requiredItems.length} requiresImage items (> ${MAX_TOTAL_IMAGES})`);
  }

  const usedList = loadUsedPrompts();

  if (targetSlug) {
    const idx = requiredItems.findIndex((p) => p.slug === targetSlug);
    if (idx < 0) {
      throw new Error(`Slug "${targetSlug}" not found among requiresImage=true transactional items.`);
    }
    await generateOne(requiredItems[idx], idx, usedList);
    return;
  }

  for (let i = 0; i < requiredItems.length; i++) {
    await generateOne(requiredItems[i], i, usedList);
  }

  console.log(`DONE: ${countExistingImages()}/${MAX_TOTAL_IMAGES} WebP images ready (< 100 KB).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
