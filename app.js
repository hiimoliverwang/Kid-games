'use strict';
// Naomi's Playroom, photo version. Real photographs and recordings come from assets/manifest.js;
// this file holds the games. Tap only (finger painting and wipe-to-see also follow a sliding finger, but taps are enough).
(() => {
  // ---------- catalogue: what each thing is called and how to talk about it ----------
  const CATALOG = {
    elephant: { type: 'animal', a: 'an' }, giraffe: { type: 'animal' }, dog: { type: 'animal' }, cat: { type: 'animal' },
    cow: { type: 'animal' }, pig: { type: 'animal' }, duck: { type: 'animal' }, sheep: { type: 'animal' },
    horse: { type: 'animal' }, lion: { type: 'animal' }, monkey: { type: 'animal' }, rooster: { type: 'animal' },
    noodles: { type: 'food', a: '', plural: true }, pizza: { type: 'food', a: '' }, milk: { type: 'food', a: '' },
    cookie: { type: 'food' }, icecream: { type: 'food', name: 'ice cream', a: '' }, apple: { type: 'food', a: 'an' },
    banana: { type: 'food' }, strawberry: { type: 'food' },
  };
  // The Mandarin word and its pinyin for every thing. The caption shows them even when no recording of the word was found.
  const ZH = {
    elephant: ['大象', 'dà xiàng'], giraffe: ['长颈鹿', 'cháng jǐng lù'], dog: ['狗', 'gǒu'], cat: ['猫', 'māo'], cow: ['牛', 'niú'], pig: ['猪', 'zhū'],
    duck: ['鸭子', 'yā zi'], sheep: ['羊', 'yáng'], horse: ['马', 'mǎ'], lion: ['狮子', 'shī zi'], monkey: ['猴子', 'hóu zi'], rooster: ['鸡', 'jī'],
    noodles: ['面条', 'miàn tiáo'], pizza: ['披萨', 'pī sà'], milk: ['牛奶', 'niú nǎi'], cookie: ['饼干', 'bǐng gān'], icecream: ['冰淇淋', 'bīng qí lín'],
    apple: ['苹果', 'píng guǒ'], banana: ['香蕉', 'xiāng jiāo'], strawberry: ['草莓', 'cǎo méi'],
  };
  const ORDER = Object.keys(CATALOG);
  const M = window.MANIFEST || { items: [] };
  const ITEMS = [];
  for (const id of ORDER) {
    const m = (M.items || []).find(x => x.id === id);
    if (!m || !m.photos || !m.photos.length) continue;
    const c = CATALOG[id];
    ITEMS.push({ id, type: c.type, name: c.name || id, a: c.a === undefined ? 'a' : c.a, plural: !!c.plural, photos: m.photos, sound: m.sound || null, voice: m.voice || null, zh: m.zh || null, han: ZH[id][0], pin: ZH[id][1], lg: 0, p: Math.floor(Math.random() * m.photos.length) });
  }
  const ANIMALS = ITEMS.filter(i => i.type === 'animal'), FOODS = ITEMS.filter(i => i.type === 'food'), VOICED = ANIMALS.filter(i => i.sound);
  const byId = id => ITEMS.find(i => i.id === id);
  // In the single-file offline copy every photo and sound is inlined; INLINE maps its path to a data URI.
  const U = p => (window.INLINE && window.INLINE[p]) || p;

  // ---------- small helpers ----------
  const $ = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const the = it => 'the ' + it.name;
  const itsA = it => "It's " + (it.a ? it.a + ' ' : '') + it.name + '!';
  const thatsA = it => (it.plural ? 'Those are ' : "That's " + (it.a ? it.a + ' ' : '')) + it.name + '.';
  const whereIs = it => (it.plural ? 'Where are ' : 'Where is ') + the(it) + '?';
  const stage = document.getElementById('stage');
  const ICON = {
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="#3b3a36" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="#3b3a36" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="width:56%;height:56%"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>',
    ear: '<svg viewBox="0 0 24 24" fill="none" stroke="#3b3a36" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="#3b3a36" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    find: '<svg viewBox="0 0 24 24" fill="none" stroke="#3b3a36" stroke-width="2.6" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>',
    bubble: '<svg viewBox="0 0 24 24" fill="none" stroke="#3b3a36" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M8.500 10a4 4 0 013-3"/></svg>',
    walk: '<svg viewBox="0 0 24 24" fill="none" stroke="#3b3a36" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h13M13 7l5 5-5 5"/><path d="M4 7h3M4 17h3"/></svg>',
    feed: '<svg viewBox="0 0 24 24" fill="none" stroke="#3b3a36" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3v7a2.500 2.500 0 005 0V3M8.500 12.500V21M17 21V3c-2.500 2-3 6-2.500 10H17"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="#3b3a36" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></svg>',
    pair: '<svg viewBox="0 0 24 24" fill="none" stroke="#3b3a36" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="8" height="12" rx="2"/><rect x="13" y="6" width="8" height="12" rx="2"/></svg>',
    wipe: '<svg viewBox="0 0 24 24" fill="none" stroke="#3b3a36" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="width:55%;height:55%"><path d="M4 12a8 8 0 108-8H7"/><path d="M10 1L7 4l3 3"/></svg>',
  };

  // ---------- sound: recordings only, started from the end of a touch so iOS allows it ----------
  const Snd = (() => {
    let ac = null, master = null, unlocked = false, group = {};
    const raw = {}, bufs = {};
    function load(url) {
      if (!url || url in raw || bufs[url]) return; raw[url] = null; const src = U(url);
      try {
        if (/^data:/.test(src)) { const bin = atob(src.slice(src.indexOf(',') + 1)), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); raw[url] = a.buffer; decode(url); }
        else fetch(src).then(r => r.ok ? r.arrayBuffer() : null).then(a => { if (a) { raw[url] = a; decode(url); } }).catch(() => {});
      } catch (e) {}
    }
    function decode(url) { if (!ac || !raw[url]) return; const a = raw[url]; raw[url] = null; try { const pr = ac.decodeAudioData(a, b => { bufs[url] = b; }, () => {}); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {} }
    function init() {
      if (ac) return;
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = new AC();
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
      master = ac.createGain(); master.gain.value = 0.9; master.connect(comp); comp.connect(ac.destination);
      for (const u in raw) decode(u);
    }
    function unlock() {
      init(); if (!ac) return;
      if (ac.state !== 'running') { try { ac.resume(); } catch (e) {} }
      if (!unlocked) { try { const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0); } catch (e) {} if (ac.state === 'running') unlocked = true; }
    }
    // Plays a recording; returns its length in seconds, or 0 if it is not ready. Sounds in the same group cut each other off.
    function play(url, { vol = 0.8, rate = 1, g = null, max = 0 } = {}) {
      if (!ac || !bufs[url]) return 0;
      if (g && group[g]) { try { group[g].stop(); } catch (e) {} }
      const src = ac.createBufferSource(); src.buffer = bufs[url]; src.playbackRate.value = rate;
      const gn = ac.createGain(); gn.gain.value = vol; src.connect(gn); gn.connect(master);
      let dur = bufs[url].duration / rate;
      if (max && dur > max) { const t = ac.currentTime; gn.gain.setValueAtTime(vol, t + max - 0.4); gn.gain.linearRampToValueAtTime(0.0001, t + max); src.stop(t + max + 0.05); dur = max; }
      src.start(); if (g) group[g] = src;
      return dur;
    }
    function hush() { for (const g in group) { try { group[g].stop(); } catch (e) {} } group = {}; }
    return { load, unlock, play, hush, dur: u => bufs[u] ? bufs[u].duration : 0, get state() { return ac ? ac.state : 'none'; }, get loaded() { return Object.keys(bufs).length; } };
  })();
  const SFX = n => 'sfx/' + n + '.mp3';
  for (const n of ['ding', 'pluck', 'whoosh', 'tick', 'success', 'pop_s', 'pop_m', 'pop_l', 'pop_in']) Snd.load(SFX(n));
  for (const it of ITEMS) { if (it.sound) Snd.load(it.sound.src); if (it.voice) Snd.load(it.voice.src); if (it.zh && it.zh.src) Snd.load(it.zh.src); }

  // A silent looping <audio> element keeps iOS in playback mode, so the ring/silent switch does not mute the games.
  let silentEl = null, primed = false;
  function silentLoop() {
    try {
      if (!silentEl) {
        const n = 4000, b = new Uint8Array(44 + n), dv = new DataView(b.buffer), w = (o, t) => { for (let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
        w(0, 'RIFF'); dv.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, 8000, true); dv.setUint32(28, 8000, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true); w(36, 'data'); dv.setUint32(40, n, true); b.fill(128, 44);
        silentEl = document.createElement('audio'); silentEl.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); silentEl.loop = true; silentEl.setAttribute('playsinline', ''); silentEl.preload = 'auto';
      }
      if (silentEl.paused) { const pr = silentEl.play(); if (pr && pr.catch) pr.catch(() => {}); }
    } catch (e) {}
  }
  function wake() { silentLoop(); Snd.unlock(); if (!primed) { primed = true; Speech.prime(); } }
  for (const ev of ['touchend', 'pointerup', 'mouseup', 'click', 'keydown']) window.addEventListener(ev, wake, { capture: true, passive: true });
  document.addEventListener('gesturestart', e => e.preventDefault());
  for (const ev of ['gesturechange', 'dblclick']) document.addEventListener(ev, e => e.preventDefault());
  document.addEventListener('touchmove', e => { if (!(e.target.closest && e.target.closest('#credits'))) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', e => e.preventDefault());

  // ---------- spoken words ----------
  // The device's built-in voice is not used: it sounded robotic. Only recordings of people speak (the English word and, where
  // one was found, the Mandarin word). Lines that had no recording are skipped, and no game needs them.
  const Speech = { say: () => Promise.resolve(), stop() {}, prime() {} };

  // ---------- pacing: every scene gets a token; when the scene ends, its waiting steps stop ----------
  let gen = 0;
  const CANCEL = { cancel: true };
  const alive = tk => { if (tk !== gen) throw CANCEL; };
  const sleep = (ms, tk) => new Promise((res, rej) => setTimeout(() => tk === gen ? res() : rej(CANCEL), ms));
  const say = async (text, tk) => { alive(tk); await Speech.say(text); alive(tk); };
  const run = fn => fn().catch(e => { if (e !== CANCEL) { window.__errs = (window.__errs || 0) + 1; console.error(e); } });
  async function voiceOf(it, tk) { // the animal's own recording, waited for (capped so the pace stays calm)
    if (!it.sound) return;
    const d = Snd.play(it.sound.src, { g: 'animal', vol: 0.85, max: 4 });
    if (d) await sleep(Math.min(d, 4) * 1000 + 250, tk);
  }
  async function nameOf(it, tk, text) { // a recorded human voice saying the word if we have one, else the device voice
    if (!text) caption(it, 'en');
    if (it.voice && !text) { const d = Snd.play(it.voice.src, { g: 'word', vol: 1 }); if (d) { await sleep(d * 1000 + 200, tk); return; } }
    await say(text || cap(it.name) + '!', tk);
  }
  // The Mandarin word, from a recording. Returns seconds started, 0 if there is no recording or it is not ready.
  function zhNow(it) {
    return it.zh && it.zh.src ? Snd.play(it.zh.src, { g: 'word', vol: 1 }) : 0;
  }
  async function zhOf(it, tk) { if (!it.zh || !it.zh.src) return; await sleep(250, tk); caption(it, 'zh'); const d = zhNow(it); if (d) await sleep(d * 1000 + 200, tk); }
  // The word strip at the bottom of the screen: the thing's name in English, in Chinese characters and in pinyin.
  // The language being spoken right now is the dark one. It is for the grown-up next to her; no game needs it.
  let capEl = null, capT = 0;
  function caption(it, lang) {
    if (!capEl) { capEl = $('div', '', document.body); capEl.id = 'cap'; for (const k of ['en', 'han', 'pin']) $('span', k, capEl); }
    capEl.children[0].textContent = it.name; capEl.children[1].textContent = it.han; capEl.children[2].textContent = it.pin;
    capEl.lang = ''; capEl.children[1].lang = 'zh-Hans'; capEl.className = 'on ' + lang;
    clearTimeout(capT); capT = setTimeout(() => { capEl.className = lang; }, 3200);
  }
  function captionOff() { if (capEl) { clearTimeout(capT); capEl.className = ''; } }
  function photo(it, advance) { if (advance) it.p = (it.p + 1) % it.photos.length; return U(it.photos[it.p].src); }
  function card(it, cls, parent, advance) {
    const c = $('div', 'card enter ' + (cls || ''), parent); const im = $('img', '', c); im.alt = it.name; im.src = photo(it, advance); c.item = it;
    requestAnimationFrame(() => requestAnimationFrame(() => c.classList.remove('enter')));
    return c;
  }
  function pulse(el) { el.classList.add('pulse'); setTimeout(() => el.classList.remove('pulse'), 420); }
  // She touches with several fingers or her whole hand, and a browser sends no "click" for that. So everything answers when a
  // finger lands. Fingers that land on the same thing within a moment count once, and a fresh scene ignores the hand that opened it.
  let sceneAt = 0;
  function tap(el, fn) { let t = -1e9; el.addEventListener('pointerdown', e => { const n = performance.now(); if (n - t < 350 || n - sceneAt < 350) return; t = n; fn(e); }); }
  function button(cls, icon, parent, fn) { const b = $('div', 'btn ' + cls, parent); b.innerHTML = icon; tap(b, e => { e.stopPropagation(); Snd.play(SFX('tick'), { vol: 0.5 }); fn(); }); return b; }

  // ---------- scenes ----------
  let sceneEl = null, sceneName = 'home', cleanup = null;
  function open(name, build) {
    gen++; sceneAt = performance.now(); Speech.stop(); Snd.hush(); shoutT.forEach(clearTimeout); shoutT = []; captionOff(); if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
    const old = sceneEl; if (old) { old.classList.remove('on'); old.style.pointerEvents = 'none'; setTimeout(() => old.remove(), 500); }
    const el = sceneEl = $('div', 'scene', stage); sceneName = name;
    homeBtn.classList.toggle('hide', name === 'home'); infoBtn.style.display = name === 'home' ? '' : 'none';
    const tk = gen; build(el, tk);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
  }

  // home: big photo tiles, no words
  function home() {
    open('home', (el) => {
      if (!ITEMS.length) { const d = $('div', 'empty', el); d.textContent = 'The photos and sounds have not been added yet.'; return; }
      const g = $('div', 'grid', el);
      const tile = (it, icon, fn, extra) => {
        if (!it && !extra) return;
        const c = it ? card(it, 'tile', g) : $('div', 'card tile ' + extra, g);
        if (icon) { const b = $('div', 'badge', c); b.innerHTML = icon; }
        tap(c, () => { Snd.play(SFX('tick'), { vol: 0.5 }); pulse(c); setTimeout(fn, 180); });
      };
      const A = n => ANIMALS[n % Math.max(1, ANIMALS.length)];
      if (ITEMS.length >= 3) tile(A(0), ICON.bubble, () => bubbles());
      if (ITEMS.length >= 3) tile(A(1), ICON.walk, () => parade());
      tile(null, '', () => fireworks(), 'firet'); // took the place of "feed the animal", which Oliver found unclear; feed() is still in the file
      if (ITEMS.length >= 2) { const before = g.children.length; tile(A(5), ICON.spark, () => wipe()); const c = g.children[before]; if (c) { const h = $('div', 'half', c); c.appendChild(c.querySelector('.badge')); } }
      if (ITEMS.length >= 3) tile(A(4), ICON.pair, () => pairs());
      if (ANIMALS.length) tile(A(6), ICON.ear, () => look(ANIMALS));
      if (FOODS.length) tile(FOODS[0], ICON.ear, () => look(FOODS));
      if (ANIMALS.length) { const before = g.children.length; tile(A(7), ICON.eye, () => peek()); const c = g.children[before]; if (c) { c.classList.add('peeking'); $('div', 'curt l', c); $('div', 'curt r', c); c.appendChild(c.querySelector('.badge')); } }
      tile(null, '', () => hills(), 'hillt');
      if (ITEMS.length >= 3) tile(A(2), ICON.find, () => find());
      if (VOICED.length >= 3) tile(VOICED[VOICED.length > 3 ? 3 : 0], '<svg viewBox="0 0 24 24" fill="none" stroke="#3b3a36" stroke-width="2.4" stroke-linecap="round"><path d="M7 9a5 5 0 1110 0c0 3-3 3.500-3 6.500a2.500 2.500 0 01-5 0"/><path d="M10 9a2 2 0 014 0"/></svg>', () => listen());
      tile(null, '', () => paint(), 'paint');
    });
  }

  // look and tap: one big photo that floats. Every tap flips it to another photo with sparks and a small photo shower;
  // three taps fill the dots and the card flies away for the next one. Works with no sound at all.
  function look(deck) {
    let i = -1, cur = null, cardEl = null, touched = null, taps = 0, flying = false;
    open('look', (el, tk) => {
      const next = button('next', ICON.next, el, () => { if (!flying) leave(); });
      const dots = $('div', 'taps', el); for (let k = 0; k < 3; k++) $('i', '', dots);
      async function present(first) {
        const me = cur, mine = () => me === cur && touched !== me;
        await sleep(first ? 700 : 500, tk); if (!mine()) return;
        await nameOf(cur, tk); if (!mine()) return; await zhOf(cur, tk); if (!mine()) return;
        await sleep(350, tk); if (!mine()) return; pulse(cardEl);
        await voiceOf(cur, tk); if (!mine()) return;
        if (cur.type === 'food') await say('Yum yum!', tk);
      }
      function shower(it, c) { // small round copies of the photo fly out of the card and fade
        const r = c.getBoundingClientRect(), m = Math.min(innerWidth, innerHeight);
        for (let k = 0; k < 5; k++) {
          const s = $('div', 'mini', document.body), im = $('img', '', s); im.src = U(it.photos[(it.p + k) % it.photos.length].src);
          const x = r.left + r.width * (0.2 + Math.random() * 0.6), y = r.top + r.height * (0.25 + Math.random() * 0.5), a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, d = m * (0.25 + Math.random() * 0.3);
          s.style.left = x + 'px'; s.style.top = y + 'px';
          try { s.animate([{ transform: 'translate(-50%,-50%) scale(.3) rotate(0deg)', opacity: 1 }, { transform: 'translate(calc(-50% + ' + Math.cos(a) * d + 'px),calc(-50% + ' + Math.sin(a) * d + 'px)) scale(1) rotate(' + (Math.random() * 80 - 40) + 'deg)', opacity: 1, offset: 0.7 }, { transform: 'translate(calc(-50% + ' + Math.cos(a) * d * 1.1 + 'px),calc(-50% + ' + (Math.sin(a) * d + m * 0.08) + 'px)) scale(.8) rotate(0deg)', opacity: 0 }], { duration: 1100 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }); } catch (e) {}
          setTimeout(() => s.remove(), 1600);
        }
      }
      function leave() {
        flying = true; const o = cardEl, dir = Math.random() < 0.5 ? -1 : 1; o.style.pointerEvents = 'none';
        try { o.animate([{ transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1 }, { transform: 'translate(' + dir * 120 + 'vw,-30vh) rotate(' + dir * 40 + 'deg) scale(.5)', opacity: 0.6 }], { duration: 520, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }); } catch (e) {}
        Snd.play(SFX('whoosh'), { vol: 0.35 }); setTimeout(() => o.remove(), 540);
        setTimeout(() => { if (tk === gen) { flying = false; show(); } }, 260);
      }
      function show() {
        i = (i + 1) % deck.length; cur = deck[i]; touched = null; taps = 0; Speech.stop(); Snd.hush(); for (const d of dots.children) d.className = '';
        const c = cardEl = card(cur, 'big float', el, true), it = cur; el.appendChild(next); el.appendChild(dots);
        // a tap never waits: the card flips to another photo of the same thing, throws sparks and photos, and speaks at once
        c.addEventListener('pointerdown', () => {
          if (c !== cardEl || flying) return; touched = it; const m = mid(c); burst(m.x, m.y, 12); shower(it, c);
          try { c.animate([{ transform: 'perspective(120vmin) rotateY(0deg) scale(1)' }, { transform: 'perspective(120vmin) rotateY(90deg) scale(1.08)', offset: 0.5 }, { transform: 'perspective(120vmin) rotateY(0deg) scale(1)' }], { duration: 420, easing: 'ease-in-out' }); } catch (e) {}
          setTimeout(() => { if (it.photos.length > 1) c.querySelector('img').src = photo(it, true); }, 210);
          Snd.play(SFX('pop_in'), { vol: 0.5 }); shout(it, tk);
          const d = dots.children[taps++]; if (d) d.className = 'on';
          if (taps === 3) setTimeout(() => { if (tk !== gen || c !== cardEl || flying) return; const q = mid(c); burst(q.x, q.y, 26); Snd.play(SFX('ding'), { vol: 0.4 }); leave(); }, 1100);
        });
        run(() => present(i === 0));
      }
      show();
    });
  }

  // peekaboo: someone is behind the curtain; a pause to guess, then a tap opens it
  function peek() {
    const deck = shuffle(ANIMALS.concat(FOODS.slice(0, 3))); let i = -1;
    open('peek', (el, tk) => {
      let cardEl = null, state = 'wait', cur = null, idle = 0;
      const next = button('next hide', ICON.next, el, () => { if (state === 'shown') round(); });
      async function reveal() {
        state = 'busy'; clearInterval(idle);
        cardEl.classList.remove('peeking'); cardEl.classList.add('open'); Snd.play(SFX('whoosh'), { vol: 0.35 });
        await sleep(900, tk);
        { const m = mid(cardEl); burst(m.x, m.y, 14); }
        await say('Peekaboo!', tk); await sleep(250, tk);
        await say(itsA(cur), tk); pulse(cardEl);
        await voiceOf(cur, tk);
        state = 'shown'; next.classList.remove('hide'); next.classList.add('nudge');
      }
      function round() {
        i = (i + 1) % deck.length; cur = deck[i]; state = 'busy'; next.classList.add('hide'); next.classList.remove('nudge');
        if (cardEl) { const o = cardEl; o.classList.add('enter'); setTimeout(() => o.remove(), 450); }
        const c = cardEl = card(cur, 'big', el, true); $('div', 'curt l', c); $('div', 'curt r', c); el.appendChild(next);
        tap(c, () => {
          if (state === 'wait' || state === 'intro') run(reveal);
          else if (state === 'shown') { pulse(c); run(async () => { state = 'busy'; await voiceOf(cur, tk); await nameOf(cur, tk); state = 'shown'; }); }
        });
        state = 'intro'; setTimeout(() => { if (c === cardEl && state === 'intro') c.classList.add('peeking'); }, 500);
        run(async () => {
          await sleep(800, tk); if (c !== cardEl || state !== 'intro') return; await say('Who is hiding?', tk);
          if (c !== cardEl || state !== 'intro') return; c.classList.add('peeking'); state = 'wait';
          clearInterval(idle); idle = setInterval(() => { if (tk !== gen) return clearInterval(idle); if (state === 'wait') Speech.say(pick(['Who is it?', 'Peekaboo?', 'Who is hiding?'])); }, 9000);
        });
      }
      cleanup = () => clearInterval(idle);
      round();
    });
  }

  // pop-up hills: six hills. Things keep peeking over them; a tap makes one jump out with sparks, then it hides again.
  // A tap on an empty hill calls someone up at once, so fast tapping with a whole hand always does something. No sound needed.
  function hills() {
    open('hills', (el, tk) => {
      el.classList.add('meadow');
      const HUE = ['#ff6b6b', '#ffa94d', '#ffd43b', '#4dabf7', '#b197fc', '#f783ac'];
      const SHAPE = ['<svg viewBox="0 0 24 24"><path fill="#fff" d="M12 2.500l2.900 6.200 6.600.800-4.900 4.600 1.300 6.600L12 17.400l-5.900 3.300 1.300-6.600-4.900-4.600 6.600-.800z"/></svg>',
        '<svg viewBox="0 0 24 24"><path fill="#fff" d="M12 20.500C5 15.500 3 12 3 8.800A4.800 4.800 0 0112 6.500a4.800 4.800 0 019 2.300c0 3.200-2 6.700-9 11.700z"/></svg>',
        '<svg viewBox="0 0 24 24"><circle cx="8.500" cy="10" r="1.800" fill="#fff"/><circle cx="15.500" cy="10" r="1.800" fill="#fff"/><path d="M7.500 14.500c2.500 3 6.500 3 9 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'];
      const grid = $('div', 'hills', el), spots = []; let deck = shuffle(ITEMS), di = 0, timer = 0;
      function size() { const W = innerWidth, H = innerHeight, cols = W >= H ? 3 : 2, rows = 6 / cols, s = Math.min(W * 0.9 / cols * 0.9, H * 0.84 / rows / 1.38); grid.style.setProperty('--s', s + 'px'); grid.style.maxWidth = (s * 1.1 * cols + 4) + 'px'; }
      size(); addEventListener('resize', size);
      function rise(sp) {
        if (sp.state !== 'idle') return; clearTimeout(sp.t); sp.state = 'peek'; const k = sp.pk; k.innerHTML = ''; k.style.background = '#fff';
        if (ITEMS.length && Math.random() < 0.6) { if (di >= deck.length) { deck = shuffle(ITEMS); di = 0; } sp.it = deck[di++]; const im = $('img', '', k); im.src = photo(sp.it, true); }
        else { sp.it = null; sp.col = pick(HUE); k.style.background = 'radial-gradient(circle at 35% 30%,#fff 0,' + sp.col + ' 45%)'; k.innerHTML = pick(SHAPE); }
        sp.el.className = 'spot peek'; sp.t = setTimeout(() => sink(sp), 3200 + Math.random() * 1800);
      }
      function sink(sp) { clearTimeout(sp.t); sp.el.className = 'spot'; sp.state = 'down'; sp.t = setTimeout(() => { sp.state = 'idle'; }, 380); }
      function out(sp) {
        clearTimeout(sp.t); sp.state = 'out'; sp.el.className = 'spot out'; const r = sp.el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * 0.35;
        burst(x, y, sp.it ? 12 : 16); Snd.play(SFX(pick(['pop_m', 'pop_l', 'pop_in'])), { vol: 0.6 }); if (sp.it) shout(sp.it, tk);
        try { sp.pk.animate([{ rotate: '0deg' }, { rotate: (Math.random() < 0.5 ? -360 : 360) + 'deg' }], { duration: 520, easing: 'ease-out' }); } catch (e) {}
        sp.t = setTimeout(() => sink(sp), 1150);
      }
      for (let i = 0; i < 6; i++) {
        const s = $('div', 'spot', grid), pk = $('div', 'pk', s); $('div', 'hill', s); const sp = { el: s, pk, state: 'idle', t: 0, it: null }; spots.push(sp);
        s.addEventListener('pointerdown', e => { e.preventDefault(); if (sp.state === 'peek') out(sp); else if (sp.state === 'idle') { s.classList.add('shake'); setTimeout(() => s.classList.remove('shake'), 300); rise(sp); } });
      }
      const tick = () => { if (tk !== gen) return; const idle = spots.filter(s => s.state === 'idle'); if (idle.length > 2) rise(pick(idle)); timer = setTimeout(tick, 500 + Math.random() * 700); };
      timer = setTimeout(tick, 500);
      cleanup = () => { clearTimeout(timer); for (const s of spots) clearTimeout(s.t); removeEventListener('resize', size); };
    });
  }

  // shared by the two guessing games: lays out 2 to 4 photo cards that fit the screen
  function layout(row, n) {
    const W = innerWidth, H = innerHeight, land = W >= H, m = Math.min(W, H), top = m * 0.24, bot = row.again ? m * 0.17 : m * 0.04;
    let cols = land ? n : (n <= 2 ? 1 : 2); if (land && n === 4 && W / H < 1.6) cols = 2;
    const rows = Math.ceil(n / cols), gap = Math.min(W, H) * 0.035;
    let cw = (W * 0.9 - gap * (cols - 1)) / cols, ch = cw * 0.75; const maxH = (H - top - bot - gap * (rows - 1)) / rows;
    if (ch > maxH) { ch = maxH; cw = ch / 0.75; }
    row.style.setProperty('--cw', cw + 'px'); row.style.setProperty('--ch', ch + 'px'); row.style.maxWidth = (cw * cols + gap * (cols - 1) + 2) + 'px'; row.style.padding = '0'; row.style.marginTop = (top - bot) + 'px';
  }
  // Picks a target she has not just had, and other pictures of the same kind to sit next to it.
  function draw(pool, n, last) {
    const fav = pool.filter(i => ['elephant', 'giraffe', 'dog', 'cat'].includes(i.id));
    let t; do { t = (fav.length && Math.random() < 0.35) ? pick(fav) : pick(pool); } while (pool.length > 1 && t === last);
    const same = shuffle(pool.filter(i => i !== t && i.type === t.type)), other = shuffle(pool.filter(i => i !== t && i.type !== t.type));
    return { target: t, cards: shuffle([t].concat(same.concat(other).slice(0, n - 1))) };
  }
  function guessing(name, pool, ask, wrongLine, rightLine, extraBtn, cueDelay) {
    open(name, (el, tk) => {
      let n = 2, streak = 0, misses = 0, last = null, state = 'busy', idle = 0, row = null, target = null, turn = 0, cue = null;
      const asking = repeat => { const my = ++turn; return ask(target, tk, repeat, () => my === turn); };
      const again = extraBtn ? button('again', ICON.ear, el, () => { if (state === 'wait') run(() => asking(true)); }) : null;
      async function right(c) {
        state = 'busy'; turn++; clearInterval(idle); streak++;
        for (const o of row.children) if (o !== c) o.classList.add('dim'); c.classList.add('yes'); if (cue) cue.classList.add('won'); Snd.play(SFX('ding'), { vol: 0.45 }); { const m = mid(c); burst(m.x, m.y, 16); }
        await sleep(500, tk); await nameOf(target, tk); await zhOf(target, tk); await voiceOf(target, tk); await sleep(900, tk);
        if (misses === 0 && streak >= 2 && n < Math.min(4, pool.length)) { n++; streak = 0; } else if (misses >= 2 && n > 2) { n--; streak = 0; }
        round();
      }
      async function wrong(c) {
        misses++; c.classList.remove('no'); void c.offsetWidth; c.classList.add('no'); const my = ++turn;
        await wrongLine(c.item, target, tk, () => my === turn);
      }
      function round() {
        state = 'busy'; misses = 0; clearInterval(idle);
        if (row) { const o = row, q = cue; o.style.transition = 'opacity .4s'; o.style.opacity = 0; if (q) q.classList.remove('on'); setTimeout(() => { o.remove(); if (q) q.remove(); }, 420); }
        const d = draw(pool, n, last); target = last = d.target; const r = row = $('div', 'row', el); r.again = !!extraBtn; layout(r, d.cards.length);
        // the cue: a small round picture of the one to find (another photo of it when there is one), so no listening is needed
        const cu = cue = $('div', 'cue', el); setTimeout(() => { if (r !== row) return; const im = $('img', '', cu); im.src = U(target.photos[(target.p + 1) % target.photos.length].src); cu.classList.add('on'); }, cueDelay || 600);
        for (const it of d.cards) { const c = card(it, 'choice', r, true); tap(c, () => { if (state !== 'wait' || r !== row) return; run(() => it === target ? right(c) : wrong(c)); }); }
        const my = ++turn;
        run(async () => {
          await sleep(500, tk); if (r !== row) return; state = 'wait'; await sleep(300, tk); if (my !== turn) return; await asking(false);
        });
        idle = setInterval(() => { if (tk !== gen) return clearInterval(idle); if (state === 'wait') run(() => asking(true)); }, 11000);
      }
      const onR = () => { if (row) layout(row, row.children.length); }; addEventListener('resize', onR);
      cleanup = () => { clearInterval(idle); removeEventListener('resize', onR); };
      round();
    });
  }
  // find it: the recorded word and a picture cue say what to find. A wrong tap just names what she touched and asks again.
  function find() {
    guessing('find', ITEMS,
      async (t, tk) => { await nameOf(t, tk); },
      async (it, t, tk, ok) => { await nameOf(it, tk); if (!ok()) return; await sleep(600, tk); if (!ok()) return; await nameOf(t, tk); },
      t => pick(['Yes! ' + cap(the(t)) + '!', 'You found ' + the(t) + '!', 'There ' + (t.plural ? 'are ' : 'is ') + the(t) + '!']));
  }
  // who says that: hear a real animal, find its picture. A wrong tap lets her hear that animal instead.
  // After a few seconds the picture cue appears, so the game still works when she cannot hear.
  function listen() {
    guessing('listen', VOICED,
      async (t, tk, repeat, ok) => { await voiceOf(t, tk); if (!ok()) return; if (!repeat) await say('Who says that?', tk); },
      async (it, t, tk, ok) => { await voiceOf(it, tk); if (!ok()) return; await nameOf(it, tk); if (!ok()) return; await sleep(500, tk); if (!ok()) return; await voiceOf(t, tk); },
      t => pick(['Yes! ' + cap(the(t)) + '!', "That's " + the(t) + '!']), true, 4500);
  }

  // finger painting: soft paint on paper, six colours, one button to start a clean page
  function paint() {
    open('paint', (el, tk) => {
      const cv = $('canvas', '', el); cv.id = 'paper'; const cx = cv.getContext('2d');
      const COLS = ['#e4572e', '#f3a712', '#76b041', '#2e86ab', '#8e5ad6', '#e86aa6']; let col = COLS[3];
      const dpr = Math.min(2, window.devicePixelRatio || 1); const pts = new Map();
      function size() { const im = cv.width ? cv : null; let keep = null; if (im) { keep = document.createElement('canvas'); keep.width = cv.width; keep.height = cv.height; keep.getContext('2d').drawImage(cv, 0, 0); } cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; if (keep) cx.drawImage(keep, 0, 0, keep.width, keep.height, 0, 0, keep.width, keep.height); }
      size(); addEventListener('resize', size);
      const R = () => Math.min(innerWidth, innerHeight) * 0.028 * dpr;
      function seg(a, b) { cx.strokeStyle = col; cx.globalAlpha = 1; cx.lineCap = cx.lineJoin = 'round'; cx.lineWidth = R() * 2 * (0.75 + 0.25 * Math.min(1, 12 * dpr / (Math.hypot(b.x - a.x, b.y - a.y) + 1))); cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); cx.globalAlpha = 1; }
      const P = e => ({ x: e.clientX * dpr, y: e.clientY * dpr });
      cv.addEventListener('pointerdown', e => { e.preventDefault(); const p = P(e); if (stick) { stamp(p); return; } pts.set(e.pointerId, p); seg(p, { x: p.x + 0.1, y: p.y }); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
      cv.addEventListener('pointermove', e => { const a = pts.get(e.pointerId); if (!a) return; const b = P(e); seg(a, b); pts.set(e.pointerId, b); });
      const up = e => pts.delete(e.pointerId); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      cv.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
      // stickers: tap one in the side strip, then every touch on the paper puts it there. Tapping the chosen one again brings a new picture.
      let stick = null; const pool = shuffle(ITEMS), SHAPES = ['star', 'heart', 'sun', 'flower']; let pi = 0;
      const SVG = { star: '<path fill="@" d="M50 6l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 38l31-4z"/>', heart: '<path fill="@" d="M50 88C18 64 8 48 8 32a22 22 0 0142-9 22 22 0 0142 9c0 16-10 32-42 56z"/>',
        sun: '<circle cx="50" cy="50" r="24" fill="@"/><g stroke="@" stroke-width="8" stroke-linecap="round"><path d="M50 6v12M50 82v12M6 50h12M82 50h12M19 19l9 9M72 72l9 9M19 81l9-9M72 28l9-9"/></g>',
        flower: '<g fill="@"><circle cx="50" cy="24" r="17"/><circle cx="76" cy="43" r="17"/><circle cx="66" cy="73" r="17"/><circle cx="34" cy="73" r="17"/><circle cx="24" cy="43" r="17"/></g><circle cx="50" cy="52" r="13" fill="#fff8d6"/>' };
      const shapeImg = (k, c) => { const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200">' + SVG[k].replace(/@/g, c) + '</svg>'); return im; };
      const fresh = k => { if (k % 2 === 0 || !pool.length) return { shape: true, img: shapeImg(pick(SHAPES), pick(COLS)) }; const it = pool[pi++ % pool.length], im = new Image(); im.src = photo(it, true); return { img: im }; };
      function stamp(p) {
        const im = stick.img; if (!im.complete || !im.naturalWidth) return; const r = Math.min(innerWidth, innerHeight) * (0.085 + Math.random() * 0.03) * dpr;
        cx.save(); cx.translate(p.x, p.y); cx.rotate((Math.random() - 0.5) * 0.6); cx.globalAlpha = 1;
        if (stick.shape) cx.drawImage(im, -r, -r, r * 2, r * 2);
        else { cx.beginPath(); cx.arc(0, 0, r, 0, 6.283); cx.fillStyle = '#fff'; cx.fill(); cx.beginPath(); cx.arc(0, 0, r * 0.9, 0, 6.283); cx.clip(); const s = Math.min(im.naturalWidth, im.naturalHeight); cx.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, -r * 0.9, -r * 0.9, r * 1.8, r * 1.8); }
        cx.restore(); Snd.play(SFX(pick(['pop_s', 'pop_m'])), { vol: 0.5 }); burst(p.x / dpr, p.y / dpr, 5);
      }
      const strip = $('div', 'stickers', el), sdots = [];
      for (let k = 0; k < 5; k++) { const d = $('div', 'dot st', strip); d.st = fresh(k); d.appendChild(d.st.img); sdots.push(d);
        tap(d, () => { if (stick === d.st) { d.st = fresh(k + (Math.random() < 0.5 ? 1 : 0)); d.innerHTML = ''; d.appendChild(d.st.img); } stick = d.st; dots.forEach(o => o.classList.remove('sel')); sdots.forEach(o => o.classList.toggle('sel', o === d)); Snd.play(SFX('tick'), { vol: 0.5 }); }); }
      // colouring pages: simple outlines that lie over the paint, so colour shows through and the lines stay. The new-page
      // button clears the paper and brings the next one; the first page is blank and a blank one comes round again.
      const PAGES = ['',
        '<ellipse cx="112" cy="82" rx="52" ry="36"/><circle cx="58" cy="62" r="30"/><ellipse cx="76" cy="64" rx="13" ry="20"/><path d="M40 82c-4 20-2 36-14 46 8 6 20 2 24-10l6-28"/><path d="M82 112v26h18v-22M128 116v22h18v-30"/><path d="M163 76c8 4 10 12 8 20"/><circle cx="48" cy="56" r="3.500" fill="#3b3a36"/>',
        '<path d="M34 76c22-34 70-38 104-4l30-24v60l-30-24c-34 34-82 30-104-8z"/><circle cx="64" cy="68" r="5"/><path d="M88 52c10 14 10 34 0 48M52 86c6 4 12 4 18 0"/><circle cx="24" cy="44" r="5"/><circle cx="34" cy="26" r="7"/>',
        '<circle cx="100" cy="56" r="16"/><circle cx="100" cy="24" r="16"/><circle cx="130" cy="42" r="16"/><circle cx="122" cy="76" r="16"/><circle cx="78" cy="76" r="16"/><circle cx="70" cy="42" r="16"/><path d="M100 92v52M100 122c-14-18-34-14-38-4 12 10 28 10 38 4zM100 110c14-16 32-12 36-2-10 10-26 8-36 2z"/>',
        '<path d="M100 44v68M100 60C80 20 30 22 34 58c2 20 30 26 66 10M100 60c20-40 70-38 66-2-2 20-30 26-66 10M100 84c-22 2-46 14-40 34 6 16 32 10 40-10M100 84c22 2 46 14 40 34-6 16-32 10-40-10"/><path d="M100 44c-4-12-10-18-18-20M100 44c4-12 10-18 18-20"/><circle cx="62" cy="50" r="7"/><circle cx="138" cy="50" r="7"/>',
        '<path d="M40 138V74h100v64zM30 76l60-48 60 48M78 138v-34h24v34"/><rect x="108" y="88" width="22" height="20"/><path d="M119 88v20M108 98h22"/><circle cx="166" cy="30" r="14"/><path d="M166 8v-6M166 58v-6M188 30h6M138 30h6M182 14l4-4M150 46l-4 4M182 46l4 4M150 14l-4-4"/>',
        '<path d="M22 110V86c0-6 4-10 10-10h18l16-26c2-4 6-6 10-6h44c4 0 8 2 10 6l16 26h20c6 0 10 4 10 10v24h-18M142 110H76M40 110H22"/><circle cx="58" cy="112" r="17"/><circle cx="58" cy="112" r="6"/><circle cx="160" cy="112" r="17"/><circle cx="160" cy="112" r="6"/><path d="M62 76h76l-12-20H74zM100 56v20"/>',
        '<circle cx="100" cy="82" r="50"/><path d="M58 54L50 14l34 22M142 54l8-40-34 22"/><circle cx="80" cy="74" r="7"/><circle cx="120" cy="74" r="7"/><path d="M94 92h12l-6 8zM100 100c-2 10-12 12-18 6M100 100c2 10 12 12 18 6M60 90l-34-6M60 98l-32 8M140 90l34-6M140 98l32 8"/>',
        '<path transform="translate(10 4) scale(.9)" d="M100 10l22 46 50 6-37 34 10 50-45-25-45 25 10-50-37-34 50-6z"/>',
        '<ellipse cx="60" cy="50" rx="26" ry="32"/><ellipse cx="112" cy="40" rx="26" ry="32"/><ellipse cx="156" cy="62" rx="24" ry="30"/><path d="M60 82l-4 8h8zM112 72l-4 8h8zM156 92l-4 8h8zM60 90c6 18 30 30 44 54M112 80c-4 22-6 40-8 64M156 100c-14 14-40 26-52 44"/>'];
      const lines = $('div', 'outline', el); let page = 0;
      const pal = $('div', 'pal', el); const dots = [];
      COLS.forEach(c => { const d = $('div', 'dot' + (c === col ? ' sel' : ''), pal); d.style.background = c; dots.push(d); tap(d, () => { col = c; stick = null; sdots.forEach(o => o.classList.remove('sel')); dots.forEach(o => o.classList.toggle('sel', o === d)); Snd.play(SFX('tick'), { vol: 0.5 }); }); });
      const w = $('div', 'dot wipe', pal); w.innerHTML = ICON.wipe; tap(w, () => { Snd.play(SFX('whoosh'), { vol: 0.35 }); cv.style.transition = 'opacity .5s'; cv.style.opacity = 0; lines.style.opacity = 0; setTimeout(() => { cx.clearRect(0, 0, cv.width, cv.height); cv.style.opacity = 1; page = (page + 1) % PAGES.length; lines.innerHTML = PAGES[page] ? '<svg viewBox="0 0 200 150" fill="none" stroke="#3b3a36" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + PAGES[page] + '</svg>' : ''; lines.style.opacity = 1; }, 520); });
      cleanup = () => removeEventListener('resize', size);
    });
  }

  // ---------- little rewards: every tap shows a ring, good things throw a few sparks ----------
  const SPARK = ['#f2a03d', '#e4572e', '#76b041', '#2e86ab', '#8e5ad6', '#e86aa6', '#ffd23f'];
  function burst(x, y, n) {
    const m = Math.min(innerWidth, innerHeight);
    for (let i = 0; i < (n || 10); i++) {
      const s = $('div', 'spark', document.body), a = Math.random() * 6.283, d = (0.08 + Math.random() * 0.16) * m;
      s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.background = pick(SPARK);
      try { s.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: 'translate(calc(-50% + ' + Math.cos(a) * d + 'px), calc(-50% + ' + (Math.sin(a) * d + d * 0.3) + 'px)) scale(.2)', opacity: 0 }], { duration: 650 + Math.random() * 300, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards' }); } catch (e) {}
      setTimeout(() => s.remove(), 1000);
    }
  }
  const mid = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  document.addEventListener('pointerdown', e => { const r = $('div', 'ripple', document.body); r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px'; setTimeout(() => r.remove(), 600); }, { capture: true, passive: true });
  // Says a thing's name in both languages, one after the other, and then plays its own sound. It starts at once and never waits.
  // Which language comes first swaps on every tap of that thing, so a child who taps fast still hears both. Returns how long it all takes (ms).
  let shoutT = [];
  function shout(it, tk) {
    Speech.stop(); shoutT.forEach(clearTimeout); shoutT = [];
    const order = it.zh && (it.lg++ % 2 === 1) ? ['zh', 'en'] : ['en', 'zh'];
    const sayNow = lang => { caption(it, lang); return lang === 'zh' ? zhNow(it) : (it.voice ? Snd.play(it.voice.src, { g: 'word', vol: 1 }) : 0); };
    let d = sayNow(order[0]) || 0.2;
    const has2 = order[1] === 'zh' ? !!(it.zh && it.zh.src) : !!it.voice;
    if (has2) { const at = d * 1000 + 180; shoutT.push(setTimeout(() => { if (tk === gen) sayNow(order[1]); }, at)); d += 0.18 + (Snd.dur((order[1] === 'zh' ? it.zh : it.voice).src) || 0.9); }
    if (it.sound) shoutT.push(setTimeout(() => { if (tk === gen) Snd.play(it.sound.src, { g: 'animal', vol: 0.85, max: 3 }); }, d * 1000 + 120));
    return d * 1000 + (it.sound ? 1600 : 200);
  }

  // pop the bubbles: many kinds float up, each moves and pops in its own way. Plain soap bubbles in many colours, photo
  // bubbles that say their name, tiny fast ones, a cluster that splits into little bubbles, a balloon that grows with each
  // tap, and a gold star that pops everything on the screen. Six pops fill the shelf, then one giant bubble needs three taps.
  function bubbles() {
    open('bubbles', (el, tk) => {
      el.classList.add('sky');
      const shelf = $('div', 'shelf', el), GOAL = 6, live = []; for (let i = 0; i < GOAL; i++) $('div', 'slot', shelf);
      let raf = 0, lastT = performance.now(), nextSpawn = 0, got = 0, party = false, deck = shuffle(ITEMS), di = 0;
      const HUE = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#38d9a9', '#4dabf7', '#748ffc', '#b197fc', '#f783ac'];
      const STAR = '<svg viewBox="0 0 24 24"><path fill="#fff" stroke="#e8a100" stroke-width="1.2" stroke-linejoin="round" d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.400l-5.900 3.300 1.300-6.600-4.900-4.600 6.600-.800z"/></svg>';
      const HEART = '<svg viewBox="0 0 24 24"><path fill="#fff" opacity=".9" d="M12 20.500C5 15.500 3 12 3 8.800A4.800 4.800 0 0112 6.500a4.800 4.800 0 019 2.300c0 3.200-2 6.700-9 11.700z"/></svg>';
      const place = (o, t) => { o.el.style.transform = 'translate(' + (o.x - o.size / 2 + Math.sin(t / o.sw + o.ph) * o.size * o.amp) + 'px,' + (o.y - o.size / 2) + 'px) scale(' + o.s + ') rotate(' + (o.rot ? Math.sin(t / 700 + o.ph) * o.rot : 0) + 'deg)'; };
      const KINDS = ['color', 'color', 'color', 'photo', 'photo', 'photo', 'tiny', 'tiny', 'cluster', 'balloon', 'heart', 'star'];
      function spawn(kind, opt) {
        opt = opt || {}; const m = Math.min(innerWidth, innerHeight); if (!kind) kind = pick(KINDS); if (kind === 'photo' && !ITEMS.length) kind = 'color';
        let it = null, size = m * (0.2 + Math.random() * 0.12), speed = 0.08 + Math.random() * 0.07, hits = 1, col = pick(HUE), amp = 0.12, sw = 900, rot = 0;
        if (kind === 'photo' || kind === 'giant') { if (di >= deck.length) { deck = shuffle(ITEMS); di = 0; } it = opt.it || deck[di++]; size = m * (0.23 + Math.random() * 0.1); }
        if (kind === 'giant') { size = m * 0.52; speed = 0.22; hits = 3; }
        if (kind === 'color') { size = m * (0.13 + Math.random() * 0.2); speed = 0.06 + Math.random() * 0.12; }
        if (kind === 'tiny') { size = m * (0.1 + Math.random() * 0.04); speed = 0.2 + Math.random() * 0.1; amp = 0.9; sw = 320; }
        if (kind === 'mini') { size = m * (0.08 + Math.random() * 0.04); speed = 0.1 + Math.random() * 0.1; col = opt.col || col; }
        if (kind === 'cluster') { size = m * 0.3; speed = 0.07; rot = 14; }
        if (kind === 'balloon') { size = m * 0.2; speed = 0.06; hits = 3; }
        if (kind === 'star') { size = m * 0.22; speed = 0.11; col = '#ffc93c'; rot = 20; }
        if (kind === 'heart') { size = m * 0.2; speed = 0.09; col = pick(['#ff6b9d', '#f783ac', '#ff8787']); amp = 0.3; sw = 600; }
        const b = $('div', 'bub k-' + kind, el); b.style.width = b.style.height = size + 'px';
        if (it) { const im = $('img', '', b); im.src = photo(it, true); im.alt = it.name; }
        else { b.style.background = 'radial-gradient(circle at 35% 30%,#fff 0,' + col + 'cc 38%,' + col + ' 100%)'; b.style.boxShadow = '0 0 0 .5vmin rgba(255,255,255,.7),0 1.2vmin 3vmin var(--soft)'; }
        if (kind === 'star') b.innerHTML = STAR; if (kind === 'heart') b.innerHTML = HEART;
        if (kind === 'cluster') for (let k = 0; k < 5; k++) { const d = $('i', '', b); d.style.background = HUE[(HUE.indexOf(col) + 1 + k * 2) % HUE.length]; d.style.left = [22, 52, 30, 58, 40][k] + '%'; d.style.top = [22, 26, 52, 56, 38][k] + '%'; }
        $('div', 'shine', b);
        const o = { el: b, it, kind, col, size, s: 1, hits, amp, sw, rot, ph: Math.random() * 6.28, big: kind === 'giant',
          x: opt.x !== undefined ? opt.x : kind === 'giant' ? innerWidth / 2 : size / 2 + Math.random() * Math.max(1, innerWidth - size), y: opt.y !== undefined ? opt.y : innerHeight + size / 2,
          vx: opt.vx || 0, vy: -m * speed };
        b.addEventListener('pointerdown', e => { e.preventDefault(); hit(o); });
        live.push(o); place(o, 0); return o;
      }
      function ring(x, y, col, size) { const r = $('div', 'popring', document.body); r.style.left = x + 'px'; r.style.top = y + 'px'; r.style.width = r.style.height = size + 'px'; r.style.borderColor = col; setTimeout(() => r.remove(), 520); }
      function sparks(x, y, n, col) { const before = document.body.children.length; burst(x, y, n); if (col) for (let k = before; k < document.body.children.length; k++) { const s = document.body.children[k]; if (s.className === 'spark' && Math.random() < 0.7) s.style.background = col; } }
      function hit(o, chained) {
        if (o.dead) return; o.hits--; const c = mid(o.el), m = Math.min(innerWidth, innerHeight);
        if (o.hits > 0) { Snd.play(SFX('pop_s'), { vol: 0.6, rate: 1.3 - o.hits * 0.15 }); o.s *= o.kind === 'balloon' ? 1.35 : 1.12; burst(c.x, c.y, 6); return; }
        o.dead = true; live.splice(live.indexOf(o), 1);
        Snd.play(SFX(o.big || o.kind === 'balloon' ? 'pop_l' : o.size < m * 0.15 ? 'pop_s' : pick(['pop_s', 'pop_m'])), { vol: 0.7, rate: o.kind === 'tiny' || o.kind === 'mini' ? 1.4 : 1 });
        o.el.classList.add('pop'); setTimeout(() => o.el.remove(), 260); ring(c.x, c.y, o.it ? '#fff' : o.col, o.size * o.s);
        if (o.it) { burst(c.x, c.y, o.big ? 28 : 12); if (!chained) shout(o.it, tk); }
        else if (o.kind === 'cluster') { sparks(c.x, c.y, 8, o.col); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28 + Math.random(); spawn('mini', { x: c.x + Math.cos(a) * o.size * 0.2, y: c.y + Math.sin(a) * o.size * 0.2, vx: Math.cos(a) * m * 0.35, col: HUE[(HUE.indexOf(o.col) + 1 + k * 2) % HUE.length] }).vy += Math.sin(a) * m * 0.3; } }
        else if (o.kind === 'balloon') { sparks(c.x, c.y, 30, o.col); for (let k = 0; k < 3; k++) setTimeout(() => ring(c.x, c.y, HUE[(HUE.indexOf(o.col) + k * 3) % HUE.length], o.size * (1.6 + k * 0.7)), k * 110); }
        else if (o.kind === 'star') { burst(c.x, c.y, 34); Snd.play(SFX('ding'), { vol: 0.45 }); live.filter(x => !x.big).sort((a, b) => Math.hypot(a.x - o.x, a.y - o.y) - Math.hypot(b.x - o.x, b.y - o.y)).forEach((x, k) => setTimeout(() => { if (tk === gen) { x.hits = 1; hit(x, true); } }, 140 + k * 120)); }
        else if (o.kind === 'heart') { sparks(c.x, c.y, 8, o.col); for (let k = 0; k < 6; k++) { const h = $('div', 'heartlet', document.body); h.innerHTML = HEART.replace('#fff', o.col); h.style.left = c.x + (Math.random() - 0.5) * o.size + 'px'; h.style.top = c.y + 'px'; h.style.animationDelay = k * 70 + 'ms'; setTimeout(() => h.remove(), 1500); } }
        else sparks(c.x, c.y, o.kind === 'mini' ? 5 : 11, o.col);
        if (o.big) { for (let i = 0; i < 6; i++) setTimeout(() => { if (tk === gen) spawn(); }, i * 160); party = false; got = 0; for (const s of shelf.children) { s.innerHTML = ''; s.style.background = ''; s.classList.remove('full'); } return; }
        if (party || o.kind === 'mini') return;
        const s = shelf.children[got++]; if (s) { if (o.it) { const im = $('img', '', s); im.src = photo(o.it); } else s.style.background = o.col; s.classList.add('full'); }
        if (got >= GOAL) { party = true; setTimeout(() => { if (tk !== gen) return; Snd.play(SFX('success'), { vol: 0.5 }); const fav = ITEMS.filter(i => ['elephant', 'giraffe', 'dog', 'cat'].includes(i.id)); spawn('giant', { it: pick(fav.length ? fav : ITEMS) }); }, 900); }
      }
      function frame(t) {
        if (tk !== gen) return; const dt = Math.min(50, t - lastT) / 1000; lastT = t;
        if (t > nextSpawn && live.filter(o => o.kind !== 'mini').length < 7 && !live.some(o => o.big)) { spawn(); nextSpawn = t + 550 + Math.random() * 650; }
        for (let i = live.length - 1; i >= 0; i--) {
          const o = live[i]; o.y += o.vy * dt; o.x += o.vx * dt; o.vx *= 1 - 2.5 * dt;
          if (o.kind === 'mini') { const m = Math.min(innerWidth, innerHeight), want = -m * 0.14; o.vy += (want - o.vy) * 2.5 * dt; }
          if (o.big && o.y < innerHeight * 0.45) o.y = innerHeight * 0.45;
          if (o.y < -o.size || o.x < -o.size || o.x > innerWidth + o.size) { o.el.remove(); live.splice(i, 1); continue; } place(o, t);
        }
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame); cleanup = () => cancelAnimationFrame(raf);
      run(async () => { await sleep(500, tk); await say('Pop the bubbles!', tk); });
    });
  }

  // fireworks: a night sky. Every finger that lands makes a firework right there, a moving finger leaves sparkles, and the sky
  // sends up its own when nobody touches. Nothing to understand and no sound needed.
  function fireworks() {
    open('fire', (el, tk) => {
      el.classList.add('night');
      const cv = $('canvas', '', el); cv.id = 'sky'; const cx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
      const size = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }; size(); addEventListener('resize', size);
      const HUE = [0, 28, 48, 120, 170, 200, 265, 300, 330]; let P = [], rockets = [], raf = 0, lastT = performance.now(), lastTouch = 0, nextAuto = 600; const lastPt = new Map();
      function boom(x, y, big) {
        const m = Math.min(cv.width, cv.height), kind = pick(['ball', 'ball', 'ring', 'double', 'willow', 'star']), h = pick(HUE), h2 = pick(HUE), n = big ? 90 : 64;
        for (let i = 0; i < n; i++) {
          const a = i / n * 6.283 + Math.random() * 0.1; let sp = m * (0.25 + Math.random() * 0.3) * (big ? 1.25 : 1), hue = h, life = 0.9 + Math.random() * 0.6, g = 0.16;
          if (kind === 'ring') sp = m * 0.42; if (kind === 'double') { sp = m * (i % 2 ? 0.46 : 0.24); hue = i % 2 ? h : h2; }
          if (kind === 'willow') { life = 1.6 + Math.random() * 0.6; g = 0.34; sp *= 0.8; } if (kind === 'star') sp = m * (0.2 + 0.26 * Math.abs(Math.cos(a * 2.5)));
          P.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life, max: life, hue, g, r: (1.6 + Math.random() * 1.8) * dpr });
        }
        P.push({ x, y, vx: 0, vy: 0, life: 0.18, max: 0.18, hue: h, g: 0, r: m * 0.07, flash: true });
        if (P.length > 1600) P = P.slice(P.length - 1600);
        Snd.play(SFX(pick(['pop_m', 'pop_l', 'pop_s'])), { vol: 0.55, rate: 0.7 + Math.random() * 0.5 });
      }
      const pt = e => ({ x: e.clientX * dpr, y: e.clientY * dpr });
      cv.addEventListener('pointerdown', e => { e.preventDefault(); const p = pt(e); lastTouch = performance.now(); lastPt.set(e.pointerId, p); boom(p.x, p.y); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
      cv.addEventListener('pointermove', e => {
        const a = lastPt.get(e.pointerId); if (!a) return; const p = pt(e), d = Math.hypot(p.x - a.x, p.y - a.y); if (d < 14 * dpr) return; lastPt.set(e.pointerId, p); lastTouch = performance.now();
        for (let i = 0; i < 4; i++) P.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 160 * dpr, vy: (Math.random() - 0.5) * 160 * dpr, life: 0.7, max: 0.7, hue: (performance.now() / 6 + i * 20) % 360, g: 0.1, r: (2 + Math.random() * 2) * dpr });
      });
      const up = e => lastPt.delete(e.pointerId); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      function frame(t) {
        if (tk !== gen) return; const dt = Math.min(50, t - lastT) / 1000; lastT = t; const m = Math.min(cv.width, cv.height);
        cx.globalCompositeOperation = 'source-over'; cx.fillStyle = 'rgba(9,12,38,0.24)'; cx.fillRect(0, 0, cv.width, cv.height); cx.globalCompositeOperation = 'lighter';
        if (t - lastTouch > 1800 && t > nextAuto) { rockets.push({ x: cv.width * (0.15 + Math.random() * 0.7), y: cv.height, ty: cv.height * (0.18 + Math.random() * 0.4), hue: pick(HUE) }); nextAuto = t + 900 + Math.random() * 1300; }
        for (let i = rockets.length - 1; i >= 0; i--) { const r = rockets[i]; r.y -= cv.height * 0.9 * dt; cx.fillStyle = 'hsl(' + r.hue + ',100%,80%)'; cx.beginPath(); cx.arc(r.x, r.y, 3 * dpr, 0, 6.283); cx.fill(); if (r.y <= r.ty) { rockets.splice(i, 1); boom(r.x, r.y, true); } }
        for (let i = P.length - 1; i >= 0; i--) {
          const p = P[i]; p.life -= dt; if (p.life <= 0) { P.splice(i, 1); continue; }
          p.vx *= 1 - 1.9 * dt; p.vy = p.vy * (1 - 1.9 * dt) + m * p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = p.life / p.max;
          cx.globalAlpha = p.flash ? k * 0.6 : Math.min(1, k * 1.6); cx.fillStyle = 'hsl(' + p.hue + ',100%,' + (p.flash ? 85 : 55 + 25 * k) + '%)';
          cx.beginPath(); cx.arc(p.x, p.y, p.flash ? p.r * (1.6 - k) : p.r * (0.5 + 0.5 * k), 0, 6.283); cx.fill();
        }
        cx.globalAlpha = 1; raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame); cleanup = () => { cancelAnimationFrame(raf); removeEventListener('resize', size); };
    });
  }

  // parade: animals walk across the screen and never stop. A tap makes one jump, say its name and make its sound.
  function parade() {
    open('parade', (el, tk) => {
      el.classList.add('meadow'); const live = []; let raf = 0, lastT = performance.now(), nextSpawn = 0, deck = shuffle(ANIMALS.length >= 3 ? ANIMALS : ITEMS), di = 0, lane = 0;
      function spawn() {
        if (di >= deck.length) { deck = shuffle(deck); di = 0; }
        const it = deck[di++], m = Math.min(innerWidth, innerHeight), w = m * 0.3, h = w * 0.75, dir = lane % 2 ? -1 : 1;
        const c = card(it, 'walker', el, true); c.style.width = w + 'px'; c.style.height = h + 'px';
        const o = { el: c, it, w, h, dir, x: dir > 0 ? -w : innerWidth + w, base: innerHeight * [0.24, 0.74, 0.49][lane % 3], v: m * (0.15 + Math.random() * 0.07), ph: Math.random() * 6.28, jump: -1, spin: 0 }; lane++;
        c.addEventListener('pointerdown', e => { e.preventDefault(); o.jump = 0; o.spin = (Math.random() < 0.5 ? -1 : 1); Snd.play(SFX('pop_in'), { vol: 0.6 }); const p = mid(c); burst(p.x, p.y, 9); if (it.photos.length > 1) c.querySelector('img').src = photo(it, true); shout(it, tk); });
        live.push(o);
      }
      function frame(t) {
        if (tk !== gen) return; const dt = Math.min(50, t - lastT) / 1000; lastT = t;
        if (t > nextSpawn && live.length < 6) { spawn(); nextSpawn = t + 1300 + Math.random() * 700; }
        for (let i = live.length - 1; i >= 0; i--) {
          const o = live[i]; o.x += o.v * o.dir * dt; if (o.x < -o.w * 1.2 || o.x > innerWidth + o.w * 1.2) { o.el.remove(); live.splice(i, 1); continue; }
          let y = -Math.abs(Math.sin(t / 260 + o.ph)) * o.h * 0.06, rot = Math.sin(t / 260 + o.ph) * 2.5, sc = 1;
          if (o.jump >= 0) { o.jump += dt / 0.7; if (o.jump >= 1) o.jump = -1; else { y -= Math.sin(o.jump * Math.PI) * o.h * 0.75; rot = o.spin * o.jump * 360; sc = 1 + Math.sin(o.jump * Math.PI) * 0.18; } }
          o.el.style.transform = 'translate(' + (o.x - o.w / 2) + 'px,' + (o.base - o.h / 2 + y) + 'px) rotate(' + rot + 'deg) scale(' + sc + ')';
        }
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame); cleanup = () => cancelAnimationFrame(raf);
      run(async () => { await sleep(500, tk); await say('Here they come! Tap them!', tk); });
    });
  }

  // feed the animal: tap a food and it flies to the animal. Any food is right. Three foods and the animal is full.
  function feed() {
    const animals = shuffle(ANIMALS); let ai = -1;
    open('feed', (el, tk) => {
      const NEED = 3, wrap = $('div', 'feedwrap', el), top = $('div', 'feedtop', wrap), meter = $('div', 'meter', wrap), plates = $('div', 'plates', wrap);
      for (let i = 0; i < NEED; i++) $('i', '', meter);
      let animalEl = null, cur = null, eaten = 0, full = false;
      function plate(p) {
        const used = [...plates.children].map(x => x.item), free = FOODS.filter(f => !used.includes(f)), f = pick(free.length ? free : FOODS);
        if (!p) { p = $('div', 'plate', plates); p.addEventListener('pointerdown', e => { e.preventDefault(); give(p); }); }
        p.item = f; p.innerHTML = ''; const im = $('img', '', p); im.src = photo(f, true); im.alt = f.name; p.gone = false;
        p.classList.add('enter'); requestAnimationFrame(() => requestAnimationFrame(() => p.classList.remove('enter')));
      }
      function give(p) {
        if (p.gone || !animalEl) return; p.gone = true; const f = p.item, target = animalEl, a = p.getBoundingClientRect(), b = target.getBoundingClientRect();
        const fly = $('div', 'plate fly', document.body), im = $('img', '', fly); im.src = photo(f);
        fly.style.left = a.left + 'px'; fly.style.top = a.top + 'px'; fly.style.width = a.width + 'px'; fly.style.height = a.height + 'px';
        p.classList.add('enter'); Snd.play(SFX('whoosh'), { vol: 0.3 });
        const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height * 0.6 - (a.top + a.height / 2);
        try { fly.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: 'translate(' + dx * 0.7 + 'px,' + (dy - a.height * 0.5) + 'px) scale(.8)', offset: 0.6 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.12)' }], { duration: 600, easing: 'ease-in-out', fill: 'forwards' }); } catch (e) {}
        setTimeout(() => {
          fly.remove(); if (tk !== gen) return;
          Snd.play(SFX('pop_in'), { vol: 0.8 }); pulse(target); burst(b.left + b.width / 2, b.top + b.height * 0.6, 7);
          if (f.voice) Snd.play(f.voice.src, { g: 'word', vol: 1 });
          if (target === animalEl && !full) { eaten++; const d = meter.children[eaten - 1]; if (d) d.classList.add('on'); if (eaten >= NEED) run(allFull); }
          plate(p);
        }, 600);
      }
      async function allFull() {
        full = true; const me = animalEl; await sleep(700, tk); Snd.play(SFX('success'), { vol: 0.45 }); const c = mid(me); burst(c.x, c.y, 24); me.classList.add('yes');
        await say(pick(['Yum yum! Thank you!', 'All full! Thank you!', 'Mmm! Yummy!']), tk); await voiceOf(cur, tk); await sleep(400, tk); next();
      }
      function next() {
        ai = (ai + 1) % animals.length; cur = animals[ai]; eaten = 0; full = false; for (const d of meter.children) d.classList.remove('on');
        if (animalEl) { const o = animalEl; o.classList.add('enter'); setTimeout(() => o.remove(), 450); }
        const c = animalEl = card(cur, 'feedcard', top, true), it = cur;
        c.addEventListener('pointerdown', () => { pulse(c); if (it.sound) Snd.play(it.sound.src, { g: 'animal', vol: 0.85, max: 3 }); else if (it.voice) Snd.play(it.voice.src, { g: 'word', vol: 1 }); });
        run(async () => { await sleep(600, tk); await say(cap(the(cur)) + ' is hungry!', tk); });
      }
      for (let i = 0; i < Math.min(3, FOODS.length); i++) plate();
      next();
    });
  }

  // wipe to see: a photo is under a coloured cover. Taps and rubbing clear it; when half is gone the rest goes too.
  function wipe() {
    const deck = shuffle(ITEMS); let i = -1;
    open('wipe', (el, tk) => {
      const COVER = ['#f2a03d', '#7fb7e6', '#8fd694', '#e89ac7', '#b9a3f0']; let cardEl = null, cv = null, cx = null, cur = null, done = false, chk = 0, auto = 0; const last = new Map();
      const R = () => Math.min(innerWidth, innerHeight) * 0.085;
      function check() {
        if (done) return; const s = document.createElement('canvas'); s.width = 32; s.height = 24; const g = s.getContext('2d'); g.drawImage(cv, 0, 0, 32, 24);
        const d = g.getImageData(0, 0, 32, 24).data; let clear = 0; for (let k = 3; k < d.length; k += 4) if (d[k] < 40) clear++;
        if (clear / 768 > 0.5) reveal();
      }
      function reveal() {
        done = true; const c = cardEl, it = cur; cv.style.transition = 'opacity .5s'; cv.style.opacity = 0; cv.style.pointerEvents = 'none';
        const m = mid(c); burst(m.x, m.y, 20); Snd.play(SFX('ding'), { vol: 0.45 }); const ms = shout(it, tk);
        clearTimeout(auto); auto = setTimeout(() => { if (tk === gen) round(); }, ms + 2400);
      }
      function round() {
        clearTimeout(auto); i = (i + 1) % deck.length; cur = deck[i]; done = false; last.clear();
        if (cardEl) { const o = cardEl; o.classList.add('enter'); setTimeout(() => o.remove(), 450); }
        const c = cardEl = card(cur, 'big', el, true), it = cur, v = cv = $('canvas', 'cover', c); v.width = c.offsetWidth; v.height = c.offsetHeight; cx = v.getContext('2d');
        cx.fillStyle = COVER[i % COVER.length]; cx.fillRect(0, 0, v.width, v.height);
        cx.fillStyle = 'rgba(255,255,255,.35)'; const st = v.width / 8; let rowN = 0;
        for (let y = st / 2; y < v.height; y += st, rowN++) for (let x = st / 2 + (rowN % 2) * st / 2; x < v.width; x += st) { cx.beginPath(); cx.arc(x, y, st * 0.14, 0, 7); cx.fill(); }
        cx.globalCompositeOperation = 'destination-out'; cx.lineCap = 'round';
        const P = e => { const b = v.getBoundingClientRect(); return { x: (e.clientX - b.left) * v.width / b.width, y: (e.clientY - b.top) * v.height / b.height }; };
        const dab = (a, b, w) => { cx.lineWidth = w; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); };
        v.addEventListener('pointerdown', e => { e.preventDefault(); if (done || v !== cv) return; const p = P(e); last.set(e.pointerId, p); dab(p, { x: p.x + 0.1, y: p.y }, R() * 3.4); Snd.play(SFX('pop_s'), { vol: 0.35, rate: 0.9 + Math.random() * 0.4 }); try { v.setPointerCapture(e.pointerId); } catch (x) {} check(); });
        v.addEventListener('pointermove', e => { const a = last.get(e.pointerId); if (!a || done || v !== cv) return; const b = P(e); dab(a, b, R() * 2.2); last.set(e.pointerId, b); const n = performance.now(); if (n - chk > 200) { chk = n; check(); } });
        const up = e => last.delete(e.pointerId); v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up); v.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
        tap(c, () => { if (done && c === cardEl) { pulse(c); const m = mid(c); burst(m.x, m.y, 6); const im = c.querySelector('img'); im.src = photo(it, true); const ms = shout(it, tk); clearTimeout(auto); auto = setTimeout(() => { if (tk === gen) round(); }, ms + 2400); } });
        run(async () => { await sleep(500, tk); await say(pick(['Who is under there?', 'Wipe, wipe, wipe!', 'What is hiding?']), tk); });
      }
      button('next', ICON.next, el, () => round());
      cleanup = () => clearTimeout(auto); round();
    });
  }

  // matching pairs: cards lie face down; a tap turns one over and says what it is. Two the same stay open.
  function pairs() {
    open('pairs', (el, tk) => {
      let n = 2, wins = 0, openC = [], matched = 0, lock = 0, grid = null;
      function size(g, count) {
        const W = innerWidth, H = innerHeight, cols = count === 4 ? 2 : (W >= H ? 3 : 2), rows = Math.ceil(count / cols), gap = Math.min(W, H) * 0.03;
        let cw = (W * 0.86 - gap * (cols - 1)) / cols, ch = cw * 0.75; const maxH = (H * 0.8 - gap * (rows - 1)) / rows; if (ch > maxH) { ch = maxH; cw = ch / 0.75; }
        g.style.setProperty('--cw', cw + 'px'); g.style.setProperty('--ch', ch + 'px'); g.style.maxWidth = (cw * cols + gap * (cols - 1) + 2) + 'px'; g.style.gap = gap + 'px'; g.style.padding = '0';
      }
      function round() {
        openC = []; matched = 0; clearTimeout(lock);
        if (grid) { const o = grid; o.style.transition = 'opacity .4s'; o.style.opacity = 0; o.style.pointerEvents = 'none'; setTimeout(() => o.remove(), 420); }
        const its = shuffle(ITEMS).slice(0, n), g = grid = $('div', 'row pairs', el); size(g, n * 2);
        for (const it of shuffle(its.concat(its))) {
          const c = $('div', 'flip enter', g); c.item = it; const inner = $('div', 'in', c); $('div', 'back', inner); const f = $('div', 'front', inner), im = $('img', '', f); im.src = U(it.photos[0].src); im.alt = it.name;
          requestAnimationFrame(() => requestAnimationFrame(() => c.classList.remove('enter')));
          c.addEventListener('pointerdown', e => { e.preventDefault(); if (g === grid) tap(c); });
        }
      }
      const word = it => { if (it.voice) Snd.play(it.voice.src, { g: 'word', vol: 1 }); };
      // Built for fast tapping with a whole hand: any number of cards can be open. Each open card turns back by itself after a
      // while, unless its twin is open too; then both stay. Nothing is ever locked and no tap is lost.
      function tap(c) {
        if (c.classList.contains('done')) { shout(c.item, tk); const m = mid(c); burst(m.x, m.y, 5); return; }
        if (c.classList.contains('up')) { clearTimeout(c.t); c.t = setTimeout(() => { if (!c.classList.contains('done')) c.classList.remove('up'); }, 3000); return; }
        c.classList.add('up'); Snd.play(SFX('tick'), { vol: 0.5 });
        const a = [...c.parentNode.children].find(o => o !== c && o.item === c.item && o.classList.contains('up') && !o.classList.contains('done')), b = c;
        if (!a) { word(c.item); c.t = setTimeout(() => { if (!c.classList.contains('done')) c.classList.remove('up'); }, 3000); return; }
        clearTimeout(a.t); matched++; a.classList.add('done'); b.classList.add('done'); const all = matched >= n;
        setTimeout(() => { if (tk !== gen) return; Snd.play(SFX('ding'), { vol: 0.45 }); for (const x of [a, b]) { const m = mid(x); burst(m.x, m.y, 10); } shout(a.item, tk); }, 350);
        if (all) run(async () => {
          await sleep(1600, tk); Snd.play(SFX('success'), { vol: 0.5 }); burst(innerWidth / 2, innerHeight / 2, 30); await sleep(900, tk);
          await say(pick(['You did it!', 'You found them all!', 'Great matching!']), tk); wins++; if (wins >= 2 && ITEMS.length >= 3) n = 3; await sleep(400, tk); round();
        });
      }
      const onR = () => { if (grid) size(grid, grid.children.length); }; addEventListener('resize', onR);
      cleanup = () => { clearTimeout(lock); removeEventListener('resize', onR); };
      round(); run(async () => { await sleep(500, tk); await say('Find the same pictures!', tk); });
    });
  }

  // ---------- home button (hold about one second) and the grown-ups' credits page ----------
  const homeBtn = $('div', 'btn hide', document.body); homeBtn.id = 'home'; homeBtn.innerHTML = '<div class="ring"></div><div class="face">' + ICON.home + '</div>';
  let holdT = 0, holdStart = 0;
  const holdEnd = () => { cancelAnimationFrame(holdT); holdT = 0; homeBtn.style.setProperty('--p', '0%'); };
  homeBtn.addEventListener('pointerdown', e => { e.preventDefault(); holdStart = performance.now(); const step = () => { const p = (performance.now() - holdStart) / 1000; homeBtn.style.setProperty('--p', Math.min(100, p * 100) + '%'); if (p >= 1) { holdEnd(); Snd.play(SFX('pluck'), { vol: 0.4 }); home(); } else holdT = requestAnimationFrame(step); }; holdT = requestAnimationFrame(step); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) homeBtn.addEventListener(ev, holdEnd);
  const infoBtn = $('div', '', document.body); infoBtn.id = 'info'; infoBtn.textContent = 'i';
  let infoT = 0; infoBtn.addEventListener('pointerdown', () => { infoT = setTimeout(credits, 900); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) infoBtn.addEventListener(ev, () => clearTimeout(infoT));
  function credits() {
    const d = $('div', '', document.body); d.id = 'credits';
    const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const line = (what, c) => c ? '<p>' + esc(what) + ': ' + (/^https:\/\//.test(c.url || '') ? '<a href="' + esc(c.url) + '" target="_blank" rel="noopener">' + esc(c.title || 'source') + '</a>' : esc(c.title || '')) + ' by ' + esc(c.author || 'unknown') + ', ' + esc(c.license || '') + '</p>' : '';
    let h = '<h2>Photo and sound credits</h2><p>Hold the little house for one second to leave a game. Photos were cropped and resized; recordings were trimmed.</p>';
    for (const it of ITEMS) { it.photos.forEach(p => { h += line(cap(it.name) + ' photo', p.credit); }); if (it.sound) h += line(cap(it.name) + ' sound', it.sound.credit); if (it.voice) h += line('Word "' + it.name + '"', it.voice.credit); if (it.zh) h += line('Mandarin word "' + it.han + '"', it.zh.credit); }
    h += '<p>Button sounds: SFX Kit by Wyzowl, CC0 1.0.</p>' + (M.note ? '<p>' + esc(M.note) + '</p>' : '');
    d.innerHTML = h; const x = $('div', 'x', d); x.textContent = '\u00d7'; x.addEventListener('click', () => d.remove());
  }

  window.__state = () => ({ scene: sceneName, items: ITEMS.length, animals: ANIMALS.length, foods: FOODS.length, voiced: VOICED.length, audio: Snd.state, loaded: Snd.loaded, errs: window.__errs || 0 });
  window.__go = n => ({ home, fireworks, hills, peek, find, listen, paint, bubbles, parade, feed, wipe, pairs, animals: () => look(ANIMALS), foods: () => look(FOODS) }[n] || home)();
  window.addEventListener('error', () => { window.__errs = (window.__errs || 0) + 1; });
  home();
})();
