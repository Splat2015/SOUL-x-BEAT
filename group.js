/* ==========================================================================
   SOUL x BEAT — group fights (story mode, 2026-12-03, approved plan): 2 or 3 enemies in one battle.
   Loaded after script.js / story.js; small hooks in both call in here (all guarded by GRP).

   How it works: script.js only knows ONE enemy (bi, BO, bhp, spare, plus ST.poison / ST.fight.tr / ST.fight.id in story.js).
   GRP keeps every enemy's own copy of those; grpUse(k) saves the current enemy's values and loads enemy k's, so all the
   existing single-enemy code (CHECK, ACTs, damage, mercy, lowHp, flavor, poison...) works on whichever enemy is loaded.

   - Each enemy stands in a fixed slot (GRP_SLOTS) with its own name + HP + MERCY bars above it. Beaten ones leave
     their spot empty; the others never move.
   - FIGHT / ACT: choose a target (names only; yellow = can be spared). One left: still shown, nothing to choose.
     Co-op: each player picks their own target (stored in their pick as e).
   - SPARE spares every enemy whose MERCY is full (or that is at low HP, like single fights).
   - Every standing enemy attacks in the same turn; with more of them each attack is lighter (GRP_DENS, used by an
     enemy's own grpGen). Hazards carry their enemy (h.o) so a hit uses that enemy's ATK / trinket.
   - Killed: fades out. Spared: turns to its pure colors and slips away. The fight is won when none are left;
     rewards add up per enemy (grpStoryWin).
   A story fight becomes a group fight by starting it with startGroupFight(def) (def.members = [{ id, bi, def, bc, exp, sr }, ...]).
   ========================================================================== */

let GRP = null, hitFrom = null;
const GRP_SLOTS = { 1: [400], 2: [280, 520], 3: [200, 400, 600] };   // x of each enemy, by how many the fight starts with
const GRP_DENS = { 1: 1, 2: .7, 3: .55 };                            // how heavy each enemy's attack is, by how many are still standing
const GRP_KILL_T = 1, GRP_SPARE_T = 1.8;                              // seconds of the kill fade / the spare slip-away

function grpMake(def, trs) {
  const n = def.members.length;
  return {
    def, cur: 0, ti: 0, hitK: -1, actK: -1, flOn: 0,
    es: def.members.map((m, k) => ({
      ...m, k, x: GRP_SLOTS[n][k], hp: BOSSES[m.bi].hp, sp: 0, pois: 0, out: 0, outT: 0,
      tr: trs[k] || null,   // its Skill Trinket (rolled once per fight, grpStart)
    })),
  };
}
/* the loaded enemy's values back into its slot / enemy k's values into the globals */
function grpSave() { const e = GRP.es[GRP.cur]; e.hp = bhp; e.sp = spare; if (ST.fight) { e.pois = ST.poison; e.tr = ST.fight.tr; } }
function grpLoad(k) {
  const e = GRP.es[k];
  GRP.cur = k; bi = e.bi; BO = BOSSES[bi]; bhp = e.hp; spare = e.sp;
  if (ST.fight) { ST.poison = e.pois; ST.fight.tr = e.tr; ST.fight.id = e.id; }
}
function grpUse(k) { if (!GRP || k == null || k == GRP.cur) return; grpSave(); grpLoad(k); }
const grpAlive = () => GRP ? GRP.es.filter(e => !e.out) : [];
const grpCanSpare = e => e.sp >= 100 || (e.hp > 0 && e.hp <= BOSSES[e.bi].hp * .4);   // same rule as a single fight (lowHp)
/* the target picked in FIGHT / ACT (an index into GRP.es), or null outside group fights */
const grpT = () => GRP ? GRP.ti : null;
const grpCur = () => GRP ? GRP.cur : null;
/* run fn with each standing enemy loaded in turn (outside group fights: just once); story.js's end-of-turn poison / regen */
function grpEach(fn) {
  if (!GRP) { fn(); return; }
  const c = GRP.cur;
  grpAlive().forEach(e => { grpUse(e.k); fn(e); });
  grpUse(c);
}
/* co-op: load the enemy a player picked (pick.e); if it is gone by now, the first one still standing */
function grpAim(pick) {
  if (!GRP || !pick || pick.e == null) return;
  const e = GRP.es[pick.e];
  grpUse(e && !e.out ? e.k : (grpAlive()[0] || e).k);
}

