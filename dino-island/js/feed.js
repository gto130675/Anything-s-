'use strict';
/* 餵多多：練數量、湊數、拿走。
   夠不夠由孩子自己決定，覺得好了才按鈴；數錯時多多的反應會讓他看出差幾個。 */
{
  const FOOD = {
    apple: { name: '蘋果', unit: '顆' },
    banana: { name: '香蕉', unit: '根' },
    grape: { name: '葡萄', unit: '串' },
    leaf: { name: '葉子', unit: '片' },
  };
  const some = (n, k) => `{${n}}${FOOD[k].unit}`;
  const food = (n, k) => some(n, k) + FOOD[k].name;

  Games.feed = {
    /* want 要幾個、have 盤子裡先放幾個、sum 用加的說、dots 顯示點點提示 */
    plan(level) {
      const [a, b, c, d] = shuffle(Object.keys(FOOD));
      if (level === 0) {
        return [[a, rand(1, 2)], [b, 3], [c, rand(2, 4)], [d, 4], [a, 5]].map(([k, n]) => ({ want: { [k]: n }, dots: true }));
      }
      if (level === 1) {
        const total = rand(5, 7);
        return [
          { want: { [a]: rand(3, 5) } },
          { want: { [b]: rand(6, 7) } },
          { want: { [c]: rand(2, 3), [d]: rand(2, 4) } },
          { want: { [a]: rand(8, 10) } },
          { want: { [b]: total }, have: { [b]: total - rand(2, 3) } },
        ];
      }
      const x = rand(3, 5), y = rand(2, 4), keep = rand(4, 6), total = rand(7, 9);
      return [
        { want: { [a]: rand(8, 10) } },
        { want: { [b]: total }, have: { [b]: rand(3, 4) } },
        { want: { [c]: x + y }, sum: [x, y] },
        { want: { [d]: keep }, have: { [d]: keep + rand(2, 4) } },
        { want: { [a]: rand(2, 3), [b]: rand(2, 4), [c]: rand(2, 3) } },
      ];
    },

    round(stage, { want, have = {}, sum, dots }, ctx) {
      const kinds = Object.keys(want), k0 = kinds[0], had = have[k0] || 0;
      const others = shuffle(Object.keys(FOOD).filter(k => !want[k])).slice(0, Math.max(1, 3 - kinds.length));
      const cells = Array(10).fill(null);
      for (const k in have) cells.fill(k, 0, have[k]);
      let busy = false;

      const line = sum ? `我要${food(sum[0], k0)}，再加${some(sum[1], k0)}！`
        : had > want[k0] ? `哇，太多了！我只要${food(want[k0], k0)}。`
        : had ? `盤子裡有${some(had, k0)}。我一共要${food(want[k0], k0)}。`
        : `我要${kinds.map(k => food(want[k], k)).join('，還有')}。`;
      const wish = sum
        ? `<span class="wish">${Art[k0]()}<b>${sum[0]}</b><b class="plus">+</b><b>${sum[1]}</b></span>`
        : kinds.map(k => `<span class="wish">${Art[k]()}<b>${want[k]}</b><i class="dots">${'<i></i>'.repeat(want[k])}</i></span>`).join('');

      stage.innerHTML = `
        <div class="ground"></div>
        <button class="eater" aria-label="多多">${Art.dino()}<b class="tally" aria-hidden="true"></b></button>
        <div class="order board ${dots ? 'show-dots' : ''}"><p class="ask"></p><div class="wishes">${wish}</div></div>
        <div class="tray" role="group" aria-label="盤子，有十格">${cells.map((_, i) => `<button class="cell" data-i="${i}"></button>`).join('')}</div>
        <div class="crates">
          ${shuffle([...kinds, ...others]).map(k => `<button class="crate" data-kind="${k}" aria-label="拿一${FOOD[k].unit}${FOOD[k].name}">${Art[k]()}</button>`).join('')}
          <button class="bell" aria-label="放好了，請多多吃">${Art.bell()}</button>
        </div>`;
      const dino = $('.dino', stage), tray = $('.tray', stage), tally = $('.tally', stage), slots = $$('.cell', stage);
      const box = el => ($('svg', el) || el).getBoundingClientRect();
      const mouth = () => { const b = dino.getBoundingClientRect(), s = b.width * 0.16; return { left: b.left + b.width * 0.66, top: b.top + b.height * 0.33, width: s, height: s }; };
      const where = k => cells.flatMap((c, i) => c === k ? [i] : []);

      function draw() {
        slots.forEach((el, i) => {
          const k = cells[i];
          el.innerHTML = k ? Art[k]() : '';
          el.classList.toggle('full', !!k);
          el.setAttribute('aria-label', k ? `拿走這${FOOD[k].unit}${FOOD[k].name}` : '空格');
        });
      }
      /* 數過的標上 1、2、3，超過的標紅色；多的都拿走後標籤就消失 */
      let over = null;
      function label(k) {
        slots.forEach(el => { delete el.dataset.n; el.classList.remove('extra'); });
        over = k && where(k).length > want[k] ? k : null;
        if (over) where(over).forEach((i, j) => { slots[i].dataset.n = j + 1; slots[i].classList.toggle('extra', j >= want[over]); });
      }
      async function put(k, from) {
        const i = cells.indexOf(null);
        if (i < 0) { wobble(tray); Sfx.back(); return; }
        cells[i] = k;
        draw(); Sfx.pop();
        if (over) label(over);
        slots[i].classList.add('away');
        await fly(Art[k](), from, box(slots[i]));
        slots[i].classList.remove('away');
      }
      async function take(i, from = box(slots[i])) {
        const k = cells[i], crate = $(`.crate[data-kind="${k}"]`, stage);
        cells[i] = null;
        draw(); Sfx.back(); label(over);
        await fly(Art[k](), from, box(crate));
      }

      /* 邊吃邊數，一口一個 */
      async function eat(list, k) {
        for (const [j, i] of list.entries()) {
          const from = box(slots[i]), count = say(`{#${j + 1}}`, 1.1);
          dino.classList.add('open');
          slots[i].classList.add('away');
          await fly(Art[k](), from, mouth(), 270, 30);
          if (!ctx.alive()) return;
          dino.classList.remove('open');
          Sfx.munch(j);
          tally.textContent = j + 1;
          if (!calm.matches) tally.animate([{ scale: 0.4 }, { scale: 1.25 }, { scale: 1 }], 220);
          await Promise.all([count, wait(190)]);
          if (!ctx.alive()) return;
        }
      }
      /* 指著盤子一個一個數 */
      async function countUp(list) {
        for (const [j, i] of list.entries()) {
          slots[i].dataset.n = j + 1;
          Sfx.tap();
          await say(`{#${j + 1}}`, 1.15);
          if (!ctx.alive()) return;
        }
      }

      async function check() {
        Sfx.bell();
        if (!cells.some(Boolean)) { wobble(tray); ctx.tell(`盤子還是空的喔。${line}`); return; }
        busy = true;
        label(null);
        const odd = cells.flatMap((k, i) => k && !want[k] ? [i] : []);
        const many = kinds.find(k => where(k).length > want[k]);
        const few = kinds.find(k => where(k).length < want[k]);
        if (odd.length) {
          odd.forEach(i => wobble(slots[i]));
          ctx.tell(`咦，我沒有點${FOOD[cells[odd[0]]].name}耶。`);
          await wait(450);
          if (!ctx.alive()) return;
          await Promise.all(odd.map(i => take(i)));
        } else if (many) {
          /* 吃到超過就打嗝，全部吐回盤子上，多的那幾個會標出來 */
          const list = where(many), bites = list.slice(0, want[many] + 1);
          await eat(bites, many);
          if (!ctx.alive()) return;
          dino.classList.add('puff');
          await wait(350);
          if (!ctx.alive()) return;
          Sfx.burp();
          dino.classList.replace('puff', 'open');
          tally.textContent = '';
          await Promise.all(bites.map(async (i, j) => {
            await wait(j * 40);
            await fly(Art[many](), mouth(), box(slots[i]), 420, 110);
            slots[i].classList.remove('away');
          }));
          if (!ctx.alive()) return;
          dino.classList.remove('open');
          label(many);
          ctx.tell(`嗝！太多了，我只要${food(want[many], many)}。`);
        } else if (few) {
          const list = where(few);
          await countUp(list);
          if (!ctx.alive()) return;
          Sfx.rumble(); wobble(dino);
          ctx.tell(list.length ? `只有${some(list.length, few)}，還不夠。我要${food(want[few], few)}。` : `還少了${FOOD[few].name}，我要${some(want[few], few)}。`);
        } else {
          for (const k of kinds) { await eat(where(k), k); if (!ctx.alive()) return; }
          dino.classList.add('happy');
          Sfx.win(); burst(dino);
          const n = want[k0], gap = Math.abs(n - had);
          await ctx.tell(sum ? `${some(sum[0], k0)}加${some(sum[1], k0)}，一共${some(n, k0)}！`
            : had > n ? `${some(had, k0)}拿走${some(gap, k0)}，剩下${some(n, k0)}！`
            : had ? `${some(had, k0)}再加${some(gap, k0)}，就是${some(n, k0)}！`
            : kinds.length > 1 ? '通通都對！好好吃！' : `${some(n, k0)}，剛剛好！好好吃！`);
          await wait(300);
          return ctx.solved();
        }
        /* 話還沒說完就可以動手改；錯過一次就多給點點提示 */
        $('.order', stage).classList.add('show-dots');
        busy = false;
      }

      /* 點一下或拖過去都可以 */
      let drag = null, dragged = false;
      const inside = (b, x, y, pad) => x > b.left - pad && x < b.right + pad && y > b.top - pad && y < b.bottom + pad;
      stage.onpointerdown = e => {
        const src = e.target.closest('.crate, .cell.full');
        dragged = false;
        if (!src || busy || drag) return;
        drag = { src, id: e.pointerId, x: e.clientX, y: e.clientY, i: src.dataset.i, k: src.dataset.kind || cells[src.dataset.i] };
        src.setPointerCapture(e.pointerId);
      };
      stage.onpointermove = e => {
        if (!drag || e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.g) {
          if (Math.hypot(dx, dy) < 10) return;
          dragged = true;
          drag.g = ghost(Art[drag.k](), box(drag.src));
          if (drag.i) drag.src.classList.add('away');
          Sfx.tap();
        }
        drag.g.style.transform = `translate(${dx}px,${dy}px) scale(1.2)`;
      };
      stage.onpointerup = stage.onpointercancel = e => {
        if (!drag || e.pointerId !== drag.id) return;
        const { g, i, k, src } = drag;
        drag = null;
        if (!g) return;
        const b = g.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
        g.remove();
        src.classList.remove('away');
        const home = inside(tray.getBoundingClientRect(), x, y, 34) || inside(dino.getBoundingClientRect(), x, y, 0);
        if (busy) return;
        if (i) { if (!home) take(+i, b); } else if (home) put(k, b); else { Sfx.back(); fly(Art[k](), b, box(src)); }
      };
      stage.onclick = e => {
        if (dragged) { dragged = false; return; }
        if (busy) return;
        const crate = e.target.closest('.crate'), cell = e.target.closest('.cell.full');
        if (crate) put(crate.dataset.kind, box(crate));
        else if (cell) take(+cell.dataset.i);
        else if (e.target.closest('.bell')) check();
        else if (e.target.closest('.eater')) { wobble(dino); ctx.ask(line); }
      };

      draw();
      ctx.ask(line);
    },
  };
}
