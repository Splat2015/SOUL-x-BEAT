/* ==========================================================================
   SOUL x BEAT — WONDER WHALE (Triangle Village mini boss 4, he/him), 2026-12-21. Loaded after beaniebae.js
   (it reuses Tupperscare's drawing helpers tupFill / tupStroke / tupEll / tupR).
   Design (user's own idea, approved mock-ups 2026-12-21): a whale seen from the side, facing right, slimmer than round.
   Long hair tied back in a ponytail, a spiral narwhal-style horn on his forehead, sunglasses, a big toothy grin,
   a pointed whale fluke. He floats on a swoosh of water he summons (it never touches the floor): it sweeps in from
   behind and coils at the front, with sparkles. Corrupted: pink only. Spared (the "Surfer" colors): teal body,
   mint-white belly, sun-bleached blond hair, cream horn, aqua water, and a calm closed smile instead of the grin.
   Hurt: knocked back, his shades fly up off one squeezed-shut eye, clenched teeth, sweat drops, the swoosh splashes.
   Low HP: sagging nose-down, cracked shades slid down his snout over a tired half-closed eye, the horn's tip chipped
   off, stray hairs, a wobbly forced grin, the swoosh fading and dripping.
   Song (Part 2, user's pick 2026-12-21): "Move Your Body" by Sabrepulse (song-wonderwhale.js, music.js 'wonderwhale'),
   120 BPM, beat 0 = the first kick at .0201 s; the whole song is exactly 224 beats (56 bars) and loops.
   Test: wwTest() in the console starts a plain fight with him; wwTest(0/1/2) forces that attack first.
   ========================================================================== */

/* ---------- palettes ---------- */
const WW_PK = { b: '#ff2e88', d: '#b8005a', dd: '#7a1046', l: '#ff86bd', k: '#2a0a1a', h: '#b8005a', hs: '#7a1046', w: '#ff86bd', w2: '#ff2e88', st: '#ffd0e6', hn: '#ff86bd', drop: '#ffd0e6' };
const WW_PURE = { b: '#2aa79b', d: '#1c7a72', dd: '#135a54', l: '#e6f7ec', k: '#2a0a1a', h: '#f2c94c', hs: '#c99a2a', w: '#8ff0ff', w2: '#3fd0e0', st: '#fffbe0', hn: '#fff1c4', drop: '#dffaff', smile: 1 };

