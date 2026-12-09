'use strict';
// Two browser clients and a real room. The host button is aligned to the arrival
// of a genuine guest button, not to fabricated packets or mocked network state.
const assert=require('node:assert/strict'), pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53053/';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const errors=[];
  async function open(){const p=await(await b.createBrowserContext()).newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.waitForFunction(()=>CINE_ART.naiwa&&CINE_ART.qin);return p;}
  const h=await open(),g=await open(), pages=[h,g];
  const all=(f,...args)=>Promise.all(pages.map(p=>p.waitForFunction(f,{timeout:15000},...args)));
  const code=await h.evaluate(async()=>{netHost();return await new Promise((resolve,reject)=>{const t=setInterval(()=>{if(NET.room&&NET.code){clearInterval(t);resolve(NET.code)}},40);setTimeout(()=>{clearInterval(t);reject(Error('room timeout'))},16000);});});
  await g.evaluate(c=>netJoin(c),code);
  await g.waitForFunction(()=>NET.hostPeer,{timeout:18000});
  await g.evaluate(()=>{MYLINE=['naiwa'];sendLine();});
  await h.evaluate(()=>{MYLINE=['qin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.time=180;syncPVP();});
  await new Promise(r=>setTimeout(r,800));await h.evaluate(()=>startRoom());
  await all(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='naiwa');
  await h.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:10000});
  for(const p of pages)await p.evaluate(()=>{
   window.proof={cues:{},labels:{},closed:0};
   const original=render;render=function(){
    const c=pvpCinematicView();
    if(c){
     const row=proof.cues[c.id]??(proof.cues[c.id]={slot:c.slot,player:c.player,duration:c.duration,positions:[],frame:[G.frame,G.pvp.time]});
     row.peak=Math.max(row.peak||0,c.progress);
    }
    return original();
   };
   const drawName=drawPvpSkillName;
   drawPvpSkillName=function(c){
    const old=ctx.fillText, seen=[];
    ctx.fillText=function(str,...a){seen.push(str);return old.call(this,str,...a);};
    try{return drawName(c);}finally{ctx.fillText=old;if(c&&seen.length>=2)proof.labels[c.id]=seen.at(-1);}
   };
  });
  await h.evaluate(()=>{
   const old=applyNetInput;applyNetInput=function(d, packet, peer){
    const r=old(d,packet,peer);
    if(window.align&&d.pressed[align.guest]&&peer===G.players[1].peer){devPress(DEV.solo,align.host);window.align=null;}
    return r;
   };
  });
  const cases=[['beam','ult',1],['ult','beam',0],['beam','beam',0],['ult','ult',0]];
  const selected=process.argv[3]===undefined?cases.slice(0,2):[cases[Number(process.argv[3])]];
  for(const [host,guest,winner] of selected){
   await h.waitForFunction(()=>!G.cine&&G.frame>=(G.cineNext||0)&&G.players.every(p=>p.state==='idle'),{timeout:18000});
   const mark=await h.evaluate((host,guest)=>{
    const y=(GT+GB)/2;
    G.hk=[];G.hitstop=0;G.truck=null;
    G.players.forEach((p,i)=>{Object.assign(p,{x:410+160*i,y,face:i? -1:1,inv:0,hp:650,maxHp:650,barrier:0,barrierT:0,z:0,vx:0,vy:0,pinUntil:0,recoilT:0,ultCool:0,ultRecovery:0,meter:180});p.cds.beam=0;});
    window.align={host,guest};return {last:CINE_SEQ,casts:G.players.map(p=>[...pst(p).casts])};
   },host,guest);
   await g.waitForFunction(()=>!pvpCinematicView()&&G.players[0].hp===650&&G.players[1].hp===650,{timeout:10000});
   await g.evaluate(key=>{devRelease(DEV.solo,key);devPress(DEV.solo,key)},guest);
   await all((seq,slot,winner)=>{const c=pvpCinematicView();return c?.id>seq&&c.slot===slot&&c.player===winner&&c.progress>=.18;},mark.last,host==='ult'||guest==='ult'?'ult':'beam',winner);
   const id=await h.evaluate(()=>G.cine.id);
   const read=p=>p.evaluate(()=>{const c=pvpCinematicView();return [c?.id,c?.progress,G.frame,G.pvp.time];});
   const before=await Promise.all(pages.map(read));
   // A fresh guest Q pressed while already frozen must not replay after release.
   await g.evaluate(()=>{devRelease(DEV.solo,'gale');devPress(DEV.solo,'gale');});
   await h.waitForFunction(()=>pvpCinematicView()?.progress>.65,{timeout:7000});
   const during=await Promise.all(pages.map(read));
   for(let i=0;i<2;i++){assert.equal(before[i][0],id);assert.equal(during[i][0],id);assert.ok(during[i][1]>before[i][1]);assert.deepEqual(during[i].slice(2),before[i].slice(2));}
   await g.evaluate(()=>devRelease(DEV.solo,'gale'));
   await all(seq=>!pvpCinematicView()&&proof.labels[seq]&&proof.cues[seq].peak>.65,id).catch(async error=>{
    for(const page of pages){const state=await page.evaluate(()=>({cue:pvpCinematicView(),state:G.state,labels:proof.labels,count:Object.keys(proof.cues)}));console.error(state);}
    throw error;
   });
   await h.waitForFunction((s,f)=>G.frame>f+65&&CINE_SEQ===s,{timeout:10000},id,before[0][2]);
   const stats=await h.evaluate(()=>G.players.map(p=>[...pst(p).casts]));
   const diff=stats.map((row,i)=>row.map((n,k)=>n-(mark.casts[i][k]||0)));
   const wanted=[host,guest].map(s=>[0,0,0,Number(s==='beam'),Number(s==='ult')]);
   assert.deepEqual(diff,wanted,'duplicate, lost or replayed cast');
   const obs=await Promise.all(pages.map(p=>p.evaluate(seq=>({title:proof.labels[seq],duration:proof.cues[seq].duration,health:G.players.map(p=>p.hp)}),id)));
   assert.equal(obs[0].title,obs[1].title);assert.equal(obs[0].duration,obs[1].duration);
   for(let i=0;i<2;i++)assert.ok(Math.abs(obs[0].health[i]-obs[1].health[i])<=.2,'peer health mismatch');
   console.log(JSON.stringify({host,guest,winner,id,diff,result:obs[0]}));
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
