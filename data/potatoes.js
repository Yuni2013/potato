/*
 * 감자 데이터 목록
 * 새 감자를 추가할 때 이 배열에 객체 하나를 추가하면 됩니다.
 * image는 저장소의 이미지 경로이며, 이미지가 없으면 icon 이모지를 표시합니다.
 * growthMs는 성장에 필요한 시간(밀리초)입니다.
 *
 * 가격과 성장 시간은 초기 테스트용 임시 밸런스입니다.
 */
window.POTATO_DATA = [
  { id: "basic", name: "기본 감자", icon: "🥔", image: "assets/potatoes/1.png", description: "평범한 감자다.", growthMs: 30000, sellPrice: 30, seedPrice: 15 },
  { id: "golden", name: "황금 감자", icon: "🌟", image: "assets/potatoes/8.png", description: "금으로 이루어진 것처럼 보인다. 그러나 진짜 금은 아닌 것 같다.", growthMs: 50000, sellPrice: 77, seedPrice: 33 },
  { id: "purple", name: "보라 감자", icon: "🟣", image: "assets/potatoes/7.png", description: "보라색 감자다. 먹어도 되는 건가?", growthMs: 45000, sellPrice: 54, seedPrice: 25 },
  { id: "ice", name: "얼음 감자", icon: "🧊", image: "assets/potatoes/6.png", description: "차갑다.", growthMs: 60000, sellPrice: 79, seedPrice: 35 },
  { id: "fire", name: "불꽃 감자", icon: "🔥", image: "assets/potatoes/5.png", description: "뜨겁다.", growthMs: 60000, sellPrice: 86, seedPrice: 38 },
  { id: "poison", name: "독 감자", icon: "☠️", image: "assets/potatoes/4.png", description: "먹고 100년 뒤 효과가 나타난다. 그래도 굳이 먹지는 말자.", growthMs: 45000, sellPrice: 56, seedPrice: 30 },
  { id: "giant", name: "거대 감자", icon: "🪨", image: "assets/potatoes/3.png", description: "기본 감자에서 크기가 좀 커졌다.", growthMs: 90000, sellPrice: 146, seedPrice: 60 },
  { id: "crystal", name: "수정 감자", icon: "💎", image: "assets/potatoes/2.png", description: "반짝거린다.", growthMs: 120000, sellPrice: 213, seedPrice: 90 }
];
