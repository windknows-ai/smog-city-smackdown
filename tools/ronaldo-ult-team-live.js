const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
 const pages=[],errors=[];
 for(let i=0;i<4;i++){const p=await(await b.createBrowserContext()).newPage();p.on('pageerror',e=>errors.push(e.message));pages.push(p);await p.goto(process.argv[2]||'http://127.0.0.1:53171/');}
 const [host,...guests]=pages;
 const wait=(page,fn,...args)=>page.waitForFunction(fn,{timeout:18000,polling:50},...args);
 const all=(fn,...args)=>Promise.all(pages.map(p=>wait(p,fn,...args)));
 await host.evaluate(()=>netHost());await wait(host,()=>NET.room&&NET.code);
 const code=await host.evaluate(()=>NET.code);
 const lines=[['ronaldo','ranger','qin'],['odin','wukong','turing'],['gates','einstein','curie'],['tesla','darwin','mbappe']];
 for(let i=0;i<guests.length;i++){
  const p=guests[i];await p.evaluate(c=>netJoin(c),code);await wait(p,()=>NET.hostPeer);
  await p.evaluate(l=>{MYLINE=l;sendLine();},lines[i+1]);
  await wait(host,n=>G.players.length===n,i+2);
 }
 await host.evaluate(l=>{Object.assign(RULES,{mode:2,fmt:1,time:180,haz:0,can:0,dmg:100,hp:100,en:0});MYLINE=l;sendLine();syncPVP();},lines[0]);
 await wait(host,l=>G.players.length===4&&G.players.every((p,i)=>!i||p.pkRaw?.join()===l[i].join()),lines);
 await host.evaluate(()=>startRoom());
 await all(()=>G.pvp?.st==='fight'&&G.pvp.teams&&G.players.length===4);
 const trace=[];
 for(const label of ['no-portal','late-portal','near-priority','near-protected-fallback','near-protection-expires']){
  const portal=label==='late-portal',mixed=label.startsWith('near'),protection=label.endsWith('fallback')?94:label.endsWith('expires')?93:0;
  await wait(host,()=>!G.cine&&!G.ronaldoUltTails?.length&&G.frame>=(G.cineNext||0)&&G.players[0].state!=='ult');
  await host.evaluate(({mixed,protection})=>{
   G.hk=[];G.truck=null;G.pvp.chaos=false;
   const y=416;
   G.players.forEach((q,i)=>Object.assign(q,{x:[320,mixed?460:140,320,mixed?620:40][i],y,z:0,vx:0,vy:0,inv:i===3&&!mixed?1000:0,state:'idle',barrier:0,face:i===1?-1:1,hp:800,maxHp:800}));
   const caster=G.players[0];caster.meter=ultCost(1,caster);caster.ultCool=0;
   const prev=step;let cast=null,cue=null;const seen=new Set(),done=new Set();window.crTrace={open:null,balls:[],contacts:[],hp:[],cast:null,locks:{},recover:null,invAt:{}};
   const log=crTrace;
   step=function(...a){
    const oldHP=[G.players[1].hp,G.players[3].hp],result=prev.apply(this,a);
    if(G.cine&&G.cine.id!==cue&&!log.open){cue=G.cine.id;log.open=G.players.map(q=>[q.x,q.y,q.face]);}
    if(cast===null&&caster.state==='ult'){
     cast=G.frame;
     // Pin the fixture clock to actual I opening, not variable relay readiness.
     if(protection)G.players[1].inv=protection;
    }
    if(cast!==null&&[0,93,101].includes(G.frame-cast))log.invAt[G.frame-cast]=G.players[1].inv;
    if(cast!==null&&G.frame-cast<155){
     for(const o of G.hk)if(o.by===caster&&o.kind==='kball'&&o.life===70&&!seen.has(o)){seen.add(o);log.balls.push([G.frame-cast,caster.x,o.x]);}
     for(const o of seen)if(o.dead&&!done.has(o)){done.add(o);log.contacts.push(G.frame-cast);}
     for(const [i,j] of [[0,1],[1,3]])if(oldHP[i]>G.players[j].hp)log.hp.push([G.frame-cast,j,G.players[j].hp]);
     const s=G.ronaldoUltTails?.find(s=>s.caster===G.players[0]);
     if([78,79,82,83,90,92,93,94].includes(G.frame-cast))log.locks[G.frame-cast]=[G.players[0].state,G.players[0].x,...[1,3].map(i=>!!s?.anchors.has(G.players[i].uid))];
    }
    if(cast!==null)log.cast=G.frame-cast;
    return result;
   };
  },{mixed,protection});
  await all(m=>G.players[0].x===320&&G.players[1].x===(m?460:140)&&G.players[2].x===320&&G.players[3].x===(m?620:40),mixed);
  await host.evaluate(()=>{devRelease(DEV.solo,'ult');devPress(DEV.solo,'ult');});
  const ids=await all(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(new Set(await Promise.all(ids.map(t=>t.jsonValue()))).size,1);
  await all(()=>!pvpCinematicView()&&G.players[0].state==='ult');
  if(portal){
   const ally=pages[2];await ally.evaluate(()=>{devRelease(DEV.solo,'gale');devPress(DEV.solo,'gale');});
   await all(()=>G.players[0].x===650&&G.hk.some(o=>o.kind==='window'&&o.by?.idx===2&&o.b===2));
   await host.evaluate(()=>devPress(DEV.solo,'right'));
  }
  await wait(host,()=>crTrace.cast>150);
  const row=await host.evaluate(()=>crTrace);trace.push(row);
  const hp=await host.evaluate(()=>[G.players[1].hp,G.players[3].hp]);
  await all(hp=>Math.abs(G.players[1].hp-hp[0])<=.11&&Math.abs(G.players[3].hp-hp[1])<=.11,hp);
  row.final=hp;console.log(JSON.stringify({label,row}));
  await host.evaluate(()=>devRelease(DEV.solo,'right'));
 }
 assert.deepEqual(trace[0].open,trace[1].open);
 assert.deepEqual(trace.map(r=>r.balls.map(([t])=>t)),Array(trace.length).fill([42,49,56,63,70,77]));
 assert.equal(trace[0].balls[0][1],320);assert.equal(trace[1].balls[0][1],650);
 assert.deepEqual(trace[0].balls.map(r=>r[2]),trace[1].balls.map(r=>r[2]));
 assert.deepEqual(trace[0].contacts,trace[1].contacts);assert.deepEqual(trace[0].contacts,[54,61,68,75,82,89]);assert.deepEqual(trace[0].final,trace[1].final);assert.ok(trace[1].locks[79][1]>650);
 assert.deepEqual(trace[2].final.map(Math.round),[765,800]);assert.deepEqual(trace[3].final.map(Math.round),[800,765]);
 assert.deepEqual(trace[2].locks[82].slice(2),[true,true]);
 assert.deepEqual(trace[2].locks[83].slice(2),[false,false]);
 assert.deepEqual(trace[3].locks[92].slice(2),[true,true]);
 assert.deepEqual(trace[3].locks[93].slice(2),[false,false]);
 assert.equal(trace[3].invAt[0],94);assert.equal(trace[3].invAt[93],1);
 assert.equal(trace[4].invAt[0],93);assert.equal(trace[4].invAt[93],0);
 assert.deepEqual(trace[4].final.map(Math.round),[794,765]);
 assert.deepEqual(trace[4].hp.filter(r=>r[1]===1).map(r=>r[0]),[101]);
 assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