/* called at the end of startBattle (script.js): a story fight with ST.fight.grp becomes a group fight (also on RETRY) */
function grpStart() {
  if (!(ST.fight && ST.fight.grp)) { GRP = null; return; }
  /* each enemy rolls its own Skill Trinket ONCE per fight; RETRY keeps the same ones, like a single fight (user 2026-12-07) */
  if (!ST.fight.grpTr) ST.fight.grpTr = ST.fight.grp.members.map(m => !BOSSES[m.bi].rat && Math.random() < TRINKET_AURA ? TRINKET_IDS[Math.floor(Math.random() * TRINKET_IDS.length)] : null);
  GRP = grpMake(ST.fight.grp, ST.fight.grpTr);
  hitFrom = null;
  grpLoad(0);
  curFl = GRP.def.intro;
}
/* story.js: start a group fight. def = { id, intro, fl?, members: [{ id, bi, def, bc, exp, sr }, ...] } */
function startGroupFight(def) {
  const s = cur();
  ST.fight = { id: def.members[0].id, grp: def, stolen: 0, tr: null, sewer: def.sewer || null };   // sewer: a sewer fight (sewer.js) goes back to the sewer room
  ST.fightItems = null;
  bi = def.members[0].bi; mode = s.np;
  AC && sfxGo();
  startBattle();
}

/* ---------- turn flow ---------- */
/* after damage (FIGHT, Salt, poison...): newly beaten enemies fade out; none left = won; else next(). Outside group fights: the old rule. */
function grpDone(next) {
  if (!GRP) { if (bhp <= 0) win(0); else next(); return; }
  grpSave();
  const now = performance.now();
  GRP.es.forEach(e => { if (!e.out && e.hp <= 0) { e.out = 'k'; e.outT = now;
    e.corpse = !!(BOSSES[e.bi].rat && typeof squareGeno == 'function' && squareGeno(cur())); } });   // a rat on the genocide route: no fade, it lies there bleeding (smiley.js ratDraw, user 2026-12-18)
  const al = grpAlive();
  if (!al.length) { GRP.lastSp = 0; win(0); return; }
  if (GRP.es[GRP.cur].out) grpUse(al[0].k);
  next();
}
/* MERCY > SPARE: every enemy that can be spared slips away. say = showMsg (or a co-op player's showMsgP) */
function grpSpare(next, say) {
  grpSave();
  const now = performance.now(), go = grpAlive().filter(grpCanSpare);
  if (!go.length) { mbT = now; next(); return; }   // nobody to spare: the MERCY bars flash red, like a single fight
  go.forEach(e => { e.out = 's'; e.outT = now; });
  const names = go.map(e => BOSSES[e.bi].n), list = names.length < 2 ? names[0] : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
  const al = grpAlive();
  (say || showMsg)('* You spared ' + grpCase(list) + '.', () => {
    if (!al.length) { GRP.lastSp = 1; win(1); return; }
    if (GRP.es[GRP.cur].out) grpUse(al[0].k);
    next();
  });
}
const grpCase = n => n.split(' ').map(w => w[0] + w.slice(1).toLowerCase()).join(' ');   // "SMILEY B" -> "Smiley B"
/* this turn's attacks: every standing enemy's, lighter when there are more of them; each hazard remembers its enemy (o) */
function grpGen() {
  const c = GRP.cur, al = grpAlive(), dens = GRP_DENS[al.filter(e => !BOSSES[e.bi].rat).length] || .5;   // harmless rats (smiley.js) don't make the others lighter
  let all = [];
  al.forEach(e => {
    grpUse(e.k);
    const B = BOSSES[e.bi], ev = B.grpGen ? B.grpGen(dens, e) : genA(e.bi, Math.random() < .5);
    ev.forEach(v => { v.o = e.k; });
    all = all.concat(ev);
  });
  grpUse(c);
  return all.sort((a, b) => a.b - b.b);
}
/* the boss's line before your turn: one of a random standing enemy's own lines (its low-HP / full-mercy ones included) */
function grpFl() {
  const c = GRP.cur, al = grpAlive();
  if (!al.length) return '';
  /* the Dumb Smiley's fight (user 2026-12-18): these extra lines are just more lines in the random pick, each as likely as any one
     of the others: the Cheese hint (live rats, you carry Cheese) and the Dumb Smiley laughing at dead rats (genocide route) */
  const extra = [], rats = al.filter(e => BOSSES[e.bi].rat), dead = GRP.es.filter(e => e.out == 'k' && e.corpse).length;
  if (rats.length && ratCheese()) extra.push(rats.length > 1 ? "* The rats sniff the air.\n* They're eyeing your Cheese." : "* The rat sniffs the air.\n* It's eyeing your Cheese.");
  if (dead && al.some(e => e.bi == SMD_BI)) extra.push(dead > 1 ? "* The Dumb Smiley chuckles at the Rats' silly positions.\n* It thinks they're being dramatic." : "* The Dumb Smiley chuckles at the Rat's silly position.\n* It thinks it's being dramatic.");
  if (extra.length) {
    const others = (GRP.def.fl || []).length + al.reduce((n, e) => n + (BOSSES[e.bi].fl || []).length, 0);
    const i = Math.floor(Math.random() * (others + extra.length));
    if (i < extra.length) return extra[i];
  }
  if (GRP.def.fl && Math.random() < .35) return GRP.def.fl[Math.floor(Math.random() * GRP.def.fl.length)];   // the group's own lines now and then
  grpUse(al[Math.floor(Math.random() * al.length)].k);
  GRP.flOn = 1; const t = pickFl(); GRP.flOn = 0;
  grpUse(c);
  return t;
}

