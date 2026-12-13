/* ---------- CUSTOM files (the user's idea, 2026-12-12) ----------
   A CUSTOM button under COPY on the choose-a-file screen. The first press ever shows a spoiler warning (remembered in
   localStorage, not in a file), then: NEW FILE or EXISTING FILE, pick the file, and edit it.
   Round 1 (built): the button, the warning, new / existing, and the editor with PLAYERS (new files only), LV / EXP, BEAT COINS,
     SOUL RELICS, VILLAGES UNLOCKED and CURRENT VILLAGE, plus SAVE / CANCEL (HP and SP are refilled on save).
   Round 2 (built): ITEMS (the bag + any Storage Boxes, 8 slots each), KEY ITEMS (on / off), GEAR (each player's weapon and armor),
     STORAGE BOXES (0-2). Each opens its own page; DONE (or X) goes back. New picks are at full DUR with no trinket;
     anything already in the file keeps its DUR / trinket until you change that slot.
   Round 3 (built): ENEMIES, one village at a time (SHOWING): each mini boss NOT FOUGHT / SPARED / KILLED x1-3 / SPARED, THEN
     KILLED x1-3, each Soulcerer NOT FOUGHT / SPARED / KILLED (a beaten Soulcerer unlocks the next village). On save, a wiped-out
     village gets its genocide state (seen.geno<n>: vendors gone), and any other village gets it cleared.
   Not editable on purpose: one-time story events, shop stock, Daxter's repairs.
   Hooks in story.js: ROW_CUSTOM on the file screen, ST.act 'customNew' / 'customOld' (picking the file), ST.scr 'custom'. */
const CU_WARN_KEY = 'soulxbeat-custom-warned';
const CU_MAXN = 99999;   // BEAT COINS / SOUL RELICS cap
const CU_MAXEXP = 999999;
const CUSTOM_Y = 478;   // the CUSTOM button, under COPY
const CU = { mode: null, page: 'main', i: 0, s: null, k: -1, isNew: 0, unl: 1, hold: null, inv: null, bag: 0, back: 0, vil: 0 };
const cuVMax = () => { let n = 1; while (n < VILLAGE_COUNT && VILLAGES[n + 1]) n++; return n; };   // villages that exist so far
const cuWarned = () => { try { return localStorage.getItem(CU_WARN_KEY) == '1'; } catch (e) { return false; } };
const cuClamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* what each slot can hold, in item-list order ('' = empty / none) */
const CU_ITEM_IDS = () => ['', ...Object.keys(ITEMS_RAW)];
const CU_GEAR_IDS = type => ['', ...Object.keys(ITEMS_RAW).filter(id => ITEMS_RAW[id].type == type)];
const CU_BAGS = ['BAG', ...BOX_TABS];   // ITEMS page tabs: the 8 carried items, then BOX I / BOX II

