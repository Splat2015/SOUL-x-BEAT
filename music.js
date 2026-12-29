/* ==========================================================================
   SOUL x BEAT — mp3 music
   Every mp3 the game plays is listed in TRACKS and played through here.
   (The generated chiptune / EDM / dubstep songs stay in script.js.)
   Tracks loop and follow the MUSIC volume in Settings (SET.music, 0-10).

   Each song lives in its own "song-....js" file next to index.html, holding the
   mp3 as Base64 text (so it works on sites that only accept code, like OneCompiler).
   A song file is only loaded the first time that song plays, then kept in memory.

   Use:  playTrack('corrupted')   start (or keep playing) a track
         stopTrack()              pause whatever mp3 is playing
   ========================================================================== */

/* file: the song file that sets SONGS[<id>] to the Base64 mp3.
   lufs: the song's measured loudness (integrated LUFS, whole file). Every song is played at LUFS_TARGET:
   it is turned up or down by (LUFS_TARGET - lufs) dB, so all mp3s sound equally loud.
   EVERY NEW SONG gets measured and its lufs added here (a song without one plays unchanged). */
const LUFS_TARGET = -11;   // raised from -17 in two steps (+6 dB, the user asked for louder music twice). Headroom: the game's output gain is .5 (-6 dB), so the most-boosted song (Agrobacter, peak -2.64 dB, +8.1 dB) peaks at about -0.5 dB at full music volume. This is the ceiling: going higher would clip Agrobacter.
const TRACKS = {
  corrupted: { file: 'song-agrobacter.js', title: 'Agrobacter (Corrupted Mix)', artist: 'Just Shapes & Beats', lufs: -19.13 },   // peak -2.64 dB
  racer: { file: 'song-racer.js', title: 'RALLY-X A GO GO', artist: 'Hiroyuki Kawada & Nobuyuki Ohnogi', lufs: -12.49 },   // peak -0.11 dB
  tanga: { file: 'song-tanga.js', title: 'TILA EN STEREO', artist: 'Rainbowdragoneyes', lufs: -7.66 },   // peak 0 dB
  neutlin: { file: 'song-neutlin.js', title: 'Come and Find Me (B Mix)', artist: 'Eric Skiff', lufs: -16.84 },   // peak -3.25 dB.   // Neutlin's battle song (CC BY 3.0): 111 BPM, first beat .0635 s; plays 0-4 s once (introBeats 7.2825), then loops 4.0 s to 99.1 s (loopBeats 176 = 44 bars)
  pancy: { file: 'song-pancy.js', title: 'Drifting Deeper', artist: 'Zef (feat. Stemage)', lufs: -16.9 },   // peak -5.65 dB.   // Pancy's battle song: 120 BPM, first beat .087 s; plays 0-16 s once (introBeats 32), then loops 16.1 s to 112.1 s (loopBeats 192 = 48 bars)
  darius: { file: 'song-darius.js', title: 'Overture: Codex Hyeme (The Book of Winter)', artist: 'Frostbyte', lufs: -7.7 },   // Darius & Kipto's battle song: 131 BPM, beat 0 at .035 s; plays 0-22.01 s once (introBeats 48 = 12 bars), then loops 22.01 s to the end of the song, 106.29 s (loopBeats 184 = 46 bars).
  turret: { file: 'song-turret.js', title: '1985', artist: 'Sabrepulse', lufs: -4.7 },   // Tourette Turret's battle song: 132 BPM. The file is the user's own cut (music/1985.mp3, starts after the 'hey'): beat 0 (breakdown) .016 s, the breakdown plays once (introBeats 32 = 8 bars), then loops the drop 14.56 s to 72.74 s, the end of the file (loopBeats 128 = 32 bars). Peak 0 dB.
  pretender: { file: 'song-pretender.js', title: 'Electric Children Sucks', artist: 'Electric Children', lufs: -4.09 },   // The Pretender's battle song: 133.05 BPM, 48 bars (the user's re-uploaded cut). Beat 0 = its first hit at .02 s; loops .02 s -> 86.60 s = beat 192 (introBeats 0, loopBeats 192); the file's last .35 s are silent export padding. Peak 0 dB.
  training: { file: 'song-training.js', title: 'Training Stage', artist: 'Electric Children', lufs: -9.3 },   // the Training Dummy's battle song (Star Village tutorial): 128 BPM, beat 0 at .15 s; plays 0:00-0:45 once (introBeats 96), then loops 0:45-2:30 (loopBeats 224). True peak +1.8 dBFS in the file: turned down 1.7 dB here.
  tricepod: { file: 'song-tricepod.js', title: 'Space Battle', artist: 'F-777', lufs: -9.1 },   // peak +.2 dB (true peak). Tricepod's battle song (Triangle Village mini boss 1). 200 BPM, beat 0 at .0556 s; the whole song loops (introBeats 0, loopBeats 384 = 96 bars)
  tupperscare: { file: 'song-tupperscare.js', title: 'A Rose in a Field (C418 Remix)', artist: 'Big Giant Circles', lufs: -7.4 },   // peak 0 dB. Tupperscare's battle song (Triangle Village mini boss 2): 120 BPM, beat 0 at .8163 s; loops the user's 3:42-4:46 + 6:54-7:10 (introBeats 0, loopBeats 160 = 40 bars)
  beaniebae: { file: 'song-beaniebae.js', title: 'Horinesian Sundance', artist: 'Hiroyuki Kawada', lufs: -10.3 },   // peak -.02 dB. Beanie Bae's battle song (Triangle Village mini boss 3, user's pick 2026-12-12): 96.5 BPM (a 3-3-2 groove), beat 0 at .3156 s; the whole song is exactly 200 beats (50 bars) from its first sound (.0239 s) to where it cuts off (124.374 s) ; its first bar (0-2.51 s) plays once as the intro, then 2.51 s -> 124.374 s loops (introBeats 3.53087, loopBeats 196)
  wonderwhale: { file: 'song-wonderwhale.js', title: 'Move Your Body', artist: 'Sabrepulse', lufs: -9.3 },   // true peak +.6 dB. Wonder Whale's battle song (Triangle Village mini boss 4, user's upload 2026-12-21): 120 BPM, beat 0 = the first kick at .0201 s; the whole song is exactly 224 beats (56 bars, to 112.02 s) and loops (introBeats 0, loopBeats 224)
  smiley: { file: 'song-smiley.js', title: 'Monster Bash', artist: 'Devilredd', lufs: -7.7 },   // peak +.02 dB. The Smileys' battle song (user's upload 2026-12-16; from the fangame TS!UNDERSWAP, credited in the README): 120 BPM (a 3-3-2 groove), beat 0 = first sound at .0215 s; the whole song is 128 beats (32 bars) to 64.02 s, then .64 s of silence that the loop skips (introBeats 0, loopBeats 128)
  slug: { file: 'song-slug.js', title: 'Splash Woman', artist: 'Mega Ran', lufs: -12.17 },   // peak 0 dB.   // $lug Thug's battle song (instrumental; 107 BPM, 112 beats loop)   // Tanga's battle song (160 BPM; 32-beat intro plays once, then 128 beats loop)   // Racer's battle song (144 BPM)
};

