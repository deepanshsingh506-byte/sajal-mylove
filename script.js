/* =====================================================================
   Happy Birthday — a cinematic romantic experience
   script.js  ·  vanilla JS, no dependencies

   ╔══════════════════════════════════════════════════════════════════╗
   ║                                                                    ║
   ║   ❤  EDIT EVERYTHING IN THE  CONFIG  BLOCK BELOW  ❤               ║
   ║   You never need to touch anything past it.                        ║
   ║                                                                    ║
   ╚══════════════════════════════════════════════════════════════════╝
   ===================================================================== */

const CONFIG = {

  /* ----------------------------------------------------------------
     1. HER NAME  — shown on the loading screen
     ---------------------------------------------------------------- */
  name: "Sajal",

  /* ----------------------------------------------------------------
     2. CANDLES  — how many candles sit on the cake
     ---------------------------------------------------------------- */
  candleCount: 5,

  /* ----------------------------------------------------------------
     3. PHOTOS  — the memory gallery (Scene 3).
        photo1 is reserved for the letter, so the gallery shows 2–10.
     ---------------------------------------------------------------- */
  photos: [
    { src: "photos/photo2.jpg" },
    { src: "photos/photo3.jpg" },
    { src: "photos/photo4.jpg" },
    { src: "photos/photo5.jpg" },
    { src: "photos/photo6.jpg" },
    { src: "photos/photo7.jpg" },
    { src: "photos/photo8.jpg" },
    { src: "photos/photo9.jpg" },
    { src: "photos/photo10.jpg" },
  ],

  /* ----------------------------------------------------------------
     3b. LETTER PHOTO  — the first photo, shown tucked into the letter
     ---------------------------------------------------------------- */
  letterPhoto: "photos/photo1.jpg",

  /* ----------------------------------------------------------------
     4. THE LETTER  — the message. It types out letter by letter.
        Line breaks are kept.
     ---------------------------------------------------------------- */
  letterTo: "My dearest Sajal,",
  birthdayMessage:
`We haven't known each other for that long, but the little time we've spent together has been really nice, and I'm genuinely glad I got the chance to know you.

I may not know everything about you yet, but I'd genuinely love to know more — your good days, your bad days, and even those random thoughts that cross your mind.`,
  letterFrom: "— always yours",

  /* ----------------------------------------------------------------
     5. FINAL SCREEN  — the closing words
     ---------------------------------------------------------------- */
  finalTitle: "Happy Birthday Sajal ❤️",
  finalSubtitle: "Thank you for being part of my life",

  /* ----------------------------------------------------------------
     5b. THE SECRET BOUQUET  — the twist door now opens, on this very
         page, into a bouquet that assembles itself with a note.
         (bouquetURL is optional: if set, a tiny "see the digital
          bouquet" link appears under the note. Leave "" to hide it.)
     ---------------------------------------------------------------- */
  bouquetURL: "https://digibouquet.vercel.app/bouquet/f4c913e4-75cb-4750-80c5-3cae90f768f9",

  /* ----------------------------------------------------------------
     5c. THE NOTE  — the little card that floats in and attaches to
         the bouquet. Keep the line breaks; they are preserved.
     ---------------------------------------------------------------- */
  noteTo: "Dear Sajal",
  noteBody:
`I may not be the first person to wish you, but I just wanted to be the one who makes you smile a little today.`,
  noteSignoff: "Sincerely,",
  noteFrom: "Deepansh 😊🤭",

  /* ----------------------------------------------------------------
     6. MUSIC  — the song plays softly in the background, on loop.
        It starts on the first tap.
     ---------------------------------------------------------------- */
  SONG_URL: "song.mp3",

  /* ----------------------------------------------------------------
     7. PACING  (milliseconds) — tweak only if you want to
     ---------------------------------------------------------------- */
  typeSpeed: 34,          // typewriter speed per character
  photoInterval: 1700,    // gap between photos appearing
  wishPause: 2400,        // pause on "Wish granted" before memories
};

/* ╚════════════ END OF CONFIG — happy editing! ════════════════════╝ */



/* =====================================================================
   FROM HERE DOWN IS THE ENGINE — no need to edit.
   ===================================================================== */

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------------------------------------------------------------------
   AUDIO  — starts on the first interaction, with a mute toggle
   --------------------------------------------------------------------- */
const Music = (() => {
  const el = $('#bgm');
  const btn = $('#muteBtn');
  let ready = false;

  function init() {
    if (!CONFIG.SONG_URL) return;                 // no song configured
    el.src = CONFIG.SONG_URL;
    el.volume = 0;
    ready = true;
  }
  function start() {
    if (!ready) return;
    btn.classList.remove('is-hidden');
    el.play().then(() => fade(0.4)).catch(() => {/* ignored until gesture */});
  }
  function fade(to, dur = 1400) {
    const from = el.volume, t0 = performance.now();
    (function step(t) {
      const k = clamp((t - t0) / dur, 0, 1);
      el.volume = from + (to - from) * k;
      if (k < 1) requestAnimationFrame(step);
    })(performance.now());
  }
  btn.addEventListener('click', () => {
    el.muted = !el.muted;
    btn.classList.toggle('muted', el.muted);
    btn.setAttribute('aria-pressed', String(el.muted));
    btn.setAttribute('aria-label', el.muted ? 'Unmute music' : 'Mute music');
  });
  return { init, start };
})();


/* ---------------------------------------------------------------------
   CANVAS SETUP  — two layers, DPR-aware, drawn in CSS pixels
   --------------------------------------------------------------------- */
function setupCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);       // draw using CSS px
  }
  resize();
  addEventListener('resize', resize);
  return ctx;
}
const skyCtx = setupCanvas($('#sky'));
const fxCtx  = setupCanvas($('#fx'));


