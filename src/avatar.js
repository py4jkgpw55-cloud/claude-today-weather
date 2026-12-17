// [src/avatar.js] 옷차림을 입은 아바타 그림과 남/여 버튼
// 일반 스크립트라서 파일을 더블클릭해서 열어도 동작함. 다른 파일의 함수·변수를 그대로 씀.

// ---- 아바타 (코드로 그린 그림. 선택된 체질 기준 옷차림을 입혀서 보여 줌) ----
const SK = "#f6c7a4", SKD = "#e3a47f", HR = "#8b4a2b", HRD = "#6b3820";
let gender = "male";
let lastOutfit = null;

function avatarSVG(outfit, g) {
  const f = g === "female";
  const sx = f ? 27 : 30, L = 100 - sx, R = 100 + sx;   // 어깨 폭
  const ax = L - 16, bx = R - 4;                        // 왼팔·오른팔 x 위치
  const rect = (x, y, w, h, r, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const poly = (pts, fill) => `<polygon points="${pts}" fill="${fill}"/>`;
  const hands = y => `<circle cx="${ax + 10}" cy="${y}" r="8.5" fill="${SK}"/><circle cx="${bx + 10}" cy="${y}" r="8.5" fill="${SK}"/>`;
  const torso = (c, hem) =>
    `<path d="M${L} 110 Q100 98 ${R} 110 L${R - 1} ${hem} Q100 ${hem + 4} ${L + 1} ${hem} Z" fill="${c}"/>` +
    `<ellipse cx="${L + 14}" cy="145" rx="9" ry="36" fill="#fff" opacity=".13"/>`;
  const legsLong = c => rect(77, 188, 22, 112, 9, c) + rect(101, 188, 22, 112, 9, c);
  const shoes = c =>
    `<ellipse cx="88" cy="305" rx="16" ry="8" fill="${c}"/><ellipse cx="112" cy="305" rx="16" ry="8" fill="${c}"/>` +
    `<path d="M73 308 h30 M97 308 h30" stroke="#00000022" stroke-width="2" stroke-linecap="round"/>`;
  const sleeveShort = c =>
    rect(ax + 3, 118, 14, 74, 7, SK) + rect(bx + 3, 118, 14, 74, 7, SK) + hands(194) +
    rect(ax, 104, 20, 36, 10, c) + rect(bx, 104, 20, 36, 10, c);
  const sleeveLong = (c, cuff, w = 0, h = 86) =>
    hands(104 + h + 6) +
    rect(ax - w / 2, 104, 20 + w, h, 10 + w / 2, c) + rect(bx - w / 2, 104, 20 + w, h, 10 + w / 2, c) +
    rect(ax - w / 2, 104 + h - 9, 20 + w, 9, 4, cuff) + rect(bx - w / 2, 104 + h - 9, 20 + w, 9, 4, cuff);

  let body = "";
  let neckTop = "";   // 머리 바로 아래, 옷 위에 올라오는 것(터틀넥·목도리)
  let front = "";     // 머리카락 위까지 덮어야 하는 것(극지방 파카의 후드)
  if (outfit === "반팔 · 반바지") {
    body =
      rect(81, 226, 14, 72, 7, SK) + rect(105, 226, 14, 72, 7, SK) + shoes("#f4f4f7") +
      rect(76, 188, 24, 50, 9, "#c9b27c") + rect(100, 188, 24, 50, 9, "#c9b27c") + rect(76, 188, 48, 8, 3, "#b39c68") +
      `<path d="M82 200 q5 6 10 0 M108 200 q5 6 10 0" stroke="#a88f5a" stroke-width="1.6" fill="none"/>` +
      torso("#f7f8fb", 194) + sleeveShort("#f7f8fb") +
      `<path d="M89 104 Q100 124 111 104 Z" fill="${SKD}"/><path d="M88 104 Q100 126 112 104" stroke="#d3d8e2" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  } else if (outfit === "반팔 · 얇은 셔츠") {
    body =
      legsLong("#d9c7a2") + shoes("#f4f4f7") +
      torso("#a6cfa1", 206) +
      `<path d="M91 104 L109 104 L108 206 L92 206 Z" fill="#f7f8fb"/>` +
      `<path d="M91 112 L92 206 M109 112 L108 206" stroke="#86b080" stroke-width="2"/>` +
      `<path d="M91 104 Q100 120 109 104 Z" fill="${SKD}"/>` +
      sleeveShort("#a6cfa1") +
      poly("90,102 99,117 81,111", "#b9dcb4") + poly("110,102 101,117 119,111", "#b9dcb4");
  } else if (outfit === "긴팔 · 가디건") {
    body =
      legsLong("#4b5060") + shoes("#f4f4f7") +
      torso("#2f4468", 196) +
      poly(`${L},110 90,103 100,142 100,204 ${L + 2},204`, "#e3cfa9") +
      poly(`${R},110 110,103 100,142 100,204 ${R - 2},204`, "#e3cfa9") +
      rect(L + 2, 196, 2 * sx - 4, 8, 3, "#cdb68c") +
      `<path d="M100 142 L100 204" stroke="#c1a97d" stroke-width="1.6"/>` +
      [152, 166, 180, 194].map(y => `<circle cx="100" cy="${y}" r="2.6" fill="#7a5a3a"/>`).join("") +
      sleeveLong("#e3cfa9", "#cdb68c");
  } else if (outfit === "니트 · 자켓") {
    body =
      legsLong("#6f7686") + shoes("#f4f4f7") +
      torso("#f2e8d3", 202) +
      `<path d="M88 104 Q100 120 112 104" stroke="#dccba8" stroke-width="5" fill="none" stroke-linecap="round"/>` +
      // 굵은 꽈배기 무늬 + 세로 골지 (니트라는 걸 알아보기 쉽게)
      `<path d="M100 120 q7 8 0 16 q-7 8 0 16 q7 8 0 16 q-7 8 0 16 q7 6 0 12" stroke="#d6c6a2" stroke-width="3" fill="none" stroke-linecap="round"/>` +
      `<path d="M91 124 v74 M95 124 v74 M105 124 v74 M109 124 v74" stroke="#e3d6bb" stroke-width="2"/>` +
      `<path d="M${L + 4} 196 h${2 * sx - 8}" stroke="#d6c6a2" stroke-width="5" stroke-linecap="round"/>` +
      poly(`${L},110 90,102 88,134 87,206 ${L + 1},206`, "#2f4a78") +
      poly(`${R},110 110,102 112,134 113,206 ${R - 1},206`, "#2f4a78") +
      poly("90,102 95,128 87,142 79,120", "#4a6aa3") + poly("110,102 105,128 113,142 121,120", "#4a6aa3") +
      rect(L + 5, 174, 13, 4, 2, "#233a63") + rect(R - 18, 174, 13, 4, 2, "#233a63") +
      sleeveLong("#2f4a78", "#233a63");
  } else if (outfit === "코트 · 니트") {
    body =
      legsLong("#2b2f3a") + shoes("#3a2f2a") +
      torso("#3d424d", 196) +
      `<path d="M${L} 110 Q100 100 ${R} 110 L${R + 9} 264 L${L - 9} 264 Z" fill="#c58f5a"/>` +
      `<ellipse cx="${L + 12}" cy="190" rx="8" ry="60" fill="#fff" opacity=".12"/>` +
      poly("90,104 100,134 110,104", "#3d424d") +
      poly("91,101 100,128 97,152 75,130 77,111", "#dcaa72") + poly("109,101 100,128 103,152 125,130 123,111", "#dcaa72") +
      `<path d="M100 134 L100 264" stroke="#a87743" stroke-width="2"/>` +
      rect(L - 3, 160, 2 * sx + 6, 9, 3, "#a87743") + rect(95, 159, 10, 11, 2, "#e8c98f") +
      [186, 208, 230].map(y => `<circle cx="90" cy="${y}" r="3.2" fill="#6d4a26"/><circle cx="110" cy="${y}" r="3.2" fill="#6d4a26"/>`).join("") +
      sleeveLong("#c58f5a", "#a87743", 2, 92);
    neckTop =
      rect(87, 92, 26, 20, 9, "#3d424d") +
      `<path d="M89 99 h22 M89 105 h22" stroke="#2e323b" stroke-width="1.6" stroke-linecap="round"/>`;
  } else if (outfit === "극지방 탐사용 패딩") {
    // 눈에 잘 띄는 주황색 파카 + 털 달린 후드 + 이마 위 고글 + 큰 벙어리장갑 + 털 달린 설원 부츠
    const P = "#e8661f", PD = "#b84a12", FUR = "#f1e6cf", MITT = "#3a2f2a";
    body =
      legsLong("#39404f") +
      rect(71, 283, 32, 28, 9, "#4a3a30") + rect(97, 283, 32, 28, 9, "#4a3a30") +
      rect(70, 280, 34, 9, 4, FUR) + rect(96, 280, 34, 9, 4, FUR) +
      `<ellipse cx="86" cy="311" rx="21" ry="6" fill="#2b221c"/><ellipse cx="114" cy="311" rx="21" ry="6" fill="#2b221c"/>` +
      `<ellipse cx="100" cy="62" rx="48" ry="51" fill="${P}"/>` +   // 후드 뒤쪽 (얼굴 뒤로 보이는 부분)
      `<path d="M${L - 6} 112 Q100 96 ${R + 6} 112 L${R + 12} 252 Q100 268 ${L - 12} 252 Z" fill="${P}"/>` +
      [140, 176, 214].map(y => `<path d="M${L - 8} ${y} Q100 ${y + 6} ${R + 8} ${y}" stroke="${PD}" stroke-width="2.4" fill="none"/>`).join("") +
      `<ellipse cx="${L + 6}" cy="172" rx="9" ry="56" fill="#fff" opacity=".14"/>` +
      `<path d="M${L - 9} 160 Q100 166 ${R + 9} 160" stroke="#e9edf3" stroke-width="6" fill="none"/>` +   // 반사 띠
      `<path d="M100 112 L100 258" stroke="#7a2d08" stroke-width="2.6"/><rect x="97.5" y="120" width="5" height="11" rx="2" fill="#e9edf3"/>` +
      rect(L + 2, 124, 16, 10, 3, PD) + rect(R - 18, 124, 16, 10, 3, PD) +
      sleeveLong(P, PD, 10, 90) +
      rect(ax - 5, 140, 30, 6, 2, "#e9edf3") + rect(bx - 5, 140, 30, 6, 2, "#e9edf3") +
      `<ellipse cx="${ax + 10}" cy="204" rx="12" ry="13" fill="${MITT}"/><ellipse cx="${bx + 10}" cy="204" rx="12" ry="13" fill="${MITT}"/>` +
      `<ellipse cx="${ax + 21}" cy="199" rx="4.5" ry="7.5" fill="${MITT}"/><ellipse cx="${bx - 1}" cy="199" rx="4.5" ry="7.5" fill="${MITT}"/>`;
    front =
      `<path fill-rule="evenodd" fill="${P}" d="M52 62 a48 51 0 1 0 96 0 a48 51 0 1 0 -96 0 Z M64.5 68 a35.5 36.5 0 1 0 71 0 a35.5 36.5 0 1 0 -71 0 Z"/>` +
      `<ellipse cx="100" cy="68" rx="40" ry="41" fill="none" stroke="${FUR}" stroke-width="9"/>` +
      `<ellipse cx="100" cy="68" rx="40" ry="41" fill="none" stroke="#d3c2a0" stroke-width="2" stroke-dasharray="3 4"/>` +
      `<rect x="56" y="38" width="88" height="9" rx="4.5" fill="#2b2f3a"/>` +
      `<rect x="75" y="30" width="23" height="18" rx="8" fill="#9fe0f5" stroke="#2b2f3a" stroke-width="3"/><rect x="102" y="30" width="23" height="18" rx="8" fill="#9fe0f5" stroke="#2b2f3a" stroke-width="3"/>` +
      `<path d="M80 36 q3 -3 8 -2 M107 36 q3 -3 8 -2" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>`;
  } else {   // 패딩 · 목도리
    const Q = [132, 152, 172, 192];
    body =
      legsLong("#3b3f4c") + shoes("#e9e9ee") +
      `<path d="M${L - 3} 112 Q100 98 ${R + 3} 112 L${R + 7} 206 Q100 224 ${L - 7} 206 Z" fill="#2e6b57"/>` +
      Q.map(y => `<path d="M${L - 5} ${y} Q100 ${y + 6} ${R + 5} ${y}" stroke="#1f4d3e" stroke-width="2.4" fill="none"/>`).join("") +
      `<path d="M100 112 L100 215" stroke="#bcd3c8" stroke-width="1.8"/>` +
      `<ellipse cx="${L + 10}" cy="150" rx="8" ry="40" fill="#fff" opacity=".12"/>` +
      sleeveLong("#2e6b57", "#1f4d3e", 8, 84) +
      [128, 150, 172].map(y => `<path d="M${ax - 4} ${y} h28 M${bx - 4} ${y} h28" stroke="#1f4d3e" stroke-width="2.2"/>`).join("");
    neckTop =
      rect(78, 95, 44, 19, 9, "#eab53f") + rect(103, 108, 15, 54, 5, "#eab53f") +
      `<path d="M88 96 v17 M98 96 v18 M110 96 v17" stroke="#c48a1e" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M103 126 h15 M103 142 h15" stroke="#c48a1e" stroke-width="2.4"/>` +
      `<path d="M106 162 v7 M111 162 v7 M116 162 v7" stroke="#eab53f" stroke-width="2.4" stroke-linecap="round"/>`;
  }

  const backHair = f ? `<path d="M60 64 C54 22 146 22 140 64 L148 134 Q100 146 52 134 Z" fill="${HRD}"/>` : "";
  const frontHair = f
    ? `<path d="M61 68 C55 26 86 16 106 20 C130 23 146 42 139 70 C137 54 128 44 113 42 C100 54 80 52 66 74 Z" fill="${HR}"/>`
    : `<path d="M64 62 C58 30 84 18 106 22 C128 24 143 42 136 64 C132 52 124 45 112 42 C98 50 78 48 64 62 Z" fill="${HR}"/>`;
  const face =
    `<circle cx="66" cy="68" r="6.5" fill="${SK}"/><circle cx="134" cy="68" r="6.5" fill="${SK}"/>` +
    `<circle cx="100" cy="64" r="35" fill="url(#avFace)"/>` +
    `<circle cx="79" cy="77" r="5.5" fill="#f29b8b" opacity=".35"/><circle cx="121" cy="77" r="5.5" fill="#f29b8b" opacity=".35"/>` +
    `<ellipse cx="88" cy="67" rx="3.4" ry="4.4" fill="#2a2320"/><ellipse cx="112" cy="67" rx="3.4" ry="4.4" fill="#2a2320"/>` +
    `<circle cx="89.2" cy="65.4" r="1.2" fill="#fff"/><circle cx="113.2" cy="65.4" r="1.2" fill="#fff"/>` +
    `<path d="M81 57 Q88 53 95 57 M105 57 Q112 53 119 57" stroke="${HRD}" stroke-width="2.6" fill="none" stroke-linecap="round"/>` +
    `<path d="M100 71 q-2.5 5 1 6.5" stroke="${SKD}" stroke-width="1.8" fill="none" stroke-linecap="round"/>` +
    (f
      ? `<path d="M84.8 66 l-2.8 0.8 M115.2 66 l2.8 0.8" stroke="#2a2320" stroke-width="1.6" stroke-linecap="round"/><path d="M91 80 Q100 87 109 80" stroke="#d9627a" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
      : `<path d="M91 80 Q100 87 109 80" stroke="#b5654a" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);

  return `<svg viewBox="0 0 200 330" xmlns="http://www.w3.org/2000/svg" focusable="false">` +
    `<defs><linearGradient id="avBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ea3f0"/><stop offset="1" stop-color="#3d7be0"/></linearGradient>` +
    `<radialGradient id="avFace" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fbd7b9"/><stop offset="1" stop-color="${SK}"/></radialGradient></defs>` +
    `<rect width="200" height="330" rx="22" fill="url(#avBg)"/>` +
    `<ellipse cx="100" cy="313" rx="54" ry="7" fill="#000" opacity=".18"/>` +
    backHair +
    rect(90, 92, 20, 20, 6, SKD) +
    body + neckTop + face + frontHair + front +
    `</svg>`;
}

function renderAvatar(outfit) {
  lastOutfit = outfit;
  const box = $("avatar");
  box.innerHTML = avatarSVG(outfit, gender);   // 코드 안에서 직접 만든 그림이라 안전함
  box.setAttribute("aria-label", (gender === "female" ? "여성" : "남성") + " 아바타가 " + outfit + " 차림을 하고 있어요");
}

document.querySelectorAll(".gender button").forEach(btn => {
  btn.addEventListener("click", () => {
    gender = btn.dataset.g;
    document.querySelectorAll(".gender button").forEach(x => x.setAttribute("aria-pressed", x === btn ? "true" : "false"));
    if (lastOutfit) renderAvatar(lastOutfit);
  });
});
