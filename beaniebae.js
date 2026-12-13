/* ==========================================================================
   SOUL x BEAT — BEANIE BAE (Triangle Village mini boss 3, she/her), 2026-12-12. Loaded after tupperscare.js
   (it reuses his drawing helpers tupFill / tupStroke / tupEll / tupRR / tupR / tupEase and tA).
   Design (user's own idea, approved mock-ups 2026-12-10): her head is a PINK knit beanie (hot-pink dome, darker ribbed
   cuff, light-pink pom) with two dark oval eyes and eyelashes knitted on the front. No mouth, no arms. Her head floats
   apart from her body and can fly off like a UFO (a soft pink beam under it); the pom charges up and shoots out.
   Body: a light-pink cable-knit sweater with a turtleneck collar and a ribbed hem (no sleeves), two short striped knit
   legs with dark-magenta boots. Personality: SHY and COZY, silent. Idle: her head bobs, her eyes follow you, and now and
   then she tugs her beanie down over her eyes. Hurt: snagged yarn loops, eyes squeezed shut. Low HP: the beanie sags to
   one side, the pom goes flat and droops, half-closed eyes, the hem unravels into a zigzag (no dangling strand, user).
   Spared: sky-blue beanie and pom, cream sweater, blue legs, navy boots, happy closed eyes.
   Song (Part 2, user's pick 2026-12-12): "Horinesian Sundance" by Hiroyuki Kawada (song-beaniebae.js, music.js 'beaniebae'),
   96.5 BPM, beat 0 at .3156 s, the whole 50-bar song loops. The attacks were retimed from the 120 BPM placeholder (see BB).

   Attacks (user's picks 2026-12-12 after mock-ups, one per turn, never the same twice in a row; turns are 24 beats):
   0 POM CANNON: her head flies to a spot above the box (left / right of her body, alternating). The pom glows for 1.25
     beats while a thin aim line follows you; it locks just before it fires, then the pom shoots in a straight line.
     5 shots (low HP 7, closer together). She bobs back after each shot. From the 3rd shot on, poms bounce once off a wall.
   1 TRACTOR BEAM: her head drops into the top of the box; a pink beam flickers for 1 beat, then turns solid and sweeps
     side to side 3 times (low HP: 5, faster, wider beam). The beam doesn't hurt: it slowly pulls you up toward her
     head (slower than you walk), and her head hurts.
   2 LOOSE THREAD: a strand of yarn stitches a zigzag row across the box, one band at a time from top to bottom, switching
     direction each row. A dotted preview shows the next row 1 beat ahead; a stitched row hurts for 1.5 beats, then fades.
     4 rows (low HP: 6 thinner rows, faster thread).

   Part 4 (approved 2026-12-12): NORMAL, HP 180, ATK 11, DEF 9; ACTs Compliment (+30), Give Space (+25, next attack gentler:
   3 shots / 2 sweeps / 3 rows, and that turn ends early), Hug (+40 at 50%+ mercy; before that 0 and her next attack runs
   at 1.25 speed, the turn shrinking to fit).
   Part 5 (approved 2026-12-12): Triangle Village's 3rd card (after Tupperscare): DEF 9, 46 BC, 125 EXP, 3 SR.
   All 5 parts done.
   Test: bbTest() in the console (bbTest(0/1/2) forces that attack first).
   ========================================================================== */

/* ---------- palettes ---------- */
const BB_PK = { dome: '#ff2e88', knit: '#e0217a', cuff: '#e0217a', rib: '#b8005a', pom: '#ff86bd', pomk: '#e0217a', sw: '#ff86bd', cable: '#e0217a', dots: '#f06aa8',
  collar: '#ff2e88', hem: '#e0217a', hemrib: '#b8005a', leg: '#ff2e88', leg2: '#e0217a', boot: '#7a1046', eye: '#2a0a1a', snag: '#b8005a' };
const BB_PURE = { dome: '#5aa9f0', knit: '#3d86d0', cuff: '#3d86d0', rib: '#2a68aa', pom: '#bfe3ff', pomk: '#8cc4f0', sw: '#fff4dc', cable: '#e8d4ad', dots: '#f0e2c4',
  collar: '#5aa9f0', hem: '#e8d4ad', hemrib: '#d8c49a', leg: '#5aa9f0', leg2: '#3d86d0', boot: '#2a4f80', eye: '#2a0a1a', snag: '#2a68aa' };
/* attack colors: pink, purple when the fight is poisoned */
const bbAC = () => PKA ? { dome: PKC, knit: PKD, cuff: PKD, rib: '#3a1660', pom: '#d8a8ff', pomk: PKD, sw: '#d8a8ff', cable: PKD, dots: PKD,
  collar: PKC, hem: PKD, hemrib: '#3a1660', leg: PKC, leg2: PKD, boot: '#24103a', eye: '#24103a', snag: '#3a1660' } : BB_PK;
const BB_GLOW = '#fff3a0';

