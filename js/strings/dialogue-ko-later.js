/* ==========================================================
   strings/dialogue-ko-later.js : 상담 2~4회차 대사 (한국어, 번역투)
   dialogue-ko.js 의 1회차 뒤에 이어 붙는다. (Adrian 2회차는 dialogue-ko.js 에 있고, 여기에는 3·4회차)
   형식과 조건 문법은 dialogue-ko.js 맨 위 설명과 같다.
   이 파일에서 추가로 쓰는 조건:
     { survey:"sleep", lte:2 } / { survey:"mood", gte:4 }  : 가장 최근 설문 답
     { noSurvey:true }                                     : 아직 설문을 한 번도 쓰지 않음
     { did:"diary" } / { didNot:"meal" }                   : 활동 기록에 행동이 있는지
   상담사는 범행이나 사건을 직접 말하지 않는다. 의심은 말끝, 침묵, 질문의 구체성으로만 드러낸다.
   ========================================================== */
(function () {
  const D = window.DIALOGUE.ko;

  /* =========================================================
     Claire Bennett — 2·3·4회차 : 감정의 변화와 관계
     ========================================================= */
  D.claire.sessions.push(
    /* 2회차 */
    {
      start: "c1",
      nodes: {
        c1: {
          lines: [
            "다시 뵙게 되어 반갑습니다, {player} 님. 지난 상담 이후로 어떻게 지내셨는지 들려주시겠어요?",
            { text: "설문에서 기분이 많이 가라앉아 있다고 응답해 주셨습니다. 그 부분부터 이야기해 볼까요?", cond: { survey: "mood", gte: 4 } },
            { text: "설문에는 기분이 비교적 괜찮다고 적어 주셨군요. 그렇게 느끼신 이유가 있을까요?", cond: { survey: "mood", lte: 2 } },
            { text: "아직 설문을 작성하지 않으셨네요. 부담 갖지 않으셔도 됩니다. 이야기로 먼저 나눠 보겠습니다.", cond: { noSurvey: true } }
          ],
          choices: [
            { text: "특별히 달라진 것은 없습니다. 비슷하게 지냈습니다.", next: "c2" },
            { text: "기분이 하루에도 여러 번 바뀝니다.", next: "c2", set: ["mood_swings"] }
          ]
        },
        c2: {
          lines: [
            { text: "하루에도 여러 번이라니, 지치는 일이겠습니다.", cond: { flag: "mood_swings" } },
            "하루 중에서 가장 힘든 시간은 언제인가요?"
          ],
          choices: [
            { text: "밤입니다. 혼자 있을 때요.", next: "c3", set: ["night_hard"] },
            { text: "오히려 사람들과 있을 때입니다.", next: "c3", set: ["people_hard"] }
          ]
        },
        c3: {
          lines: ["감정이 갑자기 바뀌는 순간을 느끼신 적이 있으신가요? 아무 이유 없이요."],
          choices: [
            { text: "네, 평소의 저와 다른 생각이 들 때가 있습니다.", next: "c4", set: ["two_selves"] },
            { text: "아니요, 대체로 일정합니다.", next: "c5" }
          ]
        },
        c4: {
          lines: ["그럴 때 어떤 느낌이 드시는지, 편하게 말씀해 주세요."],
          choices: [
            { text: "서로 다른 사람이 제 안에 있는 것 같습니다.", next: "c4b", set: ["opposing"] },
            { text: "그냥 기분 탓이라고 생각하려고 합니다.", next: "c5" }
          ]
        },
        c4b: {
          lines: [
            "스트레스가 클 때 '다른 사람 같다'고 느끼는 분은 적지 않습니다. 그 말만으로 어떤 진단을 내리지는 않습니다.",
            "다만 그런 순간이 올 때마다 기록해 두시면, 우리가 패턴을 함께 볼 수 있습니다."
          ],
          next: "c5"
        },
        c5: {
          branch: [
            { cond: { flag: "friend_mentioned" }, next: "c5f" },
            { next: "c6" }
          ]
        },
        c5f: {
          lines: ["지난번에 말씀하신 오랜 친구분은 요즘도 생각이 나시나요?"],
          choices: [
            { text: "자주 생각납니다. 그리운 것도 같고, 다른 감정도 섞여 있습니다.", next: "c6", set: ["friend_miss"] },
            { text: "생각하려고 하면 머리가 아파옵니다.", next: "c6", set: ["friend_pain"] }
          ]
        },
        c6: {
          lines: [
            "오늘 이야기해 주셔서 감사합니다.",
            "다음 상담까지 하루에 한 번, 지금의 기분을 한 문장으로 일기에 적어 보시기 바랍니다."
          ],
          end: true,
          memos: [
            { cond: { flag: "opposing" }, text: "'안에 서로 다른 사람이 있는 것 같다'고 표현. 진단적 해석은 보류. 순간별 정서 변화 기록 요청." },
            { cond: { flag: "friend_pain" }, text: "친구 이야기에서 신체 반응(두통) 호소. 접근 속도를 늦출 것." },
            { cond: { flag: "friend_miss" }, text: "친구에 대한 그리움과 다른 정서가 함께 있다고 진술. 다음 상담에서 구분해 볼 것." },
            { text: "정서 기복과 야간 불안 확인. 일기 쓰기 과제 부여." }
          ]
        }
      }
    },

    /* 3회차 */
    {
      start: "c1",
      nodes: {
        c1: {
          lines: [
            "다시 만나 반갑습니다, {player} 님. 오늘은 지난 두 번의 상담에서 말씀하신 감정들을 함께 정리해 보고 싶습니다.",
            { text: "친구분 이야기를 하실 때 그리움과 함께 불편한 감정도 있다고 하셨습니다.", cond: { flag: "friend_miss" } },
            { text: "친구분 이야기를 하면 머리가 아파온다고 하셨습니다.", cond: { flag: "friend_pain" } },
            { text: "'안에 서로 다른 사람이 있는 것 같다'고 표현하셨던 것도 기억하고 있습니다.", cond: { flag: "opposing" } }
          ],
          choices: [
            { text: "네, 그렇게 말씀드렸습니다.", next: "c2" },
            { text: "제가 정말 그렇게 말했는지, 확신이 서지 않습니다.", next: "c2", set: ["doubt_own_words"] }
          ]
        },
        c2: {
          lines: [
            { text: "기억이 확실하지 않다고 느끼는 것도 말씀해 주신 소중한 정보입니다.", cond: { flag: "doubt_own_words" } },
            "한 가지 여쭤보겠습니다. 감정이 상황과 어울리지 않는다고 느낀 적이 있으신가요? 예를 들어 슬퍼야 할 때 오히려 편안하거나, 웃음이 날 때요."
          ],
          choices: [
            { text: "네, 가끔 그렇습니다. 그런 제가 낯섭니다.", next: "c3", set: ["incongruent"], stage: 3 },
            { text: "아니요, 그런 적은 없습니다.", next: "c4" }
          ]
        },
        c3: {
          lines: [
            { text: "…….", pause: 1600 },
            "솔직하게 말씀해 주셔서 고맙습니다. 그런 순간을 떠올리는 것이 쉽지 않았을 텐데요.",
            "그 낯선 감정이 들 때, 몸은 어떤 반응을 보이나요?"
          ],
          choices: [
            { text: "가슴이 서늘해지면서, 동시에 이상하게 가벼워집니다.", next: "c3b", set: ["cold_light"] },
            { text: "잘 기억나지 않습니다. 지나고 나면 흐릿합니다.", next: "c4", set: ["blur_after"] }
          ]
        },
        c3b: {
          lines: [
            "서늘함과 가벼움이 함께 온다는 말씀이군요. 상반된 느낌이 한꺼번에 오는 것은 혼란스러울 수 있습니다.",
            "혼자 해석하려 하지 않으셔도 됩니다. 여기에서 함께 천천히 살펴보겠습니다."
          ],
          next: "c4"
        },
        c4: {
          lines: [
            "한 사람에게 상반된 감정이 함께 있는 것은 드물지 않습니다. 다만 어느 한쪽이 통째로 지워져 있다면, 그 이유를 함께 보고 싶습니다.",
            "오늘은 여기까지 하겠습니다. 이번 주에는 기분이 바뀌는 순간마다 시각과 장소를 일기에 적어 보시기 바랍니다."
          ],
          end: true,
          memos: [
            { cond: { flag: "cold_light" }, text: "정서 불일치 호소. 상황과 맞지 않는 정서를 낯설게 느낌. 상반된 감각이 동시에 발생. 해석은 보류하고 기록 요청." },
            { cond: { flag: "incongruent" }, text: "상황과 어울리지 않는 정서 경험을 인정. 자책 경향 확인. 안전 확인 지속." },
            { text: "정서 일관성 질문에 부정적 응답. 다음 상담에서 같은 질문을 다시 확인." }
          ]
        }
      }
    },

    /* 4회차 */
    {
      start: "c1",
      nodes: {
        c1: {
          lines: [
            "다시 뵙게 되어 반갑습니다, {player} 님. 오늘은 조금 더 깊은 이야기를 해 보려고 합니다. 언제든 멈추고 싶으시면 말씀해 주세요.",
            { text: "먼저 안전에 대해서 한 번 더 여쭙겠습니다. 지난번에 모든 것이 의미 없게 느껴진다고 하셨습니다. 지금은 어떠신가요?", cond: { flag: "safety_unsure" } }
          ],
          choices: [
            { text: "괜찮습니다. 이야기해 보고 싶습니다.", next: "c2" },
            { text: "솔직히 두렵습니다. 하지만 해 보겠습니다.", next: "c2", set: ["afraid"] }
          ]
        },
        c2: {
          lines: [
            { text: "두렵다고 말씀해 주신 것만으로도 큰 용기입니다.", cond: { flag: "afraid" } },
            "그 친구분이 보이지 않게 되었다는 것을 알았을 때, 어떤 기분이 드셨는지 기억하십니까?"
          ],
          choices: [
            { text: "기억나지 않습니다. 그 부분에는 아무 감정도 남아 있지 않습니다.", next: "c3", set: ["no_feeling"] },
            { text: "슬퍼야 한다는 것은 압니다. 그런데 슬픔이 어디 있는지 모르겠습니다.", next: "c3", set: ["sadness_missing"] }
          ]
        },
        c3: {
          lines: [
            { text: "…….", pause: 1500 },
            { text: "감정이 남아 있지 않다고 느끼는 것은, 감정이 없다는 뜻이 아닐 수도 있습니다.", cond: { flag: "no_feeling" } },
            { text: "슬픔이 어디 있는지 모르겠다는 말씀이 마음에 남습니다.", cond: { flag: "sadness_missing" } },
            "그 감정은 지금 접근할 수 없는 곳에 있을 수 있습니다. 억지로 열 필요는 없습니다.",
            "기억에 관한 부분은 에이드리언 선생님이나 에밀리 선생님과 이야기해 보시는 것도 도움이 될 수 있습니다. 어떻게 생각하세요?"
          ],
          choices: [
            { text: "그렇게 해 보겠습니다.", next: "c4" },
            { text: "클레어 선생님과 계속 이야기하고 싶습니다.", next: "c4", set: ["stay_with_claire"] }
          ]
        },
        c4: {
          lines: [
            { text: "고맙습니다. 저는 계속 곁에 있겠습니다.", cond: { flag: "stay_with_claire" } },
            "오늘 말씀해 주신 이야기는 소중히 다루겠습니다. 이번 주에는 충분히 쉬시고, 무리해서 떠올리려 하지 않으셔도 됩니다."
          ],
          end: true,
          memos: [
            { cond: { flag: "sadness_missing" }, text: "친구의 부재에 대한 슬픔이 '어디 있는지 모르겠다'고 진술. 정서가 비어 있음. 억지로 접근하지 않고, 기억 전문 상담사 연계를 권유." },
            { cond: { flag: "no_feeling" }, text: "친구의 부재와 관련된 감정이 '남아 있지 않다'고 진술. 감정의 부재인지 접근 불가인지 구분 필요." },
            { text: "관계와 정서 면담 종료." }
          ]
        }
      }
    }
  );

  /* =========================================================
     Daniel Brooks — 2·3·4회차 : 기록과 보고의 대조
     ========================================================= */
  D.daniel.sessions.push(
    /* 2회차 */
    {
      start: "d1",
      nodes: {
        d1: {
          lines: [
            "다시 뵙겠습니다, {player} 님. 오늘은 약속한 대로 활동 기록과 본인 보고를 비교해 보겠습니다.",
            { text: "설문에서 수면 점수가 낮았습니다. 그 점부터 확인하겠습니다.", cond: { survey: "sleep", lte: 2 } },
            { text: "설문에서는 수면이 괜찮다고 하셨습니다. 기록과 맞는지 보겠습니다.", cond: { survey: "sleep", gte: 4 } },
            { text: "아직 설문을 작성하지 않으셨더군요. 다음에는 상담 전에 작성해 주시기 바랍니다.", cond: { noSurvey: true } },
            { text: "기록을 보면 일기를 쓰신 흔적이 있습니다. 좋은 신호입니다.", cond: { did: "diary" } },
            { text: "기록상 일기를 쓰신 흔적은 없습니다.", cond: { didNot: "diary" } },
            { text: "식사는 기록에 있습니다.", cond: { did: "meal" } },
            { text: "식사 기록은 보이지 않습니다.", cond: { didNot: "meal" } }
          ],
          choices: [
            { text: "기록이 맞는 것 같습니다.", next: "d2" },
            { text: "기록에 없는 일을 한 것 같은 느낌이 듭니다.", next: "d2", set: ["feels_unrecorded"], stage: 2 }
          ]
        },
        d2: {
          lines: [
            { text: "기록에 없는 일을 한 것 같다고 하셨습니다. 그 느낌이 구체적으로 어떤 것인지 말씀해 주시겠습니까?", cond: { flag: "feels_unrecorded" } },
            { text: "알겠습니다. 그렇다면 하루 중 시간이 가장 빨리 지나가는 때는 언제입니까?", cond: { not: "feels_unrecorded" } }
          ],
          choices: [
            { text: "저녁부터 밤 사이입니다. 정신을 차리면 시간이 많이 지나 있습니다.", next: "d3", set: ["evening_loss"] },
            { text: "딱히 정해져 있지 않습니다.", next: "d3" }
          ]
        },
        d3: {
          lines: [
            { text: "저녁부터 밤 사이라고 기록하겠습니다. 이 시간대를 중심으로 다음 기록을 보겠습니다.", cond: { flag: "evening_loss" } },
            "과제를 하나 드리겠습니다. 오늘부터 잠들기 전에 그날 한 일을 세 가지만 적어 보십시오. 활동 기록과 대조하는 데 쓰겠습니다."
          ],
          end: true,
          memos: [
            { cond: { flag: "evening_loss" }, text: "저녁~밤 시간대에 시간 인식 손실 보고. 활동 기록과의 대조 대상." },
            { cond: { flag: "feels_unrecorded" }, text: "'기록에 없는 일을 한 느낌' 진술. 해당 시각 활동 기록 재확인." },
            { text: "기록과 보고 대체로 일치. 수면 습관 개선 과제 부여." }
          ]
        }
      }
    },

    /* 3회차 */
    {
      start: "d1",
      nodes: {
        d1: {
          lines: [
            "다시 뵙겠습니다, {player} 님. 오늘은 집 안의 물품에 대해 확인하겠습니다.",
            { text: "지난번에 출처를 모르는 물품이 있다고 하셨습니다. 인벤토리 메뉴와 실제 기억을 대조해 보셨습니까?", cond: { flag: "unknown_items" } },
            { text: "일상 물품을 기록하는 인벤토리 메뉴를 확인해 보셨습니까?", cond: { not: "unknown_items" } }
          ],
          choices: [
            { text: "대조해 봤습니다. 낯선 물건이 있었습니다.", next: "d2", set: ["unfamiliar_item"], stage: 3 },
            { text: "아직 확인하지 않았습니다.", next: "d2", set: ["not_checked"] }
          ]
        },
        d2: {
          lines: [
            { text: "구입 기록이 없다면 두 가지입니다. 누군가 들여놓았거나, 본인이 기억하지 못하는 것입니다. 어느 쪽이든 기록해 두겠습니다.", cond: { flag: "unfamiliar_item" } },
            { text: "확인을 부탁드립니다. 물건은 거짓말을 하지 않으니까요.", cond: { flag: "not_checked" } },
            "그 물건을 처음 발견한 것은 언제였습니까?"
          ],
          choices: [
            { text: "어느 날 정리하다가 발견했습니다. 날짜는 모르겠습니다.", next: "d3" },
            { text: "원래부터 있던 것 같기도 한데, 확실하지 않습니다.", next: "d3", set: ["seems_always_there"] }
          ]
        },
        d3: {
          lines: [
            "알겠습니다. 오늘 이야기한 물품 목록을 일기에도 한 번 적어 보십시오. 기록은 기억보다 오래갑니다.",
            { text: "그리고 본인이 '원래부터 있던 것 같다'고 느끼는 것도 중요한 정보입니다.", cond: { flag: "seems_always_there" } }
          ],
          end: true,
          memos: [
            { cond: { flag: "unfamiliar_item" }, text: "출처 불명의 물품을 직접 확인함. 구입 기록 없음. 발견 시점 불명확. 추가 확인 필요." },
            { cond: { flag: "not_checked" }, text: "물품 대조 미실시. 다음 상담에서 재확인." },
            { text: "물품 관련 면담 종료." }
          ]
        }
      }
    },

    /* 4회차 */
    {
      start: "d1",
      nodes: {
        d1: {
          lines: [
            "다시 뵙겠습니다, {player} 님. 오늘은 활동 기록에서 비어 있는 시간에 대해 이야기하겠습니다.",
            { text: "기록에는 하루 중 아무 활동도 남지 않은 시간대가 있습니다. 본인 보고로는 그 시간에 무엇을 하셨습니까?", cond: { flag: "evening_loss" } },
            { text: "기록과 보고가 완전히 맞지 않는 시간대가 있는지 확인하겠습니다. 그런 시간이 있다고 느끼십니까?", cond: { not: "evening_loss" } }
          ],
          choices: [
            { text: "집에 있었습니다. 쉬고 있었다고 생각합니다.", next: "d2" },
            { text: "어디에 있었는지 모르겠습니다.", next: "d2", set: ["lost_hours"], stage: 3 }
          ]
        },
        d2: {
          lines: [
            { text: "…알겠습니다. 모른다는 것은 비난받을 일이 아닙니다. 다만 사실로 기록해야 합니다.", cond: { flag: "lost_hours" } },
            { text: "집에 있었다는 진술과 활동 기록이 일치하는지는 계속 확인하겠습니다.", cond: { not: "lost_hours" } },
            "마지막으로, 일기에 쓴 내용과 실제로 한 일이 어긋난 적이 있습니까?"
          ],
          choices: [
            { text: "일기에 쓰지 않은 내용이 적혀 있었던 것 같습니다.", next: "d3", set: ["diary_changed"], stage: 3 },
            { text: "그런 적은 없습니다.", next: "d3" }
          ]
        },
        d3: {
          lines: [
            { text: "…….", pause: 1400, cond: { flag: "diary_changed" } },
            { text: "그 부분은 중요하게 기록하겠습니다. 가능하면 그 페이지를 그대로 보관해 두십시오.", cond: { flag: "diary_changed" } },
            "오늘은 여기까지 하겠습니다. 다음에는 기록과 진술을 함께 놓고 정리해 보겠습니다."
          ],
          end: true,
          memos: [
            { cond: { flag: "diary_changed" }, text: "일기 내용이 본인이 쓰지 않은 내용으로 바뀌어 있었다고 진술. 사실 여부를 판단할 수 없음. 해당 페이지 보관 지시." },
            { cond: { flag: "lost_hours" }, text: "특정 시간대에 어디에 있었는지 모른다고 진술. 활동 기록 공백과 일치. 원인은 단정하지 않음." },
            { text: "기록과 진술의 불일치는 현재까지 확인되지 않음." }
          ]
        }
      }
    }
  );

  /* =========================================================
     Emily Carter — 2·3·4회차 : 반복 질문과 진술의 일관성
     ========================================================= */
  D.emily.sessions.push(
    /* 2회차 */
    {
      start: "e1",
      nodes: {
        e1: {
          lines: [
            "다시 뵙겠습니다, {player} 님. 오늘은 지난번과 같은 질문을 몇 가지 다시 드리겠습니다. 이유는 나중에 설명드리겠습니다.",
            { text: "설문에서 기억이 끊긴다는 항목에 높은 점수를 주셨습니다.", cond: { survey: "gap", gte: 4 } },
            "기억이 끊겨 있다고 느끼는 시기가 있으십니까?"
          ],
          choices: [
            { text: "있습니다.", next: "e2", set: ["now_yes"] },
            { text: "없습니다.", next: "e2", set: ["now_no"] }
          ]
        },
        e2: {
          branch: [
            { cond: { all: [{ flag: "gap_acknowledged" }, { flag: "now_no" }] }, next: "e2a" },
            { cond: { all: [{ flag: "gap_denied" }, { flag: "now_yes" }] }, next: "e2b" },
            { next: "e3" }
          ]
        },
        e2a: {
          lines: [
            "지난번에는 기억이 끊긴 시기가 있다고 하셨습니다. 오늘은 없다고 하셨는데, 어떻게 달라졌는지 말씀해 주시겠습니까?"
          ],
          choices: [
            { text: "그 사이에 정리가 되었다고 생각합니다.", next: "e3", set: ["answer_changed"], stage: 3 },
            { text: "지난번에 제가 그렇게 말했는지 확신이 없습니다.", next: "e3", set: ["answer_changed", "doubt_own_words"], stage: 3 }
          ]
        },
        e2b: {
          lines: [
            "지난번에는 없다고 하셨는데, 오늘은 있다고 하셨습니다. 그 사이에 무언가 달라졌습니까?"
          ],
          choices: [
            { text: "다시 생각해 보니 있는 것 같습니다.", next: "e3", set: ["answer_changed"], stage: 3 },
            { text: "…잘 모르겠습니다.", next: "e3", set: ["answer_changed"], stage: 3 }
          ]
        },
        e3: {
          branch: [
            { cond: { flag: "gap_person" }, next: "e3p" },
            { next: "e4" }
          ]
        },
        e3p: {
          lines: ["지난번에 공백의 시기에 누군가와 함께 있었던 것 같다고 하셨습니다. 그 사람에 대해 떠오르는 것이 있습니까?"],
          choices: [
            { text: "목소리 정도입니다. 얼굴은 떠오르지 않습니다.", next: "e4", set: ["person_voice"] },
            { text: "아무것도 떠오르지 않습니다.", next: "e4", set: ["person_nothing"] }
          ]
        },
        e4: {
          lines: [
            { text: "같은 질문에 답이 달라진 것은 문제가 아닙니다. 달라졌다는 사실이 기억의 상태를 보여 줍니다.", cond: { flag: "answer_changed" } },
            { text: "같은 질문에 같은 답을 하셨습니다. 일관성은 중요한 정보입니다.", cond: { not: "answer_changed" } },
            "오늘은 여기까지 하겠습니다. 다음 상담에서는 진술을 시간순으로 놓고 정리해 보겠습니다."
          ],
          end: true,
          memos: [
            { cond: { flag: "answer_changed" }, text: "동일 질문에 대한 응답이 이전과 상반됨. 본인은 변화를 인지하거나 모름. 반복 확인 필요." },
            { cond: { flag: "person_voice" }, text: "공백 시기의 동반자에 대해 '목소리'만 회상. 시각적 정보 없음." },
            { text: "진술의 일관성 확인. 특이 사항 없음." }
          ]
        }
      }
    },

    /* 3회차 */
    {
      start: "e1",
      nodes: {
        e1: {
          lines: [
            "다시 뵙겠습니다, {player} 님. 오늘은 지금까지의 진술을 시간순으로 놓아 보겠습니다.",
            "가장 마지막으로 선명하게 기억나는 장면은 무엇입니까?"
          ],
          choices: [
            { text: "누군가와 함께 있던 장면입니다. 장소는 흐릿합니다.", next: "e2", set: ["last_with_someone"] },
            { text: "평범한 일상이었습니다. 그 뒤가 이어지지 않습니다.", next: "e2", set: ["last_ordinary"] }
          ]
        },
        e2: {
          lines: [
            "알겠습니다. 그렇다면 그 다음으로 기억나는 장면은 무엇입니까?"
          ],
          choices: [
            { text: "한참 뒤, 일상으로 돌아와 있던 순간입니다.", next: "e3" },
            { text: "무언가 손에 묻어 있던 것 같은 느낌이 있습니다.", next: "e2b", set: ["hand_feeling"], stage: 3 }
          ]
        },
        e2b: {
          lines: [
            { text: "…….", pause: 1500 },
            "'느낌'이라고 하셨습니다. 시각이나 소리는 함께 기억나십니까?"
          ],
          choices: [
            { text: "아니요, 감각만 남아 있습니다.", next: "e3", set: ["sensation_only"] },
            { text: "잘 모르겠습니다. 더 떠올리고 싶지 않습니다.", next: "e3", set: ["stop_recall"] }
          ]
        },
        e3: {
          lines: [
            { text: "알겠습니다. 더 떠올리지 않으셔도 됩니다. 그 선택도 기록하겠습니다.", cond: { flag: "stop_recall" } },
            "두 장면 사이의 간격을 '공백'이라고 부르겠습니다. 공백의 앞뒤에서 진술이 일관된지 확인하는 것이 저의 일입니다.",
            "공백 안쪽의 내용은 지금 확인하지 않겠습니다. 오늘은 여기까지 하겠습니다."
          ],
          end: true,
          memos: [
            { cond: { flag: "hand_feeling" }, text: "공백 직후 감각 기억(손의 느낌) 진술. 맥락 없음. 해석 금지, 원문 그대로 기록." },
            { cond: { flag: "last_with_someone" }, text: "마지막 선명한 기억은 '누군가와 함께 있던 장면'. 공백의 동반자와 연결 가능. 확인 필요." },
            { text: "공백 전후 진술은 일관됨. 공백 내부는 접근되지 않음." }
          ]
        }
      }
    },

    /* 4회차 */
    {
      start: "e1",
      nodes: {
        e1: {
          lines: [
            "다시 뵙겠습니다, {player} 님. 오늘은 공백이 어디에 모여 있는지 정리해 보겠습니다.",
            "사람, 장소, 시간 중에서 가장 비어 있다고 느끼는 것은 무엇입니까?"
          ],
          choices: [
            { text: "사람입니다. 누구였는지가 비어 있습니다.", next: "e2", set: ["gap_is_person"] },
            { text: "시간입니다. 며칠이 사라진 느낌입니다.", next: "e2", set: ["gap_is_time"] },
            { text: "장소입니다. 어디에 있었는지 모르겠습니다.", next: "e2", set: ["gap_is_place"] }
          ]
        },
        e2: {
          lines: [
            { text: "사람이 비어 있다는 말씀이군요. 지난 상담에서 '누군가와 함께 있었다'고 하신 진술과 이어집니다.", cond: { flag: "gap_is_person" } },
            { text: "시간이 비어 있다는 것은 대니얼 선생님의 기록과 대조해 볼 수 있습니다.", cond: { flag: "gap_is_time" } },
            { text: "장소가 비어 있다면, 집 안의 물품이나 주변 환경이 단서가 될 수 있습니다.", cond: { flag: "gap_is_place" } },
            "한 가지 더 여쭙겠습니다. 공백이 시작된 이후에 달라진 것이 있다면, 무엇입니까? 생활이든 감정이든요."
          ],
          choices: [
            { text: "무언가 가벼워진 느낌입니다. 그리고 그것이 불안합니다.", next: "e3", set: ["lighter_anxious"], stage: 3 },
            { text: "달라진 것은 없는 것 같습니다.", next: "e3" }
          ]
        },
        e3: {
          lines: [
            { text: "가벼워졌고, 그것이 불안하다. 기록하겠습니다.", cond: { flag: "lighter_anxious" } },
            "진술을 정리한 자료는 상담 기록에 남겨 두겠습니다. 오늘 이야기해 주셔서 감사합니다."
          ],
          end: true,
          memos: [
            { cond: { flag: "lighter_anxious" }, text: "공백 이후 '가벼워진 느낌'과 그에 대한 불안을 진술. 정서 변화의 시점이 공백과 겹침." },
            { cond: { flag: "gap_is_person" }, text: "공백은 주로 '사람'에 집중. 반복 진술과 일관됨." },
            { text: "공백의 유형 분류 완료." }
          ]
        }
      }
    }
  );

  /* =========================================================
     Adrian Hale — 3·4회차 : 의심 4단계(접근), 5단계(확신)
     그는 상담을 이어간다. 직업적 의무와 아버지로서의 감정이 부딪힌다.
     범행이나 사건을 직접 말하지 않는다.
     ========================================================= */
  D.adrian.sessions.push(
    /* 3회차 */
    {
      start: "x0",
      nodes: {
        x0: {
          branch: [
            { cond: { stageMin: 3 }, next: "xh" },
            { cond: { stageMin: 2 }, next: "xm" },
            { next: "xl" }
          ]
        },

        /* 의심 1단계 : 일상 상담 */
        xl: {
          lines: ["다시 뵙게 되어 반갑습니다, {player} 님. 오늘은 요즘의 일상에 대해 이야기해 보겠습니다. 최근에 가장 편안했던 순간은 언제였습니까?"],
          choices: [
            { text: "특별한 순간이 없었습니다.", next: "xl2" },
            { text: "혼자 조용히 있을 때입니다.", next: "xl2" }
          ]
        },
        xl2: {
          lines: ["그렇군요. 편안함을 느끼는 순간을 조금씩 늘려 가 보겠습니다. 오늘은 여기까지 하겠습니다."],
          end: true,
          memos: [{ text: "일상 면담. 특이 사항 없음. 정서적 고립감 지속." }]
        },

        /* 의심 2단계 : 이름을 한 번 들은 상태 */
        xm: {
          lines: [
            "다시 뵙게 되어 반갑습니다, {player} 님.",
            { text: "지난번에 하신 말씀 중에, 한 가지를 다시 확인하고 싶습니다.", pause: 1800 },
            "친구분의 이름을 다시 한번 말씀해 주시겠습니까?"
          ],
          choices: [
            { text: "엘리엇입니다.", next: "xm2", set: ["friend_named", "adrian_noticed"], stage: 3 },
            { text: "…이름이 정확히 떠오르지 않습니다.", next: "xm3" }
          ]
        },
        xm2: {
          lines: [
            { text: "……", pause: 2200 },
            "엘리엇. 알겠습니다. 오늘은 여기까지 하는 것이 좋겠습니다. 다음 상담도 제가 맡겠습니다."
          ],
          end: true,
          memos: [{ text: "이름을 재확인. 이전 기록과 대조 예정. 판단 보류." }]
        },
        xm3: {
          lines: ["그렇군요. 기억이 나지 않는 것도 중요한 정보입니다. 오늘은 여기까지 하겠습니다."],
          end: true,
          memos: [{ text: "이름 재확인 실패. 동명이인 가능성 유지." }]
        },

        /* 의심 3단계 : 개인적 의문. 4단계로 올라간다. */
        xh: {
          lines: [
            "다시 뵙게 되어 반갑습니다, {player} 님.",
            { text: "오늘은 상담사로서가 아니라……", pause: 2000 },
            { text: "…아니, 상담사로서 묻겠습니다.", pause: 1600 },
            "그 친구분에게 가족이 있었는지, 기억하십니까?"
          ],
          choices: [
            { text: "아버지가 계셨다는 이야기를 들은 적이 있습니다.", next: "xh2", set: ["knows_father"], stage: 4 },
            { text: "가족 이야기는 한 적이 없습니다.", next: "xh3", set: ["no_family_talk"] }
          ]
        },
        xh2: {
          lines: [
            { text: "……", pause: 2600 },
            "그렇군요. 그 이야기를 누구에게 들으셨는지는, 기억나십니까?"
          ],
          choices: [
            { text: "기억나지 않습니다. 그냥 알고 있었습니다.", next: "xh4", set: ["unknown_source"] },
            { text: "친구가 직접 말해 준 것 같습니다.", next: "xh4", set: ["friend_told"] }
          ]
        },
        xh3: {
          lines: [
            { text: "그렇군요.", pause: 1800 },
            "그렇다면 그 친구분이 보이지 않게 된 시기에, {player} 님은 어디에 계셨는지 기억하십니까?"
          ],
          choices: [
            { text: "기억나지 않습니다.", next: "xh4", set: ["where_blank"], stage: 4 },
            { text: "집에 있었던 것 같습니다.", next: "xh4" }
          ]
        },
        xh4: {
          lines: [
            { text: "……", pause: 2400 },
            "오늘은 기록을 정리할 시간이 필요합니다. 다음 상담도 제가 맡겠습니다. 괜찮으시겠습니까?"
          ],
          choices: [
            { text: "네, 괜찮습니다.", next: "xh5" },
            { text: "…선생님은 괜찮으신 겁니까?", next: "xh5", set: ["asked_adrian"] }
          ]
        },
        xh5: {
          lines: [
            { text: "…….", pause: 2400, cond: { flag: "asked_adrian" } },
            { text: "제 걱정은 하지 않으셔도 됩니다.", cond: { flag: "asked_adrian" } },
            "오늘 이야기해 주셔서 감사합니다."
          ],
          end: true,
          memos: [
            { cond: { flag: "knows_father" }, text: "진술이 이전에 알고 있던 사실과 반복적으로 일치. 개인적 이해관계의 가능성을 부인하기 어려움. 이해충돌 여부 확인 중. 현재는 상담 지속." },
            { cond: { flag: "where_blank" }, text: "공백 시기의 소재 불명 진술. 이전 정보와 대조. 판단 보류. 상담 지속 여부 재검토 예정." },
            { text: "추가 진술 확인. 기록 대조 예정." }
          ]
        }
      }
    },

    /* 4회차 */
    {
      start: "y0",
      nodes: {
        y0: {
          branch: [
            { cond: { stageMin: 4 }, next: "yh" },
            { cond: { stageMin: 2 }, next: "ym" },
            { next: "yl" }
          ]
        },

        /* 의심 1단계 */
        yl: {
          lines: ["다시 뵙게 되어 반갑습니다, {player} 님. 지난 시간 동안 느낀 변화가 있다면 말씀해 주시겠습니까?"],
          choices: [
            { text: "큰 변화는 없습니다.", next: "yl2" },
            { text: "조금씩 잠을 더 자게 된 것 같습니다.", next: "yl2" }
          ]
        },
        yl2: {
          lines: ["그렇군요. 작은 변화도 의미가 있습니다. 오늘은 여기까지 하겠습니다."],
          end: true,
          memos: [{ text: "경과 관찰. 특이 사항 없음." }]
        },

        /* 의심 2~3단계 : 아직 확신하지 못하는 상태. 4단계로 올린다. */
        ym: {
          lines: [
            "다시 뵙게 되어 반갑습니다, {player} 님.",
            { text: "지난 기록을 다시 읽어 보았습니다.", pause: 2000 },
            "그 친구분이 보이지 않게 된 시기에, {player} 님이 어디에 계셨는지 기억하십니까?"
          ],
          choices: [
            { text: "기억나지 않습니다.", next: "ym2", set: ["where_blank"], stage: 4 },
            { text: "집에 있었던 것 같습니다.", next: "ym2" }
          ]
        },
        ym2: {
          lines: [
            { text: "……", pause: 2200 },
            "알겠습니다. 오늘은 여기까지 하겠습니다. 다음 상담에서 이어서 이야기하겠습니다."
          ],
          end: true,
          memos: [{ text: "진술의 일부가 이전에 알고 있던 사실과 겹침. 판단 보류. 상담 지속." }]
        },

        /* 의심 4단계 이상 : 5단계(확신)에 이른다. */
        yh: {
          lines: [
            "다시 뵙게 되어 반갑습니다, {player} 님.",
            { text: "오늘은 제가 먼저 말씀드릴 것이 있습니다.", pause: 2200 },
            "이 서비스에는 상담사와 내담자 사이에 개인적인 관계가 있을 때 기록하는 이해충돌 확인 항목이 있습니다.",
            { text: "저는 오늘, 그 항목에 기록을 남기기로 했습니다.", pause: 2000 },
            "원칙대로라면 다른 상담사에게 이관하는 것이 맞습니다. 그러나 저는 이 상담을 계속하고 싶습니다. {player} 님의 의견을 듣고 싶습니다."
          ],
          choices: [
            { text: "계속하고 싶습니다.", next: "yh2", set: ["continue_ok"] },
            { text: "이유를 알고 싶습니다.", next: "yh2", set: ["ask_reason"] },
            { text: "다른 상담사에게 가고 싶습니다.", next: "yh2", set: ["want_transfer"] }
          ]
        },
        yh2: {
          lines: [
            { text: "……", pause: 2400, cond: { flag: "ask_reason" } },
            { text: "지금은 말씀드릴 수 없습니다. 이유는 제 쪽에 있습니다.", cond: { flag: "ask_reason" } },
            { text: "존중하겠습니다. 다만 다음 예약은 그대로 남겨 두겠습니다. 마음이 바뀌시면 언제든 말씀해 주십시오.", cond: { flag: "want_transfer" } },
            { text: "고맙습니다.", cond: { flag: "continue_ok" } },
            { text: "{player} 님이 말씀해 주신 이야기는, 제가 오랫동안 찾던 것과 닿아 있습니다.", pause: 2600 },
            { text: "그 이상은, 아직 말씀드리지 않겠습니다.", pause: 2200 }
          ],
          next: "yh3"
        },
        yh3: {
          set: ["confirmed_link"],
          stage: 5,
          lines: [
            "상담은 계속하겠습니다. 상담사로서의 의무는 변하지 않습니다.",
            "오늘은 여기까지 하겠습니다. 다음 시간까지, 일기에 기억나는 것을 적어 주십시오. 어떤 것이든 괜찮습니다."
          ],
          end: true,
          memos: [
            { text: "내담자의 진술이 개인적 사안과 연결됨을 확인. 이해충돌에 해당. 상담은 내담자 의사를 확인하고 지속. 내용의 취급은 신중히." }
          ]
        }
      }
    }
  );
})();
