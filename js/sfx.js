/* ==========================================================
   sfx.js : 파일 없이 합성하는 짧은 효과음
   - tick()  : 키보드 한 번 누르는 소리
   - clang() : 철문이 닫히는 소리 (교도소 장면)
   - rec()   : 녹화 장비가 켜지는 짧은 삑 소리 (진술 녹화실 장면)
   - ambient(mode) : 본편 배경 소리. "off" / "bright"(조용한 방: 낮은 방 소리와 기기 웅웅거림)
                     / "cracked"(같은 방인데 낮은 울림이 깔리고 웅웅거림이 맥놀이로 흔들린다)
     브라우저는 사용자가 한 번 누르기 전에는 소리를 막으므로, 첫 클릭 때 시작된다.
   소리를 낼 수 없는 환경이면 조용히 넘어간다.
   ========================================================== */
window.SFX = (function () {
  let ctx = null, master = null;
  // 음량: 설정 화면의 효과음 켜기/끄기와 음량(0~1). 모든 소리가 이 출력 하나를 지난다.
  function prefs() {
    let on = true, vol = 0.8;
    try {
      on = localStorage.getItem("bs.sfx") !== "off";
      const v = Number(localStorage.getItem("bs.sfxVol"));
      if (!isNaN(v) && localStorage.getItem("bs.sfxVol") !== null) vol = Math.max(0, Math.min(1, v));
    } catch (e) { /* 기본값 */ }
    return { on, vol };
  }
  function OUT(a) {
    if (!master) { master = a.createGain(); master.connect(a.destination); }
    master.gain.value = prefs().vol;
    return master;
  }
  function fxOn() { return prefs().on; }
  function ac() {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended" && ctx.resume) ctx.resume();
    return ctx;
  }
  function noise(a, sec, shape) {
    const len = Math.floor(a.sampleRate * sec);
    const buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * shape(i / len);
    const src = a.createBufferSource(); src.buffer = buf;
    return src;
  }
  function tick() {
    try {
      const a = ac();
      const src = noise(a, 0.018, x => Math.pow(1 - x, 3));
      const f = a.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1800 + Math.random() * 1600; f.Q.value = 1.2;
      const g = a.createGain(); g.gain.value = 0.22;
      src.connect(f); f.connect(g); g.connect(OUT(a)); src.start();
    } catch (e) { /* 소리 없음 */ }
  }
  // 철문 소리: 어긋난 배음 여러 개가 빠르게 줄어드는 금속성 타격 + 걸쇠가 걸리는 두 번째 소리
  function hit(a, at, base, vol) {
    [1, 2.56, 5.4, 9.1, 13.3].forEach((r, i) => {
      const o = a.createOscillator(); o.type = "sine"; o.frequency.value = base * r;
      const g = a.createGain();
      g.gain.setValueAtTime(vol / (i + 1), at);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 1.6 / (i * 0.7 + 1));
      o.connect(g); g.connect(OUT(a)); o.start(at); o.stop(at + 1.7);
    });
    const n = noise(a, 0.09, x => Math.pow(1 - x, 2));
    const f = a.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 2200;
    const g = a.createGain(); g.gain.value = vol * 1.4;
    n.connect(f); f.connect(g); g.connect(OUT(a)); n.start(at);
  }
  function clang() {
    try {
      const a = ac(), t0 = a.currentTime + 0.02;
      hit(a, t0, 118, 0.22);
      hit(a, t0 + 0.21, 176, 0.09);
    } catch (e) { /* 소리 없음 */ }
  }
  // 녹화 시작음: 낮은 딸깍 뒤에 높고 가는 삑 한 번
  function rec() {
    try {
      const a = ac(), t0 = a.currentTime + 0.02;
      const n = noise(a, 0.025, x => Math.pow(1 - x, 3));
      const f = a.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900;
      const ng = a.createGain(); ng.gain.value = 0.35;
      n.connect(f); f.connect(ng); ng.connect(OUT(a)); n.start(t0);
      const o = a.createOscillator(); o.type = "sine"; o.frequency.value = 1760;
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t0 + 0.12);
      g.gain.exponentialRampToValueAtTime(0.06, t0 + 0.13);
      g.gain.setValueAtTime(0.06, t0 + 0.42);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.46);
      o.connect(g); g.connect(OUT(a)); o.start(t0 + 0.12); o.stop(t0 + 0.5);
    } catch (e) { /* 소리 없음 */ }
  }
  // ---------- 본편 배경 소리 ----------
  let amb = null, ambMode = "off";
  function buildAmbient(a) {
    const master = a.createGain(); master.gain.value = 0; master.connect(OUT(a));
    // 방 소리: 갈색 잡음을 낮게 거른다
    const len = a.sampleRate * 4, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
    const room = a.createBufferSource(); room.buffer = buf; room.loop = true;
    const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 380;
    const roomG = a.createGain(); roomG.gain.value = 0.5;
    room.connect(lp); lp.connect(roomG); roomG.connect(master); room.start();
    // 기기 웅웅거림
    const hum = a.createOscillator(); hum.frequency.value = 60;
    const hum2 = a.createOscillator(); hum2.frequency.value = 120;
    const humG = a.createGain(); humG.gain.value = 0.05;
    hum.connect(humG); hum2.connect(humG); humG.connect(master); hum.start(); hum2.start();
    // 균열 뒤: 맥놀이 나는 낮은 울림
    const dr1 = a.createOscillator(); dr1.type = "triangle"; dr1.frequency.value = 55;
    const dr2 = a.createOscillator(); dr2.type = "triangle"; dr2.frequency.value = 55.6;
    const drLp = a.createBiquadFilter(); drLp.type = "lowpass"; drLp.frequency.value = 220;
    const drG = a.createGain(); drG.gain.value = 0;
    dr1.connect(drLp); dr2.connect(drLp); drLp.connect(drG); drG.connect(master); dr1.start(); dr2.start();
    return { master, roomG, humG, drG, hum2 };
  }
  function ambient(mode) {
    ambMode = mode;
    try {
      if (mode === "off" && !amb) return;
      const a = ac();
      amb = amb || buildAmbient(a);
      const t = a.currentTime;
      const set = (g, v) => { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v, t, 0.8); };
      set(amb.master, mode === "off" ? 0 : mode === "cracked" ? 0.09 : 0.06);
      set(amb.drG, mode === "cracked" ? 0.35 : 0);
      set(amb.humG, mode === "cracked" ? 0.03 : 0.05);
      amb.hum2.frequency.setTargetAtTime(mode === "cracked" ? 117 : 120, t, 2);
    } catch (e) { /* 소리 없음 */ }
  }
  // 첫 클릭에서 막혀 있던 소리를 연다
  if (typeof document !== "undefined" && document.addEventListener) {
    document.addEventListener("pointerdown", () => { if (ambMode !== "off") ambient(ambMode); else if (ctx && ctx.state === "suspended") ctx.resume(); });
  }
  // 벽시계 초침: 낮고 둔한 짧은 똑딱
  function clock(soft) {
    try {
      const a = ac();
      const src = noise(a, 0.03, x => Math.pow(1 - x, 4));
      const f = a.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = soft ? 900 : 1300; f.Q.value = 4;
      const g = a.createGain(); g.gain.value = 0.32;
      src.connect(f); f.connect(g); g.connect(OUT(a)); src.start();
    } catch (e) { /* 소리 없음 */ }
  }
  // 알림음: 두 음 띵동. 균열 이후에는 두 번째 음이 살짝 낮게 어긋난다.
  function chime(cracked) {
    try {
      const a = ac(); const t0 = a.currentTime + 0.01;
      [[659.25, 0], [880 * (cracked ? Math.pow(2, -45 / 1200) : 1), 0.14]].forEach(([fr, dt]) => {
        const o = a.createOscillator(); o.type = "sine"; o.frequency.value = fr;
        const g = a.createGain();
        g.gain.setValueAtTime(0.0001, t0 + dt);
        g.gain.exponentialRampToValueAtTime(0.09, t0 + dt + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.7);
        o.connect(g); g.connect(OUT(a)); o.start(t0 + dt); o.stop(t0 + dt + 0.75);
      });
    } catch (e) { /* 소리 없음 */ }
  }
  // ---------- 활동 소리 (12-26) ----------
  // 걸러낸 잡음 한 덩이: at 초에 시작, len 초 동안, 대역 필터 주파수 f0→f1
  function burst(a, at, len, f0, f1, vol, q, shape) {
    const n = noise(a, len, shape || (x => Math.sin(Math.PI * x)));
    const f = a.createBiquadFilter(); f.type = "bandpass"; f.Q.value = q || 1.5;
    f.frequency.setValueAtTime(f0, at); f.frequency.linearRampToValueAtTime(f1 || f0, at + len);
    const g = a.createGain(); g.gain.value = vol;
    n.connect(f); f.connect(g); g.connect(OUT(a)); n.start(at);
  }
  // 맑은 울림 하나 (식기, 알림)
  function ping(a, at, fr, vol, dec, type) {
    const o = a.createOscillator(); o.type = type || "sine"; o.frequency.value = fr;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dec);
    o.connect(g); g.connect(OUT(a)); o.start(at); o.stop(at + dec + 0.05);
  }
  const R = (lo, hi) => lo + Math.random() * (hi - lo);
  const SOUNDS = {
    // 식사: 수저가 그릇에 닿는 달그락 몇 번
    meal(a, t) {
      [0, 0.32, 0.55, 1.05, 1.3].forEach(dt => {
        const b = R(2300, 3400);
        ping(a, t + dt, b, 0.05, 0.25); ping(a, t + dt, b * 2.7, 0.02, 0.12);
        burst(a, t + dt, 0.02, 4000, 4000, 0.08, 2, x => 1 - x);
      });
    },
    // 샤워: 물줄기 소리가 서서히 커졌다가 잦아든다
    shower(a, t) {
      const len = 2.6;
      const n = noise(a, len, x => Math.min(1, x * 4) * Math.min(1, (1 - x) * 3));
      const hp = a.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 900;
      const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 7000;
      const g = a.createGain(); g.gain.value = 0.16;
      n.connect(hp); hp.connect(lp); lp.connect(g); g.connect(OUT(a)); n.start(t);
      for (let i = 0; i < 14; i++) burst(a, t + 0.2 + i * 0.16 + R(0, 0.08), 0.03, R(1500, 3000), null, 0.06, 6);
    },
    // 휴식: 느린 숨 한 번과 조용한 시계 소리
    rest(a, t) {
      burst(a, t, 1.4, 500, 800, 0.10, 0.8);
      burst(a, t + 1.5, 1.6, 700, 400, 0.08, 0.8);
      [0.4, 1.4, 2.4].forEach(dt => burst(a, t + dt, 0.03, 1100, null, 0.12, 4, x => Math.pow(1 - x, 4)));
    },
    // 취미: 연필이 종이 위를 사각사각
    hobby(a, t) {
      for (let i = 0; i < 9; i++) burst(a, t + i * 0.17 + R(0, 0.05), R(0.08, 0.14), R(2800, 3600), R(3200, 4200), 0.07, 2.5);
    },
    // 일기: 펜으로 한 줄씩 적는 소리
    diary(a, t) {
      for (let i = 0; i < 7; i++) burst(a, t + i * 0.13, R(0.06, 0.1), R(2000, 2600), R(2400, 3000), 0.06, 3);
      for (let i = 0; i < 6; i++) burst(a, t + 1.15 + i * 0.12, R(0.05, 0.09), R(2000, 2600), R(2400, 3000), 0.06, 3);
    },
    // 사진·문서 열람: 종이를 넘기는 소리 두 번
    documents(a, t) {
      burst(a, t, 0.32, 800, 4500, 0.16, 0.9);
      burst(a, t + 0.7, 0.3, 900, 4200, 0.14, 0.9);
    },
    // 메모 확인: 쪽지를 펴는 바스락 소리
    memo(a, t) {
      for (let i = 0; i < 5; i++) burst(a, t + i * 0.06, 0.07, R(2500, 5000), null, 0.09, 1.2);
    },
    // 물품 확인·조사: 물건을 집어 드는 둔한 소리와 짧은 덜그럭
    glance(a, t) {
      ping(a, t, 140, 0.12, 0.18, "triangle");
      burst(a, t, 0.06, 600, 300, 0.12, 1);
      burst(a, t + 0.18, 0.05, 2600, null, 0.05, 3);
    },
    inspect(a, t) {
      SOUNDS.glance(a, t);
      burst(a, t + 0.5, 0.25, 1500, 3000, 0.06, 1.2);
      burst(a, t + 0.9, 0.05, 2400, null, 0.05, 3);
    },
    // 폰 확인: 화면을 켜는 딸깍
    messages(a, t) {
      burst(a, t, 0.02, 1800, null, 0.18, 3, x => 1 - x);
      ping(a, t + 0.05, 1320, 0.025, 0.12);
    },
    // 답장 보내기: 위로 올라가는 짧은 전송음
    reply(a, t) {
      const o = a.createOscillator(); o.type = "sine";
      o.frequency.setValueAtTime(700, t); o.frequency.exponentialRampToValueAtTime(1500, t + 0.12);
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g); g.connect(OUT(a)); o.start(t); o.stop(t + 0.2);
    },
    // 기록 대조: 종이 두 장을 나란히 놓는 소리
    compare(a, t) {
      burst(a, t, 0.18, 1200, 3000, 0.12, 1);
      burst(a, t + 0.35, 0.18, 1200, 3000, 0.12, 1);
    },
    // 메일·양식·예약 같은 화면 일: 마우스 딸깍
    click(a, t) {
      burst(a, t, 0.012, 3000, null, 0.2, 2, x => 1 - x);
      burst(a, t + 0.07, 0.01, 2400, null, 0.12, 2, x => 1 - x);
    },
    // 비톡: 메시지 도착 '뽁'
    pop(a, t) {
      const o = a.createOscillator(); o.type = "sine";
      o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(980, t + 0.06);
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.08, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g); g.connect(OUT(a)); o.start(t); o.stop(t + 0.18);
    }
  };
  const ACT_SOUND = { mail: "click", forms: "click", progress: "click", book: "click", other: "click", survey: "click", reread: "documents" };
  function act(id) {
    if (!fxOn()) return;
    try {
      const a = ac(); const name = SOUNDS[id] ? id : ACT_SOUND[id];
      if (name && SOUNDS[name]) SOUNDS[name](a, a.currentTime + 0.02);
    } catch (e) { /* 소리 없음 */ }
  }
  // 설정에서 음량을 바꾸면 들려 줄 짧은 소리
  function preview() { act("click"); }
  const guard = fn => function () { if (fxOn()) return fn.apply(null, arguments); };
  return { tick: guard(tick), clang: guard(clang), rec: guard(rec), ambient, clock: guard(clock), chime: guard(chime), act, preview,
           pop: () => act("pop"), send: () => act("reply"), setVolume() { if (master) master.gain.value = prefs().vol; } };
})();
