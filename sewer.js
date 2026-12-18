/* ==========================================================================
   SOUL x BEAT — the SEWERS under Triangle Village (2026-12-03, approved plan; first piece).
   Loaded after group.js. A walkable map: the player is P1's cyan square (in co-op too: only P1 walks), moving like in
   battle (same speed, same dash, but the dash costs no SP here). Rooms are screen-sized (800x600, top-down);
   walking off an edge / through a door goes to the next room. Walls and murky water block the way.

   Built so far (approved 9-room route, rooms 1, 2 and 2a):
     r1  grate entrance: the ladder back up to Triangle Village (walk into it).
     r2  the first Smiley (pretending, scared) blocks the bridge. Walk into it: its talk; with Jack's Spare Smiley Mask
         you can put it on and skip the fight (no rewards, but it tells you about the storeroom potion). Spared in the
         fight: the same tip. Killed: no tip. Either way it's gone afterwards. Its fight uses the TEST A stand-in until
         the Smileys' attacks are designed.
     r2a the flooded storeroom (door top left of r2): an ATK Potion behind the crates (an HP Potion until 2026-12-06).
   Rooms 3-8 + the side branch (built 2026-12-03, approved mock-ups): r3 valves, r4 graffiti junction, r5 duo (sm2) +
   pipe potion + rubble to the r5a crawl tunnel (out of r1's left wall), r6 crate plates, r7 trio (sm3) + vault door + lever,
   r8 the Axel (pickup still to come), r6a the Rust Nook (off r6's right wall, 2026-12-07: the Jammed Metronome behind a
   cracked brick, flag swmet; Daxter fixes it, story.js; since 2026-12-17 the Dumb Smiley, sm5, stands guard in front of it). Side branch: b1 overflow, b2 dark maze, b3 second duo (sm4),
   b4 hideout (FADED PHOTO chest, switch lights the maze). Flags: swd, swv0a..swv2b, swg6, swg7, swtun, swvault, swpot2,
   swlamp, sm2t/sm3t/sm4t, sm2s/k, sm3s/k, sm4s/k.

   Save flags (s.seen): sewer = grate pried open, sewin = been down once, sm1t = fought the first Smiley at least once,
   sm1m / sm1s / sm1k = first Smiley skipped with the mask / spared / killed, swpot1 = storeroom potion taken.
   Hooks: story.js (hub extra 'sewer' in Triangle Village, storyPress/storyTap/drawStory/tickPlaytime, storyReturn),
   group.js (startGroupFight copies def.sewer onto ST.fight).
   ========================================================================== */

const SEW = { half: 8, spd: 250, dash: 760, dashT: .14, dashCd: .6 };
let SW = null;   // { room, p: { x, y, fx, fy, dash, dcd, dp, tr }, hold, t0 }
const sR = (x, y, w, h) => ({ x, y, w, h });

/* ---------- the rooms ---------- */
/* exits: L / R = [room, x] (y carries over), U / D = [room, x, y]. Walls only leave gaps where an exit is. */
const SEW_TOP = sR(0, 0, 800, 110), SEW_BOT = sR(0, 520, 800, 80);
const SEW_ROOMS = {
  r1: {
    walls: [SEW_TOP, SEW_BOT, sR(0, 110, 14, 140), sR(0, 320, 14, 200), sR(786, 110, 14, 40), sR(786, 262, 14, 258)],   // the low hole on the left = the crawl tunnel (5a)
    water: [sR(14, 430, 772, 90)],
    exits: { R: ['r2', 10], L: ['r5a', 790] },
  },
  r2: {
    walls: [sR(0, 0, 160, 110), sR(160, 0, 64, 40), sR(224, 0, 576, 110), SEW_BOT, sR(0, 110, 14, 40), sR(0, 262, 14, 258), sR(786, 110, 14, 300)],
    water: [sR(14, 300, 506, 70), sR(600, 300, 186, 70)],
    exits: { L: ['r1', 790], R: ['r3', 10] },
  },
  r3: {   // the valve room: the channel (SW_CHAN) blocks the way until it's drained
    walls: [SEW_TOP, SEW_BOT, sR(0, 110, 14, 300), sR(786, 110, 14, 120), sR(786, 340, 14, 180)],
    water: [],
    exits: { L: ['r2', 790], R: ['r4', 10] },
  },
  r4: {   // the graffiti junction
    walls: [sR(0, 0, 360, 110), sR(440, 0, 360, 110), sR(0, 520, 360, 80), sR(440, 520, 360, 80), sR(0, 110, 14, 120), sR(0, 340, 14, 180), sR(786, 110, 14, 120), sR(786, 340, 14, 180)],
    water: [sR(14, 140, 316, 70), sR(470, 140, 316, 70), sR(14, 360, 316, 160), sR(470, 360, 316, 160)],
    exits: { L: ['r3', 790], R: ['r5', 10], U: ['r7', 400, 570], D: ['b1', 400, 30] },
  },
  r5: {   // the Smiley duo
    walls: [sR(0, 0, 360, 110), sR(440, 0, 360, 110), sR(0, 520, 110, 80), sR(210, 520, 590, 80), sR(0, 110, 14, 120), sR(0, 340, 14, 180), sR(786, 110, 14, 410)],
    water: [sR(14, 430, 90, 90)],
    pipes: [sR(560, 375, 226, 48), sR(560, 375, 48, 95)],   // the big pipe; the potion hides in the corner behind it
    exits: { L: ['r4', 790], U: ['r6', 400, 560], D: ['r5a', 640, 30] },
  },
  r5a: {   // the collapsed crawl tunnel: you walk inside the corridor pieces (path) instead of around walls
    walls: [], water: [],
    path: [sR(603, -20, 74, 217), sR(113, 123, 564, 74), sR(113, 123, 74, 364), sR(113, 413, 424, 74), sR(463, 248, 74, 239), sR(463, 248, 357, 74)],
    exits: { U: ['r5', 160, 570], R: ['r1', 10] },   // it winds back east under r1's floor: walking out of its right end comes out of r1's left-wall hole
  },
  r6: {   // the crate room
    walls: [SEW_TOP, sR(0, 520, 360, 80), sR(440, 520, 360, 80), sR(0, 110, 14, 120), sR(0, 340, 14, 180), sR(786, 110, 14, 40), sR(786, 240, 14, 280)],   // the gap high on the right = the Rust Nook (2026-12-07)
    water: [sR(560, 290, 226, 230)],
    exits: { D: ['r5', 400, 40], L: ['r7', 790], R: ['r6a', 10] },
  },
  r6a: {   // the Rust Nook (user 2026-12-07): a small dead end off the crate room; the Jammed Metronome hides behind a cracked brick
    walls: [SEW_TOP, SEW_BOT, sR(0, 110, 14, 40), sR(0, 240, 14, 280), sR(520, 110, 280, 410)],
    water: [],
    pipes: [sR(30, 430, 110, 80)],   // the junk heap (solid)
    exits: { L: ['r6', 790] },
  },
  r7: {   // the Smiley trio, the vault door (to r8) and the gate down to r4
    walls: [sR(0, 0, 340, 110), sR(460, 0, 340, 110), sR(0, 520, 360, 80), sR(440, 520, 360, 80), sR(0, 110, 14, 410), sR(786, 110, 14, 120), sR(786, 340, 14, 180)],
    water: [sR(14, 110, 160, 410), sR(626, 110, 160, 110), sR(626, 350, 160, 170)],
    exits: { R: ['r6', 10], D: ['r4', 400, 30], U: ['r8', 400, 560] },
  },
  r8: {   // the Axel's back room
    walls: [SEW_TOP, sR(0, 520, 360, 80), sR(440, 520, 360, 80), sR(0, 110, 240, 410), sR(560, 110, 240, 410)],
    water: [],
    exits: { D: ['r7', 400, 60] },
  },
  b1: {   // side branch: the overflow room
    walls: [sR(0, 0, 360, 110), sR(440, 0, 360, 110), SEW_BOT, sR(0, 110, 14, 170), sR(0, 350, 14, 170), sR(786, 110, 14, 410)],
    water: [sR(14, 170, 346, 110), sR(440, 170, 346, 110)],
    crates: [sR(600, 420, 56, 56), sR(660, 440, 44, 44)],
    exits: { U: ['r4', 400, 570], L: ['b2', 790] },
  },
  b2: { walls: [], water: [], exits: { R: ['b1', 10], L: ['b3', 790] } },   // the dark maze (walls from SW_MAZE)
  b3: {   // the second Smiley duo
    walls: [SEW_TOP, SEW_BOT, sR(0, 110, 14, 170), sR(0, 350, 14, 170), sR(786, 110, 14, 170), sR(786, 350, 14, 170)],
    water: [sR(300, 110, 200, 170), sR(300, 350, 200, 170)],
    exits: { R: ['b2', 10], L: ['b4', 790] },
  },
  b4: {   // the Smileys' hideout (dead end)
    walls: [SEW_TOP, SEW_BOT, sR(0, 110, 14, 410), sR(786, 110, 14, 170), sR(786, 350, 14, 170)],
    water: [],
    crates: [sR(600, 420, 60, 60), sR(670, 440, 46, 46)],
    exits: { R: ['b3', 10] },
  },
  r2a: {
    walls: [sR(0, 0, 800, 110), sR(0, 520, 368, 80), sR(432, 520, 368, 80), sR(0, 110, 14, 410), sR(786, 110, 14, 410)],
    water: [sR(14, 110, 250, 150), sR(540, 360, 246, 160)],
    crates: [sR(330, 130, 56, 56), sR(392, 144, 46, 46), sR(150, 380, 56, 56), sR(640, 170, 56, 56), sR(214, 436, 46, 46)],
  },
};
const SM1_BOX = sR(524, 150, 72, 150);   // the first Smiley (blocks the bridge)
const SM1_X = 560, SM1_Y = 160, SM1_SC = .48;
const POT1 = { x: 110, y: 478 };          // the storeroom potion (behind the crates)
const LADDER = sR(370, 100, 60, 14);      // r1: walk up into it

/* ---------- rooms 3-8 + the side branch (layout approved 2026-12-03, mock-ups) ---------- */
const SW_CHAN = sR(380, 110, 90, 410);                      // r3: the channel (gone once drained)
const SW_VX = [120, 200, 280], SW_VY = 170;                  // r3: the three valve wheels
const SW_VBOX = i => sR(SW_VX[i] - 24, SW_VY - 24, 48, 48);
const SW_V0 = [0, 1, 3];                                     // their pointers at the start (0 up, 1 right, 2 down, 3 left); solved = all 2
const SW_GATE4 = sR(360, 0, 80, 110), SW_GATE7 = sR(360, 520, 80, 80), SW_LEVER = sR(290, 466, 26, 44);
const SW_GATE6 = sR(0, 230, 14, 110), SW_RUBBLE = sR(110, 520, 100, 80), SW_DOOR = sR(340, 20, 120, 90);
const SW_POT2 = { x: 745, y: 478 };                          // r5: behind the big pipe
const SW_DUO = sR(330, 110, 140, 115), SW_TRIO = sR(270, 110, 260, 125), SW_DUO2 = sR(40, 210, 190, 150);
const SW_STONE = sR(350, 236, 100, 44), SW_AXEL = sR(340, 160, 120, 130), SW_MASKS = { x: 290, y: 472 };
const SW_CHEST = sR(380, 274, 90, 66), SW_SWITCH = sR(620, 30, 44, 80);
const SW_MATS = [sR(90, 170, 120, 54), sR(90, 260, 120, 54), sR(90, 350, 120, 54)];
/* r6 crates: floor cells (col, row) = (x / 80, (y - 110) / 60); three plates near the gate */
const SW_PLATES = [[1, 1], [2, 2], [1, 3]], SW_CR0 = [[4, 2], [6, 1], [5, 4]];
const swCell = (c, r) => sR(c * 80 + 10, 110 + r * 60 + 5, 60, 50);
const SW_BRICK = sR(520, 300, 40, 20);   // r6a: the cracked brick in the back wall (flag swmet = searched)
const SM5_BOX = sR(440, 248, 80, 104);   // r6a: the Dumb Smiley, right in front of the brick (reaches the wall, so the brick can't be reached past it)
/* b2: the dark maze, 21 x 13 cells over the floor; '#' = wall. Both openings are on row 6 (y ~315). */
const SW_MAZE = ['#####################', '#.....#.......#.....#', '#.###.#.#####.#.###.#', '#.#...#.#...#...#...#', '#.#.###.#.#.#####.###', '#.#.....#.#.....#...#',
  '..#######.#####.###..', '#.......#.#...#.....#', '#.#####.#.#.#.#####.#', '#.#...#...#.#.....#.#', '#.#.#.#####.#####.#.#', '#...#.......#.......#', '#####################'];
const SW_MW = 800 / 21, SW_MH = 410 / 13;
const SW_MAZE_WALLS = (() => { const out = [SEW_TOP, SEW_BOT];
  SW_MAZE.forEach((row, r) => { for (let c = 0; c < 21;) { if (row[c] != '#') { c++; continue; } let e = c; while (e < 21 && row[e] == '#') e++;
    out.push(sR(c * SW_MW, 110 + r * SW_MH, (e - c) * SW_MW, SW_MH)); c = e; } });
  return out; })();
const SW_MARKS = [[7, 2], [13, 7], [3, 9], [17, 5]];          // faint glowing smileys in the maze (landmarks)