/* ---------------------------------------------------------------------
   NIGHT SKY  — twinkling stars + slow drifting motes, gentle parallax
   --------------------------------------------------------------------- */
const Sky = (() => {
  let stars = [], motes = [];
  let px = 0, py = 0;                              // parallax offset

  function build() {
    const count = REDUCED ? 70 : Math.round(innerWidth * innerHeight / 5200);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      r: rand(0.3, 1.5),
      base: rand(0.2, 0.8),
      amp: rand(0.1, 0.5),
      sp: rand(0.6, 2),
      ph: rand(0, Math.PI * 2),
      depth: rand(0.2, 1),
    }));
    const mCount = REDUCED ? 0 : 26;
    motes = Array.from({ length: mCount }, () => spawnMote(true));
  }
  function spawnMote(initial) {
    return {
      x: Math.random() * innerWidth,
      y: initial ? Math.random() * innerHeight : innerHeight + 10,
      r: rand(1, 2.6),
      vy: rand(-0.18, -0.5),
      vx: rand(-0.12, 0.12),
      a: rand(0.15, 0.5),
      tone: Math.random() < 0.5 ? '255,208,221' : '200,179,236',
    };
  }
  // subtle parallax from pointer / device tilt
  if (!REDUCED) {
    addEventListener('pointermove', e => {
      px = (e.clientX / innerWidth - 0.5) * 18;
      py = (e.clientY / innerHeight - 0.5) * 18;
    }, { passive: true });
    addEventListener('deviceorientation', e => {
      if (e.gamma != null) { px = clamp(e.gamma, -30, 30) * 0.5; py = clamp(e.beta - 45, -30, 30) * 0.3; }
    }, true);
  }

  function render(t) {
    skyCtx.clearRect(0, 0, innerWidth, innerHeight);
    // stars
    for (const s of stars) {
      const a = REDUCED ? s.base : s.base + Math.sin(t * 0.001 * s.sp + s.ph) * s.amp;
      skyCtx.globalAlpha = clamp(a, 0, 1);
      skyCtx.beginPath();
      skyCtx.arc(s.x + px * s.depth, s.y + py * s.depth, s.r, 0, Math.PI * 2);
      skyCtx.fillStyle = '#fff';
      skyCtx.fill();
    }
    // drifting motes
    for (const m of motes) {
      m.x += m.vx; m.y += m.vy;
      if (m.y < -10) Object.assign(m, spawnMote(false));
      skyCtx.globalAlpha = m.a;
      skyCtx.beginPath();
      skyCtx.arc(m.x + px * 0.6, m.y + py * 0.6, m.r, 0, Math.PI * 2);
      skyCtx.fillStyle = `rgba(${m.tone},1)`;
      skyCtx.shadowBlur = 8; skyCtx.shadowColor = `rgba(${m.tone},0.8)`;
      skyCtx.fill(); skyCtx.shadowBlur = 0;
    }
    skyCtx.globalAlpha = 1;
  }
  addEventListener('resize', build);
  return { build, render };
})();


/* ---------------------------------------------------------------------
   FX PARTICLES  — smoke, sparkles, confetti, hearts, fireworks
   One array, one update/draw pass for performance.
   --------------------------------------------------------------------- */
