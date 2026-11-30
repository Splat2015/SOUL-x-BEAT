# SOUL x BEAT: notes for Claude

## How the owner likes to work

- **Git:** work on a branch. Push to `main` only when the owner says so, and ask again each time, since one OK covers one push.
- **Commit messages:** no `Claude-Session:` links. The `Co-Authored-By: Claude` line is fine.
- **Story text:** the owner usually describes what a character says, and Claude writes it in that character's voice. When Claude drafts lines nobody described, it says so, so the owner can change them.
- **No spoilers:** early text (the Star Village tutorial especially) must not name later content, such as weapons found in later villages.
- **README credits:** list the songs in the order the player first hears them in the game.

## Code gotchas

- **All `.js` files share one global scope** (`script.js`, `music.js`, `story.js`, `shop.js`, `well.js`). Before adding a top-level name, search all of them for it. A clash once replaced the Bullseye attack's `starPath`, and another (`dl`) stopped `shop.js` from loading. `node --check` won't catch this, so load the game in a browser and look for errors.
- **Text widths:**
  - Battle text wraps itself at 43 characters.
  - The village text box (`hubSay`) doesn't wrap, so keep lines to about 50 characters or add `\n  `.
  - Lucaster's well text wraps itself (`wellWrap`).
- **Languages:** Story Mode is English only. Prism, Pulsar and Maw are also in SOLO/CO-OP, so changing their English battle text means updating their 9 translations in `TR` too, since translations are keyed by the English text.
- **Genocide route** (Square Village): every Square Village mini boss killed 3 times, using `squareGeno(s)` in `shop.js` and `genoRoute` / `villageGone` in `story.js`.
- **Songs:** each mp3 lives in its own `song-<id>.js` as Base64 and is listed in `index.html` and in `TRACKS` in `music.js`, with its measured loudness (`lufs`). The boss entry in `BOSSES` gets `mp3`, `bpm`, `off` (time of beat 0), `introBeats` and `loopBeats`. Measure BPM and beat 0 on the kick drum. Cut the file losslessly (`ffmpeg -c:a copy`) just past the loop end, and drop the cover art.

## Testing

The game runs headless in Playwright from `file:///…/index.html`. The online-play library (`peerjs` from cdn.jsdelivr.net) may fail to load in the sandbox, and that's expected. Story state can be set up directly, for example `ST.saves=[cleanSave({...}),null,null]; storySave(); openStory(); fileChosen(0)`.