/* lines (approved 2026-12-03 unless marked) */
const SWL = {
  graf: ['* Dozens of smiley faces are painted across the bricks.', "* Some are so faded they're barely there.", '* Under the oldest one, faint letters:\n  WE WERE HERE FIRST.'],
  gate4: ['* A rusty barred gate.', "* It's locked from the other side."],
  gate6: ['* A heavy barred gate.', "* It won't budge."],
  rubbleUp: ['* Rubble blocks the way.', "* It's packed too tight from this side."],
  masks: ['* A pile of old cracked masks.', '* Some are yellow under the pink.'],
  mats: ['* Old pink sleeping mats.', '* Someone carved a tiny smiley into each one.'],
  lamp: ['* You pull the switch.', '* Somewhere behind you, old lamps flicker on.'],
  chest: ['* You open the chest.', '* Inside, wrapped in a plastic bag, is an old photo.', '* A crowd of smiling yellow masks,\n  squeezed together.', '* The smallest one, at the edge, looks...\n  familiar.', '* You got the FADED PHOTO!'],
  /* the small puzzle / door / lever lines (drafted by Claude, approved 2026-12-04 with tweaks) */
  drained: ['* Somewhere below, sluices clank open.', '* The channel drains away with a loud gurgle.'],
  valveDone: ['* The valves are rusted in place now.'],
  gate6open: ['* CLUNK!', '* Somewhere, a heavy gate grinds open.'],
  lever: ['* CLUNK! The gate below grinds open.'],
  leverDone: ['* The lever is already pulled.'],
  door: ['* A round metal door with a big wheel.'],
  doorOpen: ['* You heave the wheel around...', '* The door swings open with a groan.'],
  lampDone: ['* The switch is already down.\n  The lamps hum quietly.'],
  chestDone: ['* The chest is empty.\n  It still smells like old plastic.'],
  axel: ['* Leaning against the stone is an axe.', '* Its edge glows a soft neon pink.', '* Someone carved a name into the handle: AXEL.'],   // approved 2026-12-04
  axelGot: '* You got THE AXEL!',
  axelFull: ["* You can't carry it. Your items are full."],
};
/* the Smiley groups (talk approved 2026-12-03; sm4 = the second duo, approved 2026-12-04) */
const SMG = {
  sm2: { room: 'r5', box: SW_DUO, won: [400, 250], lost: [120, 285], n: 2, intro: '* The Smileys step forward in perfect sync.',
    talk: ['* Two muddy figures stand perfectly still\n  by the pipes.', '* Their masks turn toward you at the exact\n  same time.', '* SMILEY A: Oh. A visitor.', '* SMILEY B: We literally never get visitors.', '* SMILEY A: Stay. Stay forever.', '* SMILEY B: Smile with us.'],
    again: ['* SMILEY A: You came back.', '* SMILEY B: We knew you would. Everyone does.'],
    mask: ['* You put on the Spare Smiley Mask.', '* SMILEY A: ...', '* SMILEY B: That mask is fake.', '* SMILEY A: The smile has to come from the inside.', '* SMILEY B: Let us help you with that.'],
    spared: ["* The muck drips off the Smileys' masks.", '* SMILEY A: ...Wait. Where even are we?', '* SMILEY B: Ugh, my head. Did we, like...\n  do something weird?', "* SMILEY B: Uh, thanks, I guess. There's\n  something shiny behind that big pipe, btw.", '* The Smileys stumble off into the dark.'] },
  sm3: { room: 'r7', box: SW_TRIO, won: [400, 260], lost: [700, 285], n: 3, intro: '* The Smileys raise their hands in perfect unison.',
    talk: ['* The tunnel opens into a wide chamber.', '* Three Smileys stand in a row before\n  a sealed door.', "* SMILEY A: Shh. Someone's here.", '* SMILEY B: They got past the others.', '* SMILEY C: Then they can stay with us instead.', '* SMILEYS: Smile. Smile. Smile.'],
    again: ['* SMILEY C: Back for more?', '* SMILEY A: The door stays shut.'],
    mask: ['* You put on the Spare Smiley Mask.', '* SMILEY C: Cute mask.', '* SMILEY B: But we can see right through it.', '* SMILEY A: Literally.'],
    spared: ['* The muck slides off all three masks.', '* SMILEY C: Whoa... I can actually think again.', '* SMILEY A: That door? We were, like, guarding\n  something in there. No idea why.', "* SMILEY B: Honestly? It's yours. Take it.", '* The Smileys wander off toward the light.'] },
  sm4: { room: 'b3', box: SW_DUO2, won: [180, 315], lost: [640, 315], n: 2, intro: "* The Smileys rise from the water's edge,\n  still humming.",   // talk approved 2026-12-04
    talk: ['* Two Smileys sit at the edge of the water.', "* They're humming the same tune.\n  Perfectly in sync.", "* SMILEY A: Shh. You'll wake the others.", '* SMILEY B: There are no others. Not anymore.', '* SMILEY A: ...Right. Just us.', '* SMILEY B: And now you. Stay. Smile.'],
    again: ['* SMILEY B: You found your way back\n  through the dark.', "* SMILEY A: Most people don't."],
    mask: ['* You put on the Spare Smiley Mask.', '* SMILEY A: ...That mask.', "* SMILEY B: It's too clean. Ours were clean once.", "* SMILEY A: Don't think about that."],
    spared: ["* The muck drips off the Smileys' masks.", '* SMILEY A: Huh. Is this... our old hideout?', '* SMILEY B: We used to sleep here. All of us.\n  I think.', "* SMILEY A: There's an old chest in there. We,\n  like, never opened it. Felt wrong to.", "* SMILEY B: Maybe it's meant for you.", '* The Smileys wander off toward the light.'] },
};
/* the Dumb Smiley (user 2026-12-17, round 1; lines approved): guards the Rust Nook's brick. The Spare Smiley Mask fools it
   (it lets you go: flag sm5m, no fight, no rewards). Flags sm5t / sm5m / sm5s / sm5k. The Nook's rats join its fight (round 2, startSm5 + smiley.js). */
SMG.sm5 = { room: 'r6a', box: SM5_BOX, won: [400, 300], lost: [60, 195], n: 1, intro: '* The Dumb Smiley trips into a fighting pose.',
  talk: ['* A Smiley stands with its mask pressed\n  against the wall.', '* DUMB SMILEY: ...Brick. Nice brick.', "* DUMB SMILEY: Huh? Who's there?\n  Smile with... uh... the thing."],
  again: ['* DUMB SMILEY: You again. ...Wait.\n  Have we met?'],
  mask: ['* You put on the Spare Smiley Mask.', '* DUMB SMILEY: Oh! Hi, buddy!\n  You smile real good.', "* DUMB SMILEY: You like bricks too?\n  It's all yours, buddy!", '* The Dumb Smiley waddles off,\n  waving at the wall.'],
  spared: ['* The muck slides off its mask.', '* DUMB SMILEY: ...Why was I hugging a wall?', '* The Dumb Smiley wanders off\n  toward the light.'] };
const smGone = (s, id) => !!(s.seen[id + 's'] || s.seen[id + 'k'] || ((id == 'sm1' || id == 'sm5') && s.seen[id + 'm']));

/* ---------- the first Smiley's lines (drafted by Claude 2026-12-03; first pass for the user to check) ---------- */
const SM1 = {
  intro: ['* Something shuffles in the dark of the sewer.', '* A muddy figure in a smiley mask spins around.',
    "* SMILEY: W-whoa! Stay back! I'm totally corrupted!", '* SMILEY: Like, SUPER corrupted. Grrr.'],
  again: ['* SMILEY: Y-you again?! Stay back!', "* SMILEY: I'm still super corrupted, you know!"],
  mask: ['* You put on the Spare Smiley Mask.', "* SMILEY: ...Oh. OH. You're one of us!",
    '* SMILEY: Phew. You literally almost gave me\n  a heart attack.',
    "* SMILEY: Hey... be careful further in.\n* The others down there aren't pretending\n  anymore.",
    "* SMILEY: Oh, and... there's a potion stashed\n  in the old storeroom.\n* You didn't hear it from me.",
    '* You take the mask off again.', '* The Smiley scurries off into the dark.'],
  fight: ["* SMILEY: D-don't come any closer!"],
  spared: ['* SMILEY: Okay, okay, truce! Ugh, fine.\n* Here\'s a tip...',
    "* SMILEY: There's a potion stashed in the old\n  storeroom. You didn't hear it from me.", '* The Smiley scurries off into the dark.'],
};
const sm1Gone = s => !!(s.seen.sm1m || s.seen.sm1s || s.seen.sm1k);

/* ---------- entering / leaving ---------- */
/* Triangle Village's SEWERS spot (story.js hubActivate): locked until the Crowbar pries the grate open */
function sewerGrate() {
  const s = cur();
  AC && sfxSel();
  if (s.seen.sewer) { askYesNo('', ['Climb down into the sewers?'], enterSewer); return; }
  if (!s.keys.includes('crowbar')) { hubSay(['* A rusty sewer grate is set into the ground.', "* It won't budge with your bare hands."]); return; }
  hubSay('* A rusty sewer grate is set into the ground.', () => askYesNo('', ['Pry it open with the Crowbar?'], () => {
    s.seen.sewer = 1; storySave();
    if (AC) { noise(T0(), .25, .12, 1800); tone(180, T0() + .05, .3, 'square', .08); }
    hubSay(['* You jam the Crowbar under the grate\n  and heave...', '* CLANG! The grate slides aside.', '* A damp, musty smell rises from below.'],
      () => askYesNo('', ['Climb down into the sewers?'], enterSewer));
  }));
}
function enterSewer() {
  const s = cur();
  S = 'story'; storyGo('sewer');
  mode = s.np;   // input(): P1's own keys in co-op
  SW = { room: 'r1', p: sewP(400, 150), hold: 'ladder', t0: performance.now() };
  AC && sfxGo();
  if (!s.seen.sewin) { s.seen.sewin = 1; storySave(); hubSay(['* You climb down the rusty ladder.', '* It smells... exactly how you\'d expect.']); }
}
const sewP = (x, y) => ({ x, y, fx: 0, fy: 1, dash: 0, dcd: 0, dp: 1, tr: [] });
function leaveSewer() {
  SW = null;
  AC && sfxSel();
  storyGo('hub', 2, extraCol('sewer'));   // back on the grate (just right of BACK)
  hubNews(resolveHeld);   // thefts / trinkets still waiting from fights down here
}
/* back from a sewer fight (story.js storyReturn): res = 's' spared, 'k' killed, 'flee', 'lost' */
function sewerBack(id, res) {
  const s = cur();
  S = 'story'; storyGo('sewer'); mode = s.np;
  const won = res == 's' || res == 'k', G = SMG[id];
  const at = G ? (won ? G.won : G.lost) : won ? [470, 230] : [300, 210];
  SW = { room: G ? G.room : 'r2', p: sewP(at[0], at[1]), hold: null, t0: performance.now() };
  if (won) {
    s.seen[id + (res == 's' ? 's' : 'k')] = 1;
    if (res == 's') hubSay(G ? G.spared : SM1.spared, resolveHeld); else resolveHeld();   // a dropped / loosened Skill Trinket goes into your items right here, not later in the village (2026-12-05)
    sewDoneCheck(s);
  } else hubNews(resolveHeld);   // lost / fled: "* Your X was stolen." and any loosened trinket right here in the sewers, not later in the village (2026-12-05)
  storySave();
}
/* every sewer fight cleared (spared, killed, or the first Smiley talked down with the mask): the Sewers background style unlocks in Settings (script.js) */
function sewDoneCheck(s) {
  if (s.seen.sewdone || !['sm1', 'sm2', 'sm3', 'sm4', 'sm5'].every(k => smGone(s, k))) return;
  s.seen.sewdone = 1; if (typeof unlockSoulBg == 'function') unlockSoulBg('sewer');
}

/* ---------- the corrupted Smileys (duo, trio, second duo): they fight whatever you do; the mask only gets a reaction ---------- */
function talkSmG(id) {
  const s = cur(), G = SMG[id], fight = () => startSmG(id);
  hubSay(s.seen[id + 't'] ? G.again : G.talk, () => {
    if (s.keys.includes('smask')) askYesNo('', ['Put on the Spare Smiley Mask?'], () => hubSay(G.mask, fight), fight);
    else fight();
  });
}
function startSmG(id) {
  const s = cur(), G = SMG[id];
  s.seen[id + 't'] = 1; storySave();
  /* a duo (user 2026-12-17): if at least one rat is in the room (not running off), ONE joins the fight (smiley.js rats) */
  const rat = G.n == 2 && ((SW && SW.rats) || []).find(r => !r.gone && r.st != 'run');
  SW = null;
  startGroupFight({ id: 'smileya', sewer: id, intro: G.intro + (rat ? '\n* A rat scurries in after them!' : ''),
    members: [...[1, 2, 3].slice(0, G.n).map(j => ({ id: 'smiley' + 'abc'[j - 1], bi: SM_BI + j, def: 7, bc: 15, exp: 40, sr: 1 })),
      ...(rat ? [{ id: 'swrat', bi: RAT_BI, def: 2, bc: 3, exp: 8, sr: 0, rx0: rat.x, ry0: rat.y }] : [])] });   // rx0 / ry0: where it lies if killed on the genocide route
}

/* ---------- the Dumb Smiley (Rust Nook) ---------- */
function talkSm5() {
  const s = cur(), G = SMG.sm5, fight = () => startSm5();
  hubSay(s.seen.sm5t ? G.again : G.talk, () => {
    if (s.keys.includes('smask')) askYesNo('', ['Put on the Spare Smiley Mask?'], () => hubSay(G.mask, () => { s.seen.sm5m = 1; sewDoneCheck(s); storySave(); }), fight);
    else fight();
  });
}
function startSm5() {
  const s = cur();
  s.seen.sm5t = 1; storySave();
  /* round 2 (2026-12-17): the rats in the Nook right now (not running off) join it: none, RAT, or RAT A + RAT B (smiley.js) */
  const live = ((SW && SW.rats) || []).filter(r => !r.gone && r.st != 'run').slice(0, 2), nr = live.length;
  SW = null;
  const rats = live.map((r, j) => ({ id: 'swrat' + (nr > 1 ? 'ab'[j] : ''), bi: RAT_BI + (nr > 1 ? 1 + j : 0), def: 2, bc: 3, exp: 8, sr: 0, rx0: r.x, ry0: r.y }));
  startGroupFight({ id: 'smileyd', sewer: 'sm5', intro: SMG.sm5.intro + ['', '\n* A rat scurries in after it!', '\n* Two rats scurry in after it!'][nr],
    members: [{ id: 'smileyd', bi: SMD_BI, def: 7, bc: 15, exp: 40, sr: 1 }, ...rats] });
}

/* ---------- the first Smiley ---------- */
function talkSm1() {
  const s = cur(), mask = s.keys.includes('smask');
  const fight = () => hubSay(SM1.fight, startSm1);
  hubSay(s.seen.sm1t ? SM1.again : SM1.intro, () => {
    if (mask) askYesNo('', ['Put on the Spare Smiley Mask?'], () => hubSay(SM1.mask, () => { s.seen.sm1m = 1; sewDoneCheck(s); storySave(); }), fight);
    else fight();
  });
}
function startSm1() {
  const s = cur();
  s.seen.sm1t = 1; storySave();
  SW = null;
  /* the first Smiley (smiley.js); DEF and rewards are still provisional */
  startGroupFight({ id: 'smiley1', sewer: 'sm1', intro: '* The Smiley shakily raises its fists.',
    members: [{ id: 'smiley1', bi: SM_BI, def: 6, bc: 15, exp: 40, sr: 1 }] });
}
FOE_NAMES.smiley1 = 'The Smiley';

/* ---------- the storeroom potion ---------- */
function takePot1() {
  const s = cur();
  if (itemsFull(s)) { hubSay(["* There's an ATK Potion tucked behind\n  the crates.", '* Your items are full.']); return; }
  s.items.push('atkpot'); s.seen.swpot1 = 1; storySave();
  if (AC) { tone(1046, T0(), .08, 'square', .1); tone(1568, T0() + .07, .12, 'square', .1); }
  hubSay('* You found an ATK Potion tucked behind\n  the crates!');
}

/* ---------- walking ---------- */
/* r3's channel: still there until drained */
const swWet = (s, room) => room == 'r3' && !s.seen.swd ? [SW_CHAN] : SEW_ROOMS[room].water;
function sewSolids() {
  const s = cur(), rm = SW.room, R = SEW_ROOMS[rm], out = [...(rm == 'b2' ? SW_MAZE_WALLS : R.walls), ...swWet(s, rm), ...(R.crates || []), ...(R.pipes || [])];
  if (rm == 'r2' && !sm1Gone(s)) out.push(SM1_BOX);
  if (rm == 'r3') SW_VX.forEach((x, i) => out.push(SW_VBOX(i)));
  if (rm == 'r4' && !s.seen.swg7) out.push(SW_GATE4);
  if (rm == 'r5') { if (!smGone(s, 'sm2')) out.push(SW_DUO); if (!s.seen.swtun) out.push(SW_RUBBLE); }
  if (rm == 'r6') { if (!s.seen.swg6) out.push(SW_GATE6); (SW.cr || []).forEach(([c, r]) => out.push(swCell(c, r))); }
  if (rm == 'r7') { if (!smGone(s, 'sm3')) out.push(SW_TRIO); if (!s.seen.swvault) out.push(SW_DOOR); if (!s.seen.swg7) out.push(SW_GATE7); out.push(SW_LEVER); }
  if (rm == 'r8') out.push(SW_STONE);
  if (rm == 'b3' && !smGone(s, 'sm4')) out.push(SW_DUO2);
  if (rm == 'r6a' && !smGone(s, 'sm5')) out.push(SM5_BOX);
  if (rm == 'b4') out.push(SW_CHEST);
  return out;
}
/* r5a: the player's whole square must stay inside the corridor pieces (and out of the rubble at the top until it's cleared) */
function swPathOk(x, y) {
  const h = SEW.half - .01, P = SEW_ROOMS.r5a.path;
  if (!cur().seen.swtun && y - h < 70) return false;
  return [[x - h, y - h], [x + h, y - h], [x - h, y + h], [x + h, y + h]].every(([px, py]) => P.some(r => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h));
}
const sewHit = (x, y, r) => x + SEW.half > r.x && x - SEW.half < r.x + r.w && y + SEW.half > r.y && y - SEW.half < r.y + r.h;
const sewNear = (p, r, m) => p.x + SEW.half + m > r.x && p.x - SEW.half - m < r.x + r.w && p.y + SEW.half + m > r.y && p.y - SEW.half - m < r.y + r.h;
function sewMove(p, dx, dy, sol) {
  if (SW.room == 'r5a') { if (swPathOk(p.x + dx, p.y)) p.x += dx; if (swPathOk(p.x, p.y + dy)) p.y += dy; return; }
  let nx = p.x + dx;
  for (const r of sol) if (sewHit(nx, p.y, r)) nx = dx > 0 ? r.x - SEW.half : r.x + r.w + SEW.half;
  p.x = nx;
  let ny = p.y + dy;
  for (const r of sol) if (sewHit(p.x, ny, r)) ny = dy > 0 ? r.y - SEW.half : r.y + r.h + SEW.half;
  p.y = ny;
}
function sewUpd(dt) {
  const p = SW.p;
  p.tr.forEach(t => t.a -= dt * 4); p.tr = p.tr.filter(t => t.a > 0);
  p.dcd = Math.max(0, p.dcd - dt);
  if (ST.tb || ST.ask || ST.panel || SW.menu) { p.dp = 1; p.dash = 0; return; }   // talking / the menu: frozen (and a held key needs a fresh press to dash)
  const [x, y, d] = input({ i: 0 });
  if (x || y) { p.fx = x; p.fy = y; }
  if (d && !p.dp && p.dcd <= 0) { p.dash = SEW.dashT; p.dcd = typeof storyDashCd == 'function' ? storyDashCd(0) : SEW.dashCd;   /* Dash Trinket: halved */ sfxDash(); }   // free dash (no SP down here)
  p.dp = d;
  const mk = (cur().players[0] || {}).muck > 0 ? MUCK_MUL : 1;   // P1 Mucky (a Smiley's Muck Tide): 25% slower down here too, walk and dash (user 2026-12-18)
  const spm = storySpeed(0) * mk;   // P1's Speed Trinket: +30% walking, like in battle (the dash is left alone; user 2026-12-06)
  let vx = x * SEW.spd * spm, vy = y * SEW.spd * spm;
  if (p.dash > 0) { p.dash -= dt; const l = Math.hypot(p.fx, p.fy) || 1; vx = p.fx / l * SEW.dash * mk; vy = p.fy / l * SEW.dash * mk; p.tr.push({ x: p.x, y: p.y, a: .6 }); }
  const sol = sewSolids(), n = Math.max(1, Math.ceil(Math.hypot(vx, vy) * dt / 6));
  for (let k = 0; k < n; k++) sewMove(p, vx * dt / n, vy * dt / n, sol);
  if (SW.room == 'r6') swPush(p, x, y, dt);
  ratsUpd(dt, p);
  sewEdges(p);
  sewTriggers(p);
}
function sewGo(room, x, y) {
  const s = cur();
  if (room == 'b2') y = 315;                                    // the maze's openings are one cell tall
  if ((room == 'r1' && x < 100) || (room == 'r5a' && x > 700)) y = Math.max(258, Math.min(312, y));   // the crawl hole
  SW.room = room; SW.p.x = x; SW.p.y = y; SW.p.tr = []; SW.p.dash = 0; SW.hold = null;
  if (room == 'r6') SW.cr = (s.seen.swg6 ? SW_PLATES : SW_CR0).map(c => c.slice());   // the crates start over each visit until solved
  SW.rats = ratSpawn(SW.p); SW.pops = [];
}