/* ---------- drawing (design coords: a 160 x 160 box, the same as the approved mock-ups) ---------- */
const wwAlpha = (a, f) => { const o = g.globalAlpha; g.globalAlpha = o * a; f(); g.globalAlpha = o; };
function wwStar(x, y, r, c) { const k = r * .28; tupFill(`M${x} ${y - r} L${x + k} ${y - k} L${x + r} ${y} L${x + k} ${y + k} L${x} ${y + r} L${x - k} ${y + k} L${x - r} ${y} L${x - k} ${y - k} Z`, c); }
/* the spiral horn from its base (x, y) to its tip; chip: the tip is broken off (low HP) */
function wwHorn(c, chip) {
  const x = 124, y = 56, tx = 142, ty = 18, w = 10, a = Math.atan2(ty - y, tx - x), nx = -Math.sin(a) * w / 2, ny = Math.cos(a) * w / 2;
  if (!chip) {
    tupFill(`M${x + nx} ${y + ny} L${tx} ${ty} L${x - nx} ${y - ny} Z`, c.hn);
    for (let i = 1; i < 5; i++) { const u = i / 5, px = x + (tx - x) * u, py = y + (ty - y) * u, k = 1 - u; tupStroke(`M${px + nx * k} ${py + ny * k} L${px - nx * k + (tx - x) * .06} ${py - ny * k + (ty - y) * .06}`, c.d, 1.6); }
    return;
  }
  const u = .62, px = x + (tx - x) * u, py = y + (ty - y) * u, k = 1 - u, dx = (tx - x) * .05, dy = (ty - y) * .05;
  tupFill(`M${x + nx} ${y + ny} L${px + nx * k} ${py + ny * k} L${px + nx * k * .3 + dx} ${py + ny * k * .3 + dy} L${px - nx * k * .2 - dx * .4} ${py - ny * k * .2 - dy * .4} L${px - nx * k + dx * .8} ${py - ny * k + dy * .8} L${x - nx} ${y - ny} Z`, c.hn);
  for (let i = 1; i < 3; i++) { const v = i / 5, qx = x + (tx - x) * v, qy = y + (ty - y) * v, kk = 1 - v; tupStroke(`M${qx + nx * kk} ${qy + ny * kk} L${qx - nx * kk + (tx - x) * .06} ${qy - ny * kk + (ty - y) * .06}`, c.d, 1.6); }
  tupEll(px + 8, py - 4, 1.6, 1.6, c.hn); tupEll(px + 12, py + 4, 1.2, 1.2, c.hn);   /* chips */
}
/* the water swoosh under him. st: 'hurt' (splashing) | 'low' (fading, dripping) | null; t = seconds (0 = still) */
function wwSwoosh(c, st, t) {
  const dots = a => a.forEach(([x, y, r]) => tupEll(x, y, r, r, c.w)), tw = i => t ? .65 + .35 * Math.sin(t * 4 + i * 2.1) : 1;
  g.save(); g.translate(0, 4); if (st == 'low') g.globalAlpha *= .45;
  wwAlpha(.8, () => tupFill('M6 112 C24 130 64 144 104 136 C128 130 142 116 138 104 C134 96 124 98 124 106 C126 112 132 112 132 106 C134 120 118 130 98 130 C64 132 32 124 6 112 Z', c.w));
  tupStroke('M12 116 C34 130 66 138 98 134', c.w2, 2);
  wwAlpha(.6, () => tupStroke('M20 128 C40 138 60 142 80 142', c.w, 2));
  if (t) {   /* a glint running along the swoosh */
    g.save(); g.setLineDash([10, 46]); g.lineDashOffset = -t * 60; g.globalAlpha *= .8; tupStroke('M12 116 C34 130 66 138 98 134 C118 130 134 120 136 108', c.st, 2); g.restore();
  }
  const dy = t ? Math.sin(t * 2.2) * 1.5 : 0;
  dots([[142, 96 + dy, 2.5], [148, 108 - dy, 2], [18, 104 - dy, 2], [10, 98 + dy, 1.5]]);
  [[146, 124, 5], [60, 150, 3.5], [28, 138, 3]].forEach(([x, y, r], i) => wwStar(x, y, r * tw(i), c.st));
  g.restore();
  if (st == 'hurt') dots([[20, 110, 2.5], [12, 122, 2], [128, 150, 2.4], [142, 140, 2], [60, 150, 2]]);
  if (st == 'low') {   /* drips falling off the swoosh */
    [[40, 140], [86, 144], [120, 138]].forEach(([x, y], i) => {
      const f = t ? (t * .9 + i * .37) % 1 : .3; g.save(); g.globalAlpha *= 1 - f; tupEll(x + 4 * (i - 1) * f, y + f * 16, 2 - f * .6, 2.2, c.w); g.restore(); });
  }
}
/* the pointed fluke (flap: degrees) */
function wwTail(c, flap) {
  g.save(); g.translate(46, 90); g.rotate(tupR(flap || 0)); g.translate(-46, -90);
  tupFill('M46 90 C34 90 26 86 20 78 C12 74 6 66 4 54 C10 60 16 64 20 66 C22 58 28 50 36 44 C34 56 30 66 24 76 C30 82 38 86 48 86 Z', c.b);
  tupStroke('M46 90 C34 90 26 86 20 78', c.d, 1.5); tupStroke('M20 74 L10 62', c.d, 1.4); tupStroke('M22 72 L30 54', c.d, 1.4);
  g.restore();
}
/* the whale himself (unsquashed design coords). o: { st: 'hurt' | 'low' | null, flap } */
function wwWhale(c, o) {
  const st = o.st;
  wwTail(c, o.flap);
  tupFill('M28 96 C28 70 60 52 98 52 C130 52 148 70 148 92 C148 112 128 124 100 124 C74 124 48 118 36 108 C30 104 28 100 28 96 Z', c.b);
  tupFill('M58 118 C80 112 120 114 146 102 C140 116 124 124 100 124 C82 124 70 122 58 118 Z', c.l);   /* belly */
  for (let i = 0; i < 4; i++) tupStroke(`M${70 + i * 16} ${120 - i * 1.5} L${76 + i * 16} ${118 - i * 2}`, c.b, 1.4);   /* belly grooves */
  /* mouth */
  if (st == 'hurt') {   /* clenched teeth */
    tupFill('M106 90 C116 98 132 100 147 93 L147 101 C132 107 116 105 106 97 Z', c.k);
    tupFill('M108 93 C118 99 132 101 146 95 L146 100 C132 104 118 102 109 97 Z', c.l);
    [116, 124, 132, 140].forEach(x => tupStroke(`M${x} ${95 + (x - 108) * .18} L${x} ${100 + (x - 108) * .02}`, c.k, 1.2));
  } else if (st == 'low') {   /* a wobbly, forced grin */
    tupStroke('M104 92 C110 98 114 95 119 99 C125 103 131 98 137 101 C141 103 145 99 147 97', c.k, 2.6); tupStroke('M104 92 C102 90 102 88 103 86', c.k, 2);
  } else if (c.smile) {   /* spared: a calm closed smile (user) */
    tupStroke('M104 90 C112 102 128 106 146 97', c.k, 3); tupStroke('M104 90 C101 88 101 85 103 83', c.k, 2.4);
    wwAlpha(.6, () => tupStroke('M108 100 C113 104 119 106 124 106', c.dd, 1.4));
  } else {   /* the big toothy grin */
    tupFill('M104 88 C110 100 124 108 136 106 C144 104 148 98 148 94 C136 98 120 96 104 88 Z', c.k);
    tupFill('M110 94 C120 100 134 102 146 97 L145 100 C134 104 120 103 112 98 Z', c.l);
    tupStroke('M104 88 C103 85 104 83 106 82', c.d, 2);
  }
  g.save(); if (o.fin) { g.translate(82, 106); g.rotate(tupR(115 * o.fin)); g.translate(-82, -106); }   /* the flipper (raised: hang loose / high fin) */
  tupFill('M86 106 C82 118 72 126 62 130 C72 120 76 112 78 104 Z', c.d); g.restore();
  /* the eye, when his shades are knocked off it */
  if (st == 'hurt') { tupStroke('M121 71 L130 75 L121 79', c.k, 2.4); tupStroke('M118 66 C114 62 116 58 120 58', c.k, 1.6); }
  if (st == 'low') { tupFill('M121 70 C124 65 132 65 135 70 Z', c.k); tupStroke('M119 69 L137 69', c.d, 2.4); }
  if (o.sd && !st) tupStroke(o.wink ? 'M120 69 Q128 63 136 69' : 'M120 69 Q128 63 136 69 M124 70 a4 4 0 1 0 8 0', c.k, 2.4);   /* his eye over the lowered shades: a wink */
  /* sunglasses */
  g.save();
  if (st == 'hurt') { g.translate(5, -15); g.translate(130, 74); g.rotate(tupR(-18)); g.translate(-130, -74); }
  if (st == 'low') { g.translate(3, 10); g.translate(130, 74); g.rotate(tupR(10)); g.translate(-130, -74); }
  if (o.sd) g.translate(2 * o.sd, 15 * o.sd);   /* lowered (Compliment Shades) */
  tupStroke('M102 72 L118 72', c.k, 3);
  tupFill('M116 66 L140 66 C142 72 140 80 132 82 L122 82 C116 80 114 72 116 66 Z', c.k);
  tupFill('M142 66 L149 66 C150 72 149 78 146 80 C142 78 141 72 142 66 Z', c.k);
  tupStroke('M140 68 L142 68', c.k, 3); tupStroke('M120 69 L126 69', c.l, 2);   /* bridge, shine */
  if (st == 'low') tupStroke('M123 67 L128 73 L125 79 M128 73 L135 70 M128 73 L133 79', c.st, 1.1);   /* cracked lens */
  g.restore();
  wwHorn(c, st == 'low');
  /* hair: a long ponytail */
  tupFill('M90 52 C100 44 116 46 124 56 C114 54 102 54 92 58 Z', c.h);
  tupFill('M92 54 C72 48 54 54 46 68 C38 84 44 100 38 116 C34 124 30 128 24 132 C26 120 26 110 30 98 C26 104 22 106 18 106 C26 94 28 78 36 66 C48 52 66 44 92 50 Z', c.h);
  tupStroke('M86 52 C66 52 50 64 44 82 C40 96 40 108 34 120', c.hs, 1.5);
  tupEll(88, 54, 4, 4, c.d);   /* hair tie */
  tupStroke('M84 54 C66 56 54 70 50 88', c.hs, 1.6);
  tupEll(76, 56, 2.6, 2.6, c.dd);   /* blowhole */
  if (st == 'low') {   /* stray hairs, a sweat drop */
    tupStroke('M96 52 C92 46 96 40 92 36', c.h, 2.4); tupStroke('M104 52 C106 44 112 44 112 38', c.h, 2.4); tupStroke('M70 60 C64 56 64 50 58 48', c.h, 2.2);
    tupFill('M150 92 C152 96 153 99 151 101 C149 102 147 100 148 97 Z', c.drop);
  }
  if (st == 'hurt') {   /* sweat drops flying, a jolt */
    tupFill('M110 50 C113 55 114 59 111 61 C108 62 106 59 108 55 Z', c.drop); tupFill('M152 64 C155 69 156 73 153 75 C150 76 148 73 150 69 Z', c.drop);
    tupStroke('M150 50 L156 44', c.l, 2); tupStroke('M154 56 L160 54', c.l, 2); tupStroke('M146 46 L148 38', c.l, 2);
  }
}
/* battle: the swoosh's underside (design y 154) floats just above the board; cards draw centred */
const WW_SC = 1.05, WW_DY = 88, WW_CARD = 1.2;   /* about Tricepod's card size */
/* the swoosh + whale in design coords (st: 'hurt' | 'low' | null; still: no motion) */
function wwFull(c, st, still, an) {
  an = an || {};
  const t = performance.now() / 1000, tt = still ? 0 : t;
  const bob = still ? 0 : Math.sin(t * 2) * (st == 'low' ? 1.5 : 3);   /* he bobs on his water */
  g.save(); g.translate(0, still ? 0 : Math.sin(t * 2 + .9) * 1.2); wwSwoosh(c, st, tt); g.restore();
  g.save(); g.translate(0, bob);
  if (st == 'hurt') { g.translate(-5, -2); g.translate(88, 88); g.rotate(tupR(-4)); g.translate(-88, -88); }
  if (st == 'low') { g.translate(0, 4); g.translate(88, 88); g.rotate(tupR(7)); g.translate(-88, -88); }
  g.translate(0, -4); g.translate(0, 88); g.scale(1, .84); g.translate(0, -88);   /* slimmer (user) */
  if (an.tilt) { g.translate(88, 88); g.rotate(tupR(an.tilt)); g.translate(-88, -88); }
  if (an.hop) g.translate(0, -an.hop);
  wwWhale(c, { st, flap: still ? 0 : Math.sin(t * (an.fast ? 14 : 3)) * (st == 'low' ? 2 : an.fast ? 9 : 5), sd: an.sd, wink: an.wink, fin: an.fin });
  g.restore();
}
/* this turn's marker while he has left his spot (Surf's Up, Horn Drill) */
const wwMark = () => S == 'dodge' && bi == WW_BI ? hz.find(h => h.t == 'wws' || h.t == 'wwd') : null;
function drawWonderWhale(pure, hurt, low, card) {
  const RF = SET.reduceFlash, still = card || RF, c = pure ? WW_PURE : WW_PK;
  const st = pure ? null : hurt ? 'hurt' : low ? 'low' : null;
  if (!card && wwMark()) return;   /* the attack draws him */
  /* ACT animations: Compliment Shades = his shades slide down, he winks; Hang Loose = he flips his fin up and wiggles;
     High Fin = fin up, a hop and a SLAP burst; too soon = he turns his nose up and leaves you hanging */
  const ease = u => u < 0 ? 0 : Math.min(1, u / .15) * Math.min(1, (1 - u) / .15), t = performance.now() / 1000;
  const uS = card ? -1 : actAnU('wwshade'), uL = card ? -1 : actAnU('wwloose'), uF = card ? -1 : actAnU('wwfive'), uN = card ? -1 : actAnU('wwfivef');
  const eS = ease(uS), eL = ease(uL), eF = ease(uF), eN = ease(uN), an = {};
  if (eS) { an.sd = eS; an.wink = uS > .35 && uS < .75; }
  if (eL) { an.fin = eL * (.75 + (RF ? 0 : .25 * Math.sin(t * 12))); an.fast = !RF; }
  if (eF) { an.fin = eF; an.hop = RF ? 0 : Math.abs(Math.sin(uF * Math.PI * 3)) * 8 * eF; }
  if (eN) { an.tilt = -14 * eN; }
  g.save();
  if (card) { g.scale(WW_CARD, WW_CARD); g.translate(-80, -88); }
  else { g.translate(0, WW_DY); g.scale(WW_SC, WW_SC); g.translate(-80, -154); }
  if (!card) tupEll(80, 156, 44, 4, '#141414');   /* his shadow on the floor, well under the water */
  wwFull(c, eS || eL || eF ? null : st, still, an);
  if (uF > .3 && uF < .7) {   /* SLAP! */
    const f = (uF - .3) / .4; g.save(); g.globalAlpha = 1 - f; g.translate(70, 60); wwStar(0, 0, 10 + 14 * f, '#fff3a0'); g.restore();
    txt('SLAP!', 70, 34, 16, '#fff3a0', 'center', 0, true); }
  if (uL > .2 && uL < .8 && !RF) { [[40, 40], [130, 30], [60, 20]].forEach(([x, y], i) => wwStar(x, y - (uL - .2) * 30, 3 + 2 * Math.sin(t * 9 + i), c.st)); }   /* sparkles */
  g.restore();
}
/* him (with his swoosh) on screen: design point (88, 88) at x, y; flip: facing left; rot: degrees */
function wwAt(x, y, sc, flip, rot, st) {
  g.save(); g.translate(x, y); if (rot) g.rotate(tupR(rot)); g.scale(sc * (flip ? -1 : 1), sc); g.translate(-88, -88);
  wwFull(PKA ? { ...WW_PK, b: PKC, d: PKD, l: '#d8a8ff', h: PKD, w: '#d8a8ff', w2: PKC, hn: '#d8a8ff' } : WW_PK, st, SET.reduceFlash); g.restore();
}
/* his resting spot on screen (design point 88, 88) */
const WW_HOME = () => [W / 2 + 8 * WW_SC, 95 + WW_DY + (88 - 154) * WW_SC];