/* ---------- drawing (design coords: head = cuff centre at 0,0; body = collar top at 0,0, boots end at y 136) ---------- */
function bbPomL(c) {   /* the pom, centred at 0,0 */
  [[0, 0, 14], [-10, -6, 6], [10, -6, 6], [0, -12, 6], [-9, 7, 6], [9, 7, 6]].forEach(([x, y, r]) => tupEll(x, y, r, r, c.pom));
  tupStroke('M-6 -2 l3 3 M4 -6 l3 2 M2 5 l3 -2', c.pomk, 1.5);
}
/* charge glow around the pom (u 0..1) */
function bbGlow(u) {
  const t = performance.now() / 1000, RF = SET.reduceFlash;
  g.save(); g.globalAlpha = .35 + .65 * u; g.strokeStyle = BB_GLOW; g.lineWidth = 2.5; g.setLineDash([5, 6]);
  g.save(); g.rotate(RF ? 0 : t * 4); g.beginPath(); g.arc(0, 0, 40 - 12 * u, 0, 7); g.stroke(); g.restore();
  g.strokeStyle = '#ff86bd'; g.lineWidth = 2; g.setLineDash([3, 9]);
  g.save(); g.rotate(RF ? 0 : -t * 3); g.beginPath(); g.arc(0, 0, 52 - 16 * u, 0, 7); g.stroke(); g.restore();
  g.setLineDash([]);
  if (!RF) { g.strokeStyle = BB_GLOW; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i < 4; i++) { const a = i * 1.5708 + .785 + t * 2, r0 = 30 + 6 * Math.sin(t * 9 + i); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * (r0 + 8), Math.sin(a) * (r0 + 8)); }
    g.stroke(); g.lineCap = 'butt'; }
  g.globalAlpha = .45 * u; tupEll(0, 0, 18, 18, BB_GLOW);
  g.restore();
}
/* eyes: 'open' | 'half' (low HP) | 'shut' (hurt) | 'down' (shy) | 'happy' (spared); lk = glance -1..1 */
function bbEyes(c, e, sag, lk) {
  g.save(); g.translate((lk || 0) * 3, sag ? -14 : -20);
  if (e == 'happy') { tupStroke('M-20 2 Q-14 -5 -8 2 M8 2 Q14 -5 20 2', c.eye, 2.5); tupStroke('M-20 1 l-5 -3 M20 1 l5 -3', c.eye, 2); }
  else if (e == 'shut') tupStroke('M-20 -4 L-10 0 L-20 4 M20 -4 L10 0 L20 4', c.eye, 2.5);
  else if (e == 'down') { tupStroke('M-19 0 Q-14 4 -9 0 M9 0 Q14 4 19 0', c.eye, 2.5); tupStroke('M-19 0 l-5 2 M19 0 l5 2', c.eye, 2); }
  else if (sag || e == 'half') {
    tupEll(-14, 0, 5, 6, c.eye); tupEll(14, 0, 5, 6, c.eye);
    tupRR(-20, -8, 12, 7, 0, c.dome); tupRR(8, -8, 12, 7, 0, c.dome);   /* heavy lids */
    tupStroke('M-20 -1 Q-14 -2 -8 -1 M8 -1 Q14 -2 20 -1 M-19 0 l-5 4 M19 0 l5 4', c.eye, 2);   /* lid edges, lashes drooping down (tired, not angry) */
  } else {
    tupEll(-14, 0, 5, 8, c.eye); tupEll(14, 0, 5, 8, c.eye); tupEll(-12.5, -3, 1.6, 1.6, '#fff'); tupEll(15.5, -3, 1.6, 1.6, '#fff');
    tupStroke('M-18 -6 l-6 -5 M-15 -8 l-4 -7 M-12 -8 l-1 -7 M18 -6 l6 -5 M15 -8 l4 -7 M12 -8 l1 -7', c.eye, 2);   /* lashes (user) */
  }
  g.restore();
}
const BB_RIBS = 'M-36 -2v16M-28 -2v16M-20 -2v16M-12 -2v16M-4 -2v16M4 -2v16M12 -2v16M20 -2v16M28 -2v16M36 -2v16';
/* the head. o: { sag, eyes, look, snag, pom (0..1 size; 0 = fired), glow 0..1 } */
function bbHead(c, o) {
  o = o || {};
  if (o.sag) { tupFill('M-42 0 Q-44 -38 -6 -44 Q30 -46 48 -18 Q44 -8 40 0 Z', c.dome); tupStroke('M-26 -2 Q-28 -22 -12 -38 M0 -2 Q2 -24 8 -42 M26 -2 Q30 -16 36 -26', c.knit, 2); }
  else { tupFill('M-40 0 Q-40 -55 0 -58 Q40 -55 40 0 Z', c.dome); tupStroke('M-26 -2 Q-28 -30 -14 -50 M0 -2 L0 -56 M26 -2 Q28 -30 14 -50', c.knit, 2); }
  bbEyes(c, o.eyes || 'open', o.sag, o.look);
  tupRR(-44, -4, 88, 20, 6, c.cuff); tupStroke(BB_RIBS, c.rib, 2);
  if (o.snag) tupStroke(o.sag ? 'M30 -34 q12 -6 10 6' : 'M30 -40 q12 -6 10 6 q-2 6 -8 2 M-34 -10 q-10 -4 -10 6', c.snag, 2);
  const ps = o.pom == null ? 1 : o.pom;
  if (o.sag) { if (ps > 0) { g.save(); g.translate(54, -14); g.rotate(tupR(30)); tupEll(0, 0, 14, 8, c.pom); g.restore(); } }   /* flat, drooping pom */
  else if (ps > 0) { g.save(); g.translate(0, -66); if (o.pomRot) g.rotate(o.pomRot); g.scale(ps, ps); bbPomL(c); g.restore(); }
  if (o.glow) { g.save(); g.translate(0, -66); bbGlow(o.glow); g.restore(); }
}
function bbLeg(c, x, flip) { g.save(); g.translate(x, 106); if (flip) g.scale(-1, 1);
  tupRR(-8, 0, 16, 22, 3, c.leg); tupStroke('M-8 6h16M-8 12h16', c.leg2, 3); tupFill('M-10 20 h18 q8 0 8 7 v2 h-26 z', c.boot); g.restore(); }
