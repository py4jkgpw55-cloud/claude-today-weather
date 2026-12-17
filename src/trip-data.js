// [src/trip-data.js] 여행 칸에서 고를 수 있는 나라와 지역(좌표)
// 일반 스크립트라서 파일을 더블클릭해서 열어도 동작함. 다른 파일의 함수·변수를 그대로 씀.
//
// Open-Meteo는 전 세계 어디든 위도·경도만 주면 날씨를 알려 주지만, "나라 목록"을 따로 주지는 않음.
// 그래서 인기 여행지 나라와 대표 지역을 여기에 직접 적어 두고, 위치가 맞는지는
// Open-Meteo 지오코딩(검색) 서비스로 하나씩 확인했음. en은 확인에 쓴 영어 이름.

const TRIP_COUNTRIES = [
  { code: "JP", name: "일본", regions: [
    { name: "도쿄", en: "Tokyo", lat: 35.6762, lon: 139.6503 },
    { name: "오사카", en: "Osaka", lat: 34.6937, lon: 135.5023 },
    { name: "교토", en: "Kyoto", lat: 35.0116, lon: 135.7681 },
    { name: "후쿠오카", en: "Fukuoka", lat: 33.5904, lon: 130.4017 },
    { name: "삿포로", en: "Sapporo", lat: 43.0618, lon: 141.3545 },
    { name: "나고야", en: "Nagoya", lat: 35.1815, lon: 136.9066 },
    { name: "오키나와(나하)", en: "Naha", lat: 26.2124, lon: 127.6809 }
  ]},
  { code: "CN", name: "중국", regions: [
    { name: "베이징", en: "Beijing", lat: 39.9042, lon: 116.4074 },
    { name: "상하이", en: "Shanghai", lat: 31.2304, lon: 121.4737 },
    { name: "광저우", en: "Guangzhou", lat: 23.1291, lon: 113.2644 },
    { name: "선전", en: "Shenzhen", lat: 22.5431, lon: 114.0579 },
    { name: "청두", en: "Chengdu", lat: 30.5728, lon: 104.0668 },
    { name: "시안", en: "Xi'an", lat: 34.3416, lon: 108.9398 }
  ]},
  { code: "TW", name: "대만", regions: [
    { name: "타이베이", en: "Taipei", lat: 25.0330, lon: 121.5654 },
    { name: "타이중", en: "Taichung", lat: 24.1477, lon: 120.6736 },
    { name: "가오슝", en: "Kaohsiung", lat: 22.6273, lon: 120.3014 },
    { name: "화롄", en: "Hualien", lat: 23.9872, lon: 121.6015 }
  ]},
  { code: "TH", name: "태국", regions: [
    { name: "방콕", en: "Bangkok", lat: 13.7563, lon: 100.5018 },
    { name: "치앙마이", en: "Chiang Mai", lat: 18.7883, lon: 98.9853 },
    { name: "푸껫", en: "Phuket", lat: 7.8804, lon: 98.3923 },
    { name: "파타야", en: "Pattaya", lat: 12.9236, lon: 100.8825 },
    { name: "크라비", en: "Krabi", lat: 8.0863, lon: 98.9063 }
  ]},
  { code: "VN", name: "베트남", regions: [
    { name: "하노이", en: "Hanoi", lat: 21.0278, lon: 105.8342 },
    { name: "다낭", en: "Da Nang", lat: 16.0544, lon: 108.2022 },
    { name: "호찌민", en: "Ho Chi Minh City", lat: 10.8231, lon: 106.6297 },
    { name: "나트랑", en: "Nha Trang", lat: 12.2388, lon: 109.1967 },
    { name: "푸꾸옥", en: "Phu Quoc", lat: 10.2899, lon: 103.9840 }
  ]},
  { code: "PH", name: "필리핀", regions: [
    { name: "마닐라", en: "Manila", lat: 14.5995, lon: 120.9842 },
    { name: "세부", en: "Cebu City", lat: 10.3157, lon: 123.8854 },
    { name: "보라카이", en: "Boracay", lat: 11.9674, lon: 121.9248 },
    { name: "보홀(탁빌라란)", en: "Tagbilaran", lat: 9.6500, lon: 123.8500 }
  ]},
  { code: "SG", name: "싱가포르", regions: [
    { name: "싱가포르", en: "Singapore", lat: 1.3521, lon: 103.8198 }
  ]},
  { code: "MY", name: "말레이시아", regions: [
    { name: "쿠알라룸푸르", en: "Kuala Lumpur", lat: 3.1390, lon: 101.6869 },
    { name: "코타키나발루", en: "Kota Kinabalu", lat: 5.9804, lon: 116.0735 },
    { name: "페낭(조지타운)", en: "George Town", lat: 5.4141, lon: 100.3288 },
    { name: "랑카위", en: "Langkawi", lat: 6.3500, lon: 99.8000 }
  ]},
  { code: "ID", name: "인도네시아", regions: [
    { name: "자카르타", en: "Jakarta", lat: -6.2088, lon: 106.8456 },
    { name: "발리(덴파사르)", en: "Denpasar", lat: -8.6705, lon: 115.2126 },
    { name: "족자카르타", en: "Yogyakarta", lat: -7.7956, lon: 110.3695 },
    { name: "수라바야", en: "Surabaya", lat: -7.2575, lon: 112.7521 }
  ]},
  { code: "MN", name: "몽골", regions: [
    { name: "울란바토르", en: "Ulaanbaatar", lat: 47.8864, lon: 106.9057 }
  ]},
  { code: "NP", name: "네팔", regions: [
    { name: "카트만두", en: "Kathmandu", lat: 27.7172, lon: 85.3240 },
    { name: "포카라", en: "Pokhara", lat: 28.2096, lon: 83.9856 }
  ]},
  { code: "IN", name: "인도", regions: [
    { name: "뉴델리", en: "New Delhi", lat: 28.6139, lon: 77.2090 },
    { name: "뭄바이", en: "Mumbai", lat: 19.0760, lon: 72.8777 },
    { name: "자이푸르", en: "Jaipur", lat: 26.9124, lon: 75.7873 },
    { name: "아그라", en: "Agra", lat: 27.1767, lon: 78.0081 },
    { name: "바라나시", en: "Varanasi", lat: 25.3176, lon: 82.9739 },
    { name: "방갈로르", en: "Bengaluru", lat: 12.9716, lon: 77.5946 }
  ]},
  { code: "AE", name: "아랍에미리트", regions: [
    { name: "두바이", en: "Dubai", lat: 25.2048, lon: 55.2708 },
    { name: "아부다비", en: "Abu Dhabi", lat: 24.4539, lon: 54.3773 },
    { name: "샤르자", en: "Sharjah", lat: 25.3463, lon: 55.4209 }
  ]},
  { code: "TR", name: "튀르키예", regions: [
    { name: "이스탄불", en: "Istanbul", lat: 41.0082, lon: 28.9784 },
    { name: "앙카라", en: "Ankara", lat: 39.9334, lon: 32.8597 },
    { name: "안탈리아", en: "Antalya", lat: 36.8969, lon: 30.7133 },
    { name: "카파도키아(괴레메)", en: "Goreme", lat: 38.6431, lon: 34.8289 },
    { name: "이즈미르", en: "Izmir", lat: 38.4237, lon: 27.1428 }
  ]},
  { code: "EG", name: "이집트", regions: [
    { name: "카이로", en: "Cairo", lat: 30.0444, lon: 31.2357 },
    { name: "룩소르", en: "Luxor", lat: 25.6872, lon: 32.6396 },
    { name: "아스완", en: "Aswan", lat: 24.0889, lon: 32.8998 },
    { name: "알렉산드리아", en: "Alexandria", lat: 31.2001, lon: 29.9187 },
    { name: "샤름엘셰이크", en: "Sharm el-Sheikh", lat: 27.9158, lon: 34.3300 }
  ]},
  { code: "GB", name: "영국", regions: [
    { name: "런던", en: "London", lat: 51.5074, lon: -0.1278 },
    { name: "에든버러", en: "Edinburgh", lat: 55.9533, lon: -3.1883 },
    { name: "맨체스터", en: "Manchester", lat: 53.4808, lon: -2.2426 },
    { name: "리버풀", en: "Liverpool", lat: 53.4084, lon: -2.9916 },
    { name: "옥스퍼드", en: "Oxford", lat: 51.7520, lon: -1.2577 }
  ]},
  { code: "FR", name: "프랑스", regions: [
    { name: "파리", en: "Paris", lat: 48.8566, lon: 2.3522 },
    { name: "니스", en: "Nice", lat: 43.7102, lon: 7.2620 },
    { name: "리옹", en: "Lyon", lat: 45.7640, lon: 4.8357 },
    { name: "마르세유", en: "Marseille", lat: 43.2965, lon: 5.3698 },
    { name: "보르도", en: "Bordeaux", lat: 44.8378, lon: -0.5792 },
    { name: "스트라스부르", en: "Strasbourg", lat: 48.5734, lon: 7.7521 }
  ]},
  { code: "DE", name: "독일", regions: [
    { name: "베를린", en: "Berlin", lat: 52.5200, lon: 13.4050 },
    { name: "뮌헨", en: "Munich", lat: 48.1351, lon: 11.5820 },
    { name: "프랑크푸르트", en: "Frankfurt", lat: 50.1109, lon: 8.6821 },
    { name: "함부르크", en: "Hamburg", lat: 53.5511, lon: 9.9937 },
    { name: "쾰른", en: "Cologne", lat: 50.9375, lon: 6.9603 }
  ]},
  { code: "IT", name: "이탈리아", regions: [
    { name: "로마", en: "Rome", lat: 41.9028, lon: 12.4964 },
    { name: "밀라노", en: "Milan", lat: 45.4642, lon: 9.1900 },
    { name: "베네치아", en: "Venice", lat: 45.4408, lon: 12.3155 },
    { name: "피렌체", en: "Florence", lat: 43.7696, lon: 11.2558 },
    { name: "나폴리", en: "Naples", lat: 40.8518, lon: 14.2681 },
    { name: "팔레르모", en: "Palermo", lat: 38.1157, lon: 13.3615 }
  ]},
  { code: "ES", name: "스페인", regions: [
    { name: "마드리드", en: "Madrid", lat: 40.4168, lon: -3.7038 },
    { name: "바르셀로나", en: "Barcelona", lat: 41.3874, lon: 2.1686 },
    { name: "세비야", en: "Seville", lat: 37.3891, lon: -5.9845 },
    { name: "발렌시아", en: "Valencia", lat: 39.4699, lon: -0.3763 },
    { name: "말라가", en: "Malaga", lat: 36.7213, lon: -4.4214 },
    { name: "그라나다", en: "Granada", lat: 37.1773, lon: -3.5986 }
  ]},
  { code: "CH", name: "스위스", regions: [
    { name: "취리히", en: "Zurich", lat: 47.3769, lon: 8.5417 },
    { name: "제네바", en: "Geneva", lat: 46.2044, lon: 6.1432 },
    { name: "루체른", en: "Lucerne", lat: 47.0502, lon: 8.3093 },
    { name: "베른", en: "Bern", lat: 46.9480, lon: 7.4474 },
    { name: "인터라켄", en: "Interlaken", lat: 46.6863, lon: 7.8632 },
    { name: "체르마트", en: "Zermatt", lat: 46.0207, lon: 7.7491 }
  ]},
  { code: "US", name: "미국", regions: [
    { name: "뉴욕", en: "New York", lat: 40.7128, lon: -74.0060 },
    { name: "로스앤젤레스", en: "Los Angeles", lat: 34.0522, lon: -118.2437 },
    { name: "샌프란시스코", en: "San Francisco", lat: 37.7749, lon: -122.4194 },
    { name: "라스베이거스", en: "Las Vegas", lat: 36.1699, lon: -115.1398 },
    { name: "시카고", en: "Chicago", lat: 41.8781, lon: -87.6298 },
    { name: "마이애미", en: "Miami", lat: 25.7617, lon: -80.1918 },
    { name: "시애틀", en: "Seattle", lat: 47.6062, lon: -122.3321 },
    { name: "하와이(호놀룰루)", en: "Honolulu", lat: 21.3099, lon: -157.8581 }
  ]},
  { code: "CA", name: "캐나다", regions: [
    { name: "토론토", en: "Toronto", lat: 43.6532, lon: -79.3832 },
    { name: "밴쿠버", en: "Vancouver", lat: 49.2827, lon: -123.1207 },
    { name: "몬트리올", en: "Montreal", lat: 45.5017, lon: -73.5673 },
    { name: "캘거리", en: "Calgary", lat: 51.0447, lon: -114.0719 },
    { name: "퀘벡시티", en: "Quebec", lat: 46.8139, lon: -71.2080 },
    { name: "오타와", en: "Ottawa", lat: 45.4215, lon: -75.6972 }
  ]},
  { code: "MX", name: "멕시코", regions: [
    { name: "멕시코시티", en: "Mexico City", lat: 19.4326, lon: -99.1332 },
    { name: "칸쿤", en: "Cancun", lat: 21.1619, lon: -86.8515 },
    { name: "과달라하라", en: "Guadalajara", lat: 20.6597, lon: -103.3496 },
    { name: "오악사카", en: "Oaxaca", lat: 17.0732, lon: -96.7266 },
    { name: "툴룸", en: "Tulum", lat: 20.2114, lon: -87.4654 }
  ]},
  { code: "BR", name: "브라질", regions: [
    { name: "리우데자네이루", en: "Rio de Janeiro", lat: -22.9068, lon: -43.1729 },
    { name: "상파울루", en: "Sao Paulo", lat: -23.5505, lon: -46.6333 },
    { name: "브라질리아", en: "Brasilia", lat: -15.7939, lon: -47.8828 },
    { name: "살바도르", en: "Salvador", lat: -12.9777, lon: -38.5016 },
    { name: "포스두이구아수", en: "Foz do Iguacu", lat: -25.5163, lon: -54.5854 }
  ]},
  { code: "AU", name: "호주", regions: [
    { name: "시드니", en: "Sydney", lat: -33.8688, lon: 151.2093 },
    { name: "멜버른", en: "Melbourne", lat: -37.8136, lon: 144.9631 },
    { name: "브리즈번", en: "Brisbane", lat: -27.4698, lon: 153.0251 },
    { name: "퍼스", en: "Perth", lat: -31.9505, lon: 115.8605 },
    { name: "골드코스트", en: "Gold Coast", lat: -28.0167, lon: 153.4000 },
    { name: "케언스", en: "Cairns", lat: -16.9186, lon: 145.7781 }
  ]},
  { code: "NZ", name: "뉴질랜드", regions: [
    { name: "오클랜드", en: "Auckland", lat: -36.8509, lon: 174.7645 },
    { name: "웰링턴", en: "Wellington", lat: -41.2866, lon: 174.7756 },
    { name: "퀸스타운", en: "Queenstown", lat: -45.0312, lon: 168.6626 },
    { name: "크라이스트처치", en: "Christchurch", lat: -43.5321, lon: 172.6362 },
    { name: "로토루아", en: "Rotorua", lat: -38.1368, lon: 176.2497 }
  ]}
];
