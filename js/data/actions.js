/* ==========================================================
   data/actions.js : 일상 행동 목록과 소요 시간 (분)
   소요 시간은 초기 제안값이며 실제 진행에 맞게 조정한다.
   표시 이름은 strings/ko.js의 "action.<id>" 키에서 가져온다.
   ========================================================== */
window.GAME_DATA = window.GAME_DATA || {};
window.GAME_DATA.config = {
  WAKE_MINUTES: 7 * 60,   // 기상 시각 07:00
  DAY_END_MINUTES: 24 * 60
};
window.GAME_DATA.groups = ["personal", "life", "session"];
window.GAME_DATA.actions = [
  // 홈 화면에는 보이지 않는 행동 (연락 답장, 기록 대조)
  { id: "reply",     group: "hidden", minutes: 2 },
  { id: "compare",   group: "hidden", minutes: 5 },
  { id: "glance",    group: "personal", minutes: 1 },
  { id: "inspect",   group: "personal", minutes: 3 },
  { id: "diary",     group: "personal", minutes: 5 },
  { id: "documents", group: "personal", minutes: 3 },
  { id: "memo",      group: "personal", minutes: 1 },
  { id: "messages",  group: "personal", minutes: 2 },

  { id: "meal",      group: "life", minutes: 20 },
  { id: "shower",    group: "life", minutes: 15 },
  { id: "rest",      group: "life", minutes: 30 },
  { id: "hobby",     group: "life", minutes: 30 },

  { id: "reread",    group: "session", minutes: 2 },
  { id: "book",      group: "session", minutes: 2 },
  { id: "other",     group: "session", minutes: 2 },
  { id: "survey",    group: "session", minutes: 2 },
  { id: "mail",      group: "session", minutes: 2 },
  { id: "forms",     group: "session", minutes: 1 },
  { id: "progress",  group: "session", minutes: 2 }
];
