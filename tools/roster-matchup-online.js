'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53054/';
(async()=>{
 const browser=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  for(const [defender,attacker,key,distance,style,slot] of [
   ['greta','lubu','f',170,'half-front','beam'],
   ['gojo','naruto','e',140,'mitigate','root'],
   ['qin','hawking','e',145,'shield','root'],
  ]){
   const contexts=await Promise.all([browser.createBrowserContext(),browser.createBrowserContext()]),errors=[];
   try{
    const [host,guest]=await Promise.all(contexts.map(a=>a.newPage()));
    const both=(fn,...args)=>Promise.all([host,guest].map(p=>p.waitForFunction(fn,{timeout:10000},...args)));
    for(const page of [host,guest]){page.on('pageerror',e=>errors.push(e.message));await page.goto(url);}
    await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.code&&NET.room,{timeout:15000});
    await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));
    await guest.waitForFunction(()=>NET.hostPeer,{timeout:15000});
    await guest.evaluate(id=>{MYLINE=[id];sendLine();},attacker);
    await host.evaluate(id=>{MYLINE=[id];sendLine();RULES.mode=1;RULES.fmt=1;RULES.time=180;RULES.haz=0;syncPVP();},defender);
    await new Promise(r=>setTimeout(r,750));await host.evaluate(()=>startRoom());
    await both((a,b)=>G.pvp?.st==='fight'&&G.players[0]?.cls===a&&G.players[1]?.cls===b,defender,attacker);
    await host.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:6000});
    const proof=[];
    for(const defend of [false,true]){
     await host.waitForFunction(()=>G.frame>=(G.cineNext||0),{timeout:10000});
     await host.evaluate((dist,slot)=>{
      G.hk=[];G.proj=[];G.truck=null;G.pvp.chaos=false;G.hitstop=0;
      const [d,a]=G.players,y=(GT+GB)/2;
      const template={y,z:0,vx:0,vy:0,vz:0,inv:0,rooted:0,pinUntil:0,stun:0,hardStun:0,barrier:0,barrierT:0,state:'idle',t:0,hp:800,maxHp:800,ncombo:0,pc:0,pcT:0,meter:200};
      Object.assign(d,template,{x:340,face:1,greHold:null,gojoWard:0});Object.assign(a,template,{x:340+dist,face:-1});
      d.cds.vac=0;a.cds[slot]=0;pst(a).casts[SLOTS.indexOf(slot)]=0;
     },distance,slot);
     await both(d=>G.players[0]?.hp===800&&G.players[1]?.x===340+d,distance);
     let shieldBefore=0;
     if(defend){
      await host.keyboard.press('r');
      await host.waitForFunction(style=>{
       const d=G.players[0];
       return style==='half-front'?d.greHold?.b===1:style==='mitigate'?d.gojoWard>G.frame:d.barrier>0;
      },{timeout:4500},style);
      shieldBefore=await host.evaluate(()=>G.players[0].barrier);
     }
     await guest.keyboard.press(key);
     await host.waitForFunction(s=>pst(G.players[1]).casts[SLOTS.indexOf(s)]===1&&!pvpCinematicView(),{timeout:10000},slot);
     const f0=await host.evaluate(()=>G.frame);
     await host.waitForFunction(f=>G.frame>=f+96,{timeout:6500},f0);
     const {loss,hp,shield}=await host.evaluate(()=>{const d=G.players[0];return {loss:800-d.hp,hp:d.hp,shield:d.barrier};});
     await guest.waitForFunction(hp=>Math.abs(G.players[0]?.hp-hp)<=.5,{timeout:4500},hp);
     proof.push({loss,shieldBefore,shield});
    }
    assert.deepEqual(errors,[]);
    assert.ok(proof[0].loss>1&&proof[1].loss<proof[0].loss*.83,JSON.stringify({defender,attacker,proof}));
    if(style==='half-front')assert.ok(Math.abs(proof[1].loss-proof[0].loss*.5)<.2,JSON.stringify(proof));
    if(style==='shield')assert.ok(proof[1].loss<.01&&proof[1].shieldBefore>proof[1].shield,JSON.stringify(proof));
    console.log('PASS two live peers '+defender+' vs '+attacker+' '+JSON.stringify(proof));
   }finally{await Promise.all(contexts.map(c=>c.close()));}
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
