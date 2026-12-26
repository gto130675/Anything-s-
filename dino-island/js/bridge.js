'use strict';
/* 修橋：認形狀、轉方向、兩塊拼成一塊。
   形狀對但方向不對時，會停在洞上等孩子點一下轉過來。 */
{
  /* same：轉幾度看起來一樣（正方形 90、長方形 180、其他 360） */
  const SHAPE = {
    square: { name: '正方形', same: 90, fill: '#ffd23f', dark: '#d9970f', d: 'M-50 -50 H50 V50 H-50 Z' },
    circle: { name: '圓形', same: 90, fill: '#3fa7e8', dark: '#1f78b4', d: 'M-50 0 A50 50 0 1 1 50 0 A50 50 0 1 1 -50 0 Z' },
    triangle: { name: '三角形', same: 360, fill: '#ff6f4d', dark: '#cf4526', d: 'M0 -48 L50 46 H-50 Z' },
    corner: { name: '三角形', same: 360, fill: '#ff7f9c', dark: '#d34d70', d: 'M-50 -50 L50 50 H-50 Z' },
    half: { name: '半圓形', same: 360, fill: '#9468dd', dark: '#6b41b3', d: 'M-50 25 A50 50 0 0 1 50 25 Z' },
    bar: { name: '長方形', same: 180, fill: '#1fb0b0', dark: '#0d7780', d: 'M-50 -25 H50 V25 H-50 Z' },
  };
  const part = (type, rot = 0, x = 0, y = 0) => ({ type, rot, x, y });
  const fits = (type, a, b) => (a - b) % SHAPE[type].same === 0;
  const corners = (x = 0) => [[part('corner', 0, x), part('corner', 180, x)], [part('corner', 90, x), part('corner', 270, x)]];

  /* 一個洞可以有好幾種補法 ways，孩子用哪一種都算對 */
  const one = (type, rot = 0) => ({ w: 100, ways: [[part(type, rot)]] });
  const turned = type => one(type, SHAPE[type].same === 180 ? 90 : 90 * rand(1, 3));
  const byCorners = () => ({ w: 100, ways: corners() });
  const byBars = () => ({ w: 100, ways: [[part('bar', 0, 0, -25), part('bar', 0, 0, 25)], [part('bar', 90, -25), part('bar', 90, 25)]] });
  const byHalves = () => ({ w: 100, ways: [[part('half', 0, 0, -25), part('half', 180, 0, 25)], [part('half', 270, -25), part('half', 90, 25)]] });
  const long = () => ({ w: 200, ways: [-50, 50].flatMap(x => corners(-x).map(c => [part('square', 0, x), ...c])) });

  Games.bridge = {
    plan(level) {
      const easy = shuffle(['circle', 'square', 'triangle']), tricky = shuffle(['triangle', 'half', 'bar']);
      return [
        [
          { holes: [one('circle'), one('square')] },
          { holes: [one('triangle'), one(easy.find(t => t !== 'triangle'))], extra: 1 },
          { holes: easy.map(t => one(t)), extra: 1 },
          { holes: shuffle([one('half'), one('bar'), one('square')]), extra: 1 },
          { holes: shuffle([turned('triangle'), one('circle')]), turn: true, extra: 1 },
        ],
        [
          { holes: easy.map(t => one(t)), extra: 1 },
          { holes: tricky.map(turned), turn: true },
          { holes: shuffle([byCorners(), one('circle')]), turn: true, extra: 1 },
          { holes: shuffle([byHalves(), turned('bar')]), turn: true, extra: 1 },
          { holes: shuffle([long(), turned('half')]), turn: true, extra: 1 },
        ],
        [
          { holes: [...tricky.map(turned)], turn: true, extra: 2 },
          { holes: shuffle([byBars(), byHalves()]), turn: true, extra: 1 },
          { holes: shuffle([byCorners(), turned('triangle'), turned('half')]), turn: true, extra: 1 },
          { holes: shuffle([long(), byHalves()]), turn: true, extra: 1 },
          { holes: shuffle([byCorners(), byBars(), byHalves()]), turn: true },
        ],
      ][level];
    },

    round(stage, { holes: plan, turn, extra = 0 }, ctx) {
      const holes = plan.map(h => ({ ...h, live: h.ways.map(way => way.map(p => ({ ...p, done: false }))) }));
      const need = holes.flatMap(h => h.ways[0]);
      const spare = shuffle(Object.keys(SHAPE).filter(t => t !== 'corner' && !need.some(p => p.type === t))).slice(0, extra).map(t => part(t));
      const pieces = shuffle([...need, ...spare]).map((p, i) => {
        const off = turn && SHAPE[p.type].same > 90 ? (SHAPE[p.type].same === 180 ? 90 : 90 * rand(1, 3)) : 0;
        return { i, type: p.type, spin: p.rot + off, state: 'home', x: 0, y: 0 };
      });
      const pair = holes.some(h => h.ways[0].length > 1);
      const line = pair ? '有的洞要用{2}塊拼起來。點一下可以轉。' : turn ? '找一樣的形狀補洞。點一下可以轉。' : '橋破洞了！找一樣的形狀補起來。';
      let busy = false;

      stage.innerHTML = '<p class="ask board"></p><svg class="river"></svg>';
      const view = $('.river', stage);
      const holeArt = h => {
        const all = h.ways[0].map(p => `<path d="${SHAPE[p.type].d}" transform="translate(${p.x} ${p.y}) rotate(${p.rot})"/>`).join('');
        return `<g class="hole"><g class="rim">${all}</g><g class="deep">${all}</g></g>`;
      };
      const pieceArt = p => {
        const s = SHAPE[p.type], c = 'pc' + p.i;
        return `<g class="piece" data-i="${p.i}" role="button" aria-label="${s.name}"><circle r="68" fill="transparent"/><g class="turn">
          <clipPath id="${c}"><path d="${s.d}"/></clipPath><path d="${s.d}" fill="${s.fill}"/>
          <path d="${s.d}" fill="none" stroke="${s.dark}" stroke-width="16" clip-path="url(#${c})"/><path d="${s.d}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5" clip-path="url(#${c})"/></g></g>`;
      };
      view.innerHTML = `<g class="land"></g><g class="truck"><g>${Art.truckBody}</g></g><g class="deck"></g><g class="holes">${holes.map(holeArt).join('')}</g><g class="pieces">${pieces.map(pieceArt).join('')}</g>`;
      const truck = $('.truck', view), holeEls = $$('.hole', view), pieceEls = pieces.map(p => $(`.piece[data-i="${p.i}"]`, view));

      let W = 0, H = 0, top = 0;
      function move(p) {
        const el = pieceEls[p.i];
        el.style.transform = `translate(${p.x}px,${p.y}px)`;
        $('.turn', el).style.transform = `rotate(${p.spin}deg) scale(${p.state === 'drag' ? 1.1 : 1})`;
        el.dataset.state = p.state;
      }
      /* 畫面大小改變時重新排版（直的、橫的都可以玩） */
      function layout() {
        const b = view.getBoundingClientRect();
        if (!b.width || !b.height) return;
        const ratio = b.width / b.height;
        view.classList.add('still');
        W = Math.max(560, 640 * ratio); H = W / ratio;
        top = Math.max(232, H * 0.35);
        view.setAttribute('viewBox', `0 0 ${W} ${H}`);
        const gap = 26, wide = holes.reduce((s, h) => s + h.w + gap, gap), x0 = (W - wide) / 2, x1 = x0 + wide, shore = top + 196;
        $('.land', view).innerHTML = `
          <rect x="${x0 - 30}" y="${top + 40}" width="${wide + 60}" height="${H}" fill="#2fb2b4"/>
          ${[0, 1, 2].map(i => `<path d="M${x0 + 20 + i * wide / 3} ${top + 176 + (i % 2) * 9} q14 -10 28 0 t28 0" fill="none" stroke="#c9f4ee" stroke-width="5" stroke-linecap="round"/>`).join('')}
          <path d="M-9 ${top} H${x0 + 14} C${x0 - 2} ${top + 60} ${x0 + 26} ${top + 110} ${x0 - 4} ${H} H-9 Z" fill="#b0743a"/><path d="M${W + 9} ${top} H${x1 - 14} C${x1 + 2} ${top + 60} ${x1 - 26} ${top + 110} ${x1 + 4} ${H} H${W + 9} Z" fill="#935d2a"/>
          <path d="M-9 ${top} H${x0 + 14} C${x0 + 10} ${top + 14} ${x0 + 12} ${top + 22} ${x0 + 8} ${top + 30} C${x0 * 0.6} ${top + 18} ${x0 * 0.3} ${top + 36} -9 ${top + 26} Z M${W + 9} ${top} H${x1 - 14} C${x1 - 10} ${top + 14} ${x1 - 12} ${top + 22} ${x1 - 8} ${top + 30} C${x1 + x0 * 0.4} ${top + 18} ${x1 + x0 * 0.7} ${top + 36} ${W + 9} ${top + 26} Z" fill="#63ae3f"/>
          <path d="M-9 ${shore + 10} C${W * 0.25} ${shore - 22} ${W * 0.6} ${shore + 26} ${W + 9} ${shore - 6} V${H + 9} H-9 Z" fill="#f5d293"/><path d="M-9 ${shore + 10} C${W * 0.25} ${shore - 22} ${W * 0.6} ${shore + 26} ${W + 9} ${shore - 6} V${shore + 4} C${W * 0.6} ${shore + 38} ${W * 0.25} ${shore - 8} -9 ${shore + 22} Z" fill="#fff1cf"/>`;
        $('.deck', view).innerHTML = `
          <rect x="${x0 - 12}" y="${top}" width="${wide + 24}" height="152" rx="16" fill="#e9b96a"/><path d="M${x0 - 12} ${top + 126} H${x1 + 12} V${top + 136} a16 16 0 0 1 -16 16 H${x0 + 4} a16 16 0 0 1 -16 -16 Z" fill="#c4853f"/>
          <rect x="${x0 - 12}" y="${top}" width="${wide + 24}" height="13" rx="6.5" fill="#ffe2a6"/>`;
        let x = x0 + gap;
        holes.forEach((h, i) => { h.x = x + h.w / 2; h.y = top + 71; x += h.w + gap; holeEls[i].style.transform = `translate(${h.x}px,${h.y}px)`; });
        const n = pieces.length, per = W > n * 132 ? n : Math.ceil(n / Math.ceil(n * 132 / W)), lines = Math.ceil(n / per);
        const mid = (shore + 14 + H) / 2;
        pieces.forEach((p, i) => {
          const row = Math.floor(i / per), inRow = Math.min(per, n - row * per);
          p.hx = W / 2 + ((i % per) - (inRow - 1) / 2) * Math.min(160, W / per);
          p.hy = mid + (row - (lines - 1) / 2) * 128;
          if (p.state === 'home') { p.x = p.hx; p.y = p.hy; }
          if (p.hole) { p.x = p.hole.x + p.at.x; p.y = p.hole.y + p.at.y; }
          move(p);
        });
        truck.style.transform = `translate(${Math.min(x0 - 196, W * 0.02)}px,${top - 119}px)`;
        view.getBoundingClientRect(); /* 先定位，再打開動畫，形狀才不會從角落飛進來 */
        view.classList.remove('still');
      }

      /* 找出這塊能補哪裡；rot 是 null 代表先不管方向 */
      function match(h, p, rot) {
        const open = h.live.flat().filter(q => !q.done && q.type === p.type && (rot === null || fits(p.type, rot, q.rot)));
        return open.sort((a, b) => Math.hypot(h.x + a.x - p.x, h.y + a.y - p.y) - Math.hypot(h.x + b.x - p.x, h.y + b.y - p.y))[0];
      }
      function home(p) { p.state = 'home'; p.hole = p.at = null; p.x = p.hx; p.y = p.hy; move(p); }
      function settle(p, h, q) {
        h.live = h.live.filter(way => {
          const hit = way.find(o => !o.done && o.type === q.type && o.x === q.x && o.y === q.y && fits(q.type, o.rot, q.rot));
          return hit && (hit.done = true);
        });
        Object.assign(p, { state: 'set', hole: h, at: q, x: h.x + q.x, y: h.y + q.y });
        move(p); Sfx.snap();
        $('.pieces', view).prepend(pieceEls[p.i]);
        if (holes.every(o => o.live.some(way => way.every(q2 => q2.done)))) win();
      }
      function drop(p) {
        const h = holes.find(o => Math.abs(p.x - o.x) < o.w / 2 + 40 && Math.abs(p.y - o.y) < 105);
        if (!h) { Sfx.back(); return home(p); }
        const stuck = pieces.find(o => o !== p && o.state === 'loose' && o.hole === h);
        if (stuck) home(stuck);
        const good = match(h, p, p.spin), near = match(h, p, null);
        if (good) return settle(p, h, good);
        if (near) {
          Object.assign(p, { state: 'loose', hole: h, at: near, x: h.x + near.x, y: h.y + near.y });
          move(p); Sfx.bump();
          ctx.tell('形狀對了！點一下，轉轉看。');
        } else {
          Sfx.back(); home(p);
          ctx.tell(h.live.some(way => way.every(q => q.done)) ? '這個洞補好了喔。' : `${SHAPE[p.type].name}放不進去，再找找看。`);
        }
      }
      function spin(p) {
        p.spin += 90; Sfx.turn(); move(p);
        const q = p.state === 'loose' && match(p.hole, p, p.spin);
        if (q) settle(p, p.hole, q);
      }
      async function win() {
        busy = true;
        watch.disconnect();
        view.classList.add('fixed');
        await wait(350);
        if (!ctx.alive()) return;
        Sfx.win();
        const talk = ctx.tell('橋修好了！出發！');
        Sfx.engine();
        truck.classList.add('drive');
        const y = `${top - 119}px`;
        const trip = truck.animate([{ transform: truck.style.transform }, { transform: `translate(${W + 40}px,${y})` }], { duration: calm.matches ? 600 : 2500, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
        await Promise.all([talk, trip]);
        ctx.solved();
      }

      /* 拖曳：手指會擋住圖形，所以用手拖時往上抬一點 */
      let drag = null;
      const point = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(view.getScreenCTM().inverse());
      stage.onclick = null;
      stage.onpointerdown = e => {
        const el = e.target.closest('.piece'), p = el && pieces[el.dataset.i];
        if (!p || busy || drag || p.state === 'set') return;
        const m = point(e);
        drag = { p, id: e.pointerId, x: e.clientX, y: e.clientY, dx: p.x - m.x, dy: p.y - m.y, up: e.pointerType === 'touch' ? 44 : 0 };
        view.setPointerCapture(e.pointerId);
        $('.pieces', view).append(el);
      };
      stage.onpointermove = e => {
        if (!drag || e.pointerId !== drag.id) return;
        if (!drag.on) {
          if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 10) return;
          drag.on = true;
          drag.p.state = 'drag'; drag.p.hole = null;
          Sfx.tap();
          if (!synth || !synth.speaking) say(SHAPE[drag.p.type].name);
        }
        const m = point(e);
        drag.p.x = m.x + drag.dx; drag.p.y = m.y + drag.dy - drag.up;
        move(drag.p);
      };
      stage.onpointerup = stage.onpointercancel = e => {
        if (!drag || e.pointerId !== drag.id) return;
        const { p, on } = drag;
        drag = null;
        if (on) drop(p); else spin(p);
      };

      const watch = new ResizeObserver(() => { if (ctx.alive()) layout(); else watch.disconnect(); });
      watch.observe(view);
      layout();
      ctx.ask(line);
    },
  };
}
