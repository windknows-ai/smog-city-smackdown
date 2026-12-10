'use strict';
// Emit an immutable, complete media snapshot offline. Nothing publishes automatically.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const [srcArg,outArg,...previous]=process.argv.slice(2);
if(!srcArg||!outArg)throw Error('usage: node tools/build-cdn-artifact.cjs SOURCE NEW_OUTPUT [PREVIOUS_OUTPUT ...]');
const src=fs.realpathSync(srcArg),out=path.resolve(outArg);
if(fs.existsSync(out))throw Error('Output directory must be new (keeps all retained releases intact)');
if(out===src||out.startsWith(src+path.sep))throw Error('Output must be outside the input checkout');
const include=new Set(['art','spr','fx','ico','mon','lobby','dungeon-world','heroes']);
const staticExt=/\.(?:js|css|json|webp|png|jpg|jpeg|svg|avif|gif|ico|ogg|mp3|wav|woff2?)$/;
const files=new Map();function collect(dir,rel=''){
 const kids=fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0);
 for(const ent of kids){const sub=rel+ent.name,abs=path.join(dir,ent.name);
  if(ent.isDirectory()&&(rel||include.has(ent.name)))collect(abs,sub+'/');
  else if(ent.isFile()&&staticExt.test(ent.name)&&sub!=='vercel.json')files.set(sub,fs.readFileSync(abs));
 }
}
collect(src);
const html=fs.readFileSync(path.join(src,'index.html'),'utf8');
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
