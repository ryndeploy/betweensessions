/* ==========================================================
   save-views.js : 저장 / 불러오기 화면 (슬롯 4개, 수동 저장)
   - 저장, 삭제, 저장 없이 불러오기는 한 번 더 눌러 확인한다.
   ========================================================== */
(function () {
  "use strict";

  let pending = null;   // 확인 대기 중인 동작. 예: "save-1", "delete-2", "load-1"
  let message = "";     // 화면 위쪽에 보여 줄 결과 문구

  // 다른 화면으로 이동하면 확인 대기 상태를 해제한다.
  window.addEventListener("hashchange", () => { pending = null; });

  function fmtWhen(ms) {
    return new Date(ms).toLocaleString("en-US", {
      month: "2-digit", day: "2-digit", year: "numeric", hour: "numeric", minute: "2-digit"
    });
  }

  function esc(v) {
    return String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function slotCard(n, loggedIn) {
    const info = State.slotInfo(n);
    const active = State.activeSlot === n;
    const btn = (action, label, cls) =>
      `<button class="btn ${cls || ""}" type="button" data-slot-action="${action}" data-slot="${n}">${label}</button>`;

    const body = info
      ? `<div class="slot-main">${esc(info.nickname)} · ${State.dayLabel(info.day)}</div>
         <div class="muted">${State.fmtTime(info.minutes)}</div>
         <div class="muted">${info.ended ? t("save.slotEnded") : info.lastCounselor
           ? t("save.slotSessions", { n: info.sessions, name: Names.display(info.lastCounselor) })
           : t("save.slotNoSession")}</div>
         <div class="muted">${t("save.savedAt", { when: fmtWhen(info.savedAt) })}</div>`
      : `<div class="slot-main muted">${t("save.empty")}</div>
         <div class="muted slot-ghost">&nbsp;</div><div class="muted slot-ghost">&nbsp;</div><div class="muted slot-ghost">&nbsp;</div>`;

    const buttons = [];
    if (loggedIn) {
      const sure = pending === "save-" + n;
      if (info) buttons.push(sure ? btn("save", t("save.overwrite"), "danger") : btn("save", t("save.save"), "primary"));
      else buttons.push(btn("save", t("save.save"), "primary"));
    }
    if (info) {
      const needConfirm = loggedIn && State.dirty;
      const sureLoad = pending === "load-" + n;
      buttons.push(needConfirm && sureLoad ? btn("load", t("save.loadConfirm"), "danger")
                                           : btn("load", t("save.load"), loggedIn ? "" : "primary"));
      buttons.push(pending === "delete-" + n ? btn("delete", t("save.deleteConfirm"), "danger")
                                             : btn("delete", t("save.delete")));
    }
    if (pending && pending.endsWith("-" + n)) buttons.push(btn("cancel", t("save.cancel")));

    return `
      <article class="slot-card ${info ? "filled" : "empty"} ${active ? "active" : ""} ${info && info.phase === "cracked" ? "slot-cracked" : ""}">
        <div class="slot-title">${t("save.slot", { n })}${active ? ` <span class="tag">${t("save.activeTag")}</span>` : ""}</div>
        <div class="slot-body">${body}</div>
        <div class="slot-actions">${buttons.join("")}</div>
      </article>`;
  }

  VIEWS.save = function () {
    const loggedIn = State.isLoggedIn();
    const cards = [];
    for (let n = 1; n <= State.SLOT_COUNT; n++) cards.push(slotCard(n, loggedIn));

    const status = loggedIn
      ? `<p class="save-status ${State.dirty ? "dirty" : ""}">${t(State.dirty ? "save.statusDirty" : "save.statusClean")}</p>`
      : `<p class="save-status">${t("save.needLogin")}</p>`;

    return `
      ${message ? `<div class="save-toast" role="status">${message}</div>` : ""}
      <section class="panel">
        <div class="panel-head"><h2>${t("save.heading")}</h2></div>
        <p class="muted" style="margin-top:0">${t("save.notice")}</p>
        ${status}
        <div class="save-grid">${cards.join("")}</div>
      </section>`;
  };

  VIEW_BIND.save = function () {
    message = "";   // 한 번 보여 준 결과 문구는 다음 그리기에서 지운다.
    document.querySelectorAll("[data-slot-action]").forEach(el => {
      el.addEventListener("click", () => onAction(el.dataset.slotAction, Number(el.dataset.slot)));
    });
  };

  function onAction(action, n) {
    const loggedIn = State.isLoggedIn();
    const key = action + "-" + n;

    if (action === "cancel") { pending = null; return game.refresh(); }

    if (action === "save") {
      if (State.slotInfo(n) && pending !== key) { pending = key; return game.refresh(); }
      pending = null;
      const res = State.saveToSlot(n);
      message = res.ok ? t("save.msgSaved", { n }) : t("save.storageError");
      return game.refresh();
    }

    if (action === "delete") {
      if (pending !== key) { pending = key; return game.refresh(); }
      pending = null;
      State.deleteSlot(n);
      message = t("save.msgDeleted", { n });
      return game.refresh();
    }

    if (action === "load") {
      if (loggedIn && State.dirty && pending !== key) { pending = key; return game.refresh(); }
      pending = null;
      const res = State.loadFromSlot(n);
      if (!res.ok) return game.refresh();
      if (window.Chat) { Chat.lastEnded = null; Chat.resume(); }   // 저장 당시 진행 중이던 상담은 이어서 진행
      State.setFlash(t("save.msgLoaded", { n }));
      if (location.hash === "#/home") game.refresh();
      else location.hash = "#/home";
    }
  }
})();