/* ---------- target choice (S == 'tgt') ---------- */
function grpTgtOpen() { const al = grpAlive(); if (!al.length) return; if (!al.some(e => e.k == GRP.ti)) GRP.ti = al[0].k; }
function grpTgtMove(d) {
  const al = grpAlive(), j = al.findIndex(e => e.k == GRP.ti);
  if (al.length < 2) return;
  GRP.ti = al[(j + d + al.length) % al.length].k; sfxNav();
}
function grpTgtDraw() {
  grpAlive().forEach((e, j) => {
    const y = BY + 60 + j * 40;
    txt('* ' + BOSSES[e.bi].n, BX + 70, y, 24, grpCanSpare(e) ? '#ff0' : '#fff');
    if (e.k == GRP.ti) mSoul(BX + 40, y - 8);
  });
}

/* ---------- drawing ---------- */
const grpX = k => GRP && GRP.es[k] ? GRP.es[k].x : W / 2;
/* every enemy in its spot (beaten ones fade out there); pu = the beat pulse */
function grpDraw(pu) {
  const c = GRP.cur, now = performance.now(), RF = SET.reduceFlash;
  GRP.es.forEach(e => {
    let a = 1, dy = 0, pure = 0;
    if (e.out == 'k' && !e.corpse) { const u = (now - e.outT) / 1000 / GRP_KILL_T; if (u >= 1) return; a = 1 - u; dy = u * 10; }
    if (e.out == 's') { const u = (now - e.outT) / 1000 / GRP_SPARE_T; if (u >= 1) return; pure = 1; a = u < .4 ? 1 : 1 - (u - .4) / .6; dy = -u * 16; }
    grpUse(e.k);
    const hurt = bhurt > 0 && GRP.hitK == e.k && !e.out, happy = !e.out && S == 'msg' && hapT.includes(TXT) && GRP.actK == e.k;
    const ha = 1 - bhurt, sx = hurt && SET.shake && ha < .45 ? Math.sin(ha * 60) * 7 * (1 - ha / .45) : 0;
    if (e.tr && !e.out && S != 'win' && S != 'lose' && S != 'intro') drawAura(e.x, 95, ITEMS[e.tr].col);
    g.save(); g.globalAlpha *= a;
    const B = BOSSES[e.bi], low = !pure && (lowHp() || (e.out == 'k'));
    if (B.grpDraw) B.grpDraw(e, e.x + sx, 95 + dy, { pu: RF ? pu * .3 : pu, pure, hurt, low, happy });
    else drawBoss(e.bi, e.x + sx, 95 + dy, RF ? pu * .3 : pu, .6, pure, hurt, low, happy, 0);
    g.restore();
  });
  grpUse(c);
}
/* above each standing enemy: name, HP bar, MERCY bar (+ POISONED); the song credit goes in the top right corner */
function grpHud() {
  const now = performance.now(), mn = mbT ? now - mbT : 9e9, rd = mn < 1200 && (SET.reduceFlash || Math.floor(mn / 200) % 2 == 0);
  GRP.es.forEach(e => {
    if (e.out) return;
    const B = BOSSES[e.bi], x = e.x - 60, hp = e.k == GRP.cur ? bhp : e.hp, sp = e.k == GRP.cur ? spare : e.sp, pois = e.k == GRP.cur && ST.fight ? ST.poison : e.pois;
    txt(B.n, e.x, 22, 14, (sp >= 100 || (hp > 0 && hp <= B.hp * .4)) ? '#ff0' : '#fff', 'center', 190);
    g.fillStyle = '#600'; g.fillRect(x, 28, 120, 9); g.fillStyle = PINK; g.fillRect(x, 28, 120 * Math.max(0, hp) / B.hp, 9);
    txt('HP', x - 6, 37, 10, '#fff', 'right');
    const mc = rd ? '#f33' : '#ff0';
    g.fillStyle = rd ? '#8a1c1c' : '#442'; g.fillRect(x, 40, 120, 6); g.fillStyle = mc; g.fillRect(x, 40, 1.2 * sp, 6);
    txt('MERCY', x - 6, 47, 9, mc, 'right');
    if (pois > 0 && ['menu', 'tgt', 'sub', 'ptg', 'atk', 'slash', 'msg', 'dodge'].includes(S)) txt('POISONED ' + pois, e.x, 60, 11, '#b45bff', 'center');
  });
  const b = BOSSES[GRP.es[0].bi];
  /* top right corner (user, 2026-12-06): one line "Song: X", reaching left as far as the 3rd enemy's HP bar end (x 660) allows */
  txt('Song: ' + b.song, W - 10, 20, 12, '#777', 'right', 125, 1);
  if (b.artist) txt('(Artist: ' + b.artist + ')', W - 10, 36, 10, '#666', 'right', 125, 1);   /* "Artist:" like solo fights (user 2026-12-16) */
}

