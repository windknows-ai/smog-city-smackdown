'use strict';
const pp=require('puppeteer-core'),A=require('node:assert/strict');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.stack));
  await p.setViewport({width:430,height:932,isMobile:true,hasTouch:true,deviceScaleFactor:2});
  if(process.env.NW_RALLY_CSS_FIXTURE==='1'){
   // Some generic static fixture servers send .css as octet-stream. Supply the exact
   // repository CSS bytes with correct metadata; browser interactions remain real.
   const css=require('node:fs').readFileSync(require('node:path').join(__dirname,'..','roster-picker.css'));
   await p.setRequestInterception(true);
   p.on('request',r=>r.url().endsWith('/roster-picker.css')?r.respond({status:200,contentType:'text/css; charset=utf-8',body:css}):r.continue());
  }
  await p.goto('http://127.0.0.1:53182/?newKits=rally');
  await p.evaluate(()=>openSelect('training'));
  const out=[];
  for(const id of ['lindan','leechongwei']){
   const sel='button.roster-card[data-hero="'+id+'"]';await p.waitForSelector(sel,{visible:true});
   const rect=await p.$eval(sel,e=>{e.scrollIntoView({block:'center',inline:'nearest'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};});
   await p.touchscreen.tap(rect.x,rect.y);
   await p.waitForFunction(id=>CLASS_ORDER[SEL.i]===id,{timeout:5000},id);
   out.push(await p.evaluate(()=>CLASS_ORDER[SEL.i]));
  }
  A.deepEqual(errors,[]);A.deepEqual(out,['lindan','leechongwei']);
  console.log('PASS both private roster cards select via emulated Chromium touch; combat touch input not supplied by baseline');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
