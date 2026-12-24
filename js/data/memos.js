/* ==========================================================
   data/memos.js : 개인 메모(방 안에 놓여 있는 쪽지) 목록
   - 문구는 strings/ko.js, strings/story-ko.js 의 "memo.note.<id>" 에 있다.
   - day         : 이 날짜부터 읽을 수 있다.
   - afterSession: true 이면 상담을 한 번이라도 받은 뒤에 열린다.
   - anomaly     : 쓴 적 없는 메모(이상 현상). when() 이 참이 되는 날부터 나타난다.
                   조건은 이야기 진행 상태에만 묶여 있고, 조건이 참이 된 다음 날 아침에 나타난다.
   ========================================================== */
window.GAME_DATA = window.GAME_DATA || {};
window.GAME_DATA.memos = {
  list: [
    { id: "m1", day: 1 },
    { id: "m2", day: 1 },
    { id: "m3", day: 3 },
    { id: "m4", day: 5 },
    { id: "m5", day: 1, afterSession: true },
    { id: "m6", day: 8 },
    { id: "m7", day: 4 },
    { id: "m8", day: 6 },
    { id: "m9", day: 10 },
    { id: "m10", day: 12 },
    { id: "m11", day: 16 },
    { id: "m12", day: 21, afterSession: true },
    { id: "x1", anomaly: true, when: () => window.Story.has("keychain") },
    { id: "x2", anomaly: true, when: () => window.Story.has("shoes") },
    { id: "x3", anomaly: true, when: () => window.State.stage("adrian") >= 3 },
    { id: "x4", anomaly: true, when: () => window.State.state.phase === "cracked" },
    { id: "x5", anomaly: true, when: () => (window.State.state.wrenCount || 0) >= 2 }
  ],
  available(day, sessionsDone) {
    const found = window.State.state.anomalyMemos || [];
    return this.list.filter(m => m.anomaly
      ? found.indexOf(m.id) >= 0
      : day >= m.day && (!m.afterSession || sessionsDone > 0));
  }
};
