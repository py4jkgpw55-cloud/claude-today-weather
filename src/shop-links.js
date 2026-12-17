// 추천 옷을 무신사에서 찾아보는 "검색 링크"를 만든다.
// 무신사 서버에 우리가 요청을 보내지 않는다. 링크를 누르면 사용자의 브라우저가 무신사 검색 화면을 직접 연다.

const MUSINSA_SEARCH = "https://www.musinsa.com/search/goods?keyword=";

// 옷차림 이름과 다르게 검색하는 것만 적는다 (나머지는 "·"로 나눈 낱말을 그대로 검색)
const SHOP_KEYWORD = {
  "극지방 탐사용 패딩": ["롱패딩"]
};

// 옷차림 글자("반팔 · 반바지")를 검색어 목록(["반팔", "반바지"])으로 바꾼다
function shopKeywords(outfit) {
  return SHOP_KEYWORD[outfit] || outfit.split("·").map(s => s.trim()).filter(Boolean);
}

// hostId 칸에 "무신사에서 찾아보기" 링크 묶음을 그린다
function renderShopLinks(hostId, outfit) {
  const host = $(hostId);
  host.textContent = "";
  const title = document.createElement("p");
  title.className = "shop-title";
  title.textContent = "무신사에서 찾아보기";
  const row = document.createElement("div");
  row.className = "shop-row";
  shopKeywords(outfit).forEach(word => {
    const a = document.createElement("a");
    a.className = "shop-link";
    a.href = MUSINSA_SEARCH + encodeURIComponent(word);
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = word + " 검색";
    row.appendChild(a);
  });
  const note = document.createElement("p");
  note.className = "shop-note";
  note.textContent = "누르면 무신사 검색 화면이 새 창으로 열려요. 가격과 재고는 무신사에서 확인하세요.";
  host.append(title, row, note);
}

// ---- 여행 칸: 선택한 도시로 Trip.com 호텔 검색 화면을 여는 링크 ----
// Trip.com에는 우리가 아무 요청도 보내지 않는다. 링크를 누르면 사용자의 브라우저가 직접 연다.
const TRIPCOM_SEARCH = "https://www.trip.com/hotels/list?searchWord=";

function renderTripBook(hostId, region) {
  const host = $(hostId);
  host.textContent = "";
  const a = document.createElement("a");
  a.className = "book-link";
  a.href = TRIPCOM_SEARCH + encodeURIComponent(region.en);
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.textContent = "이 도시로 예약하기";
  const note = document.createElement("p");
  note.className = "shop-note";
  note.textContent = region.name + " 숙소를 Trip.com에서 찾아봐요. 새 창으로 열려요. 가격과 예약은 Trip.com에서 확인하세요.";
  host.append(a, note);
}
