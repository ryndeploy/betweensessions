/* ==========================================================
   state.js : 게임 상태 (계정, 날짜, 시각, 행동 기록, 일정, 알림)
   - 행동을 하면 시간이 흐르고 기록이 남는다.
   - 취침하면 오늘의 기록을 history에 보관하고 다음 날로 넘어간다.
   - 날짜가 바뀔 때 실행되는 훅(registerDayHook)은 스토리 진행 상태와 연결해
     이상 현상을 일으키기 위한 자리다. 무작위 발생은 넣지 않는다.
   - 자동 저장은 없다. 저장 슬롯 4개에 플레이어가 직접 저장하고 불러온다.
   - 계정은 게임 안에서만 쓰는 가상 계정이다. 비밀번호 원문은 저장하지 않는다.
   ========================================================== */
(function () {
  "use strict";

  const CFG = window.GAME_DATA.config;
  const ACTIONS = window.GAME_DATA.actions;

  function initialState() {
    return {
      account: null,       // { id, pwHash, nickname, nicknameReading, birth:{m,d,y}, reasons:[], createdDay }
      loggedIn: false,
      seed: Math.floor(Math.random() * 1e6),   // 예약 가능한 시각 등 판마다 달라지는 값의 씨앗 (12-26)
      day: 1,
      minutes: CFG.WAKE_MINUTES,
      log: [],
      history: {},
      // 상담 예약: start는 하루 중 분 단위 시각. 담당 상담사와 길이는 이후 단계에서 채운다.
      appointments: [],          // 상담 예약은 플레이어가 직접 잡는다
      notifications: [],
      flags: {},                 // 스토리 단서 플래그
      stages: { adrian: 1, claire: 1, daniel: 1, emily: 1 },   // 상담사별 의심 단계 (1~5, 내려가지 않는다)
      active: null,              // 진행 중인 상담 (대화 위치와 지금까지의 대화)
      sessionsDone: [],          // 끝난 상담 기록 (대화 전문, 상담사 내부 메모)
      surveys: {},               // 날짜별 설문 응답 { [day]: { answers, minute } }
      diary: {},                 // 날짜별 일기 { [day]: { picks:{항목:보기}, minute } }
      memosSeen: [],             // 이미 읽은 개인 메모 id
      items: {},                 // 들어온 출처 불명 물품 { [id]: { day, seen, inspected } } (story.js)
      anomalyMemos: [],          // 나타난 "쓴 적 없는 메모" id (story.js)
      oldMessages: ["om1"],      // 열린 옛 메시지 대화 id (story.js)
      oldMessagesSeen: [],       // 읽은 옛 메시지 대화 id
      mails: [],                 // 상담 후 상담사가 보낸 요약 메일 (chat.js)
      forms: {},                 // 배정된 작성 양식: { id: { assignedDay, draft, answers, submittedDay, submittedMinute } }
      phase: "bright",           // 화면 테마: bright(초반) / cracked(후반)
      wrenCount: 0,
      guideSeen: false,          // 1일차 홈의 첫날 안내를 닫았는지              // 균열 이후 바뀌어 보내진 답의 수
      epilogue: null,            // 에필로그 진행 (page, idx, log, read)
      ended: null                // 엔딩 id. 마지막 날 밤 잠자리에 들면 정해진다.
    };
  }

  // ---------- 저장 슬롯 (수동 저장만 지원, 자동 저장 없음) ----------
  // 진행 상황은 메모리에만 있고, 플레이어가 저장 화면에서 슬롯에 저장할 때만 기록된다.
  const SLOT_COUNT = 4;
  const SLOT_PREFIX = "bs.slot.";
  let s = initialState();
  let dirty = false;      // 마지막 저장(또는 불러오기) 이후 변경이 있는지
  let storageOk = true;   // 브라우저 저장소를 쓸 수 있는지
  let activeSlot = null;  // 마지막으로 저장하거나 불러온 슬롯

  function slotKey(n) { return SLOT_PREFIX + n; }

  function readSlot(n) {
    try {
      const raw = localStorage.getItem(slotKey(n));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.data && typeof parsed.data.day === "number") return parsed;
    } catch (e) { /* 손상된 슬롯은 빈 슬롯처럼 취급한다 */ }
    return null;
  }

  // 슬롯 요약 (화면 표시용). 빈 슬롯이면 null.
  function slotInfo(n) {
    const slot = readSlot(n);
    if (!slot) return null;
    const d = slot.data;
    return {
      slot: n,
      nickname: d.account ? d.account.nickname : "",
      day: d.day,
      minutes: d.minutes,
      sessions: (d.sessionsDone || []).length,
      lastCounselor: (d.sessionsDone || []).length ? d.sessionsDone[d.sessionsDone.length - 1].counselor : null,
      phase: d.phase || "bright",
      ended: d.ended || null,
      savedAt: slot.savedAt
    };
  }

  function saveToSlot(n) {
    if (!(n >= 1 && n <= SLOT_COUNT)) return { ok: false, reason: "slot" };
    if (!isLoggedIn()) return { ok: false, reason: "login" };
    try {
      localStorage.setItem(slotKey(n), JSON.stringify({ savedAt: Date.now(), data: s }));
    } catch (e) {
      storageOk = false;
      return { ok: false, reason: "storage" };
    }
    dirty = false;
    activeSlot = n;
    subs.forEach(fn => fn(s));
    return { ok: true };
  }

  function loadFromSlot(n) {
    const slot = readSlot(n);
    if (!slot) return { ok: false, reason: "empty" };
    s = Object.assign(initialState(), JSON.parse(JSON.stringify(slot.data)));
    s.stages = Object.assign({ adrian: 1, claire: 1, daniel: 1, emily: 1 }, s.stages);
    s.appointments.forEach(a => { if (!a.counselorId) a.counselorId = "claire"; });
    // 예전 버전이 자동으로 넣어 두었던 첫날 예약은 플레이어가 잡은 것이 아니므로 지운다.
    s.appointments = s.appointments.filter(a => !(a.id === "day1-first" && !a.done));
    flash = null;
    dirty = false;
    activeSlot = n;
    subs.forEach(fn => fn(s));
    return { ok: true };
  }

  function deleteSlot(n) {
    try { localStorage.removeItem(slotKey(n)); } catch (e) { return { ok: false }; }
    if (activeSlot === n) activeSlot = null;
    subs.forEach(fn => fn(s));
    return { ok: true };
  }

  let flash = null;
  const subs = [];
  const dayHooks = [];

  // 예약 시각에서 30분이 지나도록 입장하지 않은 오늘 상담은 놓친 것으로 처리한다
  const LATE_LIMIT = 30;
  function expireLate() {
    if (!s.appointments || (s.active && !s.active.ended)) return;
    const gone = s.appointments.filter(a => !a.done && a.day === s.day && s.minutes > a.start + LATE_LIMIT + (a.lateExtra || 0)
      && !(s.active && s.active.apptId === a.id));
    if (!gone.length) return;
    s.appointments = s.appointments.filter(a => !gone.includes(a));
    gone.forEach(a => s.notifications.push({
      id: "missed-" + a.id, textKey: "notify.missedLate", timeKey: "notify.now",
      vars: { name: window.Names.display(a.counselorId || "claire") }, read: false
    }));
  }

  const tickHooks = [];   // 시간이 흐를 때마다 확인하는 훅 (낮 연락 도착 등). 정해진 조건으로만 움직인다.
  function emit() {
    checkBookWait();
    expireLate();
    tickHooks.forEach(fn => { try { fn(s); } catch (e) { /* 훅 오류가 화면 갱신을 막지 않게 한다 */ } });
    dirty = true;
    subs.forEach(fn => fn(s));
  }

  // ---------- 계정 (게임 안에서만 쓰는 가상 계정) ----------
  // 비밀번호 원문을 남기지 않기 위한 단순 해시(FNV-1a). 보안용이 아니라 게임 내부용이다.
  function hashPassword(pw) {
    let h = 0x811c9dc5;
    const str = "bs:" + pw;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16);
  }

  function hasAccount() { return !!s.account; }
  function isLoggedIn() { return !!(s.account && s.loggedIn); }

  function register(info) {
    s.account = {
      id: info.id,
      pwHash: hashPassword(info.password),
      nickname: info.nickname,
      nicknameReading: info.nicknameReading,
      birth: info.birth,
      reasons: info.reasons,
      createdDay: s.day
    };
    s.loggedIn = true;
    s.notifications.push({ id: "welcome", textKey: "notify.welcome", timeKey: "notify.now", vars: null, read: false });
    emit();
  }

  // 상담 신청서(상담을 받고자 하는 이유) 저장. 상담 1회차 첫 대사에 반영된다.
  function setReasons(list) {
    if (!s.account) return;
    s.account.reasons = list.slice();
    emit();
  }

  // 로그인: 지금 화면의 계정이 맞으면 그대로 들어가고,
  // 아니면 저장 칸에서 같은 아이디·비밀번호의 기록을 찾아 가장 최근 것을 불러온다.
  function login(id, password) {
    const wantId = String(id).trim().toLowerCase();
    const hash = hashPassword(password);
    if (s.account && s.account.id.toLowerCase() === wantId && s.account.pwHash === hash) {
      s.loggedIn = true;
      emit();
      return { ok: true };
    }
    let best = null, anyAccount = !!s.account;
    for (let n = 1; n <= SLOT_COUNT; n++) {
      const slot = readSlot(n);
      const acc = slot && slot.data.account;
      if (!acc) continue;
      anyAccount = true;
      if (acc.id.toLowerCase() === wantId && acc.pwHash === hash && (!best || slot.savedAt >= best.savedAt)) {
        best = { n, savedAt: slot.savedAt };
      }
    }
    if (!best) return { ok: false, reason: anyAccount ? "invalid" : "none" };
    loadFromSlot(best.n);
    s.loggedIn = true;
    emit();
    return { ok: true, slot: best.n };
  }

  function logout() {
    s.loggedIn = false;
    flash = null;
    emit();
  }

  // ---------- 시각 표기 (해외식) ----------
  function fmtTime(minutes) {
    const h24 = Math.floor(minutes / 60) % 24;
    const m = minutes % 60;
    const ap = h24 < 12 ? t("time.am") : t("time.pm");
    const h12 = h24 % 12 || 12;
    return `${h12}:${String(m).padStart(2, "0")} ${ap}`;
  }

  // 1일차 = 월요일. 1=월 … 7=일
  function weekday(day) { return ((day - 1) % 7) + 1; }
  function dayLabel(day) {
    return `${t("time.dayLabel", { day })} (${t("time.wd." + weekday(day))})`;
  }
  // 그 상담사가 그날 근무하는지
  function works(counselor, day) {
    const sc = (window.GAME_DATA.schedule || {})[counselor];
    return !sc || sc.indexOf(weekday(day)) >= 0;
  }
  // 오늘 이후(오늘 포함) 그 상담사의 남은 근무일
  function workDaysFrom(counselor, day) {
    const out = [];
    for (let d = day; d <= CFG.LAST_DAY; d++) if (works(counselor, d)) out.push(d);
    return out;
  }
  function lastWorkDay(counselor) {
    const all = workDaysFrom(counselor, 1);
    return all[all.length - 1];
  }
  // 그날 상담을 이미 받았거나 예약이 잡혀 있는지 (하루 한 번)
  function dayTaken(day) {
    return s.sessionsDone.some(r => r.day === day) || s.appointments.some(a => !a.done && a.day === day);
  }

  function fmtClock() {
    return `${dayLabel(s.day)} · ${fmtTime(s.minutes)}`;
  }

  // ---------- 조회 ----------
  function scheduleToday() {
    return s.appointments.filter(a => a.day === s.day).sort((a, b) => a.start - b.start);
  }

  function unreadCount() {
    return s.notifications.filter(n => !n.read).length;
  }

  // 상담 중에도 할 수 있는 행동 (상담 기록 다시 읽기, 예약). 나머지는 상담이 끝난 뒤에 할 수 있다. (12-25)
  const DURING_SESSION_OK = ["reread", "book"];
  function inSession() { return !!(s.active && !s.active.ended); }
  function canPerform(action) {
    if (inSession() && DURING_SESSION_OK.indexOf(action.id) < 0) return false;
    return s.minutes + action.minutes <= CFG.DAY_END_MINUTES;
  }

  function pending() {
    return {
      sessions: scheduleToday().filter(a => !a.done).length,
      unread: unreadCount()
    };
  }

  // 현재 날짜와 이전 날짜의 활동 기록을 최신순으로 반환
  function logsByDay() {
    const days = [{ day: s.day, entries: s.log.slice() }];
    Object.keys(s.history).map(Number).sort((a, b) => b - a).forEach(d => {
      days.push({ day: d, entries: s.history[d] });
    });
    return days;
  }

  // ---------- 행동 ----------
  function perform(id) {
    const action = ACTIONS.find(a => a.id === id);
    if (!action) return { ok: false, reason: "unknown" };
    if (inSession() && DURING_SESSION_OK.indexOf(action.id) < 0) return { ok: false, reason: "session" };
    if (!canPerform(action)) return { ok: false, reason: "time" };
    s.log.push({ day: s.day, minute: s.minutes, actionId: id, minutes: action.minutes });
    s.minutes += action.minutes;
    emit();
    // 폰 확인 소리는 비톡 창이 낸다
    try { if (id !== "messages" && typeof window !== "undefined" && window.SFX && window.SFX.act) window.SFX.act(id); } catch (e) { /* 소리 없음 */ }
    return { ok: true, action };
  }

  // ---------- 예약 대기 ----------
  // 예약이 몰린 날에는 대기를 걸어 두고, 게임 시간이 그만큼 흐르면 (다른 일을 하는 동안) 예약이 잡힌다.
  function queueWait(counselorId) {
    const q = (window.GAME_DATA.bookingQueue || {})[counselorId] || {};
    return q[s.day] || 0;
  }
  function hasBookedWith(counselorId) {
    return s.sessionsDone.some(r => r.counselor === counselorId) || s.appointments.some(a => a.counselorId === counselorId);
  }
  // pick: 플레이어가 고른 예약 시각 { day, start }. 대기가 끝났을 때 그 시각이 비어 있으면 그대로 잡는다.
  // 대기를 끝까지 마쳐야 '오늘 기다림'으로 친다. (취소하고 다시 신청해도 대기가 다시 생긴다, 12-25)
  function startBookWait(counselorId, minutes, pick) {
    s.bookWait = { counselorId, day: s.day, readyAt: s.minutes + minutes, total: minutes, queue: Math.max(2, Math.round(minutes / 6)), pick: pick || null };
    emit();
  }
  function cancelBookWait() { s.bookWait = null; emit(); }
  function waitedToday(counselorId) { return !!(s.waitedToday && s.waitedToday[counselorId] === s.day); }
  function bookNext(counselorId, afterToday) {
    const sl = nextSlot(counselorId, afterToday);
    if (!sl) return null;
    bookAppointment(counselorId, sl.day, sl.start);
    return sl;
  }
  // 상담사·날짜마다 비어 있는 시각 (12-26): 오전 8시~밤 9시, 30분 단위 중 5~7개가 무작위로 열린다.
  // 같은 상담사·같은 날은 언제 봐도 같은 시각이 나오도록 날짜와 상담사로 정한 씨앗값을 쓴다.
  function openTimes(counselorId, day) {
    let h = 2166136261 ^ (day * 7919 + (s.seed || 0));
    for (const ch of String(counselorId)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; };
    const grid = [];
    for (let m = 8 * 60; m <= 21 * 60; m += 30) grid.push(m);
    // 오전·오후·저녁에서 고루 열리게: 구간마다 1~3개
    const bands = [[8 * 60, 12 * 60], [12 * 60, 17 * 60], [17 * 60, 21 * 60 + 1]];
    const out = [];
    bands.forEach(([lo, hi]) => {
      const pool = grid.filter(m => m >= lo && m < hi);
      const n = 1 + Math.floor(rnd() * 3);
      for (let i = 0; i < n && pool.length; i++) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
    });
    return out.sort((a, b) => a - b);
  }
  // 상담사가 다음 예약을 잡아 줄 때: 가까운 근무일의 빈 시각 중 하나를 무작위로 고른다 (아침에만 몰리지 않게)
  function nextSlot(counselorId, afterToday) {
    const days = workDaysFrom(counselorId, s.day).filter(d => !dayTaken(d) && (!afterToday || d > s.day)).slice(0, 2);
    for (const d of days) {
      const first = d === s.day ? s.minutes + 30 : 0;
      const opts = openTimes(counselorId, d).filter(x => x >= first && x <= 21 * 60);
      if (opts.length) return { day: d, start: opts[Math.floor(Math.random() * opts.length)] };
    }
    return null;
  }
  function checkBookWait() {
    const w = s.bookWait;
    if (!w) return;
    if (w.day !== s.day) { s.bookWait = null; return; }
    if (s.minutes < w.readyAt) return;
    s.bookWait = null;
    s.waitedToday = s.waitedToday || {};
    s.waitedToday[w.counselorId] = s.day;
    // 고른 시각이 아직 비어 있으면 그 시각으로, 아니면 가장 가까운 빈 시각으로 잡는다
    const p = w.pick;
    const pickFree = p && works(w.counselorId, p.day) && !dayTaken(p.day) && (p.day > s.day || p.start >= s.minutes + 30);
    const sl = pickFree ? { day: p.day, start: p.start } : nextSlot(w.counselorId);
    const name = window.Names.display(w.counselorId);
    if (!sl) {
      s.notifications.push({ id: "wait-fail-" + s.day + "-" + w.counselorId, textKey: "notify.waitFail", timeKey: "notify.now", vars: { name }, read: false });
      return;
    }
    s.apptSeq = (s.apptSeq || 0) + 1;
    const id = "appt-" + sl.day + "-" + sl.start + "-" + w.counselorId + "-" + s.apptSeq;
    s.appointments.push({ id, day: sl.day, start: sl.start, counselorId: w.counselorId, done: false });
    s.appointments.sort((a, b) => a.day - b.day || a.start - b.start);
    const when = (sl.day === s.day ? (window.t ? t("sess.today") : "") : dayLabel(sl.day)) + " · " + fmtTime(sl.start);
    s.notifications.push({ id: "wait-done-" + id, textKey: "notify.waitDone", timeKey: "notify.now", vars: { name, when }, read: false });
  }

  // ---------- 작성 양식 (상담사가 배정) ----------
  function formDef(id) { return (window.FORMS || []).find(f => f.id === id); }
  function formState(id) { return (s.forms || {})[id] || null; }
  function assignForm(id) {
    s.forms = s.forms || {};
    if (s.forms[id]) return false;
    const f = formDef(id);
    if (!f) return false;
    s.forms[id] = { assignedDay: s.day, draft: {}, answers: null, submittedDay: null, submittedMinute: null };
    s.notifications.push({ id: "form-" + id, textKey: "notify.form", timeKey: "notify.now",
      vars: { name: window.Names.display(f.counselor), title: f.title }, read: false });
    return true;
  }
  function saveFormDraft(id, answers) {
    const st = formState(id);
    if (!st) return { ok: false };
    if (inSession()) return { ok: false, reason: "session" };
    if (s.minutes + 1 > CFG.DAY_END_MINUTES) return { ok: false, reason: "time" };
    st.draft = Object.assign({}, answers);
    s.log.push({ day: s.day, minute: s.minutes, actionId: "formDraft", minutes: 1 });
    s.minutes += 1;
    emit();
    return { ok: true };
  }
  function submitForm(id, answers) {
    const st = formState(id), f = formDef(id);
    if (!st || !f) return { ok: false };
    if (st.answers && !f.editable) return { ok: false, reason: "locked" };
    if (inSession()) return { ok: false, reason: "session" };
    if (s.minutes + f.minutes > CFG.DAY_END_MINUTES) return { ok: false, reason: "time" };
    st.answers = Object.assign({}, answers);
    st.draft = {};
    st.submittedDay = s.day;
    st.submittedMinute = s.minutes;
    s.log.push({ day: s.day, minute: s.minutes, actionId: "formSubmit", minutes: f.minutes });
    s.minutes += f.minutes;
    if (f.stage) setStage(f.counselor, f.stage);   // 양식을 제출하면 그 상담사와의 단계가 오른다
    emit();
    return { ok: true };
  }
  function formSubmitted(id) { const st = formState(id); return !!(st && st.answers); }
  function pendingForms() {
    return (window.FORMS || []).filter(f => s.forms && s.forms[f.id] && !s.forms[f.id].answers);
  }

  // ---------- 취침과 다음 날 ----------
  function sleep() {
    if (inSession()) return false;   // 상담 중에는 잠들 수 없다 (12-25)
    s.history[s.day] = s.log;
    s.log = [];
    // 마지막 날 밤에는 다음 날로 넘어가지 않고 엔딩이 정해진다.
    if (s.day >= CFG.LAST_DAY && window.Story) {
      s.ended = window.Story.endingFor();
      emit();
      return;
    }
    // 오늘 가지 못한 상담 예약은 사라지고, 알림으로 남는다. (남아 있으면 같은 상담사를 다시 예약할 수 없다)
    const missed = s.appointments.filter(a => !a.done && a.day <= s.day);
    s.appointments = s.appointments.filter(a => a.done || a.day > s.day);
    s.day += 1;
    missed.forEach(a => s.notifications.push({
      id: "missed-" + a.id, textKey: "notify.missed", timeKey: "notify.now",
      vars: { name: window.Names.display(a.counselorId || "claire") }, read: false
    }));
    s.minutes = CFG.WAKE_MINUTES;
    s.notifications.push({
      id: "day" + s.day, textKey: "notify.newDay", timeKey: "notify.now", vars: null, read: false
    });
    dayHooks.forEach(fn => fn(s));
    emit();
  }

  // ---------- 스토리 플래그, 의심 단계, 시간, 예약 (상담 엔진에서 사용) ----------
  function touch() { emit(); }
  function addMinutes(n) { s.minutes = Math.min(s.minutes + n, CFG.DAY_END_MINUTES - 1); }
  function hasFlag(k) { return !!s.flags[k]; }
  function setFlag(k) { s.flags[k] = true; }
  function stage(who) { return (s.stages && s.stages[who]) || 1; }
  function setStage(who, n) { s.stages[who] = Math.max(stage(who), n); }   // 단계는 올라가기만 한다

  function bookAppointment(counselorId, day, start) {
    s.apptSeq = (s.apptSeq || 0) + 1;
    const id = "appt-" + day + "-" + start + "-" + counselorId + "-" + s.apptSeq;
    s.appointments.push({ id, day, start, counselorId, done: false });
    s.appointments.sort((a, b) => a.day - b.day || a.start - b.start);
    emit();
    return id;
  }

  // 예약 시간 바꾸기: 아직 시작하지 않은 예약의 날짜·시각만 옮긴다. (id는 그대로라 상담 대본·메일은 영향이 없다)
  function changeAppointment(id, day, start) {
    const a = s.appointments.find(x => x.id === id && !x.done);
    if (!a || (s.active && s.active.apptId === id)) return false;
    a.day = day; a.start = start;
    s.appointments.sort((x, y) => x.day - y.day || x.start - y.start);
    emit();
    return true;
  }

  // ---------- 설문 ----------
  function surveyQuestions(day) { return window.GAME_DATA.survey.questionsFor(day || s.day); }
  function surveyOf(day) { return s.surveys[day] || null; }
  // 가장 최근에 작성한 설문의 답 (아직 없으면 null). 상담 대본의 조건에서 쓴다.
  function latestSurvey() {
    const days = Object.keys(s.surveys).map(Number).sort((a, b) => b - a);
    return days.length ? s.surveys[days[0]].answers : null;
  }
  function submitSurvey(answers) {
    if (s.surveys[s.day]) return { ok: false, reason: "done" };
    const res = perform("survey");              // 설문 작성에는 2분이 소요된다
    if (!res.ok) return res;
    s.surveys[s.day] = { answers, minute: s.minutes };
    emit();
    return { ok: true };
  }
  // ---------- 개인 메모 ----------
  function availableMemos() { return window.GAME_DATA.memos.available(s.day, s.sessionsDone.length); }
  function markMemosSeen() {
    let changed = false;
    availableMemos().forEach(m => { if (s.memosSeen.indexOf(m.id) < 0) { s.memosSeen.push(m.id); changed = true; } });
    if (changed) emit();
  }

  // ---------- 일기 ----------
  function diaryItems() { return window.GAME_DATA.diary.itemsFor(s.day); }
  function diaryOf(day) { return s.diary[day] || null; }
  function submitDiary(picks) {
    if (s.diary[s.day]) return { ok: false, reason: "done" };
    const res = perform("diary");               // 일기 작성에는 5분이 소요된다
    if (!res.ok) return res;
    s.diary[s.day] = { picks, minute: s.minutes };
    emit();
    return { ok: true };
  }
  // 오늘까지의 활동 기록에 해당 행동이 한 번이라도 있는지
  function didAction(id) {
    return s.log.some(e => e.actionId === id) ||
      Object.keys(s.history).some(d => s.history[d].some(e => e.actionId === id));
  }

  function registerDayHook(fn) {
    dayHooks.push(fn);
  }

  function markNotificationsRead() {
    let changed = false;
    s.notifications.forEach(n => { if (!n.read) { n.read = true; changed = true; } });
    if (changed) emit();
  }

  function markAppointmentDone(id) {
    const a = s.appointments.find(x => x.id === id);
    if (a) { a.done = true; emit(); }
  }

  function reset() {
    s = initialState();
    flash = null;
    dirty = false;
    activeSlot = null;
    subs.forEach(fn => fn(s));
  }

  window.State = {
    get state() { return s; },
    get flash() { return flash; },
    setFlash(text) { flash = text; },
    clearFlash() { flash = null; },
    config: CFG,
    actions: ACTIONS,
    fmtTime, fmtClock,
    availableMemos, markMemosSeen,
    diaryItems, diaryOf, submitDiary,
    surveyQuestions, surveyOf, latestSurvey, submitSurvey, didAction,
    queueWait, hasBookedWith, nextSlot, bookNext,
    formDef, formState, assignForm, saveFormDraft, submitForm, formSubmitted, pendingForms, startBookWait, cancelBookWait, waitedToday,
    weekday, dayLabel, works, workDaysFrom, lastWorkDay, dayTaken,
    LATE_LIMIT, inSession, touch, addMinutes, hasFlag, setFlag, stage, setStage, bookAppointment, changeAppointment,
    scheduleToday, unreadCount, canPerform, pending, logsByDay,
    setReasons, hasAccount, isLoggedIn, register, login, logout,
    SLOT_COUNT, openTimes, slotInfo, saveToSlot, loadFromSlot, deleteSlot,
    get dirty() { return dirty; },
    get storageOk() { return storageOk; },
    get activeSlot() { return activeSlot; },
    perform, sleep, registerDayHook, registerTickHook(fn) { tickHooks.push(fn); }, markNotificationsRead, markAppointmentDone, reset,
    subscribe(fn) { subs.push(fn); }
  };
})();
