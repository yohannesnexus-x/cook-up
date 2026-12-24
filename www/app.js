{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ic=n=>`<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const by=Object.create(null),key='cookup1';R.forEach(r=>by[r.id]=r);
const dk=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),today=()=>dk(new Date),plus=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
let S={have:'egg bread onion garlic tomato chili potato oil berbere milk sugar oats banana peanut flour injera shiro lentil'.split(' '),ate:[]};
let first=true;
try{const o=JSON.parse(localStorage.getItem(key));if(o)first=false;if(o&&Array.isArray(o.have)&&Array.isArray(o.ate))S=o}catch(e){}
S={day:today(),plan:{},shop:[],fast:true,theme:'auto',ppl:'',mine:[],ings:[],fav:[],goal:'',...S};
if(!Array.isArray(S.fav))S.fav=[];
// The person's own recipes and ingredients join the built-in ones. Text is cleaned here because it can come from a pasted backup.
const clean=(t,n)=>String(t??'').replace(/[<>&"`]/g,'').replace(/'/g,'’').trim().slice(0,n),pos0=(v,m)=>Math.min(m,Math.max(0,+v||0)),okId=x=>/^my-[a-z0-9]{4,20}$/.test(x);
const G0=GROUPS.map(g=>g[1]),COL=['#a8401a','#2f6b34','#7d1f45','#94652a','#b3271a','#5a3524'];
function join(){for(let i=R.length;i--;)if(R[i].my){delete by[R[i].id];R.splice(i,1)}
 for(const k in ING)if(okId(k))delete ING[k];GROUPS.forEach((g,i)=>g[1]=G0[i]);
 S.ings=S.ings.filter(x=>x&&okId(x.id)&&clean(x.n,30));
 for(const x of S.ings){ING[x.id]=[clean(x.n,30),clean(x.am,30),pos0(x.k,900),pos0(x.p,100),x.a?1:0,x.k===''||x.k==null];MACRO[x.id]=[pos0(x.c,100),pos0(x.f,100)];GROUPS[GROUPS[x.g]?x.g:0][1]+=' '+x.id}
 S.mine=S.mine.filter(m=>m&&okId(m.id)&&clean(m.n,50)&&Array.isArray(m.i)&&Array.isArray(m.p)&&m.i.some(x=>ING[x?.[0]])&&m.p.length);
 S.mine.forEach((m,j)=>{const o={my:1,id:m.id,n:clean(m.n,50),am:clean(m.am,30),d:clean(m.d,120),c:COL[j%COL.length],t:Math.round(pos0(m.t,999))||1,s:Math.round(pos0(m.s,30))||1,b:m.b?1:0,x:m.x?1:0,i:m.i.filter(x=>ING[x?.[0]]).map(x=>[x[0],pos0(x[1],1e5),pos0(x[2],1e5),clean(x[3],10)]),p:m.p.map(x=>[clean(x?.[0],600),Math.round(pos0(x?.[1],600))]).filter(x=>x[0])};R.unshift(o);by[o.id]=o})
 S.shop=S.shop.filter(x=>x&&(!x.i||ING[x.i]))}
join();
const look=()=>{const h=document.documentElement;S.theme=='light'||S.theme=='dark'?h.dataset.app=S.theme:delete h.dataset.app};look();
const save=()=>{try{localStorage.setItem(key,JSON.stringify(S))}catch(e){}};
const fresh=()=>{if(S.day!==today()){S.day=today();S.ate=[]}};
const photo=id=>{try{const p=localStorage.getItem('cookup-p-'+id);return/^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(p)?p:null}catch(e){return null}};
const pic=r=>{const p=photo(r.id);return p||r.pic?`<img class="ph" loading="lazy" src="${p||'img/'+r.pic+'.jpg'}" alt="">`:`<div class="ph tile" style="--c:${r.c}" lang="am">${r.am||r.n}</div>`};

// Ethiopian dates and the Orthodox fasting rules
const jd=d=>Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)+2440588;
const EM='መስከረም ጥቅምት ኅዳር ታኅሣሥ ጥር የካቲት መጋቢት ሚያዝያ ግንቦት ሰኔ ሐምሌ ነሐሴ ጳጉሜን'.split(' ');
const eth=d=>{const j=jd(d)-1723856,q=j%1461,n=q%365+365*Math.floor(q/1460);return{y:4*Math.floor(j/1461)+Math.floor(q/365)-Math.floor(q/1460),m:Math.floor(n/30)+1,d:n%30+1}};
const fasika=y=>{const a=y%4,b=y%7,c=y%19,e=(19*c+15)%30,f=(2*a+4*b-e+34)%7,m=Math.floor((e+f+114)/31),q=(e+f+114)%31+1;return jd(new Date(y,m-1,q+13))};
function info(d){const j=jd(d),e=fasika(d.getFullYear()),t=eth(d),g=t.y%4==0?28:29,w=d.getDay(),p=t.m*100+t.d;
 const h=p==101?'Enkutatash, New Year':p==117?'Meskel':p==400+g?'Genna, Christmas':p==511?'Timkat, Epiphany':p==623?'Victory of Adwa':j==e-2?'Siklet, Good Friday':j==e?'Fasika, Easter':'';
 let f='';
 if(j>=e-55&&j<e)f='Abiy Tsom, the Great Fast';else if(j>=e-69&&j<=e-67)f='Fast of Nineveh';else if(j>=e+50&&t.m>=9&&p<=1104)f='Fast of the Apostles';else if(t.m==12&&t.d<=15)f='Filseta';else if(p>=315&&p<400+g)f='Nativity fast';else if(p==510)f='Eve of Timkat';
 else if((w==3||w==5)&&!(j>=e&&j<e+50)&&p!=400+g&&p!=511)f=w==3?'Wednesday fast':'Friday fast';
 return{h,f:S.fast?f:'',t}}