/* the CUSTOM button */
function customStart() {
  if (cuWarned()) { AC && sfxSel(); customWhich(); return; }
  askYesNo('SPOILER WARNING', ["Custom files can show enemies, villages", "and items you haven't found yet.", 'Continue?'],
    () => { try { localStorage.setItem(CU_WARN_KEY, '1'); } catch (e) {} customWhich(); });
}
function customWhich() { ST.act = null; ST.scr = 'custom'; CU.mode = 'which'; CU.i = 0; }
function customPickFile(isNew) {
  if (!isNew && ST.saves.every(s => !s)) { storyErr('There are no files to customize.'); return; }
  const k = isNew ? Math.max(0, ST.saves.findIndex(s => !s)) : ST.saves.findIndex(s => s);
  ST.scr = 'slots'; ST.act = isNew ? 'customNew' : 'customOld'; ST.i = k; ST.j = 0; AC && sfxSel();
}
/* a file was picked on the file screen (story.js fileChosen) */
function customFile(k) {
  const s = ST.saves[k], n = 'File ' + (k + 1);
  if (ST.act == 'customOld') {
    if (!s) { storyErr(n + ' is empty.'); return; }
    customEdit(k, cleanSave(JSON.parse(JSON.stringify(s))), 0);
  } else {
    const go = () => customEdit(k, newSave(1), 1);
    if (s) askYesNo('REPLACE ' + n.toUpperCase() + '?', [n + ' will be replaced by the', 'new custom file when you save it.'], go);
    else go();
  }
}
const cu8 = a => [...a.slice(0, 8), ...Array(Math.max(0, 8 - a.length)).fill('')];
function customEdit(k, s, isNew) {
  ST.act = null; ST.scr = 'custom'; ST.msgT = 0;
  CU.mode = 'edit'; CU.page = 'main'; CU.s = s; CU.k = k; CU.isNew = isNew; CU.i = 0; CU.hold = null; CU.bag = 0;
  CU.vil = Math.max(0, cuEnemyVils().indexOf(s.village));   // ENEMIES starts on the file's own village
  CU.inv = [cu8(s.items), cu8(s.box[0] || []), cu8(s.box[1] || [])];   // 8 slots each ('' = empty); packed together again on save
  let u = 1; while (u < cuVMax() && s.seen['done' + u]) u++;   // unlocked = every earlier village completed
  CU.unl = Math.max(u, s.village);
  AC && sfxGo();
}
const cuPlayer = k => CU.s.players[k] || (CU.s.players[k] = starterPlayer());   // a player added with PLAYERS starts with the starter gear

/* ---------- the editor's rows (per page) ---------- */
const cuVName = n => VILLAGES[n].name;
const cuItemName = e => !e ? '- EMPTY -' : ITEMS[e].name + (ITEMS[e].dur && durOf(e) < ITEMS[e].dur ? ' (' + durOf(e) + ')' : '') + (trinketOf(e) ? ' +' + ITEMS[trinketOf(e)].name.split(' ')[0] : '');
/* step through a list from the slot's current item (a worn / trinketed item counts as its plain id) */
const cuCycle = (list, e, d) => list[(list.indexOf(e ? baseId(e) : '') + d + list.length) % list.length];
/* ENEMIES (round 3): [shown, sp, k]. A mini boss can also be spared first and killed afterwards (the game allows rematches);
   that cancels the village's genocide route. A Soulcerer is one fight only. */
const CU_MINI_OPTS = [['NOT FOUGHT', 0, 0], ['SPARED', 1, 0], ['KILLED x1', 0, 1], ['KILLED x2', 0, 2], ['KILLED x3', 0, 3],
  ['SPARED, THEN KILLED x1', 1, 1], ['SPARED, THEN KILLED x2', 1, 2], ['SPARED, THEN KILLED x3', 1, 3]];
