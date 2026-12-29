/* ==========================================================
   views.js : 화면별 중앙 콘텐츠 렌더러
   VIEWS[id]()는 #view 안에 들어갈 HTML 문자열을 반환한다.
   VIEW_BIND[id]()는 렌더 후 이벤트를 연결한다.
   문구는 모두 t("key")로 불러온다. 셸(레일, 상단 바, 보조 패널)은 건드리지 않는다.
   ========================================================== */
// 화면 안에서만 쓰는 임시 상태 (저장되지 않는다)
const esc = v => String(v == null ? "" : v).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const VIEW_STATE = { invSel: null, resetPending: false };
window.addEventListener("hashchange", () => { VIEW_STATE.resetPending = false; });

// ---------- 에필로그 진행 상태: State 에 들어 있어서 저장 칸에 함께 저장된다 ----------
function epPages(ep) {
  const E = window.EPILOGUE || {};
  return (ep && ep.set === "cover" ? E.cover : E.pages) || [];
}
function epCur(ep, pg) {                      // 다음에 나올 줄: 선택지 반응(queue)이 먼저, 그다음 본문 줄
  return (ep.queue && ep.queue.length) ? ep.queue[0] : (pg && pg.lines ? pg.lines[ep.idx] : null);
}
function epCond(ep, c) {                      // "who=we" 같은 조건: 선택지에서 정해진 값과 맞으면 참
  if (!c) return true;
  const [k, v] = String(c).split("=");
  return ((ep.flags || {})[k] || (k === "who" ? "we" : "")) === v;   // 예전 저장에는 값이 없으니 원래 결말(우리)로 본다
}
function epSkipAuto(ep) {                     // 페이지 첫머리의 안내(sys/note) 줄은 바로 붙인다
  const pg = epPages(ep)[ep.page];
  if (!pg || !pg.lines) return;
  if (ep.queue && ep.queue.length) return;
  while (pg.lines[ep.idx] && (pg.lines[ep.idx].who === "sys" || pg.lines[ep.idx].who === "note")) {
    ep.log.push(pg.lines[ep.idx]); ep.idx++;
  }
}
function epBegin(set) {
  const ep = { set, page: 0, idx: 0, log: [], read: [], done: false, queue: [], flags: {} };
  epSkipAuto(ep);
  State.state.epilogue = ep;
  return ep;
}
function epState() {
  const s = State.state;
  if (!s.epilogue || !s.epilogue.set) epBegin(s.ended === "cover" ? "cover" : "truth");
  return s.epilogue;
}

