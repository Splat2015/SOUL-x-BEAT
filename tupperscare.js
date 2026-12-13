/* ==========================================================================
   SOUL x BEAT — TUPPERSCARE (Triangle Village mini boss 2, he/him), 2026-12-08. Loaded after smiley.js.
   Design (approved mock-ups): a scarecrow of five PINK kitchen utensils hanging on a wooden cross post: a spoon head
   (hollow eyes, stitched grin), two FORK arms (regular forks: the 4 tines are his fingers) rope-tied to the crossbar,
   two KNIFE legs dangling. Crooked pointed straw hat and a plaid shirt, all corruption pink; straw-yellow tufts.
   The name is only a pun (no Tupperware). Personality: SILENT (only clinks, scrapes and creaks) and always trying to
   sneak a scare out of you. Idle: a creaky sway, knives swinging, his head following you, a jump-scare twitch now and then.
   Hurt: a jolt, X eyes, a crack. Low HP: right arm torn loose (bent tine), crooked knife, falling straw, shirt holes,
   a dent, a half-shut eye, a stitched frown, hat slipped. Spared: silver cutlery, a natural straw hat with a flower,
   a blue plaid shirt, happy closed eyes, and a crow sitting on the crossbar.
   Song: "A Rose in a Field (C418 Remix)" by Big Giant Circles (song-tupperscare.js, music.js 'tupperscare'), 120 BPM.

   Attacks (user's picks 2026-12-08, one per turn, never the same twice in a row; turns are 28 beats):
   0 PEEKABOO: the lights go out over his post and he's gone. 5 times (every 5 beats, never the same side twice in a row)
     a clink + a pink glint mark a spot on the box edge; 1 beat later his head and a fork pop in there and the fork's
     4 tines shoot across in a narrow fan (aimed at you). His head hurts too. Low HP: once a turn a FAKE-OUT, the glint
     is on one side and he pops in from the opposite one (a quick shimmer shows the real spot just before).
   1 DON'T MOVE: his spoon head peeks over the top of the box; walls of forks close in from both sides, leaving a gap.
     Eyes OPEN (4 beats): moving hurts (more than a nudge, so stick drift is safe); the forks freeze too.
     BLINK (2 beats, low HP 1.5): you can move, and the forks slide to a new gap. His eyes flicker half-open first (creak).
   2 KNIFE SCISSORS: dashed lines show where his two knife legs will cross in an X; 2 beats later they snap shut there
     (SNIP), stay half a beat, then slide out. The crossing point and angle change every time. One snip a bar, sometimes
     a quick double; low HP: every 2 beats in the second half of the turn.

   Part 4 (approved 2026-12-08): NORMAL, HP 170, ATK 10, DEF 9; ACTs Act Scared (+35), Stare Back (+25, next attack at .75 speed),
   Pull a Straw (0, DEF -2 once a fight, next attack at 1.25 speed); a slowed / sped-up turn stretches or shrinks to fit (tupGen).
   Part 5 (approved 2026-12-08): Triangle Village's 2nd card (after Tricepod): DEF 9, 42 BC, 115 EXP, 3 SR.
   Test: tupTest() in the console (a plain practice fight, no save).
   ========================================================================== */

/* ---------- palettes ---------- */
const TUP_PK = { ut: '#ff86bd', ut2: '#d4537e', hl: '#ffd0e2', sh: '#ff2e88', shl: '#b8005a', hat: '#ff2e88', hat2: '#e0217a', band: '#7a1046', patch: '#ff86bd', face: '#4b1528', kh: '#b8005a' };
const TUP_PURE = { ut: '#d9d9e0', ut2: '#a9acb8', hl: '#ffffff', sh: '#4a7fc0', shl: '#2c5a94', hat: '#d9b86a', hat2: '#c9a24e', band: '#8a3a2a', patch: '#e05a4a', face: '#2c2c2a', kh: '#7a5232' };
const TUP_STRAW = '#e8c98a', TUP_ROPE = '#c9a06a', TUP_WOOD = '#5a3f2a', TUP_WOOD2 = '#6e4e36';
/* attack colors: pink, purple when the fight is poisoned */
const tupAC = () => PKA ? { ut: PKC, ut2: PKD, hl: '#efe0ff', sh: PKC, shl: PKD, hat: PKC, hat2: PKD, band: '#3a1660', patch: '#d8a8ff', face: '#24103a', kh: '#3a1660' } : TUP_PK;
const tupP = dp;   /* cached Path2D (script.js) */
const tupR = d => d * Math.PI / 180;
/* an attack's age in its own beats: a slowed / sped-up turn (Stare Back / Pull a Straw) runs every timing at h.sp */
const tA = h => (bt - h.b) * (h.sp || 1);
const tupEase = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
function tupStroke(d, c, w) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(tupP(d)); g.lineCap = 'butt'; g.lineJoin = 'miter'; }
function tupFill(d, c) { g.fillStyle = c; g.fill(tupP(d)); }
function tupEll(x, y, rx, ry, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }
function tupRR(x, y, w, h, r, c) { g.fillStyle = c; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); }

/* ---------- the head (design coords: spoon centre 150,92), shared by the boss and his attacks ----------
   o: { c palette, eyes 'open' | 'x' | 'low' | 'happy' | 'shut' | 'half', frown, crack, dent, flower, hatLow } */
