// Downloads candidate photos and recordings from Wikimedia Commons, then builds assets/ and assets/manifest.js
// from the ones picked. Needs network access to commons.wikimedia.org and upload.wikimedia.org, and ffmpeg.
//   node tools/fetch_assets.mjs candidates          -> candidates/<id>/p1.jpg ... s1.ogg ... index.json
//   (look at the pictures, listen to lengths, write candidates/picks.json: {"elephant":{"photos":[1,3],"sound":2,"voice":1}, ...})
//   node tools/fetch_assets.mjs build               -> assets/photos, assets/sounds, assets/manifest.js
// Only CC0, public domain, CC BY and CC BY-SA files are kept; every file's author, licence and page go into the manifest.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const CAND = path.join(ROOT, 'candidates');
const UA = 'toddler-photo-game-builder/1.0 (one-off asset download)';
const API = 'https://commons.wikimedia.org/w/api.php';
// photo: search words; sound: search words for a recording of the animal; word: the spoken English word
const WANT = {
  elephant: { photo: ['African elephant', 'elephant calf'], sound: ['elephant trumpet', 'elephant'] },
  giraffe: { photo: ['giraffe portrait', 'giraffe'], sound: [] },
  dog: { photo: ['golden retriever', 'puppy dog portrait'], sound: ['dog bark', 'barking'] },
  cat: { photo: ['domestic cat portrait', 'kitten'], sound: ['cat meow', 'meow'] },
  cow: { photo: ['cow portrait', 'cow pasture'], sound: ['cow moo', 'mooing'] },
  pig: { photo: ['domestic pig', 'piglet'], sound: ['pig grunt', 'pig oink'] },
  duck: { photo: ['mallard duck', 'duckling'], sound: ['duck quack', 'mallard call'] },
  sheep: { photo: ['sheep portrait', 'lamb'], sound: ['sheep bleat', 'sheep baa'] },
  horse: { photo: ['horse portrait', 'horse pasture'], sound: ['horse neigh', 'horse whinny'] },
  lion: { photo: ['male lion portrait', 'lion'], sound: ['lion roar'] },
  monkey: { photo: ['macaque portrait', 'chimpanzee portrait'], sound: ['monkey call', 'chimpanzee'] },
  rooster: { photo: ['rooster', 'cockerel'], sound: ['rooster crow', 'cock crowing'] },
  noodles: { photo: ['bowl of noodles', 'spaghetti plate'] }, pizza: { photo: ['pizza margherita', 'pizza'] },
  milk: { photo: ['glass of milk'] }, cookie: { photo: ['chocolate chip cookie'] }, icecream: { photo: ['ice cream cone'], word: 'ice cream' },
  apple: { photo: ['red apple'] }, banana: { photo: ['banana fruit', 'bananas'] }, strawberry: { photo: ['strawberry fruit', 'strawberries'] },
};
const OKLIC = /^(cc0|cc[- ]zero|public domain|pd\b|cc[- ]by([- ]sa)?[- ]\d)/i;
const strip = s => String(s || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim().slice(0, 120);
const sleep = ms => new Promise(r => setTimeout(r, ms));
// Wikimedia throttles shared addresses hard (HTTP 429), so every request waits its turn and retries with the server's retry-after.
let last = 0;
async function get(url) {
  for (let t = 0; t < 80; t++) {
    const wait = last + 400 - Date.now(); if (wait > 0) await sleep(wait); last = Date.now();
    try { const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) }); if (r.ok) return r;
      if (r.status !== 429 && r.status < 500) return null; if (Number(r.headers.get('retry-after')) > 120) return null;
      await sleep(Math.min(90, Number(r.headers.get('retry-after')) || 3) * 1000 + 200); last = 0; } catch (e) { await sleep(4000); }
  }
  return null;
}
async function api(params) {
  const u = API + '?' + new URLSearchParams({ format: 'json', formatversion: '2', ...params });
  for (let t = 0; t < 6; t++) { const r = await get(u); if (!r) throw new Error('API failed ' + u); const j = await r.json(); if (!j.error) return j; console.warn('  api error', JSON.stringify(j.error).slice(0, 200)); await sleep(20000); }
  throw new Error('API error ' + u);
}
const SFILE = path.join(CAND, 'search.json'); let SC = null;
async function search(q, kind, limit) {
  if (!SC) SC = fs.existsSync(SFILE) ? JSON.parse(fs.readFileSync(SFILE, 'utf8')) : {};
  const key = q + '|' + kind; if (!SC[key]) { SC[key] = await search0(q, kind, limit); fs.writeFileSync(SFILE, JSON.stringify(SC)); console.log('  searched', key, SC[key].length); }
  return SC[key];
}
async function search0(q, kind, limit) {
  const j = await api({ action: 'query', generator: 'search', gsrnamespace: '6', gsrlimit: String(limit), gsrsearch: q + ' filetype:' + kind,
    prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '1280' });
  const pages = (j.query && j.query.pages) || []; pages.sort((a, b) => (a.index || 0) - (b.index || 0));
  return pages.map(info)
    .filter(f => f.url && OKLIC.test(f.license));
}
async function download(url, file) {
  // thumbnails are now served from thumb.wikimedia.org; upload.wikimedia.org serves the same path and is the host the build environment allows
  url = url.replace('https://thumb.wikimedia.org/', 'https://upload.wikimedia.org/').replace(/\?utm_.*$/, '');
  const r = await get(url); if (r) { fs.writeFileSync(file, Buffer.from(await r.arrayBuffer())); return true; }
  console.warn('  could not download', url); return false;
}
const info = p => { const i = (p.imageinfo || [])[0] || {}, m = i.extmetadata || {}; return {
  title: p.title, mime: i.mime, width: i.width, height: i.height, size: i.size, url: i.url, thumb: i.thumburl || i.url, page: i.descriptionurl,
  license: strip(m.LicenseShortName && m.LicenseShortName.value), author: strip(m.Artist && m.Artist.value) || 'unknown' }; };
