// [src/trip.js] 「혹시 여행 가실 계획인가요?」: 나라 → 지역(지도) → 날짜를 고르면 날씨와 옷차림 아바타를 보여 줌
// 일반 스크립트라서 파일을 더블클릭해서 열어도 동작함. 다른 파일의 함수·변수를 그대로 씀.
// 날씨는 Open-Meteo에서 그 지역 좌표로 오늘부터 8일치(오늘 + 7일 후)를 한 번에 받아 오고, 날짜를 바꿀 땐 받아 둔 값을 보여 줌.

const TRIP_DAYS = ["오늘", "1일 후", "2일 후", "3일 후", "4일 후", "5일 후", "6일 후", "7일 후"];
const TRIP_CACHE_MS = 10 * 60 * 1000;
const tripCache = new Map();     // "위도,경도" → { time, data }
let tripCountry = null;          // 지금 고른 나라
let tripRegion = null;           // 지금 고른 지역
let tripDay = 0;                 // 0 = 오늘 … 7 = 7일 후
let tripBody = "normal";         // 이 칸에서 고른 체질 (맨 위 옷차림 칸과 따로 움직임)
let tripGender = "male";         // 이 칸에서 고른 아바타 성별
let tripData = null;             // 지금 보고 있는 지역의 예보
let tripReqId = 0;
let tripCtl = null;

function tripUrl(r) {
  return "https://api.open-meteo.com/v1/forecast"
    + "?latitude=" + r.lat + "&longitude=" + r.lon
    + "&daily=weather_code,temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum"
    + "&timezone=auto&forecast_days=8";   // timezone=auto: 그 나라 현지 날짜 기준
}

function tripDate(s) {   // "2026-12-18" → 12/18 (금)
  const [y, m, d] = s.split("-").map(Number);
  const w = "일월화수목금토"[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return { short: m + "/" + d + " (" + w + ")", long: m + "월 " + d + "일 " + w + "요일" };
}

function initTrip() {
  const sel = $("tripCountry");
  TRIP_COUNTRIES.forEach(c => {
    const o = document.createElement("option");
    o.value = c.code;
    o.textContent = c.name;
    sel.appendChild(o);
  });
  sel.addEventListener("change", () => {
    const c = TRIP_COUNTRIES.find(x => x.code === sel.value);
    if (c) selectTripCountry(c);
  });

  const days = $("tripDays");
  TRIP_DAYS.forEach((label, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.d = i;
    b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
    b.innerHTML = "<span>" + label + "</span><small></small>";
    b.addEventListener("click", () => {
      tripDay = i;
      renderTripDays();
      renderTrip();
    });
    days.appendChild(b);
  });

  document.querySelectorAll(".trip-seg button").forEach(btn => {
    btn.addEventListener("click", () => {
      tripBody = btn.dataset.body;
      document.querySelectorAll(".trip-seg button").forEach(x => x.setAttribute("aria-pressed", x === btn ? "true" : "false"));
      renderTrip();
    });
  });
  document.querySelectorAll(".trip-gender button").forEach(btn => {
    btn.addEventListener("click", () => {
      tripGender = btn.dataset.g;
      document.querySelectorAll(".trip-gender button").forEach(x => x.setAttribute("aria-pressed", x === btn ? "true" : "false"));
      renderTrip();
    });
  });
}

function selectTripCountry(c) {
  tripCountry = c;
  tripRegion = null;
  tripData = null;
  tripDay = 0;
  if (tripCtl) tripCtl.abort();
  tripReqId++;
  $("tripResult").hidden = true;
  $("tripPick").hidden = false;
  const box = $("tripRegions");
  box.textContent = "";
  c.regions.forEach(r => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "trip-chip";
    b.textContent = r.name;
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => selectTripRegion(r));
    box.appendChild(b);
  });
  tripMapShow(c, selectTripRegion);   // 지도에서 동그라미를 눌러도 같은 함수가 불림
  renderTripDays();
}

function selectTripRegion(r) {
  tripRegion = r;
  document.querySelectorAll(".trip-chip").forEach(b => b.setAttribute("aria-pressed", b.textContent === r.name ? "true" : "false"));
  tripMapSelect(r.name);
  $("tripResult").hidden = false;
  loadTrip(r);
}

