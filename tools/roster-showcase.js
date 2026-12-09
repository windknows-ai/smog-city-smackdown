
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53054/';
(async()=>{
 const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.setViewport({width:1440,height:900});await p.goto(url);
 const mode=s=>p.waitForFunction(x=>{const r=document.querySelector('#smog-roster');return r&&!r.hidden&&r.dataset.mode===x;},{timeout:5000},s);
 await p.keyboard.press('Enter');await p.waitForFunction(()=>G.state==='title');
 const at=async(x,y)=>p.$eval('canvas',(c,x,y)=>{const a=c.getBoundingClientRect();return [a.left+x*a.width/960,a.top+y*a.height/540];},x,y);
 await p.mouse.move(...await at(150,294));await mode('showcase');
 const s=await p.evaluate(()=>{
  const q=s=>document.querySelector(s), w=q('.roster-window'),r=q('#smog-roster'),card=q('.roster-card'),a=q('canvas').getBoundingClientRect(),rr=r.getBoundingClientRect();
  return {count:document.querySelectorAll('.roster-card').length,columns:getComputedStyle(q('.roster-grid')).gridTemplateColumns.split(' ').length,scroll:w.scrollHeight>w.clientHeight,clip:getComputedStyle(card).clipPath,x:rr.left-a.left,y:rr.top-a.top,sx:a.width/960,sy:a.height/540};
 });
 assert.equal(s.count,51);assert.equal(s.columns,3);assert(s.scroll);assert(s.clip.startsWith('polygon'));assert(Math.abs(s.x-392*s.sx)<1&&Math.abs(s.y-156*s.sy)<1);
 await p.mouse.move(...await at(812,343));await p.mouse.wheel({deltaY:360});await p.waitForFunction(()=>document.querySelector('.roster-window').scrollTop>100);
 const selected=await p.evaluate(()=>{
  const w=document.querySelector('.roster-window').getBoundingClientRect();
  const hit=[...document.querySelectorAll('.roster-card')].find(c=>{const r=c.getBoundingClientRect();return r.top>w.top+2&&r.bottom<w.bottom-2;});
  return hit?.dataset.hero||hit?.dataset.id;
 });
 assert(selected);await p.click('.roster-card[data-hero="'+selected+'"],.roster-card[data-id="'+selected+'"]');
 await p.waitForFunction(id=>document.querySelector('#smog-roster').dataset.hero===id,{},selected);
  await p.click('#smog-roster [data-preview] button:last-child');
 await p.waitForFunction(()=>document.querySelector('.roster-stats').textContent.startsWith('PvP'));
 await p.waitForFunction(()=>{const w=document.querySelector('.roster-window').getBoundingClientRect();return [...document.querySelectorAll('.roster-card img')].filter(i=>{const r=i.getBoundingClientRect();return r.top>w.top && r.bottom<w.bottom;}).every(i=>i.complete&&i.naturalWidth);});
 await new Promise(r=>setTimeout(r,420));
 if(process.argv[3])await p.screenshot({path:process.argv[3]});
 await p.click('.roster-cta');await mode('heroes');assert.equal(await p.$eval('#smog-roster',r=>r.dataset.hero),selected);
 await p.click('.roster-bottom .roster-options button');await p.waitForFunction(()=>G.state==='dex');
 assert.equal(await p.evaluate(()=>CLASS_ORDER[DEX.i]),selected);
 await p.keyboard.press('Escape');await mode('heroes');await p.keyboard.press('Escape');await mode('showcase');
 assert.equal(await p.$eval('#smog-roster',r=>r.dataset.hero),selected);
 await p.mouse.move(...await at(150,175));await p.waitForFunction(()=>document.querySelector('#smog-roster').hidden&&G.menuSel===0);
 await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2});await p.reload();await p.keyboard.press('Enter');await p.waitForFunction(()=>G.state==='title');
 await p.touchscreen.tap(...await at(150,294));await mode('heroes');
 assert.equal(await p.$eval('.roster-grid',r=>getComputedStyle(r).gridTemplateColumns.split(' ').length),3);
 assert.deepEqual(errors,[]);console.log('PASS title hover, embedded 51-card rail and scrolling, selection retained, full codex round trip, menu unobstructed, phone entry');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});