const BB_SW = 'M-40 12 Q-52 60 -44 100 L44 100 Q52 60 40 12 Z', BB_SWL = 'M-40 12 Q-52 60 -44 98 L-34 104 L-24 98 L-12 106 L0 98 L12 104 L24 98 L34 104 L44 98 Q52 60 40 12 Z';
/* the body. o: { low, snag } */
function bbBody(c, o) {
  bbLeg(c, -18, 0); bbLeg(c, 18, 1);
  tupFill(o.low ? BB_SWL : BB_SW, c.sw);
  tupStroke(o.low ? 'M-16 16 q8 10 0 20 q-8 10 0 20 q8 10 0 20 q-8 6 -2 14 M16 16 q-8 10 0 20 q8 10 0 20 q-8 10 0 20 q6 8 2 14'
    : 'M-16 16 q8 10 0 20 q-8 10 0 20 q8 10 0 20 q-8 10 0 20 M16 16 q-8 10 0 20 q8 10 0 20 q-8 10 0 20 q8 10 0 20', c.cable, 3);
  if (!o.low) { g.setLineDash([3, 4]); tupStroke('M-32 22v74M32 22v74', c.dots, 2); g.setLineDash([]); }
  tupRR(-24, 0, 48, 14, 5, c.collar); tupStroke('M-16 1v12M-8 1v12M0 1v12M8 1v12M16 1v12', c.knit, 2);
  if (!o.low) { tupRR(-46, 96, 92, 12, 5, c.hem); tupStroke('M-38 97v10M-30 97v10M-22 97v10M-14 97v10M-6 97v10M2 97v10M10 97v10M18 97v10M26 97v10M34 97v10', c.hemrib, 2); }
  if (o.snag) tupStroke(o.low ? 'M-40 40 q-10 -2 -8 8 q2 6 8 2 M38 70 q10 0 8 9 q-3 5 -8 0 M-20 60 q-8 4 -2 10' : 'M-40 40 q-10 -2 -8 8 q2 6 8 2 M38 70 q10 0 8 9 q-3 5 -8 0 M-6 90 q-2 10 6 8', c.snag, 2);
}
/* battle: her boots stand just above the board; cards draw smaller (drawBoss scales them again) */
const BB_SC = .55, BB_CARD = .72, BB_HY = -30;   /* card .72: about Tupperscare's card height (.6 looked tiny, .9 overflowed the card) */   /* BB_HY: the floating head's cuff centre, above her collar */
const BB_HOME = () => [W / 2, 95 + 93 + (BB_HY - 136) * BB_SC];   /* her head's resting spot on screen (cuff centre) */
/* a head on screen at cuff centre x, y (attacks) */
function bbHeadAt(x, y, c, o) { g.save(); g.translate(x, y); g.scale(BB_SC, BB_SC); bbHead(c, o); g.restore(); }
/* this turn's marker: off = her head has left her body (Pom Cannon, Tractor Beam) */
const bbMark = () => S == 'dodge' && bi == BB_BI ? hz.find(h => h.t == 'bbm') : null;
function drawBeanieBae(pure, hurt, low, card) {
  const t = performance.now() / 1000, RF = SET.reduceFlash, lw = low && !hurt && !pure, c = pure ? BB_PURE : BB_PK, m = card ? null : bbMark();
  const bob = RF ? 0 : Math.sin(t * 1.6) * (lw ? 1.5 : 3);
  const p0 = players && players.find(p => !p.down && !p.gone), look = !card && S == 'dodge' && p0 ? Math.max(-1, Math.min(1, (p0.x - W / 2) / 250)) : Math.sin(t * .5) * .6;
  /* shy: every 6.5 s she tugs her beanie down over her eyes for a second */
  const su = (t % 6.5) - 5.5; let shy = !RF && !card && !pure && !hurt && su > 0 ? Math.sin(su * Math.PI) : 0;
  /* ACT animations: Compliment = she pulls her beanie down, blushing a deeper pink; Give Space = she rises and peeks out;
     Hug (too soon) = her head shoots straight up in a panic; Hug = happy eyes, a wiggling pom and a little heart */
  const ease = u => u < 0 ? 0 : Math.min(1, u / .15) * Math.min(1, (1 - u) / .15);
  const uC = card ? -1 : actAnU('bbcomp'), uS = card ? -1 : actAnU('bbspace'), uF = card ? -1 : actAnU('bbhugf'), uH = card ? -1 : actAnU('bbhug');
  const eC = ease(uC), eS = ease(uS), eF = ease(uF), eH = ease(uH);
  let hy = 0, eyes = pure ? 'happy' : hurt ? 'shut' : 'open', hc = c, pomRot = 0, tilt = 0;
  if (eC) { shy = Math.max(shy, eC); hc = { ...c, dome: '#e0006c' }; tilt = RF ? 0 : Math.sin(t * 9) * 3 * eC; }
  if (eS) { hy -= 8 * eS; tilt = -6 * eS; eyes = 'open'; }
  if (eF) { hy -= (RF ? 24 : 30 * Math.min(1, uF / .2)) * eF;   /* 30: higher ran into the HP bar */ eyes = 'shut'; tilt = RF ? 0 : Math.sin(t * 40) * 4 * eF; }
  if (eH) { eyes = 'happy'; pomRot = RF ? 0 : Math.sin(t * 14) * .35 * eH; hy -= RF ? 0 : Math.abs(Math.sin(uH * Math.PI * 4)) * 5 * eH; }
  if (shy > .3 && !eS && !eF && !eH) eyes = 'down';
  g.save();
  if (card) { g.scale(BB_CARD, BB_CARD); g.translate(0, -10); }
  else { g.translate(0, 93); g.scale(BB_SC, BB_SC); g.translate(0, -136); }
  if (hurt) g.translate(8, 0);
  if (!card) tupEll(0, 138, 46, 6, '#141414');
  bbBody(c, { low: lw, snag: (hurt || lw) && !pure });
  if (!(m && m.off)) {
    g.save(); g.translate(hurt ? 4 : 0, BB_HY + bob + shy * 7 + hy); g.rotate(tupR(hurt ? -8 : tilt));
    bbHead(hc, { sag: lw, eyes, look, snag: (hurt || lw) && !pure, pomRot });
    g.restore();
  }
  if (uH >= .15 && uH < .9 && !RF) {   /* a little heart floating up */
    const f = (uH - .15) / .75; g.save(); g.globalAlpha = 1 - f; g.translate(34, -120 - f * 70); g.scale(1.4, 1.4);
    tupFill('M0 6 C-10 -2 -8 -10 0 -5 C8 -10 10 -2 0 6 Z', '#ff86bd'); g.restore(); }
  g.restore();
}

