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
  let ctx = null;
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
      src.connect(f); f.connect(g); g.connect(a.destination); src.start();
    } catch (e) { /* 소리 없음 */ }
  }
  // 철문 소리: 어긋난 배음 여러 개가 빠르게 줄어드는 금속성 타격 + 걸쇠가 걸리는 두 번째 소리
  function hit(a, at, base, vol) {
    [1, 2.56, 5.4, 9.1, 13.3].forEach((r, i) => {
      const o = a.createOscillator(); o.type = "sine"; o.frequency.value = base * r;
      const g = a.createGain();
      g.gain.setValueAtTime(vol / (i + 1), at);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 1.6 / (i * 0.7 + 1));
      o.connect(g); g.connect(a.destination); o.start(at); o.stop(at + 1.7);
    });
    const n = noise(a, 0.09, x => Math.pow(1 - x, 2));
    const f = a.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 2200;
    const g = a.createGain(); g.gain.value = vol * 1.4;
    n.connect(f); f.connect(g); g.connect(a.destination); n.start(at);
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
      n.connect(f); f.connect(ng); ng.connect(a.destination); n.start(t0);
      const o = a.createOscillator(); o.type = "sine"; o.frequency.value = 1760;
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t0 + 0.12);
      g.gain.exponentialRampToValueAtTime(0.06, t0 + 0.13);
      g.gain.setValueAtTime(0.06, t0 + 0.42);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.46);
      o.connect(g); g.connect(a.destination); o.start(t0 + 0.12); o.stop(t0 + 0.5);
    } catch (e) { /* 소리 없음 */ }
  }
  // ---------- 본편 배경 소리 ----------
  let amb = null, ambMode = "off";
  function buildAmbient(a) {
    const master = a.createGain(); master.gain.value = 0; master.connect(a.destination);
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
      src.connect(f); f.connect(g); g.connect(a.destination); src.start();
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
        o.connect(g); g.connect(a.destination); o.start(t0 + dt); o.stop(t0 + dt + 0.75);
      });
    } catch (e) { /* 소리 없음 */ }
  }
  return { tick, clang, rec, ambient, clock, chime };
})();
