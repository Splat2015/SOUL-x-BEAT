/* ==========================================================================
   SOUL x BEAT — the SMILEYS (Triangle Village sewers, 2026-12-03). Loaded after sewer.js (drawSmiley lives there).
   Group-fight enemies (group.js): SMILEY = the first one (alone, only pretending: shaky, 80% speed),
   SMILEY A / B / C = the truly corrupted duo and trio.

   Attacks (approved mock-up v2), all pink (HP), none follow the player. Each turn every standing Smiley uses a
   DIFFERENT one at the same time; alone, a Smiley never repeats its last one.
   - Grin Cutter (smc): a full column of smile-shaped crescents sweeps across the board with one gap. Warning 1.5 beats:
     a blinking arrow on the entry side + a white dashed box over the gap. Direction alternates.
   - Sludge Geyser (smg): a dashed ring blinks 1.5 beats, sludge bursts there, then 4 drops fly out diagonally.
   - Muck Tide (smt): muck rises from the floor, ceiling or a wall to a dashed line. Warning 1.5 beats: three blinking
     arrows along that edge pointing in + the dashed line. Rises 1 beat, holds 2, drains 1.
   In a duo / trio each attack is lighter: wider cutter gaps, fewer geysers, rarer tides, never two tides at once.

   PROVISIONAL (still to design with the user): stats, ACTs, flavor / CHECK text, the song (user will send it),
   and rewards. (The hurt / low HP / pure looks are done: drawSmiley in sewer.js.)
   ========================================================================== */

const SM = {
  warn: 1.5,                                   // beats of warning, every attack
  smc: { n: 7, spd: 220, hw: 13, hh: 17 },     // Grin Cutter: slots in the column, px/s, hit half-sizes
  smg: { r: 30, burst: .35, sp: 170, n: 4 },   // Sludge Geyser: ring radius, burst seconds, drop px/s, drops
  smt: { up: 1, hold: 2, dn: 1 },              // Muck Tide: beats rising / holding / draining
  solo: { cut: 4, gys: 2, tide: 6, gap: 2 },   // alone: a cutter every 4 beats (gap 2 slots), a geyser every 2, a tide every 6
  grp: { cut: 4, gys: 3, tide: 8, gap: 3 },    // duo / trio: lighter
};
const SM_DK = '#b8005a', SM_MUD = '#4a5232';
const smBlink = () => SET.reduceFlash ? .8 : (Math.floor(performance.now() / 125) % 2 ? .25 : 1);
const smClip = () => { g.save(); g.beginPath(); g.rect(BX, BY, BW, BH); g.clip(); };
/* a pink arrow pointing along angle a (0 = right) */
function smArrow(x, y, a) {
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = PINK; g.beginPath();
  g.moveTo(14, 0); g.lineTo(-4, -12); g.lineTo(-4, -5); g.lineTo(-14, -5); g.lineTo(-14, 5); g.lineTo(-4, 5); g.lineTo(-4, 12); g.closePath(); g.fill(); g.restore();
}

/* ---------- Grin Cutter ---------- */
const smcW = h => SM.warn / h.sp;
const smcSlot = i => BY + (i + .5) * BH / SM.smc.n;
function smcX(h, age) { const a = age - smcW(h); if (a < 0) return null; return (h.dir > 0 ? BX - 24 : BX + BW + 24) + h.dir * a * SPB() * SM.smc.spd * h.sp; }
function smCrescent(x, y, dir) {
  g.save(); g.translate(x, y); g.scale(dir * 1.15, 1.15); g.fillStyle = PINK; g.beginPath();
  g.moveTo(-6, -15); g.quadraticCurveTo(14, 0, -6, 15); g.quadraticCurveTo(4, 0, -6, -15); g.fill(); g.restore();
}
HZX.smc = {
  u(h, age) { if (age >= smcW(h) && !h.s0) { h.s0 = 1; noise(T0(), .35, .12, 2200); tone(700, T0(), .3, 'sawtooth', .04, 250); }
    const x = smcX(h, age); if (x != null && (h.dir > 0 ? x > BX + BW + 40 : x < BX - 40)) h.dead = 1; },
  h(h, p) { const x = smcX(h, bt - h.b); if (x == null || Math.abs(p.x - x) > SM.smc.hw + 6) return;
    for (let i = 0; i < SM.smc.n; i++) { if (i >= h.g && i < h.g + h.gs) continue; if (Math.abs(p.y - smcSlot(i)) < SM.smc.hh + 6) { hurt(p); return; } } },
  d(h) { const age = bt - h.b; smClip();
    if (age < smcW(h)) {
      g.globalAlpha = smBlink(); smArrow(h.dir > 0 ? BX + 20 : BX + BW - 20, BY + BH / 2, h.dir > 0 ? 0 : Math.PI); g.globalAlpha = 1;
      const sh = BH / SM.smc.n; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.setLineDash([6, 5]);
      g.strokeRect(h.dir > 0 ? BX + 3 : BX + BW - 37, BY + h.g * sh + 3, 34, h.gs * sh - 6); g.setLineDash([]);
    } else { const x = smcX(h, age); for (let i = 0; i < SM.smc.n; i++) if (i < h.g || i >= h.g + h.gs) smCrescent(x, smcSlot(i), h.dir); }
    g.restore(); },
};

