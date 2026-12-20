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
  const ORDER = Object.keys(CATALOG);
  const M = window.MANIFEST || { items: [] };
  const ITEMS = [];
  for (const id of ORDER) {
    const m = (M.items || []).find(x => x.id === id);
    if (!m || !m.photos || !m.photos.length) continue;
    const c = CATALOG[id];
    ITEMS.push({ id, type: c.type, name: c.name || id, a: c.a === undefined ? 'a' : c.a, plural: !!c.plural, photos: m.photos, sound: m.sound || null, voice: m.voice || null, p: Math.floor(Math.random() * m.photos.length) });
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
    return { load, unlock, play, hush, get state() { return ac ? ac.state : 'none'; }, get loaded() { return Object.keys(bufs).length; } };
  })();
  const SFX = n => 'sfx/' + n + '.mp3';
  for (const n of ['ding', 'pluck', 'whoosh', 'tick', 'success', 'pop_s', 'pop_m', 'pop_l', 'pop_in']) Snd.load(SFX(n));
  for (const it of ITEMS) { if (it.sound) Snd.load(it.sound.src); if (it.voice) Snd.load(it.voice.src); }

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
  document.addEventListener('contextmenu', e => e.preventDefault());

  // ---------- spoken words: slow and warm, one thing at a time ----------
  const Speech = (() => {
    const ok = 'speechSynthesis' in window; let voice = null;
    function choose() {
      if (!ok) return; const vs = speechSynthesis.getVoices();
      const pref = ['Samantha', 'Ava', 'Allison', 'Karen', 'Moira', 'Google US English', 'Microsoft Aria', 'Microsoft Jenny'];
      voice = null; for (const p of pref) { voice = vs.find(v => v.name.includes(p) && /^en/i.test(v.lang)); if (voice) break; }
      if (!voice) voice = vs.find(v => /^en[-_]US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
    }
    if (ok) { choose(); try { speechSynthesis.onvoiceschanged = choose; } catch (e) {} }
    function say(text) {
      return new Promise(res => {
        if (!ok || !text) return res();
        let done = false; const fin = () => { if (!done) { done = true; res(); } };
        try {
          speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(text); if (voice) u.voice = voice;
          u.rate = 0.8; u.pitch = 1.15; u.volume = 1; u.onend = fin; u.onerror = fin;
          speechSynthesis.speak(u);
        } catch (e) { fin(); }
        setTimeout(fin, 900 + text.length * 95); // some browsers never report the end
      });
    }
    function stop() { if (ok) try { speechSynthesis.cancel(); } catch (e) {} }
    function prime() { if (!ok) return; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {} }
    return { say, stop, prime };
  })();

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
    if (it.voice && !text) { const d = Snd.play(it.voice.src, { g: 'word', vol: 1 }); if (d) { await sleep(d * 1000 + 200, tk); return; } }
    await say(text || cap(it.name) + '!', tk);
  }
  function photo(it, advance) { if (advance) it.p = (it.p + 1) % it.photos.length; return U(it.photos[it.p].src); }
  function card(it, cls, parent, advance) {
    const c = $('div', 'card enter ' + (cls || ''), parent); const im = $('img', '', c); im.alt = it.name; im.src = photo(it, advance); c.item = it;
    requestAnimationFrame(() => requestAnimationFrame(() => c.classList.remove('enter')));
    return c;
  }
  function pulse(el) { el.classList.add('pulse'); setTimeout(() => el.classList.remove('pulse'), 420); }
  function button(cls, icon, parent, fn) { const b = $('div', 'btn ' + cls, parent); b.innerHTML = icon; b.addEventListener('click', e => { e.stopPropagation(); Snd.play(SFX('tick'), { vol: 0.5 }); fn(); }); return b; }

  // ---------- scenes ----------
  let sceneEl = null, sceneName = 'home', cleanup = null;
  function open(name, build) {
    gen++; Speech.stop(); Snd.hush(); if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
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
        c.addEventListener('click', () => { Snd.play(SFX('tick'), { vol: 0.5 }); pulse(c); setTimeout(fn, 180); });
      };
      const A = n => ANIMALS[n % Math.max(1, ANIMALS.length)];
      if (ITEMS.length >= 3) tile(A(0), ICON.bubble, () => bubbles());
      if (ITEMS.length >= 3) tile(A(1), ICON.walk, () => parade());
      if (ANIMALS.length && FOODS.length >= 3) tile(A(3), ICON.feed, () => feed());
      if (ITEMS.length >= 2) { const before = g.children.length; tile(A(5), ICON.spark, () => wipe()); const c = g.children[before]; if (c) { const h = $('div', 'half', c); c.appendChild(c.querySelector('.badge')); } }
      if (ITEMS.length >= 3) tile(A(4), ICON.pair, () => pairs());
      if (ANIMALS.length) tile(A(6), ICON.ear, () => look(ANIMALS));
      if (FOODS.length) tile(FOODS[0], ICON.ear, () => look(FOODS));
      if (ANIMALS.length) { const before = g.children.length; tile(A(7), ICON.eye, () => peek()); const c = g.children[before]; if (c) { c.classList.add('peeking'); $('div', 'curt l', c); $('div', 'curt r', c); c.appendChild(c.querySelector('.badge')); } }
      if (ITEMS.length >= 3) tile(A(2), ICON.find, () => find());
      if (VOICED.length >= 3) tile(VOICED[VOICED.length > 3 ? 3 : 0], '<svg viewBox="0 0 24 24" fill="none" stroke="#3b3a36" stroke-width="2.4" stroke-linecap="round"><path d="M7 9a5 5 0 1110 0c0 3-3 3.500-3 6.500a2.500 2.500 0 01-5 0"/><path d="M10 9a2 2 0 014 0"/></svg>', () => listen());
      tile(null, '', () => paint(), 'paint');
    });
  }

  // look and listen: one big photo, its name, its real sound; the arrow brings the next one
  function look(deck) {
    let i = -1, cur = null, cardEl = null, touched = null;
    open('look', (el, tk) => {
      const next = button('next', ICON.next, el, () => show());
      async function present(first) {
        const me = cur, mine = () => me === cur && touched !== me;
        await sleep(first ? 700 : 500, tk); if (!mine()) return;
        await nameOf(cur, tk); if (!mine()) return;
        await sleep(350, tk); if (!mine()) return; pulse(cardEl);
        await voiceOf(cur, tk); if (!mine()) return;
        if (cur.type === 'food') await say('Yum yum!', tk);
      }
      function show() {
        i = (i + 1) % deck.length; cur = deck[i]; touched = null; Speech.stop(); Snd.hush();
        if (cardEl) { const o = cardEl; o.classList.add('enter'); o.style.pointerEvents = 'none'; setTimeout(() => o.remove(), 450); }
        const c = cardEl = card(cur, 'big', el, true), it = cur; el.appendChild(next);
        // a tap never waits: the picture changes to another photo of the same thing and it speaks at once
        c.addEventListener('pointerdown', () => { if (c !== cardEl) return; touched = it; pulse(c); const m = mid(c); burst(m.x, m.y, 6); if (it.photos.length > 1) c.querySelector('img').src = photo(it, true); shout(it, tk); });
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
        c.addEventListener('click', () => {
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

  // shared by the two guessing games: lays out 2 to 4 photo cards that fit the screen
  function layout(row, n) {
    const W = innerWidth, H = innerHeight, land = W >= H;
    let cols = land ? n : (n <= 2 ? 1 : 2); if (land && n === 4 && W / H < 1.6) cols = 2;
    const rows = Math.ceil(n / cols), gap = Math.min(W, H) * 0.035;
    let cw = (W * 0.9 - gap * (cols - 1)) / cols, ch = cw * 0.75; const maxH = (H * (land ? 0.72 : 0.78) - gap * (rows - 1)) / rows;
    if (ch > maxH) { ch = maxH; cw = ch / 0.75; }
    row.style.setProperty('--cw', cw + 'px'); row.style.setProperty('--ch', ch + 'px'); row.style.maxWidth = (cw * cols + gap * (cols - 1) + 2) + 'px'; row.style.padding = '0';
  }
  // Picks a target she has not just had, and other pictures of the same kind to sit next to it.
  function draw(pool, n, last) {
    const fav = pool.filter(i => ['elephant', 'giraffe', 'dog', 'cat'].includes(i.id));
    let t; do { t = (fav.length && Math.random() < 0.35) ? pick(fav) : pick(pool); } while (pool.length > 1 && t === last);
    const same = shuffle(pool.filter(i => i !== t && i.type === t.type)), other = shuffle(pool.filter(i => i !== t && i.type !== t.type));
    return { target: t, cards: shuffle([t].concat(same.concat(other).slice(0, n - 1))) };
  }
  function guessing(name, pool, ask, wrongLine, rightLine, extraBtn) {
    open(name, (el, tk) => {
      let n = 2, streak = 0, misses = 0, last = null, state = 'busy', idle = 0, row = null, target = null, turn = 0;
      const asking = repeat => { const my = ++turn; return ask(target, tk, repeat, () => my === turn); };
      const again = extraBtn ? button('again', ICON.ear, el, () => { if (state === 'wait') run(() => asking(true)); }) : null;
      async function right(c) {
        state = 'busy'; turn++; clearInterval(idle); streak++;
        for (const o of row.children) if (o !== c) o.classList.add('dim'); c.classList.add('yes'); Snd.play(SFX('ding'), { vol: 0.45 }); { const m = mid(c); burst(m.x, m.y, 16); }
        await sleep(500, tk); await say(rightLine(target), tk); await voiceOf(target, tk); await sleep(900, tk);
        if (misses === 0 && streak >= 2 && n < Math.min(4, pool.length)) { n++; streak = 0; } else if (misses >= 2 && n > 2) { n--; streak = 0; }
        round();
      }
      async function wrong(c) {
        misses++; c.classList.remove('no'); void c.offsetWidth; c.classList.add('no'); const my = ++turn;
        await wrongLine(c.item, target, tk, () => my === turn);
      }
      function round() {
        state = 'busy'; misses = 0; clearInterval(idle);
        if (row) { const o = row; o.style.transition = 'opacity .4s'; o.style.opacity = 0; setTimeout(() => o.remove(), 420); }
        const d = draw(pool, n, last); target = last = d.target; const r = row = $('div', 'row', el); layout(r, d.cards.length);
        for (const it of d.cards) { const c = card(it, 'choice', r, true); c.addEventListener('click', () => { if (state !== 'wait' || r !== row) return; run(() => it === target ? right(c) : wrong(c)); }); }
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
  // find it: "Where is the elephant?" A wrong tap just names what she touched and asks again.
  function find() {
    guessing('find', ITEMS,
      async (t, tk) => { await say(whereIs(t), tk); },
      async (it, t, tk, ok) => { await say(thatsA(it), tk); if (!ok()) return; await sleep(300, tk); if (!ok()) return; await say(whereIs(t), tk); },
      t => pick(['Yes! ' + cap(the(t)) + '!', 'You found ' + the(t) + '!', 'There ' + (t.plural ? 'are ' : 'is ') + the(t) + '!']));
  }
  // who says that: hear a real animal, find its picture. A wrong tap lets her hear that animal instead.
  function listen() {
    guessing('listen', VOICED,
      async (t, tk, repeat, ok) => { await voiceOf(t, tk); if (!ok()) return; if (!repeat) await say('Who says that?', tk); },
      async (it, t, tk, ok) => { await voiceOf(it, tk); if (!ok()) return; await say(thatsA(it), tk); if (!ok()) return; await sleep(500, tk); if (!ok()) return; await voiceOf(t, tk); },
      t => pick(['Yes! ' + cap(the(t)) + '!', "That's " + the(t) + '!']), true);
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
      cv.addEventListener('pointerdown', e => { e.preventDefault(); const p = P(e); pts.set(e.pointerId, p); seg(p, { x: p.x + 0.1, y: p.y }); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
      cv.addEventListener('pointermove', e => { const a = pts.get(e.pointerId); if (!a) return; const b = P(e); seg(a, b); pts.set(e.pointerId, b); });
      const up = e => pts.delete(e.pointerId); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      cv.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
      const pal = $('div', 'pal', el); const dots = [];
      COLS.forEach(c => { const d = $('div', 'dot' + (c === col ? ' sel' : ''), pal); d.style.background = c; dots.push(d); d.addEventListener('click', () => { col = c; dots.forEach(o => o.classList.toggle('sel', o === d)); Snd.play(SFX('tick'), { vol: 0.5 }); }); });
      const w = $('div', 'dot wipe', pal); w.innerHTML = ICON.wipe; w.addEventListener('click', () => { Snd.play(SFX('whoosh'), { vol: 0.35 }); cv.style.transition = 'opacity .5s'; cv.style.opacity = 0; setTimeout(() => { cx.clearRect(0, 0, cv.width, cv.height); cv.style.opacity = 1; }, 520); });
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
  // Says a thing's name with the recorded word and then plays its own sound, at once and without waiting. Returns how long that takes (ms).
  function shout(it, tk) {
    Speech.stop(); let d = it.voice ? Snd.play(it.voice.src, { g: 'word', vol: 1 }) : 0;
    if (!d) { Speech.say(cap(it.name) + '!'); d = 0.9; }
    if (it.sound) setTimeout(() => { if (tk === gen) Snd.play(it.sound.src, { g: 'animal', vol: 0.85, max: 3 }); }, d * 1000 + 120);
    return d * 1000 + (it.sound ? 1600 : 200);
  }

  // pop the bubbles: photos float up in bubbles; a tap pops one, says its name and plays its sound.
  // Six pops fill the shelf, then one giant bubble comes that needs three taps.
  function bubbles() {
    open('bubbles', (el, tk) => {
      el.classList.add('sky');
      const shelf = $('div', 'shelf', el), GOAL = 6, live = []; for (let i = 0; i < GOAL; i++) $('div', 'slot', shelf);
      let raf = 0, lastT = performance.now(), nextSpawn = 0, got = 0, party = false, deck = shuffle(ITEMS), di = 0;
      const place = (o, t) => { o.el.style.transform = 'translate(' + (o.x - o.size / 2 + Math.sin(t / 900 + o.ph) * o.size * 0.12) + 'px,' + (o.y - o.size / 2) + 'px) scale(' + o.s + ')'; };
      function spawn(big) {
        if (di >= deck.length) { deck = shuffle(ITEMS); di = 0; }
        const it = big || deck[di++], m = Math.min(innerWidth, innerHeight), size = big ? m * 0.52 : m * (0.23 + Math.random() * 0.1);
        const b = $('div', 'bub', el); b.style.width = b.style.height = size + 'px'; const im = $('img', '', b); im.src = photo(it, true); im.alt = it.name; $('div', 'shine', b);
        const o = { el: b, it, size, s: 1, big: !!big, hits: big ? 3 : 1, ph: Math.random() * 6.28, x: big ? innerWidth / 2 : size / 2 + Math.random() * Math.max(1, innerWidth - size), y: innerHeight + size / 2, vy: -m * (big ? 0.22 : 0.09 + Math.random() * 0.06) };
        b.addEventListener('pointerdown', e => { e.preventDefault(); hit(o); });
        live.push(o); place(o, 0);
      }
      function hit(o) {
        if (o.dead) return; o.hits--; const c = mid(o.el);
        if (o.hits > 0) { Snd.play(SFX('pop_s'), { vol: 0.6, rate: 1.3 - o.hits * 0.15 }); o.s *= 1.12; burst(c.x, c.y, 6); return; }
        o.dead = true; live.splice(live.indexOf(o), 1); Snd.play(SFX(o.big ? 'pop_l' : pick(['pop_s', 'pop_m'])), { vol: 0.7 }); burst(c.x, c.y, o.big ? 28 : 12);
        o.el.classList.add('pop'); setTimeout(() => o.el.remove(), 260); shout(o.it, tk);
        if (o.big) { for (let i = 0; i < 5; i++) setTimeout(() => { if (tk === gen) spawn(); }, i * 160); party = false; got = 0; for (const s of shelf.children) { s.innerHTML = ''; s.classList.remove('full'); } return; }
        if (party) return;
        const s = shelf.children[got++]; if (s) { const im = $('img', '', s); im.src = photo(o.it); s.classList.add('full'); }
        if (got >= GOAL) { party = true; setTimeout(() => { if (tk !== gen) return; Snd.play(SFX('success'), { vol: 0.5 }); const fav = ITEMS.filter(i => ['elephant', 'giraffe', 'dog', 'cat'].includes(i.id)); spawn(pick(fav.length ? fav : ITEMS)); }, 900); }
      }
      function frame(t) {
        if (tk !== gen) return; const dt = Math.min(50, t - lastT) / 1000; lastT = t;
        if (t > nextSpawn && live.length < 5 && !live.some(o => o.big)) { spawn(); nextSpawn = t + 800 + Math.random() * 700; }
        for (let i = live.length - 1; i >= 0; i--) { const o = live[i]; o.y += o.vy * dt; if (o.big && o.y < innerHeight * 0.45) o.y = innerHeight * 0.45; if (o.y < -o.size) { o.el.remove(); live.splice(i, 1); continue; } place(o, t); }
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame); cleanup = () => cancelAnimationFrame(raf);
      run(async () => { await sleep(500, tk); await say('Pop the bubbles!', tk); });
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
        c.addEventListener('click', () => { if (done && c === cardEl) { pulse(c); const m = mid(c); burst(m.x, m.y, 6); const im = c.querySelector('img'); im.src = photo(it, true); const ms = shout(it, tk); clearTimeout(auto); auto = setTimeout(() => { if (tk === gen) round(); }, ms + 2400); } });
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
      function tap(c) {
        if (c.classList.contains('done')) { shout(c.item, tk); return; }
        if (c.classList.contains('up')) return;
        if (openC.length === 2) { clearTimeout(lock); for (const o of openC) o.classList.remove('up'); openC = []; }
        c.classList.add('up'); Snd.play(SFX('tick'), { vol: 0.5 }); openC.push(c);
        if (openC.length === 1) { word(c.item); return; }
        const a = openC[0], b = openC[1];
        if (a.item !== b.item) { word(c.item); lock = setTimeout(() => { if (tk !== gen) return; for (const o of openC) o.classList.remove('up'); openC = []; }, 1300); return; }
        openC = []; matched++; a.classList.add('done'); b.classList.add('done'); const all = matched >= n;
        setTimeout(() => { if (tk !== gen) return; Snd.play(SFX('ding'), { vol: 0.45 }); for (const x of [a, b]) { const m = mid(x); burst(m.x, m.y, 10); } shout(a.item, tk); }, 350);
        if (all) run(async () => {
          await sleep(2300, tk); Snd.play(SFX('success'), { vol: 0.5 }); burst(innerWidth / 2, innerHeight / 2, 30);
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
    for (const it of ITEMS) { it.photos.forEach(p => { h += line(cap(it.name) + ' photo', p.credit); }); if (it.sound) h += line(cap(it.name) + ' sound', it.sound.credit); if (it.voice) h += line('Word "' + it.name + '"', it.voice.credit); }
    h += '<p>Button sounds: SFX Kit by Wyzowl, CC0 1.0.</p>' + (M.note ? '<p>' + esc(M.note) + '</p>' : '');
    d.innerHTML = h; const x = $('div', 'x', d); x.textContent = '\u00d7'; x.addEventListener('click', () => d.remove());
  }

  window.__state = () => ({ scene: sceneName, items: ITEMS.length, animals: ANIMALS.length, foods: FOODS.length, voiced: VOICED.length, audio: Snd.state, loaded: Snd.loaded, errs: window.__errs || 0 });
  window.__go = n => ({ home, peek, find, listen, paint, bubbles, parade, feed, wipe, pairs, animals: () => look(ANIMALS), foods: () => look(FOODS) }[n] || home)();
  window.addEventListener('error', () => { window.__errs = (window.__errs || 0) + 1; });
  home();
})();
