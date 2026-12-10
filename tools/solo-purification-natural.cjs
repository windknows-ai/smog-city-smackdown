'use strict';
const assert=require('node:assert/strict');
const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
// Read-only game inspection and native browser keyboard actions. No injected
// positions, damage, energy, kill/clear, inventory, or game configuration.
const base=process.env.PURIFICATION_PREVIEW||'http://127.0.0.1:54390';
const optional=process.argv.includes('--optional');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try {
const p=await b.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errors.push('HTTP '+r.status()+' '+r.url());});
await p.setViewport({width:1260,height:760});
await p.goto(base+'/?soloDungeon=1&soloDungeonPurification=1&soloDungeonPurificationBoss=1&seed=2');
await p.click('[data-dungeon-hero=wukong]:enabled');
const read=()=>p.evaluate(()=>{const s=DungeonWorld.snapshot(),q=G.players[0];return {...s,face:q.face,hp:q.hp,maxHp:q.maxHp,meter:q.meter,pstate:q.state,es:G.enemies.filter(e=>!e.dead&&!e.remove).map(e=>({x:e.x,y:e.y,z:e.z,hp:e.hp,t:e.type,k:e._puriPart}))};});
const fmt=s=>[s.clock,s.current,s.fighting,s.x.toFixed(),s.y.toFixed(),s.hp.toFixed(1),s.meter.toFixed(),s.puriBoss,s.es.map(e=>[e.t,e.x.toFixed(),e.y.toFixed(),e.hp.toFixed()]),s.cleared,s.credits];
const tap=async (k,ms)=>{await p.keyboard.down(k);try{await wait(ms);}finally{await p.keyboard.up(k);}};
const ax=async(a,d,tol=12)=>{
let old=NaN,stuck=0;
for(let i=0;i<130;i++){
 const s=await read(),cur=s[a],v=d-cur;
 if(Math.abs(v)<tol)return;
 if(Math.abs(cur-old)<.15)stuck++;else stuck=0;
 if(stuck>6||s.hp<=0)throw Error('move '+a+' '+d+' stuck: '+JSON.stringify(fmt(s)));
 old=cur;await tap(a==='x'?(v>0?'ArrowRight':'ArrowLeft'):(v>0?'ArrowDown':'ArrowUp'),Math.min(230,Math.max(20,Math.abs(v)*3.15)));
}
throw Error('move iterations '+a+' '+d);
};
const shoot=async s=>{
 let e=s.es.find(e=>e.k==='left')??s.es.find(e=>e.k==='right')??s.es.find(e=>e.k==='body');
 if(!e)e=s.es.slice().sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[0];
 if(!e){await wait(100);return;}
 // Stay at jabbing distance, favoring the current side. A few reported
 // rounded pixels of actual movement after a key tap is fine.
 const side=Math.abs(e.x-s.x)>12?Math.sign(s.x-e.x):(s.face>0?-1:1);
 const x=e.x+side*(e.k?43:46);
 const y=e.y;
 if(Math.abs(y-s.y)>26&&s.pstate!=='atk')await tap(y>s.y?'ArrowDown':'ArrowUp',Math.min(150,Math.max(30,Math.abs(y-s.y)*3)));
 if(Math.abs(x-s.x)>20&&s.pstate!=='atk')await tap(x>s.x?'ArrowRight':'ArrowLeft',Math.min(140,Math.max(31,Math.abs(x-s.x)*3)));
 s=await read();
 if(Math.abs(e.x-s.x)>12&&Math.sign(e.x-s.x)!==s.face)await tap(e.x>s.x?'ArrowRight':'ArrowLeft',25);
 if(Math.abs(e.y-s.y)<50&&Math.abs(e.x-s.x)<242){
   if(!s.cd.gale)await p.keyboard.press('q');
   else if(!s.cd.beam&&s.meter>=50&&Math.abs(e.x-s.x)<120)await p.keyboard.press('f');
   else if(!s.cd.root&&Math.abs(e.x-s.x)<120)await p.keyboard.press('e');
   else await p.keyboard.press('j');
 }else if(Math.abs(e.y-s.y)<66&&Math.abs(e.x-s.x)<310&&!s.cd.gale)await p.keyboard.press('q');
 await wait(140);
};
const fightBoss=async s=>{
 // Read the same warning rectangle drawn to the player. Move with keys before
 // committing to the next valve; do not repeat blind attacks inside a warning.
 const b=s.puriBoss;
 if(!b||!s.es.length){await wait(95);return;}
 const inside=(x,y)=>!!b.area&&x>=b.area.x&&x<b.area.x+b.area.w&&y>=b.area.y&&y<b.area.y+b.area.h;
 const left=s.es.find(e=>e.k==='left'),right=s.es.find(e=>e.k==='right'),body=s.es.find(e=>e.k==='body');
 const attack=b.kind==='push'?right:b.kind==='pull'?left:
  [left,right].filter(Boolean).sort((a,c)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(c.x-s.x,c.y-s.y))[0];
 let target=left||right?attack:body,want;
 if(b.kind==='sweep'&&left&&right){
  want={x:s.x,y:b.area.y-24};target=null;
 }else if(!target){
  want={x:b.kind==='push'?2750:2663,y:2202};
 }else{
  const side=target.k==='right'?-1:target.k==='left'?1:(s.x>target.x?1:-1);
  want={x:target.x+side*46,y:target.y};
  if(inside(want.x,want.y)){
   if(b.kind==='sweep'){want.y=s.y<b.area.y+b.area.h*.5?b.area.y-18:b.area.y+b.area.h+18;}
   else want.x=b.kind==='push'?2750:2663;
   target=null;
  }
 }
 const moveKey=(d,a,b)=>tap(d>0?a:b,Math.min(170,Math.max(26,Math.abs(d)*3)));
 if(inside(s.x,s.y)&&b.kind!=='sweep'&&Math.abs(want.x-s.x)>13)await moveKey(want.x-s.x,'ArrowRight','ArrowLeft');
 else if(Math.abs(want.y-s.y)>13)await moveKey(want.y-s.y,'ArrowDown','ArrowUp');
 else if(Math.abs(want.x-s.x)>14)await moveKey(want.x-s.x,'ArrowRight','ArrowLeft');
 else if(target&&!inside(s.x,s.y)){
  const dx=target.x-s.x;
  if(s.face*dx<0)await tap(dx>0?'ArrowRight':'ArrowLeft',25);
  if(!s.cd.gale)await p.keyboard.press('q');
  else if(!s.cd.root)await p.keyboard.press('e');
  else if(!s.cd.beam&&s.meter>=50&&!left&&!right)await p.keyboard.press('f');
  else await p.keyboard.press('j');
 }
 await wait(75);
};
const clear=async id=>{
 for(let k=0;k<(id==='boss'?310:155);k++){
  const s=await read();if(k%10===0)console.log(id,JSON.stringify(fmt(s)));
  if(s.cleared.includes(id)){console.log('CLEAR',id,JSON.stringify(fmt(s)));return;}
  if(s.hp<=0||s.state==='over'||s.state==='lose'){throw Error('KO '+JSON.stringify(fmt(s)));}
  if(id==='boss')await fightBoss(s);else await shoot(s);
 }throw Error('combat timed out '+id);
};
const start=await read();
assert.equal(start.current,'start');assert.equal(start.biome,'C1-T01');assert.equal(start.plannedBossId,'C1-T01-B01');assert.equal(start.credits,0);
console.log('START',JSON.stringify(fmt(start)));
const until=async(label,pred,n=80)=>{for(let i=0;i<n;i++){const now=await read();if(pred(now))return now;await wait(100);}throw Error(label+' '+JSON.stringify(await read()));};
if(optional){
 await ax('x',2822);await ax('y',401);
 const chest=await until('no chest prompt',s=>s.current==='chest'&&s.popup?.icon==='chest');
 await p.keyboard.press('g');
 const looted=await until('chest reward missing',s=>s.credits>chest.credits&&s.chest.some(x=>x.dropped));
 console.log('CHEST COMMITTED',JSON.stringify(fmt(looted)));
 await ax('y',454);await ax('x',1835);await clear('elite-1');
 await ax('y',454);await ax('x',3722);
 await ax('y',1318);await clear('fight-1');
 await ax('x',3722);await ax('y',1920);await ax('x',3627);await ax('y',2118);
 const before=await until('no heal offer',s=>s.current==='shop'&&s.popup?.icon==='aid'&&s.popup?.action==='buy');
 const price=before.popup.price;assert.equal(price,30);assert.ok(before.hp<before.maxHp&&before.credits>=price,'no legitimate funds or not injured');
 await p.keyboard.press('g');
 const bought=await until('no successful heal purchase',s=>s.hp>before.hp&&s.credits===before.credits-price);
 console.log('NATIVE PURCHASE',JSON.stringify({credits:[before.credits,bought.credits],hp:[before.hp,bought.hp],cleared:bought.cleared,visited:bought.visited,pickupFeed:bought.pickupFeed}));
 assert.deepEqual(errors,[]);return;
}
await ax('y',1318);await clear('fight-1');
await ax('y',1318);await ax('x',2706);await clear('fight-2');
await ax('x',2706);await ax('y',2100);await clear('boss');
const s=await read();
assert.equal(s.puriBoss.valves.left,0);assert.equal(s.puriBoss.valves.right,0);assert.ok(s.puriBoss.hp<=0);assert.ok(s.puriBoss.phase2);await ax('y',2110);await ax('x',2706);await ax('y',2071,9);
console.log('PORTAL READY',JSON.stringify(fmt(await read())),(await read()).popup?.icon);
assert.equal((await read()).popup?.icon,'portal');await p.keyboard.press('g');
for(let i=0;i<45;i++){const now=await read();if(now.done){assert.ok(now.credits>s.credits);assert.deepEqual(errors,[]);console.log('NATIVE G EXIT',JSON.stringify(fmt(now)),now.done);return;} await wait(100);}
throw Error('portal not finished '+JSON.stringify(await read()));
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
