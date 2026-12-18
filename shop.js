/* ==========================================================================
   SOUL x BEAT — shops (story mode). Loaded after story.js and uses its helpers
   (cur, ST, ITEMS, storySave, askYesNo, storyErr, txt, soul, ...).

   The hub's SHOP button opens a choice of three shops ('shops' screen).
   The left one is Daniel's shop ('shop1'): it opens once you've traveled to
   Square Village. The other two are locked for now.
   ========================================================================== */

/* ---------- data ---------- */
const SHOP_NAMES = ["DANIEL'S SHOP", "LUCIA'S SHOP", '???'];
const shopOpen = (s, k) => k == 0 ? !!s.seen.been2 : k == 1 ? !!s.seen.been3 : false;   // Daniel's: once you've been to Square Village; Lucia's: Triangle Village

/* ---------- Lucia (the middle shop, 'shop2'; 2026-12-03, approved): a witch. Prices in Soul Relics.
   She buys back potions, Skill Trinkets and Milk (half her price, rounded down, min 1) and refuses everything else. ---------- */
const LUCIA_MENU = ['POTIONS', 'TRINKETS', 'ITEMS', 'SELL', 'EXIT'];
const SHOP2 = {
  POTIONS: [['spot', 3], ['hppot', 5], ['atkpot', 6], ['defpot', 4]],
  TRINKETS: [['speed', 8], ['thorns', 10], ['poison', 12], ['regen', 12], ['dash', 10], ['charm', 10], ['lucky', 12], ['focus', 10]],   // all she can stock (new four 2026-12-06, prices my draft); she shows LUCIA_TR_N of them at a time
  ITEMS: [['milk', 2], ['cheese', 2], ['crowbar', 25, 1]],   // [id, SR, key item]: the Crowbar goes to the KEY tab, sold once; Cheese added 2026-12-05
};
const SR_PRICE = {};
Object.values(SHOP2).forEach(L => L.forEach(([id, p]) => { SR_PRICE[id] = p; }));
/* her trinket shelf (user 2026-12-06): 4 random trinkets of the 8, a new set every 5 minutes (real time, saved in s.luTr = { at, ids }) */
const LUCIA_TR_N = 4, LUCIA_TR_MS = 5 * 60 * 1000;
function luciaTrinkets(s) {
  const now = Date.now(), L = s.luTr, all = SHOP2.TRINKETS.map(r => r[0]);
  if (!L || !(now >= L.at && now - L.at < LUCIA_TR_MS) || L.ids.length != LUCIA_TR_N || L.ids.some(id => !all.includes(id))) {
    const pool = all.slice(), ids = [];
    while (ids.length < LUCIA_TR_N && pool.length) ids.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    s.luTr = { at: now, ids: all.filter(id => ids.includes(id)) };   // kept in her usual order
    storySave();
  }
  return s.luTr.ids;
}
const luciaTrLeft = s => { const ms = s.luTr ? Math.max(0, LUCIA_TR_MS - (Date.now() - s.luTr.at)) : LUCIA_TR_MS, sec = Math.ceil(ms / 1000); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };
const luciaBuys = e => { const it = ITEMS[e]; return it.type == 'potion' || it.type == 'trinket' || baseId(e) == 'milk' || baseId(e) == 'cheese'; };
const luciaSellPrice = e => Math.max(1, Math.floor((SR_PRICE[baseId(e)] || 2) / 2));
const TRINKET_SHORT = { poison: 'Your hits poison the enemy (6 dmg x 3 turns)', speed: 'The wearer moves 30% faster', regen: 'The wearer heals 2 HP every turn', thorns: 'Hits on the wearer deal 2 back to the enemy',
  dash: 'The dash recharges twice as fast', charm: 'ACTs raise mercy by 5 more', lucky: '20% chance a hit deals double damage', focus: 'The wearer recovers 2 SP every turn' };
const LUCIA = {
  intro: [
    '* Ah! Fresh faces! Come in, come in.',
    "* I'm Lucia. Witch, brewer, occasional fortune teller.",
    '* Everything here costs Soul Relics. Coins are so... ordinary.',
    '* Now, what can I conjure up for you?',
  ],
  greet: [
    '* Back already? The cat said you\'d come.',
    '* Welcome back, dearie. Mind the bubbling.',
    '* Ooh, you again! My favorite little customer.',
  ],
  cat: {
    POTIONS: '* Freshly brewed. Mostly safe.',
    TRINKETS: '* Little charms with big tricks.',
    ITEMS: "* Odds and ends. Don't ask where they came from.",
    SELL: "* Got something brewed or enchanted? Let's see it.",
  },
  buy: '* Lovely! May it serve you wickedly well.',
  broke: "* Not enough Relics, dearie. Magic isn't free.",
  full: "* Your bag's overflowing. Make some room first.",
  crowbar: "* The crowbar? Heh. Going somewhere you shouldn't?",
  sold: "* Ooh, this'll do nicely. Here's your Relics.",
  refuse: "* Ugh, I don't want that. Try the cube-head fellow.",
  noRat: "* A rat? I'm not buying that, dearie. Though... it might make a good friend for my cat.",   // selling her the Tame Rat (2026-12-05)
  noGadget: "* A gadget? That's a tinkerer's toy, dearie, not a witch's.",   // selling her a gadget (the Metronomes; user's pick 2026-12-16)
  bye: "* Off you go. Don't step on any cracks.",
  noDead: "* Ugh, a dead rat? I don't deal in corpses, dearie. Put it away.",   // selling her the Dead Rat (approved 2026-12-18)
};
const isLucia = () => ST.scr == 'shop2';
function enterShop2() {
  const s = cur();
  ST.scr = 'shop2';
  if (s.seen.catfed) { delete s.seen.catfed; s.seen[Math.random() < .5 ? 'catpc' : 'catpp'] = 1; storySave(); }   // fed last visit: now it holds a thank-you gift
  ST.shop = { mode: 'menu', menu: 'main', m: 0, cat: null, li: 0, top: 0, line: '', t0: 0, pages: null, pi: 0, after: null,
    onCat: 0, think: !catGift(s) && Math.random() < CAT_THINK, happy: 0, narr: 0 };   // the cat: highlighted / dreaming of milk this visit / fed this visit
  const wants = ['milk', 'cheese', 'rat'];   // picky (2026-12-05): ONE craving per visit; it keeps craving rats even with its rat friend (user's call)
  ST.shop.want = wants[Math.floor(Math.random() * wants.length)];
  AC && sfxGo();
  if (!s.seen.lucia) shopTalk(LUCIA.intro, () => { s.seen.lucia = 1; storySave(); shopSay(''); });
  else shopSay(LUCIA.greet[Math.floor(Math.random() * LUCIA.greet.length)]);
}
/* ---------- Lucia's black cat (2026-12-03, approved): Left from her menu highlights it (or click it), Enter / click again interacts.
   About 1 visit in 3 it dreams of milk (thought bubble). Give it Milk: happy for the rest of the visit, and next visit it holds a
   random Pure Candy or Pink Pie for you (s.seen.catfed -> catpc / catpp). Items full: it keeps holding the gift. ---------- */
const CAT_THINK = 1 / 3;
const catGift = s => s.seen.catpc ? 'pcandy' : s.seen.catpp ? 'ppie' : null;
const CAT_FLAVOR = [
  '* The cat stares at you, slowly blinking.\n* It seems to be judging your outfit.',
  '* The cat flicks its tail lazily.\n* It looks like it owns the place.',
  '* You reach out to pet the cat.\n* It allows it. Just this once.',
];
/* narration pages in her talk box (her mouth stays shut), then back on the highlighted cat */
function catSay(pages, after) { const P = ST.shop; P.narr = 1; shopTalk(pages, () => { P.narr = 0; shopSay(''); if (after) after(); }); }
function catPurr() { if (AC) for (let k = 0; k < 6; k++) tone(70 + (k % 2) * 8, T0() + k * .09, .08, 'sawtooth', .05); }
function catPick() {
  const P = ST.shop, s = cur(), gift = catGift(s);
  AC && sfxSel();
  if (gift) {
    const nm = ITEMS[gift].name;
    catSay(['* The cat is holding a ' + nm + ' in its mouth.\n* It wants you to have it.'], () => askYesNo('', ['Take the ' + nm + '?'], () => {
      if (itemsFull(s)) { catSay(['* Your items are full.']); return; }   // it keeps holding the gift
      s.items.push(gift); delete s.seen.catpc; delete s.seen.catpp; storySave(); shopChime();
      catSay(['* You got the ' + nm + '.\n* The cat looks proud of itself.']);
    }));
    return;
  }
  if (P.think && !P.happy) {   // dreaming of a snack: it takes Milk, Cheese or a Tame Rat (2026-12-05); asked one at a time, in that order
    const snacks = CAT_SNACKS.filter(([id]) => s.items.some(e => baseId(e) == id));
    if (!snacks.length) { catSay(["* The cat is dreaming about a snack.\n* You don't have any..."]); return; }
    const offer = i => {
      if (i >= snacks.length) { catSay(['* The cat looks disappointed.']); return; }
      const [id, pages] = snacks[i];
      askYesNo('', ['Give it your ' + ITEMS[id].name + '?'], () => {
        if (P.want && (id == 'drat' ? 'rat' : id) != P.want) { AC && tone(160, T0(), .18, 'square', .12, 90); catSay(['* The cat sniffs the ' + ITEMS[id].name + '...\n* ...and turns its nose up.']); return; }   // picky: not what it's dreaming of; it keeps dreaming, you keep the item
        if (id == 'drat') {   // the Dead Rat (genocide route, 2026-12-18): it eats it, shaken and sad; no purr, no gift, no rat friend
          s.items.splice(s.items.findIndex(e => baseId(e) == id), 1); P.sad = 1; P.think = 0; storySave();
          catSay(pages); P.shockPages = P.pages; return;   // these pages (and only these) show the shocked face
        }
        s.items.splice(s.items.findIndex(e => baseId(e) == id), 1); s.seen.catfed = 1; P.happy = 1; P.think = 0; P.fed = id;   // fed: what it ate decides what the rat friend does (cuddle / share the cheese / watch the milk)
        const share = id == 'cheese' && s.seen.catrat, rat2 = id == 'rat' && s.seen.catrat;   // it already has its rat friend: they share the Cheese / a second rat runs off
        if (id == 'rat') s.seen.catrat = 1;   // from now on the rat sits next to the cat
        storySave(); catPurr();
        catSay(share ? ['* The cat nibbles the Cheese.\n* It shares a bite with its rat friend.']
          : rat2 ? ['* The cat pounces on the rat!', '* ...The old rat scurries back to the sewers.\n* The new one snuggles in instead.'] : pages);
      }, () => offer(i + 1));
    };
    catSay(['* The cat is dreaming about a snack.'], () => offer(0));
    return;
  }
  if (P.sad) { catSay(['* The cat is staring at the floor.']); return; }   // it ate a Dead Rat this visit
  if (P.happy) { catSay(['* The cat is purring contentedly.\n* It looks very pleased with you.']); return; }   // fed this visit: just this line (user's pick)
  catSay([CAT_FLAVOR[Math.floor(Math.random() * CAT_FLAVOR.length)]]);
}
/* what the dreaming cat accepts, and what happens */
const CAT_SNACKS = [
  ['milk', ['* The cat laps up the Milk happily.\n* It purrs loudly.']],
  ['cheese', ['* The cat nibbles the Cheese.\n* It purrs loudly.']],
  ['rat', ['* The cat pounces on the rat!', "* ...They're curled up together now.\n* Best friends, apparently."]],
  ['drat', ['* The cat freezes. Its fur stands on end.', '* It stares at the Dead Rat for a long time...', '* ...then slowly, hesitantly, it eats it.\n* It looks sad.']],   // in place of a Tame Rat (approved 2026-12-18)
];
const CAT_BOX = { x: 80, y: 192, w: 92, h: 112 };   // where the cat is on screen (clicks)

