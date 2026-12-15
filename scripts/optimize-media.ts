/**
 * Optimize owner photos for the web (decision A8).
 *
 *   1. Put originals in `media-src/` (gitignored), e.g. media-src/gallery/tank-01-before.jpg
 *   2. pnpm media:optimize
 *   3. Commit `public/media/**` and `src/content/media.generated.json`
 *   4. Reference images in content by key: image("gallery/tank-01-before", { uz: "…", ru: "…" })
 *
 * Output: WebP, long edge ≤ 2000 px, quality 80, EXIF rotation applied, metadata stripped,
 * plus a tiny blur placeholder. Videos are not processed here: encode the hero loop yourself
 * (720p H.264 MP4 ≤ 3 MB, muted) and place it in public/media/ directly.
 */
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

const SRC = "media-src";
const OUT = "public/media";
const MANIFEST = "src/content/media.generated.json";
const EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff"]);

interface Entry {
  src: string;
  width: number;
  height: number;
  blurDataURL: string;
}

async function* walk(dir: string): AsyncGenerator<string> {
  for (const d of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) yield* walk(p);
    else if (EXT.has(path.extname(d.name).toLowerCase())) yield p;
  }
}

const manifest: Record<string, Entry> = {};
let count = 0;
try {
  for await (const file of walk(SRC)) {
    const key = path.relative(SRC, file).replace(/\\/g, "/").replace(/\.[^.]+$/, "").toLowerCase();
    const outFile = path.join(OUT, `${key}.webp`);
    await mkdir(path.dirname(outFile), { recursive: true });

    const info = await sharp(file)
      .rotate()
      .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(outFile);
    const blur = await sharp(file).rotate().resize(16, 16, { fit: "inside" }).webp({ quality: 40 }).toBuffer();

    manifest[key] = {
      src: `/media/${key}.webp`,
      width: info.width,
      height: info.height,
      blurDataURL: `data:image/webp;base64,${blur.toString("base64")}`,
    };
    count++;
    console.log(`✓ ${key}  ${info.width}×${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
  }
} catch (err) {
  if ((err as NodeJS.ErrnoException).code === "ENOENT") {
    console.error(`✗ No ${SRC}/ folder. Create it and put original photos inside.`);
    process.exit(1);
  }
  throw err;
}

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(MANIFEST, `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`\n${count} image(s) → ${OUT}/, manifest → ${MANIFEST}`);
