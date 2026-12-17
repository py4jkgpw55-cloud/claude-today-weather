// [src/weather-code.js] 날씨 코드를 글자·아이콘으로 바꾸고, 비·눈·천둥인지 가려내기
// 일반 스크립트라서 파일을 더블클릭해서 열어도 동작함. 다른 파일의 함수·변수를 그대로 씀.

// 날씨 코드 → 한국어
function codeToText(code) {
  if (code === 0 || code === 1) return "맑음";
  if (code === 2) return "구름 조금";
  if (code === 3) return "흐림";
  if (code === 45 || code === 48) return "안개";
  if (code >= 51 && code <= 57) return "이슬비";
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "비";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "눈";
  if (code >= 95 && code <= 99) return "천둥번개";
  return "알 수 없음";
}

// 날씨 코드 → Lucide 아이콘 이름
function codeToIcon(code) {
  if (code === 0 || code === 1) return "sun";
  if (code === 2) return "cloud-sun";
  if (code === 3) return "cloud";
  if (code === 45 || code === 48) return "cloud-fog";
  if (code >= 51 && code <= 57) return "cloud-drizzle";
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "cloud-rain";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "cloud-snow";
  if (code >= 95 && code <= 99) return "cloud-lightning";
  return "circle-help";
}

function isThunder(code) { return code >= 95 && code <= 99; }
function isWetCode(code) {
  return (code >= 51 && code <= 67) || (code >= 71 && code <= 77) || (code >= 80 && code <= 86) || (code >= 95 && code <= 99);
}
