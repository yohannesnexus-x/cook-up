// Checks the recipe data: every ingredient exists, every photo exists, no duplicate ids.
const fs=require('fs'),path=require('path'),vm=require('vm'),w=path.join(__dirname,'../www');
const {ING,GROUPS,R}=vm.runInNewContext(fs.readFileSync(path.join(w,'recipes.js'),'utf8')+';({ING,GROUPS,R})');
const bad=[],ids=new Set,grouped=GROUPS.flatMap(g=>g[1].split(' '));
for(const r of R){
 if(ids.has(r.id))bad.push(r.id+': id used twice');ids.add(r.id);
 if(r.pic?!fs.existsSync(path.join(w,'img',r.pic+'.jpg')):!(r.am&&r.c))bad.push(r.id+': no photo or cover');
 if(!(r.t>0&&r.s>0&&r.p.length))bad.push(r.id+': time, servings or steps missing');
 for(const [x,g] of r.i){if(!(g>0))bad.push(r.id+': bad amount for '+x);for(const y of x.split('|'))if(!ING[y])bad.push(r.id+': unknown ingredient '+y)}}
for(const k in ING)if(!grouped.includes(k))bad.push(k+': not in a kitchen group');
if(bad.length){console.error(bad.join('\n'));process.exit(1)}
console.log(`${R.length} recipes and ${Object.keys(ING).length} ingredients are fine`);

// Keep recipes.js authoritative for servings, quantities, timings and stable IDs.
const { CATALOG_AM, ING_AM, UI_AM } = vm.runInNewContext(
  ['catalog-am.js', 'ui-am.js'].map(f => fs.readFileSync(path.join(w,f),'utf8')).join('\n') +
  ';({ CATALOG_AM, ING_AM, UI_AM })'
);
const digits = s => String(s).match(/\d+(?:\.\d+)?/g)?.join(',') || '';
function checkText(label, value, source) {
  if (!value || !/\p{Script=Ethiopic}/u.test(value)) throw Error(label + ' missing Amharic');
  if (source && digits(value) !== digits(source)) throw Error(label + ' numbers differ');
}
if (Object.keys(CATALOG_AM).length !== R.length) throw Error('Catalogue sizes differ');
for (const id in ING) checkText(id, ING_AM[id]);
let steps=0, amounts=0, timers=0;
for (const r of R) {
  const a=CATALOG_AM[r.id];
  checkText(r.id, a?.n);
  checkText(r.id, a.d);
  if (r.w) checkText(r.id, a.w, r.w);
  if (a.p.length !== r.p.length) throw Error(r.id + ' step counts differ');
  r.p.forEach(([text,time],i) => {
    checkText(r.id+' step '+(i+1),a.p[i],text);
    steps++;
    if (time) timers++;
  });
  for (const [id,grams,q,u] of r.i) {
    if (!(q>0 && grams>0)) throw Error('Bad quantity for '+id);
    if (u) checkText(u,UI_AM[u]);
    amounts++;
  }
}
console.log('Amharic coverage verified for '+steps+' instructions, '+amounts+' ingredient amounts and '+timers+' timed steps');
