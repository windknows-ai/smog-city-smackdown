'use strict';
const assert=require('node:assert/strict');
const pp=require('puppeteer-core');
const URL=process.argv[2]||'http://127.0.0.1:53219/';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await b.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await page.setViewport({width:1280,height:720});await page.goto(URL);
  const baseline=await page.evaluate(()=>CLASS_ORDER.slice());assert.equal(baseline.length,51);
  await page.goto(URL+'?debut=racing');
  await page.waitForFunction(()=>ART.hamilton?.naturalWidth>0&&ART.verstappen?.naturalWidth>0&&SPR.hamilton?.naturalWidth>0&&SPR.verstappen?.naturalWidth>0);
  assert.deepEqual(await page.evaluate(()=>CLASS_ORDER.filter(k=>!['hamilton','verstappen'].includes(k))),baseline);
  for(const id of ['hamilton','verstappen']){
   await page.evaluate(()=>{openSelect('training');render();});
   await page.$eval('button[data-hero='+id+']',e=>e.scrollIntoView({block:'center'}));await page.click('button[data-hero='+id+']');
   await page.evaluate(()=>render());await page.click('.roster-cta');await page.evaluate(()=>step());
   assert.equal(await page.evaluate(()=>G.training&&G.players[0].cls),id);
  }
  const actual=await page.evaluate(()=>{
    const H='hamilton',V='verstappen',r=x=>+x.toFixed(3);
    function arena(id,dx,dy=0,pvp=true){
      toTitle();startTraining(id,pvp);
      const [p]=G.players,e=G.training.target,y=(GT+GB)/2;
      Object.assign(G.training,{invincible:false,freeEnergy:false,noCooldown:false,sparring:false,collapsed:true,level:1});
      for(const o of [p,e])Object.assign(o,{x:o===p?350:350+dx,y:y+(o===p?0:dy),z:0,face:o===p?1:-1,hp:700,maxHp:700,meter:o===p?(pvp?245:140):0,inv:0,vx:0,vy:0,vz:0,state:'idle',t:0,guard:0,barrier:0});
      if(pvp)e.el=elOf(p);
      return [p,e,y];
    }
    function key(k,on){(on?devPress:devRelease)(DEV.solo,k);}
    const advance=(n,fn)=>{for(let i=0;i<n;i++){fn?.(i);step();}};
    function cast(p,k,c=90,before){
      p.buf[k]=5;
      const out={cue:0,begin:G.frame,cost:0,plaque:0};
      for(let i=0;i<c;i++){
        before?.(i);
        const m=p.meter;step();
        if(!out.cost&&p.meter<m)out.cost=r(m-p.meter);
        if(pvpCinematicView())out.cue++;
        if(G.hk.some(o=>o.kind==='race-authored'&&o.r===4))out.plaque++;
      }
      out.end=G.frame;out.cd=p.cdMax[k];return out;
    }
    function probe(id,k,dx,dy=0,pvp=true,variant=''){
      const [p,e,y]=arena(id,dx,dy,pvp);
      if(id===V&&k==='vac'){key('right',true);advance(22);key('right',false);}
      if(id===H&&k==='root')p.hp=680;
      if(id===H&&k==='beam'&&variant==='pit'){
        e.x=620;cast(p,'root',30);e.x=p.rcPit.x+113;e.y=p.rcPit.y; // outside pit's own knockback, inside F route only
      }
      const f=cast(p,k,94,()=>{
        if(variant==='escape'&&p.state==='cast')e.y=y+78;
        if(variant==='dash'&&p.state==='cast')Object.assign(e,{state:'dash',t:4,dashDir:0,dashY:0,vx:0,vy:0});
        if(variant==='getup'&&p.state==='cast')e.inv=40;
        if(variant==='late'&&p.state==='cast'&&p.t>=5)key('down',true);
      });
      key('down',false);
      return {...f,loss:r(700-e.hp),shield:p.barrier,meter:r(p.meter),x:r(p.x),y:r(p.y),change:p.rcMotion?.change??false,state:p.state};
    }
    function relay(pvp){
      const [p,e,y]=arena(H,400,74,pvp);p.hp=670;if(!pvp)p.meter=245;
      const f=cast(p,'ult',48,i=>{if(i===8)key('right',true);});
      key('right',false);
      p.buf.ult=6;step();
      const road=p.rcRelay,paid=p.meter;
      if(!road)return {sealed:false,paid,f};
      const [x0,y0]=road.path[0];p.x=x0;p.y=y0;p.vx=0;p.vy=0;
      key('right',true);advance(75);key('right',false);
      const first=[r(p.hp),r(p.meter),road.takers.get(p)?.done===true];
      p.x=x0;p.vx=0;
      key('right',true);advance(75);key('right',false);
      return {sealed:true,paid:r(paid),first,repeated:[r(p.hp),r(p.meter)],f,hpEnemy:e.hp,recordFrames:road.at-f.begin};
    }
    function replay(pvp,variant=''){
      const [p,e,y]=arena(V,96,variant==='off'?92:0,pvp);
      if(!pvp)p.meter=245;
      let pre=null,locked=null,free=null,captureWorld=null;
      const f=cast(p,'ult',300,i=>{
        if(i===9&&variant!=='still')key('right',true);
        if(i===43||i===114)key('right',false);
        if(i===86&&variant==='turn')key('down',true);
        if(i===114)key('down',false);
        if(i===68)pre={loss:r(700-e.hp),free:!p.rcReplay};
        if(i===110&&variant==='dash')Object.assign(e,{state:'dash',t:4,dashDir:0,dashY:0,vx:0,vy:0});
        if(variant==='dash'&&i>110&&i<125)Object.assign(e,{state:'dash',t:4,dashDir:0,dashY:0,vx:0,vy:0});
        if(p.rcReplay&&!captureWorld){
          captureWorld={x:e.x,y:e.y,ownerX:p.x,frag:p.rcReplay.stage?.targets.size??0};
          e.x+=12;e.y+=3;e.vx=0;e.vy=0;key('left',true);
        }
        if(captureWorld&&locked===null){if(i>126)locked=Math.abs(e.x-captureWorld.x)<.001&&Math.abs(e.y-captureWorld.y)<.001;}
        if(captureWorld&&i>141&&free===null)free=p.x<captureWorld.ownerX-24;
        if(i===159)key('left',false);
      });
      key('right',false);key('left',false);key('down',false);
      return {...f,pre,locked,free,scope:captureWorld?.frag??0,loss:r(700-e.hp),active:!!p.rcReplay};
    }
    function lateBrakingPassive(){
      const [p,e,y]=arena(V,114,33,true);
      cast(p,'gale',70,()=>{if(p.state==='cast'&&p.t>=5)key('down',true);});key('down',false);
      const one=p.rcSides.get(e)?.side,m1=p.meter;
      Object.assign(p,{x:350,y,vx:0,vy:0,face:1,state:'idle',t:0});
      Object.assign(e,{x:421,y:y-29,vx:0,vy:0,state:'idle',t:0,hp:700,inv:0});
      cast(p,'root',64,()=>key('up',true));key('up',false);
      const next=p.rcSides.get(e)?.side,t=p.rcPassive;
      return {one,next,t,loss:r(700-e.hp),meter:r(p.meter-m1)};
    }
    function radio(pvp){
     const [p,e,y]=arena(H,330,60,pvp);
     p.hp=670;p.meter=25;
     cast(p,'root',26);
     const a=p.rcPit;p.x=a.x;p.y=a.y;p.vx=0;p.vy=0;
     advance(6);const repair=r(p.hp-670);
     cast(p,'vac',24);
     const after=p.meter,hasRadio=p.rcRadioTo>G.frame;
     const attackedHp=p.hp;
     if(pvp)hitPvP(p,{by:e,dmg:10/.6,kb:0,el:elOf(p)},-1);
     return {repair,after:r(after),hasRadio,hurt:r(attackedHp-p.hp),benefit:e.hp===700};
    }
    return {
      H:{Q:probe(H,'gale',84),E:probe(H,'root',86),R:radio(true),F:probe(H,'beam',96),I:relay(true),
         Fpit:probe(H,'beam',96,0,true,'pit'),Fdash:probe(H,'beam',88,0,true,'dash'),Fescape:probe(H,'beam',88,0,true,'escape'),
         pve:{Q:probe(H,'gale',84,0,false),E:probe(H,'root',86,0,false),R:radio(false),F:probe(H,'beam',96,0,false),I:relay(false)}},
      V:{Q:probe(V,'gale',114),E:probe(V,'root',71,-29),R:probe(V,'vac',5),F:probe(V,'beam',92),I:replay(true),
         passive:lateBrakingPassive(),Qlate:probe(V,'gale',114,33,true,'late'),Fdash:probe(V,'beam',92,0,true,'dash'),Fgetup:probe(V,'beam',92,0,true,'getup'),
         Ioff:replay(true,'off'),Istill:replay(true,'still'),Idash:replay(true,'dash'),
         pve:{Q:probe(V,'gale',114,0,false),E:probe(V,'root',71,-29,false),R:probe(V,'vac',5,0,false),F:probe(V,'beam',92,0,false),I:replay(false)}}
    };
  });
  const {H,V}=actual;
  assert.deepEqual([H.Q.loss,H.E.loss,H.F.loss,H.Fpit.loss],[6.5,6.5,13,13]);
  assert.deepEqual([H.Q.cd,H.E.cd,H.F.cd,H.Q.shield,H.F.cost],[450,600,840,7,50]);
  assert.deepEqual(H.R,{repair:4.8,after:33,hasRadio:true,hurt:8.5,benefit:true});
  assert.deepEqual(H.I.first,[676.4,135,true]);assert.equal(H.I.f.cost,120);assert.equal(H.I.hpEnemy,700);
  assert.deepEqual(H.I.repeated,[676.4,135]);assert(H.I.recordFrames<180);
  assert.equal(H.Fdash.loss,13);assert.equal(H.Fescape.loss,0);
  assert.deepEqual([V.Q.loss,V.E.loss,V.R.loss,V.F.loss,V.I.loss],[10,8,4,18,34]);
  assert.deepEqual([V.Q.cd,V.E.cd,V.R.cd,V.F.cd,V.F.cost],[390,480,510,780,50]);
  assert(V.Qlate.change&&V.Qlate.loss===10);assert.deepEqual([V.passive.one,V.passive.next,V.passive.loss],[1,-1,8]);assert(V.passive.t>=60);assert(V.R.x<388);
  assert(V.I.locked&&V.I.free&&V.I.pre.free&&V.I.pre.loss===0&&!V.I.active);
  assert.deepEqual([V.Ioff.loss,V.Istill.loss,V.Idash.loss,V.Fdash.loss,V.Fgetup.loss],[0,0,34,18,0]);
  assert(H.F.cue>24&&V.F.cue>24&&V.I.plaque>24&&!H.I.f.cue);
  assert.deepEqual([H.pve.R.repair,H.pve.I.first[0],H.pve.I.f.cost,V.pve.I.cost],[6,678,100,100]);
  assert.deepEqual([V.pve.Q.loss,V.pve.E.loss,V.pve.R.loss,V.pve.F.loss,V.pve.I.loss],[10,8,4,18,34]);
  assert(H.pve.Q.loss>0&&H.pve.E.loss>0&&H.pve.F.loss>0);
  assert.equal(H.pve.F.cue+V.pve.F.cue+V.pve.I.plaque+V.pve.I.scope,0);
  console.log(JSON.stringify(actual,null,2));
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
