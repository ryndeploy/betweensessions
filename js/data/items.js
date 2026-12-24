/* ==========================================================
   data/items.js : 인벤토리 물품
   - kind "own"     : 처음부터 있는 내 물건 (구입 기록 있음)
   - kind "unknown" : 이야기 진행에 따라 아침에 하나씩 들어오는 출처 불명 물품
   - 이름과 설명 문구는 strings/story-ko.js 의 "item.<id>.name / .short / .detail" 에 있다.
   - 들어오는 조건은 story.js 의 RULES 에 있다. (무작위 없음)
   ========================================================== */
window.GAME_DATA = window.GAME_DATA || {};
window.GAME_DATA.items = [
  { id: "phone",    kind: "own" },
  { id: "wallet",   kind: "own" },
  { id: "housekey", kind: "own" },
  { id: "mug",      kind: "own" },
  { id: "keychain", kind: "unknown" },
  { id: "photo",    kind: "unknown" },
  { id: "shoes",    kind: "unknown" },
  { id: "receipt",  kind: "unknown" },
  { id: "notebook", kind: "unknown", extra: true }   // 렌의 수첩: face 결말 조건에는 들어가지 않는다
];
// 게임이 끝나는 날 (이날 밤 잠자리에 들면 엔딩)
window.GAME_DATA.config.LAST_DAY = 21;   // 3주. 1일차는 월요일이다.

// 예약이 몰리는 날 (그날 신청하면 대기 시간이 생긴다. 분 단위). 무작위가 아니라 정해진 날이다.
// 둘째 주부터 생기고, 균열 이후인 셋째 주에 길어진다.
window.GAME_DATA.bookingQueue = {
  claire: { 4: 12, 11: 18, 15: 26 },
  daniel: { 5: 15, 12: 20, 16: 30 },
  emily:  { 6: 10, 13: 22, 17: 28 },
  adrian: { 7: 14, 14: 24, 19: 35 }
};

// 상담사별 근무 요일 (1=월 … 7=일). 하루에 받을 수 있는 상담은 상담사와 상관없이 한 번뿐이다.
// 3주째의 마지막 근무일이 서로 겹치지 않게 짜서, 네 명의 마지막 상담(7회차)을 모두 볼 수 있다.
//   Claire 목(18일) · Daniel 금(19일) · Emily 토(20일) · Adrian 일(21일, 마지막 날)
window.GAME_DATA.schedule = {
  claire: [1, 4],   // 월, 목
  daniel: [2, 5],   // 화, 금
  emily:  [3, 6],   // 수, 토
  adrian: [3, 7]    // 수, 일
};
