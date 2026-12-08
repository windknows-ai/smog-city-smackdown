const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1});await p.goto(process.argv[2]||'http://127.0.0.1:51864/index.html');
const out=await p.evaluate(()=>{
 const y=(GT+GB)/2, quote=(id,pvp)=>{LANG='en';return matchSkillText(id,2,pvp).body;};
 const place=(e,x)=>Object.assign(e,{x,y,z:0,face:1,inv:0,hp:900,maxHp:900,el:'flow',armorK:1,t:0,stun:0,state:e.isP?'idle':'move'});
 const cast=(p,slot)=>{p.buf[slot]=5;const id=classOf(p).sk[SLOTS.indexOf(slot)][0];for(let i=0;i<HK[id].at+2;i++)step();if(p.cast!==id)throw Error('Did not cast '+id);return p.srcTok;};
 const solo=(id,lv=1)=>{toTitle();startTraining(id,false);G.training.collapsed=true;G.training.level=lv;return [G.players[0],G.training.target].map((e,i)=>place(e,250+i*150));};
 const fight=(id,foes=['musk'])=>{toTitle();MODE='pvp';RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.dmg=100;syncPVP();newGame('play',[id,...foes].map((id,i)=>mkPlayer(i,[],'solo',null,id)));G.pvp.st='fight';G.pvp.chaos=false;G.truck=null;return G.players.map((e,i)=>place(e,250+i*110));};
 const strike=(by,target,dmg)=>hitPvP(target,{by,dmg,id:'L1',chip:true},1);
 const r={};{
 const [p,a,n]=fight('picasso',['musk','ronaldo']);p.palI=2;cast(p,'vac');a.x=685;n.x=300;strike(a,p,12);r.picasso=[900-a.hp,900-n.hp,900-p.hp,p.palC];
 const [q,e]=solo('picasso');q.palI=2;cast(q,'vac');e.x=700;hurtPlayer(q,10,1,false,'none',e);r.picassoPve=[900-e.hp,900-q.hp];
 }{
 const [p,e]=solo('musk');cast(p,'vac');const capacity=p.tileHp;const ball=()=>hurtPlayer(p,100,1,false,'none',e);
 ball();r.tiles=[capacity,900-p.hp,p.tileHp,p.tileAbs];
 const [q,a]=fight('musk');cast(q,'vac');strike(a,q,200);r.pvpTiles=[900-q.hp,q.tileAbs,q.tileHp];
 }{
 const [p,a]=fight('lincoln');cast(p,'vac');a.x=690;strike(a,p,4);const first=900-a.hp;a.state='idle';a.z=0;strike(a,p,4);r.lincoln=[first,900-a.hp,900-p.hp,p.inv];
 }{
 r.ranged={};for(const id of ['turing','brucelee']){
  const [p,e]=fight(id);cast(p,'vac');e.x=695;strike(e,p,16);r.ranged[id]=[900-p.hp,900-e.hp,e.stun,quote(id,true)];
  const [q,z]=solo(id);cast(q,'vac');z.x=400;const dummy=spawn('gob');place(dummy,275);fireSmog(z);const shot=G.proj.at(-1);shot.x=q.x-shot.vx;shot.y=q.y;shot.z=42;updateProj(shot);
  r.ranged[id].push(900-z.hp,z.stun,900-dummy.hp,dummy.stun);
 }
 }{
 const realNear=[];for(const id of ['lincoln','turing','brucelee','picasso']){
  const ids=id==='picasso'?['musk','ronaldo']:['musk'],[d,m,n]=fight(id,ids);
  d.x=245;m.x=685;m.face=-1;if(n){n.x=300;n.y=y+60;d.palI=2;}
  m.buf.root=5;for(let i=0;i<8;i++)step();
  let nFrames=0;while(G.hk.find(o=>o.kind==='rocket')?.x>382 && nFrames++<60)step();
  d.buf.vac=5;const skill=classOf(d).sk[2][0];let fired=false;
  for(let i=0;i<18;i++){step();if(d.cast===skill&&d.t>=HK[skill].at)fired=true;if(fired&&!G.hk.some(o=>o.kind==='rocket'))break;}
  realNear.push([id,fired,900-d.hp,900-m.hp,n?900-n.hp:0]);
 }r.rocket=realNear;
 r.kicks=[];for(const lv of [1,2,3]){
  const [p,e]=solo('brucelee',lv);cast(p,'beam');let kicks=0,last=0,lastBase=0;const hit=hkHit;hkHit=(by,target,a,...rest)=>{if(by===p&&target===e)lastBase=a.dmg;return hit(by,target,a,...rest);};
  for(let i=0;i<69;i++){const hp=e.hp;e.x=p.x+60;e.y=p.y;e.z=0;e.inv=0;e.state='move';e.stun=0;step();if(e.hp<hp){kicks++;last=hp-e.hp;}}
  hkHit=hit;r.kicks.push([kicks,last,lastBase]);
 }
 }return r;
});
console.log(JSON.stringify(out));
assert.ok(out.picasso[0]>0&&out.picasso[1]===0&&out.picasso[3]==='red','red Palette must target the actual attacker');assert.ok(out.picassoPve[0]>0);
assert.deepEqual(out.tiles,[40,60,0,40]);assert.ok(out.pvpTiles[0]>0&&out.pvpTiles[1]===40);
assert.ok(out.lincoln[0]>0&&out.lincoln[1]>out.lincoln[0]&&out.lincoln[2]===0&&out.lincoln[3]===0,'Lincoln must return both eligible hits with no invisible invulnerability');
for(const [id,a] of Object.entries(out.ranged)){assert.deepEqual(a.slice(0,3),[0,0,0]);assert.ok(a[3].includes(id==='turing'?'200':'260'));assert.ok(id==='turing'?a[5]>=90:a[4]>0);assert.deepEqual(a.slice(6,8),[0,0]);}
assert.ok(out.rocket.every(([,fired,,,,])=>fired));assert.ok(out.rocket[0][3]>0);assert.deepEqual(out.rocket[1].slice(2,5),[0,0,0]);assert.deepEqual(out.rocket[2].slice(2,5),[0,0,0]);assert.ok(out.rocket[3][3]>0&&out.rocket[3][4]===0);
assert.deepEqual(out.kicks.map(x=>x[0]),[5,6,7]);assert.deepEqual(out.kicks.map(x=>x[2]),[6,6,12],'finisher doubles the base hit, regardless of critical damage rolls');
assert.deepEqual(errors,[]);
console.log('PASS correct source, finite shield, repeated counters, documented range, real 5/6/7-hit casts');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
