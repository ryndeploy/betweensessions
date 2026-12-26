/* ==========================================================
   strings/tone-ko.js : 2~7회차 말투 다듬기와 덧붙인 선택지 (12-26, 룡)
   - dialogue-ko*.js 와 dialogue-ko-detail.js 가 모두 읽힌 뒤에 불러온다.
   - 1회차(sessions[0])는 dialogue-ko.js 에서 직접 고쳤으므로 여기서는 건드리지 않는다.

   1) 덧붙인 선택지 (EXTRA)
      원래 선택지는 그대로 두고 맨 뒤에 붙인다. 한 질문에 최대 5개.
      from: 같은 뜻의 원래 선택지 번호(0부터). 그 선택지의 next·set·stage·cond 를 그대로 물려받는다.
      → 이야기 갈래와 엔딩 판정은 바뀌지 않는다. 렌의 흔적(WREN_OVERRIDES)도 원래 번호 그대로다.

   2) 상담사 말투 (TONE)
      '...'과 'ㅎㅎ'를 상담사 성격에 맞게 조금씩 넣는다. 모든 줄에 넣지 않는다.
      - 클레어: '...'과 'ㅎㅎ' 가장 많이 (ㅎㅎ는 2~5회차, 무거운 줄 제외)
      - 에밀리: 가끔 'ㅎㅎ' (2~4회차), '...'
      - 대니얼: '...'만, 드물게
      - 에이드리언: '...'만
      사건·안전·죽음과 닿은 줄, 멈춤(pause)이 걸린 줄에는 'ㅎㅎ'를 넣지 않는다.
   ========================================================== */
