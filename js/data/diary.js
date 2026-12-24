/* ==========================================================
   data/diary.js : 일기 항목 구성
   - 문구(질문, 보기, 일기에 쓰이는 문장)는 strings/ko.js 의 "dy.<항목>.<보기>" 에 있다.
   - 매일 나오는 항목: mood, did
   - 날짜마다 돌아가며 나오는 항목: sleep → meal → people → weather → noise
   - 조건부 항목: friend(상담에서 친구 이야기를 한 뒤), recall(상담을 한 번이라도 받은 뒤)
   - 선택은 날짜별로 저장되어 이후 상담 조건과 이상 현상에 쓸 수 있다.
   ========================================================== */
window.GAME_DATA = window.GAME_DATA || {};
window.GAME_DATA.diary = {
  options: {"mood": ["low", "calm", "anxious", "numb"], "did": ["lying", "tidy", "out", "blank"], "sleep": ["well", "broken", "little", "dream"], "meal": ["regular", "skipped", "unsure"], "people": ["none", "message", "talk", "avoid"], "friend": ["none", "scene", "blocked", "avoid"], "recall": ["nothing", "scene", "stopped"], "weather": ["clear", "rain", "unsure"], "noise": ["quiet", "knock", "phone"]},
  rotating: ["sleep", "meal", "people", "weather", "noise"],
  // 오늘 쓸 수 있는 항목 id 목록
  itemsFor(day) {
    const ids = ["mood", "did", this.rotating[(day - 1) % this.rotating.length]];
    const S = window.State;
    if (S.hasFlag("claire:friend_mentioned") || S.hasFlag("adrian:friend_mentioned")) ids.push("friend");
    if (S.state.sessionsDone.length > 0) ids.push("recall");
    return ids;
  }
};
