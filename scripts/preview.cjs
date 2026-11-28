"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const port = Number(process.argv[2] || 4173);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid preview port");

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg"
};

const server = http.createServer((request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  } catch (error) {
    console.error("Invalid request URL:", error.message);
    response.writeHead(400).end("Invalid request URL");
    return;
  }
  const segments = pathname.split("/").filter(Boolean);
  const target = path.resolve(root, "." + pathname, pathname.endsWith("/") ? "index.html" : "");
  if (segments.some(segment => segment.startsWith(".")) ||
      !target.startsWith(root + path.sep)) {
    response.writeHead(403).end("Forbidden");
    return;
  }
  fs.stat(target, (error, stat) => {
    if (error || !stat.isFile()) {
      if (error && error.code !== "ENOENT") console.error("Preview read error:", error);
      response.writeHead(error && error.code !== "ENOENT" ? 500 : 404).end("File unavailable");
      return;
    }
    let start = 0;
    let end = stat.size - 1;
    const range = request.headers.range;
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (match && (match[1] || match[2])) {
        start = match[1] ? Number(match[1]) : Math.max(0, stat.size - Number(match[2]));
        end = match[1] && match[2] ? Math.min(Number(match[2]), end) : end;
      }
      if (!match || (!match[1] && !match[2]) || start > end || start >= stat.size) {
        response.writeHead(416, { "Content-Range": `bytes */${stat.size}` }).end("Invalid range");
        return;
      }
    }
    const headers = {
      "Content-Type": types[path.extname(target)] || "application/octet-stream",
      "Content-Length": end - start + 1,
      "Accept-Ranges": "bytes",
      "Cache-Control": "no-store"
    };
    if (range) headers["Content-Range"] = `bytes ${start}-${end}/${stat.size}`;
    response.writeHead(range ? 206 : 200, headers);
    if (request.method === "HEAD") response.end();
    else {
      const stream = fs.createReadStream(target, { start, end });
      stream.on("error", error => {
        console.error("Preview stream error:", error);
        response.destroy(error);
      });
      stream.pipe(response);
    }
  });
});

server.on("error", error => {
  console.error("Preview server failed:", error);
  process.exitCode = 1;
});
server.listen(port, "127.0.0.1", () => {
  console.log(`Wren preview: http://127.0.0.1:${port}/`);
});