function luciaRows(cat) {
  const s = cur();
  if (cat == 'SELL') return s.items.map(e => ({ id: e, name: ITEMS[e].name, price: luciaSellPrice(e), detail: shopDetail(e), no: !luciaBuys(e) }));
  return (cat == 'TRINKETS' ? luciaTrinkets(s).map(id => [id, SR_PRICE[id]]) : SHOP2[cat] || []).map(([id, p, key]) => key
    ? { key: id, name: KEY_ITEMS[id].name, price: p, sold: s.keys.includes(id), detail: 'Key item. Sold only once.' }
    : { id, name: ITEMS[id].name, price: p, detail: ITEMS[id].type == 'trinket' ? TRINKET_SHORT[id] : shopDetail(id) });
}
function luciaPick() {
  const P = ST.shop, s = cur(), r = shopRows(P.cat)[P.li], nope = () => AC && tone(160, T0(), .18, 'square', .12, 90);
  if (!r) return;
  if (P.cat == 'SELL') {
    if (r.no) { nope(); shopSay(baseId(r.id) == 'rat' ? LUCIA.noRat : baseId(r.id) == 'drat' ? LUCIA.noDead : ITEMS[baseId(r.id)].type == 'gadget' ? LUCIA.noGadget : LUCIA.refuse); return; }
    askYesNo('', ['Sell ' + (/^The /.test(r.name) ? '' : 'the ') + r.name,'for ' + r.price + ' SR?'], () => {
      s.items.splice(P.li, 1); s.relics += r.price;
      storySave(); shopCoin(); shopSay(LUCIA.sold);
      if (!s.items.length) { P.mode = 'menu'; return; }
      P.li = Math.min(P.li, s.items.length - 1);
    });
    return;
  }
  if (r.sold) { storyErr('You already have the ' + r.name + '.'); return; }
  if (s.relics < r.price) { nope(); shopSay(LUCIA.broke); return; }
  if (!r.key && itemsFull(s)) { nope(); shopSay(LUCIA.full); return; }
  askYesNo('', ['Buy the ' + r.name, 'for ' + r.price + ' SR?'], () => {
    s.relics -= r.price;
    if (r.key) { s.keys.push(r.key); storyMsg('The ' + r.name + ' went to the KEY tab in ITEM.', '#7dff3d'); }
    else s.items.push(r.id);
    storySave(); shopChime(); shopSay(r.key == 'crowbar' ? LUCIA.crowbar : LUCIA.buy);
  });
}
/* his menu: BUY (opens the categories), DEALS, TALK (opens the topics), SELL, EXIT */
const MAIN_MENU = ['BUY', 'DEALS', 'TALK', 'SELL', 'EXIT'], BUY_MENU = ['WEAPONS', 'ARMOR', 'ITEMS', 'STORAGE', 'BACK'];
const talkMenu = () => [...DANIEL.topics.map(t => t.n), 'BACK'];
const shopMenu = () => isLucia() ? LUCIA_MENU : !ST.shop ? MAIN_MENU : ST.shop.menu == 'buy' ? BUY_MENU : ST.shop.menu == 'talk' ? talkMenu() : MAIN_MENU;
/* special deals: after each won fight there's a DEAL_CHANCE chance he gets one of his weapons / armor with a random Skill Trinket on it.
   One at a time (a new one replaces it), kept until bought; it costs the gear's BC price + DEAL_SR Soul Relics. */
const DEAL_CHANCE = .25, DEAL_SR = 5, DEAL_GEAR = ['tslinger', 'slap', 'bbonnet', 'wcloak'];
/* once you've traveled to Triangle Village: his new gear joins the deals, and the weaker Slap Strap and Block Bonnet drop out (the user's call) */
const DEAL_GEAR3 = ['tslinger', 'wcloak', 'synth', 'nwind'];
const dealGear = () => { const s = ST.slot >= 0 && cur(); return s && s.seen.been3 ? DEAL_GEAR3 : DEAL_GEAR; };
/* a deal he no longer offers (Slap Strap / Block Bonnet, after Triangle Village) is swapped for a new one when you open his shop */
function shopDealCheck(s) { if (s.deal && !dealGear().includes(baseId(s.deal))) { s.deal = newDeal(); storySave(); } }
function shopDealRoll(s) {
  if (!shopOpen(s, 0) || Math.random() >= DEAL_CHANCE) return;
  s.deal = newDeal();
}
/* a random deal (gear + trinket), never the same as `old` */
function newDeal(old) {
  let d, n = 0;
  const G = dealGear();
  do { d = withTrinket(G[Math.floor(Math.random() * G.length)], TRINKET_IDS[Math.floor(Math.random() * TRINKET_IDS.length)]); n++; } while (d == old && n < 20);
  return d;
}
const DEAL_REFRESH = 10;   // BC to swap the current deal for a new one
/* Daniel's stock: [item id, price in BC]. Storage Boxes aren't items: each gives +8 item slots (s.boxes). */
const SHOP1 = {
  WEAPONS: [['slap', 30], ['tslinger', 65]],
  ARMOR: [['bbonnet', 35], ['wcloak', 60]],
  ITEMS: [['smelon', 18], ['jerky', 24]],
  STORAGE: [['box1', 100], ['box2', 200]],
};
/* added next to SHOP1 once you've traveled to Triangle Village (s.seen.been3) */
const SHOP3 = {
  WEAPONS: [['synth', 95]],
  ARMOR: [['nwind', 95]],
  ITEMS: [['ssoda', 30], ['pwedge', 38]],
};
const shopStock = (s, cat) => (SHOP1[cat] || []).concat(s.seen.been3 && SHOP3[cat] || []);
const SHOP_BOXES = { box1: { name: 'Storage Box I', n: 1 }, box2: { name: 'Storage Box II', n: 2 } };
/* selling: half of what the item costs to buy (shop or stand price); items nobody sells go for 5 BC */
const BUY_PRICE = { pcandy: 12, ppie: 15, ndagger: 15, rvisor: 15, tslinger: 65, slap: 30, bbonnet: 35, wcloak: 60, smelon: 18, jerky: 24, synth: 95, nwind: 95, ssoda: 30, pwedge: 38 };
const SELL_DEFAULT = 5;
/* Daniel won't buy potions or Skill Trinkets (he knows someone who would, but won't say who), or gadgets (his own noGadget line) */
const noSell = e => ITEMS[e].type == 'potion' || ITEMS[e].type == 'trinket' || ITEMS[e].type == 'gadget' || ITEMS[e].type == 'dead';   // (the Dead Rat too, 2026-12-18)   // (gadgets too: one of a kind, 2026-12-07)
/* items he doesn't stock but pays a set price for (The Axel: 60 BC, user's pick 2026-12-04) */
const SELL_FIXED = { axel: 60 };
const sellPrice = e => { const f = SELL_FIXED[baseId(e)]; if (f) return f; const p = BUY_PRICE[baseId(e)]; return p ? Math.floor(p / 2) : SELL_DEFAULT; };

