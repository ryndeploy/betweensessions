/* ==========================================================
   strings/wren-ko.js : 본편 속 렌(Wren)의 흔적
   - WREN_OVERRIDES : 균열(phase "cracked") 이후, 고른 답이 입력창에서 지워지고
                      다른 문장으로 다시 입력되어 전송된다. 기록에는 바뀐 문장이 남는다.
     c: 상담사, s: 회차(0부터), node: 노드 id, k: 그 노드 choices 안의 원래 순번, to: 바뀌는 문장
   - 무작위 없음. 균열 이후 그 답을 골랐을 때만 일어난다.
   ========================================================== */
window.WREN_OVERRIDES = [
  { c: "claire", s: 4, node: "c3", k: 1, to: "괜찮아요. 제가 대신 느끼고 있으니까요.",
    react: "……'제가'라고 하셨습니까? 아니요, 제가 잘못 읽었겠지요. 계속하겠습니다." },
  { c: "claire", s: 5, node: "c2", k: 0, to: "알 필요 없어요.",
    react: "……화면에 보이는 문장과 방금 고개를 끄덕이신 모습이 서로 다른 것 같습니다. 저는 고개 쪽을 믿어 보겠습니다." },
  { c: "claire", s: 5, node: "k2", k: 0, to: "알 필요 없어요.",
    react: "……화면에 보이는 문장과 방금 고개를 끄덕이신 모습이 서로 다른 것 같습니다. 저는 고개 쪽을 믿어 보겠습니다." },
  { c: "claire", s: 6, node: "q2", k: 0, to: "가지 말라고 했잖아." },
  { c: "daniel", s: 5, node: "d1", k: 1, to: "비가 왔어요. 그게 다예요." },
  { c: "daniel", s: 6, node: "r1", k: 1, to: "기록은 맞아요. 걔가 틀렸지.",
    react: "입력 시간 0초. 반말. 같은 패턴입니다. 지금 문장은 기록에 그대로 남기겠습니다." },
  { c: "emily",  s: 4, node: "e3", k: 1, to: "기억나요. 저는요." },
  { c: "emily",  s: 6, node: "s2", k: 2, to: "돌아갑니다. 이번에는요." },
  { c: "emily",  s: 6, node: "s3", k: 2, to: "계속해.",
    react: "……'계속해'라고 적으셨습니다. 방금 그만하고 싶다고 하신 줄 알았습니다. 둘 중 어느 쪽을 기록할지는 오늘 정하지 않겠습니다." },
  { c: "adrian", s: 4, node: "zh", k: 1, to: "제가 대신 적어 뒀어요." },
  { c: "adrian", s: 5, node: "wh", k: 2, to: "대답은 제가 할게요." },
  { c: "adrian", s: 6, node: "vh", k: 1, to: "다 들었어요. 그날 밤에." },
  // 3~4회차 (균열 직후에 가장 먼저 만나는 자리)
  { c: "claire", s: 2, node: "c2", k: 1, to: "네. 그게 저예요." },
  { c: "claire", s: 3, node: "c3", k: 1, to: "다른 선생님들하고도 얘기해 볼게요. 다 다르게.",
    react: "……'다 다르게'요? 그 말은 다음 시간에 꼭 여쭤 보겠습니다." },
  { c: "daniel", s: 3, node: "d1", k: 0, to: "집에 있었어요. 확실해요." },
  { c: "daniel", s: 3, node: "d2", k: 1, to: "제가 쓴 거예요. 걔 대신.",
    react: "방금 답변의 입력 간격이 0초로 찍혔습니다. 말투도 다릅니다. 기록해 두겠습니다." },
  { c: "emily",  s: 2, node: "e2b", k: 1, to: "괜찮아요. 이제 깨끗해요." },
  { c: "emily",  s: 3, node: "e2", k: 1, to: "가벼워졌어요. 짐 하나를 내려놨거든요.",
    react: "……'짐'이라고 하셨습니다. 그 단어는 지난 진술 어디에도 없었습니다." },
  { c: "adrian", s: 2, node: "xh4", k: 0, to: "괜찮아요. 우리는요." },
  { c: "adrian", s: 3, node: "ym", k: 0, to: "집에 있었어요. 비가 와서요.",
    react: "비가 왔다는 건 기억하시는군요. 저는 그날 날씨를 여쭌 적이 없습니다." },
  { c: "adrian", s: 3, node: "yh", k: 2, to: "아니요. 선생님이어야 해요.",
    react: "……알겠습니다. 이유는 묻지 않겠습니다. 아직은요." }
];

/* ---------- 옛 메시지 om8(렌의 이름)을 읽은 뒤에만 나오는 상담사의 말 ---------- */
(function () {
  const D = window.DIALOGUE && window.DIALOGUE.ko;
  if (!D) return;
  function addLine(c, i, id, text) {
    const s = D[c] && D[c].sessions[i];
    const n = s && s.nodes[id];
    if (!n) { console.warn("[wren] 노드 없음", c, i, id); return; }
    n.lines = n.lines || [];
    n.lines.splice(Math.max(0, n.lines.length - 1), 0, { text, cond: { omRead: "om8" } });
  }
  // 바뀌어 보내진 답에 상담사가 반응하는 줄 (그 답이 바뀌었을 때만 나온다)
  (window.WREN_OVERRIDES || []).forEach((o, i) => {
    if (!o.react) return;
    const sc = D[o.c] && D[o.c].sessions[o.s];
    const ch = sc && sc.nodes[o.node] && sc.nodes[o.node].choices[o.k];
    const nx = ch && sc.nodes[ch.next];
    if (!nx) { console.warn("[wren] 반응 대상 없음", o.c, o.s, o.node); return; }
    nx.lines = nx.lines || [];
    nx.lines.unshift({ text: o.react, cond: { flag: "wren_" + i }, pause: 1800 });
  });
  // Emily 마지막 상담: '시간표 재구성' 양식을 제출했으면 첫머리에서 그 이야기를 한다
  (function () {
    const sc = D.emily && D.emily.sessions[6];
    if (!sc) return;
    sc.nodes.tl0 = { lines: [
      { text: "보내 주신 시간표를 읽었습니다. '확실한 마지막 날'과 '그다음 날' 사이가 정확히 하루였습니다.", cond: { form: "timeline" } },
      { text: "사람은 보통 하루를 통째로 잃지 않습니다. 잃는다면, 그 하루에 무언가가 있었다는 뜻입니다.", cond: { form: "timeline" } }
    ], next: sc.start };
    sc.start = "tl0";
  })();
  addLine("adrian", 6, "vh", "아들의 휴대폰에 남아 있던 메시지 가운데, 제가 모르는 이름이 하나 있었습니다. 렌(Wren). 그 아이는 그 이름을 친구처럼 불렀습니다. 저는 그게 누구인지 끝내 묻지 못했습니다.");
  addLine("claire", 6, "q1", "혹시 '렌'이라는 이름을 아십니까? 기록에 한 번 적혀 있었습니다. 누가 적었는지는 남아 있지 않습니다.");
})();
