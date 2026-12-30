function safeStorageGet(key) {
  try {
    const val = localStorage.getItem(key);
    return val !== null ? val : (memoryFallback[key] ?? null);
  } catch {
    return memoryFallback[key] ?? null;
  }
}

function safeStorageSet(key, value) {
  memoryFallback[key] = value;
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function renderQuote() {
  const qt = document.getElementById('quoteText');
  const qa = document.getElementById('quoteAuthor');
  if (!qt || !qa) return;
  const item = QUOTES_LIST[quoteIdx % QUOTES_LIST.length];
  qt.textContent = `"${item.q}"`;
  qa.textContent = `— ${item.a}`;
}
function nextQuote() { quoteIdx = (quoteIdx + 1) % QUOTES_LIST.length; playSound('click'); renderQuote(); }
function prevQuote() { quoteIdx = (quoteIdx - 1 + QUOTES_LIST.length) % QUOTES_LIST.length; playSound('click'); renderQuote(); }

function loadCredits() {
  try {
    const raw = Number(safeStorageGet(KEYS.credits));
    return Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : 0;
  } catch { return 0; }
}
function saveCredits() {
  safeStorageSet(KEYS.credits, String(state.credits));
  const el = document.getElementById('headerCredits');
  if (el) el.textContent = String(state.credits);
}

function loadSettings() {
  try {
    return Object.assign({ animations: true, effects: true, sounds: true }, JSON.parse(safeStorageGet(KEYS.settings) || '{}'));
  } catch {
    return { animations: true, effects: true, sounds: true };
  }
}

let audioCtx = null, homeMusicTimer = null, homeMusicStep = 0;
const HOME_CHORDS = [[220, 261.63, 329.63], [196, 246.94, 293.66], [174.61, 220, 261.63], [164.81, 246.94, 329.63]];

function stopAllAudioAndSpeech() {
  stopHomeMusic();
  try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch {}
  if (audioCtx && audioCtx.state === 'running') {
    audioCtx.suspend().catch(() => {});
  }
}

function applySettings() {
  document.body.classList.toggle('animations-off', !state.settings.animations);
  document.body.classList.toggle('effects-off', !state.settings.effects);
  const a = document.getElementById('togAnim');
  const f = document.getElementById('togFx');
  const s = document.getElementById('togSnd');
  if (a) a.checked = state.settings.animations;
  if (f) f.checked = state.settings.effects;
  if (s) s.checked = state.settings.sounds;

  if (!state.settings.sounds) {
    stopAllAudioAndSpeech();
  } else {
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    syncHomeMusic();
  }
}

function saveSettingsFromUI() {
  const a = document.getElementById('togAnim');
  const f = document.getElementById('togFx');
  const s = document.getElementById('togSnd');
  state.settings.animations = a ? a.checked : true;
  state.settings.effects = f ? f.checked : true;
  state.settings.sounds = s ? s.checked : true;
  safeStorageSet(KEYS.settings, JSON.stringify(state.settings));
  applySettings();
  if (state.settings.sounds) {
    playSound('click');
    if (typeof toast === 'function') toast('Sound ON — clicks, mouse drag & voice enabled', 'success');
  } else {
    if (typeof toast === 'function') toast('Sound OFF — complete silence', 'info');
  }
}

function openSettings() { playSound('click'); applySettings(); openModal('settingsModal'); }

function speakAsDue(text) {
  if (!state.settings.sounds || !state.dueVoiceEnabled || !text) return;
  try {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(String(text));
    utter.pitch = 0.80;
    utter.rate = 1.04;
    utter.volume = 0.96;
    const voices = window.speechSynthesis.getVoices() || [];
    const male = voices.find(v => /en/i.test(v.lang) && /male|david|mark|daniel|arthur|guy|ryan|alex|george/i.test(v.name))
      || voices.find(v => /en/i.test(v.lang) && !/female|zira|aria|samantha|victoria|hazel|jenny/i.test(v.name))
      || voices.find(v => /en/i.test(v.lang));
    if (male) utter.voice = male;
    window.speechSynthesis.speak(utter);
  } catch {}
}

function toggleDueVoice() {
  if (!state.settings.sounds) {
    if (typeof toast === 'function') toast('Turn Sounds ON in Settings first', 'info');
    return;
  }
  playSound('click');
  state.dueVoiceEnabled = !state.dueVoiceEnabled;
  if (!state.dueVoiceEnabled) {
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch {}
  }
  const btn = document.getElementById('dueVoiceToggleBtn');
  if (btn) btn.textContent = state.dueVoiceEnabled ? '🔊 Due Male Voice: ON' : '🔇 Due Male Voice: OFF';
}

function formatAqvirelUrl(raw) {
  let clean = String(raw || 'mysite.com').trim()
    .replace(/^https?:\/\//i, '').replace(/^aqvirel\//i, '').replace(/^www\./i, '')
    .replace(/\s+/g, '-').replace(/\/+$/, '');
  return 'aqvirel/' + (clean || 'mysite.com').toLowerCase();
}

function defaultRepos() {
  return [{
    id: 'repo_welcome',
    name: '10MB Studio Starter',
    url: 'aqvirel/showcase.com',
    deployed: false,
    files: [
      {
        id: 'f_1',
        name: 'index.html',
        content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="AQVIREL STUDIO starter project by KRITHIK with 10 MB project support." />
  <title>AQVIREL 10MB Starter</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <main class="box">
    <span class="tag">AQVIREL 10 MB SANDBOX</span>
    <h1>Starter App</h1>
    <p>Click <strong>Run</strong> to test in local sandbox.</p>
    <button id="incBtn" type="button">Increment</button>
    <div id="count">Count: 0</div>
  </main>
  <script src="app.js"><\/script>
</body>
</html>`
      },
      {
        id: 'f_2',
        name: 'style.css',
        content: `body{margin:0;min-height:100vh;display:grid;place-items:center;background:#070a12;color:#f8fafc;font-family:system-ui,sans-serif;}
.box{width:min(480px,92%);padding:28px;border-radius:18px;background:#111727;border:1px solid rgba(245,215,110,.35);text-align:center;}
.tag{font-size:11px;letter-spacing:.16em;color:#f5d76e;font-weight:800;}
h1{margin:10px 0 6px;font-size:26px;}
p{color:#94a3b8;font-size:14px;margin-bottom:18px;}
button{padding:10px 18px;border-radius:10px;border:0;background:#f5d76e;color:#070a12;font-weight:800;cursor:pointer;}
#count{margin-top:14px;font-family:monospace;font-size:15px;color:#6ee7b7;}`
      },
      {
        id: 'f_3',
        name: 'app.js',
        content: `let c = 0;
const btn = document.getElementById('incBtn');
if (btn) {
  btn.addEventListener('click', () => {
    c += 1;
    const out = document.getElementById('count');
    if (out) out.textContent = 'Count: ' + c;
    console.log('Count updated to', c);
  });
}`
      }
    ]
  }];
}

function loadRepos() {
  try {
    const r = JSON.parse(safeStorageGet(KEYS.repos) || 'null');
    return Array.isArray(r) && r.length ? r : defaultRepos();
  } catch { return defaultRepos(); }
}
function saveRepos() {
  safeStorageSet(KEYS.repos, JSON.stringify(state.repos));
}

function loadHearts() {
  try {
    const h = JSON.parse(safeStorageGet(KEYS.hearts) || 'null');
    if (h && typeof h.count === 'number' && typeof h.lastReset === 'number') return h;
  } catch {}
  return { count: 5, lastReset: Date.now() };
}
function saveHearts() { safeStorageSet(KEYS.hearts, JSON.stringify(state.hearts)); }
function updateHeartsClock() {
  const now = Date.now();
  if (now - state.hearts.lastReset >= FIVE_HOURS) {
    state.hearts.count = 5; state.hearts.lastReset = now; saveHearts();
  }
  const left = Math.max(0, FIVE_HOURS - (now - state.hearts.lastReset));
  const h = Math.floor(left / 3600000), m = Math.floor((left % 3600000) / 60000), s = Math.floor((left % 60000) / 1000);
  const hh = document.getElementById('headerHearts'), ht = document.getElementById('headerHeartTimer');
  if (hh) hh.textContent = `${state.hearts.count}/5`;
  if (ht) ht.textContent = state.hearts.count < 5 ? `(${h}h ${String(m).padStart(2,'0')}m ${String(s).padStart(2,'0')}s)` : '';
}

function getAudio(allowResume = false) {
  if (!state.settings.sounds) return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended' && allowResume) audioCtx.resume().catch(() => {});
  return audioCtx;
}

function stopHomeMusic() {
  if (homeMusicTimer) { clearInterval(homeMusicTimer); homeMusicTimer = null; }
}
function playHomeArpeggioStep() {
  if (!state.settings.sounds || state.view !== 'home') return;
  const ctx = audioCtx;
  if (!ctx || ctx.state !== 'running') return;
  const chord = HOME_CHORDS[homeMusicStep % HOME_CHORDS.length];
  const freq = chord[homeMusicStep % chord.length];
  homeMusicStep++;
  const now = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(freq, now);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(0.016, now + 0.25);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
  o.connect(g); g.connect(ctx.destination);
  o.start(now); o.stop(now + 1.45);
}
function syncHomeMusic() {
  stopHomeMusic();
  if (!state.settings.sounds || state.view !== 'home' || !audioCtx) return;
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  homeMusicTimer = setInterval(playHomeArpeggioStep, 920);
}

let clickSoundIndex = 0;
const CLICK_VOICES = [
  (f, t, tone) => tone(520 + (f % 6) * 65, 0.06, 0.07, 'sine', 280),
  (f, t, tone) => tone(340 + (f % 5) * 50, 0.07, 0.07, 'triangle', 620),
  (f, t, tone) => { tone(480, 0.045, 0.06, 'square', 320, 0); tone(720, 0.05, 0.05, 'sine', 520, 0.03); },
  (f, t, tone) => tone(260 + (f % 4) * 70, 0.08, 0.075, 'sawtooth', 160),
  (f, t, tone) => { tone(660, 0.05, 0.06, 'triangle', 880, 0); tone(990, 0.06, 0.04, 'sine', 770, 0.035); }
];

function playSound(type) {
  if (!state.settings.sounds) return;
  const ctx = getAudio(true);
  if (!ctx) return;
  const t = ctx.currentTime;
  const tone = (freq, dur, vol = 0.07, wave = 'triangle', endFreq = null, delay = 0) => {
    if (!state.settings.sounds) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = wave; o.frequency.setValueAtTime(freq, t + delay);
    if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t + delay + dur);
    g.gain.setValueAtTime(vol, t + delay);
    g.gain.exponentialRampToValueAtTime(0.001, t + delay + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(t + delay); o.stop(t + delay + dur + 0.02);
  };
  try {
    if (type === 'click') {
      const fn = CLICK_VOICES[clickSoundIndex % CLICK_VOICES.length];
      fn(clickSoundIndex++, t, tone);
    } else if (type === 'tab') tone(440 + (clickSoundIndex++ % 4) * 55, 0.08, 0.055, 'sine', 690);
    else if (type === 'deploy') { tone(220, 0.32, 0.08, 'sine', 880); tone(440, 0.28, 0.05, 'triangle', 1100, 0.12); }
    else if (type === 'error' || type === 'heart') tone(190, 0.2, 0.08, 'sawtooth', 110);
    else if (type === 'success') [523,659,784,1046].forEach((f,i)=>tone(f,0.22,0.075,'triangle',null,i*0.055));
    else if (type === 'fanfare') [523,659,784,1046,1318].forEach((f,i)=>tone(f,0.34,0.08,'triangle',null,i*0.075));
  } catch {}
}

let lastDragSoundTs = 0, prevMoveX = null, prevMoveY = null;
function playMouseDragSound(speed) {
  if (!state.settings.sounds) return;
  const now = performance.now();
  if (now - lastDragSoundTs < 55) return;
  lastDragSoundTs = now;
  const ctx = getAudio(true);
  if (!ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime;
  const bufLen = Math.floor(ctx.sampleRate * 0.045);
  const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(Math.min(1800, 420 + speed * 14), t);
  filter.Q.setValueAtTime(2.4, t);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(Math.min(0.032, 0.008 + speed * 0.0004), t);
  gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.044);
  src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
  src.start(t);
}

(function initCursorAndRipples() {
  const ring = document.getElementById('cursorRing');
  if (!ring) return;
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  addEventListener('mousemove', e => {
    if (prevMoveX !== null && prevMoveY !== null) {
      const dist = Math.hypot(e.clientX - prevMoveX, e.clientY - prevMoveY);
      if (dist > 3) playMouseDragSound(dist);
    }
    prevMoveX = e.clientX; prevMoveY = e.clientY;
    mx = e.clientX; my = e.clientY;
    ring.classList.add('visible');
    ring.classList.toggle('hovering', !!e.target.closest('button, a, input, textarea, select, .lux-hover'));
  });
  addEventListener('pointerdown', () => {
    const ctx = getAudio(true);
    if (ctx && state.view === 'home' && state.settings.sounds && !homeMusicTimer) {
      playHomeArpeggioStep(); syncHomeMusic();
    }
  }, { passive: true });
  addEventListener('mousedown', () => ring.classList.add('clicking'));
  addEventListener('mouseup', () => ring.classList.remove('clicking'));
  (function loop() {
    if (state.settings.animations) {
      rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
      ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
    }
    requestAnimationFrame(loop);
  })();
  document.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn || !state.settings.effects) return;
    const rect = btn.getBoundingClientRect(), s = document.createElement('span');
    const size = Math.max(rect.width, rect.height);
    s.className = 'ripple'; s.style.width = s.style.height = size + 'px';
    s.style.left = (e.clientX - rect.left - size/2) + 'px';
    s.style.top = (e.clientY - rect.top - size/2) + 'px';
    btn.appendChild(s); setTimeout(() => s.remove(), 500);
  });
})();

(function initParticles() {
  const c = document.getElementById('particleCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  let w, h, pts = [], stars = [];
  const resize = () => { w = c.width = innerWidth; h = c.height = innerHeight; };
  resize(); addEventListener('resize', resize);
  for (let i = 0; i < 65; i++) pts.push({ x: Math.random()*w, y: Math.random()*h, r: Math.random()*2+0.6, vx: (Math.random()-.5)*.32, vy: (Math.random()-.5)*.32-.08, a: Math.random()*.55+.2 });
  for (let i = 0; i < 85; i++) stars.push({ x: Math.random()*w, y: Math.random()*h, r: Math.random()*1.1+0.3, a: Math.random()*0.4+0.1, tw: Math.random()*0.02+0.006 });
  (function draw() {
    if (state.settings.effects) {
      ctx.clearRect(0, 0, w, h);
      stars.forEach(st => {
        st.a += st.tw;
        const alpha = 0.15 + Math.abs(Math.sin(st.a)) * 0.45;
        ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI*2);
        ctx.fillStyle = `rgba(255,255,255,${alpha})`; ctx.fill();
      });
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
        ctx.fillStyle = `rgba(245,215,110,${p.a})`; ctx.fill();
      });
    }
    requestAnimationFrame(draw);
  })();
})();

let realisticRaf = null;
function drawPhotorealisticGlobe(ctx, gx, gy, rad, rot) {
  ctx.save();
  const atmo = ctx.createRadialGradient(gx, gy, rad * 0.92, gx, gy, rad * 1.18);
  atmo.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
  atmo.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = atmo;
  ctx.beginPath(); ctx.arc(gx, gy, rad * 1.18, 0, Math.PI * 2); ctx.fill();

  ctx.beginPath(); ctx.arc(gx, gy, rad, 0, Math.PI * 2); ctx.clip();

  const ocean = ctx.createRadialGradient(gx - rad * 0.35, gy - rad * 0.35, rad * 0.08, gx, gy, rad);
  ocean.addColorStop(0, '#1d6fa5');
  ocean.addColorStop(0.55, '#0b3960');
  ocean.addColorStop(1, '#041426');
  ctx.fillStyle = ocean;
  ctx.fillRect(gx - rad, gy - rad, rad * 2, rad * 2);

  const continents = [
    { lon: 0.2, lat: 0.25, w: 0.55, h: 0.42, col: '#2d6a4f' },
    { lon: 1.4, lat: -0.15, w: 0.45, h: 0.55, col: '#40916c' },
    { lon: 2.8, lat: 0.35, w: 0.65, h: 0.34, col: '#52796f' },
    { lon: 4.3, lat: -0.25, w: 0.5, h: 0.4, col: '#2d6a4f' }
  ];
  continents.forEach(c => {
    const dLon = Math.atan2(Math.sin(c.lon + rot), Math.cos(c.lon + rot));
    if (Math.cos(dLon) > -0.15) {
      const px = gx + Math.sin(dLon) * Math.cos(c.lat) * rad * 0.88;
      const py = gy - Math.sin(c.lat) * rad * 0.88;
      const rx = Math.max(4, c.w * rad * 0.45 * Math.cos(dLon));
      const ry = c.h * rad * 0.35;
      ctx.fillStyle = c.col;
      ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0.2, 0, Math.PI * 2); ctx.fill();
    }
  });

  ctx.strokeStyle = 'rgba(224, 242, 254, 0.14)'; ctx.lineWidth = 1;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.ellipse(gx, gy + i * (rad * 0.32), rad * Math.cos(i * 0.25), rad * 0.14, 0, 0, Math.PI * 2); ctx.stroke();
  }

  const spec = ctx.createRadialGradient(gx - rad * 0.4, gy - rad * 0.4, 2, gx - rad * 0.3, gy - rad * 0.3, rad * 0.7);
  spec.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
  spec.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = spec;
  ctx.fillRect(gx - rad, gy - rad, rad * 2, rad * 2);

  const shadow = ctx.createLinearGradient(gx - rad, gy, gx + rad, gy);
  shadow.addColorStop(0, 'rgba(0,0,0,0)');
  shadow.addColorStop(0.65, 'rgba(0,0,0,0.15)');
  shadow.addColorStop(1, 'rgba(0,0,5,0.72)');
  ctx.fillStyle = shadow;
  ctx.fillRect(gx - rad, gy - rad, rad * 2, rad * 2);

  ctx.restore();
}

