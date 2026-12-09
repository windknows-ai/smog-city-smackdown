const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});try{
 const u=process.argv[2]||'http://127.0.0.1:51930/',errs=[], pages=[];
 for(let i=0;i<2;i++){
  const p=await (await b.createBrowserContext()).newPage();pages.push(p);
  p.on('pageerror',e=>errs.push(e.message));
  p.on('console',msg=>{if(msg.text().includes('Cinematic artwork skipped'))errs.push(msg.text());});
  await p.setViewport({width:960,height:540});
  await p.goto(u); await p.waitForFunction(()=>typeof CINE_ART!=='undefined'&&typeof CINE_ART.wukong==='function');
  await p.waitForFunction(()=>['wu-hair-cast','wu-double-rush','wu-heaven-raise','wu-heaven-slam','wu-nimbus'].every(fxOk));
  await p.evaluate(()=>{
   const draw=CINE_ART.wukong, beam=CINE_F_LOCAL.wukong, orig=ctx.drawImage, sound=draw.sound;
   const evidence=window.actualCinema={draws:[],audio:[],active:null};
   ctx.drawImage=function(im,...a){
    if(evidence.active){for(const k of ['wu-hair-cast','wu-double-rush','wu-hair-tuft','wu-hair-split','wu-hair-nimbus','wu-hair-petals','wu-heaven-raise','wu-heaven-slam','wu-nimbus'])if(FXI[k]===im||im?.src?.endsWith("/"+k+".webp"))evidence.active.assets.push(k);}
    return orig.call(this,im,...a);
   };
   const measure=(draw)=>(actor,cue,g)=>{
    const row={id:cue.id,slot:cue.slot,p:cue.progress,frame:G.frame,hp:G.players.map(p=>p.hp),assets:[]};
    evidence.active=row;
    try{return draw(actor,cue,g);}finally{evidence.active=null;evidence.draws.push(row);}
   };
   CINE_ART.wukong=measure(draw); CINE_F_LOCAL.wukong=measure(beam);
   CINE_ART.wukong.sound=(cue,actor)=>{evidence.audio.push(cue.id);return sound(cue,actor);};
  });
 }
 const [host,guest]=pages;
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:15000});
 await guest.evaluate(()=>{MYLINE=['wukong'];sendLine();});
 await host.evaluate(()=>{MYLINE=['wukong'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,800));await host.evaluate(()=>startRoom());
 for(const p of pages)await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='wukong'&&G.players[0]?.cls==='wukong',{timeout:20000});
 const prep=(slot,i)=>{
   const [a,b]=G.players,y=(GT+GB)/2;
   for(const [j,p] of G.players.entries()) Object.assign(p,{x:j?505:400,y,z:0,vz:0,vx:0,vy:0,face:j?-1:1,inv:0,state:'idle',t:0,hp:650,maxHp:650,meter:j===i?(slot==='ult'?ultCost(1,p):128):0});
   G.pvp.chaos=false;G.truck=null;
 };
 const stats={};
 for(const [slot,i,expected] of [['beam',1,630],['ult',0,615]]){
  await host.waitForFunction(()=>G.frame>=(G.cineNext||0));
  await host.evaluate(prep,slot,i);
  const old=await host.evaluate(()=>G.frame);
  await pages[i].evaluate(c=>devPress(DEV.solo,c),slot);
  const cue=await host.waitForFunction((slot,i)=>G.cine?.slot===slot&&G.cine.player===i&&G.cine.id,{},slot,i).then(x=>x.jsonValue());
  for(const p of pages)await p.waitForFunction(id=>window.actualCinema.draws.some(r=>r.id===id&&r.p>=.30),{timeout:15000},cue);
  for(const p of pages)await p.waitForFunction(i=>G.players[1-i].hp<650&&!pvpCinematicView(),{timeout:15000},i);
  if(slot==='ult')await guest.waitForFunction(()=>G.hk.some(o=>o.kind==='wuHeavenCrater'&&o.t>=o.b),{timeout:8000});
  await new Promise(r=>setTimeout(r,200));
  const actual=await guest.evaluate(i=>G.players[1-i].hp,i);
  assert(Math.abs(actual-expected)<0.8,'unexpected damage: '+slot+' '+actual);
  assert.equal(await host.evaluate(i=>Math.round(G.players[1-i].hp*10)/10,i),actual);
  const observations=await Promise.all(pages.map(p=>p.evaluate(id=>({draws:window.actualCinema.draws.filter(r=>r.id===id),sound:window.actualCinema.audio.filter(k=>k===id).length}),cue)));
  const hf=observations[0].draws[0].frame;
  assert(hf>=old&&hf<old+90);
  for(const {draws,sound} of observations){
   assert.equal(sound,1,'cinematic sound schedule replayed');
   assert(draws.some(r=>r.p<.6)&&draws.some(r=>r.p>.7),'missing beginning/middle or finish');
   assert(draws.every(r=>r.frame===draws[0].frame),'battleground advanced during presentation');
   assert(draws.every(r=>r.hp.every(h=>h===650)),'damage during frozen presentation');
   const assets=new Set(draws.flatMap(r=>r.assets));
   for(const k of (slot==='beam'?['wu-double-rush','wu-hair-tuft','wu-hair-split','wu-hair-nimbus','wu-hair-petals']:['wu-heaven-raise','wu-heaven-slam']))assert(assets.has(k),'did not paint authored animation '+k);
  }
  stats[slot]={acceptedFrom:i?'guest':'host',hostDraws:observations[0].draws.length,guestDraws:observations[1].draws.length,unchangedBattleFrame:hf,finalHp:actual};
 }
 assert.deepEqual(errs,[]);
 console.log(JSON.stringify(stats));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
