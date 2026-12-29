/* ==========================================================
   between.js : 상담 사이에 하는 일
   1) 연락 : 낮의 정해진 시각에 상담사·센터·발신자 불명 메시지가 온다.
             답장(2분) 또는 무응답이 다음 상담의 첫 대사를 바꾼다.
   2) 기록 대조 : 두 기록을 나란히 놓고 어긋나는 문장을 짝지어 찾는다(5분).
             찾은 어긋남은 다음 상담 시작 전에 꺼낼 수 있다.
   - 모든 조건은 날짜, 상담 횟수, 물품, 플래그에 묶여 있다. 무작위는 없다.
   - 상태: s.contacts = [{ id, day, minute, reply, skipped, reacted, seen }]
           s.cxFound  = [{ id, day }]
   ========================================================== */
(function () {
  "use strict";

  const S = () => State.state;
  const COUNSELORS = ["adrian", "claire", "daniel", "emily"];
  const esc = v => String(v == null ? "" : v).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // 그 상담사를 오늘 이전에 만난 횟수
  function metBefore(s, c) { return s.sessionsDone.filter(r => r.counselor === c && r.day < s.day).length; }
  function hasItem(s, id) { return !!(s.items && s.items[id]); }

  // ---------- 연락 데이터 ----------
  const CONTACTS = [
    { id: "svc1",    from: "service", at: 9 * 60 + 30,  replies: 1, when: s => s.day >= 2 },
    { id: "daniel1", from: "daniel",  at: 12 * 60 + 30, replies: 3, when: s => metBefore(s, "daniel") >= 1 },
    { id: "claire1", from: "claire",  at: 14 * 60,      replies: 3, when: s => metBefore(s, "claire") >= 1 },
    { id: "emily1",  from: "emily",   at: 16 * 60,      replies: 3, when: s => metBefore(s, "emily") >= 1 },
    { id: "adrian1", from: "adrian",  at: 20 * 60 + 30, replies: 3, when: s => metBefore(s, "adrian") >= 1 },
    { id: "claire2", from: "claire",  at: 15 * 60,      replies: 3, when: s => s.phase === "cracked" && metBefore(s, "claire") >= 2 },
    { id: "unk1",    from: "unknown", at: 23 * 60 + 10, replies: 3, when: s => s.day >= 8 && hasItem(s, "keychain") },
    { id: "unk2",    from: "unknown", at: 23 * 60 + 40, replies: 3, when: s => (s.wrenCount || 0) >= 1 }
  ];

  function fromName(from) {
    if (from === "service") return t("ct.from.service");
    if (from === "unknown") return t("ct.from.unknown");
    return window.Names.display(from);
  }
  function flagFor(from, name) { return (COUNSELORS.indexOf(from) >= 0 ? from + ":" : "g:") + name; }

  // 시간이 흐를 때마다: 시각이 된 연락을 하나씩 보낸다
  function deliver(s) {
    if (!s || s.ended || !s.loggedIn || !s.sessionsDone) return;
    s.contacts = s.contacts || [];
    const got = new Set(s.contacts.map(c => c.id));
    const busyWith = s.active ? s.active.counselor : null;   // 상담 중인 상담사의 연락은 상담이 끝난 뒤 온다
    const due = CONTACTS.find(c => !got.has(c.id) && c.from !== busyWith && s.minutes >= c.at && c.when(s));
    if (!due) return;
    s.contacts.push({ id: due.id, day: s.day, minute: Math.max(due.at, 0), reply: null, skipped: false, reacted: false, seen: false });
    // 연락은 상담 사이트 알림이 아니라 PC 메신저(비톡)로 온다. 비톡 아이콘에 숫자가 뜨고 알림음이 난다. (btalk.js, 12-27)
  }

  // 아침: 어제까지 답하지 않은 연락은 무응답으로 처리한다
  function morning(s) {
    (s.contacts || []).forEach(c => {
      if (c.reply === null && !c.skipped && c.day < s.day) {
        c.skipped = true;
        const def = CONTACTS.find(d => d.id === c.id);
        if (def) State.setFlag(flagFor(def.from, "ct_" + c.id + "_none"));
      }
    });
  }

  function reply(id, n) {
    const s = S();
    const c = (s.contacts || []).find(x => x.id === id);
    const def = CONTACTS.find(d => d.id === id);
    if (!c || !def || c.reply !== null || c.skipped) return { ok: false };
    const res = State.perform("reply");
    if (!res.ok) return res;
    c.reply = n;
    State.setFlag(flagFor(def.from, "ct_" + id + "_r" + n));
    State.touch();
    return { ok: true };
  }

  // ---------- 기록 대조 데이터 ----------
  // 양쪽 문장이 각각 a, b 조건에 맞으면(순서 무관) 어긋남으로 인정한다.
  const CX = [
    { id: "contact",  a: { src: "rec", has: "연락이 끊" },               b: { src: "om", has: "다시 올 때 돌려줘" } },
    { id: "home",     a: { src: "rec", has: "집에 있었" },               b: { src: "item", id: "receipt", has: "입차 10/27" } },
    { id: "shoes",    a: { src: "rec", has: "집에 있었" },               b: { src: "item", id: "shoes", has: "마른 흙" } },
    { id: "forest",   a: { src: "rec", has: "숲은 좋아하지 않습니다" },  b: { src: "om", has: "떠나기 전에 한 번 갈래" } },
    { id: "keychain", a: { src: "om", has: "다시 올 때 돌려줘" },        b: { src: "item", id: "keychain", has: "억지로 벌어진" } },
    { id: "call",     a: { src: "om", has: "아까 전화한 거 너 맞아" },   b: { src: "item", id: "phone", has: "최근 통화 목록은 비어" } }
  ];

  function fits(line, spec) {
    return line.src === spec.src && (!spec.id || line.srcId === spec.id) && line.text.indexOf(spec.has) >= 0;
  }
  function judge(l, r) {
    return CX.find(x => (fits(l, x.a) && fits(r, x.b)) || (fits(l, x.b) && fits(r, x.a))) || null;
  }

  // 대조에 쓸 수 있는 기록들
  function sources() {
    const s = S();
    const out = [];
    s.sessionsDone.slice().reverse().forEach(r => {
      out.push({
        key: "rec:" + r.id,
        label: t("cx.src.rec", { name: window.Names.display(r.counselor), when: State.dayLabel(r.day) }),
        lines: r.transcript.filter(m => m.who !== "sys").map(m => ({
          src: "rec", srcId: r.id, who: m.who === "p" ? t("sess.you") : window.Names.display(r.counselor),
          me: m.who === "p", text: String(m.text || "").replace(/__NAME__/g, window.Names.display(r.counselor))
        }))
      });
    });
    const opened = s.oldMessages || ["om1"];
    (window.GAME_DATA.oldMessages || []).filter(m => opened.indexOf(m.id) >= 0).forEach(m => {
      out.push({
        key: "om:" + m.id, label: t("cx.src.om", { date: t("om." + m.id + ".date") }),
        lines: t("om." + m.id + ".lines").split("\n").map(raw => {
          const k = raw.slice(0, 2), text = raw.slice(2);
          return { src: "om", srcId: m.id, who: k === "E|" ? "Elliot" : k === "P|" ? t("sess.you") : "", me: k === "P|", sys: k === "S|", text };
        })
      });
    });
    window.Story.visibleItems().filter(it => it.kind === "own" || it.inspected).forEach(it => {
      out.push({
        key: "item:" + it.id, label: t("cx.src.item", { name: t("item." + it.id + ".name") }),
        lines: t("item." + it.id + ".detail").split(/(?<=[.?!])\s+/).filter(Boolean)
          .map(text => ({ src: "item", srcId: it.id, who: "", text }))
      });
    });
    const memos = (s.anomalyMemos || []);
    if (memos.length) {
      out.push({ key: "memo", label: t("cx.src.memo"),
        lines: memos.map(id => ({ src: "memo", srcId: id, who: "", text: t("memo.note." + id) })) });
    }
    return out;
  }

  function found(id) { return (S().cxFound || []).some(f => f.id === id); }
  function raised(id) { return State.hasFlag("g:cxr_" + id); }

  function compare(lineL, lineR) {
    const res = State.perform("compare");
    if (!res.ok) return { ok: false, key: "cx.noTime" };
    const hit = judge(lineL, lineR);
    if (!hit) return { ok: true, key: "cx.match" };
    if (found(hit.id)) return { ok: true, key: "cx.already" };
    const s = S();
    s.cxFound = s.cxFound || [];
    s.cxFound.push({ id: hit.id, day: s.day });
    State.setFlag("g:cx_" + hit.id);
    State.touch();
    return { ok: true, key: "cx.found", hit: hit.id };
  }

  // ---------- 상담 시작 전 노드 (chat.js가 사용) ----------
  // 지난 연락에 대한 상담사의 한마디와, 아직 꺼내지 않은 어긋남을 말할 기회
  function preFor(counselor, startId) {
    const s = S();
    const lines = [];
    const mine = (s.contacts || []).filter(c => !c.reacted && (c.reply !== null || c.skipped)
      && (CONTACTS.find(d => d.id === c.id) || {}).from === counselor);
    if (mine.length) {
      const c = mine[mine.length - 1];
      lines.push(t("ct." + c.id + (c.skipped ? ".reactNone" : ".react" + c.reply)));
      mine.forEach(x => { x.reacted = true; });
    }
    const open = (s.cxFound || []).filter(f => !raised(f.id)).slice(-2);
    if (!lines.length && !open.length) return null;
    const nodes = {};
    if (open.length) {
      lines.push(t("cx.ask." + counselor));
      nodes.__pre = {
        lines,
        choices: open.map(f => ({ text: t("cx.raise", { sum: t("cx." + f.id + ".sum") }), next: "__cxr", set: ["cx_" + f.id, "g:cxr_" + f.id] }))
          .concat([{ text: t("cx.skip"), next: "__cxs" }])
      };
      nodes.__cxr = { lines: [t("cx.react." + counselor)], next: startId };
      nodes.__cxs = { lines: [t("cx.skipReact")], next: startId };
    } else {
      nodes.__pre = { lines, next: startId };
    }
    return { nodes };
  }

  // ---------- 비톡 먼저 보내기 (12-30) ----------
  // 상담사에게 정해진 문장 하나를 먼저 보낸다. 2분, 상담사마다 하루 한 번. 답장은 게임 시간으로 10~30분 뒤에 온다.
  // 이야기 갈래 플래그는 건드리지 않는다. '늦을 것 같아요'만 오늘 예약을 30분 더 기다리게 한다.
  const SEND_ORDER = ["late", "reschedule", "homework", "hello"];
  function todayAppt(s, to) {
    return (s.appointments || []).find(a => !a.done && a.day === s.day && a.counselorId === to && !(s.active && s.active.apptId === a.id));
  }
  function sendOptions(to) {
    const s = S();
    if (COUNSELORS.indexOf(to) < 0) return [];
    if ((s.btSentDay || {})[to] === s.day) return [];
    const ok = { hello: true };
    const ap = todayAppt(s, to);
    if (ap && !ap.lateExtra && s.minutes <= ap.start + State.LATE_LIMIT) ok.late = true;
    if ((s.appointments || []).some(a => !a.done && a.counselorId === to)) ok.reschedule = true;
    if ((window.FORMS || []).some(f => f.counselor === to && s.forms && s.forms[f.id])) ok.homework = true;
    return SEND_ORDER.filter(k => ok[k]);
  }
  function send(to, kind) {
    const s = S();
    if (State.inSession()) return { ok: false, reason: "session" };
    if (sendOptions(to).indexOf(kind) < 0) return { ok: false, reason: "none" };
    const res = State.perform("reply");
    if (!res.ok) return res;
    s.btOut = s.btOut || [];
    s.btSentDay = s.btSentDay || {};
    const wait = 10 + ((s.day * 7 + s.minutes + to.length * 3 + kind.length * 5) % 21);
    s.btOut.push({ to, kind, day: s.day, minute: s.minutes, replyAt: s.minutes + wait, replied: false, seen: true, rDay: null, rMinute: null });
    s.btSentDay[to] = s.day;
    if (kind === "late") { const ap = todayAppt(s, to); if (ap) ap.lateExtra = 30; }
    State.touch();
    return { ok: true };
  }
  function deliverReplies(s) {
    (s.btOut || []).forEach(o => {
      if (o.replied) return;
      if (s.day > o.day || s.minutes >= o.replyAt) {
        o.replied = true; o.seen = false;
        o.rDay = s.day; o.rMinute = s.day > o.day ? s.minutes : Math.min(s.minutes, o.replyAt);
      }
    });
  }

  State.registerTickHook(deliver);
  State.registerTickHook(deliverReplies);
  State.registerDayHook(morning);

  window.Between = { CONTACTS, CX, sources, judge, compare, reply, preFor, fromName, found, raised, sendOptions, send };

  if (typeof VIEWS === "undefined") return;   // 화면 없이 불러온 경우(테스트)

  // ---------- 화면: 연락 ----------
  VIEWS.contacts = function () {
    const s = S();
    const list = (s.contacts || []).slice().reverse();
    const items = list.map(c => {
      const def = CONTACTS.find(d => d.id === c.id);
      if (!def) return "";
      const open = c.reply === null && !c.skipped;
      const answer = c.reply !== null
        ? `<div class="msg me"><span class="who">${t("sess.you")}</span><p>${esc(t("ct." + c.id + ".r" + c.reply))}</p></div>`
        : c.skipped ? `<div class="msg sys">${t("ct.noReply")}</div>` : "";
      const btns = open ? `
          <div class="ct-replies" role="group" aria-label="${t("ct.replyPrompt")}">
            ${Array.from({ length: def.replies }, (_, n) => `<button type="button" class="choice" data-ct="${c.id}" data-n="${n}">${esc(t("ct." + c.id + ".r" + n))}</button>`).join("")}
          </div>` : "";
      return `
        <article class="ct-item ${c.seen ? "" : "new"} ${def.from === "unknown" ? "unk" : ""}">
          <div class="ct-meta"><strong>${esc(fromName(def.from))}</strong>
            <span class="muted">${State.dayLabel(c.day)} · ${State.fmtTime(c.minute)}</span>
            ${c.seen ? "" : `<span class="tag">${t("ct.new")}</span>`}</div>
          <div class="chat-log static">
            <div class="msg them"><span class="who">${esc(fromName(def.from))}</span><p>${esc(t("ct." + c.id + ".text"))}</p></div>
            ${answer}
          </div>
          ${btns}
        </article>`;
    }).join("");
    return `
      <section class="panel ct-panel">
        <div class="panel-head"><h2>${t("ct.heading")}</h2></div>
        <p class="muted small">${t("ct.lead")}</p>
        <p class="form-error" id="ct-error" hidden></p>
        ${items ? `<div class="ct-list">${items}</div>` : `<p class="muted">${t("ct.empty")}</p>`}
      </section>`;
  };
  VIEW_BIND.contacts = function () {
    (S().contacts || []).forEach(c => { c.seen = true; });
    const dot = document.getElementById("ct-dot"); if (dot) dot.hidden = true;
    document.querySelectorAll("[data-ct]").forEach(b => b.addEventListener("click", () => {
      const r = reply(b.dataset.ct, Number(b.dataset.n));
      if (!r.ok && r.reason === "time") {
        const e = document.getElementById("ct-error");
        e.textContent = t("ct.noTime"); e.hidden = false;
        return;
      }
      game.refresh();
    }));
  };

  // ---------- 화면: 기록 대조 ----------
  const cx = { left: null, right: null, li: null, ri: null, msg: "", hit: null, of: null };

  function colHtml(side, list, key, sel) {
    const src = list.find(x => x.key === key);
    const opts = list.map(x => `<option value="${esc(x.key)}" ${x.key === key ? "selected" : ""}>${esc(x.label)}</option>`).join("");
    const lines = src ? src.lines.map((l, i) => `
        <button type="button" class="cx-line ${l.me ? "me" : ""} ${l.sys ? "sys" : ""} ${sel === i ? "on" : ""}" data-side="${side}" data-i="${i}">
          ${l.who ? `<span class="who">${esc(l.who)}</span>` : ""}<span class="cx-text">${esc(l.text)}</span>
        </button>`).join("") : `<p class="muted">${t("cx.pick")}</p>`;
    return `
      <section class="panel cx-col">
        <div class="panel-head"><h2>${t(side === "l" ? "cx.left" : "cx.right")}</h2></div>
        <select class="cx-select" data-pick="${side}" aria-label="${t("cx.pick")}">
          <option value="">${t("cx.pick")}</option>${opts}
        </select>
        <div class="cx-lines">${lines}</div>
      </section>`;
  }

  VIEWS.compare = function () {
    if (cx.of !== S()) Object.assign(cx, { left: null, right: null, li: null, ri: null, msg: "", hit: null, scrollL: 0, scrollR: 0, of: S() });
    const list = sources();
    if (cx.left && !list.some(x => x.key === cx.left)) cx.left = null;
    if (cx.right && !list.some(x => x.key === cx.right)) cx.right = null;
    const fl = (S().cxFound || []).map(f => `
        <li class="cx-found ${f.id === cx.hit ? "fresh" : ""}"><span>${esc(t("cx." + f.id + ".sum"))}</span>${raised(f.id) ? `<span class="tag done">${t("cx.raised")}</span>` : ""}</li>`).join("");
    if (!list.length) return `<section class="panel"><div class="panel-head"><h2>${t("cx.heading")}</h2></div><p class="muted">${t("cx.empty")}</p></section>`;
    return `
      <div class="cmp">
        <section class="panel cx-top">
          <div class="panel-head"><h2>${t("cx.heading")}</h2>
            <button type="button" class="btn primary" id="cx-run" ${cx.li !== null && cx.ri !== null ? "" : "disabled"}>${t("cx.run")}</button></div>
          <p class="muted small">${t("cx.lead")}</p>
          ${cx.msg ? `<p class="banner" role="status">${esc(cx.msg)}</p>` : ""}
          <h3 class="group-heading">${t("cx.foundHeading")}</h3>
          ${fl ? `<ul class="cx-found-list">${fl}</ul>` : `<p class="muted small">${t("cx.foundEmpty")}</p>`}
        </section>
        <div class="cx-cols">
          ${colHtml("l", list, cx.left, cx.li)}
          ${colHtml("r", list, cx.right, cx.ri)}
        </div>
      </div>`;
  };
  VIEW_BIND.compare = function () {
    document.querySelectorAll("[data-pick]").forEach(sel => sel.addEventListener("change", () => {
      if (sel.dataset.pick === "l") { cx.left = sel.value || null; cx.li = null; cx.scrollL = 0; }
      else { cx.right = sel.value || null; cx.ri = null; cx.scrollR = 0; }
      cx.msg = ""; cx.hit = null;
      game.refresh();
    }));
    const cols = document.querySelectorAll(".cx-lines");
    if (cols[0] && cx.scrollL) cols[0].scrollTop = cx.scrollL;
    if (cols[1] && cx.scrollR) cols[1].scrollTop = cx.scrollR;
    document.querySelectorAll(".cx-line").forEach(b => b.addEventListener("click", () => {
      cx.scrollL = cols[0] ? cols[0].scrollTop : 0; cx.scrollR = cols[1] ? cols[1].scrollTop : 0;
      const i = Number(b.dataset.i);
      if (b.dataset.side === "l") cx.li = cx.li === i ? null : i; else cx.ri = cx.ri === i ? null : i;
      cx.msg = "";
      game.refresh();
    }));
    const run = document.getElementById("cx-run");
    if (run) run.addEventListener("click", () => {
      const list = sources();
      const L = list.find(x => x.key === cx.left), R = list.find(x => x.key === cx.right);
      if (!L || !R || cx.li === null || cx.ri === null) { cx.msg = t("cx.needBoth"); game.refresh(); return; }
      const res = compare(L.lines[cx.li], R.lines[cx.ri]);
      cx.msg = t(res.key);
      cx.hit = res.hit || null;
      if (res.ok) { cx.li = null; cx.ri = null; }
      game.refresh();
    });
  };
})();