window.SONGS = window.SONGS || {};   // filled in by the song files: SONGS[id] = Base64 mp3
const MP3 = { id: null, audio: null, cache: {}, loading: {}, want: null, out: {}, el: {} };
/* volume multiplier that brings track id to LUFS_TARGET */
const trackGain = id => { const t = TRACKS[id]; return t && typeof t.lufs == 'number' ? Math.pow(10, (LUFS_TARGET - t.lufs) / 20) : 1; };
/* the track's own gain node, feeding the game's music volume (mG = SET.music); battle songs and the hub song both play through it */
function trackOut(id) {
  if (!MP3.out[id]) { const g = AC.createGain(); g.gain.value = trackGain(id); g.connect(mG); MP3.out[id] = g; }
  return MP3.out[id];
}

/* load a song file once; calls done() when its data is ready */
function loadSong(id, done) {
  if (SONGS[id]) { done(); return; }
  if (MP3.loading[id]) return;   // already on its way
  MP3.loading[id] = 1;
  const s = document.createElement('script');
  s.src = TRACKS[id].file;
  s.onload = () => { MP3.loading[id] = 0; if (SONGS[id]) done(); };
  s.onerror = () => { MP3.loading[id] = 0; console.warn('Song file missing: ' + TRACKS[id].file); };
  document.head.appendChild(s);
}

/* Base64 text -> a playable blob: URL (made once per track) */
function songUrl(id) {
  const bin = atob(SONGS[id]), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  SONGS[id] = null;   // the text isn't needed once the mp3 is rebuilt
  return URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
}

function playTrack(id) {
  if (!TRACKS[id]) return;
  MP3.want = id;
  if (!MP3.cache[id]) {   // first time: load the song file, then start if it's still wanted
    loadSong(id, () => {
      if (!MP3.cache[id]) { const a = new Audio(songUrl(id)); a.loop = true; MP3.cache[id] = a; }
      if (MP3.want == id) playTrack(id);
    });
    return;
  }
  if (MP3.id != id) {
    if (MP3.audio && !MP3.audio.paused) MP3.audio.pause();
    MP3.id = id;
    MP3.audio = MP3.cache[id];
  }
  /* through the game's audio (so a quiet song can be turned UP): element -> track gain -> music volume */
  if (!MP3.el[id] && AC && mG) { try { AC.createMediaElementSource(MP3.audio).connect(trackOut(id)); MP3.el[id] = 1; } catch (e) { MP3.el[id] = -1; } }
  MP3.audio.volume = MP3.el[id] == 1 ? 1 : Math.max(0, Math.min(1, SET.music / 10 * trackGain(id)));   // no Web Audio: plain volume (can only turn down)
  if (MP3.audio.paused) MP3.audio.play().catch(() => {});
}

function stopTrack() {
  MP3.want = null;
  if (MP3.audio && !MP3.audio.paused) MP3.audio.pause();
  MP3.id = null;
  MP3.audio = null;
}

const trackPlaying = id => MP3.id == id && !!MP3.audio && !MP3.audio.paused;

/* ---------- battle songs ----------
   Boss battles with an mp3 (BOSSES[i].mp3 = a TRACKS id) play it through the game's own audio
   (script.js startMusic), so the beat clock and the song stay locked together and loop seamlessly.
   trackBuffer(id, done) loads the song file and decodes it once; done(buffer) gets the AudioBuffer. */
const BUF = { ready: {}, wait: {} };
function trackBuffer(id, done) {
  if (BUF.ready[id]) { if (done) done(BUF.ready[id]); return; }
  const list = BUF.wait[id];
  if (list) { if (done) list.push(done); return; }   // already loading / decoding
  BUF.wait[id] = done ? [done] : [];
  loadSong(id, () => {
    if (!AC) initAudio();
    const bin = atob(SONGS[id]), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    SONGS[id] = null;   // the text isn't needed once the bytes are made
    AC.decodeAudioData(bytes.buffer).then(b => {
      BUF.ready[id] = b;
      const w = BUF.wait[id]; BUF.wait[id] = null;
      w.forEach(f => f(b));
    }, () => { BUF.wait[id] = null; console.warn('Could not decode song: ' + id); });
  });
}
