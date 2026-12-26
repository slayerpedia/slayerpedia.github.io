// dist/ served as GitHub Pages serves it: /training-cave is training-cave.html, a missing file a 404. For anyone
// without Python; builder/dev.py does the same and reloads the open pages after a build.
//   node builder/serve.mjs [port]      (build first: node builder/build.mjs)
import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const SITE = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), "dist");
const TYPES = { ".html": "text/html; charset=utf-8", ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript",
  ".png": "image/png", ".webp": "image/webp",
  ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".xml": "application/xml" };
const port = +(process.argv[2] ?? 8750);
http.createServer((request, response) => {
  let page = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  if (page.endsWith("/")) page += "index.html";
  let file = path.join(SITE, page);
  if (!file.startsWith(SITE)) {
    response.writeHead(403).end();
    return;
  }
  if (!fs.existsSync(file) && fs.existsSync(file + ".html")) file += ".html";
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    response.writeHead(404, { "content-type": "text/plain" }).end("404");
    return;
  }
  response.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" });
  fs.createReadStream(file).pipe(response);
}).listen(port, "127.0.0.1", () => console.log(`http://127.0.0.1:${port}/`));
