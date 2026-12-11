'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.stack));
  await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await p.goto('http://127.0.0.1:53984/');assert.equal(await p.evaluate(()=>CLASS_ORDER.length),51);
  await p.goto((process.env.NW_LUFFY_URL||'http://127.0.0.1:53984/?newKits=private-eighteen-release'));assert.equal(await p.evaluate(()=>CLASS_ORDER.length),69);
  const out=await p.evaluate(()=>{
    function arena(pvp=true){
      toTitle();startTraining('luffy',pvp);Object.assign(G.training,{collapsed:true,freeEnergy:false,unlimitedEnergy:false,noCooldown:false,invincible:false});
      const [a]=G.players,e=G.training.target,y=(GT+GB)/2;
      const base={hp:500,maxHp:500,state:'idle',t:0,z:0,vx:0,vy:0,vz:0,inv:0,stun:0,barrier:0};
      Object.assign(a,base,{x:300,y,face:1,meter:160});Object.assign(e,base,{x:375,y,face:-1});
      return {a,e,y};
    }
    function go(n,hook=()=>{}){let hold=false;for(let i=0;i<n;i++){hook(i);step();hold ||= !!pvpCinematicView();}return hold;}
    const result={};
    for(const [k,x] of [['gale',375],['root',430],['vac',330]]){
      const {a,e}=arena();e.x=x;a.buf[k]=6;const hold=go(38);result[k]={damage:500-e.hp,cd:a.cdMax[k],actorX:a.x,barrier:a.barrier,hold};
    }
    for(const variant of ['plain','pull','dash','outside','independent','timeout']){
      const {a,e,y}=arena();e.x=398;a.buf.beam=6;const first=go(72);let second=false;
      if(variant==='pull')DEV[a.devs[0]].held.right=true;
      if(variant==='outside')e.x=580;
      if(variant==='timeout')go(120);
      a.buf.beam=6;second=go(45,()=>{
        if(variant==='dash')Object.assign(e,{state:'dash',t:0,x:398,y,dashDir:0,dashY:0});
        if(variant==='independent')e.inv=80;
      });
      DEV[a.devs[0]].held.right=false;
      result['f'+variant]={damage:500-e.hp,first,second,x:a.x,cd:a.cdMax.beam};
    }
    for(const [mode,start] of [['exact',500],['outside',795],['expire',500]]){
      const {a,e}=arena();e.x=700;
      a.buf.ult=6;const pre=go(2),afterStart=a.meter,startShield=a.barrier;
      if(mode==='expire'){
       go(270);a.buf.ult=6;go(4);
      }else{
       a.buf.ult=6;go(24);a.buf.ult=6;go(24);
       const targetX=Math.min(W-28,a.x+114);e.x=mode==='exact'?targetX:start;e.state='dash';e.t=0;e.dashDir=0;e.dashY=0;
       a.buf.ult=6;let scoped=false;const hold=go(110,i=>{scoped||=!!new18UltCueView()&&a.state==='ult';if(mode==='outside'&&i>75&&e.hp===500)e.x=targetX;});
       result['i'+mode]={damage:500-e.hp,afterStart,startShield,pre,hold,scoped,state:a.state,x:a.x,meter:a.meter,cd:a.ultCool};continue;
      }
      result['i'+mode]={afterStart,startShield,pre,meter:a.meter,state:a.state,cd:a.ultCool};
    }
    const {a,e,y}=arena();e.x=500;
    function incoming(){
      const hp=a.hp;
      G.proj.push({kind:'smog',owner:'enemy',x:a.x+9,y,z:38,vx:-1,vy:0,life:8,dmg:20});
      go(8);return hp-a.hp;
    }
    const first=incoming();Object.assign(a,{x:300,y,inv:0,state:'idle',z:0});
    const sameWindow=incoming();Object.assign(a,{x:300,y,inv:0,state:'idle',z:0});
    go(490);Object.assign(a,{x:300,y,inv:0,state:'idle',z:0});
    result.passive={first,sameWindow,renew:incoming()};
    {
     const {a,e,y}=arena();Object.assign(e,{x:260,y,face:1});
     const hit=mkSrc(e,'gale');srcRun(hit,()=>hkHit(e,a,{dmg:4,kb:13,stun:9,hs:0},1));
     go(18);
     const launch=a.x;a.face=1;Object.assign(e,{x:launch+185,y,state:'idle',inv:0});
     a.buf.root=6;go(7);
     const ext=G.hk.find(o=>o.by===a&&o.r===2);go(33);
     result.rebound={launch,reach:ext?.px,endpoint:ext?.a,hp:500-e.hp};
    }
    {
     const {a,e}=arena();
     a.buf.ult=6;go(2);a.buf.ult=6;go(3);
     a.state='down';a.z=0;go(3);Object.assign(a,{state:'idle',t:0,z:0});a.buf.ult=6;go(6);
     result.interrupt={meter:a.meter,form:G.hk.some(o=>o.by===a&&o.r===6&&o.px===1),cue:!!pvpCinematicView(),ready:NW_LUFFY.canCue(a)};
    }
    return result;
  });
  console.log(JSON.stringify(out,null,2));assert.deepEqual(errors,[]);
  const eq=(actual,want)=>assert.ok(Math.abs(actual-want)<1e-6,actual+' != '+want);
  for(const [key,damage,cd] of [['gale',5.6,420],['root',7,510],['vac',2.8,660]]){eq(out[key].damage,damage);eq(out[key].cd,cd);}
  assert.equal(out.vac.barrier,12);
  assert.ok(out.fplain.first&&!out.fplain.second);eq(out.fplain.damage,12.6);eq(out.fpull.damage,12.6);eq(out.fdash.damage,12.6);
  eq(out.foutside.damage,0);eq(out.findependent.damage,0);eq(out.ftimeout.damage,0);assert.ok(out.fpull.x>out.fplain.x+65);
  eq(out.iexact.damage,23.8);eq(out.ioutside.damage,0);assert.ok(!out.iexact.hold&&out.iexact.scoped&&!out.iexact.pre&&out.iexact.startShield===12);
  eq(out.iexact.afterStart,40);assert.ok(out.iexact.meter>=40&&out.iexpire.meter<120&&out.iexpire.cd>0);
  assert.ok(out.rebound.launch>320&&out.rebound.reach>165&&out.rebound.hp>=7);assert.deepEqual(out.interrupt,{meter:40,form:false,cue:false,ready:false});
  eq(out.passive.first,out.passive.sameWindow*.8);eq(out.passive.renew,out.passive.first);
  console.log('PASS base/private roster, resources, staged QERFI, dodge rules, F choice, I expiry and projectile-only passive');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