/* ---------- the attacks ---------- */
/* attack colors: pink, purple when the fight is poisoned */
const wwAC = () => PKA ? { w: '#d8a8ff', w2: PKC, st: '#f0e0ff' } : { w: WW_PK.w, w2: WW_PK.w2, st: WW_PK.st };
const wwClip = () => { g.beginPath(); g.rect(BX + 2, BY + 2, BW - 4, BH - 4); g.clip(); };
const WW_TL = 32;   /* turns are 32 beats (8 bars, 16 s) */
/* his blowhole on screen (battle), for the spout */
const wwHole = () => [W / 2 + (76 - 80) * WW_SC, 95 + WW_DY + (88 + (56 - 88) * .84 - 4 - 154) * WW_SC];

/* ---------- 0 Blowhole Geysers ----------
   (user's pick 2026-12-21 from Claude's drafts) Waves of geysers burst up from the floor of the board. Each one shows first as
   ripples on the floor and a faint dashed outline (warn beats), then shoots up on the beat, holds, and sinks back down.
   The next wave's ripples already show while a wave is up. Every geyser reaches the top of the board, so you dodge between
   them. As each wave bursts, he spouts from his blowhole. Low HP: more geysers per wave, waves come quicker, and every
   other geyser is a short one (you can stand over it). */
