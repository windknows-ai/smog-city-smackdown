'use strict';
const assert = require('node:assert/strict');
const fs=require('node:fs/promises'),path=require('node:path'),pp=require('puppeteer-core');
const visual=process.argv.includes('--visual');
const candidate=process.cwd(), baseline=path.resolve(process.argv[2]||'../smog-hq-production');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
(async()=>{
const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const errors=[];
 async function run(root){
  const p=await (await b.createBrowserContext()).newPage();
  await p.setViewport({width:1280,height:720});
  p.on('pageerror',e=>errors.push(e.stack));
  await p.setRequestInterception(true);
  p.on('request',async req=>{
   const u=new URL(req.url());if(!visual&&['image','font','media'].includes(req.resourceType()))return req.abort();if(u.origin!=='http://127.0.0.1:58888')return req.abort();
   const fp=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
   if(!fp.startsWith(root+path.sep))return req.abort();
   try { await req.respond({status:200,contentType:mime[path.extname(fp)]||'application/octet-stream',body:await fs.readFile(fp)}); }
   catch(e){if(!req.isInterceptResolutionHandled())await req.respond({status:404,body:''});}
  });
  await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;let seed=2647;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;});
  await p.goto('http://127.0.0.1:58888/?interactiveLobby=0',{waitUntil:'domcontentloaded'});
  if(visual)await p.waitForFunction(()=>LEI_ART.loaded(),{timeout:30000});
  return await p.evaluate(visual=>{
   const kinds=['robovac','mifan','speaker'],round=x=>Math.round(x*1000)/1000,profile=CINE_PROFILE.leijun;
   function setup(pvp,level,slot='beam'){
    toTitle();startTraining('leijun',pvp);
    Object.assign(G.training,{collapsed:true,level,noCooldown:false,invincible:false,unlimitedEnergy:false});
    const [p]=G.players,e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x:435,y,z:0,face:1,hp:55,maxHp:110,meter:slot==='ult'?ultCost(1,p):245,inv:0,state:'idle',vx:0,vy:0});
    Object.assign(e,{x:790,y:y+65,z:0,vx:0,vy:0,face:-1,hp:850,maxHp:850,inv:0,state:e.isP?'idle':'move'});
    p.buf[slot]=5;
    return {p,e};
   }
   function deploy(p){
    let w=0;while(w++<124&&!G.hk.some(o=>o.by===p&&o.eco))step();
    return G.hk.filter(o=>o.by===p&&o.eco);
   }
   const measurements=[], rectangles=[], ward=[];
   // Real step and native cast; one gadget per damage-boundary fixture so other
   // device hits cannot masquerade as the tested attack, with target stationary.
   delete CINE_PROFILE.leijun;
   try{
    for(const [pvp,lv] of [[true,1],[false,1],[false,2],[false,3]]){
     const {p,e}=setup(pvp,lv);
     const fx=deploy(p); const spawn=G.frame,life=fx.map(o=>o.life),cost=245-p.meter; let c=0;
     while(G.hk.some(o=>o.by===p&&o.eco)&&c++<750){e.x=790;e.y=(GT+GB)/2+65;e.hp=850;step();}
     measurements.push({pvp,lv,spawn,life,last:fx.map(o=>o.t),after:fx.map(o=>G.hk.includes(o)),cost,cdMax:p.cdMax.beam,atk:fx.map(o=>o.a)});
    }
    for(const pvp of [true,false])for(const kind of kinds)for(const axis of ['x','y'])for(const dist of (kind==='robovac'?(axis==='x'?[17,38,66]:[12,23,35]):kind==='mifan'?(axis==='x'?[140,180,310]:[25,45,65]):(axis==='x'?[45,85,165]:[22,39,60]))){
     const {p,e}=setup(pvp,1);const o=deploy(p).find(v=>v.kind===kind);
     G.hk=[o];o.x=kind==='mifan'?p.x-50:500;o.y=kind==='mifan'?p.y-20:360;o.t=kind==='speaker'?29:19;
     Object.assign(e,{x:o.x+(axis==='x'?dist:kind==='mifan'?8:0),y:o.y+(axis==='y'?dist:0),vx:0,vy:0,state:e.isP?'idle':'move',hp:850,barrier:0,inv:0});
     const frame=G.frame;hkTick();rectangles.push({pvp,kind,axis,dist,hit:850-e.hp>0,delta:round(850-e.hp),frame});
    }
    for(const [pvp,lv] of [[true,1],[false,1],[false,2],[false,3]])for(const skill of ['gale','root','vac','ult']){
     const {p,e}=setup(pvp,lv,skill);
     const ticks=[];for(let i=0;i<180;i++){const hp=e.hp;step();if(hp!==e.hp)ticks.push([i,round(hp-e.hp)]);}
     ward.push({pvp,lv,skill,ticks,health:round(p.hp),x:round(p.x),e:round(e.x),cast:p.cast,cap:p.cdMax});
    }
   }finally{CINE_PROFILE.leijun=profile;}
   const cues=[];
   for(const skill of ['beam','ult']){
    const {p}=setup(true,1,skill);step();const cue=G.cine;
    const frame=G.frame;let n=0;while(G.cine&&n++<151)step();
    cues.push([skill,cue?.duration,n,G.frame-frame]);
   }
   const rendered=[];
   if(visual){
    const r=vfxRangeRect,v=vfxRangeOval,di=ctx.drawImage,el=ctx.ellipse;
    for(const pvp of [true,false])for(const kind of kinds){
      const {p}=setup(pvp,1);const o=deploy(p).find(z=>z.kind===kind);
      G.hk=[o];o.t=kind==='speaker'?30:20;
      const geom=[],assets=[];let shapes=0;
      vfxRangeRect=(x,z,y,w,...tail)=>{geom.push([z-x,w-y]);return r(x,z,y,w,...tail);};
      vfxRangeOval=(x,y,rx,ry,...tail)=>{geom.push([rx,ry]);return v(x,y,rx,ry,...tail);};
      ctx.drawImage=function(im,...args){assets.push(im.src);return di.call(this,im,...args);};
      ctx.ellipse=function(...args){shapes++;return el.call(this,...args);};
      try{LEI_ART.gadget(o);}finally{vfxRangeRect=r;vfxRangeOval=v;ctx.drawImage=di;ctx.ellipse=el;}
      rendered.push({pvp,kind,geom,drawn:assets.length,shapes});
    }
   }
   const contacts=[];
   for(const id of CLASS_ORDER){
    const trials=[];
    for(const dist of [65,145,260]){
      toTitle();startTraining(id,true);
      Object.assign(G.training,{collapsed:true,level:1,noCooldown:false,invincible:false,unlimitedEnergy:false});
      const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
      const eX=418+dist;
      Object.assign(p,{x:418,y,z:0,face:1,meter:245,inv:0,state:'idle',vx:0,vy:0});
      Object.assign(e,{x:eX,y,z:0,hp:850,maxHp:850,state:'idle',vx:0,vy:0,inv:0});
      p.buf.beam=5;
      let hit=null,cue=null;
      for(let tick=0;tick<450;tick++){
        e.x=eX;e.y=y;e.z=0;
        const before=e.hp;step();
        if(cue===null&&G.cine?.slot==='beam')cue=G.cine.duration;
        if(e.hp<before){hit=G.frame;break;}
      }
      trials.push([dist,hit,cue]);
    }
    contacts.push({id,skill:CLASSES[id].sk[3][0],trials});
   }
   return {measurements,rectangles,ward,cues,contacts,rendered,count:CLASS_ORDER.length};
  },visual);
 }
 const prior=await run(baseline), next=await run(candidate);
 assert.equal(prior.count,51);assert.equal(next.count,51);
 assert.deepEqual(next.ward,prior.ward,'Q/E/R/I actual engine outcomes unchanged');
 assert.deepEqual(next.cues,prior.cues,'F and I original movie clocks unchanged');
 for(const [i,v] of next.measurements.entries()){
  const old=prior.measurements[i];assert.deepEqual(v.life,[120,120,120]);assert.deepEqual(v.last,[120,120,120]);assert.deepEqual(v.after,[false,false,false]);assert.equal(v.spawn,old.spawn);
  assert.equal(v.cost,50,'F nominal cost unchanged');assert.equal(v.cost,old.cost);assert.equal(v.cdMax,old.cdMax,'F cooldown unchanged');
  assert.deepEqual(old.life,[v.lv>=2?600:480,v.lv>=2?600:480,v.lv>=2?600:480]);
 }
 let narrowed=0,preserved=0;
 for(const [i,v] of next.rectangles.entries()){
  const old=prior.rectangles[i];assert.ok(!v.hit||old.hit,JSON.stringify({v,old}));
  if(v.hit){assert.equal(v.delta,old.delta,JSON.stringify({v,old}));preserved++;}
  if(!v.hit&&old.hit)narrowed++;
 }
 assert.ok(narrowed>=10,'range boundaries must distinguish old/new: '+narrowed);
 assert.ok(preserved>=10,'inside the new area must still hit: '+preserved);
 if(visual){
  for(const [i,v] of next.rendered.entries()){
    const old=prior.rendered[i]; assert.ok(v.kind==='robovac' ? v.shapes>0&&v.shapes===old.shapes : v.drawn>0&&old.drawn>0,'original gadget art still renders: '+JSON.stringify({old,v}));
    assert.deepEqual(v.geom,old.geom.map(pair=>pair.map(x=>x/2)));
  }
  assert.equal(next.rendered.length,6);
 }
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({rankModes:next.measurements,geometryCases:next.rectangles.length,narrowed,preserved,unchangedNonF:next.ward.length,cues:next.cues,pvpFirstDamageBaseline:prior.contacts,visualGeometry:next.rendered},null,2));
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});



