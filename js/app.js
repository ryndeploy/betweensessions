/* ==========================================================
   app.js : 셸 초기화, 해시 라우팅, 로그인 확인, 메뉴 활성 상태, 보조 패널,
            알림, 취침 대화상자, 테마(phase) 전환, 화면 비율 고정
   ========================================================== */
(function () {
  "use strict";

  // 라우트 정의. rail: true인 항목만 왼쪽 레일에 표시된다. 문구는 i18n 키로만 참조한다.
  const ROUTES = [
    { id: "home",      icon: "⌂", rail: true },
    { id: "sessions",  icon: "◎", rail: true },
    { id: "records",   icon: "☷", rail: true },
    { id: "contacts",  icon: "✉", rail: false },   // 비톡은 상담 사이트가 아니라 PC 메신저 (12-27, 룡): 메뉴에서 뺌, 화면 구석 아이콘으로 연다
    { id: "compare",   icon: "⇄", rail: true },
    { id: "survey",    icon: "▤", rail: true },
    { id: "diary",     icon: "✎", rail: true },
    { id: "behavior",  icon: "≡", rail: true },
    { id: "inventory", icon: "▣", rail: true },
    { id: "save",      icon: "◧", rail: true },
    { id: "settings",  icon: "⚙", rail: true },
    { id: "login",     icon: "",  rail: false },
    { id: "signup",    icon: "",  rail: false },
    { id: "profile",   icon: "",  rail: false },
    { id: "intake",    icon: "",  rail: false },
    { id: "memo",      icon: "",  rail: false },
    { id: "messages",  icon: "",  rail: false },
    { id: "mail",      icon: "",  rail: false },
    { id: "forms",     icon: "",  rail: false },
    { id: "progress",  icon: "",  rail: false },
    { id: "ending",    icon: "",  rail: false },
    { id: "epilogue",  icon: "",  rail: false }
  ];
  const DEFAULT_ROUTE = "home";
  // 주소 바꾸기(history.replaceState)가 막힌 환경에서도 화면이 멈추지 않게 한다 (12-25)
  window.safeReplaceState = function (h) { try { history.replaceState(null, "", h); } catch (e) { /* 주소는 그대로 두고 화면만 바꾼다 */ } };
  // 로그인하지 않아도 볼 수 있는 화면 (저장 화면은 불러오기를 위해 항상 열려 있다)
  const PUBLIC_ROUTES = ["login", "signup", "save"];
  // 로그인한 뒤에는 볼 필요가 없는 화면
  const LOGGED_OUT_ONLY = ["login", "signup"];

  // 테마(phase) 정의. 후반 변형은 CSS 파일만 교체해서 적용한다.
  const PHASES = {
    bright:  "css/theme-bright.css",
    cracked: "css/theme-cracked.css"
  };

  // 화면 비율은 16:10 고정. 창 크기에 맞춰 같은 화면을 비율 그대로 확대/축소한다.
  const STAGE_W = 1920;
  const STAGE_H = 1080;

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // ---------- 정적 문구 ----------
  function applyStaticText() {
    $("#rail").setAttribute("aria-label", t("nav.aria"));
    $("#rail-logo").textContent = t("app.logo");
    $("#notify-label").textContent = t("topbar.notifications");
    $("#notify-btn").setAttribute("aria-label", t("topbar.notifications"));
  }

  // ---------- 레일 ----------
  function buildRail() {
    $("#rail-list").innerHTML = ROUTES.filter(r => r.rail).map(r => `
      <li>
        <a class="rail-link" href="#/${r.id}" data-route="${r.id}">
          <span class="rail-icon" aria-hidden="true">${r.icon}</span>
          <span>${t("nav." + r.id)}</span>${r.id === "save" ? `<span class="unsaved-dot" id="save-dot" title="${t("topbar.unsaved")}" hidden></span>` : ""}${r.id === "contacts" ? `<span class="unsaved-dot new-dot" id="ct-dot" title="${t("ct.new")}" hidden></span>` : ""}
        </a>
      </li>`).join("");
  }

  // ---------- 상단 바: 계정 (영문 닉네임으로 표시) ----------
  function buildAccount() {
    const acc = State.isLoggedIn() ? State.state.account : null;
    $("#account-name").textContent = acc ? acc.nickname : t("topbar.guest");
    $("#account-avatar").textContent = acc ? acc.nickname.charAt(0).toUpperCase() : "G";
    $("#rail").classList.toggle("locked", !acc);
    const dot = $("#save-dot");
    if (dot) dot.hidden = !(State.dirty && State.isLoggedIn());
    const ctDot = $("#ct-dot");   // 아직 보지 않은 연락이 있으면 ✉ 아이콘에 점
    if (ctDot) ctDot.hidden = !(State.isLoggedIn() && (State.state.contacts || []).some(c => !c.seen));
  }

  function bindAccount() {
    $("#account-btn").addEventListener("click", () => {
      location.hash = State.isLoggedIn() ? "#/profile" : "#/login";
    });
  }

  // ---------- 오른쪽 보조 패널 (게임 상태와 연결) ----------
  function buildAside() {
    // 오른쪽 바: 오늘 일정 + 앞으로 잡힌 상담 예약 (다른 날은 날짜를 함께 표시)
    const st = State.state;
    // 오른쪽 '오늘의 일정'에는 오늘 일정만 보인다. 다음 날 이후 예약은 상담 화면에서 본다 (12-26, 룡)
    const schedule = State.scheduleToday();
    const whenOf = a => a.day === st.day ? "" : `<span class="schedule-day">${a.day === st.day + 1 ? t("sess.tomorrow") : State.dayLabel(a.day)}</span>`;
    const scheduleHtml = schedule.length
      ? `<ul class="schedule-list compact">${schedule.map(a => `
          <li class="schedule-item">
            <span class="schedule-time">${whenOf(a)}${State.fmtTime(a.start)}</span>
            <span class="schedule-name">${t("home.appointment")}<strong class="schedule-who">${Names.display(a.counselorId || "claire")}</strong></span>
            <span class="tag ${a.done ? "done" : ""}">${t(a.done ? "home.statusDone" : "home.statusPending")}</span>
          </li>`).join("")}</ul>`
      : `<p class="muted aside-text">${t("aside.noSchedule")}</p>`;

    const loggedIn = State.isLoggedIn();
    const statusKey = Story.statusKey();
    const statusClass = statusKey === "aside.statusBroken" ? "broken" : statusKey === "aside.statusCheck" ? "check" : "";
    // 미니 인벤토리: 최근에 들어온 물품부터 4칸
    const recent = Story.visibleItems().slice().reverse();
    const mini = [0, 1, 2, 3].map(i => {
      const it = recent[i];
      if (!it) return `<div class="mini-slot" title="${t("inventory.empty")}"></div>`;
      return `<div class="mini-slot filled ${it.kind}" title="${t("item." + it.id + ".name")}">${t("item." + it.id + ".name")}</div>`;
    }).join("");
    const aside = $("#aside");
    aside.setAttribute("aria-label", t("aside.aria"));
    aside.innerHTML = `
      <section class="aside-card">
        <h2 class="aside-heading">${t("aside.time")}</h2>
        <div class="aside-time">${State.fmtClock()}</div>
      </section>
      <section class="aside-card">
        <h2 class="aside-heading">${t("aside.schedule")}</h2>
        ${scheduleHtml}
      </section>
      <section class="aside-card">
        <h2 class="aside-heading">${t("aside.status")}</h2>
        <p class="aside-text"><span class="status-dot ${statusClass}" aria-hidden="true"></span>${t(statusKey)}</p>
      </section>
      ${loggedIn ? `
      <section class="aside-card aside-inventory">
        <h2 class="aside-heading"><a href="#/inventory">${t("aside.inventory")}</a></h2>
        <div class="mini-grid">${mini}</div>
      </section>` : ""}
      ${loggedIn && !State.state.ended ? `<button class="btn primary aside-sleep" type="button" id="aside-sleep" ${State.inSession() ? `disabled title="${t("aside.sleepInSession")}"` : ""}>${t("aside.sleep")}</button>` : ""}
      <p class="aside-passed" role="status">${window.LastPassed ? `<span>${t("aside.passed", window.LastPassed)}</span>` : ""}</p>`;
    const sleepBtn = $("#aside-sleep");
    if (sleepBtn) sleepBtn.addEventListener("click", openSleepDialog);
  }

  // ---------- 알림 ----------
  function buildNotifications() {
    const list = State.state.notifications.slice().reverse();
    $("#notify-panel").innerHTML = list.length
      ? list.map(n => `
          ${(n.route = n.route || (n.textKey === "notify.contact" ? "contacts" : null)) ? `<a class="notify-item notify-link" href="#/${n.route}">` : `<div class="notify-item">`}
            <div>${t(n.textKey, n.vars || undefined)}</div>
            <div class="muted">${t(n.timeKey)}</div>
          ${n.route ? `</a>` : `</div>`}`).join("")
      : `<div class="notify-item muted">${t("notify.empty")}</div>`;
    const unread = State.unreadCount();
    $("#notify-count").textContent = String(unread);
    $("#notify-count").hidden = unread === 0;
  }

  function bindNotifications() {
    $("#notify-btn").addEventListener("click", () => {
      const panel = $("#notify-panel");
      const open = panel.hidden;
      panel.hidden = !open;
      $("#notify-btn").setAttribute("aria-expanded", String(open));
      if (open) State.markNotificationsRead();
    });
    // 이동할 곳이 있는 알림(연락 등)을 누르면 그 화면으로 가고 알림 창을 닫는다
    $("#notify-panel").addEventListener("click", (e) => {
      if (!e.target.closest(".notify-link")) return;
      $("#notify-panel").hidden = true;
      $("#notify-btn").setAttribute("aria-expanded", "false");
    });
  }

  // ---------- 취침 대화상자 ----------
  // 하루 마무리: 잠들기 전에 오늘을 짧게 정리해 보여 준다 (12-30)
  function daySummaryHtml() {
    const st = State.state;
    const counts = {};
    (st.log || []).forEach(e => { if (["session", "reply", "compare", "formDraft", "formSubmit", "unrecorded"].indexOf(e.actionId) >= 0) return; counts[e.actionId] = (counts[e.actionId] || 0) + 1; });
    const acts = Object.keys(counts).map(id => counts[id] > 1 ? t("day.actTimes", { name: t("action." + id), n: counts[id] }) : t("action." + id));
    const met = st.sessionsDone.filter(r => r.day === st.day).map(r => Names.display(r.counselor));
    const replies = (st.log || []).filter(e => e.actionId === "reply").length;
    const submitted = Object.keys(st.forms || {}).filter(k => st.forms[k].submittedDay === st.day).length;
    const left = State.pendingForms().length;
    const unread = window.BTalk ? BTalk.totalUnread() : 0;
    const tmr = (st.appointments || []).filter(a => !a.done && a.day === st.day + 1).sort((a, b) => a.start - b.start)[0];
    const row = (k, v) => `<div class="ds-row"><span class="ds-k">${t(k)}</span><span class="ds-v">${v}</span></div>`;
    return `
      <div class="day-summary">
        <div class="ds-date">${State.dayLabel(st.day)} · ${State.fmtTime(st.minutes)}</div>
        ${row("day.acts", acts.length ? acts.join(", ") : t("day.none"))}
        ${row("day.session", met.length ? t("day.met", { names: met.join(", ") }) : t("day.noSession"))}
        ${row("day.btalk", t("day.btalkV", { r: replies, u: unread }))}
        ${row("day.forms", t("day.formsV", { a: submitted, b: left }))}
        ${row("day.tomorrow", tmr ? t("day.tmrV", { time: State.fmtTime(tmr.start), name: Names.display(tmr.counselorId) }) : t("day.noTmr"))}
      </div>`;
  }

  function openSleepDialog() {
    if ($("#sleep-modal") || !State.isLoggedIn() || State.inSession()) return;
    const p = State.pending();
    const items = [];
    if (p.sessions > 0) items.push(t("sleep.pendingSession"));
    if (p.unread > 0) items.push(t("sleep.pendingNotify", { n: p.unread }));
    const pendingHtml = items.length
      ? `<div class="modal-pending"><strong>${t("sleep.pendingHeading")}</strong>
           <ul>${items.map(i => `<li>${i}</li>`).join("")}</ul></div>`
      : "";

    const modal = document.createElement("div");
    modal.className = "modal-backdrop";
    modal.id = "sleep-modal";
    modal.innerHTML = `
      <div class="modal sleep-modal" role="dialog" aria-modal="true" aria-labelledby="sleep-title">
        <h2 id="sleep-title">${t("sleep.title")}</h2>
        <p class="muted">${t(State.state.day >= State.config.LAST_DAY ? "sleep.bodyLast" : "sleep.body")}</p>
        ${daySummaryHtml()}
        ${pendingHtml}
        <div class="modal-actions">
          <button class="btn" type="button" id="sleep-cancel">${t("sleep.cancel")}</button>
          <button class="btn primary" type="button" id="sleep-confirm">${t("sleep.confirmSleep")}</button>
        </div>
      </div>`;
    $(".shell").appendChild(modal);

    const close = () => { modal.remove(); document.removeEventListener("keydown", onKey); };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    $("#sleep-cancel").addEventListener("click", close);
    $("#sleep-confirm").addEventListener("click", () => {
      close();
      playNight();
    });
    $("#sleep-cancel").focus();
  }

  // ---------- 잠자기 암전 ----------
  // 화면이 천천히 꺼지고, 초침이 세 번 울리는 동안 하루가 넘어간다. (State.sleep 은 검은 화면 아래에서)
  // 다음 날 이름이 잠깐 떴다가 아침 화면이 밝아진다.
  // 균열 이후 바뀌어 보내진 답이 있으면, 날짜 전에 렌의 짧은 한 줄이 아주 잠깐 비친다. (무작위 아님: 그날 밤 번호로 고른다)
  // 마지막 날 밤에는 날짜 대신 다른 줄이 뜨고, 그대로 결말 화면으로 이어진다.
  let nightBusy = false;
  function playNight() {
    if (nightBusy) return;
    nightBusy = true;
    const SFX = window.SFX || { clock() {}, ambient() {} };
    const cracked = State.state.phase === "cracked";
    const wrenLines = t("night.wren").split("\n");
    const showWren = cracked && (State.state.wrenCount || 0) >= 1;
    const wrenLine = wrenLines[(State.state.day - 1) % wrenLines.length];
    const last = State.state.day >= State.config.LAST_DAY;

    const ov = document.createElement("div");
    ov.id = "night";
    ov.className = "night" + (cracked ? " night-cracked" : "");
    ov.setAttribute("aria-live", "polite");
    ov.innerHTML = `<p class="night-wren" hidden></p><p class="night-day"></p>`;
    $(".shell").appendChild(ov);
    const wrenEl = ov.querySelector(".night-wren");
    const dayEl = ov.querySelector(".night-day");
    const at = (ms, fn) => setTimeout(fn, ms);

    requestAnimationFrame(() => ov.classList.add("on"));       // 1.2초 동안 어두워진다
    SFX.ambient("off");
    at(1300, () => SFX.clock());
    at(2100, () => SFX.clock(true));
    at(2900, () => SFX.clock());
    at(3200, () => {
      const S = State.state;
      const before = {
        items: Object.keys(S.items || {}), mails: (S.mails || []).length,
        memos: (S.anomalyMemos || []).slice(), oms: (S.oldMessages || []).slice()
      };
      State.sleep();                                          // 검은 화면 아래에서 하루를 넘긴다
      // 밤사이 새로 들어온 것: 아침 홈 맨 위에 한 줄씩 보여 준다
      const S2 = State.state;
      S2.overnight = {
        day: S2.day,
        items: Object.keys(S2.items || {}).filter(id => before.items.indexOf(id) < 0),
        mails: (S2.mails || []).slice(before.mails).length,
        memos: (S2.anomalyMemos || []).filter(id => before.memos.indexOf(id) < 0).length,
        oms: (S2.oldMessages || []).filter(id => before.oms.indexOf(id) < 0).length
      };
      if (!State.state.ended) State.setFlash(t("home.newDayFlash"));
    });
    let tShow = 3500;
    if (showWren && !last) {
      at(tShow, () => { wrenEl.textContent = wrenLine; wrenEl.hidden = false; });
      at(tShow + 380, () => { wrenEl.hidden = true; });
      tShow += 700;
    }
    at(tShow, () => {
      dayEl.textContent = State.state.ended ? t("night.last") : State.dayLabel(State.state.day);
      dayEl.classList.add("show");
    });
    at(tShow + 2000, () => {
      dayEl.classList.remove("show");
      if (State.state.ended) location.hash = "#/ending";
      else if (currentRouteId() === "home") refresh();
      else location.hash = "#/home";
    });
    at(tShow + 2700, () => ov.classList.remove("on"));         // 아침 화면이 밝아진다
    at(tShow + 3900, () => { ov.remove(); nightBusy = false; refresh(); });
  }

  // ---------- 라우팅 ----------
  function currentRouteId() {
    const id = location.hash.replace(/^#\//, "") || DEFAULT_ROUTE;
    return ROUTES.some(r => r.id === id) ? id : DEFAULT_ROUTE;
  }

  // 로그인 상태에 맞게 접근 가능한 화면으로 바꿔 준다.
  function resolveRoute() {
    let id = currentRouteId();
    const loggedIn = State.isLoggedIn();
    if (!loggedIn && !PUBLIC_ROUTES.includes(id)) {
      id = "login";
      window.safeReplaceState("#/login");
    } else if (loggedIn && LOGGED_OUT_ONLY.includes(id)) {
      id = DEFAULT_ROUTE;
      window.safeReplaceState("#/" + DEFAULT_ROUTE);
    }
    // 상담 신청서가 비어 있는 계정은 신청서부터 작성한다. (새로 가입했거나, 이전 저장 데이터인 경우)
    const acc = State.state.account;
    if (State.isLoggedIn() && acc && !(acc.reasons && acc.reasons.length) && id !== "intake" && id !== "save") {
      id = "intake";
      window.safeReplaceState("#/intake");
    }
    // 체험이 끝난 뒤에는 엔딩 화면과 저장 화면만 열린다.
    if (State.isLoggedIn() && State.state.ended && id !== "save" && id !== "ending" && id !== "epilogue") {
      id = "ending";
      window.safeReplaceState("#/ending");
    }
    if (id === "ending" && !(State.isLoggedIn() && State.state.ended)) {
      id = State.isLoggedIn() ? DEFAULT_ROUTE : "login";
      window.safeReplaceState("#/" + id);
    }
    return id;
  }

  function updateActive(id) {
    $$(".rail-link").forEach(a => {
      const on = a.dataset.route === id;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function renderView(id) {
    const title = t("title." + id);
    $("#page-title").textContent = title;
    document.title = `${title} · ${t("app.title")}`;
    if (id !== "home") State.clearFlash();

    const view = $("#view");
    const busy = State.isLoggedIn() && State.inSession() && ["sessions", "records", "save", "settings", "ending", "epilogue"].indexOf(id) < 0;
    view.innerHTML = (busy ? `<div class="banner in-session-banner" role="status">${t("common.inSessionBanner", { name: Names.display(State.state.active.counselor) })} <a class="btn" href="#/sessions">${t("common.backToSession")}</a></div>` : "") + VIEWS[id]();
    view.scrollTop = 0;
    view.focus({ preventScroll: true });
    if (VIEW_BIND[id]) VIEW_BIND[id]();
    updateActive(id);
    // 배경 소리: 로그인한 본편 화면에서만. 결말·에필로그에서는 끈다. 설정에서 끌 수 있다.
    if (window.SFX) {
      let on = true;
      try { on = localStorage.getItem("bs.ambient") !== "off"; } catch (e) { /* 기본값 켬 */ }
      const playing = on && !(window.Title && Title.open) && State.isLoggedIn() && !State.state.ended && id !== "ending" && id !== "epilogue";
      SFX.ambient(playing ? (State.state.phase === "cracked" ? "cracked" : "bright") : "off");
    }
  }

  function renderShell() {
    // 화면 테마는 이야기 진행 상태(State.state.phase)를 따른다. 저장을 불러와도 그대로 맞춰진다.
    const phase = State.state.phase || "bright";
    if (document.documentElement.dataset.phase !== phase) setPhase(phase);
    buildAccount();
    buildAside();
    buildNotifications();
  }

  // 상태가 바뀐 뒤 현재 화면과 보조 패널, 알림을 다시 그린다. 스크롤 위치는 유지한다.
  function refresh() {
    const view = $("#view");
    const top = view.scrollTop;
    renderView(resolveRoute());
    view.scrollTop = top;
    renderShell();
  }

  function render() {
    renderView(resolveRoute());
    renderShell();
  }

  // ---------- 테마(phase) ----------
  function setPhase(name) {
    if (!PHASES[name]) return;
    document.documentElement.dataset.phase = name;
    $("#theme-link").setAttribute("href", PHASES[name]);
    syncPhaseButtons();
  }

  function syncPhaseButtons() {
    const current = document.documentElement.dataset.phase;
    $$("[data-phase-btn]").forEach(btn => {
      btn.setAttribute("aria-pressed", String(btn.dataset.phaseBtn === current));
    });
  }

  // ---------- 화면 비율 고정: 좁은 화면에서도 PC 레이아웃 그대로 축소 ----------
  function fitToScreen() {
    // 1920×1080 무대를 창에 맞춰 통째로 늘리고 줄인다. 2560×1440 창에서 배율 1.333으로 꽉 찬다 (스크롤 없음, 12-24)
    const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080) || 1;
    document.documentElement.style.setProperty("--stage-scale", String(scale));
  }

  // ---------- 초기화 ----------
  function init() {
    applyStaticText();
    buildRail();
    bindNotifications();
    bindAccount();
    State.subscribe(() => renderShell());
    // 새 알림이 오면 작은 알림음. 불러오기 직후(저장 이후 변경 없음)와 잠자기 암전 중에는 울리지 않는다.
    let notifSeen = State.state.notifications.length;
    State.subscribe((s) => {
      const n = (s.notifications || []).length;
      if (n > notifSeen && State.dirty && State.isLoggedIn() && !nightBusy && window.SFX && !(window.Title && Title.open)) {
        SFX.chime(s.phase === "cracked");
      }
      notifSeen = n;
    });
    window.addEventListener("hashchange", () => { window.LastPassed = null; render(); });
    // 화면 비율(1920×1080)은 유지한 채 창 크기에 맞춰 통째로 늘고 줄어든다
    window.addEventListener("resize", fitToScreen);
    // 전체 화면이 켜지고 꺼질 때 설정 화면의 버튼 상태를 맞춘다
    ["fullscreenchange", "webkitfullscreenchange"].forEach(ev => document.addEventListener(ev, () => {
      fitToScreen();
      if (location.hash === "#/settings") game.refresh();
    }));
    // 자동 저장이 없으므로, 저장하지 않은 채 창을 닫으려 하면 브라우저가 한 번 확인한다.
    window.addEventListener("beforeunload", (e) => {
      if (State.dirty && State.isLoggedIn()) { e.preventDefault(); e.returnValue = ""; }
    });

    // 대사 표시 속도 (설정 화면에서 바꾼 값)
    try { const sp = Number(localStorage.getItem("bs.speed")); if (sp > 0) Chat.speed = sp; } catch (e) { /* 기본값 유지 */ }

    // 주소 바꾸기가 막힌 환경에서도 시작이 멈추지 않게 한다
    if (!location.hash) { try { history.replaceState(null, "", "#/" + DEFAULT_ROUTE); } catch (e) { /* 주소 없이 기본 화면 */ } }
    fitToScreen();
    render();
  }

  // 다른 파일과 이후 단계에서 사용하는 공개 API
  window.game = {
    ROUTES,
    navigate(id) { location.hash = "#/" + id; },
    setPhase,
    syncPhaseButtons,
    refresh,
    openSleepDialog
  };

  init();
})();
