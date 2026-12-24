// Checks the recipe data: every ingredient exists, every photo exists, no duplicate ids.
const fs=require('fs'),path=require('path'),vm=require('vm'),w=path.join(__dirname,'../www');
const {ING,GROUPS,R,MACRO,FASTFOOD}=vm.runInNewContext(fs.readFileSync(path.join(w,'recipes.js'),'utf8')+';({ING,GROUPS,R,MACRO,FASTFOOD})');
const bad=[],ids=new Set,grouped=GROUPS.flatMap(g=>g[1].split(' '));
for(const r of R){
 if(ids.has(r.id))bad.push(r.id+': id used twice');ids.add(r.id);
 if(r.pic?!fs.existsSync(path.join(w,'img',r.pic+'.jpg')):!(r.am&&r.c))bad.push(r.id+': no photo or cover');
 if(!(r.t>0&&r.s>0&&r.p.length))bad.push(r.id+': time, servings or steps missing');
 for(const [x,g] of r.i){if(!(g>0))bad.push(r.id+': bad amount for '+x);for(const y of x.split('|'))if(!ING[y])bad.push(r.id+': unknown ingredient '+y)}}
for(const k in ING)if(!MACRO[k])bad.push(k+': no carbs and fat');
for(const k of FASTFOOD)if(!ids.has(k))bad.push('fast food list: unknown recipe '+k);
for(const k in ING)if(!grouped.includes(k))bad.push(k+': not in a kitchen group');
if(bad.length){console.error(bad.join('\n'));process.exit(1)}
console.log(`${R.length} recipes and ${Object.keys(ING).length} ingredients are fine`);
