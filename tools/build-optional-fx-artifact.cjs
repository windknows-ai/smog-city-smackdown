'use strict';
// Emit an immutable, complete media snapshot offline. Nothing publishes automatically.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const [srcArg,outArg,...previous]=process.argv.slice(2);
if(!srcArg||!outArg)throw Error('usage: node tools/build-cdn-artifact.cjs SOURCE NEW_OUTPUT [PREVIOUS_OUTPUT ...]');
const src=fs.realpathSync(srcArg),out=path.resolve(outArg);
if(fs.existsSync(out))throw Error('Output directory must be new (keeps all retained releases intact)');
if(out===src||out.startsWith(src+path.sep))throw Error('Output must be outside the input checkout');
const include=new Set(require('./cdn-runtime-roots.cjs'));
const staticExt=/\.(?:js|css|json|webp|png|jpg|jpeg|svg|avif|gif|ico|ogg|mp3|wav|woff2?)$/;
const files=new Map();function collect(dir,rel=''){
 const kids=fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0);
 for(const ent of kids){const sub=rel+ent.name,abs=path.join(dir,ent.name);
  if(ent.name==='art-review')continue;
  if(ent.isDirectory()&&(rel||include.has(ent.name)))collect(abs,sub+'/');
  else if(ent.isFile()&&staticExt.test(ent.name)&&sub!=='vercel.json'&&!/^lobby\/art\/v3\/[^/]+\.png$/.test(sub))files.set(sub,fs.readFileSync(abs));
 }
}
collect(src);
let html=fs.readFileSync(path.join(src,'index.html'),'utf8');
if(process.env.SMOG_CDN_DEFER_FX==='1'){
 const deferred=fs.readFileSync(path.join(__dirname,'cdn-role-image.js'),'utf8');
 files.set('cdn-deferred-fx.js',Buffer.from(deferred));
 html=html.replace(/<script\b/, '<script src="cdn-deferred-fx.js"></script>\n<script');
 html=html.replace(/\bnew Image\(\)/g, 'new SmogFXAssets.Image("shared-engine")');
 html=html.replace('function drawSelect(mode){','function drawSelect(mode){ SmogFXAssets.warm("common"); SmogFXAssets.warm(CLASS_ORDER[SEL.i]);');
 html=html.replace("  if(state==='play') for(const p of players)","  if(state==='play') { SmogFXAssets.warm('common');for(const p of players)for(const h of p.line||[p.cls])SmogFXAssets.warm(h); }\n  if(state==='play') for(const p of players)");
 html=html.replace('function drawPlayer(p, ghost, locked=false){','function drawPlayer(p, ghost, locked=false){ if(G?.state==="play")SmogFXAssets.warm(p.cls);');

 function hook(before,after){
   if(html.indexOf(before)<0||html.indexOf(before)!==html.lastIndexOf(before))throw Error('authored asset warm hook moved: '+before);
   html=html.replace(before,after);
 }

 // The title's synthetic shader pass isn't a real match; don't turn it into a full art fetch.
 hook('const keepG = G, keepMode = MODE;', 'const keepG = G, keepMode = MODE; SmogFXAssets.synthetic=true;');
 hook('G = keepG; MODE = keepMode;', 'SmogFXAssets.synthetic=false; G = keepG; MODE = keepMode;');
 hook('if(KF && KM && !ghost){', 'if(KF && KM && !ghost && !SmogFXAssets.synthetic){');
 hook('function warmCombatFighter(id){', 'function warmCombatFighter(id){ if(SmogFXAssets.synthetic)return;');
 // The actual classic wave roster is known at level entry, not when the first enemy paints.
 hook("G.waves = G.run ? [{name:'DUNGEON',spawns:[],max:1,d:0}] : genWaves(LEVEL); G.level = LEVEL;", "G.waves = G.run ? [{name:'DUNGEON',spawns:[],max:1,d:0}] : genWaves(LEVEL); G.level = LEVEL; if(state==='play'&&!SmogFXAssets.synthetic){const level=G.run?null:LEVELS[LEVEL]; const roster=[...(level?.pool||[]),...(level?.late||[]),...G.waves.flatMap(w=>w.spawns)]; for(const t of new Set(roster)){const id=t.replace(/^mini:/,'');void MSPR[MON_SRC[id]||id];}}");
 hook('ln.push(id); MYLINE = ln;', 'SmogFXAssets.warm(id); ln.push(id); MYLINE = ln;');
 hook('p.line = ln; if(ln[0]', 'p.line = ln; for(const id of ln)SmogFXAssets.warm(id); if(ln[0]');
 hook('p.li = clamp(num(a[40])|0, 0, 4); p.elim', "p.li = clamp(num(a[40])|0, 0, 4); if(G.state==='play'||G.state==='lobby')for(const id of p.line||[p.cls])SmogFXAssets.warm(id); p.elim");
 for(const [f,b] of files)if(/^heroes\/[^/]+\.js$/.test(f)){
  const owner=f.split('/')[1].replace(/-(?:performance|cinematic|redesign|art|look|world|visual|rail|stage|field|combat|construction|cinema)\.js$|\.js$/,'');
  files.set(f,Buffer.from(b.toString('utf8').replace(/\bnew Image\(\)/g,'new SmogFXAssets.Image('+JSON.stringify(owner)+')')));
 }
}
function manifest(map){
 const h=crypto.createHash('sha256');for(const [n,b] of [...map].sort(([a],[b])=>a<b?-1:a>b?1:0))
  h.update(n).update('\0').update(crypto.createHash('sha256').update(b).digest());
 return h.digest('hex');
}
const release=manifest(files);
const root=path.join(out,'_static');fs.mkdirSync(root,{recursive:true});
const emitted=new Map();
function add(id,assets){
 if(!/^[a-f0-9]{64}$/.test(id)||manifest(assets)!==id)throw Error('refusing incorrect immutable content: '+id);
 const dir=path.join(root,id);if(fs.existsSync(dir))return;emitted.set(id,[...assets.keys()].sort());
 for(const [f,b] of assets){if(!/^[A-Za-z0-9_.\/-]+$/.test(f)||f.split('/').some(s=>['','..','.'].includes(s)))throw Error('invalid release member '+f);
  const dst=path.join(dir,f);fs.mkdirSync(path.dirname(dst),{recursive:true});fs.writeFileSync(dst,b);}
}
add(release,files);
function readArchive(dir,rel='',map=new Map()){
 for(const ent of fs.readdirSync(dir,{withFileTypes:true})){
   const abs=path.join(dir,ent.name), key=rel+ent.name;
   if(ent.name==='art-review')throw Error('refusing review media in retained archive: '+key);
   if(ent.isDirectory())readArchive(abs,key+'/',map);
   else if(ent.isFile()&&staticExt.test(key))map.set(key,fs.readFileSync(abs));
   else throw Error('unexpected retained asset '+key);
 }
 return map;
}
for(const v of previous)for(const id of fs.readdirSync(path.join(fs.realpathSync(v),'_static')))add(id,readArchive(path.join(fs.realpathSync(v),'_static',id)));
if(/<base\b/i.test(html)||!/<head(?:\s[^>]*)?>/i.test(html))throw Error('unexpected base/head');
if(/\b(?:src|href)\s*=\s*['"]\/[^/]/i.test(html))throw Error('root-absolute HTML uses bypass release base; inspect source before packing');
fs.writeFileSync(path.join(out,'index.html'),html.replace(/<head(?:\s[^>]*)?>/i,m=>m+'\n  <base href="/_static/'+release+'/">'));
const noCache={key:'Cache-Control',value:'no-cache, must-revalidate'};
const immutable={key:'Cache-Control',value:'public, max-age=31536000, immutable'};
const cfg={headers:[{source:'/((?!_static/).*)',headers:[noCache]}]};
// Enumerate real archive members in bounded rules: an unknown version/path can never inherit immutable.
for(const [id,paths] of emitted){
 let group=[], size=0;
 const flush=()=>{if(group.length)cfg.headers.push({source:'/_static/'+id+'/('+group.join('|')+')',headers:[immutable]});group=[];size=0;};
 for(const pathname of paths){const member=pathname.replaceAll('.', '\\.');if(size+member.length>1400)flush();group.push(member);size+=member.length+1;}flush();
}
fs.writeFileSync(path.join(out,'vercel.json'),JSON.stringify(cfg,null,2)+'\n');
console.log(JSON.stringify({release,files:files.size,retained:fs.readdirSync(root).length,output:out}));
