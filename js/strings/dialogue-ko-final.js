/* ==========================================================
   strings/dialogue-ko-final.js : 상담 5·6회차 대사 (한국어, 번역투)
   dialogue-ko-later.js 의 4회차 뒤에 이어 붙는다.
   상담사마다 근무 요일이 있고 상담은 하루 한 번이라, 3주 동안 나뉘어 읽힌다.
   형식과 조건 문법은 dialogue-ko.js 맨 위 설명과 같다.
   이 파일에서 추가로 쓰는 조건:
     { item:"shoes" } / { noItem:"shoes" } : 출처 불명 물품이 들어와 있는지
     { inspected:"photo" }  : 그 물품을 자세히 살펴봤는지
     { phase:"cracked" }    : 화면이 균열 상태인지
     { anyFlag:"friend_named" } : 어느 상담사에게든 한 번이라도 한 이야기인지
   상담사는 범행이나 사건을 직접 말하지 않는다. 의심은 말끝, 침묵, 질문의 구체성으로만 드러낸다.
   "stop_recall" 플래그는 플레이어가 기억을 덮기로 한 선택이다. (엔딩 판정에 쓰인다)
   ========================================================== */
(function () {
  const D = window.DIALOGUE.ko;

  /* =========================================================
     Claire Bennett — 5·6회차 : 이름을 부르는 일, 그리고 견디는 일
     ========================================================= */
  D.claire.sessions.push(
    /* 5회차 */
    {
      start: "c1",
      nodes: {
        c1: {
          lines: [
            "다시 뵙게 되어 반갑습니다, {player} 님. 오늘은 얼굴이 조금 피곤해 보이시네요. 아니, 화면 너머로는 그렇게 느껴진다는 뜻입니다.",
            { text: "지난번에 저와 계속 이야기하고 싶다고 하셨지요. 그 말이 저에게도 오래 남았습니다.", cond: { flag: "stay_with_claire" } },
            "요즘 잠은 어떠세요? 꿈을 꾸신다면 기억나는 것이 있을까요?"
          ],
          choices: [
            { text: "숲이 나옵니다. 젖은 나뭇잎 냄새까지 납니다.", next: "c2", set: ["dream_forest"] },
            { text: "꿈은 꾸는데, 깨면 아무것도 남아 있지 않습니다.", next: "c2", set: ["dream_blank"] },
            { text: "거의 자지 못했습니다.", next: "c2", set: ["no_sleep"] }
          ]
        },
        c2: {
          lines: [
            { text: "냄새까지 기억나는 꿈이라면, 몸이 무언가를 붙잡고 있다는 뜻일 수도 있습니다.", cond: { flag: "dream_forest" } },
            { text: "남아 있지 않다는 것도 하나의 정보입니다. 억지로 채우지 않으셔도 됩니다.", cond: { flag: "dream_blank" } },
            { text: "잠을 자지 못하는 날이 이어지면 모든 것이 더 무겁게 느껴집니다. 오늘은 짧게 하겠습니다.", cond: { flag: "no_sleep" } },
            "한 가지 연습을 해 보고 싶습니다. 그 친구분의 이름을, 소리 내어 한 번 불러 보실 수 있을까요?"
          ],
          choices: [
            { text: "{elliot}.", next: "c3", set: ["said_name"], cond: { anyFlag: "friend_named" } },
            { text: "이름이 입 안에서 막힙니다.", next: "c3", set: ["name_stuck"] },
            { text: "하고 싶지 않습니다.", next: "c3", set: ["name_refused"] }
          ]
        },
        c3: {
          lines: [
            { text: "…….", pause: 1600, cond: { flag: "said_name" } },
            { text: "불러 주셨네요. 지금 몸에서 어떤 느낌이 드시는지 살펴보세요. 손끝이나 가슴, 목 같은 곳이요.", cond: { flag: "said_name" } },
            { text: "막힌다는 느낌도 괜찮습니다. 이름은 언제든 다시 꺼낼 수 있습니다.", cond: { flag: "name_stuck" } },
            { text: "괜찮습니다. 하고 싶지 않다는 것도 분명한 대답입니다. 존중하겠습니다.", cond: { flag: "name_refused" } }
          ],
          choices: [
            { text: "목이 조여 옵니다. 숨이 짧아집니다.", next: "c4", set: ["throat_tight"] },
            { text: "아무 느낌이 없습니다. 그게 더 무섭습니다.", next: "c4", set: ["numb_scared"] }
          ]
        },
        c4: {
          lines: [
            { text: "숨을 네 번 세면서 들이쉬고, 여섯 번 세면서 내쉬어 보세요. 저도 같이 세겠습니다.", cond: { flag: "throat_tight" }, pause: 1200 },
            { text: "하나, 둘, 셋, 넷.", pause: 1800, cond: { flag: "throat_tight" } },
            { text: "느낌이 없는 것이 무섭다는 말씀, 기록해 두겠습니다. 무서움을 느낀다는 것 자체가 아직 무언가가 살아 있다는 뜻입니다.", cond: { flag: "numb_scared" } },
            "오늘은 여기까지 하겠습니다. 다음 상담 전까지, 하루에 한 번 창문을 열고 바깥 공기를 맡아 보세요. 그것만 해 주시면 됩니다."
          ],
          end: true,
          memos: [
            { cond: { flag: "said_name" }, text: "친구의 이름을 소리 내어 부름. 직후 신체 반응(호흡, 목) 관찰. 이름 자체에 강한 정서가 묶여 있는 것으로 보임." },
            { cond: { flag: "name_refused" }, text: "이름 부르기 연습을 거부. 거부 의사는 존중함. 회피인지 보호인지 구분 필요." },
            { cond: { flag: "dream_forest" }, text: "반복되는 숲 꿈과 후각 기억 진술. 감각 기억이 서사보다 먼저 돌아오는 양상." },
            { text: "정서 조절 연습 진행. 호흡법 안내." }
          ]
        }
      }
    },

    /* 6회차 */
    {
      start: "c0",
      nodes: {
        c0: {
          branch: [
            { cond: { phase: "cracked" }, next: "k1" },
            { next: "c1" }
          ]
        },

        /* 평소 상태 */
        c1: {
          lines: [
            "다시 뵙게 되어 반갑습니다, {player} 님. 창문은 열어 보셨나요?",
            "오늘은 앞으로에 대해 이야기해 보고 싶습니다. 기억이 다 돌아오지 않더라도, {player} 님이 원하는 하루는 어떤 모습인가요?"
          ],
          choices: [
            { text: "아무 일도 일어나지 않는 하루요.", next: "c2", set: ["want_quiet"] },
            { text: "누군가에게 사실대로 말할 수 있는 하루요.", next: "c2", set: ["want_truth"] },
            { text: "잘 모르겠습니다.", next: "c2" }
          ]
        },
        c2: {
          lines: [
            { text: "조용한 하루. 그 말에 많은 것이 담겨 있는 것 같습니다.", cond: { flag: "want_quiet" } },
            { text: "사실대로 말한다는 것은, 지금은 말하지 못하는 것이 있다는 뜻일까요? 대답하지 않으셔도 괜찮습니다.", cond: { flag: "want_truth" } },
            "기억이 돌아오는 것과, 돌아오지 않은 채로 사는 것. 지금 마음이 조금이라도 기우는 쪽이 있으신가요?"
          ],
          choices: [
            { text: "알고 싶습니다. 무엇이든요.", next: "c3", set: ["want_to_know"] },
            { text: "모르는 채로 지내고 싶습니다.", next: "c3", set: ["stop_recall"] }
          ]
        },
        c3: {
          lines: [
            { text: "알겠습니다. 알고 싶다는 마음도, 그 무게도 함께 들고 가겠습니다.", cond: { flag: "want_to_know" } },
            { text: "그 선택도 {player} 님의 것입니다. 다만 문은 닫혀 있는 것이지 사라진 것은 아니라는 점만 기억해 주세요.", cond: { flag: "stop_recall" } },
            "저와의 상담은 오늘로 한 단락을 맺으려고 합니다. 언제든 다시 예약하실 수 있습니다. 함께해 주셔서 감사했습니다."
          ],
          end: true,
          memos: [
            { cond: { flag: "stop_recall" }, text: "기억을 되찾기보다 현재의 안정을 택하겠다고 진술. 선택을 존중. 재방문 가능성 열어 둠." },
            { cond: { flag: "want_to_know" }, text: "기억에 다가가겠다는 의사 표명. 정서적 지지 지속 필요. 기억 전문 상담사와 협력 권고." },
            { text: "관계와 정서 면담 1단락 종료." }
          ]
        },

        /* 균열 상태 : 클레어의 말이 미세하게 어긋난다 */
        k1: {
          lines: [
            "다시 뵙게 되어 반갑습니다, {player} 님.",
            { text: "오늘 상담은 예약 기록이 두 번 남아 있었습니다. 같은 시각에, 같은 이름으로요.", pause: 1800 },
            "시스템 오류일 겁니다. 신경 쓰지 않으셔도 됩니다.",
            "요즘, 거울을 보실 때 낯선 느낌이 드신 적이 있으신가요?"
          ],
          choices: [
            { text: "제가 저를 보고 있는 게 아니라, 누군가 저를 보고 있는 것 같습니다.", next: "k2", set: ["mirror_watched"] },
            { text: "거울을 피하게 됩니다.", next: "k2", set: ["mirror_avoid"] }
          ]
        },
        k2: {
          lines: [
            { text: "…….", pause: 2000 },
            "그런 느낌이 들 때는, 손으로 차가운 물건을 잡고 지금 있는 방의 물건 다섯 가지를 소리 내어 말해 보세요.",
            "기억이 돌아오는 것과, 돌아오지 않은 채로 사는 것. 지금 어느 쪽이 더 견딜 만하다고 느끼시나요?"
          ],
          choices: [
            { text: "알고 싶습니다. 무엇이든요.", next: "k3", set: ["want_to_know"] },
            { text: "모르는 채로 지내고 싶습니다.", next: "k3", set: ["stop_recall"] }
          ]
        },
        k3: {
          lines: [
            { text: "알겠습니다. 저는 여기 있겠습니다.", cond: { flag: "want_to_know" } },
            { text: "알겠습니다. 문은 닫아 두겠습니다. 열쇠는 {player} 님이 가지고 계세요.", cond: { flag: "stop_recall" } },
            { text: "상담을 마치겠습니다. 오늘 기록은, 제가 직접 저장하겠습니다.", pause: 1400 }
          ],
          end: true,
          memos: [
            { cond: { flag: "mirror_watched" }, text: "거울 속 자신이 '누군가'처럼 느껴진다고 진술. 이인감 가능성. 그라운딩 기법 안내." },
            { cond: { flag: "stop_recall" }, text: "기억에 접근하지 않겠다는 의사. 존중. 경과 관찰." },
            { text: "예약 기록 중복 발생. 원인 확인 요청함." }
          ]
        }
      }
    }
  );

  /* =========================================================
     Daniel Brooks — 5·6회차 : 기록과 물건을 나란히 놓기
     ========================================================= */
  D.daniel.sessions.push(
    /* 5회차 */
    {
      start: "d1",
      nodes: {
        d1: {
          lines: [
            "다시 뵙겠습니다, {player} 님. 지난번에 말씀드린 대로, 오늘은 기록과 진술을 함께 놓고 정리하겠습니다.",
            { text: "그 전에 확인하겠습니다. 최근 활동 기록에 새벽 시간대 항목이 생겼습니다. '기록 없음'으로 표시된 항목입니다. 직접 입력하셨습니까?", cond: { item: "shoes" } },
            { text: "그 전에 확인하겠습니다. 최근 며칠간 기록에 새로 생긴 항목이 있는지 직접 보셨습니까?", cond: { noItem: "shoes" } }
          ],
          choices: [
            { text: "입력한 적 없습니다.", next: "d2", set: ["unrecorded_seen", "not_entered"], stage: 4, cond: { item: "shoes" } },
            { text: "제가 했을 수도 있습니다. 기억이 없을 뿐입니다.", next: "d2", set: ["unrecorded_seen", "maybe_me"], stage: 4, cond: { item: "shoes" } },
            { text: "아직 보지 않았습니다.", next: "d2" },
            { text: "새로 생긴 항목은 없었습니다.", next: "d2", cond: { noItem: "shoes" } }
          ]
        },
        d2: {
          lines: [
            { text: "기록 시각은 오전 2시 13분입니다. 매번 같은 시각입니다.", cond: { flag: "unrecorded_seen" } },
            { text: "시스템이 자동으로 만드는 항목은 아닙니다. 이 서비스에서 활동 기록은 이용자 기기에서만 입력됩니다.", cond: { flag: "not_entered" }, pause: 1400 },
            { text: "기억이 없다는 것과 하지 않았다는 것은 다릅니다. 그 구분을 지금 하신 것은 정확합니다.", cond: { flag: "maybe_me" } },
            "다음으로 물품 목록을 보겠습니다. 처음 대조하실 때보다 늘어난 물건이 있습니까?"
          ],
          choices: [
            { text: "운동화가 있습니다. 제 치수입니다. 산 기억이 없습니다.", next: "d3", set: ["told_shoes"], cond: { item: "shoes" } },
            { text: "영수증이 있었습니다. 주차장 영수증입니다.", next: "d3", set: ["told_receipt"], cond: { item: "receipt" } },
            { text: "열쇠고리가 있습니다. 머리글자가 새겨져 있습니다.", next: "d3", set: ["told_keychain"], cond: { item: "keychain" } },
            { text: "늘어난 것은 없습니다.", next: "d3" }
          ]
        },
        d3: {
          lines: [
            { text: "운동화의 상태는 어떻습니까? 새것입니까, 신은 흔적이 있습니까?", cond: { flag: "told_shoes" } },
            { text: "날짜와 시각이 적혀 있습니까? 읽어 주시지 않아도 됩니다. 있는지만 확인하겠습니다.", cond: { flag: "told_receipt" } },
            { text: "머리글자는 {player} 님의 것입니까?", cond: { flag: "told_keychain" } },
            { text: "알겠습니다. 목록은 계속 대조해 주십시오.", cond: { not: "told_shoes" } }
          ],
          choices: [
            { text: "세탁한 흔적이 있습니다. 그런데 흙이 남아 있습니다.", next: "d4", set: ["shoes_mud"], stage: 4, cond: { flag: "told_shoes" } },
            { text: "적혀 있습니다. 1년 전 날짜입니다.", next: "d4", set: ["receipt_dated"], cond: { flag: "told_receipt" } },
            { text: "아닙니다. 제 이름과 맞지 않습니다.", next: "d4", set: ["not_my_initials"], cond: { flag: "told_keychain" } },
            { text: "다음 질문으로 넘어가 주십시오.", next: "d4" }
          ]
        },
        d4: {
          lines: [
            { text: "…….", pause: 1600, cond: { or: [{ flag: "shoes_mud" }, { flag: "receipt_dated" }] } },
            { text: "기록하겠습니다. 판단은 하지 않겠습니다. 제 역할은 사실을 순서대로 놓는 것입니다.", cond: { or: [{ flag: "shoes_mud" }, { flag: "receipt_dated" }] } },
            "오늘은 여기까지 하겠습니다. 다음 상담에서는 지금까지 나온 날짜를 하나의 표로 정리해 드리겠습니다."
          ],
          end: true,
          memos: [
            { cond: { flag: "not_entered" }, text: "새벽 2시 13분 '기록 없음' 항목을 입력한 적 없다고 진술. 입력 경로는 이용자 기기뿐. 진술과 기록이 충돌." },
            { cond: { flag: "shoes_mud" }, text: "출처 불명 운동화. 세탁 흔적과 잔류 흙. 본인 치수. 구입 기억 없음." },
            { cond: { flag: "receipt_dated" }, text: "출처 불명 주차장 영수증. 약 1년 전 날짜. 공백 시기와의 관련 확인 필요." },
            { text: "물품 대조 2차 완료." }
          ]
        }
      }
    },

    /* 6회차 */
    {
      start: "d1",
      nodes: {
        d1: {
          lines: [
            "다시 뵙겠습니다, {player} 님. 약속드린 대로 날짜를 정리해 왔습니다.",
            { text: "화면에 띄우겠습니다.", pause: 1200 },
            "하나. 친구분이 보이지 않게 된 시기. 진술 기준으로 1년 전 10월 말.",
            { text: "둘. 주차장 영수증의 날짜. 10월 27일 밤부터 28일 새벽.", cond: { flag: "receipt_dated" } },
            { text: "셋. 활동 기록의 새벽 항목. 매일 오전 2시 13분.", cond: { flag: "unrecorded_seen" } },
            "날짜가 서로 가까이 있는지는 {player} 님이 직접 보셔도 됩니다. 저는 결론을 말하지 않겠습니다.",
            "이 표를 보시고, 떠오르는 것이 있습니까?"
          ],
          choices: [
            { text: "화요일이었습니다. 10월 27일, 화요일.", next: "d2", set: ["remembered_friday"], stage: 4 },
            { text: "아무것도 떠오르지 않습니다.", next: "d2" },
            { text: "이 표를 더 보고 싶지 않습니다.", next: "d2", set: ["stop_recall"] }
          ]
        },
        d2: {
          lines: [
            { text: "요일까지 기억하시는군요. 그 부분은 기록 어디에도 없던 정보입니다.", cond: { flag: "remembered_friday" }, pause: 1500 },
            { text: "알겠습니다. 표는 닫겠습니다. 기록에는 남아 있습니다.", cond: { flag: "stop_recall" } },
            { text: "괜찮습니다. 떠오르지 않는 것도 기록입니다.", cond: { all: [{ not: "remembered_friday" }, { not: "stop_recall" }] } },
            "제 상담은 기록을 정리하는 데까지입니다. 이 표를 다른 상담사와 공유해도 되겠습니까?"
          ],
          choices: [
            { text: "괜찮습니다.", next: "d3", set: ["share_ok"] },
            { text: "에이드리언 선생님에게는 보여 주지 말아 주세요.", next: "d3", set: ["hide_from_adrian", "g:hide_from_adrian"] },
            { text: "아무에게도 보여 주지 말아 주세요.", next: "d3", set: ["share_none"] }
          ]
        },
        d3: {
          lines: [
            { text: "…이유를 묻지는 않겠습니다. 요청대로 처리하겠습니다.", cond: { flag: "hide_from_adrian" }, pause: 1400 },
            { text: "알겠습니다. 이 기록은 제 열람 권한 안에만 두겠습니다.", cond: { flag: "share_none" } },
            { text: "공유 권한을 설정하겠습니다.", cond: { flag: "share_ok" } },
            "기록 상담은 오늘로 마칩니다. 수고하셨습니다."
          ],
          end: true,
          memos: [
            { cond: { flag: "remembered_friday" }, text: "기록에 없는 요일 정보(10월 27일 화요일)를 자발적으로 진술. 영수증 날짜와 정합." },
            { cond: { flag: "hide_from_adrian" }, text: "특정 상담사(Adrian Hale)에게 기록 공유를 원하지 않는다고 요청. 사유 묻지 않음. 요청대로 처리." },
            { text: "날짜 대조표 작성 완료. 기록 상담 종료." }
          ]
        }
      }
    }
  );

  /* =========================================================
     Emily Carter — 5·6회차 : 장면을 순서대로 놓기
     ========================================================= */
  D.emily.sessions.push(
    /* 5회차 */
    {
      start: "e1",
      nodes: {
        e1: {
          lines: [
            "다시 뵙겠습니다, {player} 님. 오늘은 장면 하나를 정해서 앞뒤로 조금씩 늘려 보겠습니다.",
            "가장 오래된, 그 친구분과 함께 있는 장면은 무엇입니까?"
          ],
          choices: [
            { text: "어릴 때 숲 입구 표지판 앞에서 사진을 찍었습니다.", next: "e2", set: ["scene_photo"], cond: { inspected: "photo" } },
            { text: "학교 끝나고 같이 걸어서 집에 가던 길입니다.", next: "e2", set: ["scene_walk"] },
            { text: "떠오르는 장면이 없습니다.", next: "e2", set: ["scene_none"] }
          ]
        },
        e2: {
          lines: [
            { text: "사진이라면, 그 장면은 기억이 아니라 기록에서 온 것일 수도 있습니다. 사진을 보기 전에도 알고 계셨습니까?", cond: { flag: "scene_photo" } },
            { text: "걷던 길. 좋습니다. 그 길에서 무엇이 보였는지부터 말씀해 주십시오.", cond: { flag: "scene_walk" } },
            { text: "그렇다면 친구분의 목소리는 어떻습니까? 지난번에 목소리 정도는 떠오른다고 하셨습니다.", cond: { flag: "scene_none" } }
          ],
          choices: [
            { text: "숲이 보였습니다. 우리는 그곳을 '우리 숲'이라고 불렀습니다.", next: "e3", set: ["our_forest"], stage: 3 },
            { text: "그가 웃는 소리가 들립니다. 얼굴은 없습니다.", next: "e3", set: ["laugh_no_face"] },
            { text: "모르겠습니다.", next: "e3" }
          ]
        },
        e3: {
          lines: [
            { text: "'우리 숲'. 이전 상담에서는 한 번도 나오지 않은 이름입니다. 기록하겠습니다.", cond: { flag: "our_forest" } },
            { text: "얼굴이 없는 웃음소리. 기억은 종종 그렇게 부분만 남습니다.", cond: { flag: "laugh_no_face" } },
            "마지막 질문입니다. 같은 질문을 몇 번째 드리는지 아시겠지만, 다시 여쭙겠습니다. 친구분이 보이지 않게 되기 전날, 무엇을 하셨습니까?"
          ],
          choices: [
            { text: "같이 있었습니다. 저녁부터요.", next: "e4", set: ["was_together"], stage: 4 },
            { text: "기억나지 않습니다. 지난번과 같습니다.", next: "e4", set: ["same_blank"] },
            { text: "왜 계속 같은 질문을 하시는 겁니까?", next: "e4", set: ["asked_why_repeat"] }
          ]
        },
        e4: {
          lines: [
            { text: "…지금까지의 진술과 다릅니다. 그 차이를 비난하려는 것이 아닙니다. 기억이 움직이고 있다는 표시일 수 있습니다.", cond: { flag: "was_together" }, pause: 1600 },
            { text: "일관된 대답입니다. 기록하겠습니다.", cond: { flag: "same_blank" } },
            { text: "같은 질문에 대한 대답이 변하는지를 보는 것이 제 방법입니다. 불편하셨다면 죄송합니다.", cond: { flag: "asked_why_repeat" } },
            "오늘은 여기까지입니다. 수고하셨습니다."
          ],
          end: true,
          memos: [
            { cond: { flag: "was_together" }, text: "공백 직전 친구와 '저녁부터 함께 있었다'고 진술. 이전 진술(기억 없음)과 불일치. 기억 회복의 초기 징후일 가능성." },
            { cond: { flag: "our_forest" }, text: "친구와 공유한 장소 '우리 숲' 최초 진술." },
            { text: "장면 확장 면담 진행." }
          ]
        }
      }
    },

    /* 6회차 */
    {
      start: "e1",
      nodes: {
        e1: {
          lines: [
            "다시 뵙겠습니다, {player} 님. 오늘은 제가 정리한 진술 목록을 읽어 드리겠습니다. 틀린 부분이 있으면 말씀해 주십시오.",
            { text: "하나. 친구분과는 어릴 때부터 알았다.", pause: 900 },
            { text: "둘. 둘만 부르던 장소가 있었다. '우리 숲'.", pause: 900, cond: { flag: "our_forest" } },
            { text: "셋. 공백 직전 저녁, 함께 있었다.", pause: 900, cond: { flag: "was_together" } },
            { text: "넷. 그 뒤가 이어지지 않는다.", pause: 1200 },
            "여기까지 맞습니까?"
          ],
          choices: [
            { text: "맞습니다.", next: "e2", set: ["list_confirmed"] },
            { text: "하나가 빠졌습니다. 그날 밤, 비가 왔습니다.", next: "e2", set: ["rain_night"], stage: 4 },
            { text: "제가 그렇게 말했습니까?", next: "e2", set: ["doubt_own_words"] }
          ]
        },
        e2: {
          lines: [
            { text: "비. 새로운 정보입니다. 기록에 추가하겠습니다.", cond: { flag: "rain_night" }, pause: 1400 },
            { text: "말씀하셨습니다. 기록에 날짜와 함께 남아 있습니다.", cond: { flag: "doubt_own_words" } },
            "이제 선택하셔야 할 것이 있습니다. 이 목록의 다음 줄을 채우는 작업을 계속할지, 여기서 멈출지입니다.",
            "멈추는 것도 치료의 한 방법입니다. 어느 쪽이 옳다고 말씀드리지 않겠습니다."
          ],
          choices: [
            { text: "다음 줄을 쓰고 싶습니다.", next: "e3", set: ["continue_list"] },
            { text: "여기서 멈추겠습니다.", next: "e3", set: ["stop_recall"] }
          ]
        },
        e3: {
          lines: [
            { text: "알겠습니다. 다음 줄은 {player} 님이 직접 쓰시게 될 겁니다. 제가 대신 쓸 수는 없습니다.", cond: { flag: "continue_list" } },
            { text: "알겠습니다. 목록은 여기서 닫겠습니다.", cond: { flag: "stop_recall" } },
            "제 상담은 오늘로 마칩니다. 진술 목록은 상담 기록에 그대로 두겠습니다."
          ],
          end: true,
          memos: [
            { cond: { flag: "rain_night" }, text: "공백 당일 밤 '비가 왔다'는 감각 정보를 자발적으로 추가." },
            { cond: { flag: "stop_recall" }, text: "진술 목록 작업 중단을 선택. 의사 존중." },
            { cond: { flag: "continue_list" }, text: "진술 목록을 스스로 이어 가겠다는 의사." },
            { text: "기억 면담 종료." }
          ]
        }
      }
    }
  );

  /* =========================================================
     Adrian Hale — 5·6회차 : 알고 있는 사람과 모르는 척하는 사람
     ========================================================= */
  D.adrian.sessions.push(
    /* 5회차 */
    {
      start: "z0",
      nodes: {
        z0: {
          branch: [
            { cond: { stageMin: 5 }, next: "zh" },
            { cond: { stageMin: 3 }, next: "zm" },
            { next: "zl" }
          ]
        },

        /* 의심 1~2단계 */
        zl: {
          lines: [
            "다시 뵙게 되어 반갑습니다, {player} 님.",
            { text: "오늘은 평소보다 조금 늦은 시간이네요. 하루를 어떻게 보내셨는지 들려주시겠습니까?", cond: { flag: "late_start_4" } },
            { text: "하루를 어떻게 보내셨는지 들려주시겠습니까?", cond: { not: "late_start_4" } }
          ],
          choices: [
            { text: "별일 없었습니다.", next: "zl2" },
            { text: "방에 모르는 물건이 있었습니다.", next: "zl2", set: ["told_item"], stage: 3, cond: { or: [{ item: "keychain" }, { item: "shoes" }] } }
          ]
        },
        zl2: {
          lines: [
            { text: "모르는 물건이라. 어떤 물건인지 여쭤봐도 되겠습니까?", cond: { flag: "told_item" } },
            { text: "{player} 님은 이미 알고 계신 것 같습니다. 그것이 무엇인지요.", cond: { flag: "told_item" }, pause: 1800 },
            "오늘은 여기까지 하겠습니다. 편히 쉬십시오."
          ],
          end: true,
          memos: [
            { cond: { flag: "told_item" }, text: "출처 불명 물품 진술. 구체적인 내용은 확인하지 않음." },
            { text: "경과 관찰." }
          ]
        },

        /* 의심 3~4단계 */
        zm: {
          lines: [
            "다시 뵙게 되어 반갑습니다, {player} 님.",
            { text: "오늘은 사진 한 장을 보여 드리고 싶었습니다. 그런데 막상 상담을 시작하니, 그러지 않는 편이 낫겠다는 생각이 듭니다.", pause: 2000 },
            "대신 질문 하나만 드리겠습니다. 숲에 가 보신 적이 있습니까? 이 근처에 있는 숲이요."
          ],
          choices: [
            { text: "어릴 때 자주 갔습니다.", next: "zm2", set: ["forest_childhood"], stage: 4 },
            { text: "숲은 좋아하지 않습니다.", next: "zm2", set: ["forest_dislike"] },
            { text: "왜 숲을 물어보십니까?", next: "zm2", set: ["forest_why"] }
          ]
        },
        zm2: {
          lines: [
            { text: "그렇군요. 어릴 때요.", cond: { flag: "forest_childhood" }, pause: 1600 },
            { text: "좋아하지 않는 데에는 이유가 있겠지요.", cond: { flag: "forest_dislike" } },
            { text: "제 아들이 그런 곳을 좋아했습니다. 그뿐입니다.", cond: { flag: "forest_why" }, pause: 2200 },
            "오늘은 여기까지 하겠습니다. 다음 예약도 제가 직접 잡아 두었습니다. 확인해 주십시오."
          ],
          end: true,
          memos: [
            { cond: { flag: "forest_childhood" }, text: "근처 숲과의 연고 진술. 기존 정보와 대조. 판단 보류." },
            { cond: { flag: "forest_why" }, text: "상담 중 개인적 이야기(가족)를 언급함. 상담사로서 부적절했음을 기록." },
            { text: "추가 진술 확인." }
          ]
        },

        /* 의심 5단계 : 알고 있다. 말하지 않는다. */
        zh: {
          lines: [
            "다시 뵙게 되어 반갑습니다, {player} 님.",
            { text: "지난번에 일기에 기억나는 것을 적어 달라고 부탁드렸지요. 적으셨습니까?", pause: 1600 }
          ],
          choices: [
            { text: "적었습니다. 그런데 다음 날 보니 다른 문장이 있었습니다.", next: "zh2", set: ["diary_other"] },
            { text: "아무것도 적지 못했습니다.", next: "zh2", set: ["diary_empty"] },
            { text: "선생님은 무엇을 알고 계십니까?", next: "zh2", set: ["asked_what_known"] }
          ]
        },
        zh2: {
          lines: [
            { text: "다른 문장이라면, 어떤 문장이었습니까?", cond: { flag: "diary_other" } },
            { text: "괜찮습니다. 비어 있는 페이지도 무언가를 말해 줍니다.", cond: { flag: "diary_empty" } },
            { text: "…….", cond: { flag: "asked_what_known" }, pause: 2600 },
            { text: "저는 {player} 님의 상담사입니다. 지금은 그것만이 제가 알고 있어도 되는 것입니다.", cond: { flag: "asked_what_known" } },
            { text: "{elliotFull}이라는 이름을, 저에게 처음 말씀하셨던 날을 기억하십니까?", pause: 2200 }
          ],
          choices: [
            { text: "기억합니다.", next: "zh3", set: ["remember_first_name"] },
            { text: "제가 그 이름을 말했습니까?", next: "zh3", set: ["doubt_own_words"] }
          ]
        },
        zh3: {
          lines: [
            { text: "그날 저는 상담을 마치고 한참 동안 자리에서 일어나지 못했습니다.", pause: 2400 },
            "오늘은 여기까지 하겠습니다. 다음 상담이 마지막이 될 것 같습니다. 꼭 오시기를 바랍니다."
          ],
          end: true,
          memos: [
            { text: "내담자와 개인적 사안의 연관 재확인. 상담사 본인의 정서 반응이 큼. 다음 회차에서 상담 관계를 정리할 예정." }
          ]
        }
      }
    },

    /* 6회차 */
    {
      start: "w0",
      nodes: {
        w0: {
          branch: [
            { cond: { stageMin: 5 }, next: "wh" },
            { next: "wl" }
          ]
        },

        wl: {
          lines: [
            "다시 뵙게 되어 반갑습니다, {player} 님.",
            "오늘은 특별히 드릴 질문이 없습니다. {player} 님이 하고 싶은 이야기를 들려주시겠습니까?"
          ],
          choices: [
            { text: "요즘 밤마다 같은 시각에 깹니다.", next: "wl2", set: ["wake_same_time"] },
            { text: "하고 싶은 이야기가 없습니다.", next: "wl2" }
          ]
        },
        wl2: {
          lines: [
            { text: "같은 시각이라. 몇 시쯤입니까? 아니, 대답하지 않으셔도 됩니다.", cond: { flag: "wake_same_time" }, pause: 1600 },
            "오늘은 여기까지 하겠습니다. 수고하셨습니다."
          ],
          end: true,
          memos: [{ text: "경과 관찰. 특이 사항 없음." }]
        },

        wh: {
          lines: [
            "와 주셨군요, {player} 님.",
            { text: "오늘은 상담사로서가 아니라, 한 사람으로서 한 가지만 묻고 싶습니다. 원하지 않으시면 대답하지 않으셔도 됩니다.", pause: 2200 },
            { text: "그 아이는, 마지막에 무서워했습니까?", pause: 3000 }
          ],
          choices: [
            { text: "…모르겠습니다.", next: "wh2", set: ["last_unknown"] },
            { text: "무슨 말씀이신지 모르겠습니다.", next: "wh2", set: ["denied"] },
            { text: "대답하지 않겠습니다.", next: "wh2", set: ["no_answer"] }
          ]
        },
        wh2: {
          lines: [
            { text: "……", pause: 3000 },
            { text: "그렇군요. 모르시는군요.", cond: { flag: "last_unknown" } },
            { text: "그렇습니까. 제가 무례했습니다.", cond: { flag: "denied" } },
            { text: "알겠습니다.", cond: { flag: "no_answer" } },
            "저는 이 서비스를 떠나려고 합니다. 이관 절차는 이미 밟아 두었습니다.",
            { text: "마지막으로 부탁이 있습니다. 체험이 끝나는 밤에는, 창문을 잠그고 주무십시오.", pause: 2400 }
          ],
          end: true,
          memos: [
            { text: "상담 관계 종료. 이관 요청 제출. 기록 내용은 수정하지 않음." }
          ]
        }
      }
    }
  );
})();
