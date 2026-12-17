// [src/outdoor.js] 야외활동 적합 체크: 기준과 표 그리기
// 일반 스크립트라서 파일을 더블클릭해서 열어도 동작함. 다른 파일의 함수·변수를 그대로 씀.

// ---- 야외활동 적합 체크 (야외활동_적합환경.md의 기준을 옮긴 것) ----
// 현재 선택된 지역의 현재 기온·강수량·날씨 코드로만 판단함
const ACTIVITIES = [
  { name: "강아지 산책", icon: "dog",        minT: 0,         maxT: 29,       rainBan: true  },
  { name: "러닝",       icon: "footprints", minT: -Infinity, maxT: 28,       rainBan: true  },
  { name: "골프",       icon: "flag",       minT: -Infinity, maxT: 32,       rainBan: true  },
  { name: "캠핑",       icon: "tent",       minT: -Infinity, maxT: Infinity, rainBan: false }
];
const COLD_LIMIT = -5;   // 이 온도 이하면 한파: 모든 활동 부적합
const HEAT_LIMIT = 33;   // 이 온도 이상이면 폭염: 모든 활동 부적합
const CAMP_RAIN_MAX = 5; // 캠핑: 시간당 강수량 5mm 이하면 적합


function icon(name) {
  return '<svg class="wicon" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
}
function judge(a, t, rain, code) {
  // 기온 칸
  let tempWhy = "";
  if (t <= COLD_LIMIT) tempWhy = "한파";
  else if (t >= HEAT_LIMIT) tempWhy = "폭염";
  else if (t < a.minT) tempWhy = "너무 추움";
  else if (t > a.maxT) tempWhy = "너무 더움";
  // 강수·번개 칸
  let rainWhy = "";
  if (isThunder(code)) rainWhy = "천둥번개";
  else if (a.rainBan && (rain > 0 || isWetCode(code))) rainWhy = "비·눈";
  else if (!a.rainBan && rain > CAMP_RAIN_MAX) rainWhy = "강수 " + CAMP_RAIN_MAX + "mm 초과";
  return { tempOk: !tempWhy, rainOk: !rainWhy, why: [tempWhy, rainWhy].filter(Boolean).join(", ") };
}
function resCell(ok) {
  return '<span class="ores small ' + (ok ? "ok" : "no") + '">' + icon(ok ? "circle-check" : "circle-x") + '<span class="sr">' + (ok ? "적합" : "부적합") + "</span></span>";
}
function renderOutdoor(d) {
  const t = d.current.temperature_2m, rain = d.current.precipitation, code = d.current.weather_code;
  $("outdoorSub").textContent = current.name + " · 지금 기온 " + t + "°C · 강수량 " + rain + " mm · " + codeToText(code);
  const tbody = $("outdoorBody");
  tbody.textContent = "";
  ACTIVITIES.forEach(a => {
    const r = judge(a, t, rain, code);
    const ok = r.tempOk && r.rainOk;
    const tr = document.createElement("tr");
    tr.innerHTML =
      "<td>" + icon(a.icon) + a.name + "</td>" +
      "<td>" + resCell(r.tempOk) + "</td>" +
      "<td>" + resCell(r.rainOk) + "</td>" +
      '<td><span class="overall ' + (ok ? "ok" : "no") + '">' + icon(ok ? "circle-check" : "circle-x") + (ok ? "적합" : "부적합") + "</span>" +
      (ok ? "" : '<span class="why">' + r.why + "</span>") + "</td>";
    tbody.appendChild(tr);
  });
  $("outdoorCard").hidden = false;
}
