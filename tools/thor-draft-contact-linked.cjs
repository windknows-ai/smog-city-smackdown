'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 try{
 const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),errors=[],pages=[h,g],shown=process.env.THOR_VISUAL_DRAFT==='1';
 for(const p of pages){
  p.on('pageerror',e=>errors.push(e.message));
  await p.evaluateOnNewDocument(()=>{
   window.thorShots={};window.thorPoses=[];
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
     const v=draw.call(this,im,...args);
     if(this.canvas.id==='c'&&im?.src?.includes('/art-review/new23/thor/')){
        const p=G.players.find(p=>p.cls==='thor'),m=this.getTransform(),rec={t:p.t,id:p.state==='cast'?p.cast:p.atk.id,face:p.face,m:m.a,draw:args.slice(0,4),frame:G.frame};
        thorPoses.push(rec);
        const k=String(window.thorCase);
        if(!(k in thorShots)){thorShots[k]=null;queueMicrotask(()=>{thorShots[k]=this.canvas.toDataURL('image/png');});}
     }
     return v;
   };
  });
  await p.goto('http://127.0.0.1:53967/?newKits=private-twenty-three-mechanics');
  await p.setViewport({width:1280,height:720});await p.keyboard.press('Enter');
 }
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.code&&NET.room,{timeout:12000});
 await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:12000});
 await g.evaluate(()=>{MYLINE=['odin'];sendLine();});
 await h.evaluate(()=>{MYLINE=['thor'];sendLine();Object.assign(RULES,{mode:1,fmt:1,haz:0,dmg:100,hp:100,can:0});syncPVP();});
 await h.waitForFunction(()=>G.players[1]?.pkRaw?.[0]==='odin');
 await h.evaluate(()=>startRoom());
 const both=(f,...a)=>Promise.all(pages.map(p=>p.waitForFunction(f,{timeout:11000},...a)));
 await both(()=>G.pvp?.st==='fight'&&G.players[0].cls==='thor');
 await h.evaluate(()=>{
   window.thorHits=[];const real=doHitbox;
   doHitbox=function(a){if(ME?.cls!=='thor')return real(a);
    const p=ME,e=G.players[1],old=e.hp,x=(e.x-p.x)*p.face,v=real(a);
    if(a.id==='HC'||a.id==='H')thorHits.push({id:a.id,t:p.t,r:a.range,x:Math.round(x*10)/10,loss:old-e.hp});
    return v;
   };
 });
 async function seed(i,face,dx){
   await h.evaluate(({face,dx})=>{
     const [p,e]=G.players,y=(GT+GB)/2;
     for(const z of [p,e])Object.assign(z,{y,z:0,state:'idle',t:0,vx:0,vy:0,vz:0,hp:500,maxHp:500,inv:0,guard:0,barrier:0,brk:false,stun:0,hardStun:0,cbD:0,el:'energy',sy:1});
     p.x=530;p.face=face;p.meter=160;p.cds={gale:0,root:0,vac:0,beam:0};e.x=530+face*dx;e.face=-face;G.cineNext=0;G.hitstop=0;G.hk=[];G.proj=[];thorHits.length=0;
   },{face,dx});
   await both(x=>G.players[0].hp===500&&G.players[1].hp===500&&Math.abs(G.players[1].x-x)<.16,530+face*dx);
   for(const pg of pages)await pg.evaluate(id=>{window.thorCase=id;thorPoses.length=0;},i);
 }
 async function attack(quicker){
   await h.bringToFront();await h.keyboard.down('KeyK');await h.waitForFunction(()=>G.players[0].state==='charge');
   if(!quicker)await h.waitForFunction(()=>G.players[0].state==='charge'&&G.players[0].t>=31);
   await h.keyboard.up('KeyK');
   await h.waitForFunction(()=>thorHits.length>0);
   await both(()=>G.players[0].state==='idle');
 }
 const rows={};
 for(const [i,face,d,quick,hit,art] of [['right',1,98,false,true,true],['left',-1,98,false,true,true],['outside',1,165,false,false,true],['tap',1,58,true,true,false]]){
  await seed(i,face,d);await attack(quick);
  const hp=await Promise.all(pages.map(pg=>pg.evaluate(()=>displayHp(G.players[1].hp))));
  assert.equal(hp[0],hp[1]);assert.equal(hp[0]<500,hit);
  const active=await h.evaluate(()=>thorHits);
  assert.equal(active[0].t,quick?7:6);
  assert.equal(active.at(-1).t,12);
  assert.equal(active[0].r,quick?66:96);
  const poses=await Promise.all(pages.map(pg=>pg.evaluate(()=>thorPoses)));
  for(const peer of poses){
   assert.equal(peer.length>0,shown&&art);
   for(const p of peer){assert.equal(p.id,'HC');assert.equal(p.face,face);assert.equal(Math.sign(p.m),face);assert(p.t>=6&&p.t<=12);assert(Math.abs(p.draw[0]+714*122/986)<.05);}
  }
  rows[i]={hp,range:active[0].r,active:active.map(x=>[x.t,x.loss]),poses:poses.map(v=>v.map(o=>[o.t,o.face]))};
  console.log(i,JSON.stringify(rows[i]));
 }
 for(const kind of ['guard-held','guard-away']){
  await seed(kind,1,44);
  if(kind==='guard-away'){
    await h.keyboard.press('KeyQ');
    await both(()=>G.hk.some(o=>o.kind==='nw-thor-hammer'&&o.r===2&&o.t>=18)&&G.players[0].state==='idle');
  }
  await h.keyboard.press('KeyR');
  await both(()=>G.players[0].barrier===12&&G.players[0].state==='idle');
  const data=await Promise.all(pages.map(p=>p.evaluate(()=>({hp:displayHp(G.players[1].hp),shield:G.players[0].barrier,p:thorPoses}))));
  assert.equal(data[0].hp,data[1].hp); assert.equal(data[0].shield,data[1].shield);
  for(const {p} of data){
   assert.equal(p.length>0,shown&&kind==='guard-held');
   for(const r of p){assert.equal(r.id,'nwThorR');assert(r.t>=5&&r.t<=14);}
  }
  rows[kind]={hp:data.map(d=>d.hp),shield:data.map(d=>d.shield),poses:data.map(d=>d.p.map(p=>p.t))};
  console.log(kind,JSON.stringify(rows[kind]));
 }
 if(shown){
   const dir=process.env.NW_TEST_ART_OUT;
   for(const [ix,p] of pages.entries()){
    const shots=await p.evaluate(()=>thorShots);
    for(const k of ['right','left','outside','guard-held'])assert.ok(shots[k],k);
    for(const [k,v] of Object.entries(shots))fs.writeFileSync(path.join(dir,`thor-${k}-${ix?'guest':'host'}.png`),Buffer.from(v.split(',')[1],'base64'));
   }
 }
 assert.deepEqual(errors,[]);
 fs.writeFileSync(path.join(process.env.NW_TEST_ART_OUT,'frame-and-hit.json'),JSON.stringify(rows,null,2));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
