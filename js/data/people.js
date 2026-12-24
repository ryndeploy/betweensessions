/* ==========================================================
   data/people.js : 인물 이름 데이터
   - name  : 화면(UI, 프로필, 목록)에 표시하는 영문 이름
   - reading: 대사 안에서 부르는 한국어 발음(한글 독음)
   대사에서는 {adrian}(이름), {adrianFull}(이름+성) 같은 자리표시자를 쓰고,
   화면 라벨에는 name을 그대로 쓴다. 자세한 인물 설정은 data/counselors.json 참고.
   ========================================================== */
window.GAME_DATA = window.GAME_DATA || {};
window.GAME_DATA.people = {
  adrian: { id: "adrian-hale",    name: "Adrian Hale",    given: "Adrian", family: "Hale",    reading: { given: "에이드리언", family: "헤일" } },
  claire: { id: "claire-bennett", name: "Claire Bennett", given: "Claire", family: "Bennett", reading: { given: "클레어",     family: "베넷" } },
  daniel: { id: "daniel-brooks",  name: "Daniel Brooks",  given: "Daniel", family: "Brooks",  reading: { given: "대니얼",     family: "브룩스" } },
  emily:  { id: "emily-carter",   name: "Emily Carter",   given: "Emily",  family: "Carter",  reading: { given: "에밀리",     family: "카터" } },
  elliot: { id: "elliot-hale",    name: "Elliot Hale",    given: "Elliot", family: "Hale",    reading: { given: "엘리엇",     family: "헤일" } }
};
