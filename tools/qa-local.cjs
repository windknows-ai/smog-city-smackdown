'use strict';
// Run checked-in browser QA with outbound browser DNS restricted to the authorized targets.
// URL inputs are checked *before* the selected runner can open Chrome.
const {spawnSync}=require('node:child_process'),path=require('node:path'),fs=require('node:fs');
const [runner,...args]=process.argv.slice(2);
const testRoot=__dirname;
const full=path.resolve(testRoot,runner||'');
const loopback=new Set(['localhost','127.0.0.1','[::1]','candidate.invalid']);
if(!full.startsWith(testRoot+path.sep)||!/\.(?:c?js)$/.test(full)||!fs.statSync(full,{throwIfNoEntry:false})?.isFile()||full===__filename) {
 console.error('Usage: node tools/qa-local.cjs <runner.cjs> [http://127.0.0.1:port/ ...]');process.exit(2);
}
for(const arg of args)if(/^[a-z]+:\/\//i.test(arg)) {
 const u=new URL(arg);
 if(!['http:','https:'].includes(u.protocol)||!loopback.has(u.hostname)) {
   console.error('QA target refused: sustained game tests must run on localhost, never Production or Preview.');process.exit(2);
 }
}
const result=spawnSync(process.execPath,['--require',path.join(__dirname,'qa-loopback-browser.cjs'),full,...args],{stdio:'inherit',env:process.env});
if(result.error){console.error(result.error.message);process.exit(2);}
process.exit(result.status??2);
