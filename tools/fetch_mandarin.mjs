// Finds a recorded Mandarin word for each thing on Wikimedia Commons (mostly Lingua Libre recordings) and adds it to
// assets/manifest.js as item.zh = { src, text, credit }.
//   NODE_USE_ENV_PROXY=1 node tools/fetch_mandarin.mjs candidates   -> candidates/zh/<id>_<n>.mp3 and candidates/zh/index.json
//   node tools/fetch_mandarin.mjs build                              -> assets/sounds/zh_<id>.mp3 and the manifest entries
// build takes the first candidate of each thing unless candidates/zh/picks.json says otherwise ({"dog": 2, "pizza": 0}; 0 = none).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const DIR = path.join(ROOT, 'candidates/zh');
const UA = 'toddler-photo-game-builder/1.0 (one-off asset download)'; const API = 'https://commons.wikimedia.org/w/api.php';
export const WORDS = {
  elephant: ['大象'], giraffe: ['长颈鹿', '長頸鹿'], dog: ['狗', '小狗'], cat: ['猫', '貓', '小猫'], cow: ['牛', '奶牛'], pig: ['猪', '豬'],
  duck: ['鸭子', '鴨子', '鸭'], sheep: ['羊', '绵羊'], horse: ['马', '馬'], lion: ['狮子', '獅子'], monkey: ['猴子'], rooster: ['公鸡', '公雞'],
  noodles: ['面条', '麵條', '面'], pizza: ['披萨', '比萨', '披薩'], milk: ['牛奶'], cookie: ['饼干', '餅乾'], icecream: ['冰淇淋', '冰激凌'],
  apple: ['苹果', '蘋果'], banana: ['香蕉'], strawberry: ['草莓'],
};
const OKLIC = /^(cc0|cc[- ]zero|public domain|pd\b|cc[- ]by([- ]sa)?[- ]\d)/i;
const strip = s => String(s || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim().slice(0, 120);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let last = 0;
async function get(url) { // Commons answers 429 to shared addresses after a call or two a minute, so wait and retry
  for (let t = 0; t < 40; t++) {
    const wait = last + 400 - Date.now(); if (wait > 0) await sleep(wait); last = Date.now();
    try { const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) }); if (r.ok) return r;
      if (r.status !== 429 && r.status < 500) return null; await sleep(Math.min(90, Number(r.headers.get('retry-after')) || 3) * 1000 + 200); } catch (e) { await sleep(4000); }
  }
  return null;
}
async function candidates() {
  fs.mkdirSync(DIR, { recursive: true }); const ifile = path.join(DIR, 'index.json'); const idx = fs.existsSync(ifile) ? JSON.parse(fs.readFileSync(ifile, 'utf8')) : {};
  for (const [id, words] of Object.entries(WORDS)) {
    if (idx[id]) continue; const found = [];
    for (const w of words) {
      if (found.length >= 3) break;
      const u = API + '?' + new URLSearchParams({ format: 'json', formatversion: '2', action: 'query', generator: 'search', gsrnamespace: '6', gsrlimit: '20',
        gsrsearch: 'intitle:"' + w + '" intitle:cmn filetype:audio', prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata' });
      let j = null; for (let t = 0; t < 5 && !j; t++) { const r = await get(u); if (!r) break; const x = await r.json(); if (x.error) { await sleep(20000); continue; } j = x; }
      const pages = ((j && j.query && j.query.pages) || []).sort((a, b) => (a.index || 0) - (b.index || 0));
      for (const p of pages) {
        const i = (p.imageinfo || [])[0] || {}, m = i.extmetadata || {}; const title = p.title.replace(/^File:/, '');
        // Lingua Libre names files "LL-Q9192 (cmn)-<speaker>-<word>.wav"; keep only an exact word, never a longer phrase
        if (!new RegExp('\\(cmn\\)-.*-' + w + '\\.\\w+$').test(title)) continue;
        const license = strip(m.LicenseShortName && m.LicenseShortName.value); if (!OKLIC.test(license) || found.length >= 3) continue;
        const n = found.length + 1, src = i.url.replace(/\?.*$/, ''), base = src.split('/').pop(), file = id + '_' + n + '.mp3';
        const r = await get(src.replace('/commons/', '/commons/transcoded/') + '/' + base + '.mp3'); if (!r) continue;
        fs.writeFileSync(path.join(DIR, file), Buffer.from(await r.arrayBuffer()));
        found.push({ n, file, text: w, title, author: strip(m.Artist && m.Artist.value) || 'unknown', license, url: i.descriptionurl });
      }
    }
    idx[id] = found; fs.writeFileSync(ifile, JSON.stringify(idx, null, 1)); console.log(id, found.map(f => f.title).join(' | ') || 'NONE');
  }
}
function build() {
  const idx = JSON.parse(fs.readFileSync(path.join(DIR, 'index.json'), 'utf8')); const pfile = path.join(DIR, 'picks.json'); const picks = fs.existsSync(pfile) ? JSON.parse(fs.readFileSync(pfile, 'utf8')) : {};
  const mfile = path.join(ROOT, 'assets/manifest.js'); const M = JSON.parse(fs.readFileSync(mfile, 'utf8').replace(/^window\.MANIFEST=/, '').replace(/;\s*$/, ''));
  let n = 0;
  for (const it of M.items) {
    delete it.zh; const want = picks[it.id] === undefined ? 1 : picks[it.id]; const f = (idx[it.id] || []).find(c => c.n === want);
    if (!f) continue; // no recording: the thing is said in English only (the built-in voice sounded robotic)
    const out = 'assets/sounds/zh_' + it.id + '.mp3';
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(DIR, f.file), '-t', '3', '-ac', '1', '-ar', '44100',
      '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:d=0.02', '-b:a', '96k', path.join(ROOT, out)]);
    it.zh = { src: out, text: f.text, credit: { title: f.title, author: f.author, license: f.license, url: f.url } }; n++;
  }
  fs.writeFileSync(mfile, 'window.MANIFEST=' + JSON.stringify(M) + ';\n'); console.log('Mandarin recordings:', n, 'of', M.items.length);
}
const cmd = process.argv[2]; if (cmd === 'candidates') await candidates(); else if (cmd === 'build') build(); else console.log('usage: node tools/fetch_mandarin.mjs candidates|build');