/* ---------- rats (locked 2026-12-05): any room, rolled each time you walk in: 25% chance of rats (1, or 2 about 30% of the time),
   at least 220 px from you. They wander slowly (70 px/s, sometimes a 150 px/s burst), stop to sniff, never chase.
   Walk into one: it steals a random item from your bag (never key items or equipped gear) and runs off (not while you carry a
   Tame Rat: it guards your bag). Dash into / past one: it
   jumps with a "!" and runs off with nothing. Gone for the visit either way. ---------- */
const RAT = { chance: .25, two: .3, far: 220, walk: 70, burst: 150, run: 420, hit: 20, scare: 34, half: 7 };
function ratOk(x, y) {
  if (SW.room == 'r5a') { const P = SEW_ROOMS.r5a.path, h = RAT.half; return [[x - h, y - h], [x + h, y - h], [x - h, y + h], [x + h, y + h]].every(([px, py]) => P.some(r => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h)) && (cur().seen.swtun || y - h >= 70); }
  if (x < 16 || x > 784 || y < 120 || y > 510) return false;
  return !sewSolids().some(r => x + RAT.half > r.x && x - RAT.half < r.x + r.w && y + RAT.half > r.y && y - RAT.half < r.y + r.h);
}
/* b2, the dark maze (user 2026-12-08: rats should get through it much easier): rats walk the middle of the paths, one cell
   at a time; at a corner they turn, at a junction they pick a random open way, and they only turn back at a dead end. */
const ratCellOpen = (c, r) => r >= 0 && r < 13 && c >= 0 && c < 21 && SW_MAZE[r][c] != '#';
const ratCellXY = (c, r) => [(c + .5) * SW_MW, 110 + (r + .5) * SW_MH];
function ratMazeNext(r) {
  const D = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => ratCellOpen(r.gc + dx, r.gr + dy));
  const fwd = D.filter(([dx, dy]) => !(dx == -r.dx && dy == -r.dy && (r.dx || r.dy)));
  const pick = (fwd.length ? fwd : D)[Math.floor(Math.random() * (fwd.length ? fwd : D).length)];
  if (!pick) return;
  r.dx = pick[0]; r.dy = pick[1]; r.gc += r.dx; r.gr += r.dy;
}
function ratMazeWalk(r, dt) {
  let step = r.sp * dt;
  for (let k = 0; k < 3 && step > 0; k++) {
    const [tx, ty] = ratCellXY(r.gc, r.gr), d = Math.hypot(tx - r.x, ty - r.y);
    if (d > step) { r.x += (tx - r.x) / d * step; r.y += (ty - r.y) / d * step; break; }
    r.x = tx; r.y = ty; step -= d; ratMazeNext(r);   // reached the cell's middle: choose the next one
  }
  if (r.dx) r.face = r.dx;
}
function ratSpawn(p) {
  if (Math.random() >= RAT.chance) return [];
  const n = Math.random() < RAT.two ? 2 : 1, out = [];
  if (SW.room == 'b2') {   // the maze: start in the middle of a path cell (not the two openings)
    for (let i = 0; i < n; i++) for (let k = 0; k < 200; k++) {
      const gc = 1 + Math.floor(Math.random() * 19), gr = 1 + Math.floor(Math.random() * 11);
      if (!ratCellOpen(gc, gr)) continue;
      const [x, y] = ratCellXY(gc, gr);
      if (Math.hypot(x - p.x, y - p.y) < RAT.far) continue;
      out.push({ x, y, gc, gr, dx: 0, dy: 0, maze: 1, a: 0, st: 'walk', t: Math.random(), sp: RAT.walk, face: 1, ph: Math.random() * 6, hop: 0 }); break;
    }
    return out;
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < 60; k++) {
    const x = 40 + Math.random() * 720, y = 130 + Math.random() * 370;
    if (Math.hypot(x - p.x, y - p.y) < RAT.far || !ratOk(x, y)) continue;
    out.push({ x, y, a: Math.random() * 6.28, st: 'walk', t: Math.random(), sp: RAT.walk, face: 1, ph: Math.random() * 6, hop: 0 }); break;
  }
  return out;
}
function ratSqueak() { if (AC) { tone(2200, T0(), .06, 'square', .05, 2900); tone(2600, T0() + .08, .05, 'square', .05, 3200); } }
function ratFlee(r, p) { r.st = 'run'; r.tx = r.x < p.x ? -40 : 840; ratSqueak(); }
function ratSteal(r, p) {
  const s = cur();
  ratFlee(r, p);
  const can = s.items.map((_, k) => k).filter(k => ITEMS[s.items[k]].type != 'gadget');   // gadgets (the Metronome) are never stolen
  if (!can.length) { hubSay(['* A rat darts into you!', '* It sniffs your empty pockets\n  and scurries off, disappointed.']); return; }
  /* a Tame Rat in your bag guards it (user 2026-12-06): it squeaks at the wild rat, which runs off with nothing */
  if (s.items.some(e => baseId(e) == 'rat')) { setTimeout(ratSqueak, 140); hubSay(['* A rat darts into you!', '* Your Tame Rat pokes its head out\n  and squeaks at it!', '* The wild rat scurries off\n  empty-handed.']); return; }
  const k = can[Math.floor(Math.random() * can.length)], e = s.items[k], it = ITEMS[e] || ITEMS[baseId(e)];
  s.items.splice(k, 1); storySave();
  hubSay(['* A rat darts into you!', '* It snatched your ' + (it ? it.name : 'item').replace(/^The /, '') + '\n  and scurried off!']);
}
/* carrying Lucia's Cheese (2026-12-05): the rat stops and sniffs first. Offer it: the Cheese is used up, 50% the rat is tamed
   (a Tame Rat takes the Cheese's place in your bag), else it runs off with the Cheese. Don't: it steals as usual. */
const RAT_TAME = .5;
function ratOffer(r, p) {
  const s = cur();
  r.offered = 1; r.st = 'sniff'; r.t = 99;
  hubSay(['* The rat sniffs the air.\n* It smells your Cheese.'], () => askYesNo('', ['Offer it some Cheese?'], () => {
    const k = s.items.findIndex(e => baseId(e) == 'cheese');
    if (k < 0) { ratSteal(r, p); return; }
    if (Math.random() < RAT_TAME) {
      s.items[k] = 'rat'; r.gone = 1; SW.rats = SW.rats.filter(q => q != r); storySave(); ratSqueak();
      if (AC) { tone(784, T0() + .15, .1, 'square', .08); tone(1046, T0() + .25, .16, 'square', .08); }
      hubSay(['* The rat nibbles the Cheese happily.', '* It climbs into your bag!', '* You got a Tame Rat.'], () => ratBagCheck());   // carrying a Dead Rat? (2026-12-18)
    } else {
      s.items.splice(k, 1); storySave(); ratFlee(r, p);
      hubSay(['* The rat snatches the Cheese\n  and scurries off!']);
    }
  }, () => ratSteal(r, p)));
}
function ratsUpd(dt, p) {
  const R = SW.rats; if (!R || !R.length) return;
  SW.pops = (SW.pops || []).filter(q => (q.a -= dt * 1.5) > 0);
  for (const r of R) {
    r.t -= dt; r.hop = Math.max(0, r.hop - dt * 4); r.ph += dt * (r.st == 'run' ? 30 : r.st == 'walk' ? 14 : 2);
    if (r.st == 'run') { const d = r.tx - r.x; if (Math.abs(d) < 10) { r.gone = 1; continue; } r.x += Math.sign(d) * RAT.run * dt; r.face = Math.sign(d); continue; }   // straight out of the room, through anything
    if (r.t <= 0) {
      if (r.st == 'walk') { r.st = 'sniff'; r.t = .6 + Math.random() * 1.2; }
      else { r.st = 'walk'; r.t = 1 + Math.random() * 2; r.a += (Math.random() - .5) * 2.4; r.sp = Math.random() < .25 ? RAT.burst : RAT.walk; }
    }
    if (r.st == 'walk' && r.maze) ratMazeWalk(r, dt);
    else if (r.st == 'walk') {
      const nx = r.x + Math.cos(r.a) * r.sp * dt, ny = r.y + Math.sin(r.a) * r.sp * dt;
      if (ratOk(nx, ny)) { r.x = nx; r.y = ny; } else r.a += Math.PI * (.7 + Math.random() * .6);   // bumped something: turn away
      r.face = Math.cos(r.a) >= 0 ? 1 : -1;
    }
    const near = Math.hypot(r.x - p.x, r.y - p.y);
    if (p.dash > 0 && near < RAT.scare) { r.hop = 1; SW.pops.push({ x: r.x, y: r.y - 22, a: 1 }); ratFlee(r, p); }
    else if (near < RAT.hit) { if (cur().items.some(e => baseId(e) == 'cheese') && !r.offered) ratOffer(r, p); else ratSteal(r, p); break; }   // one at a time (its text box freezes everything)
  }
  SW.rats = R.filter(r => !r.gone);
}
/* r1: a rusty yellow warning sign bolted to the wall right of the ladder (added 2026-12-05) */
function swRatSign(x, y) {
  const w = 150, h = 54;
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x + 3, y + 4, w, h);   // its shadow on the bricks
  g.fillStyle = '#c9a63a'; g.fillRect(x, y, w, h);
  g.save(); g.beginPath(); g.rect(x, y, w, 7); g.rect(x, y + h - 7, w, 7); g.clip();   // hazard stripes along the top and bottom
  g.fillStyle = '#1a1a14'; for (let k = -h - 14; k < w + 14; k += 14) { g.beginPath(); g.moveTo(x + k, y + h); g.lineTo(x + k + 7, y + h); g.lineTo(x + k + 7 + h, y); g.lineTo(x + k + h, y); g.closePath(); g.fill(); }
  g.restore();
  g.fillStyle = 'rgba(110,70,30,.5)'; [[x + 128, y + 30, 8], [x + 18, y + 40, 6], [x + 78, y + 12, 5]].forEach(([cx, cy, r]) => { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); });   // rust spots
  g.fillStyle = '#5a616c'; [[x + 5, y + 5], [x + w - 5, y + 5], [x + 5, y + h - 5], [x + w - 5, y + h - 5]].forEach(([bx, by]) => { g.beginPath(); g.arc(bx, by, 2.2, 0, 7); g.fill(); });   // bolts
  txt('CAUTION: RATS', x + w / 2, y + 26, 15, '#1a1a14', 'center', w - 16, true);
  txt('THEY STEAL ITEMS', x + w / 2, y + 42, 11, '#3a2a10', 'center', w - 16, true);
}
function drawRats(t) {
  for (const r of SW.rats || []) {
    const up = Math.sin(r.hop * Math.PI) * 14, ph = r.ph;
    ratSprite(r.x, r.y, r.face, ph, r.st == 'sniff', up, r.hop > 0);
  }
  for (const q of SW.pops || []) { g.globalAlpha = q.a; txt('!', q.x, q.y - (1 - q.a) * 10, 16, '#fff', 'center'); g.globalAlpha = 1; }
}
/* one rat at x, y (feet), facing face (1 right / -1 left); ph = animation clock; also used for the cat's rat friend in Lucia's shop (shop.js) */
function ratSprite(x, y, face, ph, sniff, up, hop, sit, cozy) {   // sit = legs still (the shop friend); cozy = tilted, eyes shut (cuddling the happy cat)
  {
    g.save(); g.translate(x, y);
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(0, 8, 15, 3.5, 0, 0, 7); g.fill();   // shadow stays on the floor
    g.translate(0, -(up || 0)); g.scale(face, 1); if (cozy) g.rotate(-.14);
    const r = { hop: hop ? 1 : 0, st: sniff ? 'sniff' : '' };
    g.strokeStyle = '#d9a0a8'; g.lineWidth = 2; g.beginPath(); g.moveTo(-12, 3);   // tail
    for (let k = 1; k <= 6; k++) g.lineTo(-12 - k * 3.5, 3 + Math.sin(ph * .8 + k * .9) * 2.5 + k * .2 - (r.hop > 0 ? k * 1.5 : 0));
    g.stroke();
    const lg = sit ? 0 : Math.sin(ph) * 2.5; g.strokeStyle = '#4a4048'; g.lineWidth = 2.5;   // legs
    [[-6, lg], [6, -lg]].forEach(([lx, o]) => { g.beginPath(); g.moveTo(lx, 4); g.lineTo(lx + o, 9); g.stroke(); });
    g.fillStyle = '#6e6670'; g.beginPath(); g.ellipse(-1, 0, 13, 7.5, 0, 0, 7); g.fill();   // body
    g.fillStyle = '#857d88'; g.beginPath(); g.ellipse(-2, -2.5, 9, 4, 0, 0, 7); g.fill();
    g.fillStyle = '#6e6670'; g.beginPath(); g.moveTo(8, -5); g.quadraticCurveTo(18, -3, 21, 1); g.quadraticCurveTo(16, 5, 8, 5); g.closePath(); g.fill();   // head
    g.fillStyle = '#d9a0a8'; g.beginPath(); g.arc(21, 1, 1.8, 0, 7); g.fill();   // nose
    g.fillStyle = '#857d88'; g.beginPath(); g.arc(9, -6, 4, 0, 7); g.fill(); g.fillStyle = '#d9a0a8'; g.beginPath(); g.arc(9, -6, 2.2, 0, 7); g.fill();   // ear
    if (cozy) { g.strokeStyle = '#111'; g.lineWidth = 1.2; g.beginPath(); g.arc(14.5, -2.2, 1.6, .3, Math.PI - .3); g.stroke(); }   // content, shut eye
    else { g.fillStyle = '#111'; g.beginPath(); g.arc(14.5, -1.5, 1.4, 0, 7); g.fill(); }   // eye
    if (r.st == 'sniff') { g.strokeStyle = 'rgba(220,220,220,.6)'; g.lineWidth = 1; [-1, 1].forEach(a => { g.beginPath(); g.moveTo(19, 0); g.lineTo(26, a * 3 + Math.sin(ph * 3)); g.stroke(); }); }   // whiskers twitching
    g.restore();
  }
}
/* ---------- DEAD RATS (user 2026-12-18, approved lines): on Triangle Village's genocide route a rat killed in a fight
   (smiley.js / group.js e.corpse) stays on its back in a red puddle. Back in the sewers it lies in the fight's room where
   it stood when the fight began (s.seen 'zr' + room + xxx + yyy; 'zt' + ... = taken, only the puddle is left). Confirm
   next to it: take the Dead Rat (item 'drat'). A Tame Rat + a Dead Rat in your items: 50/50 every Tame Rat flees the
   bag, or they eat every Dead Rat and go back to sleep (ratBagCheck). ---------- */