function tupHead(o) {
  const c = o.c;
  tupEll(150, 92, 36, 44, c.ut); tupEll(150, 96, 28, 35, c.ut2);
  tupStroke('M128 74 Q132 62 142 58', c.hl, 4);
  if (o.crack) tupStroke('M166 66 L160 78 L166 84 L158 96', '#fff', 2);
  if (o.dent) tupStroke('M124 70 Q130 66 134 72', c.ut, 5);
  const e = o.eyes || 'open';
  if (e == 'happy') { tupStroke('M131 89 Q138 82 145 89 M155 89 Q162 82 169 89', c.face, 3); tupStroke('M134 106 Q150 118 166 106', c.face, 3); }
  else {
    if (e == 'x') tupStroke('M132 84 L144 92 M132 92 L144 84 M156 84 L168 92 M156 92 L168 84', c.face, 3);
    else if (e == 'shut') tupStroke('M132 89 L144 89 M156 89 L168 89', c.face, 3);
    else if (e == 'half') { tupEll(138, 89, 6, 3.5, c.face); tupEll(162, 89, 6, 3.5, c.face); }
    else { tupEll(138, 88, 6, 8, c.face); tupEll(162, 88, 6, e == 'low' ? 4 : 8, c.face); tupEll(139, 86, 2, 2, c.hl); if (e != 'low') tupEll(163, 86, 2, 2, c.hl); }
    /* the stitched mouth: a curve with short ticks crossing it */
    const cv = o.frown ? 96 : 120; tupStroke('M132 108 Q150 ' + cv + ' 168 108', c.face, 3);
    g.strokeStyle = c.face; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath();
    [.15, .32, .5, .68, .85].forEach(t => { const x = 132 + 36 * t, y = 108 * (1 - t) * (1 - t) + 2 * t * (1 - t) * cv + 108 * t * t; g.moveTo(x, y - 4.5); g.lineTo(x, y + 4.5); });
    g.stroke(); g.lineCap = 'butt';
  }
  /* the hat */
  g.save(); if (o.hatLow) { g.translate(150, 54); g.rotate(tupR(18)); g.translate(-150 + 10, -54 + 14); }
  tupEll(150, 54, 66, 13, c.hat2);
  if (o.hatLow) tupFill('M96 56 L104 64 L112 58 Z', '#000');
  tupFill('M118 52 Q120 22 140 14 Q156 6 170 12 L176 16 Q184 30 182 52 Z', c.hat);
  tupFill('M170 12 Q186 6 192 16 Q184 18 176 16 Z', c.hat);
  g.fillStyle = c.band; g.fillRect(119, 40, 63, 9);
  g.save(); g.translate(141, 26); g.rotate(tupR(-8)); g.fillStyle = c.patch; g.fillRect(-7, -6.5, 14, 13); g.restore();
  if (o.flower) { tupEll(176, 40, 5, 5, '#ffd23f'); tupEll(176, 40, 2, 2, '#e05a4a'); }
  tupStroke('M86 55 L74 58 M88 60 L78 66 M214 55 L226 58 M212 60 L222 66 M110 64 L106 72 M190 64 L194 72', TUP_STRAW, 2.5);
  g.restore();
}
/* one knife leg (design coords; x = left edge of its handle), swung by ang degrees around the top of the handle */
function tupLeg(c, x, ang) {
  g.save(); g.translate(x + 9, 240); g.rotate(tupR(ang)); g.translate(-x - 9, -240);
  tupFill(`M${x + 5} 264 L${x - 1} 270 L${x + 3} 300 L${x + 13} 346 L${x + 19} 300 L${x + 17} 270 Z`, c.ut);
  tupFill(`M${x + 13} 346 L${x + 19} 300 L${x + 17} 270 L${x + 11} 270 Z`, c.ut2);
  tupStroke(`M${x + 3} 278 L${x + 7} 318`, c.hl, 2);
  tupRR(x, 238, 18, 34, 4, c.kh); tupEll(x + 9, 248, 2, 2, c.hl); tupEll(x + 9, 260, 2, 2, c.hl);
  g.restore();
}
/* the left fork arm (design coords); the right one is the same, mirrored. o.droop: low HP (torn loose, one bent tine), o.flare 0..1 */
function tupArm(c, droop, flare) {
  g.save(); if (droop) { g.translate(66, 180); g.rotate(tupR(-38)); g.translate(-66, -180); }
  tupFill('M66 174 L14 175 Q6 175 2 177 L-6 176 Q-14 172 -22 172 L-22 188 Q-14 188 -6 184 L2 183 Q6 185 14 185 L66 186 Z', c.ut);
  tupStroke('M66 175 L14 176 Q6 176 2 178', c.hl, 2.5);
  const fl = flare || 0;
  [[171.5, 3.5, -1.5], [176.5, 3, -.5], [181, 3, .5], [185.5, 3.5, 1.5]].forEach(([y, h, k], i) => {
    if (droop && i == 1) { tupStroke(`M-20 ${y + 1.5} L-34 ${y + 1.5} L-46 ${y - 10}`, c.ut, 3.2); return; }
    g.save(); g.translate(-20, y + h / 2); g.rotate(tupR(k * 7 * fl)); tupRR(-38, -h / 2, 38, h, h / 2, c.ut); g.restore();
  });
  g.restore();
  if (droop) { tupStroke('M24 162 L30 178 M30 162 L40 184', TUP_ROPE, 3); tupStroke('M36 182 Q30 200 38 214', TUP_ROPE, 3); }
  else tupStroke('M20 160 L26 190 M28 160 L34 190 M14 172 L42 168', TUP_ROPE, 3);
}
const TUP_SHIRT = 'M110 152 L190 152 L240 162 L240 192 L192 188 L196 248 L184 242 L172 252 L160 243 L148 253 L136 243 L124 252 L112 242 L104 248 L108 188 L60 192 L60 162 Z';
/* the whole scarecrow on his post. o: { c, pure, hurt, low (low look), sway deg, legs [l,r] deg, tilt deg, dx, gone, noLegs, flare, card } */
function tupFig(o) {
  const c = o.c, t = performance.now() / 1000;
  g.fillStyle = TUP_WOOD; g.fillRect(142, 40, 16, 344); g.fillStyle = TUP_WOOD2; g.fillRect(142, 40, 5, 344);   /* the post */
  g.fillStyle = TUP_WOOD; g.fillRect(-40, 164, 380, 14); g.fillStyle = TUP_WOOD2; g.fillRect(-40, 164, 380, 4);   /* the crossbar */
  if (o.gone) {   /* he's off his post: only the ropes dangle */
    const sw = SET.reduceFlash ? 0 : Math.sin(t * 1.4) * 3;
    tupStroke(`M24 172 Q${22 + sw} 190 ${26 + sw} 206 M276 172 Q${278 - sw} 190 ${274 - sw} 206`, TUP_ROPE, 3);
    return;
  }
  g.save(); g.translate(o.dx || 0, 0); g.translate(150, 171); g.rotate(tupR(o.sway || 0)); g.translate(-150, -171);
  if (!o.noLegs) { tupLeg(c, 121, o.legs[0]); tupLeg(c, 161, o.legs[1]); }
  tupArm(c, 0, o.flare);
  g.save(); g.translate(300, 0); g.scale(-1, 1); tupArm(c, o.low, o.flare); g.restore();
  tupFill(TUP_SHIRT, c.sh);
  g.save(); g.clip(tupP(TUP_SHIRT)); g.globalAlpha *= .85;
  tupStroke('M84 160 L84 192 M216 160 L216 192 M130 154 L130 248 M170 154 L170 248 M60 177 L240 177 M106 210 L194 210', c.shl, 3); g.restore();
  g.fillStyle = c.patch; g.fillRect(174, 198, 18, 16);
  g.setLineDash([3, 2]); g.strokeStyle = c.band; g.lineWidth = 1.5; g.strokeRect(174, 198, 18, 16); g.setLineDash([]);
  g.fillStyle = TUP_ROPE; g.fillRect(106, 224, 90, 7); tupStroke('M150 231 L144 244 M152 231 L158 243', TUP_ROPE, 3);
  if (o.low) tupFill('M112 190 L122 204 L114 214 Z M200 166 L210 176 L204 184 Z', '#000');   /* holes */
  tupStroke('M60 167 L50 161 M60 177 L48 178 M60 187 L50 194 M240 167 L250 161 M240 177 L252 178 M240 187 L250 194 M114 248 L110 260 M138 248 L138 261 M162 248 L164 261 M188 248 L192 260 M136 152 L130 143 M164 152 L170 143', TUP_STRAW, 2.5);
  if (o.low && !SET.reduceFlash) {   /* straw falling out of the hem */
    g.strokeStyle = TUP_STRAW; g.lineWidth = 2.5; g.lineCap = 'round';
    for (let q = 0; q < 5; q++) { const u = (t * .45 + q / 5) % 1, x = 112 + q * 19 + Math.sin(t * 2 + q) * 6, y = 250 + u * 120, a = t * 2 + q;
      g.globalAlpha = 1 - u; g.beginPath(); g.moveTo(x - Math.cos(a) * 5, y - Math.sin(a) * 5); g.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5); g.stroke(); }
    g.globalAlpha = 1; g.lineCap = 'butt';
  }
  tupRR(146, 128, 9, 28, 3, c.ut);   /* the neck (spoon handle) */
  g.save(); g.translate(150, 130); g.rotate(tupR(o.tilt)); g.translate(-150, -130);
  tupHead({ c, eyes: o.pure ? 'happy' : o.hurt ? 'x' : o.low ? 'low' : 'open', frown: o.low, crack: o.hurt || o.low, dent: o.low, flower: o.pure, hatLow: o.low });
  g.restore();
  g.restore();
  if (o.pure) {   /* the crow on the crossbar: finally some company */
    const hop = SET.reduceFlash ? 0 : Math.max(0, Math.sin(t * 1.3)) > .97 ? -3 : 0;
    g.save(); g.translate(292, 118 + hop);
    tupFill('M0 34 Q10 22 22 28 L30 26 L24 32 Q20 40 8 40 Z', '#2c2c2a'); tupEll(20, 29, 1.6, 1.6, '#fff');
    tupStroke('M24 30 L30 31', '#d9a03a', 2); tupStroke('M6 40 L4 46 M12 40 L12 46', '#d9a03a', 1.5);
    g.restore();
  }
}
/* battle: the bottom of the post sits just above the board. Cards draw smaller (drawBoss scales them again). */
const TUP_SC = .36, TUP_CARD = .5;   /* .36: his hat stays clear of the HP bar */
/* this turn's marker (attacks): gone = off his post (Peekaboo, Don't move), noLegs = his knives are busy (Knife scissors) */
const tupMark = () => S == 'dodge' && bi == TUP_BI ? hz.find(h => h.t == 'tum') : null;
function drawTupperscare(pure, hurt, low, card) {
  const t = performance.now() / 1000, RF = SET.reduceFlash, lw = low && !hurt && !pure, m = card ? null : tupMark();
  /* idle: a creaky sway, the knives swing, the head turns toward you; every ~5.5 s a jump-scare twitch */
  const still = RF, tw = !still && !pure && !hurt && !card ? Math.max(0, 1 - ((t % 5.5) / .3)) : 0, twk = tw > 0 ? Math.sin(tw * Math.PI) : 0;
  const p0 = players && players.find(p => !p.down && !p.gone), look = !card && S == 'dodge' && p0 ? Math.max(-1, Math.min(1, (p0.x - W / 2) / 250)) : Math.sin(t * .4) * .5;
  const sway = still ? 0 : pure ? Math.sin(t * .9) * 1.2 : Math.sin(t * 1.1) * (lw ? 3 : 1.8) + (hurt ? -3 : 0);
  const legs = still ? [0, 6] : [Math.sin(t * 1.7) * 5 + (hurt ? -10 : 0) - twk * 12, 6 + Math.sin(t * 1.7 + 1) * 6 + (hurt ? 12 : 0) + (lw ? 14 : 0) + twk * 12];
  let tilt = hurt ? 8 : lw ? -24 : pure ? 0 : -10 + look * 8 + twk * 22;
  /* ACT animations: Act Scared = happy tine wiggles and little bounces; Stare Back = his head straightens and everything goes still;
     Pull a Straw = a straw flies off his left sleeve and he twitches */
  const ease = u => u < 0 ? 0 : Math.min(1, u / .15) * Math.min(1, (1 - u) / .15), uS = card ? -1 : actAnU('tscare'), uT = card ? -1 : actAnU('tstare'), uW = card ? -1 : actAnU('tstraw');
  const eS = ease(uS), eT = ease(uT), eW = ease(uW);
  let flare = twk, sw = sway, lg = legs, bob = 0, jx = 0;
  if (eS) { flare = Math.max(flare, eS * (.5 + .5 * Math.sin(t * 22))); bob = RF ? 0 : -Math.abs(Math.sin(uS * Math.PI * 4)) * 10 * eS; lg = [legs[0] - 10 * eS * Math.sin(t * 18), legs[1] + 10 * eS * Math.sin(t * 18)]; }
  if (eT) { tilt = tilt * (1 - eT); sw = sway * (1 - eT); lg = [legs[0] * (1 - eT), legs[1] * (1 - eT)]; }
  if (eW && !RF) { jx = Math.sin(t * 55) * 4 * eW; tilt += 14 * eW; }
  g.save();
  if (card) { g.scale(TUP_CARD, TUP_CARD); g.translate(-150, -200); }
  else { g.translate(0, 93); g.scale(TUP_SC, TUP_SC); g.translate(-150, -384); }
  if (twk) g.translate((Math.random() - .5) * 4 * twk, -6 * twk);
  g.translate(jx, bob);
  tupFig({ c: pure ? TUP_PURE : TUP_PK, pure, hurt: hurt && !pure, low: lw, sway: sw, legs: lg, tilt, dx: hurt ? 12 : 0, gone: m && m.gone, noLegs: m && m.noLegs, flare });
  if (uW >= .1 && uW < .8 && !RF) {   /* the straw flying off */
    const f = (uW - .1) / .7; g.save(); g.globalAlpha = 1 - f; g.translate(50 - f * 140, 175 - Math.sin(f * Math.PI) * 70 + f * f * 120); g.rotate(f * 9);
    g.strokeStyle = TUP_STRAW; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 0); g.stroke(); g.lineCap = 'butt'; g.restore(); }
  g.restore();
}