const FX = (() => {
  let parts = [];
  const G = 0.12;                                  // gravity

  const HEART_PATH = (() => {
    const p = new Path2D();
    p.moveTo(0, 3);
    p.bezierCurveTo(0, 1, -2, -1.5, -5, -1.5);
    p.bezierCurveTo(-9, -1.5, -9, 3.2, -9, 3.2);
    p.bezierCurveTo(-9, 6, -5, 9, 0, 12);
    p.bezierCurveTo(5, 9, 9, 6, 9, 3.2);
    p.bezierCurveTo(9, 3.2, 9, -1.5, 5, -1.5);
    p.bezierCurveTo(2, -1.5, 0, 1, 0, 3);
    return p;
  })();

  function add(p) { parts.push(p); }

  /* — smoke puff rising from a blown candle — */
  function smoke(x, y) {
    const n = REDUCED ? 4 : 9;
    for (let i = 0; i < n; i++) add({
      kind: 'smoke', x: x + rand(-3, 3), y,
      vx: rand(-0.3, 0.3), vy: rand(-0.6, -1.3),
      r: rand(3, 7), grow: rand(0.06, 0.14),
      a: rand(0.35, 0.6), life: 1, decay: rand(0.006, 0.012),
    });
  }
  /* — sparkle burst (the wish moment) — */
  function sparkle(x, y, count) {
    const n = REDUCED ? 18 : (count || 60);
    for (let i = 0; i < n; i++) {
      const ang = rand(0, Math.PI * 2), sp = rand(1, 7);
      add({
        kind: 'spark', x, y,
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        r: rand(1, 3), a: 1, decay: rand(0.012, 0.03),
        tone: ['255,210,122', '255,159,192', '255,244,239', '200,179,236'][i % 4],
      });
    }
  }
  /* — confetti rain — */
  function confetti(burst) {
    const n = REDUCED ? 30 : (burst || 80);
    const cols = ['255,159,192', '230,176,154', '200,179,236', '255,210,122', '255,244,239'];
    for (let i = 0; i < n; i++) add({
      kind: 'confetti',
      x: rand(0, innerWidth), y: rand(-40, -5),
      vx: rand(-1, 1), vy: rand(1.5, 3.5),
      r: rand(3, 6), rot: rand(0, 6.28), vr: rand(-0.2, 0.2),
      a: 1, decay: 0, life: rand(200, 360),
      tone: cols[i % cols.length], shape: Math.random() < 0.5 ? 'rect' : 'tri',
    });
  }
  /* — hearts floating up — */
  function hearts(n) {
    const c = REDUCED ? 6 : (n || 14);
    for (let i = 0; i < c; i++) add({
      kind: 'heart',
      x: rand(0, innerWidth), y: innerHeight + rand(0, 60),
      vx: rand(-0.4, 0.4), vy: rand(-1, -2.2),
      s: rand(0.6, 1.6), sway: rand(0, 6.28), swSp: rand(0.02, 0.05),
      a: rand(0.6, 1), decay: rand(0.003, 0.006),
      tone: ['255,159,192', '230,176,154', '255,208,221'][i % 3],
    });
  }
  /* — a single firework: rocket that explodes — */
  function firework() {
    const tx = rand(innerWidth * 0.2, innerWidth * 0.8);
    const ty = rand(innerHeight * 0.18, innerHeight * 0.5);
    add({
      kind: 'rocket', x: tx, y: innerHeight, tx, ty,
      vy: -(rand(7, 10)), a: 1,
      tone: ['255,159,192', '255,210,122', '200,179,236', '255,244,239'][Math.floor(rand(0, 4))],
    });
  }
  function explode(x, y, tone) {
    const n = REDUCED ? 26 : 56;
    for (let i = 0; i < n; i++) {
      const ang = (Math.PI * 2 * i) / n, sp = rand(2, 6);
      add({
        kind: 'spark', x, y,
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        r: rand(1.5, 3), a: 1, decay: rand(0.01, 0.02), gravity: true, tone,
      });
    }
  }

  function render() {
    fxCtx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];

      if (p.kind === 'smoke') {
        p.x += p.vx; p.y += p.vy; p.r += p.grow; p.a -= p.decay;
        if (p.a <= 0) { parts.splice(i, 1); continue; }
        fxCtx.globalAlpha = p.a;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        fxCtx.fillStyle = 'rgba(210,210,220,1)';
        fxCtx.fill();

      } else if (p.kind === 'spark') {
        p.x += p.vx; p.y += p.vy;
        if (p.gravity) p.vy += G;
        p.vx *= 0.98; p.vy *= 0.98; p.a -= p.decay;
        if (p.a <= 0) { parts.splice(i, 1); continue; }
        fxCtx.globalAlpha = clamp(p.a, 0, 1);
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        fxCtx.fillStyle = `rgba(${p.tone},1)`;
        fxCtx.shadowBlur = 10; fxCtx.shadowColor = `rgba(${p.tone},0.9)`;
        fxCtx.fill(); fxCtx.shadowBlur = 0;

      } else if (p.kind === 'confetti') {
        p.x += p.vx; p.y += p.vy; p.vy += 0.02; p.rot += p.vr; p.life--;
        if (p.y > innerHeight + 30 || p.life <= 0) { parts.splice(i, 1); continue; }
        fxCtx.globalAlpha = 1;
        fxCtx.save();
        fxCtx.translate(p.x, p.y); fxCtx.rotate(p.rot);
        fxCtx.fillStyle = `rgba(${p.tone},1)`;
        if (p.shape === 'rect') fxCtx.fillRect(-p.r / 2, -p.r, p.r, p.r * 2);
        else { fxCtx.beginPath(); fxCtx.moveTo(0, -p.r); fxCtx.lineTo(p.r, p.r); fxCtx.lineTo(-p.r, p.r); fxCtx.closePath(); fxCtx.fill(); }
        fxCtx.restore();

      } else if (p.kind === 'heart') {
        p.sway += p.swSp;
        p.x += p.vx + Math.sin(p.sway) * 0.6; p.y += p.vy; p.a -= p.decay;
        if (p.a <= 0 || p.y < -20) { parts.splice(i, 1); continue; }
        fxCtx.globalAlpha = clamp(p.a, 0, 1);
        fxCtx.save();
        fxCtx.translate(p.x, p.y); fxCtx.scale(p.s, p.s);
        fxCtx.fillStyle = `rgba(${p.tone},1)`;
        fxCtx.shadowBlur = 12; fxCtx.shadowColor = `rgba(${p.tone},0.8)`;
        fxCtx.fill(HEART_PATH); fxCtx.shadowBlur = 0;
        fxCtx.restore();

      } else if (p.kind === 'rocket') {
        p.y += p.vy; p.vy += 0.12;
        fxCtx.globalAlpha = 1;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        fxCtx.fillStyle = `rgba(${p.tone},1)`;
        fxCtx.shadowBlur = 14; fxCtx.shadowColor = `rgba(${p.tone},1)`;
        fxCtx.fill(); fxCtx.shadowBlur = 0;
        if (p.y <= p.ty || p.vy >= 0) { explode(p.x, p.y, p.tone); parts.splice(i, 1); }
      }
    }
    fxCtx.globalAlpha = 1;
  }
  const count = () => parts.length;
  return { smoke, sparkle, confetti, hearts, firework, render, count };
})();


/* ---------------------------------------------------------------------
   MASTER LOOP  — drives both canvases
   --------------------------------------------------------------------- */
function loop(t) { Sky.render(t); FX.render(); requestAnimationFrame(loop); }


/* ---------------------------------------------------------------------
   SCENE CONTROLLER  — cinematic crossfades between full-screen scenes
   --------------------------------------------------------------------- */
const Scenes = (() => {
  let current = null;
  function show(id) {
    const next = $('#' + id);
    if (current && current !== next) {
      current.classList.add('is-leaving');
      const prev = current;
      setTimeout(() => { prev.classList.remove('is-active', 'is-leaving'); }, 1100);
    }
    next.classList.add('is-active');
    current = next;
  }
  return { show };
})();