/* ---------- Sludge Geyser ---------- */
const smgW = h => SM.warn / h.sp;
const smgB = (h, age) => (age - smgW(h)) * SPB();   // seconds since the burst (negative = still warning)
HZX.smg = {
  u(h, age) { const s = smgB(h, age);
    if (s >= 0 && !h.s0) { h.s0 = 1; noise(T0(), .25, .25, 600); tone(120, T0(), .25, 'sine', .25, 50); }
    if (s >= SM.smg.burst) { h.dead = 1; noise(T0(), .1, .1, 1800);
      for (let q = 0; q < SM.smg.n; q++) { const an = Math.PI / 4 + q * Math.PI / 2, v = SM.smg.sp * h.sp;
        hz.push({ t: 'b', x: h.x, y: h.y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, r: 7, o: h.o, b: bt }); } } },   // the drops are plain pellets (they keep their Smiley, o)
  h(h, p) { const s = smgB(h, bt - h.b); if (s < 0) return; const r = SM.smg.r * (.4 + .6 * Math.min(1, s / SM.smg.burst)); if (Math.hypot(p.x - h.x, p.y - h.y) < r + 6) hurt(p); },
  d(h) { const s = smgB(h, bt - h.b);
    if (s < 0) { g.globalAlpha = smBlink(); g.strokeStyle = PINK; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.arc(h.x, h.y, SM.smg.r, 0, 7); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; return; }
    const r = SM.smg.r * (.4 + .6 * Math.min(1, s / SM.smg.burst));
    g.fillStyle = pkCol(SM_DK, 1); g.beginPath(); g.arc(h.x, h.y, r + 4, 0, 7); g.fill();
    g.fillStyle = PINK; g.beginPath(); g.arc(h.x, h.y, r, 0, 7); g.fill();
    g.fillStyle = SM_MUD; g.fillRect(h.x - 7, h.y - 5, 4, 4); g.fillRect(h.x + 5, h.y + 3, 3, 3); g.fillRect(h.x - 1, h.y + 8, 3, 3); },
};

