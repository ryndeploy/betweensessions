/* ==========================================================
   strings/dialogue-ko-last.js : 상담 7회차 (마지막 날) 대사 (한국어, 번역투)
   dialogue-ko-final.js 의 6회차 뒤에 이어 붙는다.
   상담사의 마지막 근무일(3주째)에 읽힌다. 체험 기간을 닫는 상담이다. (chat.js sessionIndexFor)
   이 파일에서 추가로 쓰는 조건:
     { om:"om7" }     : 그 옛 메시지 대화가 열렸는지
     { omRead:"om7" } : 그 대화를 플레이어가 읽었는지
   상담사는 범행이나 사건을 직접 말하지 않는다.
   ========================================================== */
(function () {
  const D = window.DIALOGUE.ko;

  /* =========================================================
     Claire Bennett — 7회차 : 남겨 둔 말
     ========================================================= */
  D.claire.sessions.push({
    start: "q0",
    nodes: {
      q0: {
        branch: [
          { cond: { flag: "stop_recall" }, next: "qs" },
          { next: "q1" }
        ]
      },

      /* 덮기로 한 경우 : 조용히 확인만 한다 */
      qs: {
        lines: [
          "다시 예약해 주셨네요, {player} 님. 반갑습니다.",
          "지난번에 모르는 채로 지내고 싶다고 하셨지요. 그 마음은 지금도 같으신가요?"
        ],
        choices: [
          { text: "네. 같습니다.", next: "qs2", set: ["still_cover"] },
          { text: "요즘은 잘 모르겠습니다.", next: "q1", set: ["cover_wavering"] }
        ]
      },
      qs2: {
        lines: [
          "알겠습니다. 오늘은 숨 쉬는 연습만 함께 하고 마치겠습니다.",
          "넷까지 들이쉬고, 넷까지 멈추고, 넷까지 내쉽니다. 천천히요.",
          { text: "…….", pause: 2400 },
          "잘하셨습니다. 지난 3주를 버텨 내신 것만으로도 충분합니다."
        ],
        end: true,
        memos: [
          { text: "현재의 안정 유지 의사 재확인. 호흡 안정화 연습 시행. 3주 과정 종결." }
        ]
      },

      q1: {
        lines: [
          "오늘이 저와의 마지막 상담 날이네요, {player} 님. 3주가 금방 지나갔습니다.",
          { text: "처음 오셨을 때보다 말씀하실 때 쉬는 자리가 줄었습니다. 저는 그것을 좋은 신호라고 생각합니다.", cond: { phase: "bright" } },
          { text: "솔직히 말씀드리면, 요즘 {player} 님과의 상담 기록을 열 때마다 제가 쓴 적 없는 문장이 섞여 있는 것 같은 기분이 듭니다. 제 착각이겠지요.", cond: { phase: "cracked" }, pause: 1800 },
          "혹시 요즘, 오래된 대화를 다시 읽어 보신 적이 있으신가요? 문자나 메시지 같은 것이요."
        ],
        choices: [
          { text: "{elliot}과 나눈 메시지를 읽었습니다.", next: "q2", set: ["told_messages"], stage: 3, cond: { omRead: "om3" } },
          { text: "읽으려고 했지만 열지 못했습니다.", next: "q2", set: ["messages_avoided"] },
          { text: "아니요.", next: "q2" }
        ]
      },
      q2: {
        lines: [
          { text: "그분의 말투가 기억나셨나요? 글자에도 목소리가 남는 사람이 있습니다.", cond: { flag: "told_messages" } },
          { text: "열지 못한 것도 괜찮습니다. 열지 않은 문 앞에 서 계셨다는 것만으로도 많은 일을 하신 겁니다.", cond: { flag: "messages_avoided" } },
          "마지막으로 하나만 여쭤보겠습니다. 그분에게 아직 하지 못한 말이 있다면, 지금 여기에 적어 보시겠어요? 보내는 것이 아니라 적기만 하는 겁니다."
        ],
        choices: [
          { text: "미안해.", next: "q3", set: ["said_sorry"] },
          { text: "어디야.", next: "q3", set: ["said_where"], cond: { om: "om7" } },
          { text: "돌려줄게. 약속한 거.", next: "q3", set: ["said_return"], cond: { item: "keychain" } },
          { text: "아무 말도 떠오르지 않습니다.", next: "q3", set: ["said_nothing"] }
        ]
      },
      q3: {
        lines: [
          { text: "…….", pause: 2000 },
          { text: "미안하다는 말은 무거운 말입니다. 그 무게가 어디에서 오는지는, 천천히 알아 가셔도 됩니다.", cond: { flag: "said_sorry" } },
          { text: "어디냐고 물으셨네요. 그분이 아니라 {player} 님이요.", cond: { flag: "said_where" }, pause: 1800 },
          { text: "약속을 기억하고 계시는군요. 그 약속이 지켜질 수 있는 것이었는지는, 저도 모르겠습니다.", cond: { flag: "said_return" }, pause: 1600 },
          { text: "떠오르지 않는 것도 대답입니다. 비어 있는 자리를 억지로 채우지 마세요.", cond: { flag: "said_nothing" } },
          "함께해 주셔서 감사했습니다, {player} 님. 오늘 밤은 불을 켜 두고 주무세요."
        ],
        end: true,
        memos: [
          { cond: { flag: "said_where" }, text: "적어 보기 과제에서 '어디야'라고 기술. 내담자 본인의 말인지 인용인지 확인하지 못함. 담당 기억 상담사와 공유 필요." },
          { cond: { flag: "said_sorry" }, text: "상실 대상에게 사과의 말을 남김. 죄책감 정서 강함. 원인은 탐색하지 않음." },
          { text: "3주 과정 종료. 정서적 지지 지속 권고." }
        ]
      }
    }
  });

  /* =========================================================
     Daniel Brooks — 7회차 : 기록과 기억을 나란히 놓기
     ========================================================= */
  D.daniel.sessions.push({
    start: "r0",
    nodes: {
      r0: {
        branch: [
          { cond: { flag: "hide_from_adrian" }, next: "rh" },
          { next: "r1" }
        ]
      },

      /* 6회차에서 Adrian에게 숨기기로 한 경우 */
      rh: {
        lines: [
          "오셨군요, {player} 님. 오늘은 기록부터 말씀드리겠습니다.",
          { text: "지난번 상담 기록 중 일부가 열람 제한으로 바뀌어 있었습니다. 제가 설정한 것이 아닙니다.", pause: 1800 },
          "누가 바꿨는지는 시스템상 남아 있지 않습니다. 이런 일은 처음입니다."
        ],
        next: "r1"
      },

      r1: {
        lines: [
          "3주 동안의 기록을 정리해 보았습니다. 활동 기록, 일기, 설문을 날짜별로 나란히 놓으면 비어 있는 곳이 보입니다.",
          { text: "새벽에 남은 기록이 여러 번 있습니다. 매번 40분 안팎입니다. 입력한 기기는 {player} 님의 것입니다.", cond: { item: "shoes" }, pause: 1600 },
          { text: "일기에는 비가 왔다고 적으셨는데, 그날의 기상 기록에는 비가 없었습니다. 기억은 종종 날씨를 바꿉니다.", cond: { anyFlag: "rain_night" } },
          "이 빈칸들 앞에서, 지금 어떤 생각이 드십니까?"
        ],
        choices: [
          { text: "그 시간에 제가 어디 있었는지 알고 싶습니다.", next: "r2", set: ["want_where"], stage: 5, cond: { item: "shoes" } },
          { text: "기록이 틀렸을 겁니다.", next: "r2", set: ["records_wrong"] },
          { text: "생각하고 싶지 않습니다.", next: "r2", set: ["stop_recall"] }
        ]
      },
      r2: {
        lines: [
          { text: "알고 싶다는 마음은 존중합니다. 다만 기록은 위치까지 말해 주지 않습니다. 그 부분은 {player} 님의 기억에만 있습니다.", cond: { flag: "want_where" } },
          { text: "그럴 수도 있습니다. 기록도 틀립니다. 다만 틀린 기록이 매번 같은 시각에 생기는 경우는 드뭅니다.", cond: { flag: "records_wrong" }, pause: 1400 },
          { text: "알겠습니다. 오늘 정리한 표는 보관만 해 두겠습니다. 원하실 때 다시 꺼내 드리겠습니다.", cond: { flag: "stop_recall" } },
          { text: "마지막으로, 10월 27일 밤 11시 44분이라는 시각에 무언가 떠오르는 것이 있으십니까?", cond: { om: "om7" }, pause: 2400 }
        ],
        /* 10/27 대화가 열려 있을 때만 묻는다. 아니면 바로 r3 로 간다. */
        choices: [
          { text: "메시지를 읽은 시각입니다.", next: "r3", set: ["named_read_time"], stage: 5, cond: { omRead: "om7" } },
          { text: "아니요.", next: "r3", set: ["time_denied"], cond: { om: "om7" } }
        ],
        next: "r3"
      },
      r3: {
        lines: [
          { text: "그렇군요. 읽으셨군요.", cond: { flag: "named_read_time" }, pause: 2000 },
          { text: "그 시각 뒤로는 기록이 한동안 없습니다. 휴대폰도, 활동 기록도요.", cond: { flag: "named_read_time" }, pause: 1600 },
          { text: "괜찮습니다. 그냥 기록에서 눈에 띈 숫자였습니다.", cond: { flag: "time_denied" } },
          "3주 동안 수고하셨습니다. 정리한 기록은 담당 상담사들과 공유하겠습니다."
        ],
        end: true,
        memos: [
          { cond: { flag: "named_read_time" }, text: "10/27 23:44 이후 기록 공백과 내담자 진술 일치. 기록 원본 보존 요청." },
          { cond: { flag: "hide_from_adrian" }, text: "상담 기록 일부가 열람 제한으로 변경됨. 변경자 불명. 관리자에게 보고." },
          { text: "3주 기록 대조 완료." }
        ]
      }
    }
  });

  /* =========================================================
     Emily Carter — 7회차 : 숲으로 가는 길
     ========================================================= */
  D.emily.sessions.push({
    start: "s0",
    nodes: {
      s0: {
        branch: [
          { cond: { phase: "cracked" }, next: "sk" },
          { next: "s1" }
        ]
      },

      /* 균열 상태 : 에밀리의 첫 문장이 한 번 반복된다 */
      sk: {
        lines: [
          "다시 뵙게 되어 반갑습니다, {player} 님.",
          { text: "다시 뵙게 되어 반갑습니다, {player} 님.", pause: 2200 },
          "죄송합니다. 연결이 잠시 불안정했던 것 같습니다."
        ],
        next: "s1"
      },

      s1: {
        lines: [
          { text: "다시 뵙게 되어 반갑습니다, {player} 님.", cond: { all: [{ phase: "bright" }, { met: true }] } },
          { text: "처음 뵙겠습니다, {player} 님. {emilyFull}입니다.", cond: { all: [{ phase: "bright" }, { met: false }] } },
          "오늘은 마지막으로 길을 한 번 걸어 보려고 합니다. 머릿속에서요. 눈을 감으셔도 되고, 화면을 보고 계셔도 됩니다.",
          { text: "{player} 님이 '우리 숲'이라고 부르셨던 곳으로 가는 길입니다.", cond: { flag: "our_forest" } },
          "집을 나섭니다. 밖은 어둡습니다. 무엇이 보이십니까?"
        ],
        choices: [
          { text: "가로등. 젖은 길.", next: "s2", set: ["walk_street"] },
          { text: "휴대폰 화면. 메시지가 와 있습니다.", next: "s2", set: ["walk_phone"], cond: { om: "om7" } },
          { text: "아무것도 보이지 않습니다.", next: "s2", set: ["walk_dark"] }
        ]
      },
      s2: {
        lines: [
          { text: "젖은 길이군요. 발밑의 느낌은 어떻습니까?", cond: { flag: "walk_street" } },
          { text: "메시지를 읽으셨습니까? 아니, 지금은 읽지 않아도 됩니다. 화면을 내려놓고 계속 걸어 봅시다.", cond: { flag: "walk_phone" }, pause: 1600 },
          { text: "보이지 않아도 걸을 수 있습니다. 소리라도 들리는 것이 있다면요.", cond: { flag: "walk_dark" } },
          "길 끝에 나무들이 시작됩니다. 들어가시겠습니까?"
        ],
        choices: [
          { text: "들어갑니다.", next: "s3", set: ["entered_forest"], stage: 5 },
          { text: "멈춥니다.", next: "s3", set: ["stopped_at_edge"] },
          { text: "돌아갑니다. 집으로요.", next: "s3", set: ["stop_recall"] }
        ]
      },
      s3: {
        lines: [
          { text: "……", pause: 2400, cond: { flag: "entered_forest" } },
          { text: "누군가 먼저 와 있습니까?", cond: { flag: "entered_forest" }, pause: 2600 },
          { text: "멈추신 자리도 기억해 두세요. 다음에 다시 오시면, 거기서부터 시작하겠습니다.", cond: { flag: "stopped_at_edge" } },
          { text: "알겠습니다. 집으로 돌아오셨습니다. 문을 닫으셔도 됩니다.", cond: { flag: "stop_recall" } }
        ],
        /* 숲에 들어간 경우에만 고른다. 아니면 바로 s5 로 간다. (branch 는 대사보다 먼저 판정되므로 쓰지 않는다) */
        choices: [
          { text: "불빛이 보입니다.", next: "s5", set: ["saw_light"], cond: { all: [{ flag: "entered_forest" }, { om: "om7" }] } },
          { text: "아무도 없습니다.", next: "s5", set: ["no_one_there"], cond: { flag: "entered_forest" } },
          { text: "그만하고 싶습니다.", next: "s5", set: ["stop_walk"], cond: { flag: "entered_forest" } }
        ],
        next: "s5"
      },
      s5: {
        lines: [
          { text: "불빛이군요. 그 불빛 쪽으로 가셨는지, 거기서 기다리셨는지는 오늘 묻지 않겠습니다.", cond: { flag: "saw_light" }, pause: 2200 },
          { text: "아무도 없다. 그 말씀을 그대로 적어 두겠습니다.", cond: { flag: "no_one_there" } },
          { text: "네, 여기서 멈추겠습니다. 천천히 눈을 뜨세요.", cond: { flag: "stop_walk" } },
          "3주 동안 같이 걸어 주셔서 고맙습니다. 길은 여기 그대로 있을 겁니다."
        ],
        end: true,
        memos: [
          { cond: { flag: "saw_light" }, text: "숲 장면 회상 중 '불빛' 진술. 외부 기록과 대조 필요. 다음 회차 진행 여부는 기억 상담 팀 판단." },
          { cond: { flag: "stop_recall" }, text: "숲 진입 전 회상 중단, 귀가 장면으로 종료. 내담자 의사 존중." },
          { text: "심상 회상 3주 과정 종료." }
        ]
      }
    }
  });

  /* =========================================================
     Adrian Hale — 7회차 : 이관 뒤에 남은 예약
     ========================================================= */
  D.adrian.sessions.push({
    start: "v0",
    nodes: {
      v0: {
        branch: [
          { cond: { stageMin: 5 }, next: "vh" },
          { next: "vl" }
        ]
      },

      vl: {
        lines: [
          { text: "다시 뵙게 되어 반갑습니다, {player} 님.", cond: { met: true } },
          { text: "처음 뵙겠습니다, {player} 님. {adrianFull}입니다.", cond: { met: false } },
          "3주가 지났습니다. 처음 오셨을 때와 비교해서 가장 달라진 것이 하나 있다면 무엇입니까?"
        ],
        choices: [
          { text: "잠을 조금 더 잡니다.", next: "vl2", set: ["sleep_better"] },
          { text: "모르는 물건이 늘었습니다.", next: "vl2", set: ["more_items"], stage: 4, cond: { or: [{ item: "keychain" }, { item: "receipt" }] } },
          { text: "모르겠습니다.", next: "vl2" }
        ]
      },
      vl2: {
        lines: [
          { text: "다행입니다. 잠은 많은 것을 정리해 줍니다.", cond: { flag: "sleep_better" } },
          { text: "모르는 물건이라. 그 물건들이 {player} 님에게 무엇을 바라는 것 같습니까? 대답하지 않으셔도 됩니다.", cond: { flag: "more_items" }, pause: 1800 },
          "오늘은 여기까지 하겠습니다. 3주 동안 수고하셨습니다."
        ],
        end: true,
        memos: [{ text: "3주 경과 관찰 종료. 특이 사항 기록 없음." }]
      },

      /* 6회차에서 떠나겠다고 했던 경우 : 예약은 남아 있다 */
      vh: {
        lines: [
          { text: "……", pause: 2400 },
          "이 예약은 취소되었어야 했습니다. 이관이 끝나기 전에 남아 있던 마지막 시간이라고 합니다.",
          { text: "그래서 왔습니다. 오지 않을 수도 있었지만요.", pause: 1800 },
          "한 가지만 말씀드리겠습니다. 그 아이는 그날 밤, 저에게도 메시지를 보냈습니다."
        ],
        choices: [
          { text: "뭐라고 보냈습니까?", next: "vh2", set: ["asked_message"] },
          { text: "듣고 싶지 않습니다.", next: "vh2", set: ["refused_message"] }
        ]
      },
      vh2: {
        lines: [
          { text: "'도착하면 연락할게.' 그게 전부였습니다.", cond: { flag: "asked_message" }, pause: 2600 },
          { text: "그렇겠지요. 저도 몇 번이나 지우려고 했습니다.", cond: { flag: "refused_message" }, pause: 2000 },
          { text: "그 뒤로 연락은 오지 않았습니다. 저는 그것을 그 아이가 마음을 바꾼 것이라고 믿기로 했었습니다.", pause: 2400 },
          { text: "{player} 님도 그 아이에게서 메시지를 받으셨지요. 같은 밤에.", cond: { om: "om7" }, pause: 2800 },
          "저는 판단하러 온 것이 아닙니다. 그럴 자격도 없습니다. 다만 한 번은, 그 아이의 이름을 누군가와 같이 부르고 싶었습니다."
        ],
        choices: [
          { text: "{elliot}.", next: "vh3", set: ["named_together"], stage: 5, cond: { anyFlag: "friend_named" } },
          { text: "…….", next: "vh3", set: ["silent_end"] }
        ]
      },
      vh3: {
        lines: [
          { text: "{elliot}.", cond: { flag: "named_together" }, pause: 3000 },
          { text: "……", cond: { flag: "silent_end" }, pause: 3000 },
          "감사합니다, {player} 님. 이제 정말 마지막입니다.",
          { text: "창문은 잠그셨습니까?", pause: 2600 }
        ],
        end: true,
        memos: [
          { cond: { flag: "named_together" }, text: "기록하지 않음." },
          { text: "이관 전 잔여 예약 1건 진행. 상담 관계 종료." }
        ]
      }
    }
  });
})();
