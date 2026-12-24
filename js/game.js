(() => {
  "use strict";

  const SAVE_KEY = "potato_save_001";
  const FIELD_SIZE = 4;
  const potatoes = window.POTATO_DATA || [];
  const potatoRecipes = window.POTATO_RECIPES || {};
  const fertilizers = window.FERTILIZER_DATA || [];
  const potatoById = Object.fromEntries(potatoes.map(item => [item.id, item]));
  const fertilizerById = Object.fromEntries(fertilizers.map(item => [item.id, item]));

  const defaultState = () => ({
    version: 1,
    playerName: "농장주",
    coins: 100,
    seeds: { basic: 3 },
    harvested: {},
    fertilizers: {},
    byproducts: {},
    byproductAutoUse: {},
    luckyAuraPending: false,
    stats: { discoveredPotatoes: ["basic"], crafts: 0, harvests: 0, purchases: 0, sales: 0, earnedPT: 0, basicHarvests: 0, researchedPotatoes: 0, mutations: 0 },
    achievements: { claimed: [], hiddenUnlocked: [] },
    unlockedTitles: [],
    equippedTitle: "",
    unlockedShopPotatoes: ["basic"],
    mutationChances: Object.fromEntries(potatoes.filter(p => p.id !== "basic" && (p.hasSeed === true || ["mini_water", "starch", "vitamin_c", "protein"].includes(p.id))).map(p => [p.id, Number(p.mutationChancePct ?? 5)])),
    craftSuccessChancePct: 20,
    pendingCraftResult: null,
    discoveredRecipes: { potato: [], fertilizer: [], specialFertilizer: [], byproduct: [] },
    missions: { daily: { period: "", progress: {}, claimed: [] }, weekly: { period: "", progress: {}, claimed: [] } },
    field: Array.from({ length: FIELD_SIZE }, () => null)
  });

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultState();
      const saved = JSON.parse(raw);
      const fresh = defaultState();
      return {
        ...fresh,
        ...saved,
        playerName: typeof saved.playerName === "string" ? saved.playerName.trim().slice(0, 12) || "농장주" : "농장주",
        seeds: Object.fromEntries(Object.entries({ ...fresh.seeds, ...(saved.seeds || {}) }).filter(([id]) => !potatoById[id]?.craftOnly)),
        harvested: { ...(saved.harvested || {}) },
        fertilizers: { ...(saved.fertilizers || {}) },
        byproducts: { ...(saved.byproducts || {}) },
        byproductAutoUse: { ...(saved.byproductAutoUse || {}) },
        luckyAuraPending: Boolean(saved.luckyAuraPending),
        unlockedShopPotatoes: [...new Set(["basic", ...((saved.unlockedShopPotatoes || []).filter(id => potatoById[id] && !potatoById[id].craftOnly))])],
        mutationChances: Object.fromEntries(Object.entries(fresh.mutationChances).map(([id, defaultChance]) => {
          const savedChance = saved.mutationChances?.[id];
          return [id, Math.min(100, Math.max(0, Number.isFinite(Number(savedChance)) ? Number(savedChance) : defaultChance))];
        })),
        craftSuccessChancePct: Math.min(100, Math.max(0, Number.isFinite(Number(saved.craftSuccessChancePct)) ? Number(saved.craftSuccessChancePct) : fresh.craftSuccessChancePct)),
        stats: {
          discoveredPotatoes: [...new Set(["basic", ...((saved.stats && saved.stats.discoveredPotatoes) || [])])],
          crafts: Math.max(0, Number(saved.stats?.crafts || 0)),
          harvests: Math.max(0, Number(saved.stats?.harvests || 0)),
          purchases: Math.max(0, Number(saved.stats?.purchases || 0)),
          sales: Math.max(0, Number(saved.stats?.sales || 0)),
          earnedPT: Math.max(0, Number(saved.stats?.earnedPT || 0)),
          basicHarvests: Math.max(0, Number(saved.stats?.basicHarvests || 0)),
          researchedPotatoes: Math.max(0, Number(saved.stats?.researchedPotatoes ?? ((saved.unlockedShopPotatoes || []).filter(id => id !== "basic").length))),
          mutations: Math.max(0, Number(saved.stats?.mutations || 0))
        },
        achievements: {
          claimed: [...new Set(saved.achievements?.claimed || [])],
          hiddenUnlocked: [...new Set(saved.achievements?.hiddenUnlocked || [])]
        },
        unlockedTitles: [...new Set(saved.unlockedTitles || [])],
        equippedTitle: typeof saved.equippedTitle === "string" ? saved.equippedTitle : "",
        pendingCraftResult: saved.pendingCraftResult || null,
        missions: { daily: { period: String(saved.missions?.daily?.period || ""), progress: { ...(saved.missions?.daily?.progress || {}) }, claimed: [...new Set(saved.missions?.daily?.claimed || [])] }, weekly: { period: String(saved.missions?.weekly?.period || ""), progress: { ...(saved.missions?.weekly?.progress || {}) }, claimed: [...new Set(saved.missions?.weekly?.claimed || [])] } },
        field: Array.from({ length: FIELD_SIZE }, (_, i) => saved.field?.[i] || null)
      };
    } catch (error) {
      console.warn("저장 데이터를 불러오지 못했습니다.", error);
      return defaultState();
    }
  }

  let state = loadState();
  let selectedSeedId = null;
  let selectedFertilizerId = null;
  let fertilizerMode = false;
  let craftType = "potato";
  let selectedCraftItems = [null, null];
  let secretTabProgress = "";
  let titleClickTimes = [];

  const $ = id => document.getElementById(id);
  const farmEl = $("farm");
  const seedsEl = $("seeds");
  const harvestedEl = $("harvested");
  const fertilizersEl = $("fertilizers");
  const shopPotatoesEl = $("shop-potatoes");
  const shopFertilizersEl = $("shop-fertilizers");
  let devMode = false;
  const DEV_TOKEN_HASH = "e91c254ad58860a02c788dfb5c1a65d6a8846ab1dc649631c7db16fef4af2dec";
  const byproductNames = { test_byproduct: "테스트 부산물", mystery_residue: "정체불명의 부산물" };

  function setupNavigation() {
    const buttons = [...document.querySelectorAll(".nav-button")];
    const panels = [...document.querySelectorAll("main > [data-view]")];
    function showView(view) {
      panels.forEach(panel => { panel.hidden = panel.dataset.view !== view; });
      buttons.forEach(button => {
        const active = button.dataset.target === view;
        button.classList.toggle("active", active);
        button.setAttribute("aria-current", active ? "page" : "false");
      });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    window.POTATO_NAVIGATE = showView;
    buttons.forEach(button => button.addEventListener("click", () => showView(button.dataset.target)));
    showView("farm");
  }

  const missionDefinitions = { daily: [{id:"daily_harvest",name:"감자 수확하기",description:"감자 5개 수확",type:"harvest",target:5,reward:50},{id:"daily_sell",name:"감자 판매하기",description:"감자 3개 판매",type:"sell",target:3,reward:40},{id:"daily_fertilize",name:"비료 사용하기",description:"비료 2회 사용",type:"fertilize",target:2,reward:60}], weekly: [{id:"weekly_harvest",name:"수확 전문가",description:"감자 30개 수확",type:"harvest",target:30,reward:250},{id:"weekly_sell",name:"판매 전문가",description:"감자 20개 판매",type:"sell",target:20,reward:200},{id:"weekly_craft",name:"제작 장인",description:"아이템 5개 제작",type:"craft",target:5,reward:300},{id:"weekly_mutation",name:"변이 감자 획득",description:"변이 감자 3개 획득",type:"mutation",target:3,reward:350}] };
  function localDateKey(date=new Date()){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");}
  function missionPeriod(category){const date=new Date();if(category==="daily")return localDateKey(date);date.setHours(0,0,0,0);date.setDate(date.getDate()-((date.getDay()+6)%7));return localDateKey(date);}
  function refreshMissionPeriods(){if(!state.missions)state.missions={};["daily","weekly"].forEach(category=>{const period=missionPeriod(category);if(!state.missions[category]||state.missions[category].period!==period)state.missions[category]={period,progress:{},claimed:[]};});}
  function addMissionProgress(type,amount=1){refreshMissionPeriods();["daily","weekly"].forEach(category=>missionDefinitions[category].filter(m=>m.type===type).forEach(m=>{const current=Number(state.missions[category].progress[m.id]||0);state.missions[category].progress[m.id]=Math.min(m.target,current+amount);}));}
  function claimMissionReward(category,id){refreshMissionPeriods();const mission=missionDefinitions[category]?.find(m=>m.id===id);const data=state.missions[category];if(!mission||!data||data.claimed.includes(id)||Number(data.progress[id]||0)<mission.target)return;data.claimed.push(id);addPT(mission.reward);save();render();$("farm-hint").textContent=mission.name+" 보상 "+mission.reward+" PT를 받았습니다.";}
  function renderMissions(){refreshMissionPeriods();["daily","weekly"].forEach(category=>{const target=$(category+"-mission-list");if(!target)return;const data=state.missions[category];target.innerHTML=missionDefinitions[category].map(m=>{const progress=Math.min(m.target,Number(data.progress[m.id]||0));const claimed=data.claimed.includes(m.id);const complete=progress>=m.target;const button=claimed?'<button class="item-button" type="button" disabled>수령 완료</button>':'<button class="item-button" type="button" data-claim-mission="'+category+':'+m.id+'"'+(complete?"":" disabled")+'>보상 받기</button>';return '<article class="mission-card'+(complete?" completed":"")+'"><div class="mission-info"><strong>'+m.name+'</strong><p>'+m.description+'</p><div class="mission-progress"><span style="width:'+(progress/m.target*100)+'%"></span></div><small>'+progress+' / '+m.target+' · 보상 '+m.reward+' PT</small></div>'+button+'</article>';}).join("");});}

  function save() {
    checkAchievements();
    checkTitles();
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    $("save-status").textContent = "저장 완료 · " + new Date().toLocaleTimeString("ko-KR");
  }

  function count(map, id) {
    return Math.max(0, Number(map[id] || 0));
  }

  function changeCount(mapName, id, amount) {
    const map = state[mapName];
    map[id] = Math.max(0, count(map, id) + amount);
  }

  function discoverPotato(id) {
    if (potatoById[id] && potatoById[id].collection !== false && !state.stats.discoveredPotatoes.includes(id)) state.stats.discoveredPotatoes.push(id);
  }

  const achievementDefinitions = [
    { id: "first_harvest", name: "첫 수확", description: "감자를 처음 수확하기", reward: 50, condition: () => state.stats.harvests >= 1 },
    { id: "harvest_10", name: "초보 농부", description: "누적 10개 수확하기", reward: 150, condition: () => state.stats.harvests >= 10 },
    { id: "earn_1000", name: "작은 부자", description: "누적 1,000 PT 획득하기", reward: 250, condition: () => state.stats.earnedPT >= 1000 },
    { id: "discover_3", name: "감자 수집가", description: "감자 3종 발견하기", reward: 350, condition: () => state.stats.discoveredPotatoes.length >= 3 },
    { id: "research_3", name: "연구의 시작", description: "감자 3종 연구하기", reward: 350, condition: () => state.stats.researchedPotatoes >= 3 }
  ];
  const titleDefinitions = [
    { id: "novice_farmer", name: "초보 농부", description: "감자 10개 수확", condition: () => state.stats.harvests >= 10 },
    { id: "diligent_farmer", name: "성실한 농부", description: "감자 100개 수확", condition: () => state.stats.harvests >= 100 },
    { id: "veteran_farmer", name: "베테랑 농부", description: "감자 500개 수확", condition: () => state.stats.harvests >= 500 },
    { id: "harvest_master", name: "수확의 달인", description: "감자 1,000개 수확", condition: () => state.stats.harvests >= 1000 },
    { id: "potato_collector", name: "감자 수집가", description: "감자 종류 3개 발견", condition: () => state.stats.discoveredPotatoes.length >= 3 },
    { id: "potato_lover", name: "감자 애호가", description: "감자 종류 5개 발견", condition: () => state.stats.discoveredPotatoes.length >= 5 },
    { id: "small_merchant", name: "작은 장사꾼", description: "누적 1,000 PT 획득", condition: () => state.stats.earnedPT >= 1000 },
    { id: "skilled_merchant", name: "유능한 상인", description: "누적 10,000 PT 획득", condition: () => state.stats.earnedPT >= 10000 },
    { id: "experiment_beginner", name: "실험 입문자", description: "조합 1회 성공", condition: () => state.stats.crafts >= 1 },
    { id: "researcher", name: "연구원", description: "연구 1회 완료", condition: () => state.stats.researchedPotatoes >= 1 },
    { id: "lucky_farmer", name: "운 좋은 농부", description: "변이 감자 1회 획득", condition: () => state.stats.mutations >= 1 },
    { id: "perfectionist", name: "완벽주의자", description: "일반 업적 모두 달성", condition: () => achievementDefinitions.every(item => item.condition()) },
    { id: "potato_legend", name: "감자의 전설", description: "다른 칭호 12개 모두 획득", condition: () => titleDefinitions.slice(0, -1).every(item => state.unlockedTitles.includes(item.id)) }
  ];

  function checkTitles() {
    if (!Array.isArray(state.unlockedTitles)) state.unlockedTitles = [];
    state.unlockedTitles = state.unlockedTitles.filter(id => titleDefinitions.some(title => title.id === id));
    titleDefinitions.forEach(title => {
      if (!state.unlockedTitles.includes(title.id) && title.condition()) state.unlockedTitles.push(title.id);
    });
    if (!state.unlockedTitles.includes(state.equippedTitle)) state.equippedTitle = "";
  }

  function renderTitles() {
    const list = $("title-list");
    if (!list) return;
    list.innerHTML = "";
    titleDefinitions.forEach(title => {
      const unlocked = state.unlockedTitles.includes(title.id);
      const equipped = state.equippedTitle === title.id;
      const row = document.createElement("article");
      row.className = "title-card" + (unlocked ? " unlocked" : "");
      const info = document.createElement("div");
      info.className = "title-info";
      const name = document.createElement("strong");
      name.textContent = title.name;
      const desc = document.createElement("small");
      desc.textContent = unlocked ? title.description + " · 획득 완료" : title.description + " · 미획득";
      info.append(name, desc);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "item-button";
      button.textContent = equipped ? "해제" : unlocked ? "장착" : "잠김";
      button.disabled = !unlocked;
      button.addEventListener("click", () => {
        state.equippedTitle = equipped ? "" : title.id;
        save();
        render();
      });
      row.append(info, button);
      list.appendChild(row);
    });
    $("title-progress").textContent = "획득한 칭호 " + state.unlockedTitles.length + " / " + titleDefinitions.length;
  }

  const hiddenAchievementDefinitions = [
    { id: "secret_tabs", name: "비밀 암호", description: "하단 탭을 3156241 순서로 누르기", reward: 1000 },
    { id: "secret_title", name: "집요한 클릭", description: "게임 제목을 3초 안에 10번 클릭하기", reward: 1500 }
  ];

  function checkAchievements() {
    achievementDefinitions.forEach(item => {
      if (!state.achievements.claimed.includes(item.id) && item.condition() && !state.achievements.claimed.includes(item.id + "_done")) {
        state.achievements.claimed.push(item.id + "_done");
        state.achievementNotice = item.name;
      }
    });
  }

  function unlockHiddenAchievement(id) {
    if (!hiddenAchievementDefinitions.some(item => item.id === id) || state.achievements.hiddenUnlocked.includes(id)) return;
    state.achievements.hiddenUnlocked.push(id);
    state.achievementNotice = hiddenAchievementDefinitions.find(item => item.id === id).name;
    save();
    render();
    alert("히든 업적 달성! " + state.achievementNotice);
  }

  function addPT(amount) {
    const value = Math.max(0, Math.floor(Number(amount) || 0));
    state.coins += value;
    state.stats.earnedPT += value;
  }

  function renderAchievements() {
    const list = $("achievement-list");
    if (!list) return;
    list.innerHTML = "";
    const visible = achievementDefinitions.map(item => ({ ...item, hidden: false }))
      .concat(hiddenAchievementDefinitions.filter(item => state.achievements.hiddenUnlocked.includes(item.id)).map(item => ({ ...item, hidden: true })));
    visible.forEach(item => {
      const done = state.achievements.claimed.includes(item.id + "_done") || (item.hidden && state.achievements.hiddenUnlocked.includes(item.id));
      const claimed = state.achievements.claimed.includes(item.id);
      const row = document.createElement("article");
      row.className = "achievement-card" + (done ? " completed" : "");
      row.innerHTML = '<div class="achievement-info"><strong>' + item.name + (item.hidden ? '<small class="achievement-tag">히든</small>' : "") + '</strong><p>' + item.description + '</p><small>보상 · ' + item.reward + ' PT</small></div>';
      const button = document.createElement("button");
      button.type = "button";
      button.className = "item-button";
      button.textContent = claimed ? "수령 완료" : done ? "보상 받기" : "미달성";
      button.disabled = !done || claimed;
      button.addEventListener("click", () => claimAchievement(item.id, item.reward));
      row.appendChild(button);
      list.appendChild(row);
    });
  }

  function claimAchievement(id, reward) {
    const done = state.achievements.claimed.includes(id + "_done") || state.achievements.hiddenUnlocked.includes(id);
    if (!done || state.achievements.claimed.includes(id)) return;
    state.achievements.claimed.push(id);
    addPT(reward);
    save();
    render();
  }

  function setupSecretAchievements() {
    const sequence = "3156241";
    document.querySelectorAll(".nav-button").forEach((button, index) => {
      button.addEventListener("click", () => {
        const digit = String(index + 1);
        const next = secretTabProgress + digit;
        secretTabProgress = sequence.startsWith(next) ? next : (digit === sequence[0] ? digit : "");
        if (secretTabProgress === sequence) {
          secretTabProgress = "";
          unlockHiddenAchievement("secret_tabs");
        }
      });
    });
    const title = document.querySelector(".topbar h1");
    if (title) title.addEventListener("click", () => {
      const now = Date.now();
      titleClickTimes = titleClickTimes.filter(time => now - time <= 3000);
      titleClickTimes.push(now);
      if (titleClickTimes.length >= 10) {
        titleClickTimes = [];
        unlockHiddenAchievement("secret_title");
      }
    });
  }

  function rollChance(chancePct) {
    const numericChance = Number(chancePct);
    const chance = Number.isFinite(numericChance) ? Math.min(100, Math.max(0, numericChance)) : 0;
    if (chance <= 0) return false;
    if (chance >= 100) return true;
    return Math.random() * 100 < chance;
  }

  function rollMutationTarget(targets, chanceMultiplier = 1) {
    const entries = targets.map(item => ({
      id: item.id,
      chance: Math.max(0, Math.min(100, Number(state.mutationChances[item.id] ?? item.mutationChancePct ?? 0) * chanceMultiplier))
    })).filter(item => item.chance > 0);
    const totalChance = Math.min(100, entries.reduce((sum, item) => sum + item.chance, 0));
    if (entries.length === 0 || !rollChance(totalChance)) return null;
    let roll = Math.random() * totalChance;
    for (const entry of entries) {
      if (roll < entry.chance) return entry.id;
      roll -= entry.chance;
    }
    return entries[entries.length - 1].id;
  }

  function rollHarvestPotatoId(originalId, chanceMultiplier = 1) {
    if (originalId !== "basic") return originalId;
    const mutationTargets = potatoes.filter(p =>
      p.id !== "basic" && p.hasSeed === true && p.craftOnly !== true
    );
    return rollMutationTarget(mutationTargets, chanceMultiplier) || originalId;
  }

  function rollHarvestResultId(originalId, chanceMultiplier = 1) {
    if (originalId !== "mini") return rollHarvestPotatoId(originalId, chanceMultiplier);
    const mutationTargets = ["mini_water", "starch", "vitamin_c", "protein"].map(id => potatoById[id]).filter(Boolean);
    return rollMutationTarget(mutationTargets, chanceMultiplier) || "mini";
  }

  function potatoVisual(potato) {
    if (!potato || !potato.image) return potato?.icon || "🥔";
    const fallback = String(potato.icon || "🥔").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const src = encodeURI(potato.image);
    return '<img class="potato-image" src="' + src + '" alt="' + potato.name + '" loading="lazy" onerror="this.style.display=\'none\';this.nextElementSibling.hidden=false">' +
      '<span class="potato-image-fallback" hidden>' + fallback + '</span>';
  }

  function growthInfo(crop, now = Date.now()) {
    const total = Math.max(1, crop.growthMs);
    const elapsed = Math.max(0, now - crop.plantedAt);
    const progress = Math.min(1, elapsed / total);
    return { progress, ready: progress >= 1, remaining: Math.max(0, total - elapsed) };
  }

  function render() {
    $("coins").textContent = state.coins.toLocaleString("ko-KR");
    $("farm-count").textContent = state.field.length + "칸";
    $("plant-all").disabled = !selectedSeedId || !state.field.some(crop => !crop) || !count(state.seeds, selectedSeedId);
    $("fertilize-all").disabled = !fertilizerMode || !selectedFertilizerId || !state.field.some(crop => crop && !crop.fertilizerId && !growthInfo(crop).ready) || !count(state.fertilizers, selectedFertilizerId);
    renderFarm();
    renderSeeds();
    renderHarvested();
    renderFertilizers();
    renderCraftInventory();
    renderCraftSlots();
    renderRecipeBook();
    renderShop();
    renderResearch();
    renderProfile();
    renderTitles();
    renderCollection();
    renderAchievements();
    renderMissions();
    renderByproducts();
    renderDeveloperTools();
  }

  function renderFarm() {
    farmEl.innerHTML = "";
    const now = Date.now();
    state.field.forEach((crop, index) => {
      const button = document.createElement("button");
      button.className = "plot" + (crop ? "" : " empty");
      button.type = "button";
      if (!crop) {
        button.innerHTML = '<span class="plot-top"><span>밭 ' + (index + 1) + '</span><span>빈 밭</span></span><span class="crop-icon">＋</span><span class="plot-status">' + (fertilizerMode ? "비료 모드" : selectedSeedId ? "눌러서 심기" : "씨감자 선택 필요") + '</span>';
      } else {
        const potato = potatoById[crop.potatoId];
        if (!potato) {
          button.textContent = "알 수 없는 감자 데이터";
          button.disabled = true;
        } else {
          const info = growthInfo(crop, now);
          const pct = Math.floor(info.progress * 100);
          button.innerHTML = '<span class="plot-top"><span>밭 ' + (index + 1) + '</span><span>' + (crop.fertilizerId ? "비료 사용함" : "재배 중") + '</span></span><span class="crop-icon">' + potatoVisual(potato) + '</span><span class="crop-name">' + potato.name + '</span><span class="progress"><span style="width:' + pct + '%"></span></span><span class="plot-status">' + (info.ready ? "수확 가능 · 눌러서 수확" : "성장 " + pct + "% · " + formatTime(info.remaining)) + '</span>';
        }
      }
      button.addEventListener("click", () => onPlotClick(index));
      farmEl.appendChild(button);
    });
  }

  function renderSeeds() {
    seedsEl.innerHTML = "";
    const available = potatoes.filter(p => count(state.seeds, p.id) > 0);
    if (!available.length) {
      seedsEl.innerHTML = '<p class="empty-note">보유한 씨감자가 없습니다. 상점에서 구매하세요.</p>';
      return;
    }
    available.forEach(potato => {
      const row = document.createElement("div");
      row.className = "item-row";
      row.innerHTML = '<span class="item-icon">' + potatoVisual(potato) + '</span><span class="item-info"><strong>' + potato.name + '</strong><small>' + potato.description + '</small></span><span class="item-count">× ' + count(state.seeds, potato.id) + '</span>';
      const button = document.createElement("button");
      button.className = "item-button" + (selectedSeedId === potato.id && !fertilizerMode ? " selected" : "");
      button.textContent = selectedSeedId === potato.id && !fertilizerMode ? "선택됨" : "심기 선택";
      button.addEventListener("click", () => {
        selectedSeedId = selectedSeedId === potato.id ? null : potato.id;
        fertilizerMode = false;
        $("farm-hint").textContent = selectedSeedId ? potato.name + " 씨감자를 선택했습니다. 빈 밭을 누르세요." : "씨감자를 선택한 뒤 빈 밭을 눌러 심으세요.";
        render();
      });
      row.appendChild(button);
      seedsEl.appendChild(row);
    });
  }

  function renderHarvested() {
    harvestedEl.innerHTML = "";
    const items = potatoes.filter(p => count(state.harvested, p.id) > 0);
    if (!items.length) {
      harvestedEl.innerHTML = '<p class="empty-note">아직 수확한 감자가 없습니다.</p>';
      return;
    }
    items.forEach(potato => {
      const row = document.createElement("div");
      row.className = "item-row";
      row.innerHTML = '<span class="item-icon">' + potatoVisual(potato) + '</span><span class="item-info"><strong>' + potato.name + '</strong><small>개당 판매 가격: ' + potato.sellPrice + ' PT</small></span><span class="item-count">× ' + count(state.harvested, potato.id) + '</span>';
      const sellButton = document.createElement("button");
      sellButton.className = "item-button";
      sellButton.type = "button";
      sellButton.textContent = "1개 판매";
      sellButton.addEventListener("click", () => sellOne(potato.id));
      row.appendChild(sellButton);
      harvestedEl.appendChild(row);
    });
  }

  function renderFertilizers() {
    fertilizersEl.innerHTML = "";
    const items = fertilizers.filter(f => count(state.fertilizers, f.id) > 0);
    if (!items.length) {
      fertilizersEl.innerHTML = '<p class="empty-note">보유한 비료가 없습니다. 상점에서 구매하세요.</p>';
      return;
    }
    items.forEach(fertilizer => {
      const row = document.createElement("div");
      const isSelected = selectedFertilizerId === fertilizer.id && fertilizerMode;
      row.className = "item-row" + (isSelected ? " selected" : "");
      row.innerHTML = '<span class="item-icon">' + fertilizer.icon + '</span><span class="item-info"><strong>' + fertilizer.name + '</strong><small>' + fertilizer.description + '</small></span><span class="item-count">× ' + count(state.fertilizers, fertilizer.id) + '</span>';
      const button = document.createElement("button");
      button.className = "item-button" + (isSelected ? " selected" : "");
      button.type = "button";
      button.textContent = isSelected ? "선택됨" : "선택";
      button.addEventListener("click", () => {
        selectedFertilizerId = selectedFertilizerId === fertilizer.id && fertilizerMode ? null : fertilizer.id;
        fertilizerMode = Boolean(selectedFertilizerId);
        selectedSeedId = null;
        $("farm-hint").textContent = fertilizerMode ? fertilizer.name + "를 사용할 밭을 누르세요." : "비료 선택을 취소했습니다.";
        render();
      });
      row.appendChild(button);
      fertilizersEl.appendChild(row);
    });
  }

  function renderShop() {
    shopPotatoesEl.innerHTML = "";
    shopFertilizersEl.innerHTML = "";
    potatoes.filter(potato => potato.hasSeed && !potato.craftOnly && state.unlockedShopPotatoes.includes(potato.id)).forEach(potato => {
      const row = document.createElement("div");
      row.className = "shop-row";
      row.innerHTML = '<span class="item-icon">' + potatoVisual(potato) + '</span><span class="item-info"><strong>' + potato.name + ' 씨감자</strong><small>' + potato.seedPrice + ' PT</small></span>';
      const button = document.createElement("button");
      button.className = "item-button";
      button.textContent = "구매";
      button.addEventListener("click", () => buy("seeds", potato.id, potato.seedPrice));
      row.appendChild(button);
      shopPotatoesEl.appendChild(row);
    });
    fertilizers.filter(fertilizer => fertilizer.id === "basic_fertilizer").forEach(fertilizer => {
      const row = document.createElement("div");
      row.className = "shop-row";
      row.innerHTML = '<span class="item-icon">' + fertilizer.icon + '</span><span class="item-info"><strong>' + fertilizer.name + '</strong><small>' + fertilizer.price + ' PT</small></span>';
      const button = document.createElement("button");
      button.className = "item-button";
      button.textContent = "구매";
      button.addEventListener("click", () => buy("fertilizers", fertilizer.id, fertilizer.price));
      row.appendChild(button);
      shopFertilizersEl.appendChild(row);
    });
  }

  function renderResearch() {
    const grid = document.querySelector(".research-grid");
    if (!grid) return;
    grid.innerHTML = "";
    potatoes.filter(potato => !potato.craftOnly).forEach(potato => {
      const discovered = state.stats.discoveredPotatoes.includes(potato.id);
      const unlocked = state.unlockedShopPotatoes.includes(potato.id);
      const owned = count(state.harvested, potato.id);
      const card = document.createElement("article");
      card.className = "research-card potato-research-card";
      if (potato.craftOnly) {
        card.innerHTML = '<span>' + potatoVisual(potato) + '</span><strong>' + potato.name + '</strong><p>조합으로만 획득할 수 있는 감자입니다.</p><div class="research-cost">상점 등록 불가 · 조합 전용</div><button class="item-button" type="button" disabled>조합 전용</button>';
      } else if (!discovered) {
        card.innerHTML = '<span class="research-mystery">❔</span><strong>?</strong><p>아직 발견하지 못한 감자입니다.</p><div class="research-cost">연구 재료: ? · 비용: ?</div><button class="item-button" type="button" disabled>미발견</button>';
      } else if (unlocked) {
        card.innerHTML = '<span>' + potatoVisual(potato) + '</span><strong>' + potato.name + '</strong><p>상점 등록이 완료되었습니다.</p><div class="research-cost">연구 완료</div><button class="item-button" type="button" disabled>등록 완료</button>';
      } else {
        card.innerHTML = '<span>' + potatoVisual(potato) + '</span><strong>' + potato.name + '</strong><p>감자 1개와 100 PT를 사용해 상점에 등록합니다.</p><div class="research-cost">필요 재료: ' + potato.name + ' × 1 · 100 PT<br>보유 감자: ' + owned + '개</div>';
        const button = document.createElement("button");
        button.className = "item-button";
        button.type = "button";
        button.textContent = "연구하기";
        button.disabled = owned < 1 || state.coins < 100;
        button.addEventListener("click", () => researchPotato(potato.id));
        card.appendChild(button);
      }
      grid.appendChild(card);
    });
  }

  function researchPotato(id) {
    const potato = potatoById[id];
    if (!potato || potato.craftOnly || !state.stats.discoveredPotatoes.includes(id) || state.unlockedShopPotatoes.includes(id)) return;
    if (count(state.harvested, id) < 1 || state.coins < 100) {
      $("farm-hint").textContent = "연구에는 해당 감자 1개와 100 PT가 필요합니다.";
      return;
    }
    changeCount("harvested", id, -1);
    state.coins -= 100;
    state.unlockedShopPotatoes.push(id);
    state.stats.researchedPotatoes += 1;
    save();
    render();
    $("farm-hint").textContent = potato.name + " 상점 등록 연구를 완료했습니다.";
  }

  function renderProfile() {
    $("profile-player-name").textContent = state.playerName || "농장주";
    const equipped = titleDefinitions.find(title => title.id === state.equippedTitle);
    $("profile-equipped-title").textContent = equipped ? "「" + equipped.name + "」" : "칭호 없음";
    $("player-name-input").value = state.playerName || "농장주";
    $("profile-coins").textContent = state.coins.toLocaleString("ko-KR");
    $("profile-discovered").textContent = state.stats.discoveredPotatoes.length.toLocaleString("ko-KR");
    $("profile-crafts").textContent = state.stats.crafts.toLocaleString("ko-KR");
    $("profile-harvests").textContent = state.stats.harvests.toLocaleString("ko-KR");
    $("profile-purchases").textContent = state.stats.purchases.toLocaleString("ko-KR");
  }

  function renderCollection() {
    const grid = $("collection-grid");
    if (!grid) return;
    const discovered = new Set(state.stats.discoveredPotatoes);
    const collectiblePotatoes = potatoes.filter(potato => potato.collection !== false);
    $("collection-progress").textContent = "발견한 감자 " + discovered.size + " / " + collectiblePotatoes.length;
    grid.innerHTML = "";
    potatoes.filter(potato => potato.collection !== false).forEach(potato => {
      const isDiscovered = discovered.has(potato.id);
      const card = document.createElement("article");
      card.className = "collection-card" + (isDiscovered ? "" : " undiscovered");
      const visual = isDiscovered ? potatoVisual(potato) : '<span class="collection-question">?</span>';
      card.innerHTML = '<div class="collection-visual">' + visual + '</div>' +
        '<strong>' + (isDiscovered ? potato.name : "미발견 감자") + '</strong>' +
        '<p>' + (isDiscovered ? potato.description : "아직 발견하지 못한 감자입니다.") + '</p>' +
        (isDiscovered && potato.attribute ? '<small class="collection-attribute">속성 · ' + potato.attribute + '</small>' : '');
      grid.appendChild(card);
    });
  }

  function setupShopTabs() {
    const tabs = [...document.querySelectorAll("[data-shop-type]")];
    const panels = [...document.querySelectorAll("[data-shop-panel]")];
    tabs.forEach(tab => tab.addEventListener("click", () => {
      const type = tab.dataset.shopType;
      tabs.forEach(item => {
        const active = item === tab;
        item.classList.toggle("selected", active);
        item.setAttribute("aria-pressed", String(active));
      });
      panels.forEach(panel => { panel.hidden = panel.dataset.shopPanel !== type; });
    }));
  }

  function buy(inventory, id, price) {
    if (inventory === "seeds" && (!potatoById[id]?.hasSeed || potatoById[id]?.craftOnly)) return;
    if (inventory === "fertilizers" && id !== "basic_fertilizer") return;
    if (state.coins < price) {
      alert("PT가 부족합니다.");
      return;
    }
    state.coins -= price;
    changeCount(inventory, id, 1);
    state.stats.purchases += 1;
    if (inventory === "seeds") discoverPotato(id);
    save();
    render();
  }

  function onPlotClick(index) {
    const crop = state.field[index];
    if (!crop) {
      if (fertilizerMode) {
        $("farm-hint").textContent = "비료는 감자를 심은 밭에만 사용할 수 있습니다.";
        return;
      }
      if (!selectedSeedId) {
        $("farm-hint").textContent = "먼저 씨감자를 선택하세요.";
        return;
      }
      if (!count(state.seeds, selectedSeedId)) {
        selectedSeedId = null;
        render();
        return;
      }
      state.seeds[selectedSeedId]--;
      state.field[index] = {
        potatoId: selectedSeedId,
        plantedAt: Date.now(),
        growthMs: potatoById[selectedSeedId].growthMs,
        fertilizerId: null
      };
      $("farm-hint").textContent = potatoById[selectedSeedId].name + "를 심었습니다.";
      save();
      render();
      return;
    }

    const info = growthInfo(crop);
    if (info.ready) {
      if (!state.luckyAuraPending && state.byproductAutoUse.mystery_residue && count(state.byproducts, "mystery_residue") > 0) {
        changeCount("byproducts", "mystery_residue", -1);
        state.luckyAuraPending = true;
      }
      const mutationMultiplier = state.luckyAuraPending ? 2 : 1;
      const harvestedPotatoId = rollHarvestResultId(crop.potatoId, mutationMultiplier);
      const usedLuckyAura = state.luckyAuraPending;
      state.luckyAuraPending = false;
      changeCount("harvested", harvestedPotatoId, 1);
      state.stats.harvests += 1;
      addMissionProgress("harvest", 1);
      if (crop.potatoId === "basic" && harvestedPotatoId !== "basic") { state.stats.mutations += 1; addMissionProgress("mutation", 1); }
      if (harvestedPotatoId === "basic") state.stats.basicHarvests += 1;
      discoverPotato(harvestedPotatoId);
      state.field[index] = null;
      const harvestedPotato = potatoById[harvestedPotatoId];
      $("farm-hint").textContent = harvestedPotatoId === crop.potatoId
        ? "수확 완료! " + harvestedPotato.name + " 1개를 얻었습니다."
        : crop.potatoId === "mini"
          ? "특수 수확! " + harvestedPotato.name + " 1개를 얻었습니다."
          : "변이 발생! " + harvestedPotato.name + " 1개를 얻었습니다.";
      save();
      render();
      return;
    }

    if (fertilizerMode) {
      applyFertilizer(index);
      return;
    }
    $("farm-hint").textContent = "아직 자라고 있습니다. " + formatTime(info.remaining) + " 후 수확할 수 있습니다.";
  }

  function applyFertilizer(index, silent = false) {
    const crop = state.field[index];
    if (!crop || crop.fertilizerId) {
      $("farm-hint").textContent = "이 밭에는 비료를 사용할 수 없습니다.";
      return;
    }
    const fertilizer = fertilizers.find(f => f.id === selectedFertilizerId && count(state.fertilizers, f.id) > 0);
    if (!fertilizer) {
      $("farm-hint").textContent = "사용할 비료가 없습니다.";
      return;
    }
    const now = Date.now();
    const info = growthInfo(crop, now);
    if (info.ready) {
      if (!silent) $("farm-hint").textContent = "이미 수확할 수 있는 작물에는 비료를 사용할 수 없습니다.";
      return false;
    }
    const progress = info.progress;
    const newRemaining = Math.max(1000, info.remaining * fertilizer.growthMultiplier);
    const newTotal = Math.max(1000, progress * newRemaining / Math.max(0.000001, 1 - progress) + newRemaining);
    crop.growthMs = newTotal;
    crop.plantedAt = now - progress * newTotal;
    crop.fertilizerId = fertilizer.id;
    changeCount("fertilizers", fertilizer.id, -1);
    addMissionProgress("fertilize", 1);
    if (!silent) {
      $("farm-hint").textContent = fertilizer.name + "를 사용했습니다. 다른 밭에도 계속 사용할 수 있습니다.";
      save();
      render();
    }
    return true;
  }

  function plantAll() {
    if (!selectedSeedId || !potatoById[selectedSeedId]) return;
    let planted = 0;
    state.field.forEach((crop, index) => {
      if (crop || !count(state.seeds, selectedSeedId)) return;
      state.seeds[selectedSeedId]--;
      state.field[index] = { potatoId: selectedSeedId, plantedAt: Date.now(), growthMs: potatoById[selectedSeedId].growthMs, fertilizerId: null };
      planted++;
    });
    $("farm-hint").textContent = planted ? potatoById[selectedSeedId].name + " " + planted + "개를 빈 밭에 모두 심었습니다." : "심을 수 있는 빈 밭이나 씨감자가 없습니다.";
    save(); render();
  }

  function fertilizeAll() {
    if (!fertilizerMode || !selectedFertilizerId) return;
    let applied = 0;
    state.field.forEach((crop, index) => {
      if (crop && !crop.fertilizerId && !growthInfo(crop).ready && count(state.fertilizers, selectedFertilizerId) > 0) {
        if (applyFertilizer(index, true)) applied++;
      }
    });
    $("farm-hint").textContent = applied ? applied + "개 밭에 비료를 사용했습니다." : "비료를 사용할 수 있는 밭이 없거나 비료가 부족합니다.";
    save(); render();
  }

  function sellAll() {
    let total = 0;
    let soldCount = 0;
    potatoes.forEach(p => {
      const amount = count(state.harvested, p.id);
      total += amount * p.sellPrice;
      soldCount += amount;
      state.harvested[p.id] = 0;
    });
    if (!total) {
      $("farm-hint").textContent = "판매할 감자가 없습니다.";
      return;
    }
    state.stats.sales += soldCount;
    addMissionProgress("sell", soldCount);
    addPT(total);
    $("farm-hint").textContent = "감자를 판매해 " + total + " PT를 얻었습니다.";
    save();
    render();
  }



  function sellOne(id) {
    const potato=potatoById[id];
    if(!potato || count(state.harvested,id)<1) return;
    changeCount("harvested",id,-1);
    state.stats.sales += 1;
    addMissionProgress("sell", 1);
    addPT(potato.sellPrice);
    $("farm-hint").textContent=potato.name+" 1개를 판매해 "+potato.sellPrice+" PT를 얻었습니다.";
    save(); render();
  }

  function craftInventoryItems() {
    const items = [];
    potatoes.forEach(p => {
      const amount = count(state.harvested, p.id);
      if (amount > 0) items.push({ value: "potato:" + p.id, name: p.name, amount, visual: potatoVisual(p) });
    });
    fertilizers.forEach(f => {
      const amount = count(state.fertilizers, f.id);
      if (amount > 0) items.push({ value: "fertilizer:" + f.id, name: f.name, amount, visual: f.icon });
    });
    Object.entries(state.byproducts).forEach(([id, amount]) => {
      if (count(state.byproducts, id) > 0) items.push({ value: "byproduct:" + id, name: byproductNames[id] || id, amount: count(state.byproducts, id), visual: "🧩" });
    });
    return items;
  }

  function craftItemVisual(value) {
    const [type, id] = value.split(":");
    if (type === "potato") return potatoById[id] ? potatoVisual(potatoById[id]) : "🥔";
    if (type === "fertilizer") return fertilizerById[id]?.icon || "🧪";
    return "🧩";
  }

  function renderCraftSlots() {
    [0, 1].forEach(index => {
      const slot = $("craft-slot-" + (index + 1));
      const value = selectedCraftItems[index];
      if (!value) {
        slot.classList.remove("filled");
        slot.innerHTML = '<small>' + (index === 0 ? "첫 번째 재료" : "두 번째 재료") + '</small><span class="slot-visual">＋</span><strong>선택하기</strong>';
        return;
      }
      const item = craftInventoryItems().find(entry => entry.value === value);
      slot.classList.add("filled");
      slot.innerHTML = '<small>' + (index === 0 ? "첫 번째 재료" : "두 번째 재료") + '</small><span class="slot-visual">' + craftItemVisual(value) + '</span><strong>' + (item?.name || craftItemName(value)) + '</strong>';
    });
    const ready = selectedCraftItems.every(Boolean) && !state.pendingCraftResult;
    $("craft-submit").disabled = !ready;
    $("craft-submit").textContent = state.pendingCraftResult ? "결과를 먼저 획득하세요" : ready ? "조합하기" : "재료를 선택하세요";
    renderCraftResult();
  }

  function getCraftResultInfo(pending) {
    if (!pending) return null;
    if (pending.type === "potato") return { name: potatoById[pending.id]?.name || pending.name || pending.id, visual: potatoById[pending.id] ? potatoVisual(potatoById[pending.id]) : "🥔" };
    if (pending.type === "fertilizer") return { name: fertilizerById[pending.id]?.name || pending.name || pending.id, visual: fertilizerById[pending.id]?.icon || "🧪" };
    return { name: byproductNames[pending.id] || pending.name || pending.id, visual: "🧩" };
  }

  function renderCraftResult() {
    const button = $("craft-result-button");
    const pending = state.pendingCraftResult;
    const info = getCraftResultInfo(pending);
    button.classList.toggle("claimable", Boolean(pending));
    button.classList.toggle("claimed", !pending);
    button.disabled = !pending;
    if (pending) {
      button.innerHTML = '<small>결과 · 획득 가능</small><span class="slot-visual">' + info.visual + '</span><strong>' + info.name + '</strong>';
    } else {
      button.innerHTML = '<small>결과</small><span class="slot-visual">❔</span><strong>조합 전</strong>';
    }
  }

  function claimCraftResult() {
    const result = state.pendingCraftResult;
    if (!result) return;
    if (result.type === "potato" && potatoById[result.id]) {
      changeCount("harvested", result.id, 1);
      discoverPotato(result.id);
    } else if (result.type === "fertilizer" && fertilizerById[result.id]) {
      changeCount("fertilizers", result.id, 1);
    } else if (result.type === "byproduct") {
      state.byproducts[result.id] = count(state.byproducts, result.id) + 1;
    } else {
      $("craft-hint").textContent = "결과 아이템 데이터가 없어 획득할 수 없습니다.";
      return;
    }
    const info = getCraftResultInfo(result);
    $("craft-hint").textContent = info.name + "을(를) 획득했습니다!";
    state.stats.crafts += 1;
    addMissionProgress("craft", 1);
    state.pendingCraftResult = null;
    save();
    render();
  }

  function renderCraftInventory() {
    $("craft-inventory-title").textContent = "보유 재료";
    const el = $("craft-inventory");
    el.innerHTML = "";
    const items = craftInventoryItems().filter(item => craftType !== "byproduct" || item.value.startsWith("byproduct:"));
    const selectedCounts = {};
    selectedCraftItems.filter(Boolean).forEach(value => { selectedCounts[value] = (selectedCounts[value] || 0) + 1; });
    if (!items.length) {
      el.innerHTML = '<p class="empty-note">조합할 재료가 없습니다.</p>';
      renderCraftSlots();
      return;
    }
    items.forEach(item => {
      const remaining = item.amount - (selectedCounts[item.value] || 0);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "craft-item" + (remaining < item.amount ? " selected" : "");
      button.disabled = remaining <= 0 || selectedCraftItems.every(Boolean);
      button.innerHTML = '<span class="craft-item-visual">' + item.visual + '</span><strong>' + item.name + '</strong><small>×' + remaining + '</small>';
      button.addEventListener("click", () => {
        const emptyIndex = selectedCraftItems.findIndex(value => value === null);
        if (emptyIndex < 0 || remaining <= 0) return;
        selectedCraftItems[emptyIndex] = item.value;
        $("craft-hint").textContent = item.name + "을(를) 재료 " + (emptyIndex + 1) + "에 선택했습니다.";
        renderCraftInventory();
      });
      el.appendChild(button);
    });
    renderCraftSlots();
  }

  function renderRecipeBook() {
    const el = $("recipe-book");
    if (!el) return;
    el.innerHTML = "";
    const types = [
      { id: "potato", label: "감자 조합" },
      { id: "fertilizer", label: "비료 조합" },
      { id: "byproduct", label: "부산물 조합" }
    ];
    let total = 0;
    types.forEach(type => {
      const recipes = getRecipesForCraftType(type.id);
      const discovered = state.discoveredRecipes[type.id] || [];
      const knownRecipes = recipes.filter(recipe => discovered.includes(recipe.id));
      total += knownRecipes.length;
      if (!knownRecipes.length) return;
      const section = document.createElement("section");
      section.className = "recipe-book-group";
      const heading = document.createElement("h4");
      heading.textContent = type.label;
      section.appendChild(heading);
      const list = document.createElement("div");
      list.className = "recipe-book-list";
      knownRecipes.forEach(recipe => {
        const row = document.createElement("article");
        row.className = "recipe-book-card discovered";
        const title = document.createElement("strong");
        title.textContent = recipe.name || craftItemName((recipe.category || type.id) + ":" + recipe.result);
        const detail = document.createElement("p");
        detail.textContent = craftItemName(recipe.ingredients[0]) + " + " + craftItemName(recipe.ingredients[1]) + " → " + craftItemName((recipe.category || type.id) + ":" + recipe.result);
        row.append(title, detail);
        list.appendChild(row);
      });
      section.appendChild(list);
      el.appendChild(section);
    });
    $("recipe-book-count").textContent = "발견한 레시피 " + total + "개";
    if (!total) {
      const empty = document.createElement("p");
      empty.className = "empty-note";
      empty.textContent = "아직 발견한 레시피가 없습니다.";
      el.appendChild(empty);
    }
  }

  function clearCraftSlot(index) {
    const value = selectedCraftItems[index];
    if (!value) return;
    selectedCraftItems[index] = null;
    $("craft-hint").textContent = craftItemName(value) + "을(를) 보유 목록으로 돌려놓았습니다.";
    renderCraftInventory();
  }

  function craftItemName(value) {
    const [type, id] = value.split(":");
    return type === "potato" ? (potatoById[id]?.name || id) : type === "fertilizer" ? (fertilizerById[id]?.name || id) : (byproductNames[id] || id);
  }

  function countForCraft(value) {
    const [type, id] = value.split(":");
    const map = type === "potato" ? state.harvested : type === "fertilizer" ? state.fertilizers : state.byproducts;
    return count(map, id);
  }

  function consumeCraftItem(value) {
    const [type, id] = value.split(":");
    const mapName = type === "potato" ? "harvested" : type === "fertilizer" ? "fertilizers" : type === "byproduct" ? "byproducts" : null;
    if (!mapName || count(state[mapName], id) < 1) return false;
    changeCount(mapName, id, -1);
    return true;
  }

  function getRecipesForCraftType(type) {
    if (Array.isArray(potatoRecipes)) return type === "potato" ? potatoRecipes : [];
    return Array.isArray(potatoRecipes[type]) ? potatoRecipes[type] : [];
  }

  function normalizeRecipeKey(a, b) {
    return [a, b].sort().join("+");
  }

  function findCraftRecipe(type, a, b) {
    return getRecipesForCraftType(type).find(recipe =>
      normalizeRecipeKey(recipe.ingredients[0], recipe.ingredients[1]) === normalizeRecipeKey(a, b)
    );
  }

  function craftItems() {
    const [a, b] = selectedCraftItems;
    if (!a || !b) { $("craft-hint").textContent = "조합할 재료가 부족합니다."; return; }
    if (a === b && countForCraft(a) < 2) { $("craft-hint").textContent = "같은 재료를 두 번 선택하려면 2개 이상 필요합니다."; return; }
    if (state.pendingCraftResult) { $("craft-hint").textContent = "먼저 이전 조합 결과를 획득하세요."; return; }
    if (countForCraft(a) < 1 || countForCraft(b) < 1) { $("craft-hint").textContent = "재료 수량이 부족합니다."; render(); return; }

    const recipe = findCraftRecipe(craftType, a, b);
    const resultType = recipe ? (recipe.category || craftType) : "byproduct";
    const resultId = recipe ? recipe.result : "mystery_residue";
    const resultName = recipe ? (recipe.name || null) : null;
    const validResult = resultType === "potato" ? Boolean(potatoById[resultId])
      : resultType === "fertilizer" ? Boolean(fertilizerById[resultId])
      : resultType === "byproduct" ? Boolean(byproductNames[resultId] || resultName)
      : false;
    if (recipe && !validResult) {
      $("craft-hint").textContent = "레시피 결과 데이터가 없습니다. 결과 종류와 ID를 확인하세요.";
      return;
    }
    // 재료 수량을 모두 확인한 다음 소비해 부분 소비를 방지한다.
    if (countForCraft(a) < 1 || countForCraft(b) < 1) {
      $("craft-hint").textContent = "재료 수량이 부족합니다. 재료는 소모되지 않았습니다.";
      return;
    }
    consumeCraftItem(a);
    consumeCraftItem(b);
    selectedCraftItems = [null, null];

    if (recipe) {
      state.pendingCraftResult = { type: resultType, id: resultId, name: resultName };
      if (!state.discoveredRecipes[craftType]) state.discoveredRecipes[craftType] = [];
      if (!state.discoveredRecipes[craftType].includes(recipe.id)) state.discoveredRecipes[craftType].push(recipe.id);
      const info = getCraftResultInfo(state.pendingCraftResult);
      $("craft-hint").textContent = "조합 성공! 결과 칸을 눌러 " + info.name + "을(를) 획득하세요.";
    } else if (rollChance(state.craftSuccessChancePct)) {
      state.pendingCraftResult = { type: "byproduct", id: "mystery_residue", name: null };
      $("craft-hint").textContent = "잘못된 조합이지만 부산물 획득 확률에 당첨됐습니다! 결과 칸을 눌러 획득하세요.";
    } else {
      state.pendingCraftResult = null;
      $("craft-hint").textContent = "잘못된 조합입니다. 재료는 소모됐지만 부산물은 나오지 않았습니다.";
    }
    save();
    render();
  }

  function useByproduct(id) {
    if (id !== "mystery_residue" || count(state.byproducts, id) < 1) return;
    if (state.luckyAuraPending) {
      $("farm-hint").textContent = "이미 다음 수확에 행운의 기운이 적용되어 있습니다.";
      return;
    }
    changeCount("byproducts", id, -1);
    state.luckyAuraPending = true;
    $("farm-hint").textContent = "행운의 기운을 사용했습니다. 다음 수확 1회의 변이 확률이 2배가 됩니다.";
    save();
    render();
  }

  function renderByproducts() {
    const el = $("byproducts");
    if (!el) return;
    el.innerHTML = "";
    const entries = Object.entries(state.byproducts).filter(([, amount]) => Number(amount) > 0);
    if (!entries.length) {
      el.innerHTML = '<p class="empty-note">보유한 부산물이 없습니다.</p>';
      return;
    }
    entries.forEach(([id, amount]) => {
      const usable = id === "mystery_residue";
      const row = document.createElement("div");
      row.className = "item-row";
      const info = document.createElement("span");
      info.className = "item-info";
      const name = document.createElement("strong");
      name.textContent = byproductNames[id] || id;
      const description = document.createElement("small");
      description.textContent = usable ? "행운의 기운 · 다음 수확 1회 변이 확률 2배" : "아직 사용할 수 없는 부산물";
      info.append(name, description);
      const countEl = document.createElement("span");
      countEl.className = "item-count";
      countEl.textContent = "× " + Number(amount);
      row.innerHTML = '<span class="item-icon">🧩</span>';
      row.append(info, countEl);
      const useButton = document.createElement("button");
      useButton.type = "button";
      useButton.className = "item-button";
      useButton.textContent = state.luckyAuraPending && usable ? "효과 적용 중" : "사용";
      useButton.disabled = !usable || state.luckyAuraPending;
      useButton.addEventListener("click", () => useByproduct(id));
      row.appendChild(useButton);
      const autoLabel = document.createElement("label");
      autoLabel.className = "byproduct-auto-toggle";
      const toggle = document.createElement("input");
      toggle.type = "checkbox";
      toggle.checked = Boolean(state.byproductAutoUse[id]);
      toggle.disabled = !usable;
      toggle.addEventListener("change", () => {
        state.byproductAutoUse[id] = toggle.checked;
        save();
        render();
      });
      autoLabel.append(toggle, document.createTextNode("자동 사용"));
      row.appendChild(autoLabel);
      el.appendChild(row);
    });
    if (state.luckyAuraPending) {
      const status = document.createElement("p");
      status.className = "hint byproduct-effect-status";
      status.textContent = "행운의 기운 적용 중 · 다음 수확 1회 후 사라집니다.";
      el.appendChild(status);
    }
  }

  function renderDeveloperTools() {
    const panel = $("developer-panel");
    if (!panel) return;
    panel.hidden = false;
    const launcher = document.querySelector(".developer-launcher");
    if (launcher) launcher.hidden = !devMode;
    if (!devMode) return;
    $("dev-craft-current").textContent = state.craftSuccessChancePct + "%";
    const mutationTargets = potatoes.filter(p => p.id !== "basic" && (p.hasSeed === true || ["mini_water", "starch", "vitamin_c", "protein"].includes(p.id)));
    const mutationEditor = $("dev-mutation-chances");
    if (mutationEditor) {
      mutationEditor.innerHTML =
        '<strong class="dev-mutation-group-title">기본 감자 변이</strong>' +
        mutationTargets.filter(p => p.hasSeed === true && p.craftOnly !== true).map(p => '<label class="dev-mutation-row"><span>' + p.name + '</span><input type="number" min="0" max="100" step="0.01" data-mutation-id="' + p.id + '" data-mutation-group="basic" value="' + Number(state.mutationChances[p.id] ?? p.mutationChancePct ?? 0) + '"><small>%</small></label>').join("") +
        '<strong class="dev-mutation-group-title">미니 감자 변이</strong>' +
        mutationTargets.filter(p => ["mini_water", "starch", "vitamin_c", "protein"].includes(p.id)).map(p => '<label class="dev-mutation-row"><span>' + p.name + '</span><input type="number" min="0" max="100" step="0.01" data-mutation-id="' + p.id + '" data-mutation-group="mini" value="' + Number(state.mutationChances[p.id] ?? p.mutationChancePct ?? 0) + '"><small>%</small></label>').join("");
    }
    if (panel.dataset.ready) return;
    $("dev-potato").innerHTML = potatoes.filter(p => p.hasSeed && !p.craftOnly).map(p => '<option value="' + p.id + '">' + p.name + '</option>').join("");
    $("dev-harvest-potato").innerHTML = potatoes.map(p => '<option value="' + p.id + '">' + p.name + '</option>').join("");
    $("dev-fertilizer").innerHTML = fertilizers.map(f => '<option value="' + f.id + '">' + f.name + '</option>').join("");
    $("dev-craft-chance").value = String(state.craftSuccessChancePct);
    panel.dataset.ready = "1";
  }

  function setupDeveloperTools() {
    $("dev-add-coins").addEventListener("click", () => {
      const amount = Math.floor(Number($("dev-coins").value));
      if (!Number.isFinite(amount) || amount < 1) return alert("1 이상의 PT를 입력하세요.");
      addPT(amount);
      save(); render();
    });
    $("dev-add-potato").addEventListener("click", () => {
      const id = $("dev-potato").value;
      if (!potatoById[id]?.hasSeed || potatoById[id]?.craftOnly) return;
      changeCount("seeds", id, 1);
      discoverPotato(id);
      save(); render();
    });
    $("dev-add-harvest-potato").addEventListener("click", () => {
      const id = $("dev-harvest-potato").value;
      if (!potatoById[id]) return;
      changeCount("harvested", id, 1);
      discoverPotato(id);
      save(); render();
    });
    $("dev-add-fertilizer").addEventListener("click", () => {
      const id = $("dev-fertilizer").value;
      if (!fertilizerById[id]) return;
      changeCount("fertilizers", id, 1);
      save(); render();
    });
    $("dev-set-craft-chance").addEventListener("click", () => {
      const chance = Number($("dev-craft-chance").value);
      if (!Number.isFinite(chance) || chance < 0 || chance > 100) return alert("부산물 제작 확률은 0~100 사이로 입력하세요.");
      state.craftSuccessChancePct = chance;
      $("dev-craft-chance").value = String(chance);
      $("dev-craft-current").textContent = chance + "%";
      save(); render();
    });
    $("dev-set-mutation-chances").addEventListener("click", () => {
      const inputs = [...document.querySelectorAll("[data-mutation-id]")];
      const updates = inputs.map(input => ({ id: input.dataset.mutationId, chance: Number(input.value) }));
      if (updates.some(item => !Number.isFinite(item.chance) || item.chance < 0 || item.chance > 100)) {
        return alert("각 변이 확률은 0~100 사이로 입력하세요.");
      }
      const groups = {
        basic: inputs.filter(input => input.dataset.mutationGroup === "basic").reduce((sum, input) => sum + Number(input.value), 0),
        mini: inputs.filter(input => input.dataset.mutationGroup === "mini").reduce((sum, input) => sum + Number(input.value), 0)
      };
      if (groups.basic > 100.000001) {
        return alert("기본 감자의 변이 확률 합계가 100%를 초과했습니다. 현재 합계: " + groups.basic.toFixed(2) + "%");
      }
      if (groups.mini > 100.000001) {
        return alert("미니 감자의 변이 확률 합계가 100%를 초과했습니다. 현재 합계: " + groups.mini.toFixed(2) + "%");
      }
      updates.forEach(item => { state.mutationChances[item.id] = item.chance; });
      save();
      render();
    });
    $("dev-add-byproduct").addEventListener("click", () => {
      const id = $("dev-byproduct-id").value.trim();
      if (!/^[a-z0-9_-]{1,32}$/i.test(id)) return alert("부산물 ID는 영문, 숫자, _, -만 사용할 수 있습니다.");
      state.byproducts[id] = Number(state.byproducts[id] || 0) + 1;
      save(); render();
    });
    $("dev-complete-growth").addEventListener("click", () => {
      const now = Date.now();
      state.field.forEach(crop => { if (crop) crop.plantedAt = now - crop.growthMs; });
      save(); render();
      $("farm-hint").textContent = "모든 작물의 성장을 완료했습니다.";
    });
  }

  function formatTime(ms) {
    const seconds = Math.ceil(ms / 1000);
    if (seconds < 60) return seconds + "초";
    return Math.floor(seconds / 60) + "분 " + (seconds % 60) + "초";
  }

  $("save-player-name").addEventListener("click", () => {
    const input = $("player-name-input");
    const name = input.value.trim();
    if (!name) {
      alert("이름을 입력하세요.");
      input.focus();
      return;
    }
    if (name.length > 12) {
      alert("이름은 12자 이내로 입력하세요.");
      input.focus();
      return;
    }
    state.playerName = name;
    save();
    render();
    $("farm-hint").textContent = "농장주 이름이 '" + name + "'(으)로 변경되었습니다.";
  });
  $("player-name-input").addEventListener("keydown", event => {
    if (event.key === "Enter") $("save-player-name").click();
  });

  $("sell-all").addEventListener("click", sellAll);
  $("plant-all").addEventListener("click", plantAll);
  $("fertilize-all").addEventListener("click", fertilizeAll);
  $("craft-submit").addEventListener("click", craftItems);
  $("craft-result-button").addEventListener("click", claimCraftResult);
  $("recipe-book-open").addEventListener("click", () => $("recipe-book-dialog").showModal());
  $("recipe-book-close").addEventListener("click", () => $("recipe-book-dialog").close());
  $("recipe-book-dialog").addEventListener("click", event => {
    if (event.target === $("recipe-book-dialog")) $("recipe-book-dialog").close();
  });
  $("craft-slot-1").addEventListener("click", () => clearCraftSlot(0));
  $("craft-slot-2").addEventListener("click", () => clearCraftSlot(1));
  document.querySelectorAll("[data-craft-type]").forEach(button=>button.addEventListener("click",()=>{
    craftType=button.dataset.craftType;
    selectedCraftItems=[null,null];
    document.querySelectorAll("[data-craft-type]").forEach(tab=>{
      const active=tab===button;tab.classList.toggle("selected",active);tab.setAttribute("aria-pressed",String(active));
    });
    $("craft-hint").textContent="선택한 조합 탭의 레시피에 따라 결과가 달라집니다. 재료는 종류에 관계없이 선택할 수 있습니다.";
    renderCraftInventory();
  }));
  $("open-developer").addEventListener("click",()=>{if(devMode)$("developer-dialog").showModal();});
  $("open-collection").addEventListener("click",()=>window.POTATO_NAVIGATE("collection"));
  $("collection-back").addEventListener("click",()=>window.POTATO_NAVIGATE("profile"));
  $("open-achievements").addEventListener("click",()=>window.POTATO_NAVIGATE("achievements"));
  $("open-titles").addEventListener("click",()=>window.POTATO_NAVIGATE("titles"));
  $("open-missions").addEventListener("click",()=>window.POTATO_NAVIGATE("missions"));
  $("missions-back").addEventListener("click",()=>window.POTATO_NAVIGATE("profile"));
  document.addEventListener("click",event=>{const button=event.target.closest("[data-claim-mission]");if(button){const [category,id]=button.dataset.claimMission.split(":");claimMissionReward(category,id);}});
  $("titles-back").addEventListener("click",()=>window.POTATO_NAVIGATE("profile"));
  $("achievements-back").addEventListener("click",()=>window.POTATO_NAVIGATE("profile"));
  $("close-developer").addEventListener("click",()=>$("developer-dialog").close());
  $("developer-dialog").addEventListener("click",event=>{if(event.target===$("developer-dialog"))$("developer-dialog").close();});
  $("reset").addEventListener("click", () => {
    if (!confirm("저장 데이터를 모두 삭제하고 처음부터 시작할까요?")) return;
    state = defaultState();
    selectedSeedId = null;
    fertilizerMode = false;
    selectedFertilizerId = null;
    save();
    render();
    $("farm-hint").textContent = "새 농장을 시작했습니다.";
  });

  async function initialize() {
    const devParam = new URLSearchParams(location.search).get("dev");
    if (devParam) {
      try {
        const bytes = new TextEncoder().encode(devParam);
        const digest = await crypto.subtle.digest("SHA-256", bytes);
        const hash = [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
        devMode = hash === DEV_TOKEN_HASH;
      } catch (error) {
        console.warn("개발자 모드 파라미터를 확인하지 못했습니다.", error);
      }
    }
    if (devMode) {
      document.body.classList.add("dev-mode");
      $("open-developer").hidden = false;
      setupDeveloperTools();
    }
    refreshMissionPeriods();
    setupNavigation();
    setupSecretAchievements();
    setupShopTabs();
    save();
    render();
    setInterval(renderFarm, 1000);
  }
  initialize();
  window.POTATO_GAME = {
    getState: () => structuredClone(state),
    save,
    addPotato: id => {
      if (!potatoById[id]) return false;
      changeCount("seeds", id, 1);
      save();
      render();
      return true;
    },
    addCoins: amount => {
      const value = Math.floor(Number(amount));
      if (!Number.isFinite(value) || value <= 0) return false;
      state.coins += value; save(); render(); return true;
    }
  };
})();