const WW_GY = { slots: 11, n: 4, nLow: 6, first: 1, every: 4, everyLow: 3, warn: 2, rise: .25, hold: 2, holdLow: 1.5, fall: .5, hw: 20, short: 95 };
/* a geyser's current top (y) at age a, or null when it's not up */
function wwgTop(h, a) {
  const G = WW_GY, b = a - G.warn; if (b < 0) return null;
  const full = WW_FLOOR() - h.top;
  if (b < G.rise) return WW_FLOOR() - full * tupEase(b / G.rise);
  if (b < G.rise + h.hold) return h.top;
  const f = (b - G.rise - h.hold) / G.fall; return f >= 1 ? null : h.top + full * tupEase(f);
}
const WW_FLOOR = () => BY + BH;
/* a column of water from the floor up to y top */
function wwgCol(x, top, C, t) {
  const fl = WW_FLOOR(), hw = WW_GY.hw + 2, wob = y => SET.reduceFlash ? 0 : Math.sin(y * .15 + t * 8) * 2.5;
  g.beginPath(); g.moveTo(x - hw + wob(fl), fl);
  for (let y = fl; y > top + 8; y -= 8) g.lineTo(x - hw + wob(y), y);
  g.quadraticCurveTo(x - hw, top - 10, x, top - 10); g.quadraticCurveTo(x + hw, top - 10, x + hw + wob(top), top + 8);
  for (let y = top + 8; y < fl; y += 8) g.lineTo(x + hw - wob(y + 4), y);
  g.lineTo(x + hw, fl); g.closePath();
  g.save(); g.globalAlpha *= .8; g.fillStyle = C.w; g.fill(); g.restore();
  g.save(); g.globalAlpha *= .7; g.lineCap = 'round'; g.lineWidth = 3; g.strokeStyle = C.w2; g.beginPath(); g.moveTo(x - 6, fl); g.lineTo(x - 6, top + 4); g.stroke();
  g.lineWidth = 2; g.strokeStyle = C.st; g.setLineDash([14, 10]); g.lineDashOffset = SET.reduceFlash ? 0 : t * 120; g.beginPath(); g.moveTo(x + 8, fl); g.lineTo(x + 8, top + 10); g.stroke(); g.restore();   /* rushing up */
  [[-18, -14, 4], [0, -20, 5], [18, -12, 4], [-28, -2, 2.5], [28, 2, 2.5]].forEach(([dx, dy, r], i) => {   /* foam */
    const k = SET.reduceFlash ? 0 : Math.sin(t * 10 + i * 1.7) * 2; tupEll(x + dx, top + dy + k, r, r, C.w); });
}
HZX.wwg = {
  u(h, age) { const a = age * (h.sp || 1), G = WW_GY;
    if (!h.s0) { h.s0 = 1; if (h.lead) tone(300, T0(), .18, 'sine', .04, 520); }   /* bloop: the ripples */
    if (a >= G.warn && !h.s1) { h.s1 = 1; if (h.lead) { noise(T0(), .35, .12, 1400); tone(110, T0(), .3, 'triangle', .08, 220); } }   /* fwoosh */
    if (a >= G.warn + G.rise + h.hold + G.fall) h.dead = 1; },
  h(h, p) { const top = wwgTop(h, tA(h)); if (top == null) return;
    if (Math.abs(p.x - h.x) < WW_GY.hw + 4 && p.y > top - 6) hurt(p); },
  d(h) { const a = tA(h), G = WW_GY, C = wwAC(), RF = SET.reduceFlash, t = performance.now() / 1000, fl = WW_FLOOR(), top = wwgTop(h, a);
    g.save(); wwClip();
    if (a < G.warn + G.rise) {   /* the warning: ripples on the floor + a faint outline of the column */
      const u = Math.min(1, a / G.warn), bl = RF ? .6 : .45 + .35 * Math.abs(Math.sin(a * Math.PI * 2));
      g.globalAlpha = .6 * bl; g.strokeStyle = C.w; g.lineWidth = 1.5; g.setLineDash([4, 7]); g.strokeRect(h.x - WW_GY.hw, h.top, WW_GY.hw * 2, fl - h.top - 4); g.setLineDash([]);
      g.globalAlpha = 1;
      for (let i = 0; i < 2; i++) { const r = ((RF ? .5 : (t * 1.6 + i / 2) % 1)) ; g.globalAlpha = (1 - r) * .9; g.strokeStyle = i ? C.w2 : C.w; g.lineWidth = 2.5;
        g.beginPath(); g.ellipse(h.x, fl - 6, 10 + 22 * r * (.6 + .4 * u), 2 + 4 * r, 0, 0, 7); g.stroke(); }
      g.globalAlpha = 1; [[-8, 14, 2.5], [10, 22, 2]].forEach(([dx, dy, rr], i) => tupEll(h.x + dx, fl - 6 - (RF ? dy * .5 : ((t * 30 + i * 9) % dy)), rr, rr, C.w));   /* bubbles */
    }
    if (top != null) wwgCol(h.x, top, C, t);
    g.restore();
    if (h.lead && a >= G.warn && a < G.warn + .8) {   /* he spouts from his blowhole as the wave bursts */
      const [sx, sy] = wwHole(), f = (a - G.warn) / .8, ht = 26 * Math.sin(f * Math.PI);
      g.save(); g.globalAlpha = 1 - f * .5; g.strokeStyle = C.w; g.lineWidth = 4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx, sy - ht); g.stroke();
      [[-8, -2], [8, -2], [-12, 6], [12, 6]].forEach(([dx, dy]) => tupEll(sx + dx * f * 1.4, sy - ht + dy * f + 2, 2.5, 2.5, C.w)); g.restore();
    }
  },
};
function wwgGen(e, r, low) {
  const G = WW_GY, n = low ? G.nLow : G.n, ev = low ? G.everyLow : G.every, hold = low ? G.holdLow : G.hold, sw = BW / G.slots;
  let last = [];
  for (let b = G.first, w = 0; b + G.warn + G.rise + hold + G.fall <= WW_TL - 1; b += ev, w++) {
    /* pick n of the 11 slots; not all of the last wave's free slots, so you have to move */
    let pick; for (let tries = 0; tries < 20; tries++) {
      const s = [...Array(G.slots).keys()].sort(() => r() - .5).slice(0, n).sort((a, c) => a - c);
      pick = s; if (!last.length || s.some(k => !last.includes(k))) break; }
    last = pick;
    pick.forEach((k, j) => e.push({ b, t: 'wwg', x: BX + sw * (k + .5), top: low && j % 2 ? BY + G.short : BY + 6, hold, lead: j == 0 }));
  }
}

