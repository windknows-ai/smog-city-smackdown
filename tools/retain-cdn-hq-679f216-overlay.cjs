'use strict';
// The exact published c9 HQ overlay predates full-manifest IDs. Carry its immutable
// responses forward with the four checked overrides and the exact d422 corpus.
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto'), a=require('node:assert/strict');
const [outArg, active, priorArg, d422Arg]=process.argv.slice(2);
a.ok(outArg&&priorArg&&d422Arg&&/^[a-f0-9]{64}$/.test(active||''),'expected output, active release ID, exact deployed archive, and full d422 corpus');
const out=fs.realpathSync(outArg), prior=fs.realpathSync(priorArg), d422=fs.realpathSync(d422Arg);
const base='d42211bc943f7309cd229aae77d9145856f2ae99b0edae12dee8922b1f450354';
const id='c9c00dcd49776933416009fa0f68779fc7f8a8e14ae1f78941e8affc4a4b19bd';
const overrides=['lobby/hq-v3.js','lobby/hub.css','lobby/hub.js','lobby/art/v3/occlude.webp'], prefix='/_static/'+id+'/';
const imm='public, max-age=31536000, immutable', conf=dir=>JSON.parse(fs.readFileSync(path.join(dir,'vercel.json'),'utf8'));
const priorCfg=conf(prior), next=conf(out), headers=priorCfg.headers.filter(h=>h.source.startsWith(prefix));
const routes=headers.flatMap(h=>{
 a.equal(h.headers[0].value,imm);
 return h.source.slice(prefix.length+1,-1).replaceAll('\\.','.').split('|');
}).sort();
a.equal(routes.length,1127);a.equal(new Set(routes).size,routes.length);
a.ok(routes.every(f=>/^[a-zA-Z0-9_.\/-]+$/.test(f)&&!f.split('/').includes('art-review')));
a.ok(![...next.headers,...next.rewrites].some(r=>r.source.startsWith(prefix))&&!fs.existsSync(path.join(out,prefix)),'overlay already specified');
const hash=crypto.createHash('sha256').update(base).update('smog-hq-679f216');
for(const f of overrides)hash.update(fs.readFileSync(path.join(prior,prefix,f)));
a.equal(hash.digest('hex'),id,'published overlay key mismatch');
const patterns=cfg=>(cfg.rewrites||[]).map(r=>[new RegExp('^'+r.source.replace(':asset(','(')+'$'),r.destination]);
const previous=patterns(priorCfg), have=patterns(next), oldHeaders=next.headers.map(r=>[new RegExp('^'+r.source+'$'),r.headers[0].value]);
function resolved(rules,p){const matches=rules.map(([r,d])=>[r.exec(p),d]).filter(([m])=>m);a.ok(matches.length<=1,'rewrite overlap '+p);return matches.length?matches[0][1].replace(':asset',matches[0][0][1]):p;}
const legacyHash=crypto.createHash('sha256'), overlayHash=crypto.createHash('sha256'), shared=[],copy=[];
for(const f of routes){
 const p=prefix+f, archived=fs.readFileSync(path.join(prior,resolved(previous,p)));
 const original=fs.readFileSync(path.join(d422,f));
 legacyHash.update(f).update('\0').update(crypto.createHash('sha256').update(original).digest());
 overlayHash.update(f).update('\0').update(crypto.createHash('sha256').update(archived).digest());
 a.deepEqual(archived,overrides.includes(f)?fs.readFileSync(path.join(prior,prefix,f)):original,'published overlay differs '+f);
 a.equal(resolved(have,p),p,'old rewrite overlap '+p);
 a.equal(oldHeaders.filter(([r])=>r.test(p)).length,0,'old cache overlap '+p);
 const candidate=path.join(out,'_static',active,f);
 if(fs.existsSync(candidate)&&archived.equals(fs.readFileSync(candidate)))shared.push(f);
 else copy.push([f,archived]);
}
a.equal(legacyHash.digest('hex'),base,'d422 corpus drift');
const batch=(items,apply)=>{let rows=[],n=0;for(const f of items){const p=f.replaceAll('.','\\.');if(n+p.length>1350){apply(rows);rows=[];n=0;} rows.push(p);n+=p.length+1;}if(rows.length)apply(rows);};
batch(shared,rows=>next.rewrites.push({source:prefix+':asset('+rows.join('|')+')',destination:'/_static/'+active+'/:asset'}));
next.headers.push(...headers);
for(const [f,bytes] of copy){const dest=path.join(out,prefix,f);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,bytes,{flag:'wx'});}
const hdr=next.headers.map(r=>[new RegExp('^'+r.source+'$'),r.headers[0].value]), rewrites=patterns(next);
for(const f of routes){
 const p=prefix+f;
 a.deepEqual(hdr.filter(([r])=>r.test(p)).map(([,v])=>v),[imm]);
 a.deepEqual(fs.readFileSync(path.join(out,resolved(rewrites,p))),fs.readFileSync(path.join(prior,resolved(previous,p))));
}
a.deepEqual(hdr.filter(([r])=>r.test(prefix+'unknown.webp')),[]);
a.equal(resolved(rewrites,prefix+'unknown.webp'),prefix+'unknown.webp');
const config=JSON.stringify(next,null,2)+'\n';
const items=fs.readdirSync(out,{recursive:true,withFileTypes:true}).filter(x=>x.isFile());
const total=items.reduce((n,x)=>n+fs.statSync(path.join(x.parentPath,x.name)).size,0)-fs.statSync(path.join(out,'vercel.json')).size+Buffer.byteLength(config);
a.ok(total<99_000_000&&items.length<15000&&next.headers.length+next.rewrites.length<2048,'Hobby static artifact limits');
fs.writeFileSync(path.join(out,'vercel.json'),config);
console.log(JSON.stringify({overlay:id,overlayStandardDigest:overlayHash.digest('hex'),verifiedRoutes:routes.length,shared:shared.length,retained:copy.map(([f])=>f),total,files:items.length,headerCount:next.headers.length,rewrites:next.rewrites.length,output:out}));
