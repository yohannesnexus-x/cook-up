{
  const $ = (i) => document.getElementById(i),
    esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const ic = (n) => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const by = Object.create(null),
    key = 'cookup1';
  R.forEach((r) => (by[r.id] = r));
  const dk = (d) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(),
    today = () => dk(new Date()),
    plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  let S = {
    have: 'egg bread onion garlic tomato chili potato oil berbere milk sugar oats banana peanut flour injera shiro lentil'.split(
      ' ',
    ),
    ate: [],
  };
  try {
    const o = JSON.parse(localStorage.getItem(key));
    if (o && Array.isArray(o.have) && Array.isArray(o.ate)) S = o;
  } catch (e) {}
  S = {
    day: today(),
    plan: {},
    shop: [],
    fast: true,
    theme: 'auto',
    ppl: '',
    mine: [],
    ings: [],
    saved: [],
    ...S,
  };
  if (!Array.isArray(S.saved)) S.saved = [];
  // UI language never changes the canonical recipe, unit or shopping-list keys.
  let am = S.lang === 'am';
  const tr = (text) => (am && Object.hasOwn(UI_AM, text) ? UI_AM[text] : text);
  const title = (r) => (am ? CATALOG_AM[r.id]?.n || r.am || r.n : r.n);
  const instruction = (r, i) => (am && CATALOG_AM[r.id]?.p[i]) || r.p[i]?.[0] || '';
  const item = (x) => (am && x[1]) || x[0];
  const listing = (n) => {
    const r = R.find((x) => x.n === n);
    return r ? title(r) : n === 'your list' ? tr(n) : n;
  };
  const aliases = {};
  for (const [id, label] of Object.entries(ING_AM)) {
    aliases[id] = ING[id][1];
    ING[id][1] = label;
  }
  // Bind only the authored HTML. Dynamic recipes, inputs, custom items and photos are never scanned.
  const bindings = [];
  function bind(node, key, original) {
    const label = original.trim().replace(/\s+/g, ' ');
    if (!Object.hasOwn(UI_AM, label)) return;
    bindings.push(() => {
      const value = am ? original.replace(original.trim(), () => UI_AM[label]) : original;
      if (key) node.setAttribute(key, value);
      else node.nodeValue = value;
    });
  }
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) bind(walker.currentNode, '', walker.currentNode.nodeValue);
  for (const key of ['placeholder', 'aria-label', 'title'])
    document.querySelectorAll('[' + key + ']').forEach((el) => bind(el, key, el.getAttribute(key)));
  const hasIngredient = (id) => typeof id === 'string' && Object.hasOwn(ING, id);
  // The person's own recipes and ingredients join the built-in ones. Text is cleaned here because it can come from a pasted backup.
  const clean = (t, n) =>
      String(t ?? '')
        .replace(/[<>&"`]/g, '')
        .replace(/'/g, '’')
        .trim()
        .slice(0, n),
    pos0 = (v, m) => Math.min(m, Math.max(0, +v || 0)),
    okId = (x) => typeof x === 'string' && /^my-[a-z0-9]{4,20}$/.test(x);
  const G0 = GROUPS.map((g) => g[1]),
    COL = ['#a8401a', '#2f6b34', '#7d1f45', '#94652a', '#b3271a', '#5a3524'];
  function join() {
    for (let i = R.length; i--; )
      if (R[i].my) {
        delete by[R[i].id];
        R.splice(i, 1);
      }
    for (const k in ING) if (okId(k)) delete ING[k];
    GROUPS.forEach((g, i) => (g[1] = G0[i]));
    S.ings = S.ings.filter((x) => x && okId(x.id) && clean(x.n, 30));
    for (const x of S.ings) {
      ING[x.id] = [
        clean(x.n, 30),
        clean(x.am, 30),
        pos0(x.k, 900),
        pos0(x.p, 100),
        x.a ? 1 : 0,
        x.k === '' || x.k == null,
      ];
      GROUPS[Number.isInteger(x.g) && GROUPS[x.g] ? x.g : 0][1] += ' ' + x.id;
    }
    S.mine = S.mine.filter(
      (m) =>
        m &&
        okId(m.id) &&
        clean(m.n, 50) &&
        Array.isArray(m.i) &&
        Array.isArray(m.p) &&
        m.i.some((x) => hasIngredient(x?.[0])) &&
        m.p.some((x) => clean(x?.[0], 600)),
    );
    S.mine.forEach((m, j) => {
      const o = {
        my: 1,
        id: m.id,
        n: clean(m.n, 50),
        am: clean(m.am, 30),
        d: clean(m.d, 120),
        c: COL[j % COL.length],
        t: Math.round(pos0(m.t, 999)) || 1,
        s: Math.round(pos0(m.s, 30)) || 1,
        b: m.b ? 1 : 0,
        x: m.x ? 1 : 0,
        i: m.i
          .filter((x) => hasIngredient(x?.[0]))
          .map((x) => [x[0], pos0(x[1], 1e5), pos0(x[2], 1e5), clean(x[3], 10)]),
        p: m.p.map((x) => [clean(x?.[0], 600), Math.round(pos0(x?.[1], 600))]).filter((x) => x[0]),
      };
      R.unshift(o);
      by[o.id] = o;
    });
    S.shop = S.shop.filter((x) => x && (!x.i || hasIngredient(x.i)));
  }
  join();
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  function look() {
    const h = document.documentElement;
    if (S.theme === 'light' || S.theme === 'dark') h.dataset.app = S.theme;
    else delete h.dataset.app;
    const dark = S.theme === 'dark' || (S.theme === 'auto' && systemDark.matches);
    document.querySelector('meta[name="theme-color"]').content = dark ? '#0d241f' : '#def4eb';
  }
  look();
  systemDark.addEventListener('change', look);
  const save = () => {
    try {
      localStorage.setItem(key, JSON.stringify(S));
      return true;
    } catch (e) {
      notify(tr('Could not save changes. Check the space on your phone.'));
      return false;
    }
  };
  const fresh = () => {
    if (S.day !== today()) {
      S.day = today();
      S.ate = [];
    }
  };
  const photo = (id) => {
    try {
      const p = localStorage.getItem('cookup-p-' + id);
      return /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(p) ? p : null;
    } catch (e) {
      return null;
    }
  };
  // Transparent, local sprite sheets keep art available on the first offline launch.
  const plateIds = [
    'shiro',
    'shakshouka',
    'firfir',
    'french-toast',
    'eggs-tomato',
    'misir',
    'doro',
    'tibs',
    'gomen',
  ];
  const produce = [
    'tomato',
    'broccoli',
    'garlic',
    'onion',
    'egg',
    'cheese',
    'milk',
    'beef',
    'banana',
    'avocado',
    'orange',
    'chili',
    'bread',
    'lentil',
    'berbere',
    'oil',
  ];
  const market = [
    'ginger',
    'potato',
    'sweet',
    'carrot',
    'cabbage',
    'kale',
    'spinach',
    'gbean',
    'beet',
    'pumpkin',
    'lettuce',
    'cucumber',
    'leek',
    'shiro',
    'injera',
    'mango',
  ];
  function sprite(index, grid = 4, art = 'ingredient') {
    // The three rows of hand-placed plates have slightly different horizontal gutters.
    const plateX = [0, 50, 100, -0.5, 49.4, 99.4, -0.7, 49.1, 99.1];
    const x = grid === 3 ? plateX[index] : ((index % grid) * 100) / (grid - 1),
      y = (Math.floor(index / grid) * 100) / (grid - 1);
    return `<span aria-hidden="true" class="sprite ${grid === 3 ? 'meal' : art}" style="background-position:${x}% ${y}%"></span>`;
  }
  function ingredientArt(id) {
    const i = produce.indexOf(id),
      j = market.indexOf(id);
    return i >= 0 ? sprite(i) : j >= 0 ? sprite(j, 4, 'market') : '';
  }
  const pic = (r, priority = false, p = photo(r.id)) => {
    const index = plateIds.indexOf(r.id);
    if (index >= 0 && !p) return `<div class="ph plated">${sprite(index, 3)}</div>`;

    const art = !p && r.e && dishArt(r.id);
    if (art)
      return `<div class="ph dish" style="--dish:${r.c}"><img loading="${priority ? 'eager' : 'lazy'}" src="${art}" alt=""></div>`;
    return p || r.pic
      ? `<img class="ph" loading="${priority ? 'eager' : 'lazy'}" src="${p || 'img/' + r.pic + '.jpg'}" alt="">`
      : `<div class="ph tile" style="--c:${r.c}" lang="am">${r.am || r.n}</div>`;
  };

  // Ethiopian dates and the Orthodox fasting rules
  const jd = (d) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + 2440588;
  const EM = 'መስከረም ጥቅምት ኅዳር ታኅሣሥ ጥር የካቲት መጋቢት ሚያዝያ ግንቦት ሰኔ ሐምሌ ነሐሴ ጳጉሜን'.split(' ');
  const eth = (d) => {
    const j = jd(d) - 1723856,
      q = j % 1461,
      n = (q % 365) + 365 * Math.floor(q / 1460);
    return {
      y: 4 * Math.floor(j / 1461) + Math.floor(q / 365) - Math.floor(q / 1460),
      m: Math.floor(n / 30) + 1,
      d: (n % 30) + 1,
    };
  };
  const fasika = (y) => {
    const a = y % 4,
      b = y % 7,
      c = y % 19,
      e = (19 * c + 15) % 30,
      f = (2 * a + 4 * b - e + 34) % 7,
      m = Math.floor((e + f + 114) / 31),
      q = ((e + f + 114) % 31) + 1;
    return jd(new Date(y, m - 1, q + 13));
  };
  function info(d) {
    const j = jd(d),
      e = fasika(d.getFullYear()),
      t = eth(d),
      g = t.y % 4 == 0 ? 28 : 29,
      w = d.getDay(),
      p = t.m * 100 + t.d;
    const h =
      p == 101
        ? 'Enkutatash, New Year'
        : p == 117
          ? 'Meskel'
          : p == 400 + g
            ? 'Genna, Christmas'
            : p == 511
              ? 'Timkat, Epiphany'
              : p == 623
                ? 'Victory of Adwa'
                : j == e - 2
                  ? 'Siklet, Good Friday'
                  : j == e
                    ? 'Fasika, Easter'
                    : '';
    let f = '';
    if (j >= e - 55 && j < e) f = 'Abiy Tsom, the Great Fast';
    else if (j >= e - 69 && j <= e - 67) f = 'Fast of Nineveh';
    else if (j >= e + 50 && t.m >= 9 && p <= 1104) f = 'Fast of the Apostles';
    else if (t.m == 12 && t.d <= 15) f = 'Filseta';
    else if (p >= 315 && p < 400 + g) f = 'Nativity fast';
    else if (p == 510) f = 'Eve of Timkat';
    else if ((w == 3 || w == 5) && !(j >= e && j < e + 50) && p != 400 + g && p != 511)
      f = w == 3 ? 'Wednesday fast' : 'Friday fast';
    return { h: tr(h), f: S.fast ? tr(f) : '', t };
  }

  let noticeTimeout;
  function notify(message) {
    clearTimeout(noticeTimeout);
    $('notice').hidden = false;
    $('notice').textContent = message;
    noticeTimeout = setTimeout(() => {
      $('notice').hidden = true;
    }, 2300);
  }
  function confirmChange(title, detail, execute) {
    $('confirmTitle').textContent = title;
    $('confirmDetail').textContent = detail;
    $('confirmChange').showModal();
    $('confirmApply').onclick = () => {
      $('confirmChange').close();
      execute();
    };
  }
  $('confirmCancel').onclick = () => $('confirmChange').close();
  const motionOK = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
  function enter(el, x = 0, y = 7) {
    if (!motionOK() || !el.animate) return;
    el.getAnimations().forEach((a) => a.cancel());
    el.animate(
      [
        { opacity: 0.45, transform: `translate(${x}px,${y}px)` },
        { opacity: 1, transform: 'translate(0,0)' },
      ],
      { duration: 220, easing: 'cubic-bezier(.2,.75,.25,1)' },
    );
  }

  const alts = (x) => x.split('|'),
    got = (x) => alts(x).find((y) => S.have.includes(y)),
    name = (x) => ING[got(x) || alts(x)[0]];
  const nut = (x) => ING[alts(x)[0]],
    fast = (r) => !r.i.some((x) => nut(x[0])[4]),
    per = (r, k) => Math.round(r.i.reduce((a, x) => a + (x[1] * nut(x[0])[k]) / 100, 0) / r.s),
    kcal = (r) => Math.round(per(r, 2) / 10) * 10;
  const miss = (r) => r.i.map((x) => x[0]).filter((x) => !got(x)),
    time = (r) => r.t + ' ' + tr('min') + (r.w ? (am ? ' + መጠበቂያ' : ' + wait') : '');
  const find = (r, q) =>
    !q ||
    [
      r.n,
      r.am || '',
      r.d,
      CATALOG_AM[r.id]?.n,
      CATALOG_AM[r.id]?.d,
      ...r.i.flatMap((x) => alts(x[0]).flatMap((y) => [ING[y][0], ING[y][1], aliases[y]])),
    ]
      .join(' ')
      .toLowerCase()
      .includes(q);
  const F = [
    ['All', () => 1],
    ['Breakfast', (r) => r.b],
    ['Ethiopian', (r) => r.e],
    ['Fasting ጾም', fast],
    ['15 min or less', (r) => r.t <= 15 && !r.w],
    ['Modern', (r) => !r.e],
    ['High protein', (r) => per(r, 3) >= 20],
    ['Sides and snacks', (r) => r.x],
    ['Mine', (r) => r.my],
    ['Saved', (r) => S.saved.includes(r.id)],
  ];
  let f = 0,
    cur = null,
    serv = 1,
    step = 0,
    end = 0,
    tick = 0,
    paused = 0,
    pos = {},
    view = '',
    week = 0,
    cm = 0,
    sel = null,
    slot = null;
  const toggle = (list, item) =>
    list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
  const rank = (l) => l.map((r) => [r, miss(r)]).sort((a, b) => a[1].length - b[1].length);
  const meta = (r) =>
    `<p class="meta"><span>${ic('clock')}${time(r)}</span><span>${ic('flame')}${kcal(r)} ${tr('kcal')}</span>${fast(r) ? `<span aria-label="${tr('Fasting')}">${ic('leaf')}ጾም</span>` : ''}</p>`;
  // Keep the user's search, filters and current suggestion when visiting a recipe.
  let suggestion = 0,
    suggestions = [],
    readyOnly = false,
    sort = 'match';
  const picks = ['shiro', 'shakshouka', 'firfir', 'french-toast', 'eggs-tomato'];
  const priority = ([r]) => (picks.includes(r.id) ? picks.indexOf(r.id) : picks.length);
  const MINE = 8,
    SAVED = 9;
  const filterOrder = [0, 2, 1, 3, 5, 4, 6, 7, MINE];
  const categoryIcons = [
    sprite(0),
    sprite(4),
    sprite(5, 3),
    sprite(9),
    sprite(10),
    sprite(3, 3),
    sprite(7),
    sprite(8),
    ic('bowl'),
  ];
  const shortLabels = [
    'All',
    'Breakfast',
    'Ethiopian',
    'Fasting',
    '15 min',
    'Modern',
    'Protein',
    'Snacks',
    'Mine',
  ];
  const groupIcons = [1, 9, 12, 13, 4, 14];
  const groupNames = ['Vegetables', 'Fruit', 'Grains', 'Pulses', 'Protein', 'Spices'];
  let group = -1;
  const categories = (items, type) =>
    items
      .map(
        ([id, full, label, art]) =>
          `<button aria-label="${tr(full)}" data-${type}="${id}" aria-pressed="false"><span class="categoryArt">${art}</span>${tr(label)}</button>`,
      )
      .join('');
  function renderLabels() {
    document.documentElement.lang = am ? 'am' : 'en';
    bindings.forEach((apply) => apply());
    for (const b of $('languages').children)
      b.setAttribute('aria-pressed', b.dataset.lang === document.documentElement.lang);
    for (const b of [$('recipeLanguage'), $('cookLanguage')]) {
      b.lang = am ? 'en' : 'am';
      b.querySelector('span').textContent = am ? 'English' : 'አማርኛ';
      b.setAttribute('aria-label', am ? 'Switch to English' : 'ወደ አማርኛ ይቀይሩ');
    }
    $('ig').innerHTML = GROUPS.map((g, i) => `<option value="${i}">${tr(g[0])}</option>`).join('');
    $('filters').innerHTML = categories(
      filterOrder.map((i) => [i, F[i][0], shortLabels[i], categoryIcons[i]]),
      'f',
    );
    $('aisles').innerHTML = categories(
      [
        [-1, 'All ingredients', 'All', ic('refrigerator')],
        ...GROUPS.map(([n], i) => [i, n, groupNames[i], sprite(groupIcons[i])]),
      ],
      'group',
    );
  }
  function selectCategory(el, id, key) {
    for (const b of el.children) b.setAttribute('aria-pressed', Number(b.dataset[key]) === id);
  }

  const saved = (id) => S.saved.includes(id);
  function bookmark(r) {
    return `<button class="ib bookmark" aria-label="${am ? esc(title(r)) + ' ያስቀምጡ' : 'Save ' + esc(r.n)}" aria-pressed="${saved(r.id)}" data-save="${r.id}">${ic('bookmark')}</button>`;
  }
  function setSaved(id) {
    S.saved = toggle(S.saved, id);
    if (!save()) {
      S.saved = toggle(S.saved, id);
      return;
    }
    cards.get(id)?.node.querySelector('[data-save]')?.setAttribute('aria-pressed', saved(id));
    document
      .querySelectorAll(`[data-save="${id}"]`)
      .forEach((b) => b.setAttribute('aria-pressed', saved(id)));
    if (view === 'home' && f === SAVED) home();
    notify(saved(id) ? tr('Saved to your recipes') : tr('Removed from saved recipes'));
  }
  // Reuse the list when returning from a recipe. Refresh only changed cards.
  const cards = new Map();
  function displayRecipes(matches) {
    const grid = $('grid');
    const nodes = matches.map((pair) => {
      const [r, m] = pair,
        image = photo(r.id),
        previous = cards.get(r.id);
      if (previous && previous.recipe === r && previous.missing === m.length && !image)
        return previous.node;
      const node = document.createElement('article');
      node.className = 'card';
      node.innerHTML = card(pair, image);
      if (!r.my && !image) cards.set(r.id, { node, recipe: r, missing: m.length });
      else cards.delete(r.id);
      return node;
    });
    if (nodes.length !== grid.children.length || nodes.some((node, i) => grid.children[i] !== node))
      grid.replaceChildren(...nodes);
  }
  function card([r, m], image) {
    const status =
      am && m.length
        ? `${m.length} ይጎድላል`
        : !m.length
          ? tr('Ready')
          : m.length === 1
            ? '1 missing'
            : m.length + ' missing';
    return `
   <button data-r="${r.id}" class="open">
    <div class="art">${pic(r, false, image)}</div>
    <h3>${esc(title(r))}</h3>
    <div class="meta"><span>${ic('clock')}${time(r)}</span><span class="${m.length ? '' : 'ready'}">${!m.length ? ic('check') : ''}${status}</span></div>
   </button>
   ${bookmark(r)}
 `;
  }
  function showSuggestion() {
    const [r, m] = suggestions[suggestion];
    const hero = $('hero');
    hero.dataset.r = r.id;
    hero.classList.toggle('longTitle', title(r).length > 16);
    hero.classList.toggle('illustrated', (plateIds.includes(r.id) || !!r.e) && !photo(r.id));
    const garnish = r.i
      .map(([key]) => ingredientArt(alts(key)[0]))
      .filter(Boolean)
      .slice(0, 2);
    hero.innerHTML = `<div class="art">${pic(r, true)}<span class="garnish" aria-hidden="true">${garnish.join('')}</span></div>
 <div class="featureText">
  <span class="tag">${m.length ? ic('wand-sparkles') + ' ' + tr('Closest match') : ic('check') + ' ' + tr('Ready to cook')}</span>
  <div class="featureTitle"><h2>${esc(title(r))}</h2>${!am && r.am ? `<span lang="am">${esc(r.am)}</span>` : ''}</div>
  ${meta(r)}
  <span class="recipeCta">${tr('View recipe')} ${ic('arrow-right')}</span>
 </div>`;
    $('heroSave').innerHTML = bookmark(r);
    $('hero').setAttribute(
      'aria-label',
      am
        ? `${title(r)}፣ ${time(r)}${m.length ? '' : '፣ ለማብሰል ዝግጁ'}`
        : 'Open ' + r.n + ' recipe, ' + time(r) + (m.length ? '' : ', ready to cook'),
    );
    $('suggestionNav').hidden = suggestions.length < 2;
    const markers = $('markers');
    if (markers.childElementCount !== suggestions.length)
      markers.innerHTML = '<i></i>'.repeat(suggestions.length);
    markers.style.setProperty('--slide', suggestion);
  }
  function moveSuggestion(dir) {
    if (suggestions.length < 2) return;
    suggestion = (suggestion + dir + suggestions.length) % suggestions.length;
    showSuggestion();
    enter($('hero').querySelector('.featureText'), dir * 14, 0);
    const plate = $('hero').querySelector('.art');
    if (motionOK())
      plate.animate(
        [
          { opacity: 0.5, transform: `translateX(${dir * 18}px) rotate(${dir * 7}deg)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 280, easing: 'cubic-bezier(.2,.75,.25,1)' },
      );
  }
  $('heroPrev').onclick = () => moveSuggestion(-1);
  $('heroNext').onclick = () => moveSuggestion(1);
  $('feature').onkeydown = (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      moveSuggestion(event.key === 'ArrowLeft' ? -1 : 1);
    }
  };
  let touch = null;
  $('hero').addEventListener(
    'touchstart',
    (e) => {
      touch = e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true },
  );
  $('hero').addEventListener(
    'touchmove',
    (e) => {
      if (!touch || e.touches.length !== 1 || !e.cancelable) return;
      const t = e.touches[0];
      if (Math.abs(t.screenX - touch.screenX) > Math.abs(t.screenY - touch.screenY)) {
        e.preventDefault();
      }
    },
    { passive: false },
  );
  $('hero').addEventListener(
    'touchend',
    (e) => {
      if (!touch || e.touches.length) return;
      const t = e.changedTouches[0],
        dx = t.screenX - touch.screenX,
        dy = t.screenY - touch.screenY;
      touch = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        e.preventDefault();
        moveSuggestion(dx > 0 ? -1 : 1);
      }
    },
    { passive: false },
  );
  function home() {
    fresh();
    const q = $('q').value.trim().toLowerCase(),
      note = info(new Date()).f;
    const l = rank(R.filter((r) => F[f][1](r) && find(r, q) && (!readyOnly || !miss(r).length)));
    if (sort === 'quick') l.sort(([a], [b]) => Number(!!a.w) - Number(!!b.w) || a.t - b.t);
    if (sort === 'protein') l.sort(([a], [b]) => per(b, 3) - per(a, 3));
    $('eat').innerHTML =
      ic('flame') + S.ate.reduce((a, x) => a + Number(x.k || 0), 0) + ' ' + tr('kcal');
    $('eat').setAttribute('aria-label', (am ? 'ዛሬ የበሉት፣ ' : 'Meals today, ') + $('eat').textContent);
    $('qclear').hidden = !$('q').value;
    $('showSaved').setAttribute('aria-pressed', f === SAVED);
    $('refine').setAttribute('aria-pressed', sort !== 'match' || readyOnly);
    const ready = R.filter((r) => !miss(r).length).length;
    $('pantrySummary').textContent = ready + (am ? ' ዝግጁ' : ' ready');
    $('stock').textContent = am
      ? S.have.length + ' ግብዓቶች'
      : S.have.length + (S.have.length === 1 ? ' ingredient' : ' ingredients');
    $('fastnote').hidden = !note || f === 3 || !!q || f === SAVED;
    $('pantry').hidden = !!q || f === SAVED;
    $('quickReady').hidden = f === SAVED;
    $('quickReady').setAttribute('aria-pressed', readyOnly);
    $('fastnote').innerHTML = note ? ic('leaf') + '<span>' + tr('Fasting today') + '</span>' : '';
    $('fastnote').setAttribute(
      'aria-label',
      note + (am ? '። የጾም አዘገጃጀቶችን ይዩ' : '. Show fasting recipes'),
    );
    const featured = !q && f === 0 && !readyOnly && sort === 'match' && l.length > 1;
    $('feature').hidden = !featured;
    if (featured) {
      const best = l.filter(([, m]) => m.length === l[0][1].length);
      suggestions = best.sort((a, b) => priority(a) - priority(b)).slice(0, 5);
      // Avoid repeating the initial suggestion in the first row. Keep the list stable on swipe.
      const first = suggestions[0];
      l.sort(
        (a, b) =>
          a[1].length - b[1].length ||
          Number(a === first) - Number(b === first) ||
          priority(a) - priority(b),
      );
      suggestion %= suggestions.length;
      showSuggestion();
    }
    $('none').hidden = !!l.length;
    const mine = f === MINE && !q && !readyOnly,
      collection = f === SAVED && !q && !readyOnly;
    $('emptyTitle').textContent = mine
      ? tr('Create your first recipe')
      : collection
        ? tr('Save a recipe for later')
        : tr('No matching recipes');
    $('emptyHint').textContent = mine
      ? tr('Add ingredients, a photo and your own steps.')
      : collection
        ? tr('Tap the bookmark on a recipe to keep it here.')
        : tr('Try a different ingredient or clear your filters.');
    $('emptyAction').textContent = mine
      ? tr('Add recipe')
      : collection
        ? tr('Browse recipes')
        : tr('Clear filters');
    $('emptyAction').onclick = mine ? () => go('new') : resetBrowse;
    $('listTitle').textContent = q
      ? tr('Search results')
      : f === SAVED
        ? tr('Saved recipes')
        : f === MINE
          ? tr('My recipes')
          : readyOnly
            ? tr('Ready now')
            : tr('For you');
    $('results').textContent = am
      ? l.length + ' ምግቦች'
      : l.length + ' ' + (l.length === 1 ? 'meal' : 'meals');
    $('filters').hidden = f === SAVED;
    $('exitSaved').hidden = f !== SAVED;
    selectCategory($('filters'), f, 'f');
    displayRecipes(l);
  }
  $('quickReady').onclick = () => {
    readyOnly = !readyOnly;
    setFilter(f);
  };

  function resetBrowse() {
    sort = 'match';
    readyOnly = false;
    $('q').value = '';
    setFilter(0);
  }
  function setFilter(i) {
    f = i;
    suggestion = 0;
    home();
    const b = $('filters').querySelector('[aria-pressed=true]');
    if (b) {
      const list = $('filters');
      list.scrollTo({
        left: i ? b.offsetLeft - (list.clientWidth - b.offsetWidth) / 2 : 0,
        behavior: motionOK() ? 'smooth' : 'instant',
      });
    }
    enter($('grid'));
  }
  $('qclear').onclick = () => {
    $('q').value = '';
    home();
    $('q').focus();
  };
  $('showSaved').onclick = () => {
    const next = f === SAVED ? 0 : SAVED;
    $('q').value = '';
    readyOnly = false;
    setFilter(next);
  };
  $('exitSaved').onclick = resetBrowse;
  $('refine').onclick = () => {
    $('onlyReady').checked = readyOnly;
    $('sort').value = sort;
    $('refiner').showModal();
  };
  $('applyFilters').onclick = () => {
    sort = $('sort').value;
    readyOnly = $('onlyReady').checked;
    $('refiner').close();
    setFilter(f);
  };
  $('clearFilters').onclick = () => {
    $('refiner').close();
    resetBrowse();
  };
  $('closeFilters').onclick = () => $('refiner').close();
  function kitchen() {
    const q = $('kq').value.trim().toLowerCase(),
      haveOnly = $('inStock').getAttribute('aria-pressed') === 'true';
    $('kitchen').classList.toggle('searching', !!q);
    $('kclear').hidden = !$('kq').value;
    selectCategory($('aisles'), group, 'group');
    let matches = 0;
    const groups = GROUPS.map(([n, l], i) => {
      if (group >= 0 && group !== i) return '';

      const filtered = l
        .split(' ')
        .filter(
          (x) =>
            (!haveOnly || S.have.includes(x)) &&
            [...ING[x].slice(0, 2), aliases[x]].join(' ').toLowerCase().includes(q),
        );
      if (!filtered.length) return '';
      matches += filtered.length;
      return `<section><h2>${tr(n)}</h2><div class="chips">${filtered.map((x) => `<button data-i="${x}" aria-pressed="${S.have.includes(x)}">${ingredientArt(x)}<span class="ingredientName">${item(ING[x])}${am ? '' : `<small lang="am">${ING[x][1]}</small>`}</span><i>${ic('check')}</i></button>`).join('')}</div></section>`;
    }).join('');
    $('matches').textContent = !q
      ? ''
      : matches
        ? am
          ? matches + ' ግብዓቶች ተገኝተዋል'
          : matches + (matches === 1 ? ' ingredient found' : ' ingredients found')
        : haveOnly
          ? tr('No matches in stock. Turn off In stock to search all ingredients.')
          : tr('No matching ingredients. Try another name.');
    $('groups').innerHTML =
      groups || (q ? '' : `<p class="empty">${tr("You haven't selected any ingredients.")}</p>`);
    kitchenSummary();
  }
  function kitchenSummary() {
    const ok = R.filter((r) => !miss(r).length);
    $('count').textContent = S.have.length + (am ? ' ተመርጠዋል' : ' selected');
    $('seeReady').innerHTML = ok.length
      ? (am
          ? `${ok.length} ዝግጁ ምግቦችን ይዩ`
          : `See ${ok.length} ready ${ok.length === 1 ? 'recipe' : 'recipes'}`) + ic('arrow-right')
      : tr('Find the closest matches') + ' ' + ic('arrow-right');
    $('strip').hidden = !ok.length;
    $('readyLabel').hidden = !ok.length;
    $('readyLabel').textContent = tr('Ready to cook') + ' · ' + ok.length;
    $('strip').innerHTML = ok
      .map((r) => `<button data-r="${r.id}" aria-label="${esc(title(r))}">${pic(r)}</button>`)
      .join('');
    $('clear').disabled = !S.have.length;
  }
  const inventorySearch = $('kitchen').querySelector('.searchbar');
  new IntersectionObserver(([entry]) =>
    inventorySearch.classList.toggle('stuck', !entry.isIntersecting),
  ).observe(inventorySearch.previousElementSibling);
  // Keep the first hit between the sticky search and the dock, including after keyboard resize.
  function revealFirstMatch() {
    const start = inventorySearch.previousElementSibling.getBoundingClientRect().bottom;
    const result = $('groups').querySelector('button') || $('matches');
    const bottom = $('kitchen').querySelector('.dock').getBoundingClientRect().top;
    const overlap = result.getBoundingClientRect().bottom + 6 - bottom;
    if (start < 0 || ($('kq').value.trim() && overlap > 0))
      scrollBy({ top: Math.min(start, Math.max(0, overlap)), behavior: 'instant' });
  }
  window.addEventListener('resize', () => {
    if (document.activeElement === $('kq') && $('kq').value.trim()) revealFirstMatch();
  });
  function searchKitchen() {
    if ($('kq').value.trim()) group = -1;
    kitchen();
    revealFirstMatch();
  }
  $('inStock').onclick = () => {
    $('inStock').setAttribute('aria-pressed', $('inStock').getAttribute('aria-pressed') !== 'true');
    searchKitchen();
  };
  $('kq').oninput = searchKitchen;
  $('kq').onkeydown = (event) => {
    if (event.key === 'Enter' && !event.isComposing) $('kq').blur();
  };
  $('kclear').onclick = () => {
    $('kq').value = '';
    searchKitchen();
    $('kq').focus({ preventScroll: true });
  };
  $('aisles').onclick = (event) => {
    const b = event.target.closest('button[data-group]');
    if (!b) return;
    group = Number(b.dataset.group);
    $('kq').value = '';
    kitchen();
    b.scrollIntoView({
      behavior: motionOK() ? 'smooth' : 'instant',
      block: 'nearest',
      inline: 'center',
    });
    enter($('groups'));
  };
  $('seeReady').onclick = () => {
    readyOnly = R.some((r) => !miss(r).length);
    f = 0;
    $('q').value = '';
    sort = 'match';
    pos.home = 0;
    go('home');
  };

  const num = (q) => {
    const w = Math.floor(q + 0.01),
      p = q - w,
      g =
        p < 0.13
          ? ''
          : p < 0.29
            ? '¼'
            : p < 0.42
              ? '⅓'
              : p < 0.6
                ? '½'
                : p < 0.71
                  ? '⅔'
                  : p < 0.88
                    ? '¾'
                    : 'up';
    return q >= 20 ? Math.round(q) : g == 'up' ? w + 1 : (w || (g ? '' : '¼')) + g;
  };
  function recipe() {
    const r = cur,
      m = miss(r);
    $('rpic').innerHTML = pic(r, true);
    $('recipeSave').innerHTML = bookmark(r);
    $('plabel').textContent = photo(r.id) ? tr('Change photo') : tr('Add photo');
    $('rname').textContent = title(r);
    for (const id of ['originalRecipe', 'originalStep']) {
      $(id).hidden = !r.my;
      $(id).textContent = am
        ? 'የራስዎ አዘገጃጀት ነው። መግለጫውና ደረጃዎቹ እንደተጻፉ ይታያሉ።'
        : 'Your description and steps appear in the original language.';
    }
    $('rtext').textContent = (am && CATALOG_AM[r.id]?.d) || r.d;
    $('ram').hidden = am || !r.am;
    $('ram').textContent = r.am || '';
    $('facts').innerHTML =
      [
        [r.t, 'minutes'],
        [kcal(r), 'kcal'],
        [per(r, 3) + ' ' + tr('g'), 'protein'],
        [fast(r) ? 'Yes' : 'No', 'fasting'],
      ]
        .map((x) => `<div><b>${tr(x[0])}</b><span>${tr(x[1])}</span></div>`)
        .join('') +
      (r.w
        ? `<p style="grid-column:1/-1;margin-top:8px;font-weight:500">${am ? 'ተጨማሪ ጊዜ፦ ' + CATALOG_AM[r.id].w : 'Plus ' + r.w}</p>`
        : '');
    $('own').hidden = !r.my;
    $('rdel').className = 'ib';
    $('rdel').innerHTML = ic('trash-2');
    const uk = r.i
      .map((x) => nut(x[0]))
      .filter((x) => x[5])
      .map(item);
    $('unk').textContent = uk.length
      ? am
        ? `ካሎሪያቸው ስለማይታወቅ ያልተቆጠሩ ግብዓቶች፦ ${uk.join('፣ ')}። `
        : `Not counted, because the calories are unknown: ${uk.join(', ')}. `
      : '';
    $('serv').textContent = am ? `ለ${serv} ሰው` : `Serves ${serv}`;
    $('less').disabled = serv <= 1;
    $('more').disabled = serv >= Math.max(12, r.s);
    $('ings').innerHTML = r.i
      .map(([x, , q, u]) => {
        const a = alts(x),
          n = item(name(x)),
          o = a.filter((y) => item(ING[y]) != n).map((y) => item(ING[y]).toLowerCase());
        return `<li><span>${ingredientArt(got(x) || a[0])}${n} ${am ? '' : `<small lang="am">${name(x)[1]}</small>`}<small class="amount">${num((q * serv) / r.s)} ${tr(u)}${o.length ? `<br>${tr('or')} ${o.join(', ')}` : ''}</small></span>${got(x) ? `<i>${ic('check')} ${tr('Have it')}</i>` : `<button data-got="${a[0]}">${tr('I have this')}</button>`}</li>`;
      })
      .join('');
    delete $('toshop').dataset.open;
    $('toshop').hidden = !m.length;
    $('toshop').textContent = am
      ? `የጎደሉትን ${m.length} ግብዓቶች ለግዢ ይዘርዝሩ`
      : `Add ${m.length} missing to shopping list`;
    $('steps').innerHTML = r.p
      .map(
        (x, i) =>
          `<li>${esc(instruction(r, i))}${x[1] && !r.my ? ` <b>${x[1]} ${tr('min')}</b>` : ''}</li>`,
      )
      .join('');
  }

  function toShop(rs) {
    let n = 0;
    for (const [r, k] of rs)
      for (const [x, g] of r.i) {
        if (got(x)) continue;
        const id = alts(x)[0],
          o = S.shop.find((y) => y.i == id && !y.done),
          w = Math.round(g * k);
        if (o) {
          if (!o.f.includes(r.n)) {
            o.g += w;
            o.f.push(r.n);
          }
        } else {
          S.shop.push({ i: id, g: w, f: [r.n], done: false, p: '' });
          n++;
        }
      }
    save();
    return n;
  }
  const amt = (s) =>
    !s.g
      ? ''
      : s.i == 'egg'
        ? `${Math.ceil(s.g / 50)} ${am ? 'እንቁላል' : 'eggs'}`
        : s.g >= 1000
          ? `${am ? 'በግምት' : 'about'} ${(s.g / 1000).toFixed(1)} ${am ? 'ኪሎ ግራም' : 'kg'}`
          : s.g < 15
            ? tr('a little')
            : `${am ? 'በግምት' : 'about'} ${Math.ceil(s.g / 10) * 10} ${tr('g')}`;
  const birr = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ' + tr('Birr');
  function totals() {
    const t = (d) => S.shop.filter((x) => x.done == d).reduce((a, x) => a + (+x.p || 0), 0);
    $('spent').textContent = birr(t(true));
    $('left').textContent = birr(t(false));
  }
  function shopping() {
    totals();
    $('sdone').disabled = !S.shop.some((x) => x.done);
    $('scopy').disabled = !S.shop.some((x) => !x.done);
    const bought = S.shop.filter((x) => x.done).length;
    $('progress').textContent = am
      ? `ከ${S.shop.length} ዕቃዎች ${bought} ተገዝተዋል`
      : bought + ' of ' + S.shop.length + (S.shop.length === 1 ? ' item' : ' items');
    $('progressBar').style.width = (S.shop.length ? (bought / S.shop.length) * 100 : 0) + '%';
    const G = [
      ...GROUPS.map(([n, l]) => [n, (x) => x.i && l.split(' ').includes(x.i)]),
      ['Other', (x) => !x.i],
    ];
    $('slist').innerHTML =
      G.map(([n, t]) => {
        const l = S.shop.map((x, i) => [x, i]).filter((x) => t(x[0]));
        return l.length
          ? `<h2>${tr(n)}</h2>` +
              l
                .map(
                  ([x, i]) =>
                    `<div class="it ${x.done ? 'ok' : ''}"><input type="checkbox" id="s${i}" data-s="${i}" ${x.done ? 'checked' : ''}><label for="s${i}">${x.i ? ingredientArt(x.i) + item(ING[x.i]) + (am ? '' : ` <span lang="am">${ING[x.i][1]}</span>`) : esc(x.n)}${x.i ? `<small>${[amt(x), am ? (x.f.length > 2 ? `ለ${x.f.length} ምግቦች` : x.f[0] === 'your list' ? tr('your list') : 'ለ' + esc(x.f.map(listing).join('፣ '))) : x.f.length > 2 ? `for ${x.f.length} meals` : 'for ' + esc(x.f.join(', '))].filter(Boolean).join(', ')}</small>` : ''}</label><input type="number" min="0" step="any" inputmode="decimal" id="p${i}" data-p="${i}" value="${esc(x.p)}" placeholder="${tr('Birr')}" aria-label="${tr('Price in Birr')}" ></div>`,
                )
                .join('')
          : '';
      }).join('') ||
      `<p style="padding:24px 0">${tr('Your list is empty. Open a meal and add what is missing, or plan your week and tap "Shop for it".')}</p>`;
  }

  const D = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    fmt = (d, o) =>
      am
        ? [
            o.weekday ? tr(D[d.getDay()].slice(0, 3)) : '',
            o.month
              ? 'ጃንዋሪ ፌብሩዋሪ ማርች ኤፕሪል ሜይ ጁን ጁላይ ኦገስት ሴፕቴምበር ኦክቶበር ኖቬምበር ዲሴምበር'.split(' ')[d.getMonth()]
              : '',
            o.day ? d.getDate() : '',
            o.year ? d.getFullYear() : '',
          ]
            .filter(Boolean)
            .join(' ')
        : d.toLocaleDateString('en-GB', o);
  const monday = () => {
    const n = new Date();
    return plus(n, -((n.getDay() + 6) % 7) + week * 7);
  };
  const slots = (k) =>
    `<div class="slots ${S.plan[k]?.b || S.plan[k]?.d ? '' : 'none'}">${[
      ['b', 'breakfast'],
      ['d', 'dinner'],
    ]
      .map(([s, n]) => {
        const r = by[S.plan[k]?.[s]];
        return `<div class="slot">${r ? `<button class="li" data-r="${r.id}">${pic(r)}<span><b>${title(r)}</b><small>${tr(n[0].toUpperCase() + n.slice(1))}, ${kcal(r)} ${tr('kcal')}</small></span></button><button class="rm" data-rm="${k} ${s}" aria-label="${am ? tr(n[0].toUpperCase() + n.slice(1)) + ' ያስወግዱ' : 'Remove ' + n}" >${ic('x')}</button>` : `<button class="add" data-add="${k} ${s}">${ic('plus')} ${tr(n[0].toUpperCase() + n.slice(1))}</button>`}</div>`;
      })
      .join('')}</div>`;
  const daycal = (k) =>
    ['b', 'd'].reduce((a, s) => a + (by[S.plan[k]?.[s]] ? kcal(by[S.plan[k][s]]) : 0), 0);
  const days = () => [...Array(7)].map((_, i) => plus(monday(), i));
  let showPast = null;
  function weekv() {
    const l = days(),
      c = l.reduce((a, d) => a + Object.keys(S.plan[dk(d)] || {}).length, 0);
    $('wname').textContent =
      `${fmt(l[0], { day: 'numeric', month: 'short' })} ${am ? 'እስከ' : 'to'} ${fmt(l[6], { day: 'numeric', month: 'short' })}`;
    $('wsum').textContent = c
      ? am
        ? `${c} ምግቦች ታቅደዋል።`
        : `${c} ${c == 1 ? 'meal' : 'meals'} planned.`
      : tr('Nothing planned yet.');
    $('wclear').hidden = !c;
    $('wshop').disabled = !c;
    $('weekTrack').innerHTML = l
      .map((d) => {
        const plan = S.plan[dk(d)] || {};
        const count = Number(!!plan.b) + Number(!!plan.d);
        return `<button data-date="${dk(d)}" class="${dk(d) === today() ? 'today' : ''}" aria-label="${tr(D[d.getDay()])} ${d.getDate()}, ${count} ${am ? 'ታቅዷል' : 'planned'}"><small>${tr(D[d.getDay()].slice(0, 3))}</small><b>${d.getDate()}</b><span class="dayDots">${'<i></i>'.repeat(count)}</span></button>`;
      })
      .join('');
    $('days').innerHTML = l
      .filter(
        (d) =>
          week ||
          dk(d) == today() ||
          d > new Date() ||
          Object.keys(S.plan[dk(d)] || {}).length ||
          dk(d) === showPast,
      )
      .map((d) => {
        const k = dk(d),
          n = info(d),
          e = daycal(k);
        return `<section id="day-${k}" class="day ${k == today() ? 'now' : ''}"><header><h2>${tr(D[d.getDay()])} ${d.getDate()}</h2><span class="${n.f ? 'fd' : ''}">${n.h || n.f || ''}${e ? `${n.h || n.f ? ', ' : ''}${e} ${tr('kcal')}` : ''}</span></header>${slots(k)}</section>`;
      })
      .join('');
  }
  function fill() {
    const used = [],
      l = days().filter((d) => week || dk(d) == today() || d > new Date());
    for (const d of days()) used.push(...Object.values(S.plan[dk(d)] || {}));
    for (const d of l)
      for (const s of ['b', 'd']) {
        const k = dk(d),
          n = info(d);
        if (S.plan[k]?.[s]) continue;
        const ok = (r) => (s == 'b' ? r.b && !r.x : !r.b && !r.x) && (!n.f || fast(r)),
          c = rank(R.filter(ok))
            .map(([r, m]) => [
              r,
              m.length + used.filter((u) => u == r.id).length * 3 + Math.random() * 0.9,
            ])
            .sort((a, b) => a[1] - b[1]);
        if (c.length) {
          (S.plan[k] ??= {})[s] = c[0][0].id;
          used.push(c[0][0].id);
        }
      }
    save();
    weekv();
    notify(tr('Week planned'));
  }

  function calendar() {
    const n = new Date(),
      a = new Date(n.getFullYear(), n.getMonth() + cm, 1),
      len = new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate(),
      z = plus(a, len - 1),
      s = eth(a),
      e = eth(z);
    $('cname').textContent = fmt(a, { month: 'long', year: 'numeric' });
    $('cet').textContent = `${EM[s.m - 1]}${s.y != e.y ? ' ' + s.y : ''} – ${EM[e.m - 1]} ${e.y}`;
    $('cal').innerHTML =
      'Mon Tue Wed Thu Fri Sat Sun'
        .split(' ')
        .map((x) => `<span>${tr(x)}</span>`)
        .join('') +
      '<i></i>'.repeat((a.getDay() + 6) % 7) +
      [...Array(len)]
        .map((_, i) => {
          const d = plus(a, i),
            k = dk(d),
            o = info(d),
            now = k === today(),
            meals = Object.keys(S.plan[k] || {}).length,
            label = [
              fmt(d, { day: 'numeric', month: 'long', year: 'numeric' }),
              `${EM[o.t.m - 1]} ${o.t.d} ${o.t.y}`,
              o.h,
              o.f,
              meals
                ? am
                  ? `${meals} ምግቦች ታቅደዋል`
                  : meals + (meals === 1 ? ' meal planned' : ' meals planned')
                : '',
            ]
              .filter(Boolean)
              .join(', ');
          return `<button data-c="${k}" class="${o.h ? 'h' : o.f ? 'fa' : ''} ${now ? 'now' : ''} ${meals ? 'm' : ''}" ${now ? 'aria-current="date"' : ''} aria-pressed="${k == sel}" aria-label="${esc(label)}">${i + 1}<small>${o.t.d}</small></button>`;
        })
        .join('');
    if (sel) {
      const [y, m, q] = sel.split('-').map(Number),
        d = new Date(y, m - 1, q),
        o = info(d);
      $('cday').innerHTML =
        `<h2>${tr(D[d.getDay()])}, ${fmt(d, { day: 'numeric', month: 'long' })}</h2><p class="dim"><span lang="am">${EM[o.t.m - 1]} ${o.t.d}, ${o.t.y}</span></p>${o.h || o.f ? `<p class="link">${[o.h, o.f].filter(Boolean).join('. ')}</p>` : ''}${slots(sel)}`;
    }
  }

  function pick() {
    $('plist').scrollTop = 0;
    const q = $('pq').value.trim().toLowerCase(),
      [k, s] = slot,
      [y, m, d] = k.split('-').map(Number),
      n = info(new Date(y, m - 1, d)).f;
    $('ptitle').textContent = am
      ? `${n ? 'ለጾም ቀን ' : ''}${s == 'b' ? 'ቁርስ' : 'እራት'} ይምረጡ`
      : `Choose a ${s == 'b' ? 'breakfast' : 'dinner'}${n ? ' for a fasting day' : ''}`;
    $('plist').innerHTML =
      rank(R.filter((r) => find(r, q) && (q || ((s == 'b' ? r.b : !r.b) && (!n || fast(r))))))
        .map(
          ([r, m]) =>
            `<button class="li" data-pk="${r.id}">${pic(r)}<span><b>${title(r)}</b><small>${time(r)}, ${kcal(r)} ${tr('kcal')}, ${am ? (m.length ? `${m.length} ይጎድላል` : 'ዝግጁ') : m.length ? `need ${m.length}` : 'ready'}</small></span></button>`,
        )
        .join('') || `<p>${tr('No meal matches.')}</p>`;
  }

  const V = { __proto__: null, home, week: weekv, calendar, shopping, kitchen, new: form, options };
  const draw = () => (V[view] ? V[view]() : recipe());
  let cardOrigin;
  function route() {
    const h = location.hash.slice(1),
      r = by[h],
      v = r ? 'recipe' : V[h] ? h : 'home';
    if (view) pos[view] = scrollY;
    if (v != 'new') {
      open = false;
      if (!r) edit = '';
    }
    const same = view == v;
    if (view && view !== v)
      document.querySelectorAll('dialog[open]').forEach((dialog) => dialog.close());
    view = v;
    for (const x of [...Object.keys(V), 'recipe']) $(x).hidden = x != v;
    for (const b of $('nav').querySelectorAll('button'))
      b.dataset.go == v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
    if (r) {
      if (cur != r) {
        cur = r;
        serv = Math.round(pos0(S.ppl, 12)) || r.s;
      }
    }
    draw();
    document.title =
      (r ? title(r) : $(v).querySelector('h1')?.textContent || 'Cook Up') +
      (v === 'home' ? '' : ' · Cook Up');
    $('nav').hidden = ['new', 'options', 'recipe'].includes(v);
    scrollTo(0, r ? 0 : same ? 0 : pos[v] || 0);
    $(v).focus({ preventScroll: true });
    if (r && cardOrigin?.width && motionOK()) {
      const art = $('rpic'),
        rect = art.getBoundingClientRect();
      const dy = cardOrigin.top - rect.top + (cardOrigin.height - rect.height) / 2;
      const dx = cardOrigin.left - rect.left + (cardOrigin.width - rect.width) / 2;
      art.getAnimations().forEach((a) => a.cancel());
      art.animate(
        [
          { opacity: 0.72, transform: `translate(${dx * 0.32}px,${dy * 0.22}px) scale(.83)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 290, easing: 'cubic-bezier(.2,.75,.25,1)' },
      );
    }
    cardOrigin = null;
    if (!same) {
      // A transformed main would temporarily reposition the fixed action bar.
      const page = $(v);
      if (page.querySelector('.dock')) {
        if (motionOK()) page.animate([{ opacity: 0.65 }, { opacity: 1 }], { duration: 180 });
      } else enter(page);
    }
  }
  let last = 'home';
  const go = (h) => {
    if (view != 'recipe' && view != 'new' && view != 'options') last = view;
    pos[view] = scrollY;
    location.hash = h;
  };
  // Each step owns its timer. Use the wall clock so resuming the app catches up.
  function show(keepTimer = false) {
    const minutes = cur.p[step][1];
    if (!keepTimer || (!end && !paused && !$('timer').classList.contains('done'))) resetTimer();
    else if (end) run();
    else if (paused) {
      renderCountdown(paused, true);
      $('timerStatus').textContent = tr('Timer paused');
    } else run();
    if (!StepGuide.show($('cpic'), cur.id, step, am)) $('cpic').innerHTML = pic(cur, true);
    $('cmeal').textContent = title(cur);
    $('cnum').textContent = am
      ? `ደረጃ ${step + 1} ከ${cur.p.length}`
      : `Step ${step + 1} of ${cur.p.length}`;
    $('ctext').textContent = instruction(cur, step);
    $('ctext').closest('.in').scrollTop = 0;
    $('cbar').style.width = ((step + 1) / cur.p.length) * 100 + '%';
    $('timerBox').hidden = !minutes;
    $('upcoming').hidden = step === cur.p.length - 1;
    $('upcomingText').textContent = instruction(cur, step + 1);
    $('cook').classList.toggle('timed', !!minutes);
    $('prev').disabled = !step;
    $('next').textContent = step === cur.p.length - 1 ? tr('Finish') : tr('Next step');
  }
  function resetTimer() {
    clearInterval(tick);
    end = paused = 0;
    $('timerBox').classList.remove('started');
    $('timer').className = '';
    $('timer').innerHTML =
      ic('clock') +
      (am ? ` የ${cur.p[step][1] || 0} ደቂቃ ቆጠራ ይጀምሩ` : ' Start ' + (cur.p[step][1] || 0) + ' min timer');
    $('timerReset').hidden = true;
    $('timerStatus').textContent = '';
    $('timerBox').style.setProperty('--remaining', 0);
  }
  function run() {
    const ms = Math.max(0, end - Date.now());
    if (!ms) {
      clearInterval(tick);
      end = 0;
      $('timer').className = 'done';
      $('timer').innerHTML = ic('check') + ' ' + tr('Time is up');
      $('timerStatus').textContent = tr('Timer complete. Tap to restart.');
      $('timerBox').style.setProperty('--remaining', 0);
      return;
    }
    renderCountdown(ms, false);
  }
  function renderCountdown(ms, waiting) {
    const sec = Math.ceil(ms / 1000),
      time = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
    const action = tr(waiting ? 'Resume' : 'Pause');
    if ($('timer').dataset.display !== action + time || !$('timer').querySelector('small')) {
      $('timer').innerHTML =
        '<span class="timerTime">' +
        time +
        '</span><small>' +
        ic(waiting ? 'play' : 'pause') +
        action +
        '</small>';
      $('timer').dataset.display = action + time;
    }
    $('timerBox').style.setProperty('--remaining', sec / (cur.p[step][1] * 60));
  }
  $('start').onclick = () => {
    step = 0;
    show();
    $('cook').showModal();
  };
  $('x').onclick = () => $('cook').close();
  $('cook').addEventListener('close', () => {
    if ($('cook').open) return;
    StepGuide.stop();
    clearInterval(tick);
    end = paused = 0;
  });
  $('prev').onclick = () => {
    if (step) {
      step--;
      show();
      enter($('ctext'), -14, 0);
    }
  };
  $('next').onclick = () => {
    if (step < cur.p.length - 1) {
      step++;
      show();
      enter($('ctext'), 14, 0);
    } else {
      $('cook').close();
      notify(tr('Enjoy your meal!'));
    }
  };
  $('timerReset').onclick = resetTimer;
  $('timer').onclick = () => {
    clearInterval(tick);
    if (end > Date.now()) {
      paused = Math.max(1, end - Date.now());
      end = 0;
      renderCountdown(paused, true);
      $('timerStatus').textContent = tr('Timer paused');
      return;
    }
    $('timerStatus').textContent = '';
    $('timerBox').classList.add('started');
    $('timer').className = 'running';
    $('timerReset').hidden = false;
    end = Date.now() + (paused || cur.p[step][1] * 60000);
    paused = 0;
    run();
    tick = setInterval(run, 250);
  };

  function dayList() {
    fresh();
    $('dsum').textContent = am
      ? `ዛሬ በግምት ${S.ate.reduce((a, x) => a + x.k, 0)} ካሎሪ`
      : `About ${S.ate.reduce((a, x) => a + x.k, 0)} kcal today`;
    $('dlist').innerHTML =
      S.ate
        .map(
          (x, i) =>
            `<li><span>${by[x.id] ? title(by[x.id]) : tr('Meal')}, ${+x.k} ${tr('kcal')}</span><button data-del="${i}">${tr('Remove')}</button></li>`,
        )
        .join('') || `<p>${tr('Nothing yet. Open a meal and tap "I ate this".')}</p>`;
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.go) {
      pos[d.go] = 0;
      if (d.go === 'home' && view === 'home') resetBrowse();
      if (d.go == 'new') {
        edit = '';
        open = false;
      }
      go(d.go);
      if (view == d.go) scrollTo(0, 0);
    } else if (d.date) {
      showPast = d.date;
      if (!$('day-' + d.date)) weekv();
      const day = $('day-' + d.date);
      day.scrollIntoView({ behavior: motionOK() ? 'smooth' : 'instant', block: 'center' });
      for (const el of $('days').children) el.classList.toggle('highlight', el === day);
    } else if (d.r) {
      const art = b.querySelector('.art, .ph');
      cardOrigin = art && motionOK() ? art.getBoundingClientRect() : null;
      go(d.r);
    } else if (d.save) setSaved(d.save);
    else if (d.f) {
      setFilter(+d.f);
      $('filters').querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
    } else if (d.i) {
      S.have = toggle(S.have, d.i);
      save();
      if ($('inStock').getAttribute('aria-pressed') === 'true') kitchen();
      else {
        b.setAttribute('aria-pressed', S.have.includes(d.i));
        kitchenSummary();
      }
    } else if (d.got) {
      S.have.push(d.got);
      save();
      recipe();
      notify(item(ING[d.got]) + (am ? ' ወደ ወጥ ቤትዎ ተጨምሯል' : ' added to your kitchen'));
    } else if (d.del) {
      S.ate.splice(+d.del, 1);
      save();
      dayList();
      draw();
    } else if (d.c) {
      sel = d.c;
      calendar();
      document.querySelector('[data-c][aria-pressed=true]')?.focus({ preventScroll: true });
      enter($('cday'));
    } else if (d.rm) {
      const [k, s] = d.rm.split(' ');
      delete S.plan[k][s];
      save();
      draw();
    } else if (d.add) {
      slot = d.add.split(' ');
      $('pq').value = '';
      pick();
      $('pick').showModal();
    } else if (d.pk) {
      const [k, s] = slot;
      (S.plan[k] ??= {})[s] = d.pk;
      save();
      $('pick').close();
      draw();
      notify(am ? `${title(by[d.pk])} ወደ ዕቅድዎ ተጨምሯል` : 'Added ' + by[d.pk].n + ' to your plan');
    }
  });
  $('q').oninput = home;
  $('q').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') $('q').blur();
  });
  $('pq').oninput = pick;
  $('pclose').onclick = () => $('pick').close();
  $('fastnote').onclick = () => {
    readyOnly = false;
    setFilter(3);
  };
  $('back').onclick = () => go(last);
  $('clear').onclick = () =>
    confirmChange(
      tr('Clear your kitchen?'),
      tr('All ingredients will be deselected. Your custom ingredients will stay.'),
      () => {
        S.have = [];
        $('inStock').setAttribute('aria-pressed', false);
        save();
        kitchen();
      },
    );
  $('less').onclick = () => {
    serv = Math.max(1, serv - 1);
    recipe();
  };
  $('more').onclick = () => {
    serv = Math.min(Math.max(12, cur.s), serv + 1);
    recipe();
  };
  $('toshop').onclick = () => {
    if ($('toshop').dataset.open) return go('shopping');
    toShop([[cur, serv / cur.s]]);
    $('toshop').innerHTML = ic('check') + ' ' + tr('Open shopping list');
    $('toshop').dataset.open = '1';
  };
  $('toplan').onclick = () => {
    const s = cur.b ? 'b' : 'd',
      n = new Date();
    for (let i = 0; i < 60; i++) {
      const date = plus(n, i),
        k = dk(date);
      if (S.plan[k]?.[s]) continue;
      (S.plan[k] ??= {})[s] = cur.id;
      save();
      notify(
        (am ? 'የታቀደው ለ' : 'Planned for ') +
          (i ? fmt(date, { weekday: 'short', day: 'numeric', month: 'short' }) : am ? 'ዛሬ' : 'today') +
          ' · ' +
          tr(s === 'b' ? 'Breakfast' : 'Dinner'),
      );
      return;
    }
    notify(tr('No free slots in the next 60 days'));
  };
  $('ate').onclick = () => {
    fresh();
    S.ate.push({ id: cur.id, k: kcal(cur) });
    if (save())
      notify(am ? `${kcal(cur)} ካሎሪ በዛሬው መዝገብ ተጨምሯል` : 'Added ' + kcal(cur) + ' kcal to today’s log');
  };
  const shrink = async (x) => {
    const b = await createImageBitmap(x),
      k = Math.min(1, 900 / Math.max(b.width, b.height)),
      c = document.createElement('canvas');
    c.width = b.width * k;
    c.height = b.height * k;
    c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    b.close();
    return c.toDataURL('image/jpeg', 0.75);
  };
  $('pfile').onchange = async (e) => {
    const x = e.target.files[0],
      id = cur.id;
    e.target.value = '';
    if (!x) return;
    try {
      localStorage.setItem('cookup-p-' + id, await shrink(x));
      if (view === 'recipe' && cur?.id === id) recipe();
    } catch (_) {
      $('plabel').textContent = tr('Could not save that photo');
    }
  };
  $('wprev').onclick = () => {
    week--;
    weekv();
  };
  $('wnext').onclick = () => {
    week++;
    weekv();
  };
  $('fill').onclick = fill;
  $('wclear').onclick = () =>
    confirmChange(
      tr('Clear this week?'),
      tr('This removes every meal planned for the selected week.'),
      () => {
        for (const d of days()) delete S.plan[dk(d)];
        save();
        weekv();
      },
    );
  $('wshop').onclick = () => {
    toShop(
      days()
        .flatMap((d) => Object.values(S.plan[dk(d)] || {}))
        .map((x) => [by[x], 1])
        .filter((x) => x[0]),
    );
    go('shopping');
  };
  function changeMonth(offset) {
    cm += offset;
    const now = new Date();
    sel = cm ? dk(new Date(now.getFullYear(), now.getMonth() + cm, 1)) : today();
    calendar();
  }
  $('cprev').onclick = () => changeMonth(-1);
  $('cnext').onclick = () => changeMonth(1);
  $('fastset').onchange = (e) => {
    S.fast = e.target.checked;
    save();
  };
  $('addf').onsubmit = (e) => {
    e.preventDefault();
    const v = $('addi').value.trim();
    if (!v) return;
    const i = Object.keys(ING).find(
      (x) => ING[x][0].toLowerCase() == v.toLowerCase() || ING[x][1] == v || aliases[x] == v,
    );
    S.shop.push(i ? { i, g: 0, f: ['your list'], done: false, p: '' } : { n: v, done: false, p: '' });
    $('addi').value = '';
    save();
    shopping();
  };
  $('slist').addEventListener('change', (e) => {
    const i = e.target.dataset.s;
    if (i === undefined) return;
    const x = S.shop[i];
    x.done = e.target.checked;
    if (x.i && x.done) {
      x.added = !S.have.includes(x.i);
      if (x.added) S.have.push(x.i);
    } else if (x.i && x.added !== false) {
      // Keep a purchase in stock until the last checked copy is undone.
      // Initially owned ingredients have added=false on every checked row.
      const other = S.shop.find((y) => y.done && y.i === x.i);
      if (other) other.added = true;
      else S.have = S.have.filter((y) => y !== x.i);
      delete x.added;
    }
    save();
    shopping();
    $('s' + i)?.focus({ preventScroll: true });
  });
  $('slist').addEventListener('input', (e) => {
    const i = e.target.dataset.p;
    if (i === undefined) return;
    S.shop[i].p = e.target.value === '' ? '' : String(Math.max(0, +e.target.value || 0));
    save();
    totals();
  });
  $('sdone').onclick = () => {
    S.shop = S.shop.filter((x) => !x.done);
    save();
    shopping();
  };
  const copyText = async (value) => navigator.clipboard.writeText(value);
  $('scopy').onclick = () =>
    copyText(
      S.shop
        .filter((x) => !x.done)
        .map((x) =>
          x.i
            ? am
              ? `${item(ING[x.i])} ${amt(x)}`.trim()
              : `${ING[x.i][0]} (${ING[x.i][1]}) ${amt(x)}`.trim()
            : x.n,
        )
        .join('\n'),
    )
      .then(
        () => tr('Copied'),
        () => tr('Could not copy'),
      )
      .then((t) => {
        $('smsg').textContent = t;
        setTimeout(() => ($('smsg').textContent = ''), 2000);
      });
  $('eat').onclick = () => {
    dayList();
    $('day').showModal();
  };
  $('dclose').onclick = () => $('day').close();
  // Settings
  function options() {
    for (const b of $('theme').children) b.setAttribute('aria-pressed', b.dataset.t == S.theme);
    $('ppl').value = S.ppl;
    $('fastset').checked = S.fast;
    $('omsg').textContent = '';
    $('reset').textContent = tr('Delete everything');
    $('mine').innerHTML =
      R.filter((r) => r.my)
        .map(
          (r) =>
            `<button data-r="${r.id}"><span>${title(r)}</span><small>${tr('Recipe')}</small></button>`,
        )
        .join('') +
        S.ings
          .map(
            (x) =>
              `<button data-ie="${x.id}"><span>${item(ING[x.id])}</span><small>${tr('Ingredient')}</small></button>`,
          )
          .join('') || `<p class="dim">${tr('Nothing yet. What you add appears here.')}</p>`;
  }
  $('theme').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) {
      S.theme = b.dataset.t;
      save();
      look();
      options();
    }
  };
  $('ppl').onchange = (e) => {
    S.ppl = e.target.value ? Math.min(12, Math.max(1, Math.round(+e.target.value) || 1)) : '';
    e.target.value = S.ppl;
    cur = null;
    save();
  };
  $('oback').onclick = () => go(last);
  $('nback').onclick = () => go(edit || last);
  $('ocopy').onclick = () => {
    if (!S.mine.length && !S.ings.length)
      return ($('omsg').textContent = tr('Add a recipe or an ingredient first.'));
    copyText(JSON.stringify({ cookup: 1, mine: S.mine, ings: S.ings }))
      .then(
        () => tr('Copied. Now paste it in a message.'),
        () => tr('Could not copy on this phone.'),
      )
      .then((t) => ($('omsg').textContent = t));
  };
  $('opaste').onclick = () => {
    $('pbox').hidden = !$('pbox').hidden;
    if (!$('pbox').hidden) $('ptext').focus();
  };
  $('padd').onclick = () => {
    let o;
    try {
      const t = $('ptext').value;
      o = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
    } catch (e) {}
    if (!o || o.cookup !== 1 || !Array.isArray(o.mine) || !Array.isArray(o.ings))
      return ($('omsg').textContent = tr(
        'That text is not a Cook Up copy. Copy all of it and try again.',
      ));
    const n = R.length,
      k = S.ings.length;
    const ids = new Set([...S.ings, ...S.mine].map((x) => x.id));
    for (const collection of ['ings', 'mine'])
      for (const item of o[collection]) {
        if (!okId(item?.id) || ids.has(item.id)) continue;
        S[collection].push(item);
        ids.add(item.id);
      }
    join();
    save();
    $('ptext').value = '';
    $('pbox').hidden = true;
    const a = R.length - n,
      b = S.ings.length - k;
    options();
    $('omsg').textContent =
      a || b
        ? am
          ? `${a} አዘገጃጀቶችና ${b} ግብዓቶች ተጨምረዋል።`
          : `Added ${a} ${a == 1 ? 'recipe' : 'recipes'} and ${b} ${b == 1 ? 'ingredient' : 'ingredients'}.`
        : tr('You already have all of these.');
  };
  $('reset').onclick = () => {
    if ($('reset').textContent != tr('Tap again to delete everything'))
      return ($('reset').textContent = tr('Tap again to delete everything'));
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith('cookup'))
        .forEach((k) => localStorage.removeItem(k));
    } catch (e) {}
    location.hash = 'home';
    location.reload();
  };

  // Add or edit an ingredient
  let ie = null,
    after = null;

  function ingForm(id, cb) {
    ie = S.ings.find((x) => x.id == id) || null;
    after = cb;
    const x = ie || { n: '', am: '', k: '', p: '', a: false, g: 0 };
    $('ih').textContent = ie ? tr('Edit ingredient') : tr('New ingredient');
    $('in').value = x.n;
    $('iam').value = x.am;
    $('ik').value = x.k;
    $('ip').value = x.p;
    $('ia').checked = !!x.a;
    $('ig').value = x.g;
    $('ierr').textContent = '';
    $('idel').hidden = !ie;
    $('ingd').showModal();
  }
  const nid = () => 'my-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  $('isave').onclick = () => {
    const n = clean($('in').value, 30);
    if (!n) return ($('ierr').textContent = tr('Write a name first.'));
    const d = Object.keys(ING).find((k) => k != ie?.id && ING[k][0].toLowerCase() == n.toLowerCase());
    if (d)
      return ($('ierr').textContent = am
        ? `${item(ING[d])} በወጥ ቤትዎ ዝርዝር ውስጥ አለ።`
        : `${ING[d][0]} is already in your kitchen list.`);
    const x = {
      id: ie?.id || nid(),
      n,
      am: clean($('iam').value, 30),
      k: $('ik').value,
      p: $('ip').value,
      a: $('ia').checked,
      g: +$('ig').value,
    };
    if (ie) Object.assign(ie, x);
    else {
      S.ings.push(x);
      S.have.push(x.id);
    }
    join();
    save();
    $('ingd').close();
    after ? after(x.id) : draw();
  };
  $('icancel').onclick = () => $('ingd').close();
  $('idel').onclick = () => {
    const u = S.mine.find((m) => m.i.some((x) => x[0] == ie.id));
    if (u)
      return ($('ierr').textContent = am
        ? `በ${clean(u.n, 50)} ውስጥ ተጠቅመውበታል። መጀመሪያ ከዚያ አዘገጃጀት ያስወግዱት።`
        : `${clean(u.n, 50)} uses it. Remove it from that recipe first.`);
    S.ings = S.ings.filter((x) => x != ie);
    S.have = S.have.filter((x) => x != ie.id);
    join();
    save();
    $('ingd').close();
    draw();
  };
  $('inew').onclick = () => ingForm();
  $('oing').onclick = () => ingForm();
  $('mine').addEventListener('click', (e) => {
    const b = e.target.closest('[data-ie]');
    if (b) ingForm(b.dataset.ie);
  });

  // Add or edit a recipe. Average weights turn cups and pieces into grams for the calories.
  const PC = {
      egg: 50,
      onion: 110,
      tomato: 110,
      potato: 140,
      garlic: 3,
      chili: 15,
      carrot: 80,
      banana: 110,
      avocado: 150,
      lemon: 60,
      mango: 300,
      orange: 150,
      apple: 170,
      injera: 200,
      bread: 30,
      flat: 65,
      chicken: 200,
      beet: 125,
      cucumber: 200,
      sweet: 250,
      leek: 100,
      cabbage: 1000,
      papaya: 600,
      pineapple: 900,
      pumpkin: 1000,
      lettuce: 200,
    },
    CUP = {
      milk: 240,
      yogurt: 240,
      oil: 220,
      honey: 330,
      butter: 225,
      kibe: 215,
      flour: 125,
      teff: 150,
      barley: 125,
      maize: 125,
      sorghum: 125,
      shiro: 100,
      oats: 90,
      sugar: 200,
      berbere: 110,
    };
  const U = ['g', 'ml', 'cup', 'tbsp', 'tsp', 'piece'],
    grams = (id, q, u) => {
      const c = CUP[id] || 180;
      return (
        Math.round(q * ({ g: 1, ml: 1, cup: c, tbsp: c / 16, tsp: c / 48 }[u] || PC[id] || 100) * 10) /
        10
      );
    };
  let edit = '',
    shot = '',
    rows = [],
    open = false;
  const opts = (v) =>
    `<option value="">${tr('Choose')}</option>` +
    GROUPS.map(
      (g) =>
        `<optgroup label="${tr(g[0])}">${g[1]
          .split(' ')
          .map(
            (x) =>
              `<option value="${x}" ${x == v ? 'selected' : ''}>${item(ING[x])}${!am && ING[x][1] ? ' ' + ING[x][1] : ''}</option>`,
          )
          .join('')}</optgroup>`,
    ).join('');
  function drawRows() {
    $('frows').innerHTML = rows
      .map(
        (x, i) =>
          `<div class="fr"><select id="fi${i}" data-w="0" data-n="${i}" aria-label="${tr('Ingredient')} ${i + 1}" >${opts(x[0])}</select><input id="fq${i}" data-w="1" data-n="${i}" type="number" min="0" step="any" inputmode="decimal" value="${esc(x[1])}" placeholder="0" aria-label="${tr('Amount')}"><select id="fu${i}" data-w="2" data-n="${i}" aria-label="${tr('Unit')}">${U.map((u) => `<option value="${u}" ${u == x[2] ? 'selected' : ''}>${tr(u)}</option>`).join('')}</select><button data-x="${i}" aria-label="${tr('Remove line')}">${ic('x')}</button></div>`,
      )
      .join('');
  }
  const T = ['fn', 'fam', 'fd', 'ft', 'fs', 'fp'],
    C = ['fb', 'fx'];
  const keep = () => {
    if (!edit)
      try {
        localStorage.setItem(
          'cookup-draft',
          JSON.stringify({ v: T.map((i) => $(i).value), c: C.map((i) => $(i).checked), rows }),
        );
      } catch (e) {}
  };
  function fillForm(v, c, l) {
    T.forEach((i, j) => ($(i).value = v[j] ?? ''));
    C.forEach((i, j) => ($(i).checked = !!c[j]));
    rows = l;
    drawRows();
  }
  const blank = () => [
    ['', '', 'g'],
    ['', '', 'g'],
    ['', '', 'g'],
  ];
  function form() {
    if (open) return;
    open = true;
    shot = '';
    $('ferr').textContent = '';
    $('fpl').textContent = tr('Choose');
    const m = S.mine.find((x) => x.id == edit);
    $('ftitle').textContent = m ? tr('Edit recipe') : tr('New recipe');
    if (m)
      return fillForm(
        [m.n, m.am, m.d, m.t, m.s, m.p.map((x) => x[0]).join('\n')],
        [m.b, m.x],
        m.i.map((x) => [x[0], x[2], x[3] || 'piece']),
      );
    edit = '';
    let d;
    try {
      d = JSON.parse(localStorage.getItem('cookup-draft'));
    } catch (e) {}
    d && Array.isArray(d.v) && Array.isArray(d.c) && Array.isArray(d.rows)
      ? fillForm(
          d.v,
          d.c,
          d.rows.map((x) => [ING[x?.[0]] ? x[0] : '', x?.[1] ?? '', U.includes(x?.[2]) ? x[2] : 'g']),
        )
      : fillForm(['', '', '', 20, 2, ''], [], blank());
  }
  $('new').addEventListener('input', (e) => {
    const d = e.target.dataset;
    if (d.w) rows[d.n][d.w] = e.target.value;
    keep();
  });
  $('frows').addEventListener('click', (e) => {
    const b = e.target.closest('[data-x]');
    if (b) {
      rows.splice(+b.dataset.x, 1);
      drawRows();
      keep();
    }
  });
  $('frow').onclick = () => {
    rows.push(['', '', 'g']);
    drawRows();
    keep();
  };
  $('fing').onclick = () =>
    ingForm(null, (id) => {
      const e = rows.find((x) => !x[0]);
      if (e) e[0] = id;
      else rows.push([id, '', 'g']);
      drawRows();
      keep();
    });
  $('fpf').onchange = async (e) => {
    const x = e.target.files[0];
    e.target.value = '';
    if (!x) return;
    try {
      shot = await shrink(x);
      $('fpl').textContent = tr('Photo ready');
    } catch (_) {
      $('fpl').textContent = tr('Cannot use it');
    }
  };
  $('fsave').onclick = () => {
    const n = clean($('fn').value, 50),
      i = rows
        .filter((x) => x[0] && +x[1] > 0)
        .map((x) => [x[0], grams(x[0], +x[1], x[2]), +x[1], x[2] == 'piece' ? '' : x[2]]),
      p = $('fp')
        .value.split('\n')
        .map((x) => clean(x, 600))
        .filter(Boolean)
        .map((x) => {
          const m = x.match(/(\d+)\s*(?:min|ደቂቃ)/i);
          return [x, m ? +m[1] : 0];
        });
    const half = rows.find((x) => x[0] && !(+x[1] > 0)),
      bad = !n
        ? tr('Write a name for the recipe.')
        : half
          ? am
            ? `የ${item(ING[half[0]])} መጠን ይጻፉ።`
            : `Write how much ${ING[half[0]][0].toLowerCase()} you need.`
          : !i.length
            ? tr('Add at least one ingredient with an amount.')
            : !p.length
              ? tr('Write at least one step.')
              : '';
    $('ferr').textContent = bad;
    if (bad) return;
    const m = {
        id: edit || nid(),
        n,
        am: clean($('fam').value, 30),
        d: clean($('fd').value, 120),
        t: +$('ft').value || 20,
        s: +$('fs').value || 1,
        b: $('fb').checked,
        x: $('fx').checked,
        i,
        p,
      },
      j = S.mine.findIndex((x) => x.id == m.id);
    // Save the recipe first. A large photo should never displace the text or the draft.
    const previous = S.mine[j];
    if (j < 0) S.mine.push(m);
    else S.mine[j] = m;
    if (!save()) {
      if (j < 0) S.mine.pop();
      else S.mine[j] = previous;
      $('ferr').textContent = tr(
        'This recipe could not be saved on your phone. Check the available storage.',
      );
      return;
    }
    join();
    let bigp = false;
    if (shot) {
      try {
        localStorage.setItem('cookup-p-' + m.id, shot);
      } catch (e) {
        bigp = true;
      }
    }
    if (!edit)
      try {
        localStorage.removeItem('cookup-draft');
      } catch (e) {}
    cur = null;
    open = false;
    go(m.id);
    if (bigp) setTimeout(() => ($('plabel').textContent = tr('Photo did not fit')), 50);
  };
  $('redit').onclick = () => {
    edit = cur.id;
    open = false;
    go('new');
  };
  $('rdel').onclick = () => {
    const b = $('rdel');
    if (!b.classList.contains('sure')) {
      b.classList.add('sure');
      b.textContent = tr('Delete?');
      return;
    }
    const id = cur.id;
    S.saved = S.saved.filter((x) => x !== id);
    S.mine = S.mine.filter((x) => x.id != id);
    for (const k in S.plan) for (const s in S.plan[k]) if (S.plan[k][s] == id) delete S.plan[k][s];
    try {
      localStorage.removeItem('cookup-p-' + id);
    } catch (e) {}
    join();
    save();
    cur = null;
    go('home');
  };
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  function changeLanguage(locale) {
    if (locale === document.documentElement.lang) return;
    S.lang = locale;
    am = locale === 'am';
    $('notice').hidden = true;
    save();
    cards.clear();
    renderLabels();
    const shoppingLink = $('toshop').dataset.open;
    draw();
    if (view === 'recipe') {
      document.title = title(cur) + ' · Cook Up';
      if (shoppingLink) {
        $('toshop').dataset.open = '1';
        $('toshop').innerHTML = ic('check') + ' ' + tr('Open shopping list');
      }
      if ($('cook').open) show(true);
    } else document.title = $(view).querySelector('h1').textContent + ' · Cook Up';
  }
  $('languages').onclick = (e) => {
    const choice = e.target.closest('button');
    if (choice) changeLanguage(choice.dataset.lang);
  };
  $('recipeLanguage').onclick = $('cookLanguage').onclick = () => changeLanguage(am ? 'en' : 'am');
  renderLabels();
  sel = today();
  addEventListener('hashchange', route);
  route();
}