/* Daniel: a cube-headed guy with an axe and no patience */
const DANIEL = {
  intro: [   // first visit, one page each
    '* Oh. A customer. Wow.',
    "* Name's Daniel. Yes, my head is a cube. Hell no I'm not letting you touch it.",
    '* I sell stuff. You buy stuff. I get coins. Simple, right?',
    '* Welcome to my shop, I guess.',
  ],
  new3: [   // once, the first visit after you've traveled to Triangle Village: the new stock (drafted by Claude)
    '* Oh, look who it is. Perfect timing.',
    '* I just got a new shipment in. Fresh stuff. Shiny stuff.',
    "* There's a keyboard that fights, a jacket that glows, and some actual food for once.",
    "* Don't ask me how the keyboard works. I just sell it.",
    '* Go on. Take a look. Coins first, questions never.',
  ],
  greet: [   // later visits: one at random
    '* Back again? You must really like my face.',
    "* Oh good, you're back. My axe was getting lonely.",
    '* Welcome back. No refunds. Ever.',
  ],
  cat: {
    WEAPONS: '* Weapons. They hurt. A lot.',
    ARMOR: "* Protection. You're gonna need it. Trust me.",
    ITEMS: "* Food. It's good for you. Probably.",
    STORAGE: '* Boxes. For your stuff. Groundbreaking, I know.',
    SELL: "* Let's see what junk you've got.",
  },
  /* Square Village genocide route (all 8 mini bosses killed 3 times): scared, but he still sells to you.
     danLine(k) = the genocide version of line k when there is one (genoX for X) */
  genoIntro: [   // first visit
    '* Oh. A c-customer.',
    "* ...Name's Daniel. Look, I don't want any trouble.",
    "* I'll sell you whatever you want. Just... keep that weapon where I can see it.",
    '* W-welcome to my shop.',
  ],
  genoNew3: [   // the new stock (after Triangle Village), drafted by Claude
    "* Oh. It's y-you.",
    '* I... got a new shipment in. You can have first pick. Of course.',
    "* There's a keyboard. And a jacket. And some food.",
    "* Just... pay for it. Please. That's all I ask.",
  ],
  genoBye: "* B-bye. ...Take your time coming back. Really.",   // EXIT on the genocide route
  genoTalkHi: '* T-talk? ...Sure. Whatever you want.',
  genoBuy: '* Pleasure doing business... with you of course.',
  genoCat: '* ...',   // opening WEAPONS / ARMOR / ITEMS / STORAGE
  genoSellCat: "* S-selling? Sure. I'll take whatever you've got.",
  genoSold: "* H-here's your coins. All of them. Count 'em if you want.",
  genoDeals: "* D-deals? Yeah. I found something. It's yours if you want it.",
  genoNoDeal: "* N-no deals right now. Sorry. I'll find something, I promise.",
  genoDealBuy: "* It's yours. Don't ask where I got it. ...P-please.",
  genoNoSR: '* I... I need the relics for that one. Sorry. Really.',
  genoRefresh: '* R-right away. Let me look in the back.',
  genoNoSell: [   // SELL on a potion / Skill Trinket on the genocide route: he protects the gal
    "* S-sorry. I can't take potions or trinkets.",
    '* There\'s a gal who might, but... I\'m not telling you where she is.',
    '* Not after what you did.',
  ],
  genoNoGadget: [   // SELL on a gadget on the genocide route (user's pick 2026-12-16)
    "* N-not that. I can't take that.",
    '* Just keep it. Please.',
  ],
  genoTopics: [   // the same 3 topics on the genocide route: he's scared of you (on this route you've always met The Pretender)
    { n: 'YOURSELF', pages: [
      "* M-me? There's nothing to know about me. Honest.",
      "* I just sell stuff. That's all I do. I'm not a threat to anybody.",
      "* The axe? It's... it's just for chopping wood. I've never hurt anyone with it.",
      "* So you don't need to worry about me. Okay?",
    ] },
    { n: 'HELP', pages: [
      "* H-help? You don't need help. Not from me. Not from anybody.",
      '* ...Fine. Tips. Weapons and armor wear down. Food heals. My deals cost relics.',
      "* That's everything I know. I swear.",
    ] },
    { n: 'VILLAGE RESIDENTS', pages: () => (cur().seen.jackname = 1, storySave(), [   // (he names Jack here too)
      '* The residents?',
      '* ...You know what happened to them. Better than anyone.',
      "* Every door in the village is locked now. Nobody's coming out. Not while you're around.",
      '* ...Jack used to come by the shop every day.',
      "* He hasn't come by in a while.",
      "* You didn't see a guy in a brown scout cloak and a yellow smiley mask, did you?",
      "* ...Never mind. I don't want to know.",
      '* C-can we get back to business now?',
    ]) },
  ],
  genoGreet: [   // later visits: one at random
    "* Oh. It's you again. ...What can I get you?",
    "* D-don't mind the axe. It's just for show. Really.",
    '* Make it quick. Please.',
    "* I'll give you whatever you want. Just don't... you know.",
  ],
  buy: '* Pleasure doing business. Mostly the business part.',
  broke: '* Nice try. Come back with actual coins.',
  full: '* Your pockets are full. Did you try having fewer things?',
  sold: "* I'll take it. Don't expect me to be happy about it.",
  soldMilk: ["* Huh. Milk. Haven't had any since I was a little cube.", '* ...Not a word about this to anyone.'],   // 2 pages in his talk box   // selling him Milk (user's pick, 2026-12-03); genocide route keeps genoSold
  /* The Axel (locked 2026-12-04): he scoffs the first time you carry it in, then warms to it when you sell it to him.
     Afterwards it rests on his shoulder and his own axe hangs on the wall (s.seen.danaxel). Normal route only. */
  axelSee: ['* ...Hold on. Is that supposed to be MY axe?', '* Pink edge. Name carved in the handle. Wow.', "* Somebody out there made a knockoff of me. I'm flattered. Barely."],
  soldAxel: ['* You want to sell me THIS? The cheap copy?', '* ...Huh. Good weight. Actually balanced.', "* And the edge glows. Mine doesn't glow.", "* ...Fine. It stays. The old one's getting a spot on the wall.", "* Don't look at me like that. It's called good taste."],
  noRat: '* Is that a RAT? Get it out of my shop.',   // selling him the Tame Rat (2026-12-05)
  axelHi: "* Oh. You again. Say hi to Axel. ...What? It's got a name.",
  axelWall: "* My old man's axe is up on the wall now. Retired. It earned it.",
  hoard: '* Out of boxes. You bought them all, you hoarder.',
  bye: "* Bye. Or don't. I'm not your mom.",
  deals: "* Special deals. It doesn't happen often.",
  noDeal: '* No deals today. Check back later, maybe.',
  dealBuy: "* Enjoy. No, I won't tell you where I got it.",
  noSR: '* No relics, no deal. Those are the rules.',
  refresh: '* Picky, huh? Fine. Let me dig around in the back.',
  /* TALK: 3 topics (menu label up to ~17 letters), each a list of pages in his talk box (or a function returning them). The user describes what he says. */
  talkHi: '* You wanna talk? Fine. Make it quick.',
  topics: [
    { n: 'YOURSELF', pages: () => [   // a few things about himself (his axe), then straight back to business
      '* Me? Huh. Nobody ever asks about me.',
      "* Not much to tell. I sell stuff. I like coins. That's about it.",
      '* The axe? Had it since I was a little cube. My old man handed it down to me.',
      '* We grew up together, me and this axe. Chopped my first log with it. Still sharp.',
      ...(cur().seen.danaxel ? [DANIEL.axelWall] : []),   // after you sold him The Axel
      "* ...Anyway. That's enough about me.",
      "* You've still got coins, right? Let's get back to business before you wander off.",
    ] },
    { n: 'HELP', pages: [   // he thinks you want a bodyguard, then gives tips on items and his deals
      '* Help? What, you want me to fight your battles for you?',
      "* Look, pal, I sell stuff. I don't do bodyguard work. My axe is for... other things.",
      "* ...Oh. You just want tips. Why didn't you say so?",
      "* Fine. Weapons and armor wear down every time you use 'em. Keep a spare.",
      '* Food heals you. Squaremelons are good for SP. Beat Jerky heals the most.',
      '* Win some fights and sometimes I dig up a special deal. Gear with a Skill Trinket stuck on it.',
      "* Costs coins plus a few Soul Relics. Don't like it? Pay me " + DEAL_REFRESH + " BC and I'll swap it.",
      "* Deals don't stick around, either. When a new one shows up, the old one's gone.",
      '* There. Now buy something.',
    ] },
    /* what happened to everyone; once you've fought The Pretender (metPretender), he goes on about his old friend Jack.
       He never calls him The Pretender: he describes Jack's old brown scout cloak and yellow smiley mask (the colors under the pink paint). */
    { n: 'VILLAGE RESIDENTS', pages: () => [
      "* The residents? ...Yeah. Things haven't been great around here.",
      '* Ever since that big corrupted thing showed up, folks started changing. Turning pink. Turning mean.',
      "* Some of 'em locked themselves in their houses. Others... well, you've probably met a few of 'em.",
      "* Even the statue in the middle of town's been acting off. Glowing all wrong.",
      "* Me? I'm still here. Somebody's gotta keep the shop open.",
      ...(metPretender(cur()) ? (cur().seen.jackname = 1, storySave(), [   // now you know his name (Jack's house: "Daniel says hi")
        "* ...There's one guy I keep thinking about, though. Jack.",
        '* We used to be good friends. He hung around the shop every day, back before all this.',
        "* Haven't seen him since the corruption hit. Not as himself, anyway.",
        '* You can\'t miss him. Always wore that old brown scout cloak.',
        '* And a yellow smiley mask he made himself. Never took the thing off.',
        "* If you ever run into him... tell him Daniel says hi.",
      ]) : []),
      '* ...Anyway. You buying or what?',
    ] },
  ],
  noSell: [   // SELL on a potion / Skill Trinket: his talk box, one page each, then back to the SELL list
    "* Sorry, pal. I don't take potions or trinkets.",
    "* I know a gal who'd gladly take 'em off your hands, though.",
    '* Who? ...Not telling.',
  ],
  noDead: ['* Is that... a d-dead rat?', "* Did you... no. Don't tell me.", "* P-please just put it away. I don't want it."],   // SELL on the Dead Rat (only exists on the genocide route, so he's scared; approved 2026-12-18)
  noGadget: [   // SELL on a gadget (the Metronomes): his own line, Lucia doesn't take them either (user's pick 2026-12-16)
    '* A gadget? Not my thing, pal.',
    "* Gadgets go to whoever fixes 'em, not to me.",
  ],
};

/* ---------- state ---------- */
/* ST.i = highlighted shop on the 'shops' screen (0-2, 3 = BACK).
   ST.shop (in 'shop1'): mode 'talk' (pages Enter goes through) | 'menu' | 'list',
   m = menu row, cat = open category, li = list row, top = first list row shown, line = Daniel's line, t0 = when it started typing. */
/* you've fought The Pretender (the fight started at least once, or he was spared / killed): Daniel's VILLAGE RESIDENTS talks about Jack */
const metPretender = s => !!(s.seen.metpret || s.foes.pretender.k || s.foes.pretender.sp);
/* Square Village genocide route: every Square Village mini boss killed 3 times and none ever spared (any village you open the shop from) */
const squareGeno = s => VILLAGES[2].foes.every(f => s.foes[f.id].k >= 3 && !s.foes[f.id].sp);   // a spare, even one killed later, cancels the route (user 2026-12-12)
/* Daniel looks nervous on the Square Village genocide route */
const shopNervous = () => ST.slot >= 0 && !!cur() && squareGeno(cur());
const danLine = k => { const gk = 'geno' + k[0].toUpperCase() + k.slice(1); return ST.slot >= 0 && cur() && squareGeno(cur()) && DANIEL[gk] ? DANIEL[gk] : DANIEL[k]; };
const inShop = () => ST.scr == 'shops' || ST.scr == 'shop1' || ST.scr == 'shop2';
const SHOP_ROWS = 4;   // list rows shown at once in Daniel's shop
function openShops() { storyGo('shops', 0); }
function leaveShops() { AC && sfxSel(); storyGo('hub', 0, hubBtns().indexOf('SHOP')); }
function enterShop1() {
  const s = cur();
  ST.scr = 'shop1';
  ST.shop = { mode: 'menu', menu: 'main', m: 0, cat: null, li: 0, top: 0, line: '', t0: 0, pages: null, pi: 0, after: null };
  AC && sfxGo();
  shopDealCheck(s);
  const geno = squareGeno(s), greet = geno ? DANIEL.genoGreet : DANIEL.greet;   // genocide route: scared greetings
  if (!s.seen.daniel) shopTalk(geno ? DANIEL.genoIntro : DANIEL.intro, () => { s.seen.daniel = 1; if (s.seen.been3) s.seen.dan3 = 1; storySave(); shopSay(''); });   // the welcome stays in his talk box only (not repeated above the menu)
  else if (s.seen.been3 && !s.seen.dan3) shopTalk(geno ? DANIEL.genoNew3 : DANIEL.new3, () => { s.seen.dan3 = 1; storySave(); shopSay(''); });   // once, after you've been to Triangle Village: the new stock
  else if (!geno && !s.seen.danaxs && hasAxel(s)) shopTalk(DANIEL.axelSee, () => { s.seen.danaxs = 1; storySave(); shopSay(''); });   // once: he spots The Axel on you
  else if (!geno && s.seen.danaxel && !s.seen.danaxg) { s.seen.danaxg = 1; storySave(); shopSay(DANIEL.axelHi); }   // once, the visit after you sold it to him
  else shopSay(greet[Math.floor(Math.random() * greet.length)]);
}
/* carrying The Axel: in your items or held by anyone in the party */
const hasAxel = s => s.items.some(e => baseId(e) == 'axel') || s.players.some(p => p.weapon && baseId(p.weapon) == 'axel');
/* The Axel rests on his shoulder once he has it; while he's selling himself on it, it switches on "The old one's getting a spot on the wall." */
const danAxel = () => { const s = ST.slot >= 0 && cur(), P = ST.shop; if (!s || !s.seen.danaxel) return false; return !(P && P.mode == 'talk' && P.pages == DANIEL.soldAxel && P.pi < 3); };
function shopSay(line) { ST.shop.line = line; ST.shop.t0 = performance.now(); }
/* pages Daniel says one after another (Enter goes on); after() runs when the last one is closed */
function shopTalk(pages, after) { const P = ST.shop; P.mode = 'talk'; P.pages = pages; P.pi = 0; P.after = after || null; shopSay(pages[0]); }
const shopChars = () => Math.floor((performance.now() - ST.shop.t0) / 1000 * 40);
const shopTyping = () => shopChars() < ST.shop.line.length;

/* the rows of the open category: { id, name, price, detail, sold } */
function shopRows(cat) {
  if (isLucia()) return luciaRows(cat);
  const s = cur();
  if (cat == 'SELL') return s.items.map(e => ({ id: e, name: ITEMS[e].name, price: sellPrice(e), detail: shopDetail(e), no: noSell(e) || baseId(e) == 'rat' }));   // the Tame Rat shows NO DEAL (he won't touch it)
  if (cat == 'DEALS') return s.deal ? [{ id: s.deal, deal: 1, name: ITEMS[s.deal].name, price: BUY_PRICE[baseId(s.deal)], sr: DEAL_SR, detail: shopDetail(s.deal) },
    { refresh: 1, name: 'Refresh deal', price: DEAL_REFRESH, detail: 'Swap this deal for a new random one.' }] : [];
  if (cat == 'STORAGE') return SHOP1.STORAGE.map(([b, p]) => ({ box: b, name: SHOP_BOXES[b].name, price: p, sold: (s.boxes || 0) >= SHOP_BOXES[b].n, detail: 'Holds ' + BOX_CAP + ' items (open it from ITEM)' }));
  return shopStock(s, cat).map(([id, p]) => ({ id, name: ITEMS[id].name, price: p, detail: shopDetail(id) }));
}
function shopDetail(e) {
  const it = ITEMS[e], tr = trinketOf(e), tn = tr ? ', ' + ITEMS[tr].name : '';
  return it.type == 'weapon' ? 'Weapon, +' + it.atk + ' ATK, DUR ' + durOf(e) + tn
    : it.type == 'armor' ? 'Armor, +' + it.def + ' DEF, DUR ' + durOf(e) + tn
    : it.type == 'food' ? foodTxt(it) : it.type == 'potion' ? it.short : it.type == 'trinket' ? 'Skill Trinket' : it.type == 'gadget' ? (it.broken ? 'Gadget, broken' : 'Gadget, ' + durOf(e) + '/' + it.dur + ' charges') : 'Item';
}
function shopChime() { if (AC) { tone(1046, T0(), .08, 'square', .1); tone(1568, T0() + .07, .12, 'square', .1); } }
function shopCoin() { if (AC) { tone(1318, T0(), .06, 'square', .09); tone(1760, T0() + .06, .1, 'square', .08); } }

