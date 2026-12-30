# Naomi's Playroom, photo version

Calm, tap-only games for a two year old, built from real photographs and real recordings.

- `index.html`, `app.js`: the whole app (plain DOM, no libraries, no build step).
- `assets/manifest.js`: lists each thing's photos, animal recording and spoken word, with author, licence and source page.
  It is empty until the downloads are done; the app shows a short note instead of games while it is empty.
- `sfx/`: five small button sounds (SFX Kit by Wyzowl, CC0).
- `tools/fetch_assets.mjs`: downloads candidates from Wikimedia Commons and builds `assets/`. It was run on 2026-12-20;
  the choices are in `candidates/picks.json` and each thing's candidate list (title, author, licence) in `candidates/<id>/index.json`.
  The candidate image and audio files themselves were not kept. To change something:
  1. `NODE_USE_ENV_PROXY=1 node tools/fetch_assets.mjs candidates` (skips things that already have an index.json), or
     `... extra <id> photo|sound "<search words>"` to add candidates to one thing.
  2. Look at every candidate photo and check each recording, then edit `candidates/picks.json`.
  3. `node tools/fetch_assets.mjs build`
  4. Test (`python3 -m http.server`, then open index.html; `__state()` and `__go('find')` help in a headless browser).
  5. Update the artifact "Naomi's Playroom" with the changed files.
  Wikimedia allows only one or two API calls a minute from the cloud build address and limits original files harder than
  thumbnails and audio transcodes; the script waits and retries, so a full run takes about two hours.
- Not done: lion, giraffe and monkey have no animal recording (no suitable free one found). Recordings were chosen from
  titles, lengths and waveforms; nobody has listened to them yet.

Games: pop the bubbles, animal parade, feed the animal, wipe to see, matching pairs, look and listen (animals, foods),
peekaboo, find it, who says that, finger painting. Every tap gets an answer at once; no game makes her wait for speech.

Offline: `node tools/make_offline.mjs` (run after any change) writes `sw.js`, which saves all files on the device when the
folder is served from a normal https website and added to the Home Screen, and `dist/naomi-playroom.html`, one 11 MB file
with every photo and sound inside. Both were tested in headless Chrome with the network off, not on an iPad. The Claude
artifact itself cannot work offline.
Changes of 2026-12-20 for a loud plane and a child who touches with her whole hand:
- Every game works with no sound. "Find it" and "who says that" show a small round picture of the one to find.
- Everything answers when a finger lands (pointerdown through `tap()`), never on "click", so several fingers or a palm work.
- Bubbles come in many kinds (plain colours, photos, tiny fast ones, a cluster that splits, a balloon, a heart, a gold star that pops all).
- The single card game floats, flips on each tap, and flies away after three taps.
- Finger painting has a sticker strip on the right: tap a sticker, then tap the paper.
- The device's built-in voice is no longer used (Oliver found it robotic). Only recordings speak; sentences are left out.
- New game "pop-up hills": things peek over six hills, a tap makes one jump out. The curtain peekaboo stays as it was.
- Matching pairs allows any number of open cards; each turns back after 3 seconds unless its twin is open.
- New game "fireworks" took the home tile of "feed the animal" (Oliver did not get that one); `feed()` is still in app.js.
- Mandarin: `tools/fetch_mandarin.mjs` adds `zh` to each thing in `assets/manifest.js` (a Lingua Libre recording from Wikimedia
  Commons when one exists, otherwise nothing). Every second tap on a thing says it in Mandarin.
- Bilingual (2026-12-30): every tap on a thing says the word in English and in Mandarin, one after the other; which one comes first
  swaps on each tap. A word strip at the bottom shows the English word, the Chinese characters and the pinyin (table `ZH` in app.js),
  with the language being spoken in dark. 17 of 20 things have a Mandarin recording. Monkey (`Zh-hóuzi.ogg`) and rooster
  (the recording says 鸡, "chicken") were added by hand to `candidates/zh/`. Giraffe, duck and pizza have no free Mandarin
  recording on Commons; they are spoken in English only but still show characters and pinyin.
- Site: https://hiimoliverwang.github.io/Kid-games/ (GitHub Pages from this branch). After any change run `node tools/make_offline.mjs`
  and push; a device that opens the Home Screen icon with a connection saves the new version.

Design rules that came from the research and from Oliver: real photos, real sounds, slow warm speech with pauses,
repetition, no failure states, tap only (painting may slide), almost no effects.
