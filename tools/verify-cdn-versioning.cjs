'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const fixtures=fs.mkdtempSync(path.join(process.argv[2]||require('node:os').tmpdir(),'smog-cdn-roll-'));
const input=path.join(fixtures,'source');fs.mkdirSync(path.join(input,'fx'),{recursive:true});
fs.writeFileSync(path.join(input,'index.html'),'<!doctype html><head><script src="game.js"></script>');
fs.writeFileSync(path.join(input,'game.js'),'window.RELEASE=1;');
fs.writeFileSync(path.join(input,'fx/test.webp'),Buffer.from('v1'));
function build(target,...prior){
 const out=path.join(fixtures,target), r=spawnSync(process.execPath,[path.join(__dirname,'build-cdn-artifact.cjs'),input,out,...prior],{encoding:'utf8'});
 return [r, out, r.status===0?JSON.parse(r.stdout).release:null];
}
const [r1,one,v1]=build('one');assert.equal(r1.status,0,r1.stderr);
const [repro,,same]=build('same');assert.equal(repro.status,0,repro.stderr);assert.equal(v1,same);
fs.writeFileSync(path.join(input,'game.js'),'window.RELEASE=2;');
const [r2,two,v2]=build('two',one);assert.equal(r2.status,0,r2.stderr);assert.notEqual(v1,v2);
assert.ok(fs.readFileSync(path.join(two,'index.html'),'utf8').includes('/_static/'+v2+'/'));
const policies=JSON.parse(fs.readFileSync(path.join(two,'vercel.json'),'utf8')).headers;
function flags(p){return policies.filter(x=>new RegExp('^'+x.source+'$').test(p)).map(x=>x.headers[0].value);}
const k='public, max-age=31536000, immutable';
assert.deepEqual(flags('/'),['no-cache, must-revalidate']);assert.deepEqual(flags('/game.js'),['no-cache, must-revalidate']);
assert.deepEqual(flags('/_static/'+v2+'/game.js'),[k]);assert.deepEqual(flags('/_static/'+v1+'/game.js'),[k]);
assert.deepEqual(flags('/_static/'+v1+'/does-not-exist.js'),[]);assert.deepEqual(flags('/_static/'+'0'.repeat(64)+'/game.js'),[]);
assert.equal(fs.readFileSync(path.join(two,'_static',v1,'game.js'),'utf8'),'window.RELEASE=1;');
assert.equal(fs.readFileSync(path.join(two,'_static',v2,'game.js'),'utf8'),'window.RELEASE=2;');
fs.writeFileSync(path.join(one,'_static',v1,'game.js'),'not same bytes');
const [tampered]=build('tampered',one);assert.notEqual(tampered.status,0);assert.match(tampered.stderr,/incorrect immutable content/);
console.log(JSON.stringify({stableBytesSameURL:true,changedBytesNewURL:true,previousVerifiedBytesPreserved:true,unknownAbsentNeverImmutable:true,tamperingRejected:true}));
