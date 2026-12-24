/* ==========================================================
   i18n.js : 문구 조회 함수 t(key, vars)
   게임 언어는 한국어(ko) 단일. 키가 없으면 키 자체를 반환한다.
   문구 안의 {name}은 vars 객체의 값으로 치환된다.
   인물 이름 발음({adrian}, {player} 등)은 names.js가 자동으로 채운다.
   ========================================================== */
(function () {
  "use strict";
  const LOCALE = "ko";

  // 문구 안의 {name}을 값으로 바꾼다. 인물 이름 발음은 names.js가 채운다.
  function fillText(text, vars) {
    const base = window.Names ? window.Names.vars() : {};
    const all = vars ? Object.assign({}, base, vars) : base;
    return text.replace(/\{(\w+)\}/g, (m, k) => (k in all ? all[k] : m));
  }

  function t(key, vars) {
    const table = (window.STRINGS && window.STRINGS[LOCALE]) || {};
    return fillText(key in table ? table[key] : key, vars);
  }

  window.t = t;
  window.fillText = fillText;
})();
