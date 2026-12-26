/* ==========================================================
   translit.js : 영문 이름 → 한글 발음
   1) 사전(DICT)에 있는 이름(성, 이름 각각)은 사전 값을 쓴다.
   2) 사전에 없으면 규칙으로 변환한다. (외래어 표기법을 단순화한 근사치)
   이름이 어색하게 읽히면 DICT에 항목만 추가하면 된다.
   Translit.toHangul("Rowan") → "로완"
   ========================================================== */
(function () {
  "use strict";

  // ---------- 1) 사전 ----------
  const DICT_TEXT = `
aaron 에런|ann 앤|anne 앤|adam 아담|adrian 에이드리언|alan 앨런|albert 앨버트|alex 알렉스|alexander 알렉산더|alice 앨리스|amanda 어맨다|amy 에이미|
andrew 앤드루|angela 안젤라|anna 애나|anthony 앤서니|ashley 애슐리|audrey 오드리|ava 에이바|bella 벨라|ben 벤|benjamin 벤저민|
bennett 베넷|blake 블레이크|brian 브라이언|brooks 브룩스|caleb 케일럽|carl 칼|carter 카터|charles 찰스|charlie 찰리|chloe 클로이|
chris 크리스|christopher 크리스토퍼|claire 클레어|clara 클라라|daniel 대니얼|david 데이비드|dylan 딜런|elena 엘레나|eli 일라이|
elijah 일라이자|elliot 엘리엇|elliott 엘리엇|ella 엘라|emily 에밀리|emma 엠마|eric 에릭|ethan 이선|eva 에바|evan 에반|felix 펠릭스|
finn 핀|frank 프랭크|gabriel 게이브리얼|grace 그레이스|hale 헤일|hannah 해나|harry 해리|henry 헨리|isaac 아이작|isabel 이저벨|jack 잭|
jacob 제이콥|james 제임스|jane 제인|jason 제이슨|jessica 제시카|jim 짐|john 존|jonathan 조너선|joseph 조지프|joshua 조슈아|julia 줄리아|
julian 줄리언|justin 저스틴|kate 케이트|katherine 캐서린|kevin 케빈|kyle 카일|laura 로라|lena 레나|leo 레오|liam 리암|lily 릴리|
lisa 리사|logan 로건|lucas 루카스|lucy 루시|luke 루크|luna 루나|madison 매디슨|mark 마크|mary 메리|mason 메이슨|matthew 매슈|
max 맥스|maya 마야|mia 미아|michael 마이클|mike 마이크|nathan 네이선|nick 닉|nina 니나|noah 노아|oliver 올리버|olivia 올리비아|
oscar 오스카|owen 오언|paul 폴|peter 피터|rachel 레이철|rebecca 레베카|richard 리처드|robert 로버트|rose 로즈|rowan 로완|ruby 루비|
ryan 라이언|sam 샘|samuel 새뮤얼|sara 세라|sarah 세라|sean 숀|sophia 소피아|sophie 소피|stella 스텔라|steven 스티븐|thomas 토머스|
tom 톰|tyler 타일러|victor 빅터|victoria 빅토리아|vincent 빈센트|will 윌|william 윌리엄|zoe 조이|eunryong 은룡`;

  const DICT = {};
  DICT_TEXT.split("|").forEach(pair => {
    const m = pair.trim().match(/^([a-z]+)\s+(\S+)$/);
    if (m) DICT[m[1]] = m[2];
  });

  // ---------- 2) 규칙 ----------
  const ONSET = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  const VOWEL = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
  const CODA = ["", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];

  function compose(on, v, co) {
    if ("ㅈㅉㅊ".indexOf(on) >= 0) v = { "ㅑ": "ㅏ", "ㅕ": "ㅓ", "ㅛ": "ㅗ", "ㅠ": "ㅜ", "ㅖ": "ㅔ" }[v] || v;
    return String.fromCharCode(0xAC00 + (ONSET.indexOf(on) * 21 + VOWEL.indexOf(v)) * 28 + CODA.indexOf(co || ""));
  }

  const CONS = { b: "ㅂ", c: "ㅋ", d: "ㄷ", f: "ㅍ", g: "ㄱ", h: "ㅎ", j: "ㅈ", k: "ㅋ", l: "ㄹ", m: "ㅁ", n: "ㄴ", p: "ㅍ", r: "ㄹ", s: "ㅅ", t: "ㅌ", v: "ㅂ", z: "ㅈ" };
  const SONORANT_CODA = { "ㄴ": "ㄴ", "ㅁ": "ㅁ", "ㄹ": "ㄹ", "ㅇ": "ㅇ" };
  const STOP_CODA = { "ㅋ": "ㄱ", "ㅌ": "ㅅ", "ㅍ": "ㅂ" };
  const GLIDE_W = { "ㅏ": "ㅘ", "ㅔ": "ㅞ", "ㅣ": "ㅟ", "ㅓ": "ㅝ", "ㅗ": "ㅗ", "ㅜ": "ㅜ", "ㅡ": "ㅜ" };
  const GLIDE_Y = { "ㅏ": "ㅑ", "ㅔ": "ㅖ", "ㅗ": "ㅛ", "ㅜ": "ㅠ", "ㅓ": "ㅕ", "ㅣ": "ㅣ", "ㅡ": "ㅠ" };
  const isV = ch => "aeiou".indexOf(ch) >= 0;

  function tokenize(w) {
    // 철자 전처리
    w = w.replace(/qu/g, "kw").replace(/x/g, "ks").replace(/ph/g, "f").replace(/wh/g, "w")
      .replace(/^chr/, "kr").replace(/^kn/, "n").replace(/^wr/, "r").replace(/ght/g, "t").replace(/gh$/, "").replace(/ck/g, "k")
      .replace(/([bcdfghjklmnpqrstvz])\1+/g, "$1");
    // 끝의 묵음 e: 앞 모음이 길어진다. (a_e → 에이, i_e → 아이, u_e → 유)
    w = w.replace(/ce$/, "se").replace(/ge$/, "je");
    let longVowelAt = -1;
    if (w.length > 3 && /[bcdfgjklmnprstvz]e$/.test(w) && /[aeiouy]/.test(w.slice(0, -2))) {
      if (/[aiou][bcdfgjklmnprstvz]e$/.test(w)) longVowelAt = w.length - 3;
      w = w.slice(0, -1);
    }

    const out = [];
    let i = 0;
    while (i < w.length) {
      const c = w[i], n = w[i + 1], nn = w[i + 2];
      const two = c + (n || "");
      const atEnd = i + 1 >= w.length;

      // ----- 자음 묶음 -----
      if (two === "ch") { out.push({ k: "C", j: "ㅊ", eu: "ㅣ" }); i += 2; continue; }
      if (two === "sh") { out.push({ k: "C", j: "ㅅ", eu: "ㅣ", pal: true }); i += 2; continue; }
      if (two === "th") { out.push({ k: "C", j: "ㅅ" }); i += 2; continue; }
      if (two === "ng") {
        out.push({ k: "C", j: "ㅇ", coda: "ㅇ" });
        i += 2;
        if (w[i] && isV(w[i])) out.push({ k: "C", j: "ㄱ" });   // 모음이 이어지면 g는 다음 음절의 첫소리
        continue;
      }
      // ----- 반모음 w, y -----
      if (c === "y" && out.length && out[out.length - 1].k === "C") { out.push({ k: "V", nuc: ["ㅣ"] }); i += 1; continue; }
      if ((c === "w" || c === "y") && n && isV(n)) {
        const vn = vowelUnit(w, i + 1, longVowelAt);
        if (vn) {
          const g = c === "w" ? GLIDE_W : GLIDE_Y;
          const nuc = vn.nuc.slice();
          nuc[0] = g[nuc[0]] || nuc[0];
          out.push({ k: "V", nuc, glide: true });
          i += 1 + vn.len;
          continue;
        }
      }
      if (c === "y") { out.push({ k: "V", nuc: ["ㅣ"] }); i += 1; continue; }
      if (c === "w") { out.push({ k: "V", nuc: ["ㅜ"] }); i += 1; continue; }
      if (c === "h" && out.length && out[out.length - 1].k === "V" && (atEnd || !isV(n))) { i += 1; continue; }
      // ----- r: 모음 뒤에서 자음 앞이나 끝에 오면 읽지 않는다 -----
      if (c === "r" && out.length && out[out.length - 1].k === "V" && (atEnd || !isV(n))) { out[out.length - 1].short = false; i += 1; continue; }
      // ----- 모음 -----
      if (isV(c)) {
        const vn = vowelUnit(w, i, longVowelAt);
        out.push({ k: "V", nuc: vn.nuc, short: vn.short });
        i += vn.len;
        continue;
      }
      // ----- 자음 -----
      if (c === "c" && n && "eiy".indexOf(n) >= 0) { out.push({ k: "C", j: "ㅅ" }); i += 1; continue; }
      if (c === "g" && n === "e" && i > 0) { out.push({ k: "C", j: "ㅈ" }); i += 1; continue; }
      if (CONS[c]) { out.push({ k: "C", j: CONS[c], letter: c }); i += 1; continue; }
      i += 1;                                   // 알 수 없는 글자는 건너뛴다
    }
    return out;
  }

  // 위치 i의 모음 글자들을 하나의 소리로 읽는다. 반환: { nuc:[모음...], len, short }
  function vowelUnit(w, i, longAt) {
    const c = w[i], n = w[i + 1], two = c + (n || "");
    const atEnd = i + 1 >= w.length;
    if (i === longAt) {
      const long = { a: ["ㅔ", "ㅣ"], i: ["ㅏ", "ㅣ"], o: ["ㅗ"], u: ["ㅠ"] }[c];
      if (long) return { nuc: long, len: 1 };
    }
    if (two === "ai" || two === "ay") return { nuc: ["ㅔ", "ㅣ"], len: 2 };
    if (two === "ee" || two === "ea") return { nuc: ["ㅣ"], len: 2 };
    if (two === "ie" && atEnd === false && w.length === i + 2) return { nuc: ["ㅣ"], len: 2 };
    if (two === "ei" || two === "ey") return { nuc: w.length === i + 2 && c === "e" && n === "y" ? ["ㅣ"] : ["ㅔ", "ㅣ"], len: 2 };
    if (two === "oo") return { nuc: ["ㅜ"], len: 2 };
    if (two === "ou") return { nuc: ["ㅏ", "ㅜ"], len: 2 };
    if (two === "oi" || two === "oy") return { nuc: ["ㅗ", "ㅣ"], len: 2 };
    if (two === "au" || two === "aw") return { nuc: ["ㅗ"], len: 2 };
    if (two === "ew") return { nuc: ["ㅠ"], len: 2 };
    if (two === "ow") return { nuc: ["ㅗ"], len: (n && w[i + 2] && isV(w[i + 2])) ? 1 : 2 };
    // 끝의 -er, -or, -ar, -ur, -ir
    if (n === "r" && w.length === i + 2) {
      if (c === "a") return { nuc: ["ㅏ"], len: 2 };
      return { nuc: ["ㅓ"], len: 2 };
    }
    const closed = n && !isV(n) && !(n === "y" && w.length === i + 2) && !(w[i + 2] && isV(w[i + 2]));
    switch (c) {
      case "a": return { nuc: ["ㅏ"], len: 1, short: closed };
      case "e": return { nuc: ["ㅔ"], len: 1, short: closed };
      case "i": return { nuc: ["ㅣ"], len: 1, short: closed };
      case "o": return { nuc: ["ㅗ"], len: 1, short: closed };
      default:  return { nuc: [closed ? "ㅓ" : "ㅜ"], len: 1, short: closed };
    }
  }

  function syllabify(tokens) {
    const sy = [];
    let cur = null;
    const push = () => { if (cur) { sy.push(cur); cur = null; } };
    const giveEu = tok => ({ on: tok.j, v: tok.eu || "ㅡ", co: "" });

    tokens.forEach((tk, idx) => {
      const prev = tokens[idx - 1], next = tokens[idx + 1];
      if (tk.k === "V") {
        if (cur && cur.v === null) { cur.v = tk.nuc[0]; cur.short = tk.short; }
        else { push(); cur = { on: "ㅇ", v: tk.nuc[0], co: "", short: tk.short }; }
        if (cur.on !== "ㅇ" && cur.pal) cur.v = { "ㅏ": "ㅑ", "ㅔ": "ㅖ", "ㅗ": "ㅛ", "ㅜ": "ㅠ", "ㅓ": "ㅕ" }[cur.v] || cur.v;
        tk.nuc.slice(1).forEach(extra => { push(); cur = { on: "ㅇ", v: extra, co: "" }; });
        return;
      }
      // 자음
      if (next && next.k === "V") {
        // 모음 사이의 l은 겹쳐 읽는다 (Emily → 에밀리)
        if (tk.letter === "l" && prev && prev.k === "V" && cur && cur.v && !cur.co) cur.co = "ㄹ";
        if (cur && cur.v === null) { cur.v = "ㅡ"; push(); }
        else push();
        cur = { on: tk.j, v: null, co: "", pal: tk.pal };
        return;
      }
      const isEnd = !next;
      if (tk.coda && cur && cur.v && !cur.co) { cur.co = tk.coda; return; }
      if (SONORANT_CODA[tk.j] && tk.letter && cur && cur.v && !cur.co) { cur.co = SONORANT_CODA[tk.j]; return; }
      if (STOP_CODA[tk.j] && cur && cur.v && !cur.co && cur.short && !tk.eu) { if (cur.v === "ㅏ") cur.v = "ㅐ"; cur.co = STOP_CODA[tk.j]; return; }
      // 그 밖의 자음은 '으'를 붙여 따로 읽는다
      if (cur && cur.v === null) { cur.v = "ㅡ"; }
      push();
      sy.push(giveEu(tk));
      if (tk.pal) { /* sh 뒤의 으는 '시' */ }
    });
    if (cur && cur.v === null) cur.v = "ㅡ";
    push();
    return sy;
  }

  function rules(word) {
    const w = String(word).toLowerCase().replace(/[^a-z]/g, "");
    if (!w) return "";
    return syllabify(tokenize(w)).map(s => compose(s.on, s.v, s.co)).join("");
  }

  // 이름 전체 변환: 공백으로 나뉜 단어마다 사전 → 규칙 순서
  function toHangul(name) {
    return String(name).trim().split(/\s+/).filter(Boolean).map(part => {
      const key = part.toLowerCase();
      return DICT[key] || rules(part);
    }).join(" ");
  }

  // ---------- 3) 한글 이름 → 영문 표기 (국어의 로마자 표기법을 단순화) ----------
  // 플레이어가 한글로 이름을 넣으면, 개인정보 칸에 보일 영문 표기를 여기서 만든다.
  // 상담사는 입력한 한글 이름을 그대로 부른다.  Translit.toRoman("은룡") → "Eunryong", toRoman("안건호") → "Ahn Geonho"
  const R_ON = ["g", "kk", "n", "d", "tt", "r", "m", "b", "pp", "s", "ss", "", "j", "jj", "ch", "k", "t", "p", "h"];
  const R_V = ["a", "ae", "ya", "yae", "eo", "e", "yeo", "ye", "o", "wa", "wae", "oe", "yo", "u", "wo", "we", "wi", "yu", "eu", "ui", "i"];
  // 받침의 대표음
  const R_CO_END = ["", "k", "k", "k", "n", "n", "n", "t", "l", "k", "m", "l", "l", "l", "p", "l", "m", "p", "p", "t", "t", "ng", "t", "t", "k", "t", "p", "t"];
  // 이름 표기는 소리 변화(연음 등)를 따르지 않고 음절마다 적는다. ㄹㄹ만 ll.
  // 세 글자(복성은 네 글자) 이름이고 첫 글자가 흔한 성이면 성을 띄어 관용 표기로 적는다: 안건호 → An Geonho 가 아니라 Ahn Geonho
  const SURNAME = { "김": "Kim", "이": "Lee", "박": "Park", "최": "Choi", "정": "Jung", "강": "Kang", "조": "Cho", "윤": "Yoon", "장": "Jang", "임": "Lim",
    "한": "Han", "오": "Oh", "서": "Seo", "신": "Shin", "권": "Kwon", "황": "Hwang", "안": "Ahn", "송": "Song", "류": "Ryu", "유": "Yoo", "전": "Jeon",
    "홍": "Hong", "고": "Ko", "문": "Moon", "양": "Yang", "손": "Son", "배": "Bae", "백": "Baek", "허": "Heo", "남": "Nam", "심": "Shim", "노": "Noh",
    "하": "Ha", "곽": "Kwak", "성": "Sung", "차": "Cha", "주": "Joo", "우": "Woo", "구": "Koo", "민": "Min", "엄": "Eom", "채": "Chae", "원": "Won",
    "천": "Cheon", "방": "Bang", "공": "Kong", "현": "Hyun", "함": "Ham", "변": "Byun", "염": "Yeom", "여": "Yeo", "추": "Choo", "도": "Do", "석": "Seok",
    "선": "Sun", "설": "Seol", "마": "Ma", "길": "Gil", "연": "Yeon", "표": "Pyo", "명": "Myung", "기": "Ki", "반": "Ban", "왕": "Wang", "금": "Keum",
    "옥": "Ok", "육": "Yook", "인": "In", "진": "Jin", "지": "Ji", "나": "Na", "탁": "Tak", "국": "Kook", "용": "Yong", "경": "Kyung", "봉": "Bong" };
  const SURNAME2 = { "황보": "Hwangbo", "남궁": "Namgung", "제갈": "Jegal", "선우": "Sunwoo", "독고": "Dokgo", "사공": "Sagong", "서문": "Seomun" };
  function romanWord(word) {
    const syl = [...word].map(ch => {
      const c = ch.charCodeAt(0) - 0xAC00;
      if (c < 0 || c > 11171) return null;
      return { on: Math.floor(c / 588), v: Math.floor((c % 588) / 28), co: c % 28 };
    }).filter(Boolean);
    let out = "";
    syl.forEach((x, i) => {
      const prev = syl[i - 1];
      out += (prev && prev.co === 8 && x.on === 5 ? "l" : R_ON[x.on]) + R_V[x.v] + R_CO_END[x.co];
    });
    return out.charAt(0).toUpperCase() + out.slice(1);
  }
  function toRoman(name) {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (parts.length === 1) {
      const w = parts[0];
      if (w.length === 4 && SURNAME2[w.slice(0, 2)]) return SURNAME2[w.slice(0, 2)] + " " + romanWord(w.slice(2));
      if (w.length === 3 && SURNAME[w[0]]) return SURNAME[w[0]] + " " + romanWord(w.slice(1));
      return romanWord(w);
    }
    return parts.map((w, i) => i === 0 && (SURNAME[w] || SURNAME2[w]) ? (SURNAME[w] || SURNAME2[w]) : romanWord(w)).join(" ");
  }
  function isHangul(s) { return /^[가-힣]+( [가-힣]+)?$/.test(String(s).trim()); }

  window.Translit = { toHangul, toRoman, isHangul, rules, DICT };
})();