function renderTripDays() {
  document.querySelectorAll("#tripDays button").forEach(b => {
    const i = Number(b.dataset.d);
    b.setAttribute("aria-pressed", i === tripDay ? "true" : "false");
    b.querySelector("small").textContent = tripData ? tripDate(tripData.daily.time[i]).short : "";
  });
}

async function loadTrip(r) {
  const myId = ++tripReqId;
  if (tripCtl) tripCtl.abort();
  const key = r.lat + "," + r.lon;
  const url = tripUrl(r);
  $("tripUrl").textContent = url;

  const hit = tripCache.get(key);
  if (hit && Date.now() - hit.time < TRIP_CACHE_MS) { tripData = hit.data; renderTripDays(); renderTrip(); return; }

  tripData = null;
  renderTripDays();
  $("tripWeather").hidden = true;
  $("tripStatus").hidden = false;
  $("tripStatus").className = "status";
  $("tripStatus").textContent = "불러오는 중…";

  tripCtl = new AbortController();
  try {
    const res = await fetch(url, { signal: tripCtl.signal });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const d = await res.json();
    tripCache.set(key, { time: Date.now(), data: d });
    if (myId !== tripReqId) return;
    tripData = d;
    renderTripDays();
    renderTrip();
  } catch (e) {
    if (e.name === "AbortError" || myId !== tripReqId) return;
    $("tripWeather").hidden = true;
    $("tripStatus").hidden = false;
    $("tripStatus").className = "status error";
    $("tripStatus").textContent = "날씨를 못 가져왔어요. 인터넷을 확인하고 다시 골라 주세요.";
  }
}

function renderTrip() {
  if (!tripData || !tripRegion) return;
  const d = tripData.daily, i = tripDay;
  const code = d.weather_code[i];
  const tmax = d.temperature_2m_max[i], tmin = d.temperature_2m_min[i], tmean = d.temperature_2m_mean[i];
  const rain = d.precipitation_sum[i];
  const when = tripDate(d.time[i]);

  $("tripStatus").hidden = true;
  $("tripWeather").hidden = false;
  $("tripWhere").textContent = tripCountry.name + " · " + tripRegion.name + " · " + (i === 0 ? "오늘" : TRIP_DAYS[i]) + " (" + when.long + ")";
  $("tripCondition").innerHTML = icon(codeToIcon(code)) + codeToText(code);   // 아이콘 이름과 글자는 모두 코드 안의 고정 값
  $("tripTmax").textContent = tmax + "°C";
  $("tripTmin").textContent = tmin + "°C";
  $("tripTmean").textContent = tmean + "°C";
  $("tripRain").textContent = rain + " mm";

  // 옷차림: 그날 평균기온에 체질 보정(±3°C)을 해서 옷차림_구간표 기준으로 고름 (맨 위 칸과 같은 방법)
  const b = BODY[tripBody];
  const felt = Math.round((tmean + b.shift) * 10) / 10;
  const outfit = pickOutfit(felt);
  $("tripOutfit").textContent = outfit;
  if (typeof renderShopLinks === "function") renderShopLinks("shopTrip", outfit);   // 무신사 검색 링크
  if (typeof renderTripBook === "function") renderTripBook("tripBook", tripRegion);   // Trip.com 검색 링크
  $("tripUmbrella").hidden = !(rain > 0);
  $("tripNote").textContent = b.shift === 0
    ? "그날 평균기온 " + tmean + "°C 기준이에요."
    : "그날 평균기온 " + tmean + "°C인데 " + b.label + " 체질이라 " + felt + "°C처럼 보고 골랐어요.";
  // 아바타 그림 안의 id가 맨 위 아바타와 겹치지 않게 이름을 바꿔서 넣음
  const svg = avatarSVG(outfit, tripGender).replaceAll("avBg", "avBgTrip").replaceAll("avFace", "avFaceTrip");
  const box = $("tripAvatar");
  box.innerHTML = svg;   // 코드 안에서 직접 만든 그림이라 안전함
  box.setAttribute("aria-label", (tripGender === "female" ? "여성" : "남성") + " 아바타가 " + outfit + " 차림을 하고 있어요");
  if (typeof aiTipsReset === "function") aiTipsReset("trip");   // 날짜·지역·체질이 바뀌면 이전 AI 답은 숨김
}
