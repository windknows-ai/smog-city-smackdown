'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const root=path.resolve(__dirname,'..'),out=process.env.PORTAL_PROOF||fs.mkdtempSync(path.join(os.tmpdir(),'smog-purification-portal-'));
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.json':'application/json'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1'),file=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
 if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',resolve).on('error',reject));
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try {
  const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.setViewport({width:1260,height:760});
  const base='http://127.0.0.1:'+server.address().port;
  await p.goto(base+'/?soloDungeon=1&soloDungeonPurification=1&soloDungeonPurificationBoss=1&seed=2');
  await p.click('[data-dungeon-hero=wukong]:enabled');
  await p.evaluate(()=>{
   const spy=CanvasRenderingContext2D.prototype.drawImage;
   window.portalDraws=[];
   CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    if(im.src?.endsWith('/portal.webp')||im.src?.endsWith('/jensen-auth-mist.webp')){
     const m=this.getTransform();
     window.portalDraws.push({file:im.src.split('/').at(-1),a:this.globalAlpha,pose:[m.a,m.b,m.c,m.d,m.e,m.f],args});
     if(window.portalDraws.length>600)window.portalDraws.shift();
    }
    return spy.call(this,im,...args);
   };
  });
  const phases=await p.evaluate(()=>{
   const c=document.createElement('canvas');c.width=480;c.height=280;const cx=c.getContext('2d');
   const o={kind:'portal',room:'boss',x:240,y:210,r:39};
   return [['locked',30,false,null],['boot',4,true,null],['charge',17,true,null],['ready',50,true,null],['idle',88,true,null],['exit',105,true,{kind:'exit',start:90}]].map(([name,clock,clear,transition])=>{
    cx.fillStyle='#17272b';cx.fillRect(0,0,480,280);portalDraws.length=0;
    const ents=[],s={clock,map:{floorRects:[]},cam:{x:0,y:0},drops:[],events:[],props:[o],rooms:{boss:{clear}},portalReadyF:0,transition};
    DungeonScene.depth(cx,s,ents);for(const e of ents)e.d();
    return {name,draws:portalDraws.slice(),png:c.toDataURL()};
   });
  });
  for(const a of phases)fs.writeFileSync(path.join(out,a.name+'.png'),Buffer.from(a.png.split(',')[1],'base64'));
  const chassis=a=>a.draws.find(x=>x.file==='portal.webp'),mist=a=>a.draws.filter(x=>x.file==='jensen-auth-mist.webp');
  const [locked,boot,charge,ready,idle,exit]=phases;
  assert.deepEqual(locked.draws,[]);
  for(const stage of [boot,charge,ready,idle,exit])assert.ok(chassis(stage),stage.name+' should draw original portal');
  const rigid=chassis(ready);
  for(const stage of [boot,charge,idle,exit]){assert.deepEqual(chassis(stage).pose,rigid.pose,stage.name+' stretched installed metal frame');assert.deepEqual(chassis(stage).args,rigid.args);}
  assert.ok(mist(charge).length>=1&&mist(ready).length>=2&&mist(exit).length>=1,'painted aperture not composited');
  assert.notDeepEqual(mist(ready).map(v=>v.pose),mist(idle).map(v=>v.pose),'active aperture not animated');
  assert.notDeepEqual(mist(ready),mist(exit),'exit should react to G transition');
  // Native render and keyboard smoke. Position and KO are fixture setup only; portal state is native.
  await p.evaluate(()=>{const x=2335,y=2190,b=G.players[0];Object.assign(b,{x,y,z:0});DungeonWorld.bound(b,[x,y]);});
  await p.waitForFunction(()=>G.boss&&DungeonWorld.snapshot().fighting==='boss',{timeout:10000});
  assert.equal((await p.evaluate(()=>DungeonWorld.snapshot())).popup?.icon==='portal',false);
  await p.evaluate(()=>{const q=G.players[0],boss=G.boss;kill(boss,1,{kb:8,by:q});poof(boss);});
  await p.waitForFunction(()=>DungeonWorld.snapshot().cleared.includes('boss'),{timeout:10000});
  await p.evaluate(()=>{const x=2706,y=2071,q=G.players[0];Object.assign(q,{x,y,z:0,vx:0,vy:0,state:'idle'});DungeonWorld.bound(q,[x,y]);});
  await p.waitForFunction(()=>DungeonWorld.snapshot().popup?.icon==='portal'&&portalDraws.some(v=>v.file==='jensen-auth-mist.webp'),{timeout:10000});
  await p.screenshot({path:path.join(out,'native-ready.png')});
  await p.keyboard.press('g');
  await p.waitForFunction(()=>DungeonWorld.snapshot().transition?.kind==='exit',{timeout:8000});
  await p.screenshot({path:path.join(out,'native-exit.png')});
  await p.waitForFunction(()=>DungeonWorld.snapshot().done,{timeout:8000});
  await p.screenshot({path:path.join(out,'native-end.png')});
  assert.deepEqual(errors,[]);
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  const calm=await p.evaluate(()=>{
   const c=document.createElement('canvas').getContext('2d'),o={kind:'portal',room:'boss',x:220,y:145,r:39};
   return [60,101].map(clock=>{
    const ents=[];portalDraws.length=0;DungeonScene.depth(c,{clock,map:{floorRects:[]},cam:{x:0,y:0},drops:[],events:[],
      props:[o],rooms:{boss:{clear:true}},portalReadyF:0},ents);for(const e of ents)e.d();
    return portalDraws.filter(v=>v.file==='jensen-auth-mist.webp');
   });
  });
  assert.equal(calm[0].length,2);
  assert.deepEqual(calm[0],calm[1],'reduced-motion aperture drifted');
  await p.goto(base+'/?soloDungeon=1');
  await p.click('[data-dungeon-hero=wukong]:enabled');
  assert.equal(await p.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('/jensen-auth-mist.webp'))),false);
  console.log(JSON.stringify({out,phases:phases.map(({name,draws})=>[name,draws.length]),fixedChassis:true,animatedAperture:true,
    reducedMotionStable:true,legacyAssetUntouched:true,native:'locked during boss; clear reveals; G sets exit; overlay finishes'}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
