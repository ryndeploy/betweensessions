/* ==========================================================
   strings/homework-ko.js : 과제 30종과 회차별 후보 (12-26, 룡)
   - forms-ko.js(15종) 뒤에 15종을 더해 30종이 된다.
   - after: null 인 양식은 회차에 묶이지 않고, 아래 POOLS 후보에서 판마다 하나가 골라진다.
   - 고정 양식(다음 상담에서 상담사가 언급하는 것)은 forms-ko.js 의 after 그대로 늘 배정된다.
   - 상담사가 상담 마지막에 과제를 말하는 줄(give)을 각 회차 끝 노드에 넣는다. 그 줄이 올라올 때 양식이 도착한다.
   - 이야기 설정(누가, 언제, 무슨 일)을 새로 만들지 않는다. 평범한 상담 과제만 둔다.
   ========================================================== */
(function () {
  "use strict";
  const F = window.FORMS = window.FORMS || [];
  const scale = ["0~2", "3~4", "5~6", "7~8", "9~10"];

  F.push(
    /* ---------- Claire : 감정과 행동 ---------- */
    {
      id: "gratitude", counselor: "claire", after: null, minutes: 5, editable: true,
      title: "감사 일기",
      desc: "오늘 고마웠던 일을 세 가지 적어 보세요. 아주 작은 것이어도 괜찮아요. 따뜻한 물, 조용한 오후 같은 것도요.",
      questions: [
        { id: "g1", q: "고마웠던 일 하나", type: "text" },
        { id: "g2", q: "고마웠던 일 둘", type: "text" },
        { id: "g3", q: "고마웠던 일 셋", type: "text" },
        { id: "hard", q: "세 가지를 찾는 일은 어땠나요?", type: "choice", options: ["쉬웠다", "조금 걸렸다", "어려웠다", "하나도 찾지 못했다"] }
      ]
    },
    {
      id: "grounding", counselor: "claire", after: null, minutes: 6, editable: true,
      title: "그라운딩 연습 기록",
      desc: "마음이 붕 뜨거나 내가 나 같지 않을 때, 5-4-3-2-1을 해 보고 적어 주세요. 보이는 것 다섯, 만져지는 것 넷, 들리는 것 셋, 냄새 둘, 맛 하나.",
      questions: [
        { id: "see", q: "보인 것 다섯 가지", type: "text" },
        { id: "hear", q: "들린 소리 세 가지", type: "text" },
        { id: "before", q: "하기 전 불안 (0~10)", type: "choice", options: scale },
        { id: "after", q: "한 뒤 불안 (0~10)", type: "choice", options: scale }
      ]
    },
    {
      id: "worrytime", counselor: "claire", after: null, minutes: 6, editable: true,
      title: "걱정 시간 기록",
      desc: "하루에 15분, 걱정해도 되는 시간을 정해 두는 연습이에요. 그 시간 밖에서 떠오른 걱정은 적어 두었다가 걱정 시간에 꺼내 보세요.",
      questions: [
        { id: "when", q: "정한 걱정 시간", type: "choice", options: ["아침", "점심 무렵", "저녁", "잠들기 전", "정하지 못했다"] },
        { id: "list", q: "미뤄 둔 걱정들", type: "text" },
        { id: "left", q: "걱정 시간에 다시 보니 아직 무거운 것", type: "text" },
        { id: "kept", q: "걱정을 미루는 것이 가능했나요?", type: "choice", options: ["대체로 가능", "반쯤", "거의 불가능"] }
      ]
    },
    {
      id: "selfletter", counselor: "claire", after: null, minutes: 10, editable: true,
      title: "나에게 쓰는 편지",
      desc: "힘든 일을 겪고 있는 친구에게 쓰듯이, 지금의 나에게 짧은 편지를 써 보세요. 고쳐 쓰지 않아도 괜찮아요.",
      questions: [
        { id: "open", q: "편지의 첫 문장", type: "text" },
        { id: "body", q: "지금의 나에게 해 주고 싶은 말", type: "text" },
        { id: "feel", q: "쓰고 난 뒤의 마음", type: "choice", options: ["조금 가벼워짐", "그대로", "더 무거워짐", "잘 모르겠음"] }
      ]
    },
    {
      id: "pleasant", counselor: "claire", after: null, minutes: 6, editable: true,
      title: "즐거운 활동 목록",
      desc: "예전에 즐거웠던 일, 지금 해 볼 수 있을 것 같은 일을 적어 보세요. 이번 주에 하나만 골라 해 보는 거예요.",
      questions: [
        { id: "past", q: "예전에 즐거웠던 일", type: "text" },
        { id: "now", q: "지금 10분 안에 해 볼 수 있는 일", type: "text" },
        { id: "pick", q: "이번 주에 해 볼 하나", type: "text" },
        { id: "done", q: "해 보셨나요?", type: "choice", options: ["했다", "하려다 못 했다", "아직"] }
      ]
    },

    /* ---------- Daniel : 생활 기록 ---------- */
    {
      id: "caffeine", counselor: "daniel", after: null, minutes: 5, editable: false,
      title: "카페인·화면 시간 기록",
      desc: "카페인을 마신 시각과 잠들기 전 화면을 본 시간을 적으십시오. 대략이 아니라 확인한 대로 적으십시오. 제출 후에는 수정할 수 없습니다.",
      questions: [
        { id: "cups", q: "오늘 마신 카페인 음료 잔 수", type: "choice", options: ["0잔", "1잔", "2잔", "3잔 이상", "모름"] },
        { id: "last", q: "마지막으로 마신 시각", type: "text" },
        { id: "screen", q: "잠들기 전 화면을 본 시간", type: "choice", options: ["30분 미만", "30분~1시간", "1~2시간", "2시간 이상", "모름"] }
      ]
    },
    {
      id: "meals", counselor: "daniel", after: null, minutes: 5, editable: false,
      title: "식사 시각 기록",
      desc: "오늘 먹은 끼니의 시각과 내용을 적으십시오. 거른 끼니는 '거름'이라고 적으십시오. 제출 후에는 수정할 수 없습니다.",
      questions: [
        { id: "breakfast", q: "아침 (시각 / 내용)", type: "text" },
        { id: "lunch", q: "점심 (시각 / 내용)", type: "text" },
        { id: "dinner", q: "저녁 (시각 / 내용)", type: "text" },
        { id: "hunger", q: "배고픔을 느낀 횟수", type: "choice", options: ["0번", "1번", "2번", "3번 이상", "모름"] }
      ]
    },
    {
      id: "outing", counselor: "daniel", after: null, minutes: 5, editable: false,
      title: "외출 기록",
      desc: "이번 주에 집 밖으로 나간 기록을 적으십시오. 현관 앞까지만 나간 것도 외출입니다. 제출 후에는 수정할 수 없습니다.",
      questions: [
        { id: "count", q: "이번 주 외출 횟수", type: "choice", options: ["0번", "1~2번", "3~4번", "5번 이상", "모름"] },
        { id: "where", q: "다녀온 곳", type: "text" },
        { id: "long", q: "가장 길게 밖에 있었던 시간", type: "choice", options: ["10분 미만", "10~30분", "30분~1시간", "1시간 이상", "모름"] }
      ]
    },
    {
      id: "weekplan", counselor: "daniel", after: null, minutes: 8, editable: false,
      title: "일주일 생활표",
      desc: "다음 일주일의 기상 시각과 하루에 할 일 하나를 미리 적으십시오. 지키지 못해도 됩니다. 계획과 실제를 비교하는 것이 목적입니다. 제출 후에는 수정할 수 없습니다.",
      questions: [
        { id: "wake", q: "매일 일어날 시각", type: "choice", options: ["오전 7시", "오전 8시", "오전 9시", "오전 10시 이후"] },
        { id: "task", q: "하루에 하나씩 할 일 (예: 장보기, 빨래)", type: "text" },
        { id: "hard", q: "가장 지키기 어려울 것 같은 요일과 이유", type: "text" }
      ]
    },

    /* ---------- Emily : 기억과 순서 ---------- */
    {
      id: "hourly", counselor: "emily", after: null, minutes: 8, editable: false,
      title: "하루 시간대별 기록",
      desc: "오늘 하루를 세 시간 단위로 나눠 적어 주세요. 확실한 칸과 짐작한 칸을 구분해 주세요. 제출 후에는 수정할 수 없습니다.",
      questions: [
        { id: "am", q: "오전 (7시~12시)", type: "text" },
        { id: "pm", q: "오후 (12시~18시)", type: "text" },
        { id: "ev", q: "저녁 (18시~24시)", type: "text" },
        { id: "sure", q: "확실하다고 느끼는 칸의 수", type: "choice", options: ["세 칸 모두", "두 칸", "한 칸", "없음"] }
      ]
    },
    {
      id: "objectmem", counselor: "emily", after: null, minutes: 6, editable: false,
      title: "물건과 기억 잇기",
      desc: "집 안의 평범한 물건 하나를 골라, 그 물건과 이어진 기억을 적어 주세요. 기억이 없으면 없다고 적어 주세요. 제출 후에는 수정할 수 없습니다.",
      questions: [
        { id: "thing", q: "고른 물건", type: "text" },
        { id: "memory", q: "그 물건과 이어진 기억", type: "text" },
        { id: "clear", q: "그 기억은 얼마나 선명한가요?", type: "choice", options: ["선명함", "보통", "흐림", "기억 없음"] }
      ]
    },
    {
      id: "photodesc", counselor: "emily", after: null, minutes: 6, editable: false,
      title: "사진 묘사하기",
      desc: "가지고 있는 사진 한 장을 골라, 보이는 것만 적어 주세요. 해석은 빼고 보이는 것만입니다. 제출 후에는 수정할 수 없습니다.",
      questions: [
        { id: "what", q: "사진에 보이는 것", type: "text" },
        { id: "when", q: "언제 찍은 사진인지 아시나요?", type: "choice", options: ["안다", "대략 안다", "모른다"] },
        { id: "outside", q: "사진 밖에서 기억나는 것 (찍기 직전이나 직후)", type: "text" }
      ]
    },
    {
      id: "smellmem", counselor: "emily", after: null, minutes: 6, editable: false,
      title: "냄새·소리 기억",
      desc: "오늘 맡은 냄새나 들은 소리 가운데 하나가 다른 기억을 불러왔다면 적어 주세요. 없었다면 '없음'도 응답입니다. 제출 후에는 수정할 수 없습니다.",
      questions: [
        { id: "cue", q: "냄새나 소리", type: "text" },
        { id: "recall", q: "떠오른 기억", type: "text" },
        { id: "body", q: "그때 몸의 반응", type: "choice", options: ["없음", "편안해짐", "긴장됨", "어지러움", "모름"] }
      ]
    },

    /* ---------- Adrian : 마음에 남은 것 ---------- */
    {
      id: "places", counselor: "adrian", after: null, minutes: 8, editable: true,
      title: "의미 있는 장소 목록",
      desc: "{player} 님에게 의미 있는 장소를 떠오르는 대로 적어 주십시오. 지금은 갈 수 없는 곳이어도 괜찮습니다.",
      questions: [
        { id: "p1", q: "편안했던 장소", type: "text" },
        { id: "p2", q: "자주 가던 장소", type: "text" },
        { id: "p3", q: "가고 싶지 않은 장소가 있다면", type: "text" },
        { id: "now", q: "그중 지금 가 볼 수 있는 곳이 있습니까?", type: "choice", options: ["있다", "없다", "모르겠다"] }
      ]
    },
    {
      id: "unsent", counselor: "adrian", after: null, minutes: 10, editable: true,
      title: "보내지 않는 편지",
      desc: "누군가에게 하지 못한 말을 편지로 적어 주십시오. 보내지 않는 편지입니다. 받는 사람의 이름은 적지 않으셔도 됩니다.",
      questions: [
        { id: "to", q: "누구에게 (적지 않아도 됩니다)", type: "text" },
        { id: "body", q: "하지 못한 말", type: "text" },
        { id: "end", q: "편지를 맺는 한 문장", type: "text" }
      ]
    }
  );

  /* ---------- 회차별 후보 : [상담사][회차(0부터)] ---------- */
  const POOLS = {
    claire: { 3: ["safety", "gratitude", "grounding"], 5: ["selfletter", "pleasant", "worrytime"] },
    daniel: { 3: ["phonecheck", "caffeine", "meals"], 4: ["outing", "weekplan"] },
    emily:  { 2: ["hourly", "objectmem"], 3: ["photodesc", "smellmem"] },
    adrian: { 1: ["places", "unsent"], 3: ["places", "unsent"] }
  };
  // 답변에 따라 먼저 고르는 양식 (그 상담사 플래그가 있으면)
  const PREFER = {
    "claire:3": [["safety_unsure", "safety"], ["rumination", "grounding"]],
    "claire:5": [["rumination", "worrytime"], ["anhedonia", "pleasant"]],
    "daniel:3": [["lost_hours", "phonecheck"]],
    "daniel:4": [["time_loss", "weekplan"]]
  };
  window.HOMEWORK_POOLS = POOLS;
  window.HOMEWORK_PICK = function (counselor, idx, s) {
    const pool = (POOLS[counselor] || {})[idx];
    if (!pool || !pool.length) return null;
    const left = pool.filter(id => !(s.forms && s.forms[id]));
    if (!left.length) return null;
    const has = f => !!(s.flags && (s.flags[counselor + ":" + f] || s.flags[f]));
    for (const [flag, id] of (PREFER[counselor + ":" + idx] || [])) if (has(flag) && left.indexOf(id) >= 0) return id;
    let h = (s.seed || 0) * 31 + idx * 7;
    for (const ch of counselor) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
    return left[h % left.length];
  };

  /* ---------- 상담사가 과제를 말하는 줄 : 과제가 있는 회차의 끝 노드에 넣는다 ---------- */
  const SAY = {
    claire: "과제는 '{hw}' 양식으로 보내 드렸어요ㅎㅎ 편하실 때 적어 주세요.",
    daniel: "과제는 '{hw}' 양식으로 보냈습니다. 확인할 수 있는 것만 적어 주십시오.",
    emily: "'{hw}' 양식을 보내 드렸습니다. 모르는 칸은 '모름'으로 두셔도 됩니다.",
    adrian: "'{hw}' 양식을 보내 드렸습니다. 편한 만큼만 적어 주십시오."
  };
  const D = window.DIALOGUE && window.DIALOGUE.ko;
  if (!D) return;
  Object.keys(SAY).forEach(c => {
    (D[c].sessions || []).forEach((ses, idx) => {
      const fixed = F.some(f => f.counselor === c && f.after === idx);
      const pool = (POOLS[c] || {})[idx];
      if (!fixed && !(pool && pool.length)) return;
      Object.keys(ses.nodes || {}).forEach(id => {
        const n = ses.nodes[id];
        if (!n.end) return;
        n.lines = n.lines || [];
        const at = Math.max(0, n.lines.length - 1);
        n.lines.splice(at, 0, { text: SAY[c], give: true });
      });
    });
  });
})();
