'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=(process.argv[2]||'http://127.0.0.1:53219/')+'?newKits=private-eighteen-release';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 try{
  const host=await(await b.createBrowserContext()).newPage(),guest=await(await b.createBrowserContext()).newPage();
  const pages=[host,guest],errors=[];
  for(const p of pages){
   await p.evaluateOnNewDocument(()=>{
      const d=CanvasRenderingContext2D.prototype.drawImage;window.racePainted=new Set();window.lhBoundary=[];const stroke=CanvasRenderingContext2D.prototype.stroke;CanvasRenderingContext2D.prototype.stroke=function(...args){if(this.canvas.id==='c'&&this.lineWidth===48&&Math.abs(this.globalAlpha-.20)<.001&&window.lhBoundary.length<40){const m=this.getTransform();lhBoundary.push({width:this.lineWidth,xScale:m.a,yScale:m.d,scaledRatio:Math.abs(m.d/m.a)});}return stroke.apply(this,args);};
      CanvasRenderingContext2D.prototype.drawImage=function(i,...args){
         if(i instanceof HTMLImageElement&&i.src.includes('/racing-art/'))racePainted.add(new URL(i.src).pathname);
         return d.call(this,i,...args);
      };
   });
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url);await p.keyboard.press('Enter');await p.evaluate(()=>{window.lhAudio=[];window.lhTrace=[];const prev=sfx;sfx=function(n,...a){if(n.startsWith('lh-'))lhAudio.push(n);if(lhTrace.length<80)lhTrace.push(n);return prev(n,...a);};const old=hitPvP;hitPvP=function(q,a,...args){const before=q.hp,guard=q.guard,v=old(q,a,...args);if(a.by?.cls==='hamilton')lhTrace.push([before,q.hp,guard,q.face,args,a.dmg,!!HERO_SFX['lh-hit']]);return v;};});await p.setViewport({width:1280,height:720});
  }
  const both=(fn,...args)=>Promise.all(pages.map(page=>page.waitForFunction(fn,{timeout:6500},...args)));
  async function connect(){
   await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:18000});
   await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>NET.hostPeer,{timeout:18000});
   await guest.evaluate(()=>{MYLINE=['verstappen'];sendLine();});
   await host.evaluate(()=>{MYLINE=['hamilton'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
   await sleep(850);await host.evaluate(()=>startRoom());
   await both(()=>G.pvp?.st==='fight'&&G.players[0]?.cls==='hamilton'&&G.players[1]?.cls==='verstappen');
  }
  await connect();
  const out=[];
  for(const [i,key,dx,dy,loss] of [
   [0,'q',85,0,6.5],[0,'e',84,0,6.5],[0,'r',312,60,0],[0,'f',107,0,13],[0,'i',400,73,0],

  ]){
   const page=pages[i],role=i?'verstappen':'hamilton';
   await host.evaluate(({i,dx,dy,key})=>{
    const a=G.players[i],v=G.players[1-i],y=(GT+GB)/2;
    for(const p of [a,v])Object.assign(p,{y,z:0,inv:0,hp:650,maxHp:650,barrier:0,vx:0,vy:0,vz:0,state:'idle',stun:0,hardStun:0,brk:false,cbD:0,meter:245,ultCool:0,cds:{},el:'steel'});
    for(const p of [a,v])sigOf(p).reset?.(p);
    Object.assign(a,{x:350,face:1});Object.assign(v,{x:350+dx,y:y+dy,face:-1});
    G.cineNext=0;G.hitstop=0;G.hk=[];G.proj=[];G.props=[];
    if(!i&&key==='i')a.hp=625;
   },{i,dx,dy,key});
   if(i&&key==='r'){
      await page.keyboard.down('d');await host.waitForFunction(()=>G.players[1].x>=420,{timeout:3500});
      await page.keyboard.up('d');
   }
   await Promise.all(pages.map(p=>p.evaluate(()=>{lhAudio.length=0;lhTrace.length=0;})));await page.bringToFront();await page.keyboard.press(key);
   let cue=false;
   if(key==='f'){const ids=await both(()=>pvpCinematicView()?.slot==='beam'&&pvpCinematicView().id);
      assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());cue=true;
   }
   if(key==='f'){await both(()=>lhBoundary.length>0);const edges=await Promise.all(pages.map(p=>p.evaluate(()=>lhBoundary[0])));for(const obj of edges){assert.equal(obj.width,48);assert(Math.abs(obj.scaledRatio-1/1.54)<0.001);}console.log('F BOUNDARY PAINT',JSON.stringify(edges));if(process.env.RACE_SHOTS)await guest.screenshot({path:process.env.RACE_SHOTS+'/hamilton-f-boundary-linked.png'});}
   if(!i&&key==='q')await both(()=>G.players[0].barrier===7);
   if(!i&&key==='r')await both(()=>G.players[0].meter===253);
   if(!i&&key==='i'){
      await host.waitForFunction(()=>G.players[0].rcDraw&&G.players[0].state!=='ult');
      await page.keyboard.down('d');
      await host.waitForFunction(()=>G.players[0].x>=503,{timeout:3500});
      await page.keyboard.up('d');await page.keyboard.press('i');
      await both(()=>G.hk.some(o=>o.kind==='race-ground'&&o.r===8&&o.by.cls==='hamilton'));
      await both(()=>{const v=new18UltCueView();return v?.frame>12&&v.frame>G.players[0].rcRelay?.at-3||NET.role==='guest'&&v?.frame>12;});
      if(process.env.RACE_SHOTS)await guest.screenshot({path:process.env.RACE_SHOTS+'/hamilton-relay-linked.png'});
      await host.evaluate(()=>{const p=G.players[0];[p.x,p.y]=p.rcRelay.path[0];p.vx=p.vy=0;});
      await page.keyboard.down('d');await both(()=>Math.abs(G.players[0].hp-631.4)<.06&&G.players[0].meter===135);
      await page.keyboard.up('d');
   }
   if(i&&key==='i'){
      await host.waitForFunction(()=>G.players[1].rcRecord&&G.players[1].state!=='ult');
      await page.keyboard.down('d');
      await host.waitForFunction(()=>G.players[1].x>=510,{timeout:3400});
      await page.keyboard.up('d');
      await both(()=>G.hk.some(o=>o.kind==='race-authored'&&o.r===4&&o.by.cls==='verstappen'));
      const before=await host.evaluate(()=>G.players[1].x);
      await page.keyboard.down('a');
      await host.waitForFunction(before=>G.players[1].x<before-24,{timeout:1500},before);
      if(process.env.RACE_SHOTS)await guest.screenshot({path:process.env.RACE_SHOTS+'/verstappen-shadow-linked.png'});
      await page.keyboard.up('a');
      await host.waitForFunction(()=>!G.players[1].rcReplay,{timeout:4300});
   }
   if(loss)try{
      await both((i,loss)=>Math.abs(G.players[1-i].hp-(650-loss))<.061,i,loss);
   }catch(e){
      console.error(i,key,await host.evaluate(()=>G.players.map(p=>({x:p.x,y:p.y,hp:p.hp,cls:p.cls,state:p.state,cast:p.cast,energy:p.meter,record:!!p.rcRecord}))));
      throw e;
   }
   await host.waitForFunction(i=>!pvpCinematicView()&&G.players[i].state==='idle',{timeout:6000},i);
   const pair=await Promise.all(pages.map(p=>p.evaluate(i=>displayHp(G.players[1-i].hp),i)));
   assert.equal(pair[0],pair[1]);assert(Math.abs(pair[0]-(650-loss))<.08);
   await sleep(125);const sounds=await Promise.all(pages.map(p=>p.evaluate(()=>lhAudio.slice())));
   const sound=loss?['lh-hit']:key==='i'?['lh-finish']:[];if(JSON.stringify(sounds)!==JSON.stringify([sound,sound]))console.error('TRACE',key,JSON.stringify(await Promise.all(pages.map(p=>p.evaluate(()=>({lhTrace,hp:G.players.map(a=>a.hp),href:location.href}))))));assert.deepEqual(sounds,[sound,sound],key+' audio '+JSON.stringify(sounds));
   out.push({role,key,loss,cue,sounds});console.log(out.at(-1));
  }
  for(const p of pages){
   const files=await p.evaluate(()=>[...racePainted]);
   for(const role of ['hamilton'])for(const k of (role==='hamilton'?['car','pit','radio','finish','plaque','road','impact']:['q','e','r','f','i','shadow','plaque','brake','inside','reverse','apex']))assert(files.includes('/racing-art/'+role+'/'+k+'.webp'),role+' '+k);
   console.log(p===host?'host':'guest',files.sort().join(' '));
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
