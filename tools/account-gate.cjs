const pp=require('puppeteer-core');// Check-in gate: blocks Esc/WASD, guest closes it, stays closed, skipped for automation unless ?accountGate=1. Usage: node tools/account-gate.cjs <base url> [shots dir]
const base=(process.argv[2]||'http://127.0.0.1:8776/').replace(/index.html.*$/,'').replace(/\/?$/,'/'),out=process.argv[3];
(async()=>{const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});const errs=[],r={};
for(const [tag,vp,lang] of [['desk',{width:1280,height:720},'zh'],['deskEn',{width:1280,height:720},'en'],['phone',{width:844,height:390,isMobile:true,hasTouch:true},'zh'],['tablet',{width:1180,height:820,isMobile:true,hasTouch:true},'zh']]){
 const page=await b.newPage();page.on('pageerror',e=>errs.push(tag+': '+e.message));await page.setViewport(vp);
 await page.evaluateOnNewDocument(l=>{try{localStorage.setItem('ssm_lang',l);}catch{}},lang);
 await page.goto(base+'index.html?accountGate=1');await page.waitForFunction(()=>typeof G!=='undefined'&&window.SmogAccountUI);
 await page.evaluate(()=>{SPLASH_GO=true;});
 await page.waitForFunction(()=>window.SmogAccountUI.gateOpen(),{timeout:8000});await new Promise(r=>setTimeout(r,700));
 if(out)await page.screenshot({path:out+'/gate-'+tag+'.png'});
 if(tag==='desk'){
  // Esc and WASD must not close it or move the hero
  const x0=await page.evaluate(()=>window.InteractiveHeroLobby.snapshot().x);
  await page.keyboard.press('Escape');await page.keyboard.down('d');await new Promise(r=>setTimeout(r,500));await page.keyboard.up('d');
  r.stillOpenAfterEsc=await page.evaluate(()=>window.SmogAccountUI.gateOpen());
  r.heroStill=x0===await page.evaluate(()=>window.InteractiveHeroLobby.snapshot().x);
  await page.click('.acct-gate-guest');await new Promise(r=>setTimeout(r,400));
  r.closedByGuest=!await page.evaluate(()=>window.SmogAccountUI.gateOpen());

  await page.keyboard.down('d');await new Promise(r=>setTimeout(r,500));await page.keyboard.up('d');
  r.heroMovesAfter=x0!==await page.evaluate(()=>window.InteractiveHeroLobby.snapshot().x);
  await page.click('#acct-badge');await new Promise(r=>setTimeout(r,300));await page.keyboard.press('Escape');await new Promise(r=>setTimeout(r,300));
  r.gateNotBackAfterGuest=!await page.evaluate(()=>window.SmogAccountUI.gateOpen());
 }
 await page.close();
}
// normal automated run (no ?accountGate) must not show it
const p=await b.newPage();await p.goto(base+'index.html');await p.waitForFunction(()=>typeof G!=='undefined'&&window.SmogAccountUI);await p.evaluate(()=>{SPLASH_GO=true;});await new Promise(r=>setTimeout(r,2000));
r.skippedForAutomation=!await p.evaluate(()=>window.SmogAccountUI.gateOpen());
const ok=!errs.length&&Object.values(r).every(Boolean);console.log(JSON.stringify(r),errs);console.log(ok?'PASS check-in gate is mandatory, guest entry works':'FAIL');process.exitCode=ok?0:1;await b.close();})();
