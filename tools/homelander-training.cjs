'use strict';
const A=require('node:assert/strict'), pp=require('puppeteer-core');
const url='http://127.0.0.1:53223/';
(async()=>{
 const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await b.newPage(), errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await page.goto(url);const roster=await page.evaluate(()=>CLASS_ORDER.slice());A.equal(roster.length,51);
  await page.goto(url+'?debut=homelander');A.deepEqual(await page.evaluate(()=>CLASS_ORDER.filter(x=>x!=='homelander')),roster);
  const result=await page.evaluate(()=>{
   const norm=d=>+d.toFixed(4);
   function setup(dx,dy,pvp=true){
    toTitle();startTraining('homelander',pvp);
    const p=G.players[0],q=G.training.target,y=(GT+GB)/2;
    Object.assign(G.training,{invincible:false,freeEnergy:false,noCooldown:false,sparring:false,collapsed:true,level:1});
    for(const e of [p,q])Object.assign(e,{x:e===p?350:350+dx,y:y+(e===p?0:dy),z:0,face:e===p?1:-1,hp:500,maxHp:500,meter:e===p?245:0,inv:0,vx:0,vy:0,vz:0,state:'idle',t:0,guard:0,barrier:0});
    q.el=elOf(p);
    return [p,q,y];
   }
   const advance=n=>{for(let j=0;j<n;j++)step();};
   function cast(slot,dx,dy,versus,n,motion){
    const [p,q]=setup(dx,dy,versus);for(const k of ['ult','up','down'])devRelease(DEV.solo,k);devPress(DEV.solo,slot);p.buf[slot]=6;
    let cost=0,frames=0,pauses=0,focus=0;
    for(let j=0;j<n;j++){
     motion?.(p,q,j);const v=p.meter;step();if(!cost&&p.meter<v)cost=norm(v-p.meter);
     if(p.hl?.u?.started)frames++;
     if(pvpCinematicView())pauses++;
     if(G.hk.some(o=>o.r===6&&o.kind==='hl-art'))focus++;
    }
    return {loss:norm(500-q.hp),f:frames,cost,pauses,focus,guard:hkTaken(p),guardPv:norm(sigHurt(p,10)),state:p.state,heat:p.hl?.heat,x:p.x,y:p.y};
   }
   const out={};
   for(const pvp of [true,false])out[pvp?'PvP':'PvE']={Q:cast('gale',112,0,pvp,36),E:cast('root',120,0,pvp,38),R:cast('vac',44,0,pvp,40),F:cast('beam',96,0,pvp,65),I:cast('ult',131,0,pvp,180)};
   out.dodgeF=cast('beam',96,0,true,65,(p,q)=>{q.state='dash';q.t=3;q.vx=0;q.vy=0;q.inv=0;q.x=p.x+96;q.y=p.y;});
   out.dodgeE=cast('root',110,0,true,42,(p,q)=>{q.state='dash';q.t=3;q.vx=0;q.vy=0;q.inv=0;q.x=p.x+96;q.y=p.y;});
   out.escapeF=cast('beam',96,0,true,65,(p,q,j)=>{if(p.state==='cast'&&p.t>5)q.y=p.y+75;});
   out.foreignI=cast('ult',127,100,true,170,(p,q,j)=>{if(j>29)q.y=p.y;});
   out.shortI=cast('ult',127,0,true,170,(p,q,j)=>{if(j>=37)devRelease(DEV.solo,'ult');});
   out.steerI=cast('ult',170,0,true,164,(p,q,j)=>{if(j>=27)devPress(DEV.solo,'down');});
   out.wide=cast('beam',96,22,true,72,(p,q,j)=>{if(j<5)p.hl.heat=70;});
   out.narrow=cast('beam',96,22,true,72);
   return out;
  });
  console.log(JSON.stringify(result,null,2));A.deepEqual(errors,[]);
  const close=(x,y)=>A.ok(Math.abs(x-y)<.051,`${x} != ${y}`);
  const targets={PvP:[7,8.5,10,14,32],PvE:[8,10,6,16,32]};
  for(const [mode,v] of Object.entries(targets))Object.values(result[mode]).forEach((d,i)=>close(d.loss,v[i]));
  A.equal(result.PvP.I.cost,120);A.equal(result.PvE.I.cost,100);A.equal(result.PvP.F.cost,50);A.equal(result.PvE.F.cost,50);
  A.ok(result.PvP.F.pauses>0&&result.PvE.F.pauses===0);A.equal(result.PvE.I.focus,0);close(result.PvP.R.guardPv,7.5);
  close(result.dodgeF.loss,14);close(result.dodgeE.loss,0);close(result.escapeF.loss,0);close(result.foreignI.loss,0);
  A.ok(result.shortI.loss>0&&result.shortI.loss<32&&result.shortI.state==='idle');
  A.ok(result.steerI.loss>=3.2&&result.steerI.loss<32);close(result.wide.loss,14);close(result.narrow.loss,0);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
