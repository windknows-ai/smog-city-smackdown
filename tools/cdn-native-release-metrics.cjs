'use strict';
const pp=require('puppeteer-core'),assert=require('node:assert/strict'),{setTimeout:sleep}=require('node:timers/promises');
const urls=process.argv.slice(2);for(const u of urls)assert.match(u,/^http:\/\/127\.0\.0\.1:\d+\/$/);
(async()=>{const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{for(const url of urls){
 const c=await b.createBrowserContext(),p=await c.newPage();await p.setViewport({width:1400,height:900});
 const errors=[],out={};p.on('pageerror',e=>errors.push(e.message));
 const phase=async(name,fn)=>{await fetch(url+'__reset');await fn();await sleep(500);out[name]=await fetch(url+'__count').then(r=>r.json());};
 const enter=async()=>{
   await p.goto(url,{waitUntil:'networkidle0'});
   await p.waitForFunction(()=>!!window.InteractiveHeroLobby&&['splash','title'].includes(G.state)); await sleep(500);
   if(await p.evaluate(()=>G.state==='splash'))await p.keyboard.press('Enter');
   await p.waitForSelector('#interactive-hero-lobby:not([hidden])');await sleep(1500);
 };
 await phase('cold HQ',enter);
 await phase('repeat HQ',enter);
 await phase('select',async()=>{
   await p.locator('#lobby-shortcut-toggle').click();await p.waitForSelector('#lobby-shortcuts:not([hidden])');
   await p.locator('[data-lobby-route=solo]').click();await p.waitForSelector('[data-lobby-solo]');await p.locator('[data-lobby-solo]').click();
   await p.waitForFunction(()=>G.state==='select'&&G.selMode==='solo');await sleep(500);
 });
 await phase('start classic and cast',async()=>{
   await p.keyboard.press('Enter');await p.waitForFunction(()=>RUNON&&G.state==='play');await p.keyboard.press('KeyQ');await sleep(750);
 });
 await phase('quiet classic (25 seconds)',async()=>{
   for(let i=0;i<5;i++){await p.keyboard.press('KeyJ');await sleep(5000);}
 });
 assert.deepEqual(errors,[]);console.log(JSON.stringify({url,out}));await c.close();
}}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