const VIEWS = {

  home() {
    const hour = Math.floor(State.state.minutes / 60);
    const greetKey = hour < 12 ? "home.greetingMorning" : hour < 18 ? "home.greetingAfternoon" : "home.greetingEvening";

    const schedule = State.scheduleToday();
    const scheduleHtml = schedule.length
      ? `<ul class="schedule-list">${schedule.map(a => `
          <li class="schedule-item">
            <span class="schedule-time">${State.fmtTime(a.start)}</span>
            <span class="schedule-name">${t("home.appointment")}<strong class="schedule-who">${Names.display(a.counselorId || "claire")}</strong></span>
            <span class="tag ${a.done ? "done" : ""}">${t(a.done ? "home.statusDone" : "home.statusPending")}</span>
          </li>`).join("")}</ul>
        <a class="btn" href="#/sessions">${t("home.goSessions")}</a>`
      : `<p class="muted">${t("home.noSchedule")}</p>
        <a class="btn" href="#/sessions">${t("home.goBook")}</a>`;

    const due = State.pendingForms();
    const dueHtml = due.length
      ? `<div class="home-due"><ul class="schedule-list">${due.map(f => `
          <li class="schedule-item task-row" data-action="forms" role="button" tabindex="0" title="${t("home.taskOpen")}">
            <span class="schedule-time">${t("home.task")}</span>
            <span class="schedule-name">${f.title} · ${Names.display(f.counselor)}</span>
            <span class="tag">${t("forms.status." + (Object.keys((State.formState(f.id) || {}).draft || {}).length ? "draft" : "new"))}</span>
          </li>`).join("")}</ul></div>`
      : "";

    const groupsHtml = window.GAME_DATA.groups.map(g => {
      const items = State.actions.filter(a => a.group === g).map(a => {
        const ok = State.canPerform(a);
        return `
          <button class="action-btn" type="button" data-action="${a.id}" ${ok ? "" : `disabled title="${t(State.inSession() ? "common.inSession" : "home.noTime")}"`}>
            <span class="action-name">${t("action." + a.id)}</span>
            <span class="action-min">${t("home.minutes", { n: a.minutes })}</span>
          </button>`;
      }).join("");
      return `
        <div class="action-group">
          <h3 class="group-heading">${t("group." + g)}</h3>
          <div class="action-grid">${items}</div>
        </div>`;
    }).join("");

    const flash = State.flash
      ? `<div class="banner" role="status">${State.flash}</div>`
      : "";

    const guide = State.state.day === 1 && !State.state.guideSeen
      ? `<div class="guide-only"><section class="panel guide-panel" aria-labelledby="guide-h">
          <div class="panel-head"><h2 id="guide-h">${t("guide.heading")}</h2></div>
          ${["p0", "p1", "p2", "p3", "p4", "p5"].map(k => `<p class="guide-line">${t("guide." + k)}</p>`).join("")}
          <p class="guide-ok-row"><button class="btn primary" type="button" data-guide-ok>${t("guide.ok")}</button></p>
        </section></div>`
      : "";
    // 첫날 안내는 홈의 다른 내용 없이 화면 가운데에 단독으로 띄운다. '알겠습니다'를 누르면 평소 홈(좋은 아침입니다)이 나온다.
    if (guide) return guide;

    const on = State.state.overnight;
    const ovParts = [];
    if (on && on.day === State.state.day) {
      on.items.forEach(id => ovParts.push(`<li><a href="#/inventory">${t("overnight.item", { name: t("item." + id + ".name") })}</a></li>`));
      if (on.mails) ovParts.push(`<li><a href="#/mail">${t("overnight.mail", { n: on.mails })}</a></li>`);
      if (on.memos) ovParts.push(`<li><a href="#/memo">${t("overnight.memo", { n: on.memos })}</a></li>`);
      if (on.oms) ovParts.push(`<li><a href="#/messages">${t("overnight.om", { n: on.oms })}</a></li>`);
    }
    const overnight = ovParts.length
      ? `<section class="panel overnight-panel">
          <div class="panel-head"><h2>${t("overnight.heading")}</h2></div>
          <ul class="overnight-list">${ovParts.join("")}</ul>
        </section>`
      : "";

    // 홈은 스크롤 없이 한 화면에: 왼쪽에 인사·일정·밤사이 소식, 오른쪽에 행동 (12-26, 룡)
    return `
      <div class="home-wrap">
        <div class="home-col home-left">
          ${flash}
          <section class="panel">
            <h2 class="home-greeting">${t(greetKey)}</h2>
            <p class="muted home-lead">${t("home.lead")}</p>
          </section>
          ${overnight}
          <section class="panel">
            <div class="panel-head"><h2>${t("home.scheduleHeading")}</h2></div>
            ${scheduleHtml}
            ${dueHtml}
          </section>
        </div>
        <div class="home-col home-right">
          <section class="panel">
            <div class="panel-head"><h2>${t("home.actionsHeading")}</h2></div>
            ${groupsHtml}
          </section>
        </div>
      </div>`;
  },

  survey() {
    const day = State.state.day;
    const qs = State.surveyQuestions(day);
    const done = State.surveyOf(day);
    const prevDays = Object.keys(State.state.surveys).map(Number).filter(d => d < day).sort((x, y) => y - x);
    const prev = prevDays.length ? State.state.surveys[prevDays[0]].answers : null;
    const answered = done ? qs.length : 0;
    const labels = [1, 2, 3, 4, 5].map(n => t("survey.scale" + n));

    const rows = qs.map((q, i) => {
      const val = done ? done.answers[q] : null;
      const cells = [1, 2, 3, 4, 5].map(n => `
        <label class="likert" title="${labels[n - 1]}">
          <input type="radio" name="q-${q}" value="${n}" ${val === n ? "checked" : ""} ${done ? "disabled" : ""}>
          <span>${n}</span>
        </label>`).join("");
      const was = prev && typeof prev[q] === "number" ? prev[q] : null;
      return `
        <tr>
          <td>${i + 1}</td>
          <td>${t("sv." + q)}</td>
          <td><div class="likert-row">${cells}</div></td>
          <td class="muted">${was === null ? "–" : was}</td>
        </tr>`;
    }).join("");

    const history = prevDays.length ? `
      <section class="panel">
        <div class="panel-head"><h2>${t("survey.history")}</h2></div>
        <table class="table">
          <thead><tr><th>${t("survey.colQuestion")}</th>${prevDays.map(d => `<th>Day ${d}</th>`).join("")}</tr></thead>
          <tbody>${Array.from(new Set(prevDays.flatMap(d => Object.keys(State.state.surveys[d].answers)))).map(q => `
            <tr><td>${t("sv." + q)}</td>${prevDays.map(d => `<td>${State.state.surveys[d].answers[q] ?? "–"}</td>`).join("")}</tr>`).join("")}
          </tbody>
        </table>
      </section>` : "";

    return `
      <section class="panel">
        <div class="panel-head">
          <h2>${t("survey.heading")} · Day ${day}</h2>
          <div>
            <span class="muted" id="survey-progress-text">${t("survey.progress", { a: answered, n: qs.length })}</span>
            <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(answered / qs.length * 100)}">
              <span id="survey-progress-bar" style="width:${Math.round(answered / qs.length * 100)}%"></span>
            </div>
          </div>
        </div>
        <p class="muted small">${t("survey.lead")}</p>
        <p class="muted small">${t("survey.scaleGuide")}</p>
        <table class="table survey-table">
          <thead>
            <tr><th>${t("survey.colNumber")}</th><th>${t("survey.colQuestion")}</th><th>${t("survey.colAnswer")}</th><th>${t("survey.colPrev")}</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <p class="form-error" id="survey-error" role="alert" hidden></p>
        ${done ? `<p class="banner">${t("survey.doneMsg")}</p>`
               : `<button type="button" class="btn primary" id="survey-submit" disabled>${t("survey.submit")}</button>`}
      </section>
      ${history}`;
  },

  memo() {
    const list = State.availableMemos();
    const seen = new Set(State.state.memosSeen);
    const notes = list.map(m => `
      <article class="note ${seen.has(m.id) ? "" : "new"} ${m.anomaly ? "anomaly" : ""}">
        ${seen.has(m.id) ? "" : `<span class="tag">${t("memo.new")}</span>`}
        <p>${t("memo.note." + m.id)}</p>
        <small class="muted">${m.anomaly ? t("memo.dayUnknown") : t("memo.day", { day: m.day })}</small>
      </article>`).join("");
    return `
      <section class="panel">
        <div class="panel-head"><h2>${t("memo.heading")}</h2></div>
        <p class="muted small">${t("memo.lead")}</p>
        ${list.length ? `<div class="notes">${notes}</div>` : `<p class="muted">${t("memo.empty")}</p>`}
        <p><a class="btn" href="#/home">${t("memo.back")}</a></p>
      </section>`;
  },

  messages() {
    const s = State.state;
    const opened = (s.oldMessages || ["om1"]).slice();
    const seen = new Set(s.oldMessagesSeen || []);
    const order = (window.GAME_DATA.oldMessages || []).map(m => m.id).filter(id => opened.indexOf(id) >= 0);
    const threads = order.map(id => {
      const lines = t("om." + id + ".lines").split("\n").map(raw => {
        const kind = raw.slice(0, 2);
        const text = raw.slice(2);
        if (kind === "S|") return `<div class="msg sys"><p>${text}</p></div>`;
        const me = kind === "P|";
        return `<div class="msg ${me ? "me" : "them"}"><span class="who">${me ? t("sess.you") : "Elliot"}</span><p>${text}</p></div>`;
      }).join("");
      return `
        <article class="om-thread ${seen.has(id) ? "" : "new"}">
          <div class="om-date">${t("om." + id + ".date")}${seen.has(id) ? "" : ` <span class="tag">${t("memo.new")}</span>`}</div>
          <div class="chat-log static">${lines}</div>
        </article>`;
    }).join("");
    return `
      <section class="panel">
        <div class="panel-head"><h2>${t("om.heading")}</h2></div>
        <p class="muted small">${t("om.lead")}</p>
        <div class="om-list">${threads}</div>
        <p><a class="btn" href="#/home">${t("memo.back")}</a></p>
      </section>`;
  },

  forms() {
    const s = State.state;
    const list = (window.FORMS || []).filter(f => s.forms && s.forms[f.id]);
    const openId = window.__formOpen;
    const statusOf = st => st.answers ? "done" : (Object.keys(st.draft || {}).length ? "draft" : "new");
    const rows = list.map(f => {
      const st = s.forms[f.id];
      const status = statusOf(st);
      return `
        <button type="button" class="form-row ${openId === f.id ? "on" : ""}" data-form-open="${f.id}">
          <span class="form-title">${f.title}</span>
          <span class="muted small">${t("forms.by", { name: Names.display(f.counselor) })} · ${t("forms.assigned", { day: State.dayLabel(st.assignedDay) })}</span>
          <span class="tag ${status === "done" ? "done" : ""}">${t("forms.status." + status)}${st.submittedDay ? " · " + State.dayLabel(st.submittedDay) : ""}</span>
        </button>`;
    }).join("");

    // 자가 점검 결과: 제출한 뒤에만 보인다 (12-26)
    const scoreHtml = (f, st) => {
      const r = st.answers && window.FORM_SCORE && window.FORM_SCORE(f, st.answers);
      if (!r) return "";
      let cmp = "";
      if (f.compareTo && s.forms[f.compareTo] && s.forms[f.compareTo].answers) {
        const p0 = window.FORM_SCORE((window.FORMS || []).find(x => x.id === f.compareTo), s.forms[f.compareTo].answers);
        if (p0) cmp = `<p class="score-cmp">${t("score.compare", { a: p0.total, b: r.total, diff: r.total === p0.total ? t("score.same") : r.total < p0.total ? t("score.down", { n: p0.total - r.total }) : t("score.up", { n: r.total - p0.total }) })}</p>`;
      }
      return `
        <div class="score-box band-${r.band}">
          <p class="score-main">${t("score.total", { n: r.total, max: r.max })} · <strong>${t("score.band." + r.band)}</strong></p>
          ${cmp}
          <p class="muted small">${t("score.note")}</p>
          ${r.risk ? `<p class="score-help">${t("score.help")}</p>` : ""}
        </div>`;
    };
    let detail = "";
    const f = openId && (window.FORMS || []).find(x => x.id === openId);
    if (f && s.forms[f.id]) {
      const st = s.forms[f.id];
      const locked = !!st.answers && !f.editable;
      const vals = st.answers ? Object.assign({}, st.answers, st.draft || {}) : (st.draft || {});
      const anomalyOn = f.anomaly && st.answers && s.phase === "cracked";
      const qs = f.questions.map(q => {
        let v = vals[q.id] || "";
        let note = "";
        if (anomalyOn && f.anomaly.q === q.id) { v = f.anomaly.text; note = `<span class="form-anomaly">${f.anomaly.note}</span>`; }
        const field = locked
          ? `<p class="form-answer">${esc(v) || `<span class="muted">${t("forms.blank")}</span>`}</p>`
          : q.type === "choice"
            ? `<div class="form-choices">${q.options.map(o => `<label class="check"><input type="radio" name="fq-${q.id}" value="${esc(o)}" ${v === o ? "checked" : ""}><span>${o}</span></label>`).join("")}</div>`
            : `<textarea name="fq-${q.id}" rows="2" maxlength="300">${esc(v)}</textarea>`;
        return `<div class="form-q"><p class="form-qtext">${fillText(q.q)}</p>${field}${note}</div>`;
      }).join("");
      detail = `
        <div class="form-detail">
          <h3>${f.title}</h3>
          <p class="muted small">${fillText(f.desc)}</p>
          <p class="muted small">${t(f.editable ? "forms.editable" : "forms.locked")} · ${t("forms.time", { n: f.minutes })}</p>
          ${scoreHtml(f, st)}
          <form id="form-fill" data-form="${f.id}">${qs}</form>
          <p class="form-error" id="form-error" hidden></p>
          ${locked ? `<p class="muted small">${t("forms.submittedLocked")}</p>` : `
          <div class="modal-actions">
            <button type="button" class="btn" id="form-draft">${t("forms.draft")}</button>
            <button type="button" class="btn primary" id="form-submit">${st.answers ? t("forms.resubmit") : t("forms.submit")}</button>
          </div>`}
        </div>`;
    }
    return `
      <section class="panel">
        <div class="panel-head"><h2>${t("forms.heading")}</h2></div>
        <p class="muted small">${t("forms.lead")}</p>
        ${rows ? `<div class="form-list">${rows}</div>` : `<p class="muted">${t("forms.empty")}</p>`}
        ${detail}
        <p><a class="btn" href="#/home">${t("memo.back")}</a></p>
      </section>`;
  },

  progress() {
    const s = State.state;
    const weeks = [1, 2, 3].filter(w => (w - 1) * 7 + 1 <= s.day);
    const rows = weeks.map(w => {
      const from = (w - 1) * 7 + 1, to = w * 7;
      const inWeek = d => d >= from && d <= to;
      const sessions = s.sessionsDone.filter(r => inWeek(r.day)).length;
      const surveys = Object.keys(s.surveys || {}).map(Number).filter(inWeek);
      const diaries = Object.keys(s.diary || {}).map(Number).filter(inWeek).length;
      const forms = Object.keys(s.forms || {}).filter(k => s.forms[k].submittedDay && inWeek(s.forms[k].submittedDay)).length;
      const blank = Object.keys(s.history || {}).map(Number).filter(inWeek)
        .reduce((n, d) => n + (s.history[d] || []).filter(e => e && e.ghost).length, 0);
      let avg = "-";
      const nums = surveys.flatMap(d => Object.values(s.surveys[d].answers || {}).filter(x => typeof x === "number"));
      if (nums.length) avg = (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1);
      return `<tr><td>${t("progress.week", { n: w })}</td><td>${sessions}</td><td>${surveys.length}</td><td>${avg}</td><td>${diaries}</td><td>${forms}</td><td>${blank ? `<span class="form-anomaly">${blank}</span>` : "0"}</td></tr>`;
    }).join("");
    return `
      <section class="panel">
        <div class="panel-head"><h2>${t("progress.heading")}</h2></div>
        <p class="muted small">${t("progress.lead")}</p>
        <table class="log-table">
          <thead><tr><th></th><th>${t("progress.sessions")}</th><th>${t("progress.surveys")}</th><th>${t("progress.avg")}</th><th>${t("progress.diary")}</th><th>${t("progress.forms")}</th><th>${t("progress.blank")}</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <p class="muted small">${t("progress.note")}</p>
        <p><a class="btn" href="#/home">${t("memo.back")}</a></p>
      </section>`;
  },

  mail() {
    const s = State.state;
    const mails = (s.mails || []).slice().reverse();
    const flagOn = (c, f) => !!s.flags[f.indexOf("g:") === 0 ? f : c + ":" + f];
    const items = mails.map(m => {
      const def = window.MAILS[m.counselor][m.idx];
      const body = def.body
        .filter(l => typeof l === "string" || (l.not ? !flagOn(m.counselor, l.flag) : flagOn(m.counselor, l.flag)))
        .map(l => `<p>${fillText(typeof l === "string" ? l : l.text)}</p>`).join("");
      return `
        <details class="mail-item ${m.read ? "" : "new"}" data-mail="${m.id}">
          <summary>
            <span class="mail-from">${Names.display(m.counselor)}</span>
            <span class="mail-subject">${def.subject}${m.read ? "" : ` <span class="tag">${t("memo.new")}</span>`}</span>
            <span class="mail-date muted small">${State.dayLabel(m.day)} · ${State.fmtTime(m.minute)}</span>
          </summary>
          <div class="mail-body">${body}<p class="mail-sign">${Names.display(m.counselor)} ${t("mail.sign")}</p></div>
        </details>`;
    }).join("");
    return `
      <section class="panel">
        <div class="panel-head"><h2>${t("mail.heading")}</h2></div>
        <p class="muted small">${t("mail.lead")}</p>
        ${items ? `<div class="mail-list">${items}</div>` : `<p class="muted">${t("mail.empty")}</p>`}
        <p><a class="btn" href="#/home">${t("memo.back")}</a></p>
      </section>`;
  },

  diary() {
    const day = State.state.day;
    const items = State.diaryItems();
    const today = State.diaryOf(day);
    const opts = window.GAME_DATA.diary.options;
    const entryText = e => Object.keys(e.picks).map(k => t("dy." + k + "." + e.picks[k] + ".line")).join(" ");

    const form = items.map((k, i) => `
      <fieldset class="diary-item">
        <legend>${i + 1}. ${t("dy." + k + ".q")}</legend>
        <div class="diary-opts">
          ${opts[k].map(o => `
            <label class="diary-opt">
              <input type="radio" name="d-${k}" value="${o}">
              <span>${t("dy." + k + "." + o)}</span>
            </label>`).join("")}
        </div>
      </fieldset>`).join("");

    const todayHtml = today
      ? `<p class="banner">${t("diary.doneMsg")}</p>
         <p class="diary-text">${entryText(today)}</p>`
      : `<p class="muted small">${t("diary.lead")}</p>
         <form id="diary-form">${form}</form>
         <p class="muted small" id="diary-progress">${t("diary.progress", { a: 0, n: items.length })}</p>
         <p class="form-error" id="diary-error" role="alert" hidden></p>
         <button type="button" class="btn primary" id="diary-save" disabled>${t("diary.save")}</button>`;

    const pastDays = Object.keys(State.state.diary).map(Number).filter(d => d < day).sort((x, y) => y - x);
    const pastHtml = pastDays.length
      ? `<div class="rec-list">${pastDays.map(d => `
          <button type="button" class="rec-item" data-diary-open="${d}">
            <span>${t("diary.entryOf", { day: d })}</span>
          </button>`).join("")}</div>
         <p class="muted small">${t("diary.pastCost")}</p>
         <div id="diary-open"></div>`
      : `<p class="muted">${t("diary.pastNone")}</p>`;

    return `
      <section class="panel">
        <div class="panel-head"><h2>${t("diary.today")} · Day ${day}</h2></div>
        ${todayHtml}
      </section>
      <section class="panel">
        <div class="panel-head"><h2>${t("diary.past")}</h2></div>
        ${pastHtml}
      </section>`;
  },

  behavior() {
    const days = State.logsByDay();
    const blocks = days.map(d => {
      const label = State.dayLabel(d.day) + (d.day === State.state.day ? ` · ${t("behavior.today")}` : "");
      const rows = d.entries.length
        ? d.entries.map(e => `
            <tr class="${e.ghost ? "ghost-row" : ""}">
              <td>${State.fmtTime(e.minute)}</td>
              <td>${t("action." + e.actionId)}</td>
              <td class="muted">${t("behavior.detail", { n: e.minutes })}</td>
            </tr>`).join("")
        : `<tr><td colspan="3" class="muted">${t("behavior.empty")}</td></tr>`;
      return `
        <section class="panel">
          <div class="panel-head"><h2>${label}</h2></div>
          <table class="table">
            <thead>
              <tr><th>${t("behavior.colTime")}</th><th>${t("behavior.colItem")}</th><th>${t("behavior.colDetail")}</th></tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </section>`;
    }).join("");
    return blocks;
  },

  inventory() {
    const items = Story.visibleItems();
    const sel = VIEW_STATE.invSel;
    const cells = items.map(it => {
      const unknown = it.kind === "unknown";
      const tags = unknown
        ? `<span class="tag warn">${t("inventory.unknown")}</span>${!it.seen ? `<span class="tag">${t("inventory.new")}</span>` : ""}${it.inspected ? `<span class="tag done">${t("inventory.inspected")}</span>` : ""}`
        : `<span class="tag done">${t("inventory.own")}</span>`;
      return `
        <div class="inv-item ${unknown ? "unknown" : ""} ${sel === it.id ? "selected" : ""}">
          <div class="inv-name">${t("item." + it.id + ".name")}</div>
          <div class="muted small">${t("item." + it.id + ".short")}</div>
          <div class="inv-tags">${tags}</div>
          ${unknown ? `<div class="muted small">${t("inventory.registered", { day: it.day })}</div>` : ""}
          <button class="btn small" type="button" data-inspect="${it.id}">${t("inventory.inspect")}</button>
        </div>`;
    });
    while (cells.length < 8) cells.push(`<div class="inv-item empty">${t("inventory.empty")}</div>`);
    const detail = sel
      ? `<h3 class="group-heading">${t("item." + sel + ".name")}</h3><p class="diary-text">${t("item." + sel + ".detail")}</p>`
      : `<p class="muted">${t("inventory.detailNone")}</p>`;
    return `
      <section class="panel">
        <div class="panel-head">
          <h2>${t("inventory.heading")}</h2>
          <span class="muted">${t("inventory.progress", { a: Story.inspectedCount(), n: Story.unknownTotal })}</span>
        </div>
        <p class="muted small">${t("inventory.lead")}</p>
        <div class="inv-grid">${cells.join("")}</div>
        <p class="form-error" id="inv-error" role="alert" hidden></p>
        <button class="btn" type="button" id="inv-glance">${t("inventory.glance")}</button>
      </section>
      <section class="panel">
        <div class="panel-head"><h2>${t("inventory.detailHeading")}</h2></div>
        ${detail}
      </section>`;
  },

  settings() {
    const fast = Chat.speed < 1;
    const sure = VIEW_STATE.resetPending;
    let amb = true;
    try { amb = localStorage.getItem("bs.ambient") !== "off"; } catch (e) { /* 기본값 켬 */ }
    let sfxOn = true, sfxVol = 0.8;
    try {
      sfxOn = localStorage.getItem("bs.sfx") !== "off";
      if (localStorage.getItem("bs.sfxVol") !== null) sfxVol = Math.max(0, Math.min(1, Number(localStorage.getItem("bs.sfxVol")) || 0));
    } catch (e) { /* 기본값 */ }
    const full = !!(document.fullscreenElement || document.webkitFullscreenElement);
    return `
      <section class="panel">
        <div class="panel-head"><h2>${t("settings.screenHeading")}</h2></div>
        <div class="dev-row" role="group" aria-label="${t("settings.screenHeading")}">
          <button class="btn" type="button" data-screen="window" aria-pressed="${!full}">${t("settings.screenWindow")}</button>
          <button class="btn" type="button" data-screen="full" aria-pressed="${full}">${t("settings.screenFull")}</button>
        </div>
        <p class="muted small" id="screen-note">${t("settings.screenNote")}</p>
      </section>
      <section class="panel">
        <div class="panel-head"><h2>${t("settings.ambientHeading")}</h2></div>
        <div class="dev-row" role="group" aria-label="${t("settings.ambientHeading")}">
          <button class="btn" type="button" data-ambient="on" aria-pressed="${amb}">${t("settings.ambientOn")}</button>
          <button class="btn" type="button" data-ambient="off" aria-pressed="${!amb}">${t("settings.ambientOff")}</button>
        </div>
        <p class="muted small">${t("settings.ambientNote")}</p>
      </section>
      <section class="panel">
        <div class="panel-head"><h2>${t("settings.sfxHeading")}</h2></div>
        <div class="dev-row" role="group" aria-label="${t("settings.sfxHeading")}">
          <button class="btn" type="button" data-sfx="on" aria-pressed="${sfxOn}">${t("settings.sfxOn")}</button>
          <button class="btn" type="button" data-sfx="off" aria-pressed="${!sfxOn}">${t("settings.sfxOff")}</button>
        </div>
        <label class="vol-row"><span>${t("settings.volume")}</span>
          <input type="range" id="sfx-vol" min="0" max="100" step="5" value="${Math.round(sfxVol * 100)}" aria-label="${t("settings.volume")}">
          <output id="sfx-vol-out">${Math.round(sfxVol * 100)}</output></label>
        <p class="muted small">${t("settings.sfxNote")}</p>
      </section>
      <section class="panel">
        <div class="panel-head"><h2>${t("settings.speedHeading")}</h2></div>
        <div class="dev-row" role="group" aria-label="${t("settings.speedHeading")}">
          <button class="btn" type="button" data-speed="1" aria-pressed="${!fast}">${t("settings.speedNormal")}</button>
          <button class="btn" type="button" data-speed="0.45" aria-pressed="${fast}">${t("settings.speedFast")}</button>
        </div>
      </section>
      <section class="panel">
        <div class="panel-head"><h2>${t("ttl.toTitle")}</h2></div>
        <div class="dev-row"><button class="btn" type="button" data-to-title>${t("ttl.toTitle")}</button></div>
      </section>
      <section class="panel">
        <div class="panel-head"><h2>${t("settings.resetHeading")}</h2></div>
        <p class="muted small">${t("settings.resetLead")}</p>
        <div class="dev-row">
          <button class="btn ${sure ? "danger" : ""}" type="button" data-reset>${t(sure ? "settings.resetConfirm" : "settings.reset")}</button>
          ${sure ? `<button class="btn" type="button" data-reset-cancel>${t("settings.cancel")}</button>` : ""}
        </div>
      </section>`;
  },

  ending() {
    const id = State.state.ended || "cover";
    const paras = t("ending." + id + ".body").split("\n").map(p => `<p>${p}</p>`).join("");
    return `
      <section class="panel ending ending-${id}">
        <p class="muted small">${t("ending.trialOver")}</p>
        <h2 class="ending-title glitch" data-text="${esc(t("ending." + id + ".title"))}">${t("ending." + id + ".title")}</h2>
        <div class="ending-body">${paras}</div>
        ${(() => {
          const set = id === "cover" ? "cover" : "truth";
          const ep = State.state.epilogue;
          const going = ep && ep.set === set && !ep.done && (ep.page > 0 || ep.idx > 0 || ep.log.length > 1);
          return `<p><a class="btn primary" href="#/epilogue" data-ep-start="${set}">${t(going ? "epi.resume" : "ending.continue")}</a>
            ${going ? `<a class="btn" href="#/epilogue" data-ep-start="${set}" data-ep-fresh>${t("epi.fromStart")}</a>` : ""}</p>`;
        })()}
      </section>
      <section class="panel">
        <div class="panel-head"><h2>${t("ending.summaryHeading")}</h2></div>
        <table class="table">
          <tbody>
            <tr><td>${t("ending.sumDays")}</td><td>${t("ending.sumDaysValue")}</td></tr>
            <tr><td>${t("ending.sumSessions")}</td><td>${t("ending.sumSessionsValue", { n: State.state.sessionsDone.length })}</td></tr>
            <tr><td>${t("ending.sumItems")}</td><td>${t("ending.sumItemsValue", { a: Story.inspectedCount(), n: Story.unknownTotal })}</td></tr>
          </tbody>
        </table>
        <div class="dev-row">
          <button class="btn primary" type="button" data-restart>${t("ending.restart")}</button>
          <a class="btn" href="#/save">${t("ending.toSave")}</a>
          <button class="btn" type="button" data-to-records>${t("ending.toRecords")}</button>
        </div>
      </section>`;
  }
  ,
  epilogue() {
    const html = VIEWS.__epiBody();
    const pg = epPages(epState())[epState().page];
    if (!pg || (pg.scene !== "prison" && pg.scene !== "interrogation")) return html;
    if (pg.scene === "interrogation") {
      // 진술 녹화실: 위에서 떨어지는 형광등 불빛, 책상 건너편 형사 둘
      return html.replace('class="panel epi', 'class="panel epi-prison epi-interro epi').replace(/(<section[^>]*>)/, `$1
        <svg class="prison-sil interro-sil" viewBox="0 0 320 180" aria-hidden="true">
          <defs>
            <radialGradient id="is-room" cx="50%" cy="0%" r="85%"><stop offset="0" stop-color="#2c2f30"/><stop offset="1" stop-color="#030303"/></radialGradient>
            <linearGradient id="is-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfd8d6" stop-opacity=".16"/><stop offset="1" stop-color="#cfd8d6" stop-opacity="0"/></linearGradient>
          </defs>
          <rect width="320" height="180" fill="url(#is-room)"/>
          <rect x="128" y="6" width="64" height="3" rx="1" fill="#bfc8c6" opacity=".55"/>
          <path d="M128 9 L192 9 L268 150 L52 150 Z" fill="url(#is-cone)"/>
          <g fill="#000">
            <circle cx="112" cy="84" r="15"/><path d="M76 150 C78 116 94 102 112 102 C130 102 146 116 148 150 Z"/>
            <circle cx="208" cy="80" r="16"/><path d="M170 150 C172 113 189 98 208 98 C227 98 244 113 246 150 Z"/>
          </g>
          <path d="M24 148 L296 148 L310 180 L10 180 Z" fill="#0a0a0a"/>
          <line x1="24" y1="148" x2="296" y2="148" stroke="#3a3d3e" stroke-width="1.2"/>
          <rect x="150" y="140" width="22" height="7" rx="1" fill="#141414"/>
        </svg>`);
    }
    // 교도소 장면: 검은 화면 + 철창 너머 실루엣
    return html.replace('class="panel epi', 'class="panel epi-prison epi').replace(/(<section[^>]*>)/, `$1
        <svg class="prison-sil" viewBox="0 0 320 180" aria-hidden="true">
          <defs><radialGradient id="ps-light" cx="50%" cy="10%" r="70%"><stop offset="0" stop-color="#3a3a3a"/><stop offset="1" stop-color="#000"/></radialGradient></defs>
          <rect width="320" height="180" fill="url(#ps-light)"/>
          <g fill="#000"><circle cx="160" cy="78" r="22"/><path d="M104 180 C108 128 132 108 160 108 C188 108 212 128 216 180 Z"/></g>
          <g stroke="#111" stroke-width="5">${[20, 60, 100, 140, 180, 220, 260, 300].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="180"/>`).join("")}</g>
          <line x1="0" y1="14" x2="320" y2="14" stroke="#111" stroke-width="7"/>
        </svg>`);
  },
  __epiBody() {
    const ep = epState();
    const pages = epPages(ep);
    const pg = pages[ep.page];
    const lastPage = ep.page === pages.length - 1;
    const saveLink = `<a class="btn" href="#/save">${t("ending.toSave")}</a>`;
    const nextBtn = lastPage
      ? `<button class="btn primary" type="button" data-restart>${t("ending.restart")}</button> <a class="btn" href="#/ending">${t("epi.back")}</a> ${saveLink}`
      : `<button class="btn primary" type="button" data-ep-page>${t("epi.nextPage")}</button> ${saveLink}`;
    const docParas = list => (list || []).filter(x => typeof x === "string" || epCond(ep, x.if)).map(x => typeof x === "string" ? x : x.text);
    const para = x => `<p${x.indexOf("— BETWEEN SESSIONS —") === 0 ? ` class="epi-end glitch" data-text="${esc(x)}"` : ""}>${fillText(x)}</p>`;
    if (pg.kind === "letter") {
      const cut = pg.paras.indexOf("{page2}");
      const lp = x => x === "{sign}"
        ? `<p class="epi-sign"><s>${t("epi.we")}</s> ${fillText("{player}")}</p>`
        : `<p>${fillText(x)}</p>`;
      return `
        <section class="panel epi epi-doc">
          <p class="muted small">${fillText(pg.sub)}</p>
          <div class="epi-letter">${pg.paras.slice(0, cut).map(lp).join("")}</div>
          <div class="epi-letter epi-letter2">${pg.paras.slice(cut + 1).map(lp).join("")}</div>
          <div class="dev-row">${nextBtn}</div>
        </section>`;
    }
    if (pg.kind === "reading") {
      ep.read = ep.read || [];
      const picked = ep.read.map(i => `
        <div class="epi-reading"><h3>${fillText(pg.options[i].label)}</h3>${pg.options[i].paras.map(x => `<p>${fillText(x)}</p>`).join("")}</div>`).join("");
      const left = pg.options.map((o, i) => ep.read.includes(i) ? "" : `<button class="btn" type="button" data-ep-read="${i}">${fillText(o.label)}</button>`).join("");
      return `
        <section class="panel epi epi-doc">
          <h2>${fillText(pg.title)}</h2>
          <p>${fillText(pg.sub)}</p>
          ${picked}
          ${left ? `<div class="chat-choices">${left}</div>` : ""}
          ${ep.read.length ? `<div class="epi-last">${pg.last.map(para).join("")}</div><div class="dev-row">${nextBtn}</div>` : ""}
        </section>`;
    }
    if (pg.kind === "doc") {
      return `
        <section class="panel epi epi-doc ${pg.title ? "" : "epi-bare"}">
          <p class="muted small">${fillText(pg.sub)}</p>
          ${pg.title ? `<h2>${fillText(pg.title)}</h2>` : ""}
          ${docParas(pg.paras).map(para).join("")}
          <div class="dev-row">${nextBtn}</div>
        </section>`;
    }
    const label = who => who === "p" ? fillText("{player}") : (pg.speakers[who] || "");
    const fx = l => l.fx === "glitch" ? ` glitch" data-text="${esc(fillText(l.text))}` : "";
    const rows = ep.log.map(l => {
      if (l.who === "sys") return `<p class="epi-sys${fx(l)}">${fillText(l.text)}</p>`;
      if (l.who === "note") return `<p class="epi-note${fx(l)}">${fillText(l.text)}</p>`;
      const typed = l.typed ? `<s class="epi-typed">${fillText(l.typed)}</s>` : "";
      return `<div class="epi-line epi-${l.who === "p" ? "me" : "them"}"><span class="epi-who">${esc(label(l.who))}</span><span class="epi-text${fx(l)}">${typed}${fillText(l.text)}</span></div>`;
    }).join("");
    const cur = epCur(ep, pg);
    if (pg.scene === "prison" || pg.scene === "interrogation") return VIEWS.__epiVN(pg, ep, cur, label, fx, nextBtn);
    let ctl;
    if (!cur) ctl = `<div class="dev-row">${nextBtn}</div>`;
    else if (cur.choices) ctl = `
      <div class="epi-input" id="epi-input"><span class="epi-input-text" id="epi-input-text"></span></div>
      <div class="chat-choices" id="epi-choices">${cur.choices.map((c, i) => `<button class="btn" type="button" data-ep-choice="${i}">${fillText(c.label)}</button>`).join("")}</div>`;
    else ctl = `<button class="btn" type="button" data-ep-next>${t("epi.next")}</button>`;
    return `
      <section class="panel epi">
        <div class="panel-head"><h2>${fillText(pg.title)}</h2></div>
        <p class="muted small">${fillText(pg.sub)}</p>
        <div class="epi-log" id="epi-log">${rows}</div>
        <div class="epi-ctl">${ctl}</div>
      </section>`;
  }
  ,
  // 교도소 대화 장면: 검은 화면 + 실루엣, 아래 대사창에 한 줄씩, 선택지는 오른쪽 위에 뜬다
  __epiVN(pg, ep, cur, label, fx, nextBtn) {
    const last = ep.log[ep.log.length - 1];
    const sysLike = !last || last.who === "sys" || last.who === "note";
    const name = sysLike ? "" : esc(label(last.who));
    const text = last ? fillText(last.text) : "";
    const canNext = cur && !cur.choices;
    return `
      <section class="panel epi epi-vn">
        <div class="vn-head"><h2>${fillText(pg.title)}</h2><p class="small">${fillText(pg.sub)}</p>${pg.scene === "interrogation" ? `<p class="vn-rec"><span class="vn-rec-dot"></span>REC</p>` : ""}</div>
        ${cur && cur.choices ? `<div class="vn-choices" id="epi-choices">${cur.choices.map((c, i) => `<button class="btn vn-choice" type="button" data-ep-choice="${i}"><span class="vn-num">${i + 1}</span>${fillText(c.label)}</button>`).join("")}</div>` : ""}
        <div class="vn-box epi-input${sysLike ? " vn-sys" : ""}${last && last.who === "p" ? " vn-me" : ""}" id="epi-input" ${canNext ? "data-ep-next" : ""}>
          <span class="vn-name" id="vn-name">${name}</span>
          <p class="vn-text"><span class="epi-input-text${last ? fx(last) : ""}" id="epi-input-text">${text}</span></p>
          ${canNext ? `<span class="vn-hint">${t("epi.next")} ▼</span>` : ""}
          ${!cur ? `<div class="dev-row vn-end">${nextBtn}</div>` : ""}
        </div>
      </section>`;
  }
  // login, signup, profile 화면은 auth-views.js에서 추가된다.
};

// 렌더 후 이벤트 연결. game은 app.js가 제공하는 공개 API다.
const VIEW_BIND = {

  memo() { State.markMemosSeen(); },

  messages() {
    const s = State.state;
    s.oldMessagesSeen = (s.oldMessages || []).slice();
  },

  forms() {
    document.querySelectorAll("[data-form-open]").forEach(b => b.addEventListener("click", () => {
      window.__formOpen = window.__formOpen === b.dataset.formOpen ? null : b.dataset.formOpen;
      game.refresh();
    }));
    const form = document.getElementById("form-fill");
    if (!form) return;
    const id = form.dataset.form;
    const collect = () => {
      const f = State.formDef(id), out = {};
      f.questions.forEach(q => {
        if (q.type === "choice") { const c = form.querySelector(`input[name="fq-${q.id}"]:checked`); if (c) out[q.id] = c.value; }
        else { const el = form.querySelector(`[name="fq-${q.id}"]`); if (el && el.value.trim()) out[q.id] = el.value.trim(); }
      });
      return out;
    };
    const err = document.getElementById("form-error");
    const show = key => { err.textContent = t(key); err.hidden = false; };
    const d = document.getElementById("form-draft");
    if (d) d.addEventListener("click", () => {
      const r = State.saveFormDraft(id, collect());
      if (!r.ok) return show(r.reason === "session" ? "common.inSession" : "forms.noTime");
      State.setFlash(t("forms.drafted"));
      game.refresh();
    });
    const sb = document.getElementById("form-submit");
    if (sb) sb.addEventListener("click", () => {
      const f = State.formDef(id), ans = collect();
      if (Object.keys(ans).length < f.questions.length) return show("forms.incomplete");
      const r = State.submitForm(id, ans);
      if (!r.ok) return show(r.reason === "locked" ? "forms.submittedLocked" : r.reason === "session" ? "common.inSession" : "forms.noTime");
      State.setFlash(t("forms.submitted", { name: Names.display(f.counselor) }));
      game.refresh();
    });
  },

  mail() {
    document.querySelectorAll("[data-mail]").forEach(el => el.addEventListener("toggle", () => {
      if (!el.open) return;
      const m = (State.state.mails || []).find(x => x.id === el.dataset.mail);
      if (m && !m.read) { m.read = true; el.classList.remove("new"); const tag = el.querySelector(".tag"); if (tag) tag.style.display = "none"; State.touch(); }
    }));
  },

  diary() {
    const items = State.diaryItems();
    const save = document.getElementById("diary-save");
    if (save) {
      const update = () => {
        const n = items.filter(k => document.querySelector(`input[name="d-${k}"]:checked`)).length;
        document.getElementById("diary-progress").textContent = t("diary.progress", { a: n, n: items.length });
        save.disabled = n < items.length;
      };
      document.querySelectorAll("#diary-form input").forEach(i => i.addEventListener("change", update));
      save.addEventListener("click", () => {
        const picks = {};
        items.forEach(k => { picks[k] = document.querySelector(`input[name="d-${k}"]:checked`).value; });
        const res = State.submitDiary(picks);
        if (!res.ok) {
          const err = document.getElementById("diary-error");
          err.textContent = t(res.reason === "time" ? "diary.noTime" : res.reason === "session" ? "common.inSession" : "diary.already");
          err.hidden = false;
          return;
        }
        game.refresh();
      });
    }
    // 지난 일기를 다시 읽으면 2분이 흐른다.
    document.querySelectorAll("[data-diary-open]").forEach(btn => {
      btn.addEventListener("click", () => {
        const d = Number(btn.dataset.diaryOpen);
        const res = State.perform("reread");
        const box = document.getElementById("diary-open");
        if (!res.ok) { box.innerHTML = `<p class="form-error">${t("diary.noTime")}</p>`; return; }
        const e = State.diaryOf(d);
        const text = Object.keys(e.picks).map(k => t("dy." + k + "." + e.picks[k] + ".line")).join(" ");
        game.refresh();                                  // 시계와 일정 갱신
        document.getElementById("diary-open").innerHTML = `<h3 class="group-heading">${t("diary.entryOf", { day: d })}</h3><p class="diary-text">${text}</p>`;
      });
    });
  },

  survey() {
    const qs = State.surveyQuestions(State.state.day);
    const btn = document.getElementById("survey-submit");
    if (!btn) return;
    const update = () => {
      const n = qs.filter(q => document.querySelector(`input[name="q-${q}"]:checked`)).length;
      document.getElementById("survey-progress-text").textContent = t("survey.progress", { a: n, n: qs.length });
      document.getElementById("survey-progress-bar").style.width = Math.round(n / qs.length * 100) + "%";
      btn.disabled = n < qs.length;
    };
    document.querySelectorAll(".survey-table input").forEach(i => i.addEventListener("change", update));
    btn.addEventListener("click", () => {
      const answers = {};
      qs.forEach(q => { answers[q] = Number(document.querySelector(`input[name="q-${q}"]:checked`).value); });
      const res = State.submitSurvey(answers);
      if (!res.ok) {
        const err = document.getElementById("survey-error");
        err.textContent = t(res.reason === "time" ? "survey.noTime" : res.reason === "session" ? "common.inSession" : "survey.already");
        err.hidden = false;
        return;
      }
      game.refresh();
    });
  },

  home() {
    document.querySelectorAll("[data-action]").forEach(btn => {
      btn.addEventListener("click", () => {
        // 상담 관련 활동은 상담 화면에서 이어서 진행한다. 시간은 실제로 행동할 때 흐른다.
        if (["book", "other", "reread"].includes(btn.dataset.action)) {
          location.hash = "#/sessions";
          return;
        }
        if (btn.dataset.action === "survey") {      // 설문은 설문 화면에서 작성할 때 시간이 흐른다
          location.hash = "#/survey";
          return;
        }
        if (btn.dataset.action === "memo") {        // 개인 메모는 확인하는 순간 1분이 흐르고 메모 화면이 열린다
          const r = State.perform("memo");
          if (r.ok) location.hash = "#/memo";
          return;
        }
        if (btn.dataset.action === "forms" || btn.dataset.action === "progress") {
          const r = State.perform(btn.dataset.action);
          if (r.ok) location.hash = "#/" + btn.dataset.action;
          return;
        }
        if (btn.dataset.action === "mail") {        // 메일함: 2분이 흐르고 메일함이 열린다
          const r = State.perform("mail");
          if (r.ok) location.hash = "#/mail";
          return;
        }
        if (btn.dataset.action === "messages") {    // 옛 메시지: 2분이 흐르고 메시지 화면이 열린다
          const r = State.perform("messages");
          if (r.ok) location.hash = "#/messages";
          return;
        }
        if (btn.dataset.action === "diary") {       // 일기도 일기 화면에서 저장할 때 시간이 흐른다
          location.hash = "#/diary";
          return;
        }
        if (btn.dataset.action === "inspect") {     // 상세 조사는 인벤토리에서 물품을 골라 진행한다
          location.hash = "#/inventory";
          return;
        }
        if (btn.dataset.action === "glance") {      // 간단 확인: 1분이 흐르고 인벤토리가 열린다
          const r = Story.glance();
          if (r.ok) location.hash = "#/inventory";
          return;
        }
        if (btn.dataset.action === "documents") {   // 과거 사진 및 문서 열람 (3분)
          const r = Story.browseDocuments();
          State.setFlash(t(r.ok ? r.key : "story.noTime"));
          game.refresh();
          return;
        }
        const res = State.perform(btn.dataset.action);
        if (res.ok) {
          // 단순 활동은 시간만 흐른다. 경과 안내는 오른쪽 바의 시간 칸에 작게 띄운다.
          window.LastPassed = { name: t("action." + res.action.id), n: res.action.minutes };
        }
        game.refresh();
      });
    });
    document.querySelectorAll("[data-sleep]").forEach(btn => {
      btn.addEventListener("click", () => game.openSleepDialog());
    });
  },

  settings() {
    document.querySelectorAll("[data-screen]").forEach(btn => btn.addEventListener("click", () => {
      const el = document.documentElement;
      const isFull = !!(document.fullscreenElement || document.webkitFullscreenElement);
      const fail = () => { const n = document.getElementById("screen-note"); if (n) n.textContent = t("settings.screenFail"); };
      try {
        if (btn.dataset.screen === "full" && !isFull) {
          const req = el.requestFullscreen || el.webkitRequestFullscreen;
          if (!req) return fail();
          const r = req.call(el);
          if (r && r.catch) r.catch(fail);
        } else if (btn.dataset.screen === "window" && isFull) {
          const ex = document.exitFullscreen || document.webkitExitFullscreen;
          if (ex) ex.call(document);
        }
      } catch (e) { fail(); }
    }));
    document.querySelectorAll("[data-ambient]").forEach(btn => btn.addEventListener("click", () => {
      try { localStorage.setItem("bs.ambient", btn.dataset.ambient); } catch (e) { /* 이번 실행에만 */ }
      game.refresh();
    }));
    document.querySelectorAll("[data-sfx]").forEach(btn => btn.addEventListener("click", () => {
      try { localStorage.setItem("bs.sfx", btn.dataset.sfx); } catch (e) { /* 이번 실행에만 */ }
      if (btn.dataset.sfx === "on" && window.SFX) SFX.preview();
      game.refresh();
    }));
    const vol = document.getElementById("sfx-vol");
    if (vol) {
      vol.addEventListener("input", () => {
        try { localStorage.setItem("bs.sfxVol", String(Number(vol.value) / 100)); } catch (e) { /* 이번 실행에만 */ }
        const o = document.getElementById("sfx-vol-out"); if (o) o.textContent = vol.value;
        if (window.SFX) SFX.setVolume();
      });
      vol.addEventListener("change", () => { if (window.SFX) SFX.preview(); });
    }
    document.querySelectorAll("[data-speed]").forEach(btn => {
      btn.addEventListener("click", () => {
        Chat.speed = Number(btn.dataset.speed);
        try { localStorage.setItem("bs.speed", String(Chat.speed)); } catch (e) { /* 저장소를 못 쓰면 이번 실행에만 적용 */ }
        game.refresh();
      });
    });
    document.querySelectorAll("[data-reset]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!VIEW_STATE.resetPending) { VIEW_STATE.resetPending = true; return game.refresh(); }
        VIEW_STATE.resetPending = false;
        State.reset();
        location.hash = "#/signup";
        game.refresh();
      });
    });
    document.querySelectorAll("[data-reset-cancel]").forEach(btn => {
      btn.addEventListener("click", () => { VIEW_STATE.resetPending = false; game.refresh(); });
    });
  },

  inventory() {
    const err = document.getElementById("inv-error");
    const fail = () => { err.textContent = t("story.noTime"); err.hidden = false; };
    document.getElementById("inv-glance").addEventListener("click", () => {
      if (!Story.glance().ok) return fail();
      game.refresh();
    });
    document.querySelectorAll("[data-inspect]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!Story.inspect(btn.dataset.inspect).ok) return fail();
        VIEW_STATE.invSel = btn.dataset.inspect;
        game.refresh();
      });
    });
  },

  epilogue() {
    const ep = epState();
    const pages = epPages(ep);
    const pg = pages[ep.page];
    const SFX = window.SFX || { tick() {}, clang() {}, rec() {} };
    const go = () => {
      game.refresh();
      const log = document.getElementById("epi-log");
      if (log) log.scrollTop = log.scrollHeight;
    };
    const push = l => { ep.log.push(l); };
    // 교도소 장면: 페이지가 처음 열릴 때 철문 소리 한 번
    if (pg && pg.scene === "prison" && ep.clangPage !== ep.page) { ep.clangPage = ep.page; SFX.clang(); }
    // 진술 녹화실: 페이지가 처음 열릴 때 녹화 시작음 한 번
    if (pg && pg.scene === "interrogation" && ep.clangPage !== ep.page) { ep.clangPage = ep.page; if (SFX.rec) SFX.rec(); }
    const advance = () => {
      const cur = epCur(ep, pg);
      if (!cur || cur.choices) return;
      push(cur);
      if (ep.queue && ep.queue.length) ep.queue.shift(); else ep.idx++;
      epSkipAuto(ep);
      if (!(ep.queue && ep.queue.length) && ep.idx >= pg.lines.length && ep.page === pages.length - 1) ep.done = true;
      go();
    };
    const n = document.querySelector("[data-ep-next]");
    if (n) n.addEventListener("click", advance);
    // 선택: 입력창에 한 글자씩 입력된다. sent 가 있으면 지워지고 다른 문장이 더 빠르게 입력된다.
    let busy = false;
    document.querySelectorAll("[data-ep-choice]").forEach(b => b.addEventListener("click", () => {
      if (busy) return;
      busy = true;
      const c = epCur(ep, pg).choices[+b.dataset.epChoice];
      const nm = document.getElementById("vn-name");
      if (nm) nm.textContent = fillText("{player}");
      const bx = document.getElementById("epi-input");
      if (bx) { bx.classList.remove("vn-sys"); bx.classList.add("vn-me"); bx.removeAttribute("data-ep-next"); }
      const box = document.getElementById("epi-input"), out = document.getElementById("epi-input-text");
      const list = document.getElementById("epi-choices");
      if (list) list.hidden = true;
      const label = fillText(c.label), sent = c.sent ? fillText(c.sent) : null;
      const finish = () => {
        ep.log.push(sent ? { who: "p", text: c.sent, typed: c.label } : { who: "p", text: c.label });
        ep.idx++;
        ep.queue = (c.reply || []).slice();
        if (c.set) { const [k, v] = c.set.split("="); ep.flags = ep.flags || {}; ep.flags[k] = v; }
        epSkipAuto(ep);
        setTimeout(go, 240);
      };
      const typeOut = (text, ms, then) => {
        let i = 0;
        const tm = setInterval(() => {
          i += 1; out.textContent = text.slice(0, i);
          if (text[i - 1] && text[i - 1].trim()) SFX.tick();
          if (i >= text.length) { clearInterval(tm); then(); }
        }, ms);
      };
      if (!out) { finish(); return; }
      typeOut(label, 30, () => {
        if (!sent) { finish(); return; }
        setTimeout(() => {
          let k = label.length;
          const del = setInterval(() => {
            k -= 1; out.textContent = label.slice(0, Math.max(0, k)); SFX.tick();
            if (k <= 0) {
              clearInterval(del);
              if (box) box.classList.add("wren");
              typeOut(sent, 15, finish);
            }
          }, 22);
        }, 700);
      });
    }));
    document.querySelectorAll("[data-ep-read]").forEach(b => b.addEventListener("click", () => {
      ep.read = ep.read || [];
      ep.read.push(+b.dataset.epRead);
      if (ep.page === pages.length - 1) ep.done = true;
      game.refresh();
    }));
    const pb = document.querySelector("[data-ep-page]");
    if (pb) pb.addEventListener("click", () => {
      ep.page++; ep.idx = 0; ep.log = []; ep.read = []; ep.queue = [];
      epSkipAuto(ep);
      const p2 = pages[ep.page];
      if (ep.page === pages.length - 1 && p2 && p2.kind === "doc") ep.done = true;
      window.scrollTo(0, 0);
      go();
    });
    document.querySelectorAll("[data-restart]").forEach(btn => btn.addEventListener("click", () => {
      State.reset();
      location.hash = "#/signup";
      game.refresh();
    }));
  },

  ending() {
    document.querySelectorAll("[data-ep-start]").forEach(a => a.addEventListener("click", () => {
      const set = a.dataset.epStart;
      const ep = State.state.epilogue;
      // 같은 결말의 진행이 남아 있으면 이어서, 아니면(또는 '처음부터') 새로 시작한다
      if (a.hasAttribute("data-ep-fresh") || !ep || ep.set !== set || ep.done) epBegin(set);
    }));
    document.querySelectorAll("[data-to-records]").forEach(btn => btn.addEventListener("click", () => { if (window.Title) Title.show("records"); }));
    document.querySelectorAll("[data-restart]").forEach(btn => {
      btn.addEventListener("click", () => {
        State.reset();
        location.hash = "#/signup";
        game.refresh();
      });
    });
  }
};
