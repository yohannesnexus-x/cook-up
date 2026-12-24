// Writes www/sw.js with a list of every app file, so the app works offline.
// Run "npm run build" after changing anything in www.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),root=path.join(__dirname,'../www');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const files=walk(root).map(f=>path.relative(root,f).split(path.sep).join('/')).filter(f=>f!='sw.js'&&!f.endsWith('.txt')).sort();
const hash=crypto.createHash('sha1');files.forEach(f=>hash.update(f).update(fs.readFileSync(path.join(root,f))));
fs.writeFileSync(path.join(root,'sw.js'),`// Made by scripts/build-sw.js. Do not edit by hand.
const CACHE='cookup-${hash.digest('hex').slice(0,10)}',FILES=${JSON.stringify(['./',...files])};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cookup-')&&x!=CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method=='GET'&&new URL(e.request.url).origin==location.origin)e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
`);
console.log(files.length+' files ready for offline use');
