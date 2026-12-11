'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core'),fs=require('node:fs/promises'),path=require('node:path');
const url=(process.argv[2]||'http://127.0.0.1:59721/')+'?newKits=private-eighteen-release&interactiveLobby=0';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--no-proxy-server','--host-resolver-rules=MAP candidate.invalid 127.0.0.1']});
 try{
  const host=await(await b.createBrowserContext()).newPage(),guest=await(await b.createBrowserContext()).newPage(),errors=[];
  for(const p of [host,guest]){
    p.on('pageerror',e=>errors.push(e.message));
    await p.setRequestInterception(true); p.on('request',r=>new URL(r.url()).hostname==='127.0.0.1'?r.continue():r.abort());
    await p.evaluateOnNewDocument(()=>{
      const orig=CanvasRenderingContext2D.prototype.drawImage;
      globalThis.footballPainted=new Set();globalThis.footballFrames={};
      CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
       if(im instanceof HTMLImageElement&&im.naturalWidth&&this.globalAlpha>.035&&im.src.includes('/football-art/')){
        const path=new URL(im.src).pathname;
        footballPainted.add(path);footballFrames[path]=(footballFrames[path]||0)+1;
       }
       return orig.call(this,im,...args);
      };
    });
    await p.goto(url);await p.keyboard.press('Enter');await p.setViewport({width:1280,height:720});
  }
  await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
  await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>NET.hostPeer,{timeout:17000});
  await guest.evaluate(()=>{MYLINE=['neymar'];sendLine();});
  await host.evaluate(()=>{MYLINE=['haaland'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
  await new Promise(r=>setTimeout(r,760));await host.evaluate(()=>startRoom());
  const both=(fn,...args)=>Promise.all([host,guest].map(p=>p.waitForFunction(fn,{timeout:6500},...args)));
  const keys={gale:'q',root:'e',vac:'r',beam:'f',ult:'i'};
  const press=(p,k)=>p.keyboard.down(keys[k]);
  const release=(p,k)=>p.keyboard.up(keys[k]);
  await both(()=>G.pvp?.st==='fight'&&G.players[0]?.cls==='haaland'&&G.players[1]?.cls==='neymar');
  const out=[];
  for(const page of [host,guest])await page.evaluate(()=>{globalThis.qaOverlay={};const orig=HKD['fb-contact'].draw;HKD['fb-contact'].draw=function(o){const res=orig(o);if(!qaOverlay.active||o.by?.cls!==qaOverlay.role)return res;const r=o.r;qaOverlay['r'+r]=(qaOverlay['r'+r]||0)+1;if((r===1||r===2||r===3)&&!qaOverlay['pic'+r]&&o.t>=3&&o.t<=o.life-3)queueMicrotask(()=>{if(!qaOverlay['pic'+r])qaOverlay['pic'+r]=document.querySelector('#c').toDataURL('image/png').split(',')[1];});return res;};});
  for(const [i,slot,d,dy,taker,loss] of [
   [1,'gale',111,29,'',8],[1,'root',118,-57,'',10],[1,'vac',93,0,'',4],[1,'beam',60,0,'',18],[1,'ult',114,0,'',33],
   [0,'gale',169,-15,'',8],[0,'root',63,0,'',8],[0,'vac',60,0,'next',8],[0,'beam',60,0,'where',16],[0,'ult',62,0,'far',35],
   [0,'beam',60,0,'whereKeys',16],[0,'ult',62,0,'whereKeys',31],
  ]){
   const sender=i?guest:host;
   await release(sender,slot);
   await host.evaluate(({i,d,dy})=>{
      const a=G.players[i],v=G.players[1-i],y=(GT+GB)/2;
      for(const p of [a,v])Object.assign(p,{y,z:0,inv:0,hp:650,maxHp:650,barrier:0,vx:0,vy:0,vz:0,state:'idle',stun:0,hardStun:0,brk:false,cbD:0,meter:250,ultCool:0,cds:{},el:'steel'});
      for(const p of [a,v])sigOf(p).reset?.(p);
      Object.assign(a,{x:350,face:1});Object.assign(v,{x:350+d,y:y+dy,face:-1});
      G.cineNext=0;G.hitstop=0;G.hk=[];G.proj=[];G.props=[];
   },{i,d,dy});
   const role=i?'neymar':'haaland';
   for(const page of [host,guest])await page.evaluate(role=>{qaOverlay={active:true,role};},role);
   const commonPose={gale:'q',root:'e',vac:'r'}[slot];
   const names=commonPose?[commonPose]:i?(slot==='beam'?['f_feint','f_strike']:['i_cut','i_strike']):
      slot==='beam'?['f_receive','f_finish']:taker==='far'?['i_header','i_farpost']:['i_header'];
   const paths=names.map(k=>'/football-art/'+role+'/'+k+'.webp');
   const mark=await Promise.all([host,guest].map(p=>p.evaluate(()=>({...footballFrames}))));
   await sender.bringToFront();await press(sender,slot);
   let cue=false;
   if(slot==='beam'){
      const ids=await both(s=>pvpCinematicView()?.slot===s&&pvpCinematicView().id,slot);
      assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());cue=true;
   }
   let receive=null;
   if(taker==='whereKeys'){
     await host.waitForFunction(()=>G.players[0].fbPass?.where&&['idle','walk'].includes(G.players[0].state));
     const m=await host.evaluate(()=>{const [a,v]=G.players,{x,y}=a.fbPass.where;v.x=x+58;v.y=y;return {x,y,from:[a.x,a.y]};});
     await host.keyboard.down('ArrowRight');
     if(m.y<m.from[1]-8)await host.keyboard.down('ArrowUp');
     else if(m.y>m.from[1]+8)await host.keyboard.down('ArrowDown');
     try{
       await host.waitForFunction(m=>!G.players[0].fbPass||Math.abs(G.players[0].y-m.y)<9,{timeout:3000},m);
       await host.keyboard.up('ArrowUp');await host.keyboard.up('ArrowDown');
       await host.waitForFunction(()=>!G.players[0].fbPass,{timeout:3000});
       receive=await host.evaluate(m=>({from:m.from,mark:[m.x,m.y],actual:[G.players[0].x,G.players[0].y]}),m);
       assert.ok(receive.actual[0]>m.from[0]+45&&Math.abs(receive.actual[1]-m.y)<27);
     }finally{
       for(const k of ['ArrowRight','ArrowUp','ArrowDown'])await host.keyboard.up(k);
     }
   }else if(taker){
     await host.waitForFunction((i,t)=>G.players[i].fbPass?.[t]&&G.players[i].state!=='cast'&&G.players[i].state!=='ult',{},i,taker);
     await host.evaluate(({i,taker})=>{
       const a=G.players[i],v=G.players[1-i];
       const dest=a.fbPass[taker];a.x=dest.x;a.y=dest.y;a.vx=a.vy=0;
       v.x=a.x+63;v.y=a.y;
     },{i,taker});
   }
   if(slot==='ult'){
      await both(()=>G.hk.some(o=>o.kind==='fb-contact'&&o.r===4));
      if(process.env.FB_SHOTS)await guest.screenshot({path:process.env.FB_SHOTS+'/'+(i?'neymar':taker==='whereKeys'?'haaland-native-near':'haaland-far')+'-commit-linked.png'});
   }
   try{await both((i,loss)=>Math.abs(G.players[1-i].hp-(650-loss))<.06,i,loss);}catch(error){
      console.error('fixture',i,slot,await host.evaluate(()=>G.players.map(p=>({cls:p.cls,hp:p.hp,state:p.state,cd:p.cdMax,m:p.meter,pos:[p.x,p.y]}))),await guest.evaluate(()=>G.players.map(p=>({cls:p.cls,hp:p.hp,state:p.state,pos:[p.x,p.y]}))));throw error;
   }
   await release(sender,slot);
   await both(i=>!pvpCinematicView()&&G.players[i].state==='idle',i);
   const pair=await Promise.all([host,guest].map(page=>page.evaluate(i=>displayHp(G.players[1-i].hp),i)));
   assert.equal(pair[0],pair[1]);assert(Math.abs(650-loss-pair[0])<.055);
   const poses=Object.fromEntries(await Promise.all(paths.map(async path=>{
     await Promise.all([host,guest].map((p,j)=>p.waitForFunction((f,n)=>footballFrames[f]>n,{timeout:3500},path,mark[j][path]||0)));
     return [path.split('/').at(-1),await Promise.all([host,guest].map((p,j)=>p.evaluate(f=>footballFrames[f],path).then(n=>n-(mark[j][path]||0))))];
   })));
   if(slot==='beam'||slot==='ult'){
     await both(role=>footballPainted.has('/football-art/'+role+'/plaque.webp'),role);
     if(slot==='beam')await both(role=>footballPainted.has('/football-art/'+role+'/impact.webp'),role);
   }
   const snapshots=[];
   for(const [side,page] of [host,guest].entries()){
     const shot=await page.evaluate(()=>qaOverlay);for(const [k,img] of Object.entries(shot))if(k.startsWith('pic')){await fs.writeFile(path.join(process.env.FB_SHOTS,[role,slot,taker||'base',side,k].join('-')+'.png'),Buffer.from(img,'base64'));delete shot[k];}
     snapshots.push(shot);
   }
   out.push({snapshots,role:i?'neymar':'haaland',slot,loss:+(650-pair[0]).toFixed(1),cue,poses,receive});
   console.log(out.at(-1));
  }
  for(const p of [host,guest]){
    const seen=await p.evaluate(()=>[...footballPainted].sort());
    for(const role of ['neymar','haaland'])for(const f of ['ball','trail','impact','plaque'])assert(seen.includes('/football-art/'+role+'/'+f+'.webp'),role+' '+f);
    console.log('Painted actual canvas on',p===host?'host':'guest',seen.join(' '));
  }
  await fs.writeFile(path.join(process.env.FB_SHOTS,'football.json'),JSON.stringify(out,null,2));
  const bare=await b.newPage();
  for(const off of [url.split('?')[0]]){
    await bare.goto(off,{waitUntil:'domcontentloaded'});
    assert.equal(await bare.evaluate(()=>ROSTER.length===51&&!CLASSES.neymar&&!CLASSES.haaland),true);
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
