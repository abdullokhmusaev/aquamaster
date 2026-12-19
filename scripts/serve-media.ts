/**
 * Local stand-in for nginx while developing: serves `static/optimized/` with HTTP Range support
 * (needed for video seeking) and CORS.
 *
 *   pnpm media:serve            → http://localhost:4100/…
 *   # .env: NEXT_PUBLIC_MEDIA_BASE_URL="http://localhost:4100"
 *
 * Production: nginx serves the same folder instead (docs/deploy.md → "Media").
 */
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";

const ROOT = path.resolve(process.env.MEDIA_DIR ?? "static/optimized");
const PORT = Number(process.env.MEDIA_PORT ?? 4100);
const TYPES: Record<string, string> = { ".mp4": "video/mp4", ".jpg": "image/jpeg", ".webp": "image/webp" };

createServer((req, res) => {
  void (async () => {
    const url = new URL(req.url ?? "/", "http://localhost");
    const file = path.join(ROOT, decodeURIComponent(url.pathname));
    if (!file.startsWith(ROOT + path.sep)) return void res.writeHead(403).end();
    try {
      const { size } = await stat(file);
      const headers: Record<string, string | number> = {
        "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream",
        "Accept-Ranges": "bytes",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-cache",
      };
      const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
      if (range) {
        const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
        const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
        if (start > end || start >= size) return void res.writeHead(416, { "Content-Range": `bytes */${size}` }).end();
        res.writeHead(206, { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": end - start + 1 });
        createReadStream(file, { start, end }).pipe(res);
      } else {
        res.writeHead(200, { ...headers, "Content-Length": size });
        createReadStream(file).pipe(res);
      }
    } catch {
      res.writeHead(404).end("not found");
    }
  })();
}).listen(PORT, () => console.log(`media → http://localhost:${PORT}  (serving ${path.relative(process.cwd(), ROOT)}/)`));
