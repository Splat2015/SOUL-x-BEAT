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
   Still to come: his attacks (Part 3), stats / ACTs / text (Part 4), his card and rewards in Triangle Village (Part 5).
   Test: wwTest() in the console starts a plain fight with him (placeholder attacks until Part 3).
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
  tupFill('M86 106 C82 118 72 126 62 130 C72 120 76 112 78 104 Z', c.d);   /* flipper */
  /* the eye, when his shades are knocked off it */
  if (st == 'hurt') { tupStroke('M121 71 L130 75 L121 79', c.k, 2.4); tupStroke('M118 66 C114 62 116 58 120 58', c.k, 1.6); }
  if (st == 'low') { tupFill('M121 70 C124 65 132 65 135 70 Z', c.k); tupStroke('M119 69 L137 69', c.d, 2.4); }
  /* sunglasses */
  g.save();
  if (st == 'hurt') { g.translate(5, -15); g.translate(130, 74); g.rotate(tupR(-18)); g.translate(-130, -74); }
  if (st == 'low') { g.translate(3, 10); g.translate(130, 74); g.rotate(tupR(10)); g.translate(-130, -74); }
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
function drawWonderWhale(pure, hurt, low, card) {
  const t = performance.now() / 1000, RF = SET.reduceFlash, still = card || RF, c = pure ? WW_PURE : WW_PK;
  const st = pure ? null : hurt ? 'hurt' : low ? 'low' : null, tt = still ? 0 : t;
  const bob = still ? 0 : Math.sin(t * 2) * (st == 'low' ? 1.5 : 3);   /* he bobs on his water */
  g.save();
  if (card) { g.scale(WW_CARD, WW_CARD); g.translate(-80, -88); }
  else { g.translate(0, WW_DY); g.scale(WW_SC, WW_SC); g.translate(-80, -154); }
  if (!card) tupEll(80, 156, 44, 4, '#141414');   /* his shadow on the floor, well under the water */
  g.save(); g.translate(0, still ? 0 : Math.sin(t * 2 + .9) * 1.2); wwSwoosh(c, st, tt); g.restore();
  g.save(); g.translate(0, bob);
  if (st == 'hurt') { g.translate(-5, -2); g.translate(88, 88); g.rotate(tupR(-4)); g.translate(-88, -88); }
  if (st == 'low') { g.translate(0, 4); g.translate(88, 88); g.rotate(tupR(7)); g.translate(-88, -88); }
  g.translate(0, -4); g.translate(0, 88); g.scale(1, .84); g.translate(0, -88);   /* slimmer (user) */
  wwWhale(c, { st, flap: still ? 0 : Math.sin(t * 3) * (st == 'low' ? 2 : 5) });
  g.restore();
  g.restore();
}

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

/* ---------- picking this turn's attack ---------- */
let wwLast = -1, wwForce = null;
function wwGen(e, r) {
  let k = 0;   /* only Blowhole Geysers so far (Surf's Up and Horn Drill come next) */
  if (wwForce != null) { k = wwForce; wwForce = null; }
  wwLast = k; const low = lowHp();
  if (k == 0) wwgGen(e, r, low);
  BOSSES[WW_BI].tl = WW_TL;
}

/* ---------- the boss ---------- */
/* Part 1-2 only: art and song. hp / dmg / text are placeholders (drafted by Claude, not approved) until Part 4; no ACTs or village card yet. */
BOSSES.push({ n: 'WONDER WHALE', d: 'NORMAL', dc: '#ff0', hp: 190, bpm: 120, mp3: 'wonderwhale', off: .0201, introBeats: 0, loopBeats: 224, song: 'Move Your Body', artist: 'Sabrepulse',   /* Part 2 (user's pick 2026-12-21): song-wonderwhale.js, music.js 'wonderwhale' */
  dmg: 11, warn: 2, bn: 10, rs: 200, rn: 8, act: 35, story: 1,
  intro: '* Wonder Whale floats in on a swoosh of water.',
  fl: ['* Wonder Whale flips his hair back.'],
  chk: '* WONDER WHALE - 11 ATK 9 DEF\n* DIFFICULTY: NORMAL',
  tl: WW_TL, atkGen: wwGen, draw: drawWonderWhale, onStart() { wwLast = -1; this.tl = WW_TL; } });
const WW_BI = BOSSES.length - 1;
PUREC[WW_BI] = '#2aa79b';
/* placeholders (drafted by Claude) until Part 4 */
LOWFL[WW_BI] = ["* Wonder Whale's shades are cracked.", "* Wonder Whale's swoosh is starting to drip."];
MERCYFL[WW_BI] = '* Wonder Whale looks chill now.';

/* console test (any screen): wwTest() starts a plain (non-story) fight with 1 player */
function wwTest(k) {
  if (!AC) initAudio();
  bi = WW_BI; mode = 1; startBattle();
  wwForce = k != null ? k : null;
  return 'ok';
}