function deadRatSprite(x, y, tw, pud, noRat) {   // x, y = on the floor; tw = leg twitch 0..1; pud = puddle 0..1
  g.save(); g.translate(x, y);
  if (pud > 0) { g.fillStyle = '#5a0810'; g.beginPath(); g.ellipse(1, 2, 26 * pud, 7 * pud, 0, 0, 7); g.fill(); g.fillStyle = '#86121e'; g.beginPath(); g.ellipse(-2, 1, 17 * pud, 4.2 * pud, 0, 0, 7); g.fill(); }
  if (noRat) { g.restore(); return; }
  g.strokeStyle = '#d9a0a8'; g.lineWidth = 2; g.beginPath(); g.moveTo(-12, -3);   // the tail, limp
  for (let k = 1; k <= 6; k++) g.lineTo(-12 - k * 3.5, -3 + k * .7);
  g.stroke();
  const n = performance.now() / 45; g.strokeStyle = '#4a4048'; g.lineWidth = 2.5;   // legs in the air
  [[-7, 0], [-2, 1], [4, 2], [8, 3]].forEach(([lx, j]) => { const o = tw ? Math.sin(n + j * 1.7) * 2.2 * tw : 0; g.beginPath(); g.moveTo(lx, -8); g.lineTo(lx + o + (lx < 0 ? -2 : 2), -19 + (j % 2) * 2); g.stroke(); });
  g.fillStyle = '#6e6670'; g.beginPath(); g.ellipse(-1, -4, 13, 6.5, 0, 0, 7); g.fill();     // body
  g.fillStyle = '#b5abb6'; g.beginPath(); g.ellipse(-2, -7, 9, 3.2, 0, 0, 7); g.fill();      // pale belly, up
  g.fillStyle = '#6e6670'; g.beginPath(); g.moveTo(8, -8); g.quadraticCurveTo(18, -6, 21, -2); g.quadraticCurveTo(16, 2, 8, 1); g.closePath(); g.fill();   // head
  g.fillStyle = '#d9a0a8'; g.beginPath(); g.arc(21, -2, 1.8, 0, 7); g.fill();
  g.fillStyle = '#5a535c'; g.beginPath(); g.ellipse(10, 1.5, 3.4, 2, 0, 0, 7); g.fill();   // ear, flat underneath now
  g.strokeStyle = '#111'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(13, -5.6); g.lineTo(16, -2.6); g.moveTo(16, -5.6); g.lineTo(13, -2.6); g.stroke();   // X eye
  g.restore();
}
const DR_LINES = {
  look: ["* A rat lies on its back in a red puddle.\n* It isn't moving."],
  sniff1: '* Your Tame Rat wakes up and sniffs\n  the Dead Rat.', sniffN: '* Your Tame Rats wake up and sniff\n  the Dead Rat.',
  flee1: '* It shrieks and leaps out of your bag!\n* It scurries away into the dark.', fleeN: '* They shriek and leap out of your bag!\n* They scurry away into the dark.',
  eat1: '* ...It eats it.\n* Then it curls up and goes back to sleep.', eatN: '* ...They share it.\n* Then they curl up and go back to sleep.',
};
const drKey = (room, x, y) => room + String(Math.round(x)).padStart(3, '0') + String(Math.round(y)).padStart(3, '0');
/* the corpses in this room: [{ k, x, y, taken }] */
function deadRats(room) {
  const s = cur(), out = [];
  for (const key in s.seen) {
    const pre = key.slice(0, 2), rest = key.slice(2);
    if ((pre == 'zr' || pre == 'zt') && rest.length == room.length + 6 && rest.startsWith(room)) out.push({ k: rest, x: +rest.slice(-6, -3), y: +rest.slice(-3), taken: pre == 'zt' });
  }
  return out;
}
/* story.js storyReturn: the fight's killed rats (genocide route) lie down in its room */
function ratCorpseSave(id) {
  const s = cur(), G = SMG[id]; if (!GRP || !G) return;
  GRP.es.forEach(e => { if (e.out == 'k' && e.corpse && e.rx0 != null) s.seen['zr' + drKey(G.room, e.rx0, e.ry0)] = 1; });
}
function drawDeadRats() { if (SW) deadRats(SW.room).forEach(d => deadRatSprite(d.x, d.y + 6, 0, 1, d.taken)); }
function takeDeadRat(k) {
  const s = cur();
  hubSay(DR_LINES.look, () => askYesNo('', ['Take the Dead Rat?'], () => {
    if (itemsFull(s)) { hubSay('* Your items are full.'); return; }
    delete s.seen['zr' + k]; s.seen['zt' + k] = 1; s.items.push('drat'); storySave();
    ratBagCheck();
  }));
}
/* a Tame Rat and a Dead Rat in your items together (after taking a Dead Rat, or taming a rat while carrying one) */
function ratBagCheck(after) {
  const s = cur(), tame = s.items.filter(e => baseId(e) == 'rat').length, dead = s.items.some(e => baseId(e) == 'drat');
  if (!tame || !dead) { if (after) after(); return; }
  const one = tame == 1, flee = Math.random() < .5;
  if (flee) s.items = s.items.filter(e => baseId(e) != 'rat'); else s.items = s.items.filter(e => baseId(e) != 'drat');
  storySave();
  if (flee && AC) ratSqueak();
  hubSay([one ? DR_LINES.sniff1 : DR_LINES.sniffN, flee ? (one ? DR_LINES.flee1 : DR_LINES.fleeN) : (one ? DR_LINES.eat1 : DR_LINES.eatN)], after);
}
function sewEdges(p) {
  const E = SEW_ROOMS[SW.room].exits || {};
  if (SW.room == 'r2' && p.y < 96) sewGo('r2a', 400, 500);                   // through the storeroom door
  else if (SW.room == 'r2a' && p.y > 540) sewGo('r2', 192, 126);             // back out of it
  else if (p.x > 800 && E.R) sewGo(E.R[0], E.R[1], p.y);
  else if (p.x < 0 && E.L) sewGo(E.L[0], E.L[1], p.y);
  else if (p.y < 0 && E.U) sewGo(...E.U);
  else if (p.y > 600 && E.D) sewGo(...E.D);
}

/* ---------- r3: the valves. Each walk-in turns one a quarter turn clockwise, and the one to its LEFT turns with it.
   All three pointing down = the channel drains (for good). Saved as 2 flags per valve: its turns past the start. ---------- */
const swVq = s => SW_V0.map((v, i) => (v + (s.seen['swv' + i + 'a'] ? 1 : 0) + (s.seen['swv' + i + 'b'] ? 2 : 0)) % 4);
function swVset(s, q) {
  q.forEach((v, i) => { const d = (v - SW_V0[i] + 4) % 4;
    if (d & 1) s.seen['swv' + i + 'a'] = 1; else delete s.seen['swv' + i + 'a'];
    if (d & 2) s.seen['swv' + i + 'b'] = 1; else delete s.seen['swv' + i + 'b']; });
}
function swValve(i) {
  const s = cur();
  if (s.seen.swd) { hubSay(SWL.valveDone); return; }
  const q = swVq(s);
  q[i] = (q[i] + 1) % 4; if (i > 0) q[i - 1] = (q[i - 1] + 1) % 4;
  swVset(s, q);
  if (AC) { noise(T0(), .25, .1, 900); tone(220, T0(), .2, 'square', .05, 180); if (i > 0) tone(200, T0() + .12, .2, 'square', .04, 160); }
  if (q.every(v => v == 2)) {
    s.seen.swd = 1;
    if (AC) { noise(T0() + .2, 1.2, .2, 500); tone(90, T0() + .2, 1, 'sine', .2, 50); }
    storySave(); hubSay(SWL.drained); return;
  }
  storySave();
}

/* ---------- r6: pushing crates. Lean into a crate (straight on) for a moment = it slides one floor cell. ---------- */
const swCellFree = (c, r) => c >= 1 && c <= 8 && r >= 0 && r <= 5 && !(c >= 7 && r >= 3) && !SW.cr.some(q => q[0] == c && q[1] == r);
/* the push direction: the stick / keys pointing mostly one way (a virtual joystick is never perfectly straight, user bug
   2026-12-12); a true diagonal (e.g. two arrow keys) still doesn't push */
function swPushDir(x, y) {
  const ax = Math.abs(x), ay = Math.abs(y);
  if (Math.max(ax, ay) < .3) return [0, 0];
  return ax > ay * 1.5 ? [Math.sign(x), 0] : ay > ax * 1.5 ? [0, Math.sign(y)] : [0, 0];
}
function swPush(p, x0, y0, dt) {
  const s = cur(), [x, y] = swPushDir(x0, y0);
  if (s.seen.swg6 || !SW.cr || (x != 0) == (y != 0) || ST.tb || ST.ask) { SW.push = 0; return; }
  const k = SW.cr.findIndex(([c, r]) => { const b = swCell(c, r);
    if (x) return Math.abs(p.y - (b.y + b.h / 2)) < b.h / 2 && (x > 0 ? Math.abs(b.x - (p.x + SEW.half)) < 2 : Math.abs(p.x - SEW.half - (b.x + b.w)) < 2);
    return Math.abs(p.x - (b.x + b.w / 2)) < b.w / 2 && (y > 0 ? Math.abs(b.y - (p.y + SEW.half)) < 2 : Math.abs(p.y - SEW.half - (b.y + b.h)) < 2); });
  if (k < 0) { SW.push = 0; return; }
  SW.push = (SW.push || 0) + dt;
  if (SW.push < .18) return;
  SW.push = 0;
  const [c, r] = SW.cr[k], nc = c + x, nr = r + y;
  if (!swCellFree(nc, nr)) { if (AC) tone(110, T0(), .08, 'square', .04); return; }
  SW.cr[k] = [nc, nr];
  if (AC) noise(T0(), .18, .12, 700);
  if (SW_PLATES.every(([pc, pr]) => SW.cr.some(q => q[0] == pc && q[1] == pr))) {
    s.seen.swg6 = 1; storySave();
    if (AC) { noise(T0() + .1, .8, .18, 400); tone(140, T0() + .1, .6, 'square', .06, 90); }
    hubSay(SWL.gate6open);
  }
}

/* ---------- the little walk-into events ---------- */
function takePot2() {
  const s = cur();
  if (itemsFull(s)) { hubSay(["* There's a DEF Potion tucked behind\n  the big pipe.", '* Your items are full.']); return; }
  s.items.push('defpot'); s.seen.swpot2 = 1; storySave();
  if (AC) { tone(1046, T0(), .08, 'square', .1); tone(1568, T0() + .07, .12, 'square', .1); }
  hubSay('* You found a DEF Potion tucked behind\n  the big pipe!');
}
function swEvent(t) {
  const s = cur(), clunk = () => { if (AC) { noise(T0(), .3, .15, 600); tone(150, T0(), .3, 'square', .06, 100); } };
  if (t[0] == 'v') swValve(+t[1]);
  else if (t == 'graf') hubSay(SWL.graf);
  else if (t == 'gate4') hubSay(SWL.gate4);
  else if (t == 'gate6') hubSay(SWL.gate6);
  else if (t == 'rubup') hubSay(SWL.rubbleUp);
  else if (t == 'rubble') askYesNo('', ['Push the rubble aside?'], () => {   // lines approved 2026-12-04
    s.seen.swtun = 1; storySave(); if (AC) noise(T0(), .6, .2, 500);
    hubSay(['* You shove the rubble aside.', '* A low, dark tunnel opens up.']);
  });
  else if (t == 'pot2') takePot2();
  else if (t == 'duo') talkSmG('sm2');
  else if (t == 'trio') talkSmG('sm3');
  else if (t == 'duo2') talkSmG('sm4');
  else if (t == 'door') hubSay(SWL.door, () => askYesNo('', ['Turn the wheel?'], () => { s.seen.swvault = 1; storySave(); clunk(); hubSay(SWL.doorOpen); }));
  else if (t == 'lever') { if (s.seen.swg7) hubSay(SWL.leverDone); else askYesNo('', ['Pull the lever?'], () => { s.seen.swg7 = 1; storySave(); clunk(); hubSay(SWL.lever); }); }
  else if (t == 'axel') hubSay(SWL.axel, () => {   // The Axel (approved 2026-12-04): full items = leave it there for later
    if (itemsFull(s)) { hubSay(SWL.axelFull); return; }
    s.items.push('axel'); s.seen.swaxel = 1; storySave();
    if (AC) { tone(784, T0(), .1, 'square', .1); tone(1046, T0() + .1, .1, 'square', .1); tone(1568, T0() + .2, .3, 'square', .1); }
    hubSay(SWL.axelGot);
  });
  else if (t == 'brick') {   // the Rust Nook's cracked brick (lines approved 2026-12-07)
    if (s.seen.swmet) { hubSay('* Just an empty hole in the wall.'); return; }
    if (itemsFull(s)) { hubSay("* There's something behind the brick,\n  but your hands are full."); return; }
    s.items.push('jmetro'); s.seen.swmet = 1; storySave(); clunk();
    if (AC) { tone(784, T0() + .35, .1, 'square', .1); tone(1046, T0() + .45, .16, 'square', .1); }
    hubSay(['* The brick wiggles loose...', "* Something's wedged behind it!", '* You got the Jammed Metronome.']);
  }
  else if (t == 'masks') hubSay(SWL.masks);
  else if (t == 'mats') hubSay(SWL.mats);
  else if (t == 'switch') { if (s.seen.swlamp) hubSay(SWL.lampDone); else { s.seen.swlamp = 1; storySave(); clunk(); hubSay(SWL.lamp); } }
  else if (t == 'chest') {
    if (s.keys.includes('photo')) { hubSay(SWL.chestDone); return; }
    s.keys.push('photo'); storySave();
    if (AC) { tone(784, T0(), .1, 'square', .1); tone(1046, T0() + .1, .1, 'square', .1); tone(1568, T0() + .2, .25, 'square', .1); }
    hubSay(SWL.chest);
  }
}
/* what you're next to. Smileys: walk into one and it fires once, and again only after you've stepped away.
   Everything else (ladder, valves, gates, lever, chest, potions...): stand next to it and press Confirm (swInteract) */
