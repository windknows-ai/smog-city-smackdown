'use strict'; // Usage: node tools/account-badge-resize.cjs <loopback-url>
const pp=require('puppeteer-core'),a=require('node:assert/strict');
(async()=>{const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 for(const [w,h] of [[1280,720],[1180,820],[844,390]]){
  const p=await b.newPage();await p.setViewport({width:w,height:h});await p.goto(process.argv[2]);await p.waitForFunction(()=>typeof G!=='undefined');
  if(await p.evaluate(()=>G.state==='splash'))await p.keyboard.press('Enter');
  await p.waitForSelector('#acct-badge .acct-badge-cta');await new Promise(r=>setTimeout(r,300));
  const result=await p.evaluate(async()=>{const badge=document.querySelector('#acct-badge'),toggle=document.querySelector('#lobby-shortcut-toggle');
    const gap=()=>toggle.getBoundingClientRect().left-badge.getBoundingClientRect().right;const before=gap();
    toggle.style.setProperty('min-width','160px','important');await new Promise(r=>setTimeout(r,1000));return {before,after:gap()};
  });
  a.ok(result.before>=9&&result.after>=9,JSON.stringify(result));await p.close();console.log('PASS badge remains separated after late shortcut resize',w,h,result);
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