/* ---------- the attacks ---------- */
const TUP_TL = 28;
const TUP = {
  pk: { n: 5, every: 5, glint: 1, rise: .25, fire: 1.5, duck: 2.25, gone: 2.75, sc: .6, tine: 280, spread: [-19, -8, 0, 10], jit: 1.5 },   // Peekaboo (beats from the glint; tines px/s). One tine flies right at you (0), the fan is lopsided and wobbles +-jit degrees, so standing still gets you hit
  dm: { watch: 4, blink: 2, blinkLow: 1.5, mv: 1.8, mvLow: 1.35, gap: 120, gapLow: 100, step: [60, 110], stepLow: [60, 100], lanes: 8, nudge: 8, fs: .9 },   // Don't move. Eased 2026-12-08 (user: forks moved too far / fast): the gap starts in the middle, moves 60-110 px (was 80-170), and slides over most of the blink (mv 1.4 -> 1.8 beats)
  ks: { warn: 2, hold: .5, out: .5, open: 26, hit: 9 },   // Knife scissors
};
/* the marker: lives the whole turn (draws the darkness over his empty post in Peekaboo) */
HZX.tum = {
  u(h, age) { if (age >= h.dur) h.dead = 1; },
  h() {},
  d() {},
  pre(h) { if (!h.dark) return; const a = bt - h.b, f = Math.min(1, a / .75, (h.dur - a) / .75); if (f <= 0) return;
    g.fillStyle = 'rgba(0,0,0,' + (.62 * f) + ')'; g.fillRect(0, 0, W, BY - 2); },
};

