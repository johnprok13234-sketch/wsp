// Simple static file server — no dependencies, Node.js 18+
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.resolve(__dirname, "public");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".txt": "text/plain; charset=utf-8",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function sendFile(res, filePath, statusCode = 200) {
  const ext = path.extname(filePath).toLowerCase();
  const type = MIME_TYPES[ext] || "application/octet-stream";
  res.writeHead(statusCode, { "Content-Type": type });
  fs.createReadStream(filePath).pipe(res);
}

function sendNotFound(res) {
  const notFoundPage = path.join(PUBLIC_DIR, "404.html");
  if (fs.existsSync(notFoundPage)) return sendFile(res, notFoundPage, 404);
  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("404 Not Found");
}

// Resolve a URL path to a file on disk, or null if not found.
// Tries: exact file, folder/index.html, then "clean URL" (/about -> about.html)
function resolveFile(urlPath) {
  const candidates = [
    urlPath,
    path.join(urlPath, "index.html"),
    urlPath + ".html",
  ];
  for (const candidate of candidates) {
    const fullPath = path.join(PUBLIC_DIR, candidate);
    // Block path traversal (e.g. /../server.js)
    if (!fullPath.startsWith(PUBLIC_DIR + path.sep) && fullPath !== PUBLIC_DIR) continue;
    try {
      if (fs.statSync(fullPath).isFile()) return fullPath;
    } catch {
      // not found, try next candidate
    }
  }
  return null;
}

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8", Allow: "GET, HEAD" });
    return res.end("405 Method Not Allowed");
  }

  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("400 Bad Request");
  }

  const filePath = resolveFile(urlPath);
  console.log(`${new Date().toISOString()} ${req.method} ${urlPath} -> ${filePath ? 200 : 404}`);

  if (!filePath) return sendNotFound(res);
  sendFile(res, filePath);
});

server.listen(PORT, () => {
  console.log(`Serving ${PUBLIC_DIR} at http://localhost:${PORT}`);
});