const CU_SOUL_OPTS = [['NOT FOUGHT', 0, 0], ['SPARED', 1, 0], ['KILLED', 0, 1]];
const cuFoeOpt = (st, opts) => Math.max(0, opts.findIndex(o => o[1] == (st.sp ? 1 : 0) && o[2] == Math.min(st.k, opts == CU_SOUL_OPTS ? 1 : 3)));
const cuEnemyVils = () => { const r = []; for (let n = 1; n <= cuVMax(); n++) if (VILLAGES[n].foes.length) r.push(n); return r; };
const cuFoeCount = () => { const all = cuEnemyVils().flatMap(n => villageFoes(VILLAGES[n])); return all.filter(f => CU.s.foes[f.id].k || CU.s.foes[f.id].sp).length + ' / ' + all.length + ' FOUGHT'; };
/* the village's genocide route (same rule as story.js genoRoute): every mini boss killed 3 times, none ever spared */
const cuGeno = (s, n) => { const v = VILLAGES[n]; return !v.soon && v.foes.length > 0 && v.foes.every(f => s.foes[f.id].k >= 3 && !s.foes[f.id].sp); };
function cuOpen(page) { return () => { CU.page = page; CU.back = CU.i; CU.i = 0; CU.hold = null; AC && sfxSel(); }; }
function cuDone() { CU.page = 'main'; CU.i = CU.back; CU.hold = null; AC && sfxSel(); }
function cuRows() {
  const s = CU.s, r = [];
  if (CU.page == 'items') {
    if (CU.bag > s.boxes) CU.bag = 0;   // that box was taken away with STORAGE BOXES
    r.push({ l: 'SHOWING', v: () => CU_BAGS[CU.bag], adj: d => { CU.bag = cuClamp(CU.bag + d, 0, s.boxes); } });
    const inv = CU.inv[CU.bag];
    for (let k = 0; k < 8; k++) r.push({ l: 'SLOT ' + (k + 1), v: () => cuItemName(inv[k]), adj: d => { inv[k] = cuCycle(CU_ITEM_IDS(), inv[k], d); } });
    r.push({ l: 'DONE', btn: cuDone });
    return r;
  }
  if (CU.page == 'enemies') {
    const vs = cuEnemyVils();
    r.push({ l: 'SHOWING', v: () => cuVName(vs[CU.vil]), adj: d => { CU.vil = cuClamp(CU.vil + d, 0, vs.length - 1); } });
    villageFoes(VILLAGES[vs[CU.vil]]).forEach(f => {
      const soulc = f === VILLAGES[vs[CU.vil]].soulcerer, opts = soulc ? CU_SOUL_OPTS : CU_MINI_OPTS, st = s.foes[f.id];
      r.push({ l: (soulc ? f.name : FOE_NAMES[f.id] || f.id).toUpperCase(), v: () => opts[cuFoeOpt(st, opts)][0],
        adj: d => { const o = opts[cuClamp(cuFoeOpt(st, opts) + d, 0, opts.length - 1)]; st.sp = o[1]; st.k = o[2];
          if (soulc && (st.sp || st.k)) CU.unl = Math.max(CU.unl, Math.min(cuVMax(), vs[CU.vil] + 1)); } });   // a beaten Soulcerer completes its village: the next one unlocks
    });
    r.push({ l: 'DONE', btn: cuDone });
    return r;
  }
  if (CU.page == 'keys') {
    Object.keys(KEY_ITEMS).forEach(id => r.push({ l: KEY_ITEMS[id].name.toUpperCase(), v: () => s.keys.includes(id) ? 'YES' : 'NO',
      adj: () => { s.keys = s.keys.includes(id) ? s.keys.filter(x => x != id) : [...s.keys, id]; } }));
    r.push({ l: 'DONE', btn: cuDone });
    return r;
  }
  if (CU.page == 'gear') {
    for (let k = 0; k < s.np; k++) ['weapon', 'armor'].forEach(t => r.push({ l: 'P' + (k + 1) + ' ' + t.toUpperCase(), v: () => cuItemName(cuPlayer(k)[t]).replace('- EMPTY -', '- NONE -'),
      adj: d => { const p = cuPlayer(k); p[t] = cuCycle(CU_GEAR_IDS(t), p[t], d) || null; } }));
    r.push({ l: 'DONE', btn: cuDone });
    return r;
  }
  if (CU.isNew) r.push({ l: 'PLAYERS', v: () => s.np, adj: d => { s.np = cuClamp(s.np + d, 1, 4); } });
  r.push(
    { l: 'LV', v: () => s.lv, adj: d => { s.lv = cuClamp(s.lv + d, 1, MAX_LV); s.exp = EXP_TABLE[s.lv - 1]; } },
    { l: 'EXP', v: () => s.exp, big: 1, adj: d => { s.exp = cuClamp(s.exp + d, 0, CU_MAXEXP); s.lv = lvFromExp(s.exp); } },
    { l: 'BEAT COINS', v: () => s.coins, big: 1, adj: d => { s.coins = cuClamp(s.coins + d, 0, CU_MAXN); } },
    { l: 'SOUL RELICS', v: () => s.relics, big: 1, adj: d => { s.relics = cuClamp(s.relics + d, 0, CU_MAXN); } },
    { l: 'VILLAGES UNLOCKED', v: () => CU.unl == 1 ? 'STAR VILLAGE ONLY' : 'UP TO ' + cuVName(CU.unl), adj: d => { CU.unl = cuClamp(CU.unl + d, 1, cuVMax()); s.village = Math.min(s.village, CU.unl); } },
    { l: 'CURRENT VILLAGE', v: () => cuVName(s.village), adj: d => { s.village = cuClamp(s.village + d, 1, CU.unl); } },
    { l: 'ITEMS', v: () => CU.inv[0].filter(Boolean).length + ' / 8   (ENTER)', btn: cuOpen('items') },
    { l: 'KEY ITEMS', v: () => s.keys.length + ' / ' + Object.keys(KEY_ITEMS).length + '   (ENTER)', btn: cuOpen('keys') },
    { l: 'GEAR', v: () => '(ENTER)', btn: cuOpen('gear') },
    { l: 'ENEMIES', v: () => cuFoeCount() + '   (ENTER)', btn: cuOpen('enemies') },
    { l: 'STORAGE BOXES', v: () => s.boxes, adj: d => { s.boxes = cuClamp(s.boxes + d, 0, MAX_BOXES); } },
    { l: 'SAVE', btn: customSave },
    { l: 'CANCEL', btn: customCancel },
  );
  return r;
}
/* the step for a held Left / Right on a big number: 1, then 10, 100, 1000 the longer it's held */
const cuStep = n => n > 40 ? 1000 : n > 24 ? 100 : n > 10 ? 10 : 1;
function cuAdj(dir, n) {
  const row = cuRows()[CU.i];
  if (!row || !row.adj) return;
  const before = row.v();
  row.adj(dir * (row.big ? cuStep(n) : 1));
  if (row.v() !== before) AC && sfxSel();
}
function customSave() {
  const s = CU.s, k = CU.k;
  for (let n = 1; n <= cuVMax(); n++) { if (n < CU.unl) s.seen['done' + n] = 1; else delete s.seen['done' + n]; }   // a village is unlocked once the one before it is complete
  s.seen['been' + s.village] = 1;   // you're already there: no arrival scene for it
  /* enemies: a wiped-out village is quiet with its vendors gone (as if its genocide scene had played); otherwise they're back.
     Star Village's extra mini boss ATK (starRage) restarts from scratch. */
  for (let n = 1; n <= cuVMax(); n++) { if (!VILLAGES[n].genoCut) continue; if (cuGeno(s, n)) s.seen['geno' + n] = 1; else delete s.seen['geno' + n]; }
  if (!(cuGeno(s, 1) && s.foes[VILLAGES[1].soulcerer.id].k > 0)) { delete s.seen.rage; delete s.seen.rageoff; }
  s.items = CU.inv[0].filter(Boolean);
  s.box = [CU.inv[1].filter(Boolean), CU.inv[2].filter(Boolean)];   // boxes you don't have (STORAGE BOXES) are emptied by cleanSave
  s.players = s.players.slice(0, s.np);
  const out = cleanSave(s);
  out.players.forEach(p => { p.hp = maxHp(out.lv); p.sp = maxSp(out.lv); });   // refilled
  ST.saves[k] = out; storySave();
  CU.mode = null; CU.s = null;
  storyGo('slots', k); AC && sfxGo(); storyMsg('Custom file saved to File ' + (k + 1) + '.', '#7dff3d');
}
function customCancel() {
  askYesNo('LEAVE WITHOUT SAVING?', ['Your changes to this file will be lost.'], () => { CU.mode = null; CU.s = null; storyGo('slots', ROW_CUSTOM); });
}

