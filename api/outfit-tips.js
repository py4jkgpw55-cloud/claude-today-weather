// [api/outfit-tips.js] 「AI로 더 알아보기」 서버 코드
// 화면이 보낸 "기온 + 추천 옷 + 체질"로 Gemini에 구글 검색을 켜고 물어서, 세 줄 팁과 출처를 돌려줌.
// 내 PC에서는 server.js가, Vercel에서는 Vercel이 이 파일을 불러서 씀 (Node 기본 기능만 사용, 추가 설치 없음).
// 키(GEMINI_API_KEY)와 모델(GEMINI_MODEL)은 환경변수(.env)에서 서버만 읽음. 화면이나 응답에는 절대 안 나감.

// 화면에서 받아도 되는 값 (이 목록에 없으면 거절 → 이상한 글이 지시문에 끼어들 수 없음)
const OUTFITS = ["반팔 · 반바지", "반팔 · 얇은 셔츠", "긴팔 · 가디건", "니트 · 자켓", "코트 · 니트", "패딩 · 목도리", "극지방 탐사용 패딩"];
const BODIES = { cold: "추위를 잘 타는 체질", normal: "보통 체질", hot: "더위를 잘 타는 체질" };
const WHEN = { now: "오늘 지금", trip: "여행 가는 날의 하루 평균" };

const TIMEOUT_MS = 20000;
const LIMIT_COUNT = 10, LIMIT_MS = 60 * 1000;   // 한 곳에서 1분에 10번까지 (간단한 횟수 제한)
const hits = new Map();

function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < LIMIT_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 500) for (const [k, v] of hits) if (v.every(t => now - t >= LIMIT_MS)) hits.delete(k);
  return list.length > LIMIT_COUNT;
}

function sendJson(res, code, obj) {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(obj));
}
const fail = (res, code, error, detail) => sendJson(res, code, detail ? { error, detail } : { error });

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;          // Vercel·server.js가 이미 읽어 둔 경우
  if (typeof req.body === "string") return JSON.parse(req.body);
  let raw = "";
  for await (const chunk of req) { raw += chunk; if (raw.length > 10000) throw new Error("too big"); }
  return JSON.parse(raw || "{}");
}

// 응답 글에서 세 줄 팁을 뽑음 (번호·기호는 떼고, 줄마다 글 위치를 기억해 둠)
function splitTips(text) {
  const tips = [];
  for (const raw of text.split(/\n+/)) {
    const t = raw.replace(/^\s*(?:[-*•·]|\d+[.)])\s*/, "").replace(/\*\*/g, "").trim();
    if (t) tips.push(t);
  }
  return tips.slice(0, 3);
}

// 각 줄이 어떤 출처(번호)에 기대었는지: 문서가 알려 주는 groundingSupports의 글 조각과 줄을 맞춰 봄
function sourcesPerTip(tips, supports) {
  const norm = s => String(s || "").replace(/[\s*]+/g, "");
  return tips.map(line => {
    const set = new Set();
    for (const sp of supports || []) {
      const seg = norm(sp.segment && sp.segment.text);
      if (!seg) continue;
      const l = norm(line);
      if (l.includes(seg) || seg.includes(l)) (sp.groundingChunkIndices || []).forEach(i => set.add(i));
    }
    return [...set].sort((a, b) => a - b);
  });
}