/* ---------- Muck Tide ---------- */
const smtVert = h => h.sd == 'b' || h.sd == 't';
const smtL = h => (smtVert(h) ? BH : BW) * h.f;   // how far in it reaches
function smtD(h, age) {   // how far in it is right now (0 while warning / gone); null once it's over
  const W = SM.warn / h.sp, u = SM.smt.up / h.sp, o = SM.smt.hold / h.sp, d = SM.smt.dn / h.sp, a = age - W;
  if (a < 0) return 0; if (a < u) return smtL(h) * a / u; if (a < u + o) return smtL(h);
  if (a < u + o + d) return smtL(h) * (1 - (a - u - o) / d); return null;
}
HZX.smt = {
  u(h, age) { const W = SM.warn / h.sp;
    if (age >= W && !h.s0) { h.s0 = 1; noise(T0(), .9, .18, 400); tone(70, T0(), .8, 'sine', .25, 110); }
    if (smtD(h, age) == null) h.dead = 1; },
  h(h, p) { const D = smtD(h, bt - h.b); if (!D || D < 2) return;
    const inM = h.sd == 'b' ? p.y + 7 > BY + BH - D : h.sd == 't' ? p.y - 7 < BY + D : h.sd == 'l' ? p.x - 7 < BX + D : p.x + 7 > BX + BW - D;
    if (inM) hurt(p); },
  d() {},   // drawn in the pre-pass, under the other Smileys' attacks
  pre(h) { const age = bt - h.b, W = SM.warn / h.sp, L = smtL(h), D = smtD(h, age) || 0, now = performance.now() / 1000; smClip();
    if (age < W) {   // three arrows along the entry edge, pointing in
      g.globalAlpha = smBlink(); const an = { b: -Math.PI / 2, t: Math.PI / 2, l: 0, r: Math.PI }[h.sd];
      for (let i = 1; i <= 3; i++) { const q = i / 4;
        if (h.sd == 'b') smArrow(BX + BW * q, BY + BH - 20, an); if (h.sd == 't') smArrow(BX + BW * q, BY + 20, an);
        if (h.sd == 'l') smArrow(BX + 20, BY + BH * q, an); if (h.sd == 'r') smArrow(BX + BW - 20, BY + BH * q, an); }
      g.globalAlpha = 1;
    }
    /* the dashed line: how far it will reach (bright while warning, faint after) */
    g.globalAlpha = age < W ? smBlink() : .4; g.strokeStyle = PINK; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath();
    if (h.sd == 'b') { g.moveTo(BX, BY + BH - L); g.lineTo(BX + BW, BY + BH - L); } if (h.sd == 't') { g.moveTo(BX, BY + L); g.lineTo(BX + BW, BY + L); }
    if (h.sd == 'l') { g.moveTo(BX + L, BY); g.lineTo(BX + L, BY + BH); } if (h.sd == 'r') { g.moveTo(BX + BW - L, BY); g.lineTo(BX + BW - L, BY + BH); }
    g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    if (D > 1) {   // the muck: a wavy dark-pink edge, mud specks, bubbles on top
      const wv = i => SET.reduceFlash ? 0 : Math.sin(i / 18 + now * 5) * 4;
      g.fillStyle = pkCol(SM_DK, 1); g.beginPath();
      if (h.sd == 'b') { g.moveTo(BX, BY + BH); for (let i = 0; i <= BW; i += 8) g.lineTo(BX + i, BY + BH - D + wv(i)); g.lineTo(BX + BW, BY + BH); }
      if (h.sd == 't') { g.moveTo(BX, BY); for (let i = 0; i <= BW; i += 8) g.lineTo(BX + i, BY + D + wv(i)); g.lineTo(BX + BW, BY); }
      if (h.sd == 'l') { g.moveTo(BX, BY); for (let i = 0; i <= BH; i += 8) g.lineTo(BX + D + wv(i), BY + i); g.lineTo(BX, BY + BH); }
      if (h.sd == 'r') { g.moveTo(BX + BW, BY); for (let i = 0; i <= BH; i += 8) g.lineTo(BX + BW - D + wv(i), BY + i); g.lineTo(BX + BW, BY + BH); }
      g.closePath(); g.fill();
      g.strokeStyle = PINK; g.lineWidth = 2; g.stroke();
      g.fillStyle = SM_MUD;
      for (let i = 0; i < 8; i++) { const q = (i * 83 + 17) % (smtVert(h) ? BW : BH), d = 6 + (i * 29) % Math.max(1, D - 6);
        if (h.sd == 'b') g.fillRect(BX + q, BY + BH - d, 3, 3); if (h.sd == 't') g.fillRect(BX + q, BY + d, 3, 3);
        if (h.sd == 'l') g.fillRect(BX + d, BY + q, 3, 3); if (h.sd == 'r') g.fillRect(BX + BW - d, BY + q, 3, 3); }
    }
    g.restore(); },
};