/* ---------------------------------------------------------------------
   SCENE 1 + 2  — the cake and the wish
   --------------------------------------------------------------------- */
const Cake = (() => {
  const cake = $('#cake');
  const row = $('#candles');
  let lit = 0, busy = false, done = false, chain = null;

  function build() {
    row.innerHTML = '';
    const n = clamp(CONFIG.candleCount | 0, 1, 9);
    for (let i = 0; i < n; i++) {
      const c = document.createElement('div');
      c.className = 'candle';
      const f = document.createElement('div');
      f.className = 'flame';
      f.style.animationDelay = (Math.random() * -0.3) + 's';
      c.appendChild(f);
      row.appendChild(c);
    }
    lit = n; done = false;
  }

  // blow out the next still-lit candle and puff smoke
  function blowOne() {
    if (busy || done) return;
    clearTimeout(chain);
    const candle = $$('.candle:not(.out)', row).pop();   // rightmost remaining
    if (!candle) return;
    candle.classList.add('out');
    lit--;
    const f = $('.flame', candle).getBoundingClientRect();
    FX.smoke(f.left + f.width / 2, f.top + f.height / 2);
    if (lit <= 0) { finish(); return; }
    // forgiving: if she pauses, the rest gently follow
    chain = setTimeout(blowOne, 1300);
  }

  function finish() {
    if (done) return;
    done = true; busy = true;
    cake.classList.add('is-out');
    $('#tapHint').style.opacity = 0;

    // sparkle bloom at the cake
    const r = cake.getBoundingClientRect();
    FX.sparkle(r.left + r.width / 2, r.top + r.height / 2, 80);
    document.body.style.transition = 'filter 1.2s ease';
    document.body.style.filter = 'brightness(0.7)';

    // "Wish granted ✨"
    setTimeout(() => {
      $('#wishGranted').classList.add('show');
      FX.sparkle(innerWidth / 2, innerHeight / 2, 40);
    }, 500);

    // cinematic move to the memories
    setTimeout(() => {
      $('#wishGranted').classList.remove('show');
      document.body.style.filter = '';
      Scenes.show('scene3');
      Gallery.start();
    }, CONFIG.wishPause + 500);
  }

  function bind() {
    const tap = e => { e.preventDefault(); blowOne(); };
    cake.addEventListener('click', tap);
    cake.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); blowOne(); }
    });
  }
  return { build, bind };
})();


/* ---------------------------------------------------------------------
   SCENE 3  — the memory gallery (scrapbook pile)
   --------------------------------------------------------------------- */
const Gallery = (() => {
  const stage = $('#gallery');
  const cont = $('#toLetter');
  let started = false;

  function makeCard(photo, i) {
    const fig = document.createElement('figure');
    fig.className = 'photo';
    fig.style.setProperty('--rot', rand(-8, 8).toFixed(1) + 'deg');
    fig.style.setProperty('--dx', rand(-26, 26).toFixed(0) + 'px');
    fig.style.setProperty('--dy', rand(-18, 18).toFixed(0) + 'px');
    fig.style.zIndex = String(i + 1);

    if (photo && photo.src) {
      const img = document.createElement('img');
      img.alt = photo.caption || 'A memory';
      img.src = photo.src;
      img.onerror = () => { fig.classList.add('placeholder'); img.replaceWith(fill(photo.caption)); };
      fig.appendChild(img);
    } else {
      fig.classList.add('placeholder');
      fig.appendChild(fill(photo && photo.caption));
    }
    if (photo && photo.caption) {
      const cap = document.createElement('figcaption');
      cap.className = 'photo__caption';
      cap.textContent = photo.caption;
      fig.appendChild(cap);
    }
    return fig;
  }
  function fill(caption) {
    const d = document.createElement('div');
    d.className = 'ph-fill';
    d.textContent = caption || 'Add your photo here';
    return d;
  }

  function start() {
    if (started) return; started = true;

    // if no photos are configured yet, show a few elegant placeholders
    const list = CONFIG.photos.length ? CONFIG.photos
      : [{ caption: 'Add a photo of us' }, { caption: 'A favourite memory' }, { caption: 'Just you' }];

    list.forEach((photo, i) => {
      setTimeout(() => {
        const card = makeCard(photo, i);
        stage.appendChild(card);
        requestAnimationFrame(() => requestAnimationFrame(() => {
          card.classList.add('in');
          setTimeout(() => card.classList.add('settled'), 1100);
        }));
        // gentle sparkle as each memory lands
        const r = stage.getBoundingClientRect();
        FX.sparkle(r.left + r.width / 2, r.top + r.height / 2, 10);
        if (i === list.length - 1) setTimeout(() => cont.classList.remove('is-hidden'), 1400);
      }, i * CONFIG.photoInterval + 400);
    });
  }

  cont.addEventListener('click', () => { Scenes.show('scene4'); Letter.start(); });
  return { start };
})();


/* ---------------------------------------------------------------------
   SCENE 4  — the letter (typewriter) + floating hearts
   --------------------------------------------------------------------- */
