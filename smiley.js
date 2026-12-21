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
    g.fillStyle = PINK; g.beginPath(); g.arc(h.x, h.y, r, 0, 7); g.fill(); },   // (its brown mud specks removed, user 2026-12-17)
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
    if (inM && !(p.inv > 0 || p.dash > 0 || p.down)) { hurt(p); p.muck = MUCK_TURNS; p.muckNew = 1; } },   // Mucky (2026-12-17): a landed hit, not the hit's own turn counted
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
  const al = grpAlive().filter(q => !ratIs(q));   // the Dumb Smiley's rats don't count (2026-12-17)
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
/* Stats (approved 2026-12-03; HP raised by a quarter 2026-12-21): the first Smiley HP 113 / 8 ATK / 6 DEF (EASY), Smiley A / B / C (and the Dumb Smiley) HP 125 / 9 ATK / 7 DEF each (NORMAL);
   15 BC / 40 EXP / 1 SR per Smiley (the member entries in sewer.js / smileyTest carry DEF + rewards). */
const SM_STAT = { shy: { hp: 113, atk: 8, def: 6 }, cor: { hp: 125, atk: 9, def: 7 } };   /* HP up by a quarter (user 2026-12-21): was 90 / 100 */
[['SMILEY', 1], ['SMILEY A', 0], ['SMILEY B', 0], ['SMILEY C', 0]].forEach(([n, shy], k) => {
  const L = k ? 'Smiley ' + 'ABC'[k - 1] : 'The Smiley', l = k ? L : 'the Smiley', Q = shy ? SM_STAT.shy : SM_STAT.cor;
  BOSSES.push({
    n, d: shy ? 'EASY' : 'NORMAL', dc: shy ? '#7dff3d' : '#ff0', hp: Q.hp, bpm: 120, mp3: 'smiley', off: .0215, introBeats: 0, loopBeats: 128, song: 'Monster Bash', artist: 'Devilredd',   // the user's mp3 (by Devilredd, made for the fangame TS!UNDERSWAP - the game is credited in the README only, user 2026-12-16) (2026-12-16, replaces the code-generated "Say Cheese" above, which is no longer played): 120 BPM, beat 0 = its first sound at .0215 s, the whole song (128 beats = 32 bars, to 64.02 s) loops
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
/* the Dumb Smiley (user 2026-12-17, round 1): SM_BI + 4. Truly corrupted but not bright; stands guard in front of the Rust Nook's
   cracked brick (sewer.js sm5). Stats like Smiley A / B / C (HP 100 / 9 ATK / 7 DEF, NORMAL, 15 BC / 40 EXP / 1 SR).
   It fights with the corrupted Smileys' attacks and ACTs; its own CHECK and flavor. The Nook's rats join its fight (below). */
const SMD_BI = BOSSES.length;
{
  const Q = SM_STAT.cor, n = 'DUMB SMILEY', L = 'The Dumb Smiley', l = 'the Dumb Smiley';
  BOSSES.push({ ...BOSSES[SM_BI + 1], n,
    get chk() { const e = GRP && GRP.es[GRP.cur] && GRP.es[GRP.cur].bi == SMD_BI ? GRP.es[GRP.cur] : null, def = Q.def - (e && e.defDrop || 0);
      return '* ' + n + ' - ' + Q.atk + ' ATK ' + def + ' DEF\n* DIFFICULTY: ' + this.d + '\n* Truly corrupted. Not truly bright.'; },
    fl: ['* ' + L + ' is counting its fingers.\n* It keeps getting different numbers.', '* ' + L + ' smiles at the wall.\n* Then at you. Then at the wall again.', '* ' + L + ' forgot what it was doing.'] });
  ACTS[SMD_BI] = [
    { n: 'Smile Back', m: 30, an: 'smsmile', t: '* You smile back at ' + l + '.\n* It stares. Its head tilts, just slightly.' },
    { n: 'Wipe the Mask', m: 20, an: 'smwipe', fx: 'smwipe', t: "* You wipe some muck off " + l + "'s mask.\n* It doesn't react. It just stares.", t2: '* ' + L + "'s next attack will be slower." },
    { n: 'Splash', m: 0, an: 'smsplash', anx: 1, fx: 'smsplash', t: "* You kick sewer water at " + l + ".\n* It doesn't blink. Its grin drips.", t2: '* ' + L + "'s DEFENSE decreased!\n* Its next attack will be faster!" },
  ];   /* the corrupted Smileys' ACTs (approved 2026-12-03), with its name; its flavor lines above and its fight intro (sewer.js) approved 2026-12-17 */
  LOWFL[SMD_BI] = ['* ' + L + "'s mask is cracking.", '* ' + L + ' is dripping more than usual.'];
  MERCYFL[SMD_BI] = '* ' + L + " doesn't want to fight anymore.";
  PUREC[SMD_BI] = '#ffd23f';
  FOE_NAMES.smileyd = L;
}
/* ---------- the RATS in the Dumb Smiley's fight (user 2026-12-17, round 2; lines approved) ----------
   The rats in the Rust Nook when the fight starts join it (0, 1 or 2; sewer.js startSm5). RAT_BI = RAT (alone),
   RAT_BI + 1 / + 2 = RAT A / RAT B. HP 30, 0 ATK, 2 DEF, EASY, 3 BC / 8 EXP / 0 SR; never hold a Skill Trinket.
   Their one attack (srat): each rat crawls around the board (wanders, stops to sniff); while you carry Cheese it chases
   you instead. It never hurts: touching it (not dashing) steals a random item (never gadgets; a Tame Rat guards your bag)
   and the rat flees the fight (out = 'f': no rewards). Its lines show after the turn (GRP.msgs).
   They don't make the Dumb Smiley's attacks lighter (group.js counts only non-rats). ACTs: Squeak, Shoo, and Offer Cheese
   (only while carrying Cheese; the Cheese is used up: 50% full MERCY, 50% it grabs it and flees). */
const RAT_BI = BOSSES.length;
const RB = { walk: 60, burst: 120, chase: 85, run: 380, hit: 16, m: 18 };   // board speeds (px/s), touch distance, edge margin
const ratCheese = () => !!(ST.fight && cur() && cur().items.some(e => baseId(e) == 'cheese'));
const ratIs = e => !!(e && BOSSES[e.bi] && BOSSES[e.bi].rat);
['RAT', 'RAT A', 'RAT B'].forEach((n, k) => {
  const L = k ? 'Rat ' + 'AB'[k - 1] : 'The rat', l = k ? L : 'the rat';
  BOSSES.push({ ...BOSSES[SM_BI + 1], n, d: 'EASY', dc: '#7dff3d', hp: 30, dmg: 0, rat: 1, shy: 0, eye: 0,
    chk: '* ' + n + ' - 0 ATK 2 DEF\n* DIFFICULTY: EASY\n* Small, quick, and very sticky-pawed.',   // (user's pick 2026-12-17)
    fl: ['* ' + L + ' is sniffing around.', '* ' + (k ? L + "'s" : "The rat's") + ' whiskers twitch.'],
    grpDraw: ratDraw, grpGen: ratGen });
  const i = RAT_BI + k, base = [
    { n: 'Squeak', m: 35, fx: 'ratsq', t: '* You squeak at ' + l + ". It squeaks back.\n* What a meaningful conversation!" },   // (user 2026-12-18: a nod to Moldsmal's Wiggle in Undertale)
    { n: 'Shoo', m: 20, t: '* You stomp at ' + l + '.\n* It flinches, then creeps closer again.' }];
  const offer = { n: 'Offer Cheese', m: 400, fx: 'ratcheese', t: '* You hold out some Cheese.\n* ' + L + ' nibbles it happily.' };   // m 400: always fills MERCY (also split between co-op players)
  /* Offer Cheese is listed only while you carry Cheese (or right after it was used this round, so co-op picks keep their places) */
  Object.defineProperty(ACTS, i, { configurable: true, get: () => ratCheese() || (GRP && GRP.cheeseRound === turn) ? [...base, offer] : base });
  LOWFL[i] = ['* ' + L + ' is trembling.'];   // this line and the MERCY one approved 2026-12-17
  MERCYFL[i] = '* ' + L + " doesn't want to fight anymore.";
  PUREC[i] = '#ffd23f';
  FOE_NAMES['swrat' + ['', 'a', 'b'][k]] = L;
});
ACTFX.ratsq = () => { if (AC) ratSqueak(); };
ACTFX.ratcheese = o => {
  const s = cur(), e = smNow(), k = s ? s.items.findIndex(q => baseId(q) == 'cheese') : -1;
  if (k < 0 || !e) { o.m = 0; o.t = '* You reach for your Cheese...\n* It\'s gone.'; return; }
  s.items.splice(k, 1); GRP.cheeseRound = turn; storySave();
  if (Math.random() < RAT_TAME) { if (AC) ratSqueak(); return; }   // nibbles it: MERCY full
  o.m = 0; o.flee = 1; o.t = '* You hold out some Cheese.\n* ' + (BOSSES[e.bi].n == 'RAT' ? 'The rat' : grpCase(BOSSES[e.bi].n)) + ' snatches it and scurries off!';
  e.out = 'f'; e.outT = performance.now(); e.fdir = e.x < 400 ? -1 : 1; if (AC) ratSqueak();
};
/* a rat touched you on the board: it steals (like the sewer rooms) and flees the fight; the lines wait for the turn's end */
function ratGrab(h) {
  const e = GRP.es[h.o], s = cur();
  h.done = 1; h.st = 'run'; h.dir = h.x < BX + BW / 2 ? -1 : 1; if (AC) ratSqueak();
  e.out = 'f'; e.outT = performance.now(); e.fdir = h.dir;
  const say = t => (GRP.msgs = GRP.msgs || []).push(t);
  const can = s.items.map((_, k) => k).filter(k => { const it = ITEMS[s.items[k]] || ITEMS[baseId(s.items[k])]; return !it || it.type != 'gadget'; });
  if (!can.length) { say('* A rat sniffs your empty pockets\n  and flees.'); return; }
  if (s.items.some(q => baseId(q) == 'rat')) { say('* Your Tame Rat squeaks at it!\n* The wild rat flees empty-handed.'); return; }
  const k = can[Math.floor(Math.random() * can.length)], it = ITEMS[s.items[k]] || ITEMS[baseId(s.items[k])];
  s.items.splice(k, 1); storySave();
  say('* A rat darts into you!\n* It snatched your ' + (it ? it.name : 'item').replace(/^The /, '') + '\n  and fled!');
}
/* BOSSES[].grpGen for the rats: one crawler for the whole turn, starting where it was last turn */
function ratGen(dens, e) {
  return [{ b: 0, t: 'srat', x: e.rx, y: e.ry, a: e.ra != null ? e.ra : Math.random() * 6.28, st: 'walk', tm: Math.random(), sp: RB.walk, face: 1, ph: Math.random() * 6 }];
}
HZX.srat = {
  u(h, age, dt) {
    const e = GRP && GRP.es[h.o]; dt = dt || 1 / 60;
    if (!e) { h.dead = 1; return; }
    h.ph += dt * (h.st == 'run' ? 30 : h.st == 'walk' ? 14 : 2);
    if (h.st == 'run') { h.x += h.dir * RB.run * dt; h.face = h.dir; if (h.x < BX - 40 || h.x > BX + BW + 40) h.dead = 1; return; }
    if (e.out) { h.st = 'run'; h.dir = e.fdir || (h.x < BX + BW / 2 ? -1 : 1); return; }
    const live = players.filter(p => !p.down);
    if (!h.s0) {   // first frame: start away from everyone (at the far side if it ended last turn near the middle)
      h.s0 = 1;
      if (h.x == null || live.some(p => Math.hypot(p.x - h.x, p.y - h.y) < 110)) {
        const left = h.o % 2 == 0;
        h.x = left ? BX + RB.m + 10 : BX + BW - RB.m - 10; h.y = BY + RB.m + Math.random() * (BH - 2 * RB.m);
        if (live.some(p => Math.hypot(p.x - h.x, p.y - h.y) < 110)) h.x = left ? BX + BW - RB.m - 10 : BX + RB.m + 10;
      }
    }
    const pl = ratCheese() && live.length ? live.reduce((a, p) => Math.hypot(p.x - h.x, p.y - h.y) < Math.hypot(a.x - h.x, a.y - h.y) ? p : a) : null;
    if (pl) {   // carrying Cheese: it comes straight for the nearest player
      const dx = pl.x - h.x, dy = pl.y - h.y, d = Math.hypot(dx, dy) || 1;
      h.st = 'walk'; h.x += dx / d * RB.chase * dt; h.y += dy / d * RB.chase * dt; h.face = dx >= 0 ? 1 : -1;
    } else {
      h.tm -= dt;
      if (h.tm <= 0) {
        if (h.st == 'walk') { h.st = 'sniff'; h.tm = .5 + Math.random(); }
        else { h.st = 'walk'; h.tm = 1 + Math.random() * 1.5; h.a += (Math.random() - .5) * 2.4; h.sp = Math.random() < .25 ? RB.burst : RB.walk; }
      }
      if (h.st == 'walk') {
        const nx = h.x + Math.cos(h.a) * h.sp * dt, ny = h.y + Math.sin(h.a) * h.sp * dt;
        if (nx < BX + RB.m || nx > BX + BW - RB.m || ny < BY + RB.m || ny > BY + BH - RB.m) h.a += Math.PI * (.7 + Math.random() * .6);   // bumped the edge: turn away
        else { h.x = nx; h.y = ny; }
        h.face = Math.cos(h.a) >= 0 ? 1 : -1;
      }
    }
    h.x = Math.max(BX + RB.m, Math.min(BX + BW - RB.m, h.x)); h.y = Math.max(BY + RB.m, Math.min(BY + BH - RB.m, h.y));
    e.rx = h.x; e.ry = h.y; e.ra = h.a;
  },
  h(h, p) { if (h.st == 'run' || h.done || p.dash > 0 || !ST.fight) return; if (Math.hypot(p.x - h.x, p.y - h.y) < RB.hit) ratGrab(h); },   // never hurt()
  d(h) { if (h.x == null) return; smClip(); ratSprite(h.x, h.y + 8, h.face, h.ph, h.st == 'sniff', 0, 0); g.restore(); },
};
/* group.js draw hook: a big rat in its enemy spot; one that fled scurries off sideways */
function ratDraw(e, x, y, o) {
  const now = performance.now(), t = now / 1000;
  if (e.out == 'k' && e.corpse) {   // genocide route: on its back, legs twitching then still, a puddle spreading under it
    const u = (now - e.outT) / 1000;
    g.save(); g.translate(x, y + 66); g.scale(1.5, 1.5); deadRatSprite(0, 0, u < 1.5 ? 1 - u / 1.5 : 0, Math.min(1, u / 2.5)); g.restore();
    return;
  }
  let dx = 0, ph = t * 3 + e.k, run = 0;
  if (e.out == 'f') { const u = (now - e.outT) / 1000; if (u >= 1) return; dx = (e.fdir || 1) * u * 520; ph = t * 30; run = 1; }
  const hx = o.hurt && SET.shake ? Math.sin(t * 60) * 3 : 0;
  g.save(); g.translate(x + dx + hx, y + 66); g.scale(1.5, 1.5);   // smaller (user 2026-12-17: was 2.2)
  ratSprite(0, 0, run ? (e.fdir || 1) : (Math.sin(t * .7 + e.k) > 0 ? 1 : -1), ph, !run && Math.sin(t * 1.1 + e.k * 2) > .3, 0, 0);
  g.restore();
}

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
  drawSmiley(x + jx, y - 38, .6, shy ? t * 1.6 : t * .4 + e.k, { hurt: o.hurt, low: o.low, pure: o.pure, eye: !shy, toon: e.bi == SMD_BI, an: smAn(e) });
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
