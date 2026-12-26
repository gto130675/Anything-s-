'use strict';
/* 島上首頁、給大人的設定、開始。 */

$('#world').innerHTML = `
  <svg class="stars" viewBox="0 0 400 200" preserveAspectRatio="xMidYMin slice">${[[30, 30, 2], [74, 66, 1.4], [120, 22, 1.8], [166, 80, 1.3], [208, 36, 2.2], [262, 70, 1.5], [300, 24, 1.9], [344, 58, 1.4], [376, 28, 2], [50, 104, 1.3], [236, 104, 1.6], [330, 100, 1.4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff5dd"/>`).join('')}</svg>
  <i id="sun"></i>${Art.cloud('c1')}${Art.cloud('c2')}${Art.cloud('c3')}${Art.volcano()}<i class="sea"></i>`;

const PLACES = [
  ['path', '送恐龍蛋', `${Art.palm()}<span class="on-nest">${Art.nested(Art.egg())}</span>`],
  ['bridge', '修橋', Art.bridge()],
  ['feed', '餵多多', `${Art.dino()}<span class="snack">${Art.apple()}${Art.banana()}</span>`],
];

function hub() {
  here.game = null;
  Day.show();
  const night = Day.over(), n = save.babies.length;
  openScene('hub' + (night ? ' night' : ''), `
    <svg class="land" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
      <path class="far" d="M-10 96 C110 6 300 -6 450 74 C600 26 850 20 1010 92 V610 H-10 Z"/>
      <path class="near" d="M-10 262 C180 196 420 236 570 286 C760 340 900 280 1010 300 V610 H-10 Z"/>
      <path class="lit" d="M-10 262 C180 196 420 236 570 286 C760 340 900 280 1010 300 V318 C900 298 760 358 570 304 C420 254 180 214 -10 282 Z"/>
      <path class="beach" d="M-10 470 C240 420 600 452 1010 484 V610 H-10 Z"/>
    </svg>
    <h1>恐龍島</h1>
    <button class="chunky plain" id="grown-ups">給大人</button>
    ${PLACES.map(([id, name, art]) => `<button class="place at-${id}" data-game="${id}"><span class="pic">${art}</span><span class="sign">${name}</span></button>`).join('')}
    <div class="babies" role="img" aria-label="已經孵出 ${n} 隻小恐龍">${save.babies.slice(-10).map((c, i) => `<i style="--i:${i}">${Art.baby(c)}</i>`).join('')}${n > 10 ? `<b>${n} 隻</b>` : ''}</div>
    ${night ? '<p class="bedtime board">多多睡著了，明天再一起玩！</p>' : ''}`);
  if (night) {
    $('.at-feed .dino', scene).classList.add('sleep');
    $('.at-feed .pic', scene).insertAdjacentHTML('beforeend', '<b class="zzz" aria-hidden="true">Z z z</b>');
    say('太陽下山了。多多睡著了，明天再一起玩！');
  }
  $$('.place', scene).forEach(b => {
    b.onclick = () => {
      if (Day.over()) { say('噓，多多睡著了。'); return wobble(b); }
      Sfx.pop();
      play(b.dataset.game);
    };
  });
  $('#grown-ups').onclick = openGrownUps;
}

/* ── 給大人 ── */
const panel = $('#panel');
function openGrownUps() {
  hush();
  findVoice();
  $(`[name=level][value="${save.level}"]`, panel).checked = true;
  $(`[name=minutes][value="${save.minutes}"]`, panel).checked = true;
  $('#voice').checked = save.voice;
  $('#sound').checked = save.sound;
  $('#no-voice').hidden = !!voice;
  $('#wake').hidden = !Day.over();
  panel.showModal();
}
panel.onchange = ({ target: el }) => {
  if (el.name === 'level' || el.name === 'minutes') save[el.name] = +el.value;
  if (el.id === 'voice' || el.id === 'sound') save[el.id] = el.checked;
  keep();
  if (el.id === 'voice' && el.checked) say('多多會說話了。'); else if (el.id === 'voice') hush();
  if (el.id === 'sound' && el.checked) Sfx.bell();
  $('#wake').hidden = !Day.over();
};
$('#close').onclick = () => panel.close();
$('#wake').onclick = () => { Day.wake(); panel.close(); };
panel.onclick = e => { if (e.target === panel) panel.close(); };
panel.onclose = () => { if (!here.game) hub(); };

/* ── 開始 ── */
setInterval(Day.tick, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); else Day.tick(); });
document.addEventListener('contextmenu', e => { if (!panel.open) e.preventDefault(); });

function start(state) {
  if (save.last && Date.now() - save.last > REST) Day.wake();
  if (state && Games[state.game]) play(state.game, state.round || 0); else hub();
}
/* 網頁更新時接著玩同一關 */
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ game: here.game, round: here.round }));
if (hot?.ready) hot.ready(start); else start(hot?.data);
