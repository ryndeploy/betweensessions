/* ==========================================================
   story.js : 이야기 진행에 묶인 이상 현상, 인벤토리, 화면 변형, 엔딩
   - 모든 변화는 날짜가 바뀌는 아침(State.registerDayHook)에 일어난다.
   - 조건은 상담 플래그, 의심 단계, 날짜, 이미 들어온 물품에만 묶여 있다. 무작위는 없다.
   - 상태는 State.state 안에 두므로 저장하고 불러오면 그대로 이어진다.
       items        : { [id]: { day, seen, inspected } }  들어온 출처 불명 물품
       anomalyMemos : [id]                               나타난 "쓴 적 없는 메모"
       phase        : "bright" | "cracked"               화면 테마
       ended        : null | "noticed" | "face" | "cover" 엔딩
   ========================================================== */
(function () {
  "use strict";

  const COUNSELORS = ["adrian", "claire", "daniel", "emily"];
  const ITEMS = window.GAME_DATA.items;
  const S = () => State.state;

  // 어느 상담사에게든 한 번이라도 한 이야기인지
  function anyFlag(name) {
    return COUNSELORS.some(c => State.hasFlag(c + ":" + name)) || State.hasFlag("g:" + name);
  }

  function has(id) { return !!(S().items && S().items[id]); }

  // ---------- 출처 불명 물품이 들어오는 조건 (아침에 확인) ----------
  // 사진은 "과거 사진 및 문서 열람"으로 직접 찾는다. (친구 이야기를 꺼낸 뒤)
  const RULES = {
    keychain: s => s.sessionsDone.length >= 1,
    shoes:    s => anyFlag("friend_named") || (anyFlag("memory_gap") && s.day >= 6),
    receipt:  s => State.stage("adrian") >= 3 || anyFlag("last_day_blank") || s.day >= 12,
    notebook: s => (s.wrenCount || 0) >= 1 || (s.phase === "cracked" && State.stage("adrian") >= 5)
  };

  function addItem(id) {
    const s = S();
    if (has(id)) return false;
    s.items[id] = { day: s.day, seen: false, inspected: false };
    s.notifications.push({
      id: "item-" + id, textKey: "notify.itemAdded", timeKey: "notify.now",
      vars: { item: t("item." + id + ".name") }, read: false
    });
    return true;
  }

  // ---------- 아침 훅 ----------
  function onNewDay(s) {
    if (s.ended) return;
    const prev = s.day - 1;

    // 1) 활동 기록의 빈 시간: 운동화가 들어온 뒤의 밤마다 새벽 기록이 하나 생긴다.
    if (has("shoes") && s.items.shoes.day <= prev && s.history[prev]) {
      s.history[prev].push({
        day: prev, minute: 24 * 60 + 133, actionId: "unrecorded",
        minutes: 41 + (prev * 13) % 30, ghost: true
      });
    }

    // 1-1) Emily 상담이 빈 수요일: 그날 Adrian 상담을 받았고 Emily 상담은 없었으면, 다음 날 아침 Emily의 메일이 온다.
    //      첫 번째 메일에는 '시간표 재구성' 양식이 함께 배정된다. 무작위 없음.
    if (State.weekday(prev) === 3) {
      const that = s.sessionsDone.filter(r => r.day === prev);
      const emilyDone = s.sessionsDone.filter(r => r.counselor === "emily").length;
      if (that.some(r => r.counselor === "adrian") && !that.some(r => r.counselor === "emily") && emilyDone < 7) {
        s.emilyMissed = (s.emilyMissed || 0) + 1;
        const n = Math.min(s.emilyMissed, 3);
        const idx = "missed" + n + (n === 3 && s.phase === "cracked" ? "c" : "");
        s.mails = s.mails || [];
        s.mails.push({ id: "mail-emily-" + idx + "-" + prev, counselor: "emily", idx, day: s.day, minute: 7 * 60 + 10, read: false });
        s.notifications.push({ id: "mail-emily-" + prev, textKey: "notify.mail", timeKey: "notify.now",
          vars: { name: window.Names.display("emily") }, read: false });
        if (n === 1) State.assignForm("timeline");
      }
    }

    // 2) 출처 불명 물품
    Object.keys(RULES).forEach(id => { if (RULES[id](s)) addItem(id); });

    // 2-1) Elliot과의 옛 메시지: 조건이 참이 된 대화가 아침에 하나씩 열린다.
    s.oldMessages = s.oldMessages || ["om1"];
    (window.GAME_DATA.oldMessages || []).forEach(m => {
      if (s.oldMessages.indexOf(m.id) < 0 && m.when(s)) {
        s.oldMessages.push(m.id);
        s.notifications.push({ id: "om-" + m.id, textKey: "notify.oldMessage", timeKey: "notify.now", read: false });
      }
    });

    // 3) 쓴 적 없는 메모: 조건이 참이 된 다음 아침에 나타난다.
    window.GAME_DATA.memos.list.filter(m => m.anomaly).forEach(m => {
      if (s.anomalyMemos.indexOf(m.id) < 0 && m.when()) s.anomalyMemos.push(m.id);
    });

    // 4) 화면 변형: 운동화와 (Adrian 의심 4단계 또는 영수증), 혹은 2주째 끝(14일째) 아침
    if (s.phase !== "cracked" &&
        ((has("shoes") && (State.stage("adrian") >= 4 || has("receipt"))) || s.day >= 14)) {
      s.phase = "cracked";
      s.notifications.push({ id: "glitch", textKey: "notify.glitch", timeKey: "notify.now", vars: null, read: false });
    }
    // 화면 변형 메모는 변형이 일어난 그날 아침에 바로 보인다.
    if (s.phase === "cracked" && s.anomalyMemos.indexOf("x4") < 0) s.anomalyMemos.push("x4");

    // 5) 마지막 날 안내
    if (s.day === State.config.LAST_DAY) {
      s.notifications.push({ id: "lastday", textKey: "notify.lastDay", timeKey: "notify.now", vars: null, read: false });
    }
  }

  // ---------- 플레이어 행동 ----------
  // 과거 사진 및 문서 열람: 친구 이야기를 꺼낸 뒤라면 서랍 안쪽에서 사진을 찾는다.
  function browseDocuments() {
    const res = State.perform("documents");
    if (!res.ok) return res;
    let key = "story.docsNothing";
    if (!has("photo") && anyFlag("friend_mentioned")) {
      addItem("photo");
      key = "story.docsPhoto";
    } else if (has("photo")) {
      key = "story.docsAgain";
    }
    State.touch();
    return { ok: true, key };
  }

  // 물품 간단 확인: 들어온 물품을 모두 "확인함"으로 바꾼다.
  function glance() {
    const res = State.perform("glance");
    if (!res.ok) return res;
    Object.keys(S().items).forEach(id => { S().items[id].seen = true; });
    State.touch();
    return { ok: true };
  }

  // 물품 상세 조사 (3분)
  function inspect(id) {
    const def = ITEMS.find(i => i.id === id);
    if (!def) return { ok: false };
    if (def.kind === "unknown" && !has(id)) return { ok: false };
    const res = State.perform("inspect");
    if (!res.ok) return res;
    if (def.kind === "unknown") { S().items[id].seen = true; S().items[id].inspected = true; }
    State.touch();
    return { ok: true };
  }

  // 인벤토리에 보이는 물품 목록 (내 물건 + 들어온 출처 불명 물품, 들어온 순서)
  function visibleItems() {
    const own = ITEMS.filter(i => i.kind === "own").map(i => ({ id: i.id, kind: "own" }));
    const unknown = ITEMS.filter(i => i.kind === "unknown" && has(i.id))
      .map(i => Object.assign({ id: i.id, kind: "unknown" }, S().items[i.id]))
      .sort((a, b) => a.day - b.day);
    return own.concat(unknown);
  }

  function inspectedCount() {
    return ITEMS.filter(i => i.kind === "unknown" && has(i.id) && S().items[i.id].inspected).length;
  }

  // 보조 패널 상태 문구
  function statusKey() {
    if (S().phase === "cracked") return "aside.statusBroken";
    if (Object.keys(S().items).length) return "aside.statusCheck";
    return "aside.statusValue";
  }

  // ---------- 엔딩 ----------
  // 우선순위: Adrian이 알아봄 > 기억을 마주함 > 덮어 둠
  function endingFor() {
    const st = id => State.stage(id);
    if (st("adrian") >= 5) return "noticed";
    // 동료 상담사들의 기록이 Adrian에게 모인다: Adrian 의심 4단계 + 다른 상담사 둘 이상이 깊이 들어갔을 때
    const peers = [st("daniel") >= 5, st("emily") >= 5, st("claire") >= 3].filter(Boolean).length;
    if (st("adrian") >= 4 && peers >= 2) return "noticed";
    const allUnknown = ITEMS.filter(i => i.kind === "unknown" && !i.extra);
    if (allUnknown.every(i => has(i.id) && S().items[i.id].inspected) && !anyFlag("stop_recall")) return "face";
    return "cover";
  }

  State.registerDayHook(onNewDay);

  window.Story = {
    anyFlag, has, browseDocuments, glance, inspect, visibleItems,
    inspectedCount, statusKey, endingFor,
    unknownTotal: ITEMS.filter(i => i.kind === "unknown").length
  };
})();