/* ---------- winning: rewards add up per enemy ---------- */
function grpStoryWin(s) {
  grpSave();
  let exp = 0, bc = 0, sr = 0, drop = '';
  const oldLv = s.lv;
  GRP.es.forEach(e => {
    if (e.out == 'f') return;   // a rat that fled (smiley.js): no rewards
    bc += e.bc || 0; sr += e.sr || 0;
    if (e.out == 'k') exp += killExp(s, e);
    const f = s.foes[e.id];   // enemies with a record (none yet: the Smileys will decide)
    if (f) { if (e.out == 's') f.sp = 1; else f.k = Math.min(3, f.k + 1); }
    if (e.out == 's' && starRage(s)) s.seen.rageoff = 1;
    if (e.tr) { s.held.push(e.tr); drop += '\n* ' + grpCase(BOSSES[e.bi].n) + ' dropped the ' + ITEMS[e.tr].name + '!'; }
  });
  if (s.well.st == 1) s.well.st = 2;
  shopDealRoll(s);
  ST.fightItems = null;
  s.exp += exp; s.coins += bc; s.relics += sr;
  s.lv = lvFromExp(s.exp);
  keepHp(maxHp(s.lv) - maxHp(oldLv), maxSp(s.lv) - maxSp(oldLv) + SP_PER_FIGHT);
  storySave();
  return '* YOU WON!\n* You earned ' + exp + ' EXP, ' + bc + ' BC and ' + sr + ' SR.' + (s.lv > oldLv ? '\n* You leveled up.' : '') + drop + storyBreaks().map(t => '\n' + t).join('');
}

/* ==========================================================================
   PLACEHOLDER enemies for testing group fights (until the Smileys are designed): story-only, never on any card.
   Each: a pink cloak with a round mask (pure = brown cloak, yellow mask), 60 HP, simple attacks built for groups.
   Start one with grpTest(n) (n = 1..3) from the console in Story mode (a file must be open).
   ========================================================================== */