const alts=x=>x.split('|'),got=x=>alts(x).find(y=>S.have.includes(y)),name=x=>ING[got(x)||alts(x)[0]];
const nut=x=>ING[alts(x)[0]],fast=r=>!r.i.some(x=>nut(x[0])[4]),per=(r,k)=>Math.round(r.i.reduce((a,x)=>a+(x[4]??x[1])*nut(x[0])[k]/100,0)/r.s),kcal=r=>Math.round(per(r,2)/10)*10;
// carbs and fat per serving
const mac=(r,k)=>Math.round(r.i.reduce((a,x)=>a+(x[4]??x[1])*(MACRO[alts(x[0])[0]]||[0,0])[k]/100,0)/r.s);
const miss=r=>r.i.map(x=>x[0]).filter(x=>!got(x)),time=r=>r.t+' min'+(r.w?' + wait':'');
const find=(r,q)=>!q||[r.n,r.am||'',r.d,...r.i.flatMap(x=>alts(x[0]).flatMap(y=>[ING[y][0],ING[y][1]]))].join(' ').toLowerCase().includes(q);
const F=[['All',()=>1],['Breakfast',r=>r.b],['Ethiopian',r=>r.e],['Fasting ጾም',fast],['15 min or less',r=>r.t<=15&&!r.w],['Modern',r=>!r.e],['High protein',r=>per(r,3)>=20],['Sides and snacks',r=>r.x],['Mine',r=>r.my],['Fast food',r=>FASTFOOD.includes(r.id)],['Favorites',r=>S.fav.includes(r.id)],['Ready now',r=>!miss(r).length]];
const ORDER=[0,11,1,2,3,9,4,5,6,7,10,8];
let f=0,cur=null,serv=1,step=0,end=0,left=0,tick=0,lastPlan='week',pos={},view='',week=0,cm=0,sel=null,slot=null;
const rank=l=>l.map(r=>[r,miss(r)]).sort((a,b)=>a[1].length-b[1].length);
const meta=r=>`<p class="meta"><span>${ic('clock')}${time(r)}</span><span>${ic('flame')}${kcal(r)} kcal</span>${fast(r)?`<span aria-label="Fasting">${ic('leaf')}ጾም</span>`:''}</p>`;
const label=m=>!m.length?'<b>Ready to cook</b>':m.length<3?`<b class="no">Need ${m.map(x=>name(x)[0].toLowerCase()).join(', ')}</b>`:`<b class="no">Need ${m.length} things</b>`;

const favBtn=r=>`<button class="ib fav" data-fav="${r.id}" aria-pressed="${S.fav.includes(r.id)}" aria-label="Favorite ${r.n}">${ic('heart')}</button>`;
const ring=(size,w,parts)=>{const R0=(size-w)/2,C=2*Math.PI*R0;let at=0;return `<svg class="ring" width="${size}" height="${size}" aria-hidden="true"><circle cx="${size/2}" cy="${size/2}" r="${R0}" stroke="var(--line)" stroke-width="${w}"/>${parts.map(([p,c])=>{const x=p>0?`<circle cx="${size/2}" cy="${size/2}" r="${R0}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${C*Math.min(1,p)} ${C}" stroke-dashoffset="${-C*at}"/>`:'';at+=p;return x}).join('')}</svg>`};
const MC=['light-dark(#1c5a34,#7fc793)','#e0a500','light-dark(#c8432b,#ff9a83)'];
function eaten(){fresh();const k=S.ate.reduce((a,x)=>a+(+x.k||0),0),m=[0,0,0];for(const x of S.ate){const r=by[x.id];if(r){m[0]+=per(r,3);m[1]+=mac(r,0);m[2]+=mac(r,1)}}
 const e=[m[0]*4,m[1]*4,m[2]*9],t=e[0]+e[1]+e[2]||1,g=+S.goal||0;return{k,m,g,parts:g?[[k/g,'var(--act)']]:k?e.map((x,i)=>[x/t,MC[i]]):[]}}
const kc=n=>n.toLocaleString('en-US');

function home(){const q=$('q').value.trim().toLowerCase(),n=info(new Date).f,l=rank(R.filter(r=>q?find(r,q):F[f][1](r))),all=!f&&!q,o=eaten();
 if(all&&n)l.sort((a,b)=>a[1].length-b[1].length||fast(b[0])-fast(a[0]));
 $('q').placeholder=`Search ${R.length} meals or an ingredient`;
 $('fastnote').hidden=!n||f==3||!!q;$('fastnote').innerHTML=`<span>${n} today</span><span>Fasting meals ${ic('chevron-right')}</span>`;
 $('none').textContent=q?'No meal matches that search. Try an ingredient, such as tomato.':f==8?'You have no recipes of your own yet. Tap + at the top to add one.':f==10?'No favorites yet. Tap the heart on a meal to keep it here.':'Nothing here yet. Add more to your kitchen.';$('none').hidden=!!l.length;
 $('hero').hidden=!l.length||!!q;$('eat').hidden=$('browse').hidden=!all;
 if(l.length){const [h,m]=l[0];$('hero').dataset.r=h.id;$('hero').innerHTML=`${pic(h)}<div><span><p>${m.length?'Closest match':'You can cook this now'}</p><h2>${h.n}</h2>${meta(h)}</span><b>Cook</b></div>`}
 $('eat').innerHTML=`${ring(46,7,o.parts)}<span><b>${kc(o.k)} kcal</b><small>${o.g?`of ${kc(o.g)} today`:'eaten today'}</small></span>${ic('chevron-right')}`;
 $('filters').innerHTML=ORDER.map(i=>`<button data-f="${i}" aria-pressed="${i==f&&!q}">${F[i][0]}</button>`).join('');
 $('cats').innerHTML=[[1,'pancakes'],[2,'shiro'],[3,'chickpea-curry'],[9,'pan-pizza']].map(([i,x])=>`<button data-f="${i}">${pic(by[x])}<span>${F[i][0]}</span></button>`).join('');
 const g=l.slice(q?0:1);$('gt').textContent=q?`${g.length} found`:all?'All meals':F[f][0];$('gt').parentNode.hidden=!g.length;
 $('grid').innerHTML=g.map(([r,m])=>`<div class="card"><button data-r="${r.id}">${pic(r)}<div class="tx"><h3>${r.n}</h3>${meta(r)}<p>${label(m)}</p></div></button>${favBtn(r)}</div>`).join('')}

