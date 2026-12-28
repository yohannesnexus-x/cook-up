// Original plate illustrations for the recipes that have no photograph.
// Keep the drawings self-contained so they render offline inside an <img>.
const dishArt = (() => {
  const ids =
    'shiro misir kik gomen atkilt doro tibs firfir chechebsa genfo kinche ful fatira fosolia timatim keysir azifa spris injera ambasha'.split(
      ' ',
    );
  const cache = new Map();

  return function dishArt(id) {
    if (cache.has(id)) return cache.get(id);
    const index = ids.indexOf(id);
    if (index < 0) return '';
    // A stable seed keeps every carved edge and grain in the same place.
    let seed = 27 + 153 * index,
      defs = '';
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
    const transform = (x = 0, y = 0, t = 0, s = 1) =>
      `transform="translate(${Math.round(x)} ${Math.round(y)}) rotate(${Math.round(t)}) scale(${s})"`;
    const move = (a, ...coords) => `<g ${transform(...coords)}>${a}</g>`;
    const color = (c) => (c[0] === '@' ? 'url(#' + c.slice(1) + ')' : c === 'none' ? c : '#' + c);
    const path = (d, c = 'fff', attr = '') => `<path d="${d}" fill="${color(c)}" ${attr}/>`;
    const line = (d, c, w = 1, attr = '') =>
      path(d, 'none', `stroke="${color(c)}" stroke-width="${w}" ${attr}`);
    const oval = (x, y, rx, ry, c, attr = '') =>
      `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color(c)}" ${attr}/>`;
    const disk = (r, c, attr = '') => oval(0, 0, r, r, c, attr);
    const ring = (r, c, w, attr = '') =>
      disk(r, 'none', `stroke="${color(c)}" stroke-width="${w}" ${attr}`);
    const def = (name, shape) => {
      defs += '<g id="' + name + '">' + shape + '</g>';
    };
    const use = (name, ...coords) => {
      if (ingredients.has(name)) {
        ingredients.get(name)();
        ingredients.delete(name);
      }
      return `<use xlink:href="#${name}" ${transform(...coords)}/>`;
    };
    const ingredients = new Map();
    function gradient(n, colors, position = 'cx=".34" cy=".24" r=".79"', kind = 'radialGradient') {
      defs +=
        `<${kind} id="${n}" ${position}>` +
        colors
          .split(' ')
          .map((c, i, l) => `<stop offset="${i / (l.length - 1)}" stop-color="#${c}"/>`)
          .join('') +
        `</${kind}>`;
      return '@' + n;
    }
    function pattern(n, g, w) {
      defs += `<pattern id="${n}" patternUnits="userSpaceOnUse" width="${w}" height="${w}">${g}</pattern>`;
      return '@' + n;
    }
    // Hand-cut contours with rounded edges.
    function blob(r, n = 24, k = 0.09) {
      let points = Array.from({ length: n }, (_, i) => {
        const a = (i * Math.PI * 2) / n,
          l = r * (1 - k + 2 * rand() * k);
        return [Math.round(l * Math.cos(a)), Math.round(l * Math.sin(a))];
      });
      const mid = (i) => points[i].map((v, j) => Math.round((v + points[(i + 1) % n][j]) / 2));
      return 'M' + mid(n - 1) + 'Q' + times(n, (i) => ' ' + points[i] + ' ' + mid(i)) + 'Z';
    }
    function scatter(names, n, r, scale = 1) {
      const pieces = names.split(' ');
      return times(n, (i) => {
        const a = i * 2.399 + rand() * 0.35,
          d = r * Math.sqrt((i + rand()) / n);
        return use(
          pieces[Math.floor(rand() * pieces.length)],
          d * Math.cos(a),
          d * Math.sin(a),
          a * 57 + rand() * 180,
          Math.round(scale * (8 + rand() * 5)) / 10,
        );
      });
    }
    const flour = gradient('flour', 'fff2d4 dfb987 ae7953');
    const holes = pattern(
      'holes',
      times(25, () => {
        const x = Math.round(rand() * 31),
          y = Math.round(rand() * 31),
          r = Math.round(rand() * 12 + 4) / 10;
        return oval(x, y + 1, r, r, 'fff5d9') + oval(x, y, r, r, '754736');
      }),
      32,
    );
    const spice = pattern(
      'spice',
      times(43, (i) =>
        oval(
          Math.floor(rand() * 43),
          Math.floor(rand() * 43),
          i % 4 ? 1 : 2,
          i % 3 ? 0.8 : 1.5,
          i % 4 ? '4c1e12' : 'ffdf8e',
        ),
      ),
      44,
    );
    const egg = gradient('egg', 'fffdf6 fff9df f1be63 b24a13');
    const butter = gradient('butter', 'ffdc4c f6a007 bb4511');
    const herb = gradient('herb', 'bdde5e 709531 2e5411');
    const op = (n) => `opacity="${n}"`;
    const rim = ['155c56', '176656', '974220', 'a74724', '255f6b', '086260', '176861', '194e65', '7a2933'][
      index % 9
    ];
    const glaze = gradient('glaze', 'fffffb fff5df e6c697 fff3d1');
    const plate =
      disk(168, gradient('base', 'fffdf2 fbf4e4 b28a67')) +
      disk(165, glaze) +
      ring(161, rim, 1.5) +
      ring(157, rim, 3) +
      ring(151, rim, 4, 'stroke-linecap="butt" stroke-dasharray="4 6"') +
      ring(145, rim, 1) +
      disk(141, gradient('inset', 'c2a579 f4dfb7 fffae8')) +
      disk(163, spice, op(0.09));
    const rolls = () => {
      const wrap = 'M-62-18Q-4-21 57-20C68-17 67 12 60 19Q-8 21-62 17C-72 14-73-12-62-18Z';
      const bread = gradient(
        'bread',
        '87543b e5bf8e fde7bb ddb37e 986443',
        'x1="0" y1="1" x2="0" y2="0"',
        'linearGradient',
      );
      def(
        'roll',
        oval(1, 6, 68, 21, '441807', op(0.45)) +
          path(wrap, bread) +
          path(wrap, holes, op(0.57)) +
          line('M-58 13Q-1 7 59 10', '865133', 1.5) +
          line('M-58 14Q-1 8 59 11', 'f9d9a7', 2) +
          oval(58, -1, 11, 20, 'f9dea8') +
          oval(59, -1, 9, 17, '79472b') +
          line('M61-16C49-12 52 19 61 11C67 6 66-9 60-8Q55-7 59 4', 'ddb883', 3),
      );
      return move(use('roll', -4, -112, 1, 0.88) + use('roll', 4, -80, -5, 0.97), 0, 0, -32);
    };
    function sauce(colors, r = 126) {
      const d = blob(r, 43, 0.06);
      return (
        move(path(d, '5b200a', op(0.65)), 2, 6) +
        path(d, gradient('sauce', colors)) +
        path(d, spice, op(0.24))
      );
    }
    function bits() {
      const shades = {
        beef: 'b85a2d 7d3018 46170f',
        beet: 'f74969 b80d43 71002f',
        potato: 'fff299 ffc653 e88817',
        carrot: 'ffb132 f86e0f c3330b',
        tomato: 'ff8155 f03a14 ad190c',
        onion: 'fff4fa e6b3c8 a44a70',
        green: '92c051 41771d 244711',
        torn: 'ffb243 e6651d 9b3211',
        kita: 'ffda6f ef8b27 b4440e',
      };
      for (const [k, colors] of Object.entries(shades)) {
        const d =
          k === 'carrot'
            ? 'M-7-28L6-26 8 25 4 28-5 26Z'
            : k === 'green'
              ? 'M-5-26Q-8 5-3 25L4 26Q1 5 5-24Z'
              : k === 'torn' || k === 'kita'
                ? blob(24, 12, 0.42)
                : 'M-13-14L6-17 16-10 15 12 7 17-14 14-18 2Z';
        ingredients.set(k, () =>
          def(
            k,
            move(path(d, '39160b', op(0.47)), 1, 3) +
              path(d, gradient('g' + k, colors)) +
              line(
                k === 'carrot' || k === 'green' ? 'M-2-20L-3 10' : 'M-12 5L-13-10 3-13',
                'fff3bf',
                2,
                op(0.42),
              ) +
              (k === 'torn' || k === 'kita'
                ? path(d, k === 'torn' ? holes : spice, op(0.6))
                : k === 'tomato'
                  ? line('M-5-2l4-3M4 5l2-4M-6 5l4 1', 'ffbe71', 3)
                  : ''),
          ),
        );
      }
      def(
        'chili',
        oval(1, 3, 15, 11, '2b280c', op(0.4)) +
          oval(0, 0, 12, 8, 'none', 'stroke="#235119" stroke-width="6"') +
          oval(0, -2, 12, 8, 'none', 'stroke="#9dbf3a" stroke-width="4"') +
          path('M-3-8Q-8-3-5 2L-11-4Z', 'd9ea83') +
          oval(6, 3, 2, 1.5, 'fff8be'),
      );
      def(
        'slice',
        line('M-24-10Q-22 13 1 11Q22 10 24-11', '97375e', 8) +
          line('M-24-10Q-22 10 1 8Q22 7 24-11', 'f9e5e0', 5),
      );
    }
    const swirl = (c) =>
      line('M-97 18C-76 86 78 103 88 22C95-29-3-49-43-17C-77 7-22 50 38 22Q49 17 40 9', c, 5, op(0.56));
    const lentils = (colors) => {
      const g = gradient('beans', colors);
      def(
        'bean',
        oval(0, 2, 8, 6, '411a0a', op(0.38)) + oval(0, 0, 8, 6, g) + oval(-2, -3, 3, 1, 'fff4b1', op(0.65)),
      );
    };
    function food() {
      switch (id) {
        case 'shiro':
          return (
            sauce('ffb328 ec6412 a72e0c') +
            swirl('a7320c') +
            move(swirl('ffbd4a'), -1, -5) +
            line('M-84-45Q-40-85 39-64M101-30Q128 31 83 73', 'ffce67', 6, op(0.6)) +
            scatter('onion tomato', 13, 48, 0.36) +
            scatter('onion tomato', 7, 22, 0.43)
          );
        case 'misir':
          lentils('ffa140 d84c11 94230c');
          return (
            sauce('f55e1a c03b0e 850f08') + scatter('bean', 110, 117, 1.1) + scatter('onion', 8, 39, 0.36)
          );
        case 'kik':
          lentils('fff690 fbc331 c7750a');
          return (
            sauce('ffdc46 f5ab08 bc6b0e') + scatter('bean', 102, 117, 1.33) + scatter('chili', 7, 85, 0.92)
          );
        case 'gomen': {
          const leaf =
            'M-28-3Q-33-13-20-11Q-15-23-6-16Q3-22 7-13Q17-17 21-9L31 0Q15 4 16 10Q4 16-5 14Q-12 19-18 11Q-29 8-28-3Z';
          def(
            'kale',
            path(leaf, gradient('kaleLeaf', '94bf3b 46761d 143e1e')) +
              line('M-29-2Q-8 4 21 0M-12 0L-2-9M-5 1L5 10', 'bad366', 1.8, op(0.6)),
          );
          return (
            sauce('6a941e 285b19 093611', 114) +
            scatter('kale', 69, 106) +
            scatter('green onion', 11, 88, 0.48) +
            scatter('chili', 6, 85, 0.88)
          );
        }
        case 'atkilt':
          return (
            sauce('ffce33 ea8d1d c85e15', 119) +
            scatter('potato potato carrot', 42, 110, 1.04) +
            scatter('carrot potato', 18, 96, 0.87) +
            scatter('slice', 7, 96, 0.73)
          );
        case 'doro': {
          const leg = 'M-18-34C-60-29-55 38-3 31C34 25 15 12 57 5L54-9C20-5 18-38-18-34Z';
          def(
            'leg',
            path('M43-5L66-7C75-25 89-3 80 0C87 14 66 16 66 6L43 5Z', 'edc796') +
              path(leg, gradient('legColor', 'f87b26 bc340d 641404')) +
              path(leg, spice, op(0.44)) +
              line('M-41-6Q-29-36 5-21', 'ffac56', 5),
          );
          def(
            'boiled',
            oval(2, 4, 26, 35, '531407') +
              oval(0, 0, 25, 33, egg) +
              line('M-11-4Q-7 3-8 13M-3-13Q2-3 0 12', 'cf7923', 2),
          );
          return (
            sauce('db3b0a a4220b 671106') +
            scatter('onion', 13, 99, 0.29) +
            use('leg', 20, -43, 8) +
            use('leg', -25, 13, 117) +
            use('boiled', 63, 20, 29) +
            use('boiled', 14, 74, -34)
          );
        }
        case 'tibs':
          return (
            sauce('d98943 9d4820 622713', 114) +
            scatter('beef tomato beef', 45, 107) +
            scatter('slice beef chili', 14, 95, 0.88) +
            scatter('green', 7, 76, 0.92)
          );
        case 'firfir':
          return (
            sauce('e6651a bf360d 691407', 116) +
            scatter('torn', 53, 108) +
            scatter('tomato chili', 11, 103, 0.79) +
            scatter('chili', 4, 42)
          );
        case 'chechebsa':
          return (
            sauce('fdb83c d36510 782816', 116) +
            scatter('kita', 51, 109) +
            line(
              'M-68-69Q8-25 89-24T-48-24C-71-17 45 26 83 24S-42 1-80 4Q-90 17 47 58T-53 54Q-111 47 9 99',
              'ffcb3c',
              6,
              op(0.8),
            )
          );
        case 'genfo': {
          const d = blob(128, 37, 0.04);
          return (
            path(d, gradient('dough', 'fff6ce f2cf95 d09056 89451f')) +
            path(d, spice, op(0.13)) +
            ring(80, 'ffe8ad', 7, op(0.43)) +
            disk(61, 'fbe5af') +
            disk(57, 'ab582a') +
            disk(49, butter) +
            path(blob(39, 23, 0.23), 'aa2908') +
            disk(37, spice) +
            line('M-31-18Q-18-37 5-30', 'fb8a18', 5)
          );
        }
        case 'kinche':
          const kernel = 'M-4-3Q3-6 6-1L4 2Q0 6-5 3Z';
          const cracked = gradient('cracked', 'fff6c8 eec584 ae6a27');
          def('wheat', path(kernel, cracked) + line('M-2 0L3-1', '9a652e', 1));
          const grains = pattern(
            'grains',
            times(26, (i) => use('wheat', (i * 11) % 37, (i * 9) % 34, rand() * 180, 0.9)),
            37,
          );
          return (
            sauce('fce2a3 edc07b b5762d') +
            disk(122, grains) +
            scatter('wheat', 61, 116, 1.34) +
            path(blob(34, 9, 0.24), butter) +
            path('M-20-18L9-22 23 7-9 16Z', 'ffee93')
          );
        case 'ful':
          lentils('d28943 8c3b19 53230f');
          return (
            sauce('d48839 9c451b 602616') +
            swirl('e1a34f') +
            scatter('bean', 52, 111, 1.6) +
            scatter('tomato', 14, 69, 0.89) +
            scatter('onion', 13, 62, 0.49) +
            scatter('chili', 7, 78)
          );
        case 'fosolia':
          return (
            sauce('eca335 d27022 9a4a11', 108) +
            scatter('green green carrot', 63, 99, 1.15) +
            scatter('slice tomato green green', 15, 92, 0.86)
          );
        case 'timatim':
          return (
            sauce('f18139 de5132 b12a1f', 118) +
            scatter('tomato', 52, 114, 1.17) +
            scatter('tomato onion', 24, 110, 0.69) +
            scatter('slice chili', 15, 114, 0.91) +
            use('lemon', -83, -64, 62)
          );
        case 'keysir':
          return (
            sauce('ef86a6 ca4672 931935', 118) +
            scatter('beet beet potato', 55, 114, 1.21) +
            scatter('chili onion', 16, 112, 0.83) +
            use('lemon', 88, -58, -122)
          );
        case 'azifa':
          lentils('d3c866 858339 454825');
          return (
            sauce('bebb64 807736 495325') +
            scatter('bean', 135, 118, 1.33) +
            scatter('chili onion onion', 25, 118, 0.65) +
            use('lemon', -24, 103, -16) +
            use('lemon', -86, 62, 34)
          );
      }
    }
    function lemon() {
      const wedge = 'M-41-16A41 41 0 0 0 41-16Z';
      def(
        'lemon',
        move(path(wedge, '57270d', op(0.32)), 0, 5) +
          path(wedge, 'ffb212') +
          move(path(wedge, 'fff9b9'), 0, -4, 0, 0.93) +
          move(path(wedge, gradient('pulp', 'fff58e ffd12e ffc00d')), 0, -5, 0, 0.79) +
          line('M-26-3L0-18 28-4M-11 11L0-18 13 11', 'fff9c7', 2.2),
      );
    }
    function juice() {
      lemon();
      const glass = 'M-96-118Q-103-137 0-137Q103-137 96-118L69 131C64 161-64 161-69 131Z';
      const layer = (y, w, h, l, r, c) => {
        const a = y - h;
        return path(
          `M${-w} ${a}Q0 ${a + 37} ${w} ${a}L${l} ${y}Q0 ${y + 34} ${-l} ${y}Z`,
          gradient('layer' + r, c, 'x1="0" y1=".5" x2="1" y2=".5"', 'linearGradient'),
        );
      };
      return (
        oval(2, 138, 66, 17, '553421', op(0.23)) +
        path(glass, gradient('glass', 'fff c2d4d2 819994')) +
        line('M-91-117L-63 129Q-59 145-12 145', 'fff', 5, op(0.85)) +
        layer(120, 82, 75, 65, 1, '466b1c 9ebf34 b5d846 a0c338 536f16') +
        layer(39, 82, 83, 75, 2, 'ed8510 ffd732 ffe168 ffc413 d9850e') +
        layer(-42, 73, 90, 83, 3, 'c84a19 ff7622 ff9346 fd6e16 d53a07') +
        path(glass, spice, op(0.11)) +
        oval(0, -117, 94, 21, 'ff9754', 'stroke="#fefcf0" stroke-width="4"') +
        line('M-78-92L-65 31M-63 44L-57 103', 'fff', 9, op(0.56)) +
        line('M77-85L63 54', 'fff', 4, op(0.36)) +
        line('M20-112L73-163', '496a70', 12) +
        line('M20-115L74-166', 'e1f6fa', 6) +
        use('lemon', -60, -115, 180, 1.24)
      );
    }
    function loaf() {
      const top = blob(131, 35, 0.035);
      const crust = gradient('crust', 'ffd07b f7ad45 cc6618 9d3907');
      const wedge = 'M0-30L0-116A117 117 0 0 1 82-82L21-21Z';
      const cut = gradient('cut', 'ffdc84 f7982f cb5310');
      def(
        'segment',
        path(wedge, cut) +
          line('M0-30L0-116M0-116Q43-115 82-82', '8d3906', 6) +
          line('M5-33L4-115M8-111Q48-107 77-82', 'ffe692', 3) +
          line('M17-97Q30-78 32-52M55-79L32-52', 'b64405', 4) +
          line('M21-97Q38-91 53-83', 'ffdb83', 4),
      );
      return (
        move(path(top, '50200e', op(0.55)), 1, 6) +
        path(top, crust) +
        times(8, (i) => use('segment', 0, 0, i * 45)) +
        disk(34, '9e410a') +
        disk(30, crust) +
        ring(18, '82320b', 4, 'stroke-dasharray="4 9"') +
        disk(9, cut) +
        path(top, spice, op(0.36))
      );
    }
    function pastry() {
      const toast = gradient('toast', 'fff5bd f7c24c b65317');
      const slab = 'M-41-38Q-18-41 26-37L37-31 40 37Q21 34-32 39L-42 36Z';
      def(
        'pastry',
        move(path(slab, '742d14'), 0, 6) +
          move(path(slab, 'e9971e'), 0, 4) +
          path(slab, toast) +
          path(slab, spice, op(0.62)) +
          line('M-37 29Q-43-21-36-32Q-4-36 12-33', 'ffea9c', 4) +
          line('M-36-34L-2-3 32-29', 'b45615', 3, op(0.54)) +
          line('M-33-35L-2-8 28-31', 'fff0af', 3, op(0.78)),
      );
      return move(
        use('pastry', -45, -42, 6, 1.12) +
          use('pastry', 45, -55, 2, 1.13) +
          use('pastry', -54, 45, -8, 1.14) +
          use('pastry', 47, 42, 6, 1.12) +
          use('pastry', -3, 1, 18, 1.26) +
          line('M-89-48Q45-76 75-58C104-43-40-37-68-17S69-22 87 2Q94 12-43 36T54 53', 'c66706', 6) +
          line('M-89-50Q45-78 75-60C104-45-40-39-68-19S69-24 87 0Q94 10-43 34T54 51', 'ffbb15', 4),
        0,
        0,
        -23,
      );
    }
    function teff() {
      const flat = blob(131, 47, 0.034);
      const stack =
        move(path(flat, '885737'), 0, 10) +
        move(path(flat, 'ffcfa0'), 0, 7) +
        move(path(flat, '865938'), 0, 4) +
        path(flat, flour) +
        path(flat, holes, op(0.69));
      const pair = rolls();
      return stack + move(pair, 0, 0, 180) + pair + move(pair, 0, 0, 180, 0.83);
    }
    let interior;
    if (id === 'spris') interior = juice();
    else if (id === 'injera') interior = teff();
    else if (id === 'ambasha') interior = loaf();
    else if (id === 'fatira') interior = pastry();
    else {
      bits();
      if (['timatim', 'keysir', 'azifa'].includes(id)) lemon();
      const rolled = index <= 6 || id === 'fosolia';
      const dish = food();
      interior = rolled ? move(dish, 12, 17, 0, 0.9) + rolls() : dish;
    }
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="-180 -180 360 360" width="360" height="360" stroke-linejoin="round" stroke-linecap="round"><defs>' +
      defs +
      '</defs>' +
      (id === 'spris' ? '' : plate) +
      interior +
      '</svg>';
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    cache.set(id, url);
    return url;
  };
})();