const Letter = (() => {
  const target = $('#messageText');
  const sign = $('#letterFrom');
  const cont = $('#toFinale');
  let started = false, heartTimer = null;

  function start() {
    if (started) return; started = true;
    $('#letterTo').textContent = CONFIG.letterTo;
    sign.textContent = CONFIG.letterFrom;

    // load the featured photo (revealed once the message finishes)
    if (CONFIG.letterPhoto) {
      const pi = $('#letterPhotoImg');
      pi.src = CONFIG.letterPhoto;
      pi.alt = 'A favourite moment of ' + CONFIG.name;
    }

    setTimeout(floatHearts, 600);

    const text = CONFIG.birthdayMessage;
    if (REDUCED) { target.textContent = text; afterType(); return; }

    target.textContent = '';
    const caret = document.createElement('span');
    caret.className = 'caret';
    target.appendChild(caret);

    let i = 0;
    (function type() {
      if (i >= text.length) { caret.remove(); afterType(); return; }
      const ch = text[i++];
      caret.insertAdjacentText('beforebegin', ch);
      const delay = ch === ' ' ? CONFIG.typeSpeed * 0.5
        : ('.,!?\n'.includes(ch)) ? CONFIG.typeSpeed * 7
        : CONFIG.typeSpeed * rand(0.7, 1.3);
      setTimeout(type, delay);
    })();
  }

  function afterType() {
    sign.classList.add('show');
    // the photo gently drops into place "with" the letter
    const photo = $('#letterPhoto');
    if (photo && CONFIG.letterPhoto) setTimeout(() => photo.classList.add('show'), 300);
    setTimeout(() => cont.classList.remove('is-hidden'), 900);
  }

  // a few soft DOM hearts drifting up behind the card
  function floatHearts() {
    if (REDUCED) return;
    heartTimer = setInterval(() => {
      const h = document.createElement('div');
      h.className = 'float-heart';
      h.textContent = '❤';
      const size = rand(12, 26);
      h.style.fontSize = size + 'px';
      h.style.left = rand(8, 92) + 'vw';
      h.style.bottom = '-30px';
      h.style.filter = `drop-shadow(0 0 8px rgba(255,159,192,0.6))`;
      document.body.appendChild(h);
      h.animate([
        { transform: 'translateY(0) scale(0.6)', opacity: 0 },
        { transform: `translateY(-30vh) scale(1)`, opacity: 0.9, offset: 0.3 },
        { transform: `translateY(-92vh) scale(0.8)`, opacity: 0 },
      ], { duration: rand(6000, 9000), easing: 'ease-out' })
        .onfinish = () => h.remove();
    }, 900);
  }
  function stopHearts() { clearInterval(heartTimer); }

  cont.addEventListener('click', () => { stopHearts(); Scenes.show('scene5'); Finale.start(); });
  return { start };
})();


/* ---------------------------------------------------------------------
   SCENE 5  — the celebration  (+ the "wait, you missed something" twist)
   --------------------------------------------------------------------- */
const Finale = (() => {
  let started = false;
  function start() {
    if (started) return; started = true;
    $('#finaleTitle').textContent = CONFIG.finalTitle;
    $('#finaleSub').textContent = CONFIG.finalSubtitle;

    FX.confetti(REDUCED ? 40 : 120);
    FX.hearts(REDUCED ? 8 : 18);

    // the twist appears once she's had a moment to enjoy the "ending"
    const twist = $('#twistBtn');
    setTimeout(() => twist.classList.remove('is-hidden'), REDUCED ? 1200 : 4200);

    if (REDUCED) { FX.firework(); return; }

    // sustained, gentle celebration
    const fw = setInterval(() => { FX.firework(); if (Math.random() < 0.5) FX.firework(); }, 900);
    const cf = setInterval(() => FX.confetti(40), 2600);
    const ht = setInterval(() => FX.hearts(8), 2200);
    // ease off after a while so it doesn't run forever
    setTimeout(() => { clearInterval(fw); }, 16000);
    setTimeout(() => { clearInterval(cf); clearInterval(ht); }, 22000);
  }

  $('#twistBtn').addEventListener('click', () => {
    Scenes.show('scene6');
    Door.start();
  });
  return { start };
})();


/* ---------------------------------------------------------------------
   BOUQUET ART  — hand-built SVG flowers for the final reveal.
   Each function returns an <svg> string on a 0 0 200 200 canvas,
   centred at (100,100). Sized / positioned by CSS.
   --------------------------------------------------------------------- */
