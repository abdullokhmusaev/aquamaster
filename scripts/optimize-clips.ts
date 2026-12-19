/**
 * Web-optimize the owner's video clips (originals downloaded from the Telegram channel).
 *
 *   1. Originals live in `static/<topic>/post-NNN.mp4` (gitignored, never committed).
 *   2. pnpm media:clips          (needs `ffmpeg` + `ffprobe` on PATH)
 *   3. Output → `static/optimized/<topic>/post-NNN.{mp4,jpg}`
 *      Copy that folder to the web server and serve it with nginx (see docs/deploy.md → "Media").
 *   4. Commit `src/content/clips.generated.json` (sizes only, a few KB). Content references clips by
 *      key: clip("jizzakh-zomin-trip/post-031", { uz: "…", ru: "…" }).
 *
 * What it does
 *   - Vertical phone clips (720×1280)  → 540×960 H.264, CRF 27.
 *   - Telegram round videos (480×480)  → centre-cropped to a clean 336×336 SQUARE: removes the circle's
 *     black corners and the baked-in "TELEGRAM" watermark (both live in the outer ring).
 *   - 30 fps, AAC mono 64 kbps, `+faststart` (plays before it's fully downloaded).
 *   - A poster JPEG per clip (frame at ~1 s) that the page loads eagerly; the video itself is loaded
 *     only when the visitor opens it.
 *
 * Re-running skips clips whose output is newer than the source.
 */
import { execFile } from "node:child_process";
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);

const SRC = "static";
const OUT = "static/optimized";
const MANIFEST = "src/content/clips.generated.json";
/** Folders in `static/` that are not topics. */
const NOT_TOPICS = new Set(["optimized", "excluded", "poster-only"]);
/** Clips we must not publish (e.g. a third party's signage is visible). */
const SKIP = new Set(["post-020", "post-076", "post-077"]);
const CONCURRENCY = 3;

interface Entry {
  topic: string;
  /** Relative to the media base URL, e.g. "jizzakh-zomin-trip/post-031.mp4". */
  file: string;
  poster: string;
  width: number;
  height: number;
  posterWidth: number;
  posterHeight: number;
  duration: number;
  bytes: number;
}

async function probe(file: string) {
  const { stdout } = await run("ffprobe", [
    "-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=width,height:format=duration",
    "-of", "json", file,
  ]);
  const j = JSON.parse(stdout) as { streams: { width: number; height: number }[]; format: { duration: string } };
  const s = j.streams[0];
  if (!s) throw new Error(`no video stream in ${file}`);
  return { width: s.width, height: s.height, duration: Number(j.format.duration) };
}

async function isFresh(out: string, src: string) {
  try {
    return (await stat(out)).mtimeMs >= (await stat(src)).mtimeMs;
  } catch {
    return false;
  }
}

async function encode(src: string, topic: string, name: string): Promise<Entry> {
  const dir = path.join(OUT, topic);
  await mkdir(dir, { recursive: true });
  const mp4 = path.join(dir, `${name}.mp4`);
  const jpg = path.join(dir, `${name}.jpg`);
  const info = await probe(src);

  const round = info.width === info.height; // Telegram round video (circle inside a square)
  // 336 px square: the largest square that stays clear of the circle's edge and the watermark ring.
  const crop = Math.floor((Math.min(info.width, info.height) * 0.7) / 2) * 2;
  const offset = (info.width - crop) / 2;
  const vf = round
    ? `crop=${crop}:${crop}:${offset}:${offset},fps=30,format=yuv420p`
    : `scale=540:960:flags=lanczos,fps=30,format=yuv420p`;
  const outW = round ? crop : 540;
  const outH = round ? crop : 960;

  if (!(await isFresh(mp4, src))) {
    await run("ffmpeg", [
      "-v", "error", "-y", "-i", src,
      "-map", "0:v:0", "-map", "0:a:0?",
      "-vf", vf,
      "-c:v", "libx264", "-preset", "slow", "-crf", round ? "26" : "27",
      "-profile:v", "high", "-level", "4.0", "-maxrate", "1800k", "-bufsize", "3600k",
      "-c:a", "aac", "-b:a", "64k", "-ac", "1",
      "-movflags", "+faststart",
      mp4,
    ]);
  }
  if (!(await isFresh(jpg, src))) {
    const posterVf = round ? `crop=${crop}:${crop}:${offset}:${offset}` : "scale=360:640:flags=lanczos";
    await run("ffmpeg", [
      "-v", "error", "-y", "-ss", String(Math.min(1, info.duration / 3)), "-i", src,
      "-frames:v", "1", "-vf", posterVf, "-q:v", "5", jpg,
    ]);
  }
  const pw = round ? crop : 360;
  const ph = round ? crop : 640;
  return {
    topic,
    file: `${topic}/${name}.mp4`,
    poster: `${topic}/${name}.jpg`,
    width: outW,
    height: outH,
    posterWidth: pw,
    posterHeight: ph,
    duration: Math.round(info.duration),
    bytes: (await stat(mp4)).size,
  };
}

const jobs: { src: string; topic: string; name: string }[] = [];
for (const d of await readdir(SRC, { withFileTypes: true })) {
  if (!d.isDirectory() || NOT_TOPICS.has(d.name)) continue;
  for (const f of await readdir(path.join(SRC, d.name))) {
    if (!f.endsWith(".mp4")) continue;
    const name = f.slice(0, -4);
    if (SKIP.has(name)) continue;
    jobs.push({ src: path.join(SRC, d.name, f), topic: d.name, name });
  }
}
jobs.sort((a, b) => a.src.localeCompare(b.src));

const manifest: Record<string, Entry> = {};
let next = 0;
let done = 0;
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    for (;;) {
      const job = jobs[next++];
      if (!job) return;
      const e = await encode(job.src, job.topic, job.name);
      manifest[`${job.topic}/${job.name}`] = e;
      console.log(`✓ [${++done}/${jobs.length}] ${job.topic}/${job.name}  ${e.width}×${e.height}  ${e.duration}s  ${(e.bytes / 1024 / 1024).toFixed(2)} MB`);
    }
  }),
);

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(MANIFEST, `${JSON.stringify(sorted, null, 2)}\n`);
const total = Object.values(sorted).reduce((n, e) => n + e.bytes, 0);
console.log(`\n${jobs.length} clip(s), ${(total / 1024 / 1024).toFixed(1)} MB → ${OUT}/ · manifest → ${MANIFEST}`);
