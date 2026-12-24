/*
 * 감자 데이터 목록
 * 새 감자를 추가할 때 이 배열에 객체 하나를 추가하면 됩니다.
 * image는 저장소의 이미지 경로이며, 이미지가 없으면 icon 이모지를 표시합니다.
 * growthMs는 성장에 필요한 시간(밀리초)입니다.
 *
 * 가격과 성장 시간은 초기 테스트용 임시 밸런스입니다.
 */
window.POTATO_DATA = [
  { id: "basic", name: "기본 감자", icon: "🥔", image: "assets/potatoes/01.png", description: "평범한 감자다.", growthMs: 30000, sellPrice: 30, seedPrice: 15, hasSeed: true, attribute: "기본" },
  { id: "golden", name: "황금 감자", icon: "🌟", image: "assets/potatoes/08.png", description: "금으로 이루어진 것처럼 보인다. 그러나 진짜 금은 아닌 것 같다.", growthMs: 50000, sellPrice: 77, seedPrice: 33, hasSeed: true, attribute: "광물", mutationChancePct: 5 },
  { id: "purple", name: "보라 감자", icon: "🟣", image: "assets/potatoes/07.png", description: "보라색 감자다. 먹어도 되는 건가?", growthMs: 45000, sellPrice: 54, seedPrice: 25, hasSeed: true, attribute: "미분류", mutationChancePct: 3 },
  { id: "ice", name: "얼음 감자", icon: "🧊", image: "assets/potatoes/06.png", description: "차갑다.", growthMs: 60000, sellPrice: 79, seedPrice: 35, hasSeed: true, attribute: "온도", mutationChancePct: 4 },
  { id: "fire", name: "불꽃 감자", icon: "🔥", image: "assets/potatoes/05.png", description: "뜨겁다.", growthMs: 60000, sellPrice: 79, seedPrice: 35, hasSeed: true, attribute: "온도", mutationChancePct: 2 },
  { id: "poison", name: "독 감자", icon: "☠️", image: "assets/potatoes/04.png", description: "먹고 100년 뒤 효과가 나타난다. 그래도 굳이 먹지는 말자.", growthMs: 45000, sellPrice: 56, seedPrice: 30, hasSeed: true, attribute: "특수", mutationChancePct: 1 },
  { id: "giant", name: "거대 감자", icon: "🪨", image: "assets/potatoes/03.png", description: "기본 감자에서 크기가 좀 커졌다.", growthMs: 90000, sellPrice: 146, seedPrice: 60, hasSeed: true, attribute: "특수", mutationChancePct: 5 },
  { id: "crystal", name: "수정 감자", icon: "💎", image: "assets/potatoes/02.png", description: "반짝거린다.", growthMs: 120000, sellPrice: 213, seedPrice: 90, hasSeed: true, attribute: "광물", mutationChancePct: 5 },
  { id: "compressed", name: "압축된 감자", icon: "🥔", image: "assets/potatoes/09.png", description: "강하게 압축되어 작고 단단해졌다.", growthMs: 0, sellPrice: 70, craftOnly: true, seedPrice: 0, hasSeed: false, attribute: "특수" },
  { id: "water", name: "물 감자", icon: "💧", image: "assets/potatoes/10.png", description: "얼음 감자가 불꽃 감자의 열기로 녹아내렸다. 놀랍게도 형체를 유지하고 있다.", growthMs: 0, sellPrice: 180, craftOnly: true, seedPrice: 0, hasSeed: false, attribute: "온도" },
  { id: "ice_crystal", name: "얼음수정 감자", icon: "❄️", image: "assets/potatoes/11.png", description: "푸른 빛으로 빛난다. 냉기가 느껴진다.", growthMs: 0, sellPrice: 320, craftOnly: true, seedPrice: 0, hasSeed: false, attribute: "광물" },
  { id: "fire_crystal", name: "불꽃수정 감자", icon: "🔶", image: "assets/potatoes/12.png", description: "붉은 빛으로 빛난다. 온기가 느껴진다.", growthMs: 0, sellPrice: 320, craftOnly: true, seedPrice: 0, hasSeed: false, attribute: "광물" },
  { id: "mini", name: "미니 감자", icon: "🥔", image: "assets/potatoes/13.png", description: "작은 감자다. 그런데 좀 많이 작은 것 같다.(1㎛)", growthMs: 30000, sellPrice: 40, seedPrice: 20, hasSeed: true, attribute: "미세", mutationChancePct: 5 },
  { id: "mini_water", name: "물", icon: "💧", image: "assets/potatoes/14.png", description: "물. 감자의 약 75%를 차지한다. 화학식은 H₂O.", growthMs: 0, sellPrice: 100, hasSeed: false, craftOnly: true, attribute: "성분", mutationChancePct: 1.25 },
  { id: "starch", name: "녹말", icon: "🥣", image: "assets/potatoes/15.png", description: "녹말. 감자의 약 13~20%를 차지한다. 화학식은 (C₆H₁₀O₅)ₙ.", growthMs: 0, sellPrice: 100, hasSeed: false, craftOnly: true, attribute: "성분", mutationChancePct: 1.25 },
  { id: "vitamin_c", name: "비타민 C", icon: "🍊", image: "assets/potatoes/16.png", description: "비타민 C. 감자에 풍부하게 들어있다. 화학식은 C₆H₈O₆.", growthMs: 0, sellPrice: 100, hasSeed: false, craftOnly: true, attribute: "성분", mutationChancePct: 1.25 },
  { id: "protein", name: "단백질", icon: "💪", image: "assets/potatoes/17.png", description: "단백질. 감자의 약 1.5~2.6%를 차지한다. 아쉽게도 고분자 단백질로, 고정된 화학식이 없다. 참고로 이미지는 파타틴으로 감자의 주요 단백질 중 하나다.", growthMs: 0, sellPrice: 100, hasSeed: false, craftOnly: true, attribute: "성분", mutationChancePct: 1.25 }
];