/* ---------- 1 Surf's Up ----------
   (user's pick 2026-12-21 from Claude's drafts) He dives off the top of the screen, drops in at one side of the board and
   rides a curling wall of water across it on his swoosh. Each wall fills the board's height except one gap. A marker at
   the side it comes from shows the gap for 2 beats first. The waves go back and forth (he surfs the next one back the way
   he came). Finale: walls from both sides at once, their gaps at the same height. Then he flies back to his spot.
   Low HP: more waves, faster, smaller gaps. Only the water hurts (he rides above the board). */
const WW_SU = { first: 2, every: 4, everyLow: 3, n: 5, nLow: 7, warn: 2, cross: 3, crossLow: 2.5, gap: 84, gapLow: 70, hw: 22, rideY: -42, rideSc: .42, move: 50 };
const wwsX0 = d => d > 0 ? BX - 40 : BX + BW + 40;   /* a wall's start / end x */
/* a wall's x at age a (null before / after it crosses) */
function wwvX(h, a) { const u = (a - WW_SU.warn) / h.cross; if (u < 0 || u > 1) return null; return wwsX0(h.dir) + (wwsX0(-h.dir) - wwsX0(h.dir)) * u; }
/* one wall of water from y0 to y1 at x, curling toward dir */
function wwvWall(x, y0, y1, dir, C, t) {
  if (y1 - y0 < 4) return; const RF = SET.reduceFlash, hw = WW_SU.hw, f = x + dir * hw, b = x - dir * hw;
  g.beginPath(); g.moveTo(b, y0); g.lineTo(x, y0); g.quadraticCurveTo(f + dir * 10, y0 + 2, f, y0 + 14);
  let y = y0 + 14, i = 0; while (y < y1 - 12) { const k = RF ? 0 : Math.sin(t * 12 + i) * 3; g.quadraticCurveTo(f + dir * (8 + k), y + 10, f, y + 20); y += 20; i++; }
  g.lineTo(f, y1); g.lineTo(b, y1); g.closePath();
  g.save(); g.globalAlpha *= .8; g.fillStyle = C.w; g.fill(); g.restore();
  g.save(); g.lineCap = 'round'; g.globalAlpha *= .75; g.strokeStyle = C.w2; g.lineWidth = 3; g.beginPath(); g.moveTo(x - dir * 6, y0 + 4); g.lineTo(x - dir * 6, y1 - 4); g.stroke();
  g.strokeStyle = C.st; g.lineWidth = 1.5; g.setLineDash([10, 12]); g.lineDashOffset = RF ? 0 : t * 90; g.beginPath(); g.moveTo(b + dir * 5, y0 + 8); g.lineTo(b + dir * 5, y1 - 8); g.stroke(); g.restore();
}
HZX.wwv = {
  u(h, age) { const a = age * (h.sp || 1);
    if (!h.s0) { h.s0 = 1; tone(660, T0(), .07, 'square', .04); tone(660, T0() + .18, .07, 'square', .04); }   /* the warning blips */
    if (a >= WW_SU.warn && !h.s1) { h.s1 = 1; noise(T0(), h.cross * 60 / BO.bpm / (h.sp || 1), .09, 900); }   /* the wave rushing across */
    if (a > WW_SU.warn + h.cross) h.dead = 1; },
  h(h, p) { const x = wwvX(h, tA(h)); if (x == null) return;
    if (Math.abs(p.x - x) < WW_SU.hw + 4 && !(p.y > h.g0 + 4 && p.y < h.g0 + h.gh - 4)) hurt(p); },
  d(h) { const a = tA(h), C = wwAC(), RF = SET.reduceFlash, t = performance.now() / 1000, fl = BY + BH, x = wwvX(h, a);
    g.save(); wwClip();
    if (a < WW_SU.warn) {   /* the marker at the side it comes from: dashed walls, the gap bracketed, chevrons through it */
      const xe = h.dir > 0 ? BX + 8 : BX + BW - 8, bl = RF ? .8 : Math.floor(a * 4) % 2 ? .9 : .4;
      g.globalAlpha = bl; g.strokeStyle = C.w; g.lineWidth = 4; g.setLineDash([8, 8]);
      g.beginPath(); g.moveTo(xe, BY); g.lineTo(xe, h.g0); g.moveTo(xe, h.g0 + h.gh); g.lineTo(xe, fl); g.stroke(); g.setLineDash([]);
      g.strokeStyle = '#fff3a0'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(xe - h.dir * 2, h.g0); g.lineTo(xe + h.dir * 30, h.g0); g.moveTo(xe - h.dir * 2, h.g0 + h.gh); g.lineTo(xe + h.dir * 30, h.g0 + h.gh); g.stroke();
      const cy = h.g0 + h.gh / 2; for (let k = 0; k < 2; k++) { const cx = xe + h.dir * (14 + k * 12); g.beginPath(); g.moveTo(cx - h.dir * 5, cy - 8); g.lineTo(cx + h.dir * 3, cy); g.lineTo(cx - h.dir * 5, cy + 8); g.stroke(); }
    } else if (x != null) {
      wwvWall(x, BY, h.g0, h.dir, C, t); wwvWall(x, h.g0 + h.gh, fl, h.dir, C, t);
      g.globalAlpha = 1; [[h.g0 - 6, 3], [h.g0 + h.gh + 8, 2.5], [h.g0 - 18, 2], [h.g0 + h.gh + 20, 2]].forEach(([y, r], i) =>   /* spray off the gap's edges */
        tupEll(x + h.dir * (WW_SU.hw + 8 + (RF ? 4 : (t * 40 + i * 7) % 14)), y, r, r, C.w));
      if (!RF) { g.globalAlpha = .5; g.strokeStyle = C.w; g.lineWidth = 2; g.lineCap = 'round';   /* streaks behind */
        for (let k = 0; k < 4; k++) { const y = BY + 30 + k * (BH - 60) / 3; if (y > h.g0 - 6 && y < h.g0 + h.gh + 6) continue; g.beginPath(); g.moveTo(x - h.dir * 30, y); g.lineTo(x - h.dir * (70 + k * 10), y); g.stroke(); } }
    }
    g.restore(); },
};
/* the surf controller: draws him (dive, waiting at the edge, riding, flying home); his usual spot is empty meanwhile */
function wwsPos(h, a) {
  const U = WW_SU, home = WW_HOME(), ry = BY + U.rideY, W0 = h.waves[0], L = h.waves[h.waves.length - 1];
  if (a < 1) { const e = tupEase(a); return { x: home[0], y: home[1] - e * 260, sc: WW_SC, rot: -25 * e, fl: 0 }; }   /* dive off the top */
  const edge = w => Math.max(70, Math.min(W - 70, wwsX0(w.dir)));
  if (a < W0.s + 1.2) { const e = tupEase((a - 1) / (W0.s + .2)), x = edge(W0); return { x, y: -60 + (ry + 60) * e, sc: U.rideSc, rot: 0, fl: W0.dir < 0 }; }   /* drop in at the first side */
  for (let i = 0; i < h.waves.length; i++) {
    const w = h.waves[i], go = w.s + U.warn, end = go + w.cross;
    if (a < go) return { x: edge(w), y: ry, sc: U.rideSc, rot: 0, fl: w.dir < 0 };   /* waiting at the edge */
    if (a < end) { const x = wwsX0(w.dir) + (wwsX0(-w.dir) - wwsX0(w.dir)) * (a - go) / w.cross; return { x: Math.max(70, Math.min(W - 70, x)), y: ry - Math.abs(Math.sin((a - go) * 3)) * 4, sc: U.rideSc, rot: w.dir * 6, fl: w.dir < 0 }; }   /* riding */
  }
  const lx = Math.max(70, Math.min(W - 70, wwsX0(-L.dir))), f = Math.min(1, (a - L.s - U.warn - L.cross) / 2), e = tupEase(f);   /* fly home */
  return { x: lx + (home[0] - lx) * e, y: ry + (home[1] - ry) * e - Math.sin(f * Math.PI) * 50, sc: U.rideSc + (WW_SC - U.rideSc) * e, rot: 0, fl: f < .5 ? L.dir < 0 : 0 };
}
HZX.wws = {
  u(h, age) { const a = age * (h.sp || 1);
    if (!h.s0) { h.s0 = 1; noise(T0(), .3, .12, 1800); tone(500, T0(), .25, 'triangle', .05, 1200); }   /* the dive */
    if (a >= h.dur) h.dead = 1; },
  h() {},
  d(h) { const q = wwsPos(h, tA(h)); wwAt(q.x, q.y, q.sc, q.fl, q.rot, lowHp() ? 'low' : null); },
};
function wwsGen(e, r, low) {
  const U = WW_SU, n = low ? U.nLow : U.n, ev = low ? U.everyLow : U.every, cross = low ? U.crossLow : U.cross, gh = low ? U.gapLow : U.gap, waves = [];
  let dir = r() < .5 ? 1 : -1, g0 = BY + BH / 2 - gh / 2;
  const newGap = () => { let y, k = 0; do y = BY + 10 + r() * (BH - 20 - gh); while (Math.abs(y - g0) < U.move && ++k < 40); return y; };   /* always somewhere new (at least 50 px away) */
  for (let j = 0; j < n; j++) { g0 = newGap(); waves.push({ s: U.first + j * ev, dir, cross, g0, gh }); dir = -dir; }
  const fs = U.first + n * ev; g0 = newGap(); waves.push({ s: fs, dir, cross, g0, gh, fin: 1 });   /* finale */
  waves.forEach(w => { e.push({ b: w.s, t: 'wwv', dir: w.dir, cross: w.cross, g0: w.g0, gh: w.gh }); if (w.fin) e.push({ b: w.s, t: 'wwv', dir: -w.dir, cross: w.cross, g0: w.g0, gh: w.gh }); });
  const dur = fs + U.warn + cross + 2.2;
  e.push({ b: 0, t: 'wws', waves, dur });
  return dur;
}

