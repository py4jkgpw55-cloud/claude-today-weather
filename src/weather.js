// [src/weather.js] 날씨 불러오기(캐시·요청 취소)와 날씨 카드 그리기
// 일반 스크립트라서 파일을 더블클릭해서 열어도 동작함. 다른 파일의 함수·변수를 그대로 씀.

// 날씨 글자 앞에 아이콘을 붙여서 보여 줌
function setCondition(code) {
  const el = document.getElementById("condition");
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "wicon");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(NS, "use");
  use.setAttribute("href", "#i-" + codeToIcon(code));
  svg.appendChild(use);
  el.textContent = "";
  el.appendChild(svg);
  el.appendChild(document.createTextNode(codeToText(code)));
}

let requestId = 0;          // 빨리 여러 번 누를 때 늦게 온 답을 무시하려고 씀
let controller = null;      // 이전 요청을 취소하려고 씀

const cache = new Map();    // 지역별 날씨를 10분 동안 기억해서 다시 고를 때 바로 보여 줌
const CACHE_MS = 10 * 60 * 1000;

function render(d) {
  $("regionName").textContent = current.name;
  setCondition(d.current.weather_code);
  $("temp").textContent = d.current.temperature_2m + "°C";
  $("rain").textContent = d.current.precipitation + " mm";
  $("tmin").textContent = d.daily.temperature_2m_min[0] + "°C";
  $("tmax").textContent = d.daily.temperature_2m_max[0] + "°C";
  $("status").hidden = true;
  $("result").hidden = false;
  document.querySelector(".card").classList.remove("loading");
  renderOutfit(d);   // 새 옷차림 칸 갱신
  renderOutdoor(d);  // 야외활동 적합 칸 갱신
}

async function loadWeather() {
  const myId = ++requestId;
  if (controller) controller.abort();   // 이전 요청은 취소
  const card = document.querySelector(".card");

  const hit = cache.get(current.name);
  if (hit && Date.now() - hit.time < CACHE_MS) { render(hit.data); return; }

  if ($("result").hidden) {
    // 처음 불러올 때만 "불러오는 중" 문구를 보여 줌
    $("status").hidden = false;
    $("status").className = "status";
    $("status").textContent = "불러오는 중…";
  } else {
    // 이미 보이던 카드는 그대로 두고 흐리게만 해서 화면이 덜컥거리지 않게 함
    card.classList.add("loading");
  }

  controller = new AbortController();
  const url = "https://api.open-meteo.com/v1/forecast"
    + "?latitude=" + current.lat + "&longitude=" + current.lon
    + "&current=temperature_2m,precipitation,weather_code"
    + "&daily=temperature_2m_min,temperature_2m_max"
    + "&timezone=Asia/Seoul&forecast_days=1";

  const name = current.name;
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const d = await res.json();
    cache.set(name, { time: Date.now(), data: d });
    if (myId !== requestId) return;
    render(d);
  } catch (e) {
    if (e.name === "AbortError" || myId !== requestId) return;
    card.classList.remove("loading");
    $("result").hidden = true;
    $("outfitCard").hidden = true;
    $("outdoorCard").hidden = true;
    $("status").hidden = false;
    $("status").className = "status error";
    $("status").textContent = "날씨를 못 가져왔어요. 인터넷을 확인하고 다시 골라 주세요.";
  }
}