function startRealisticStage() {
  if (realisticRaf) cancelAnimationFrame(realisticRaf);
  const canvas = document.getElementById('realisticStageCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width = 430, H = canvas.height = 290;
  const drops = Array.from({ length: 46 }, (_, i) => ({
    x: 78 + (i % 6) * 7,
    y: 125 + Math.random() * 115,
    vy: 3.5 + Math.random() * 2.5,
    side: i % 2 === 0 ? 'left' : 'right'
  }));
  let t = 0;

  function drawTreeWithWater(cx, trunkBottomY, isRight) {
    const sway = state.settings.animations ? Math.sin(t * 1.6 + (isRight ? 1.2 : 0)) * 3 : 0;
    const bark = ctx.createLinearGradient(cx - 12, trunkBottomY - 90, cx + 12, trunkBottomY);
    bark.addColorStop(0, '#6b4423'); bark.addColorStop(0.5, '#3d2312'); bark.addColorStop(1, '#211106');
    ctx.fillStyle = bark;
    ctx.beginPath();
    ctx.moveTo(cx - 11, trunkBottomY);
    ctx.quadraticCurveTo(cx - 8 + sway * 0.4, trunkBottomY - 50, cx - 7 + sway, trunkBottomY - 95);
    ctx.lineTo(cx + 8 + sway, trunkBottomY - 95);
    ctx.quadraticCurveTo(cx + 9 + sway * 0.4, trunkBottomY - 50, cx + 12, trunkBottomY);
    ctx.closePath();
    ctx.fill();

    const leaves = [
      [cx - 22 + sway, trunkBottomY - 102, 24, '#15803d'],
      [cx + 22 + sway, trunkBottomY - 100, 23, '#166534'],
      [cx + sway, trunkBottomY - 122, 28, '#22c55e'],
      [cx + sway - 5, trunkBottomY - 114, 18, '#4ade80']
    ];
    leaves.forEach(([lx, ly, r, col]) => {
      const lg = ctx.createRadialGradient(lx - r * 0.3, ly - r * 0.3, 2, lx, ly, r);
      lg.addColorStop(0, '#86efac'); lg.addColorStop(0.5, col); lg.addColorStop(1, '#052e16');
      ctx.beginPath(); ctx.arc(lx, ly, r, 0, Math.PI * 2);
      ctx.fillStyle = lg; ctx.fill();
    });

    const spoutX = isRight ? cx - 18 + sway : cx + 18 + sway;
    const spoutY = trunkBottomY - 88;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(spoutX, spoutY);
    ctx.quadraticCurveTo(spoutX + (isRight ? -8 : 8), spoutY + 45, spoutX + (isRight ? -4 : 4), trunkBottomY + 8);
    ctx.stroke();
  }

  function drawRealisticHand(hx, hy, tilt, fingerCurl) {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(tilt);
    const skinGrad = ctx.createLinearGradient(-16, -20, 22, 40);
    skinGrad.addColorStop(0, '#f7cca8'); skinGrad.addColorStop(0.6, '#dc9e6f'); skinGrad.addColorStop(1, '#9c6036');
    ctx.fillStyle = skinGrad;
    ctx.beginPath(); ctx.roundRect(-14, 14, 28, 42, 12); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 6, 17, 15, 0, 0, Math.PI * 2); ctx.fill();
    [-11, -4, 3, 10].forEach((fx, idx) => {
      const curl = fingerCurl + idx * 0.12;
      ctx.save(); ctx.translate(fx, -6); ctx.rotate(curl);
      ctx.beginPath(); ctx.roundRect(-3.2, -16, 6.4, 17, 3.2); ctx.fill();
      ctx.restore();
    });
    ctx.beginPath(); ctx.ellipse(15, 4, 6, 10, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function frame() {
    if (document.getElementById('realisticStageCanvas') !== canvas) return;
    ctx.clearRect(0, 0, W, H);
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#071020'); sky.addColorStop(0.65, '#0c192c'); sky.addColorStop(1, '#07111c');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#12261c'; ctx.fillRect(0, 228, W, 62);
    const waterGrad = ctx.createLinearGradient(0, 232, 0, 285);
    waterGrad.addColorStop(0, 'rgba(56, 189, 248, 0.58)');
    waterGrad.addColorStop(1, 'rgba(14, 116, 144, 0.88)');
    ctx.fillStyle = waterGrad;
    ctx.beginPath(); ctx.roundRect(128, 234, 174, 44, 14); ctx.fill();

    ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)'; ctx.lineWidth = 1.4;
    for (let r = 0; r < 3; r++) {
      const rad = 10 + ((t * 24 + r * 14) % 36);
      ctx.beginPath(); ctx.ellipse(215, 255, rad * 1.4, rad * 0.35, 0, 0, Math.PI * 2); ctx.stroke();
    }

    drawTreeWithWater(68, 232, false);
    drawTreeWithWater(362, 232, true);

    if (state.settings.effects) {
      ctx.fillStyle = 'rgba(125, 211, 252, 0.85)';
      drops.forEach(d => {
        if (state.settings.animations) d.y += d.vy;
        const baseX = d.side === 'left' ? 84 : 344;
        if (d.y > 246) d.y = 142;
        ctx.beginPath();
        ctx.ellipse(baseX + Math.sin(d.y * 0.06) * 5, d.y, 2.2, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    const lift = state.settings.animations ? Math.sin(t * 2.6) * 5 : 0;
    const curl = state.settings.animations ? Math.sin(t * 3.1) * 0.22 : 0;
    drawPhotorealisticGlobe(ctx, 215, 116 + lift * 0.35, 36, t * 0.9);
    drawRealisticHand(166, 134 + lift, -0.24, curl);
    drawRealisticHand(264, 136 - lift, 0.24, -curl);

    if (state.settings.animations) t += 0.025;
    realisticRaf = requestAnimationFrame(frame);
  }
  frame();
}

const GUIDE_DURATION = 600;
const GUIDE_CHAPTERS = [
  { start: 0, end: 50, demo: '3d_race', text: "Welcome to AQVIREL Studio! I am Due, facing the computer right now. Watch the monitor as I fire up a 3D racing track demo with a visible sports car and lap physics." },
  { start: 50, end: 100, demo: '3d_voxel', text: "Here on the computer screen is our 3D Minecraft-style voxel world generator, placing terrain blocks and camera orbits smoothly in real time." },
  { start: 100, end: 150, demo: '3d_arena', text: "Next up on the display is a 3D Free Fire style battle arena demo with cover blocks, movement vectors, and target tracking." },
  { start: 150, end: 200, demo: '2d_kart', text: "AQVIREL is not just 3D. Here I am running a 2D kart racing demo on the monitor with lane steering and boost gates." },
  { start: 200, end: 250, demo: 'cubing_timer', text: "For web utilities, I just typed up a professional speedcubing timer demo with scramble state and millisecond splits." },
  { start: 250, end: 300, demo: 'cap_10mb', text: "Our project size cap is ten megabytes, and our pattern catalog reaches one million combinations: six hundred thousand 3D, three hundred thousand 2D, and one hundred thousand web apps." },
  { start: 300, end: 350, demo: 'credits_flow', text: "Manual repositories cost zero credits, while generating with the client uses forty credits, which you earn at five per right answer and one per wrong answer in Learn." },
  { start: 350, end: 400, demo: 'respiratory_run', text: "Inside Respiratory, clicking Run tests your project inside a local sandbox, while Export copies your code for thirty platforms and Deploy opens a local blob preview." },
  { start: 400, end: 450, demo: 'learn_coding', text: "In Learn, every question introduces a fresh concept—no repeats—including hands-on coding tasks in hard lessons and questions about language symbols and tags." },
  { start: 450, end: 500, demo: 'book_html', text: "When you open Book and pick HTML, you get an expanded guide packed with every standard HTML tag plus unasked real-world engineering questions." },
  { start: 500, end: 550, demo: 'sound_fx', text: "Every click plays a distinct sound, moving your mouse creates a subtle drag noise, the photorealistic globe, hands, and water-pouring trees animate on Home, and turning Sound off silences everything." },
  { start: 550, end: 600, demo: 'wrap_up', text: "That wraps up our ten-minute tour at the keyboard—pick a project in Create, practice in Learn, read the Book, and build something solid with AQVIREL Studio." }
];

let guideTime = 0, guidePlaying = false, guideLastTs = null, guideRaf = null, lastChapterIdx = -1;

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function drawDueFacingComputer(ctx, dx, dy, t, isTyping) {
  ctx.save(); ctx.translate(dx, dy);
  const bob = Math.sin(t * (isTyping ? 11 : 4)) * 2.5;
  ctx.translate(0, bob);

  const furMain = ctx.createLinearGradient(-35, -55, 35, 45);
  furMain.addColorStop(0, '#fb923c'); furMain.addColorStop(0.55, '#ea580c'); furMain.addColorStop(1, '#7c2d12');
  const creamGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
  creamGrad.addColorStop(0, '#ffffff'); creamGrad.addColorStop(1, '#fed7aa');

  const tailWag = Math.sin(t * 7) * 0.22;
  ctx.save(); ctx.translate(-22, 18); ctx.rotate(tailWag);
  ctx.beginPath(); ctx.ellipse(-22, -4, 25, 12, -0.2, 0, Math.PI * 2); ctx.fillStyle = furMain; ctx.fill();
  ctx.beginPath(); ctx.ellipse(-39, -8, 10.5, 7.5, -0.3, 0, Math.PI * 2); ctx.fillStyle = creamGrad; ctx.fill();
  ctx.restore();

  ctx.beginPath(); ctx.ellipse(0, 22, 24, 24, 0.08, 0, Math.PI * 2); ctx.fillStyle = furMain; ctx.fill();
  ctx.beginPath(); ctx.ellipse(6, -16, 26, 23, 0.05, 0, Math.PI * 2); ctx.fillStyle = furMain; ctx.fill();

  ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(6, -61); ctx.lineTo(14, -34); ctx.closePath(); ctx.fillStyle = furMain; ctx.fill();
  ctx.beginPath(); ctx.moveTo(10, -33); ctx.lineTo(24, -57); ctx.lineTo(26, -30); ctx.closePath(); ctx.fillStyle = furMain; ctx.fill();

  const leftTypeX = 38 + Math.sin(t * 16) * 7;
  const rightTypeX = 44 - Math.sin(t * 16) * 7;
  const typeY = 26 + Math.abs(Math.cos(t * 16)) * 4;

  ctx.strokeStyle = furMain; ctx.lineWidth = 9.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(12, 14); ctx.quadraticCurveTo(28, 22, leftTypeX, typeY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, 18); ctx.quadraticCurveTo(32, 26, rightTypeX, typeY + 2); ctx.stroke();

  ctx.fillStyle = creamGrad;
  ctx.beginPath(); ctx.arc(leftTypeX, typeY, 5.5, 0, Math.PI * 2); ctx.arc(rightTypeX, typeY + 2, 5.5, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
}

function drawMonitorDemo(ctx, mx, my, mw, mh, demo, t) {
  const bezelGrad = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
  bezelGrad.addColorStop(0, '#1e293b'); bezelGrad.addColorStop(1, '#090d16');
  ctx.fillStyle = bezelGrad; ctx.strokeStyle = 'rgba(245, 215, 110, 0.65)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(mx + mw / 2 - 24, my + mh, 48, 22);
  ctx.fillRect(mx + mw / 2 - 54, my + mh + 20, 108, 7);

  ctx.fillStyle = '#141926'; ctx.fillRect(mx - 60, my + mh + 27, mw + 90, 14);
  ctx.fillStyle = '#273043'; ctx.beginPath(); ctx.roundRect(mx + 20, my + mh + 14, 150, 11, 4); ctx.fill();
  ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.ellipse(mx + 195, my + mh + 19, 10, 6, 0, 0, Math.PI * 2); ctx.fill();

  const sx = mx + 12, sy = my + 12, sw = mw - 24, sh = mh - 24;
  ctx.save(); ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 8); ctx.clip();

  if (demo === '3d_race') {
    ctx.fillStyle = '#091529'; ctx.fillRect(sx, sy, sw, sh);
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.moveTo(sx + sw * 0.35, sy + 20); ctx.lineTo(sx + sw * 0.65, sy + 20);
    ctx.lineTo(sx + sw * 0.95, sy + sh); ctx.lineTo(sx + sw * 0.05, sy + sh); ctx.closePath(); ctx.fill();
    const carX = sx + sw * 0.5 + Math.sin(t * 2.4) * 55;
    ctx.fillStyle = '#f5d76e'; ctx.fillRect(carX - 16, sy + sh - 52, 32, 22);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(carX - 12, sy + sh - 47, 24, 9);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px monospace'; ctx.fillText('DEMO: 3D RACING TRACK', sx + 14, sy + 22);
  } else if (demo === '3d_voxel') {
    ctx.fillStyle = '#0b192e'; ctx.fillRect(sx, sy, sw, sh);
    for (let gx = 0; gx < 5; gx++) for (let gz = 0; gz < 4; gz++) {
      const bx = sx + 120 + gx * 26 - gz * 10;
      const by = sy + 60 + gz * 20;
      ctx.fillStyle = (gx + gz) % 2 === 0 ? '#22c55e' : '#16a34a';
      ctx.fillRect(bx, by, 22, 16);
    }
    const popY = sy + 36 + Math.abs(Math.sin(t * 4)) * 12;
    ctx.fillStyle = '#f5d76e'; ctx.fillRect(sx + 172, popY, 22, 16);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px monospace'; ctx.fillText('DEMO: 3D VOXEL WORLD', sx + 14, sy + 22);
  } else if (demo === '3d_arena') {
    ctx.fillStyle = '#120c1d'; ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeStyle = 'rgba(239,68,68,0.6)'; ctx.strokeRect(sx + 20, sy + 32, sw - 40, sh - 46);
    const px = sx + 80 + Math.cos(t * 2) * 35, py = sy + 95 + Math.sin(t * 2) * 20;
    ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(sx + sw - 90, sy + 85, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px monospace'; ctx.fillText('DEMO: 3D ARENA SHOOTER', sx + 14, sy + 22);
  } else if (demo === '2d_kart') {
    ctx.fillStyle = '#0e1726'; ctx.fillRect(sx, sy, sw, sh);
    ctx.fillStyle = '#334155'; ctx.fillRect(sx, sy + 55, sw, 68);
    const kx = sx + 40 + ((t * 90) % (sw - 60));
    ctx.fillStyle = '#fb923c'; ctx.fillRect(kx, sy + 76, 26, 16);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px monospace'; ctx.fillText('DEMO: 2D KART RACE', sx + 14, sy + 22);
  } else if (demo === 'cubing_timer') {
    ctx.fillStyle = '#080d18'; ctx.fillRect(sx, sy, sw, sh);
    const centi = Math.floor((t * 100) % 6000);
    const txt = `${String(Math.floor(centi / 100)).padStart(2, '0')}.${String(centi % 100).padStart(2, '0')}s`;
    ctx.fillStyle = '#f5d76e'; ctx.font = 'bold 34px monospace'; ctx.fillText(txt, sx + 95, sy + 102);
    ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 12px monospace'; ctx.fillText("DEMO: CUBING TIMER • R U' F2 D L2", sx + 14, sy + 22);
  } else {
    ctx.fillStyle = '#090e1a'; ctx.fillRect(sx, sy, sw, sh);
    ctx.fillStyle = '#6ee7b7'; ctx.font = 'bold 13px monospace';
    ctx.fillText('AQVIREL STUDIO — LIVE WORKFLOW', sx + 14, sy + 26);
    ctx.fillStyle = '#e2e8f0'; ctx.font = '12px monospace';
    const linesTyped = Math.floor((t * 14) % 80);
    ctx.fillText('cap = "10 MB" | patterns = 1,000,000'.slice(0, Math.min(42, linesTyped + 14)), sx + 14, sy + 58);
    ctx.fillText('client = 40 cr | manual = 0 cr | +5 / +1'.slice(0, Math.min(44, linesTyped + 10)), sx + 14, sy + 82);
    ctx.fillText('Run (sandbox) • Export (30) • Preview'.slice(0, Math.min(44, linesTyped + 8)), sx + 14, sy + 106);
  }
  ctx.restore();
}

function drawGuideVideoFrame() {
  const c = document.getElementById('guideVideoCanvas');
  if (!c) return;
  const ctx = c.getContext('2d'), W = c.width, H = c.height;
  ctx.clearRect(0, 0, W, H);

  const idx = GUIDE_CHAPTERS.findIndex(ch => guideTime >= ch.start && guideTime < ch.end);
  const chIdx = idx >= 0 ? idx : GUIDE_CHAPTERS.length - 1;
  const chap = GUIDE_CHAPTERS[chIdx];

  if (guidePlaying && chIdx !== lastChapterIdx) {
    lastChapterIdx = chIdx;
    speakAsDue(chap.text);
  }

  const bg = ctx.createRadialGradient(W * 0.62, H * 0.42, 30, W * 0.5, H * 0.5, W * 0.75);
  bg.addColorStop(0, '#1a1b36'); bg.addColorStop(0.6, '#0b0e1b'); bg.addColorStop(1, '#04050a');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  drawDueFacingComputer(ctx, 240, 210, guideTime, guidePlaying);
  drawMonitorDemo(ctx, 430, 62, 470, 196, chap.demo, guideTime);

  ctx.fillStyle = 'rgba(5, 7, 14, 0.92)'; ctx.strokeStyle = 'rgba(245, 215, 110, 0.45)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(32, 326, W - 64, 68, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f5d76e'; ctx.font = 'bold 11px monospace';
  ctx.fillText(`DUE (FACING COMPUTER • CONTINUOUS ${formatClock(guideTime)} / 10:00):`, 48, 346);
  ctx.fillStyle = '#ffffff'; ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText(chap.text.slice(0, 108), 48, 366);
  if (chap.text.length > 108) ctx.fillText(chap.text.slice(108), 48, 384);

  const pct = Math.min(100, (guideTime / GUIDE_DURATION) * 100);
  const bar = document.getElementById('videoProgressBar'), tt = document.getElementById('videoTimeText');
  if (bar) bar.style.width = pct + '%';
  if (tt) tt.textContent = `${formatClock(guideTime)} / ${formatClock(GUIDE_DURATION)}`;
}

function stepGuideVideo(ts) {
  if (!guidePlaying) return;
  if (guideLastTs === null) guideLastTs = ts;
  guideTime += (ts - guideLastTs) / 1000;
  guideLastTs = ts;
  if (guideTime >= GUIDE_DURATION) {
    guideTime = GUIDE_DURATION; guidePlaying = false; guideLastTs = null; lastChapterIdx = -1;
    document.getElementById('videoPlayOverlay')?.classList.remove('hidden');
    const btn = document.getElementById('videoPlayBtn'); if (btn) btn.textContent = '▶ Play';
  }
  drawGuideVideoFrame();
  if (guidePlaying) guideRaf = requestAnimationFrame(stepGuideVideo);
}

function toggleGuideVideo() {
  playSound('click');
  if (guideRaf) cancelAnimationFrame(guideRaf);
  if (guideTime >= GUIDE_DURATION) { guideTime = 0; lastChapterIdx = -1; }
  guidePlaying = !guidePlaying; guideLastTs = null;
  document.getElementById('videoPlayOverlay')?.classList.toggle('hidden', guidePlaying);
  const btn = document.getElementById('videoPlayBtn'); if (btn) btn.textContent = guidePlaying ? '⏸ Pause' : '▶ Play';
  if (!guidePlaying) {
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch {}
  } else {
    const idx = GUIDE_CHAPTERS.findIndex(ch => guideTime >= ch.start && guideTime < ch.end);
    lastChapterIdx = idx >= 0 ? idx : 0;
    speakAsDue(GUIDE_CHAPTERS[lastChapterIdx].text);
    guideRaf = requestAnimationFrame(stepGuideVideo);
  }
}

function restartGuideVideo() {
  playSound('click');
  if (guideRaf) cancelAnimationFrame(guideRaf);
  guideTime = 0; guidePlaying = true; guideLastTs = null; lastChapterIdx = 0;
  document.getElementById('videoPlayOverlay')?.classList.add('hidden');
  const btn = document.getElementById('videoPlayBtn'); if (btn) btn.textContent = '⏸ Pause';
  speakAsDue(GUIDE_CHAPTERS[0].text);
  guideRaf = requestAnimationFrame(stepGuideVideo);
}

function seekGuideVideo(e) {
  const track = document.getElementById('videoProgressTrack');
  if (!track) return;
  const rect = track.getBoundingClientRect();
  if (!rect.width) return;
  guideTime = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * GUIDE_DURATION;
  const idx = GUIDE_CHAPTERS.findIndex(ch => guideTime >= ch.start && guideTime < ch.end);
  lastChapterIdx = idx >= 0 ? idx : 0;
  if (guidePlaying) speakAsDue(GUIDE_CHAPTERS[lastChapterIdx].text);
  drawGuideVideoFrame();
}

/* Bug-Free Playable Game: Fox Bug-Hunt Arcade */
let bugGame = {
  active: false,
  paused: false,
  score: 0,
  best: 0,
  lives: 3,
  foxX: 240,
  bugs: [],
  spawnTimer: 0,
  lastTs: null,
  raf: null,
  keys: { left: false, right: false }
};

function stopBugGame() {
  bugGame.active = false;
  bugGame.paused = false;
  if (bugGame.raf) { cancelAnimationFrame(bugGame.raf); bugGame.raf = null; }
}

function resetBugGame(startImmediately = true) {
  stopBugGame();
  bugGame.score = 0;
  bugGame.lives = 3;
  bugGame.foxX = 240;
  bugGame.bugs = [];
  bugGame.spawnTimer = 0;
  bugGame.lastTs = null;
  bugGame.active = startImmediately;
  bugGame.paused = false;
  syncBugGameHud();
  drawBugGameFrame();
  if (startImmediately) bugGame.raf = requestAnimationFrame(stepBugGame);
}

function togglePauseBugGame() {
  if (!bugGame.active && bugGame.lives <= 0) { resetBugGame(true); return; }
  if (!bugGame.active) { bugGame.active = true; bugGame.paused = false; bugGame.lastTs = null; bugGame.raf = requestAnimationFrame(stepBugGame); return; }
  bugGame.paused = !bugGame.paused;
  bugGame.lastTs = null;
  syncBugGameHud();
  if (!bugGame.paused) bugGame.raf = requestAnimationFrame(stepBugGame);
}

function syncBugGameHud() {
  const sc = document.getElementById('bugGameScore');
  const lv = document.getElementById('bugGameLives');
  const bs = document.getElementById('bugGameBest');
  const pb = document.getElementById('bugPauseBtn');
  if (sc) sc.textContent = String(bugGame.score);
  if (lv) lv.textContent = String(Math.max(0, bugGame.lives));
  if (bs) bs.textContent = String(bugGame.best);
  if (pb) {
    if (bugGame.lives <= 0) pb.textContent = '▶ Play Again';
    else pb.textContent = bugGame.paused ? '▶ Resume' : (bugGame.active ? '⏸ Pause' : '▶ Start');
  }
}

function drawBugGameFrame() {
  const c = document.getElementById('bugGameCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width = 480, H = c.height = 240;

  ctx.clearRect(0, 0, W, H);
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#071022');
  bg.addColorStop(1, '#0c1a2e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(245, 215, 110, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, H - 32); ctx.lineTo(W, H - 32); ctx.stroke();

  bugGame.bugs.forEach(b => {
    ctx.fillStyle = b.good ? '#10b981' : '#ef4444';
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(b.good ? '+1' : '!', b.x, b.y + 3.5);
  });

  const fx = Math.max(24, Math.min(W - 24, bugGame.foxX));
  const fy = H - 32;
  ctx.fillStyle = '#f97316';
  ctx.beginPath(); ctx.roundRect(fx - 18, fy - 18, 36, 18, 7); ctx.fill();
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath(); ctx.arc(fx, fy - 12, 6, 0, Math.PI * 2); ctx.fill();

  if (bugGame.lives <= 0) {
    ctx.fillStyle = 'rgba(3, 4, 10, 0.78)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#f5d76e';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over — Click Play Again', W / 2, H / 2 - 4);
  } else if (bugGame.paused) {
    ctx.fillStyle = 'rgba(3, 4, 10, 0.65)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Paused', W / 2, H / 2);
  }
}

function stepBugGame(ts) {
  if (!bugGame.active || bugGame.paused) return;
  if (!document.getElementById('bugGameCanvas')) { stopBugGame(); return; }
  if (bugGame.lastTs === null) bugGame.lastTs = ts;
  const dt = Math.min(0.05, Math.max(0.001, (ts - bugGame.lastTs) / 1000));
  bugGame.lastTs = ts;

  const speed = 290;
  if (bugGame.keys.left) bugGame.foxX -= speed * dt;
  if (bugGame.keys.right) bugGame.foxX += speed * dt;
  bugGame.foxX = Math.max(24, Math.min(456, bugGame.foxX));

  bugGame.spawnTimer += dt;
  if (bugGame.spawnTimer >= 0.65) {
    bugGame.spawnTimer = 0;
    bugGame.bugs.push({
      x: 24 + Math.random() * 432,
      y: 16,
      r: 11,
      vy: 120 + Math.min(140, bugGame.score * 6),
      good: Math.random() > 0.28
    });
  }

  const nextBugs = [];
  const foxY = 208;
  for (const b of bugGame.bugs) {
    b.y += b.vy * dt;
    const hit = Math.abs(b.x - bugGame.foxX) < 26 && Math.abs(b.y - foxY) < 20;
    if (hit) {
      if (b.good) {
        bugGame.score += 1;
        if (bugGame.score > bugGame.best) bugGame.best = bugGame.score;
        playSound('click');
      } else {
        bugGame.lives -= 1;
        playSound('heart');
        if (bugGame.lives <= 0) {
          bugGame.lives = 0;
          bugGame.active = false;
          syncBugGameHud();
          drawBugGameFrame();
          return;
        }
      }
      syncBugGameHud();
      continue;
    }
    if (b.y < 248) nextBugs.push(b);
  }
  bugGame.bugs = nextBugs;

  drawBugGameFrame();
  if (bugGame.active && !bugGame.paused) bugGame.raf = requestAnimationFrame(stepBugGame);
}

function initBugGameControls() {
  const c = document.getElementById('bugGameCanvas');
  if (!c) return;
  c.addEventListener('mousemove', e => {
    const rect = c.getBoundingClientRect();
    if (!rect.width) return;
    bugGame.foxX = ((e.clientX - rect.left) / rect.width) * c.width;
  });
  c.addEventListener('touchmove', e => {
    const t = e.touches && e.touches[0];
    const rect = c.getBoundingClientRect();
    if (!t || !rect.width) return;
    bugGame.foxX = ((t.clientX - rect.left) / rect.width) * c.width;
  }, { passive: true });
  syncBugGameHud();
  drawBugGameFrame();
  if (bugGame.active && !bugGame.paused) {
    bugGame.lastTs = null;
    if (bugGame.raf) cancelAnimationFrame(bugGame.raf);
    bugGame.raf = requestAnimationFrame(stepBugGame);
  }
}

addEventListener('keydown', e => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') bugGame.keys.left = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') bugGame.keys.right = true;
});
addEventListener('keyup', e => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') bugGame.keys.left = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') bugGame.keys.right = false;
});
