'use strict';
const assert=require('node:assert/strict'),pw=require('puppeteer-core'),fs=require('node:fs');
const url=process.argv[2]||'http://127.0.0.1:53766/';
assert.equal(new URL(url).hostname,'127.0.0.1');
(async()=>{
 const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const pg=await b.newPage(),errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.setRequestInterception(true);pg.on('request',r=>r.url().startsWith('http://127.0.0.1:')||r.url().startsWith('data:')?r.continue():r.abort());
  await pg.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await pg.setViewport({width:1280,height:720});await pg.goto(url);await pg.keyboard.press('Enter');
  await pg.waitForFunction(()=>SPR.trump?.naturalWidth&&Object.values(TRUMP_VIS.warmBasics()).every(i=>i.naturalWidth),{polling:40});
  const rows=[];
  for(const versus of [true,false])for(const style of ['light','heavy','charge','range','wall','passive']){
   await pg.evaluate((versus,style)=>{
    toTitle();startTraining('trump',versus);
    Object.assign(G.training,{level:1,collapsed:true,invincible:false,noCooldown:false,sparring:false});
    const p=ME=G.players[0],e=G.training.target,y=(GT+GB)*.5;
    Object.assign(p,{x:420,y,z:0,face:1,inv:0,hp:650,maxHp:650,meter:175,vx:0,vy:0});
    Object.assign(e,{x:style==='range'?544:style==='wall'?620:451,y,z:0,face:-1,inv:0,hp:1200,maxHp:1200,vx:0,vy:0,barrier:0,cbD:0});
    const draw=CanvasRenderingContext2D.prototype.drawImage,sound=sfx;
    const q=window.tr={p,e,y,draw,sound,paintFrame:0,cues:[],images:[],damage:[],wall:null,tags:[]};
    const d=CanvasRenderingContext2D.prototype;
    d.drawImage=function(im,...args){if(im?.src?.includes('/trump-gavel-')&&this.globalAlpha>.025)q.images.push([q.paintFrame,im.src.split('/').at(-1),...args.slice(-4)]);return draw.call(this,im,...args);};
    sfx=(n,...a)=>{q.cues.push([G.frame,n]);return sound(n,...a);};
    render();q.images=[];
   },versus,style);
   const proc=async(n,stabilize)=>pg.evaluate((n,stabilize)=>{
    const q=window.tr,{p,e,y}=q;
    for(let i=0;i<n;i++){
     if(stabilize){e.x=p.x+31;e.y=y;e.cbD=0;e.inv=0;}
     const hp=e.hp;
     step(); G.shake=0;q.paintFrame++;render();
     if(e.hp<hp)q.damage.push([G.frame,p.state,p.atk?.id,hp-e.hp]);
     const w=G.hk.find(o=>o.kind==='wall');if(w&&q.wall===null)q.wall=[G.frame,e.x,w.x];
     if(p.atk&&q.tags.at(-1)!==p.atk.id)q.tags.push(p.atk.id);
    }
   },n,stabilize);
   if(style==='charge'){await pg.keyboard.down('k');await proc(32,true);await pg.keyboard.up('k');await proc(60,true);}
   else if(style==='heavy'){await pg.keyboard.down('k');await proc(5,true);await pg.keyboard.up('k');await proc(70,true);}
   else if(style==='light'){for(let j=0;j<17;j++){await pg.keyboard.press('j');await proc(6,true);}}
   else if(style==='range'){await pg.keyboard.press('j');await proc(38,false);}
   else if(style==='wall'){await pg.keyboard.press('r');await proc(38,false);await pg.keyboard.press('e');await proc(85,false);}
   else{await pg.keyboard.press('j');await proc(25,true);}
   const row=await pg.evaluate(style=>{
    const {p,e,cues,images,tags,damage,wall,draw,sound}=window.tr;
    CanvasRenderingContext2D.prototype.drawImage=draw;sfx=sound;
    const hit=e.tariffT>G.frame, until=e.tariffT;
    let passive=null;
    if(style==='passive'){
     const raw=(t)=>{
      e.tariffT=t;p.hp=650;p.z=0;p.inv=0;p.state='idle';p.brk=false;p.cbD=0;p.hardStun=0;p.barrier=0;
      if(G.pvp)hkHit(e,p,{dmg:10,kb:0},-1);
      else hurtPlayer(p,eDmg(e,10),-1,false,{projectile:false},e);
      return 650-p.hp;
     };
     passive={until,live:raw(until),before:raw(0)};
    }
    return {style,versus:!!G.pvp,tags,damage,wall,hit,passive,images:[...new Set(images.map(i=>i[1]))],maxLayers:Math.max(0,...Object.values(images.reduce((o,x)=>(o[x[0]]=(o[x[0]]||0)+1,o),{}))),cues:[...new Set(cues.map(x=>x[1]))],endX:e.x};
   },style);
   rows.push(row);
   if(['light','heavy','charge'].includes(style)){assert.ok(row.damage.length>0,JSON.stringify(row));assert.ok(row.images.length>=3,JSON.stringify(row));assert.equal(row.maxLayers,1,JSON.stringify(row));assert.ok(row.cues.includes(style==='light'?'tr-gavel-light':'tr-gavel-heavy'),JSON.stringify(row));}
   if(style==='range'){assert.equal(row.damage.length,0,JSON.stringify(row));}
   if(style==='wall'){assert.ok(row.wall&&row.endX<620&&row.damage.length>0&&row.cues.includes('tr-gavel-contact'),JSON.stringify(row));}
   if(style==='passive'){assert.ok(row.hit&&row.passive.before>0&&Math.abs(row.passive.live/row.passive.before-.85)<.002,JSON.stringify(row));}
  }
  assert.deepEqual(errs,[]);
  console.log(JSON.stringify(rows,null,2));
  if(process.env.TRUMP_REPORT)fs.writeFileSync(process.env.TRUMP_REPORT,JSON.stringify(rows,null,2));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