/* ---------- 0 Peekaboo ---------- */
/* where the head is at age a: 0 = hidden behind the edge, 1 = fully popped in */
function tpkOut(a) { const P = TUP.pk; if (a < P.glint) return 0; if (a < P.glint + P.rise) return tupEase((a - P.glint) / P.rise); if (a < P.duck) return 1; return Math.max(0, 1 - (a - P.duck) / (P.gone - P.duck)); }
/* head centre and fork tip on screen; the fork pokes in beside the head */
function tpkGeo(h, out) {
  const n = h.n, perp = [-n[1], n[0]], vert = n[1] != 0, hide = vert ? 58 : 34, show = vert ? 16 : 12, d = -hide + (hide + show) * out;
  const hx = h.x + n[0] * d, hy = h.y + n[1] * d, fb = [hx + perp[0] * 42 * h.fs, hy + perp[1] * 42 * h.fs], reach = -14 + 64 * out;
  return { hx, hy, fx: fb[0] + n[0] * reach, fy: fb[1] + n[1] * reach, ang: Math.atan2(n[1], n[0]) };
}
HZX.tpp = {
  u(h, age) { age *= h.sp || 1; const P = TUP.pk;
    if (!h.s0) { h.s0 = 1; tone(2600, T0(), .08, 'triangle', .06); tone(3500, T0() + .05, .1, 'sine', .04); }   /* clink */
    if (h.fake && age >= .6 && !h.s3) { h.s3 = 1; tone(1900, T0(), .05, 'sine', .03); }
    if (age >= P.glint && !h.s1) { h.s1 = 1; noise(T0(), .12, .2, 1400); tone(160, T0(), .15, 'square', .1, 320); }   /* pop! */
    if (age >= P.fire && !h.s2) { h.s2 = 1; noise(T0(), .18, .15, 3200); tone(1200, T0(), .15, 'sawtooth', .05, 400);
      const G = tpkGeo(h, 1), al = players.filter(p => !p.down && !p.gone);
      let aim = G.ang; if (al.length) { const tg = al.reduce((a, p) => Math.hypot(p.x - G.fx, p.y - G.fy) < Math.hypot(a.x - G.fx, a.y - G.fy) ? p : a);
        let d = Math.atan2(tg.y - G.fy, tg.x - G.fx) - G.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); aim = G.ang + Math.max(-tupR(55), Math.min(tupR(55), d)); }
      const jit = tupR((Math.random() * 2 - 1) * P.jit), mir = Math.random() < .5 ? 1 : -1;
      P.spread.forEach(s => { const a = aim + jit + tupR(s * mir); hz.push({ t: 'tpt', b: bt, x: G.fx, y: G.fy, vx: Math.cos(a) * P.tine * h.sp, vy: Math.sin(a) * P.tine * h.sp, o: h.o }); });
    }
    if (age >= P.gone) h.dead = 1; },
  h(h, p) { const o = tpkOut(tA(h)); if (o < .4) return; const G = tpkGeo(h, o), k = TUP.pk.sc;
    if (((p.x - G.hx) / (36 * k + 6)) ** 2 + ((p.y - G.hy - 6 * k) / (44 * k + 6)) ** 2 < 1) hurt(p); },
  d(h) { const a = tA(h), P = TUP.pk, C = tupAC(), RF = SET.reduceFlash;
    if (a < P.glint) {   /* the glint (at the fake spot, if it's a fake-out) */
      const gx = h.fake ? h.gx : h.x, gy = h.fake ? h.gy : h.y, f = a / P.glint, s = 6 + 8 * Math.sin(f * Math.PI);
      g.save(); g.translate(gx, gy); g.rotate(RF ? 0 : f * 2); g.globalAlpha = RF ? .9 : .5 + .5 * Math.abs(Math.sin(f * Math.PI * 3)); g.fillStyle = PINK;
      g.beginPath(); g.moveTo(0, -s * 1.6); g.lineTo(s * .35, 0); g.lineTo(0, s * 1.6); g.lineTo(-s * .35, 0); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(-s * 1.6, 0); g.lineTo(0, s * .35); g.lineTo(s * 1.6, 0); g.lineTo(0, -s * .35); g.closePath(); g.fill(); g.restore();
      if (h.fake && a >= .6) { g.save(); g.globalAlpha = .7 * (1 - (a - .6) / .4); g.strokeStyle = PINK; g.lineWidth = 2; g.beginPath(); g.arc(h.x, h.y, 10 + 14 * (a - .6) / .4, 0, 7); g.stroke(); g.restore(); }   /* the real spot shimmers */
      return; }
    const o = tpkOut(a); if (o <= 0) return; const G = tpkGeo(h, o), k = P.sc;
    g.save(); g.beginPath(); g.rect(BX + 2, BY + 2, BW - 4, BH - 4); g.clip();
    tupForkS(G.fx, G.fy, G.ang, 70, h.fs, C, a >= P.fire);
    g.translate(G.hx, G.hy); g.scale(k, k); g.translate(-150, -92); tupHead({ c: C, eyes: 'open' });
    g.restore(); },
};
/* a fork on screen: its tine tips at (x,y), pointing along ang; handle len px behind. bare: the tines have been fired */
function tupForkS(x, y, ang, len, s, C, bare) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s); g.translate(-30, 0);
  g.fillStyle = C.ut; g.fillRect(-len - 14, -4, len, 8);
  g.beginPath(); g.moveTo(-14, -4); g.lineTo(-4, -8); g.lineTo(6, -8); g.lineTo(6, 8); g.lineTo(-4, 8); g.lineTo(-14, 4); g.closePath(); g.fill();
  g.fillStyle = C.hl; g.fillRect(-len - 12, -3.5, len - 4, 2);
  if (!bare) { g.fillStyle = C.ut; [-8, -3.5, 1, 5.5].forEach(ty => g.fillRect(6, ty, 24, 2.6)); }
  g.restore();
}
/* the fired tines: thin needles */
HZX.tpt = {
  u(h, age, dt) { h.x += h.vx * dt; h.y += h.vy * dt; if (h.x < BX - 30 || h.x > BX + BW + 30 || h.y < BY - 30 || h.y > BY + BH + 30) h.dead = 1; },
  h(h, p) { const l = Math.hypot(h.vx, h.vy) || 1; if (segDist(p.x, p.y, { x1: h.x, y1: h.y, x2: h.x - h.vx / l * 20, y2: h.y - h.vy / l * 20 }) < 7) hurt(p); },
  d(h) { const l = Math.hypot(h.vx, h.vy) || 1, ux = h.vx / l, uy = h.vy / l; g.save(); g.beginPath(); g.rect(BX + 2, BY + 2, BW - 4, BH - 4); g.clip();
    g.strokeStyle = tupAC().ut; g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(h.x - ux * 20, h.y - uy * 20); g.lineTo(h.x, h.y); g.stroke(); g.lineCap = 'butt'; g.restore(); },
};