/* ---------- the attacks ---------- */
/* Retimed to her song (96.5 BPM, 2026-12-12; the placeholder was 120): the main timings were converted to keep about the same
   seconds and rounded onto the song's beats (old 120-BPM values in brackets). Turns are 24 beats (6 bars, 14.9 s; was 28 = 14 s). */
const BB_TL = 24;
const BB = {
  pc: { n: 5, nLow: 7, first: 3, every: 3, everyLow: 2.5, charge: 1.25, lock: .2, mv: .8, speed: 430, r: 11, bounceFrom: 2 },   // Pom Cannon (beats; px/s) [first 4, every 4, low 3, charge 1.5, lock .25, mv 1]
  tb: { warn: 1, legs: [5, 4, 5.5], legsLow: [3, 3, 3.5, 3, 2.5], w: 90, wLow: 120, pull: 170, top: 18 },   /* pull 170 (user 2026-12-12: was 110, pull quicker); still slower than you walk, so you can always step out */   // Tractor Beam (beam widths at the floor; pull px/s, you walk 250) [legs 6 5 7, low 4 3.5 4.5 3.5 3]
  lt: { n: 4, nLow: 6, per: 50, perLow: 40, dur: 2, durLow: 1.5, gap: 4.5, gapLow: 2.75, first: 2.5, pre: 1, hold: 1.5, fade: .5, hit: 8 },   // Loose Thread [dur 2.5, low 1.8, gap 5.5, low 3.4, first 3, hold 2]
};
HZX.bbm = { u(h, age) { if (age >= h.dur) h.dead = 1; }, h() {}, d() {} };   /* dur in real beats (bbGen scales it for a faster turn) */
/* a head flight from a to b (u 0..1), with a little hop */
function bbFly(a, b, u) { const e = tupEase(u); return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e - Math.sin(u * Math.PI) * 24]; }
const bbAlive = () => players.filter(p => !p.down && !p.gone);
const bbNear = (x, y) => { const al = bbAlive(); return al.length ? al.reduce((a, p) => Math.hypot(p.x - x, p.y - y) < Math.hypot(a.x - x, a.y - y) ? p : a) : null; };
const bbClip = () => { g.beginPath(); g.rect(BX + 2, BY + 2, BW - 4, BH - 4); g.clip(); };