function sewTriggers(p) {
  const s = cur(), on = [];
  if (SW.room == 'r1' && sewNear(p, LADDER, 2)) on.push('ladder');
  if (SW.room == 'r2' && !sm1Gone(s) && sewNear(p, SM1_BOX, 2)) on.push('sm1');
  if (SW.room == 'r2a' && !s.seen.swpot1 && Math.hypot(p.x - POT1.x, p.y - POT1.y) < 26) on.push('pot1');
  const rm = SW.room, nr = r => sewNear(p, r, 2);
  if (rm == 'r3') SW_VX.forEach((x, i) => { if (nr(SW_VBOX(i))) on.push('v' + i); });
  if (rm == 'r4') { if (!s.seen.swg7 && nr(SW_GATE4)) on.push('gate4'); if (p.y < 122 && (p.x < 352 || p.x > 448)) on.push('graf'); }
  if (rm == 'r5') { if (!smGone(s, 'sm2') && nr(SW_DUO)) on.push('duo'); if (!s.seen.swtun && nr(SW_RUBBLE)) on.push('rubble');
    if (!s.seen.swpot2 && Math.hypot(p.x - SW_POT2.x, p.y - SW_POT2.y) < 26) on.push('pot2'); }
  if (rm == 'r5a' && !s.seen.swtun && p.y < 82) on.push('rubup');
  if (rm == 'r6' && !s.seen.swg6 && nr(SW_GATE6)) on.push('gate6');
  if (rm == 'r7') { const gone = smGone(s, 'sm3'); if (!gone && nr(SW_TRIO)) on.push('trio'); if (gone && !s.seen.swvault && nr(SW_DOOR)) on.push('door'); if (nr(SW_LEVER)) on.push('lever'); }
  if (rm == 'r8') { if (!s.seen.swaxel && nr(SW_STONE)) on.push('axel'); if (Math.hypot(p.x - SW_MASKS.x, p.y - SW_MASKS.y) < 36) on.push('masks'); }
  if (rm == 'r6a' && !smGone(s, 'sm5') && nr(SM5_BOX)) on.push('sm5');
  if (rm == 'r6a' && sewNear(p, SW_BRICK, 8)) on.push('brick');
  if (rm == 'b3' && !smGone(s, 'sm4') && nr(SW_DUO2)) on.push('duo2');
  { const d = deadRats(rm).find(q => !q.taken && Math.hypot(p.x - q.x, p.y - q.y) < 42); if (d) { on.push('drat'); SW.drK = d.k; } }   // a dead rat (genocide route)
  if (rm == 'b4') { if (nr(SW_CHEST)) on.push('chest'); if (nr(SW_SWITCH)) on.push('switch'); if (SW_MATS.some(r => sewNear(p, r, 0))) on.push('mats'); }
  SW.near = on.find(id => !SW_WALKIN.includes(id)) || null;   // everything else waits for Confirm (2026-12-05): the yellow hint shows while you're next to it
  const walk = on.filter(id => SW_WALKIN.includes(id));
  if (SW.hold && !walk.includes(SW.hold)) SW.hold = null;
  const t = walk.find(id => id != SW.hold);
  if (!t) return;
  SW.hold = t; p.dash = 0;
  swFire(t);
}
const SW_WALKIN = ['sm1', 'duo', 'trio', 'duo2', 'sm5'];   // the Smileys still start talking when you walk into them (rats are separate, ratsUpd)
function swFire(t) {
  if (t == 'ladder') askYesNo('', ['Climb back up to Triangle Village?'], leaveSewer);
  else if (t == 'sm1') talkSm1();
  else if (t == 'sm5') talkSm5();
  else if (t == 'pot1') takePot1();
  else if (t == 'drat') takeDeadRat(SW.drK);
  else swEvent(t);
}
/* Confirm next to something: use it. Confirm and Dash share Space / the pad's A, so this press doesn't also dash */
function swInteract() {
  const t = SW && SW.near;
  if (!t) return false;
  SW.p.dash = 0; SW.p.dp = 1; SW.near = null;
  swFire(t);
  return true;
}
let sewLast = 0;
(function sewTick() {
  requestAnimationFrame(sewTick);
  const now = performance.now(), dt = Math.min(.05, Math.max(0, (now - (sewLast || now)) / 1000));
  sewLast = now;
  try { if (S == 'story' && ST.scr == 'sewer' && SW) sewUpd(dt); } catch (e) { console.error(e); }
})();

/* ---------- input (story.js storyPress / storyTap send these here) ----------
   X / B while walking opens a small menu (top left: P1's LV / HP / SP, then STATS / ITEM; user-approved mock-up 2026-12-03).
   STATS and ITEM are the village's own panels (panelPress / drawStats / drawItems); closing one goes back to the menu,
   X / B on the menu goes back to walking. Walking is frozen while any of it is open. */
const SEW_MENU = ['STATS', 'ITEM'];
function sewMenuOpen(i) {
  ST.panel = i ? 'item' : 'stats'; ST.pp = 0; ST.pr = 0; ST.itab = 0; ST.who = null; ST.iopt = null;
  AC && sfxSel();
}
function sewPress(c, is) {
  if (ST.tb) { if (is(OK) || is(NO)) tbNext(); return; }   // text boxes first (also the ones the panels show)
  if (ST.panel) { panelPress(c, is); return; }              // closing it (X / B) lands back on the small menu
  if (SW && SW.menu) {
    if (is(U) || is(Dn)) { SW.menu.i = 1 - SW.menu.i; AC && sfxSel(); }
    else if (is(OK)) sewMenuOpen(SW.menu.i);
    else if (is(NO)) { SW.menu = null; AC && sfxSel(); }
    return;
  }
  if (SW && is(NO)) { SW.menu = { i: 0 }; SW.p.dash = 0; AC && sfxSel(); }
  else if (SW && is(OK)) swInteract();
}
function sewTap(x, y, inR) {
  if (ST.tb) { tbNext(); return; }
  if (ST.panel) { panelTap(x, y, inR); return; }
  if (!SW) return;
  if (!SW.menu) { if (inR(24, 44, 240, 214)) { SW.menu = { i: 0 }; AC && sfxSel(); } else if (SW.near && inR(0, 548, W, 52)) swInteract(); return; }   // tap the menu's corner to open it / the yellow hint to interact
  for (let k = 0; k < 2; k++) if (inR(40, 164 + k * 38, 210, 34)) { if (SW.menu.i == k) sewMenuOpen(k); else { SW.menu.i = k; AC && sfxSel(); } return; }
  if (!inR(24, 44, 240, 214)) { SW.menu = null; AC && sfxSel(); }   // tap outside: back to walking
}
function drawSewMenu() {
  const s = cur(), pl = s.players[0], x = 24, y = 44;
  g.fillStyle = '#000'; g.fillRect(x, y, 240, 214);
  g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(x, y, 240, 214);
  g.fillStyle = PCOL[0]; g.fillRect(x + 20, y + 20, 14, 14);
  txt('P1', x + 44, y + 34, 18, PCOL[0], 'left', 0, true);
  txt('LV ' + s.lv, x + 104, y + 34, 18, '#fff', 'left', 0, true);
  txt('HP ' + pl.hp + ' / ' + maxHp(s.lv), x + 20, y + 66, 18, '#fff', 'left', 0, true);
  txt('SP ' + pl.sp + ' / ' + maxSp(s.lv), x + 20, y + 92, 18, '#fff', 'left', 0, true);
  g.fillStyle = '#444'; g.fillRect(x + 16, y + 108, 208, 3);
  SEW_MENU.forEach((m, k) => {
    const on = SW.menu.i == k, ry = y + 146 + k * 38;
    if (on) soul(x + 27, ry - 7, '#19e3ff');
    txt(m, x + 48, ry, 22, on ? '#ff0' : '#fff', 'left', 0, true);
  });
  txt('Enter: choose   X / B: back to walking', W / 2, 568, 16, '#aaa', 'center');
}

/* ---------- drawing ---------- */
const SEWC = { bg: '#050807', floor: '#0f1613', grid: '#16211c', brick: '#16201c', mortar: '#23332c', ledge: '#2a3b33', water: '#1d3527', wedge: '#2c4a38', ripple: '#3f6b50', arrow: '#3a5a4c', pipe: '#3a4a44', pipe2: '#4a5c55', mud: '#4e3b2a', muck: '#4a5232' };
function sewBricks(r) {
  g.fillStyle = SEWC.brick; g.fillRect(r.x, r.y, r.w, r.h);
  g.save(); g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip();
  g.strokeStyle = SEWC.mortar; g.lineWidth = 1.5; g.beginPath();
  for (let y = 0; y < 600; y += 10) {
    if (y + 10 < r.y || y > r.y + r.h) continue;
    g.moveTo(r.x, y + .5); g.lineTo(r.x + r.w, y + .5);
    for (let x = (y / 10) % 2 ? 20 : 0; x <= 800; x += 40) { if (x < r.x - 40 || x > r.x + r.w) continue; g.moveTo(x, y); g.lineTo(x, y + 10); }
  }
  g.stroke(); g.restore();
}
function sewFloor() {
  g.fillStyle = SEWC.bg; g.fillRect(0, 0, W, H);
  g.fillStyle = SEWC.floor; g.fillRect(0, 110, 800, 410);
  g.strokeStyle = SEWC.grid; g.lineWidth = 2; g.beginPath();
  for (let y = 170; y < 520; y += 60) { g.moveTo(0, y); g.lineTo(800, y); }
  for (let x = 80; x < 800; x += 80) { g.moveTo(x, 110); g.lineTo(x, 520); }
  g.stroke();
}
function sewWater(r, t) {
  g.fillStyle = SEWC.water; g.fillRect(r.x, r.y, r.w, r.h);
  g.fillStyle = SEWC.wedge; g.fillRect(r.x, r.y, r.w, 5);
  g.save(); g.beginPath(); g.rect(r.x, r.y + 5, r.w, r.h - 5); g.clip();
  g.strokeStyle = SEWC.ripple; g.lineWidth = 2; g.lineCap = 'round';
  const RF = SET.reduceFlash;
  for (let k = 0; k < Math.ceil(r.w * r.h / 9000) + 2; k++) {
    const sx = (k * 137 + (RF ? 0 : t * 14)) % (r.w + 60) - 30, sy = 14 + (k * 53) % Math.max(10, r.h - 22);
    g.beginPath(); g.moveTo(r.x + sx, r.y + sy); g.quadraticCurveTo(r.x + sx + 20, r.y + sy - 4, r.x + sx + 40, r.y + sy); g.stroke();
  }
  for (let k = 0; k < Math.ceil(r.w / 140); k++) {   // floating muck
    g.fillStyle = k % 2 ? SEWC.muck : SEWC.mud;
    const mx = (k * 211 + 60 + (RF ? 0 : t * 9)) % r.w, my = 20 + (k * 37) % Math.max(10, r.h - 30);
    g.beginPath(); g.arc(r.x + mx, r.y + my, 3 + k % 3, 0, 7); g.fill();
  }
  g.restore();
}
function sewArrow(x, y, dir) {   // a faint exit arrow
  g.strokeStyle = SEWC.arrow; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
  g.moveTo(x, y); g.lineTo(x - 12 * dir, y - 12); g.moveTo(x, y); g.lineTo(x - 12 * dir, y + 12); g.stroke();
}
function sewPipe(x, y, drip, t) {   // a pipe sticking out of the top wall; drip = drips into a puddle below
  g.fillStyle = SEWC.pipe; g.fillRect(x - 22, y, 44, 22); g.fillStyle = SEWC.pipe2; g.fillRect(x - 28, y - 4, 10, 30);
  if (drip) {
    const u = SET.reduceFlash ? .5 : (t * .8) % 1;
    g.fillStyle = SEWC.ripple; g.beginPath(); g.arc(x + 10, y + 26 + u * (drip - 8), 3, 0, 7); g.fill();
    g.fillStyle = SEWC.water; g.beginPath(); g.ellipse(x + 10, y + 22 + drip + 8, 22, 8, 0, 0, 7); g.fill();
  }
}
function sewCrate(r) {
  g.fillStyle = '#3b2a1e'; g.fillRect(r.x, r.y, r.w, r.h);
  g.strokeStyle = '#5a4030'; g.lineWidth = 3; g.strokeRect(r.x + 1.5, r.y + 1.5, r.w - 3, r.h - 3);
  g.beginPath(); g.moveTo(r.x + 4, r.y + 4); g.lineTo(r.x + r.w - 4, r.y + r.h - 4); g.stroke();
  g.fillStyle = SEWC.muck; g.globalAlpha = .5; g.fillRect(r.x + 4, r.y + r.h - 10, r.w * .6, 6); g.globalAlpha = 1;
}
function sewPotion(x, y, t, col) {   // a potion lying on the floor, with a little glint (col: ATK red, DEF blue)
  const b = SET.reduceFlash ? 0 : Math.sin(t * 3) * 2;
  g.fillStyle = '#000'; g.globalAlpha = .4; g.beginPath(); g.ellipse(x, y + 12, 10, 3, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  g.save(); g.translate(x, y + b);
  g.fillStyle = col || '#7dff3d'; g.beginPath(); g.arc(0, 3, 8, 0, 7); g.fill();   // HP green (default)
  g.fillStyle = '#d9d9e0'; g.fillRect(-3, -10, 6, 7); g.fillStyle = '#8a5a35'; g.fillRect(-4, -13, 8, 4);
  g.fillStyle = '#fff'; g.globalAlpha = .8; g.beginPath(); g.arc(-3, 0, 2, 0, 7); g.fill(); g.globalAlpha = 1;
  g.restore();
  if (!SET.reduceFlash && Math.sin(t * 2.2) > .7) { g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 10, y - 14); g.lineTo(x + 10, y - 6); g.moveTo(x + 6, y - 10); g.lineTo(x + 14, y - 10); g.stroke(); }
}
function sewPlayer(p) {
  p.tr.forEach(t => { g.globalAlpha = t.a * .5; soul(t.x, t.y, '#19e3ff'); });
  g.globalAlpha = 1;
  soul(p.x, p.y, '#19e3ff');
  if ((cur().players[0] || {}).muck > 0) { g.fillStyle = MUCK_COL; [[-4, -2, 3], [3, 1, 3], [-1, 4, 2], [4, -4, 2]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(p.x + dx, p.y + dy, r * .8, 0, 7); g.fill(); }); }   // Mucky: the same mud specks as in battle (user 2026-12-18)
}
function drawSewer() {
  if (!SW) return;
  const s = cur(), t = (performance.now() - SW.t0) / 1000, R = SEW_ROOMS[SW.room];
  if (SW.room == 'r5a') { swDrawTunnel(s, t); sewUI(); return; }
  sewFloor();
  swWet(s, SW.room).forEach(r => sewWater(r, t));
  swDrawUnder(s, t);
  if (SW.room == 'r1') {
    /* the ladder up to the grate, with light falling through it */
    g.fillStyle = 'rgba(255,240,200,.06)'; g.beginPath(); g.moveTo(370, 110); g.lineTo(430, 110); g.lineTo(460, 230); g.lineTo(340, 230); g.closePath(); g.fill();
    g.fillStyle = SEWC.wedge; g.globalAlpha = .8; g.fillRect(132, 110, 18, 320); g.globalAlpha = 1;   // a pipe pouring into the channel
  }
  if (SW.room == 'r2') {
    g.fillStyle = '#2b2f36'; g.fillRect(520, 296, 80, 78);   // the grate bridge
    g.strokeStyle = '#4a505a'; g.lineWidth = 2; g.beginPath();
    for (let y = 309; y < 374; y += 13) { g.moveTo(520, y); g.lineTo(600, y); }
    for (let x = 533; x < 600; x += 13.4) { g.moveTo(x, 296); g.lineTo(x, 374); }
    g.stroke(); g.fillStyle = '#5a616c'; g.fillRect(516, 296, 4, 78); g.fillRect(600, 296, 4, 78);
    g.fillStyle = SEWC.wedge; g.globalAlpha = .7; g.fillRect(76, 110, 18, 190); g.globalAlpha = 1;
    g.fillStyle = SEWC.water; g.beginPath(); g.ellipse(320, 470, 22, 7, 0, 0, 7); g.fill();
  }
  if (SW.room == 'r2a') {
    R.crates.forEach(sewCrate);
    [[120, 170, 40], [640, 420, 46], [710, 470, 34]].forEach(([x, y, w], k) => {   // crates floating in the water
      const bob = SET.reduceFlash ? 0 : Math.sin(t * 1.5 + k) * 2;
      g.save(); g.translate(0, bob); sewCrate(sR(x - w / 2, y - w / 2, w, w)); g.restore();
    });
    if (!s.seen.swpot1) sewPotion(POT1.x, POT1.y, t, '#ff4d4d');   // the ATK Potion (user 2026-12-06)
  }
  (SW.room == 'b2' ? SW_MAZE_WALLS : R.walls).forEach(sewBricks);
  g.fillStyle = SEWC.ledge; g.fillRect(0, 104, 800, 6); g.fillRect(0, 520, 800, 6);
  if (SW.room == 'r1') { sewPipe(140, 56, 0, t); sewPipe(660, 56, 60, t); }   // pipes in the top wall (over the bricks)
  if (SW.room == 'r2') { sewPipe(84, 56, 0, t); sewPipe(612, 56, 70, t); }
  if (SW.room == 'r1') {
    g.fillStyle = '#020302'; g.fillRect(370, 14, 60, 96);   // the shaft up, with the ladder
    g.fillStyle = 'rgba(255,240,200,.18)'; g.fillRect(370, 14, 60, 20);
    g.fillStyle = '#5a616c'; g.fillRect(378, 14, 5, 100); g.fillRect(417, 14, 5, 100);
    for (let y = 24; y < 112; y += 14) g.fillRect(378, y, 44, 4);
    swRatSign(456, 44);
    sewArrow(778, 206, 1);
  }
  if (SW.room == 'r2') {
    g.fillStyle = '#020302'; g.fillRect(160, 40, 64, 70);   // the storeroom door, half open
    g.fillStyle = SEWC.ledge; g.fillRect(156, 36, 72, 6);
    g.fillStyle = '#3b2a1e'; g.beginPath(); g.moveTo(224, 42); g.lineTo(250, 52); g.lineTo(250, 104); g.lineTo(224, 110); g.closePath(); g.fill();
    g.strokeStyle = '#5a4030'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#8a7a50'; g.beginPath(); g.arc(244, 80, 2.5, 0, 7); g.fill();
    sewArrow(22, 206, -1); sewArrow(778, 465, 1);
    if (!sm1Gone(s)) {
      g.fillStyle = '#000'; g.globalAlpha = .5; g.beginPath(); g.ellipse(SM1_X, SM1_Y + 102, 26, 5, 0, 0, 7); g.fill(); g.globalAlpha = 1;
      drawSmiley(SM1_X, SM1_Y, SM1_SC, t);
    }
  }
  if (SW.room == 'r2a') {
    g.fillStyle = '#020302'; g.fillRect(368, 520, 64, 80);   // the doorway back out
    g.strokeStyle = SEWC.arrow; g.lineWidth = 3; g.beginPath(); g.moveTo(400, 590); g.lineTo(388, 578); g.moveTo(400, 590); g.lineTo(412, 578); g.stroke();
  }
  swDrawOver(s, t);
  drawDeadRats();
  drawRats(t);
  sewPlayer(SW.p);
  if (SW.room == 'b2' && !s.seen.swlamp) swDark(SW.p, t);
  sewUI();
}
/* each room's name, shown after "SEWERS - " top left (names approved by the user 2026-12-06) */
const SW_NAMES = { r1: 'Grate Entrance', r2: 'Old Bridge', r2a: 'Flooded Storeroom', r3: 'Valve Room', r4: 'Graffiti Junction', r5: 'Twin Pipes',
  r5a: 'Crawl Tunnel', r6: 'Crate Room', r6a: 'Rust Nook', r7: 'Vault Gate', r8: 'Back Room', b1: 'Overflow', b2: 'Dark Maze', b3: "Water's Edge", b4: 'Smiley Hideout' };
