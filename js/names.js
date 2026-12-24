/* ==========================================================
   names.js : 이름 표기 규칙
   - 화면에는 영문 이름을 그대로 표시한다. (Names.display)
   - 대사와 안내 문구에서는 한국어 발음으로 부른다. t()가 아래 값을 자동으로 채운다.
       {adrian}      → 에이드리언          {adrianFull} → 에이드리언 헤일
       {player}      → 플레이어 닉네임의 한국어 발음(가입 시 입력)
       {playerName}  → 플레이어 닉네임(영문 표기)
   ========================================================== */
(function () {
  "use strict";
  const PEOPLE = window.GAME_DATA.people;

  function vars() {
    const v = {};
    Object.keys(PEOPLE).forEach(k => {
      const p = PEOPLE[k];
      v[k] = p.reading.given;
      v[k + "Full"] = p.reading.given + " " + p.reading.family;
    });
    const acc = window.State && window.State.state && window.State.state.account;
    v.player = (acc && acc.nicknameReading) || "회원";
    v.playerName = (acc && acc.nickname) || "";
    return v;
  }

  window.Names = {
    people: PEOPLE,
    vars,
    display(key) { return PEOPLE[key].name; }
  };
})();
