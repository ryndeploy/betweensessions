/* ==========================================================
   strings/meta-ko.js : 게임 바깥 틀 (타이틀, 이용 안내, 기록, 크레딧, 첫날 안내, 2회차)
   - 문구는 같은 STRINGS.ko 표에 덧붙인다.
   - REPLAY_LINES : 결말을 한 번이라도 본 브라우저에서 새로 시작하면, 상담사의 첫 상담 첫머리에 나오는 줄.
     cond { replay:true } 로 묶인다. 무작위 없음.
   ========================================================== */
Object.assign(window.STRINGS.ko, {
  /* ---------- 타이틀 ---------- */
  "ttl.logo": "BETWEEN SESSIONS",
  "ttl.sub": "온라인 심리상담 서비스 · 무료 체험 3주",
  "ttl.trace": "우리",
  "ttl.new": "새로 시작",
  "ttl.continue": "최근 기록 이어하기",
  "ttl.continueNone": "저장된 기록이 없습니다",
  "ttl.continueSub": "{n}번 칸 · {day}",
  "ttl.slots": "저장 칸 골라서 불러오기",
  "ttl.records": "기록",
  "auth.showPw": "비밀번호 보기",
  "auth.hidePw": "비밀번호 숨기기",
  "sess.change": "시간 변경",
  "sess.changeHeading": "예약 시간 변경",
  "sess.changeLead": "옮길 시각을 선택해 주시기 바랍니다. 변경에는 2분이 소요됩니다.",
  "sess.changeTitle": "예약 시간 변경",
  "sess.changeAsk": "{name} 상담사와의 상담을 {from}에서 {to}(으)로 옮기시겠습니까?",
  "sess.changeBtn": "변경하기",
  "sess.changedMsg": "{name}과(와)의 상담이 {when}(으)로 변경되었습니다.",
  "login.loadedSlot": "{n}번 칸에 저장된 기록으로 로그인했습니다.",
  "ttl.load": "불러오기 · 내보내기",
  "ttl.loadHeading": "불러오기 · 내보내기",
  "backup.codeOut": "코드로 내보내기",
  "backup.codeIn": "코드로 불러오기",
  "backup.outLead": "아래 코드를 전부 복사해 두세요. 다른 브라우저나 기기에서 코드로 불러오기에 붙여 넣으면 저장 칸 4개와 기록이 그대로 옮겨집니다.",
  "backup.inLead": "복사해 둔 저장 코드를 붙여 넣으세요. 코드에 들어 있는 칸이 지금 칸을 덮어씁니다.",
  "backup.importHeading": "코드 · 파일로 불러오기",
  "backup.importLead": "설정의 내보내기에서 받은 저장 코드를 붙여 넣거나 저장 파일을 고르세요. 다른 브라우저나 기기에서 이어 할 때 씁니다. 파일에 들어 있는 칸은 지금 칸을 덮어씁니다.",
  "backup.codePlaceholder": "저장 코드를 여기에 붙여 넣으세요",
  "backup.heading": "내보내기",
  "backup.lead": "저장 칸 4개와 기록을 파일 하나로 내보냅니다. 내려받기가 되지 않으면 아래 코드를 복사해 두세요. 타이틀의 불러오기에서 다시 불러옵니다.",
  "backup.export": "내보내기",
  "backup.importFile": "파일로 불러오기",
  "backup.codeLabel": "저장 코드",
  "backup.importCode": "불러오기",
  "backup.exported": "파일을 내려받았습니다. 내려받기가 되지 않았다면 아래 코드를 복사해 두세요.",
  "backup.exportedCode": "이 화면에서는 파일을 받을 수 없습니다. 아래 코드를 복사해 두세요.",
  "backup.done": "저장 칸 {n}개를 불러왔습니다. 위의 칸에서 골라 불러오세요.",
  "backup.bad": "BETWEEN SESSIONS 저장 파일이 아닙니다.",
  "backup.empty": "붙여 넣은 코드가 없습니다.",
  "ttl.credits": "크레딧",
  "ttl.sound": "배경 소리: {state}",
  "ttl.soundOn": "켜짐",
  "ttl.soundOff": "꺼짐",
  "ttl.back": "돌아가기",
  "ttl.foot": "© 2016 Between Sessions Counseling Network. 이 서비스는 가상의 서비스입니다.",
  "ttl.toTitle": "타이틀 화면으로",
  "ttl.toTitleConfirm": "저장하지 않은 진행은 사라집니다. 타이틀로 가시겠습니까?",

  /* ---------- 시작 전 이용 안내 ---------- */
  "notice.heading": "서비스 이용 안내",
  "notice.p1": "BETWEEN SESSIONS는 온라인 심리상담 사이트를 무대로 한 심리 공포 게임입니다. 등장하는 인물, 기관, 사건은 모두 허구입니다.",
  "notice.p2": "불안과 공황, 수면 문제, 기억의 공백, 반복되는 악몽, 가까운 사람과의 관계를 다룹니다. 후반부에는 죽음과 정신 건강 위기를 다루는 장면이 있습니다.",
  "notice.p3": "게임 속 상담은 실제 상담을 대신하지 않습니다. 지금 많이 힘들거나 스스로를 해칠 생각이 든다면, 자살예방상담전화 109로 24시간 연락할 수 있습니다.",
  "notice.p4": "자동 저장이 없습니다. 저장 칸은 네 개이며, 메뉴의 '저장'에서 직접 저장해 주세요.",
  "notice.p5": "헤드폰을 권장합니다. 소리는 설정에서 끌 수 있습니다.",
  "notice.p6": "가입할 때 이름은 한글로 넣으셔도 됩니다. 영문 표기는 자동으로 만들어집니다.",
  "notice.agree": "확인했습니다. 시작하기",

  /* ---------- 기록 ---------- */
  "rec.heading": "기록",
  "rec.lead": "이 브라우저에서 본 결말과 찾은 것들입니다. 저장 칸과는 따로 남습니다.",
  "rec.endings": "결말",
  "rec.epilogues": "이어지는 이야기",
  "rec.unknown": "???",
  "rec.epi.truth": "진실",
  "rec.epi.cover": "덮은 채로",
  "rec.found": "찾은 것",
  "rec.memos": "쓴 적 없는 메모",
  "rec.items": "출처 불명 물품",
  "rec.oms": "엘리엇과의 옛 메시지",
  "rec.wren": "바뀌어 보내진 답",
  "rec.plays": "체험을 끝낸 횟수",
  "rec.cx": "기록 대조로 찾은 어긋남",
  "rec.hw": "써 본 과제 종류",
  "rec.sess": "본 상담 회차",
  "rec.new": "새로 찾음",
  "ending.toRecords": "기록 보기",
  "rec.count": "{a} / {n}",
  "rec.reset": "기록 지우기",
  "rec.resetConfirm": "정말 지울까요? 한 번 더 누르면 지워집니다.",

  /* ---------- 크레딧 ---------- */
  "cr.heading": "크레딧",
  "cr.lines": "BETWEEN SESSIONS\n\n기획 · 시나리오 · 아트 디렉션\n은룡\n\n등장인물\nClaire Bennett · Daniel Cho · Emily Ward · Adrian Hale\nElliot Hale\n\n이 게임에 나오는 인물, 기관, 사건은 모두 허구입니다.\n게임 속 상담 내용은 실제 심리상담을 대신하지 않습니다.\n\n자살예방상담전화 109 (24시간)\n\n플레이해 주셔서 감사합니다.",

  /* ---------- 첫날 안내 ---------- */
  "guide.heading": "처음 오신 분께",
  "guide.p0": "이름은 한글로 넣으셔도 됩니다. 개인정보 칸에는 영문 표기로 보이고, 상담사는 넣으신 한글 이름 그대로 부릅니다. 이름은 '내 정보'에서 확인할 수 있습니다.",
  "guide.p1": "하루는 오전 7시에 시작합니다. 홈 화면의 할 일을 하나 할 때마다 정해진 만큼 시간이 흐릅니다. 상담은 예약한 시각에 시작됩니다.",
  "guide.p2": "상담은 '상담' 메뉴에서 예약합니다. 상담사마다 상담 요일이 정해져 있습니다. 상담이 끝나면 다음 예약을 걸 수 있습니다.",
  "guide.p3": "할 일을 마치면 오른쪽의 '잠자기'로 하루를 끝냅니다. 21일째 밤에 체험이 끝납니다.",
  "guide.p4": "자동 저장이 없습니다. 중요한 순간마다 왼쪽의 '저장'에서 직접 저장해 주세요.",
  "guide.p5": "아이디와 비밀번호를 기억해 두세요. 게임을 다시 켠 뒤 로그인하면, 같은 아이디와 비밀번호로 저장한 기록 중 가장 최근 것을 불러옵니다.",
  "guide.ok": "알겠습니다",

  /* ---------- 잠자기 암전 ---------- */
  "night.wren": "아직 안 끝났어.\n내가 대신 대답해 둘게.\n잊어. 그게 너 몫이잖아.\n문 잠갔어?\n오늘도 그 길로 갔어.\n쉿.\n우리 둘 다 깨어 있어.",
  "night.last": "마지막 상담 기록이 정리되고 있습니다.",

  /* ---------- 밤사이 도착한 것 ---------- */
  "overnight.heading": "밤사이 도착한 것",
  "overnight.item": "출처를 알 수 없는 물품이 들어와 있습니다: {name}",
  "overnight.mail": "새 메일 {n}통",
  "overnight.memo": "새 메모 {n}개",
  "overnight.om": "다시 열린 옛 메시지 {n}개",

  /* ---------- 저장 칸 ---------- */
  "save.slotSessions": "상담 {n}회 · 최근 상담: {name}",
  "save.slotNoSession": "아직 받은 상담이 없습니다",
  "save.slotEnded": "체험 종료",

  /* ---------- 2회차 ---------- */
  "intake.replay": "이 기기에서 이전 상담 기록 1건이 확인되었습니다. 해당 기록은 열람할 수 없습니다."
});

window.REPLAY_LINES = {
  claire: "혹시 전에 저희 서비스를 이용하신 적이 있으신가요? 왠지 낯이 익은 것 같아서요. 실례했습니다. 처음 뵙는 분께 드릴 말씀은 아니었네요.",
  daniel: "이 계정과 같은 기기에서 이전 상담 기록 1건이 조회됩니다. 내용은 비어 있습니다. 시스템 오류일 가능성이 높습니다. 진행하겠습니다.",
  emily: "처음 오셨지요? …기록에는 처음이라고 되어 있습니다. 기록을 기준으로 하겠습니다.",
  adrian: "……처음 뵙겠습니다. 그렇게 말씀드리는 게 맞겠지요."
};

(function () {
  const D = window.DIALOGUE && window.DIALOGUE.ko;
  if (!D) return;
  Object.keys(window.REPLAY_LINES).forEach(c => {
    const sc = D[c] && D[c].sessions[0];
    if (!sc) return;
    sc.nodes.rp0 = { lines: [{ text: window.REPLAY_LINES[c], cond: { replay: true }, pause: 2200 }], next: sc.start };
    sc.start = "rp0";
  });
})();