/* ---------- input ---------- */
function customPress(c, is) {
  if (CU.mode == 'which') {
    if (is(U) || is(Dn)) { CU.i = (CU.i + (is(U) ? 2 : 1)) % 3; AC && sfxSel(); }
    else if (is(OK)) { if (CU.i == 2) customBackOut(); else customPickFile(CU.i == 0); }
    else if (is(NO)) customBackOut();
    return;
  }
  const rows = cuRows(), n = rows.length;
  if (is(U) || is(Dn)) { CU.i = (CU.i + (is(U) ? n - 1 : 1)) % n; CU.hold = null; AC && sfxSel(); }
  else if (is(L) || is(R)) { const dir = is(L) ? -1 : 1; CU.hold = { dir, t0: performance.now(), last: performance.now(), n: 0 }; cuAdj(dir, 0); }
  else if (is(OK)) {
    const r = rows[CU.i];
    if (r.btn) r.btn();
    else if (CU.page == 'keys') cuAdj(1, 0);   // Enter toggles a key item
    else { CU.i = rows.findIndex(x => x.l == 'SAVE' || x.l == 'DONE'); AC && sfxSel(); }   // Enter on a value: jump to SAVE / DONE
  }
  else if (is(NO)) { if (CU.page != 'main') cuDone(); else customCancel(); }
}
function customBackOut() { CU.mode = null; AC && sfxSel(); storyGo('slots', ROW_CUSTOM); }
/* holding Left / Right repeats (keyboard): starts after .4 s, then speeds up */
function cuHoldTick() {
  const h = CU.hold; if (!h) return;
  if (!(h.dir < 0 ? L : R).some(k => keys[k])) { CU.hold = null; return; }
  const now = performance.now();
  if (now - h.t0 > 400 && now - h.last > (CU.page == 'main' ? 70 : 130)) { h.last = now; h.n++; cuAdj(h.dir, h.n); }   // item lists step a bit slower, so you can stop on one
}

