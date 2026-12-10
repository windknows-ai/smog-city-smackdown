'use strict';
const pp=require('puppeteer-core'),fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const out=path.resolve(process.env.NW_LINKED_SHOTS),origin='http://127.0.0.1:'+process.env.NW_LOCAL_TEST_PORT;
const url=origin+'/?newKits=private-eighteen-release&interactiveLobby=0';
(async()=>{await fs.mkdir(out,{recursive:true});const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-features=WebRtcHideLocalIpsWithMdns','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});try{
 const errors=[],summary=[];
 for(const on of process.env.THOR_CONTROL_ONLY?[false]:[false,true]){
  const ctxs=[],pages=[],loads=[],facts=[];
  for(let i=0;i<2;i++){const c=await b.createBrowserContext(),p=await c.newPage();ctxs.push(c);pages.push(p);p.on('pageerror',e=>errors.push(e.message));await p.setViewport({width:1280,height:720});
   p.on('request',r=>{const u=new URL(r.url());if(u.origin!==origin)return;if(/thor-(?:i-thunder|gait)-review\.webp$/.test(u.pathname))loads.push(i);});
   await p.evaluateOnNewDocument(()=>{window.rows=[];window.shots={};const draw=CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage=function(im,...a){const result=draw.call(this,im,...a);
     if(this.canvas.id==='c'&&/thor-(?:i-thunder|gait)-review\.webp$/.test(im?.src||'')){
      const p=G.players.find(x=>x.cls==='thor'),m=this.getTransform(),gait=im.src.endsWith('thor-gait-review.webp');
      const ix=(a[0]?1:0)+(a[1]?2:0);
      const key=(gait?['holdA','holdB','bareA','bareB']:['reserve','bare','charge','burst'])[ix];
      const row=G.hk.find(o=>o.kind==='nw-thor-hammer'&&o.by?.uid===p.uid&&!o.dead&&(o.r===7||o.r===8));
      const away=G.hk.some(o=>o.kind==='nw-thor-hammer'&&o.by?.uid===p.uid&&!o.dead&&o.r===2);
      rows.push({key,gait,st:p.state,dir:p.face,flip:Math.sign(m.a),t:row?.t,r:row?.r,away,z:p.z,cyc:p.cyc,run:!!p.running,e:Math.round(m.e-p.x*RS),f:Math.round(m.f-(p.y-p.z)*RS)});
      const shot=gait?key+'-'+p.face:key+'-'+(+window.reviewAwayCase);
      if(!shots[shot]&&(key!=='burst'||row?.t>=20))queueMicrotask(()=>{shots[shot]=this.canvas.toDataURL().split(',')[1]});
     }return result;};
   });
   await p.goto(url+(on?'&new18ArtReview=1&thorUltimateReview=1&thorGaitReview=1':''));await p.keyboard.press('Enter');await p.evaluate(()=>SET.shake=false);
  }
  const [h,g]=pages,w=(p,f,...a)=>p.waitForFunction(f,{timeout:12000,polling:20},...a).catch(async e=>{console.log(String(f),a,await p.evaluate(()=>({keys:Object.keys(shots),p:G.players.slice(0,2).map(v=>({st:v.state,x:v.x,hp:v.hp,t:v.t,face:v.face,cyc:v.cyc})),fx:G.hk.filter(o=>o.by?.cls==='thor').map(o=>[o.r,o.t,o.px,o.py])})).catch(()=>null));throw e;}),both=(f,...a)=>Promise.all(pages.map(p=>w(p,f,...a)));
  await h.evaluate(()=>netHost());await w(h,()=>NET.room&&NET.code);await g.evaluate(x=>netJoin(x),await h.evaluate(()=>NET.code));await w(g,()=>NET.hostPeer);
  await w(h,()=>G.players.some(x=>x.peer));await g.evaluate(()=>{MYLINE=['odin'];sendLine();});await w(h,()=>G.players.some(x=>x.peer&&x.pkRaw?.[0]==='odin'));
  await h.evaluate(()=>{MYLINE=['thor'];sendLine();Object.assign(RULES,{mode:1,fmt:1,haz:0,dmg:100,hp:100,can:0});syncPVP();startRoom();});
  await both(()=>G.pvp?.st==='fight'&&G.players[0]?.cls==='thor');
  for(const away of [false,true]){
   console.log({on,away});
   for(const p of pages)await p.evaluate(away=>{window.reviewAwayCase=away;},away);
   await h.evaluate(away=>{const [p,e]=G.players,y=(GT+GB)/2;
    Object.assign(p,{x:480,y,z:0,face:1,state:'idle',t:0,vx:0,vy:0,vz:0,inv:0,barrier:0,hp:500,maxHp:500,meter:160,ultCool:0,cds:{gale:0,root:0,vac:0,beam:0}});
    Object.assign(e,{x:260,y,z:0,face:1,state:'idle',t:0,vx:0,vy:0,vz:0,inv:0,hp:500,maxHp:500,barrier:0,stun:0,hardStun:0,pinUntil:0,el:pvpElementOf(p)});
   },away);
   await both(()=>G.players.every(p=>p.hp===500));
   await h.bringToFront();
   if(away){await h.keyboard.press('KeyQ',{delay:40});await both(()=>sprOf(G.players[0])?.src.endsWith('/thor-away.webp'));}
   const walked=[];
   for(const d of [1,-1]){
     await h.evaluate(d=>{Object.assign(G.players[0],{x:480,face:d,vx:0,vy:0,state:'idle',t:0});},d);
     await both(d=>G.players[0].x===480&&G.players[0].face===d,d);
     const key=d>0?'ArrowRight':'ArrowLeft';
     console.log('walk',d);await h.keyboard.down(key);
     await both(d=>G.players[0].state==='walk'&&d*(G.players[0].x-480)>24,d);
     if(on)await both((d,away)=>!!shots[(away?'bare':'hold')+'A-'+d]&&!!shots[(away?'bare':'hold')+'B-'+d],d,away);
     await new Promise(r=>setTimeout(r,460));
     await h.keyboard.up(key);
     await both(d=>G.players[0].state==='idle'&&d*(G.players[0].x-480)>30,d);
     const results=await Promise.all(pages.map(p=>p.evaluate(()=>({x:G.players[0].x,hp:G.players[0].hp,held:sprOf(G.players[0])?.src.endsWith('/thor.webp')}))));
     assert.ok(Math.abs(results[0].x-results[1].x)<10,JSON.stringify(results));
     for(const r of results){assert.equal(r.hp,500);assert.equal(r.held,!away);}
     walked.push({d,healthy:true,held:!away});
   }
   await h.evaluate(()=>{const [p,e]=G.players,y=(GT+GB)/2;
    Object.assign(p,{x:480,y,z:0,face:1,state:'idle',t:0,vx:0,vy:0,vz:0,inv:0,barrier:0,hp:500,maxHp:500,meter:160});
    Object.assign(e,{x:526,y,z:0,face:-1,state:'idle',t:0,vx:0,vy:0,vz:0,inv:0,hp:500,maxHp:500,barrier:0,stun:0,hardStun:0,pinUntil:0,el:pvpElementOf(p)});});
   await both(()=>G.players[0].x===480&&G.players[1].x===526);
   console.log('reserve');await h.keyboard.press('KeyI',{delay:40});
   await both(()=>G.hk.some(o=>o.kind==='nw-thor-hammer'&&o.by?.cls==='thor'&&o.r===7&&o.px===26));
   if(on)await both(away=>!!shots[(away?'bare':'reserve')+'-'+(+away)],away);
   assert.ok((await Promise.all(pages.map(p=>p.evaluate(()=>!pvpCinematicView())))).every(Boolean));
   await g.bringToFront();await g.keyboard.press('KeyJ',{delay:65});
   await both(()=>G.hk.some(o=>o.kind==='nw-thor-hammer'&&o.by?.cls==='thor'&&o.r===7&&o.py>0));
   const stored=await h.evaluate(()=>G.hk.find(o=>o.kind==='nw-thor-hammer'&&o.by?.cls==='thor'&&o.r===7).py);
   assert.ok(stored>0&&stored<26);
   await both(()=>G.players[0].state==='idle');
   await h.bringToFront();console.log('release');await h.keyboard.press('KeyI',{delay:40});
   await both(()=>pvpCinematicView()?.slot==='ult'||G.hk.some(o=>o.kind==='nw-thor-hammer'&&o.by?.cls==='thor'&&o.r===8));
   if(on)await both(away=>!!shots['charge-'+(+away)]&&!!shots['burst-'+(+away)],away);
   await both(stored=>Math.abs(500-G.players[1].hp-23.8*stored/26)<.08,stored);
   const results=await Promise.all(pages.map(p=>p.evaluate(()=>({hp:Math.round(G.players[0].hp*100)/100,target:Math.round(G.players[1].hp*100)/100,x:G.players[0].x,y:G.players[0].y,meter:Math.round(G.players[0].meter),held:sprOf(G.players[0])?.src.endsWith('/thor.webp')}))));
   assert.ok(Math.abs(results[0].target-results[1].target)<.07&&Math.abs(results[0].x-results[1].x)<1,JSON.stringify(results));
   for(const r of results){assert.equal(r.hp,500);assert.equal(r.y,420);assert.equal(r.held,true);assert.equal(r.meter,40);}
   const casts=await h.evaluate(()=>pst(G.players[0]).casts[SLOTS.length]);facts.push({away,stored,casts,walked,...results[0],x:Math.round(results[0].x)});
   await both(()=>!pvpCinematicView()&&!G.hk.some(o=>o.kind==='nw-thor-hammer'&&o.by?.cls==='thor'&&(o.r===7||o.r===8)));
  }
  for(const [i,p] of pages.entries()){
   const {rows,shots}=await p.evaluate(()=>({rows,shots}));assert.equal(Boolean(rows.length),on);
   if(on){assert.equal(Object.keys(shots).length,14);
    const good=r=>r.dir===r.flip&&r.z<1&&Math.abs(r.e)<=1&&Math.abs(r.f)<=1&&(r.gait?
      r.st==='walk'&&!r.run&&r.key.startsWith(r.away?'bare':'hold')&&r.key.endsWith(Math.sin(r.cyc||0)>=0?'A':'B'):
      r.st==='idle'&&(r.key==='reserve'?r.r===7&&r.t<15&&!r.away:r.key==='bare'?r.r===7&&r.t<15&&r.away:r.r===8&&!r.away&&(r.key==='burst'?r.t>=20&&r.t<28:r.t<20)));
    const bad=rows.filter(r=>!good(r));assert.equal(bad.length,0,JSON.stringify(bad.slice(0,12)));}
   for(const [key,s] of Object.entries(shots))await fs.writeFile(path.join(out,i+'-'+key+'.png'),Buffer.from(s,'base64'));
   await fs.writeFile(path.join(out,'frames-'+(+on)+'-'+i+'.json'),JSON.stringify(rows));
  }
  assert.deepEqual(loads.sort(),on?[0,0,1,1]:[]);summary.push({on,loads,facts});for(const c of ctxs)await c.close();
 }
 if(summary.length===2)assert.deepEqual(summary[0].facts,summary[1].facts);assert.deepEqual(errors,[]);console.log(JSON.stringify({summary,errors},null,2));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
