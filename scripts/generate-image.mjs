#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for MiLaser.top
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project. Refuses any API call once 20 images exist.
 * 3. Calls Supabase Edge Function `milaser-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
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
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/milaser-images";
const TOKEN = process.env.MILASER_IMG_TOKEN || "milaser-img-2026";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm eye-level architectural jobsite framing showing crisp laser beam lines across raw concrete and drywall",
  "50mm three-quarter studio-natural perspective on an architect drafting table beside rolled blueprints",
  "85mm shallow depth-of-field close-up highlighting armored rubberized grip, optical emitter lens, and backlit digital screen",
  "45-degree elevated construction workbench framing displaying laser instrument, tripod mount, and hard carrying case",
  "wide horizontal renovation room perspective with vivid green 360-degree laser planes crossing tiled walls and ceiling",
  "low-angle outdoor survey framing looking along an aluminum construction tripod toward a modern concrete facade",
  "tight editorial still life on brushed steel and oak bench showcasing optical monocular rangefinder and field case",
  "overhead 60-degree flat-lay on clean slate workshop surface with laser meter, target plate, and magnetic bracket",
  "dynamic three-quarter side angle capturing rotary laser spinning turret head mounted on a telescopic floor-to-ceiling pole",
  "crisp morning jobsite framing of a contractor aligning wall studs with a glowing green self-leveling cross laser",
];

const LIGHTINGS = [
  "crisp natural morning daylight streaming through tall loft studio windows casting soft architectural shadows",
  "warm late-afternoon golden-hour sunbeams across raw concrete pillars and timber framing",
  "balanced overcast outdoor daylight allowing clear contrast on green laser diodes without blown highlights",
  "clean diffused interior architectural lighting highlighting matte polymer, anodized aluminum, and optical glass",
  "soft neutral workshop skylight emphasizing rubber bumper textures and precision millimeter markings",
  "bright Scandinavian interior renovation light with subtle warm cream plaster reflections",
  "controlled dusk outdoor twilight illuminating rotary laser beacon and receiver display naturally",
];

const SETTINGS = [
  "modern European apartment renovation interior with freshly framed drywall studs and plaster walls",
  "minimalist architect studio desk with rolled architectural floor plans, scale ruler, and natural oak wood",
  "open commercial construction site with exposed concrete columns and clean swept subfloor",
  "bright bathroom remodeling site with large-format porcelain tiles and brushed aluminum leveling rail",
  "sunny outdoor residential building facade and stone terrace under soft morning sky",
  "tidy precision engineering workshop bench in dark slate with anodized aluminum tools",
  "scenic pine woodland trail and survey clearing with subtle mountain terrain in bokeh",
  "unfinished residential kitchen installation with birch wood cabinetry and ceramic backsplash",
  "contemporary industrial loft space with steel beams, glass partitions, and warm concrete floor",
  "outdoor concrete foundation slab ready for grade leveling beside wooden formwork",
];

const PALETTES = [
  "cobalt blue tool body, rubberized charcoal black, vivid emerald green laser beam, warm cream plaster",
  "signal crimson red instrument housing, matte graphite black, brushed silver aluminum, warm architectural stone",
  "industrial safety yellow polymer, deep obsidian rubber armor, bright green diode glow, raw concrete gray",
  "anodized dark slate aluminum, subtle crimson laser target dot, natural oak wood, soft warm linen backdrop",
  "precision teal-blue chassis, charcoal matte grip, crisp white blueprint paper, clean silver tripod legs",
  "deep matte black monocular body, multi-coated optical lens reflections, forest olive bokeh, warm sandstone",
  "classic matte red and graphite housing, clear glass laser turret, bright lime-green projection line, pale concrete",
  "brushed aluminum telescopic pole, charcoal magnetic micro-adjust bracket, crimson accent clip, neutral drywall",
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

  const prompt = `${item.uniqueVisualBrief}. Camera angle: ${angle}. Setting: ${setting}. Lighting: ${lighting}. Color palette: ${palette}. Photorealistic DSLR editorial photography, zero text, zero brand logos, zero watermarks, authentic optical geometry.`;

  console.log(`[GEN ${existingCount + 1}/${MAX_TOTAL_IMAGES}] ${item.slug}...`);
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-milaser-token": TOKEN,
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
