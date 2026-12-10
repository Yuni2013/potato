/*
 * 조합 레시피 데이터
 * category는 결과 종류이며 potato / fertilizer / byproduct 중 하나입니다.
 * ingredients는 "종류:ID" 형식의 재료 두 개입니다. 순서는 상관없습니다.
 * result는 결과 아이템 ID입니다.
 *
 * 예시:
 * { id: "fertilizer_potato", ingredients: ["potato:basic", "fertilizer:basic_fertilizer"], result: "fertilizer_potato", category: "potato" }
 * { id: "mysterious_potato", ingredients: ["potato:basic", "byproduct:mystery_residue"], result: "mysterious_potato", category: "potato" }
 * { id: "special_fertilizer", ingredients: ["potato:basic", "fertilizer:basic_fertilizer"], result: "special_fertilizer", category: "fertilizer" }
 *  {
    id: "normal_fertilizer",
    name: "평범한 비료",
    icon: "🧪",
    description: "남은 성장 시간을 20% 단축합니다.",
    price: 20,
    growthMultiplier: 0.80
  } { id: "residue_fertilizer", ingredients: ["byproduct:mystery_residue", "fertilizer:basic_fertilizer"], result: "special_fertilizer", category: "fertilizer" }
 */
window.POTATO_RECIPES = {
  potato: [
    { id: "basic_compressed", ingredients: ["potato:basic", "potato:basic"], result: "compressed" },
    { id: "ice_water", ingredients: ["potato:ice", "potato:fire"], result: "water" },
    { id: "ice_crystal", ingredients: ["potato:ice", "potato:crystal"], result: "ice_crystal" },
    { id: "fire_crystal", ingredients: ["potato:fire", "potato:crystal"], result: "fire_crystal" }
  ],
  fertilizer: [
    { id: "normal_fertilizer", ingredients: ["potato:basic", "fertilizer:basic_fertilizer"], result: "normal_fertilizer", category: "fertilizer" },
    { id: "good_fertilizer", ingredients: ["fertilizer:basic_fertilizer", "fertilizer:basic_fertilizer"], result: "good_fertilizer", category: "fertilizer" },
    { id: "premium_fertilizer", ingredients: ["fertilizer:good_fertilizer", "fertilizer:good_fertilizer"], result: "premium_fertilizer", category: "fertilizer" }
  ],
  byproduct: []
};
