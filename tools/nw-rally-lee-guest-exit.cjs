'use strict';
const assert=require('node:assert/strict'), pp=require('puppeteer-core');
const {origin,pinLocalCandidate,watchArt,artMark,actualArt}=require('./nw-rally-linked-art.cjs');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 try{
  const pages=[],errors=[];
  for(let i=0;i<2;i++){
   const p=await(await b.createBrowserContext()).newPage();pages.push(p);p.on('pageerror',e=>errors.push(e.message));
   await pinLocalCandidate(p);await watchArt(p);await p.goto(origin+'?newKits=rally');await p.keyboard.press('Enter');
  }
  const [h,g]=pages;
  const wait=(p,f,...a)=>p.waitForFunction(f,{timeout:15000,polling:25},...a);
  const both=(f,...a)=>Promise.all(pages.map(p=>wait(p,f,...a)));
  await h.evaluate(()=>netHost());await wait(h,()=>NET.room&&NET.code);
  await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await wait(g,()=>NET.hostPeer);
  await g.evaluate(()=>{MYLINE=['leechongwei'];sendLine();});
  await wait(h,()=>G.players[1]?.pkRaw?.[0]==='leechongwei');
  await h.evaluate(()=>{MYLINE=['lindan'];sendLine();Object.assign(RULES,{mode:1,fmt:1,time:170,haz:0,can:0,dmg:100,hp:100,en:0});syncPVP();startRoom();});
  await both(()=>G.pvp?.st==='fight'&&G.players[0].cls==='lindan'&&G.players[1].cls==='leechongwei');
  await h.evaluate(()=>{
   const p=G.players[1];p.meter=160;p.ultCool=0;
   window.guestLeeExit=null;
   const tick=ultTick0;
   ultTick0=function(){
    const a=ME, trace=a===p&&a.state==='ult'&&a.t>=ultDur(a);
    const before=trace?[G.frame,a.state,a.t,a.inv]:null;
    tick();
    if(trace)guestLeeExit={before,after:[G.frame,a.state,a.t,a.inv],ordinary:pvpHittable(a)};
   };
  });
  const mark=await artMark(pages);await g.bringToFront();await g.keyboard.press('i',{delay:65});
  const paint=await actualArt(pages,['leechongwei_i.webp'],mark);
  await wait(h,()=>guestLeeExit!==null);
  const r=await h.evaluate(()=>guestLeeExit);
  assert.deepEqual(r.before.slice(1),['ult',19,0]);
  assert.deepEqual(r.after.slice(1),['idle',0,0]);assert.equal(r.ordinary,true);
  await both(()=>G.players[1].state==='idle'&&G.players[1].inv===0);
  assert.deepEqual(errors,[]);console.log('LEE guest casts monitor and exits vulnerable '+JSON.stringify({r,paint}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