/* ---------- 0 Pom Cannon ---------- */
/* the head's spot at age a (before recoil): it flies home -> shot 1's spot -> shot 2's spot ... -> home */
function bbpcPos(h, a) {
  const P = BB.pc, S0 = h.shots, home = BB_HOME();
  for (let j = 0; j < S0.length; j++) {
    const s = S0[j], c0 = s.f - P.charge, from = j ? [S0[j - 1].x, S0[j - 1].y] : home, m0 = j ? c0 - P.mv : .5;
    if (a < m0) return { x: from[0], y: from[1] };
    if (a < c0) { const [x, y] = bbFly(from, [s.x, s.y], (a - m0) / (c0 - m0)); return { x, y }; }
  }
  const L = S0[S0.length - 1]; if (a < L.f + 1) return { x: L.x, y: L.y };
  const [x, y] = bbFly([L.x, L.y], home, Math.min(1, (a - L.f - 1) / 1.5)); return { x, y };
}
HZX.bbpc = {
  u(h, age) { const a = age * (h.sp || 1), P = BB.pc;
    h.shots.forEach((s, j) => {
      const c0 = s.f - P.charge;
      if (a >= c0 && !s.s0) { s.s0 = 1; tone(220, T0(), .7, 'triangle', .05, 660); }   /* the charge hum rises */
      if (a < s.f - P.lock) { const p = bbNear(s.x, s.y - 66 * BB_SC); if (p) s.aim = Math.atan2(p.y - (s.y - 66 * BB_SC), p.x - s.x); }   /* follows you until it locks */
      if (a >= s.f && !s.s1) { s.s1 = 1; const px = s.x, py = s.y - 66 * BB_SC, an = s.aim != null ? s.aim : Math.PI / 2, v = P.speed * (h.sp || 1);
        noise(T0(), .15, .18, 900); tone(520, T0(), .12, 'square', .07, 180);   /* pomf */
        hz.push({ t: 'bbpm', b: bt, x: px, y: py, vx: Math.cos(an) * v, vy: Math.sin(an) * v, bn: s.bounce ? 1 : 0, o: h.o }); }
    });
    const L = h.shots[h.shots.length - 1]; if (a >= L.f + 2.5) h.dead = 1; },
  h() {},
  d(h) { const a = tA(h), P = BB.pc, C = bbAC(), q = bbpcPos(h, a);
    let x = q.x, y = q.y, glow = 0, pom = 1;
    const s = h.shots.find(z => a >= z.f && a < z.f + 1), nx = h.shots.find(z => a >= z.f - P.charge && a < z.f);   /* just fired / charging */
    if (nx) {   /* charging the next shot: glow + aim line */
      glow = (a - (nx.f - P.charge)) / P.charge;
      const px = x, py = y - 66 * BB_SC, an = nx.aim != null ? nx.aim : Math.PI / 2, locked = a >= nx.f - P.lock;
      g.save(); g.globalAlpha = locked ? .95 : .35 + .35 * glow; g.strokeStyle = BB_GLOW; g.lineWidth = locked ? 2 : 1.5; g.setLineDash([7, 7]);
      g.beginPath(); g.moveTo(px + Math.cos(an) * 14, py + Math.sin(an) * 14); g.lineTo(px + Math.cos(an) * 760, py + Math.sin(an) * 760); g.stroke(); g.setLineDash([]); g.restore();
    }
    if (s && a >= s.f && a < s.f + 1) {   /* just fired: she bobs back, the pom grows back */
      const k = (a - s.f), an = s.aim != null ? s.aim : Math.PI / 2, rc = Math.max(0, 1 - k / .5) * 10;
      x -= Math.cos(an) * rc; y -= Math.sin(an) * rc; pom = Math.max(0, Math.min(1, (k - .45) / .45));
    }
    bbHeadAt(x, y, C, { eyes: s && a >= s.f && a < s.f + .5 ? 'shut' : 'open', look: (() => { const p = bbNear(x, y); return p ? Math.max(-1, Math.min(1, (p.x - x) / 200)) : 0; })(), pom, glow }); },
};
/* a fired pom */
HZX.bbpm = {
  u(h, age, dt) { const R = BB.pc.r; h.x += h.vx * dt; h.y += h.vy * dt; h.rot = (h.rot || 0) + dt * 8;
    const inX = h.x > BX + R && h.x < BX + BW - R, inY = h.y > BY + R && h.y < BY + BH - R;
    if (inX && inY) h.in = 1;
    else if (h.in && h.bn > 0) { h.bn--; tone(300, T0(), .08, 'triangle', .07, 520);   /* boing */
      if (!inX) { h.vx = -h.vx; h.x = Math.max(BX + R, Math.min(BX + BW - R, h.x)); }
      if (!inY) { h.vy = -h.vy; h.y = Math.max(BY + R, Math.min(BY + BH - R, h.y)); } }
    if (h.x < -60 || h.x > W + 60 || h.y > BY + BH + 60 || (h.in && (h.x < BX - 40 || h.x > BX + BW + 40 || h.y < BY - 40))) h.dead = 1; },
  h(h, p) { if (Math.hypot(p.x - h.x, p.y - h.y) < BB.pc.r + 6) hurt(p); },
  d(h) { const C = bbAC(); g.save(); if (h.in) bbClip();
    const sp = Math.hypot(h.vx, h.vy) || 1; g.globalAlpha = .35;
    for (let i = 1; i <= 3; i++) tupEll(h.x - h.vx / sp * i * 11, h.y - h.vy / sp * i * 11, 6 - i * 1.4, 6 - i * 1.4, C.pom);   /* a fluffy trail */
    g.globalAlpha = 1; g.translate(h.x, h.y); g.rotate(SET.reduceFlash ? 0 : h.rot); g.scale(BB_SC * 1.25, BB_SC * 1.25); bbPomL(C); g.restore(); },
};