/* ---------- buying / selling ---------- */
function shopPick() {
  if (isLucia()) { luciaPick(); return; }
  const P = ST.shop, s = cur(), r = shopRows(P.cat)[P.li];
  if (!r) return;
  if (P.cat == 'SELL') {
    if (baseId(r.id) == 'rat') { AC && tone(160, T0(), .18, 'square', .12, 90); shopSay(DANIEL.noRat); return; }   // the Tame Rat: refused, stays in the list
    if (r.no) { AC && tone(160, T0(), .18, 'square', .12, 90); shopTalk(baseId(r.id) == 'drat' ? DANIEL.noDead : danLine(ITEMS[baseId(r.id)].type == 'gadget' ? 'noGadget' : 'noSell'), () => { P.mode = 'list'; shopSay(squareGeno(s) ? DANIEL.genoSellCat : DANIEL.cat.SELL); }); return; }   // kindly refused, then back in the list on the same item
    askYesNo('', ['Sell ' + (/^The /.test(r.name) ? '' : 'the ') + r.name,'for ' + r.price + ' BC?'], () => {
      const k = P.li, e = s.items[k], tr = trinketOf(e);
      s.items.splice(k, 1);
      if (tr) s.items.push(tr);   // a Skill Trinket on the gear stays yours
      s.coins += r.price; storySave(); shopCoin();
      if (tr) storyMsg('The ' + ITEMS[tr].name + ' went back to your items.', '#fff');
      const back = () => { if (!s.items.length) { P.mode = 'menu'; return; } P.mode = 'list'; P.li = Math.min(P.li, s.items.length - 1); };
      if (!squareGeno(s) && baseId(e) == 'axel') { s.seen.danaxel = 1; storySave(); shopTalk(DANIEL.soldAxel, () => { back(); shopSay(DANIEL.cat.SELL); }); return; }   // The Axel: he changes his mind, then keeps it
      if (!squareGeno(s) && baseId(e) == 'milk') { shopTalk(DANIEL.soldMilk, () => { back(); shopSay(DANIEL.cat.SELL); }); return; }   // Milk: his 2 pages, then back to the SELL list
      shopSay(squareGeno(s) ? DANIEL.genoSold : DANIEL.sold);
      back();
    });
    return;
  }
  if (r.refresh) {   // swap the deal for a new one
    if (s.coins < r.price) { shopSay(DANIEL.broke); AC && tone(160, T0(), .18, 'square', .12, 90); return; }
    askYesNo('', ['Refresh the deal', 'for ' + r.price + ' BC?'], () => {
      s.coins -= r.price; s.deal = newDeal(s.deal); P.li = 0;
      storySave(); shopCoin(); shopSay(danLine('refresh'));
    });
    return;
  }
  if (r.deal) {
    if (s.coins < r.price) { shopSay(DANIEL.broke); AC && tone(160, T0(), .18, 'square', .12, 90); return; }
    if (s.relics < r.sr) { shopSay(danLine('noSR')); AC && tone(160, T0(), .18, 'square', .12, 90); return; }
    if (itemsFull(s)) { shopSay(DANIEL.full); AC && tone(160, T0(), .18, 'square', .12, 90); return; }
    askYesNo('', ['Buy the ' + r.name + ' (' + ITEMS[trinketOf(r.id)].name + ')', 'for ' + r.price + ' BC + ' + r.sr + ' SR?'], () => {
      s.coins -= r.price; s.relics -= r.sr; s.items.push(r.id); s.deal = null;
      storySave(); shopChime(); shopSay(danLine('dealBuy')); P.mode = 'menu';
    });
    return;
  }
  if (r.box) {
    if (r.sold) { if ((s.boxes || 0) >= MAX_BOXES) shopSay(DANIEL.hoard); else storyErr('You already have that box.'); return; }
    if (SHOP_BOXES[r.box].n > (s.boxes || 0) + 1) { storyErr('Buy Storage Box I first.'); return; }
  }
  if (s.coins < r.price) { shopSay(DANIEL.broke); AC && tone(160, T0(), .18, 'square', .12, 90); return; }
  if (!r.box && itemsFull(s)) { shopSay(DANIEL.full); AC && tone(160, T0(), .18, 'square', .12, 90); return; }
  askYesNo('', ['Buy the ' + r.name, 'for ' + r.price + ' BC?'], () => {
    s.coins -= r.price;
    if (r.box) { s.boxes = SHOP_BOXES[r.box].n; storyMsg('You can open ' + BOX_NAMES[s.boxes - 1] + ' from ITEM.', '#7dff3d'); }
    else s.items.push(r.id);
    storySave(); shopChime(); shopSay(squareGeno(s) ? DANIEL.genoBuy : DANIEL.buy);
  });
}
function shopMenuPick(m) {
  const P = ST.shop, s = cur(), c = shopMenu()[m];
  P.m = m;
  if (isLucia()) {   // POTIONS / TRINKETS / ITEMS / SELL / EXIT
    if (c == 'EXIT') { AC && sfxSel(); shopTalk([LUCIA.bye], () => { ST.shop = null; storyGo('shops', 1); }); return; }
    if (c == 'SELL' && !s.items.length) { storyErr('You have no items to sell.'); return; }
    AC && sfxSel(); P.mode = 'list'; P.cat = c; P.li = 0; P.top = 0; shopSay(LUCIA.cat[c]);
    return;
  }
  if (P.menu == 'talk' && c != 'BACK') {   // a topic: his pages in the talk box, then back on the same topic
    const tp = (squareGeno(cur()) ? DANIEL.genoTopics : DANIEL.topics)[m]; AC && sfxSel();   // genocide route: the scared versions
    shopTalk(typeof tp.pages == 'function' ? tp.pages() : tp.pages, () => { P.menu = 'talk'; P.m = m; shopSay(''); });
    return;
  }
  if (c == 'EXIT') { AC && sfxSel(); shopTalk([squareGeno(s) ? DANIEL.genoBye : DANIEL.bye], () => { ST.shop = null; storyGo('shops', 0); }); return; }
  if (c == 'BUY') { AC && sfxSel(); P.mode = 'menu'; P.menu = 'buy'; P.m = 0; return; }   // the categories
  if (c == 'TALK') { AC && sfxSel(); P.mode = 'menu'; P.menu = 'talk'; P.m = 0; shopSay(squareGeno(s) ? DANIEL.genoTalkHi : DANIEL.talkHi); return; }   // the topics
  if (c == 'BACK') { shopBack(); return; }
  if (c == 'SELL' && !s.items.length) { storyErr('You have no items to sell.'); return; }
  if (c == 'DEALS' && !s.deal) { AC && sfxSel(); P.mode = 'menu'; shopSay(danLine('noDeal')); return; }
  AC && sfxSel();
  P.mode = 'list'; P.cat = c; P.li = 0; P.top = 0;
  if (squareGeno(s)) { shopSay(c == 'DEALS' ? DANIEL.genoDeals : c == 'SELL' ? DANIEL.genoSellCat : DANIEL.genoCat); return; }   // genocide route: scared silence in the categories
  shopSay(c == 'DEALS' ? DANIEL.deals : c == 'STORAGE' && (s.boxes || 0) >= MAX_BOXES ? DANIEL.hoard : DANIEL.cat[c]);
}
/* X / B (or BACK) in the BUY / TALK menu: back to the main menu, on BUY / TALK */
function shopBack() { const P = ST.shop; AC && sfxSel(); const from = P.menu == 'talk' ? 'TALK' : 'BUY'; P.mode = 'menu'; P.menu = 'main'; P.m = MAIN_MENU.indexOf(from); if (from == 'TALK') shopSay(''); }

/* ---------- input ---------- */
function shopPress(c, is) {
  if (ST.scr == 'shops') {
    if ((is(L) || is(R)) && ST.i < 3) { ST.i = (ST.i + (is(L) ? 2 : 1)) % 3; AC && sfxSel(); }
    else if (is(Dn) && ST.i < 3) { ST.j = ST.i; ST.i = 3; AC && sfxSel(); }
    else if (is(U) && ST.i == 3) { ST.i = ST.j || 0; AC && sfxSel(); }
    else if (is(OK)) shopChoose(ST.i);
    else if (is(NO)) leaveShops();
    return;
  }
  const P = ST.shop;
  if (P.mode == 'talk') {
    if (!(is(OK) || is(NO))) return;
    if (shopTyping()) { P.t0 = -1e9; return; }   // first press finishes the line
    AC && sfxSel();
    if (P.pi + 1 < P.pages.length) { P.pi++; shopSay(P.pages[P.pi]); return; }
    const after = P.after; P.mode = 'menu'; P.pages = null; P.after = null;
    if (after) after();
    return;
  }
  if (P.mode == 'menu' && isLucia()) {   // Lucia's cat: Left highlights it, Enter interacts, Right / Up / Down / X back to the menu
    if (P.onCat) {
      if (is(OK)) catPick();
      else if (is(R) || is(U) || is(Dn) || is(NO)) { P.onCat = 0; AC && sfxSel(); }
      return;
    }
    if (is(L)) { P.onCat = 1; AC && sfxSel(); return; }
  }
  if (P.mode == 'menu') {
    const n = shopMenu().length;
    if (is(U) || is(Dn)) { P.m = (P.m + (is(U) ? n - 1 : 1)) % n; AC && sfxSel(); }
    else if (is(OK)) shopMenuPick(P.m);
    else if (is(NO)) { if (P.menu == 'buy' || P.menu == 'talk') shopBack(); else shopMenuPick(shopMenu().indexOf('EXIT')); }
    return;
  }
  const n = shopRows(P.cat).length;   // list
  if (is(U) || is(Dn)) { if (n > 1) { P.li = (P.li + (is(U) ? n - 1 : 1)) % n; AC && sfxSel(); } }
  else if (is(OK)) shopPick();
  else if (is(NO)) { P.mode = 'menu'; AC && sfxSel(); }
}
function shopChoose(k) {
  if (k == 3) { leaveShops(); return; }
  if (!shopOpen(cur(), k)) { storyErr('This shop is locked.'); return; }
  if (k == 1) enterShop2(); else enterShop1();
}
function shopTap(x, y, inR) {
  if (ST.scr == 'shops') {
    for (let k = 0; k < 3; k++) if (inR(SHOPC.x(k), SHOPC.y, SHOPC.w, SHOPC.h)) { if (ST.i == k) shopChoose(k); else { ST.i = k; AC && sfxSel(); } return; }
    if (inR(W / 2 - 100, BACK_Y - 22, 200, 44)) { if (ST.i == 3) leaveShops(); else { ST.i = 3; AC && sfxSel(); } }
    return;
  }
  const P = ST.shop, press = code => shopPress(code, a => a.includes(code));
  if (P.mode == 'talk') { press(OK[0]); return; }
  if (isLucia() && inR(CAT_BOX.x, CAT_BOX.y, CAT_BOX.w, CAT_BOX.h)) {   // the cat: first click highlights it, the next one interacts
    if (P.mode == 'list') { P.mode = 'menu'; P.onCat = 1; AC && sfxSel(); return; }
    if (P.onCat) catPick(); else { P.onCat = 1; AC && sfxSel(); }
    return;
  }
  const menu = shopMenu();
  for (let m = 0; m < menu.length; m++) if (inR(SHOPR.x, SHOPR.y + SHOP_MENU_Y + m * SHOP_MENU_GAP - 22, SHOPR.w, SHOP_MENU_GAP)) {
    if (P.onCat) { P.onCat = 0; P.m = m; AC && sfxSel(); return; }   // off the cat, onto that row
    if (P.mode == 'menu' && P.m == m) shopMenuPick(m);
    else if (P.mode == 'list' && P.cat == menu[m]) { P.mode = 'menu'; AC && sfxSel(); }
    else if (menu[m] == 'EXIT' || menu[m] == 'BACK' || P.mode == 'list') shopMenuPick(m);   // in a list: another category opens right away
    else { P.m = m; AC && sfxSel(); }
    return;
  }
  if (P.mode == 'list') {
    const n = shopRows(P.cat).length, top = shopTop();
    for (let k = top; k < Math.min(n, top + SHOP_ROWS); k++) if (inR(SHOPL.x + 10, SHOPL.y + SHOP_ROW_Y + (k - top) * SHOP_ROW_GAP - 20, SHOPL.w - 20, SHOP_ROW_GAP)) {
      if (P.li == k) shopPick(); else { P.li = k; AC && sfxSel(); }
      return;
    }
  }
}

