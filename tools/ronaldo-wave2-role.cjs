'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:58319/';assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/$/);
(async()=>{
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try {
  const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.5;});
  await p.goto(url+'?interactiveLobby=0',{waitUntil:'domcontentloaded'});
  await p.evaluate(()=>{warmCombatFighter('ronaldo');warmCombatFighter('ranger');});
  await p.waitForFunction(()=>[SPR.ronaldo,SPR.ranger,...SPRW.ronaldo,SPRK.ronaldo[1],SPRK.ronaldo[2]].every(Boolean),{polling:50,timeout:16000});
  const d=await p.evaluate(()=>{
   const result={passive:[],basics:[],special:[],copy:{en:passiveModeText('ronaldo',true),zh:(()=>{const l=LANG;setLang('zh');const z=L(passiveModeText('ronaldo',true));setLang(l);return z;})()}},row=(a,e)=>({hp:e.hp,state:a.state,t:a.t,confirm:a.hitConfirm}),y=(GT+GB)/2;
   function setup(pvp,cls='ronaldo'){
    toTitle();startTraining(cls,pvp);Object.assign(G.training,{collapsed:true,level:1,noCooldown:false,freeEnergy:false,invincible:false,sparring:false});
    const a=ME=G.players[0],e=G.training.target;
    Object.assign(a,{x:360,y,z:0,face:1,state:'idle',hp:999,maxHp:999,vx:0,vy:0,vz:0,meter:240,inv:0});
    fixture(e,pvp,42);DEV.solo.pressed={};DEV.solo.held={};return [a,e];
   }
   function fixture(e,pvp,dx,dy=0){
    Object.assign(e,{x:360+dx,y:y+dy,z:0,inv:0,face:-1,state:pvp?'idle':'move',t:0,hp:900,maxHp:900,stun:0,hardStun:0,vx:0,vy:0,vz:0,cbD:0,juggle:0,pinUntil:0,rooted:0,barrier:0,guard:0,brk:false});
   }
   function castAttack(a,e,id,ticks=55,guard=false){
    const frames=[],seen=new Set(),drawn=new Set(),sounds=[],orig=ctx.drawImage,oldSfx=sfx,begin=G.frame;
    ctx.drawImage=function(im,...a){const u=im?.currentSrc||im?.src;if(u&&/ronaldo/.test(u))drawn.add(u.split('/').at(-1));return orig.call(this,im,...a);};
    sfx=function(id,...rest){sounds.push(id);return oldSfx(id,...rest);};
    startAtk(id);let done=null,confirm=null,hit=null;
    try{
     for(let j=0;j<ticks;j++){
      if(guard)e.guard=100;
      const old=row(a,e);step();
      if(old.state==='atk'&&a.state!=='atk')done??=[G.frame-begin,a.state,a.t];
      if(a.hitConfirm)confirm??=G.frame-begin;
      if(old.hp>e.hp)hit??=G.frame-begin;
      for(const o of G.proj)if(o.by===a&&o.kind==='shot')seen.add(o);
      if(j<30&&j%3===0){drawPlayer(a);frames.push(row(a,e));}
     }
    }finally{ctx.drawImage=orig;sfx=oldSfx;}
    return{shots:[...seen].map(o=>o.sub),drawn:[...drawn],done,confirm,hit,hp:e.hp,sounds:[...new Set(sounds)]};
   }
   for(const pvp of [false,true]){
    for(const cls of ['ranger','ronaldo']){
     let [a,e]=setup(pvp,cls);fixture(e,pvp,260);const x=a.x;
     startDash(1);let max=a.x;for(let i=0;i<28;i++){step();max=Math.max(max,a.x);}
     const d=max-x;
     [a,e]=setup(pvp,cls);fixture(e,pvp,260);doJump(0);const vz=a.vz;
     let z=0;for(let i=0;i<55;i++){step();z=Math.max(z,a.z);}
     result.passive.push({cls,pvp,d,vz,z,sprite:[SPR[cls].naturalWidth,SPR[cls].naturalHeight],footbody:[fw(a),fh(a),SPR_H]});
    }
    const [a,e]=setup(pvp),combo=[];
    for(let j=0;j<7;j++){
     Object.assign(a,{x:360,y,z:0,vx:0,vy:0,face:1,state:'idle',inv:0});
     fixture(e,pvp,28);G.combo=0;G.hitstop=0;
     const r=castAttack(a,e,'L1');
     combo.push({hit:900-r.hp,n:a.sigN,sounds:r.sounds});
    }
    result.passive.push({pvp,cls:'ronaldo',combo});
    for(const [tag,id,dx,dy,guard] of [['light','L1',28,0,false],['light-miss','L1',28,90,false],['L2','L2',28,0,false],['L3','L3',28,0,false],['A4-shot','L4',100,0,false],['heavy','HC',28,0,false],['heavy-block','HC',28,0,pvp]]){
     const [a,e]=setup(pvp);fixture(e,pvp,dx,dy);
     result.basics.push({tag,pvp,...castAttack(a,e,id)});
    }
    for(const [slot,dx] of [['root',105],['vac',85],['beam',110],['ult',120]]){
     const [a,e]=setup(pvp);fixture(e,pvp,dx);a.meter=slot==='ult'?ultCost(1,a):240;
     const oldSfx=sfx,events=[];
     sfx=function(id,...rest){events.push({g:G.frame,id});return oldSfx(id,...rest);};
     a.buf[slot]=5;let first=null,cue=null,cast=null,lastH=null,body=null,dmg=0;
     try{
      for(let j=0;j<330;j++){
       const before=e.hp;step();const c=pvpCinematicView();if(c)cue??=c.slot;
       if(a.state==='cast'||a.state==='ult')cast??=G.frame;
       if(a.state!=='cast'&&a.state!=='ult'&&cast!==null)body??=G.frame;
       if(e.hp<before){first??=G.frame;dmg+=before-e.hp;}
       if(pvpFStopHas(e,livePvpFStops())||G.ultStage?.anchors.has(e.uid))lastH=G.frame;
      }
     }finally{sfx=oldSfx;}
     result.special.push({slot,pvp,dmg,first,cue,cast,lastH,body,events});
    }
   }
   return result;
  });
  console.log(JSON.stringify(d,null,2));assert.deepEqual(errors,[]);assert.match(d.copy.en,/25% higher vertical speed/);assert.match(d.copy.zh,/25%/);assert.notEqual(d.copy.en,d.copy.zh);
  for(const vs of [false,true]){
   const [r,c]=d.passive.filter(r=>r.pvp===vs&&!r.combo),pc=d.passive.find(r=>r.pvp===vs&&r.combo);
   assert.equal(c.footbody.join('/'),r.footbody.join('/'));
   assert.ok(Math.abs(c.d/r.d-1.3)<.05 && c.vz/r.vz===1.25);
   assert.ok(pc.combo.every((x,i)=>x.n===i+1&&x.hit>0));
   assert.ok(Math.abs(pc.combo[6].hit-pc.combo[0].hit*2)<.0001);
   assert.ok(pc.combo[6].sounds.includes('combo'));
   const bs=d.basics.filter(r=>r.pvp===vs);
   assert.ok(bs[0].confirm&&bs[0].hit&&bs[0].drawn.some(n=>n.endsWith('_h.webp')));
   assert.equal(bs[1].hit,null);assert.equal(bs[1].confirm,null);
   assert.ok(bs[1].shots.length===0&&bs[2].shots.length===0&&bs[3].shots.length===0);
   assert.deepEqual(bs[4].shots,['ball']);assert.equal(bs[4].hit,9);assert.equal(bs[4].confirm,9);if(vs)assert.equal(bs[4].done[1],'idle');
   assert.ok(bs[5].hit&&bs[5].drawn.some(n=>n.endsWith('_h.webp')));
   for(const s of d.special.filter(r=>r.pvp===vs)){assert.ok(s.dmg>0&&s.first>=s.cast);if(s.slot!=='vac')assert.ok(s.events.some(e=>e.id==='cr-contact'&&e.g===s.first),JSON.stringify(s));}
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
