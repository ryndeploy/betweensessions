/* ==========================================================
   data/survey.js : 설문 문항 구성
   모든 문항은 "그렇다" 정도를 1~5점으로 답한다. (1 전혀 그렇지 않다 ~ 5 매우 그렇다)
   문항 문구는 strings/ko.js 의 "sv.<id>" 에 있다.
   Day 1은 기본 문항만, 이후에는 날짜마다 추가 문항이 하나씩 붙는다.
   ========================================================== */
window.GAME_DATA = window.GAME_DATA || {};
window.GAME_DATA.survey = {
  base: ["mood", "sleep", "appetite", "gap", "people"],
  extras: ["concentration", "timeloss", "repeat", "watched", "smell", "night"],      // Day 2부터 순서대로 돌아가며 추가
  scale: 5,
  questionsFor(day) {
    const ids = this.base.slice();
    if (day >= 2) ids.push(this.extras[(day - 2) % this.extras.length]);
    return ids;
  }
};
