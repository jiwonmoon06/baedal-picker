/* ============================================================
   menus.js - 메뉴 데이터 (백엔드/DB 대신 사용하는 정적 데이터)
   price   : 1인 기준 평균 가격(원, 샘플 값)
   tastes  : spicy(매콤) / rich(진하고 든든) / light(담백)
   serves  : 어울리는 인원 (1 = 혼자, 2 = 둘이, 3 = 3명 이상)
   moods   : stress / tired / hangover / diet / reward
   minutes : "평소(한가한 시간대, 맑은 날) 기준" 배달 소요 시간(분, 추정값)
             → 화면에는 script.js 의 실시간 보정(시간대·날씨)을 곱한 값이 표시된다
   ============================================================ */
const MENUS = [
  { id: 1,  name: "떡볶이",       emoji: "🌶️", category: "분식",     price: 9000,  tastes: ["spicy"],        serves: [1, 2],    moods: ["stress", "reward"],    minutes: 25, desc: "쫄깃한 떡에 매콤달콤 소스, 순대와 튀김 추가는 필수" },
  { id: 2,  name: "김밥",         emoji: "🍙", category: "분식",     price: 8000,  tastes: ["light"],        serves: [1],       moods: ["tired", "diet"],       minutes: 20, desc: "부담 없이 빨리 오는 가벼운 한 끼 (2줄 기준)" },
  { id: 3,  name: "순대국",       emoji: "🍲", category: "한식",     price: 9500,  tastes: ["rich"],         serves: [1],       moods: ["hangover", "tired"],   minutes: 30, desc: "뜨끈하고 진한 국물로 속을 풀어주는 국밥" },
  { id: 4,  name: "김치찌개",     emoji: "🥘", category: "한식",     price: 9000,  tastes: ["spicy"],        serves: [1, 2],    moods: ["hangover", "tired"],   minutes: 30, desc: "밥 한 공기 뚝딱, 익은 김치의 칼칼한 맛" },
  { id: 5,  name: "제육덮밥",     emoji: "🍛", category: "한식",     price: 9500,  tastes: ["spicy"],        serves: [1],       moods: ["stress", "tired"],     minutes: 25, desc: "불맛 나는 매콤 제육을 밥 위에 듬뿍" },
  { id: 6,  name: "비빔밥",       emoji: "🥗", category: "한식",     price: 9000,  tastes: ["light"],        serves: [1],       moods: ["diet", "tired"],       minutes: 30, desc: "나물과 고추장으로 균형 잡힌 한 그릇" },
  { id: 7,  name: "감자탕",       emoji: "🍖", category: "한식",     price: 12000, tastes: ["spicy", "rich"], serves: [2, 3],   moods: ["hangover", "stress"],  minutes: 40, desc: "얼큰한 국물과 부드러운 뼈고기, 마무리 볶음밥까지" },
  { id: 8,  name: "닭갈비",       emoji: "🔥", category: "한식",     price: 13000, tastes: ["spicy"],        serves: [2, 3],    moods: ["stress", "reward"],    minutes: 40, desc: "철판에 볶아 먹는 매콤한 닭갈비와 치즈 추가" },
  { id: 9,  name: "보쌈",         emoji: "🥬", category: "족발·보쌈", price: 15000, tastes: ["rich"],         serves: [2, 3],    moods: ["reward", "tired"],     minutes: 40, desc: "부드러운 수육을 김치와 쌈에 싸서" },
  { id: 10, name: "족발",         emoji: "🍖", category: "족발·보쌈", price: 17000, tastes: ["rich"],         serves: [2, 3],    moods: ["reward", "stress"],    minutes: 40, desc: "쫀득한 껍질과 고소한 살코기, 야식으로도 좋아요" },
  { id: 11, name: "후라이드치킨", emoji: "🍗", category: "치킨",     price: 10000, tastes: ["rich"],         serves: [2, 3],    moods: ["reward"],              minutes: 40, desc: "겉바속촉 기본 중의 기본" },
  { id: 12, name: "양념치킨",     emoji: "🍗", category: "치킨",     price: 10500, tastes: ["spicy", "rich"], serves: [2, 3],   moods: ["stress", "reward"],    minutes: 40, desc: "달콤매콤 양념이 듬뿍 발린 치킨" },
  { id: 13, name: "간장치킨",     emoji: "🍗", category: "치킨",     price: 10500, tastes: ["rich"],         serves: [2, 3],    moods: ["reward"],              minutes: 40, desc: "짭조름 달콤한 간장 소스, 맵찔이도 안심" },
  { id: 14, name: "짜장면",       emoji: "🍜", category: "중식",     price: 8000,  tastes: ["rich"],         serves: [1, 2],    moods: ["tired", "reward"],     minutes: 30, desc: "배달 음식의 정석, 진한 춘장 소스" },
  { id: 15, name: "짬뽕",         emoji: "🍜", category: "중식",     price: 9500,  tastes: ["spicy"],        serves: [1, 2],    moods: ["hangover", "stress"],  minutes: 30, desc: "해물 가득 얼큰한 불맛 국물" },
  { id: 16, name: "마라탕",       emoji: "🥢", category: "중식",     price: 13000, tastes: ["spicy"],        serves: [1, 2],    moods: ["stress"],              minutes: 35, desc: "얼얼하고 매운 맛에 원하는 재료를 골라 담아서" },
  { id: 17, name: "탕수육",       emoji: "🥡", category: "중식",     price: 12000, tastes: ["rich"],         serves: [2, 3],    moods: ["reward"],              minutes: 35, desc: "바삭한 튀김에 새콤달콤 소스, 부먹 찍먹 취향대로" },
  { id: 18, name: "볶음밥",       emoji: "🍚", category: "중식",     price: 9000,  tastes: ["rich"],         serves: [1],       moods: ["tired"],               minutes: 30, desc: "불향 가득 고슬고슬한 한 그릇" },
  { id: 19, name: "초밥",         emoji: "🍣", category: "일식",     price: 16000, tastes: ["light"],        serves: [1, 2],    moods: ["reward", "diet"],      minutes: 35, desc: "신선한 생선회와 밥으로 깔끔하게" },
  { id: 20, name: "돈카츠",       emoji: "🍱", category: "일식",     price: 11000, tastes: ["rich"],         serves: [1, 2],    moods: ["reward", "tired"],     minutes: 30, desc: "두툼하고 바삭한 튀김옷, 소스는 취향껏" },
  { id: 21, name: "연어덮밥",     emoji: "🍣", category: "일식",     price: 14000, tastes: ["light"],        serves: [1],       moods: ["diet", "reward"],      minutes: 30, desc: "신선한 연어와 간장 소스를 올린 덮밥" },
  { id: 22, name: "라멘",         emoji: "🍜", category: "일식",     price: 11000, tastes: ["rich"],         serves: [1],       moods: ["tired", "hangover"],   minutes: 30, desc: "진한 돈코츠 국물과 쫄깃한 면" },
  { id: 23, name: "파스타",       emoji: "🍝", category: "양식",     price: 13000, tastes: ["rich"],         serves: [1, 2],    moods: ["reward"],              minutes: 35, desc: "크림, 토마토, 오일 중에 고르는 즐거움" },
  { id: 24, name: "샐러드",       emoji: "🥗", category: "양식",     price: 11000, tastes: ["light"],        serves: [1],       moods: ["diet"],                minutes: 25, desc: "신선한 채소와 단백질로 가볍게" },
  { id: 25, name: "리조또",       emoji: "🍚", category: "양식",     price: 12000, tastes: ["rich"],         serves: [1],       moods: ["tired"],               minutes: 35, desc: "크리미하고 따뜻한 한 그릇" },
  { id: 26, name: "스테이크",     emoji: "🥩", category: "양식",     price: 20000, tastes: ["rich"],         serves: [1, 2],    moods: ["reward"],              minutes: 45, desc: "오늘은 나에게 주는 선물" },
  { id: 27, name: "페퍼로니피자", emoji: "🍕", category: "피자",     price: 13000, tastes: ["rich"],         serves: [2, 3],    moods: ["reward"],              minutes: 35, desc: "짭짤한 페퍼로니와 쭉 늘어나는 치즈" },
  { id: 28, name: "불고기피자",   emoji: "🍕", category: "피자",     price: 14000, tastes: ["rich"],         serves: [2, 3],    moods: ["reward", "tired"],     minutes: 35, desc: "달콤한 불고기 토핑, 누구나 좋아하는 맛" },
  { id: 29, name: "치즈버거 세트", emoji: "🍔", category: "버거",    price: 8500,  tastes: ["rich"],         serves: [1],       moods: ["tired", "reward"],     minutes: 25, desc: "패티와 치즈, 감자튀김까지 든든하게" },
  { id: 30, name: "치킨버거",     emoji: "🍔", category: "버거",     price: 8000,  tastes: ["spicy"],        serves: [1],       moods: ["stress"],              minutes: 25, desc: "매콤한 치킨 패티가 들어간 버거" },
  { id: 31, name: "샌드위치",     emoji: "🥪", category: "양식",     price: 7500,  tastes: ["light"],        serves: [1],       moods: ["diet", "tired"],       minutes: 20, desc: "가볍게 먹고 싶을 때 가장 빠른 선택" },
  { id: 32, name: "쌀국수",       emoji: "🍜", category: "아시안",   price: 11000, tastes: ["light"],        serves: [1, 2],    moods: ["hangover", "diet"],    minutes: 30, desc: "맑고 깊은 국물로 속이 편안한 한 끼" },
  { id: 33, name: "팟타이",       emoji: "🍤", category: "아시안",   price: 12000, tastes: ["light"],        serves: [1, 2],    moods: ["diet", "reward"],      minutes: 30, desc: "새우와 땅콩, 새콤달콤한 태국식 볶음면" },
  { id: 35, name: "칼국수",       emoji: "🍜", category: "한식",     price: 9500,  tastes: ["light"],        serves: [1, 2],    moods: ["tired", "hangover"],   minutes: 30, desc: "따뜻하고 담백한 국물에 쫄깃한 면발" },
  { id: 36, name: "삼계탕",       emoji: "🍗", category: "한식",     price: 17000, tastes: ["light"],        serves: [1],       moods: ["tired", "diet"],       minutes: 40, desc: "푹 고아 낸 닭 한 마리로 든든하게 보양" },
  { id: 34, name: "카레",         emoji: "🍛", category: "아시안",   price: 9500,  tastes: ["rich"],         serves: [1],       moods: ["tired"],               minutes: 30, desc: "향신료 향이 진한 따뜻한 카레와 밥" }
];

