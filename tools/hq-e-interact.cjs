'use strict';
// HQ: walk up to the portal and press E (was X) -> the portal card opens; X no longer does anything.
// Usage: node tools/hq-e-interact.cjs [http://127.0.0.1:8775/]
const pp=require('puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const base=process.argv[2]||'http://127.0.0.1:8775/';
(async()=>{
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const page=await b.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));await page.setViewport({width:1280,height:720});
  await page.goto(base);await page.waitForFunction(()=>typeof G!=='undefined'&&['splash','title'].includes(G.state));
  if(await page.evaluate(()=>G.state==='splash'))await page.keyboard.press('Enter');
  await page.waitForSelector('#interactive-hero-lobby:not([hidden])',{timeout:20000});await sleep(800);
  let near=null;
  for(const [key,ms] of [['KeyW',2600],['KeyD',400],['KeyA',800],['KeyW',600]]){
   await page.keyboard.down(key);await sleep(ms);await page.keyboard.up(key);await sleep(150);
   near=await page.evaluate(()=>InteractiveHeroLobby.snapshot().near);if(near)break;
  }
  const prompt=await page.$eval('#lobby-nearby',e=>({hidden:e.hidden,text:e.textContent})).catch(()=>null);
  await page.keyboard.press('KeyX');await sleep(300);
  const afterX=await page.evaluate(()=>!document.querySelector('#lobby-actions').hidden||G.state!=='title');
  await page.keyboard.press('KeyE');await sleep(400);
  const afterE=await page.evaluate(()=>{const m=document.querySelector('#lobby-actions');return {open:!m.hidden||G.state!=='title',kind:!m.hidden?m.dataset.kind:G.state};});
  const keysHint=await page.$eval('#interactive-hero-lobby header p',e=>e.textContent).catch(()=>'');
  console.log(JSON.stringify({near,prompt,afterX,afterE,keysHint}),errs);
  const ok=!!near&&!afterX&&afterE.open&&/E/.test(prompt?.text||'')&&!errs.length;
  console.log(ok?'PASS HQ interact is E':'FAIL');if(!ok)process.exitCode=1;
 }finally{await b.close();}
})();
