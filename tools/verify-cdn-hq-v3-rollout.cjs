'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),a=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const [rfile,legacy,prior,base,...additional]=process.argv.slice(2), r=JSON.parse(fs.readFileSync(rfile,'utf8')); if(base)a.match(base,/^http:\/\/127\.0\.0\.1:\d+\/$/);
const read=(d,f)=>fs.readFileSync(path.join(d,f));
const list=d=>fs.readdirSync(d,{recursive:true,withFileTypes:true}).filter(q=>q.isFile()).map(q=>path.relative(d,path.join(q.parentPath,q.name)).replaceAll(path.sep,'/')).sort();
const current='/_static/'+r.current+'/', old='/_static/'+r.previous+'/';
const cfg=JSON.parse(read(r.output,'vercel.json'));
const re=cfg.rewrites.map(x=>[new RegExp('^'+x.source.replace(':asset(','(')+'$'),x.destination]);
const hdr=cfg.headers.map(x=>[new RegExp('^'+x.source+'$'),x.headers[0].value]);
const cache=p=>hdr.filter(([r])=>r.test(p)).map(([,x])=>x), imm='public, max-age=31536000, immutable',fresh='no-cache, must-revalidate';
function resolve(p){
 const match=re.map(([rx,d])=>[rx.exec(p),d]).filter(([m])=>m);a.ok(match.length<2,'ambiguous rewrite:'+p);
 return match.length?match[0][1].replace(':asset',match[0][0][1]):p;
}
function version(dir,prefix){
 const h=crypto.createHash('sha256');
 for(const f of list(path.join(dir,prefix))){
  const p=prefix+f,dest=resolve(p);a.deepEqual(cache(p),[imm]);
  const body=read(r.output,dest);a.deepEqual(body,read(dir,p));
  h.update(f).update('\0').update(crypto.createHash('sha256').update(body).digest());
 }
 return h.digest('hex');
}
a.equal(version(r.output,current),r.current);a.equal(version(prior,old),r.previous);
for(const [i,physical] of additional.entries()){const id=path.basename(physical);a.equal(id,r.previousVersions[i+1]);a.equal(version(path.dirname(path.dirname(physical)),'/_static/'+id+'/'),id);}
a.equal((r.previousVersions?.length||1),additional.length+1);
const names=spawnSync('git',['ls-files','-z'],{cwd:legacy,encoding:'utf8'}).stdout.split('\0').filter(Boolean);
const roots=new Set(['art','spr','fx','ico','mon','lobby','dungeon-world','heroes']);
let n=0;
for(const f of names){
 if(!/\.(?:js|css|json|webp|png|jpg|jpeg|svg|avif|gif|ico|ogg|mp3|wav|woff2?)$/.test(f)||f==='vercel.json'||(f.includes('/')&&!roots.has(f.split('/')[0]))||/^lobby\/art\/v3\/[^/]+\.png$/.test(f))continue;
 a.deepEqual(cache('/'+f),[fresh]);a.deepEqual(read(r.output,resolve('/'+f)),read(legacy,f));n++;
}
a.equal(n,r.legacyCount);const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
a.equal(sha(read(r.output,'index.html')),r.indexSHA);a.equal(sha(read(legacy,'index.html')),r.legacyIndexSHA);
a.deepEqual(cache('/'),[fresh]);for(const x of ['/does-not-exist.webp',old+'fake.webp',current+'lobby/art/v3/base.png','/_static/'+'0'.repeat(64)+'/fx/slash.webp']){a.equal(resolve(x),x);a.ok(!cache(x).includes(imm));}
(async()=>{
 if(base){
  const checks=[['',200,fresh],['fx/slash.webp',200,fresh],[old.slice(1)+'fx/slash.webp',200,imm],[old.slice(1)+'lobby/hub.js',200,imm],[current.slice(1)+'lobby/art/v3/base.webp',200,imm],[old.slice(1)+'notpresent.webp',404,fresh]];
  for(const [p,status,policy] of checks){
   const resp=await fetch(base+p);a.equal(resp.status,status,p);a.equal(resp.headers.get('cache-control'),policy,p);
   if(status===200){a.deepEqual(Buffer.from(await resp.arrayBuffer()),read(r.output,resolve('/'+(p||'index.html'))));const again=await fetch(base+p,{method:'HEAD',headers:{'if-none-match':resp.headers.get('etag')}});a.equal(again.status,304);}
  }
 }
 console.log(JSON.stringify({legacy:n,legacyVerified:true,current:r.current,previous:r.previous,historicalManifestReconstructed:r.previousVersions||[r.previous],loopbackHTTP:!!base}));
})().catch(e=>{console.error(e);process.exitCode=1;});

