/* ==========================================================
   strings/forms-ko.js : 상담사가 배정하는 작성 양식 (한국어, 번역투)
   - counselor : 배정한 상담사
   - after     : 그 상담사와의 몇 번째 상담(0부터)이 끝나면 배정되는지
   - minutes   : 제출에 드는 시간(분). 임시 저장은 1분.
   - editable  : 제출한 뒤에도 고쳐 쓸 수 있는지
   - questions : { id, q, type: "text" | "choice", options }
   - anomaly   : 균열 이후(phase cracked) 제출된 답 하나가 바뀌어 보인다. 무작위가 아니다.
   첫 주 질문은 평범한 상담 질문만 둔다. 사건을 직접 묻지 않는다.
   ========================================================== */
(function () {
  window.FORMS = [
    {
      id: "emotion", counselor: "claire", after: 1, minutes: 8, editable: true,
      title: "감정 기록",
      desc: "기분이 크게 흔들린 순간 하나를 골라 적어 주세요. 정답은 없습니다. 적는 것 자체가 감정을 바라보는 연습입니다.",
      questions: [
        { id: "moment", q: "이번 주에 기분이 가장 크게 흔들린 순간은 언제였나요?", type: "text" },
        { id: "feeling", q: "그때 가장 가까운 감정을 골라 주세요.", type: "choice", options: ["불안", "슬픔", "분노", "멍함", "죄책감", "잘 모르겠음"] },
        { id: "level", q: "그 감정의 강도는 어느 정도였나요? (0~10)", type: "choice", options: ["0~2", "3~4", "5~6", "7~8", "9~10"] },
        { id: "thought", q: "그 순간 머릿속에 떠오른 문장을 그대로 적어 주세요.", type: "text" }
      ]
    },
    {
      id: "sleep", counselor: "daniel", after: 0, minutes: 5, editable: false,
      title: "수면 기록",
      desc: "지난밤 수면을 기록합니다. 기억나는 대로가 아니라 확인할 수 있는 대로 적어 주십시오. 제출 후에는 수정할 수 없습니다.",
      questions: [
        { id: "bed", q: "잠자리에 누운 시각", type: "choice", options: ["오후 10시 이전", "오후 10시~자정", "자정~오전 2시", "오전 2시 이후", "모름"] },
        { id: "wakes", q: "밤사이 깬 횟수", type: "choice", options: ["0회", "1회", "2~3회", "4회 이상", "모름"] },
        { id: "waketime", q: "깬 시각 가운데 기억나는 것을 적어 주십시오.", type: "text" },
        { id: "morning", q: "아침에 일어났을 때의 상태", type: "choice", options: ["개운함", "보통", "피곤함", "깬 기억이 없음"] }
      ]
    },
    {
      id: "personal", counselor: "adrian", after: 0, minutes: 12, editable: true,
      title: "개인 과거 기록",
      desc: "{player} 님이 어떤 시간을 지나 오셨는지 알고 싶습니다. 편한 만큼만 적어 주세요.",
      questions: [
        { id: "town", q: "어린 시절을 보낸 곳은 어떤 곳이었나요?", type: "text" },
        { id: "family", q: "가족과의 관계는 지금 어떤가요?", type: "choice", options: ["가깝다", "보통이다", "멀다", "말하고 싶지 않다"] },
        { id: "place", q: "어릴 때 자주 가던 장소가 있다면 적어 주세요.", type: "text" },
        { id: "miss", q: "지금 가장 그리운 것은 무엇인가요?", type: "text" }
      ]
    },
    {
      id: "memory", counselor: "emily", after: 1, minutes: 10, editable: false,
      title: "기억 기록",
      desc: "기억이 선명한 곳과 흐린 곳을 표시합니다. 흐린 곳을 억지로 채우지 마세요. '모름'도 중요한 응답입니다. 제출 후에는 수정할 수 없습니다.",
      questions: [
        { id: "oldest", q: "가장 오래된, 선명한 기억은 무엇인가요?", type: "text" },
        { id: "blur", q: "기억이 가장 흐리게 느껴지는 시기는 언제인가요?", type: "choice", options: ["없음", "최근 몇 주", "작년 가을", "어린 시절", "모름"] },
        { id: "who", q: "그 시기에 자주 함께 있던 사람이 있다면 적어 주세요.", type: "text" },
        { id: "body", q: "그 시기를 떠올리려 할 때 몸에서 느껴지는 반응", type: "choice", options: ["없음", "두통", "가슴 답답함", "졸림", "떠올리려 한 적이 없음"] }
      ],
      anomaly: { q: "blur", text: "10월 27일 화요일 밤", note: "수정됨 · 수정 기록 없음" }
    },
    // ---------- 12-26: 메일과 상담에서 내 준 과제를 실제로 적을 수 있게 한 양식 ----------
    {
      id: "activity", counselor: "claire", after: 0, minutes: 6, editable: true,
      title: "작은 행동 기록",
      desc: "하루에 한 번, 아주 작은 행동 하나를 하고 그 전후의 기분을 적어 주세요. 창문 열기, 물 한 잔 마시기 정도면 충분합니다. (행동 활성화)",
      questions: [
        { id: "act", q: "오늘 해 본 작은 행동은 무엇이었나요?", type: "text" },
        { id: "before", q: "하기 전 기분 (0~10)", type: "choice", options: ["0~2", "3~4", "5~6", "7~8", "9~10"] },
        { id: "after", q: "하고 난 뒤 기분 (0~10)", type: "choice", options: ["0~2", "3~4", "5~6", "7~8", "9~10"] },
        { id: "note", q: "해 보니 어땠나요? 아무 변화가 없었다면 그것도 그대로 적어 주세요.", type: "text" }
      ]
    },
    {
      id: "scenes", counselor: "claire", after: 2, minutes: 8, editable: true,
      title: "떠오르는 장면",
      desc: "친구분에 대해 떠오르는 장면을 판단 없이 한 줄씩 적어 보세요. 순서는 맞지 않아도 됩니다.",
      questions: [
        { id: "s1", q: "가장 먼저 떠오르는 장면", type: "text" },
        { id: "s2", q: "그다음으로 떠오르는 장면", type: "text" },
        { id: "s3", q: "떠올리기 싫지만 자꾸 떠오르는 장면이 있다면", type: "text" },
        { id: "feel", q: "적는 동안 가장 가까웠던 감정", type: "choice", options: ["그리움", "미안함", "불편함", "멍함", "잘 모르겠음"] }
      ]
    },
    {
      id: "safety", counselor: "claire", after: null, minutes: 6, editable: true,
      title: "안전 계획",
      desc: "마음이 무너질 때 할 수 있는 일과 연락할 수 있는 사람을 미리 적어 둡니다. 언제든 고쳐 쓸 수 있습니다.",
      questions: [
        { id: "sign", q: "마음이 무너지기 시작할 때 나타나는 신호", type: "text" },
        { id: "do", q: "그럴 때 혼자 할 수 있는 일 세 가지", type: "text" },
        { id: "who", q: "연락할 수 있는 사람 한 명", type: "text" },
        { id: "ok", q: "위급할 때 상담실이나 긴급 상담 전화(109)에 연락할 수 있나요?", type: "choice", options: ["예", "아마도", "어려울 것 같다"] }
      ]
    },
    {
      id: "evening", counselor: "daniel", after: 1, minutes: 6, editable: false,
      title: "저녁 활동 기록",
      desc: "오늘 한 일을 시간 순서대로 적어 주십시오. 기억나는 순서가 아니라 실제 순서입니다. 확실하지 않은 줄에는 '추정'이라고 붙이십시오. 제출 후에는 수정할 수 없습니다.",
      questions: [
        { id: "morning", q: "오전에 한 일", type: "text" },
        { id: "afternoon", q: "오후에 한 일", type: "text" },
        { id: "evening", q: "저녁(오후 6시~9시)에 한 일", type: "text" },
        { id: "gap", q: "기억이 비는 시간대가 있었습니까?", type: "choice", options: ["없음", "1시간 미만", "1~3시간", "3시간 이상", "모름"] }
      ]
    },
    {
      id: "items", counselor: "daniel", after: 2, minutes: 8, editable: false,
      title: "물품 출처 기록",
      desc: "출처를 모르는 물품마다 처음 본 날짜와 장소를 적어 주십시오. 기억나지 않으면 '모름'이라고 적으십시오. 빈칸으로 두지 마십시오. 제출 후에는 수정할 수 없습니다.",
      questions: [
        { id: "what", q: "출처를 모르는 물품", type: "text" },
        { id: "when", q: "처음 본 날짜", type: "text" },
        { id: "where", q: "처음 본 장소", type: "choice", options: ["집 안", "현관 앞", "가방이나 주머니", "차 안", "모름"] },
        { id: "sure", q: "위 내용은 얼마나 확실합니까?", type: "choice", options: ["확실함", "대체로 확실함", "추정", "모름"] }
      ]
    },
    {
      id: "phonecheck", counselor: "daniel", after: null, minutes: 6, editable: false,
      title: "휴대폰 사용 확인",
      desc: "기록과 보고가 맞지 않는 시간대에 휴대폰 화면을 켰는지, 어디에 있었는지 확인 가능한 것만 적으십시오. 제출 후에는 수정할 수 없습니다.",
      questions: [
        { id: "screen", q: "그 시간대에 휴대폰 화면을 켠 기록이 있습니까?", type: "choice", options: ["있음", "없음", "확인할 수 없음"] },
        { id: "where", q: "그 시간대에 있던 장소 (확인 가능한 것만)", type: "text" },
        { id: "proof", q: "무엇으로 확인했습니까?", type: "choice", options: ["휴대폰 기록", "영수증", "다른 사람의 말", "기억", "확인하지 못함"] }
      ]
    },
    {
      id: "threescenes", counselor: "emily", after: 0, minutes: 6, editable: false,
      title: "잠들기 전 세 장면",
      desc: "잠들기 전, 오늘 기억나는 장면 세 개를 시간 순서대로 적어 주세요. 흐린 장면은 흐리다고 적어 주시면 됩니다. 제출 후에는 수정할 수 없습니다.",
      questions: [
        { id: "first", q: "첫 번째 장면", type: "text" },
        { id: "second", q: "두 번째 장면", type: "text" },
        { id: "third", q: "세 번째 장면", type: "text" },
        { id: "order", q: "세 장면의 순서는 얼마나 확실한가요?", type: "choice", options: ["확실함", "대체로", "헷갈림", "모름"] }
      ]
    },
    // ---------- 12-26: 지난 2주 기분 자가 점검 (게임용 문장, 실제 진단 아님) ----------
    // score: 선택지 순서가 점수(0~3). 제출하면 합계와 정도가 보인다. compareTo: 앞선 점검과 비교한다.
    {
      id: "mood2w", counselor: "claire", after: 0, minutes: 5, editable: false, score: true,
      title: "지난 2주 기분 자가 점검",
      desc: "지난 2주 동안 아래 일이 얼마나 자주 있었는지 골라 주세요. 점수를 매기려는 것이 아니라 지금 어디쯤 계신지 지도를 그려 보려는 것입니다. 제출 후에는 수정할 수 없습니다.",
      questions: [
        { id: "mood", q: "기분이 가라앉거나 울적했던 날", type: "choice", options: ["전혀 없음", "며칠", "절반 이상", "거의 매일"] },
        { id: "interest", q: "평소 좋아하던 일에 흥미가 없었던 날", type: "choice", options: ["전혀 없음", "며칠", "절반 이상", "거의 매일"] },
        { id: "sleep", q: "잠들기 어렵거나, 자주 깨거나, 너무 많이 잔 날", type: "choice", options: ["전혀 없음", "며칠", "절반 이상", "거의 매일"] },
        { id: "appetite", q: "입맛이 없거나 반대로 지나치게 먹은 날", type: "choice", options: ["전혀 없음", "며칠", "절반 이상", "거의 매일"] },
        { id: "energy", q: "기운이 없어 몸이 무겁게 느껴진 날", type: "choice", options: ["전혀 없음", "며칠", "절반 이상", "거의 매일"] },
        { id: "blame", q: "스스로를 탓하거나 쓸모없게 느낀 날", type: "choice", options: ["전혀 없음", "며칠", "절반 이상", "거의 매일"] },
        { id: "focus", q: "책이나 화면에 집중하기 어려웠던 날", type: "choice", options: ["전혀 없음", "며칠", "절반 이상", "거의 매일"] },
        { id: "pace", q: "움직임이 느려졌거나, 반대로 가만히 있기 어려웠던 날", type: "choice", options: ["전혀 없음", "며칠", "절반 이상", "거의 매일"] },
        { id: "meaning", q: "모든 것이 의미 없게 느껴진 날", type: "choice", options: ["전혀 없음", "며칠", "절반 이상", "거의 매일"] }
      ]
    },
    {
      id: "mood2w_b", counselor: "claire", after: 4, minutes: 5, editable: false, score: true, compareTo: "mood2w",
      title: "지난 2주 기분 자가 점검 (두 번째)",
      desc: "처음 점검과 같은 질문입니다. 지난 2주를 떠올리며 다시 골라 주세요. 처음과 달라졌는지 나란히 놓고 보겠습니다. 제출 후에는 수정할 수 없습니다.",
      questions: [
        { id: "mood", q: "기분이 가라앉거나 울적했던 날", type: "choice", options: ["전혀 없음", "며칠", "절반 이상", "거의 매일"] },
        { id: "interest", q: "평소 좋아하던 일에 흥미가 없었던 날", type: "choice", options: ["전혀 없음", "며칠", "절반 이상", "거의 매일"] },
        { id: "sleep", q: "잠들기 어렵거나, 자주 깨거나, 너무 많이 잔 날", type: "choice", options: ["전혀 없음", "며칠", "절반 이상", "거의 매일"] },
        { id: "appetite", q: "입맛이 없거나 반대로 지나치게 먹은 날", type: "choice", options: ["전혀 없음", "며칠", "절반 이상", "거의 매일"] },
        { id: "energy", q: "기운이 없어 몸이 무겁게 느껴진 날", type: "choice", options: ["전혀 없음", "며칠", "절반 이상", "거의 매일"] },
        { id: "blame", q: "스스로를 탓하거나 쓸모없게 느낀 날", type: "choice", options: ["전혀 없음", "며칠", "절반 이상", "거의 매일"] },
        { id: "focus", q: "책이나 화면에 집중하기 어려웠던 날", type: "choice", options: ["전혀 없음", "며칠", "절반 이상", "거의 매일"] },
        { id: "pace", q: "움직임이 느려졌거나, 반대로 가만히 있기 어려웠던 날", type: "choice", options: ["전혀 없음", "며칠", "절반 이상", "거의 매일"] },
        { id: "meaning", q: "모든 것이 의미 없게 느껴진 날", type: "choice", options: ["전혀 없음", "며칠", "절반 이상", "거의 매일"] }
      ]
    },
    {
      // 상담이 비었을 때 Emily가 메일로 보내는 양식 (after: -1 → 상담 종료로는 배정되지 않는다. story.js 에서 배정)
      id: "timeline", counselor: "emily", after: -1, minutes: 10, editable: false, stage: 4,
      title: "시간표 재구성",
      desc: "확실한 것과 짐작한 것을 나눠 적습니다. 다른 사람에게 들은 내용은 '들음'이라고 표시해 주세요. 빈칸은 빈칸으로 두셔도 됩니다. 제출 후에는 수정할 수 없습니다.",
      questions: [
        { id: "lastsure", q: "작년 가을, 날짜와 요일까지 확실하게 기억하는 마지막 날은 언제인가요?", type: "text" },
        { id: "nextsure", q: "그다음으로 확실하게 기억하는 날은 언제인가요?", type: "text" },
        { id: "between", q: "그 사이 기간에 대해 알고 있는 것을 적어 주세요. 들은 내용은 따로 표시해 주세요.", type: "text" },
        { id: "source", q: "위 내용 가운데 직접 기억하는 것의 비율", type: "choice", options: ["대부분", "절반 정도", "거의 없음", "모름"] }
      ],
      anomaly: { q: "between", text: "비. 젖은 흙. 열쇠고리는 주머니에.", note: "수정됨 · 입력 시간 0초" }
    },
    {
      id: "relationship", counselor: "adrian", after: 2, minutes: 12, editable: false,
      title: "인간관계 기록",
      desc: "가까웠던 사람들에 대해 적어 주세요. 지금은 연락하지 않는 사람이어도 괜찮습니다. 제출 후에는 수정할 수 없습니다.",
      questions: [
        { id: "close", q: "지금까지 가장 가까웠던 사람은 누구인가요?", type: "text" },
        { id: "last", q: "그 사람과 마지막으로 연락한 때는 언제인가요?", type: "choice", options: ["최근", "몇 달 전", "1년쯤 전", "기억나지 않음"] },
        { id: "word", q: "그 관계를 한 단어로 표현한다면?", type: "text" },
        { id: "say", q: "그 사람에게 지금 하고 싶은 말이 있다면 적어 주세요.", type: "text" }
      ],
      anomaly: { q: "last", text: "읽음 오후 11:44", note: "수정됨 · 수정 기록 없음" }
    }
  ];

  // 자가 점검 점수: 선택지 순서(0~3)를 더한다. 실제 진단이 아니다.
  window.FORM_SCORE = function (f, answers) {
    if (!f || !f.score || !answers) return null;
    let total = 0, risk = false;
    f.questions.forEach(q => {
      const k = (q.options || []).indexOf(answers[q.id]);
      if (k > 0) total += k;
      if (q.id === "meaning" && k > 0) risk = true;
    });
    const max = f.questions.length * 3;
    const band = total >= 15 ? "high" : total >= 10 ? "mid" : "low";
    return { total, max, band, risk };
  };

  // 제출한 양식을 읽은 상담사가 다음 상담을 시작할 때 꺼내는 말 (회차는 0부터)
  window.FORM_FOLLOWUPS = [
    { counselor: "claire", session: 1, form: "activity", lines: ["보내 주신 작은 행동 기록, 잘 읽었어요ㅎㅎ", "하기 전과 후의 숫자를 나란히 적어 주셨더라고요... 숫자가 그대로였어도 괜찮아요. 해 보셨다는 게 중요하니까요."] },
    { counselor: "claire", session: 1, form: "mood2w", lines: ["기분 자가 점검도 보내 주셨더라고요. 고마워요.", "숫자는 지도일 뿐이에요... 오늘은 그 지도에서 가장 진하게 칠해진 곳부터 같이 가 볼게요."] },
    { counselor: "claire", session: 5, form: "mood2w_b", lines: ["두 번째 기분 점검, 처음 것과 나란히 놓고 봤어요.", "달라진 칸도 있고 그대로인 칸도 있었어요... 어느 쪽이든 3주를 지나오신 기록이에요."] },
    { counselor: "claire", session: 2, form: "emotion", lines: ["보내 주신 감정 기록, 잘 읽었어요.", "감정의 이름과 강도를 따로 적어 주신 덕분에 흐름이 조금 보였어요. 오늘은 그 문장에서 시작해 볼게요."] },
    { counselor: "claire", session: 3, form: "scenes", lines: ["떠오르는 장면들, 적어 주셔서 고마워요.", "순서가 맞지 않아도 된다고 했는데... 정말 순서가 뒤섞여 있더라고요. 그대로 두셔도 괜찮아요."] },
    { counselor: "daniel", session: 2, form: "evening", lines: ["저녁 활동 기록을 확인했습니다.", "'추정'이라고 붙인 줄을 따로 표시해 두었습니다. 오늘은 그 줄부터 보겠습니다."] },
    { counselor: "daniel", session: 3, form: "items", lines: ["물품 출처 기록, 받았습니다.", "'모름'이라고 적은 칸이 몇 개 있었습니다. 빈칸보다 낫습니다."] },
    { counselor: "emily", session: 1, form: "threescenes", lines: ["잠들기 전 세 장면, 잘 받았습니다.", "적어 주신 순서를 오늘 질문 순서와 맞춰 보겠습니다."] },
    { counselor: "daniel", session: 1, form: "sleep", lines: ["제출하신 수면 기록을 확인했습니다.", "깬 시각을 적어 주신 칸을 기준으로 이야기하겠습니다. '모름'으로 적은 칸도 그대로 두겠습니다."] },
    { counselor: "adrian", session: 1, form: "personal", lines: ["보내 주신 개인 기록을 읽었습니다.", "어릴 때 자주 가던 곳을 적어 주셨더군요. 그 칸을 한참 들여다보았습니다."] },
    { counselor: "emily", session: 2, form: "memory", lines: ["기억 기록 양식 잘 받았습니다.", "흐리다고 표시하신 시기를 오늘 드릴 질문과 나란히 놓아 보겠습니다."] },
    { counselor: "adrian", session: 3, form: "relationship", lines: ["인간관계 기록을 읽었습니다.", "마지막으로 연락한 때를 적는 칸에서, 저도 오래 멈춰 있었습니다."] }
  ];
})();
