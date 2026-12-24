/* ==========================================================
   data/oldmessages.js : Elliot과 나눈 옛 메시지 (사건 전 몇 달)
   - 문구는 strings/story-ko.js 의 "om.<id>.*" 에 있다. 대화 줄은 "om.<id>.lines"
     (한 줄에 하나, "E|" = Elliot, "P|" = 나, "S|" = 시스템 안내)
   - 아침마다 when() 이 참이 된 대화가 하나씩 열린다. (story.js 아침 훅)
   - 조건은 날짜와 이야기 진행 상태에 묶여 있다. 무작위로 열리지 않는다.
   ========================================================== */
window.GAME_DATA = window.GAME_DATA || {};
window.GAME_DATA.oldMessages = [
  { id: "om1", when: s => true },
  { id: "om2", when: s => s.day >= 3 },
  { id: "om3", when: s => s.day >= 5 && s.sessionsDone.length >= 2 },
  { id: "om4", when: s => s.day >= 8 && window.Story.anyFlag("friend_mentioned") },
  { id: "om5", when: s => s.day >= 11 && window.Story.has("keychain") },
  // 렌을 처음 이름으로 부르는 옛 메시지: 균열 이후, 바뀌어 보내진 답이 생기거나 수첩이 들어온 뒤
  { id: "om8", when: s => s.phase === "cracked" && ((s.wrenCount || 0) >= 1 || window.Story.has("notebook")) },
  { id: "om6", when: s => s.day >= 15 && window.Story.has("shoes") },
  { id: "om7", when: s => s.day >= 18 && window.Story.has("receipt") }
];
