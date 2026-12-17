// [src/outfit.js] 오늘의 옷차림: 구간표, 체질 보정, 추천 항목, 검색어, 체질 버튼
// 일반 스크립트라서 파일을 더블클릭해서 열어도 동작함. 다른 파일의 함수·변수를 그대로 씀.

// ---- 오늘의 옷차림 (옷차림_구간표.md 내용을 그대로 옮긴 것. 경계 온도는 "이상"이면 그 칸) ----
const OUTFITS = [
  { min: 28, text: "반팔 · 반바지" },
  { min: 23, text: "반팔 · 얇은 셔츠" },
  { min: 17, text: "긴팔 · 가디건" },
  { min: 12, text: "니트 · 자켓" },
  { min: 5,  text: "코트 · 니트" },
  { above: -15, text: "패딩 · 목도리" },          // -15°C 초과 (딱 -15°C는 아래 칸)
  { min: -Infinity, text: "극지방 탐사용 패딩" }   // -15°C 이하
];
// 체질 보정: 추위 잘 탐은 3°C 더 춥게, 더위 잘 탐은 3°C 더 덥게 보고 구간표를 적용
const BODY = {
  cold:   { label: "추위 잘 탐", shift: -3 },
  normal: { label: "보통",       shift: 0 },
  hot:    { label: "더위 잘 탐", shift: 3 }
};
let bodyType = "normal";
let lastWeather = null;

// Claude가 실제로 실행한 검색어 (번호는 아래 추천 항목의 근거 표시와 연결됨)
const QUERIES = [
  "추위 많이 타는 사람 옷 입는 법 레이어링 목 손목 발목 보온 겨울 옷차림",
  "추위 많이 타는 사람 더위 많이 타는 사람 체감온도 차이 옷차림 기온별",
  "더위 많이 타는 사람 여름 옷차림 통풍 땀 흡수 소재 추천",
  "일교차 큰 날 옷차림 겹쳐 입기 벗기 쉬운 겉옷 가디건",
  "cold sensitive vs heat sensitive people thermal comfort individual differences clothing temperature recommendation",
  "individual differences in preferred temperature women men thermal comfort study degrees Celsius difference",
  "clo clothing insulation comfortable temperature changes per 0.1 clo degrees C ASHRAE 55 ISO 7730"
];
const MARKS = ["①", "②", "③", "④", "⑤", "⑥", "⑦"];

// 체질별 추천 항목. q = 근거가 된 검색어 번호(0부터)
const TIPS = {
  cold: [
    { t: "얇은 옷을 여러 겹 입고, 맨 바깥에는 바람을 막는 겉옷을 입어요", q: [0] },
    { t: "목·손목·발목을 감싸요 (목도리, 장갑, 보온 양말)", q: [0] },
    { t: "손발이 차면 배와 허리부터 따뜻하게 해요", q: [0] },
    { t: "꽉 끼는 옷은 피하고, 땀이 날 만큼 껴입지는 않아요", q: [0] }
  ],
  normal: [
    { t: "아침저녁과 낮 기온 차가 크면 벗고 입기 쉬운 가디건·겉옷을 하나 챙겨요", q: [3] },
    { t: "안쪽은 얇게, 바깥으로 갈수록 여유 있는 옷을 골라요", q: [3] },
    { t: "바람이 센 날은 겉옷 위에 바람막이를 더해요", q: [3] }
  ],
  hot: [
    { t: "땀을 잘 흡수하고 빨리 마르는 소재(면, 리넨, 흡습속건)를 골라요", q: [2] },
    { t: "몸에 붙지 않는 여유 있는 핏이 바람이 잘 통해요", q: [2] },
    { t: "밝고 연한 색 옷이 열을 덜 흡수해요", q: [2] },
    { t: "겉옷은 얇게, 더우면 바로 벗을 수 있는 것으로 챙겨요", q: [3] }
  ]
};

function renderTips() {
  const b = BODY[bodyType];
  $("tipsTitle").textContent = b.label + " 체질 추천";
  const ul = $("tips");
  ul.textContent = "";
  TIPS[bodyType].forEach(tip => {
    const li = document.createElement("li");
    li.appendChild(document.createTextNode(tip.t));
    const s = document.createElement("span");
    s.className = "q";
    s.textContent = "검색어 " + tip.q.map(i => MARKS[i]).join("");
    li.appendChild(s);
    ul.appendChild(li);
  });
}

function renderQueries() {
  const ol = $("queries");
  ol.textContent = "";
  QUERIES.forEach((q, i) => {
    const li = document.createElement("li");
    li.textContent = MARKS[i] + " " + q;
    li.style.listStyle = "none";
    li.style.marginLeft = "-22px";
    ol.appendChild(li);
  });
}

function pickOutfit(temp) {
  // 기본은 "이상"이면 그 칸. above가 있는 칸은 "초과"일 때만 그 칸 (극지방 패딩의 "-15°C 이하" 때문)
  return OUTFITS.find(o => o.above !== undefined ? temp > o.above : temp >= o.min).text;
}

function renderOutfit(d) {
  lastWeather = d;
  const t = d.current.temperature_2m;
  const b = BODY[bodyType];
  const felt = Math.round((t + b.shift) * 10) / 10;
  const outfit = pickOutfit(felt);
  $("outfitText").textContent = outfit;
  renderAvatar(outfit);   // 아바타도 같은 옷으로 갱신
  if (typeof renderShopLinks === "function") renderShopLinks("shopTop", outfit);   // 무신사 검색 링크
  $("umbrella").hidden = !(d.current.precipitation > 0);
  $("outfitNote").textContent = b.shift === 0
    ? "지금 기온 " + t + "°C 기준이에요."
    : "지금 기온 " + t + "°C인데 " + b.label + " 체질이라 " + felt + "°C처럼 보고 골랐어요.";
  renderTips();
  if (typeof aiTipsReset === "function") aiTipsReset("top");   // 옷차림이 바뀌면 이전 AI 답은 숨김
  $("outfitCard").hidden = false;
}

document.querySelectorAll(".seg button").forEach(btn => {
  btn.addEventListener("click", () => {
    bodyType = btn.dataset.body;
    document.querySelectorAll(".seg button").forEach(x => x.setAttribute("aria-pressed", x === btn ? "true" : "false"));
    if (lastWeather) renderOutfit(lastWeather);
  });
});
