'use strict';
const a=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const url=process.argv[2]||'http://127.0.0.1:54290/', A=await b.newPage(),B=await b.newPage();
 for(const p of [A,B]){await p.goto(url);await p.evaluate(()=>SoloSave.ready);}
 const id=await A.evaluate(()=>{const runId=SoloSave.newRunId();const r=SoloSave.write({runId,run:{cr:1},dng:{},player:{},summary:{}},{claim:true});if(r.status!=='ok')throw Error('initial save');return runId;});
 await B.evaluate(()=>SoloSave.write({...SoloSave.read().save,run:{cr:77}},{claim:true}));
 const staleEnd=await A.evaluate(id=>SoloSave.remove(id),id);
 const still=await B.evaluate(()=>SoloSave.peek());
 a.equal(still.save?.run.cr,77,'old tab must not delete the new owner save');
 a.equal(staleEnd,false);
 a.equal(await B.evaluate(id=>SoloSave.remove(id),id),true);
 a.equal(await A.evaluate(()=>SoloSave.peek().status),'none','ended run must not revive via another tab local mirror');
 const staleWrite=await A.evaluate(runId=>SoloSave.write({runId,run:{cr:99},dng:{},player:{},summary:{}}),id);
 a.equal(staleWrite.status,'conflict');
 await A.reload();await A.evaluate(()=>SoloSave.ready);a.equal(await A.evaluate(()=>SoloSave.peek().status),'none');
 console.log('PASS stale tab cannot delete resumed run or resurrect completed run');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
