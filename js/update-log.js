(() => {
  "use strict";

  const CURRENT_VERSION = "0.6.1";
  const STORAGE_KEY = "potato_update_log_seen";
  const updates = [
    { version: "0.6.1", title: "미니 감자 및 변이 확장", notes: [
      "신규 감자 추가",
      "미니 감자 수확 변이 시스템 추가",
      "개발자 도구의 변이 확률 적용 개선",
      "도감 정보 및 이미지 개선"
    ]},
    { version: "0.6.0", title: "미션 업데이트", notes: [
      "일일 미션 및 주간 미션 추가",
      "미션 화면과 진행 상황 표시 추가"
    ]},
    { version: "0.5.0", title: "칭호 업데이트", notes: [
      "플레이어 이름 변경 기능 추가",
      "칭호 수집 및 장착 시스템 추가",
      "프로필 화면 개선"
    ]},
    { version: "0.4.2", title: "감자 및 씨감자 개선", notes: [
      "신규 감자 추가",
      "감자의 가격이 조정되었습니다.",
      "감자별 성장 시간 및 씨감자 구매 기능 개선"
    ]},
    { version: "0.4.1", title: "씨감자 관리 개선", notes: [
      "씨감자 보유 여부에 따른 감자 구분",
      "개발자 도구의 감자 지급 기능 개선"
    ]},
    { version: "0.4.0", title: "레시피 도감 개선", notes: [
      "레시피 도감을 팝업 형식으로 변경",
      "발견하지 못한 레시피 숨김 처리"
    ]},
    { version: "0.3.9", title: "레시피 발견 시스템", notes: [
      "조합 성공 시 레시피 발견 기록 추가",
      "레시피 도감 추가"
    ]},
    { version: "0.3.6", title: "비료 조합 확장", notes: [
      "신규 비료 추가",
      "비료 조합 레시피 추가",
      "비료 상점 판매 항목 제한"
    ]},
    { version: "0.3.5", title: "조합 감자 개선", notes: [
      "조합 전용 감자를 연구 목록에서 제외",
      "조합 재료 분류 개선"
    ]},
    { version: "0.3.4", title: "조합 시스템 개선", notes: [
      "조합 감자의 판매 가격을 조정했습니다.",
      "감자·비료·부산물 조합 구조 확장"
    ]},
    { version: "0.3.1", title: "부산물 및 농장 편의 기능", notes: [
      "부산물 효과 및 자동 사용 기능 추가",
      "전체 밭 심기 및 비료 주기 기능 추가",
      "부산물 제작 확률 설정 추가"
    ]},
    { version: "0.3.0", title: "업적 업데이트", notes: [
      "업적 시스템 추가",
      "히든 업적 추가"
    ]},
    { version: "0.2.12", title: "게임 밸런스 개선", notes: [
      "감자의 가격이 조정되었습니다.",
      "감자 성장 시간 조정",
      "개발자 모드 접근 방식 개선"
    ]},
    { version: "0.2.9", title: "도감 업데이트", notes: [
      "감자 도감 추가",
      "발견한 감자 정보 표시",
      "감자 설명 개선"
    ]},
    { version: "0.2.8", title: "변이 시스템 업데이트", notes: [
      "감자 변이 시스템 추가",
      "변이 확률 개발자 설정 추가",
      "화폐 명칭을 PT로 변경"
    ]},
    { version: "0.2.7", title: "연구 및 프로필 업데이트", notes: [
      "프로필 및 플레이 통계 추가",
      "연구 시스템 추가",
      "감자와 비료 상점 분리"
    ]},
    { version: "0.2.1", title: "조합 시스템 초기 업데이트", notes: [
      "조합 화면 및 개발자 도구 개선",
      "개별 감자 판매 기능 추가",
      "부산물 조합 기능 초기 버전 추가"
    ]},
    { version: "0.2.0", title: "화면 구성 업데이트", notes: [
      "하단 탭 내비게이션 추가",
      "모바일 화면 구성 개선",
      "조합 시스템 초기 화면 추가"
    ]},
    { version: "0.0.1", title: "최초 버전", notes: [
      "감자 재배 및 수확 시스템 추가",
      "감자 판매 및 비료 시스템 추가",
      "기본 게임 구조 구현"
    ]}
  ];

  const dialog = document.getElementById("update-log-dialog");
  const list = document.getElementById("update-log-list");
  const openButton = document.getElementById("open-update-log");
  const closeButton = document.getElementById("update-log-close");
  const newBadge = document.getElementById("update-log-new");
  if (!dialog || !list || !openButton || !closeButton || !newBadge) return;

  list.innerHTML = updates.map((entry, index) => (
    '<article class="update-log-entry' + (index === 0 ? ' current' : '') + '">' +
      '<h3>Version ' + entry.version + ' · ' + entry.title + '</h3>' +
      '<p>' + (index === 0 ? '현재 버전' : '이전 업데이트') + '</p>' +
      '<ul>' + entry.notes.map(note => '<li>' + note + '</li>').join('') + '</ul>' +
    '</article>'
  )).join("");

  const seenVersion = localStorage.getItem(STORAGE_KEY);
  newBadge.hidden = seenVersion === CURRENT_VERSION;

  openButton.addEventListener("click", () => {
    dialog.showModal();
    localStorage.setItem(STORAGE_KEY, CURRENT_VERSION);
    newBadge.hidden = true;
  });
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
})();
