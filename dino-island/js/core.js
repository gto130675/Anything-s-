'use strict';
/* 三個遊戲共用的東西：存檔、數字和語音、音效、太陽計時、換場景。 */

const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const wait = ms => new Promise(done => setTimeout(done, ms));
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = list => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = rand(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const scene = $('#scene');

/* 畫面寬高的百分之一，給 CSS 排版用 */
function measure() {
  const w = innerWidth / 100, h = innerHeight / 100, root = document.documentElement.style;
  for (const [name, size] of [['--w', w], ['--h', h], ['--min', Math.min(w, h)], ['--max', Math.max(w, h)]]) root.setProperty(name, size + 'px');
}
measure();
addEventListener('resize', measure);

/* ── 存檔（只存在這台裝置的瀏覽器裡） ── */
const SAVE_KEY = 'dino-island';
const save = { level: 1, minutes: 10, voice: true, sound: true, babies: [], played: 0, last: 0 };
try {
  const old = JSON.parse(localStorage.getItem(SAVE_KEY)) || {};
  for (const k in save) if (typeof old[k] === typeof save[k]) save[k] = old[k];
} catch { /* 沒有存檔也能玩 */ }
if (!Array.isArray(save.babies)) save.babies = [];
if (![0, 1, 2].includes(save.level)) save.level = 1;
function keep() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* 存不了就算了 */ } }

/* ── 數字：句子裡寫 {5}，畫面顯示 5、嘴巴唸「五」。
      {2} 會唸「兩」（兩顆），{#2} 會唸「二」（第二步）。 ── */
