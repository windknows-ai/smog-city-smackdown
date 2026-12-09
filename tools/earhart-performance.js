'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:52135/',base=process.argv.find(s=>s.startsWith('--base='))?.slice(7),shots=process.env.EARHART_SHOTS;
(async()=>{
 const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try{
  const errors=[];
  async function open(u){
   const p=await b.newPage();await p.setViewport({width:1280,height:720});
   p.on('pageerror',e=>errors.push(e.message));await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.613;});
   await p.goto(u);await p.waitForFunction(()=>SPR.earhart);
   await p.evaluate(()=>{window.flightFixture=(slot,pvp,level,extras=0,near=386)=>{
     toTitle();startTraining('earhart',pvp);Object.assign(G.training,{collapsed:true,level,noCooldown:false,invincible:false,unlimitedEnergy:false});
     const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
     Object.assign(p,{x:282,y,z:0,face:1,hp:85,maxHp:110,meter:slot==='ult'?ultCost(1,p):205,inv:0,state:'idle',vx:0,vy:0});
     const others=Array.from({length:extras},()=>spawn('gob',true)), all=[e,...others];
     all.forEach((o,i)=>Object.assign(o,{x:near+i*44,y:y+i%3*9,z:0,face:-1,inv:0,hp:800,maxHp:800,state:o.isP?'idle':'move',trainingDummy:true}));
     if(slot)p.buf[slot]=5;
     return {p,e,y,all};
   };});
   return p;
  }
  const p=await open(url);await p.waitForFunction(()=>EAR_ART.loaded());
  async function baseline(p){return p.evaluate(()=>{
   const previous=CINE_PROFILE.earhart,round=x=>Math.round(x*1000)/1000,res=[];delete CINE_PROFILE.earhart;
   try{
    for(const [pvp,lv] of [[false,1],[false,2],[false,3],[true,1]])for(const slot of ['gale','root','vac','beam','ult']){
      const count=!pvp&&slot==='root'?2:!pvp&&slot==='beam'?6:0;
      const {p,e,all,y}=flightFixture(slot,pvp,lv,count), start=p.meter,hits=[];
      let spin=0,hard=0,weak=0,hid=0,resx=p.x,side=0,firstCds=null;
      for(let t=0;t<145;t++){
        const hp=all.map(q=>q.hp);
        for(const [i,a] of all.entries())Object.assign(a,{x:386+i*44,y:y+i%3*9});
        step();if(!pvp&&G.cine)throw Error('PvE froze');
        for(const [i,a] of all.entries())if(hp[i]!==a.hp)hits.push([t+1,i,round(hp[i]-a.hp)]);
        spin=Math.max(spin,e.spin||0);hard=Math.max(hard,(e.hardStun||0)-G.frame,e.stun||0);
        weak=Math.max(weak,(e.vulnT||0)-G.frame);hid=Math.max(hid,(p.hideT||0)-G.frame);resx=p.x;side=p.face;
        if(slot==='ult'&&p.cupT>G.frame&&!firstCds){
          p.cds.gale=95;p.cds.root=42;sigOf(p).kill(p,e);
          firstCds=[p.cds.gale,p.cds.root,p.cupT-G.frame];
        }
        if(typeof EAR_ART!=='undefined'&&t%11===0)render();
      }
      res.push({pvp,lv,slot,hits,spin,hard,weak,hid,resx,side,crit:!!p.ghostCrit,firstCds,spent:round(start-p.meter),ghost: Math.max(0,(p.ghostT||0)-G.frame)});
    }
    {
     const {p}=flightFixture('gale',true,1,0,900);for(let i=0;i<24;i++)step();res.push({slot:'Q-no-target',x:p.x});
    }
    {
     const {p,e}=flightFixture(null,true,1,0,333),rng=Math.random;Math.random=()=>.1;
     try {
       p.running=true;
       hitPvP(p,{by:e,dmg:9,kb:0,hs:0,shake:0,el:'none'},-1);const hp=p.hp,inv=p.inv,barrel=p.barrelUntil;
       p.inv=0;hitPvP(p,{by:e,dmg:9,kb:0,hs:0,shake:0,el:'none'},-1);
       res.push({slot:'passive',hp,inv,barrel:barrel-G.frame,second:round(p.hp)});
     }finally{Math.random=rng;}
    }
   }finally{if(previous)CINE_PROFILE.earhart=previous;}
   return {res,hkk:HKK.slice(),cst:CST.slice()};
  });}
  const live=await baseline(p);
  assert.equal(live.res.find(a=>a.slot==='Q-no-target').x,402);
  assert.equal(live.res.at(-1).hp,85);assert.equal(live.res.at(-1).barrel,360);assert.ok(live.res.at(-1).second<85);
  const route=live.res.find(o=>o.slot==='root'&&!o.pvp&&o.lv===3);assert.deepEqual(route.hits.map(a=>a[1]),[1,2]);
  assert.ok(live.res.filter(o=>o.slot==='ult').every(o=>o.firstCds[0]===35&&o.firstCds[1]===0));
  if(base){
   const old=await open(base),src=await baseline(old);
   assert.deepEqual(live.res,src.res,'movement, damage, E route, R protection or U CD changed');
   assert.deepEqual(live.hkk.slice(0,src.hkk.length),src.hkk); assert.deepEqual(live.cst.slice(0,src.cst.length),src.cst);await old.close();
   console.log('PASS '+live.res.length+' exact native mechanics/baseline cases and prior wire prefixes');
  }
  const details=await p.evaluate(()=>{
   const prof=CINE_PROFILE.earhart;delete CINE_PROFILE.earhart;
   const rows=[];
   try{
    for(const [slot,t,extras] of [['gale',9,0],['root',13,2],['vac',11,0],['beam',16,0],['ult',57,0]]){
     const {p}=flightFixture(slot,slot!=='root',1,extras);for(let i=0;i<t;i++)step();render();
     rows.push(G.hk.filter(o=>o.by===p).map(o=>{const g=unpackSkillFx(packSkillFx(o));return [g.kind,g.a,g.b,g.px,g.pts?.length||0,!!g.tg];}));
    }
   }finally{CINE_PROFILE.earhart=prof;}
   const {p}=flightFixture(null,true,1);render();
   const points=[[20,15],[925,25],[901,510],[10,286],[480,63]],pix=()=>points.map(([x,y])=>[...ctx.getImageData(x*RS,y*RS,1,1).data]);
   const before=pix(),small=typeof CINE_F_LOCAL==='undefined'?EAR_ART.fPrelude:CINE_F_LOCAL.earhart;
   ctx.save();ctx.setTransform(RS,0,0,RS,0,0);small(p,{slot:'beam',progress:.63},ctx);ctx.restore();
   const local=pix();
   ctx.save();ctx.setTransform(RS,0,0,RS,0,0);CINE_ART.earhart(p,{slot:'ult',progress:.63},ctx);ctx.restore();
   const world=pix();
   return {rows,before,local,world,prof,localRegistered:typeof CINE_F_LOCAL!=='undefined'&&CINE_F_LOCAL.earhart===EAR_ART.fPrelude};
  });
  assert.deepEqual(details.prof,{beam:.82,ult:1.68});
  assert.ok(details.rows[0].some(([k,a,b,x,l,linked])=>k==='ear-scene'&&a===1&&x===282&&linked));
  assert.ok(details.rows[1].some(([k,a,b,x,l])=>k==='tball'&&b===1&&l===2));
  assert.ok(details.rows[2].some(([k,a])=>k==='ear-scene'&&a===3));
  assert.ok(details.rows[3].some(([k,a,b,x,l,linked])=>k==='ear-scene'&&a===4&&linked));
  assert.ok(details.rows[4].some(([k,a])=>k==='ear-scene'&&a===7));
  assert.deepEqual(details.local,details.before,'F changes far-stage pixels / fullscreen tint');assert.notDeepEqual(details.world,details.before,'U did not draw its distinct full film');
  if(shots){
   fs.mkdirSync(shots,{recursive:true});
   const save=async n=>fs.writeFileSync(path.join(shots,n+'.png'),Buffer.from(await p.evaluate(()=>cv.toDataURL().split(',')[1]),'base64'));
   for(const [slot,t,extra] of [['gale',8,0],['root',15,2],['vac',9,0],['beam',16,0],['ult',54,0]]){
    await p.evaluate(([slot,t,extra])=>{flightFixture(slot,false,3,extra);for(let i=0;i<t;i++)step();G.flash=0;G.shake=0;render();},[slot,t,extra]);await save('world-'+slot+'-'+t);
   }
   for(const [slot,k] of [['beam',.30],['beam',.63],['ult',.44],['ult',.80]]){
    await p.evaluate(([slot,k])=>{const {p}=flightFixture(null,true,1);render();ctx.save();ctx.setTransform(RS,0,0,RS,0,0);if(slot==='beam')EAR_ART.fPrelude(p,{slot,progress:k});else CINE_ART.earhart(p,{slot,progress:k});ctx.restore();},[slot,k]);await save('film-'+slot+'-'+k);
   }
  }
  const holds=await p.evaluate(()=>['beam','ult'].map(slot=>{
    const {p,e}=flightFixture(slot,true,1),snap=()=>[G.frame,G.pvp.time,p.state,p.meter,p.cds.beam,e.hp,pst(p).casts[slot==='beam'?3:4]];
    const pre=snap();step();const info=pvpCinematicView(),accept=snap();for(let i=0;i<12;i++){step();render();}
    const during=snap(),time=pvpCinematicView()?.progress;let i=0;while(G.cine&&i++<150)step();
    return {slot,pre,accept,during,time,info:[info?.slot,info?.duration],end:snap()};
  }));
  for(const it of holds){assert.deepEqual(it.info,[it.slot,it.slot==='beam'?49:101]);assert.deepEqual(it.pre,it.accept);assert.deepEqual(it.pre,it.during);assert.ok(it.time>0&&it.end[0]===it.pre[0]+1&&it.end[6]===1);}
  assert.deepEqual(errors,[]);
  console.log('PASS exact real PvP F/U holds, world-only F pixel boundary, cinematic U, native wire and actor links'+(details.localRegistered?', shared local F hook engaged':' (legacy world-only fallback)'));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});