// [src/ai-tips.js] 「AI로 더 알아보기」 버튼: 서버(/api/outfit-tips)에 물어서 세 줄 팁, 출처 링크, Google 검색 제안을 보여 줌
// 일반 스크립트라서 파일을 더블클릭해서 열어도 동작함. 다른 파일의 함수·변수를 그대로 씀.
// 키는 화면에 없음. 이 화면은 "기온, 추천 옷, 체질"만 서버에 보내고, Gemini는 서버가 부름.

const AI_API = "/api/outfit-tips";
const AI_BOXES = {
  // 맨 위 옷차림 칸: 지금 기온 기준
  top: {
    host: "aiTipsTop",
    ctx: () => lastWeather ? { temp: lastWeather.current.temperature_2m, outfit: $("outfitText").textContent, body: bodyType, when: "now" } : null
  },
  // 여행 칸: 고른 날짜의 평균기온 기준
  trip: {
    host: "aiTipsTrip",
    ctx: () => (tripData && tripRegion) ? { temp: tripData.daily.temperature_2m_mean[tripDay], outfit: $("tripOutfit").textContent, body: tripBody, when: "trip" } : null
  }
};
const aiState = {};   // 칸 이름 → { key: 보여 주는 결과의 조건, busy: 요청 중인지 }

function aiEl(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;   // 서버가 준 글은 모두 textContent로만 넣음 (HTML로 해석 안 됨)
  return e;
}

function initAiTips() {
  Object.keys(AI_BOXES).forEach(name => {
    const host = $(AI_BOXES[name].host);
    aiState[name] = { key: null, busy: false };
    const btn = aiEl("button", "ai-btn");
    btn.type = "button";
    btn.innerHTML = '<svg class="wicon" aria-hidden="true"><use href="#i-sparkles"/></svg>';
    btn.appendChild(document.createTextNode("AI로 더 알아보기"));
    const out = aiEl("div", "ai-out");
    out.hidden = true;
    out.setAttribute("aria-live", "polite");
    host.appendChild(btn);
    host.appendChild(out);
    btn.addEventListener("click", () => askAi(name, btn, out));
  });
}

// 옷차림이 바뀌면(기온·체질·날짜·지역 변경) 이전 AI 답은 맞지 않으니 숨김
function aiTipsReset(name) {
  const st = aiState[name];
  if (!st || !st.key) return;
  const ctx = AI_BOXES[name].ctx();
  if (!ctx || JSON.stringify(ctx) !== st.key) {
    st.key = null;
    $(AI_BOXES[name].host).querySelector(".ai-out").hidden = true;
  }
}

async function askAi(name, btn, out) {
  const st = aiState[name];
  if (st.busy) return;
  const ctx = AI_BOXES[name].ctx();
  if (!ctx) return;
  const key = JSON.stringify(ctx);

  out.hidden = false;
  out.textContent = "";
  if (location.protocol === "file:") {
    showAiError(out, "서버로 열어야 AI를 쓸 수 있어요.", "이 폴더에서 node server.js 로 서버를 켜고, 브라우저에서 http://localhost:3000 으로 열어 주세요.");
    return;
  }
  st.busy = true;
  btn.disabled = true;
  out.appendChild(aiEl("p", "ai-wait", "AI가 구글 검색으로 찾는 중이에요… (최대 20초쯤 걸려요)"));

  try {
    const res = await fetch(AI_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(ctx) });
    let data = null;
    try { data = await res.json(); } catch (e) { /* JSON이 아니면 아래에서 오류로 처리 */ }
    if (JSON.stringify(AI_BOXES[name].ctx()) !== key) return;   // 기다리는 사이 옷차림이 바뀌었으면 이 답은 버림
    out.textContent = "";
    if (!res.ok || !data || data.error) {
      showAiError(out, (data && data.error) || "서버가 이해할 수 없는 답을 보냈어요. (상태 " + res.status + ")", data && data.detail);
    } else {
      showAiResult(out, data);
      st.key = key;
    }
  } catch (e) {
    out.textContent = "";
    showAiError(out, "서버에 연결하지 못했어요.", "server.js를 켰는지, 주소가 http://localhost:3000 인지 확인해 주세요.");
  } finally {
    st.busy = false;
    btn.disabled = false;
  }
}

function showAiError(out, message, detail) {
  out.textContent = "";
  const box = aiEl("div", "ai-error");
  box.setAttribute("role", "alert");
  box.appendChild(aiEl("p", "ai-error-main", message));
  if (detail) box.appendChild(aiEl("p", "ai-error-detail", "자세한 내용: " + detail));
  out.appendChild(box);
}

function showAiResult(out, d) {
  out.appendChild(aiEl("h4", "ai-title", "AI가 찾아본 옷 고르는 팁"));

  const ol = aiEl("ol", "ai-list");
  d.tips.forEach((tip, i) => {
    const li = aiEl("li", "", tip);
    const refs = (d.tipSources && d.tipSources[i]) || [];
    if (refs.length) li.appendChild(aiEl("span", "ai-ref", refs.map(n => "[" + (n + 1) + "]").join("")));
    ol.appendChild(li);
  });
  out.appendChild(ol);

  if (d.grounded) {
    out.appendChild(aiEl("h4", "ai-sub", "출처"));
    const ul = aiEl("ul", "ai-sources");
    d.sources.forEach((s, i) => {
      const li = aiEl("li");
      li.appendChild(document.createTextNode("[" + (i + 1) + "] "));
      if (s.uri && /^https:\/\//.test(s.uri)) {
        const a = aiEl("a", "", s.title);
        a.href = s.uri;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        li.appendChild(a);
      } else {
        li.appendChild(document.createTextNode(s.title));
      }
      ul.appendChild(li);
    });
    out.appendChild(ul);
    if (d.queries && d.queries.length) out.appendChild(aiEl("p", "ai-note", "AI가 실제로 검색한 검색어: " + d.queries.join(" / ")));
  } else {
    out.appendChild(aiEl("p", "ai-warn", "이번에는 검색 결과가 붙지 않아서 AI가 알고 있는 내용으로만 답했어요. 출처가 없으니 참고만 해 주세요. 다시 누르면 검색이 붙을 수도 있어요."));
  }

  // Google 검색 제안: 서버가 준 조각을 고치지 않고 그대로 보여 줌. 스크립트가 못 돌고 이 화면과 분리된 틀(iframe) 안에 넣음
  if (d.suggestionHtml) {
    out.appendChild(aiEl("p", "ai-note", "Google 검색 제안"));
    const f = document.createElement("iframe");
    f.className = "ai-suggest";
    f.title = "Google 검색 제안";
    f.setAttribute("sandbox", "allow-popups allow-popups-to-escape-sandbox");   // 링크는 새 창으로만 열림, 스크립트·같은 출처 권한 없음
    f.setAttribute("referrerpolicy", "no-referrer");
    f.srcdoc = '<base target="_blank">' + d.suggestionHtml;
    out.appendChild(f);
  }
  out.appendChild(aiEl("p", "ai-note", "AI(" + d.model + ")가 만든 참고용 내용이에요. 정확하지 않을 수 있어요."));
}
