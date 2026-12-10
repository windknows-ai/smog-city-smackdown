'use strict';
// Preserve exact tab generations while storing one copy of versioned files whose bytes match.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),a=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const [source,legacyArg,priorArg,outArg,...extraVersionDirs]=process.argv.slice(2);
if(!source||!legacyArg||!priorArg||!outArg)throw Error('usage: build-cdn-hq-v3-rollout.cjs MERGED_SOURCE RAW_HQ_RELEASE PREVIOUS_IMMUTABLE_ARTIFACT NEW_OUTPUT');
const c=fs.realpathSync(source),legacy=fs.realpathSync(legacyArg),prior=fs.realpathSync(priorArg),out=path.resolve(outArg);
const call=(cmd,args,cwd)=>{const r=spawnSync(cmd,args,{cwd,encoding:'utf8'});if(r.status!==0)throw Error(r.stderr||r.error);return r.stdout.trim();};
function commit(dir){a.equal(call('git',['status','--porcelain','--untracked-files=all'],dir),'','dirty release checkout '+dir);return call('git',['rev-parse','HEAD'],dir);}
const candidateSHA=commit(c),legacySHA=commit(legacy);
call('git',['merge-base','--is-ancestor',legacySHA,candidateSHA],c);
const candidate=JSON.parse(call(process.execPath,[path.join(__dirname,'build-optional-fx-artifact.cjs'),c,out],c));
a.equal(process.env.SMOG_CDN_DEFER_FX,'1');
const prevRoot=path.join(prior,'_static'),ids=fs.readdirSync(prevRoot);
a.equal(ids.length,1,'accept exactly one previous physically complete version');
const activeDir=path.join(out,'_static',candidate.release), prevDirs=[path.join(prevRoot,ids[0]),...extraVersionDirs.map(x=>fs.realpathSync(x))];
const files=(dir)=>fs.readdirSync(dir,{recursive:true,withFileTypes:true}).filter(x=>x.isFile()).map(x=>path.relative(dir,path.join(x.parentPath,x.name)).replaceAll(path.sep,'/')).sort();
const complete=[];
function write(name,buffer){const dest=path.join(out,name);a.ok(!fs.existsSync(dest),'overwrite:'+name);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,buffer);}
for(const oldDir of prevDirs){
 const prev=path.basename(oldDir);a.match(prev,/^[0-9a-f]{64}$/);a.notEqual(prev,candidate.release);
 a.ok(!complete.some(v=>v.prev===prev),'duplicated content snapshot');
 const h=crypto.createHash('sha256'),shared=[],retained=[],oldFiles=files(oldDir);
 for(const f of oldFiles){
  a.ok(!f.split('/').includes('art-review'),'review media in retained archive: '+f);
  a.match(f,/^[A-Za-z0-9_.\/-]+$/);
  const old=fs.readFileSync(path.join(oldDir,f));h.update(f).update('\0').update(crypto.createHash('sha256').update(old).digest());
  const next=path.join(activeDir,f);
  if(fs.existsSync(next)&&old.equals(fs.readFileSync(next)))shared.push(f);
  else {write('/_static/'+prev+'/'+f,old);retained.push(f);}
 }
 a.equal(h.digest('hex'),prev,'old content-addressed archive bytes not verified');
 complete.push({prev,oldFiles,shared,retained});
}
const legacyFiles=call('git',['ls-files','-z'],legacy).split('\0').filter(Boolean);
let legacyCount=0; const legacyShared=[];
const media=/\.(?:js|css|json|webp|png|jpg|jpeg|svg|avif|gif|ico|ogg|mp3|wav|woff2?)$/;
const dirs=new Set(require('./cdn-runtime-roots.cjs'));
for(const f of legacyFiles){
 if(f.split('/').includes('art-review')||!media.test(f)||f==='vercel.json'||(f.includes('/')&&!dirs.has(f.split('/')[0]))||/^lobby\/art\/v3\/[^/]+\.png$/.test(f))continue;
 a.match(f,/^[A-Za-z0-9_.\/-]+$/);
 const old=fs.readFileSync(path.join(legacy,f)), next=path.join(activeDir,f);
 if(f.startsWith('fx/')&&fs.existsSync(next)&&old.equals(fs.readFileSync(next)))legacyShared.push(f);else write(f,old);
 legacyCount++;
}
const config=JSON.parse(fs.readFileSync(path.join(out,'vercel.json'),'utf8'));config.rewrites=[];
const esc=f=>f.replaceAll('.','\\.');
function batch(list,run){let entries=[],chars=0;for(const f of list){const re=esc(f);if(chars+re.length>1350){run(entries);entries=[];chars=0;}entries.push(re);chars+=re.length+1;}if(entries.length)run(entries);}
for(const {prev,oldFiles,shared} of complete){
batch(oldFiles,group=>{config.headers.push({source:'/_static/'+prev+'/('+group.join('|')+')',headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]});});
batch(shared,group=>{config.rewrites.push({source:'/_static/'+prev+'/:asset('+group.join('|')+')',destination:'/_static/'+candidate.release+'/:asset'});});
}
batch(legacyShared,group=>{config.rewrites.push({source:'/:asset('+group.join('|')+')',destination:'/_static/'+candidate.release+'/:asset'});});
fs.writeFileSync(path.join(out,'vercel.json'),JSON.stringify(config,null,2)+'\n');
const all=files(out),bytes=all.reduce((n,f)=>n+fs.statSync(path.join(out,f)).size,0);
a.ok(bytes<99_000_000&&all.length<15000&&config.rewrites.length+config.headers.length<2048,'Hobby static artifact limits');
a.ok(!all.some(f=>/^lobby\/art\/v3\/[^/]+\.png$/.test(f)));
const sha=x=>crypto.createHash('sha256').update(fs.readFileSync(x)).digest('hex');
console.log(JSON.stringify({candidateSHA,legacySHA,indexSHA:sha(path.join(out,'index.html')),legacyIndexSHA:sha(path.join(legacy,'index.html')),previous:complete[0].prev,previousVersions:complete.map(v=>v.prev),current:candidate.release,legacyCount,legacySharedRoutes:legacyShared.length,oldSharedRoutes:complete.reduce((n,v)=>n+v.shared.length,0),oldPhysicalAssets:Object.fromEntries(complete.map(v=>[v.prev,v.retained])),files:all.length,bytes,headerCount:config.headers.length,rewrites:config.rewrites.length,output:out}));

