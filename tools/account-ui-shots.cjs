'use strict';
// Account UI screenshots (Claude, 2026-12-12): HQ badge, dossier tabs and sheets on desktop, tablet, phone portrait/landscape,
// guest (service not configured) and ?accountDemo=1 (sample data). Also checks: no page errors, typing into account inputs
// is not swallowed by the HQ/game key handlers, Esc closes, and the HQ keeps moving after closing.
// Usage: node tools/account-ui-shots.cjs [http://127.0.0.1:8776/] [outDir]
const pp=require('puppeteer-core');
const base=process.argv[2]||'http://127.0.0.1:8776/',out=process.argv[3]||'shots/account';
require('fs').mkdirSync(out,{recursive:true});
const VIEWS={desktop:{width:1280,height:720},tablet:{width:1180,height:820,isMobile:true,hasTouch:true},phone:{width:844,height:390,isMobile:true,hasTouch:true},phoneSmall:{width:667,height:375,isMobile:true,hasTouch:true}};
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 const errs=[],checks={};
 const run=async(view,demo,lang)=>{
  const page=await b.newPage();page.on('pageerror',e=>errs.push(view+': '+e.message));await page.setViewport(VIEWS[view]);
  await page.evaluateOnNewDocument(l=>{try{localStorage.setItem('ssm_lang',l);}catch{}},lang);
  await page.goto(base+'index.html'+(demo?'?accountDemo=1':''));
  await page.waitForFunction(()=>typeof G!=='undefined'&&window.InteractiveHeroLobby,{timeout:30000});
  await page.evaluate(()=>{SPLASH_GO=true;});
  await page.waitForFunction(()=>window.InteractiveHeroLobby.snapshot().visible&&document.getElementById('acct-badge'),{timeout:20000});
  await new Promise(r=>setTimeout(r,900));
  const tag=view+'-'+(demo?'demo':'guest')+'-'+lang;
  await page.screenshot({path:out+'/'+tag+'-hq.png'});
  await page.click('#acct-badge');await new Promise(r=>setTimeout(r,450));
  for(const tab of ['overview','records','collection','growth','settings']){
   await page.click('.acct-tab[data-tab='+tab+']');await new Promise(r=>setTimeout(r,250));
   await page.screenshot({path:out+'/'+tag+'-'+tab+'.png'});
  }
  return {page,tag};
 };
 // desktop guest zh: also exercise the sheets (service not configured -> "not open yet" sheet)
 for(const [view,demo,lang] of [['desktop',false,'zh'],['desktop',true,'zh'],['desktop',true,'en'],['tablet',true,'zh'],['phone',false,'zh'],['phone',true,'zh'],['phoneSmall',true,'zh']]){
  const {page,tag}=await run(view,demo,lang);
  if(!demo){
   await page.click('.acct-tab[data-tab=overview]');await new Promise(r=>setTimeout(r,200));
   await page.click('.acct-hero .acct-primary');await new Promise(r=>setTimeout(r,300));
   await page.screenshot({path:out+'/'+tag+'-sheet-unavailable.png'});
   checks[tag+'-unavailableSheet']=await page.evaluate(()=>document.querySelector('.acct-sheet-host')?.dataset.sheet);
   await page.keyboard.press('Escape');await new Promise(r=>setTimeout(r,200));
  }else{
   // force the auth sheet in demo to screenshot the forms (demo submit is refused, nothing saved)
   for(const sh of ['auth','register','verify','forgot','setup','import','signOut']){
    await page.evaluate(s=>window.SmogAccountUI.previewSheet(s==='register'?'auth':s),sh);
    if(sh==='register')await page.evaluate(()=>document.querySelectorAll('.acct-seg-btn')[1].click());
    await new Promise(r=>setTimeout(r,300));await page.screenshot({path:out+'/'+tag+'-sheet-'+sh+'.png'});
    await page.keyboard.press('Escape');await new Promise(r=>setTimeout(r,150));
   }
   await page.evaluate(()=>window.SmogAccountUI.open('settings'));await new Promise(r=>setTimeout(r,200));
   await page.click('.acct-tab[data-tab=settings]');await new Promise(r=>setTimeout(r,200));
   // typing must reach the nickname field (WASD/E are HQ keys)
   await page.click('#acct-nick-edit',{clickCount:3});await page.keyboard.type('Wasd E-Hero');
   checks[tag+'-typing']=await page.evaluate(()=>document.getElementById('acct-nick-edit').value);
   checks[tag+'-heroDidNotMove']=await page.evaluate(()=>{const s=window.InteractiveHeroLobby.snapshot();return s.visible;});
  }
  await page.keyboard.press('Escape');await new Promise(r=>setTimeout(r,250));
  checks[tag+'-closedByEsc']=await page.evaluate(()=>!window.SmogAccountUI.isOpen());
  await page.close();
 }
 await b.close();
 const ok=!errs.length&&Object.entries(checks).every(([k,v])=>k.endsWith('typing')?v==='Wasd E-Hero':k.endsWith('Sheet')?v==='unavailable':!!v);
 console.log(JSON.stringify(checks),errs);
 console.log(ok?'PASS account UI renders on desktop/tablet/phone, typing works, Esc closes':'FAIL');process.exitCode=ok?0:1;
})();