/* ---------- 1 Don't move ---------- */
function tdmPhase(h, a) { for (const P of h.ph) if (a < P.e) return P; return null; }
/* the gap's edges right now */
function tdmGap(h, a) {
  const P = tdmPhase(h, a); if (!P) return [BX - 60, BX + BW + 60];
  const w = h.w / 2, L0 = BX - 60, R0 = BX + BW + 60;
  if (P.k == 'in') { const u = tupEase((a - P.s) / 1.6); return [L0 + (P.to - w - L0) * u, R0 + (P.to + w - R0) * u]; }
  if (P.k == 'out') { const u = tupEase((a - P.s) / 1.2); return [P.c - w + (L0 - P.c + w) * u, P.c + w + (R0 - P.c - w) * u]; }
  if (P.k == 'blink') {   /* the wall you move toward opens first (fast), then the one behind you follows (steady, slower than you walk), so rushing or waiting are both safe */
    const s = (a - P.s) / h.mv, lead = tupEase(s / .35), trail = Math.max(0, Math.min(1, (s - .3) / .7)), d = P.to - P.from;
    const L0 = P.from - w, R0 = P.from + w;
    return d >= 0 ? [L0 + d * trail, R0 + d * lead] : [L0 + d * lead, R0 + d * trail]; }
  return [P.c - w, P.c + w];
}
/* the eyes: open while watching; shut while blinking, flickering half-open in the last beat (the warning) */
function tdmEyes(h, a) {
  const P = tdmPhase(h, a); if (!P || P.k == 'in' || P.k == 'out') return 'shut'; if (P.k == 'watch') return 'open';
  const left = P.e - a, warn = Math.min(1, (P.e - P.s) * .5); if (left > warn) return 'shut';
  return SET.reduceFlash ? 'half' : Math.floor(left * 8) % 2 ? 'half' : 'shut';
}
HZX.tdm = {
  u(h, age) { age *= h.sp || 1; const P = tdmPhase(h, age);
    if (!P) { h.dead = 1; return; }
    if (P !== h.cur) { h.cur = P; h.an = [];
      if (P.k == 'watch') { tone(120, T0(), .35, 'sawtooth', .07, 70); noise(T0(), .2, .06, 500); }   /* eyes snap open: a low creak */
      else if (P.k == 'blink' || P.k == 'out') { tone(900, T0(), .04, 'square', .04); noise(T0() + .05, .5, .08, 2200); }   /* blink, then the forks scrape */
      else if (P.k == 'in') noise(T0(), .7, .1, 2200); }
    if (P.k == 'blink' && !P.wn && P.e - age <= Math.min(1, (P.e - P.s) * .5)) { P.wn = 1; noise(T0(), .45, .1, 260); tone(95, T0(), .45, 'sawtooth', .05, 140); } },   /* warning creak */
  h(h, p) { const a = tA(h), [L, R] = tdmGap(h, a);
    if (p.x - 6 < L || p.x + 6 > R) { hurt(p); }
    const P = tdmPhase(h, a); if (!P || P.k != 'watch') return;
    const i = players.indexOf(p), an = h.an[i];
    if (!an) { h.an[i] = [p.x, p.y]; return; }
    if (Math.hypot(p.x - an[0], p.y - an[1]) > TUP.dm.nudge) { hurt(p); h.an[i] = [p.x, p.y]; } },   /* moved while he's watching */
  d(h) { const a = tA(h), C = tupAC(), [L, R] = tdmGap(h, a), D = TUP.dm, s = D.fs;
    g.save(); g.beginPath(); g.rect(BX + 2, BY + 2, BW - 4, BH - 4); g.clip();
    for (let i = 0; i < D.lanes; i++) { const y = BY + 15 + i * 30;
      const ll = L - 30 * s - (BX - 20); if (ll > 4) tupForkS(L, y, 0, ll / s, s, C);
      const rl = BX + BW + 20 - (R + 30 * s); if (rl > 4) tupForkS(R, y, Math.PI, rl / s, s, C); }
    g.restore();
    const e = tdmEyes(h, a), P = tdmPhase(h, a), pk = P && P.k == 'in' ? tupEase((a - P.s) / 1) : P && P.k == 'out' ? 1 - tupEase((a - P.s) / 1) : P ? 1 : 0;
    if (pk <= 0) return;
    if (e == 'open') players.forEach(p => { if (p.down || p.gone) return; g.save(); g.globalAlpha = .7; g.strokeStyle = PINK; g.lineWidth = 1.5; g.setLineDash([3, 3]); g.beginPath(); g.arc(p.x, p.y, 16, 0, 7); g.stroke(); g.restore(); });   /* you're being watched */
    g.save(); g.translate(W / 2, BY + 12 - (1 - pk) * 70); g.scale(.62, .62); g.translate(-150, -92);
    if (e == 'open' && !SET.reduceFlash) { g.globalAlpha = .25 + .1 * Math.sin(performance.now() / 120); tupEll(138, 88, 12, 14, PINK); tupEll(162, 88, 12, 14, PINK); g.globalAlpha = 1; }
    tupHead({ c: C, eyes: e }); g.restore(); },
};

