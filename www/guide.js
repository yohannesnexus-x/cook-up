// A silent illustrated demonstration. Its own short timeline never drives a recipe timer.
// All SVG comes from these local primitives. No recipe text or user input is parsed as markup.
(() => {
  'use strict';
  const many = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('');
  const clamp = x => Math.min(1, Math.max(0, x));
  const part = (x, start, end) => clamp((x - start) / (end - start));
  const ease = t => t * t * (3 - 2 * t);
  const PI = Math.PI;
  const wave = t => Math.sin(t * PI);
  const fmt = v => Math.round(v * 100) / 100;
  const paint = c => c[0] === '@' ? `url(#cu-${c.slice(1)})` : c;
  const path = (d, c, line = '', w = 1) =>
    `<path d="${d}" fill="${paint(c)}"${line ? ` stroke="${paint(line)}" stroke-width="${w}"` : ''}/>`;
  const line = (d, c, w) => path(d, 'none', c, w);
  const oval = (x, y, rx, ry, color) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${paint(color)}"/>`;
  const group = (attrs, inner) => `<g ${attrs}>${inner}</g>`;
  const at = (x, y, angle = 0, scale = 1) => `translate(${fmt(x)} ${fmt(y)}) rotate(${fmt(angle)}) scale(${fmt(scale)})`;
  const put = (tr, inner) => group(`transform="${tr}"`, inner);
  const layer = (name, inner) => group(`data-part="${name}"`, inner);
  const gradients = {
    jade: ['#092c2b','#246757','#469779','#216650','#104c43','#092c2c'],
    inner: ['#142627','#325351','#192e2b'],
    rim: ['#b4b09d','#fffbe1','#d3ddc7','#858579','#edead2','#fcffe8'],
    steel: ['#7e959f','#ebfbff','#a0b8ba','#c8dfda','#708981'],
    wood: ['#9c5227','#e8a660','#bf7030','#823615'],
    maple: ['#f8cd88','#ffdc9a','#efb673'],
    china: ['#beb8aa','#fff4d3','#fffdf2','#ebded0','#c7b490'],
    onion: ['#882b58','#dc74a1','#90315f','#762550'],
    berry: ['#d52e19','#ff7251','#ef321d','#9c1c12'],
    yolk: ['#ffb03a','#fff192','#ed9017'],
    oil: ['#be7123','#ffd961','#dfa226'],
    shiro: ['#ad3417','#e77420','#f7902e','#af3e15'],
    tomato: ['#8b2813','#cf3318','#ee4e21','#9d210d'],
    liquid: ['#368a9c','#bae7ef','#65bccc'],
    bronze: ['#85501c','#ffd36d','#f4a54a','#965625']
  };
  const definitions = `<defs>${Object.entries(gradients).map(([id, colors]) =>
    `<linearGradient id="cu-${id}">${colors.map((color, i) =>
      `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join('')}</linearGradient>`
  ).join('')}<radialGradient id="cu-shadow"><stop stop-color="#40200f" stop-opacity=".32"/>
    <stop offset=".68" stop-color="#40200f" stop-opacity=".15"/>
    <stop offset="1" stop-color="#40200f" stop-opacity="0"/></radialGradient>
    <clipPath id="cu-food">${oval(200, 131, 102, 42, 'white')}</clipPath></defs>`;
  const shadow = oval(204, 196, 145, 32, '@shadow');

  // Pots, bowls, tools and ingredients have their own depth and material highlights.
  const handle = path('M-98 121 Q-155 106 -144 132 Q-137 142 -99 145', 'none', '#153731', 10)
    + line('M-106 118 Q-147 109 -145 124','#648577',3);
  const handles = put('translate(200 0)', handle + put('scale(-1 1)', handle));
  const pan = shadow + handles +
    path('M91 128Q92 202 200 202T309 128Z','@jade') +
    line('M105 164 Q126 191 184 195','#92cea9',2) +
    line('M263 189 Q282 184 296 165','#123e35',4) +
    oval(200,128,110,49,'@rim') + oval(200,128,105,45,'@inner') +
    line('M94 129A106 46 0 0 1 306 129','#f3ffeb',2) +
    line('M93 136A109 47 0 0 0 163 173','#c4a363',2);
  const bowl = shadow + path('M91 128Q106 206 200 206T309 128Z','@china') +
    line('M100 150Q200 226 300 150','#197460',5) +
    oval(200,128,110,49,'@rim') + oval(200,128,105,45,'#ffeecb') +
    oval(200,132,103,40,'#ddbc91');
  const steam = many(3, i => layer('v'+i,
    line('M-2 0C15 -14 -18 -19 1 -39', '#64938b', 5) +
    line('M1 0C18 -14 -15 -19 4 -39', '#fff', 4)));
  function fumes(move, t, strength = 1) {
    for (let i = 0; i < 3; ++i) {
      const p = (t * 2.6 + i * 0.37) % 1;
      move('v'+i, at(158 + i * 41 + 8 * wave(p * 2), 118 - 48 * p, (i-1)*7, .6+.55*p), .57 * wave(p) * strength);
    }
  }
  const spoon = path('M-6 -27 L0 -119 Q3 -132 11 -126 Q16 -124 12 -116 L6 -27Z','@wood','#8d4e25',1.5)
    + path('M-6 -31 Q-22 -6 -12 3 Q0 13 12 3Q22 -6 6 -31Z','@wood','#8d4e25',1.5)
    + line('M-10 0Q-13 -10 -6 -22M-3 -38L4 -117','#ffdf93',2)
    + oval(6,-120,2.6,3,'#783b19');
  const whisk = path('M-6 -62L-7 -119Q0 -131 7 -119L6 -62Z','@jade')
    + line('M-5 -64H5','#edb657',5)
    + many(3, i => line(`M0 -61C${-50+i*17} 31 ${50-i*17} 31 0 -61`, '#663e2a',4)
      + line(`M0 -62C${-50+i*17} 31 ${50-i*17} 31 0 -62`, '#fffbe6',2));
  const chipColors = {
    slices: ['#ffe4f4','#b25584'], browned: ['#ffc247','#c0661d'],
    tomatoSlice: ['#ff4927','#bc2215'], gbean: ['#79b536','#316e18'], stick: ['#ff9231','#cf4e0d'],
    seared: ['#80432c','#41291c'], chicken: ['#d99042','#8f431e'], glazed: ['#b26228','#733418'],
    onion: ['#ffe4f4','#b25584'], golden: ['#ffc247','#c0661d'], soft: ['#fff5d9','#d69a64'],
    garlic: ['#fff6cf','#d6ab70'], ginger: ['#f5bf47','#c58514'], chili: ['#88bd25','#27601a'],
    tomato: ['#ff4927','#bc2215'], greens: ['#6db938','#245720'], potato: ['#ffdc82','#cb9344'],
    carrot: ['#ff9231','#cf4e0d'], leek: ['#a3cf67','#3e792c'], bean: ['#ad5d35','#703322'],
    berbere: ['#c33515','#802313'], turmeric: ['#ffbf20','#e47815'], flour: ['#fff5e4','#e7cead'],
    lentil: ['#fb9634','#d24916'], pea: ['#ffda49','#be8021'], salt: ['#ffffff','#cbdadc'],
    powder: ['#ffb044','#ec7916'], wheat: ['#ffd18c','#bd7331'], rice: ['#ffffeb','#dfc99b'],
    oat: ['#fce0ab','#d6ae7a'], banana: ['#ffe28b','#be8b26'], peanut: ['#da994e','#9c521d'],
    avocado: ['#c6dd49','#658b23'], beef: ['#a5482b','#53271c'], chick: ['#ffd473','#ad6726'],
    beet: ['#b02b57','#7b1134'], bread: ['#e4ad61','#a7642e'], cabbage: ['#cade87','#91a852'],
    pineapple: ['#ffd847','#e19524'], honey: ['#ffc039','#e68b19'], butter: ['#fff588','#dcab2a'],
    egg: ['#fff9df','#e6d293'], tea: ['#62361c','#321c13'], darkLentil: ['#887740','#514326']
  };
  const grain = id => ['berbere','turmeric','salt','flour','powder','wheat','rice','tea'].includes(id);
  function chip(id) {
    const [top, base] = chipColors[id];
    if (['stick','gbean'].includes(id))
      return line('M-13 2L13 -2',base,6)+line('M-13 1L13 -3',top,4);
    if (['slices','browned','tomatoSlice'].includes(id))
      return line('M-13 -4Q0 13 13 -4',base,id==='tomatoSlice'?9:5)+line('M-13 -5Q0 12 13 -5',top,id==='tomatoSlice'?7:3);
    if (grain(id)) return oval(0,0,2.6,1.8,top) + oval(4,3,1.5,1.6,base) + oval(-2,4,1.4,1,top);
    if (['chick','bean','lentil','darkLentil','oat','pea','peanut','egg'].includes(id))
      return oval(0,1,6,4,base) + oval(0,-1,6,4,top) + oval(-2,-2,2,1,'#ffffff99');
    if (id === 'chili') return oval(0,0,7,5,base) + oval(0,-1,6,4,top) + oval(0,-1,3,2,'#fcf9d0');
    if (['greens','cabbage'].includes(id))
      return path('M-10 2L-8 -6L-3 -5L3 -10L11 -4L8 2L2 5L-4 3Z',top,base,1.4) + line('M-8 1L6 -4',base,1.6);
    if (['onion','golden','soft','garlic','ginger'].includes(id))
      return path('M-7 -3Q1 -1 6 -6L7 1Q1 7 -6 4Z',top,base,1.5) + line('M-5 -1Q2 0 4 -3','#ffffffbf',1.6);
    return path('M-7 -5L6 -7L8 2L3 7L-6 6Z',base) + path('M-7 -5L4 -7L6 2L-7 4Z',top)
      + line('M-5 -3L2 -4','#fff7b377',1.7);
  }
  // Stable spiral packing (same composition on pause, replay and reduced motion).
  function scatter(foods, n = 44, rx = 84, ry = 27, size = 1) {
    if (!foods) return '';
    // Whole food stays intact until a recipe explicitly calls for cutting it.
    if (foods === 'wholeEgg' || foods === 'shell') {
      const shell = foods === 'shell';
      const egg = path('M0 -16C19 -15 24 15 0 15S-19 -15 0 -16Z',shell?'#c9854a':'@china',shell?'#925632':'#dbb978',1.4)
        + line('M-10 -2Q-8 -9 -3 -10','#fff7d7a0',3)
        + (shell?'':line('M3 -6L8 0M-2 0L3 6','#c79764',1.9));
      return many(6,i=>put(at((i%3-1)*49 + (i<3?-9:9),i<3?-15:14,18+i*7%17),egg));
    }
    if (foods === 'wholeBeet') {
      const beet = oval(0,0,20,16,'#79203c') + line('M-15 0Q-13 -10 -5 -11','#b64d64',3)
        + line('M-4 -19L0 -14L4 -20','#72523a',3);
      return many(4,i=>put(at((i-1.5)*43, i%2?8:-7,i*13-19),beet));
    }
    if (foods === 'wholePotato') {
      const potato = oval(0,0,34,21,'#c08136') + oval(0,-2,33,20,'#eebc68')
        + line('M-20 -10Q-15 -14 -7 -14','#ffdda4',3) + oval(9,3,2,1,'#a76e2e');
      return put(at(-41,-4,-18),potato)+put(at(41,3,23),potato);
    }
    if (['seared','beef','chicken','glazed'].includes(foods)) {
      return many(15,i=>put(at((i%5-2)*31+(i%3-1)*3,(Math.floor(i/5)-1)*20,(i*31)%47-22,1.2),chip(foods)));
    }
    const ids = foods.split(' ');
    return many(n, i => {
      const a = i * 2.4, r = Math.sqrt((i + .5) / n);
      return put(at(Math.cos(a) * r * rx, Math.sin(a) * r * ry, Math.sin(i*7)*43,
        size * (.85 + (i * 7 % 11) / 26)), chip(ids[i % ids.length]));
    });
  }
  const mound = (food, x, y, n, rx, ry, size) => put(at(x,y), scatter(food,n,rx,ry,size));
  const gloss = line('M119 123Q132 111 166 109M232 160Q261 157 273 148','#fff0bfac',3);
  const sauce = color => color ? oval(200,134,101,39,color) + gloss : '';
  const foam = many(9, i => layer('b'+i, oval(0,1,7,5,'#7e311558') +
    oval(0,0,6,4,'#fff6cb57') + line('M-4 0Q-3 -3 1 -3','#fff9e099',2)));
  function bubble(move,t) {
    for(let i=0;i<9;i++){
      const p=(t*(4+i%3)+i*.37)%1;
      move('b'+i,at(200+74*Math.sin(i*5.7),134+16*Math.cos(i*2.6),0,.3+1.05*wave(p)),clamp(6*wave(p)));
    }
  }

  // Each scene illustrates one action within a step. It can be scrubbed to a still
  // without doing any work on preceding frames, including when motion is disabled.
  const dish = (id, color) =>
    path('M-60 0Q-44 53 0 49T60 0Z','@china','#b08769',1) +
    line('M-54 15Q0 61 54 15','#2b8c77',4) +
    oval(0,0,60,17,'#fff9e5') + oval(0,0,54,13,'#d8c1a3') +
    (color ? oval(0,1,51,12,color) : '') +
    (id ? scatter(id,35,47,9,.85) : '');
  const teaspoon = line('M-90 0H-3','@steel',9) + oval(28,1,29,12,'@steel') +
    oval(28,-2,27,9,'#d2d8d8') + oval(31,-3,20,7,'#fffcf1');
  const entry = (id, fluid) => layer('source', id==='salt'?teaspoon:dish(id, fluid)) +
    (fluid ? layer('stream',path('M-7 0Q-11 19 -6 58Q0 65 6 58Q5 14 7 0Z',fluid)
      + line('M-3 2Q-7 17 -3 47','#fff9dcaa',2)) :
      many(15,i => layer('fall'+i,chip(id.split(' ')[i % id.split(' ').length]))));
  function pour(move, t, fluid, long, salt) {
    const u = part(t,0,long ? .88 : .65);
    const appear = ease(part(u,0,.14)), leave = ease(part(u,.76,1));
    const active = appear - leave;
    const x = 165 - (1-active)*31, y = 75 - (1-active)*29;
    move('source',`translate(${fmt(x)} ${fmt(y)}) rotate(${fmt(4+active*46)}) scale(.72) translate(-57 0)`,active);
    if (fluid) {
      const length = part(u,.14,.33), gone = part(u,.71,.89);
      move('stream', `translate(${fmt(x)} ${fmt(y+gone*60)}) scale(${fmt(clamp((length-gone)*2))} ${fmt(length-gone)})`, length-gone>0?1:0);
    } else {
      for (let i=0; i<15; i++) {
        const s = (u-.12-(i%5)*.039)*3.15;
        const p = s-Math.floor(s);
        const drift = (i*13%11-2)*5;
        move('fall'+i,at(x+drift*p,y+(62+10*Math.sin(i))*p*p,s*170,salt ? .45 : .85+.35*p),
          s>0 && u<.87 && (!salt || i<4) ? clamp(wave(p)*3) * part(.87-u,0,.13) : 0);
      }
    }
  }
  const masher = line('M-24 -4V-45H24V-4M0 -45V-61','@steel',6)
    + line('M0 -61V-109','@jade',16) + oval(0,-3,29,9,'@steel')
    + many(5,i=>oval((i-2)*10,-3,3,4,'#97713b'));
  const platter = shadow + oval(200,142,138,57,'@china') + oval(200,137,138,56,'#fffbed') +
    oval(200,137,126,49,'#23624e') + oval(200,137,122,47,'#fdf6dd');
  function vessel({base = '', food = '', add, liquid, finish, soften, mix, heat = true,
                   simmer = false, ms = 4750, cold = false, size = 1, spots = 45} = {}) {
    const adding = add || liquid, sprinkle = grain(add);
    const metal = mix === 'whisk';
    const contents = sauce(base) + layer('food',mound(food,200,133,spots,84,27,size)) +
      (adding ? layer('chunks',mound(add,200,133,add==='salt'?20:sprinkle?100:spots,83,26,size)) : '') +
      (finish || soften ? layer('result',sauce(finish)+mound(soften,200,133,spots,83,26,size)) : '') +
      (simmer ? foam : '') +
      (mix ? layer('swirl',line('M-28 3 Q-14 17 21 8','#fff4c073',3)
        +line('M-21 8 Q-9 15 9 12','#63331968',2)) : '');
    const svg = (cold==='plate'?platter:cold?bowl:pan) + group('clip-path="url(#cu-food)"',contents) +
      (adding ? entry(add,liquid) : '') + (mix ? layer('tool',metal ? whisk : mix==='masher' ? masher : spoon) : '') +
      (heat ? steam : '');
    return {
      ms, svg, frames: adding ? [.28,.87] : [.43,.79],
      draw(move,t) {
        const amount = adding ? ease(part(t,.12,sprinkle ? .87 : .52)) : 0;
        const change = finish || soften ? ease(part(t, liquid ? .11 : sprinkle ? .28 : .46,.92)) : 0;
        const angle = t * PI * (metal ? 10 : 6);
        const x = mix ? Math.sin(angle)*5 : 0;
        move('food',at(x,0),1-change);
        if (adding) {
          pour(move,t,liquid,sprinkle,add==='salt');
          move('chunks',`translate(${fmt(165+35*amount+x)} 133) scale(${fmt(.1+.9*amount)}) translate(-200 -133)`,
            clamp(amount * 4)*(1-change));
        }
        if (finish || soften) move('result',at(x,0),change);
        if (simmer) bubble(move,t);
        if (mix) {
          const active = ease(part(t,adding && !sprinkle ? .34 : 0,adding && !sprinkle ? .51 : .12));
          const tx = 205 + (metal ? 38 : 49)*Math.sin(angle), ty = 133 + Math.cos(angle)*15;
          if (mix==='masher') move('tool',at(tx,135 - 29*wave(t*5)**2,9),active);
          else move('tool',at(tx+(1-active)*40,ty-(1-active)*45,29-11*Math.sin(angle),1.02),active);
          move('swirl',at(tx,ty),active);
        }
        if (heat) fumes(move,t, adding ? .24+.76*amount : 1);
      }
    };
  }
  const board = shadow +
    path('M80 83L309 83L357 173Q364 192 340 199L65 199Q36 196 42 175Z','#985426') +
    path('M90 73L306 73Q319 73 326 87L357 165Q364 187 337 188L63 188Q36 186 42 165L75 87Q80 73 90 73Z','@maple','#bc723e',2) +
    line('M98 83H302Q309 83 313 92L344 166Q349 179 333 179H67Q51 179 56 167L87 92Q89 83 98 83Z','#d99d54',3) +
    many(6,i=>line(`M${94-i*5} ${93+i*15}q57 -7 131 0t${79+i*5} 0`,'#b576333b',1.5)) +
    oval(314,158,10,6,'#80461e') + oval(314,159,8,4,'#a36432');
  const halfOnion = path('M-53 8Q-50 -35 -6 -41L1 -52L7 -40Q44 -34 49 5Q0 25 -53 8Z','@onion') +
    oval(13,-6,36,26,'#ffe7f5') + many(4,i => put(at(13,-6,0,1-i*.21),
      path('M-33 0a33 23 0 1 0 66 0a33 23 0 1 0 -66 0Z','none','#c06492',3))) +
      line('M-42 0Q-37 -23 -14 -31','#ffa9d5',3);
  const tomato = path('M0 -32C-58 -48 -54 37 0 34C60 34 56 -43 0 -32Z','@berry','#af2812',1.5)
    + path('M0 -32L-12 -46L-8 -35L-31 -36L-13 -29L-25 -19L-3 -24L6 -15L5 -26L25 -27L7 -33L19 -42Z','#398242')
    + line('M-32 -17Q-39 -9 -36 -4','#ffb982',5);
  const clove = path('M-30 10Q-34 -11 -13 -15Q14 -15 24 -31Q34 -2 22 12T-30 10Z','@china','#bc965b',2)
    + line('M-20 0Q-18 -7 -2 -8','#fffefa',4);
  const knife = path('M-87 -45L45 -45L41 -3Q-72 0 -87 -45Z','@steel','#647479',1.4) +
    line('M-79 -32Q-63 -6 39 -6','#f7fff9',4) + line('M43 -38L60 -38','#536163',15) +
    path('M52 -48L130 -51Q146 -46 141 -32Q139 -26 127 -27L52 -28Z','@jade') +
    oval(68,-38,3.5,3.5,'@bronze') + oval(120,-39,3.5,3.5,'@bronze');
  function chop(id) {
    const produce = {onion:halfOnion,tomato,garlic:clove}[id];
    const svg = board + oval(163,142,72,12,'@shadow') + layer('whole',produce) +
      layer('pieces',scatter(id,30,58,14,1.08)) + layer('knife',knife);
    return {svg,ms:2670,frames:[.45],draw(move,t) {
      const p = wave(t*6.5) ** 2;
      move('whole',at(154-t*13,125,0,.98-.33*t));
      move('pieces',at(211-t*10,148,0,.28+t*.77));
      move('knife',at(219-66*t,132-p*27,-14*p));
    }};
  }
  function crush() {
    const svg = shadow + path('M125 114Q127 201 200 204T275 114Z','@jade') +
      line('M141 163Q200 212 259 163','#b89947',3) + oval(200,119,76,33,'@rim') +
      oval(200,119,71,28,'@inner') + layer('cloves',put(at(-23,0,-10,.75),clove)+put(at(17,7,20,.63),clove)) +
      layer('crushed',scatter('garlic',30,56,15,1)) + layer('pestle',
        path('M-23 -10 Q-8 -40 -13 -109Q0 -128 13 -109Q10 -48 23 -10Q24 13 0 15Q-24 13 -23 -10Z','@wood') +
        oval(0,-108,13,6,'@maple') + line('M-12 -93H12M-11 -89H11','#713d2c',2));
    return {svg,ms:2390,frames:[.33],draw(move,t) {
      move('cloves',at(200,120,0,1-t*.5),1-t);
      move('crushed',at(200,124,0,.44+.55*t),clamp(t*2));
      move('pestle',at(200+24*wave(t*4),119-28*wave(t*4)**2,25+12*wave(t*2),.85));
    }};
  }
  function grate() {
    const svg = board + line('M195 63Q187 17 240 22Q267 23 262 66','@steel',14)
      + path('M200 48L264 48L289 154L189 154Z','@steel','#68736f',2)
      + path('M200 48L232 60L219 170L143 157Z','@steel','#8e9d94',1.5)
      + path('M232 60L264 48L289 154L219 170Z','#95a8a9') +
      many(18,i=>{const r=Math.floor(i/3),x=203-r*7+(i%3)*(10+r*2),y=64+r*16+(i%3)*2;
        return oval(x,y,4+r*.5,3,'#56676e') + oval(x,y-2,4+r*.5,2,'#eaf1ee');})
      + many(10,i=>line(`M${239+3*i} ${70-i}l${4*i-16} 85`,'#71878e',1.3))
      + layer('pulp',oval(0,0,56,12,'@tomato')+scatter('tomato',25,55,13,.72)) +
      layer('tomato',tomato);
    return {svg,ms:2580,frames:[.58],draw(move,t) {
      const d = wave(3.75*t)**2;
      move('pulp',at(162,162,0,.2+.84*t));
      move('tomato',at(181-27*d,60+68*d,-33,.87-.32*t));
    }};
  }
  function plate(id) {
    const stew = id === 'shiro' ? '@shiro' : '@tomato';
    const svg = shadow + oval(200,149,137,60,'@china') + oval(200,144,137,59,'#fffbed') +
      oval(200,144,128,53,'#23624e') + oval(200,144,124,50,'#fdf6dd') +
      oval(200,145,118,47,'#a67347') + oval(200,142,118,46,'#d6b58b') +
      many(190,i=>{
        const r=Math.sqrt((i+.25)/190);
        return oval(fmt(200+114*r*Math.cos(i*2.4)),fmt(142+43*r*Math.sin(i*2.4)),i%2+1.5,i%2+.7,'#836240aa');
      }) + layer('stew',oval(0,1,73,31,'#862c12')+oval(0,-2,72,29,stew) +
        line('M-61 -6Q-40 -26 -7 -22M23 20Q45 19 56 10','#ffbb56',3) +
        (id==='misir'?scatter('lentil',48,65,25,.65):'')) +
      layer('ladle',line('M9 -1L139 -54','@steel',13) + line('M84 -32L139 -54','@wood',17) +
        path('M-41 -4Q-33 57 36 9L41 -12Z','@steel') + oval(0,-6,41,15,'@steel') + oval(0,-5,36,11,stew))
      + layer('ribbon',path('M-12 0Q-6 31 -14 48Q0 60 14 48Q5 18 12 0Z',stew)) + steam;
    return {svg,ms:3450,frames:[.42,.92],draw(move,t) {
      const p = ease(part(t,.08,.68)), leave=ease(part(t,.66,.97));
      move('stew',at(200,142,0,.1+.92*p),clamp(p*5));
      move('ladle',at(232+28*leave,86-34*leave,-8-17*p,.83),1-leave);
      move('ribbon',`translate(200 88) scale(${fmt(wave(p))} 1)`,clamp(wave(p)*3));
      fumes(move,t,p);
    }};
  }

  function preheat(degrees) {
    const svg = shadow + path('M115 32H285V195H115Z','@jade','#155143',4) +
      path('M124 83H276V181H124Z','#20312e','#78938b',3) +
      oval(140,55,11,11,'@steel') + oval(260,55,11,11,'@steel') +
      layer('dial', line('M0 0V-9','#21382a',4)) +
      `<text x="200" y="63" fill="#fff7cb" font-size="23" font-weight="560" text-anchor="middle">${degrees}°C</text>` +
      line('M134 82H266','@steel',8) + line('M130 144H270','#d7dcbe',3) +
      layer('glow',path('M129 90H271V177H129Z','#ff5b1539') +
        line('M137 166H264M137 100H264','#ff701f',6) + line('M137 165H264M137 99H264','#ffdd67',2));
    return {svg,ms:3500,frames:[.8],draw(move,t) {
      move('dial',at(140,55,-90+175*ease(part(t,0,.5))));
      move('glow','',ease(part(t,.15,.88)));
    }};
  }
  function blend(color) {
    const svg=shadow + line('M246 66H264Q293 66 270 116L243 125','#8baaa9',11) +
      path('M135 43L263 43L243 157H157Z','#c9f7f5b0','#8ca8ab',3) +
      path('M143 76L255 76L241 153H159Z',color) +
      layer('whirl',oval(0,0,56,10,color) + line('M-38 26Q0 17 38 26M-25 48Q5 55 25 49','#fff5bfbb',4)) +
      line('M149 58L167 133','#fff8d7ae',4) + line('M137 43H263','@jade',16) +
      line('M183 30H217','@jade',10) + path('M154 151H246L258 197H142Z','@jade') +
      oval(200,174,17,17,'@rim') + oval(200,174,13,13,'@jade') + line('M200 162V168','#fffcc4',3);
    return {svg,ms:3500,frames:[.4],draw(move,t){
      const power=wave(t);
      move('whirl',at(200,76,9*power*wave(t*18)));
    }};
  }
  function covered() {
    const svg = pan + layer('lid',oval(200,130,111,47,'@rim') +
      path('M94 128C108 52 292 52 306 128C295 182 105 182 94 128Z','@jade') +
      line('M124 110Q136 90 174 88','#7bba92',5) + oval(200,77,18,7,'#12382c') +
      line('M200 76V65','@bronze',13) + oval(200,62,23,10,'@bronze'));
    return {svg,ms:2640,frames:[.49,.9],draw(move,t){
      const p=ease(part(t,.05,.82));
      move('lid',at(25*(1-p),-45*(1-p),-4*(1-p)));
    }};
  }
  function bread(flip, holes = false) {
    const svg=pan + layer('loaf',oval(0,3,94,35,'#ab6230') +
      oval(0,0,94,35,holes?'#dabb8e':'#ffd28b') +
      layer('surface',many(holes?84:28,i=>{
        const r=Math.sqrt((i+.5)/(holes?84:28));
        return oval(fmt(90*r*Math.cos(i*2.4)),fmt(32*r*Math.sin(i*2.4)),holes?2.5:6,holes?1.3:3,
          holes?'#835432':'#be6a2f');
      }))) + steam;
    return {svg,ms:3480,frames:[.32,.8],draw(move,t){
      const f=flip?ease(part(t,.15,.77)):0;
      move('loaf',`translate(200 ${fmt(132-wave(f)*57)}) scale(1 ${fmt(Math.cos(PI*f))})`);
      move('surface','',flip?clamp(f*2):ease(part(t,.05,.9)));
      fumes(move,t,.5);
    }};
  }

  // Explicit recipe/step pairs. Illustrate a supported technique in longer steps,
  // never guess an action using a keyword from the instruction or a custom recipe.
  const scenes = Object.create(null);
  const teach = (ids, ...actions) => {
    for (const key of ids.split(' ')) {
      const [id, step]=key.split(':');
      (scenes[id] ||= [])[Number(step)-1] = actions;
    }
  };
  const pot = opts => () => vessel(opts);
  const stir = (base,food,options) => pot({base,food,mix:'spoon',...options});
  const mix = (base,food='',options) => stir(base,food,{cold:true,heat:false,...options});
  const simmer = (base,food='',options) => pot({base,food,simmer:true,...options});
  const boil = food => simmer('@liquid',food);
  const soften = (finish='soft',options) =>
    stir('@oil','',{add:'onion',soften:finish,...options});
  const garlicChili = stir('@oil','soft',{add:'garlic berbere',finish:'#cc4919',soften:'soft'});
  const spice = stir('@oil','soft',{add:'garlic ginger'});
  const hot = '#cf5e20', dough = '#ffe4af', mash = '#efc471', gravy='#913617';
  const dice = () => chop('onion'), diceTomato = () => chop('tomato'), diceGarlic = () => chop('garlic');
  const sprinkleSalt = base => pot({base,add:'salt',size:.45,ms:2200,finish:base});

  teach('shiro:1',dice,crush,grate);
  teach('shiro:2',soften('golden',{ms:5400}));
  teach('shiro:3',
    stir('@oil','golden',{add:'garlic',spots:30,ms:2650,size:.82}),
    stir('@oil','golden garlic',{liquid:'@tomato',finish:'@tomato',ms:3300}));
  teach('shiro:4',
    pot({base:'@tomato',liquid:'@liquid',finish:'#e17c48',ms:2700}),
    pot({base:'#e17c48',add:'powder',mix:'whisk',finish:'@shiro',ms:4400}));
  teach('shiro:5',simmer('@shiro','',{mix:'spoon',ms:5450}));
  teach('shiro:6',sprinkleSalt('@shiro'),()=>plate('shiro'));

  teach('eggs-tomato:1 timatim:1 guacamole:2 ful:1',dice,diceTomato);
  teach('eggs-tomato:2',stir('@oil','',{add:'onion chili',soften:'golden chili'}));
  teach('eggs-tomato:3',stir('@oil','golden chili',{add:'tomato',finish:'@tomato'}));
  teach('eggs-tomato:5',stir('@tomato','egg',{finish:'#f2ab40',soften:'egg tomato'}));
  teach('shakshouka:1 chickpea-curry:1 firfir:1',dice,diceGarlic,diceTomato);
  teach('shakshouka:2 mashed-beans:2 gomen:3 pineapple-curry:2',soften());
  teach('shakshouka:3 mashed-beans:3 chickpea-curry:3',garlicChili);
  teach('shakshouka:4 arrabbiata:3',simmer(hot,'',{add:'tomato',finish:'@tomato'}));
  teach('shakshouka:6 chickpea-curry:5 kinche:4 pan-pizza:6 honey-chicken:1 pineapple-curry:1',covered);
  teach('french-toast:1 potato-omelette:3',mix('@yolk','',{mix:'whisk'}));
  teach('french-toast:2',pot({liquid:'@oil',finish:'@oil',ms:2800}));
  teach('pancakes:1 pan-pizza:1 muffins:3',mix('#fff6d5','flour'));
  teach('pancakes:2',mix('#fff6d5','flour',{liquid:'@yolk',finish:dough}));
  teach('pancakes:5',()=>bread(false,true));
  teach('pancakes:6 chechebsa:4 pita:6',()=>bread(true));
  teach('banana-oats:2',pot({food:'oat banana',liquid:'@liquid',finish:'#e7ceae',soften:'oat banana'}));
  teach('banana-oats:3',simmer('#e5cd9d','oat',{mix:'spoon',finish:'#f1d8a2',soften:'oat'}));
  teach('banana-oats:5',stir('#f1d8a2','oat',{add:'peanut',heat:false}));
  teach('mashed-beans:1 meatballs:1',dice,diceGarlic);
  teach('mashed-beans:4',pot({base:gravy,add:'bean'}));
  teach('mashed-beans:5',stir('#a75728','bean'));
  teach('potato-eggs:2 misir:1 bean-soup:1',dice);
  teach('potato-omelette:2',pot({base:'@oil',add:'potato onion'}),covered);
  teach('potato-omelette:4',pot({base:'@oil',liquid:'@yolk',finish:'@yolk',soften:'potato'}));
  teach('quesadilla:1 hummus:3',diceTomato);
  teach('pan-pizza:3',diceTomato,diceGarlic,simmer('#e2331f','tomato garlic',{finish:'@tomato'}));
  teach('chicken-strips:2',mix('#ffe1ad','flour berbere',{cold:'plate'}));
  teach('sweet-fries:1',()=>preheat(220));
  teach('muffins:1 oat-cookies:1',()=>preheat(180));
  teach('ambasha:6',()=>preheat(190));
  teach('crusty-bread:4',()=>preheat(230));
  teach('arrabbiata:1 genfo:2',boil(''));
  teach('arrabbiata:2',stir('@oil','',{add:'garlic chili'}));
  teach('chickpea-curry:2 firfir:2',soften('golden'));
  teach('chickpea-curry:4',simmer('@tomato','potato tomato',{add:'chick'}),covered);
  teach('guacamole:1 hummus:4 pita:5',()=>bread(false));
  teach('guacamole:4',mix('#99bf39','avocado',{add:'tomato onion chili'}));
  teach('hummus:1',()=>blend('#fae4b4'));
  teach('hummus:2',()=>blend('#e8c98b'));

  teach('misir:2',soften('soft',{base:''}));
  teach('misir:3 firfir:3',stir('@oil','soft',{add:'berbere',finish:gravy}));
  teach('misir:4 doro:4',stir(gravy,'',{add:'garlic ginger'}));
  teach('misir:5',simmer(gravy,'',{add:'lentil',mix:'spoon',finish:'@tomato',soften:'lentil'}));
  teach('misir:6',sprinkleSalt('@tomato'),()=>plate('misir'));
  teach('kik:1',boil('pea'));
  teach('kik:2',dice,soften());
  teach('kik:3',stir('@oil','soft',{add:'garlic ginger turmeric',finish:'#efb034'}));
  teach('kik:4',simmer('#efb034','',{add:'pea',finish:mash,soften:'pea'}));
  teach('kik:5',stir(mash,'pea',{add:'chili'}),covered);
  teach('gomen:2',boil('greens'));
  teach('gomen:4',spice);
  teach('gomen:5',pot({base:'@oil',food:'soft',add:'greens'}));
  teach('gomen:6',pot({food:'greens',add:'chili',heat:false}));
  teach('atkilt:2',stir('@oil','onion',{soften:'soft'}));
  teach('atkilt:3',stir('@oil','soft',{add:'garlic ginger turmeric carrot',finish:'#ffc247',soften:'carrot'}));
  teach('atkilt:4',pot({food:'carrot',add:'potato'}),covered);
  teach('atkilt:5',stir('#eaae30','carrot potato',{add:'cabbage'}),covered);
  teach('doro:2',dice,soften('golden',{base:'',finish:'#a65330'}));
  teach('doro:3',stir('#a65330','golden',{add:'berbere',finish:gravy}));
  teach('doro:5 meatballs:5 beef-stew:5',covered);
  teach('doro:6',boil('shell'));
  teach('doro:7',pot({base:gravy,food:'wholeEgg'}));
  teach('tibs:2',pot({food:'beef',soften:'seared'}));
  teach('tibs:4',pot({food:'seared browned',add:'garlic tomatoSlice'}));
  teach('tibs:5',pot({food:'seared browned tomatoSlice',add:'chili',heat:false}));
  teach('firfir:4',simmer(gravy,'',{add:'garlic tomato',finish:'@tomato'}));
  teach('chechebsa:1 injera:1',mix('#e3d1b6','flour',{liquid:'@liquid',finish:'#e3d1b6'}));
  teach('chechebsa:2',pot({base:'@oil',liquid:'#f7e5b8',finish:'#f7e5b8'}));
  teach('chechebsa:6 genfo:6',stir('@oil','',{add:'berbere',finish:gravy}));
  teach('genfo:1',stir('#ecd8ae','flour',{finish:'#e8b45f'}));
  teach('genfo:3',stir('@liquid','',{add:'flour',finish:dough}));
  teach('genfo:4',stir(dough));
  teach('kinche:2',simmer('@liquid','',{add:'wheat'}));
  teach('kinche:3',stir('#d0a562','wheat',{finish:'#dba255',soften:'wheat'}));
  teach('ful:2',stir('@oil','',{add:'garlic',spots:16}));
  teach('ful:3',simmer('@oil','garlic',{add:'bean',finish:'#cb844f',soften:'bean'}));
  teach('ful:5',pot({cold:true,heat:false,base:'#b2673b',food:'bean',add:'tomato onion chili berbere'}));
  teach('fatira:4',stir('@yolk','',{finish:'#ffc654',soften:'egg'}));
  teach('fosolia:2',stir('@oil','slices',{soften:'browned'}));
  teach('fosolia:3',pot({food:'browned',add:'stick garlic'}));
  teach('fosolia:4',pot({food:'stick',add:'gbean tomato'}),covered);
  teach('timatim:2',mix('#ffdf77'));
  teach('timatim:3',mix('#ffdf77','',{add:'tomato onion chili'}));
  teach('keysir:1',boil('wholeBeet'));
  teach('keysir:2',boil('wholePotato'));
  teach('keysir:4',mix('#f1bf4f','onion chili'));
  teach('keysir:5',mix('#d26564','potato beet onion chili'));
  teach('azifa:1',boil('darkLentil'));
  teach('azifa:3',mix('#e6b94b'));
  teach('azifa:4',mix('#e6b94b','',{add:'darkLentil darkLentil onion chili'}));
  teach('spris:2',()=>blend('#a5c939'));
  teach('spris:3',()=>blend('#ffbf20'));
  teach('spris:4',()=>blend('#fc7539'));
  teach('injera:4',pot({base:'@liquid',liquid:'#d8b187',mix:'whisk',finish:'#dfc69c'}));
  teach('injera:5',mix('#d8b187'));
  teach('injera:8',()=>bread(false,true),covered);
  teach('ambasha:1 pita:1',mix('#f0ddbc','',{simmer:true}));
  teach('overnight-oats:1 overnight-oats:3',mix('#f4eddc','oat'));
  teach('smoothie:3',()=>blend('#f3c593'));
  teach('muffins:2',mix(mash,'banana',{mix:'whisk',finish:'#f6d074'}));
  teach('oat-cookies:2',mix(mash,'banana',{add:'oat peanut'}));
  teach('crusty-bread:1',mix(dough,'flour'));
  teach('potato-soup:2',stir('@oil','leek',{soften:'leek'}));
  teach('potato-soup:3',simmer('#e9c777','leek',{add:'garlic potato'}));
  teach('potato-soup:4',stir('#edd59e','potato',{mix:'masher',heat:false,finish:'#f5cf89'}));
  teach('potato-soup:5',stir('#edd59e','',{liquid:'#fff9ed',finish:'#f9e7c5'}));
  teach('salad:2',pot({base:'@oil',add:'bread',soften:'bread'}));
  teach('salad:3',crush,mix('#f4d57d','garlic'));
  teach('meatballs:4',pot({base:'@oil',food:'soft garlic',add:'tomato',finish:'@tomato'}));
  teach('meatballs:6',boil('wheat'));
  teach('beef-stew:1',dice,diceTomato);
  teach('beef-stew:2',pot({base:'@oil',add:'beef',size:1.5,spots:15}));
  teach('beef-stew:3',soften('golden'));
  teach('beef-stew:4',pot({food:'golden',add:'garlic berbere tomato',finish:'@tomato'}));
  teach('beef-stew:6',simmer(gravy,'beef',{add:'potato carrot'}));
  teach('honey-chicken:4',stir('','chicken',{add:'garlic ginger',spots:21}));
  teach('honey-chicken:5',stir('#c78438','chicken',{liquid:'#eaae20',finish:'#a55e21',soften:'glazed'}));
  teach('pineapple-curry:3',stir('@oil','soft',{add:'garlic ginger turmeric chili',finish:'#fbbc2a'}));
  teach('pineapple-curry:4',simmer('#fbbc2a','',{add:'lentil',finish:'#f1af48',soften:'lentil'}));
  teach('pineapple-curry:5',pot({base:'#f1af48',food:'lentil',add:'pineapple'}));
  teach('bean-soup:2',stir('@oil','',{add:'onion carrot',soften:'soft carrot'}));
  teach('bean-soup:3',stir('@oil','soft carrot',{add:'garlic'}));
  teach('bean-soup:4',simmer('#c18748','soft carrot garlic',{add:'bean'}));
  teach('bean-soup:6',simmer('#a8683c','bean carrot',{add:'greens'}));
  teach('milk-tea:1',boil('ginger'));
  teach('milk-tea:2',simmer('@liquid','ginger',{add:'tea',finish:'#843b18'}));
  teach('milk-tea:3',pot({base:'#843b18',liquid:'#fff9eb',finish:'#d39861'}));


  const buttons = {
    pause:['Pause demonstration','ማሳያውን ለአፍታ ያቁሙ','M8 5V19M16 5V19'],
    play:['Resume demonstration','ማሳያውን ይቀጥሉ','M6 4L19 12L6 20Z'],
    replay:['Replay demonstration','ማሳያውን እንደገና ይመልከቱ','M4 11A8 8 0 1 1 6 18M4 4V11H11'],
    next:['Next illustration','ቀጣዩ ስዕል','M6 5L15 12L6 19ZM19 5V19'],
    prev:['Previous illustration','ቀዳሚው ስዕል','M18 5L9 12L18 19ZM5 5V19']
  };
  function label(button,name,am) {
    const [en,local,d] = buttons[name];
    button.title = am ? local : en;
    button.setAttribute('aria-label',button.title);
    if (button.dataset.icon !== name) {
      button.dataset.icon=name;
      button.innerHTML=`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">
        <path d="${d}" stroke-width="${name==='pause'?3.5:2.2}"/></svg>`;
    }
  }
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let current;
  function stop() {
    current?.destroy();
    current = null;
  }
  function show(container, id, step, am) {
    if (current && current.container===container && current.id===id && current.step===step) {
      current.language(am);
      return true;
    }
    stop();
    const makers = scenes[id]?.[step];
    if (!makers) return false;
    const parts = makers.map(create => create());
    const length = parts.reduce((sum,p)=>sum+p.ms,0);
    let offset = 0;
    const stills = parts.flatMap(p => {
      const poses = p.frames.map(t=>offset+p.ms*t);
      offset += p.ms;
      return poses;
    });
    container.classList.add('guided');
    container.innerHTML=`<svg class="guideScene" viewBox="0 0 400 225" focusable="false"
      aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
      ${definitions}<g class="guideStage"></g></svg>
      <button class="ib guidePlay" type="button"></button>
      <button class="ib guideReplay" type="button"></button>`;
    const stage=container.querySelector('.guideStage');
    const play=container.querySelector('.guidePlay'), replay=container.querySelector('.guideReplay');
    let active, layers, elapsed=0, start=0, raf=0, still=0;
    function move(name,tr,amount) {
      const el=layers[name];
      if (tr) el.setAttribute('transform',tr);
      if (amount!==undefined) el.setAttribute('opacity',fmt(amount));
    }
    function render(time) {
      let i=0;
      while(i+1<parts.length && time>=parts[i].ms) time-=parts[i++].ms;
      const part=parts[i];
      if (active!==part) {
        stage.innerHTML=part.svg;
        layers=Object.create(null);
        stage.querySelectorAll('[data-part]').forEach(el=>layers[el.dataset.part]=el);
        active=part;
      }
      part.draw(move,clamp(time/part.ms));
    }
    function sync(state) {
      container.dataset.state=state;
      const reduced=state==='still';
      label(play,reduced?'prev':state==='playing'?'pause':'play',am);
      label(replay,reduced?'next':'replay',am);
      play.hidden=state==='ended'||(reduced&&stills.length===1);
      replay.hidden=reduced&&stills.length===1;
      play.disabled=reduced&&still===0;
      replay.disabled=reduced&&still===stills.length-1;
    }
    function tick(now) {
      if (container.dataset.state!=='playing') return;
      elapsed=Math.min(length,Math.max(0,now-start));
      render(elapsed);
      if (elapsed<length) raf=requestAnimationFrame(tick);
      else {
        const focused=document.activeElement===play && play.matches(':focus-visible');
        sync('ended');
        if (focused) replay.focus({preventScroll:true});
      }
    }
    function resume() {
      cancelAnimationFrame(raf);
      sync('playing');
      start=performance.now()-elapsed;
      render(elapsed);
      raf=requestAnimationFrame(tick);
    }
    function pause() {
      cancelAnimationFrame(raf);
      sync('paused');
    }
    function frame(index) {
      const focus = document.activeElement;
      const keyboard = (focus===play || focus===replay) && focus.matches(':focus-visible');
      still=Math.max(0,Math.min(index,stills.length-1));
      elapsed=stills[still];
      render(elapsed);
      sync('still');
      if (keyboard && focus.disabled && stills.length>1)
        (still===0 ? replay : play).focus({preventScroll:true});
    }
    function preference() {
      cancelAnimationFrame(raf);
      if (media.matches) frame(0);
      else {
        elapsed=0;
        resume();
      }
    }
    function hidden() {
      if (document.hidden && container.dataset.state==='playing') pause();
    }
    play.onclick=()=>{
      if (media.matches) frame(still-1);
      else if (container.dataset.state==='playing') pause();
      else resume();
    };
    replay.onclick=()=>{
      if (media.matches) frame(still+1);
      else {
        elapsed=0;
        resume();
      }
    };
    current={
      id,step,container,
      language(value) {
        am=value;
        sync(container.dataset.state);
      },
      destroy() {
        cancelAnimationFrame(raf);
        media.removeEventListener('change',preference);
        document.removeEventListener('visibilitychange',hidden);
        container.classList.remove('guided');
        delete container.dataset.state;
        container.replaceChildren();
      }
    };
    media.addEventListener('change',preference);
    document.addEventListener('visibilitychange',hidden);
    preference();
    return true;
  }
  window.StepGuide={show,stop};
})();