/* ---------- 2 Horn Drill ----------
   (user's pick 2026-12-21 from Claude's drafts) He flies down into the board (small, like when he surfs) and charges at
   you, a few times in a row. Each charge: he turns to face you and a dotted aim line follows you (aim beats); just before
   it locks his shades glint and the line goes bright (lock beats before the charge). Then he spins his horn and charges
   in a straight line along it, faster and faster, until he hits a wall (a bump, a short rest). His body and horn hurt the
   whole time he's in the board. Then he aims again from where he stopped. After the last charge he flies home.
   Low HP: more charges, less time to aim, faster charges. */
const WW_HD = { n: 6, nLow: 8, enter: 2, aim: 2, aimLow: 1.5, lock: .4, ch: 1.5, chLow: 1.25, rest: .5, sc: .42, back: 2.2 };
const wwNear = (x, y) => { const al = players.filter(p => !p.down && !p.gone); return al.length ? al.reduce((a, p) => Math.hypot(p.x - x, p.y - y) < Math.hypot(a.x - x, a.y - y) ? p : a) : null; };
/* the inner area his centre stays in */
const wwdBox = () => ({ x0: BX + 36, x1: BX + BW - 36, y0: BY + 26, y1: BY + BH - 22 });
/* from (x, y) along angle an: where he hits the wall */
function wwdWall(x, y, an) {
  const B = wwdBox(), dx = Math.cos(an), dy = Math.sin(an); let t = 1e9;
  if (dx > 1e-6) t = Math.min(t, (B.x1 - x) / dx); if (dx < -1e-6) t = Math.min(t, (B.x0 - x) / dx);
  if (dy > 1e-6) t = Math.min(t, (B.y1 - y) / dy); if (dy < -1e-6) t = Math.min(t, (B.y0 - y) / dy);
  t = Math.max(0, t); return [x + dx * t, y + dy * t];
}
/* his facing for an angle: flip (facing left) and the tilt (degrees, at most 40) */
function wwdFace(an) { const fl = Math.cos(an) < 0; let r = (fl ? an - Math.PI : an) * 180 / Math.PI; while (r > 180) r -= 360; while (r < -180) r += 360; return { fl, rot: Math.max(-40, Math.min(40, r)) }; }
/* a design point (unsquashed whale coords) to the screen, for him at (x, y) facing f */
function wwdPt(x, y, f, dx, dy) { const lx = (dx - 88) * WW_HD.sc * (f.fl ? -1 : 1), ly = ((88 + (dy - 88) * .84 - 4) - 88) * WW_HD.sc, r = tupR(f.rot); return [x + lx * Math.cos(r) - ly * Math.sin(r), y + lx * Math.sin(r) + ly * Math.cos(r)]; }
/* where he is at age a: { x, y, an, k: 'in' | 'aim' | 'ch' | 'rest' | 'back', i, sc } */
function wwdPos(h, a) {
  const D = WW_HD, home = WW_HOME(), slot = h.aim + h.ch + D.rest;
  if (a < D.enter) { const f = a / D.enter, e = tupEase(f), [x0, y0] = h.p0; return { x: home[0] + (x0 - home[0]) * e, y: home[1] + (y0 - home[1]) * e - Math.sin(f * Math.PI) * 60, an: h.an0, k: 'in', sc: WW_SC + (D.sc - WW_SC) * e }; }
  const i = Math.floor((a - D.enter) / slot);
  if (i >= h.n) { const L = h.c[h.n - 1] || {}, [x0, y0] = L.e || h.p0, f = Math.min(1, (a - D.enter - h.n * slot) / D.back), e = tupEase(f);
    return { x: x0 + (home[0] - x0) * e, y: y0 + (home[1] - y0) * e - Math.sin(f * Math.PI) * 60, an: L.an != null ? L.an : h.an0, k: 'back', sc: D.sc + (WW_SC - D.sc) * e }; }
  const c = h.c[i] || {}, s = c.s || (i ? (h.c[i - 1] || {}).e : null) || h.p0, b = a - D.enter - i * slot;
  if (b < h.aim) return { x: s[0], y: s[1], an: c.live != null ? c.live : h.an0, k: 'aim', i, sc: D.sc, b };
  if (b < h.aim + h.ch) { const u = (b - h.aim) / h.ch, e = u * u * (1.6 - .6 * u), E = c.e || s; return { x: s[0] + (E[0] - s[0]) * e, y: s[1] + (E[1] - s[1]) * e, an: c.an, k: 'ch', i, sc: D.sc, b }; }
  const E = c.e || s, f = (b - h.aim - h.ch) / D.rest, bk = Math.sin(Math.min(1, f) * Math.PI) * 8;   /* bump back off the wall */
  return { x: E[0] - Math.cos(c.an || 0) * bk, y: E[1] - Math.sin(c.an || 0) * bk, an: c.an, k: 'rest', i, sc: D.sc, b };
}
HZX.wwd = {
  u(h, age) { const a = age * (h.sp || 1), D = WW_HD, slot = h.aim + h.ch + D.rest;
    if (!h.s0) { h.s0 = 1; noise(T0(), .3, .1, 1800); tone(400, T0(), .25, 'triangle', .05, 200); }   /* swoop in */
    const i = Math.floor((a - D.enter) / slot);
    if (a >= D.enter && i < h.n) {
      const c = h.c[i] = h.c[i] || {}, b = a - D.enter - i * slot;
      if (!c.s) c.s = i ? h.c[i - 1].e : h.p0;
      if (b < h.aim - D.lock) { const p = wwNear(c.s[0], c.s[1]); if (p) c.live = Math.atan2(p.y - c.s[1], p.x - c.s[0]); else if (c.live == null) c.live = h.an0; }   /* follows you */
      else if (c.an == null) { c.an = c.live != null ? c.live : h.an0; c.e = wwdWall(c.s[0], c.s[1], c.an); tone(1400, T0(), .12, 'sine', .05, 2200); }   /* lock: shing */
      if (b >= h.aim && !c.s1) { c.s1 = 1; noise(T0(), h.ch * 60 / BO.bpm / (h.sp || 1), .1, 500); tone(90, T0(), h.ch * 60 / BO.bpm / (h.sp || 1), 'sawtooth', .05, 160); }   /* the drill */
      if (b >= h.aim + h.ch && !c.s2) { c.s2 = 1; noise(T0(), .15, .16, 300); tone(70, T0(), .2, 'square', .08, 40); }   /* thud */
    }
    if (a >= h.dur) h.dead = 1; },
  h(h, p) { const q = wwdPos(h, tA(h)); if (q.k == 'in' && tA(h) < WW_HD.enter * .6) return; if (q.k == 'back' && q.y < BY - 10) return;
    const f = wwdFace(q.an), r = tupR(f.rot), dx = p.x - q.x, dy = p.y - q.y, lx = (dx * Math.cos(r) + dy * Math.sin(r)) / q.sc * (f.fl ? -1 : 1), ly = (-dx * Math.sin(r) + dy * Math.cos(r)) / q.sc, m = 6 / q.sc;
    const X = 88 + lx, Y = 88 + ly;   /* the player in his (squashed) design coords */
    if (((X - 88) / (60 + m)) ** 2 + ((Y - 84) / (30 + m)) ** 2 < 1 || Math.hypot(X - 133, Y - 41) < 9 + m || Math.hypot(X - 140, Y - 27) < 5 + m) hurt(p); },   /* body, horn */
  d(h) { const a = tA(h), D = WW_HD, q = wwdPos(h, a), f = wwdFace(q.an), C = wwAC(), RF = SET.reduceFlash, t = performance.now() / 1000, c = q.i != null ? h.c[q.i] || {} : {};
    if (q.k == 'aim') {   /* the aim line */
      const locked = q.b >= h.aim - D.lock, an = locked && c.an != null ? c.an : q.an, E = wwdWall(q.x, q.y, an);
      g.save(); wwClip(); g.globalAlpha = locked ? .95 : .4 + .3 * (q.b / h.aim); g.strokeStyle = '#fff3a0'; g.lineWidth = locked ? 2.5 : 1.5; g.setLineDash(locked ? [12, 5] : [6, 8]);
      g.beginPath(); g.moveTo(q.x + Math.cos(an) * 30, q.y + Math.sin(an) * 30); g.lineTo(E[0], E[1]); g.stroke(); g.setLineDash([]); g.restore();
    }
    if (q.k == 'ch' && !RF) {   /* streaks behind him */
      g.save(); g.globalAlpha = .55; g.strokeStyle = C.w; g.lineWidth = 2; g.lineCap = 'round'; const bx = -Math.cos(q.an), by = -Math.sin(q.an), nx = -by, ny = bx;
      for (let k = -2; k <= 2; k++) { const o = k * 9, l = 30 + (2 - Math.abs(k)) * 14; g.beginPath(); g.moveTo(q.x + bx * 34 + nx * o, q.y + by * 34 + ny * o); g.lineTo(q.x + bx * (34 + l) + nx * o, q.y + by * (34 + l) + ny * o); g.stroke(); }
      g.restore();
    }
    wwAt(q.x, q.y, q.sc, f.fl, f.rot, lowHp() ? 'low' : null);
    if (q.k == 'aim' && q.b >= h.aim - D.lock - .25 && q.b < h.aim - D.lock + .35) {   /* the shades glint */
      const [gx, gy] = wwdPt(q.x, q.y, f, 128, 70), u = (q.b - (h.aim - D.lock - .25)) / .6, s = 3 + 7 * Math.sin(u * Math.PI);
      g.save(); g.translate(gx, gy); g.rotate(RF ? 0 : u * 2); wwStar(0, 0, s, '#fff'); g.restore();
    }
    if (q.k == 'ch') {   /* the horn spins */
      const [hx, hy] = wwdPt(q.x, q.y, f, 136, 32); g.save(); g.strokeStyle = '#fff3a0'; g.lineWidth = 2; g.lineCap = 'round';
      for (let k = 0; k < 3; k++) { const a0 = (RF ? 0 : t * 25) + k * 2.1; g.beginPath(); g.arc(hx, hy, 9, a0, a0 + 1.2); g.stroke(); }
      g.restore();
    }
  },
};
function wwdGen(e, r, low) {
  const D = WW_HD, n = low ? D.nLow : D.n, aim = low ? D.aimLow : D.aim, ch = low ? D.chLow : D.ch, side = r() < .5 ? -1 : 1, B = wwdBox();
  const p0 = [side < 0 ? B.x0 + 20 : B.x1 - 20, BY + 70 + r() * (BH - 140)], dur = D.enter + n * (aim + ch + D.rest) + D.back;
  e.push({ b: 0, t: 'wwd', n, aim, ch, p0, an0: side < 0 ? 0 : Math.PI, c: [], dur });
}

