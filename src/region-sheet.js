// [src/region-sheet.js] 아래 섬 버튼과 지역 선택창
// 일반 스크립트라서 파일을 더블클릭해서 열어도 동작함. 다른 파일의 함수·변수를 그대로 씀.

const sheet = $("sheet"), backdrop = $("backdrop"), openBtn = $("openBtn");

let openedAt = 0;           // 선택창이 열린 시각

sheet.inert = true;         // 닫혀 있는 동안은 키보드·클릭 모두 막음

function openSheet() {
  openedAt = performance.now();
  sheet.inert = false;
  sheet.classList.add("open"); backdrop.classList.add("open");
  document.body.classList.add("sheet-open");
  sheet.setAttribute("aria-hidden", "false");
  const pressed = sheet.querySelector('[aria-pressed="true"]');
  if (pressed) pressed.focus({ preventScroll: true });
}
function closeSheet() {
  sheet.inert = true;
  sheet.classList.remove("open"); backdrop.classList.remove("open");
  document.body.classList.remove("sheet-open");
  sheet.setAttribute("aria-hidden", "true");
  openBtn.focus({ preventScroll: true });
}

function renderGrid() {
  const grid = $("grid");
  grid.textContent = "";
  REGIONS.forEach(r => {
    const b = document.createElement("button");
    b.className = "region-btn";
    b.textContent = r.name;
    b.setAttribute("aria-pressed", r === current ? "true" : "false");
    b.addEventListener("click", () => {
      // 선택창이 막 열린 직후(0.4초 안)의 클릭은 실수로 보고 무시
      if (performance.now() - openedAt < 400) return;
      if (r !== current) selectRegion(r);
      closeSheet();
    });
    grid.appendChild(b);
  });
}

function selectRegion(r) {
  current = r;
  $("openLabel").textContent = r.name;
  renderGrid();
  loadWeather();
}

openBtn.addEventListener("click", openSheet);
backdrop.addEventListener("click", closeSheet);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeSheet(); });