function todayv(){const o=eaten();$('dial').innerHTML=ring(232,20,o.parts)+`<div><b>${kc(o.k)}</b><span class="dim">${o.g?`of ${kc(o.g)} kcal`:'kcal'}</span></div>`;
 $('mac').innerHTML=['Protein','Carbs','Fat'].map((n,i)=>`<div style="--c:${MC[i]}"><span class="dim small">${n}</span><b>${o.m[i]} g</b></div>`).join('');
 $('dlist').innerHTML=S.ate.map((x,i)=>{const r=by[x.id],t=r?`${pic(r)}<span><b>${r.n}</b><small>${kc(+x.k)} kcal</small></span>`:`<span></span><span><b>Meal</b><small>${kc(+x.k)} kcal</small></span>`;return `<div class="slot">${r?`<button class="li" data-r="${r.id}">${t}</button>`:`<div class="li">${t}</div>`}<button class="rm" data-del="${i}" aria-label="Remove">${ic('x')}</button></div>`}).join('')||'<p class="dim">Nothing yet. Open a meal and tap "I ate this".</p>'}

function kitchen(){const ok=R.filter(r=>!miss(r).length),q=$('kq').value.trim().toLowerCase();
 $('ready').innerHTML=`<div><b>${ok.length} ${ok.length==1?'meal':'meals'}</b>${ok.length?'ready with what you have':'Add a few more foods to unlock a meal.'}</div><div>${ok.slice(0,3).map(pic).join('')}</div>`;
 $('strip').innerHTML=ok.map(r=>`<button data-r="${r.id}" aria-label="${r.n}">${pic(r)}</button>`).join('');
 $('groups').innerHTML=GROUPS.map(([n,l])=>{const x=l.split(' ').filter(x=>!q||(ING[x][0]+' '+ING[x][1]).toLowerCase().includes(q));return x.length?`<h2>${n}</h2><div class="chips">${x.map(x=>{const on=S.have.includes(x);return `<button data-i="${x}" aria-pressed="${on}"><span>${ING[x][0]}<small lang="am">${ING[x][1]}</small></span>${on?ic('check'):''}</button>`}).join('')}</div>`:''}).join('')||'<p class="dim" style="padding:16px 0">Not in the list yet. Tap + at the top to add it.</p>'}

