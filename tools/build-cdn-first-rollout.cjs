'use strict';
// First versioned rollout: keep exact previous unversioned public assets for already-open tabs.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const [candidateArg,oldArg,outArg,...prior]=process.argv.slice(2);
if(!candidateArg||!oldArg||!outArg)throw Error('usage: build-cdn-first-rollout.cjs CANDIDATE LEGACY_CHECKOUT NEW_OUTPUT [PREVIOUS_VERSIONED_OUTPUT]');
const candidate=fs.realpathSync(candidateArg),legacy=fs.realpathSync(oldArg),out=path.resolve(outArg);
if(prior.length>1)throw Error('retain at most one prior version; check Hobby upload sizes');
const run=(cmd,args,cwd)=>{const r=spawnSync(cmd,args,{cwd,encoding:'utf8',maxBuffer:10*1024*1024});if(r.status!==0)throw Error(r.stderr||r.error||'command failed');return r.stdout.trim();};
function pin(dir){
 const dirty=run('git',['status','--porcelain','--untracked-files=all'],dir);assert.equal(dirty,'','release inputs must be pinned clean checkouts: '+dir);
 return run('git',['rev-parse','HEAD'],dir);
}
const candidateCommit=pin(candidate),legacyCommit=pin(legacy);
run('git',['merge-base','--is-ancestor',legacyCommit,candidateCommit],candidate);
const result=JSON.parse(run(process.execPath,[path.join(__dirname,'build-optional-fx-artifact.cjs'),candidate,out,...prior],candidate));
assert.ok(process.env.SMOG_CDN_DEFER_FX==='1','expected the tested optional asset schedule');
const oldFiles=run('git',['ls-files','-z'],legacy).split('\0').filter(Boolean);
const dirs=new Set(['art','spr','fx','ico','mon','lobby','dungeon-world','heroes']);
const ext=/\.(?:js|css|json|webp|png|jpg|jpeg|svg|avif|gif|ico|ogg|mp3|wav|woff2?)$/;
let oldCount=0,oldBytes=0;
for(const f of oldFiles){
 if(!ext.test(f)||f==='vercel.json'||(f.includes('/')&&!dirs.has(f.split('/')[0])))continue;
 assert.match(f,/^[A-Za-z0-9_.\/-]+$/);
 const src=path.join(legacy,f), dst=path.join(out,f);
 assert.ok(fs.lstatSync(src).isFile()&&!fs.existsSync(dst),'unsafe bridge member '+f);
 const content=fs.readFileSync(src);fs.mkdirSync(path.dirname(dst),{recursive:true});fs.writeFileSync(dst,content);oldCount++;oldBytes+=content.length;
}
const all=fs.readdirSync(out,{recursive:true,withFileTypes:true}).filter(x=>x.isFile());
const bytes=all.reduce((n,f)=>n+fs.statSync(path.join(f.parentPath,f.name)).size,0);
const cfg=JSON.parse(fs.readFileSync(path.join(out,'vercel.json'),'utf8'));
assert.ok(bytes<99_000_000,'artifact too near/beyond 100 MB Hobby upload limit: '+bytes);
assert.ok(all.length<15000&&cfg.headers.length<2048);
assert.ok(!fs.existsSync(path.join(out,'relay'))&&!fs.existsSync(path.join(out,'tools'))&&!fs.existsSync(path.join(out,'.git')));
const html=fs.readFileSync(path.join(out,'index.html'));
console.log(JSON.stringify({candidateCommit,legacyCommit,version:result.release,legacyFiles:oldCount,legacyBytes:oldBytes,files:all.length,bytes,headerRules:cfg.headers.length,maxRuleCharacters:Math.max(...cfg.headers.map(x=>x.source.length)),indexSHA256:crypto.createHash('sha256').update(html).digest('hex'),output:out}));