/* ---------- picking this turn's attacks ---------- */
/* returns the attack (0 cutter, 1 geyser, 2 tide) for Smiley e: in a group each standing Smiley gets a different one */
function smPick(e) {
  const al = grpAlive();
  if (al.length > 1) {
    if (e.k == al[0].k) { const a = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } GRP.smA = a; }
    return GRP.smA[al.findIndex(q => q.k == e.k)];
  }
  const opts = [0, 1, 2].filter(k => k !== e.smLast);
  return opts[Math.floor(Math.random() * opts.length)];
}
/* BOSSES[].grpGen for every Smiley: dens < 1 = more than one standing (lighter attacks) */
function smGen(dens, e) {
  const k = smPick(e); e.smLast = k;
  const B = BOSSES[e.bi], sp = (B.shy ? .8 : 1) * (e.smNext || 1),   // Wipe the Mask .8 / Splash 1.25, this one attack only
    R = dens < 1 ? SM.grp : SM.solo, r = Math.random, ev = [];
  e.smNext = 0;
  const end = TL - 4;   // leave the last beats free so everything finishes inside the turn
  if (k == 0) { const d0 = r() < .5 ? 1 : -1, gs = R.gap; let j = 0;
    for (let b = 1; b < end - 2; b += R.cut / sp, j++) ev.push({ b, t: 'smc', dir: j % 2 ? -d0 : d0, g: Math.floor(r() * (SM.smc.n - gs + 1)), gs, sp }); }
  else if (k == 1) { const pts = [];
    for (let b = 1; b < end; b += R.gys / sp) { let x, y, n = 0;
      do { x = BX + 45 + r() * (BW - 90); y = BY + 40 + r() * (BH - 80); n++; } while (n < 30 && pts.slice(-3).some(q => Math.hypot(q[0] - x, q[1] - y) < 120));
      pts.push([x, y]); ev.push({ b, t: 'smg', x, y, sp }); } }
  else { let last = '';
    for (let b = 1; b < end - 3; b += R.tide / sp) { let sd; do sd = 'btlr'[Math.floor(r() * 4)]; while (sd == last); last = sd;
      const f = () => .3 + r() * .25; ev.push({ b, t: 'smt', sd, f: f(), sp });
      if (dens >= 1 && r() < .35) ev.push({ b, t: 'smt', sd: { b: 't', t: 'b', l: 'r', r: 'l' }[sd], f: .3 + r() * .1, sp }); } }   // alone: now and then from both opposite sides (a band stays open in the middle)
  return ev;
}

/* ---------- the Smileys' song: "Say Cheese" (code-generated, user's picks 2026-12-05: 120 BPM, G minor, reverbed drums + piano + synth; title is a draft) ----------
   Rewritten 2026-12-06 to be its own song (nothing shared with Iron Oath) with TRASH-CAN drums (user). Its signature: a bouncy, syncopated piano
   riff that keeps sliding up a half step (G minor -> A flat) and back, like a grin that won't sit right.
   Sections (48 bars, ~96 s): intro 4 (riff alone, rim taps) > groove 16 (cans, riff, bass) > hook 8 (synth tune) > groove2 8 (riff + synth
   counter-line) > hook 8 > clatter 4 (just cans and piano clusters), then back to the groove. Chords are semitones above the key.
   Riffs / tunes are [16th step, semitones above key + 12, length in 16ths]. Everything goes through a shared reverb (the cans wettest). */
/* 2026-12-06 user: more sorrowful, NO major notes -> every chord is minor (Gm, Cm, Dm + a borrowed Fm, which slides the riff down a whole step),
   and every tune note stays in G natural minor (no B, E or F#) */
const SAYC = { i: [0, 3, 7], iv: [5, 8, 12], v: [7, 10, 14], vii: [-2, 1, 5] };
const SMSONG = [
  { n: 'intro', len: 4, ch: [SAYC.i, SAYC.vii, SAYC.i, SAYC.vii] },
  { n: 'groove', len: 16, ch: [SAYC.i, SAYC.i, SAYC.vii, SAYC.i] },
  { n: 'hook', len: 8, ch: [SAYC.iv, SAYC.i, SAYC.vii, SAYC.v] },
  { n: 'groove2', len: 8, ch: [SAYC.i, SAYC.iv, SAYC.vii, SAYC.v] },
  { n: 'hook', len: 8, ch: [SAYC.iv, SAYC.i, SAYC.vii, SAYC.v] },
  { n: 'clatter', len: 4, ch: [SAYC.vii, SAYC.i, SAYC.vii, SAYC.i] }];
