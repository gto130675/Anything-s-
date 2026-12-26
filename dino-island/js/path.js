'use strict';
/* 送恐龍蛋：先把路線排好再出發（最早的程式思維）。
   走錯時會指出是第幾步，路線留著讓孩子自己改。 */
{
  const DIR = { up: [0, -1, 0, '上'], right: [1, 0, 90, '右'], down: [0, 1, 180, '下'], left: [-1, 0, 270, '左'] };
  const MOST = 12;
  const id = (x, y) => x + ',' + y;

  /* 從一點走到另一點最少幾步；走不到就是 Infinity */
  function steps(map, from, to) {
    const seen = new Set([id(...from)]);
    let edge = [from];
    for (let n = 0; edge.length; n++) {
      if (edge.some(([x, y]) => x === to[0] && y === to[1])) return n;
      edge = edge.flatMap(([x, y]) => Object.values(DIR).map(([dx, dy]) => [x + dx, y + dy])).filter(([x, y]) => {
        const k = id(x, y);
        if (x < 0 || y < 0 || x >= map.cols || y >= map.rows || map.rocks.has(k) || seen.has(k)) return false;
        return seen.add(k);
      });
    }
    return Infinity;
  }
  /* 撿完所有蛋再到窩，最少要幾步（最多兩顆蛋，兩種順序都算） */
  function shortest(map, far = (a, b) => steps(map, a, b)) {
    const { start, nest, eggs: [p, q] } = map;
    if (!p) return far(start, nest);
    if (!q) return far(start, p) + far(p, nest);
    return Math.min(far(start, p) + far(p, q) + far(q, nest), far(start, q) + far(q, p) + far(p, nest));
  }
  /* 隨機出題，只留下「一定走得到、長度剛好」的地圖 */
  function makeMap({ cols = 5, rows = 4, rocks = 0, eggs = 0, min, max, bend, detour }) {
    const all = [...Array(cols * rows).keys()].map(i => [i % cols, Math.floor(i / cols)]);
    for (let t = 0; t < 3000; t++) {
      const [start, nest, ...rest] = shuffle(all);
      const map = { cols, rows, start, nest, eggs: rest.slice(0, eggs), rocks: new Set(rest.slice(eggs, eggs + rocks).map(p => id(...p))) };
      const n = shortest(map);
      if (n < min || n > max) continue;
      if (bend && (start[0] === nest[0] || start[1] === nest[1])) continue;
      if (detour && n === shortest(map, (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]))) continue;
      return map;
    }
    return { cols, rows, start: [0, 1], nest: [3, 1], eggs: [], rocks: new Set() };
  }

  Games.path = {
    makeMap, shortest,
    plan: level => [
      [
        { cols: 4, rows: 3, min: 2, max: 2 },
        { cols: 4, rows: 3, min: 3, max: 3 },
        { cols: 4, rows: 3, rocks: 1, min: 3, max: 4, bend: true },
        { cols: 4, rows: 3, rocks: 2, min: 4, max: 4, bend: true },
        { cols: 4, rows: 3, rocks: 2, eggs: 1, min: 3, max: 5 },
      ].map(m => ({ ...m, trail: true })),
      [
        { rocks: 2, min: 3, max: 4, bend: true },
        { rocks: 4, min: 4, max: 6, detour: true },
        { rocks: 3, eggs: 1, min: 4, max: 6 },
        { rocks: 5, eggs: 1, min: 5, max: 7 },
        { rocks: 6, eggs: 1, min: 6, max: 8, detour: true },
      ],
      [
        { rocks: 5, eggs: 1, min: 6, max: 7 },
        { rocks: 6, eggs: 1, min: 7, max: 9, detour: true },
        { rocks: 5, eggs: 2, min: 7, max: 9 },
        { rocks: 6, eggs: 2, min: 8, max: 10 },
        { rocks: 6, eggs: 2, min: 8, max: 11, detour: true },
      ],
    ][level],

    round(stage, task, ctx) {
      const map = makeMap(task), { cols, rows, start, nest, eggs, rocks } = map;
      let queue = [], bad = -1, busy = false, misses = 0, trip = 0, away = false;
      const line = eggs.length > 1 ? '先撿到{2}顆蛋，再送回窩裡。' : eggs.length ? '先去撿蛋，再送回窩裡。' : '按箭頭排好路，把蛋送回窩裡。';

      const tile = i => {
        const x = i % cols, y = Math.floor(i / cols), here = id(x, y);
        const what = rocks.has(here) ? Art.rock() : here === id(...nest) ? `<span class="home-nest">${Art.nested('<span class="laid"></span>')}</span>` : eggs.some(p => id(...p) === here) ? Art.egg() : '';
        return `<i class="tile ${(x + y) % 2 ? 'odd' : ''} ${here === id(...nest) ? 'goal' : ''}" data-at="${here}">${what}${Art.foot()}</i>`;
      };
      stage.innerHTML = `
        <div class="ground"></div>
        <div class="map" style="--cols:${cols};--rows:${rows}"><div class="tiles">${[...Array(cols * rows).keys()].map(tile).join('')}
          <span class="walker"><span class="hop">${Art.dino()}<span class="pack"></span></span></span></div></div>
        <div class="panel">
          <p class="ask board"></p>
          <ol class="queue" aria-label="排好的路線"></ol>
          <div class="keys">
            ${Object.entries(DIR).map(([d, [, , r, name]]) => `<button class="key ${d}" data-dir="${d}" aria-label="往${name}"><i style="rotate:${r}deg">${Art.icon.arrow}</i></button>`).join('')}
            <button class="disc" id="clear" aria-label="全部清掉">${Art.icon.again}</button>
            <button class="chunky" id="go">${Art.icon.go}出發</button>
          </div>
        </div>`;
      const walker = $('.walker', stage), pack = $('.pack', stage), list = $('.queue', stage);
      const at = (x, y) => $(`[data-at="${id(x, y)}"]`, stage);
      const go = ([x, y]) => { walker.style.setProperty('--x', x); walker.style.setProperty('--y', y); };
      const carry = n => { pack.innerHTML = Art.egg().repeat(n); };

      function draw() {
        const hole = queue.indexOf(null);
        list.innerHTML = queue.map((d, i) => d
          ? `<li><button class="card ${i === bad ? 'bad' : ''}" data-i="${i}" aria-label="第 ${i + 1} 步，往${DIR[d][3]}，點一下拿掉"><i style="rotate:${DIR[d][2]}deg">${Art.icon.arrow}</i></button></li>`
          : `<li><span class="card slot ${i === hole ? 'next' : ''}"></span></li>`).join('')
          + (hole < 0 && bad < 0 && queue.length < MOST ? '<li><span class="card slot next"></span></li>' : '');
        /* 簡單模式，或是錯兩次以後，先把腳印畫出來 */
        $$('.tile', stage).forEach(t => t.classList.remove('plan'));
        if (!busy && (task.trail || misses > 1)) {
          let [x, y] = start;
          for (const d of queue.filter(Boolean)) {
            x += DIR[d][0]; y += DIR[d][1];
            if (!at(x, y) || rocks.has(id(x, y))) break;
            at(x, y).classList.add('plan');
          }
        }
      }
      function reset() {
        $$('.tile', stage).forEach(t => t.classList.remove('been', 'picked'));
        carry(eggs.length ? 0 : 1);
        go(start);
        busy = away = false;
        draw();
      }
      /* 說哪裡走錯；話沒說完就可以開始改，一動手多多就回到起點 */
      async function oops(text) {
        const mine = trip;
        misses++; busy = false;
        draw();
        await ctx.tell(text);
        if (ctx.alive() && mine === trip && away) reset();
      }

      async function run() {
        queue = queue.filter(Boolean);
        bad = -1;
        if (!queue.length) { wobble($('.keys', stage)); ctx.tell('先按箭頭，幫多多排好路。'); return draw(); }
        busy = away = true;
        trip++;
        draw();
        Sfx.pop();
        const left = new Set(eggs.map(p => id(...p)));
        let [x, y] = start;
        for (const [i, d] of queue.entries()) {
          const [dx, dy] = DIR[d], next = [x + dx, y + dy], sea = !at(...next);
          $$('.card', list).forEach((c, j) => c.classList.toggle('now', j === i));
          if (dx) walker.classList.toggle('flip', dx < 0);
          if (sea || rocks.has(id(...next))) {
            if (!calm.matches) walker.animate([{ translate: '0 0' }, { translate: `${dx * 34}% ${dy * 34}%` }, { translate: '0 0' }], 320);
            await wait(150);
            if (!ctx.alive()) return;
            sea ? Sfx.splash() : Sfx.bump();
            bad = i;
            return oops(`第{#${i + 1}}步${sea ? '會掉進海裡' : '撞到石頭了'}，換個方向吧。`);
          }
          [x, y] = next;
          go(next); Sfx.step();
          await wait(400);
          if (!ctx.alive()) return;
          at(x, y).classList.add('been');
          if (left.delete(id(x, y))) { Sfx.pop(); at(x, y).classList.add('picked'); carry(eggs.length - left.size); }
          if (x === nest[0] && y === nest[1] && !left.size) {
            carry(0);
            $('.laid', stage).innerHTML = Art.egg().repeat(eggs.length || 1);
            $('.dino', stage).classList.add('happy');
            Sfx.win(); burst(walker);
            await ctx.tell(misses ? '送到了！你把路修好了，好厲害！' : `送到了！走了{${i + 1}}步，一次就成功！`);
            await wait(300);
            return ctx.solved();
          }
        }
        oops(x === nest[0] && y === nest[1] ? '蛋還沒撿到喔，先去撿蛋。' : '還沒到喔，再多排幾步。');
      }

      stage.onpointerdown = stage.onpointermove = stage.onpointerup = stage.onpointercancel = null;
      stage.onclick = e => {
        if (busy) return;
        const key = e.target.closest('.key'), card = e.target.closest('button.card');
        if (away) { const wrong = bad; reset(); bad = wrong; }
        if (key) {
          /* 先補空格，再換掉走錯的那步，不然就接在最後面 */
          let i = queue.indexOf(null);
          if (i < 0) i = bad;
          if (i >= 0) queue[i] = key.dataset.dir;
          else if (queue.length < MOST) queue.push(key.dataset.dir);
          else { wobble(list); return Sfx.back(); }
          bad = -1; Sfx.tap(); draw();
        } else if (card) {
          queue[card.dataset.i] = null;
          while (queue.length && !queue.at(-1)) queue.pop();
          bad = -1; Sfx.back(); draw();
        } else if (e.target.closest('#clear')) { queue = []; bad = -1; Sfx.back(); draw(); } else if (e.target.closest('#go')) run();
      };

      reset();
      ctx.ask(line);
    },
  };
}