module.exports = async function handler(req, res) {
  const key = process.env.GEMINI_API_KEY || "";
  const clean = s => (key ? String(s).split(key).join("***") : String(s));   // 혹시 응답에 키가 섞여도 가림

  if (req.method !== "POST") return fail(res, 405, "이 주소는 POST로만 쓸 수 있어요.");

  const ip = String((req.headers && req.headers["x-forwarded-for"]) || (req.socket && req.socket.remoteAddress) || "?").split(",")[0].trim();
  if (limited(ip)) return fail(res, 429, "너무 자주 눌렀어요. 1분쯤 뒤에 다시 눌러 주세요.");

  // 1) 서버 설정 확인
  const model = (process.env.GEMINI_MODEL || "").trim().replace(/^models\//, "");
  if (!key) return fail(res, 500, "서버에 GEMINI_API_KEY가 비어 있어요. .env 파일에 키를 넣고 서버를 다시 켜 주세요.");
  if (!model) return fail(res, 500, "서버에 GEMINI_MODEL이 비어 있어요. .env 파일에 모델 이름을 넣고 서버를 다시 켜 주세요.");
  if (!/^[A-Za-z0-9._-]+$/.test(model)) return fail(res, 500, "GEMINI_MODEL 이름에 쓸 수 없는 글자가 있어요. 영문, 숫자, 점, 하이픈만 쓸 수 있어요.");

  // 2) 화면에서 온 값 확인
  let body;
  try { body = await readBody(req); } catch (e) { return fail(res, 400, "보낸 내용을 읽지 못했어요."); }
  const temp = Number(body.temp);
  if (!Number.isFinite(temp) || temp < -90 || temp > 60) return fail(res, 400, "기온 값이 올바르지 않아요.");
  if (!OUTFITS.includes(body.outfit)) return fail(res, 400, "알 수 없는 옷차림이에요.");
  if (!Object.prototype.hasOwnProperty.call(BODIES, body.body)) return fail(res, 400, "알 수 없는 체질이에요.");
  if (!Object.prototype.hasOwnProperty.call(WHEN, body.when)) return fail(res, 400, "알 수 없는 날짜 종류예요.");
  const t = Math.round(temp * 10) / 10;

  // 3) 지시문은 서버에서만 만듦. 모델이 검색을 건너뛰지 않도록 "반드시 검색"을 적음
  const prompt =
    "반드시 Google 검색을 먼저 해서 찾은 내용만 근거로 답해줘. " +
    WHEN[body.when] + " 기온은 " + t + "도이고, 추천 옷차림은 '" + body.outfit + "'이야. " +
    "사용자는 " + BODIES[body.body] + "이야. " +
    "이 기온에 이 옷차림을 입을 때 옷을 잘 고르는 팁을 한국어로 정확히 세 줄로 알려줘. " +
    "각 줄은 한 문장이고, 번호나 기호 없이 줄바꿈으로만 나눠줘.";

  // 4) Gemini 호출 (구글 검색 그라운딩 켬). 키는 주소가 아니라 헤더로 보냄
  let r, data;
  try {
    r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        tools: [{ google_search: {} }],
        generationConfig: { maxOutputTokens: 800 }
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });
    data = await r.json().catch(() => ({}));
  } catch (e) {
    if (e && (e.name === "TimeoutError" || e.name === "AbortError")) return fail(res, 504, "Gemini가 " + TIMEOUT_MS / 1000 + "초 안에 답하지 않았어요. 잠시 뒤 다시 눌러 주세요.");
    return fail(res, 502, "서버가 Gemini에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.", clean(e && e.message));
  }

  if (!r.ok) {
    const msg = clean((data && data.error && data.error.message) || "").slice(0, 200);
    let why;
    if (r.status === 400 && /api key/i.test(msg)) why = "API 키가 올바르지 않아요. .env의 GEMINI_API_KEY를 확인해 주세요.";
    else if (r.status === 400) why = "Gemini가 요청을 받아들이지 않았어요(400). 모델 이름이나 설정을 확인해 주세요.";
    else if (r.status === 401 || r.status === 403) why = "이 키로는 쓸 수 없어요(" + r.status + "). 키가 맞는지, 이 모델과 구글 검색 연결을 쓸 수 있는 키인지 확인해 주세요.";
    else if (r.status === 404) why = "모델을 찾지 못했어요. .env의 GEMINI_MODEL 이름을 확인해 주세요.";
    else if (r.status === 429) why = "Gemini 사용 한도를 넘었어요. 잠시 뒤에 다시 눌러 주세요.";
    else if (r.status >= 500) why = "Gemini 서버가 지금 바빠요(" + r.status + "). 잠시 뒤에 다시 눌러 주세요.";
    else why = "Gemini에서 오류가 났어요(" + r.status + ").";
    return fail(res, 502, why, msg);
  }

  // 5) 답 정리
  const cand = data.candidates && data.candidates[0];
  const text = cand && cand.content && cand.content.parts ? cand.content.parts.map(p => p.text || "").join("") : "";
  if (!text.trim()) {
    const reason = (data.promptFeedback && data.promptFeedback.blockReason) || (cand && cand.finishReason) || "알 수 없음";
    return fail(res, 502, "AI가 답을 만들지 못했어요. (이유: " + clean(reason) + ")");
  }
  const tips = splitTips(text);
  const gm = (cand && cand.groundingMetadata) || {};
  const sources = (gm.groundingChunks || []).map(c => {
    const w = c.web || {};
    let uri = "";
    try { const u = new URL(w.uri); if (u.protocol === "https:") uri = u.href; } catch (e) { /* 주소가 이상하면 링크는 뺌 */ }
    return { title: String(w.title || "출처").slice(0, 100), uri };
  });
  sendJson(res, 200, {
    tips,
    tipSources: sourcesPerTip(tips, gm.groundingSupports),   // 줄마다 기댄 출처 번호(0부터)
    sources,                                                  // 출처 링크: 제목과 주소
    queries: gm.webSearchQueries || [],                       // AI가 실제로 검색한 검색어
    suggestionHtml: (gm.searchEntryPoint && gm.searchEntryPoint.renderedContent) || "",   // 「Google 검색 제안」: 문서 안내대로 고치지 않고 그대로 전달
    grounded: sources.length > 0,
    model: data.modelVersion || model
  });
};