/* ---------- drawing ---------- */
const SHOPC = { x: k => W / 2 + (k - 1) * 240 - 100, y: 150, w: 200, h: 240 };   // shop cards on the 'shops' screen
const SHOPL = { x: 16, y: 350, w: 512, h: 238 }, SHOPR = { x: 540, y: 350, w: 244, h: 238 };   // Daniel's shop: text / list box, menu box
const SHOP_ROW_Y = 92, SHOP_ROW_GAP = 26, SHOP_MENU_Y = 38, SHOP_MENU_GAP = 30;
const shopTop = () => { const P = ST.shop, n = shopRows(P.cat).length; P.top = Math.max(0, Math.min(P.li < P.top ? P.li : P.li >= P.top + SHOP_ROWS ? P.li - SHOP_ROWS + 1 : P.top, n - SHOP_ROWS)); return P.top; };

function drawShop() { if (ST.scr == 'shops') drawShopChoice(); else drawShop1(); }   // drawShop1 draws Lucia's shop too (isLucia)

/* ---------- Lucia's art (from the approved mock-up, same 640 x 270 coordinates as Daniel's scene) ---------- */
function luciaStar(x, y, r) { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * .3, y - r * .3); g.lineTo(x + r, y); g.lineTo(x + r * .3, y + r * .3); g.lineTo(x, y + r); g.lineTo(x - r * .3, y + r * .3); g.lineTo(x - r, y); g.lineTo(x - r * .3, y - r * .3); g.closePath(); g.fill(); }
/* her head: side hair, lilac face, bangs, dot eyes with lashes, smirk (open mouth while talking), crooked hat with a green band and a gold triangle buckle */
function luciaHead(talk, blink) {
  g.fillStyle = '#3b1d5e'; g.beginPath(); g.moveTo(300, 118); g.quadraticCurveTo(290, 160, 298, 192); g.lineTo(382, 192); g.quadraticCurveTo(390, 160, 380, 118); g.closePath(); g.fill();   // side hair, tucked up under the brim (no gap)
  g.fillStyle = '#d9c6ff'; g.beginPath(); g.arc(340, 152, 33, 0, 7); g.fill();
  g.fillStyle = '#3b1d5e'; g.beginPath(); g.moveTo(306, 146); g.quadraticCurveTo(310, 122, 340, 120); g.quadraticCurveTo(370, 122, 374, 146);
  [[366, 136], [358, 144], [350, 134], [340, 142], [330, 134], [322, 144], [314, 136]].forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill();   // jagged fringe
  g.fillStyle = '#1a1222'; g.strokeStyle = '#1a1222'; g.lineWidth = 2; g.lineCap = 'round';
  [[327, -1], [353, 1]].forEach(([x, sd]) => {
    if (blink) g.fillRect(x - 4, 153, 8, 2);
    else { g.beginPath(); g.arc(x, 154, 3.6, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + sd * 2, 150); g.lineTo(x + sd * 7, 146); g.stroke(); }   // lash
  });
  g.fillStyle = '#ff9ad5'; g.globalAlpha = .45; g.beginPath(); g.arc(318, 164, 4, 0, 7); g.arc(362, 164, 4, 0, 7); g.fill(); g.globalAlpha = 1;   // blush
  g.lineWidth = 2.5;
  if (talk) { g.fillStyle = '#4a1f3a'; g.beginPath(); g.ellipse(341, 172, 5, 4, 0, 0, 7); g.fill(); }
  else { g.beginPath(); g.moveTo(331, 170); g.quadraticCurveTo(342, 176, 352, 166); g.stroke(); }   // smirk
  g.lineCap = 'butt';
  g.fillStyle = '#24173a'; g.beginPath(); g.ellipse(340, 124, 62, 10, 0, 0, 7); g.fill();   // brim
  g.beginPath(); g.moveTo(308, 122); g.lineTo(334, 62); g.quadraticCurveTo(344, 34, 380, 30); g.quadraticCurveTo(358, 48, 352, 70); g.lineTo(372, 122); g.closePath(); g.fill();   // crooked cone
  g.fillStyle = '#7dff3d'; g.beginPath(); g.moveTo(312, 114); g.lineTo(369, 114); g.lineTo(365, 103); g.lineTo(317, 103); g.closePath(); g.fill();   // band
  g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(340, 102); g.lineTo(347, 115); g.lineTo(333, 115); g.closePath(); g.fill();   // triangle buckle
}
/* Lucia behind the counter: long hair, black starry robe, a glowing green vial in her raised hand */
function drawLucia(talk) {
  const t = performance.now() / 1000, calm = SET.reduceFlash, dy = calm ? 0 : Math.sin(t * 2) * 1.5, blink = t % 4 < .12;
  g.save(); g.translate(0, dy);
  g.fillStyle = '#3b1d5e'; g.beginPath(); g.moveTo(300, 118); g.quadraticCurveTo(284, 196, 294, 240); g.lineTo(386, 240); g.quadraticCurveTo(396, 196, 380, 118); g.closePath(); g.fill();   // long hair behind (starts under the brim)
  g.fillStyle = '#1d1430'; g.beginPath(); g.moveTo(292, 196); g.lineTo(388, 196); g.lineTo(410, 260); g.lineTo(270, 260); g.closePath(); g.fill();   // robe
  g.fillStyle = '#2c1f48'; g.beginPath(); g.moveTo(318, 196); g.lineTo(340, 222); g.lineTo(362, 196); g.closePath(); g.fill();   // collar
  g.fillStyle = '#ffd23f'; [[300, 236, 4], [372, 214, 3.5], [388, 244, 3], [322, 250, 3], [356, 240, 4], [300, 212, 3.5], [284, 250, 3]].forEach(([x, y, r]) => luciaStar(x, y, r));
  g.strokeStyle = '#1d1430'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(388, 202); g.lineTo(408, 220); g.lineTo(404, 206); g.stroke(); g.lineCap = 'butt';   // raised arm
  g.fillStyle = '#7dff3d'; g.globalAlpha = calm ? .3 : .25 + .1 * Math.sin(t * 3); g.beginPath(); g.arc(406, 190, 15, 0, 7); g.fill(); g.globalAlpha = 1;   // vial glow
  g.fillStyle = '#ccffee'; g.fillRect(403, 172, 6, 8);
  g.fillStyle = '#7dff3d'; g.beginPath(); g.moveTo(398, 180); g.lineTo(414, 180); g.lineTo(418, 200); g.lineTo(394, 200); g.closePath(); g.fill();
  g.fillStyle = '#d9c6ff'; g.beginPath(); g.arc(404, 204, 8, 0, 7); g.fill(); g.beginPath(); g.arc(298, 240, 8, 0, 7); g.fill();   // hands
  luciaHead(talk, blink);
  g.restore();
}
function luciaBottle(x, y, col, t, k) {
  g.fillStyle = col; g.globalAlpha = SET.reduceFlash ? .2 : .18 + .08 * Math.sin(t * 2 + k); g.beginPath(); g.arc(x + 9, y + 14, 16, 0, 7); g.fill(); g.globalAlpha = 1;
  g.fillRect(x + 6, y, 6, 6); g.beginPath(); g.arc(x + 9, y + 14, 9, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.globalAlpha = .5; g.fillRect(x + 4, y + 9, 3, 5); g.globalAlpha = 1;
  g.fillStyle = '#8a5a3a'; g.fillRect(x + 5, y - 3, 8, 4);   // cork
}
/* the top of Lucia's screen: violet room, neon triangle, shelves (potions, trinkets, milk), the Crowbar (until you buy it), Lucia, cauldron, counter */
function drawLuciaScene(talk) {
  const t = performance.now() / 1000, calm = SET.reduceFlash, s = cur();
  g.save(); g.scale(1.25, 1.25); g.translate(-20, -20);
  g.fillStyle = '#150c20'; g.fillRect(20, 20, 640, 270);
  g.strokeStyle = '#b45bff'; g.globalAlpha = calm ? .32 : .3 + .08 * Math.sin(t * 1.5); g.lineWidth = 4;
  g.beginPath(); g.moveTo(340, 34); g.lineTo(450, 232); g.lineTo(230, 232); g.closePath(); g.stroke(); g.globalAlpha = 1;
  g.fillStyle = '#3a2418'; [[40, 80], [40, 150], [470, 80], [470, 150]].forEach(([x, y]) => g.fillRect(x, y, 170, 8));   // shelves
  ['#7dff3d', '#b45bff', '#19e3ff', '#ff2e88'].forEach((c, k) => luciaBottle(56 + k * 36, 52, c, t, k));
  ['#ffd23f', '#7dff3d', '#b45bff', '#19e3ff'].forEach((c, k) => luciaBottle(488 + k * 36, 52, c, t, k + 4));
  TRINKET_IDS.forEach((id, k) => { const x = 60 + k * 28; g.fillStyle = ITEMS[id].col; g.fillRect(x, 132, 14, 14); g.fillStyle = '#fff'; g.globalAlpha = .4; g.fillRect(x + 2, 134, 4, 4); g.globalAlpha = 1; });
  [[492, 124, 18, 24], [520, 128, 16, 20]].forEach(([x, y, w, h]) => {   // milk bottles
    g.fillStyle = '#f4f4f4'; g.fillRect(x, y, w, h); g.fillRect(x + 4, y - 8 + (h < 24 ? 1 : 0), w - 8, 8);
    g.fillStyle = '#19e3ff'; g.fillRect(x + 3, y - 12 + (h < 24 ? 1 : 0), w - 6, 5);
  });
  if (!(s && s.keys.includes('crowbar'))) {   // the Crowbar leans on the wall until you buy it
    g.strokeStyle = '#8a8f99'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(178, 252); g.lineTo(196, 170); g.quadraticCurveTo(200, 156, 212, 160); g.stroke(); g.lineCap = 'butt';
  }
  drawLucia(talk);
  g.fillStyle = '#2a2a33'; g.beginPath(); g.arc(560, 262, 40, Math.PI, 0); g.fill();   // cauldron
  g.fillStyle = '#3a3a46'; g.beginPath(); g.ellipse(560, 224, 44, 9, 0, 0, 7); g.fill();
  g.fillStyle = '#7dff3d'; g.beginPath(); g.ellipse(560, 224, 37, 6, 0, 0, 7); g.fill();
  if (!calm) for (let k = 0; k < 5; k++) { const p = (t * .6 + k / 5) % 1; g.globalAlpha = (1 - p) * .8; g.beginPath(); g.arc(540 + k * 10 + Math.sin(t * 3 + k) * 4, 222 - p * 50, 3 + p * 3, 0, 7); g.fill(); }   // bubbles
  g.globalAlpha = 1;
  g.fillStyle = '#4a2c3e'; g.fillRect(20, 256, 640, 34); g.fillStyle = '#6a4058'; g.fillRect(20, 256, 640, 6);   // counter
  drawLuciaCat(t, calm);
  g.restore();
}
/* the cat's tail curled around its rat friend: out from behind the cat, along the counter in front of the rat, up round its back end,
   and the tip hooks back in over the rat's rump (a curl); the tip sways a little */
function catCurlTail(t, calm) {
  const w = calm ? 0 : Math.sin(t * 1.5) * 1.5;
  g.beginPath(); g.moveTo(100, 254); g.quadraticCurveTo(72, 266, 46, 259);
  g.quadraticCurveTo(32, 254, 36, 242); g.quadraticCurveTo(40 + w, 234, 50 + w, 238 + w * .5); g.stroke();
}
/* Lucia's black cat, sitting on the left of the counter: swishing tail, yellow eyes that blink on their own timer, a faint violet rim so it shows on the dark room */
function drawLuciaCat(t, calm) {
  const P = ST.shop, s = cur(), happy = P && P.happy, gift = s && catGift(s), think = P && P.think && !happy && !gift, sel = P && P.mode == 'menu' && P.onCat;
  /* given a Dead Rat (user 2026-12-18): shocked while it freezes and stares (its first 2 pages), then sad for the rest of the visit */
  const sad = P && P.sad, shock = sad && P.mode == 'talk' && P.pages && P.pages === P.shockPages && P.pi < 2;
  const sw = calm || sad ? 0 : Math.sin(t * (happy ? 4 : 1.7)) * 6, blink = !sad && (t + 1.9) % 5 < .14, rim = '#4a3366';
  const fed = P && P.fed, curl = happy && s && s.seen.catrat && fed == 'rat';   // cuddling its rat friend (only right after you give it the rat): the tail wraps around the rat instead of swishing on the right
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (s && s.seen.catrat && typeof ratSprite == 'function') {   // the cat's rat friend (given a Tame Rat, 2026-12-05): sits on the counter to its left, facing it, tail swaying, sniffing now and then
    if (happy && fed == 'cheese') {   // they share the Cheese: the rat nibbles a little wedge of it, head bobbing, whiskers twitching, crumbs, a heart (2026-12-05)
      const bob = calm ? 0 : Math.abs(Math.sin(t * 7)) * 1.2;
      ratSprite(52, 248, 1, calm ? 0 : t * .6, 1, bob, 0, 1, 0);
      g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(73, 256); g.lineTo(88, 256); g.lineTo(88, 245); g.closePath(); g.fill();   // the cheese wedge
      g.fillStyle = '#e0a800'; g.beginPath(); g.arc(83, 253, 1.5, 0, 7); g.fill(); g.beginPath(); g.arc(86, 249.5, 1.1, 0, 7); g.fill();   // holes
      if (!calm && t % .8 < .4) { g.fillStyle = '#ffd23f'; g.fillRect(71, 252 + (t % .4) * 8, 1.5, 1.5); }   // a crumb falling
      const p = calm ? .6 : (t * .5 + .5) % 1, hx = 58, hy = 228 - p * 18;
      g.globalAlpha = 1 - p; g.fillStyle = '#ff86bd'; g.beginPath(); g.moveTo(hx, hy + 2.5); g.bezierCurveTo(hx - 5, hy - 1.5, hx - 2.5, hy - 5, hx, hy - 2.5); g.bezierCurveTo(hx + 2.5, hy - 5, hx + 5, hy - 1.5, hx, hy + 2.5); g.fill(); g.globalAlpha = 1;
    } else if (happy && fed == 'milk') ratSprite(66, 248, 1, calm ? 0 : t * 1.3, !calm, 0, 0, 1);   // the Milk is the cat's alone: the rat just watches, whiskers twitching
    else if (happy) {   // the cat is happy: the rat snuggles up with its nose against the cat's side (head fully in view), eyes shut, a heart of its own; the cat's tail curls around it (below)
      ratSprite(66, 250, 1, calm ? 0 : t * .6, 0, 0, 0, 1, 1);
      const p = calm ? .6 : (t * .5 + .5) % 1, hx = 72, hy = 228 - p * 18;   // half a beat behind the cat's hearts
      g.globalAlpha = 1 - p; g.fillStyle = '#ff86bd'; g.beginPath(); g.moveTo(hx, hy + 2.5); g.bezierCurveTo(hx - 5, hy - 1.5, hx - 2.5, hy - 5, hx, hy - 2.5); g.bezierCurveTo(hx + 2.5, hy - 5, hx + 5, hy - 1.5, hx, hy + 2.5); g.fill(); g.globalAlpha = 1;
    } else ratSprite(66, 248, 1, calm ? 0 : t * 1.3, !calm && t % 6 < 2, 0, 0, 1);
    g.lineCap = 'round'; g.lineJoin = 'round';
  }
  if (sel) {   // highlighted: pulsing yellow outline + your soul to its left
    g.globalAlpha = calm ? 1 : .75 + .25 * Math.sin(t * 5); g.strokeStyle = '#ff0'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(92, 258); g.quadraticCurveTo(88, 222, 104, 212); g.lineTo(116, 212); g.quadraticCurveTo(132, 222, 128, 258); g.closePath(); g.stroke();
    if (sad && !shock) {   // sad: the drooping ears
      g.beginPath(); g.moveTo(98, 199); g.lineTo(87, 190); g.lineTo(105, 191); g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(115, 191); g.lineTo(133, 190); g.lineTo(122, 199); g.closePath(); g.stroke();
    } else {
      g.beginPath(); g.moveTo(98, 198); g.lineTo(99, 180); g.lineTo(108, 192); g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(112, 192); g.lineTo(121, 180); g.lineTo(122, 198); g.closePath(); g.stroke();
    }
    g.beginPath(); g.arc(110, 202, 14, 0, 7); g.stroke();
    g.lineWidth = 10; if (sad && !shock) { g.lineWidth = 13; g.beginPath(); g.moveTo(124, 255); g.quadraticCurveTo(140, 259, 156, 257); g.stroke(); }   // sad: the limp tail
    else if (curl) catCurlTail(t, calm); else { g.beginPath(); g.moveTo(124, 254); g.quadraticCurveTo(150 + sw * .5, 252, 146 + sw, 228); g.stroke(); }
    g.globalAlpha = 1;
    soul(76, 228, '#19e3ff');
  }
  const jx = shock && !calm ? Math.sin(t * 55) * .8 : 0;   // shocked: trembling
  if (jx) { g.save(); g.translate(jx, 0); }
  if (shock) {   // shocked: tail puffed up and bolt upright, fur standing on end along its back and head
    g.strokeStyle = rim; g.lineWidth = 15; g.beginPath(); g.moveTo(124, 254); g.quadraticCurveTo(142, 250, 140, 214); g.stroke();
    g.strokeStyle = '#0d0a12'; g.lineWidth = 12; g.stroke();
    g.fillStyle = '#0d0a12'; g.strokeStyle = rim; g.lineWidth = 1.2;
    [[93, 236, -1], [92, 246, -1], [127, 236, 1], [128, 246, 1]].forEach(([x, y, d]) => { g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x + d * 6, y); g.lineTo(x, y + 4); g.closePath(); g.fill(); g.stroke(); });   // bristling sides
    for (let a = -2.5; a <= -.6; a += .38) { if (a > -2.2 && a < -.9) continue; const cx = 110 + Math.cos(a) * 14, cy = 202 + Math.sin(a) * 14; g.beginPath(); g.moveTo(110 + Math.cos(a - .2) * 13, 202 + Math.sin(a - .2) * 13); g.lineTo(110 + Math.cos(a) * 19, 202 + Math.sin(a) * 19); g.lineTo(110 + Math.cos(a + .2) * 13, 202 + Math.sin(a + .2) * 13); g.closePath(); g.fill(); g.stroke(); }   // spiky cheeks
  } else if (sad) {   // sad: tail lying limp along the counter
    g.strokeStyle = rim; g.lineWidth = 9; g.beginPath(); g.moveTo(124, 255); g.quadraticCurveTo(140, 259, 156, 257); g.stroke();
    g.strokeStyle = '#0d0a12'; g.lineWidth = 6; g.stroke();
  } else if (!curl) {
    g.strokeStyle = rim; g.lineWidth = 9; g.beginPath(); g.moveTo(124, 254); g.quadraticCurveTo(150 + sw * .5, 252, 146 + sw, 228); g.stroke();   // tail (rim, then fill)
    g.strokeStyle = '#0d0a12'; g.lineWidth = 6; g.stroke();
  } else { g.strokeStyle = rim; g.lineWidth = 9; catCurlTail(t, calm); g.strokeStyle = '#0d0a12'; g.lineWidth = 6; catCurlTail(t, calm); }   // curled round the rat: drawn before the body, so its base comes out from behind the cat with no outline across it
  g.fillStyle = '#0d0a12'; g.strokeStyle = rim; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(92, 258); g.quadraticCurveTo(88, 222, 104, 212); g.lineTo(116, 212); g.quadraticCurveTo(132, 222, 128, 258); g.closePath(); g.fill(); g.stroke();   // body
  if (sad && !shock) {   // sad: ears drooping out to the sides
    g.beginPath(); g.moveTo(98, 199); g.lineTo(87, 190); g.lineTo(105, 191); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(115, 191); g.lineTo(133, 190); g.lineTo(122, 199); g.closePath(); g.fill(); g.stroke();
  } else {
    const up = shock ? 3 : 0;   // shocked: ears shot straight up
    g.beginPath(); g.moveTo(98, 198); g.lineTo(99, 180 - up); g.lineTo(108, 192); g.closePath(); g.fill(); g.stroke();   // ears
    g.beginPath(); g.moveTo(112, 192); g.lineTo(121, 180 - up); g.lineTo(122, 198); g.closePath(); g.fill(); g.stroke();
  }
  g.beginPath(); g.arc(110, 202, 14, 0, 7); g.fill(); g.stroke();   // head
  g.fillStyle = '#3a2a4a';
  if (sad && !shock) { g.beginPath(); g.moveTo(99, 196); g.lineTo(92, 191); g.lineTo(103, 192); g.closePath(); g.fill(); g.beginPath(); g.moveTo(117, 192); g.lineTo(128, 191); g.lineTo(121, 196); g.closePath(); g.fill(); }
  else { g.beginPath(); g.moveTo(101, 192); g.lineTo(101, 185); g.lineTo(106, 191); g.closePath(); g.fill(); g.beginPath(); g.moveTo(114, 191); g.lineTo(119, 185); g.lineTo(119, 192); g.closePath(); g.fill(); }   // inner ears
  g.fillStyle = '#0d0a12'; g.beginPath(); g.ellipse(102, 257, 6, 3.5, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(118, 257, 6, 3.5, 0, 0, 7); g.fill();   // front paws
  if (shock) {   // shocked: big round eyes, tiny pupils, mouth open
    g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(104, 201.5, 4.6, 0, 7); g.arc(116, 201.5, 4.6, 0, 7); g.fill();
    g.fillStyle = '#0d0a12'; g.beginPath(); g.arc(104, 201.5, 1.2, 0, 7); g.arc(116, 201.5, 1.2, 0, 7); g.fill();
    g.fillStyle = '#3a2a4a'; g.beginPath(); g.ellipse(110, 212, 2.2, 2.8, 0, 0, 7); g.fill();
  } else if (sad) {   // sad: half-shut eyes looking down, lids slanting down at the outsides, a small frown, a tear
    g.fillStyle = '#ffd23f'; g.beginPath(); g.ellipse(104.5, 203.2, 3.4, 1.7, 0, 0, Math.PI); g.ellipse(115.5, 203.2, 3.4, 1.7, 0, 0, Math.PI); g.fill();
    g.fillStyle = '#0d0a12'; g.fillRect(104, 203, 1.2, 1.9); g.fillRect(115, 203, 1.2, 1.9);
    g.strokeStyle = '#ffd23f'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(100.5, 204); g.lineTo(108, 202); g.moveTo(112, 202); g.lineTo(119.5, 204); g.stroke();
    g.strokeStyle = '#8a7a9a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(106.5, 212.5); g.quadraticCurveTo(110, 210, 113.5, 212.5); g.stroke();
    const p = calm ? .4 : (t * .35) % 1; g.globalAlpha = 1 - p * .8; g.fillStyle = '#7fd4ff'; g.beginPath(); g.ellipse(101, 206 + p * 9, 1.3, 1.9, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  } else if (happy) {   // fed: ^ ^ eyes, a little cat smile, hearts floating up
    g.strokeStyle = '#ffd23f'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(101.5, 203.5); g.lineTo(104.5, 200); g.lineTo(107.5, 203.5); g.moveTo(112.5, 203.5); g.lineTo(115.5, 200); g.lineTo(118.5, 203.5); g.stroke();
    g.strokeStyle = '#ff86bd'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(106, 210); g.quadraticCurveTo(108, 212.5, 110, 210); g.quadraticCurveTo(112, 212.5, 114, 210); g.stroke();
    const p = calm ? .3 : (t * .5) % 1, hx = 124, hy = 190 - p * 22;
    g.globalAlpha = 1 - p; g.fillStyle = '#ff5a8a'; g.beginPath(); g.moveTo(hx, hy + 3); g.bezierCurveTo(hx - 6, hy - 2, hx - 3, hy - 6, hx, hy - 3); g.bezierCurveTo(hx + 3, hy - 6, hx + 6, hy - 2, hx, hy + 3); g.fill(); g.globalAlpha = 1;
  } else if (blink) { g.fillStyle = '#ffd23f'; g.fillRect(101, 202, 7, 1.5); g.fillRect(112, 202, 7, 1.5); }
  else {
    g.fillStyle = '#ffd23f'; g.beginPath(); g.ellipse(104.5, 202, 3.6, 2.8, 0, 0, 7); g.ellipse(115.5, 202, 3.6, 2.8, 0, 0, 7); g.fill();   // eyes
    g.fillStyle = '#0d0a12'; g.fillRect(104, 199.5, 1.2, 5); g.fillRect(115, 199.5, 1.2, 5);   // slit pupils
  }
  g.fillStyle = '#ff86bd'; g.beginPath(); g.moveTo(108.5, 207); g.lineTo(111.5, 207); g.lineTo(110, 209); g.closePath(); g.fill();   // nose
  if (jx) g.restore();
  if (gift == 'pcandy') {   // a cyan wrapped Pure Candy in its mouth, with a little sparkle
    g.fillStyle = '#19e3ff';
    g.beginPath(); g.moveTo(104, 214); g.lineTo(99, 210.5); g.lineTo(99, 217.5); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(116, 214); g.lineTo(121, 210.5); g.lineTo(121, 217.5); g.closePath(); g.fill();
    g.beginPath(); g.ellipse(110, 214, 6.5, 4.5, 0, 0, 7); g.fill();
    g.fillStyle = '#bff7ff'; g.beginPath(); g.ellipse(108, 212.6, 2.4, 1.3, 0, 0, 7); g.fill();
    const p = calm ? .3 : (t * .8) % 1; g.globalAlpha = 1 - p; g.fillStyle = '#fff'; g.fillRect(122 + p * 3, 206 - p * 8, 2, 2); g.globalAlpha = 1;
  } else if (gift == 'ppie') {   // a slice of Pink Pie
    g.fillStyle = '#ff86bd'; g.beginPath(); g.moveTo(103, 213); g.lineTo(117, 213); g.lineTo(110, 222); g.closePath(); g.fill();
    g.fillStyle = '#e0b070'; g.fillRect(103, 211, 14, 3);
    g.fillStyle = '#ff2e88'; g.beginPath(); g.arc(110, 214, 1.6, 0, 7); g.fill();
  }
  if (think) {   // dreaming of a snack: thought bubble showing the ONE thing it craves this visit (milk bottle / cheese wedge / a little rat)
    const b = calm ? 0 : Math.sin(t * 2) * 1.5, want = P.want || 'milk';
    g.fillStyle = '#f4f4f4'; g.beginPath(); g.arc(122, 186 + b, 2, 0, 7); g.fill(); g.beginPath(); g.arc(127, 180 + b, 3, 0, 7); g.fill();
    g.beginPath(); g.ellipse(140, 164 + b, 15, 12, 0, 0, 7); g.fill();
    if (want == 'rat') { if (typeof ratSprite == 'function') { g.save(); g.translate(142, 165 + b); g.scale(.42, .42); ratSprite(0, 0, 1, calm ? 0 : t, 0, 0, 0, 1); g.restore(); g.lineCap = 'round'; g.lineJoin = 'round'; } }
    else if (want == 'milk') {
      g.fillStyle = '#fff'; g.strokeStyle = '#bbb'; g.lineWidth = 1; g.fillRect(136, 160 + b, 8, 10); g.strokeRect(136, 160 + b, 8, 10); g.fillRect(137.5, 155 + b, 5, 5);
      g.fillStyle = '#19e3ff'; g.fillRect(137, 153 + b, 6, 2.5);
    } else {
      g.fillStyle = '#ffd23f'; g.strokeStyle = '#c99a1a'; g.lineWidth = 1; g.beginPath(); g.moveTo(131, 170 + b); g.lineTo(149, 170 + b); g.lineTo(149, 162 + b); g.closePath(); g.fill(); g.stroke();   // a cheese wedge
      g.fillStyle = '#e0ad22'; [[141, 167], [146, 165.5]].forEach(([hx, hy]) => { g.beginPath(); g.arc(hx, hy + b, 1.2, 0, 7); g.fill(); });   // holes
    }
  }
  g.lineCap = 'butt'; g.lineJoin = 'miter';
}


function rrect(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
/* Daniel's head (beanie, dot eyes, grin), drawn in the mock-up's coordinates: head box 290..390 x 100..194.
   nerv (Square Village genocide route): the same eyes and grin, plus worried eyebrows and a bead of sweat sliding down. */
function danielHead(talk, blink, nerv) {
  g.fillStyle = '#2ec4b6'; rrect(290, 100, 100, 94, 10); g.fill();
  g.fillStyle = '#d62839'; g.beginPath(); g.moveTo(286, 108); g.quadraticCurveTo(290, 56, 340, 54); g.quadraticCurveTo(390, 56, 394, 108); g.closePath(); g.fill();
  g.fillStyle = '#a81d2c'; rrect(282, 100, 116, 16, 4); g.fill();
  g.fillStyle = '#14161c';
  if (blink) { g.fillRect(316, 143, 12, 3); g.fillRect(352, 143, 12, 3); }
  else { g.beginPath(); g.arc(322, 144, 5, 0, 7); g.fill(); g.beginPath(); g.arc(358, 144, 5, 0, 7); g.fill(); }
  g.strokeStyle = '#14161c'; g.lineWidth = 4; g.lineCap = 'round';
  if (talk) { g.beginPath(); g.moveTo(314, 164); g.quadraticCurveTo(340, 194, 366, 164); g.closePath(); g.fill(); g.stroke(); }   // open grin while talking
  else { g.beginPath(); g.moveTo(314, 164); g.quadraticCurveTo(340, 186, 366, 164); g.stroke(); }
  if (nerv) {
    g.lineWidth = 3.5; g.beginPath(); g.moveTo(311, 134); g.lineTo(330, 127); g.moveTo(369, 134); g.lineTo(350, 127); g.stroke();   // worried eyebrows (inner ends up)
    const u = (performance.now() / 1000 % 2.4) / 2.4, sy = 118 + u * 30, sa = u < .8 ? 1 : (1 - u) / .2;   // a bead of sweat slides down the side of his head, then a new one forms
    g.globalAlpha = sa; g.fillStyle = '#bfe8ff'; g.beginPath(); g.moveTo(381, sy - 9); g.quadraticCurveTo(388, sy + 1, 381, sy + 4); g.quadraticCurveTo(374, sy + 1, 381, sy - 9); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(379, sy, 1.3, 0, 7); g.fill(); g.globalAlpha = 1;
  }
  g.lineCap = 'butt';
}
/* an axe head at the origin (blade toward +x); pink = The Axel's glowing edge */
function danAxeHead(pink) {
  g.fillStyle = '#8a8f99'; g.fillRect(-14, -12, 12, 20);   // flat back
  g.fillStyle = '#b9bec7'; g.beginPath(); g.moveTo(-3, -12); g.lineTo(16, -20); g.quadraticCurveTo(30, -2, 16, 30); g.lineTo(-3, 10); g.closePath(); g.fill();   // steel wedge
  g.fillStyle = '#d7dbe2'; g.beginPath(); g.moveTo(-3, -12); g.lineTo(16, -20); g.lineTo(14, -14); g.lineTo(-3, -6); g.closePath(); g.fill();   // top shine
  g.strokeStyle = pink ? '#ff5fa8' : '#eef2f7'; g.lineWidth = 4; g.beginPath(); g.moveTo(16, -20); g.quadraticCurveTo(30, -2, 16, 30); g.stroke();   // cutting edge
  if (pink) { g.strokeStyle = 'rgba(255,95,168,.35)'; g.lineWidth = 10; g.stroke(); }
}
/* Daniel behind his counter, with his axe over his shoulder */
function drawDaniel(talk) {
  const t = performance.now() / 1000, dy = SET.reduceFlash ? 0 : Math.sin(t * 2) * 1.5, blink = t % 4 < .12, nerv = shopNervous();
  const dx = nerv && !SET.reduceFlash ? Math.sin(t * 47) * .8 : 0;   // nervous: a slight tremble
  const axel = danAxel();
  if (axel) {   // his old axe, retired: on two pegs on the back wall, above him (doesn't bob with him)
    g.fillStyle = '#3a2418'; g.fillRect(232, 40, 8, 16); g.fillRect(430, 40, 8, 16); g.fillStyle = '#5c3a24'; g.fillRect(226, 52, 20, 6); g.fillRect(424, 52, 20, 6);
    g.save(); g.translate(335, 52);
    g.lineCap = 'round'; g.lineWidth = 8; g.strokeStyle = '#8a5a3a'; g.beginPath(); g.moveTo(-100, 0); g.lineTo(90, 0); g.stroke();
    g.strokeStyle = '#5c3a24'; g.beginPath(); g.moveTo(90, 0); g.lineTo(76, 0); g.stroke();
    g.lineCap = 'butt'; g.lineWidth = 10; g.strokeStyle = '#3a2418'; g.beginPath(); g.moveTo(-40, 0); g.lineTo(-10, 0); g.stroke();
    g.translate(80, 4); g.rotate(Math.PI / 2); danAxeHead(false); g.restore();
  }
  g.save(); g.translate(dx, dy);
  /* axe over his shoulder: wooden handle (dark cap on top, grip wrap lower down) and a single-blade head.
     With The Axel: a darker handle with AXEL carved sideways along it, a neon-pink edge and a soft pink glow */
  if (axel) { g.fillStyle = 'rgba(255,95,168,.10)'; g.beginPath(); g.arc(402, 104, 44, 0, 7); g.fill(); }
  g.lineCap = 'round'; g.lineWidth = 8;
  g.strokeStyle = axel ? '#7a5232' : '#8a5a3a'; g.beginPath(); g.moveTo(394, 78); g.lineTo(432, 266); g.stroke();   // handle
  g.strokeStyle = axel ? '#4a2e18' : '#5c3a24'; g.beginPath(); g.moveTo(394, 78); g.lineTo(397, 93); g.stroke();     // cap
  g.lineCap = 'butt';
  if (axel) { g.save(); g.translate(427.6, 243); g.rotate(Math.atan2(-188, -38)); g.font = 'bold 8px monospace'; g.fillStyle = '#3e2412'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AXEL', 0, 0); g.restore(); }
  else { g.lineWidth = 10; g.strokeStyle = '#3a2418'; g.beginPath(); g.moveTo(409, 150); g.lineTo(415, 180); g.stroke(); }   // grip wrap
  g.save(); g.translate(398, 98); g.rotate(-11.9 * Math.PI / 180); danAxeHead(axel); g.restore();   // head, square to the handle
  g.fillStyle = '#7a1f2b'; g.beginPath(); g.moveTo(290, 190); g.lineTo(390, 190); g.lineTo(410, 260); g.lineTo(270, 260); g.closePath(); g.fill();   // maroon shirt
  g.fillStyle = '#9c3442';   // its square pattern
  [[298, 200], [322, 200], [346, 200], [370, 200], [286, 224], [310, 224], [334, 224], [358, 224], [382, 224], [298, 246], [322, 246], [346, 246], [370, 246]].forEach(([x, y]) => g.fillRect(x, y, 12, 12));
  g.strokeStyle = '#7a1f2b'; g.lineWidth = 16; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(392, 196); g.lineTo(414, 214); g.lineTo(404, 232); g.stroke(); g.lineCap = 'butt'; g.lineJoin = 'miter';   // arm holding the axe
  g.fillStyle = '#2ec4b6'; g.beginPath(); g.arc(404, 232, 9, 0, 7); g.fill();   // hand
  danielHead(talk, blink, nerv);
  g.restore();
}
/* the top of the screen: back wall, shelves of stock, Daniel, the counter */
function drawShopScene(talk) {
  g.save(); g.scale(1.25, 1.25); g.translate(-20, -20);   // mock-up coordinates (640 x 270 area) -> full width
  g.fillStyle = '#1a1016'; g.fillRect(20, 20, 640, 270);
  g.fillStyle = '#3a2418'; [[40, 70], [40, 140], [470, 70], [470, 140]].forEach(([x, y]) => g.fillRect(x, y, 170, 8));   // shelves
  [[56, 48, 18, 22, '#ff86bd'], [84, 52, 22, 18, '#7dff3d'], [118, 44, 14, 26, '#ffd23f'], [150, 50, 26, 20, '#19e3ff'],
   [60, 116, 26, 24, '#d9d9e0'], [100, 120, 18, 20, '#b8005a'], [134, 112, 30, 28, '#8a5a3a'],
   [488, 50, 20, 20, '#ff2e88'], [520, 46, 16, 24, '#bfe3ff'], [552, 52, 26, 18, '#e8b84a'], [592, 48, 18, 22, '#7dff3d'],
   [490, 114, 30, 26, '#5a2a3a'], [536, 118, 22, 22, '#ffd23f'], [574, 112, 26, 28, '#d9d9e0']].forEach(([x, y, w, h, c]) => { g.fillStyle = c; g.fillRect(x, y, w, h); });
  const s = cur();
  if (s && s.seen.been3) {   // the new stock on the shelves: a purple keyboard, a can of Sine Soda, the windbreaker (folded), a pizza wedge
    g.fillStyle = '#b45bff'; g.fillRect(168, 124, 38, 16); g.fillStyle = '#f4ecff'; for (let k = 0; k < 6; k++) g.fillRect(170 + k * 6, 131, 5, 8);
    g.fillStyle = '#19e3ff'; g.fillRect(184, 50, 14, 20); g.fillStyle = '#7dff3d'; g.fillRect(184, 56, 14, 4);
    g.fillStyle = '#2a1f75'; g.fillRect(614, 52, 24, 18); g.fillStyle = '#ff2e88'; g.fillRect(614, 52, 24, 3); g.fillRect(614, 62, 24, 2);
    g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(606, 140); g.lineTo(636, 140); g.lineTo(621, 114); g.closePath(); g.fill(); g.fillStyle = '#e0a030'; g.fillRect(606, 136, 30, 4); g.fillStyle = '#d6203a'; [[616, 130], [624, 128], [620, 122]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 2.5, 0, 7); g.fill(); });
  }
  drawDaniel(talk);
  g.fillStyle = '#6b4228'; g.fillRect(20, 256, 640, 34); g.fillStyle = '#8a5a3a'; g.fillRect(20, 256, 640, 6);   // counter
  g.restore();
}
/* word wrap for Daniel's lines (later lines indented under the "* ") */
function shopWrap(text, size, maxW) {
  g.font = 'bold ' + size + 'px monospace';
  const out = [];
  text.split('\n').forEach(par => {
    let line = '';
    par.split(' ').forEach(w => {
      const next = line ? line + ' ' + w : w;
      if (line && g.measureText(next).width > maxW) { out.push(line); line = '  ' + w; } else line = next;
    });
    out.push(line);
  });
  return out;
}
function shopBox(b) { g.fillStyle = '#000'; g.fillRect(b.x, b.y, b.w, b.h); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(b.x, b.y, b.w, b.h); }

function drawShop1() {
  const s = cur(), P = ST.shop, typing = shopTyping(), talk = typing && !P.narr && Math.floor(performance.now() / 110) % 2 == 0;
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const luc = isLucia(), cash = luc ? s.relics : s.coins, unit = luc ? ' SR' : ' BC';   // Lucia prices in Soul Relics
  if (luc) drawLuciaScene(talk); else drawShopScene(talk);
  /* left box: Daniel's line, then the list */
  shopBox(SHOPL);
  const x0 = SHOPL.x + 20, big = P.mode == 'talk', size = big ? 20 : 16, gap = big ? 30 : 22;
  let n = Math.max(0, shopChars());
  shopWrap(P.line, size, SHOPL.w - 40).slice(0, big ? 6 : 3).forEach((l, i) => {   // typed out letter by letter
    const show = l.slice(0, Math.max(0, n)); n -= l.length + 1;
    if (show) txt(show, x0, SHOPL.y + 32 + i * gap, size, big ? '#fff' : '#bbb', 'left', 0, true);
  });
  if (big && !typing && Math.floor(Date.now() / 400) % 2) txt('Enter / Z / Space / A', SHOPL.x + SHOPL.w - 16, SHOPL.y + SHOPL.h - 14, 14, '#888', 'right');
  if (P.mode == 'list') {
    const rows = shopRows(P.cat), top = shopTop();
    rows.forEach((r, k) => {
      if (k < top || k >= top + SHOP_ROWS) return;
      const on = P.li == k, ry = SHOPL.y + SHOP_ROW_Y + (k - top) * SHOP_ROW_GAP, sell = P.cat == 'SELL';
      if (on) soul(x0 + 2, ry - 6, '#19e3ff');
      txt('* ' + r.name, x0 + 22, ry, 17, luc && r.no ? '#555' : on ? '#ff0' : '#fff', 'left', 300, true);   // items Lucia won't buy are grayed out
      const tr = r.id && trinketOf(r.id);
      if (tr) { g.font = 'bold 17px monospace'; g.fillStyle = ITEMS[tr].col; g.fillRect(x0 + 22 + Math.min(300, g.measureText('* ' + r.name).width) + 8, ry - 12, 12, 12); }
      txt(r.no ? (luc ? 'NO' : 'NO DEAL') : r.sold ? 'SOLD OUT' : (sell ? '+' : '') + r.price + unit + (r.sr ? ' + ' + r.sr + ' SR' : ''), SHOPL.x + SHOPL.w - 36, ry, 15, r.sold || r.no ? '#555' : sell ? '#7dff3d' : cash < r.price || s.relics < (r.sr || 0) ? '#ff5a5a' : '#ffd23f', 'right', 0, true);
    });
    scrollArrows(SHOPL.x + SHOPL.w - 18, SHOPL.y + SHOP_ROW_Y - 14, SHOPL.y + SHOP_ROW_Y + (SHOP_ROWS - 1) * SHOP_ROW_GAP + 4, top > 0, top + SHOP_ROWS < rows.length);
    const r = rows[P.li];
    if (ST.msgT > 0) txt(ST.msg, x0, SHOPL.y + 196, 14, ST.msgCol, 'left', SHOPL.w - 40, true);
    else if (r) txt(r.detail, x0 + 22, SHOPL.y + 196, 14, '#888', 'left', SHOPL.w - 60, true);
  } else if (!big && ST.msgT > 0) txt(ST.msg, x0, SHOPL.y + 196, 14, ST.msgCol, 'left', SHOPL.w - 40, true);
  if (!big) {
    txt('BC ' + s.coins + '   SR ' + s.relics, x0, SHOPL.y + SHOPL.h - 16, 16, '#fff', 'left', 0, true);
    if (luc && P.mode == 'list' && P.cat == 'TRINKETS') txt('NEW IN ' + luciaTrLeft(s), SHOPL.x + SHOPL.w / 2 + 20, SHOPL.y + SHOPL.h - 16, 14, '#ff9ad5', 'center', 0, true);   // the shelf's restock timer
    txt('ITEMS ' + s.items.length + ' / ' + MAX_ITEMS, SHOPL.x + SHOPL.w - 20, SHOPL.y + SHOPL.h - 16, 16, itemsFull(s) ? '#ff5a5a' : '#fff', 'right', 0, true);
  }
  /* right box: the menu */
  shopBox(SHOPR);
  shopMenu().forEach((c, m) => {
    const ry = SHOPR.y + SHOP_MENU_Y + m * SHOP_MENU_GAP, sel = P.mode == 'menu' && P.m == m && !P.onCat, open = P.mode == 'list' && P.cat == c;
    if (sel) soul(SHOPR.x + 24, ry - 6, '#19e3ff');
    txt(c, SHOPR.x + 44, ry, 17, sel ? '#ff0' : open ? '#fff' : P.mode == 'talk' ? '#444' : '#888', 'left', 0, true);
    if (c == 'DEALS' && s.deal) {   // a deal is waiting: yellow "!"
      g.font = 'bold 17px monospace'; const bx = SHOPR.x + 44 + g.measureText(c).width + 16, by = ry - 6;
      g.fillStyle = '#000'; g.strokeStyle = '#ff0'; g.lineWidth = 2; g.beginPath(); g.arc(bx, by, 10, 0, 7); g.fill(); g.stroke();
      txt('!', bx, by + 6, 15, '#ff0', 'center', 0, true);
    }
  });
  if (!big) txt(P.mode == 'list' || P.menu == 'buy' || P.menu == 'talk' || P.onCat ? 'X / B: back' : luc ? 'Left: cat   X / B: leave' : 'X / B: leave', SHOPR.x + SHOPR.w / 2, SHOPR.y + SHOPR.h - 16, 13, '#777', 'center', 0, true);
}

function drawShopChoice() {
  const s = cur();
  txt('SHOPS', W / 2, 90, 40, '#fff', 'center', 0, true);
  for (let k = 0; k < 3; k++) {
    const x = SHOPC.x(k), y = SHOPC.y, on = ST.i == k, open = shopOpen(s, k), cx = x + SHOPC.w / 2;
    g.strokeStyle = on ? '#19e3ff' : '#444'; g.lineWidth = on ? 4 : 2; g.strokeRect(x, y, SHOPC.w, SHOPC.h);
    if (on) soul(x - 18, y + SHOPC.h / 2, '#19e3ff');
    if (open && k == 1) {   // Lucia's head (and hat) as the sign
      g.save(); g.translate(cx, y + 96); g.scale(.7, .7); g.translate(-340, -114); luciaHead(false, performance.now() / 1000 % 4 < .12); g.restore();
      txt("LUCIA'S", cx, y + 176, 20, on ? '#ff0' : '#fff', 'center', SHOPC.w - 16, true);
      txt('SHOP', cx, y + 200, 20, on ? '#ff0' : '#fff', 'center', SHOPC.w - 16, true);
      txt('OPEN', cx, y + 226, 15, '#7dff3d', 'center', 0, true);
    } else if (open) {   // Daniel's head as the shop's sign
      g.save(); g.translate(cx, y + 92); g.scale(.75, .75); g.translate(-340, -130); danielHead(false, performance.now() / 1000 % 4 < .12, shopNervous()); g.restore();
      txt("DANIEL'S", cx, y + 176, 20, on ? '#ff0' : '#fff', 'center', SHOPC.w - 16, true);
      txt('SHOP', cx, y + 200, 20, on ? '#ff0' : '#fff', 'center', SHOPC.w - 16, true);
      txt('OPEN', cx, y + 226, 15, '#7dff3d', 'center', 0, true);
    } else {
      txt('???', cx, y + 100, 48, '#555', 'center', 0, true);
      g.strokeStyle = '#777'; g.lineWidth = 3; g.beginPath(); g.arc(cx, y + 132, 11, Math.PI, 0); g.stroke();
      g.fillStyle = '#777'; g.fillRect(cx - 17, y + 130, 34, 26);
      txt('???', cx, y + 200, 20, on ? '#ff0' : '#555', 'center', 0, true);
      txt('LOCKED', cx, y + 226, 15, '#555', 'center', 0, true);
    }
  }
  backButton(ST.i == 3);
  drawMsg(545);
  txt('Left / Right choose    Enter / Z / A enter    X / B back', W / 2, 575, 14, '#777', 'center');
}