const Flowers = (() => {
  const TAU = Math.PI * 2;
  const rnd = (a, b) => a + Math.random() * (b - a);

  function pointedPetal(baseR, tipR, w, deg, fill, extra = '') {
    const bx = 100, by = 100;
    const d =
      `M ${bx},${by - baseR} ` +
      `C ${bx - w},${by - (baseR + tipR) * 0.55} ${bx - w * 0.55},${by - tipR + 7} ${bx},${by - tipR} ` +
      `C ${bx + w * 0.55},${by - tipR + 7} ${bx + w},${by - (baseR + tipR) * 0.55} ${bx},${by - baseR} Z`;
    return `<path d="${d}" fill="${fill}" transform="rotate(${deg} ${bx} ${by})" ${extra}/>`;
  }
  function roundPetal(baseR, tipR, w, deg, fill, extra = '') {
    const bx = 100, by = 100;
    const d =
      `M ${bx},${by - baseR} ` +
      `C ${bx - w},${by - baseR - 2} ${bx - w},${by - tipR + 4} ${bx},${by - tipR} ` +
      `C ${bx + w},${by - tipR + 4} ${bx + w},${by - baseR - 2} ${bx},${by - baseR} Z`;
    return `<path d="${d}" fill="${fill}" transform="rotate(${deg} ${bx} ${by})" ${extra}/>`;
  }
  function ring(n, fn, offset = 0) {
    let s = '';
    for (let i = 0; i < n; i++) s += fn(offset + (i * 360) / n, i);
    return s;
  }
  const wrap = (inner, id) =>
    `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="fl ${id}" preserveAspectRatio="xMidYMid meet">${inner}</svg>`;

  function sunflower() {
    const defs = `<defs>
      <radialGradient id="sfPet" cx="50%" cy="38%" r="65%">
        <stop offset="0%" stop-color="#ffe27a"/><stop offset="55%" stop-color="#fcc73a"/><stop offset="100%" stop-color="#f0a420"/>
      </radialGradient>
      <radialGradient id="sfCore" cx="50%" cy="45%" r="60%">
        <stop offset="0%" stop-color="#b3701f"/><stop offset="55%" stop-color="#8a4a16"/><stop offset="100%" stop-color="#4f2a0e"/>
      </radialGradient></defs>`;
    const back = ring(20, (deg) => pointedPetal(34, 92, 9, deg, '#e9991c', 'opacity="0.95" '), 9);
    const front = ring(20, (deg) => pointedPetal(30, 84, 11, deg, 'url(#sfPet)', 'stroke="#b9791a" stroke-width="0.8" stroke-opacity="0.5" '));
    let seeds = `<circle cx="100" cy="100" r="34" fill="url(#sfCore)"/><circle cx="100" cy="100" r="34" fill="none" stroke="#3a1f0a" stroke-width="1.4" stroke-opacity="0.5"/>`;
    for (let i = 0; i < 90; i++) {
      const a = i * 2.399963, r = 3.0 * Math.sqrt(i);
      if (r > 30) continue;
      const x = 100 + Math.cos(a) * r, y = 100 + Math.sin(a) * r;
      const c = i % 3 === 0 ? '#3a200c' : (i % 3 === 1 ? '#5e3413' : '#7a4a1d');
      seeds += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.5" fill="${c}"/>`;
    }
    return wrap(defs + back + front + seeds, 'sunflower');
  }

  function lily() {
    const defs = `<defs><radialGradient id="lilyPet" cx="50%" cy="78%" r="80%">
      <stop offset="0%" stop-color="#cfc4f2"/><stop offset="45%" stop-color="#9b91d8"/><stop offset="100%" stop-color="#6c63b6"/>
    </radialGradient></defs>`;
    let petals = '';
    for (let i = 0; i < 6; i++) {
      const deg = i * 60;
      petals += pointedPetal(8, 88, 17, deg, 'url(#lilyPet)', 'stroke="#4b4391" stroke-width="1" stroke-opacity="0.6" ');
      petals += `<line x1="100" y1="96" x2="100" y2="22" stroke="#5b52a0" stroke-width="1.1" stroke-opacity="0.45" transform="rotate(${deg} 100 100)"/>`;
      for (let k = 0; k < 5; k++) {
        const sy = 100 - rnd(20, 52), sx = 100 + rnd(-5, 5);
        petals += `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${rnd(0.9, 1.7).toFixed(1)}" fill="#5e2a63" opacity="0.8" transform="rotate(${deg} 100 100)"/>`;
      }
    }
    let stamens = '';
    for (let i = 0; i < 6; i++) {
      const deg = i * 60 + 30, len = 26, rad = (deg - 90) * Math.PI / 180;
      const ex = 100 + Math.cos(rad) * len, ey = 100 + Math.sin(rad) * len;
      stamens += `<line x1="100" y1="100" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="#cdbf6a" stroke-width="1.6"/>`;
      stamens += `<ellipse cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" rx="3" ry="1.8" fill="#e0a93a" transform="rotate(${deg} ${ex.toFixed(1)} ${ey.toFixed(1)})"/>`;
    }
    stamens += `<circle cx="100" cy="100" r="4.5" fill="#bda64a"/>`;
    return wrap(defs + petals + stamens, 'lily');
  }

  function peony() {
    let s = '';
    const rings = [
      { n: 9, base: 6, tip: 70, w: 22, col: '#f0a8ba', off: 0 },
      { n: 9, base: 6, tip: 58, w: 19, col: '#f3b3c2', off: 20 },
      { n: 8, base: 5, tip: 46, w: 17, col: '#ec9aae', off: 12 },
      { n: 7, base: 4, tip: 34, w: 15, col: '#e88aa1', off: 26 },
      { n: 6, base: 3, tip: 23, w: 13, col: '#e07e96', off: 8 },
    ];
    rings.forEach(r => { s += ring(r.n, (deg) => roundPetal(r.base, r.tip, r.w, deg, r.col, 'stroke="#d36f8a" stroke-width="0.6" stroke-opacity="0.4" '), r.off); });
    s += `<circle cx="100" cy="100" r="9" fill="#dd7d95"/>`;
    s += ring(5, (deg) => roundPetal(2, 12, 6, deg, '#e892a6'), 0);
    s += `<circle cx="100" cy="100" r="3.5" fill="#cf6e88"/>`;
    return wrap(s, 'peony');
  }

  function anemone() {
    const defs = `<defs><radialGradient id="anPet" cx="50%" cy="40%" r="70%">
      <stop offset="0%" stop-color="#dcebe6"/><stop offset="60%" stop-color="#bcd6d2"/><stop offset="100%" stop-color="#9cc0c2"/>
    </radialGradient></defs>`;
    let s = ring(7, (deg) => roundPetal(7, 78, 24, deg, 'url(#anPet)', 'stroke="#86acac" stroke-width="0.8" stroke-opacity="0.5" '));
    s += ring(7, (deg) => `<line x1="100" y1="94" x2="100" y2="34" stroke="#8fb0ae" stroke-width="0.7" stroke-opacity="0.4" transform="rotate(${deg} 100 100)"/>`);
    s += `<circle cx="100" cy="100" r="22" fill="#26314f"/><circle cx="100" cy="100" r="22" fill="none" stroke="#11182b" stroke-width="1.5"/>`;
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU, r = 17;
      s += `<circle cx="${(100 + Math.cos(a) * r).toFixed(1)}" cy="${(100 + Math.sin(a) * r).toFixed(1)}" r="1.7" fill="#4a5d86"/>`;
    }
    s += `<circle cx="100" cy="100" r="8" fill="#141a2e"/>`;
    return wrap(defs + s, 'anemone');
  }

  function poppy() {
    const defs = `<defs><radialGradient id="opPet" cx="50%" cy="42%" r="70%">
      <stop offset="0%" stop-color="#f7833f"/><stop offset="60%" stop-color="#ef5f24"/><stop offset="100%" stop-color="#d8431a"/>
    </radialGradient></defs>`;
    let s = ring(6, (deg) => roundPetal(8, 66, 27, deg, 'url(#opPet)', 'stroke="#c23c16" stroke-width="0.8" stroke-opacity="0.5" '), 0);
    s += ring(5, (deg) => roundPetal(6, 44, 22, deg, '#f0692c', 'stroke="#c23c16" stroke-width="0.6" stroke-opacity="0.4" '), 30);
    s += ring(5, (deg) => roundPetal(4, 26, 16, deg, '#ee5a22'), 12);
    s += `<circle cx="100" cy="100" r="12" fill="#f4b03a"/>`;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU, r = rnd(2, 9);
      s += `<circle cx="${(100 + Math.cos(a) * r).toFixed(1)}" cy="${(100 + Math.sin(a) * r).toFixed(1)}" r="1.4" fill="#b8651a"/>`;
    }
    return wrap(defs + s, 'poppy');
  }

  function leaf() {
    const defs = `<defs><linearGradient id="lf" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0%" stop-color="#2c5d36"/><stop offset="100%" stop-color="#3f7d49"/>
    </linearGradient></defs>`;
    const d = `M 100,182 C 78,150 70,96 86,40 C 90,28 96,18 100,12 C 104,18 110,28 114,40 C 130,96 122,150 100,182 Z`;
    let s = `<path d="${d}" fill="url(#lf)" stroke="#234c2c" stroke-width="1.2" stroke-opacity="0.6"/>`;
    s += `<path d="M 100,176 C 99,120 99,70 100,22" fill="none" stroke="#6fae6e" stroke-width="1.6" stroke-opacity="0.55"/>`;
    for (let i = 0; i < 5; i++) {
      const y = 150 - i * 28;
      s += `<path d="M 100,${y} Q ${88 - i},${y - 12} ${80 - i * 2},${y - 22}" fill="none" stroke="#5a9a5c" stroke-width="0.9" stroke-opacity="0.45"/>`;
      s += `<path d="M 100,${y} Q ${112 + i},${y - 12} ${120 + i * 2},${y - 22}" fill="none" stroke="#5a9a5c" stroke-width="0.9" stroke-opacity="0.45"/>`;
    }
    return wrap(defs + s, 'leaf');
  }

  function grass() {
    let s = '';
    const n = 5;
    for (let i = 0; i < n; i++) {
      const spread = (i - (n - 1) / 2) * 16;
      const cx = 100 + spread * 1.4, tipx = 100 + spread * 2.6, tipy = 40 + Math.abs(spread) * 0.6;
      s += `<path d="M 100,186 C ${100 + spread * 0.5},150 ${cx},110 ${tipx},${tipy}" fill="none" stroke="#bf95bb" stroke-width="1.5" stroke-opacity="0.85"/>`;
      for (let k = 1; k <= 6; k++) {
        const t = k / 7;
        const x = (1 - t) * (1 - t) * 100 + 2 * (1 - t) * t * cx + t * t * tipx;
        const y = (1 - t) * (1 - t) * 186 + 2 * (1 - t) * t * 110 + t * t * tipy;
        s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.6" fill="#caa0c6"/>`;
      }
    }
    return wrap(s, 'grass');
  }

  return { sunflower, lily, peony, anemone, poppy, leaf, grass };
})();