/* ---------- picking this turn's attack ---------- */
let wwLast = -1, wwForce = null, wwSlow = 0, wwFast = 0;   /* per fight: Hang Loose (next attack slower), a High Fin too soon (next attack faster) */
function wwGen(e, r) {
  let k;   /* 0 Geysers, 1 Surf's Up, 2 Horn Drill; never the same twice in a row */
  if (wwForce != null) { k = wwForce; wwForce = null; } else { const opts = [0, 1, 2].filter(x => x !== wwLast); k = opts[Math.floor(r() * opts.length)]; }
  wwLast = k; const low = lowHp();
  if (k == 0) wwgGen(e, r, low);
  else if (k == 1) wwsGen(e, r, low);
  else wwdGen(e, r, low);
  /* slower / faster: every timing runs at spd and the turn stretches / shrinks to fit */
  const spd = wwFast ? 1.25 : wwSlow ? .8 : 1; wwSlow = 0; wwFast = 0;
  e.forEach(q => { q.b /= spd; q.sp = spd; });
  BOSSES[WW_BI].tl = Math.ceil(WW_TL / spd);
}

/* ---------- the boss ---------- */
/* Part 4 (drafted by Claude, approved 2026-12-21): NORMAL, HP 190, ATK 11, DEF 9 (on his village foe entry); a laid-back surfer show-off who
   doesn't talk. */