/* ---------- touch / mouse ---------- */
const CU_WHICH_Y = k => 200 + k * 110;
const CU_ROW_Y = k => 158 + k * 27;
function customTap(x, y, inR) {
  if (CU.mode == 'which') {
    for (let k = 0; k < 2; k++) if (inR(200, CU_WHICH_Y(k), 400, 86)) { if (CU.i == k) customPickFile(k == 0); else { CU.i = k; AC && sfxSel(); } return; }
    if (inR(W / 2 - 100, BACK_Y - 22, 200, 44)) { if (CU.i == 2) customBackOut(); else { CU.i = 2; AC && sfxSel(); } }
    return;
  }
  const rows = cuRows();
  for (let k = 0; k < rows.length; k++) {
    if (!inR(150, CU_ROW_Y(k) - 20, 500, 27)) continue;
    if (CU.i != k) { CU.i = k; AC && sfxSel(); return; }
    if (rows[k].btn) { rows[k].btn(); return; }
    cuAdj(x < 470 ? -1 : 1, 0);   // tap the left / right half of the value to change it
    return;
  }
}

/* ---------- drawing ---------- */
/* an item's stats line, the same wording as ITEM -> INFO in the village (story.js itemInfo) */
function cuItemKind(e) {
  const it = ITEMS[e], tn = trinketOf(e) ? ', ' + ITEMS[trinketOf(e)].name : '';
  return it.type == 'weapon' ? 'Weapon, +' + it.atk + ' ATK, DUR ' + durOf(e) + tn : it.type == 'armor' ? 'Armor, +' + it.def + ' DEF, DUR ' + durOf(e) + tn
    : it.type == 'trinket' ? 'Skill Trinket' : it.type == 'food' ? foodTxt(it) : it.type == 'potion' ? 'Potion, ' + it.short.toLowerCase()
    : it.type == 'gadget' ? (it.broken ? 'Gadget, broken' : 'Gadget, ' + durOf(e) + '/' + it.dur + ' charges') : 'Item';
}
function drawCustom() {
  cuHoldTick();
  if (CU.mode == 'which') {
    storyHeader('CUSTOM FILE', '#ff0');
    [['NEW FILE', 'Start a new file with your own settings.'], ['EXISTING FILE', 'Change the settings of a file you already have.']].forEach(([t, d], k) => {
      const y = CU_WHICH_Y(k), on = CU.i == k;
      g.fillStyle = '#000'; g.fillRect(200, y, 400, 86);
      g.strokeStyle = on ? '#ff0' : '#444'; g.lineWidth = on ? 4 : 2; g.strokeRect(200, y, 400, 86);
      if (on) soul(176, y + 43, '#19e3ff');
      txt(t, W / 2, y + 38, 22, on ? '#ff0' : '#888', 'center', 360, true);
      txt(d, W / 2, y + 66, 14, on ? '#fff' : '#666', 'center', 380, true);
    });
    backButton(CU.i == 2);
    drawMsg(545);
    txt('Up / Down choose    Enter / Z / A select    X / B back', W / 2, 575, 14, '#777', 'center');
    return;
  }
  const sub = { items: 'ITEMS', keys: 'KEY ITEMS', gear: 'GEAR', enemies: 'ENEMIES' }[CU.page];
  storyHeader('CUSTOM FILE ' + (CU.k + 1) + (CU.isNew ? '  ·  NEW' : '') + (sub ? '  ·  ' + sub : ''), '#ff0');
  cuRows().forEach((r, k) => {
    const y = CU_ROW_Y(k), on = CU.i == k;
    if (!r.v) {   // a button row: SAVE / CANCEL / DONE
      if (on) soul(W / 2 - 70, y - 6, '#19e3ff');
      txt(r.l, W / 2, y, 18, on ? '#ff0' : r.l == 'CANCEL' ? '#888' : '#7dff3d', 'center', 160, true);
      return;
    }
    if (on) soul(170, y - 6, '#19e3ff');
    txt(r.l, 192, y, 16, on ? '#ff0' : '#aaa', 'left', 220, true);
    const arrows = on && r.adj;
    txt((arrows ? '< ' : '') + r.v() + (arrows ? ' >' : ''), 640, y, 16, on ? '#fff' : '#ccc', 'right', 300, true);
  });
  const s = CU.s;
  if (CU.page == 'main') txt('HP ' + maxHp(s.lv) + '   SP ' + maxSp(s.lv) + '   (refilled when you save)', W / 2, 528, 13, '#777', 'center', 0, true);
  else if (CU.page == 'enemies') {   // the village's route, in yellow like the item stats
    const n = cuEnemyVils()[CU.vil], v = VILLAGES[n];
    txt(v.soon ? 'This village has no genocide route yet.' : cuGeno(s, n) ? 'Every mini boss killed 3 times, none spared: genocide route.'
      : 'Not the genocide route.', W / 2, CU_ROW_Y(cuRows().length) + 14, 15, cuGeno(s, n) && !v.soon ? '#ff5a5a' : '#ff0', 'center', 520, true);
  }
  else if (CU.page == 'items') {
    const e = CU.i >= 1 && CU.i <= 8 && CU.inv[CU.bag][CU.i - 1];
    if (e) txt(cuItemKind(e), W / 2, 438, 17, '#ff0', 'center', 500, true);   // the highlighted item's stats in yellow, e.g. "Weapon, +5 ATK, DUR 50" (user 2026-12-12: no box, no description)
    if (!s.boxes) txt('Storage Boxes: set STORAGE BOXES to fill them too.', W / 2, 538, 13, '#777', 'center', 0, true);
  }
  drawMsg(545);
  txt(CU.page == 'main' ? 'Up / Down choose    Left / Right change (hold: faster)    X / B cancel'
                        : 'Up / Down choose    Left / Right change    X / B done', W / 2, 575, 14, '#777', 'center');
}
