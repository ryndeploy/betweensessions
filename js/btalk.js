/* ==========================================================
   btalk.js : 비톡 (게임 속 PC 메신저 창) 12-26
   - 폰 확인(옛 메시지)과 받은 연락을 한 메신저 창에서 본다.
   - 창은 화면 위에 떠 있고, 제목줄을 끌어 옮길 수 있다. 대화방은 따로 창으로 열린다.
   - 열기: 왼쪽 메뉴 '비톡', 알림, 홈의 '옛 메시지 확인'(2분). #/contacts, #/messages 주소도 이 창을 연다.
   - 답장: 대화방 아래 버튼. 답장 하나에 2분 (Between.reply). 상담 중에는 보기만 한다.
   - 시간·상태 규칙은 between.js, state.js 그대로다. 이 파일은 보여 주는 일만 한다.
   ========================================================== */
(function () {
  "use strict";
  if (typeof document === "undefined") return;

  const S = () => State.state;
  const esc = v => String(v == null ? "" : v).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const COUNSELORS = ["claire", "daniel", "emily", "adrian"];
  const ROUTES = { contacts: "chats", messages: "elliot" };

  // 창 상태 (저장하지 않는다)
  const ui = {
    main: null,            // { x, y, tab: "friends"|"chats" } 또는 null(닫힘)
    rooms: [],             // [{ id, x, y }]
    z: 10,
    order: [],             // 앞에 있는 창 순서
    err: {}
  };

  // ---------- 데이터 ----------
  function defOf(id) { return ((window.Between && Between.CONTACTS) || []).find(d => d.id === id); }
  function nameOf(id) {
    if (id === "elliot") return "Elliot Hale";
    if (id === "service") return t("ct.from.service");
    if (id === "unknown") return t("ct.from.unknown");
    return Names.display(id);
  }
  function initialOf(id) {
    if (id === "service") return "센";
    if (id === "unknown") return "?";
    if (id === "me") { const a = S().account; return ((a && a.nickname) || "나")[0]; }
    const n = nameOf(id);
    return n ? n[0] : "?";
  }
  function omOpened() {
    const s = S();
    const opened = (s.oldMessages || ["om1"]);
    return ((window.GAME_DATA && GAME_DATA.oldMessages) || []).map(m => m.id).filter(id => opened.indexOf(id) >= 0);
  }
  function omUnread() {
    const seen = new Set(S().oldMessagesSeen || []);
    return omOpened().filter(id => !seen.has(id)).length;
  }
  function outsTo(id) { return (S().btOut || []).filter(o => o.to === id); }
  function contactsFrom(from) {
    return (S().contacts || []).filter(c => { const d = defOf(c.id); return d && d.from === from; });
  }
  // 대화방 목록: 최근 것이 위로
  function rooms() {
    const out = [];
    const oms = omOpened();
    if (oms.length) {
      const last = oms[oms.length - 1];
      const lines = t("om." + last + ".lines").split("\n").filter(l => l.slice(0, 2) !== "S|");
      out.push({ id: "elliot", preview: (lines[lines.length - 1] || "").slice(2), when: t("om." + last + ".date"), sortKey: -1, unread: omUnread() });
    }
    const froms = [];
    (S().contacts || []).forEach(c => { const d = defOf(c.id); if (d && froms.indexOf(d.from) < 0) froms.push(d.from); });
    (S().btOut || []).forEach(o => { if (froms.indexOf(o.to) < 0) froms.push(o.to); });
    froms.forEach(from => {
      const ev = events(from);
      const last = ev[ev.length - 1];
      const list = contactsFrom(from);
      const unread = list.filter(c => !c.seen).length + outsTo(from).filter(o => o.replied && !o.seen).length;
      out.push({ id: from, preview: last.preview, when: State.dayLabel(last.day) + " " + State.fmtTime(last.minute),
        sortKey: last.day * 10000 + last.minute, unread,
        open: list.some(c => c.reply === null && !c.skipped) });
    });
    return out.sort((a, b) => b.sortKey - a.sortKey);
  }
  function fill(text) { return window.fillText ? window.fillText(text) : text; }
  // 대화방 한 곳의 메시지들을 시간순으로: 받은 연락(+내 답장), 내가 먼저 보낸 것(+상담사 답장)
  function events(id) {
    const ev = [];
    contactsFrom(id).forEach(c => {
      ev.push({ day: c.day, minute: c.minute, kind: "in", c,
        preview: c.reply !== null ? t("ct." + c.id + ".r" + c.reply) : fill(t("ct." + c.id + ".text")) });
    });
    outsTo(id).forEach(o => {
      ev.push({ day: o.day, minute: o.minute, kind: "out", o, preview: t("bt.out." + o.kind) });
      if (o.replied) ev.push({ day: o.rDay, minute: o.rMinute, kind: "rep", o, preview: fill(t("bt.rep." + id + "." + o.kind)) });
    });
    return ev.sort((a, b) => a.day - b.day || a.minute - b.minute);
  }
  function friends() {
    const s = S();
    const list = [];
    if (omOpened().length) list.push("elliot");
    COUNSELORS.forEach(c => { if (s.sessionsDone.some(r => r.counselor === c) || contactsFrom(c).length) list.push(c); });
    if (contactsFrom("service").length) list.push("service");
    return list;
  }
  function totalUnread() { return rooms().reduce((n, r) => n + r.unread, 0); }

  // ---------- 그리기 ----------
  function avatar(id, big) {
    return `<span class="bt-av ${big ? "big" : ""} av-${esc(id)}" aria-hidden="true">${esc(initialOf(id))}</span>`;
  }
  function mainHtml() {
    const m = ui.main;
    const tab = m.tab;
    const rs = rooms();
    const unread = rs.reduce((n, r) => n + r.unread, 0);
    let body;
    if (tab === "friends") {
      const fr = friends();
      const me = S().account ? (S().account.nickname || t("sess.you")) : t("sess.you");
      body = `
        <div class="bt-me">${avatar("me", true)}<strong>${esc(me)}</strong></div>
        <div class="bt-sec">${t("bt.friends")} <span>${fr.length}</span></div>
        <ul class="bt-list">${fr.map(id => `
          <li><button type="button" class="bt-row" data-bt-room="${esc(id)}">${avatar(id)}<span class="bt-name">${esc(nameOf(id))}</span></button></li>`).join("") || `<li class="bt-empty">${t("bt.noFriends")}</li>`}</ul>`;
    } else {
      body = `
        <ul class="bt-list">${rs.map(r => `
          <li><button type="button" class="bt-row chat" data-bt-room="${esc(r.id)}">
            ${avatar(r.id)}
            <span class="bt-mid"><span class="bt-name">${esc(nameOf(r.id))}</span><span class="bt-prev">${esc(r.preview)}</span></span>
            <span class="bt-side"><span class="bt-when">${esc(r.when)}</span>${r.unread ? `<span class="bt-badge">${r.unread}</span>` : ""}</span>
          </button></li>`).join("") || `<li class="bt-empty">${t("ct.empty")}</li>`}</ul>`;
    }
    return `
      <div class="bt-win bt-main" data-bt-win="main" style="left:${m.x}px;top:${m.y}px;z-index:${zOf("main")}">
        <div class="bt-bar" data-bt-drag="main"><span class="bt-logo">${t("bt.name")}</span>
          <button type="button" class="bt-x" data-bt-close="main" aria-label="${t("bt.close")}">×</button></div>
        <div class="bt-body">
          <nav class="bt-rail" aria-label="${t("bt.name")}">
            <button type="button" class="bt-tab ${tab === "friends" ? "on" : ""}" data-bt-tab="friends" title="${t("bt.friends")}" aria-label="${t("bt.friends")}">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"/></svg></button>
            <button type="button" class="bt-tab ${tab === "chats" ? "on" : ""}" data-bt-tab="chats" title="${t("bt.chats")}" aria-label="${t("bt.chats")}">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>${unread ? `<span class="bt-badge rail">${unread}</span>` : ""}</button>
          </nav>
          <div class="bt-pane">
            <h3 class="bt-title">${t(tab === "friends" ? "bt.friends" : "bt.chats")}</h3>
            <div class="bt-scroll">${body}</div>
          </div>
        </div>
      </div>`;
  }

  function roomLog(id) {
    if (id === "elliot") {
      const seen = new Set(S().oldMessagesSeen || []);
      return `<div class="bt-sys">${t("om.lead")}</div>` + omOpened().map(om => {
        const lines = t("om." + om + ".lines").split("\n").map(raw => {
          const kind = raw.slice(0, 2), text = raw.slice(2);
          if (kind === "S|") return `<div class="bt-sys">${esc(text)}</div>`;
          const me = kind === "P|";
          return `<div class="bt-msg ${me ? "me" : "them"}">${me ? "" : avatar("elliot")}<p>${esc(text)}</p></div>`;
        }).join("");
        return `<div class="bt-date">${esc(t("om." + om + ".date"))}${seen.has(om) ? "" : ` <span class="bt-new">${t("memo.new")}</span>`}</div>${lines}`;
      }).join("");
    }
    let lastDay = null;
    return events(id).map(e => {
      const date = e.day !== lastDay ? `<div class="bt-date">${esc(State.dayLabel(e.day))}</div>` : "";
      lastDay = e.day;
      if (e.kind === "out") return date + `<div class="bt-msg me"><p>${esc(e.preview)}</p><time>${State.fmtTime(e.minute)}</time></div>`;
      if (e.kind === "rep") {
        const btn = e.o.kind === "reschedule" ? `<button type="button" class="bt-link" data-bt-go="sessions">${t("bt.openSessions")}</button>` : "";
        return date + `<div class="bt-msg them">${avatar(id)}<p>${esc(e.preview)}${btn}</p><time>${State.fmtTime(e.minute)}</time></div>`;
      }
      const c = e.c;
      const them = `<div class="bt-msg them">${avatar(id)}<p>${esc(fill(t("ct." + c.id + ".text")))}</p><time>${State.fmtTime(c.minute)}</time></div>`;
      const mine = c.reply !== null ? `<div class="bt-msg me"><p>${esc(t("ct." + c.id + ".r" + c.reply))}</p></div>`
        : c.skipped ? `<div class="bt-sys">${t("ct.noReply")}</div>` : "";
      return date + them + mine;
    }).join("");
  }
  function roomHtml(r) {
    const id = r.id;
    const open = id === "elliot" ? null : contactsFrom(id).find(c => c.reply === null && !c.skipped);
    const def = open ? defOf(open.id) : null;
    const busy = State.inSession();
    const replies = open && def
      ? `<div class="bt-replies" role="group" aria-label="${t("ct.replyPrompt")}">
          ${Array.from({ length: def.replies }, (_, n) => `<button type="button" class="bt-reply" data-bt-reply="${esc(open.id)}" data-n="${n}" ${busy ? "disabled" : ""}>${esc(t("ct." + open.id + ".r" + n))}</button>`).join("")}
        </div>`
      : "";
    const note = ui.err[id] ? `<p class="bt-err">${esc(ui.err[id])}</p>` : busy && open ? `<p class="bt-err">${t("common.inSession")}</p>` : "";
    // 먼저 보내기: 상담사 대화방에서, 답장할 연락이 없을 때
    const canSendRoom = ["claire", "daniel", "emily", "adrian"].indexOf(id) >= 0;
    const opts = canSendRoom && !open ? Between.sendOptions(id) : [];
    let sendHtml = "";
    if (canSendRoom && !open) {
      if (!opts.length) sendHtml = `<p class="bt-hint">${t("bt.sentToday")}</p>`;
      else if (ui.sendOpen === id) sendHtml = `<div class="bt-replies" role="group" aria-label="${t("bt.send")}">
          ${opts.map(k => `<button type="button" class="bt-reply" data-bt-send="${esc(id)}" data-kind="${k}" ${busy ? "disabled" : ""}>${esc(t("bt.out." + k))}</button>`).join("")}
          <button type="button" class="bt-link" data-bt-send-close>${t("bt.cancel")}</button></div>`;
      else sendHtml = `<button type="button" class="bt-sendbtn" data-bt-send-open="${esc(id)}" ${busy ? "disabled" : ""}>${t("bt.send")}</button>`;
    }
    return `
      <div class="bt-win bt-room" data-bt-win="${esc(id)}" style="left:${r.x}px;top:${r.y}px;z-index:${zOf(id)}">
        <div class="bt-bar" data-bt-drag="${esc(id)}">${avatar(id)}<span class="bt-rname">${esc(nameOf(id))}</span>
          <button type="button" class="bt-x" data-bt-close="${esc(id)}" aria-label="${t("bt.close")}">×</button></div>
        <div class="bt-log" data-bt-log="${esc(id)}">${roomLog(id) || `<div class="bt-sys">${t("bt.noChat")}</div>`}</div>
        <div class="bt-foot">
          ${note}${replies}${sendHtml}
          <div class="bt-input ${open && !busy ? "" : "off"}">${t(open ? "bt.pick" : "bt.inputOff")}</div>
        </div>
      </div>`;
  }

  function zOf(id) { const i = ui.order.indexOf(id); return 600 + (i < 0 ? 0 : i); }
  function front(id) { ui.order = ui.order.filter(x => x !== id).concat([id]); }

  let layer = null;
  function ensureLayer() {
    if (layer && document.body.contains(layer)) return layer;
    const shell = document.querySelector(".shell") || document.body;
    layer = document.createElement("div");
    layer.id = "btalk-layer";
    shell.appendChild(layer);
    layer.addEventListener("click", onClick);
    layer.addEventListener("pointerdown", onDown);
    return layer;
  }

  function render() {
    if (!ui.main && !ui.rooms.length) { if (layer) layer.innerHTML = ""; return; }
    if (!State.isLoggedIn() || S().ended) { closeAll(); return; }
    ensureLayer();
    // 스크롤 위치 보존: 맨 아래에 있던 방은 새 메시지가 와도 맨 아래로
    const keep = {};
    layer.querySelectorAll("[data-bt-log]").forEach(el => {
      keep[el.dataset.btLog] = { top: el.scrollTop, bottom: el.scrollHeight - el.scrollTop - el.clientHeight < 8 };
    });
    layer.innerHTML = (ui.main ? mainHtml() : "") + ui.rooms.map(roomHtml).join("");
    layer.querySelectorAll("[data-bt-log]").forEach(el => {
      const k = keep[el.dataset.btLog];
      el.scrollTop = !k || k.bottom ? el.scrollHeight : k.top;
    });
    markSeen();
  }

  // 열려 있는 방의 메시지는 읽은 것으로 친다
  function markSeen() {
    const s = S();
    let changed = false;
    ui.rooms.forEach(r => {
      if (r.id === "elliot") {
        const all = omOpened();
        const seen = s.oldMessagesSeen || [];
        if (all.some(id => seen.indexOf(id) < 0)) { s.oldMessagesSeen = all.slice(); changed = true; }
      } else {
        contactsFrom(r.id).forEach(c => { if (!c.seen) { c.seen = true; changed = true; } });
        outsTo(r.id).forEach(o => { if (o.replied && !o.seen) { o.seen = true; changed = true; } });
      }
    });
    if (changed) setTimeout(() => { if (window.game) game.refresh(); }, 0);
  }

  // ---------- 열기·닫기 ----------
  function open(target) {
    if (!State.isLoggedIn() || S().ended) return;
    if (!ui.main) ui.main = { x: 1180, y: 120, tab: "chats" };
    front("main");
    if (target === "elliot") openRoom("elliot");
    else { ui.main.tab = target === "friends" ? "friends" : "chats"; render(); }
    if (window.SFX && SFX.act) SFX.act("messages");
  }
  function openRoom(id) {
    let r = ui.rooms.find(x => x.id === id);
    if (!r) {
      const n = ui.rooms.length;
      r = { id, x: 700 + (n % 4) * 36, y: 140 + (n % 4) * 32 };
      ui.rooms.push(r);
    }
    delete ui.err[id];
    front(id);
    render();
  }
  function close(id) {
    if (id === "main") ui.main = null;
    else ui.rooms = ui.rooms.filter(r => r.id !== id);
    ui.order = ui.order.filter(x => x !== id);
    render();
  }
  function closeAll() { ui.main = null; ui.rooms = []; ui.order = []; if (layer) layer.innerHTML = ""; }

  // ---------- 입력 ----------
  function onClick(e) {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.btClose) return close(b.dataset.btClose);
    if (b.dataset.btTab) { ui.main.tab = b.dataset.btTab; front("main"); return render(); }
    if (b.dataset.btRoom) return openRoom(b.dataset.btRoom);
    if (b.dataset.btSendOpen) { ui.sendOpen = b.dataset.btSendOpen; return render(); }
    if (b.hasAttribute("data-bt-send-close")) { ui.sendOpen = null; return render(); }
    if (b.dataset.btGo) { location.hash = "#/" + b.dataset.btGo; return; }
    if (b.dataset.btSend) {
      const to = b.dataset.btSend;
      const r = Between.send(to, b.dataset.kind);
      ui.sendOpen = null;
      if (!r.ok) ui.err[to] = r.reason === "session" ? t("common.inSession") : r.reason === "time" ? t("ct.noTime") : "";
      else delete ui.err[to];
      if (window.game) game.refresh();
      return render();
    }
    if (b.dataset.btReply) {
      const id = b.dataset.btReply;
      const d = defOf(id);
      const r = Between.reply(id, Number(b.dataset.n));
      if (!r.ok) {
        if (d) ui.err[d.from] = r.reason === "session" ? t("common.inSession") : t("ct.noTime");
        return render();
      }
      if (d) delete ui.err[d.from];
      if (window.game) game.refresh();
      render();
    }
  }
  // 창 끌기: 무대(1920×1080)가 화면에 맞춰 줄거나 늘어 있으므로 배율을 나눠서 움직인다
  function stageScale() {
    const shell = document.querySelector(".shell");
    if (!shell) return 1;
    const r = shell.getBoundingClientRect();
    return r.width / (shell.offsetWidth || r.width) || 1;
  }
  function onDown(e) {
    const win = e.target.closest("[data-bt-win]");
    if (!win) return;
    const id = win.dataset.btWin;
    if (ui.order[ui.order.length - 1] !== id) { front(id); win.style.zIndex = zOf(id); layer.querySelectorAll("[data-bt-win]").forEach(w => { w.style.zIndex = zOf(w.dataset.btWin); }); }
    const bar = e.target.closest("[data-bt-drag]");
    if (!bar || e.target.closest("button")) return;
    e.preventDefault();
    const rec = id === "main" ? ui.main : ui.rooms.find(r => r.id === id);
    if (!rec) return;
    const sc = stageScale();
    const sx = e.clientX, sy = e.clientY, ox = rec.x, oy = rec.y;
    const W = 1920, H = 1080;
    const move = ev => {
      rec.x = Math.max(-win.offsetWidth + 120, Math.min(W - 120, ox + (ev.clientX - sx) / sc));
      rec.y = Math.max(0, Math.min(H - 48, oy + (ev.clientY - sy) / sc));
      const el = layer.querySelector('[data-bt-win="' + id + '"]') || win;
      el.style.left = rec.x + "px"; el.style.top = rec.y + "px";
    };
    const up = () => { document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", up);
  }

  // ---------- 주소로 열기 ----------
  // #/contacts, #/messages 로 가면 화면을 바꾸지 않고 창만 연다. (app.js의 hashchange보다 먼저 등록된다)
  function routeOf(hash) { const id = String(hash || "").replace(/^.*#\//, ""); return ROUTES[id] || null; }
  window.addEventListener("hashchange", e => {
    const target = routeOf(location.hash);
    if (!target) return;
    let back = "#/home";
    try { const old = new URL(e.oldURL).hash; if (old && !routeOf(old)) back = old; } catch (err) { /* 기본값 */ }
    if (window.safeReplaceState) window.safeReplaceState(back); else { try { history.replaceState(null, "", back); } catch (err) { /* 무시 */ } }
    open(target);
  });
  if (routeOf(location.hash)) { const tgt = routeOf(location.hash); try { history.replaceState(null, "", "#/home"); } catch (e) { /* 무시 */ } setTimeout(() => open(tgt), 0); }

  // ---------- 비톡 아이콘 (PC 화면 구석) ----------
  // 비톡은 상담 사이트가 아니라 PC에 깔린 메신저다. 사이트 메뉴가 아니라 화면 오른쪽 아래 아이콘으로 연다.
  let tray = null;
  function renderTray() {
    const shell = document.querySelector(".shell");
    const show = State.isLoggedIn() && !S().ended && !(window.Title && Title.open);
    if (!shell) return;
    if (!tray || !shell.contains(tray)) {
      tray = document.createElement("button");
      tray.type = "button"; tray.id = "btalk-tray";
      tray.addEventListener("click", () => { if (ui.main) close("main"); else open("chats"); });
      shell.appendChild(tray);
    }
    tray.hidden = !show;
    const n = show ? totalUnread() : 0;
    tray.title = t("bt.name");
    tray.setAttribute("aria-label", t("bt.name") + (n ? " · " + n : ""));
    tray.innerHTML = `<span class="bt-tray-logo" aria-hidden="true">B</span><span class="bt-tray-name">${t("bt.name")}</span>${n ? `<span class="bt-badge">${n}</span>` : ""}`;
  }
  // 새 연락이 오면 '뽁' 소리
  let lastCount = null;
  function watchNew() {
    const c = (S().contacts || []).length + (S().btOut || []).filter(o => o.replied).length;
    if (lastCount !== null && c > lastCount && State.isLoggedIn() && !(window.Title && Title.open) && window.SFX) SFX.pop();
    lastCount = c;
  }

  // 상태가 바뀌면 (새 연락, 시간 흐름) 열린 창과 아이콘을 다시 그린다
  State.subscribe(() => { watchNew(); renderTray(); if (ui.main || ui.rooms.length) render(); });
  setTimeout(() => { lastCount = (S().contacts || []).length + (S().btOut || []).filter(o => o.replied).length; renderTray(); }, 0);
  window.addEventListener("hashchange", () => setTimeout(renderTray, 0));

  window.BTalk = { open, openRoom, close, closeAll, totalUnread, isOpen: () => !!(ui.main || ui.rooms.length) };
})();