BOSSES.push({ n: 'WONDER WHALE', d: 'NORMAL', dc: '#ff0', hp: 190, bpm: 120, mp3: 'wonderwhale', off: .0201, introBeats: 0, loopBeats: 224, song: 'Move Your Body', artist: 'Sabrepulse',   /* Part 2 (user's pick 2026-12-21): song-wonderwhale.js, music.js 'wonderwhale' */
  dmg: 11, warn: 2, bn: 10, rs: 200, rn: 8, act: 35, story: 1,
  intro: '* Wonder Whale surfs in on a swoosh of water!',
  fl: ['* Wonder Whale flips his hair back. Twice.', '* Wonder Whale lowers his shades and winks.', '* The smell of salt water and sunscreen.'],
  chk: '* WONDER WHALE - 11 ATK 9 DEF\n* DIFFICULTY: NORMAL\n* Too cool for the ocean. Never takes off his shades.',
  tl: WW_TL, atkGen: wwGen, draw: drawWonderWhale, onStart() { wwLast = -1; wwSlow = 0; wwFast = 0; this.tl = WW_TL; } });
const WW_BI = BOSSES.length - 1;
PUREC[WW_BI] = '#2aa79b';
LOWFL[WW_BI] = ["* Wonder Whale's shades have a crack in them.", "* Wonder Whale's swoosh is dripping away.", "* Wonder Whale's grin is starting to wobble."];
MERCYFL[WW_BI] = '* Wonder Whale looks totally chill now.';
/* ACTs (approved 2026-12-21): Compliment Shades (+30), Hang Loose (+25, his next attack is slower),
   High Fin (at 50%+ mercy: +40; before that 0, he leaves you hanging, and his next attack is faster) */
ACTS[WW_BI] = [
  { n: 'Compliment Shades', m: 30, an: 'wwshade', t: '* You tell Wonder Whale his shades are rad.\n* He lowers them... and winks.' },
  { n: 'Hang Loose', m: 25, an: 'wwloose', fx: 'wwloose', t: '* You throw Wonder Whale a hang-loose sign.\n* He flips one back with his fin.', t2: '* His next attack will be slower.' },
  { n: 'High Fin', m: 40, an: 'wwfive', fx: 'wwfive', t: "* You high-five Wonder Whale's fin.\n* SLAP! Perfect form." },
];
ACTFX.wwloose = () => { wwSlow = 1; };
ACTFX.wwfive = o => { if (spare >= 50) return;
  o.m = 0; o.an = 'wwfivef'; o.anx = 1; wwFast = 1;
  o.t = '* You hold up your hand for a high five...\n* Wonder Whale leaves you hanging.'; o.t2 = '* His next attack will be faster...'; };
ACTSFX.wwshade = t => { tone(1320, t + .3, .1, 'sine', .05); tone(1760, t + .42, .16, 'sine', .04); };   /* a wink: ting-ting */
ACTSFX.wwloose = t => { tone(330, t + .1, .2, 'triangle', .05, 440); tone(440, t + .3, .25, 'triangle', .05, 660); noise(t + .1, .3, .04, 2000); };   /* a breezy whoosh */
ACTSFX.wwfive = t => { noise(t + .35, .08, .25, 3000); tone(880, t + .35, .1, 'square', .05); };   /* SLAP */
ACTSFX.wwfivef = t => { tone(300, t + .1, .35, 'sine', .05, 180); };   /* awkward */
/* Part 5 (approved 2026-12-21): Triangle Village's 4th card, right after Beanie Bae. DEF 9, 50 BC, 135 EXP, 3 SR.
   (FOE_IDS / FOE_NAMES in story.js list him too, so saves keep his kills / spare.) */
VILLAGES[3].foes.splice(VILLAGES[3].foes.findIndex(f => f.id == 'beaniebae') + 1, 0, { id: 'wonderwhale', bi: WW_BI, def: 9, bc: 50, exp: 135, sr: 3 });

/* console test (any screen): wwTest() starts a plain (non-story) fight with 1 player */
function wwTest(k) {
  if (!AC) initAudio();
  bi = WW_BI; mode = 1; startBattle();
  wwForce = k != null ? k : null;
  return 'ok';
}