/* ---------- 2 Knife scissors ---------- */
/* a blade's line through the crossing point at angle an, cut to the box: [x1,y1,x2,y2] */
function tksSeg(cx, cy, an) {
  const ux = Math.cos(an), uy = Math.sin(an), ts = [];
  if (Math.abs(ux) > 1e-6) ts.push((BX - cx) / ux, (BX + BW - cx) / ux);
  if (Math.abs(uy) > 1e-6) ts.push((BY - cy) / uy, (BY + BH - cy) / uy);
  const neg = Math.max(...ts.filter(t => t < 0)), pos = Math.min(...ts.filter(t => t > 0));
  return [cx + ux * neg, cy + uy * neg, cx + ux * pos, cy + uy * pos];
}
/* both blades' angles at age a (they swing shut at the snap) */
function tksAng(h, a) { const K = TUP.ks, o = tupR(K.open), u = a >= K.warn ? 1 : a >= K.warn - .1 ? (a - K.warn + .1) / .1 : 0; return [h.a1 - o * (1 - u), h.a2 + o * (1 - u)]; }
HZX.tks = {
  u(h, age) { age *= h.sp || 1; const K = TUP.ks;
    if (!h.s0) { h.s0 = 1; noise(T0(), .15, .05, 3500); }
    if (age >= K.warn - .8 && !h.s1) { h.s1 = 1; tone(1800, T0(), .25, 'triangle', .04, 2600); }   /* shing: the knives come in */
    if (age >= K.warn && !h.s2) { h.s2 = 1; shake = Math.max(shake, 5); noise(T0(), .12, .3, 4200); tone(900, T0(), .08, 'square', .1, 500); }   /* SNIP */
    if (age >= K.warn + K.hold && !h.s3) { h.s3 = 1; noise(T0(), .3, .1, 1500); }   /* scrape out */
    if (age >= K.warn + K.hold + K.out) h.dead = 1; },
  h(h, p) { const a = tA(h), K = TUP.ks; if (a < K.warn || a >= K.warn + K.hold) return;
    for (const an of [h.a1, h.a2]) { const [x1, y1, x2, y2] = tksSeg(h.cx, h.cy, an); if (segDist(p.x, p.y, { x1, y1, x2, y2 }) < K.hit) { hurt(p); return; } } },
  d(h) { const a = tA(h), K = TUP.ks, C = tupAC(), RF = SET.reduceFlash;
    if (a < K.warn) {   /* the dashed X: where the blades will snap */
      g.save(); g.beginPath(); g.rect(BX + 2, BY + 2, BW - 4, BH - 4); g.clip();
      g.globalAlpha = RF ? .7 : .45 + .35 * Math.abs(Math.sin(a * Math.PI * 2)); g.strokeStyle = PINK; g.lineWidth = 2; g.setLineDash([8, 6]);
      [h.a1, h.a2].forEach(an => { const [x1, y1, x2, y2] = tksSeg(h.cx, h.cy, an); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); });
      g.setLineDash([]); g.restore(); }
    if (a < K.warn - .8) return;
    const [b1, b2] = tksAng(h, a), out = a > K.warn + K.hold ? (a - K.warn - K.hold) / K.out : 0;
    g.save(); g.globalAlpha = a < K.warn ? Math.min(1, (a - K.warn + .8) / .4) : 1 - out;
    [[b1, h.f1], [b2, h.f2]].forEach(([an, flip]) => {   /* each knife: handle outside the box at one end, tip at the other */
      const [x1, y1, x2, y2] = tksSeg(h.cx, h.cy, an), A = flip ? [x2, y2] : [x1, y1], B = flip ? [x1, y1] : [x2, y2], ang = Math.atan2(B[1] - A[1], B[0] - A[0]), L = Math.hypot(B[0] - A[0], B[1] - A[1]), back = out * 300;
      g.save(); g.translate(A[0] - Math.cos(ang) * back, A[1] - Math.sin(ang) * back); g.rotate(ang);
      tupRR(-44, -6, 40, 12, 4, C.kh); tupEll(-34, 0, 2, 2, C.hl); tupEll(-14, 0, 2, 2, C.hl);
      g.fillStyle = C.ut; g.beginPath(); g.moveTo(-4, -6); g.lineTo(L - 14, -5); g.lineTo(L + 6, 0); g.lineTo(L - 14, 4); g.lineTo(-4, 6); g.closePath(); g.fill();
      g.fillStyle = C.ut2; g.beginPath(); g.moveTo(-4, 2); g.lineTo(L - 14, 2); g.lineTo(L + 6, 0); g.lineTo(L - 14, 4); g.lineTo(-4, 6); g.closePath(); g.fill();
      g.strokeStyle = C.hl; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -3.5); g.lineTo(L - 20, -3); g.stroke();
      g.restore(); });
    if (a >= K.warn && a < K.warn + K.hold) { tupEll(h.cx, h.cy, 6, 6, C.hl); tupEll(h.cx, h.cy, 3, 3, C.kh);   /* the pivot */
      if (!RF && a < K.warn + .15) { g.globalAlpha = 1 - (a - K.warn) / .15; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(h.cx, h.cy, 14 + 60 * (a - K.warn), 0, 7); g.stroke(); } }
    g.restore(); },
};