// Original files are rate limited much harder than derived ones, so recordings come from the MP3 transcode that Commons keeps for each one.
async function downloadAudio(url, dir, stem) {
  const u = url.replace(/\?utm_.*$/, ''), base = u.split('/').pop();
  const tx = /\.mp3$/i.test(base) ? 'ogg' : 'mp3'; // an MP3 original has an Ogg transcode instead
  if (await download(u.replace('/commons/', '/commons/transcoded/') + '/' + base + '.' + tx, path.join(dir, stem + '.' + tx))) return stem + '.' + tx;
  const ext = (u.match(/\.(\w+)$/) || [, 'ogg'])[1].toLowerCase(); return (await download(u, path.join(dir, stem + '.' + ext))) ? stem + '.' + ext : null;
}
async function candidates() {
  // The API allows only a few calls a minute from a shared address, so: one call for all spoken words, then few, larger searches per thing.
  fs.mkdirSync(CAND, { recursive: true }); const vfile = path.join(CAND, 'voices.json'); let voices;
  if (fs.existsSync(vfile)) voices = JSON.parse(fs.readFileSync(vfile, 'utf8')); else {
    const titles = []; for (const [id, w] of Object.entries(WANT)) { const word = w.word || id; for (const v of new Set([word, word.replace(/s$/, '')])) titles.push('File:En-us-' + v + '.ogg', 'File:En-us-' + v + '.oga', 'File:LL-Q1860 (eng)-Wodencafe-' + v + '.wav'); }
    const pages = []; for (let k = 0; k < titles.length; k += 45) { const j = await api({ action: 'query', titles: titles.slice(k, k + 45).join('|'), prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata' }); if (!j.query) throw new Error(JSON.stringify(j).slice(0, 300)); pages.push(...(j.query.pages || [])); }
    voices = pages.filter(p => !p.missing && p.imageinfo).map(info).filter(f => f.url && OKLIC.test(f.license)); fs.writeFileSync(vfile, JSON.stringify(voices, null, 1));
  }
  for (const [id, w] of Object.entries(WANT)) {
    const dir = path.join(CAND, id); if (fs.existsSync(path.join(dir, 'index.json'))) continue; fs.mkdirSync(dir, { recursive: true }); const idx = { photos: [], sounds: [], voices: [] }; const seen = new Set();
    const tiers = [[w.photo[0], ' incategory:"Quality images"'], [w.photo[1] || w.photo[0], ' incategory:"Quality images"'], [w.photo[0], '']];
    for (const [q, tier] of tiers) {
      if (idx.photos.length >= 5) break;
      for (const f of await search(q + tier, 'bitmap', 40)) {
        if (idx.photos.length >= 6 || seen.has(f.title) || !/jpe?g/.test(f.mime || '') || f.width < 1000 || f.width < f.height * 0.9) continue; seen.add(f.title);
        const n = idx.photos.length + 1; if (await download(f.thumb, path.join(dir, 'p' + n + '.jpg'))) idx.photos.push({ n, ...f });
      }
    }
    for (const q of w.sound || []) { if (idx.sounds.length >= 3) break;
      for (const f of await search(q, 'audio', 30)) {
        if (idx.sounds.length >= 5 || seen.has(f.title) || f.size > 6e6) continue; seen.add(f.title);
        const n = idx.sounds.length + 1, file = await downloadAudio(f.url, dir, 's' + n); if (file) idx.sounds.push({ n, file, ...f });
      }
    }
    const word = (w.word || id).toLowerCase();
    for (const f of voices.filter(v => { const t = v.title.toLowerCase().replace(/\.\w+$/, ''); return t.endsWith('-' + word) || t.endsWith('-' + word.replace(/s$/, '')); })) {
      const n = idx.voices.length + 1, file = await downloadAudio(f.url, dir, 'v' + n); if (file) idx.voices.push({ n, file, ...f });
    }
    fs.writeFileSync(path.join(dir, 'index.json'), JSON.stringify(idx, null, 1));
    console.log(id, 'photos', idx.photos.length, 'sounds', idx.sounds.length, 'voices', idx.voices.length);
  }
}
// node tools/fetch_assets.mjs extra <id> <photo|sound> "<search words>"  -> adds up to 6 more candidates to that thing
async function extra(id, kind, q) {
  const dir = path.join(CAND, id), ifile = path.join(dir, 'index.json'), idx = JSON.parse(fs.readFileSync(ifile, 'utf8'));
  const seen = new Set([...idx.photos, ...idx.sounds].map(f => f.title)); let added = 0;
  for (const f of await search(q, kind === 'photo' ? 'bitmap' : 'audio', 40)) {
    if (added >= 6 || seen.has(f.title)) continue;
    if (kind === 'photo') { if (!/jpe?g/.test(f.mime || '') || f.width < 1000 || f.width < f.height * 0.9) continue;
      const n = Math.max(0, ...idx.photos.map(p => p.n)) + 1; if (await download(f.thumb, path.join(dir, 'p' + n + '.jpg'))) { idx.photos.push({ n, ...f }); added++; } }
    else { if (f.size > 6e6) continue; const n = Math.max(0, ...idx.sounds.map(p => p.n)) + 1, file = await downloadAudio(f.url, dir, 's' + n); if (file) { idx.sounds.push({ n, file, ...f }); added++; } }
    fs.writeFileSync(ifile, JSON.stringify(idx, null, 1));
  }
  console.log(id, kind, 'added', added);
}
const ff = args => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args]);
const credit = f => ({ title: f.title.replace(/^File:/, ''), author: f.author, license: f.license, url: f.page });
function build() {
  const picks = JSON.parse(fs.readFileSync(path.join(CAND, 'picks.json'), 'utf8')); const items = [];
  fs.mkdirSync(path.join(ROOT, 'assets/photos'), { recursive: true }); fs.mkdirSync(path.join(ROOT, 'assets/sounds'), { recursive: true });
  for (const [id, pk] of Object.entries(picks)) {
    const dir = path.join(CAND, id), idx = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8')); const it = { id, photos: [] };
    (pk.photos || []).forEach((n, k) => { const f = idx.photos.find(p => p.n === n); if (!f) return; const out = 'assets/photos/' + id + (k + 1) + '.jpg';
      // 4:3 card, 1024x768; pk.crop may hold an ffmpeg crop expression per photo number when the centre crop cuts the subject
      const crop = pk.crop && pk.crop[n] ? pk.crop[n] + ',' : '';
      ff(['-i', path.join(dir, 'p' + n + '.jpg'), '-vf', crop + 'scale=1024:768:force_original_aspect_ratio=increase,crop=1024:768', '-q:v', '4', path.join(ROOT, out)]); it.photos.push({ src: out, credit: credit(f) }); });
    const snd = (list, n, out, max, trim) => { const f = list.find(s => s.n === n); if (!f) return null;
      const t = trim || {}; ff([...(t.start ? ['-ss', String(t.start)] : []), '-i', path.join(dir, f.file), '-t', String(t.dur || max), '-ac', '1', '-ar', '44100', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:d=0.02', '-b:a', '96k', path.join(ROOT, out)]); return { src: out, credit: credit(f) }; };
    if (pk.sound) it.sound = snd(idx.sounds, pk.sound, 'assets/sounds/' + id + '.mp3', 4, pk.trim);
    if (pk.voice) it.voice = snd(idx.voices, pk.voice, 'assets/sounds/word_' + id + '.mp3', 3);
    if (it.photos.length) items.push(it);
  }
  fs.writeFileSync(path.join(ROOT, 'assets/manifest.js'), 'window.MANIFEST=' + JSON.stringify({ items }) + ';\n');
  console.log('built', items.length, 'items');
}
const cmd = process.argv[2];
if (cmd === 'candidates') await candidates(); else if (cmd === 'extra') await extra(process.argv[3], process.argv[4], process.argv[5]); else if (cmd === 'build') build(); else console.log('usage: node tools/fetch_assets.mjs candidates|build');