const num=q=>{const w=Math.floor(q+.01),p=q-w,g=p<.13?'':p<.29?'¼':p<.42?'⅓':p<.6?'½':p<.71?'⅔':p<.88?'¾':'up';return q>=20?Math.round(q):g=='up'?w+1:(w||(g?'':'¼'))+g};
function recipe(){const r=cur,m=miss(r);
 $('rpic').innerHTML=pic(r);$('plabel').textContent=photo(r.id)?'Change photo':'Add photo';$('rname').textContent=r.n;$('rtext').textContent=(r.am?r.am+'. ':'')+r.d;
 $('facts').innerHTML=[[r.t,'minutes'],[kcal(r),'kcal'],[fast(r)?'Yes ጾም':'No','fasting'],[per(r,3)+' g','protein'],[mac(r,0)+' g','carbs'],[mac(r,1)+' g','fat']].map(x=>`<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')+(r.w?`<p>Plus ${r.w}</p>`:'');
 $('redit').hidden=$('rdel').hidden=!r.my;$('rfav').setAttribute('aria-pressed',S.fav.includes(r.id));$('rdel').className='ib';$('rdel').innerHTML=ic('trash-2');const uk=r.i.map(x=>nut(x[0])).filter(x=>x[5]).map(x=>x[0]);$('unk').textContent=uk.length?`Not counted, because the calories are unknown: ${uk.join(', ')}. `:'';
 $('serv').textContent=`Serves ${serv}`;
 $('ings').innerHTML=r.i.map(([x,,q,u])=>{const a=alts(x),n=name(x)[0],o=a.filter(y=>ING[y][0]!=n).map(y=>ING[y][0].toLowerCase());return `<li><span>${n} <small>${num(q*serv/r.s)} ${u}${o.length?`<br>or ${o.join(', ')}`:''}</small></span>${got(x)?`<i>${ic('check')} Have it</i>`:`<button data-got="${a[0]}">I have this</button>`}</li>`}).join('');
 $('toshop').hidden=!m.length;$('toshop').innerHTML=`${ic('shopping-cart')} Add ${m.length} missing to shopping list`;
 $('steps').innerHTML=r.p.map(x=>`<li>${x[0]}${x[1]&&!r.my?` <b>${x[1]} min</b>`:''}</li>`).join('')}

function toShop(rs){let n=0;for(const [r,k] of rs)for(const [x,g] of r.i){if(got(x))continue;const id=alts(x)[0],o=S.shop.find(y=>y.i==id&&!y.done),w=Math.round(g*k);if(o){if(!o.f.includes(r.n)){o.g+=w;o.f.push(r.n)}}else{S.shop.push({i:id,g:w,f:[r.n],done:false,p:''});n++}}save();return n}
const amt=s=>!s.g?'':s.i=='egg'?`${Math.ceil(s.g/50)} eggs`:s.g>=1000?`about ${(s.g/1000).toFixed(1)} kg`:s.g<15?'a little':`about ${Math.ceil(s.g/10)*10} g`;
const birr=n=>n.toLocaleString('en-US',{maximumFractionDigits:2})+' Birr';
function totals(){const t=d=>S.shop.filter(x=>x.done==d).reduce((a,x)=>a+(+x.p||0),0);$('spent').textContent=birr(t(true));$('left').textContent=birr(t(false))}
const badge=()=>{const n=S.shop.filter(x=>!x.done).length;for(const b of document.querySelectorAll('.tabs [data-go=shopping]'))b.innerHTML='Shopping'+(n?`<i>${n}</i>`:'')};
function shopping(){totals();badge();const G=[...GROUPS.map(([n,l])=>[n,x=>x.i&&l.split(' ').includes(x.i)]),['Other',x=>!x.i]];
 $('slist').innerHTML=G.map(([n,t])=>{const l=S.shop.map((x,i)=>[x,i]).filter(x=>t(x[0]));return l.length?`<h2>${n}</h2>`+l.map(([x,i])=>`<div class="it ${x.done?'ok':''}"><input type="checkbox" id="s${i}" data-s="${i}" ${x.done?'checked':''}><label for="s${i}">${x.i?ING[x.i][0]+` <span lang="am">${ING[x.i][1]}</span>`:esc(x.n)}${x.i?`<small>${[amt(x),x.f.length>2?`for ${x.f.length} meals`:'for '+esc(x.f.join(', '))].filter(Boolean).join(', ')}</small>`:''}</label><input type="number" min="0" step="any" inputmode="decimal" id="p${i}" data-p="${i}" value="${esc(x.p)}" placeholder="Birr" aria-label="Price in Birr"></div>`).join(''):''}).join('')||'<p style="padding:24px 0">Your list is empty. Open a meal and add what is missing, or plan your week and tap "Shop for it".</p>'}

const D=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],fmt=(d,o)=>d.toLocaleDateString('en-GB',o);
const monday=()=>{const n=new Date;return plus(n,-((n.getDay()+6)%7)+week*7)};
const slots=k=>`<div class="slots ${S.plan[k]?.b||S.plan[k]?.d?'':'none'}">${[['b','breakfast'],['d','dinner']].map(([s,n])=>{const r=by[S.plan[k]?.[s]];return `<div class="slot">${r?`<button class="li" data-r="${r.id}">${pic(r)}<span><b>${r.n}</b><small>${n[0].toUpperCase()+n.slice(1)}, ${kcal(r)} kcal</small></span></button><button class="rm" data-rm="${k} ${s}" aria-label="Remove ${n}">${ic('x')}</button>`:`<button class="add" data-add="${k} ${s}">${ic('plus')} ${n[0].toUpperCase()+n.slice(1)}</button>`}</div>`}).join('')}</div>`;
const daycal=k=>['b','d'].reduce((a,s)=>a+(by[S.plan[k]?.[s]]?kcal(by[S.plan[k][s]]):0),0);
const days=()=>[...Array(7)].map((_,i)=>plus(monday(),i));
function weekv(){const l=days(),c=l.reduce((a,d)=>a+Object.keys(S.plan[dk(d)]||{}).length,0);
 $('wname').textContent=`${fmt(l[0],{day:'numeric',month:'short'})} to ${fmt(l[6],{day:'numeric',month:'short'})}`;
 $('wsum').textContent=c?`${c} ${c==1?'meal':'meals'} planned.`:'Nothing planned yet.';
 $('days').innerHTML=l.filter(d=>week||dk(d)==today()||d>new Date||Object.keys(S.plan[dk(d)]||{}).length).map(d=>{const k=dk(d),n=info(d),e=daycal(k);return `<section class="day ${k==today()?'now':''}"><header><h2>${D[d.getDay()]} ${d.getDate()}</h2><span class="${n.f?'fd':''}">${n.h||n.f||''}${e?`${n.h||n.f?', ':''}${e} kcal`:''}</span></header>${slots(k)}</section>`}).join('')}
function fill(){const used=[],l=days().filter(d=>week||dk(d)==today()||d>new Date);
 for(const d of days())used.push(...Object.values(S.plan[dk(d)]||{}));
 for(const d of l)for(const s of['b','d']){const k=dk(d),n=info(d);if(S.plan[k]?.[s])continue;
  const ok=r=>(s=='b'?r.b&&(!r.x):!r.b&&!r.x)&&(!n.f||fast(r)),c=rank(R.filter(ok)).map(([r,m])=>[r,m.length+used.filter(u=>u==r.id).length*3+Math.random()*.9]).sort((a,b)=>a[1]-b[1]);
  if(c.length){(S.plan[k]??={})[s]=c[0][0].id;used.push(c[0][0].id)}}
 save();weekv()}

function calendar(){const n=new Date,a=new Date(n.getFullYear(),n.getMonth()+cm,1),len=new Date(a.getFullYear(),a.getMonth()+1,0).getDate(),z=plus(a,len-1),s=eth(a),e=eth(z);
 $('cname').textContent=fmt(a,{month:'long',year:'numeric'});
 $('cet').textContent=`${EM[s.m-1]}${s.y!=e.y?' '+s.y:''} – ${EM[e.m-1]} ${e.y}`;
 $('cal').innerHTML='Mon Tue Wed Thu Fri Sat Sun'.split(' ').map(x=>`<span>${x}</span>`).join('')+'<i></i>'.repeat((a.getDay()+6)%7)+[...Array(len)].map((_,i)=>{const d=plus(a,i),k=dk(d),o=info(d);return `<button data-c="${k}" class="${o.h?'ho':o.f?'fa':''} ${k==today()?'now':''} ${Object.keys(S.plan[k]||{}).length?'m':''}" aria-pressed="${k==sel}" aria-label="${fmt(d,{day:'numeric',month:'long'})}${o.h||o.f?', '+(o.h||o.f):''}">${i+1}<small>${o.t.d}</small></button>`}).join('');
 if(sel){const [y,m,q]=sel.split('-').map(Number),d=new Date(y,m-1,q),o=info(d);$('cday').innerHTML=`<h2>${D[d.getDay()]}, ${fmt(d,{day:'numeric',month:'long'})}</h2><p class="dim"><span lang="am">${EM[o.t.m-1]} ${o.t.d}, ${o.t.y}</span></p>${o.h||o.f?`<p class="link">${[o.h,o.f].filter(Boolean).join('. ')}</p>`:''}${slots(sel)}`}}

function pick(){const q=$('pq').value.trim().toLowerCase(),[k,s]=slot,[y,m,d]=k.split('-').map(Number),n=info(new Date(y,m-1,d)).f;
 $('ptitle').textContent=`Choose a ${s=='b'?'breakfast':'dinner'}${n?' for a fasting day':''}`;
 $('plist').innerHTML=rank(R.filter(r=>find(r,q)&&(q||((s=='b'?r.b:!r.b)&&(!n||fast(r)))))).map(([r,m])=>`<button class="li" data-pk="${r.id}">${pic(r)}<span><b>${r.n}</b><small>${time(r)}, ${kcal(r)} kcal, ${m.length?`need ${m.length}`:'ready'}</small></span></button>`).join('')||'<p>No meal matches.</p>'}

const V={home,today:todayv,week:weekv,calendar,shopping,kitchen,new:form,options};
const draw=()=>V[view]?V[view]():recipe();
function route(){const h=location.hash.slice(1),r=by[h],v=r?'recipe':V[h]?h:'home';if(view)pos[view]=scrollY;if(v!='new'){open=false;if(!r)edit=''}const same=view==v;view=v;
 for(const x of[...Object.keys(V),'recipe'])$(x).hidden=x!=v;
 const pl=['week','calendar','shopping'].includes(v);if(pl){lastPlan=v;badge()}const tab=pl?'plan':v=='today'?'home':v;
 for(const b of document.querySelectorAll('#nav button,.tabs button'))b.dataset.go==tab||b.dataset.go==v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');
 if(r){if(cur!=r){cur=r;serv=Math.round(pos0(S.ppl,12))||r.s}$('ate').innerHTML=ic('check')+' I ate this'}
 draw();scrollTo(0,r?0:same?0:pos[v]||0)}
let last='home';const go=h=>{if(view!='recipe'&&view!='new'&&view!='today')last=view;pos[view]=scrollY;location.hash=h};
// Cooking, one step at a time. end = when the running timer stops, left = what remains while it is paused
let wake=null,snd=null;
const total=()=>cur.p[step][1]*6e4,remain=()=>end?Math.max(0,end-Date.now()):left;
function show(){const p=cur.p[step];clearInterval(tick);end=0;left=total();
 $('cpic').innerHTML=pic(cur);$('cnum').textContent=`Step ${step+1} of ${cur.p.length}`;$('ctext').textContent=p[0];
 $('cbar').innerHTML=cur.p.map((_,i)=>`<i class="${i<=step?'on':''}"></i>`).join('');$('prev').disabled=!step;$('next').disabled=step==cur.p.length-1;clock()}
function clock(){const t=total(),l=Math.ceil(remain()/1000),done=t&&!l;$('clock').hidden=!t;$('again').hidden=!t||(!end&&left==t);
 if(t)$('clock').innerHTML=ring(190,14,[[l*1000/t,'var(--sun)']])+`<div><b>${Math.floor(l/60)}:${String(l%60).padStart(2,'0')}</b><span class="dim">${done?'Time is up':`of ${cur.p[step][1]} min`}</span></div>`;
 $('mid').innerHTML=!t||done?(step==cur.p.length-1?'Finish':'Next step'):end?ic('pause')+' Pause':ic('play')+(left<t?' Continue':` Start ${cur.p[step][1]} min`)}
function ringUp(){try{navigator.vibrate?.([300,150,300])}catch(e){}try{for(const i of[0,.35,.7]){const o=snd.createOscillator(),g=snd.createGain();o.frequency.value=880;g.gain.value=.2;o.connect(g).connect(snd.destination);o.start(snd.currentTime+i);o.stop(snd.currentTime+i+.2)}}catch(e){}}
function beat(){if(end&&Date.now()>=end){end=0;left=0;clearInterval(tick);ringUp()}clock()}
const awake=async()=>{try{wake=await navigator.wakeLock?.request('screen')}catch(e){}};

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.go=='plan')d.go2=lastPlan;const to=d.go2||d.go;
 if(d.fgo){f=+d.fgo;$('q').value='';home();scrollTo(0,0)}
 else if(d.fav){S.fav=S.fav.includes(d.fav)?S.fav.filter(x=>x!=d.fav):[...S.fav,d.fav];save();b.setAttribute('aria-pressed',S.fav.includes(d.fav));if(f==10&&view=='home')home()}
 else if(d.go){if(!['today','new'].includes(to))pos[to]=0;if(d.go=='new'){edit='';open=false}if(to=='kitchen')$('kq').value='';go(to);if(view==to)scrollTo(0,0)}
 else if(d.r)go(d.r);
 else if(d.f){const c=b.closest('#cats'),x=$('filters').scrollLeft;f=+d.f;$('q').value='';home();$('filters').scrollLeft=x;if(c){scrollTo(0,0);$('filters').querySelector('[aria-pressed=true]').scrollIntoView({inline:'center',block:'nearest'})}}
 else if(d.i){S.have=S.have.includes(d.i)?S.have.filter(x=>x!=d.i):[...S.have,d.i];save();kitchen();document.querySelector(`[data-i=${d.i}]`).focus({preventScroll:true})}
 else if(d.got){S.have.push(d.got);save();recipe()}
 else if(d.del){S.ate.splice(+d.del,1);save();draw()}
 else if(d.c){sel=d.c;calendar()}
 else if(d.rm){const [k,s]=d.rm.split(' ');delete S.plan[k][s];save();draw()}
 else if(d.add){slot=d.add.split(' ');$('pq').value='';pick();$('pick').showModal()}
 else if(d.pk){const [k,s]=slot;(S.plan[k]??={})[s]=d.pk;save();$('pick').close();draw()}});
$('q').oninput=home;$('kq').oninput=kitchen;$('tback').onclick=()=>go('home');
$('rfav').onclick=()=>{S.fav=S.fav.includes(cur.id)?S.fav.filter(x=>x!=cur.id):[...S.fav,cur.id];save();recipe()};
$('hgo').onclick=()=>{save();$('hello').close();go('kitchen')};$('hello').addEventListener('close',save);$('pq').oninput=pick;$('pclose').onclick=()=>$('pick').close();
$('fastnote').onclick=()=>{f=3;home()};
$('back').onclick=()=>go(last);
$('clear').onclick=()=>{S.have=[];save();kitchen()};
$('less').onclick=()=>{serv=Math.max(1,serv-1);recipe()};$('more').onclick=()=>{serv=Math.min(12,serv+1);recipe()};
$('toshop').onclick=()=>{toShop([[cur,serv/cur.s]]);$('toshop').textContent='Added to your shopping list'};
$('toplan').onclick=()=>{const s=cur.b?'b':'d',n=new Date;for(let i=0;i<60;i++){const k=dk(plus(n,i));if(!S.plan[k]?.[s]){(S.plan[k]??={})[s]=cur.id;save();$('toplan').textContent=`Added for ${i?D[plus(n,i).getDay()]+' '+plus(n,i).getDate():'today'}`;setTimeout(()=>$('toplan').innerHTML=ic('calendar-range')+' Add to my week',2500);return}}};
$('ate').onclick=()=>{fresh();S.ate.push({id:cur.id,k:kcal(cur)});save();$('ate').textContent=`Added ${kcal(cur)} kcal`};
const shrink=async x=>{const b=await createImageBitmap(x),k=Math.min(1,900/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.75)};
$('pfile').onchange=async e=>{const x=e.target.files[0];e.target.value='';if(!x)return;try{localStorage.setItem('cookup-p-'+cur.id,await shrink(x));recipe()}catch(_){$('plabel').textContent='Could not save that photo'}};
$('wprev').onclick=()=>{week--;weekv()};$('wnext').onclick=()=>{week++;weekv()};$('fill').onclick=fill;
$('wclear').onclick=()=>{for(const d of days())delete S.plan[dk(d)];save();weekv()};
$('wshop').onclick=()=>{toShop(days().flatMap(d=>Object.values(S.plan[dk(d)]||{})).map(x=>[by[x],1]).filter(x=>x[0]));go('shopping')};
$('cprev').onclick=()=>{cm--;calendar()};$('cnext').onclick=()=>{cm++;calendar()};$('fastset').onchange=e=>{S.fast=e.target.checked;save()};
$('addf').onsubmit=e=>{e.preventDefault();const v=$('addi').value.trim();if(!v)return;const i=Object.keys(ING).find(x=>ING[x][0].toLowerCase()==v.toLowerCase()||ING[x][1]==v);S.shop.push(i?{i,g:0,f:['your list'],done:false,p:''}:{n:v,done:false,p:''});$('addi').value='';save();shopping()};
$('slist').addEventListener('change',e=>{const i=e.target.dataset.s;if(i===undefined)return;const x=S.shop[i];x.done=e.target.checked;if(x.i)S.have=x.done?[...new Set([...S.have,x.i])]:S.have.filter(y=>y!=x.i);save();shopping()});
$('slist').addEventListener('input',e=>{const i=e.target.dataset.p;if(i===undefined)return;S.shop[i].p=e.target.value;save();totals()});
$('sdone').onclick=()=>{S.shop=S.shop.filter(x=>!x.done);save();shopping()};
$('scopy').onclick=()=>navigator.clipboard.writeText(S.shop.filter(x=>!x.done).map(x=>x.i?`${ING[x.i][0]} (${ING[x.i][1]}) ${amt(x)}`.trim():x.n).join('\n')).then(()=>'Copied',()=>'Could not copy').then(t=>{$('smsg').textContent=t;setTimeout(()=>$('smsg').textContent='Tick what you buy and it moves into your kitchen.',2000)});
$('start').onclick=()=>{step=0;show();$('cook').showModal();awake()};$('x').onclick=()=>$('cook').close();
$('cook').addEventListener('close',()=>{clearInterval(tick);end=0;try{wake?.release()}catch(e){}wake=null});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('cook').open){awake();if(end)beat()}});
$('prev').onclick=()=>{if(step){step--;show()}};
const fwd=()=>{if(step<cur.p.length-1){step++;show()}else $('cook').close()};$('next').onclick=fwd;
$('mid').onclick=()=>{const t=total();if(!t||!remain())return fwd();clearInterval(tick);
 if(end){left=remain();end=0}else{try{snd??=new AudioContext;snd.resume()}catch(e){}end=Date.now()+left;tick=setInterval(beat,250)}clock()};
$('again').onclick=()=>{clearInterval(tick);end=0;left=total();clock()};

// Profile
function options(){$('goal').value=S.goal;$('favs').innerHTML=S.fav.map(x=>by[x]).filter(Boolean).map(r=>`<button data-r="${r.id}"><span>${r.n}</span><small>${kcal(r)} kcal</small></button>`).join('')||'<p class="dim">None yet. Tap the heart on a meal you like.</p>';for(const b of $('theme').children)b.setAttribute('aria-pressed',b.dataset.t==S.theme);$('ppl').value=S.ppl;$('fastset').checked=S.fast;$('omsg').textContent='';$('reset').textContent='Delete everything';
 $('mine').innerHTML=R.filter(r=>r.my).map(r=>`<button data-r="${r.id}"><span>${r.n}</span><small>Recipe</small></button>`).join('')+S.ings.map(x=>`<button data-ie="${x.id}"><span>${ING[x.id][0]}</span><small>Ingredient</small></button>`).join('')||'<p class="dim">Nothing yet. What you add appears here.</p>'}
$('goal').onchange=e=>{S.goal=e.target.value?Math.min(5000,Math.max(1200,Math.round(+e.target.value)||1200)):'';e.target.value=S.goal;save()};
$('theme').onclick=e=>{const b=e.target.closest('button');if(b){S.theme=b.dataset.t;save();look();options()}};
$('ppl').onchange=e=>{S.ppl=e.target.value?Math.min(12,Math.max(1,Math.round(+e.target.value)||1)):'';e.target.value=S.ppl;cur=null;save()};
$('nback').onclick=()=>go(edit||last);
$('ocopy').onclick=()=>{if(!S.mine.length&&!S.ings.length)return $('omsg').textContent='Add a recipe or an ingredient first.';navigator.clipboard.writeText(JSON.stringify({cookup:1,mine:S.mine,ings:S.ings})).then(()=>'Copied. Now paste it in a message.',()=>'Could not copy on this phone.').then(t=>$('omsg').textContent=t)};
$('opaste').onclick=()=>{$('pbox').hidden=!$('pbox').hidden;if(!$('pbox').hidden)$('ptext').focus()};
$('padd').onclick=()=>{let o;try{const t=$('ptext').value;o=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))}catch(e){}
 if(!o||o.cookup!==1||!Array.isArray(o.mine)||!Array.isArray(o.ings))return $('omsg').textContent='That text is not a Cook Up copy. Copy all of it and try again.';
 const n=R.length,k=S.ings.length;S.ings.push(...o.ings.filter(x=>!S.ings.some(y=>y.id==x?.id)));S.mine.push(...o.mine.filter(x=>!S.mine.some(y=>y.id==x?.id)));join();save();$('ptext').value='';$('pbox').hidden=true;const a=R.length-n,b=S.ings.length-k;options();$('omsg').textContent=a||b?`Added ${a} ${a==1?'recipe':'recipes'} and ${b} ${b==1?'ingredient':'ingredients'}.`:'You already have all of these.'};
$('reset').onclick=()=>{if($('reset').textContent!='Tap again to delete everything')return $('reset').textContent='Tap again to delete everything';try{Object.keys(localStorage).filter(k=>k.startsWith('cookup')).forEach(k=>localStorage.removeItem(k))}catch(e){}location.hash='home';location.reload()};

// Add or edit an ingredient
let ie=null,after=null;
$('ig').innerHTML=GROUPS.map((g,i)=>`<option value="${i}">${g[0]}</option>`).join('');
function ingForm(id,cb){ie=S.ings.find(x=>x.id==id)||null;after=cb;const x=ie||{n:'',am:'',k:'',p:'',a:false,g:0};$('ih').textContent=ie?'Edit ingredient':'New ingredient';$('in').value=x.n;$('iam').value=x.am;$('ik').value=x.k;$('ip').value=x.p;$('ic').value=x.c??'';$('if').value=x.f??'';$('ia').checked=!!x.a;$('ig').value=x.g;$('ierr').textContent='';$('idel').hidden=!ie;$('ingd').showModal()}
const nid=()=>'my-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
$('isave').onclick=()=>{const n=clean($('in').value,30);if(!n)return $('ierr').textContent='Write a name first.';
 const d=Object.keys(ING).find(k=>k!=ie?.id&&ING[k][0].toLowerCase()==n.toLowerCase());if(d)return $('ierr').textContent=`${ING[d][0]} is already in your kitchen list.`;
 const x={id:ie?.id||nid(),n,am:clean($('iam').value,30),k:$('ik').value,p:$('ip').value,c:$('ic').value,f:$('if').value,a:$('ia').checked,g:+$('ig').value};
 if(ie)Object.assign(ie,x);else{S.ings.push(x);S.have.push(x.id)}join();save();$('ingd').close();after?after(x.id):draw()};
$('icancel').onclick=()=>$('ingd').close();
$('idel').onclick=()=>{const u=S.mine.find(m=>m.i.some(x=>x[0]==ie.id));if(u)return $('ierr').textContent=`${clean(u.n,50)} uses it. Remove it from that recipe first.`;S.ings=S.ings.filter(x=>x!=ie);S.have=S.have.filter(x=>x!=ie.id);join();save();$('ingd').close();draw()};
$('inew').onclick=()=>ingForm();$('oing').onclick=()=>ingForm();
$('mine').addEventListener('click',e=>{const b=e.target.closest('[data-ie]');if(b)ingForm(b.dataset.ie)});

// Add or edit a recipe. Average weights turn cups and pieces into grams for the calories.
const PC={egg:50,onion:110,tomato:110,potato:140,garlic:3,chili:15,carrot:80,banana:110,avocado:150,lemon:60,mango:300,orange:150,apple:170,injera:200,bread:30,flat:65,chicken:200,beet:125,cucumber:200,sweet:250,leek:100,cabbage:1000,papaya:600,pineapple:900,pumpkin:1000,lettuce:200},CUP={milk:240,yogurt:240,oil:220,honey:330,butter:225,kibe:215,flour:125,teff:150,barley:125,maize:125,sorghum:125,shiro:100,oats:90,sugar:200,berbere:110};
const U=['g','ml','cup','tbsp','tsp','piece'],grams=(id,q,u)=>{const c=CUP[id]||180;return Math.round(q*({g:1,ml:1,cup:c,tbsp:c/16,tsp:c/48}[u]||PC[id]||100)*10)/10};
let edit='',shot='',rows=[],open=false;
const opts=v=>'<option value="">Choose</option>'+GROUPS.map(g=>`<optgroup label="${g[0]}">${g[1].split(' ').map(x=>`<option value="${x}" ${x==v?'selected':''}>${ING[x][0]}${ING[x][1]?' '+ING[x][1]:''}</option>`).join('')}</optgroup>`).join('');
function drawRows(){$('frows').innerHTML=rows.map((x,i)=>`<div class="fr"><select id="fi${i}" data-w="0" data-n="${i}" aria-label="Ingredient ${i+1}">${opts(x[0])}</select><input id="fq${i}" data-w="1" data-n="${i}" type="number" min="0" step="any" inputmode="decimal" value="${esc(x[1])}" placeholder="0" aria-label="Amount"><select id="fu${i}" data-w="2" data-n="${i}" aria-label="Unit">${U.map(u=>`<option ${u==x[2]?'selected':''}>${u}</option>`).join('')}</select><button data-x="${i}" aria-label="Remove line">${ic('x')}</button></div>`).join('')}
const T=['fn','fam','fd','ft','fs','fp'],C=['fb','fx'];
const keep=()=>{if(!edit)try{localStorage.setItem('cookup-draft',JSON.stringify({v:T.map(i=>$(i).value),c:C.map(i=>$(i).checked),rows}))}catch(e){}};
function fillForm(v,c,l){T.forEach((i,j)=>$(i).value=v[j]??'');C.forEach((i,j)=>$(i).checked=!!c[j]);rows=l;drawRows()}
const blank=()=>[['','','g'],['','','g'],['','','g']];
function form(){if(open)return;open=true;shot='';$('ferr').textContent='';$('fpl').textContent='Choose';const m=S.mine.find(x=>x.id==edit);$('ftitle').textContent=m?'Edit recipe':'New recipe';
 if(m)return fillForm([m.n,m.am,m.d,m.t,m.s,m.p.map(x=>x[0]).join('\n')],[m.b,m.x],m.i.map(x=>[x[0],x[2],x[3]||'piece']));
 edit='';let d;try{d=JSON.parse(localStorage.getItem('cookup-draft'))}catch(e){}
 d&&Array.isArray(d.v)&&Array.isArray(d.c)&&Array.isArray(d.rows)?fillForm(d.v,d.c,d.rows.map(x=>[ING[x?.[0]]?x[0]:'',x?.[1]??'',U.includes(x?.[2])?x[2]:'g'])):fillForm(['','','',20,2,''],[],blank())}
$('new').addEventListener('input',e=>{const d=e.target.dataset;if(d.w)rows[d.n][d.w]=e.target.value;keep()});
$('frows').addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(b){rows.splice(+b.dataset.x,1);drawRows();keep()}});
$('frow').onclick=()=>{rows.push(['','','g']);drawRows();keep()};
$('fing').onclick=()=>ingForm(null,id=>{const e=rows.find(x=>!x[0]);if(e)e[0]=id;else rows.push([id,'','g']);drawRows();keep()});
$('fpf').onchange=async e=>{const x=e.target.files[0];e.target.value='';if(!x)return;try{shot=await shrink(x);$('fpl').textContent='Photo ready'}catch(_){$('fpl').textContent='Cannot use it'}};
$('fsave').onclick=()=>{const n=clean($('fn').value,50),i=rows.filter(x=>x[0]&&+x[1]>0).map(x=>[x[0],grams(x[0],+x[1],x[2]),+x[1],x[2]=='piece'?'':x[2]]),p=$('fp').value.split('\n').map(x=>clean(x,600)).filter(Boolean).map(x=>{const m=x.match(/(\d+)\s*(?:min|ደቂቃ)/i);return[x,m?+m[1]:0]});
 const half=rows.find(x=>x[0]&&!(+x[1]>0)),bad=!n?'Write a name for the recipe.':half?`Write how much ${ING[half[0]][0].toLowerCase()} you need.`:!i.length?'Add at least one ingredient with an amount.':!p.length?'Write at least one step.':'';$('ferr').textContent=bad;if(bad)return;
 const m={id:edit||nid(),n,am:clean($('fam').value,30),d:clean($('fd').value,120),t:+$('ft').value||20,s:+$('fs').value||1,b:$('fb').checked,x:$('fx').checked,i,p},j=S.mine.findIndex(x=>x.id==m.id);
 j<0?S.mine.push(m):S.mine[j]=m;let bigp=false;if(shot)try{localStorage.setItem('cookup-p-'+m.id,shot)}catch(e){bigp=true}
 join();save();if(!edit)try{localStorage.removeItem('cookup-draft')}catch(e){}cur=null;open=false;go(m.id);if(bigp)setTimeout(()=>$('plabel').textContent='Photo did not fit',50)};
$('redit').onclick=()=>{edit=cur.id;open=false;go('new')};
$('rdel').onclick=()=>{const b=$('rdel');if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='Delete?';return}
 const id=cur.id;S.mine=S.mine.filter(x=>x.id!=id);S.fav=S.fav.filter(x=>x!=id);for(const k in S.plan)for(const s in S.plan[k])if(S.plan[k][s]==id)delete S.plan[k][s];try{localStorage.removeItem('cookup-p-'+id)}catch(e){}join();save();cur=null;go('home')};
sel=today();addEventListener('hashchange',route);route();
if(first)$('hello').showModal();
}
