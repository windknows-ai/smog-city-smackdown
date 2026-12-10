'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const [reportFile,legacyArg,rollbackArg,origin,rollbackOrigin]=process.argv.slice(2);
const r=JSON.parse(fs.readFileSync(reportFile,'utf8')),original=fs.realpathSync(legacyArg),deploy=fs.realpathSync(r.output),rollback=path.resolve(rollbackArg);
for(const url of [origin,rollbackOrigin].filter(Boolean))assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/$/);
const bytes=(...p)=>fs.readFileSync(path.join(...p)),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
if(!fs.existsSync(rollback)){
 fs.cpSync(deploy,rollback,{recursive:true,errorOnExist:true,force:false});
 fs.writeFileSync(path.join(rollback,'index.html'),bytes(original,'index.html'));
}
const versionDir=path.join('_static',r.version), cfg=JSON.parse(bytes(deploy,'vercel.json')),rules=cfg.headers.map(a=>[new RegExp('^'+a.source+'$'),a.headers[0].value]);
const no='no-cache, must-revalidate', imm='public, max-age=31536000, immutable';
const cacheFor=file=>rules.filter(([re])=>re.test('/'+file)).map(([,c])=>c);
const root=path.join(deploy,versionDir);
const relatives=fs.readdirSync(root,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>path.relative(root,path.join(f.parentPath,f.name)).replaceAll(path.sep,'/')).sort();
const h=crypto.createHash('sha256');
for(const rel of relatives){
 const newBytes=bytes(root,rel);h.update(rel).update('\0').update(crypto.createHash('sha256').update(newBytes).digest());assert.deepEqual(cacheFor(versionDir.replaceAll(path.sep,'/')+'/'+rel),[imm]);
 assert.deepEqual(bytes(rollback,versionDir,rel),newBytes);
}
assert.equal(h.digest('hex'),r.version);
const legacyFiles=fs.readdirSync(deploy,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>path.relative(deploy,path.join(f.parentPath,f.name)).replaceAll(path.sep,'/')).filter(f=>!f.startsWith('_static/')&&!['index.html','vercel.json'].includes(f));
for(const rel of legacyFiles){const want=bytes(original,rel);assert.deepEqual(bytes(deploy,rel),want);assert.deepEqual(bytes(rollback,rel),want);assert.deepEqual(cacheFor(rel),[no]);}
assert.equal(legacyFiles.length,r.legacyFiles);assert.equal(sha(bytes(deploy,'index.html')),r.indexSHA256);
assert.deepEqual(bytes(rollback,'index.html'),bytes(original,'index.html'));assert.deepEqual(bytes(rollback,'vercel.json'),bytes(deploy,'vercel.json'));
assert.deepEqual(cacheFor(''),[no]);assert.deepEqual(cacheFor('_static/'+r.version+'/missing.js'),[]);assert.deepEqual(cacheFor('_static/'+'0'.repeat(64)+'/roster-picker.js'),[]);
(async()=>{
 if(origin){
  const fp='_static/'+r.version+'/heroes/mbappe-cinematic.js', legacyPath='heroes/mbappe-cinematic.js';
  for(const u of [origin,rollbackOrigin].filter(Boolean)){
   const get=(url,opts={})=>fetch(u+url,opts), head=(url,headers)=>get(url,{method:'HEAD',headers});
   const [html,old,newFile,unknown]=await Promise.all([head(''),head(legacyPath),head(fp),head('_static/'+'0'.repeat(64)+'/heroes/mbappe-cinematic.js')]);
   for(const response of [html,old,newFile])assert.equal(response.status,200);
   assert.equal(html.headers.get('cache-control'),no);assert.equal(old.headers.get('cache-control'),no);
   assert.equal(newFile.headers.get('cache-control'),imm);assert.equal(unknown.status,404);assert.doesNotMatch(unknown.headers.get('cache-control')||'',/immutable/);
   assert.equal((await head('',{'if-none-match':html.headers.get('etag')})).status,304);
   assert.equal((await head(legacyPath,{'if-none-match':old.headers.get('etag')})).status,304);
   const p=await get('');assert.deepEqual(Buffer.from(await p.arrayBuffer()),bytes(u===origin?deploy:rollback,'index.html'));
  }
 }
 console.log(JSON.stringify({version:r.version,candidateAssets:relatives.length,legacyBridgeAssets:legacyFiles.length,legacyExact:true,candidateHashVerified:true,rollbackOldIndexSHA256:sha(bytes(rollback,'index.html')),rollbackPreservesCandidate:true,httpHeaderChecks:!!origin,rollbackOrigin:!!rollbackOrigin}));
})().catch(e=>{console.error(e);process.exitCode=1;});