/* ---------- picking this turn's attack ---------- */
let tupLast = -1, tupSlow = 0, tupFast = 0, tupDefDrop = 0;   /* per fight: Stare Back / Pull a Straw (next attack only), and Pull a Straw's DEF drop */
function tupGen(e, r) {
  const opts = [0, 1, 2].filter(k => k !== tupLast), k = opts[Math.floor(r() * opts.length)], low = lowHp(), sp = 1;
  tupLast = k;
  const spd = tupSlow && !tupFast ? .75 : tupFast && !tupSlow ? 1.25 : 1; tupSlow = 0; tupFast = 0;   /* both at once cancel out */
  tupGenK(e, r, k, low, sp);
  /* a slower / faster turn: the attack runs at spd (every timing in its own beats, see tA), and the turn is stretched to fit */
  e.forEach(q => { q.b /= spd; q.sp = spd; if (q.dur != null) q.dur /= spd; });
  BOSSES[TUP_BI].tl = Math.ceil(TUP_TL / spd);
}
function tupGenK(e, r, k, low, sp) {
  if (k == 0) {   /* Peekaboo */
    const P = TUP.pk; e.push({ b: 0, t: 'tum', dur: TUP_TL - 3, gone: 1, dark: 1 });
    const fakeAt = low ? Math.floor(r() * P.n) : -1; let last = '';
    for (let j = 0; j < P.n; j++) {
      let sd; do sd = 'lrtb'[Math.floor(r() * 4)]; while (sd == last); last = sd;
      const spot = s => s == 'l' ? [BX, BY + 50 + r() * (BH - 100), [1, 0]] : s == 'r' ? [BX + BW, BY + 50 + r() * (BH - 100), [-1, 0]]
        : s == 't' ? [BX + 80 + r() * (BW - 160), BY, [0, 1]] : [BX + 80 + r() * (BW - 160), BY + BH, [0, -1]];
      const [x, y, n] = spot(sd), ev = { b: 2 + j * P.every, t: 'tpp', x, y, n, sp, fs: .9 };
      if (j == fakeAt) { const o = { l: 'r', r: 'l', t: 'b', b: 't' }[sd], [gx, gy] = spot(o); ev.fake = 1; ev.gx = gx; ev.gy = gy; }
      e.push(ev);
    }
  } else if (k == 1) {   /* Don't move */
    const D = TUP.dm, w = low ? D.gapLow : D.gap, bl = low ? D.blinkLow : D.blink, mv = low ? D.mvLow : D.mv, st = low ? D.stepLow : D.step, lo = BX + 90, hi = BX + BW - 90;
    const C = [BX + BW / 2];   /* starts in the middle, where you are (user 2026-12-08) */
    for (let j = 1; j < 4; j++) { const d = st[0] + r() * (st[1] - st[0]), p = C[j - 1]; let s = r() < .5 ? -1 : 1; if (p + s * d < lo || p + s * d > hi) s = -s; C.push(Math.max(lo, Math.min(hi, p + s * d))); }
    const ph = [{ k: 'in', s: 0, e: 2, to: C[0] }]; let t = 2;
    for (let j = 0; j < 4; j++) { ph.push({ k: 'watch', s: t, e: t + D.watch, c: C[j] }); t += D.watch;
      if (j < 3) { ph.push({ k: 'blink', s: t, e: t + bl, from: C[j], to: C[j + 1] }); t += bl; } }
    ph.push({ k: 'out', s: t, e: t + 1.5, c: C[3] });
    e.push({ b: 0, t: 'tum', dur: t + 1.5, gone: 1 }, { b: 0, t: 'tdm', ph, w, mv });
  } else {   /* Knife scissors */
    e.push({ b: 0, t: 'tum', dur: TUP_TL - 2, noLegs: 1 });
    let s = 4, dbl = 0, px = null;
    while (s <= TUP_TL - 3) {
      let cx, n = 0; do { cx = BX + 120 + r() * (BW - 240); n++; } while (px != null && Math.abs(cx - px) < 120 && n < 30); px = cx;
      const cy = BY + 60 + r() * (BH - 120), a1 = tupR(-60 + r() * 45), diff = tupR(55 + r() * 50), m = r() < .5 ? 1 : -1;
      e.push({ b: s - TUP.ks.warn, t: 'tks', cx, cy, a1: m * a1, a2: m * (a1 + diff), f1: r() < .5, f2: r() < .5 });
      let gap; if (low && s >= TUP_TL / 2) gap = 2; else if (dbl) { gap = 4; dbl = 0; } else if (r() < .3) { gap = 2; dbl = 1; } else gap = 4;
      s += gap;
    }
  }
}