/* ---------- 1 Tractor Beam ---------- */
const bbtbY = () => BY + 50;   /* her head's cuff centre while it's in the box */
/* the head's x at age a, and whether the beam is solid / warning */
function bbtbPos(h, a) {
  const home = BB_HOME(), inP = [h.x0, bbtbY()];
  if (a < 2) { const [x, y] = bbFly(home, inP, a / 2); return { x, y, k: 'in' }; }
  if (a < 2 + BB.tb.warn) return { x: h.x0, y: bbtbY(), k: 'warn' };
  let t = 2 + BB.tb.warn, x = h.x0;
  for (const L of h.legs) { if (a < t + L.d) return { x: L.x0 + (L.x1 - L.x0) * tupEase((a - t) / L.d), y: bbtbY(), k: 'on' }; t += L.d; x = L.x1; }
  if (a < t + .5) return { x, y: bbtbY(), k: 'off' };
  const [hx, hy] = bbFly([x, bbtbY()], home, Math.min(1, (a - t - .5) / 2)); return { x: hx, y: hy, k: 'back' };
}
/* the beam's half-width at height y (top: under her cuff) */
function bbtbHalf(h, y) { const top = bbtbY() + 9, bot = BY + BH; return BB.tb.top + (h.w / 2 - BB.tb.top) * Math.max(0, Math.min(1, (y - top) / (bot - top))); }
HZX.bbtb = {
  u(h, age, dt) { const a = age * (h.sp || 1), q = bbtbPos(h, a);
    if (q.k == 'warn' && !h.s0) { h.s0 = 1; tone(880, T0(), .08, 'sine', .05); tone(880, T0() + .25, .08, 'sine', .05); }   /* blip blip */
    if (q.k == 'on' && !h.s1) { h.s1 = 1; tone(140, T0(), 1.2, 'triangle', .07, 180); noise(T0(), .6, .05, 700); }   /* the beam hums on */
    if (q.k == 'on') { const top = bbtbY() + 9;
      bbAlive().forEach(p => { if (p.y > top - 4 && Math.abs(p.x - q.x) < bbtbHalf(h, p.y)) p.y = Math.max(BY + 10, p.y - BB.tb.pull * dt); }); }   /* pulled up toward her head */
    if (q.k == 'back' && a >= h.end) h.dead = 1; },
  h(h, p) { const q = bbtbPos(h, tA(h)); if (q.k == 'in' && tA(h) < 1.3) return;
    if (((p.x - q.x) / 28) ** 2 + ((p.y - (q.y - 12)) / 26) ** 2 < 1) hurt(p); },   /* her head */
  d(h) { const a = tA(h), q = bbtbPos(h, a), C = bbAC(), RF = SET.reduceFlash, top = bbtbY() + 9, bot = BY + BH - 2, hw = h.w / 2, tw = BB.tb.top;
    const beam = () => { g.beginPath(); g.moveTo(q.x - tw, top); g.lineTo(q.x + tw, top); g.lineTo(q.x + hw, bot); g.lineTo(q.x - hw, bot); g.closePath(); };
    g.save(); bbClip();
    if (q.k == 'warn') { g.globalAlpha = RF ? .6 : Math.floor(a * 8) % 2 ? .75 : .25; g.strokeStyle = PINK; g.lineWidth = 2; g.setLineDash([5, 6]); beam(); g.stroke(); g.setLineDash([]); }
    if (q.k == 'on' || (q.k == 'off')) {
      g.globalAlpha = q.k == 'off' ? .22 * (1 - (a % 1)) : .24; g.fillStyle = C.dome; beam(); g.fill();
      g.globalAlpha = q.k == 'off' ? .3 : .6; g.strokeStyle = C.pom; g.lineWidth = 1.5; g.beginPath(); g.moveTo(q.x - tw, top); g.lineTo(q.x - hw, bot); g.moveTo(q.x + tw, top); g.lineTo(q.x + hw, bot); g.stroke();
      if (q.k == 'on' && !RF) {   /* rings drifting up the beam: it pulls */
        g.strokeStyle = BB_GLOW; g.lineWidth = 1.5; const t = performance.now() / 1000;
        for (let i = 0; i < 4; i++) { const u = 1 - ((t * .8 + i / 4) % 1), y = top + (bot - top) * u, w = bbtbHalf(h, y) * .8; g.globalAlpha = .5 * (1 - u * .4) * Math.min(1, (1 - u) * 6);
          g.beginPath(); g.ellipse(q.x, y, w, 4, 0, 0, 7); g.stroke(); } }
    }
    g.restore();
    bbHeadAt(q.x, q.y, C, { eyes: q.k == 'on' ? 'open' : q.k == 'warn' ? 'down' : 'open', look: (() => { const p = bbNear(q.x, q.y); return p ? Math.max(-1, Math.min(1, (p.x - q.x) / 150)) : 0; })() }); },
};