function sewUI() {
  txt('SEWERS' + (SW_NAMES[SW.room] ? ' - ' + SW_NAMES[SW.room].toUpperCase() : ''), 20, 28, 16, '#8fb3a4', 'left', 0, true);
  if (SW.menu && !ST.panel) drawSewMenu();
  else if (!ST.tb && !ST.panel && !ST.ask) {
    if (SW.near) { txt('Arrows: move   X / B: menu', W / 2 - 14, 568, 16, '#aaa', 'right'); txt('Press Confirm to interact', W / 2 + 14, 568, 16, '#ffd23f', 'left'); }   // next to something: the yellow hint
    else txt('Arrows: move   X / B: menu', W / 2, 568, 16, '#aaa', 'center');
  }
  if (ST.panel == 'stats') drawStats();   // the village's own panels
  else if (ST.panel == 'item') drawItems();
  else if (ST.panel == 'lst' && ST.lst) drawList();
  if (ST.tb) drawTextBox();
}

/* ---------- drawing rooms 3-8 + the side branch (approved mock-ups 2026-12-03) ---------- */
function swArrowV(x, y, d) {   // a faint exit arrow pointing up (-1) or down (1)
  g.strokeStyle = SEWC.arrow; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
  g.moveTo(x, y); g.lineTo(x - 12, y - 12 * d); g.moveTo(x, y); g.lineTo(x + 12, y - 12 * d); g.stroke();
}
function swGraffiti(x, y, r, col, a) {   // a painted smiley on the bricks
  g.globalAlpha = a; g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 3;
  g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
  g.beginPath(); g.ellipse(x - r * .33, y - r * .2, r * .1, r * .22, 0, 0, 7); g.ellipse(x + r * .33, y - r * .2, r * .1, r * .22, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(x - r * .55, y + r * .15); g.quadraticCurveTo(x, y + r * .75, x + r * .55, y + r * .15); g.stroke();
  g.globalAlpha = 1;
}
function swBars(r, open, horiz) {   // a barred gate filling a wall gap (open = just the dark gap)
  g.fillStyle = '#020302'; g.fillRect(r.x, r.y, r.w, r.h);
  if (open) return;
  g.fillStyle = '#5a616c';
  if (horiz) { g.fillRect(r.x, r.y, 4, r.h); g.fillRect(r.x + r.w - 4, r.y, 4, r.h); g.fillStyle = '#4a505a'; for (let k = 6; k < r.h; k += 13) g.fillRect(r.x, r.y + k, r.w, 5); }
  else { g.fillRect(r.x, r.y, r.w, 4); g.fillRect(r.x, r.y + r.h - 4, r.w, 4); g.fillStyle = '#4a505a'; for (let k = 6; k < r.w; k += 13) g.fillRect(r.x + k, r.y, 5, r.h); }
}
function swGrate(x, y, w, h) {   // a metal grate walkway
  g.fillStyle = '#2b2f36'; g.fillRect(x, y, w, h);
  g.strokeStyle = '#4a505a'; g.lineWidth = 2; g.beginPath();
  for (let yy = y + 13; yy < y + h; yy += 13) { g.moveTo(x, yy); g.lineTo(x + w, yy); }
  for (let xx = x + 13; xx < x + w; xx += 13) { g.moveTo(xx, y); g.lineTo(xx, y + h); }
  g.stroke();
}
function swWheel(x, y, q) {   // a valve wheel with its yellow triangle pointer (q quarter turns from up)
  g.fillStyle = '#2b2f36'; g.fillRect(x - 6, y - 64, 12, 40);   // its pipe into the wall
  g.fillStyle = '#1c2024'; g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill();
  g.strokeStyle = '#5a616c'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 20, 0, 7); g.stroke();
  g.lineWidth = 3; g.beginPath();
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 20, y + Math.sin(a) * 20); }
  g.stroke();
  g.save(); g.translate(x, y); g.rotate(q * Math.PI / 2);
  g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(0, -15); g.lineTo(8, -1); g.lineTo(-8, -1); g.closePath(); g.fill();
  g.restore();
}
function swTri(x, y, s, down) {   // a small filled triangle
  g.beginPath(); if (down) { g.moveTo(x - s, y - s * .8); g.lineTo(x + s, y - s * .8); g.lineTo(x, y + s * .8); }
  else { g.moveTo(x, y - s * .8); g.lineTo(x + s, y + s * .8); g.lineTo(x - s, y + s * .8); } g.closePath(); g.fill();
}
function swPlate(c, r, on) {   // an r6 pressure plate (yellow triangle outline)
  const x = c * 80, y = 110 + r * 60;
  g.fillStyle = on ? '#3a3518' : '#1c1f16'; g.fillRect(x + 8, y + 6, 64, 48);
  g.strokeStyle = '#ffd23f'; g.globalAlpha = on ? 1 : .6; g.lineWidth = 3; g.strokeRect(x + 8, y + 6, 64, 48);
  g.beginPath(); g.moveTo(x + 40, y + 16); g.lineTo(x + 56, y + 44); g.lineTo(x + 24, y + 44); g.closePath(); g.stroke();
  g.globalAlpha = 1;
}
function swSmiley(x, y, sc, t) {   // a Smiley standing in a room, with its shadow
  g.fillStyle = '#000'; g.globalAlpha = .5; g.beginPath(); g.ellipse(x, y + 205 * sc, 26, 5, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  drawSmiley(x, y, sc, t);
}
function swRubble(x, y, w) {   // a heap of broken bricks
  g.fillStyle = '#3b3028';
  [[.2, .25, .18], [.5, .15, .22], [.8, .3, .16], [.35, .55, .2], [.7, .65, .18], [.15, .8, .14], [.9, .78, .12]].forEach(([a, b, r]) => { g.beginPath(); g.arc(x + a * w, y + b * w * .8, r * w, 0, 7); g.fill(); });
  g.fillStyle = '#4e4238';
  [[.4, .3, .08], [.68, .55, .07], [.22, .6, .06]].forEach(([a, b, r]) => { g.beginPath(); g.arc(x + a * w, y + b * w * .8, r * w, 0, 7); g.fill(); });
}
/* under the walls: floors, bridges, things on the ground */
function swDrawUnder(s, t) {
  const rm = SW.room, RF = SET.reduceFlash;
  if (rm == 'r3' && s.seen.swd) {   // the drained channel: a muddy bed with a grate walkway
    const c = SW_CHAN; g.fillStyle = '#1a1712'; g.fillRect(c.x, c.y, c.w, c.h);
    g.fillStyle = SEWC.mud; g.globalAlpha = .6;
    for (let k = 0; k < 14; k++) { g.beginPath(); g.ellipse(c.x + (k * 97) % c.w, c.y + (k * 61) % c.h, 10 + k % 4 * 4, 4, 0, 0, 7); g.fill(); }
    g.globalAlpha = 1; swGrate(c.x, 255, c.w, 60);
  }
  if (rm == 'r5' && !s.seen.swpot2) sewPotion(SW_POT2.x, SW_POT2.y, t, '#4da6ff');   // (under the pipe, which is drawn over it)
  if (rm == 'r6') SW_PLATES.forEach(([c, r]) => swPlate(c, r, s.seen.swg6 || (SW.cr || []).some(q => q[0] == c && q[1] == r)));
  if (rm == 'b1') {   // the grate bridge over the overflow channel
    swGrate(360, 166, 80, 118); g.fillStyle = '#5a616c'; g.fillRect(356, 166, 4, 118); g.fillRect(440, 166, 4, 118);
  }
  if (rm == 'b3') { swGrate(300, 282, 200, 66); g.fillStyle = '#5a616c'; g.fillRect(300, 278, 200, 4); g.fillRect(300, 348, 200, 4); }
  if (rm == 'b4') {
    SW_MATS.forEach(r => { g.fillStyle = '#5a2a40'; g.fillRect(r.x, r.y, r.w, r.h); g.fillStyle = '#7a3b58'; g.fillRect(r.x, r.y, 30, r.h); });
    [[250, 160], [262, 190], [240, 420]].forEach(([x, y], k) => {   // candle stubs
      g.fillStyle = '#d9d0b0'; g.fillRect(x - 4, y - 10, 8, 14);
      g.fillStyle = '#ffd23f'; g.beginPath(); g.ellipse(x, y - 14 + (RF ? 0 : Math.sin(t * 9 + k) * .8), 3, 5, 0, 0, 7); g.fill();
    });
    const c = SW_CHEST, op = s.keys.includes('photo');
    g.fillStyle = '#5a3f2a'; g.fillRect(c.x, c.y + 6, c.w, c.h - 6);
    g.fillStyle = op ? '#2a1d12' : '#7a5a3a'; g.fillRect(c.x, c.y, c.w, op ? 10 : 16);
    g.strokeStyle = '#2a1d12'; g.lineWidth = 3; g.strokeRect(c.x, c.y, c.w, c.h);
    if (!op) { g.fillStyle = '#ffd23f'; g.fillRect(c.x + 38, c.y + 18, 14, 16); }
  }
}
/* over the walls: pipes, gates, doors, graffiti, Smileys, arrows */
function swDrawOver(s, t) {
  const rm = SW.room, RF = SET.reduceFlash;
  if (rm == 'r1') { g.fillStyle = '#020302'; g.fillRect(0, 250, 14, 70); sewArrow(22, 285, -1); }   // the low crawl hole
  if (rm == 'r3') {
    const dr = s.seen.swd;
    [395, 425, 455].forEach(x => { g.fillStyle = dr ? '#020302' : '#2b2f36'; g.fillRect(x - 10, 82, 20, 28); g.fillStyle = '#5a616c'; g.fillRect(x - 12, dr ? 60 : 96, 24, 6); });   // the sluices
    g.fillStyle = '#2a2418'; g.fillRect(140, 30, 120, 44); g.strokeStyle = '#5a4030'; g.lineWidth = 2; g.strokeRect(140, 30, 120, 44);   // the plaque
    g.fillStyle = '#ffd23f'; [170, 200, 230].forEach(x => swTri(x, 52, 9, 1));
    const q = swVq(s); SW_VX.forEach((x, i) => swWheel(x, SW_VY, q[i]));
    sewPipe(620, 56, 70, t);
    sewArrow(22, 465, -1); sewArrow(778, 285, 1);
  }
  if (rm == 'r4') {
    swBars(SW_GATE4, s.seen.swg7);
    swGraffiti(90, 55, 30, '#ff5fa8', .5); swGraffiti(180, 60, 22, '#ffd23f', .25); swGraffiti(270, 50, 34, '#ff5fa8', .75);
    swGraffiti(520, 58, 26, '#ff5fa8', .6); swGraffiti(620, 52, 32, '#ffd23f', .2); swGraffiti(720, 60, 24, '#ff5fa8', .45);
    g.globalAlpha = .35; txt('WE WERE HERE FIRST', 180, 98, 12, '#ffd23f', 'center'); g.globalAlpha = 1;
    g.fillStyle = '#020302'; g.fillRect(360, 520, 80, 80);
    sewArrow(22, 285, -1); sewArrow(778, 285, 1); swArrowV(400, 580, 1);
  }
  if (rm == 'r5') {
    g.fillStyle = '#020302'; g.fillRect(360, 0, 80, 110);   // the doorway up (to the crates)
    if (s.seen.swtun) { g.fillStyle = '#020302'; g.fillRect(110, 520, 100, 80); swArrowV(160, 580, 1); }
    else { g.fillStyle = '#020302'; g.fillRect(110, 520, 100, 80); swRubble(112, 522, 96); }
    const P = SEW_ROOMS.r5.pipes;   // the big pipe (hides the potion's corner)
    g.fillStyle = SEWC.pipe; g.fillRect(P[0].x, P[0].y, P[0].w, P[0].h); g.fillRect(P[1].x, P[1].y, P[1].w, P[1].h);
    g.fillStyle = SEWC.pipe2; g.fillRect(560, 370, 226, 8); g.fillRect(600, 365, 14, 60); g.fillRect(700, 365, 14, 60); g.fillRect(556, 458, 56, 12);
    sewPipe(240, 56, 70, t);
    if (!smGone(s, 'sm2')) { swSmiley(365, 120, .44, t * .4); swSmiley(435, 120, .44, t * .4 + 1); }
    sewArrow(22, 285, -1); if (smGone(s, 'sm2')) swArrowV(400, 20, -1);
  }
  if (rm == 'r6') {
    (SW.cr || []).forEach(([c, r]) => sewCrate(swCell(c, r)));
    swBars(SW_GATE6, s.seen.swg6, 1);
    g.fillStyle = '#020302'; g.fillRect(360, 520, 80, 80); swArrowV(400, 580, 1);
    if (s.seen.swg6) sewArrow(22, 285, -1);
    sewArrow(778, 195, 1);   // the Rust Nook
  }
  if (rm == 'r6a') {   // the Rust Nook (2026-12-07)
    sewPipe(170, 56, 70, t); sewPipe(400, 56, 0, t);
    const b = SW_BRICK;
    if (s.seen.swmet) { g.fillStyle = '#020302'; g.fillRect(b.x, b.y, b.w, b.h); g.fillStyle = '#3a2f26'; g.fillRect(b.x - 30, b.y + 6, 22, 12); }   // the empty hole (its brick on the floor)
    else {
      g.fillStyle = '#25332c'; g.fillRect(b.x, b.y, b.w, b.h);   // a slightly different brick...
      g.strokeStyle = '#0a0f0c'; g.lineWidth = 2; g.beginPath(); g.moveTo(b.x + 4, b.y + 3); g.lineTo(b.x + 15, b.y + 10); g.lineTo(b.x + 11, b.y + 14); g.lineTo(b.x + 30, b.y + 17); g.stroke();   // ...with a crack across it
    }
    if (!smGone(s, 'sm5')) swSmiley(482, 256, .44, t * .4);   // the Dumb Smiley, nose to the brick
    swRubble(30, 430, 110);   // the junk heap: rubble, a bent pipe, a rusty wheel
    g.save(); g.translate(92, 452); g.rotate(-.5); g.fillStyle = '#6b4a2e'; g.fillRect(-26, -4, 30, 8); g.rotate(.9); g.fillRect(2, -4, 22, 8); g.restore();
    g.strokeStyle = '#7a5232'; g.lineWidth = 4; g.beginPath(); g.arc(58, 488, 13, 0, 7); g.stroke();
    sewArrow(22, 195, -1);
  }
  if (rm == 'r7') {
    swGraffiti(90, 50, 28, '#ff5fa8', .7); swGraffiti(200, 56, 30, '#ff5fa8', .85); swGraffiti(290, 48, 20, '#ffd23f', .3);
    swGraffiti(520, 52, 26, '#ff5fa8', .8); swGraffiti(620, 58, 32, '#ff5fa8', .6); swGraffiti(730, 50, 24, '#ffd23f', .25);
    g.fillStyle = '#020302'; g.fillRect(340, 0, 120, 110);
    if (!s.seen.swvault) {   // the round vault door
      g.fillStyle = '#1c2024'; g.beginPath(); g.arc(400, 64, 46, 0, 7); g.fill();
      g.strokeStyle = '#5a616c'; g.lineWidth = 6; g.beginPath(); g.arc(400, 64, 40, 0, 7); g.stroke();
      g.lineWidth = 4; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.moveTo(400, 64); g.lineTo(400 + Math.cos(a) * 30, 64 + Math.sin(a) * 30); } g.stroke();
      g.fillStyle = '#ffd23f'; swTri(400, 64, 10);
    } else {   // the open doorway: the Axel's pink glow shows through until it's taken (user, 2026-12-06)
      if (!s.seen.swaxel) { g.fillStyle = 'rgba(255,95,168,.12)'; g.beginPath(); g.arc(400, 80, 40, 0, 7); g.fill(); }
      swArrowV(400, 36, -1);
    }
    swBars(SW_GATE7, s.seen.swg7);
    g.fillStyle = '#2b2f36'; g.fillRect(296, 470, 14, 40); g.fillStyle = '#5a616c'; g.fillRect(290, 500, 26, 10);   // the lever
    g.save(); g.translate(303, 474); g.rotate(s.seen.swg7 ? .7 : -.7); g.fillStyle = '#5a616c'; g.fillRect(-2, -20, 4, 20); g.fillStyle = '#e0217a'; g.fillRect(-4, -26, 8, 8); g.restore();
    if (!smGone(s, 'sm3')) { swSmiley(320, 128, .44, t * .4); swSmiley(400, 118, .44, t * .4 + 1); swSmiley(480, 128, .44, t * .4 + 2); }
    sewArrow(778, 285, 1); if (s.seen.swg7) swArrowV(400, 580, 1);
  }
  if (rm == 'r8') {
    swGraffiti(120, 60, 30, '#ff5fa8', .6); swGraffiti(680, 60, 30, '#ff5fa8', .6);
    g.fillStyle = '#020302'; g.fillRect(360, 520, 80, 80); swArrowV(400, 580, 1);
    const got = s.seen.swaxel;
    if (!got) { g.fillStyle = 'rgba(255,95,168,' + (RF ? .12 : .1 + Math.sin(t * 2) * .04) + ')'; g.beginPath(); g.arc(400, 230, 70, 0, 7); g.fill(); }
    const st = SW_STONE; g.fillStyle = '#2a2f2c'; g.fillRect(st.x, st.y, st.w, st.h); g.fillStyle = '#3a403c'; g.fillRect(st.x, st.y - 4, st.w, 8);
    if (!got) {
    g.save(); g.translate(400, 215); g.rotate(-.35);   // the Axel, leaning on the stone (gone once taken)
    g.fillStyle = '#7a5232'; g.fillRect(-5, -55, 10, 95);
    g.fillStyle = '#a9b0b8'; g.beginPath(); g.moveTo(5, -55); g.lineTo(34, -62); g.quadraticCurveTo(44, -40, 34, -18); g.lineTo(5, -25); g.closePath(); g.fill();
    g.strokeStyle = '#ff5fa8'; g.lineWidth = 4; g.beginPath(); g.moveTo(34, -62); g.quadraticCurveTo(44, -40, 34, -18); g.stroke();
    g.restore();
    }
    [[280, 460, .4], [300, 480, 1.2], [268, 486, 2.4], [312, 452, 3]].forEach(([x, y, a]) => {   // the pile of old masks
      g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = .8; g.fillStyle = a > 2 ? '#ffd23f' : '#ff5fa8'; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill(); g.globalAlpha = 1;
      g.fillStyle = '#111'; g.fillRect(-5, -6, 3, 6); g.fillRect(3, -6, 3, 6); g.restore();
    });
  }
  if (rm == 'b1') {
    g.fillStyle = '#020302'; g.fillRect(360, 0, 80, 110); swArrowV(400, 20, -1);
    [150, 560, 690].forEach((x, k) => {   // pipes pouring into the channel
      sewPipe(x, 56, 0, t);
      g.fillStyle = 'rgba(143,211,255,.35)'; g.fillRect(x - 10, 78, 20, 92);
      g.fillStyle = 'rgba(143,211,255,.5)'; g.fillRect(x - 4 + (RF ? 0 : Math.sin(t * 12 + k) * 1.5), 78, 6, 92);
      g.strokeStyle = '#8fd3ff'; g.globalAlpha = .5; g.lineWidth = 2; g.beginPath(); g.ellipse(x, 180, 22 + (RF ? 0 : (t * 20 + k * 7) % 8), 7, 0, 0, 7); g.stroke(); g.globalAlpha = 1;
    });
    SEW_ROOMS.b1.crates.forEach(sewCrate);
    g.save(); g.translate(110, 440); g.rotate(-.05); g.globalAlpha = .75;   // the maze hint
    txt('ALWAYS', 0, 0, 22, '#ff5fa8', 'center', 0, true); txt('KEEP LEFT', 0, 26, 22, '#ff5fa8', 'center', 0, true);
    g.restore(); g.globalAlpha = .75;
    g.strokeStyle = '#ff5fa8'; g.lineWidth = 4; g.beginPath(); g.moveTo(170, 478); g.lineTo(120, 478); g.lineTo(130, 468); g.moveTo(120, 478); g.lineTo(130, 488); g.stroke();
    g.globalAlpha = 1;
    sewArrow(22, 315, -1);
  }
  if (rm == 'b2') {
    SW_MARKS.forEach(([c, r]) => swGraffiti(c * SW_MW + SW_MW / 2, 110 + r * SW_MH + SW_MH / 2, 10, '#ff5fa8', .85));
    if (s.seen.swlamp) [120, 400, 680].forEach(x => { g.fillStyle = 'rgba(255,230,140,.07)'; g.beginPath(); g.arc(x, 300, 150, 0, 7); g.fill(); g.fillStyle = '#ffd23f'; g.fillRect(x - 5, 100, 10, 10); });
  }
  if (rm == 'b3') {
    [80, 700].forEach(x => { g.strokeStyle = '#4a505a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 110); g.lineTo(x, 180); g.stroke(); g.beginPath(); g.arc(x, 186, 6, 0, 7); g.stroke(); });   // hanging chains
    sewPipe(400, 56, 0, t);
    swGraffiti(160, 55, 26, '#ff5fa8', .6); swGraffiti(640, 55, 26, '#ff5fa8', .6);
    if (!smGone(s, 'sm4')) { swSmiley(95, 218, .44, t * .4); swSmiley(175, 208, .44, t * .4 + 1); }
    sewArrow(778, 315, 1); if (smGone(s, 'sm4')) sewArrow(22, 315, -1);
  }
  if (rm == 'b4') {
    swGraffiti(160, 55, 30, '#ff5fa8', .8); swGraffiti(280, 55, 22, '#ffd23f', .5); swGraffiti(460, 55, 34, '#ff5fa8', .85); swGraffiti(740, 55, 24, '#ff5fa8', .6);
    const w = SW_SWITCH; g.fillStyle = '#2b2f36'; g.fillRect(w.x, w.y, w.w, w.h - 20); g.fillStyle = '#5a616c'; g.fillRect(w.x + 6, w.y + 6, w.w - 12, w.h - 32);   // the lamp switch
    g.save(); g.translate(w.x + w.w / 2, w.y + 30); g.rotate(s.seen.swlamp ? .6 : -.6); g.fillStyle = '#e0217a'; g.fillRect(-3, -22, 6, 24); g.restore();
    SEW_ROOMS.b4.crates.forEach(sewCrate);
    sewArrow(778, 315, 1);
  }
}
/* b2: pitch black except a small light around the player (until the hideout's switch turns the lamps on) */
function swDark(p, t) {
  const R = 95;
  g.save(); g.fillStyle = '#000'; g.beginPath(); g.rect(0, 0, 800, 600); g.moveTo(p.x + R, p.y); g.arc(p.x, p.y, R, 0, Math.PI * 2, true); g.fill('evenodd');
  const rg = g.createRadialGradient(p.x, p.y, 40, p.x, p.y, R + 1); rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = rg; g.beginPath(); g.arc(p.x, p.y, R + 1, 0, 7); g.fill();
  const pulse = SET.reduceFlash ? .3 : .22 + Math.sin(t * 2) * .1;   // the glowing smileys: faint pink dots in the dark
  g.fillStyle = '#ff5fa8';
  SW_MARKS.forEach(([c, r]) => { const x = c * SW_MW + SW_MW / 2, y = 110 + r * SW_MH + SW_MH / 2; if (Math.hypot(x - p.x, y - p.y) > R - 10) { g.globalAlpha = pulse; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } });
  g.globalAlpha = 1; g.restore();
  sewPlayer(p);
}
/* r5a: the crawl tunnel (its own dark look: just the corridor) */
function swDrawTunnel(s, t) {
  g.fillStyle = '#050807'; g.fillRect(0, 0, W, H);
  const P = SEW_ROOMS.r5a.path;
  g.fillStyle = '#0c110f'; P.forEach(r => g.fillRect(r.x, r.y, r.w, r.h));
  g.fillStyle = '#2a221c';
  for (let k = 0; k < 26; k++) { const x = (k * 173) % 800, y = (k * 97) % 600; if (P.some(r => x > r.x - 4 && x < r.x + r.w + 4 && y > r.y - 4 && y < r.y + r.h + 4)) continue; g.beginPath(); g.arc(x, y, 6 + k % 5 * 3, 0, 7); g.fill(); }
  g.fillStyle = SEWC.mud; g.globalAlpha = .7; [[380, 160], [150, 330], [340, 450], [500, 360]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 18, 6, 0, 0, 7); g.fill(); }); g.globalAlpha = 1;
  const u = SET.reduceFlash ? .5 : (t * .7) % 1;   // drips
  g.fillStyle = SEWC.ripple; [[600, 140], [200, 400], [460, 290]].forEach(([x, y], k) => { g.beginPath(); g.arc(x, y + ((u + k * .3) % 1) * 14, 3, 0, 7); g.fill(); });
  if (!s.seen.swtun) swRubble(600, 0, 80);
  else swArrowV(640, 20, -1);
  sewArrow(780, 285, 1);
  drawDeadRats();
  drawRats(t);
  sewPlayer(SW.p);
}

