'use strict';
/* 所有圖案都在這裡，全部是 SVG。想換主角或水果的樣子，改這個檔案就好。 */

let artId = 0;
const svg = (w, h, body, cls = '') =>
  `<svg class="${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">${body}</svg>`;

const Art = {
  /* 主角多多。加上 class 會換表情：open 張嘴、happy 開心、sleep 睡著、puff 鼓臉頰 */
  dino(cls = '') {
    const id = 'd' + ++artId;
    const body = 'M92 232 C86 172 114 132 162 132 C214 132 244 172 242 232 C240 292 208 314 164 314 C120 314 96 290 92 232 Z';
    const head = 'M110 116 C90 62 132 12 198 12 C262 12 308 44 310 84 C311 99 303 107 291 111 C246 129 186 131 138 117 C127 126 114 126 110 116 Z';
    const spikes = [[172, 14, -6, 1], [136, 30, -38, 1.1], [113, 66, -66, 1.15], [104, 108, -84, 1], [97, 158, -70, 1.15], [88, 200, -58, 1], [56, 226, -22, .8], [28, 214, 22, .62]]
      .map(([x, y, r, s]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-17 10 C-9 -4 -5 -16 0 -20 C5 -16 9 -4 17 10 Z" fill="#ffd23f"/><path d="M0 -20 C5 -16 9 -4 17 10 L2 10 Z" fill="#f0a92b"/></g>`).join('');
    const toes = x => [-16, 0, 16].map(d => `<ellipse cx="${x + d}" cy="322" rx="6" ry="5" fill="#ffe9c4"/>`).join('');
    return svg(320, 336, `
      <defs>
        <clipPath id="${id}b"><path d="${body}"/></clipPath>
        <clipPath id="${id}h"><path d="${head}"/></clipPath>
      </defs>
      <ellipse cx="166" cy="326" rx="112" ry="9" fill="#2a1a10" opacity=".2"/>
      <g class="breathe">
        ${spikes}
        <path d="M110 226 C72 264 28 252 12 206 C9 194 22 189 30 199 C48 222 74 212 100 172 Z" fill="#ff7f3f"/>
        <path d="M110 226 C72 264 28 252 12 206 C34 240 74 236 104 200 Z" fill="#e2612a"/>
        <path d="M184 270 h48 v44 c0 12 -48 12 -48 0 Z" fill="#d5561f"/><ellipse cx="212" cy="320" rx="31" ry="11" fill="#d5561f"/>${toes(214)}
        <path d="${body}" fill="#ff7f3f"/>
        <g clip-path="url(#${id}b)">
          <path d="M180 156 C224 166 246 200 244 242 C242 288 216 312 184 314 C156 292 150 252 152 222 C154 188 164 164 180 156 Z" fill="#ffe2b0"/>
          <path d="M156 214 Q200 226 246 212 M154 246 Q200 260 248 244 M162 278 Q200 290 240 276" fill="none" stroke="#f2c27f" stroke-width="5" stroke-linecap="round"/>
          <path d="M80 214 C96 288 150 306 262 296 L262 330 L80 330 Z" fill="#c94a17" opacity=".28"/>
        </g>
        <circle cx="116" cy="188" r="10" fill="#e2612a"/><circle cx="132" cy="214" r="7" fill="#e2612a"/><circle cx="112" cy="232" r="8" fill="#e2612a"/>
        <path d="M98 284 C100 256 158 250 166 282 C168 298 162 306 162 316 C162 326 108 326 108 316 C108 306 97 300 98 284 Z" fill="#f26f30"/><ellipse cx="138" cy="321" rx="34" ry="12" fill="#f26f30"/>${toes(140)}
        <g class="jaw">
          <path d="M138 116 L266 110 Q238 94 257 70 L138 98 Z" fill="#7c1f2b"/>
          <path d="M160 116 C178 92 228 90 246 110 Z" fill="#ff8d8d"/>
          <path d="M116 102 C160 121 240 122 276 105 C286 100 292 106 289 117 C282 146 250 163 206 165 C158 167 120 152 116 102 Z" fill="#ffe2b0"/>
          <path d="M118 122 C132 152 176 160 212 158 C250 156 276 138 284 118 C284 144 250 163 206 165 C162 167 126 154 118 122 Z" fill="#f2c27f"/>
        </g>
        <g class="skull">
          <path d="M252 113 q6 17 12 -4 Z M272 107 q7 16 11 -5 Z" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>
          <path d="${head}" fill="#ff7f3f"/>
          <g clip-path="url(#${id}h)">
            <path d="M100 96 C150 122 240 122 316 78 L316 140 L100 140 Z" fill="#e2612a" opacity=".5"/>
            <path d="M136 42 C158 20 200 16 236 26 C204 26 172 34 150 56 Z" fill="#ffab73"/>
          </g>
          <path class="smile" d="M140 117 C188 130 246 128 291 111" fill="none" stroke="#7c1f2b" stroke-width="4.5" stroke-linecap="round"/>
          <ellipse class="cheek" cx="180" cy="98" rx="15" ry="9" fill="#ff4d4d" opacity=".42"/>
          <ellipse cx="292" cy="66" rx="4.5" ry="3.5" fill="#a93c10"/>
          <g class="eye">
            <circle cx="218" cy="60" r="23" fill="#fff"/><circle cx="224" cy="62" r="14" fill="#2d1a12"/>
            <circle cx="229" cy="55" r="5.5" fill="#fff"/><circle cx="218" cy="69" r="2.6" fill="#fff"/>
          </g>
          <path class="eye-happy" d="M196 66 Q218 40 240 66" fill="none" stroke="#2d1a12" stroke-width="7" stroke-linecap="round"/>
          <path class="eye-sleep" d="M196 60 Q218 78 240 60" fill="none" stroke="#2d1a12" stroke-width="7" stroke-linecap="round"/>
        </g>
        <path d="M184 192 C206 184 228 194 231 208 C233 221 218 226 204 220 C190 214 178 204 184 192 Z" fill="#f26f30"/>
        <path d="M200 218 C214 226 233 222 231 208" fill="none" stroke="#c94a17" stroke-width="4" stroke-linecap="round"/>
      </g>`, 'dino ' + cls);
  },

  BABY: [['#3fa7e8', '#2280bd', '藍色'], ['#ff6f8d', '#d94767', '粉紅色'], ['#ffc52e', '#dd9a10', '黃色'], ['#9a6be0', '#7447bb', '紫色'], ['#4fbf67', '#2f9648', '綠色'], ['#ff8a3d', '#dd6219', '橘色']],
  baby(color = 0, cls = '') {
    const [c, d] = Art.BABY[color % Art.BABY.length];
    return svg(100, 112, `
      <ellipse cx="50" cy="106" rx="30" ry="5" fill="#2a1a10" opacity=".2"/>
      <path d="M36 22 L41 4 L50 16 L59 4 L64 22 Z" fill="${d}" stroke="${d}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M70 88 C88 92 94 80 92 70 C84 78 76 74 70 72 Z" fill="${d}"/>
      <ellipse cx="50" cy="82" rx="25" ry="23" fill="${c}"/><ellipse cx="50" cy="87" rx="15" ry="16" fill="#fff1d2"/>
      <ellipse cx="37" cy="104" rx="10" ry="5" fill="${d}"/><ellipse cx="63" cy="104" rx="10" ry="5" fill="${d}"/>
      <path d="M50 12 C74 12 84 28 82 46 C80 62 66 68 50 68 C34 68 20 62 18 46 C16 28 26 12 50 12 Z" fill="${c}"/>
      <path d="M20 50 C28 64 72 64 80 50 C78 62 66 68 50 68 C34 68 22 62 20 50 Z" fill="${d}" opacity=".55"/>
      <circle cx="37" cy="40" r="8" fill="#2d1a12"/><circle cx="63" cy="40" r="8" fill="#2d1a12"/>
      <circle cx="40" cy="37" r="3" fill="#fff"/><circle cx="66" cy="37" r="3" fill="#fff"/>
      <path d="M43 52 Q50 59 57 52" fill="none" stroke="#2d1a12" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="27" cy="50" rx="5" ry="3" fill="#ff5d5d" opacity=".5"/><ellipse cx="73" cy="50" rx="5" ry="3" fill="#ff5d5d" opacity=".5"/>`, 'baby ' + cls);
  },

  apple: () => svg(64, 64, `
    <path d="M32 18 C20 7 5 17 7 35 C9 51 22 60 32 55 C42 60 55 51 57 35 C59 17 44 7 32 18 Z" fill="#ee3f33"/>
    <path d="M57 35 C55 51 42 60 32 55 C25 58 17 55 12 48 C28 54 46 46 50 15 C55 19 58 26 57 35 Z" fill="#bf2425"/>
    <path d="M14 30 C14 22 19 18 25 19" fill="none" stroke="#ffb3a0" stroke-width="5" stroke-linecap="round"/>
    <path d="M32 19 C32 12 34 8 38 5" fill="none" stroke="#6b3a1c" stroke-width="4" stroke-linecap="round"/>
    <path d="M35 12 C40 4 50 3 56 6 C52 14 43 16 35 12 Z" fill="#5bb045"/>`),
  banana: () => svg(64, 64, `
    <path d="M11 14 C9 40 30 58 54 48 C60 45 59 38 52 38 C38 38 27 28 22 13 C20 7 11 7 11 14 Z" fill="#ffd12f"/>
    <path d="M11 22 C14 44 34 57 54 48 C60 45 59 38 52 38 C36 48 19 40 11 22 Z" fill="#eda81c"/>
    <path d="M11 15 C10 7 20 5 22 13 L20 17 C17 14 13 14 11 15 Z" fill="#6b4a1c"/><path d="M53 38 C60 38 60 46 54 48 Z" fill="#6b4a1c"/>
    <path d="M18 24 C22 33 30 40 39 43" fill="none" stroke="#fff0a0" stroke-width="4" stroke-linecap="round"/>`),
  grape: () => svg(64, 64, `
    <path d="M32 16 C31 10 33 6 37 3" fill="none" stroke="#6b3a1c" stroke-width="4" stroke-linecap="round"/>
    <path d="M33 12 C40 3 52 5 56 11 C49 18 39 18 33 12 Z" fill="#5bb045"/>
    ${[[18, 24], [32, 22], [46, 24], [25, 36], [39, 36], [32, 49]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9.5" fill="#6a3fb5"/><circle cx="${x - 1.5}" cy="${y - 1.5}" r="7.5" fill="#8a5bd6"/><circle cx="${x - 3.5}" cy="${y - 4}" r="2.4" fill="#d9c4ff"/>`).join('')}`),
  leaf: () => svg(64, 64, `
    <path d="M9 55 C3 27 22 7 57 7 C59 40 40 60 9 55 Z" fill="#54b348"/>
    <path d="M9 55 C40 60 59 40 57 7 C46 30 28 46 9 55 Z" fill="#2f8a3a"/>
    <path d="M5 60 C18 42 34 26 50 14 M22 41 L20 27 M33 30 L32 18 M25 40 L39 41 M36 29 L49 29" fill="none" stroke="#c9efb0" stroke-width="3" stroke-linecap="round"/>`),

  /* 恐龍蛋，crack 是裂開的程度 0–3 */
  egg(crack = 0, cls = '') {
    const id = 'e' + ++artId;
    const shape = 'M40 4 C62 4 76 40 76 63 C76 85 60 97 40 97 C20 97 4 85 4 63 C4 40 18 4 40 4 Z';
    const cracks = ['', 'M40 30 L34 40 L43 46', 'M22 48 L32 42 L38 52 L46 43 L54 51', 'M5 58 L16 48 L25 58 L34 46 L43 58 L52 46 L62 57 L75 50'][crack];
    return svg(80, 100, `<defs><clipPath id="${id}"><path d="${shape}"/></clipPath></defs>
      <path d="${shape}" fill="#fff3d9"/>
      <g clip-path="url(#${id})"><circle cx="24" cy="38" r="8" fill="#17a0a6"/><circle cx="56" cy="30" r="6" fill="#ff7f3f"/><circle cx="50" cy="62" r="10" fill="#17a0a6"/><circle cx="22" cy="72" r="7" fill="#ff7f3f"/><circle cx="66" cy="82" r="8" fill="#ffd23f"/>
      <path d="M58 6 C78 40 74 84 20 92 L40 110 L90 100 L90 10 Z" fill="#c98f4a" opacity=".28"/></g>
      <path d="M17 46 C20 32 26 22 33 17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>
      <path d="${cracks}" fill="none" stroke="#5a3a20" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`, 'egg ' + cls);
  },
  /* 巢分前後兩層，蛋夾在中間才像坐在裡面 */
  nestBack: () => svg(140, 74, '<ellipse cx="70" cy="66" rx="62" ry="7" fill="#2a1a10" opacity=".18"/><ellipse cx="70" cy="28" rx="57" ry="17" fill="#6d4320"/>', 'nest-back'),
  nestFront: () => svg(140, 74, `
    <path d="M8 26 C12 58 34 68 70 68 C106 68 128 58 132 26 C118 42 96 46 70 46 C44 46 22 42 8 26 Z" fill="#c4853f"/>
    <path d="M12 38 L44 54 M22 52 L62 50 M50 62 L92 48 M78 60 L126 36 M100 60 L130 30 M34 60 L16 34 M64 66 L58 48 M112 52 L90 64" stroke="#8a5527" stroke-width="4" stroke-linecap="round"/>
    <path d="M18 34 L54 47 M66 52 L110 42 M40 64 L74 58" stroke="#e8b468" stroke-width="3.5" stroke-linecap="round"/>`, 'nest-front'),
  nested: inside => `<span class="nested">${Art.nestBack()}${inside}${Art.nestFront()}</span>`,
  rock: () => svg(100, 90, `
    <ellipse cx="50" cy="82" rx="44" ry="7" fill="#2a1a10" opacity=".2"/>
    <path d="M8 74 C4 52 18 24 40 16 C62 8 88 30 93 58 C95 72 92 80 80 81 L20 81 C12 81 9 79 8 74 Z" fill="#8b7f8f"/>
    <path d="M93 58 C95 72 92 80 80 81 L20 81 C12 81 9 79 8 74 C34 78 64 66 72 26 C83 34 91 46 93 58 Z" fill="#665a70"/>
    <path d="M22 46 C26 34 34 27 43 25" fill="none" stroke="#c3b9c4" stroke-width="6" stroke-linecap="round"/><path d="M52 50 L60 60 L56 70" fill="none" stroke="#4d4358" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`),
  truck: (cls = '') => svg(200, 124, Art.truckBody, cls),
  truckBody: `
    <circle cx="84" cy="34" r="16" fill="#ee3f33"/><circle cx="58" cy="30" r="15" fill="#54b348"/><circle cx="34" cy="36" r="14" fill="#ffd12f"/><circle cx="104" cy="38" r="13" fill="#8a5bd6"/>
    <path d="M6 36 H122 L114 88 H18 Z" fill="#17a0a6"/><path d="M12 64 L118 64 L114 88 H18 Z" fill="#0d7780"/>
    <path d="M34 46 V78 M62 46 V78 M90 46 V78" stroke="#0d7780" stroke-width="5" stroke-linecap="round"/>
    <path d="M124 26 H160 C170 26 176 34 180 48 L194 58 C198 62 198 68 198 76 V92 H124 Z" fill="#ffd23f"/>
    <path d="M124 74 H198 V92 H124 Z" fill="#e5a51b"/><path d="M136 36 H158 C164 36 168 44 171 56 H136 Z" fill="#bdf0f2"/><path d="M136 56 L150 36 H158 L146 56 Z" fill="#fff" opacity=".8"/>
    <rect x="8" y="86" width="190" height="10" rx="5" fill="#3b2314"/><circle cx="194" cy="72" r="5" fill="#fff5dd"/>
    ${[44, 158].map(x => `<g class="wheel" style="transform-origin:${x}px 98px"><circle cx="${x}" cy="98" r="22" fill="#3b2314"/><circle cx="${x}" cy="98" r="11" fill="#fff5dd"/><path d="M${x - 8} 98 H${x + 8} M${x} 90 V106" stroke="#8a5527" stroke-width="4" stroke-linecap="round"/></g>`).join('')}`,

  /* 島上地圖用的小橋 */
  bridge: () => svg(340, 200, `
    <path d="M8 84 H332 C336 130 330 168 304 184 C250 206 90 206 36 184 C10 168 4 130 8 84 Z" fill="#2fb2b4"/><path d="M8 84 H84 C78 120 96 150 92 199 C70 197 50 191 36 184 C10 168 4 130 8 84 Z" fill="#b0743a"/><path d="M332 84 H256 C262 120 244 150 248 199 C270 197 290 191 304 184 C330 168 336 130 332 84 Z" fill="#935d2a"/>
    <path d="M0 88 C0 82 4 80 10 80 H84 C83 90 83 98 84 106 C56 100 30 112 6 104 C2 100 0 94 0 88 Z M340 88 C340 82 336 80 330 80 H256 C257 90 257 98 256 106 C284 100 310 112 334 104 C338 100 340 94 340 88 Z" fill="#7cc351"/>
    <path d="M112 172 q12 -8 24 0 M184 180 q12 -8 24 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>
    <rect x="62" y="78" width="216" height="66" rx="10" fill="#e9b96a"/><rect x="62" y="126" width="216" height="18" rx="9" fill="#c4853f"/><rect x="62" y="78" width="216" height="10" rx="5" fill="#ffe2a6"/>
    <path d="M92 126 L112 94 L132 126 Z" fill="#5a3a20"/><rect x="152" y="94" width="34" height="34" rx="2" fill="#5a3a20"/><circle cx="228" cy="111" r="18" fill="#5a3a20"/>
    <g transform="translate(6 10) scale(.6)">${Art.truckBody}</g>`),
  volcano: () => svg(520, 300, `
    <g class="smoke"><circle cx="256" cy="34" r="24" fill="#fff" opacity=".85"/><circle cx="286" cy="18" r="17" fill="#fff" opacity=".7"/><circle cx="232" cy="14" r="13" fill="#fff" opacity=".6"/></g>
    <path d="M0 300 C96 276 150 150 204 62 C222 54 296 54 314 62 C362 150 420 276 520 300 Z" fill="#8d5a6b"/>
    <path d="M314 62 C362 150 420 276 520 300 L268 300 C300 240 314 150 290 58 Z" fill="#6f4159"/>
    <path d="M204 62 C222 54 296 54 314 62 C322 76 310 92 302 82 C296 74 288 84 288 104 C288 128 268 128 268 106 C268 90 256 84 252 100 C248 146 226 148 226 114 C226 92 214 92 206 94 C196 92 198 72 204 62 Z" fill="#ff6a3c"/>
    <ellipse cx="259" cy="62" rx="55" ry="8" fill="#ffc53d"/>`, 'volcano'),
  cloud: (cls = '') => svg(200, 80, `<path d="M30 74 C6 74 2 46 26 42 C26 18 62 10 76 28 C88 4 132 8 134 36 C158 26 182 42 176 58 C174 70 166 74 156 74 Z" fill="#fff" opacity=".88"/><path d="M30 74 C14 74 8 62 12 52 C40 66 130 68 177 52 C176 68 168 74 156 74 Z" fill="#b9e6ea" opacity=".8"/>`, 'cloud ' + cls),
  palm: (cls = '') => svg(160, 220, `
    <path d="M70 216 C78 160 80 110 66 62 L82 58 C100 108 98 164 94 216 Z" fill="#a8692f"/><path d="M84 216 C92 160 92 108 76 60 L82 58 C100 108 98 164 94 216 Z" fill="#7f4b1e"/>
    ${[[-150, 1], [-105, .9], [-64, .95], [-25, 1], [12, .82], [178, .8]].map(([r, s], i) => `<path transform="translate(76 60) rotate(${r}) scale(${s})" d="M0 0 C22 -24 56 -20 78 6 C56 2 26 6 0 0 Z" fill="${i % 2 ? '#2f8a3a' : '#48a544'}"/>`).join('')}
    <circle cx="70" cy="66" r="8" fill="#6b3a1c"/><circle cx="84" cy="68" r="8" fill="#6b3a1c"/>`, 'palm ' + cls),
  bush: (cls = '') => svg(200, 90, `<path d="M6 90 C-4 60 22 42 42 50 C46 20 88 12 102 38 C122 14 164 26 160 56 C186 52 204 72 194 90 Z" fill="#3f9a41"/><path d="M6 90 C2 78 6 66 12 60 C40 82 130 84 190 66 C198 74 198 84 194 90 Z" fill="#2a7434"/>`, 'bush ' + cls),
  foot: () => svg(40, 40, `<ellipse cx="20" cy="26" rx="10" ry="9" fill="#a8692f"/><circle cx="9" cy="13" r="4.5" fill="#a8692f"/><circle cx="20" cy="9" r="4.8" fill="#a8692f"/><circle cx="31" cy="13" r="4.5" fill="#a8692f"/>`, 'foot'),
  bell: () => svg(80, 80, `<circle cx="40" cy="12" r="6" fill="none" stroke="#3b2314" stroke-width="5"/><path d="M28 62 a12 12 0 0 0 24 0 Z" fill="#3b2314"/><path d="M40 14 C60 14 62 34 64 46 C65 54 70 56 72 62 H8 C10 56 15 54 16 46 C18 34 20 14 40 14 Z" fill="#ee4a35"/><path d="M52 18 C61 24 62 36 64 46 C65 54 70 56 72 62 H44 C54 50 56 34 52 18 Z" fill="#bf2f22"/><path d="M25 44 C26 32 29 25 34 22" fill="none" stroke="#ffb7a3" stroke-width="5" stroke-linecap="round"/>`),

  icon: {
    home: svg(48, 48, '<path d="M6 24 L24 8 L42 24 M12 21 V40 H36 V21" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="M20 40 V29 H28 V40" fill="currentColor"/>'),
    speak: svg(48, 48, '<path d="M6 18 H14 L25 9 V39 L14 30 H6 Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M32 17 Q37 24 32 31 M38 11 Q47 24 38 37" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>'),
    again: svg(48, 48, '<path d="M38 17 A16 16 0 1 0 40 27" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/><path d="M40 7 V19 H28" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>'),
    go: svg(48, 48, '<path d="M15 9 L38 24 L15 39 Z" fill="currentColor" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>'),
    arrow: svg(48, 48, '<path d="M24 40 V11 M10 24 L24 9 L38 24" fill="none" stroke="currentColor" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>'),
  },
};