(function () {
  "use strict";
  const D = window.DIALOGUE && window.DIALOGUE.ko;
  if (!D) return;

  // ---------- 1) 덧붙인 선택지 ----------
  // [상담사, 회차(0부터), 노드, from, 문장]
  const EXTRA = [
    // Claire
    ["claire", 1, "c1", 0, "그냥... 비슷했어요. 크게 다른 건 없었던 것 같아요ㅎㅎ"],
    ["claire", 1, "c2", 0, "해 질 무렵이요. 창밖이 어두워지면 괜히 마음이 가라앉아요."],
    ["claire", 1, "c2", 1, "사람들 사이에 있을 때가 더 힘들어요... 괜히 신경이 쓰여서요."],
    ["claire", 1, "c3", 1, "음... 크게 바뀌진 않는 것 같아요."],
    ["claire", 1, "c5f", 0, "가끔 생각나요... 2일 정도는 계속 생각났던 것 같기도 하고요."],
    ["claire", 2, "c1", 1, "그랬던 것 같은데... 솔직히 기억이 잘 안 나요."],
    ["claire", 2, "c2", 1, "그런 적은... 없었던 것 같아요."],
    ["claire", 2, "c3", 1, "지나고 나면 잘 모르겠어요... 그냥 멍해져요."],
    ["claire", 3, "c1", 0, "괜찮아요. 오늘은 조금 이야기할 수 있을 것 같아요."],
    ["claire", 3, "c3", 0, "네... 한번 이야기해 볼게요."],
    ["claire", 4, "c1", 2, "잠을 거의 못 잤어요... 창밖만 보다가 아침이 됐어요."],
    ["claire", 4, "c3", 1, "모르겠어요... 아무렇지도 않아서 더 이상해요."],
    ["claire", 5, "c1", 2, "음... 아직 잘 모르겠어요."],
    // Daniel
    ["daniel", 1, "d1", 0, "기록이 맞을 겁니다. 아마도요..."],
    ["daniel", 1, "d2", 1, "그날그날 다릅니다. 딱 정해진 때는 없습니다."],
    ["daniel", 1, "d2x", 0, "먹지 않습니다. 커피는 좀 마십니다."],
    ["daniel", 2, "d1", 1, "아직입니다... 이번 주 안에 해 보겠습니다."],
    ["daniel", 2, "d2", 0, "정리하다가 봤습니다. 언제였는지는... 정확하지 않습니다."],
    ["daniel", 3, "d1", 0, "아마 집에 있었을 겁니다. 특별한 기억은 없습니다."],
    ["daniel", 3, "d2", 1, "그런 적은... 없었던 것 같습니다."],
    ["daniel", 4, "d1", 2, "아직 못 봤습니다. 오늘 확인하겠습니다."],
    ["daniel", 4, "d3", 3, "그건... 다음에 말씀드리겠습니다."],
    ["daniel", 5, "d2", 0, "네, 공유하셔도 됩니다."],
    ["daniel", 6, "r1", 1, "기록이 어딘가 잘못됐을 겁니다..."],
    // Emily
    ["emily", 1, "e1", 0, "있는 것 같아요... 군데군데요."],
    ["emily", 1, "e2b", 1, "그때그때 다르게 느껴져서요... 잘 모르겠습니다."],
    ["emily", 1, "e3p", 0, "말투 같은 건 어렴풋이 기억나요. 얼굴은 안 떠올라요."],
    ["emily", 2, "e1", 1, "그냥 평소 같은 하루였어요. 그 뒤로는... 잘 이어지지 않아요."],
    ["emily", 2, "e2", 0, "한참 뒤에... 집에 있던 순간이요."],
    ["emily", 3, "e2", 1, "음... 달라진 건 잘 모르겠어요."],
    ["emily", 4, "e1", 1, "같이 집에 걸어가던 길이요. 해가 지고 있었던 것 같아요."],
    ["emily", 4, "e3", 1, "지난번이랑 같아요... 기억이 안 나요."],
    ["emily", 5, "e2", 0, "...한 줄만 더 써 볼게요."],
    // Adrian
    ["adrian", 1, "b1", 0, "그럭저럭 지냈습니다. 별일은 없었습니다."],
    ["adrian", 1, "b1n", 0, "그럭저럭 지냈습니다. 별일은 없었습니다."],
    ["adrian", 1, "b2", 1, "새벽에 자주 깹니다... 다시 잠들기가 어렵습니다."],
    ["adrian", 1, "b3", 1, "솔직히 조금 무섭습니다... 그래도 해 보겠습니다."],
    ["adrian", 2, "xl", 1, "창밖을 보고 있을 때입니다. 아무 생각이 나지 않아서요."],
    ["adrian", 3, "yl", 0, "글쎄요... 크게 달라진 건 없는 것 같습니다."],
    ["adrian", 4, "zl", 0, "그냥 집에 있었습니다. 시간이 금방 가더군요."],
    ["adrian", 5, "wl", 1, "...오늘은 그냥 듣고 싶습니다."]
  ];
  EXTRA.forEach(([c, s, id, from, text]) => {
    const ses = D[c] && D[c].sessions[s];
    const n = ses && ses.nodes[id];
    if (!n || !n.choices || !n.choices[from]) { if (window.console) console.warn("[tone] 선택지 없음", c, s, id, from); return; }
    if (n.choices.length >= 5) return;
    n.choices.push(Object.assign({}, n.choices[from], { text }));
  });

  // ---------- 2) 상담사 말투 ----------
  const HEAVY = /안전|해치|죽|자살|위급|109|사건|경찰|10월|27일|밤 11시|숲|피|무너|사라|실종|장례|그 아이|마지막|흙|무섭|두려/;
  const STYLE = {
    claire: { soft: [1, 2, 3, 4], dotsEvery: 1 },
    emily:  { soft: [1, 2, 3], dotsEvery: 2 },
    daniel: { soft: [], dotsEvery: 3 },
    adrian: { soft: [], dotsEvery: 1 }
  };
  // '...'을 붙일 첫마디
  const DOT_OPEN = [
    [/^그렇군요\. /, "그렇군요... "], [/^그러셨군요\. /, "그러셨군요... "], [/^그렇겠군요\. /, "그렇겠군요... "],
    [/^그렇습니까\. /, "그렇습니까... "], [/^음, /, "음... "], [/^알겠습니다\. /, "알겠습니다... "]
  ];
  // 'ㅎㅎ'를 붙일 문장 끝 (줄마다 한 번만)
  const SOFT = [
    [/^(다시 (?:뵙게 되어|만나) 반갑습니다), \{player\} 님\./, "$1, {player} 님ㅎㅎ"],
    [/(이야기해 주셔서 감사합니다)\./, "$1ㅎㅎ"],
    [/(적어 주셔서 고마워요)\./, "$1ㅎㅎ"],
    [/(잘 읽었어요)\./, "$1ㅎㅎ"]
  ];
  Object.keys(STYLE).forEach(c => {
    const st = STYLE[c];
    let dotN = 0;
    (D[c].sessions || []).forEach((ses, si) => {
      if (si === 0 || !ses || !ses.nodes) return;
      Object.keys(ses.nodes).forEach(id => {
        const n = ses.nodes[id];
        if (!n.lines) return;
        n.lines = n.lines.map(ln => {
          const obj = typeof ln === "string" ? null : ln;
          let text = obj ? obj.text : ln;
          if (typeof text !== "string" || (obj && obj.pause)) return ln;
          const before = text;
          // '...'
          for (const [re, to] of DOT_OPEN) {
            if (re.test(text)) { dotN += 1; if (st.dotsEvery && dotN % st.dotsEvery === 0) text = text.replace(re, to); break; }
          }
          // 'ㅎㅎ'
          if (st.soft.indexOf(si) >= 0 && !HEAVY.test(text) && text.indexOf("ㅎㅎ") < 0) {
            for (const [re, to] of SOFT) {
              if (re.test(text)) { text = text.replace(re, to); break; }
            }
          }
          if (text === before) return ln;
          return obj ? Object.assign({}, obj, { text }) : text;
        });
      });
    });
  });
})();
