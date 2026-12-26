/* npm start: shows the built site (out/) on this computer only. Needs Node, nothing to install. */
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";

const root = resolve(import.meta.dirname, "out"), port = Number(process.env.PORT) || 3210;
const TYPE = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".webmanifest": "application/manifest+json", ".json": "application/json" };

if (!existsSync(join(root, "index.html"))) {
  console.error("المجلد out/ غير موجود. نفّذ:\nnpm install && npm run build");
  process.exit(1);
}
createServer((req, res) => {
  let path;
  try {
    path = resolve(root, "." + decodeURIComponent(new URL(req.url, "http://x").pathname));
  } catch {
    return res.writeHead(400).end();
  }
  let code = 200;
  if (path !== root && !path.startsWith(root + sep)) return res.writeHead(403).end();
  if (existsSync(path) && statSync(path).isDirectory()) path = join(path, "index.html");
  if (!existsSync(path)) [path, code] = [join(root, "404.html"), 404];
  res.writeHead(code, { "Content-Type": TYPE[extname(path)] || "application/octet-stream" });
  createReadStream(path).pipe(res);
})
  .on("error", (e) => {
    console.error(e.code === "EADDRINUSE" ? `Laut مفتوح من قبل:\nhttp://localhost:${port}` : e.message);
    process.exit(1);
  })
  .listen(port, "127.0.0.1", () => console.log(`افتح Laut في Google Chrome:\nhttp://localhost:${port}\n(Ctrl+C للإيقاف)`));
