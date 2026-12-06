/*
 * 감자 데이터 목록
 * 새 감자를 추가할 때 이 배열에 객체 하나를 추가하면 됩니다.
 * image는 저장소의 이미지 경로이며, 이미지가 없으면 icon 이모지를 표시합니다.
 * growthMs는 성장에 필요한 시간(밀리초)입니다.
 *
 * 가격과 성장 시간은 초기 테스트용 임시 밸런스입니다.
 */
window.POTATO_DATA = [
  { id: "basic", name: "기본 감자", icon: "🥔", image: "assets/potatoes/basic.png", description: "평범하고 튼튼한 감자.", growthMs: 30000, sellPrice: 30, seedPrice: 15 },
  { id: "golden", name: "황금 감자", icon: "🌟", image: "assets/potatoes/golden.png", description: "황금빛으로 빛나는 감자.", growthMs: 45000, sellPrice: 60, seedPrice: 30 },
  { id: "purple", name: "보라 감자", icon: "🟣", image: "assets/potatoes/purple.png", description: "신비로운 보랏빛 감자.", growthMs: 45000, sellPrice: 50, seedPrice: 25 },
  { id: "ice", name: "얼음 감자", icon: "🧊", image: "assets/potatoes/ice.png", description: "차가운 얼음 결정이 맺힌 감자.", growthMs: 60000, sellPrice: 70, seedPrice: 35 },
  { id: "fire", name: "불꽃 감자", icon: "🔥", image: "assets/potatoes/fire.png", description: "불꽃처럼 붉게 빛나는 감자.", growthMs: 60000, sellPrice: 75, seedPrice: 38 },
  { id: "poison", name: "독 감자", icon: "☠️", image: "assets/potatoes/poison.png", description: "독특한 빛깔을 가진 감자.", growthMs: 50000, sellPrice: 65, seedPrice: 33 },
  { id: "giant", name: "거대 감자", icon: "🪨", image: "assets/potatoes/giant.png", description: "크고 묵직하게 자라는 감자.", growthMs: 90000, sellPrice: 120, seedPrice: 60 },
  { id: "crystal", name: "수정 감자", icon: "💎", image: "assets/potatoes/crystal.png", description: "수정처럼 반짝이는 감자.", growthMs: 120000, sellPrice: 180, seedPrice: 90 }
];
