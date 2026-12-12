'use strict';
const a=require('node:assert/strict'),fs=require('node:fs'),p=require('node:path'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:54290/',out=process.argv[3]||'shots/solo-ui';
fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{for(const [name,width,height,isMobile] of [['desktop',1280,720,false],['mobile',844,390,true]]){
 const c=await b.createBrowserContext(),page=await c.newPage(),errs=[];await page.setViewport({width,height,isMobile,hasTouch:isMobile,isLandscape:true});
 page.on('pageerror',e=>errs.push(e.message));
 const shot=async (sel,n)=>{await page.waitForSelector(sel,{visible:true,timeout:15000});a.equal(await page.$eval(sel,e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&r.left>=-1&&r.top>=-1;}),true,n+' clipped');await page.screenshot({path:p.join(out,name+'-'+n+'.png')});};
 await page.goto(url+'?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&dungeonHero=tesla&fromInteractiveLobby=1&dungeonReplace=1');
 await page.waitForFunction(()=>G.state==='play'&&DungeonWorld.active()&&SoloSave.peek().status==='ok');
 await page.keyboard.press('Escape');await shot('#dngSaveQuit','pause-save');
 if(isMobile){await page.waitForSelector('#tc .menu:not([hidden]) button',{visible:true});await page.tap('#tc .menu:not([hidden]) button:first-child');}else await page.keyboard.press('Escape');await page.waitForFunction(()=>G.state==='play'&&document.elementFromPoint(65,innerHeight-29)?.id==='lobby-return-from-preview');if(isMobile)await page.tap('#lobby-return-from-preview');else await page.click('#lobby-return-from-preview');await shot('[data-lobby-return-save]','return-dialog');
 await page.click('[data-lobby-return-cancel]');await page.waitForFunction(()=>G.state==='play');await page.keyboard.press('Escape');await page.waitForFunction(()=>G.state==='pause');
 // Return/continuation semantics are verified separately in the recorded browser test.
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
 await page.waitForFunction(()=>typeof G!=='undefined'&&['splash','title'].includes(G.state));if(await page.evaluate(()=>G.state==='splash'))await page.keyboard.press('Enter');
 await page.waitForSelector('#interactive-hero-lobby:not([hidden])',{timeout:20000});
 await page.click('#lobby-shortcut-toggle');await page.click('[data-lobby-route=solo]');
 await shot('[data-lobby-continue]:enabled','portal-continue');
 a.ok((await page.$eval('[data-lobby-continue-note]',e=>e.textContent)).includes('1-1'));
 await page.click('#lobby-actions button[data-lobby-connected]');await shot('[data-lobby-replace]','replace-confirm');
 a.deepEqual(errs,[]);await c.close();console.log('PASS',name,width,height,'pause, return dialog, portal continue, replace');
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