const DIGIT = [...'零一二三四五六七八九十'];
function han(n) {
  if (n <= 10) return DIGIT[n];
  const tens = Math.floor(n / 10), ones = n % 10;
  return (tens > 1 ? DIGIT[tens] : '') + '十' + (ones ? DIGIT[ones] : '');
}
const amount = n => n === 2 ? '兩' : han(n);
const written = s => s.replace(/\{#?(\d+)\}/g, ' $1 ').trim();
/* 換行只換在標點後面，讀起來才順 */
function show(el, text) {
  el.replaceChildren(...(written(text).match(/[^，。！？]+[，。！？]*/g) || []).map(part => {
    const span = document.createElement('span');
    span.textContent = part;
    return span;
  }));
}
const spoken = s => s.replace(/\{(#?)(\d+)\}/g, (_, order, n) => order ? han(+n) : amount(+n));

/* ── 語音：用裝置內建的中文語音，不需要網路 ── */
const synth = window.speechSynthesis;
let voice = null, talking = null, saidAt = 0;
function findVoice() {
  const all = synth ? synth.getVoices() : [];
  const score = v => {
    const lang = v.lang.replace('_', '-');
    if (!/^(zh|cmn)/i.test(lang) || /HK|yue/i.test(lang)) return 0;
    return (/TW|Hant/i.test(lang) ? 20 : 10)
      + (/Google|Natural|Siri|美佳|Mei-?jia|Hsiao|Yun/i.test(v.name) ? 3 : 0)
      - (/Eddy|Flo|Grand|Reed|Rocko|Sandy|Shelley/i.test(v.name) ? 3 : 0);
  };
  voice = all.filter(score).sort((a, b) => score(b) - score(a))[0] || null;
}
if (synth) { findVoice(); synth.onvoiceschanged = findVoice; }

/* 說一句話，說完才繼續。沒有語音時停一下，讓大人有時間唸。 */
function say(text, rate = 0.92) {
  const words = spoken(text);
  saidAt = Date.now();
  if (!save.voice || !synth) return wait(Math.min(1800, 350 + words.length * 90));
  return new Promise(done => {
    const speak = () => {
      const u = talking = new SpeechSynthesisUtterance(words);
      u.lang = voice ? voice.lang.replace('_', '-') : 'zh-TW';
      if (voice) u.voice = voice;
      u.rate = rate; u.pitch = 1.1;
      const late = setTimeout(done, 1200 + words.length * 330);
      u.onend = u.onerror = () => { clearTimeout(late); done(); };
      synth.speak(u);
    };
    if (synth.speaking || synth.pending) { synth.cancel(); setTimeout(speak, 60); } else speak();
  });
}
function hush() { talking = null; if (synth) synth.cancel(); }

/* ── 音效：直接合成，不用下載檔案 ── */
let ac = null;
function tone(from, { to = from, at = 0, len = 0.14, type = 'sine', vol = 0.2 } = {}) {
  if (!save.sound) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime + at, osc = ac.createOscillator(), gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + len);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
    osc.connect(gain).connect(ac.destination);
    osc.start(t); osc.stop(t + len + 0.03);
  } catch { /* 沒有聲音也能玩 */ }
}
const Sfx = {
  tap: () => tone(520, { to: 720, len: 0.08, type: 'triangle' }),
  pop: () => tone(300, { to: 640, len: 0.1 }),
  back: () => tone(440, { to: 230, len: 0.13 }),
  munch: i => { tone(210 + i * 22, { to: 120, len: 0.09, type: 'square', vol: 0.07 }); tone(520 + i * 48, { at: 0.07, len: 0.12, type: 'triangle' }); },
  bell: () => { tone(1320, { len: 0.7, vol: 0.18 }); tone(2640, { len: 0.4, vol: 0.07 }); },
  burp: () => { tone(170, { to: 70, len: 0.42, type: 'sawtooth', vol: 0.16 }); tone(120, { to: 58, at: 0.16, len: 0.34, type: 'square', vol: 0.08 }); },
  rumble: () => [0, 0.16, 0.34].forEach((at, i) => tone(95 - i * 12, { to: 62, at, len: 0.15, type: 'triangle', vol: 0.3 })),
  step: () => tone(260, { to: 190, len: 0.07, type: 'triangle', vol: 0.22 }),
  bump: () => tone(180, { to: 60, len: 0.22, type: 'square', vol: 0.13 }),
  splash: () => tone(900, { to: 160, len: 0.3, vol: 0.16 }),
  turn: () => tone(380, { to: 520, len: 0.07, type: 'triangle' }),
  snap: () => { tone(700, { len: 0.06, type: 'square', vol: 0.09 }); tone(1050, { at: 0.06, len: 0.16, type: 'triangle' }); },
  crack: () => { tone(1400, { to: 300, len: 0.05, type: 'square', vol: 0.12 }); tone(900, { to: 200, at: 0.06, len: 0.05, type: 'square', vol: 0.1 }); },
  engine: () => [...Array(12).keys()].forEach(i => tone(88 + i * 3, { to: 70, at: i * 0.16, len: 0.13, type: 'sawtooth', vol: 0.07 })),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, { at: i * 0.11, len: 0.26, type: 'triangle', vol: 0.22 })),
};

/* ── 太陽就是計時器：玩多久，太陽就走多遠；下山後大家睡覺。
      休息半小時以上，再打開就是新的早上。 ── */
const REST = 30 * 60 * 1000;
let touched = 0;
const Day = {
  part: () => save.minutes ? Math.min(1, save.played / (save.minutes * 60)) : 0.2,
  over: () => Day.part() >= 1,
  wake() { save.played = 0; save.last = Date.now(); keep(); Day.show(); },
  show() {
    const t = Day.part(), root = document.documentElement;
    root.style.setProperty('--t', t.toFixed(4));
    root.dataset.phase = t < 0.6 ? 'day' : t < 0.85 ? 'gold' : t < 1 || here.game ? 'dusk' : 'night';
  },
  tick() {
    const now = Date.now();
    if (save.last && now - save.last > REST) { Day.wake(); if (!here.game) hub(); }
    if (document.hidden || now - touched > 60000 || Day.over()) return;
    save.played++; save.last = now; keep(); Day.show();
    if (Day.over() && !here.game) hub();
  },
};
addEventListener('pointerdown', () => { touched = Date.now(); }, true);
addEventListener('keydown', () => { touched = Date.now(); }, true);

/* ── 小手點按常會滑一下，瀏覽器就不算點擊。
      這裡補上：按下和放開在同一顆按鈕上就算點到，而且不會重複算兩次。 ── */
let pressed = null, helped = null;
addEventListener('pointerdown', e => { pressed = e.target.closest?.('button'); }, true);
addEventListener('pointercancel', () => { pressed = null; }, true);
addEventListener('pointerup', e => {
  const b = pressed;
  pressed = null;
  if (!b || e.pointerType === 'mouse' || document.elementFromPoint(e.clientX, e.clientY)?.closest('button') !== b) return;
  const help = setTimeout(() => {
    if (!b.isConnected) return;
    helped = { b, at: Date.now() };
    b.click();
  }, 70);
  addEventListener('click', () => clearTimeout(help), { capture: true, once: true });
}, true);
addEventListener('click', e => {
  if (e.isTrusted && helped && Date.now() - helped.at < 450 && helped.b.contains(e.target)) { e.stopImmediatePropagation(); e.preventDefault(); }
}, true);

/* ── 換場景。每換一次 visit 就加一，舊場景看到數字變了就停下來 ── */
const Games = {};
const here = { game: null, round: 0 };
let visit = 0;
function openScene(cls, html) {
  hush();
  $$('.ghost').forEach(g => g.remove());
  scene.className = cls;
  scene.innerHTML = html;
  if (visit) scene.focus({ preventScroll: true });
  return ++visit;
}

/* 玩一個遊戲：五關走完就孵一顆蛋 */
async function play(name, from = 0) {
  const game = Games[name], plan = game.plan(save.level);
  here.game = name;
  Day.show();
  const id = openScene('game ' + name, `
    <header class="bar">
      <button class="disc" id="home" aria-label="回到島上">${Art.icon.home}</button>
      <ol class="steps" aria-label="關卡進度">${plan.map(() => `<li>${Art.egg()}</li>`).join('')}</ol>
      <button class="disc" id="repeat" aria-label="再說一次">${Art.icon.speak}</button>
    </header>
    <div class="stage"></div>`);
  const stage = $('.stage', scene);
  let line = '';
  $('#home').onclick = () => { Sfx.tap(); hub(); };
  const askAgain = () => { show($('.ask', stage), line); return say(line); };
  $('#repeat').onclick = askAgain;
  /* 發呆二十秒就再說一次題目，只提醒一次，不會一直唸 */
  let reminded = 0;
  const remind = setInterval(() => {
    if (visit !== id) return clearInterval(remind);
    if (document.hidden || reminded > touched || Date.now() - Math.max(touched, saidAt) < 20000) return;
    reminded = Date.now();
    askAgain();
  }, 2000);
  for (let r = from; r < plan.length; r++) {
    here.round = r;
    $$('.steps li', scene).forEach((li, i) => { li.className = i < r ? 'done' : i === r ? 'now' : ''; });
    await new Promise(solved => game.round(stage, plan[r], {
      solved,
      alive: () => visit === id,
      /* 換題目：寫在畫面上，也唸出來；喇叭按鈕會重唸這句 */
      ask(text) { line = text; return askAgain(); },
      /* 只是回應，不換題目 */
      tell(text) { show($('.ask', stage), text); return say(text); },
    }));
    if (visit !== id) return;
  }
  hatch(name);
}

/* 五關完成：敲三下，孵出一隻小恐龍 */
function hatch(name) {
  const color = (rand(1, Art.BABY.length - 1) + (save.babies.at(-1) ?? 0)) % Art.BABY.length;
  save.babies.push(color);
  save.babies = save.babies.slice(-99);
  keep();
  here.game = name; here.round = 0;
  const id = openScene('hatch', `
    <p class="ask board">敲敲看，誰在蛋裡面？</p>
    <button class="nest-egg" aria-label="敲蛋">${Art.nested(Art.egg())}</button>
    <div class="after" hidden>
      <button class="chunky" id="more">${Art.icon.again}再玩一次</button>
      <button class="chunky plain" id="back">${Art.icon.home}回島上</button>
    </div>`);
  say('敲敲看，誰在蛋裡面？');
  let hits = 0;
  const egg = $('.nest-egg', scene);
  egg.onclick = async () => {
    if (hits > 2) return;
    hits++;
    Sfx.crack();
    $('.egg', egg).outerHTML = Art.egg(hits, 'hit');
    if (hits < 3) return;
    await wait(420);
    if (visit !== id) return;
    $('.egg', egg).outerHTML = Art.baby(color, 'born');
    egg.disabled = true;
    Sfx.win(); burst(egg);
    const n = save.babies.length;
    const words = `是${Art.BABY[color][2]}的小恐龍！島上有{${n}}隻小恐龍了。`;
    show($('.ask', scene), words);
    say(words);
    $('.after', scene).hidden = false;
    if (Day.over()) $('#more').hidden = true;
    $('#more').onclick = () => { Sfx.tap(); play(name); };
    $('#back').onclick = () => { Sfx.tap(); hub(); };
  };
}

/* ── 小動畫 ── */
function ghost(html, box) {
  const g = document.createElement('div');
  g.className = 'ghost';
  g.innerHTML = html;
  g.style.cssText = `left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px`;
  document.body.append(g);
  return g;
}
async function fly(html, from, to, ms = 300, lift = 50) {
  if (calm.matches) return;
  const g = ghost(html, from);
  const dx = to.left + to.width / 2 - from.left - from.width / 2;
  const dy = to.top + to.height / 2 - from.top - from.height / 2;
  const s = to.width / from.width;
  await g.animate([
    { transform: 'none' },
    { transform: `translate(${dx / 2}px,${dy / 2 - lift}px) scale(${(1 + s) / 2})` },
    { transform: `translate(${dx}px,${dy}px) scale(${s})` },
  ], { duration: ms, easing: 'ease-in-out' }).finished.catch(() => {});
  g.remove();
}
function wobble(el) {
  if (!calm.matches) el.animate([{ rotate: '0deg' }, { rotate: '-9deg' }, { rotate: '8deg' }, { rotate: '-5deg' }, { rotate: '0deg' }], { duration: 380 });
}
function burst(el) {
  if (calm.matches) return;
  const b = el.getBoundingClientRect(), colors = ['#ffd23f', '#ff7f3f', '#17a0a6', '#fff5dd', '#8a5bd6', '#63ae3f'];
  for (let i = 0; i < 18; i++) {
    const p = ghost('', { left: b.left + b.width / 2 - 8, top: b.top + b.height * 0.4, width: 16, height: 16 });
    p.classList.add('bit');
    p.style.background = colors[i % colors.length];
    const a = (i / 18) * Math.PI * 2, d = 90 + rand(0, 110);
    p.animate([
      { transform: 'none', opacity: 1 },
      { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 60}px) rotate(200deg)`, opacity: 1, offset: 0.6 },
      { transform: `translate(${Math.cos(a) * d * 1.2}px,${Math.sin(a) * d + 90}px) rotate(420deg)`, opacity: 0 },
    ], { duration: 1100 + rand(0, 300), easing: 'cubic-bezier(.2,.7,.4,1)' }).finished.catch(() => {}).then(() => p.remove());
  }
}
