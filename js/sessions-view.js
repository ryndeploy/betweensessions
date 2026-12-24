/* ==========================================================
   sessions-view.js : 상담 화면
   - 왼쪽: 상담사 카드, 상담 기록 목록
   - 오른쪽: 진행 중인 상담(채팅) / 상담사 소개와 예약 / 상담 기록 열람
   - 대화 진행은 chat.js, 상태는 State. 이 파일은 그리기와 버튼 연결만 맡는다.
   ========================================================== */
(function () {
  "use strict";

  let sel = null;       // { type: "chat" | "profile" | "record", id }
  let message = "";     // 화면 안내 문구 (예약 결과, 시간 부족 등)

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const $ = (sel_, root) => (root || document).querySelector(sel_);
  const $$ = (sel_, root) => Array.from((root || document).querySelectorAll(sel_));
  const S = () => State.state;

  function dayText(day, minute) {
    return `${State.dayLabel(day)} · ${State.fmtTime(minute)}`;
  }

  function pendingOf(counselor) {
    return S().appointments.find(a => a.counselorId === counselor && !a.done);
  }

  function defaultSel() {
    if (S().active) return { type: "chat" };
    if (Chat.lastEnded) return { type: "record", id: Chat.lastEnded };
    const next = S().appointments.find(a => !a.done);
    return { type: "profile", id: next ? next.counselorId : Chat.counselors[0] };
  }

  // ---------- 예약 가능한 시각 ----------
  // 상담사마다 근무 요일이 정해져 있고(data/items.js 의 schedule), 상담은 하루에 한 번만 받을 수 있다.
  // 예약 화면에는 그 상담사의 가장 가까운 근무일 두 날의 시각이 보인다. 이미 상담이 잡힌 날은 빠진다.
  function metToday() { return S().sessionsDone.some(r => r.day === S().day); }

  // 시각: 오전 8시부터 밤 9시까지, 이른 시간도 고를 수 있다. except 는 시간을 바꿀 때의 원래 예약(그 날도 고를 수 있게 한다).
  const SLOT_HOURS = [8, 9, 10, 14, 16, 17.5, 19, 21];
  function slotsFor(counselor, except) {
    const s = S();
    const out = [];
    const taken = d => s.sessionsDone.some(r => r.day === d) ||
      s.appointments.some(a => !a.done && a.day === d && (!except || a.id !== except.id));
    const days = State.workDaysFrom(counselor, s.day).filter(d => !taken(d)).slice(0, 2);
    days.forEach(d => {
      const first = d === s.day ? Math.ceil((s.minutes + 30) / 30) * 30 : 8 * 60;
      SLOT_HOURS.map(h => Math.round(h * 60)).filter(m => m >= first && m <= 21 * 60)
        .filter(m => !(except && except.day === d && except.start === m))
        .forEach(m => out.push({ day: d, start: m }));
    });
    return out;
  }
  let changing = null;   // 시간 바꾸기 중인 예약 id

  function whenText(day) {
    const now = S().day;
    if (day === now) return t("sess.today");
    if (day === now + 1) return t("sess.tomorrow");
    return State.dayLabel(day);
  }

  function slotLabel(sl) {
    return `${whenText(sl.day)} · ${State.fmtTime(sl.start)}`;
  }

  function workDaysText(id) {
    const sc = (window.GAME_DATA.schedule || {})[id] || [];
    return sc.map(w => t("time.wd." + w)).join(" · ");
  }

  // 상담 요일: 이름 옆 작은 요일 아이콘(수, 토 …)
  function workDayChips(id) {
    const sc = (window.GAME_DATA.schedule || {})[id] || [];
    return `<span class="cn-days" aria-label="${t("sess.workDays")}: ${workDaysText(id)}">${sc.map(w => `<span class="cn-day">${t("time.wd." + w)}</span>`).join("")}</span>`;
  }

  // ---------- 왼쪽 ----------
  function sideHtml() {
    const cards = Chat.counselors.map(id => {
      const ap = pendingOf(id);
      const on = sel && sel.type === "profile" && sel.id === id;
      return `
        <button type="button" class="cn-card ${on ? "on" : ""}" data-profile="${id}">
          <span class="cn-name">${Names.display(id)}${workDayChips(id)}</span>
          <span class="cn-spec">${t("cp." + id + ".specialty")}</span>
          ${ap ? `<span class="tag">${t("sess.booked")}</span>` : ""}
        </button>`;
    }).join("");


    return `
      <section class="panel">
        <div class="panel-head"><h2>${t("sess.counselors")}</h2></div>
        <div class="cn-list">${cards}</div>
      </section>`;
  }

  // ---------- 상담 기록 메뉴 (왼쪽 레일의 별도 아이콘) ----------
  let recSel = null;
  function recSideHtml() {
    const recs = S().sessionsDone.slice().reverse().map(r => `
        <button type="button" class="rec-item ${recSel === r.id ? "on" : ""}" data-rec="${r.id}">
          <span>${Names.display(r.counselor)}</span>
          <span class="muted">${dayText(r.day, r.start)}</span>
        </button>`).join("");
    return `
      <section class="panel">
        <div class="panel-head rec-head"><h2>${t("sess.records")}</h2>${recs ? `<span class="rec-cost">${t("sess.recordCostShort")}</span>` : ""}</div>
        ${recs ? `<div class="rec-list">${recs}</div>` : `<p class="muted">${t("sess.noRecords")}</p>`}
      </section>`;
  }
  function recMainHtml() {
    if (recSel) return recordHtml(recSel);
    return `<div class="panel"><div class="panel-head"><h2>${t("sess.records")}</h2></div>
      ${message ? `<p class="banner">${esc(message)}</p>` : ""}
      <p class="muted">${t(S().sessionsDone.length ? "sess.pickRecord" : "sess.noRecords")}</p></div>`;
  }
  function recRedraw() {
    const side = $("#rec-side"), main = $("#rec-main");
    if (!side || !main) return;
    side.innerHTML = recSideHtml(); main.innerHTML = recMainHtml(); recBind();
  }
  function recBind() {
    $$("[data-rec]").forEach(b => b.addEventListener("click", () => {
      const id = b.dataset.rec;
      if (recSel === id) return;
      if (Chat.lastEnded !== id) {
        const res = State.perform("reread");          // 기록을 읽으면 2분이 흐른다
        if (!res.ok) { message = t("sess.noTime"); recSel = null; recRedraw(); return; }
      }
      message = ""; recSel = id; recRedraw();
    }));
  }
  VIEWS.records = function () {
    recSel = null; message = "";
    return `
      <div class="sess">
        <div class="sess-side" id="rec-side">${recSideHtml()}</div>
        <div class="sess-main" id="rec-main">${recMainHtml()}</div>
      </div>`;
  };
  VIEW_BIND.records = function () { recBind(); };

  // ---------- 오른쪽: 채팅 ----------
  function bubbles(list) {
    return list.map(m => {
      if (m.who === "sys") return `<div class="msg sys">${t(m.key, m.vars)}</div>`;
      // 바뀌어 보내진 답: 지난 기록을 다시 읽을 때 글씨가 아주 조금 다르게 보인다. (표시는 하지 않는다)
      if (m.who === "p") return `<div class="msg me${m.wren ? " wren-past" : ""}"><span class="who">${t("sess.you")}</span><p>${esc(m.text)}</p></div>`;
      return `<div class="msg them"><span class="who">__NAME__</span><p>${esc(m.text)}</p></div>`;
    }).join("");
  }

  function chatHtml() {
    const a = S().active;
    if (!a) return `<p class="muted">${t("sess.ended")}</p>`;
    const name = Names.display(a.counselor);
    const choices = Chat.visibleChoices();
    return `
      <div class="panel chat">
        <div class="panel-head">
          <h2>${name}</h2>
          <span class="chat-clock" aria-label="${t("sess.clockLabel")}">${State.fmtTime(S().minutes)} · ${t("sess.elapsed", { n: Math.max(0, S().minutes - (a.startMinute ?? S().minutes)) })}</span>
          <span class="tag">${t("sess.inProgress")}</span>
        </div>
        <div class="chat-log" id="chat-log" aria-live="polite">
          ${bubbles(a.transcript).replace(/__NAME__/g, name)}
          ${Chat.isTyping() ? `<div class="msg them typing"><span class="who">${name}</span><p>${t("chat.typing")}<span class="dots"><i></i><i></i><i></i></span></p></div>` : ""}
        </div>
        <div class="chat-input">
          <div class="chat-pick" id="chat-pick" hidden>
            ${choices.map((c, i) => `<button type="button" class="choice" data-choice="${i}">${esc(fillText(c.text))}</button>`).join("")}
          </div>
          <div class="chat-bar">
            <button type="button" class="chat-field ${choices.length ? "" : "off"}" id="chat-field" ${choices.length ? "" : "disabled"}>
              <span class="ph">${t(choices.length ? "chat.inputHint" : "chat.inputWait")}</span><span class="typed" id="chat-typed"></span><span class="caret"></span>
            </button>
            <button type="button" class="btn primary chat-send" id="chat-send" disabled>${t("chat.send")}</button>
          </div>
        </div>
      </div>`;
  }

  // ---------- 오른쪽: 상담사 소개와 예약 ----------
  function profileHtml(id) {
    const ap = pendingOf(id);
    const s = S();
    let startHtml = "";
    if (ap) {
      const can = Chat.canStart(ap.id);
      const when = whenText(ap.day);
      let note = "";
      if (s.active) note = t("sess.busy");
      else if (ap.day !== s.day) note = t("sess.nextDay");
      else if (can.reason === "early") note = t("sess.startIn", { n: can.wait });
      else if (can.early) note = t("sess.earlyOpen", { n: can.early });
      else if (can.late) note = t("sess.lateOpen", { n: can.late, left: State.LATE_LIMIT - can.late });
      startHtml = `
        <div class="appt-box">
          <div><strong>${t("sess.appointment")}</strong><br>${when} · ${State.fmtTime(ap.start)}</div>
          <div class="appt-actions">
            ${s.active && s.active.apptId === ap.id ? "" : `<button type="button" class="btn" data-change="${ap.id}" aria-pressed="${changing === ap.id}">${t("sess.change")}</button>`}
            <button type="button" class="btn primary" data-start="${ap.id}" ${can.ok ? "" : "disabled"}>${t(can.early || can.reason === "early" ? "sess.enter" : "sess.start")}</button>
          </div>
        </div>
        ${note ? `<p class="muted small">${note}</p>` : ""}`;
      if (changing === ap.id) {
        const opts = slotsFor(id, ap);
        startHtml += `
        <h3 class="group-heading">${t("sess.changeHeading")}</h3>
        <p class="muted small">${t("sess.changeLead")}</p>
        <div class="slot-grid">
          ${opts.length ? opts.map(sl => `<button type="button" class="btn" data-move="${sl.day}:${sl.start}">${slotLabel(sl)}</button>`).join("")
                        : `<span class="muted">${t("sess.bookNone")}</span>`}
        </div>`;
      }
    }

    let bookHtml = "";
    const w = s.bookWait && s.bookWait.counselorId === id && s.bookWait.day === s.day ? s.bookWait : null;
    if (!ap && w) {
      const left = Math.max(1, w.readyAt - s.minutes);
      const pos = Math.max(1, Math.ceil(left / w.total * w.queue));
      bookHtml = `
        <h3 class="group-heading">${t("sess.bookHeading")}</h3>
        <div class="wait-box">
          <div><strong>${t("sess.waitOn")}</strong><br>${t("sess.waitPos", { n: pos })} · ${t("sess.waitLeft", { n: left })}</div>
          <button type="button" class="btn" data-wait-cancel="1">${t("sess.waitCancel")}</button>
        </div>
        <p class="muted small">${t("sess.waitHint")}</p>`;
    } else if (!ap) {
      const slots = slotsFor(id);
      bookHtml = `
        <h3 class="group-heading">${t("sess.bookHeading")}</h3>
        <p class="muted small">${t("sess.bookLead")}</p>
        ${metToday() ? `<p class="muted small">${t("sess.onceADay")}</p>` : ""}
        ${!State.works(id, S().day) ? `<p class="muted small">${t("sess.offToday")}</p>` : ""}
        <div class="slot-grid">
          ${slots.length ? slots.map(sl => `<button type="button" class="btn" data-book="${sl.day}:${sl.start}">${slotLabel(sl)}</button>`).join("")
                         : `<span class="muted">${t("sess.bookNone")}</span>`}
        </div>`;
    } else {
      bookHtml = `<p class="muted small">${t("sess.alreadyBooked")}</p>`;
    }

    return `
      <div class="panel">
        <div class="panel-head"><h2>${Names.display(id)}</h2><span class="muted">${t("cp." + id + ".meta")}</span></div>
        <dl class="profile-dl">
          <dt>${t("sess.specialty")}</dt><dd>${t("cp." + id + ".specialty")}</dd>
          <dt>${t("sess.workDays")}</dt><dd>${workDaysText(id)}</dd>
        </dl>
        <p>${t("cp." + id + ".intro")}</p>
        ${S().active ? `<p><button type="button" class="btn" data-back="1">${t("sess.backToChat")}</button></p>` : ""}
        ${startHtml}
        ${bookHtml}
        ${message ? `<p class="banner">${esc(message)}</p>` : ""}
      </div>`;
  }

  // ---------- 오른쪽: 상담 기록 ----------
  function recordHtml(id) {
    const r = S().sessionsDone.find(x => x.id === id);
    if (!r) return "";
    const name = Names.display(r.counselor);
    return `
      <div class="panel record">
        <div class="panel-head"><h2>${t("sess.record")}</h2></div>
        ${Chat.lastEnded === id ? `<p class="banner">${t("sess.ended")}</p>` : ""}
        <dl class="profile-dl">
          <dt>${t("sess.recordWith")}</dt><dd>${name}</dd>
          <dt>${t("sess.recordWhen")}</dt><dd>${dayText(r.day, r.start)} – ${State.fmtTime(r.end)}</dd>
          <dt>${t("sess.conflict")}</dt><dd><span class="tag conflict-${r.conflict}">${t("sess.conflict." + r.conflict)}</span></dd>
        </dl>
        <h3 class="group-heading">${t("sess.memo")}</h3>
        <p class="memo">${r.memo ? esc(r.memo) : `<span class="muted">${t("sess.noMemo")}</span>`}</p>
        <h3 class="group-heading">${t("sess.transcript")}</h3>
        <div class="chat-log static">${bubbles(r.transcript).replace(/__NAME__/g, name)}</div>
        ${Chat.lastEnded === id ? `<p><a class="btn primary" href="#/home">${t("sess.toHome")}</a></p>` : ""}
      </div>`;
  }

  function mainHtml() {
    if (sel.type === "chat") return chatHtml();
    if (sel.type === "record") return recordHtml(sel.id);
    return profileHtml(sel.id);
  }

  // ---------- 화면 ----------
  VIEWS.sessions = function () {
    sel = defaultSel();
    message = "";
    return `
      <div class="sess">
        <div class="sess-side" id="sess-side">${sideHtml()}</div>
        <div class="sess-main" id="sess-main">${mainHtml()}</div>
      </div>`;
  };

  function bindSide() {
    $$("[data-profile]").forEach(b => b.addEventListener("click", () => {
      sel = { type: "profile", id: b.dataset.profile };
      message = "";
      redraw();
    }));
    $$("[data-record]").forEach(b => b.addEventListener("click", () => {
      const id = b.dataset.record;
      if (Chat.lastEnded !== id) {
        const res = State.perform("reread");          // 기록을 읽으면 2분이 흐른다
        if (!res.ok) { message = t("sess.noTime"); sel = { type: "profile", id: S().sessionsDone.find(r => r.id === id).counselor }; redraw(); return; }
      }
      sel = { type: "record", id };
      redraw();
    }));
  }

  // ---------- 입력창: 누르면 답 후보가 펼쳐지고, 고르면 한 글자씩 입력된 뒤 전송된다 ----------
  let audio = null;
  function tick() {                          // 키보드 소리 (파일 없이 짧은 잡음을 합성한다)
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const len = Math.floor(audio.sampleRate * 0.018);
      const buf = audio.createBuffer(1, len, audio.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const src = audio.createBufferSource(); src.buffer = buf;
      const f = audio.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1800 + Math.random() * 1600; f.Q.value = 1.2;
      const g = audio.createGain(); g.gain.value = 0.22;
      src.connect(f); f.connect(g); g.connect(audio.destination); src.start();
    } catch (e) { /* 소리를 낼 수 없는 환경이면 조용히 넘어간다 */ }
  }

  let typingOut = false;
  function bindChatInput() {
    const field = $("#chat-field"), pick = $("#chat-pick");
    if (!field || !pick) return;
    typingOut = false;
    field.addEventListener("click", () => { if (!typingOut) pick.hidden = !pick.hidden; });
    $$("[data-choice]", pick).forEach(b => b.addEventListener("click", () => {
      if (typingOut) return;
      typingOut = true;
      pick.hidden = true;
      const text = b.textContent;
      const idx = Number(b.dataset.choice);
      const ov = Chat.overrideFor ? Chat.overrideFor(idx) : null;
      const over = ov ? ov.text : null;
      const out = $("#chat-typed"), send = $("#chat-send");
      field.classList.add("typing");
      const ready = () => {
        send.disabled = false;
        send.classList.add("ready");
        setTimeout(() => { tick(); Chat.choose(idx); }, 260);
      };
      // 렌이 끼어든다: 입력이 끝나면 잠깐 멈췄다가 지워지고, 다른 문장이 더 빠르게 입력된다.
      const takeOver = () => {
        let n = text.length;
        const del = setInterval(() => {
          n -= 1;
          out.textContent = text.slice(0, Math.max(0, n));
          tick();
          if (n <= 0) {
            clearInterval(del);
            field.classList.add("wren");
            let j = 0;
            const re = setInterval(() => {
              j += 1;
              out.textContent = over.slice(0, j);
              if (over[j - 1] && over[j - 1].trim()) tick();
              if (j >= over.length) { clearInterval(re); ready(); }
            }, 15);
          }
        }, 22);
      };
      let i = 0;
      const timer = setInterval(() => {
        i += 1;
        out.textContent = text.slice(0, i);
        if (text[i - 1] && text[i - 1].trim()) tick();
        if (i >= text.length) {
          clearInterval(timer);
          if (over) setTimeout(takeOver, 700);
          else ready();
        }
      }, 26);
    }));
  }

  function bindMain() {
    $$("[data-start]").forEach(b => b.addEventListener("click", () => {
      if (Chat.start(b.dataset.start)) { sel = { type: "chat" }; redraw(); }
    }));
    $$("[data-back]").forEach(b => b.addEventListener("click", () => { sel = { type: "chat" }; redraw(); }));
    bindChatInput();
    $$("[data-change]").forEach(b => b.addEventListener("click", () => {
      changing = changing === b.dataset.change ? null : b.dataset.change;
      redraw();
    }));
    $$("[data-move]").forEach(b => b.addEventListener("click", () => {
      const [day, start] = b.dataset.move.split(":").map(Number);
      const ap = pendingOf(sel.id);
      if (!ap) return;
      const name = Names.display(sel.id);
      modal(t("sess.changeTitle"),
        `<p>${t("sess.changeAsk", { name, from: slotLabel(ap), to: slotLabel({ day, start }) })}</p>`,
        [
          { label: t("sess.cancel") },
          { label: t("sess.changeBtn"), primary: true, run: () => {
              const res = State.perform("book");
              if (!res.ok) { message = t("sess.noTime"); redraw(); return; }
              if (State.changeAppointment(ap.id, day, start)) {
                message = t("sess.changedMsg", { name, when: slotLabel({ day, start }) });
              }
              changing = null;
              redraw();
            } }
        ]);
    }));
    $$("[data-book]").forEach(b => b.addEventListener("click", () => {
      const [day, start] = b.dataset.book.split(":").map(Number);
      askBook(sel.id, day, start);
    }));
    $$("[data-wait-cancel]").forEach(b => b.addEventListener("click", () => {
      State.cancelBookWait();
      message = t("sess.waitCancelled");
      redraw();
    }));
    // 대화 기록: 맨 아래를 보고 있었으면 새 대사를 따라 내려가고, 위로 올려 읽는 중이면 그 위치를 지킨다
    const log = $("#chat-log");
    if (log) shrinkBubbles(log);
    if (log) log.scrollTop = keepScroll == null ? log.scrollHeight : keepScroll;
    keepScroll = null;
  }
  let keepScroll = null;
  // 줄이 바뀐 말풍선은 오른쪽에 빈 여백이 남는다. 실제 가장 긴 줄 폭에 맞춰 말풍선을 줄인다.
  function shrinkBubbles(root) {
    root.querySelectorAll(".msg p").forEach(p => {
      p.style.width = "";
      const r = document.createRange();
      r.selectNodeContents(p);
      let w = 0;
      for (const rect of r.getClientRects()) w = Math.max(w, rect.right - p.getBoundingClientRect().left);
      const cs = getComputedStyle(p);
      const scale = p.getBoundingClientRect().width / p.offsetWidth || 1;   // 화면 배율을 되돌린다
      const inner = w / scale - parseFloat(cs.paddingLeft);
      if (inner > 0) p.style.width = Math.ceil(inner + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 1) + "px";
    });
  }

  // ---------- 예약 신청 확인창과 예약 대기 ----------
  function modal(title, body, buttons) {
    closeModal();
    const m = document.createElement("div");
    m.className = "modal-backdrop";
    m.id = "book-modal";
    m.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true">
        <h2>${title}</h2>
        ${body}
        <div class="modal-actions">
          ${buttons.map((b, i) => `<button type="button" class="btn ${b.primary ? "primary" : ""}" data-mb="${i}">${b.label}</button>`).join("")}
        </div>
      </div>`;
    ($(".shell") || document.body).appendChild(m);
    buttons.forEach((b, i) => m.querySelector(`[data-mb="${i}"]`).addEventListener("click", () => { closeModal(); if (b.run) b.run(); }));
  }
  function closeModal() { const m = $("#book-modal"); if (m && m.parentNode) m.parentNode.removeChild(m); }

  function askBook(id, day, start) {
    const name = Names.display(id);
    const first = !State.hasBookedWith(id);
    modal(
      first ? t("sess.applyTitle") : t("sess.bookTitle"),
      `<p>${first ? t("sess.applyAsk", { name }) : t("sess.bookAsk", { name, when: slotLabel({ day, start }) })}</p>
       ${first ? `<p class="muted small">${t("sess.applyNote")}</p>` : ""}`,
      [
        { label: t("sess.cancel") },
        { label: first ? t("sess.apply") : t("sess.bookBtn"), primary: true, run: () => doBook(id, day, start) }
      ]
    );
  }

  function doBook(id, day, start) {
    const res = State.perform("book");               // 예약 신청에는 2분이 소요된다
    if (!res.ok) { message = t("sess.noTime"); redraw(); return; }
    const wait = State.waitedToday(id) ? 0 : State.queueWait(id);
    if (wait > 0) {
      const queue = Math.max(2, Math.round(wait / 6));
      modal(
        t("sess.queueTitle"),
        `<p>${t("sess.queueBody", { n: queue })}</p>
         <p><strong>${t("sess.queueWait", { n: wait })}</strong></p>
         <p class="muted small">${t("sess.queueNote")}</p>`,
        [
          { label: t("sess.cancel"), run: () => { message = t("sess.queueGaveUp"); redraw(); } },
          { label: t("sess.queueJoin"), primary: true, run: () => {
              State.startBookWait(id, wait, { day, start });
              message = t("sess.queueJoined", { n: wait });
              redraw();
            } }
        ]
      );
      return;
    }
    State.bookAppointment(id, day, start);
    message = t("sess.bookedMsg", { name: Names.display(id), when: slotLabel({ day, start }) });
    redraw();
  }

  function redraw() {
    const side = $("#sess-side"), main = $("#sess-main");
    if (!side || !main) return;
    const old = $("#chat-log");
    keepScroll = old && old.scrollHeight - old.scrollTop - old.clientHeight > 40 ? old.scrollTop : null;
    side.innerHTML = sideHtml();
    main.innerHTML = mainHtml();
    bindSide();
    bindMain();
  }

  VIEW_BIND.sessions = function () {
    bindSide(); bindMain();
    if (S().active && !S().active.waiting) Chat.resume();   // 불러온 직후 등 멈춰 있던 대화를 이어간다
  };

  // 대화가 한 줄씩 진행될 때 채팅 영역만 다시 그린다.
  Chat.onUpdate(() => {
    if (location.hash !== "#/sessions" || !sel) return;
    if (!S().active && sel.type === "chat") sel = defaultSel();    // 방금 끝났다면 기록으로 이동
    redraw();
  });

  // 다른 화면에 다녀오면 방금 끝난 상담 안내를 지운다. 기록은 목록에서 2분을 들여 다시 열 수 있다.
  window.addEventListener("hashchange", () => { if (location.hash !== "#/sessions") Chat.lastEnded = null; });
})();