/* ---------- the boss ---------- */
BOSSES.push({ n: 'TUPPERSCARE', d: 'NORMAL', dc: '#ff0', hp: 170, bpm: 120, mp3: 'tupperscare', off: .8163, introBeats: 0, loopBeats: 160, lead: .9,   /* lead .9: the music starts from the file's first sound (.043 s); with the old .2 s the first .62 s were skipped (user 2026-12-12) */ song: 'A Rose in a Field (C418 Remix)', artist: 'Big Giant Circles',
  dmg: 10, warn: 2, bn: 10, rs: 200, rn: 8, act: 35, story: 1, tl: TUP_TL,   /* stats approved 2026-12-08: NORMAL, HP 170, ATK 10, DEF 9 (DEF lives on his village foe entry, Part 5) */
  intro: '* Tupperscare hangs from his post.\n* ...Did he just move?',
  fl: ["* Tupperscare's head slowly turns toward you.", '* Tupperscare is completely still.', '* Tupperscare scrapes his knives together.'],   /* approved 2026-12-08 */
  get chk() { return '* TUPPERSCARE - 10 ATK ' + Math.max(0, 9 - tupDefDrop) + ' DEF\n* DIFFICULTY: NORMAL\n* Never speaks. Wants you to flinch.'; },   /* shortened from "Never says a word. Just wants you to flinch." (that wrapped to a 4th line) */   /* DEF follows Pull a Straw */
  atkGen: tupGen, draw: drawTupperscare, onStart() { tupLast = -1; tupSlow = 0; tupFast = 0; tupDefDrop = 0; this.defDrop = 0; this.tl = TUP_TL; } });
const TUP_BI = BOSSES.length - 1;
/* ACTs (approved 2026-12-08): Act Scared (+35, he finally got one), Stare Back (+25, his next attack is slower),
   Pull a Straw (0: his DEF -2 for the rest of the fight, once; his next attack is faster) */
ACTS[TUP_BI] = [
  { n: 'Act Scared', m: 35, an: 'tscare', t: "* You gasp and jump back!\n* Tupperscare's tines wiggle. He finally got one!" },
  { n: 'Stare Back', m: 25, an: 'tstare', fx: 'tstare', t: '* You stare right back at Tupperscare.\n* Neither of you blinks.', t2: "* Tupperscare's next attack will be slower." },
  { n: 'Pull a Straw', m: 0, an: 'tstraw', anx: 1, fx: 'tstraw', t: '* You yank a straw out of his sleeve!\n* Tupperscare twitches, offended.', t2: '* His DEFENSE dropped!\n* But his next attack will be faster...' },
];
ACTFX.tstare = () => { tupSlow = 1; };
ACTFX.tstraw = o => { tupFast = 1;
  if (tupDefDrop) o.t2 = '* His next attack will be faster...';   /* the DEF drop only happens once a fight */
  else { tupDefDrop = 2; BOSSES[TUP_BI].defDrop = 2; } };   /* story.js foeDef reads defDrop */
ACTSFX.tscare = t => { [0, .12, .24].forEach((d, k) => tone(2200 + k * 400, t + .1 + d, .08, 'triangle', .06)); };   /* a happy clink-clink-clink */
ACTSFX.tstare = t => { tone(110, t + .1, .6, 'sawtooth', .05, 90); };   /* a long low creak */
ACTSFX.tstraw = t => { noise(t + .05, .18, .2, 3000); tone(700, t + .25, .1, 'square', .06, 1100); };   /* rip, then an offended twitch */
PUREC[TUP_BI] = '#4a7fc0';
/* Part 5 (approved 2026-12-08): Triangle Village's 2nd card, right after Tricepod. DEF 9, 42 BC, 115 EXP, 3 SR.
   (FOE_IDS / FOE_NAMES in story.js list him too, so saves keep his kills / spare.) */
VILLAGES[3].foes.splice(1, 0, { id: 'tupperscare', bi: TUP_BI, def: 9, bc: 42, exp: 115, sr: 3 });
LOWFL[TUP_BI] = ['* Straw is spilling out of Tupperscare.', "* Tupperscare's arm dangles from its rope.", "* Tupperscare's stitched grin has turned upside down."];
MERCYFL[TUP_BI] = "* Tupperscare isn't trying to scare you anymore.";

/* console test (any screen): tupTest() starts a plain (non-story) fight with 1 player; tupTest(0/1/2) forces that attack first */
function tupTest(k) {
  if (!AC) initAudio();
  bi = TUP_BI; mode = 1; startBattle();
  if (k != null) tupLast = -9, tupForce = k;
  return 'ok';
}
let tupForce = null;
{ const g0 = tupGen; BOSSES[TUP_BI].atkGen = (e, r) => { if (tupForce != null) { const k = tupForce; tupForce = null; tupLast = -1; let first = 1;
    const pick = () => { if (first) { first = 0; return (k + .5) / 3; } return r(); }; g0(e, pick); return; } g0(e, r); }; }