/* ---------- 2 Loose Thread ---------- */
/* the row's zigzag corners, in stitching order */
function bbltPts(h) {
  if (h.pts) return h.pts; const pts = [], n = Math.round((BW - 8) / (h.per / 2));
  for (let i = 0; i <= n; i++) { const x = BX + 4 + i * (BW - 8) / n; pts.push([x, h.y + (i % 2 ? h.amp : -h.amp)]); }
  if (h.dir < 0) pts.reverse(); h.pts = pts; return pts;
}
/* the thread's tip: how far (px along x) it has stitched at age a */
const bbltTip = (h, a) => (a - BB.lt.pre) / h.dur * (BW - 8);
/* when the stretch at distance d (px along x from the start edge) was stitched */
const bbltAt = (h, d) => BB.lt.pre + h.dur * d / (BW - 8);
HZX.bblt = {
  u(h, age) { const a = age * (h.sp || 1), L = BB.lt;
    if (!h.s0) { h.s0 = 1; tone(1500, T0(), .05, 'sine', .03); }   /* tick: the preview */
    if (a >= L.pre && !h.s1) { h.s1 = 1; noise(T0(), h.dur * .5 / (h.sp || 1) * (60 / BO.bpm) * 2, .06, 2600); }   /* zzzip */
    if (a >= L.pre + h.dur + L.hold + L.fade) h.dead = 1; },
  h(h, p) { const a = tA(h), L = BB.lt; if (a < L.pre) return;
    const P = bbltPts(h), tip = bbltTip(h, a), seg = (BW - 8) / (P.length - 1);
    for (let i = 0; i < P.length - 1; i++) {
      const dA = i * seg; if (dA > tip) break;
      if (a >= bbltAt(h, dA) + L.hold) continue;   /* faded */
      const f = Math.min(1, (tip - dA) / seg), A = P[i], B = [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f];
      if (segDist(p.x, p.y, { x1: A[0], y1: A[1], x2: B[0], y2: B[1] }) < L.hit) { hurt(p); return; }
    }
    if (tip < BW - 8) { const i = Math.min(P.length - 2, Math.floor(tip / seg)), f = tip / seg - i, x = P[i][0] + (P[i + 1][0] - P[i][0]) * f, y = P[i][1] + (P[i + 1][1] - P[i][1]) * f;
      if (Math.hypot(p.x - x, p.y - y) < 13) hurt(p); } },   /* the yarn ball */
  d(h) { const a = tA(h), L = BB.lt, C = bbAC(), RF = SET.reduceFlash, P = bbltPts(h), seg = (BW - 8) / (P.length - 1);
    g.save(); bbClip(); g.lineCap = 'round'; g.lineJoin = 'round';
    if (a < L.pre) {   /* dotted preview */
      g.globalAlpha = RF ? .7 : .45 + .3 * Math.abs(Math.sin(a * Math.PI * 3)); g.strokeStyle = C.pom; g.lineWidth = 2; g.setLineDash([3, 7]);
      g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); g.setLineDash([]);
    } else {
      const tip = bbltTip(h, a); g.strokeStyle = C.dome; g.lineWidth = 5;
      for (let i = 0; i < P.length - 1; i++) {
        const dA = i * seg; if (dA > tip) break;
        const left = bbltAt(h, dA) + L.hold - a, al = left > 0 ? 1 : 1 + left / L.fade; if (al <= 0) continue;
        const f = Math.min(1, (tip - dA) / seg); g.globalAlpha = al;
        g.beginPath(); g.moveTo(P[i][0], P[i][1]); g.lineTo(P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f); g.stroke();
      }
      g.globalAlpha = 1;
      if (tip < BW - 8) {   /* the yarn ball leading the thread */
        const i = Math.min(P.length - 2, Math.floor(tip / seg)), f = tip / seg - i, x = P[i][0] + (P[i + 1][0] - P[i][0]) * f, y = P[i][1] + (P[i + 1][1] - P[i][1]) * f;
        g.translate(x, y); g.rotate(RF ? 0 : a * 9 * h.dir); tupEll(0, 0, 9, 9, C.dome);
        g.strokeStyle = C.rib; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 5, .3, 2.6); g.moveTo(-7, -2); g.quadraticCurveTo(0, -8, 7, -2); g.moveTo(-6, 4); g.quadraticCurveTo(0, 9, 6, 3); g.stroke();
      }
    }
    g.restore(); },
};

/* ---------- picking this turn's attack ---------- */
let bbLast = -1, bbForce = null, bbGentle = 0, bbFast = 0;   /* per fight: Give Space (next attack gentler), a Hug too soon (next attack faster) */
const BB_GENTLE = { pc: 3, tb: 2, lt: 3 };   /* Give Space: shots / sweeps / rows in her next attack */
function bbGen(e, r) {
  let k; if (bbForce != null) { k = bbForce; bbForce = null; } else { const opts = [0, 1, 2].filter(x => x !== bbLast); k = opts[Math.floor(r() * opts.length)]; }
  bbLast = k; const low = lowHp(), gen = bbGentle, spd = bbFast ? 1.25 : 1; bbGentle = 0; bbFast = 0;
  let end;
  if (k == 0) {   /* Pom Cannon */
    const P = BB.pc, n = gen ? BB_GENTLE.pc : low ? P.nLow : P.n, ev = low ? P.everyLow : P.every, shots = []; let side = r() < .5 ? -1 : 1;
    for (let j = 0; j < n; j++) { shots.push({ f: P.first + j * ev - (low ? .5 : 0), x: side < 0 ? 150 + r() * 170 : 480 + r() * 170, y: 140 + r() * 20, bounce: j >= P.bounceFrom }); side = -side; }
    end = shots[n - 1].f + 2.5;
    e.push({ b: 0, t: 'bbm', dur: end, off: 1 }, { b: 0, t: 'bbpc', shots });
    end += 2;   /* the last pom still has to fly out */
  } else if (k == 1) {   /* Tractor Beam */
    const T = BB.tb, D = (low ? T.legsLow : T.legs).slice(0, gen ? BB_GENTLE.tb : 99), lx = BX + 70, rx = BX + BW - 70; let x = r() < .5 ? lx : rx; const x0 = x, legs = [];
    D.forEach(d => { const to = x == lx ? rx : lx; legs.push({ d, x0: x, x1: to }); x = to; });
    end = 2 + T.warn + D.reduce((s, d) => s + d, 0) + .5 + 2;
    e.push({ b: 0, t: 'bbm', dur: end, off: 1 }, { b: 0, t: 'bbtb', x0, legs, w: low ? T.wLow : T.w, end });
  } else {   /* Loose Thread */
    const L = BB.lt, n = gen ? BB_GENTLE.lt : low ? L.nLow : L.n, bh = BH / n, gap = low ? L.gapLow : L.gap, dur = low ? L.durLow : L.dur; let dir = r() < .5 ? 1 : -1;
    for (let j = 0; j < n; j++) { e.push({ b: L.first + j * gap - L.pre, t: 'bblt', y: BY + (j + .5) * bh, amp: bh / 2 - 4, per: low ? L.perLow : L.per, dur, dir }); dir = -dir; }
    end = L.first + (n - 1) * gap + dur + L.hold + L.fade;
  }
  /* a gentler turn ends early; a faster one runs every timing at spd and shrinks to fit */
  const tl = gen ? Math.min(BB_TL, Math.ceil(end + 1.5)) : BB_TL;
  e.forEach(q => { q.b /= spd; q.sp = spd; if (q.dur != null && q.t == 'bbm') q.dur /= spd; });
  BOSSES[BB_BI].tl = Math.ceil(tl / spd);
}

