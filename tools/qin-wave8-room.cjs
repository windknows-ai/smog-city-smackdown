
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.APPDATA+'/npm/node_modules/@playwright/cli/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
const url=process.argv[2],dir=process.argv[3]; const errors=[],out=[];
try {
 const [h,g]=await Promise.all([b.newPage({viewport:{width:960,height:540}}),b.newPage({viewport:{width:960,height:540}})]);
 const t={timeout:18000,polling:35};const w=(p,f,v)=>p.waitForFunction(f,v,t);
 for(const p of [h,g]){p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await p.goto(url);await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await w(h,()=>!!NET.room&&!!NET.code);
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await w(g,()=>!!NET.hostPeer);
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['qin'];sendLine();});await new Promise(r=>setTimeout(r,680));await h.evaluate(()=>startRoom());
 for(const p of [h,g])await w(p,()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='qin');
 const snapshot=p=>p.evaluate(()=>({frame:G.frame, hp:G.players.map(q=>+q.hp.toFixed(1)),fx:G.hk.map(o=>o.kind),cue:pvpCinematicView()?.id}));
 for(const [id,key,fx,x] of [['gale','q','qi-lane:1',415],['root','e','qi-sentinel:0',481],['vac','r','qi-sentinel:2',360],['beam','f','qi-lane:2',450],['ult','i','qi-circle:0',460]]){
  await w(h,()=>!G.cine&&!G.ultStage&&G.frame>=(G.cineNext||0)&&!['cast','ult'].includes(G.players[1].state));
  await h.evaluate(({id,x})=>{
   const [e,a]=G.players,y=(GT+GB)/2;G.hk=[];G.hitstop=0;G.truck=null;G.pvp.chaos=false;
   for(const [q,xx,face,meter] of [[e,x,-1,0],[a,315,1,id==='ult'?ultCost(1,a):150]]) {
    Object.assign(q,{x:xx,y,z:0,hp:id==='vac'&&q===a?2:650,maxHp:650,inv:0,brk:false,juggle:0,cbD:0, ultCool:0,meter,
      state:'idle',t:0,stun:0,rooted:0,hardStun:0,pinUntil:0,barrier:0,barrierT:0,vx:0,vy:0,vz:0,face,running:false,guard:0,nsT:0,fhT:0,furyT:0,pvpSkillStunUntil:0});
    q.cds={gale:0,root:0,vac:0,beam:0,qiEdict:0,qiSentinel:0,qiJade:0,qiWall:0};q.inp.held={};
   }
  },{id,x});
  await g.keyboard.press(key);let cue;
  if(['beam','ult'].includes(id)){
   const ids=await Promise.all([h,g].map(p=>w(p,s=>pvpCinematicView()?.slot===s&&pvpCinematicView()?.id,id)));
   cue=await ids[0].jsonValue();assert.equal(cue,await ids[1].jsonValue());
   const before=await snapshot(h);
   if(dir)await g.screenshot({path:path.join(dir,'linked-'+id+'.png')});
   await new Promise(r=>setTimeout(r,70)); const next=await snapshot(h); assert.equal(before.frame,next.frame); assert.deepEqual(before.hp,next.hp);
  }
  await w(g,kind=>G.hk.some(o=>o.by?.cls==='qin'&&o.kind+':'+o.z===kind),fx);
  if(id==='vac'||id==='beam')for(const p of [h,g])await w(p,n=>G.players[1].barrier===n,id==='vac'?13:10);
  else if(id==='ult')for(const p of [h,g])await w(p,()=>G.players[0].hp<=626);
  else if(id==='root')for(const p of [h,g])await w(p,()=>G.players[0].hp<647);
  else for(const p of [h,g])await w(p,()=>G.players[0].hp<650);
  const host=await snapshot(h),guest=await snapshot(g);
  assert.deepEqual(host.hp,guest.hp);
  const state=await h.evaluate(()=>{const [e,a]=G.players;return {pin:e.pinUntil-G.frame,shield:a.barrier,left:a.barrierT};});
  if(id==='beam')assert.ok(state.pin>65&&state.shield===10);
  if(id==='vac')assert.equal(state.shield,13);
  if(id==='beam'){
    const buffers=new Map();
    for(const p of [h,g])await p.evaluate(()=>{window.qRing={rings:0,active:0,fade:[]};const old=paintFx;paintFx=function(id,n,...rest){const a=G?.players?.[1];if(id==='status-protection'&&n===0&&a?.cls==='qin'&&Math.abs(rest[0]-a.x)<4)qRing.rings++;return old(id,n,...rest)};
       const raw=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(im,...rest){if(im instanceof HTMLCanvasElement&&G?.players?.[1]?.barrier>0)qRing.active++;return raw.call(this,im,...rest);};});
    for(const p of [h,g])await w(p,()=>!G.players[1].barrier&&!G.hk.some(o=>o.kind==='qi-sentinel'&&o.z===5));
    for(const p of [h,g]){const proof=await p.evaluate(()=>qRing);assert.equal(proof.rings,0);assert.ok(proof.active>0);buffers.set(p===h?'host':'guest',proof);}
    state.expiry=Object.fromEntries(buffers);
  }
  out.push({id,key,host,guest,cue,state});
 }
 console.log(JSON.stringify({out,errors},null,2));assert.deepEqual(errors,[]);
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