/* ---------------------------------------------------------------------
   SCENE 7  — the bouquet assembles itself, then the note floats in
   --------------------------------------------------------------------- */
const Bouquet = (() => {
  const scene  = $('#scene7');
  const stage  = $('#bouquetStage');
  const card   = $('#noteCard');
  const link   = $('#bouquetLink');
  const replay = $('#bouquetReplay');
  let built = false, started = false;

  // [ type, x%, y%, width%, settleRotate, z, flysInFrom ]
  const LAYOUT = [
    ['grass',     50, 60, 70,   0, 1, 'B'],
    ['leaf',      30, 30, 33,  -6, 2, 'T'],
    ['leaf',      58, 28, 33,   8, 2, 'T'],
    ['leaf',      19, 60, 38, -42, 3, 'L'],
    ['leaf',      81, 58, 40,  42, 3, 'R'],
    ['leaf',      34, 56, 35, -20, 3, 'BL'],
    ['leaf',      68, 54, 35,  22, 3, 'BR'],
    ['sunflower', 39, 20, 45,  -6, 5, 'TL'],
    ['sunflower', 66, 23, 44,   7, 5, 'TR'],
    ['peony',     39, 43, 37,   0, 6, 'L'],
    ['anemone',   67, 45, 31,   0, 6, 'R'],
    ['poppy',     64, 59, 29,   0, 7, 'BR'],
    ['lily',      45, 61, 41,   0, 8, 'BL'],
  ];
  // where each bloom flies in FROM (clears the viewport): [fx, fy, rot]
  const FROM = {
    TL: ['-95vw', '-75vh', -40], T: ['0vw', '-110vh', -12], TR: ['95vw', '-75vh', 40],
    L:  ['-110vw', '-8vh', -30], R: ['110vw', '-8vh', 30],
    BL: ['-90vw', '85vh', -35], B: ['0vw', '115vh', 8],   BR: ['90vw', '85vh', 35],
  };

  function build() {
    if (built) return; built = true;
    LAYOUT.forEach(([type, x, y, w, r, z, dir], i) => {
      const el = document.createElement('div');
      el.className = 'bloom';
      el.style.setProperty('--x', x + '%');
      el.style.setProperty('--y', y + '%');
      el.style.setProperty('--w', w + '%');
      el.style.setProperty('--r', r + 'deg');
      const [fx, fy, fr] = FROM[dir];
      el.style.setProperty('--fx', fx);
      el.style.setProperty('--fy', fy);
      el.style.setProperty('--fr', fr + 'deg');
      el.style.zIndex = String(z);
      el.innerHTML = Flowers[type]();
      stage.appendChild(el);
    });

    // fill in the note
    $('#noteTo').textContent = CONFIG.noteTo;
    $('#noteBody').textContent = CONFIG.noteBody;
    $('#noteSignoff').textContent = CONFIG.noteSignoff;
    $('#noteFrom').textContent = CONFIG.noteFrom;
    if (CONFIG.bouquetURL) link.href = CONFIG.bouquetURL; else link.remove();
  }

  function start() {
    if (started) return; started = true;
    build();
    scene.classList.add('lit');            // halo glows + gentle sway begins

    const blooms = $$('.bloom', stage)
      .sort((a, b) => (+a.style.zIndex) - (+b.style.zIndex)); // back to front
    const STEP = REDUCED ? 60 : 145;

    blooms.forEach((el, idx) => {
      setTimeout(() => {
        el.classList.add('assembled');
        if (!REDUCED || idx % 3 === 0) {
          const rect = el.getBoundingClientRect();
          FX.sparkle(rect.left + rect.width / 2, rect.top + rect.height * 0.4, REDUCED ? 6 : 9);
        }
      }, 220 + idx * STEP);
    });

    const settle = 220 + blooms.length * STEP + (REDUCED ? 150 : 650);

    // the note rises from below and attaches
    setTimeout(() => {
      card.classList.add('attached');
      if (!REDUCED) {
        const r = card.getBoundingClientRect();
        FX.sparkle(r.left + r.width / 2, r.top + 8, 24);
      }
    }, settle);

    // a soft final flourish + reveal the tiny controls
    setTimeout(() => {
      if (!REDUCED) { FX.hearts(10); FX.sparkle(innerWidth / 2, innerHeight * 0.42, 28); }
      if (CONFIG.bouquetURL) { link.classList.remove('is-hidden'); link.classList.add('show'); }
      replay.classList.remove('is-hidden');
      replay.classList.add('show');
    }, settle + 1100);
  }

  replay && replay.addEventListener('click', () => location.reload());
  return { build, start };
})();