/* ---------- the Smiley (approved look, 2026-12-03: Jack's hood, mask and smile; a slimmer enhanced cloak; sewer grime) ----------
   Drawn in the same 160x220 design box as The Pretender (feet at y 205). x = centre, y = top, sc = scale, t = seconds (breathing).
   st (battle looks, approved mock-up v6): { hurt, low, pure, eye }
   - hurt: head tips, a white crack flashes on the mask, fresh mud splats on mask + cloak (the shake itself is group.js's)
   - low:  hood tip flops over, head droops, body sags + trembles, extra tears, mantle holes, muck drips from the hood;
           chips + cracks on the mask: yellow chips / dark cracks / white dots in the eyes / sweat (the first Smiley, only painted pink)
           or, with eye: black chips / white cracks and the painted right eye broken out, a real eye staring from the hole (A, B, C)
   - pure: yellow mask, faded sewer-green cloak, brown belt, gold buckle, dark gray pants, light grime, no chips
   The painted eyes and the smile never change. Every alpha is relative to the caller's (group.js fades enemies in and out). */
const SMC = {
  pink: { legs: '#d4247a', cloak: '#ff2e88', side: '#c41f6c', lining: '#7a1046', trim: '#ff86bd', seam: '#b8005a', belt: '#5e1036', buckle: '#ff86bd', collar: '#e0217a', stitch: '#ff86bd', tip: '#b8005a', mask: '#ff86bd', hi: 'rgba(255,179,209,.7)', scr: '#d45c92', crk: '#7a1046', grime: 1 },
  pure: { legs: '#4a4a50', cloak: '#6f8f6a', side: '#5a7656', lining: '#34472f', trim: '#c9d9a8', seam: '#4f6a4c', belt: '#5a3f2a', buckle: '#d9c27a', collar: '#7fa077', stitch: '#c9d9a8', tip: '#4f6a4c', mask: '#ffd23f', hi: 'rgba(255,244,190,.8)', scr: '#e0b52a', crk: '#c7951a', grime: .35 },
};
function drawSmiley(x, y, sc, t, st) {
  st = st || {};
  const RF = SET.reduceFlash, low = st.low && !st.pure, hurt = st.hurt && !st.pure, C = st.pure ? SMC.pure : SMC.pink, dirty = C.grime == 1;
  const now = performance.now() / 1000, A0 = g.globalAlpha, gA = A0 * C.grime;
  const an = st.an && !st.pure ? st.an : null, sw = an && an.id == 'smsplash' ? 1 - an.u : 0;   // ACT animations (smiley.js): smsmile / smwipe / smsplash, u 0..1
  const br = low ? 3 : RF ? 0 : Math.sin(t * 2) * .8, jx = (low && !RF ? Math.sin(now * 41) * 1.2 : 0) + (sw && !RF ? Math.sin(now * 50) * 2.5 * sw : 0);
  g.save(); g.translate(x + jx, y); g.scale(sc, sc); g.translate(-80, 0);
  dkF(dp('M65 160 L75 160 L75 196 L65 196 Z M85 160 L95 160 L95 196 L85 196 Z'), C.legs);
  g.globalAlpha = gA; dkF(dp('M66 188 Q70 186 74 189 L75 196 L66 196 Z M86 190 Q90 187 94 190 L95 196 L86 196 Z'), 'rgba(61,51,36,.6)'); g.globalAlpha = A0;
  dkF(dp('M61 192 Q61 186 67 186 L76 186 L77 205 L58 205 Q56 199 61 192 Z M84 186 L93 186 Q99 186 99 192 Q104 199 102 205 L83 205 Z'), '#2b211c');
  g.save(); g.translate(0, br); g.translate(80, 0); g.scale(.85, 1); g.translate(-80, 0); g.lineJoin = 'round'; g.lineCap = 'round';
  dkF(dp('M80 88 C58 90 44 100 38 114 L24 190 L38 181 L50 191 L64 182 L80 190 L96 182 L110 191 L122 181 L140 195 L122 114 C116 100 102 90 80 88 Z'), C.cloak);
  dkF(dp('M122 114 L140 195 L131 187 L118 120 Z'), C.side);
  dkF(dp('M80 102 L91 184 L80 179 L69 184 Z'), C.lining);
  dkS(dp('M80 102 L91 184 M80 102 L69 184'), C.trim, 2);
  dkS(dp('M24 190 L38 181 L50 191 L64 182 L80 190 L96 182 L110 191 L122 181 L140 195'), C.trim, 3);
  dkS(dp('M50 156 L42 184 M110 156 L117 184'), C.seam, 2);
  dkF(dp('M41 140 Q80 150 119 140 L120 148 Q80 158 40 148 Z'), C.belt);
  g.strokeStyle = C.buckle; g.lineWidth = 2.5; g.strokeRect(73, 143, 14, 12);
  g.globalAlpha = gA;
  dkF(dp('M26 182 Q34 172 42 177 Q48 168 56 176 Q64 170 72 177 Q80 171 88 176 Q96 169 104 176 Q112 170 120 175 Q128 172 136 184 L140 195 L122 181 L110 191 L96 182 L80 190 L64 182 L50 191 L38 181 L24 190 Z'), 'rgba(61,51,36,.6)');
  dkF(dp('M44 166 Q52 160 58 166 Q56 174 48 173 Q42 171 44 166 Z M84 124 Q90 122 92 128 Q88 132 84 130 Z'), 'rgba(78,59,42,.55)');
  dkF(dp('M100 160 Q110 156 114 164 Q110 170 102 168 Z M112 128 Q118 126 120 133 Q117 138 112 135 Z'), 'rgba(74,82,50,.55)');
  g.globalAlpha = A0;
  if (dirty) { dkF(dp('M56 188 L60 179 L64 189 Z M114 189 L117 180 L121 186 Z'), '#050807'); dkF(dp('M92 153 L96 151 L98 156 L94 158 Z'), '#7a1046'); }
  if (hurt) dkF(dp('M96 118 Q104 112 108 120 Q112 128 104 132 Q100 140 97 134 Q92 126 96 118 Z'), 'rgba(74,82,50,.9)');   // fresh mud
  if (low) { dkF(dp('M30 190 L36 168 L42 186 Z M70 186 L76 160 L82 188 Z M126 186 L130 166 L136 192 Z M58 150 L64 158 L56 162 Z'), '#050807'); dkS(dp('M46 120 L52 132 L48 140 M112 150 L106 160 L110 170'), '#050807', 2); }   // tears
  const cape = dp('M80 78 C54 80 36 92 30 108 L35 136 L44 118 L51 144 L60 120 L68 138 L80 120 L92 138 L100 120 L109 144 L116 118 L125 136 L130 108 C124 92 106 80 80 78 Z');
  dkF(cape, C.cloak); dkS(cape, C.seam, 2);
  dkS(dp('M35 136 L44 118 L51 144 L60 120 L68 138 L80 120 L92 138 L100 120 L109 144 L116 118 L125 136'), C.trim, 2);
  g.globalAlpha = gA;
  dkF(dp('M38 124 Q44 118 50 124 Q48 134 44 140 Q40 132 38 124 Z'), 'rgba(78,59,42,.5)');
  dkF(dp('M104 124 Q112 118 118 126 Q114 132 108 132 Z'), 'rgba(74,82,50,.5)');
  if (dirty) dkF(dp('M51 144 Q52 150 50 154 Q48 151 49 146 Z M109 144 Q110 151 108 154 Q106 150 107 146 Z M68 138 Q69 144 67 147 Q65 144 66 140 Z'), 'rgba(74,82,50,.85)');
  g.globalAlpha = A0;
  if (dirty) dkF(dp('M86 126 L90 122 L93 128 L89 131 Z'), '#050807');
  if (low) dkF(dp('M44 112 L50 106 L54 116 L48 118 Z M100 128 L106 122 L108 132 Z'), '#050807');   // mantle holes
  const col = dp('M80 84 C62 86 50 93 44 104 L49 118 L58 108 L67 120 L80 108 L93 120 L102 108 L111 118 L116 104 C110 93 98 86 80 84 Z');
  dkF(col, C.collar); dkS(col, C.seam, 2);
  g.setLineDash([3, 3]); dkS(dp('M48 102 Q80 91 112 102'), C.stitch, 1.5); g.setLineDash([]);
  g.globalAlpha = gA; dkF(dp('M56 98 Q62 94 66 100 Q62 106 57 104 Z'), 'rgba(78,59,42,.45)'); g.globalAlpha = A0;
  const cl = dp('M80 108 L87 115 L80 122 L73 115 Z'); dkF(cl, '#d9d9e0'); dkS(cl, '#8a8a96', 1.5);
  g.restore();
  /* hood (Jack's) with sewer grime; the head droops at low HP and tips when hit */
  g.save();
  if (low) { g.translate(80, 108); g.rotate(-.12); g.translate(-80, -104); }
  else if (hurt) { g.translate(80, 108); g.rotate(.07); g.translate(-80, -108); }
  if (an && an.id == 'smsmile') { g.translate(80, 108); g.rotate(-.2 * Math.sin(an.u * Math.PI)); g.translate(-80, -108); }   // Smile Back: the head tilts, then straightens
  const hood = low ? dp('M80 14 C56 16 32 40 29 76 Q31 98 52 106 Q80 114 108 106 Q129 98 131 76 C131 56 124 40 116 30 L124 22 Q100 8 80 14 Z')
                   : dp('M80 10 C56 12 32 36 29 74 Q31 98 52 106 Q80 114 108 106 Q129 98 131 74 C131 50 123 28 110 14 L118 1 Q98 3 80 10 Z');
  dkF(hood, C.cloak);
  g.save(); g.clip(hood); g.globalAlpha = gA;
  dkF(dp('M26 70 Q34 60 44 66 Q50 76 42 84 Q32 90 26 82 Z M98 6 Q112 4 122 14 Q118 26 106 24 Q96 18 98 6 Z'), 'rgba(78,59,42,.58)');
  dkF(dp('M118 70 Q130 66 134 78 Q132 92 122 90 Q114 82 118 70 Z M52 18 Q62 14 66 22 Q60 30 52 26 Z'), 'rgba(74,82,50,.55)');
  dkF(dp('M28 92 Q40 104 60 108 Q82 114 104 108 Q122 104 132 92 L134 116 L26 116 Z'), 'rgba(61,51,36,.55)');
  g.globalAlpha = A0; g.restore();
  dkF(dp(low ? 'M116 30 L124 22 Q112 14 104 20 Z' : 'M110 14 L118 1 Q106 2 98 6 Z'), C.tip);
  dkS(dp('M40 40 Q34 60 36 86 M122 60 Q126 78 120 96'), C.seam, 2);
  g.globalAlpha = gA; dkF(dp('M44 104 Q45 111 43 116 Q41 118 42 112 Z M116 104 Q118 112 116 118 Q113 119 114 112 Z M70 112 Q71 118 69 121 Q67 119 68 114 Z'), 'rgba(74,82,50,.8)'); g.globalAlpha = A0;
  if (low && !RF) { const d = (now * .6) % 1; g.fillStyle = 'rgba(74,82,50,.85)'; g.beginPath(); g.ellipse(44, 118 + d * 22, 1.8, 2.6, 0, 0, 7); g.ellipse(115, 120 + ((d + .5) % 1) * 22, 1.8, 2.6, 0, 0, 7); g.fill(); }   // muck drips
  /* the face: Jack's shadow, mask, eyes and smile (never changed), plus wear on the mask */
  g.fillStyle = '#0a080a'; g.beginPath(); g.ellipse(80, 66, 37, 40, 0, 0, 7); g.fill();
  g.fillStyle = C.mask; g.beginPath(); g.arc(80, 69, 31, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(80, 69, 31, 0, 7); g.clip();
  if (dirty) dkF(dp('M100.5 46.5 L108.5 49.5 L104.5 55 L98.5 51.5 Z M50 70 L53 70 L52 75 L49 74 Z'), '#0a080a');
  dkF(dp('M54 52 Q60 46 66 47 Q62 52 56 56 Z'), C.hi);
  g.globalAlpha = gA; dkF(dp('M88 82 Q96 86 104 84 Q100 92 92 90 Z'), 'rgba(78,59,42,.45)'); dkF(dp('M54 74 Q58 82 66 86 Q60 88 55 82 Z'), 'rgba(74,82,50,.45)'); g.globalAlpha = A0;
  if (!(low && st.eye)) dkS(dp('M104 54 L98 60 L101 64 L96 70'), C.crk, 1.4);
  if (dirty) dkS(dp('M58 60 L63 57 M57 64 L64 60 M76 46 L83 44'), C.scr, 1.2);
  if (an && an.id == 'smwipe' && an.u < .7) {   // Wipe the Mask: a clean streak sweeps across the mask
    const bx = 36 + an.u / .7 * 92; g.save(); g.globalAlpha = A0 * .6 * Math.sin(an.u / .7 * Math.PI); g.fillStyle = '#fff';
    g.beginPath(); g.moveTo(bx - 6, 30); g.lineTo(bx + 8, 30); g.lineTo(bx - 4, 105); g.lineTo(bx - 18, 105); g.closePath(); g.fill(); g.restore(); }
  if (hurt) { dkS(dp('M96 70 L92 76 L95 80 M98 60 L106 63'), '#fff', 1.6); dkF(dp('M62 48 Q70 44 74 50 Q68 56 62 54 Z'), 'rgba(74,82,50,.8)'); }
  if (low) {
    dkF(dp('M74 39 L84 38 L82 45 L76 46 Z M50 60 L55 56 L57 64 L51 66 Z M104 72 L110 70 L109 79 L103 77 Z M66 90 L74 92 L71 97 Z'), st.eye ? '#0a080a' : '#ffd23f');
    dkS(dp(st.eye ? 'M60 46 L66 54 L64 60 M78 40 L80 50 M102 66 L107 70' : 'M104 54 L98 60 L101 64 L96 70 L90 74 M96 70 L100 78 M60 46 L66 54 L64 60 M78 40 L80 50'), st.eye ? '#fff' : '#7a1046', 1.6);
  }
  g.restore();
  g.fillStyle = '#111'; (low && st.eye ? [69] : [69, 91]).forEach(ex => { g.beginPath(); g.ellipse(ex, 61, 4.3, 8.3, 0, 0, 7); g.fill(); });
  if (low && !st.eye) { g.fillStyle = '#fff'; [69, 91].forEach(ex => { g.beginPath(); g.arc(ex, 61, 1.1, 0, 7); g.fill(); }); }   // panic dots (like Jack)
  dkS(dp('M60 75 Q80 96 100 75'), '#111', 3);
  if (low && st.eye) (st.toon ? smToonEye : smRealEye)();   // the Dumb Smiley: a cartoon eye (user 2026-12-17)
  if (low && !st.eye && !RF) { const d = (now * .8) % 1; g.globalAlpha = A0 * (1 - d); g.fillStyle = '#8fd3ff'; g.beginPath(); g.ellipse(108, 52 + d * 16, 2.2, 3.4, 0, 0, 7); g.fill(); g.globalAlpha = A0; }   // sweat
  g.restore();
  if (an && an.id == 'smsplash' && an.u < .8) {   // Splash: sewer water sprays up at it, then falls
    g.fillStyle = '#8fd3ff';
    for (let q = 0; q < 10; q++) { const p = an.u / .8 * 1.15 - q * .015; if (p < 0 || p > 1) continue;
      const vx = (q - 4.5) * 7, dx = 80 + (q - 4.5) * 9 + vx * p, dy = 205 - Math.sin(p * Math.PI) * (90 + (q % 3) * 22);
      g.globalAlpha = A0 * (1 - p * .6); g.beginPath(); g.ellipse(dx, dy, 2.6, 3.6, 0, 0, 7); g.fill(); }
    g.globalAlpha = A0; }
  g.lineCap = 'butt'; g.lineJoin = 'miter';
  g.restore();
}
/* the Dumb Smiley at low HP (user 2026-12-17): the same broken hole, but a big cartoonish round white eye with a big black pupil looking down-right (changed from down-left, same day) */
function smToonEye() {
  g.save(); g.translate(-12, 10.5);
  const hole = dp('M94 47 L97 41.5 L101 43.5 L105 39 L109.5 43 L112.5 48.5 L109.5 52 L111.5 56 L105.5 55.5 L102 58.5 L98.5 55 L93.5 53 Z');
  dkF(hole, '#1a0508');
  g.save(); g.clip(hole);   // behind the mask: seen through the hole (the hole stays its size, user 2026-12-17)
  g.fillStyle = '#fff'; g.beginPath(); g.arc(103, 49, 9, 0, 7); g.fill();   // big, no outline
  g.fillStyle = '#000'; g.beginPath(); g.arc(106.2, 52.2, 4.4, 0, 7); g.fill();   // the pupil, down and to the right, no shine
  g.restore();
  dkS(hole, '#ffd0e2', .9);
  dkS(dp('M94 47 L90 44 M97 41.5 L96 37 M105 39 L107 35.5 M112.5 48.5 L116 49 M102 58.5 L103 61 M93.5 53 L90 55'), '#fff', 1.1);
  g.restore();
}
/* Smiley A / B / C at low HP: the painted right eye has broken out; a real eye stares from the hole, dead centre, never moving or blinking */
function smRealEye() {
  g.save(); g.translate(-12, 10.5);
  const hole = dp('M94 47 L97 41.5 L101 43.5 L105 39 L109.5 43 L112.5 48.5 L109.5 52 L111.5 56 L105.5 55.5 L102 58.5 L98.5 55 L93.5 53 Z');
  dkF(hole, '#1a0508');
  g.save(); g.clip(hole);
  dkF(dp('M95 49.5 Q103 41.5 111 49.5 Q103 57.5 95 49.5 Z'), '#ece2d6');
  dkS(dp('M95.5 49.5 Q98 48 99.5 49 M96 51 Q98.5 51.5 99.6 50.6 M110.5 49 Q108 47.6 106.8 48.6 M110 51.2 Q108 52 106.6 51'), 'rgba(190,30,40,.75)', .45);
  const ix = 103, iy = 49.6;
  g.fillStyle = '#4a2a16'; g.beginPath(); g.arc(ix, iy, 2.2, 0, 7); g.fill();
  g.fillStyle = '#8a5a2e'; g.beginPath(); g.arc(ix, iy, 1.65, 0, 7); g.fill();
  g.strokeStyle = 'rgba(60,35,15,.8)'; g.lineWidth = .3; g.beginPath();
  for (let k = 0; k < 8; k++) { const a = k * .785; g.moveTo(ix + Math.cos(a) * .7, iy + Math.sin(a) * .7); g.lineTo(ix + Math.cos(a) * 1.7, iy + Math.sin(a) * 1.7); }
  g.stroke();
  g.fillStyle = '#000'; g.beginPath(); g.arc(ix, iy, .6, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(ix - .7, iy - .7, .4, 0, 7); g.fill();
  dkF(dp('M94 49.5 Q103 40 112 49.5 Q103 44.5 94 49.5 Z'), 'rgba(40,5,12,.55)');
  g.restore();
  dkS(hole, '#ffd0e2', .9);
  dkS(dp('M94 47 L90 44 M97 41.5 L96 37 M105 39 L107 35.5 M112.5 48.5 L116 49 M102 58.5 L103 61 M93.5 53 L90 55'), '#fff', 1.1);
  g.restore();
}

/* Triangle Village's hub spot: the grate (shut, or slid aside once pried open) */
function drawSewerGrate(x, y) {
  const open = !!cur().seen.sewer;
  g.fillStyle = '#1a1d22'; g.beginPath(); g.ellipse(x, y + 34, 38, 20, 0, 0, 7); g.fill();
  if (open) { g.fillStyle = '#020202'; g.beginPath(); g.ellipse(x, y + 34, 30, 15, 0, 0, 7); g.fill(); }
  const gx = open ? x + 24 : x, gy = open ? y + 24 : y + 34;
  g.fillStyle = '#4a505a'; g.beginPath(); g.ellipse(gx, gy, 30, 15, 0, 0, 7); g.fill();
  g.strokeStyle = '#2b2f36'; g.lineWidth = 3; g.beginPath();
  for (let k = -2; k <= 2; k++) { g.moveTo(gx + k * 10, gy - 13 + Math.abs(k) * 2); g.lineTo(gx + k * 10, gy + 13 - Math.abs(k) * 2); }
  g.stroke();
  g.strokeStyle = '#5a616c'; g.lineWidth = 2; g.beginPath(); g.ellipse(gx, gy, 30, 15, 0, 0, 7); g.stroke();
}