// 카테고리 목록 (필터 칩을 만들 때 사용)
const CATEGORIES = ["한식", "중식", "일식", "양식", "분식", "치킨", "피자", "족발·보쌈", "버거", "아시안"];
const TASTE_LABEL = { spicy: "매콤", rich: "든든·진한", light: "담백" };
const MOOD_LABEL = { stress: "스트레스 풀기", tired: "지친 날", hangover: "해장", diet: "가볍게", reward: "나에게 보상" };

/* ============================================================
   가격 데이터 출처
   - official : 한국소비자원 가격정보 종합포털 '참가격'의 공표 통계를 사용한 값.
                ※ 참가격은 "식당 매장 판매가" 평균이며 배달앱 가격(보통 더 높음)은 아님.
   - sample   : 공개된 통계를 찾지 못해 직접 정한 예시 가격.
   ============================================================ */
const PRICE_STATS = {
  2:  { price: 7846,  note: "참가격 서울 2026.9 김밥 1줄 3,923원 × 2줄(계산값)" },
  4:  { price: 9080,  note: "참가격 전국 평균 2026.8 김치찌개 백반 9,080원" },
  6:  { price: 12000, note: "참가격 서울 2026.9 비빔밥 12,000원" },
  14: { price: 7577,  note: "참가격 서울 2025.8 자장면 7,577원" },
  35: { price: 10038, note: "참가격 서울 2026.9 칼국수 10,038원" },
  36: { price: 18000, note: "참가격 서울 2025.8 삼계탕 약 18,000원" }
};
MENUS.forEach((m) => {
  const s = PRICE_STATS[m.id];
  if (s) { m.price = s.price; m.priceSource = "official"; m.priceNote = s.note; }
  else   { m.priceSource = "sample"; m.priceNote = "공개 통계가 없어 정한 예시 가격"; }
});
MENUS.sort((a, b) => a.id - b.id);

/* ============================================================
   열량(kcal) 데이터
   1인분 기준의 "대략적인 추정값"이다. 공식 통계가 아니며 가게·양·토핑에 따라 달라진다.
   (예: 김밥은 2줄, 초밥은 10개, 피자는 3조각 기준)
   ============================================================ */
const KCAL = {
  1: 600,  2: 700,  3: 650,  4: 600,  5: 750,  6: 640,  7: 700,  8: 650,  9: 650,
  10: 700, 11: 700, 12: 780, 13: 720, 14: 800, 15: 700, 16: 700, 17: 650, 18: 800,
  19: 500, 20: 850, 21: 650, 22: 650, 23: 750, 24: 350, 25: 700, 26: 750, 27: 800,
  28: 780, 29: 1000, 30: 520, 31: 400, 32: 500, 33: 650, 34: 750, 35: 600, 36: 900
};
MENUS.forEach((m) => { m.kcal = KCAL[m.id]; });