/* ---------------------------------------------------------------------
   SCENE 6  — the secret door  → opens her bouquet
   --------------------------------------------------------------------- */
const Door = (() => {
  const stage = $('#doorStage');
  const hint = $('#doorHint');
  const eyebrow = $('#doorEyebrow');
  const fallback = $('#doorFallback');
  const flash = $('#doorFlash');
  let started = false, opened = false;

  function start() {
    if (started) return; started = true;
    // the surprise now lives on this page — keep the old external link
    // hidden; it's offered (tiny) under the finished bouquet instead.
    fallback.classList.add('is-hidden');
  }

  function open() {
    if (opened) return; opened = true;
    stage.classList.add('open');
    hint.classList.add('is-hidden');
    eyebrow.textContent = 'come in…';

    const r = stage.getBoundingClientRect();
    FX.sparkle(r.left + r.width / 2, r.top + r.height / 2, REDUCED ? 18 : 50);

    if (REDUCED) {
      flash.classList.add('bloom');
      setTimeout(() => {
        Scenes.show('scene7');
        Bouquet.start();
        flash.classList.add('fade');
        setTimeout(() => flash.classList.remove('bloom', 'fade'), 1500);
      }, 450);
      return;
    }

    FX.hearts(12);

    // 1) the doorway rushes toward you — like stepping through it
    setTimeout(() => stage.classList.add('dive'), 650);
    // 2) warm light floods the screen at the threshold
    setTimeout(() => flash.classList.add('bloom'), 920);
    // 3) at the brightest point, swap to the bouquet and start assembling
    setTimeout(() => {
      Scenes.show('scene7');
      Bouquet.start();
    }, 1850);
    // 4) the flood melts away to reveal the flowers coming together
    setTimeout(() => {
      flash.classList.add('fade');
      setTimeout(() => flash.classList.remove('bloom', 'fade'), 1700);
    }, 2150);
  }

  stage.addEventListener('click', open);
  stage.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
  });
  return { start };
})();


/* ---------------------------------------------------------------------
   BOOT
   --------------------------------------------------------------------- */
function boot() {
  // personalise text from CONFIG
  $('#loaderName').textContent = CONFIG.name;
  $('#bigName').innerHTML = 'Happy Birthday&nbsp;❤️';

  Music.init();
  Sky.build();
  Cake.build();
  Cake.bind();
  Bouquet.build();
  requestAnimationFrame(loop);

  // the single gesture that begins everything (and unlocks audio)
  $('#beginBtn').addEventListener('click', () => {
    Music.start();
    $('#loader').classList.add('is-gone');
    setTimeout(() => { $('#loader').style.display = 'none'; }, 1000);
    Scenes.show('scene1');
  }, { once: true });

  // replay from the finale
  $('#replayBtn').addEventListener('click', () => location.reload());
}

document.addEventListener('DOMContentLoaded', boot);