/* ---------- the boss ---------- */
BOSSES.push({ n: 'BEANIE BAE', d: 'NORMAL', dc: '#ff0', hp: 180, bpm: 96.5, mp3: 'beaniebae', off: .3156, introBeats: -.46913, loopBeats: 200, lead: .4,   /* the song is a perfect 200-beat loop from its very first sound (.0239 s) to where it cuts off (124.374 s): introBeats -.46913 puts the loop start there, .47 beat before beat 0 (user 2026-12-12: the start was skipped and the end had .3 s of silence). lead .4: the music starts from the file's beginning */ song: 'Horinesian Sundance', artist: 'Hiroyuki Kawada',   /* Part 2 (user's pick 2026-12-12): song-beaniebae.js, music.js 'beaniebae' */
  dmg: 11, warn: 2, bn: 10, rs: 200, rn: 8, act: 35, story: 1, tl: BB_TL,   /* stats approved 2026-12-12: NORMAL, HP 180, ATK 11, DEF 9 (DEF goes on her village foe entry, Part 5) */
  intro: '* Beanie Bae shuffles in, hiding under her beanie.',
  fl: ['* Beanie Bae peeks at you from under her cuff.', '* Beanie Bae tugs her beanie down over her eyes.', "* Beanie Bae's head drifts a little closer, then floats right back."],   /* approved 2026-12-10 */
  chk: '* BEANIE BAE - 11 ATK 9 DEF\n* DIFFICULTY: NORMAL\n* Very shy. Warmer than she looks.',
  atkGen: bbGen, draw: drawBeanieBae, onStart() { bbLast = -1; bbGentle = 0; bbFast = 0; this.tl = BB_TL; } });   /* (her song is decoded during the intro by startBattle, like every mp3 boss) */
const BB_BI = BOSSES.length - 1;
/* ACTs (approved 2026-12-12): Compliment (+30), Give Space (+25, her next attack is gentler: fewer shots / sweeps / rows),
   Hug (below 50% mercy: 0 and her next attack is faster; at 50%+: +40) */
ACTS[BB_BI] = [
  { n: 'Compliment', m: 30, an: 'bbcomp', t: '* You tell Beanie Bae her sweater looks really cozy.\n* Her beanie turns an even deeper pink.' },
  { n: 'Give Space', m: 25, an: 'bbspace', fx: 'bbspace', t: '* You take a step back and give Beanie Bae some room.\n* She peeks out a little.', t2: '* Her next attack will be gentler.' },
  { n: 'Hug', m: 40, an: 'bbhug', fx: 'bbhug', t: '* You give Beanie Bae a gentle hug.\n* Her sweater is so warm. Her pom wiggles happily.' },
];
ACTFX.bbspace = () => { bbGentle = 1; };
ACTFX.bbhug = o => { if (spare >= 50) return;   /* she trusts you enough */
  o.m = 0; o.an = 'bbhugf'; o.anx = 1; bbFast = 1;
  o.t = "* You go in for a hug!\n* Beanie Bae's head shoots straight up in a panic."; o.t2 = '* Her next attack will be faster...'; };
ACTSFX.bbcomp = t => { tone(880, t + .1, .12, 'sine', .05); tone(1175, t + .24, .18, 'sine', .05); };   /* a bashful little chime */
ACTSFX.bbspace = t => { tone(392, t + .1, .3, 'triangle', .05); tone(523, t + .35, .3, 'triangle', .04); };   /* a soft, relieved two notes */
ACTSFX.bbhugf = t => { tone(500, t + .05, .3, 'square', .05, 1600); noise(t + .05, .25, .06, 2500); };   /* a panicked whoosh up */
ACTSFX.bbhug = t => { [523, 659, 784].forEach((f, k) => tone(f, t + .1 + k * .12, .25, 'triangle', .05)); };   /* warm and happy */
PUREC[BB_BI] = '#5aa9f0';
/* Part 5 (approved 2026-12-12): Triangle Village's 3rd card, right after Tupperscare. DEF 9, 46 BC, 125 EXP, 3 SR.
   (FOE_IDS / FOE_NAMES in story.js list her too, so saves keep her kills / spare.) */
VILLAGES[3].foes.splice(VILLAGES[3].foes.findIndex(f => f.id == 'tupperscare') + 1, 0, { id: 'beaniebae', bi: BB_BI, def: 9, bc: 46, exp: 125, sr: 3 });
LOWFL[BB_BI] = ["* Beanie Bae's hem is starting to unravel.", "* Beanie Bae's pom has gone flat.", "* Beanie Bae's beanie is slipping to one side."];
MERCYFL[BB_BI] = '* Beanie Bae looks warm and calm now.';

/* console test (any screen): bbTest() starts a plain (non-story) fight with 1 player; bbTest(0/1/2) forces that attack first */
function bbTest(k) {
  if (!AC) initAudio();
  bi = BB_BI; mode = 1; startBattle();
  bbForce = k != null ? k : null;
  return 'ok';
}
