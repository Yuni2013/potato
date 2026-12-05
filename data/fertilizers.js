/*
 * 비료 데이터 목록
 * 새 비료를 추가할 때 이 배열에 객체 하나를 추가하면 됩니다.
 *
 * 필수 항목:
 * id, name, icon, description, price, growthMultiplier
 * growthMultiplier가 0.5라면 남은 성장 시간이 절반으로 줄어듭니다.
 */
window.FERTILIZER_DATA = [
  {
    id: "basic_fertilizer",
    name: "기본 비료",
    icon: "🧪",
    description: "남은 성장 시간을 50% 단축합니다.",
    price: 20,
    growthMultiplier: 0.5
  }
];
