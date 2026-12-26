/* ==========================================================
   strings/dialogue-ko.js : 상담 대사 데이터 (한국어, 번역투)
   코드가 아니라 언어 데이터다. 대사를 고칠 때는 이 파일만 수정한다.

   구조
     DIALOGUE.ko.<상담사>.sessions[n]  : n번째 상담 (0부터)
     DIALOGUE.ko.fallback              : 준비된 상담이 없을 때 쓰는 기본 상담
   노드(node)
     lines   : 상담사 대사. 문자열 또는 { text, pause(ms), cond }
     choices : 플레이어 선택지 { text, next, set:[플래그], stage:n, cond }
     next    : 다음 노드 / branch : [{ cond, next }] 조건 분기(마지막은 cond 없이)
     set, stage : 이 노드에 들어갈 때 적용할 플래그와 의심 단계
     end:true + memos:[{ cond, text }] : 상담 종료와 상담사 내부 메모
   조건(cond): { flag }, { not }, { stageMin }, { stageMax }, { all:[] }, { or:[] }
   {claire}, {claireFull}, {player} 등은 한국어 발음으로 자동 치환된다.
   ========================================================== */
window.DIALOGUE = window.DIALOGUE || {};
window.DIALOGUE.ko = {

  /* ---------------------------------------------------------
     Claire Bennett : 불안 및 스트레스 상담. 부드럽고 공감 중심.
     --------------------------------------------------------- */
  claire: {
    sessions: [
      {
        start: "n1",
        nodes: {
          n1: {
            lines: [
              "처음 뵙겠습니다, {player} 님. 저는 {claireFull}입니다ㅎㅎ 오늘 상담을 신청해 주셔서 감사해요.",
              { text: "신청서에 주변 사람이나 상황을 계속 의심하게 된다고 적어 주셨습니다. 그 불안한 마음도 판단하지 않고 천천히 함께 살펴보겠습니다.", cond: { reasonAny: ["paranoia"] } },
              { text: "신청서에 불안이나 공황을 적어 주셨습니다. 몸이 먼저 반응하는 순간이 있었다면 나중에 천천히 이야기해 주세요.", cond: { reasonAny: ["anxiety", "panic"], reasonNone: ["paranoia"] } },
              { text: "신청서에 사람과 가깝게 지내는 것이 힘들다고 적어 주셨습니다. 관계 이야기는 편한 만큼만 해 주셔도 됩니다.", cond: { reasonAny: ["relations"], reasonNone: ["paranoia", "anxiety", "panic"] } },
              "편안한 마음으로 이야기하셔도 괜찮아요. 음... 먼저, 오늘은 어떤 이유로 상담을 신청하게 되셨나요?"
            ],
            choices: [
              { text: "요즘 계속 우울하고, 아무것도 하고 싶지 않습니다.", next: "n2", set: ["low_mood"] },
              { text: "이유는 잘 모르겠습니다. 모든 것이 텅 비어 있는 느낌입니다.", next: "n2", set: ["empty_feeling"] },
              { text: "요즘 잠도 잘 안 오고... 그냥 다 귀찮아요.", next: "n2", set: ["low_mood"] },
              { text: "솔직히 저도 잘 모르겠어요ㅎㅎ 그냥 누군가랑 얘기해 보고 싶었어요.", next: "n2", set: ["empty_feeling"] }
            ]
          },
          n2: {
            lines: [
              { text: "많이 지치셨겠어요... 말씀해 주셔서 고맙습니다.", cond: { flag: "low_mood" } },
              { text: "텅 비어 있는 느낌이라고 하셨군요... 쉽게 설명하기 어려운 감정이지요.", cond: { flag: "empty_feeling" } },
              "이런 상태가 시작된 지는 얼마나 되셨나요?"
            ],
            choices: [
              { text: "몇 달 정도 된 것 같습니다.", next: "n3" },
              { text: "정확히 언제부터인지 모르겠습니다. 어느 순간부터 그랬습니다.", next: "n3", set: ["memory_gap_vague"] },
              { text: "2주 정도 그랬던 것 같기도 하고요... 잘 모르겠어요.", next: "n2y" }
            ]
          },
          n3: {
            lines: [
              "이야기해 주셔서 고마워요. 음... 한 가지만 조심스럽게 여쭙겠습니다.",
              "이런 상태가 이어지는 동안, 스스로를 해치고 싶다는 생각이 든 적이 있으신가요?"
            ],
            choices: [
              { text: "아니요, 그런 생각은 없습니다.", next: "n4", set: ["safety_ok"] },
              { text: "잘 모르겠습니다. 모든 것이 의미 없게 느껴질 때가 있습니다.", next: "n3b", set: ["safety_unsure"] }
            ]
          },
          n3b: {
            lines: [
              "솔직하게 말씀해 주셔서 감사합니다. 그런 감정이 심해지거나 안전이 걱정되실 때는 혼자 견디지 마시고, 지역의 긴급 상담 서비스나 가까운 사람에게 바로 연락해 주시기 바랍니다.",
              "다음 상담에서도 이 부분을 계속 살펴보겠습니다."
            ],
            next: "n4"
          },
          n4: {
            lines: [
              { text: "알겠습니다. 상황이 달라지면 언제든 말씀해 주세요.", cond: { flag: "safety_ok" } },
              "곁에서 힘이 되어 주는 사람은 있으신가요? 가족이나 친구처럼요."
            ],
            choices: [
              { text: "오래된 친구가 있었습니다.", next: "n5", set: ["friend_mentioned"], stage: 2 },
              { text: "지금은 딱히 없는 것 같습니다.", next: "n6", set: ["alone_feeling"] },
              { text: "가족이 있긴 한데... 자주 연락하진 않아요.", next: "n6", set: ["alone_feeling"] }
            ]
          },
          n5: {
            lines: ["'있었다'고 말씀하셨네요... 그분은 어떤 분이었나요?"],
            choices: [
              { text: "저를 이해해 주던 유일한 사람이었습니다.", next: "n5b", set: ["friend_understood"] },
              { text: "소중한 사람이었는데, 이상하게 구체적인 기억이 나지 않습니다.", next: "n5b", set: ["friend_blur", "memory_gap"] },
              { text: "같이 있으면 말을 안 해도 편한 사람이었어요.", next: "n5b", set: ["friend_understood"] }
            ]
          },
          n5b: {
            lines: [
              { text: "그렇게 소중한 분이셨군요...", cond: { flag: "friend_understood" } },
              { text: "기억이 흐릿하다는 사실이 더 마음 아프게 느껴지실 수도 있겠습니다.", cond: { flag: "friend_blur" } },
              "지금은 그분과 연락하고 지내시나요?"
            ],
            choices: [
              { text: "언제부터인가 연락이 끊겼습니다. 왜 그랬는지는 기억나지 않습니다.", next: "n7", set: ["friend_unknown_disappearance", "memory_gap"] },
              { text: "그 이야기는 아직 하고 싶지 않습니다.", next: "n5c" }
            ]
          },
          n5c: {
            lines: ["알겠어요ㅎㅎ 이야기하고 싶어지실 때 말씀해 주세요. 서두르지 않으셔도 됩니다."],
            next: "n7"
          },
          n6: {
            lines: ["그렇겠군요... 혼자라고 느끼는 시간이 길었을 것 같아요."],
            next: "n7"
          },
          n7: {
            lines: [
              "오늘 이야기해 주셔서 감사합니다ㅎㅎ 이렇게 대화 나누는 것도 쉽지 않았을 텐데요.",
              "다음 상담까지 규칙적인 수면과 식사를 챙기시고, 짧게라도 일기를 써 보시기를 권해 드립니다."
            ],
            end: true,
            memos: [
              { cond: { flag: "friend_mentioned" }, text: "내담자가 오래된 친구를 '있었다'는 과거형으로 언급. 애착이 강해 보임. 연락이 끊긴 경위는 기억하지 못함. 다음 상담에서 관계 이야기를 이어갈 것." },
              { cond: { flag: "safety_unsure" }, text: "공허감 호소. 안전 관련 응답이 불분명했음. 다음 상담에서 재확인." },
              { text: "공허감과 무기력 호소. 곁에 의지할 사람이 부족하다고 느끼는 듯함. 정서 변화 추적 예정." }
            ]
          }
        }
      }
    ]
  },

  /* ---------------------------------------------------------
     Daniel Brooks : 생활 습관 및 행동 관리. 간결하고 사실 중심.
     --------------------------------------------------------- */
  daniel: {
    sessions: [
      {
        start: "d1",
        nodes: {
          d1: {
            lines: [
              "처음 뵙겠습니다, {player} 님. {danielFull}입니다. 저는 생활 습관을 중심으로 상담을 진행합니다.",
              { text: "신청서에 수면 문제를 적어 주셨습니다. 수면 시간부터 확인하겠습니다.", cond: { reasonAny: ["sleep"] } },
              { text: "신청서에 무기력이나 집중력 저하를 적어 주셨습니다. 하루의 구조부터 살펴보겠습니다.", cond: { reasonAny: ["fatigue", "focus"], reasonNone: ["sleep"] } },
              { text: "신청서에 분노 조절의 어려움을 적어 주셨습니다. 어떤 상황에서 반복되는지 기록으로 확인해 보겠습니다.", cond: { reasonAny: ["anger"], reasonNone: ["sleep", "fatigue", "focus"] } },
              "먼저 평소 하루 일과부터 확인하겠습니다. 보통 몇 시에 일어나십니까?"
            ],
            choices: [
              { text: "대체로 아침에 일어납니다.", next: "d2" },
              { text: "일정하지 않습니다. 하루가 어떻게 지나갔는지 모를 때도 있습니다.", next: "d2", set: ["time_loss"], stage: 2 },
              { text: "요즘은 점심 다 돼서 일어나는 날이 많습니다.", next: "d2" }
            ]
          },
          d2: {
            lines: [
              { text: "하루가 지나간 것을 모른다는 말씀이군요... 기록해 두겠습니다.", cond: { flag: "time_loss" } },
              "수면은 어떻습니까? 잠드는 데 시간이 걸립니까?"
            ],
            choices: [
              { text: "잠은 드는 편이지만 개운하지 않습니다.", next: "d3" },
              { text: "자주 깨고, 깼을 때 시간이 꽤 지나 있기도 합니다.", next: "d3", set: ["time_loss"], stage: 2 },
              { text: "잠드는 데 한두 시간은 걸리는 것 같습니다...", next: "d3" }
            ]
          },
          d3: {
            lines: ["식사와 활동량은 어떻습니까?"],
            choices: [
              { text: "식사는 거르는 날이 많고, 대부분 누워서 지냅니다.", next: "d4" },
              { text: "그럭저럭 챙기는 편입니다.", next: "d4" },
              { text: "하루 한 끼 정도요. 배가 별로 안 고파서...", next: "d4" }
            ]
          },
          d4: {
            lines: ["집에서는 주로 무엇을 하며 시간을 보냅니까?"],
            choices: [
              { text: "집 안을 정리하곤 합니다. 언제 샀는지 기억나지 않는 물건이 있기도 합니다.", next: "d5", set: ["unknown_items"] },
              { text: "특별한 것은 없습니다. 쉬는 시간이 대부분입니다.", next: "d5" },
              { text: "창밖을 자주 보곤 합니다. 그러다 보면 시간이 금방 갑니다.", next: "d5", set: ["time_loss"] }
            ]
          },
          d5: {
            lines: [
              { text: "기억나지 않는 물건이 있다는 점도 기록하겠습니다. 인벤토리 메뉴에서 집 안 물품을 확인해 보시기 바랍니다.", cond: { flag: "unknown_items" } },
              "이 서비스에서는 이용자의 행동이 자동으로 기록됩니다. 활동 기록 메뉴에서 확인하실 수 있습니다.",
              "다음 상담에서는 본인의 보고와 기록을 함께 비교해 보겠습니다. 괜찮으십니까?"
            ],
            choices: [
              { text: "네, 괜찮습니다.", next: "d6" },
              { text: "기록이 정확하지 않으면 어떻게 합니까?", next: "d5b" }
            ]
          },
          d5b: {
            lines: ["그런 경우에도 의미가 있습니다. 기록과 기억이 다르다면, 그 차이가 단서가 됩니다."],
            next: "d6"
          },
          d6: {
            lines: ["오늘은 여기까지 하겠습니다. 오늘부터 하루 일과를 최대한 규칙적으로 보내 보시기 바랍니다."],
            end: true,
            memos: [
              { cond: { flag: "time_loss" }, text: "자기 보고에서 시간 경과 인식의 불균형 확인. 활동 기록과 대조 필요." },
              { cond: { flag: "unknown_items" }, text: "출처를 모르는 물품 진술. 인벤토리 확인 요청함." },
              { text: "일반 생활 습관 상담. 특이 사항 없음." }
            ]
          }
        }
      }
    ]
  },

  /* ---------------------------------------------------------
     Emily Carter : 기억 및 인지 관련 상담. 확인 질문 위주.
     --------------------------------------------------------- */
  emily: {
    sessions: [
      {
        start: "e1",
        nodes: {
          e1: {
            lines: [
              "처음 뵙겠습니다, {player} 님. {emilyFull}입니다. 저는 기억과 인지에 관한 상담을 맡고 있습니다.",
              { text: "신청서에 기억이 끊기는 느낌을 적어 주셨습니다. 오늘 확인하는 질문과 직접 이어지는 내용입니다.", cond: { reasonAny: ["memory"] } },
              { text: "신청서에 주변을 의심하게 된다고 적어 주셨습니다. 그 생각이 맞는지 판단하려는 것이 아니라, 기억과 어떤 관계가 있는지 살펴보려 합니다.", cond: { reasonAny: ["paranoia"], reasonNone: ["memory"] } },
              { text: "신청서에 집중력 저하를 적어 주셨습니다. 기억과 주의는 서로 영향을 주기 때문에 함께 확인하겠습니다.", cond: { reasonAny: ["focus"], reasonNone: ["memory", "paranoia"] } },
              "오늘은 몇 가지를 천천히 확인해 보겠습니다. 최근 일주일 동안 있었던 일 중에서 기억나는 것을 하나만 말씀해 주시겠습니까?"
            ],
            choices: [
              { text: "어제 저녁에 있었던 일은 기억납니다.", next: "e2" },
              { text: "최근 일도 대체로 흐릿합니다.", next: "e2", set: ["recent_blur"] },
              { text: "그저께 장을 봤던 것 같기도 하고... 정확하진 않아요.", next: "e2", set: ["recent_blur"] }
            ]
          },
          e2: {
            lines: [
              "그렇군요... 그렇다면 조금 더 오래된 기억은 어떻습니까? 어린 시절에서 가장 선명한 장면이 있으십니까?"
            ],
            choices: [
              { text: "어린 시절은 비교적 또렷합니다.", next: "e3" },
              { text: "어린 시절도 군데군데 비어 있습니다.", next: "e3", set: ["childhood_blur"] }
            ]
          },
          e3: {
            lines: ["기억이 끊겨 있다고 느끼는 시기가 있으십니까?"],
            choices: [
              { text: "네, 어느 시점부터 한동안이 통째로 비어 있습니다.", next: "e3a", set: ["memory_gap", "gap_acknowledged"], stage: 2 },
              { text: "아니요, 그런 것은 없는 것 같습니다.", next: "e3b", set: ["gap_denied"] }
            ]
          },
          e3a: {
            lines: ["그 시점이... 대략 언제인지 기억하십니까? 정확한 날짜가 아니어도 괜찮습니다."],
            choices: [
              { text: "계절도 정확하지 않습니다. 그냥 어느 순간부터입니다.", next: "e4" },
              { text: "그 무렵 누군가와 함께 있었던 것 같은데, 누구였는지는 흐릿합니다.", next: "e4", set: ["gap_person"] },
              { text: "몇 달은 된 것 같은데... 그 전후가 잘 이어지지 않아요.", next: "e4" }
            ]
          },
          e3b: {
            lines: [
              "알겠습니다. 다만 본인이 인식하지 못하는 공백이 대화 중에 드러나는 경우도 있습니다. 다음 상담에서 같은 질문을 다시 드릴 수 있습니다."
            ],
            next: "e4"
          },
          e4: {
            lines: [
              { text: "이 부분은 기록해 두겠습니다. 같은 질문을 다음에 다시 드렸을 때 답이 달라져도 괜찮습니다. 달라지는 것 자체가 정보가 됩니다.", cond: { flag: "memory_gap" } },
              "마지막으로, 오늘 상담을 시작하기 전의 기분을 한 단어로 표현해 주시겠습니까?"
            ],
            choices: [
              { text: "무기력합니다.", next: "e5" },
              { text: "공허합니다.", next: "e5" },
              { text: "그냥... 좀 피곤해요.", next: "e5" },
              { text: "조금 긴장돼요ㅎㅎ", next: "e5" }
            ]
          },
          e5: {
            lines: [
              "감사합니다ㅎㅎ 오늘 확인한 내용은 상담 기록에 정리해 두겠습니다.",
              "다음 상담 전에 일기를 써 보시면 기억을 정리하는 데 도움이 됩니다."
            ],
            end: true,
            memos: [
              { cond: { flag: "gap_person" }, text: "공백 시기에 '누군가와 함께 있었다'는 진술. 인물은 특정하지 못함. 반복 질문으로 일관성 확인 예정." },
              { cond: { flag: "gap_acknowledged" }, text: "특정 시점 이후의 기억 공백을 스스로 인식. 시점 불명확. 진술의 일관성을 추적할 것." },
              { cond: { flag: "gap_denied" }, text: "공백에 대한 자각 없음. 다음 상담에서 같은 질문으로 재확인." },
              { text: "기억 관련 기초 면담 완료. 특이 사항 없음." }
            ]
          }
        }
      }
    ]
  },

  /* ---------------------------------------------------------
     Adrian Hale : 심리 상담 및 기억 관련 상담. 정중하고 완곡함.
     처음에는 주인공을 알아보지 못한다. 이름(엘리엇)을 듣고 뒤늦게 알아차린다.
     의심은 단정 없이, 말을 고르거나 멈추는 방식으로만 드러난다.
     --------------------------------------------------------- */
  adrian: {
    sessions: [
      /* 1회차 */
      {
        start: "a1",
        nodes: {
          a1: {
            lines: [
              "처음 뵙겠습니다, {player} 님. 저는 {adrianFull}입니다. 편안하게 앉으시고, 오늘은 천천히 이야기를 나누어 보겠습니다.",
              { text: "신청서에 우울감과 무기력이라고 적어 주셨습니다. 그 이야기부터 들어 볼 수 있을까요?", cond: { reasonAny: ["lowMood", "fatigue"] } },
              { text: "신청서에 기억이 끊기는 느낌을 적어 주셨습니다. 그 이야기부터 들어 볼 수 있을까요?", cond: { reasonAny: ["memory"], reasonNone: ["lowMood", "fatigue"] } },
              { text: "신청서를 읽어 보았습니다. 말씀해 주신 어려움 가운데 편하신 것부터 들려주시겠습니까?", cond: { reasonNone: ["lowMood", "fatigue", "memory"] } }
            ],
            choices: [
              { text: "의욕이 없고, 아무것도 느껴지지 않는 날이 많습니다.", next: "a2" },
              { text: "무언가를 잃어버린 것 같은데, 그게 무엇인지 모르겠습니다.", next: "a2", set: ["lost_something"] },
              { text: "잠을 자도 피곤하고... 하루가 그냥 흘러갑니다.", next: "a2" }
            ]
          },
          a2: {
            lines: ["그렇군요... 그런 느낌이 시작된 시기를 짚어 볼 수 있을까요?"],
            choices: [
              { text: "정확히는 모르겠습니다. 어느 시점 이후로 기억이 끊겨 있습니다.", next: "a3", set: ["memory_gap"] },
              { text: "꽤 오래된 것 같습니다.", next: "a3" },
              { text: "몇 주... 아니, 더 됐을지도 모르겠습니다.", next: "a3" }
            ]
          },
          a3: {
            lines: [
              { text: "기억에 관한 어려움은 제가 오랫동안 다뤄 온 주제입니다. 서두르지 않으셔도 됩니다.", cond: { flag: "memory_gap" } },
              "그 무렵, 곁에 있던 사람은 없었습니까?"
            ],
            choices: [
              { text: "오래된 친구가 있었습니다.", next: "a4", set: ["friend_mentioned"] },
              { text: "기억나지 않습니다.", next: "a7" }
            ]
          },
          a4: {
            lines: ["오래된 친구라고요. 어떤 분이었는지, 말씀해 주실 수 있을까요?"],
            choices: [
              { text: "제가 어떤 모습이든 곁에 있어 주던 사람이었습니다.", next: "a5", set: ["friend_understood"] },
              { text: "이름은 엘리엇이었습니다.", next: "a5n", set: ["friend_named"] },
              { text: "이름은 떠오르지 않습니다.", next: "a5" }
            ]
          },
          a5: {
            lines: [
              { text: "곁에 있어 주는 사람이 있었다니, 든든했겠습니다.", cond: { flag: "friend_understood" } },
              { text: "이름이 떠오르지 않는 것도 기억의 공백과 관련이 있을 수 있습니다.", cond: { not: "friend_understood" } }
            ],
            next: "a6"
          },
          a5n: {
            set: ["adrian_noticed"],
            stage: 2,
            lines: [
              { text: "엘리엇…", pause: 1700 },
              { text: "…이라고 하셨습니까.", pause: 1500 },
              "아, 실례했습니다. 아는 이름과 같아서요. 흔한 이름은 아니라서 잠시 놀랐습니다. 계속 말씀해 주시겠습니까?"
            ],
            next: "a6"
          },
          a6: {
            lines: ["그분과는 지금도 연락을 하십니까?"],
            choices: [
              { text: "연락이 끊긴 지 오래입니다. 왜 끊겼는지 기억나지 않습니다.", next: "a7", set: ["friend_unknown_disappearance"] },
              { text: "…이야기하고 싶지 않습니다.", next: "a7" }
            ]
          },
          a7: {
            lines: [
              { text: "……", pause: 1800, cond: { flag: "adrian_noticed" } },
              { text: "오늘은 여기까지 하는 것이 좋겠습니다. 다음 상담도 제가 맡도록 하겠습니다.", cond: { flag: "adrian_noticed" } },
              { text: "오늘 이야기해 주셔서 감사합니다. 쉽지 않은 이야기였을 텐데요. 다음 상담에서 이어서 이야기하겠습니다.", cond: { not: "adrian_noticed" } }
            ],
            end: true,
            memos: [
              { cond: { flag: "adrian_noticed" }, text: "내담자 진술 중 아는 이름이 있었음. 동명이인일 가능성이 높음. 추가 확인 필요." },
              { cond: { flag: "friend_mentioned" }, text: "내담자가 오래된 친구를 언급. 기억 공백 시점과 겹침. 경과 관찰." },
              { text: "우울감과 공백감 호소. 일반 상담 진행. 기억 관련 질문은 다음 상담에서 이어갈 것." }
            ]
          }
        }
      },

      /* 2회차 : 1회차에서 이름을 들었는지(의심 단계 2 이상)에 따라 갈라진다. */
      {
        start: "b0",
        nodes: {
          b0: {
            branch: [
              { cond: { stageMin: 2 }, next: "b1n" },
              { next: "b1" }
            ]
          },
          b1: {
            lines: ["다시 뵙게 되어 반갑습니다, {player} 님. 지난 한 주는 어떻게 지내셨습니까?"],
            choices: [
              { text: "비슷하게 지냈습니다.", next: "b2" },
              { text: "그 친구 생각이 자주 났습니다.", next: "b2", set: ["friend_thoughts"], cond: { flag: "friend_mentioned" } }
            ]
          },
          b1n: {
            lines: [
              "다시 뵙게 되어 반갑습니다, {player} 님.",
              { text: "지난번에 하신 이야기가 계속 마음에 남았습니다.", pause: 2000 },
              "…상담사가 할 말은 아니군요. 지난 한 주는 어떻게 지내셨습니까?"
            ],
            choices: [
              { text: "비슷하게 지냈습니다.", next: "b2" },
              { text: "그 친구 생각이 자주 났습니다.", next: "b2", set: ["friend_thoughts"], cond: { flag: "friend_mentioned" } }
            ]
          },
          b2: {
            lines: [
              { text: "혹시 그 친구분과… 아니, 먼저 잠은 어떻게 주무시는지부터 들어 보겠습니다.", cond: { stageMin: 2 } },
              { text: "먼저 잠은 어떻게 주무시는지부터 들어 보겠습니다.", cond: { stageMax: 1 } }
            ],
            choices: [
              { text: "잠드는 건 어렵지 않은데, 깨고 나면 개운하지 않습니다.", next: "b3" },
              { text: "자주 깹니다.", next: "b3" }
            ]
          },
          b3: {
            lines: [
              { text: "그렇군요. 오늘은 지난번에 말씀하신 친구분 이야기를 조금 더 해 보고 싶습니다. 괜찮으시겠습니까?", cond: { flag: "friend_mentioned" } },
              { text: "그렇군요. 오늘은 기억이 끊긴 시점의 이야기를 조금 더 해 보고 싶습니다. 괜찮으시겠습니까?", cond: { not: "friend_mentioned" } }
            ],
            choices: [
              { text: "네, 괜찮습니다.", next: "b4" },
              { text: "조금 힘들지만 해 보겠습니다.", next: "b4" }
            ]
          },
          b4: {
            branch: [
              { cond: { flag: "friend_mentioned" }, next: "b5" },
              { next: "b4x" }
            ]
          },
          b4x: {
            lines: ["그 시점 즈음에, 가까이 지내던 사람이 있었는지 다시 한번 떠올려 보시겠습니까?"],
            choices: [
              { text: "…오래된 친구가 있었습니다.", next: "b5", set: ["friend_mentioned"] },
              { text: "여전히 떠오르는 것이 없습니다.", next: "b9" }
            ]
          },
          b5: {
            branch: [
              { cond: { flag: "friend_named" }, next: "b6" },
              { next: "b5q" }
            ]
          },
          b5q: {
            lines: ["그 친구분의 이름은 기억하십니까?"],
            choices: [
              { text: "엘리엇이었습니다.", next: "b5n", set: ["friend_named"] },
              { text: "이름은 떠오르지 않습니다.", next: "b6" }
            ]
          },
          b5n: {
            set: ["adrian_noticed"],
            stage: 2,
            lines: [
              { text: "……", pause: 1600 },
              "엘리엇이라고 하셨군요. 아, 아닙니다. 이야기를 계속하시지요."
            ],
            next: "b6"
          },
          b6: {
            lines: ["그 친구분을 마지막으로 보신 날이 언제인지, 기억하십니까?"],
            choices: [
              { text: "기억나지 않습니다. 그날 이후가 통째로 비어 있습니다.", next: "b7", set: ["last_day_blank"] },
              { text: "평범한 날이었다고 생각합니다. 그 이상은 흐릿합니다.", next: "b7", set: ["last_day_ordinary"] }
            ]
          },
          b7: {
            branch: [
              { cond: { all: [{ flag: "adrian_noticed" }, { flag: "last_day_blank" }] }, next: "b8" },
              { next: "b9" }
            ]
          },
          b8: {
            stage: 3,
            lines: [
              { text: "……", pause: 2300 },
              "그 친구분이 사라졌다는 이야기를, 어떻게 알게 되셨습니까?"
            ],
            choices: [
              { text: "사라졌다는 것만 알고 있습니다. 어떻게 알게 되었는지는 기억나지 않습니다.", next: "b8b", set: ["heard_missing"] },
              { text: "저도 모릅니다. 그냥 알고 있었습니다.", next: "b8b", set: ["heard_missing"] }
            ]
          },
          b8b: {
            lines: [
              { text: "그렇군요.", pause: 2100 },
              "상담사로서 하나만 확인하겠습니다. 이 이야기를 하는 것이 힘들지는 않으십니까?"
            ],
            choices: [
              { text: "슬퍼야 할 것 같은데, 잘 모르겠습니다.", next: "b9" },
              { text: "조금 힘듭니다. 하지만 알고 싶습니다.", next: "b9" }
            ]
          },
          b9: {
            lines: [
              { text: "……", pause: 1900, cond: { stageMin: 3 } },
              { text: "오늘은 여기까지 하겠습니다. 다음 상담까지, 기억나는 것이 있다면 일기에 적어 주시기 바랍니다. 어떤 것이든 좋습니다.", cond: { stageMin: 3 } },
              { text: "오늘도 이야기해 주셔서 감사합니다. 다음 상담까지, 기억나는 것이 있다면 일기에 적어 주시기 바랍니다.", cond: { stageMax: 2 } }
            ],
            end: true,
            memos: [
              { cond: { stageMin: 3 }, text: "진술 일부가 이전에 알고 있던 사실과 겹침. 판단 보류. 기록 대조 예정." },
              { cond: { stageMin: 2 }, text: "이름과 관련한 진술을 재확인. 동명이인 여부 확인 필요." },
              { text: "경과 관찰. 기억이 끊긴 시점 이후의 진술을 추가로 확인할 것." }
            ]
          }
        }
      }
    ]
  },

  /* 준비된 상담이 없는 회차에서 쓰는 기본 상담 */
  fallback: {
    start: "f1",
    nodes: {
      f1: {
        lines: ["다시 뵙게 되어 반갑습니다, {player} 님. 오늘은 지난 상담 이후에 어떻게 지내셨는지 들어 보겠습니다."],
        choices: [
          { text: "비슷하게 지냈습니다.", next: "f2" },
          { text: "조금 달라진 것이 있습니다.", next: "f2" }
        ]
      },
      f2: {
        lines: ["말씀해 주셔서 감사합니다. 오늘은 여기까지 하겠습니다."],
        end: true,
        memos: [{ text: "정기 면담. 특이 사항 없음." }]
      }
    }
  }
};