const SMRIFF = [[0, 0, 2], [3, 7, 2], [6, 12, 2], [8, 10, 1], [10, 7, 2], [13, 5, 1], [14, 3, 2]];   // the piano riff (root 5 8ve b7 5 4 b3, sighing down), moved with each chord's root
const SMHOOK = [
  [[0, 20, 3], [3, 19, 1], [4, 17, 2], [6, 15, 2], [8, 17, 4], [12, 15, 4]],
  [[0, 15, 3], [3, 14, 1], [4, 12, 4], [8, 10, 2], [10, 12, 6]],
  [[0, 13, 2], [2, 12, 2], [4, 17, 4], [8, 15, 2], [10, 13, 2], [12, 12, 4]],
  [[0, 14, 4], [4, 15, 2], [6, 14, 2], [8, 10, 6], [14, 12, 2]]];
const SMCOUNTER = [[[0, 19, 8], [8, 22, 8]], [[0, 20, 8], [8, 19, 8]], [[0, 20, 6], [6, 17, 2], [8, 13, 8]], [[0, 17, 8], [8, 14, 8]]];   // groove2's high synth line
const SM_SONG_LEN = 48, SM_SONG_LOOP = 4;
function smileSec(sb) { let s = 0; for (const sec of SMSONG) { if (sb < s + sec.len) return { sec, i: sb - s }; s += sec.len } return { sec: SMSONG[0], i: 0 }; }
function smileBar(bar) { if (mus.lb === bar) return; mus.lb = bar; mus.sb = mus.sb == null ? 0 : mus.sb + 1; if (mus.sb >= SM_SONG_LEN) mus.sb = SM_SONG_LOOP; }
/* the reverb: a 2.4 s decaying-noise hall into the music bus; three sends (drums wet, piano medium, synths light) */
let smRv = null;
function smRev() {
  if (smRv && smRv.ac === AC) return smRv;
  const n = Math.floor(AC.sampleRate * 2.4), ir = AC.createBuffer(2, n, AC.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
  const cv = AC.createConvolver(), wet = AC.createGain(); cv.buffer = ir; wet.gain.value = .55; cv.connect(wet); wet.connect(mG);
  const bus = send => { const b = AC.createGain(), s = AC.createGain(); s.gain.value = send; b.connect(mG); b.connect(s); s.connect(cv); return b; };
  return smRv = { ac: AC, drum: bus(.6), keys: bus(.38), syn: bus(.22) };
}
function smVia(bus, fn) { const m = master; master = bus; try { fn(); } finally { master = m; } }
/* piano: a struck triangle + soft upper partials, fast attack, long ring */
function smPiano(f, t, d, v) {
  const R = smRev(), out = AC.createGain(); out.connect(R.keys);
  out.gain.setValueAtTime(.0001, t); out.gain.exponentialRampToValueAtTime(v, t + .006); out.gain.exponentialRampToValueAtTime(v * .35, t + .25); out.gain.exponentialRampToValueAtTime(.0001, t + Math.max(.5, d));
  [[f, 'triangle', 1], [f * 2.003, 'sine', .35], [f * 3.01, 'sine', .12]].forEach(([fr, ty, a]) => { const o = AC.createOscillator(), gg = AC.createGain(); o.type = ty; o.frequency.value = fr; gg.gain.value = a; o.connect(gg); gg.connect(out); o.start(t); o.stop(t + Math.max(.5, d) + .05); });
}
/* synth: two detuned saws through a lowpass that opens on the attack (lead: bright and short; pad: dark, slow swell) */
function smSynth(f, t, d, v, pad) {
  const R = smRev(), fl = AC.createBiquadFilter(), gg = AC.createGain(); fl.type = 'lowpass';
  fl.frequency.setValueAtTime(pad ? 500 : 900, t); fl.frequency.linearRampToValueAtTime(pad ? 1100 : 3200, t + (pad ? d * .5 : .05)); fl.frequency.linearRampToValueAtTime(pad ? 700 : 1500, t + d);
  gg.gain.setValueAtTime(.0001, t); gg.gain.linearRampToValueAtTime(v, t + (pad ? d * .35 : .02)); gg.gain.setValueAtTime(v, t + d * .75); gg.gain.linearRampToValueAtTime(.0001, t + d);
  fl.connect(gg); gg.connect(R.syn);
  [-7, 7].forEach(c => { const o = AC.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = c; o.connect(fl); o.start(t); o.stop(t + d + .05); });
}
/* ---------- the trash-can kit (2026-12-06): metal = a few inharmonic partials that ring and die fast, plus filtered noise ---------- */
function smMetal(t, fs, d, v, ty) {
  const R = smRev(); fs.forEach((f, k) => { const o = AC.createOscillator(), gg = AC.createGain(); o.type = ty || 'square'; o.frequency.value = f;
    gg.gain.setValueAtTime(v / (1 + k * .6), t); gg.gain.exponentialRampToValueAtTime(.0001, t + d * (1 - k * .12)); o.connect(gg); gg.connect(R.drum); o.start(t); o.stop(t + d + .05); });
}
function smNz(t, d, v, ty, f, q) {
  const R = smRev(), s = AC.createBufferSource(), fl = AC.createBiquadFilter(), gg = AC.createGain(); s.buffer = nb; fl.type = ty; fl.frequency.value = f; fl.Q.value = q || 1;
  gg.gain.setValueAtTime(v, t); gg.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(fl); fl.connect(gg); gg.connect(R.drum); s.start(t, Math.random() * Math.max(0, .95 - d)); s.stop(t + d + .05);
}
const canBoom = (t, v) => { smVia(smRev().drum, () => tone(118, t, .32, 'triangle', v, 52)); smMetal(t, [187, 263, 341], .28, v * .12, 'sine'); smNz(t, .12, v * .35, 'lowpass', 400); };   // a fist on the side of the bin
const canSlam = (t, v) => { smNz(t, .26, v, 'bandpass', 1900, 1.4); smMetal(t, [523, 741, 1033, 1490], .38, v * .07); [.035, .07].forEach((d, k) => smNz(t + d, .05, v * (.4 - k * .15), 'bandpass', 3200, 2)); };   // the lid slammed, rattling after
const canTick = (t, v) => { smMetal(t, [2310, 3170, 4590], .05, v * .5); smNz(t, .03, v, 'highpass', 6000); };   // a stick on the rim
function smileStep(b, t, st, spb) {
  const key = b.key, { sec, i } = smileSec(mus.sb || 0), n = sec.n, c = sec.ch[i % sec.ch.length], root = key - 24 + c[0], R = smRev(),
    bass = (m, d) => smVia(R.syn, () => tone(mtof(m), t, d, 'triangle', .32)),
    play = (bar, k0, fn) => bar.forEach(([s, m, l]) => { if (s == st) fn(m + k0, l * spb / 4); });   // a riff / tune note on this 16th
  if (st == 0 && (n == 'groove' || n == 'groove2' || n == 'hook')) for (const q of c) smSynth(mtof(key + q), t, spb * 4, n == 'hook' ? .026 : .018, 1);   // the pad
  if (n == 'intro') {
    play(SMRIFF, c[0], (m, d) => smPiano(mtof(key + 12 + m), t, d * 2.2, .13));
    if (st % 4 == 2) canTick(t, .06);
    if (i == 3 && st >= 12) canSlam(t, .08 + .05 * (st - 12));   // a little lid roll into the groove
  } else if (n == 'groove' || n == 'groove2') {
    if (st == 0 || st == 6 || st == 10) canBoom(t, .8); if (st == 4 || st == 12) canSlam(t, .3); if (i % 4 == 3 && (st == 14 || st == 15)) canSlam(t, .12);
    if (st % 2 == 0) canTick(t, st % 4 == 2 ? .08 : .045);
    if (st == 0 || st == 3 || st == 6 || st == 10) bass(root + (st == 6 ? 7 : st == 10 ? 12 : 0), spb * (st == 10 ? .9 : .6));
    play(SMRIFF, c[0], (m, d) => smPiano(mtof(key + 12 + m), t, d * 2.2, .1));
    if (n == 'groove2') play(SMCOUNTER[i % 4], 0, (m, d) => smSynth(mtof(key + 12 + m), t, d, .04));
  } else if (n == 'hook') {
    if (i == 0 && st == 0) { canSlam(t, .4); smNz(t, 1.2, .14, 'bandpass', 4200, .8); }   // a big clang to open it
    if (st == 0 || st == 3 || st == 8 || st == 11) canBoom(t, .8); if (st == 4 || st == 12) canSlam(t, .34); canTick(t, st % 2 ? .03 : .05);
    if (st % 4 == 0 || st == 14) bass(root + 12 * ((st >> 2) & 1), spb * .45);
    play(SMHOOK[i % 4], 0, (m, d) => smSynth(mtof(key + 12 + m), t, d * .95, .075));   // the synth tune
    if (st == 2 || st == 10) c.forEach(q => smPiano(mtof(key + 12 + q), t, spb * .4, .045));   // piano jabs
  } else {   // clatter
    if (st == 0 || st == 3 || st == 6) canBoom(t, .7); if (st == 8) canSlam(t, .36); if (st >= 12) canTick(t, .05 + .015 * (st - 12));
    if (st == 0) [0, 3, 7, 10].forEach((q, k) => smPiano(mtof(key + c[0] + q), t + k * .03, spb * 3, .1));   // a slow rolled minor-7th chord
  }
}

/* ---------- the enemies ---------- */
const SM_BI = BOSSES.length;   // SM_BI = the first Smiley, SM_BI + 1..3 = Smiley A / B / C
/* Stats (approved 2026-12-03): the first Smiley HP 90 / 8 ATK / 6 DEF (EASY), Smiley A / B / C HP 100 / 9 ATK / 7 DEF each (NORMAL);
   15 BC / 40 EXP / 1 SR per Smiley (the member entries in sewer.js / smileyTest carry DEF + rewards). */
const SM_STAT = { shy: { hp: 90, atk: 8, def: 6 }, cor: { hp: 100, atk: 9, def: 7 } };
[['SMILEY', 1], ['SMILEY A', 0], ['SMILEY B', 0], ['SMILEY C', 0]].forEach(([n, shy], k) => {
  const L = k ? 'Smiley ' + 'ABC'[k - 1] : 'The Smiley', l = k ? L : 'the Smiley', Q = shy ? SM_STAT.shy : SM_STAT.cor;
  BOSSES.push({
    n, d: shy ? 'EASY' : 'NORMAL', dc: shy ? '#7dff3d' : '#ff0', hp: Q.hp, bpm: 120, key: 55, gen: 'smile', song: 'Say Cheese', genre: 'Piano / Synth',   // the Smileys' own code-generated song (above; 120 BPM, G minor, user's picks 2026-12-05)
    dmg: Q.atk, warn: 2, bn: 8, rs: 200, rn: 6, act: 30, story: 1, shy,
    intro: '',
    get chk() {   // DEF follows Splash (this Smiley's own drop)
      const e = GRP && GRP.es[GRP.cur] && GRP.es[GRP.cur].bi == SM_BI + k ? GRP.es[GRP.cur] : null, def = Q.def - (e && e.defDrop || 0);
      return '* ' + n + ' - ' + Q.atk + ' ATK ' + def + ' DEF\n* DIFFICULTY: ' + this.d + '\n* ' + (shy ? "A muddy mask. Its hands won't stop shaking." : 'A muddy mask. That grin never moves.');
    },
    fl: shy ? ['* The Smiley is trembling.', '* The Smiley mutters "grrr" under its breath.', '* The Smiley keeps glancing at the exit.']
            : ['* ' + L + ' stares without blinking.', '* ' + L + "'s grin doesn't move.", '* Sewer water drips from ' + L + "'s cloak."],
    grpDraw: smDraw, grpGen: smGen,
  });
  const i = SM_BI + k;
  /* ACTs (approved 2026-12-03), each on the targeted Smiley only. The first one gets more mercy (it's scared and wants out). */
  ACTS[i] = [
    { n: 'Smile Back', m: shy ? 35 : 30, an: 'smsmile',
      t: shy ? '* You smile back at ' + l + '.\n* It nods quickly, a little less shaky.' : '* You smile back at ' + l + '.\n* It stares. Its head tilts, just slightly.' },
    { n: 'Wipe the Mask', m: shy ? 25 : 20, an: 'smwipe', fx: 'smwipe',
      t: shy ? "* You wipe some muck off " + l + "'s mask.\n* It holds very still, surprised." : "* You wipe some muck off " + l + "'s mask.\n* It doesn't react. It just stares.",
      t2: "* " + L + "'s next attack will be slower." },
    { n: 'Splash', m: 0, an: 'smsplash', anx: 1, fx: 'smsplash',
      t: shy ? '* You kick sewer water at ' + l + '.\n* It yelps and flails!' : "* You kick sewer water at " + l + ".\n* It doesn't blink. Its grin drips.",
      t2: '* ' + L + "'s DEFENSE decreased!\n* Its next attack will be faster!" },
  ];
  LOWFL[i] = ['* ' + L + "'s mask is cracking.", '* ' + L + ' is dripping more than usual.'];
  MERCYFL[i] = '* ' + L + " doesn't want to fight anymore.";
  PUREC[i] = '#ffd23f';
  if (k) FOE_NAMES['smiley' + 'abc'[k - 1]] = L;
});
/* ACT effects (script.js slugAct0 -> ACTFX): they act on the Smiley loaded right now (the target) */
const smNow = () => GRP && GRP.es[GRP.cur];
ACTFX.smwipe = () => { const e = smNow(); if (e) e.smNext = .8; };   // its next attack at 80% speed
ACTFX.smsplash = (o) => {   // its DEF -2 for the rest of the fight (once), its next attack at 125% speed
  const e = smNow(); if (!e) return;
  e.smNext = 1.25;
  if (e.defDrop) o.t2 = '* Its next attack will be faster!'; else e.defDrop = 2;
};
ACTSFX.smsmile = t => { tone(660, t + .1, .12, 'triangle', .1); tone(880, t + .25, .2, 'triangle', .08); };   // a soft two-note "hm?"
ACTSFX.smwipe = t => { noise(t + .1, .35, .1, 5000); tone(1800, t + .5, .1, 'sine', .06, 2600); };      // a squeaky wipe + a glint
ACTSFX.smsplash = t => { noise(t, .3, .25, 1800); [1400, 1100, 1700, 900].forEach((f, k) => tone(f, t + .12 + k * .07, .07, 'sine', .07, f * .5)); };   // splash + drops
/* which ACT animation (if any) is playing on Smiley e: { id, u 0..1 } */
function smAn(e) {
  if (!GRP || GRP.actK != e.k || e.out) return null;
  for (const id of ['smsmile', 'smwipe', 'smsplash']) { const u = actAnU(id); if (u >= 0) return { id, u }; }
  return null;
}
/* group.js draw hook: the approved Smiley art; the first one trembles (like Jack), the corrupted ones stand stiff.
   Looks (approved 2026-12-03): hurt while hit, low at low HP (and while a kill fades), pure while a spared one slips away;
   at low HP Smiley A / B / C show the real eye (eye), the first Smiley its yellow paint chips. */
function smDraw(e, x, y, o) {
  const t = performance.now() / 1000, shy = BOSSES[e.bi].shy, RF = SET.reduceFlash;
  let jx = 0;
  if (shy && !RF && !o.low) jx = Math.sin(t * 37) * .8 + (Math.sin(t * 1.3 + e.k) > .85 ? Math.sin(t * 61) * 2.2 : 0);
  drawSmiley(x + jx, y - 38, .6, shy ? t * 1.6 : t * .4 + e.k, { hurt: o.hurt, low: o.low, pure: o.pure, eye: !shy, an: smAn(e) });
}

/* ---------- console tests (story file open): smileyTest(1) = the first Smiley, (2) the duo, (3) the trio ---------- */
function smileyTest(n) {
  if (ST.slot < 0 || !cur()) return 'Open a story file first.';
  n = n || 3;
  const m = n == 1 ? [{ id: 'smiley1', bi: SM_BI, def: 6, bc: 15, exp: 40, sr: 1 }]
    : [1, 2, 3].slice(0, n).map(j => ({ id: 'smiley' + 'abc'[j - 1], bi: SM_BI + j, def: 7, bc: 15, exp: 40, sr: 1 }));
  startGroupFight({ id: 'smtest', intro: n == 1 ? '* The Smiley shakily raises its fists.' : '* ' + ['', '', 'Two', 'Three'][n] + ' Smileys block the way.', members: m });
  return 'ok';
}
