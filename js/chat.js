/* ==========================================================
   chat.js : 상담 대화 엔진
   - 대사 데이터(DIALOGUE)를 읽어 한 줄씩 보여 주고, 선택지를 받아 다음 노드로 진행한다.
   - 진행 상태는 전부 State.state.active 에 있어서, 저장하고 불러오면 이어서 진행된다.
   - 스토리 플래그와 상담사별 의심 단계(stage)를 여기서만 바꾼다.
   - 화면(sessions-view.js)은 Chat.onUpdate 로 변화를 받아 다시 그리기만 한다.
   ========================================================== */
(function () {
  "use strict";

  const LOCALE = "ko";
  const COUNSELORS = ["adrian", "claire", "daniel", "emily"];

  const Chat = {
    speed: 1,                 // 대사 지연 배율. 테스트에서는 0
    counselors: COUNSELORS,
    lastEnded: null,          // 방금 끝난 상담 기록의 id (화면 안내용)
    typing: false
  };

  let timer = null;
  const listeners = [];

  function S() { return State.state; }
  function active() { return S().active; }
  function notify() { listeners.forEach(fn => fn()); }
  Chat.onUpdate = fn => { listeners.push(fn); };
  Chat.isTyping = () => Chat.typing;
  Chat.END_DELAY = 2000;   // 마지막 대사 뒤 상담이 끊기기까지 (ms)
  // 과제(작성 양식) 배정: 그 회차에 고정된 양식 + 후보 가운데 하나 (strings/homework-ko.js, 12-26)
  // 상담사가 과제를 말하는 줄(give)에서 바로 배정되고, 그 줄을 지나지 않았으면 상담이 끝날 때 배정된다.
  Chat.homeworkFor = function (counselor, idx) {
    const s = S();
    const fixed = (window.FORMS || []).filter(f => f.counselor === counselor && f.after === idx).map(f => f.id);
    const pick = window.HOMEWORK_PICK ? window.HOMEWORK_PICK(counselor, idx, s) : null;
    return pick ? fixed.concat([pick]) : fixed;
  };
  // 과제 답 인용: 이 상담사가 준 과제 가운데 제출했고 아직 꺼내지 않은 것, 가장 최근 것 하나의 첫 글 답
  Chat.quoteFor = function (counselor) {
    const s = S();
    s.quotedForms = s.quotedForms || [];
    const cand = (window.FORMS || []).filter(f => f.counselor === counselor && s.forms && s.forms[f.id] && s.forms[f.id].answers
      && s.quotedForms.indexOf(f.id) < 0 && !f.score);
    cand.sort((x, y) => (s.forms[y.id].submittedDay || 0) - (s.forms[x.id].submittedDay || 0) || (s.forms[y.id].submittedMinute || 0) - (s.forms[x.id].submittedMinute || 0));
    for (const f of cand) {
      const q = f.questions.find(q => q.type === "text" && String(s.forms[f.id].answers[q.id] || "").trim());
      if (!q) continue;
      let ans = String(s.forms[f.id].answers[q.id]).trim().replace(/\s+/g, " ");
      if (ans.length > 40) ans = ans.slice(0, 40) + "…";
      s.quotedForms.push(f.id);
      return t("quote." + counselor).replace("{title}", f.title).replace("{q}", ans);
    }
    return null;
  };
  Chat.giveHomework = function (counselor, idx) {
    const s = S();
    s.homeworkGiven = s.homeworkGiven || {};
    const key = counselor + ":" + idx;
    if (!s.homeworkGiven[key]) s.homeworkGiven[key] = Chat.homeworkFor(counselor, idx);
    s.homeworkGiven[key].forEach(id => State.assignForm(id));
    return s.homeworkGiven[key];
  };
  // 채팅이 길수록 입력 중 표시가 길고 게임 시간도 더 흐른다 (12-26, 룡)
  Chat.typeMs = len => Math.min(11000, 1300 + len * 62);
  Chat.lineMinutes = len => Math.max(1, Math.ceil(len / 45));

  // ---------- 플래그 이름 ----------
  // 대본의 플래그는 상담사별로 따로 저장된다. (상담사가 직접 들은 이야기만 알도록)
  // 모든 상담사가 공유해야 하는 단서는 "g:" 접두사를 붙인다.
  function fk(who, name) { return name.indexOf("g:") === 0 ? name : who + ":" + name; }
  function setF(who, name) { State.setFlag(fk(who, name)); }

  // ---------- 조건 평가 ----------
  function check(cond, who) {
    if (!cond) return true;
    if (cond.replay) return !!(window.Meta && Meta.seenAny());   // 결말을 본 적 있는 브라우저 (2회차)
    if (typeof cond.survey === "string") {               // 설문 답 조건: { survey:"sleep", lte:2 } / { gte:4 }
      const a = State.latestSurvey();
      const v = a && a[cond.survey];
      if (typeof v !== "number") return false;
      if (typeof cond.lte === "number" && v > cond.lte) return false;
      if (typeof cond.gte === "number" && v < cond.gte) return false;
      return true;
    }
    if (cond.noSurvey) return !State.latestSurvey();
    if (typeof cond.met === "boolean") {                 // 이 상담사를 전에 만난 적이 있는지 (12-25)
      const met = S().sessionsDone.some(r => r.counselor === who);
      return met === cond.met;
    }
    if (cond.reasonAny || cond.reasonNone) {              // 상담 신청서에서 고른 이유
      const acc = State.state.account;
      const picked = (acc && acc.reasons) || [];
      if (cond.reasonAny && !cond.reasonAny.some(r => picked.indexOf(r) >= 0)) return false;
      if (cond.reasonNone && cond.reasonNone.some(r => picked.indexOf(r) >= 0)) return false;
      return true;
    }
    if (typeof cond.item === "string") return !!(S().items && S().items[cond.item]);          // 출처 불명 물품이 들어왔는지
    if (typeof cond.noItem === "string") return !(S().items && S().items[cond.noItem]);
    if (typeof cond.inspected === "string") return !!(S().items && S().items[cond.inspected] && S().items[cond.inspected].inspected);
    if (typeof cond.phase === "string") return S().phase === cond.phase;
    if (typeof cond.anyFlag === "string") return !!(window.Story && window.Story.anyFlag(cond.anyFlag));
    if (typeof cond.om === "string") return (S().oldMessages || []).indexOf(cond.om) >= 0;          // 옛 메시지 대화가 열렸는지
    if (typeof cond.omRead === "string") return (S().oldMessagesSeen || []).indexOf(cond.omRead) >= 0; // 그 대화를 읽었는지
    if (typeof cond.form === "string") return State.formSubmitted(cond.form);           // 그 양식을 제출했는지
    if (typeof cond.noForm === "string") return !State.formSubmitted(cond.noForm);
    if (typeof cond.did === "string") return State.didAction(cond.did);
    if (typeof cond.didNot === "string") return !State.didAction(cond.didNot);
    if (typeof cond.flag === "string") return State.hasFlag(fk(who, cond.flag));
    if (typeof cond.not === "string") return !State.hasFlag(fk(who, cond.not));
    if (typeof cond.stageMin === "number") return State.stage(who) >= cond.stageMin;
    if (typeof cond.stageMax === "number") return State.stage(who) <= cond.stageMax;
    if (cond.all) return cond.all.every(c => check(c, who));
    if (cond.or) return cond.or.some(c => check(c, who));
    return true;
  }

  // ---------- 대본 찾기 ----------
  // 그 상담사의 마지막 근무일(3주째)에는 언제나 마지막 회차를 쓴다.
  // 그 전에는 만난 횟수대로 진행하되, 마지막 회차는 남겨 둔다.
  function sessionIndexFor(counselor) {
    const d = window.DIALOGUE[LOCALE];
    const n = (d[counselor] && d[counselor].sessions.length) || 0;
    const done = S().sessionsDone.filter(r => r.counselor === counselor).length;
    if (n && State.lastWorkDay && S().day === State.lastWorkDay(counselor)) return n - 1;
    return Math.min(done, Math.max(0, n - 2));
  }
  // 상담사마다 마지막 근무일 전 상담은 다섯 번뿐이라, 다섯 번째 만남(5회차)에서는 6회차가 같은 상담 안에서 이어진다.
  // 그래야 6회차 대본이 빠지지 않는다. (12-25)
  function chainFor(counselor, idx) {
    const d = window.DIALOGUE[LOCALE];
    const n = (d[counselor] && d[counselor].sessions.length) || 0;
    return n >= 3 && idx === n - 3 ? n - 2 : null;
  }

  function scriptFor(counselor, index) {
    const d = window.DIALOGUE[LOCALE];
    const list = d[counselor] && d[counselor].sessions;
    return (list && list[index]) || d.fallback;
  }

  function currentNode(a) {
    if (a.nodeId && a.nodeId.indexOf("__") === 0) {
      if (a.pre && a.pre.nodes && a.pre.nodes[a.nodeId]) return a.pre.nodes[a.nodeId];   // 상담 시작 전 노드 (between.js)
      return a.closing && a.closing.nodes ? a.closing.nodes[a.nodeId] : null;
    }
    const script = scriptFor(a.counselor, a.sessionIndex);
    return script.nodes[a.nodeId];
  }

  // ---------- 마무리: 다음 예약 묻기 (상담사마다 말투가 다르다) ----------
  function closingOk(a) {
    const C = window.CLOSING && window.CLOSING[a.counselor];
    if (!C) return false;
    const s = S();
    if (s.day >= State.lastWorkDay(a.counselor)) return false;
    if (s.appointments.some(x => !x.done && x.counselorId === a.counselor && x.id !== a.apptId)) return false;
    return !!State.nextSlot(a.counselor, true);
  }
  function buildClosing(a) {
    const C = window.CLOSING[a.counselor];
    return {
      nodes: {
        __ask: { lines: C.ask.slice(), choices: [{ text: C.optYes, next: "__yes" }, { text: C.optNo, next: "__no" }] },
        __yes: { lines: C.yes.slice() },
        __no: { lines: C.no.slice() }
      }
    };
  }
  function slotText(sl) {
    const d = S().day;
    const day = sl.day === d ? t("sess.today") : sl.day === d + 1 ? t("sess.tomorrow") : State.dayLabel(sl.day);
    return day + " " + State.fmtTime(sl.start);
  }

  function visibleLines(a, node) {
    return (node.lines || [])
      .map(l => (typeof l === "string" ? { text: l } : l))
      .filter(l => check(l.cond, a.counselor));
  }

  Chat.visibleChoices = function () {
    const a = active();
    if (!a || !a.waiting) return [];
    const node = currentNode(a);
    return (node.choices || []).filter(c => check(c.cond, a.counselor));
  };

  // ---------- 시작 ----------
  Chat.EARLY_ENTRY = 5;
  Chat.canStart = function (apptId) {
    const ap = S().appointments.find(x => x.id === apptId);
    if (!ap || ap.done || S().active) return { ok: false };
    if (ap.day !== S().day) return { ok: false, reason: "day" };
    // 상담실은 예약 5분 전부터 입장할 수 있다
    if (S().minutes < ap.start - Chat.EARLY_ENTRY) return { ok: false, reason: "early", wait: ap.start - Chat.EARLY_ENTRY - S().minutes };
    if (S().minutes < ap.start) return { ok: true, early: ap.start - S().minutes };
    if (S().minutes > ap.start + State.LATE_LIMIT + (ap.lateExtra || 0)) return { ok: false, reason: "missed" };   // 비톡으로 늦는다고 알리면 30분 더 (12-30)
    const late = S().minutes - ap.start;
    return late >= 10 ? { ok: true, late } : { ok: true };
  };

  Chat.start = function (apptId) {
    const can = Chat.canStart(apptId);
    if (!can.ok) return false;
    const ap = S().appointments.find(x => x.id === apptId);
    // 미리 입장했다면 예약 시각까지 상담실에서 기다린다
    const early = can.early || 0;
    if (early) S().minutes = ap.start;
    const idx = sessionIndexFor(ap.counselorId);
    const script = scriptFor(ap.counselorId, idx);
    // 평소보다 늦은 시각의 상담: 지난 상담들보다 한 시간 넘게 늦게 시작하면 표시해 둔다 (대사·메일 조건)
    const prevStarts = S().sessionsDone.filter(r => r.counselor === ap.counselorId).map(r => r.start);
    if (prevStarts.length && S().minutes >= Math.max.apply(null, prevStarts) + 60) setF(ap.counselorId, "late_start_" + idx);
    S().active = {
      counselor: ap.counselorId, apptId, sessionIndex: idx, chainTo: chainFor(ap.counselorId, idx),
      nodeId: script.start, lineIdx: 0, entered: false, waiting: false,
      startMinute: S().minutes,
      transcript: (early ? [{ who: "sys", key: "chat.waitedEarly", vars: { n: early } }] : [])
        .concat([{ who: "sys", key: can.late ? "chat.startedLate" : "chat.started", vars: can.late ? { n: can.late } : undefined }])
        .concat(can.late ? [{ who: "c", text: t("late." + ap.counselorId) }] : [])
    };
    // 지난 연락에 대한 한마디, 찾은 어긋남을 꺼낼 기회 (between.js)
    const pre = window.Between ? window.Between.preFor(ap.counselorId, script.start) : null;
    if (pre) S().active.pre = pre;
    let first = pre ? "__pre" : script.start;
    S().seenSessions = S().seenSessions || [];   // 본 상담 회차 (기록 화면, 12-30)
    if (S().seenSessions.indexOf(ap.counselorId + ":" + idx) < 0) S().seenSessions.push(ap.counselorId + ":" + idx);
    // 제출한 과제에서 내가 쓴 문장 하나를 상담사가 첫마디로 꺼낸다 (12-30)
    const quote = Chat.quoteFor(ap.counselorId);
    if (quote) {
      S().active.pre = S().active.pre || { nodes: {} };
      S().active.pre.nodes.__quote = { lines: [quote], next: first };
      first = "__quote";
    }
    Chat.lastEnded = null;
    State.touch();
    enter(first);
    return true;
  };

  // ---------- 노드 진행 ----------
  function enter(nodeId) {
    const a = active();
    if (!a) return;
    a.nodeId = nodeId;
    a.lineIdx = 0;
    a.waiting = false;
    if (nodeId === "__yes" && a.closing && !a.closing.booked) {
      a.closing.booked = true;
      const sl = State.bookNext(a.counselor, true);
      const C = window.CLOSING[a.counselor];
      a.closing.nodes.__yes.lines = sl ? C.yes.map(x => x.replace("{when}", slotText(sl))) : C.no.slice();
    }
    const node = currentNode(a);
    if (!node) { finish(); return; }

    if (!a.entered) {
      (node.set || []).forEach(f => setF(a.counselor, f));
      if (node.stage) State.setStage(a.counselor, node.stage);
      a.entered = true;
    }
    State.touch();

    if (node.branch) {                       // 조건 분기: 읽는 즉시 다음 노드로
      const hit = node.branch.find(b => check(b.cond, a.counselor));
      a.entered = false;
      enter(hit.next);
      return;
    }
    notify();
    playNext();
  }

  function playNext() {
    const a = active();
    if (!a) return;
    const node = currentNode(a);
    const lines = visibleLines(a, node);

    if (a.lineIdx >= lines.length) { afterLines(a, node); return; }

    const ln = lines[a.lineIdx];
    let text = fillText(ln.text);
    // 과제를 말하는 줄: 이 회차의 과제 이름을 채운다 (배정은 줄이 올라올 때)
    if (ln.give) {
      const ids = Chat.homeworkFor(a.counselor, a.sessionIndex);
      const given = (S().homeworkGiven || {})[a.counselor + ":" + a.sessionIndex] || ids;
      const titles = given.map(id => ((window.FORMS || []).find(f => f.id === id) || {}).title).filter(Boolean);
      text = text.replace("{hw}", titles.join("', '"));
    }
    let delay = typeof ln.pause === "number"
      ? ln.pause
      : Chat.typeMs(text.length) + (a.counselor === "adrian" && State.stage("adrian") >= 2 ? 900 : 0);
    delay *= Chat.speed;

    clearTimeout(timer);
    // 앞 줄을 읽을 틈: 상담사가 바로 다음 줄을 치기 시작하지 않는다
    const gap = (a.lineIdx > 0 ? 1100 : 500) * Chat.speed;
    timer = setTimeout(() => {
    const now = active();
    if (!now) return;
    // 상담사가 입력하기 시작하면 바로 1분이 흐른다 (치는 동안에도 시계가 움직인다)
    if (!now.typingCharged) { State.addMinutes(1); now.typingCharged = true; State.touch(); }
    Chat.typing = true;
    notify();
    // 입력 중 연출: 긴장되는 줄에서는 '입력 중...'이 사라졌다가 다시 뜬다 (12-30). 게임 시간은 더 흐르지 않는다.
    const hesitate = typeof ln.pause === "number" || (now.counselor === "adrian" && State.stage("adrian") >= 2)
      || /\{elliot|엘리엇|친구분|그 아이|그날 밤/.test(ln.text || "");
    let extra = 0;
    if (hesitate && Chat.speed > 0) {
      const key = now.nodeId + "#" + now.lineIdx;
      const times = 1 + (now.lineIdx % 2);
      for (let k = 0; k < times; k++) {
        const off = (0.35 + 0.3 * k) * delay + extra;
        setTimeout(() => { const c = active(); if (c && c.nodeId + "#" + c.lineIdx === key) { Chat.typing = false; notify(); } }, off);
        setTimeout(() => { const c = active(); if (c && c.nodeId + "#" + c.lineIdx === key) { Chat.typing = true; notify(); } }, off + 900 * Chat.speed);
        extra += 900 * Chat.speed;
      }
    }
    timer = setTimeout(() => {
      const cur = active();
      if (!cur) return;
      Chat.typing = false;
      cur.transcript.push({ who: "c", text });
      if (ln.give) Chat.giveHomework(cur.counselor, cur.sessionIndex);
      // 긴 줄일수록 다 치고 나서 시간이 더 흐른다 (치기 시작할 때 1분 + 길이만큼)
      const extra = Chat.lineMinutes(text.length) - 1;
      if (extra > 0) State.addMinutes(extra);
      cur.typingCharged = false;
      cur.lineIdx += 1;
      State.touch();
      notify();
      playNext();
    }, delay + extra);
    }, gap);
  }

  function afterLines(a, node) {
    Chat.typing = false;
    const choices = (node.choices || []).filter(c => check(c.cond, a.counselor));
    if (choices.length) {
      a.waiting = true;
      State.touch();
      notify();
      return;
    }
    if (node.end) { finish(); return; }
    if (node.next) { a.entered = false; enter(node.next); return; }
    finish();
  }

  // ---------- 렌의 흔적: 균열 이후 고른 답이 다른 문장으로 바뀌어 보내진다 ----------
  Chat.overrideFor = function (i) {
    const a = active();
    if (!a || !a.waiting || S().phase !== "cracked") return null;
    const node = currentNode(a);
    const c = Chat.visibleChoices()[i];
    if (!node || !c) return null;
    const k = (node.choices || []).indexOf(c);
    const list = window.WREN_OVERRIDES || [];
    const at = list.findIndex(x =>
      x.c === a.counselor && x.s === a.sessionIndex && x.node === a.nodeId && x.k === k);
    return at >= 0 ? { text: fillText(list[at].to), flag: "wren_" + at } : null;
  };

  // ---------- 선택 ----------
  Chat.choose = function (i) {
    const a = active();
    if (!a || !a.waiting) return;
    const c = Chat.visibleChoices()[i];
    if (!c) return;
    const over = Chat.overrideFor(i);
    a.waiting = false;
    if (over) {
      a.transcript.push({ who: "p", text: over.text, wren: true });
      setF(a.counselor, over.flag);
      S().wrenCount = (S().wrenCount || 0) + 1;
    } else {
      a.transcript.push({ who: "p", text: fillText(c.text) });
    }
    (c.set || []).forEach(f => setF(a.counselor, f));
    if (c.stage) State.setStage(a.counselor, c.stage);
    // 답변도 길수록 시간이 더 흐른다
    State.addMinutes(Chat.lineMinutes((over ? over.text : fillText(c.text)).length));
    a.entered = false;
    State.touch();
    enter(c.next);
  };

  // ---------- 종료와 기록 ----------
  function conflictFor(counselor) {
    if (counselor !== "adrian") return "na";
    const st = State.stage("adrian");
    return st >= 5 ? "confirmed" : st >= 4 ? "unchecked" : st >= 3 ? "unconfirmed" : "na";
  }

  function finish() {
    const a = active();
    if (!a) return;
    clearTimeout(timer);
    Chat.typing = false;
    const node = currentNode(a) || {};
    const s0 = S();
    // 5회차가 끝나면 같은 상담 안에서 6회차로 이어진다. 5회차의 메모·메일·양식은 여기서 먼저 처리한다.
    if (!a.closing && a.chainTo != null && !a.chained) {
      const md0 = (node.memos || []).find(m => check(m.cond, a.counselor));
      a.memos = md0 ? [md0.text] : [];
      deliverAfter(a, a.sessionIndex, "sess-" + (s0.sessionsDone.length + 1) + "-a", s0.minutes);
      a.chained = true;
      a.sessionIndex = a.chainTo;
      s0.seenSessions = s0.seenSessions || [];
      if (s0.seenSessions.indexOf(a.counselor + ":" + a.sessionIndex) < 0) s0.seenSessions.push(a.counselor + ":" + a.sessionIndex);
      a.transcript.push({ who: "sys", key: "chat.continued" });
      a.entered = false;
      State.touch();
      enter(scriptFor(a.counselor, a.sessionIndex).start);
      return;
    }
    if (!a.closing) {
      const md = (node.memos || []).find(m => check(m.cond, a.counselor));
      a.endMemo = (a.memos || []).concat(md ? [md.text] : []).join("\n");
      if (closingOk(a)) {
        a.closing = buildClosing(a);
        a.entered = false;
        enter("__ask");
        return;
      }
      a.closing = { nodes: {}, skipped: true };
    }
    // 마지막 대사가 올라온 뒤 2초 있다가 상담이 끊긴다 (12-26, 룡)
    if (!a.endDelayed) {
      a.endDelayed = true;
      Chat.typing = false;
      notify();
      timer = setTimeout(finish, Chat.END_DELAY);
      return;
    }
    const memoDef = a.endMemo ? { text: a.endMemo } : null;
    const s = S();
    const end = s.minutes;
    const id = "sess-" + (s.sessionsDone.length + 1);

    s.log.push({ day: s.day, minute: a.startMinute, actionId: "session", minutes: Math.max(1, end - a.startMinute) });
    s.sessionsDone.push({
      id, counselor: a.counselor, day: s.day, start: a.startMinute, end,
      transcript: a.transcript, memo: memoDef ? memoDef.text : "",
      conflict: conflictFor(a.counselor)
    });
    const ap = s.appointments.find(x => x.id === a.apptId);
    if (ap) ap.done = true;
    deliverAfter(a, a.sessionIndex, id, end);
    s.active = null;
    Chat.lastEnded = id;
    State.touch();
    notify();
  }

  // 회차가 끝난 뒤: 그 회차에 묶인 작성 양식을 배정하고, 상담 요약 메일을 메일함으로 보낸다
  function deliverAfter(a, idx, id, minute) {
    const s = S();
    Chat.giveHomework(a.counselor, idx);
    const M = window.MAILS && window.MAILS[a.counselor] && window.MAILS[a.counselor][idx];
    if (M && M.subject) {
      s.mails = s.mails || [];
      s.mails.push({ id: "mail-" + id, counselor: a.counselor, idx, day: s.day, minute, read: false });
      s.notifications.push({ id: "mail-" + id, textKey: "notify.mail", timeKey: "notify.now",
        vars: { name: window.Names.display(a.counselor) }, read: false });
    }
  }

  // ---------- 저장 후 불러왔을 때 이어서 진행 ----------
  Chat.resume = function () {
    clearTimeout(timer);
    Chat.typing = false;
    const a = active();
    if (!a) return;
    if (a.waiting) { notify(); return; }
    playNext();
  };

  window.Chat = Chat;
})();
