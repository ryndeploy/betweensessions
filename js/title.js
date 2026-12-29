/* ==========================================================
   title.js : 게임 바깥 틀
   - Meta  : 저장 칸과 별개로 이 브라우저에 남는 기록 (본 결말, 찾은 것들, 끝낸 횟수)
             localStorage "bs.meta". 2회차 변화(cond.replay)와 기록 화면이 읽는다.
   - Title : 페이지를 열 때마다 뜨는 타이틀 화면 (상담 사이트 첫 화면 모양)
             새로 시작 → 이용 안내 → 가입 / 이어하기 → 저장 화면 / 기록 / 크레딧
   - 첫날 안내 : 1일차 홈 화면 맨 위에 한 번만 뜨는 안내 패널의 닫기 처리
   ========================================================== */
(function () {
  const KEY = "bs.meta";
  const ENDINGS = ["noticed", "face", "cover"];
  const EPI_SETS = ["truth", "cover"];
  const MEMO_IDS = ["x1", "x2", "x3", "x4", "x5"];
  const WREN_TOTAL = (window.WREN_OVERRIDES || []).length || 21;
  const OM_IDS = (window.GAME_DATA.oldMessages || []).map(o => o.id);
  const UNKNOWN = (window.GAME_DATA.items || []).filter(i => i.kind === "unknown").map(i => i.id);

  const blank = () => ({ endings: {}, epi: {}, memos: [], items: [], oms: [], wren: [], cx: [], hw: [], sess: [], viewed: {}, plays: 0 });
  const CX_TOTAL = 6, HW_TOTAL = 30, SESS_TOTAL = 28;   // 기록 대조 어긋남 6, 과제 30종, 상담 4명 × 7회 (12-30)
  let m = blank();
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "null");
    if (raw && typeof raw === "object") m = Object.assign(blank(), raw);
  } catch (e) { /* 저장소를 못 쓰면 이번 실행에만 */ }

  function save() { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) { /* 무시 */ } }
  function addAll(arr, vals) {
    let ch = false;
    vals.forEach(v => { if (arr.indexOf(v) < 0) { arr.push(v); ch = true; } });
    return ch;
  }

  // 상태가 바뀔 때마다 새로 찾은 것만 덧붙인다. 지우지는 않는다.
  function record(s) {
    if (!s || !s.account) return;
    let ch = false;
    ch = addAll(m.memos, (s.anomalyMemos || []).filter(id => MEMO_IDS.indexOf(id) >= 0)) || ch;
    ch = addAll(m.items, Object.keys(s.items || {}).filter(id => s.items[id].inspected && UNKNOWN.indexOf(id) >= 0)) || ch;
    ch = addAll(m.oms, (s.oldMessagesSeen || []).filter(id => OM_IDS.indexOf(id) >= 0)) || ch;
    ch = addAll(m.wren, Object.keys(s.flags || {}).filter(k => /:wren_\d+$/.test(k)).map(k => k.split(":")[1])) || ch;
    ch = addAll(m.cx, (s.cxFound || []).map(f => f.id)) || ch;
    ch = addAll(m.hw, Object.keys(s.forms || {}).filter(k => s.forms[k].answers)) || ch;
    ch = addAll(m.sess, s.seenSessions || []) || ch;
    if (s.ended && !m.endings[s.ended]) { m.endings[s.ended] = true; ch = true; }
    if (s.ended && !s.metaCounted) { s.metaCounted = true; m.plays++; ch = true; }
    if (s.epilogue && s.epilogue.done && !m.epi[s.epilogue.set]) { m.epi[s.epilogue.set] = true; ch = true; }
    if (ch) save();
  }

  window.Meta = {
    get data() { return m; },
    seenAny() { return ENDINGS.some(id => m.endings[id]); },
    record,
    clear() { m = blank(); save(); }
  };
  State.subscribe(record);

  // ---------- 타이틀 화면 ----------
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let el = null;
  let panel = "main";
  let clearPending = false;

  function ambientOn() { try { return localStorage.getItem("bs.ambient") !== "off"; } catch (e) { return true; } }
  // 가장 최근에 저장한 칸
  function latestSlot() {
    let best = null;
    for (let i = 1; i <= State.SLOT_COUNT; i++) {
      const info = State.slotInfo(i);
      if (info && (!best || info.savedAt > best.savedAt)) best = info;
    }
    return best;
  }
  function hasSave() { return !!latestSlot(); }

  function mainHtml() {
    const seen = Meta.seenAny();
    const last = latestSlot();
    const can = !!last;
    return `
      <div class="ttl-logo-wrap">
        <h1 class="ttl-logo ${seen ? "glitch" : ""}" data-text="${t("ttl.logo")}">${t("ttl.logo")}</h1>
        ${seen ? `<span class="ttl-trace" aria-hidden="true">${t("ttl.trace")}</span>` : ""}
      </div>
      <p class="ttl-sub">${t("ttl.sub")}</p>
      <nav class="ttl-menu">
        <button class="ttl-btn primary" type="button" data-ttl="new">${t("ttl.new")}</button>
        <button class="ttl-btn" type="button" data-ttl="continue" ${can ? "" : "disabled"}>${can ? t("ttl.continue") : t("ttl.continueNone")}</button>
        <button class="ttl-btn" type="button" data-ttl="load">${t("ttl.load")}</button>
        <button class="ttl-btn" type="button" data-ttl="records">${t("ttl.records")}</button>
        <button class="ttl-btn" type="button" data-ttl="credits">${t("ttl.credits")}</button>
      </nav>
      <button class="ttl-sound" type="button" data-ttl="sound">${t("ttl.sound", { state: t(ambientOn() ? "ttl.soundOn" : "ttl.soundOff") })}</button>`;
  }

  function noticeHtml() {
    const ps = ["p1", "p2", "p3", "p4", "p5", "p6"].map(k => `<p>${t("notice." + k)}</p>`).join("");
    return `
      <h2 class="ttl-h">${t("notice.heading")}</h2>
      <div class="ttl-text">${ps}</div>
      <div class="ttl-row">
        <button class="ttl-btn primary" type="button" data-ttl="start">${t("notice.agree")}</button>
        <button class="ttl-btn" type="button" data-ttl="back">${t("ttl.back")}</button>
      </div>`;
  }

  function recordsHtml() {
    const end = ENDINGS.map(id => `<li class="${m.endings[id] ? "on" : ""}">${m.endings[id] ? esc(t("ending." + id + ".title")) : t("rec.unknown")}</li>`).join("");
    const epi = EPI_SETS.map(id => `<li class="${m.epi[id] ? "on" : ""}">${m.epi[id] ? t("rec.epi." + id) : t("rec.unknown")}</li>`).join("");
    const items = UNKNOWN.map(id => `<li class="${m.items.indexOf(id) >= 0 ? "on" : ""}">${m.items.indexOf(id) >= 0 ? esc(t("item." + id + ".name")) : t("rec.unknown")}</li>`).join("");
    // 지난번에 기록 화면을 본 뒤로 늘어난 줄에는 '새로 찾음'을 붙인다
    const prev = m.viewed || {};
    const row = (k, a, n) => `<tr><td>${t(k)}${prev[k] != null && a > prev[k] ? ` <span class="rec-new">${t("rec.new")}</span>` : ""}</td><td>${t("rec.count", { a, n })}</td></tr>`;
    const now = { "rec.memos": m.memos.length, "rec.oms": m.oms.length, "rec.wren": m.wren.length, "rec.cx": (m.cx || []).length, "rec.hw": (m.hw || []).length, "rec.sess": (m.sess || []).length };
    setTimeout(() => { m.viewed = now; save(); }, 0);
    return `
      <h2 class="ttl-h">${t("rec.heading")}</h2>
      <p class="ttl-lead">${t("rec.lead")}</p>
      <h3 class="ttl-h3">${t("rec.endings")}</h3><ul class="ttl-chips">${end}</ul>
      <h3 class="ttl-h3">${t("rec.epilogues")}</h3><ul class="ttl-chips">${epi}</ul>
      <h3 class="ttl-h3">${t("rec.found")}</h3>
      <ul class="ttl-chips">${items}</ul>
      <table class="ttl-table"><tbody>
        ${row("rec.memos", m.memos.length, MEMO_IDS.length)}
        ${row("rec.oms", m.oms.length, OM_IDS.length)}
        ${row("rec.wren", m.wren.length, WREN_TOTAL)}
        ${row("rec.cx", (m.cx || []).length, CX_TOTAL)}
        ${row("rec.hw", (m.hw || []).length, HW_TOTAL)}
        ${row("rec.sess", (m.sess || []).length, SESS_TOTAL)}
        <tr><td>${t("rec.plays")}</td><td>${m.plays}</td></tr>
      </tbody></table>
      <div class="ttl-row">
        <button class="ttl-btn" type="button" data-ttl="back">${t("ttl.back")}</button>
        <button class="ttl-btn ${clearPending ? "danger" : "quiet"}" type="button" data-ttl="clear">${t(clearPending ? "rec.resetConfirm" : "rec.reset")}</button>
      </div>`;
  }

  // ---------- 저장 파일 내보내기 / 불러오기 ----------
  // 저장 칸 4개와 기록(bs.meta)을 한 파일(.json)로 묶는다. 다운로드가 막힌 환경을 위해 같은 내용을 글자로도 보여 준다.
  // 내보내기는 게임 안 설정 화면, 밖에서 불러오기는 불러오기(저장) 화면에 있다.
  function packBackup() {
    const slots = {};
    for (let i = 1; i <= State.SLOT_COUNT; i++) {
      const raw = localStorage.getItem("bs.slot." + i);
      if (raw) slots[i] = JSON.parse(raw);
    }
    return JSON.stringify({ game: "BETWEEN SESSIONS", v: 1, at: Date.now(), slots, meta: m });
  }
  function unpackBackup(text) {
    let d;
    try { d = JSON.parse(String(text).trim()); } catch (e) { return { ok: false, msg: t("backup.bad") }; }
    if (!d || d.game !== "BETWEEN SESSIONS" || typeof d.slots !== "object") return { ok: false, msg: t("backup.bad") };
    let n = 0;
    Object.keys(d.slots).forEach(k => {
      const i = Number(k), sl = d.slots[k];
      if (i >= 1 && i <= State.SLOT_COUNT && sl && sl.data && typeof sl.data.day === "number") {
        localStorage.setItem("bs.slot." + i, JSON.stringify(sl)); n++;
      }
    });
    if (d.meta && typeof d.meta === "object") {
      const o = d.meta;
      Object.keys(o.endings || {}).forEach(k => { m.endings[k] = true; });
      Object.keys(o.epi || {}).forEach(k => { m.epi[k] = true; });
      ["memos", "items", "oms", "wren"].forEach(k => addAll(m[k], o[k] || []));
      m.plays = Math.max(m.plays, o.plays || 0);
      save();
    }
    return { ok: true, msg: t("backup.done", { n }) };
  }
  const Backup = window.Backup = {
    exportMsg: "", exportCode: "", importMsg: "", importOk: false,
    pack: packBackup,
    unpack: unpackBackup,
    doExport() {
      Backup.exportCode = packBackup();
      try {
        const blob = new Blob([Backup.exportCode], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        const d = new Date();
        link.href = url;
        link.download = "between-sessions-" + d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") + ".json";
        document.body.appendChild(link); link.click(); link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        Backup.exportMsg = t("backup.exported");
      } catch (e) { Backup.exportMsg = t("backup.exportedCode"); }
    },
    doImport(text) {
      if (!String(text || "").trim()) { Backup.importOk = false; Backup.importMsg = t("backup.empty"); return; }
      const r = unpackBackup(text);
      Backup.importOk = r.ok; Backup.importMsg = r.msg;
    },
    clearMsgs() { Backup.exportMsg = ""; Backup.exportCode = ""; Backup.importMsg = ""; }
  };

  // 타이틀의 불러오기: 저장 칸 4개를 바로 고르고, 아래에서 밖에서 가져온 코드·파일도 불러온다.
  let codeMode = null;   // null | "out"(코드로 내보내기) | "in"(코드로 불러오기)
  function loadHtml() {
    const cards = [];
    for (let n = 1; n <= State.SLOT_COUNT; n++) {
      const info = State.slotInfo(n);
      const lines = info
        ? `<div class="ttl-slot-main">${esc(info.nickname)} · ${State.dayLabel(info.day)}</div>
           <div class="ttl-slot-sub">${info.ended ? t("save.slotEnded") : info.lastCounselor
             ? t("save.slotSessions", { n: info.sessions, name: Names.display(info.lastCounselor) })
             : t("save.slotNoSession")}</div>
           <div class="ttl-slot-sub">${new Date(info.savedAt).toLocaleString("en-US", { month: "2-digit", day: "2-digit", year: "numeric", hour: "numeric", minute: "2-digit" })}</div>`
        : `<div class="ttl-slot-main ttl-slot-empty">${t("save.empty")}</div><div class="ttl-slot-sub">&nbsp;</div><div class="ttl-slot-sub">&nbsp;</div>`;
      cards.push(`<article class="ttl-slot ${info ? "filled" : "empty"} ${info && info.phase === "cracked" ? "slot-cracked" : ""}">
        <div class="ttl-slot-title">${t("save.slot", { n })}</div>
        <div class="ttl-slot-body">${lines}</div>
        <button class="ttl-btn ${info ? "primary" : ""}" type="button" data-ttl="loadSlot" data-n="${n}" ${info ? "" : "disabled"}>${t("save.load")}</button>
      </article>`);
    }
    return `
      <h2 class="ttl-h">${t("ttl.loadHeading")}</h2>
      <div class="ttl-slots">${cards.join("")}</div>
      <div class="ttl-codelinks">
        <button class="ttl-link" type="button" data-ttl="codeIn" aria-pressed="${codeMode === "in"}">${t("backup.codeIn")}</button>
        <span aria-hidden="true">·</span>
        <button class="ttl-link" type="button" data-ttl="codeOut" aria-pressed="${codeMode === "out"}">${t("backup.codeOut")}</button>
      </div>
      ${codeMode === "out" ? `<p class="ttl-small">${t("backup.outLead")}</p>
      <textarea id="bk-out" class="ttl-code" rows="3" readonly spellcheck="false">${esc(Backup.pack())}</textarea>` : ""}
      ${codeMode === "in" ? `<p class="ttl-small">${t("backup.inLead")}</p>
      <textarea id="bk-code" class="ttl-code" rows="3" spellcheck="false" placeholder="${t("backup.codePlaceholder")}"></textarea>
      <div class="ttl-row"><button class="ttl-btn" type="button" data-backup="code">${t("backup.importCode")}</button></div>` : ""}
      <div class="ttl-row"><button class="ttl-btn quiet" type="button" data-ttl="back">${t("ttl.back")}</button></div>
      ${Backup.importMsg ? `<p class="ttl-msg" role="status">${esc(Backup.importMsg)}</p>` : ""}`;
  }

  function creditsHtml() {
    const lines = t("cr.lines").split("\n").map(x => x ? `<p>${esc(x)}</p>` : `<p class="gap"></p>`).join("");
    return `
      <h2 class="ttl-h">${t("cr.heading")}</h2>
      <div class="ttl-credits">${lines}</div>
      <div class="ttl-row"><button class="ttl-btn" type="button" data-ttl="back">${t("ttl.back")}</button></div>`;
  }

  function draw() {
    if (!el) return;
    const body = { main: mainHtml, notice: noticeHtml, records: recordsHtml, credits: creditsHtml, load: loadHtml }[panel]();
    el.innerHTML = `<div class="ttl-card ttl-${panel}">${body}</div><p class="ttl-foot">${t("ttl.foot")}</p>`;
    const first = el.querySelector(".ttl-btn.primary, .ttl-btn");
    if (first) first.focus({ preventScroll: true });
  }

  function show(p) {
    panel = p || "main";
    clearPending = false;
    if (!el) {
      el = document.createElement("div");
      el.id = "title-screen";
      el.setAttribute("role", "dialog");
      el.setAttribute("aria-modal", "true");
      el.addEventListener("click", onClick);
      // 본편과 같은 1920×1080 무대(.shell) 안에 넣어서 화면 크기에 맞춰 함께 축소되게 한다.
      (document.querySelector(".shell") || document.body).appendChild(el);
    }
    document.body.classList.add("title-open");
    el.hidden = false;
    if (window.SFX) SFX.ambient("off");
    draw();
  }

  function hide() {
    if (!el) return;
    el.hidden = true;
    document.body.classList.remove("title-open");
    game.refresh();
  }

  function onClick(ev) {
    const b = ev.target.closest("[data-ttl]");
    if (!b || b.disabled) return;
    const a = b.dataset.ttl;
    if (a !== "clear") clearPending = false;
    if (a === "new") { panel = "notice"; return draw(); }
    if (a === "back") { panel = "main"; return draw(); }
    if (a === "records") { panel = "records"; return draw(); }
    if (a === "credits") { panel = "credits"; return draw(); }
    if (a === "sound") {
      try { localStorage.setItem("bs.ambient", ambientOn() ? "off" : "on"); } catch (e) { /* 무시 */ }
      return draw();
    }
    if (a === "clear") {
      if (!clearPending) { clearPending = true; return draw(); }
      clearPending = false; Meta.clear(); return draw();
    }
    if (a === "start") {
      State.reset();
      window.safeReplaceState("#/signup");
      return hide();
    }
    if (a === "continue") {                      // 가장 최근에 저장한 칸을 바로 불러온다
      const last = latestSlot();
      if (!last || !State.loadFromSlot(last.slot).ok) return draw();
      window.safeReplaceState("#/home");
      return hide();
    }
    if (a === "load") { Backup.clearMsgs(); codeMode = null; panel = "load"; return draw(); }
    if (a === "codeOut" || a === "codeIn") {
      const want = a === "codeOut" ? "out" : "in";
      codeMode = codeMode === want ? null : want; Backup.importMsg = ""; return draw();
    }   // 저장 칸 4개 + 밖에서 불러오기
    if (a === "loadSlot") {
      const n = Number(b.dataset.n);
      if (!State.loadFromSlot(n).ok) return draw();
      if (window.Chat) { Chat.lastEnded = null; Chat.resume(); }
      State.setFlash(t("save.msgLoaded", { n }));
      window.safeReplaceState("#/home");
      return hide();
    }
  }

  // 게임 안에서 타이틀로 돌아가기 (설정 화면, 결말 뒤 '처음부터')
  function toTitle(p) {
    if (State.dirty && State.isLoggedIn() && !State.state.ended && !window.confirm(t("ttl.toTitleConfirm"))) return;
    show(p);
  }

  window.Title = { show, hide, toTitle, get open() { return !!el && !el.hidden; } };

  // 결말·에필로그의 '처음부터 다시' 버튼은 이용 안내를 거쳐 새로 시작한다.
  // 설정의 '타이틀 화면으로', 홈의 첫날 안내 닫기도 여기서 처리한다. (캡처 단계에서 먼저 가로챈다)
  document.addEventListener("click", (ev) => {
    const r = ev.target.closest("[data-restart]");
    if (r) { ev.stopImmediatePropagation(); ev.preventDefault(); return show("notice"); }
    const tt = ev.target.closest("[data-to-title]");
    if (tt) { ev.preventDefault(); return toTitle("main"); }
    const bk = ev.target.closest("[data-backup]");
    if (bk) {
      ev.preventDefault();
      const act = bk.dataset.backup;
      const redraw = () => (Title.open ? draw() : game.refresh());
      if (act === "export") { Backup.doExport(); return redraw(); }
      if (act === "code") { const ta = document.querySelector("#bk-code"); Backup.doImport(ta ? ta.value : ""); return redraw(); }
      if (act === "file") {
        const inp = document.querySelector("#bk-file");
        if (!inp) return;
        inp.onchange = () => {
          const f = inp.files && inp.files[0];
          if (!f) return;
          const r = new FileReader();
          r.onload = () => { Backup.doImport(r.result); redraw(); };
          r.readAsText(f);
        };
        inp.click();
      }
      return;
    }
    const g = ev.target.closest("[data-guide-ok]");
    if (g) { ev.preventDefault(); State.state.guideSeen = true; game.refresh(); }
  }, true);

  // 다른 화면의 렌더가 배경 소리를 다시 켜지 않도록, 타이틀이 열려 있는 동안은 계속 끈다.
  State.subscribe(() => { if (Title.open && window.SFX) SFX.ambient("off"); });

  show("main");
})();
