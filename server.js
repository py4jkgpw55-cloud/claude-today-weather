// [server.js] 내 PC에서 켜는 서버. 켜는 법: 이 폴더에서  node server.js  → 주소: http://localhost:3000
// 추가 설치 없이 Node 기본 기능만 씀. 하는 일 두 가지:
//   1) 화면 파일(index.html, src/ 안의 파일)을 보여 줌
//   2) /api/outfit-tips 요청을 api/outfit-tips.js 에 넘겨서 Gemini에 물어봄
// .env의 키와 모델은 이 서버만 읽음. 화면이나 다른 사람에게는 안 보임.

const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const HOST = "127.0.0.1";                      // 내 PC에서만 열리게 함 (같은 와이파이의 다른 기기는 못 들어옴)
const PORT = Number(process.env.PORT) || 3000;

// ---- .env 읽기 (값은 화면에 찍지 않음) ----
function loadEnv() {
  let text = "";
  try { text = fs.readFileSync(path.join(ROOT, ".env"), "utf8"); } catch (e) { return false; }
  for (const line of text.replace(/^﻿/, "").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!m || m[1].startsWith("#")) continue;
    if (process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return true;
}
const hasEnvFile = loadEnv();
const handler = require("./api/outfit-tips.js");   // Vercel에서도 같은 파일을 씀

// ---- 화면 파일 보여 주기: 허용한 것만 (.env, api/, server.js 등은 요청해도 안 보여 줌) ----
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon"
};
function serveStatic(req, res, urlPath) {
  let rel;
  try { rel = decodeURIComponent(urlPath); } catch (e) { return notFound(res); }
  if (rel === "/") rel = "/index.html";
  const allowed = rel === "/index.html" || rel.startsWith("/src/");
  const abs = path.normalize(path.join(ROOT, rel));
  const inside = abs.startsWith(path.join(ROOT, path.sep));
  const hidden = rel.split("/").some(seg => seg.startsWith("."));   // .env, .git 같은 점 파일은 막음
  if (!allowed || !inside || hidden || !TYPES[path.extname(abs)]) return notFound(res);
  fs.readFile(abs, (err, data) => {
    if (err) return notFound(res);
    res.writeHead(200, { "Content-Type": TYPES[path.extname(abs)], "X-Content-Type-Options": "nosniff", "Cache-Control": "no-cache" });
    res.end(data);
  });
}
function notFound(res) { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }); res.end("없는 주소예요."); }

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];
  if (urlPath === "/api/outfit-tips") {
    let raw = "", tooBig = false;
    req.on("data", c => { raw += c; if (raw.length > 10000) { tooBig = true; req.destroy(); } });
    req.on("end", () => {
      if (tooBig) return;
      try { req.body = raw ? JSON.parse(raw) : {}; } catch (e) { req.body = {}; }
      Promise.resolve(handler(req, res)).catch(() => {
        if (!res.headersSent) { res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" }); }
        res.end(JSON.stringify({ error: "서버 안에서 예상 못한 오류가 났어요." }));
      });
    });
    return;
  }
  if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405); return res.end(); }
  serveStatic(req, res, urlPath);
});

server.on("error", e => {
  if (e.code === "EADDRINUSE") console.error("포트 " + PORT + "번을 이미 다른 프로그램이 쓰고 있어요. 예전에 켠 서버가 있으면 끄거나, 다른 번호로 켜 보세요:  PORT=3001 node server.js");
  else console.error("서버를 켜지 못했어요:", e.message);
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  console.log("서버가 켜졌어요.  브라우저에서 열 주소:  http://localhost:" + PORT);
  console.log(".env 파일: " + (hasEnvFile ? "읽었어요" : "없어요") + " / GEMINI_API_KEY: " + (process.env.GEMINI_API_KEY ? "있음" : "비어 있음") + " / GEMINI_MODEL: " + (process.env.GEMINI_MODEL ? "있음" : "비어 있음"));
  console.log("끄려면 이 창에서 Ctrl + C 를 눌러요.");
});