const GRP_TEST_BI = BOSSES.length;   // the three test enemies are the last BOSSES entries
['A', 'B', 'C'].forEach((L, k) => {
  BOSSES.push({
    n: 'TEST ' + L, d: 'EASY', dc: '#7dff3d', hp: 60, bpm: 132, key: 60, gen: 'chip', song: 'Sunny Square', genre: 'Chiptune', dmg: 5, warn: 2, bn: 8, rs: 200, rn: 6, act: 35, story: 1,
    intro: '', chk: '* TEST ' + L + ' - 5 ATK 2 DEF\n* DIFFICULTY: EASY\n* A placeholder for group fights.',
    fl: ['* Test ' + L + ' wobbles in place.', '* Test ' + L + ' hums a test tone.', '* Test ' + L + ' is waiting for its real design.'],
    grpDraw: grpTestDraw, grpGen: grpTestGen(k),
  });
  const i = GRP_TEST_BI + k;   // the side tables are indexed like BOSSES
  ACTS[i] = ([
    { n: 'Wave', m: 35, t: '* You wave at Test ' + L + '.\n* It waves back, a little shy.' },
    { n: 'Poke', m: 0, t: '* You poke Test ' + L + '.\n* It did not like that.', t2: "* Test " + L + "'s ATTACK increases!", adj: 2 },
  ]);
  LOWFL[i] = ['* Test ' + L + ' is flickering.', '* Test ' + L + "'s mask is cracking."];
  MERCYFL[i] = '* Test ' + L + " doesn't want to fight anymore.";
  PUREC[i] = '#ffd23f';
  FOE_NAMES['test' + L.toLowerCase()] = 'Test ' + L;
});
function grpTestDraw(e, x, y, o) {
  const t = performance.now() / 1000, by = y + 70 + (SET.reduceFlash ? 0 : Math.sin(t * 2 + e.k) * 2) + (o.hurt ? Math.sin(t * 60) * 2 : 0);
  g.fillStyle = o.pure ? '#8a6a4a' : '#ff2e88';
  g.beginPath(); g.moveTo(x - 30, by); g.lineTo(x - 19, by - 60); g.lineTo(x + 19, by - 60); g.lineTo(x + 30, by); g.closePath(); g.fill();   // cloak
  g.beginPath(); g.arc(x, by - 72, 23, 0, 7); g.fill();   // hood
  g.fillStyle = o.pure ? '#ffd23f' : '#ff86bd'; g.beginPath(); g.arc(x, by - 70, 16, 0, 7); g.fill();   // mask
  g.fillStyle = '#111';
  g.beginPath(); g.ellipse(x - 5, by - 74, 2.3, 4.5, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 5, by - 74, 2.3, 4.5, 0, 0, 7); g.fill();
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath();
  if (o.low && !o.happy) g.arc(x, by - 60, 6, Math.PI + .4, -.4); else g.arc(x, by - 69, o.happy ? 8 : 7, .3, Math.PI - .3);   // frown at low HP
  g.stroke();
  if (o.low) { g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 6, by - 84); g.lineTo(x + 2, by - 76); g.lineTo(x + 8, by - 70); g.stroke(); }   // a crack
  g.fillStyle = '#666'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.fillText('placeholder', x, by + 13);
}
/* test attacks: A = rain of pellets, B = sideways pellets, C = warned bars; dens thins them out */
function grpTestGen(k) {
  return dens => {
    const e = [], r = Math.random, n = Math.max(3, Math.round(16 * dens));
    for (let j = 0; j < n; j++) {
      const b = 2 + j * (34 / n);
      if (k == 0) e.push({ b, t: 'b', x: BX + 30 + r() * (BW - 60), y: BY - 10, vx: 0, vy: 160, r: 8 });
      else if (k == 1) { const L = r() < .5; e.push({ b, t: 'b', x: L ? BX - 10 : BX + BW + 10, y: BY + 25 + r() * (BH - 50), vx: L ? 170 : -170, vy: 0, r: 8 }); }
      else if (j % 2 == 0) e.push({ b, t: 'rect', x: BX + 20 + r() * (BW - 92), y: BY, w: 52, h: BH, warn: 1.6, dur: .5 });
    }
    return e;
  };
}
/* console test: grpTest(3) = a fight against Test A, B and C (2 DEF, 20 BC / 30 EXP / 1 SR each) */
function grpTest(n) {
  if (ST.slot < 0 || !cur()) return 'Open a story file first.';
  const L = ['a', 'b', 'c'];
  startGroupFight({ id: 'test', intro: '* ' + ['One test enemy blocks the way.', 'Two test enemies block the way.', 'Three test enemies block the way.'][(n || 3) - 1],
    fl: ['* The test enemies huddle together.'],
    members: L.slice(0, n || 3).map((x, k) => ({ id: 'test' + x, bi: GRP_TEST_BI + k, def: 2, bc: 20, exp: 30, sr: 1 })) });
  return 'ok';
}
