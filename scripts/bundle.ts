/**
 * Build a self-contained release for the VPS: three independent processes + migrations.
 *
 *   pnpm bundle
 *   → dist/
 *       web/       Next.js standalone server   node --env-file=.env web/server.js
 *       api/       api.aquamaster.uz           node --env-file=.env api/index.mjs
 *       bot/       Telegram bot (webhook)      node --env-file=.env bot/index.mjs
 *       migrate/   SQL migrations              node --env-file=.env migrate/index.mjs
 *       .env.example, VERSION
 *   → release/aquamaster-<git sha>.tgz          (scp/rsync this to the VPS)
 *
 * No `npm install` on the VPS: every dependency is inside the bundle. Platform-neutral: the web
 * image optimizer uses sharp's WebAssembly build, so a bundle built on macOS runs on Linux.
 *
 * NEXT_PUBLIC_* values are inlined into the website at build time. `next build` reads them from
 * `.env.production` (preferred) or `.env` — put the PRODUCTION values there before bundling.
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { build } from "esbuild";

const ROOT = process.cwd();
const DIST = path.join(ROOT, "dist");
const RELEASE = path.join(ROOT, "release");

function run(cmd: string, args: string[], opts: { cwd?: string; env?: Record<string, string> } = {}) {
  execFileSync(cmd, args, { stdio: "inherit", cwd: opts.cwd ?? ROOT, env: { ...process.env, ...opts.env } });
}
const step = (msg: string) => console.log(`\n▶ ${msg}`);

const sha = (() => {
  try {
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();
  } catch {
    return "nogit";
  }
})();

// ── 0. clean ────────────────────────────────────────────────────────────────
await rm(DIST, { recursive: true, force: true });
await mkdir(DIST, { recursive: true });
if (!existsSync(path.join(ROOT, ".env.production"))) {
  console.warn("⚠ No .env.production — the website is built with NEXT_PUBLIC_* values from .env (dev values?)");
}

// ── 1. web: Next.js standalone ──────────────────────────────────────────────
step("web: next build (standalone)");
run("pnpm", ["exec", "next", "build"], { env: { NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1" } });
const WEB = path.join(DIST, "web");
await cp(path.join(ROOT, ".next/standalone"), WEB, { recursive: true, verbatimSymlinks: true });
await cp(path.join(ROOT, ".next/static"), path.join(WEB, ".next/static"), { recursive: true });
await cp(path.join(ROOT, "public"), path.join(WEB, "public"), { recursive: true });
// .env files must not ship inside the bundle (the VPS has its own .env next to dist/).
for (const f of await readdir(WEB)) if (f.startsWith(".env")) await rm(path.join(WEB, f));

// ── 2. web: platform-neutral sharp (WebAssembly) ────────────────────────────
step("web: sharp → WebAssembly build (runs on any OS/CPU)");
const sharpVersion = (JSON.parse(await readFile(path.join(ROOT, "node_modules/sharp/package.json"), "utf8")) as { version: string })
  .version;
const pnpmStore = path.join(WEB, "node_modules/.pnpm");
for (const dir of existsSync(pnpmStore) ? await readdir(pnpmStore) : []) {
  // Drop native binaries built for THIS machine (e.g. darwin-arm64); keep the JS part of sharp.
  if (/^@img\+sharp-(?!wasm32)/.test(dir)) await rm(path.join(pnpmStore, dir), { recursive: true, force: true });
}
const tmp = await mkdtemp(path.join(tmpdir(), "aquamaster-sharp-"));
run("npm", ["install", "--prefix", tmp, "--no-save", "--no-package-lock", "--no-audit", "--no-fund", "--cpu=wasm32", `@img/sharp-wasm32@${sharpVersion}`]);
for (const scope of ["@img", "@emnapi"]) {
  const src = path.join(tmp, "node_modules", scope);
  if (existsSync(src)) await cp(src, path.join(WEB, "node_modules", scope), { recursive: true });
}
await rm(tmp, { recursive: true, force: true });

// ── 3. api / bot / migrate: one ESM file each, all deps inlined ─────────────
const entries = {
  api: "src/server/api/main.ts",
  bot: "src/server/bot/main.ts",
  migrate: "src/server/db/migrate.ts",
} as const;
for (const [name, entry] of Object.entries(entries)) {
  step(`${name}: esbuild ${entry}`);
  await build({
    entryPoints: [entry],
    outfile: path.join(DIST, name, "index.mjs"),
    bundle: true,
    platform: "node",
    format: "esm",
    target: "node22",
    sourcemap: "linked", // readable stack traces with `node --enable-source-maps`
    legalComments: "none",
    logLevel: "warning",
    // Some dependencies are CommonJS and call require(): give ESM output a real `require`.
    banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);' },
  });
}
await cp(path.join(ROOT, "drizzle"), path.join(DIST, "migrate/drizzle"), { recursive: true });

// ── 4. metadata + tarball ───────────────────────────────────────────────────
await cp(path.join(ROOT, ".env.example"), path.join(DIST, ".env.example"));
await writeFile(path.join(DIST, "VERSION"), `${sha} ${new Date().toISOString()}\n`);
await mkdir(RELEASE, { recursive: true });
const tarball = path.join(RELEASE, `aquamaster-${sha}.tgz`);
step(`tar → ${path.relative(ROOT, tarball)}`);
run("tar", ["-czf", tarball, "-C", DIST, "."], { env: { COPYFILE_DISABLE: "1" } });

console.log(`
✓ Bundle ready: ${path.relative(ROOT, tarball)}
  scp ${path.relative(ROOT, tarball)} user@vps:/opt/aquamaster/releases/
  (see docs/deploy.md)`);
