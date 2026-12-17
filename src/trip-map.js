// [src/trip-map.js] 여행 칸의 지도: 나라를 고르면 그 나라의 지역을 동그라미로 보여 줌
// 일반 스크립트라서 파일을 더블클릭해서 열어도 동작함. 다른 파일의 함수·변수를 그대로 씀.
// 지도 부품은 Leaflet(src/vendor/leaflet), 지도 그림은 OpenStreetMap 타일을 씀.

let tripMap = null;        // 지도 (처음 필요할 때 한 번만 만듦)
let tripLayer = null;      // 지역 동그라미를 담는 층
let tripMarkers = {};      // 지역 이름 → 동그라미
const TRIP_DOT = { radius: 11, color: "#ffffff", weight: 2, fillColor: "#5f6c7b", fillOpacity: 0.95 };
const TRIP_DOT_ON = { radius: 13, color: "#ffffff", weight: 3, fillColor: "#2f6fed", fillOpacity: 1 };

function tripMapAvailable() { return typeof L !== "undefined"; }   // 지도 부품을 못 불러오면 버튼으로만 고르게 함

function tripMapShow(country, onPick) {
  const box = $("tripMap");
  if (!tripMapAvailable()) { box.hidden = true; return; }
  box.hidden = false;
  if (!tripMap) {
    tripMap = L.map(box, { worldCopyJump: false });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(tripMap);
    tripLayer = L.layerGroup().addTo(tripMap);
  }
  tripMap.invalidateSize();
  tripLayer.clearLayers();
  tripMarkers = {};
  const pts = [];
  country.regions.forEach(r => {
    const m = L.circleMarker([r.lat, r.lon], TRIP_DOT).addTo(tripLayer);
    m.bindTooltip(r.name, { permanent: true, direction: "top", offset: [0, -8], className: "trip-tip" });   // 이름은 우리가 적은 고정 글자라 안전함
    m.on("click", () => onPick(r));
    tripMarkers[r.name] = m;
    pts.push([r.lat, r.lon]);
  });
  if (pts.length === 1) tripMap.setView(pts[0], 9);
  else tripMap.fitBounds(pts, { padding: [40, 40], maxZoom: 8 });
}

// 고른 지역만 파란색으로 표시
function tripMapSelect(name) {
  if (!tripMapAvailable()) return;
  Object.keys(tripMarkers).forEach(n => {
    tripMarkers[n].setStyle(n === name ? TRIP_DOT_ON : TRIP_DOT);
    tripMarkers[n].setRadius(n === name ? TRIP_DOT_ON.radius : TRIP_DOT.radius);
    if (n === name) tripMarkers[n].bringToFront();
  });
}
