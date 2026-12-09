
'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const base=process.argv[2]||'http://127.0.0.1:53054/';
(async()=>{
const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(base);
 const result=await p.evaluate(()=>{
  const initial={};for(const k of ELS)initial[k]=CLASS_ORDER.filter(id=>HERO_EL[id]===k);
  const group={};for(const k of ELS)group[k]=CLASS_ORDER.filter(id=>heroMatchElement(id)===k);
  const ratios={};for(const a of CLASS_ORDER)for(const d of CLASS_ORDER)ratios[a+'/'+d]=elMul(pvpElementOf({isP:true,cls:a}),pvpElementOf({isP:true,cls:d}));
  function damage(mode,as){
   toTitle();startTraining('curie',mode);
   const [a]=G.players,e=G.training.target,y=(GT+GB)/2;
   Object.assign(G.training,{invincible:false});
   Object.assign(a,{x:350,y,face:1,inv:0,hp:600,maxHp:600,el:as??undefined});
   Object.assign(e,{x:430,y,face:-1,inv:0,hp:650,maxHp:650,guard:0,el:'steel',barrier:0});
   const attack={by:a,id:'L1',dmg:6,el:'energy',noMeter:true};
   if(mode)hitPvP(e,attack,1);else hitEnemy(e,attack,1);
   return Number((650-e.hp).toFixed(7));
  }
  return {initial,group,ratios,independence:CLASS_ORDER.every(id=>elOf({isP:true,cls:id})===HERO_EL[id]),
    temporary:[pvpElementOf({isP:true,cls:'mendeleev',el:'flow'}),pvpElementOf({isP:true,cls:'curie',el:'nature'})],
    hit:[damage(true,null),damage(true,'nature'),damage(true,'energy')],pve:damage(false,null)};
 });
 assert.deepEqual(Object.fromEntries(Object.entries(result.group).map(([e,a])=>[e,a.length])),{flow:10,energy:11,nature:10,smog:10,steel:10});
 assert.deepEqual(result.group.smog.slice().sort(),['carney','shakespeare','naruto','earhart','curie','musk','oppenheimer','hawking','churchill','trump'].sort());
 const beats={flow:'energy',energy:'nature',nature:'smog',smog:'steel',steel:'flow'};
 const by={};for(const [k,ids] of Object.entries(result.group))for(const id of ids)by[id]=k;
 assert.equal(Object.keys(result.ratios).length,2601);
 for(const [pair,ratio] of Object.entries(result.ratios)){const [a,d]=pair.split('/').map(k=>by[k]);assert.equal(ratio,beats[a]===d?1.3:beats[d]===a?.7:1);}
 assert.equal(result.independence,true);assert.deepEqual(result.temporary,['flow','nature']);
 assert(Math.abs(result.hit[0]/result.hit[2]-1.3)<.00001);
 assert(Math.abs(result.hit[1]/result.hit[2]-1)<.00001);
 if(process.argv[3]&&!process.argv[3].startsWith('--')){
  const q=await b.newPage();await q.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await q.goto(process.argv[3]);
  const reads=await q.evaluate(()=>{
   const r={};for(const k of ELS)r[k]=CLASS_ORDER.filter(id=>HERO_EL[id]===k);return r;
  });
  assert.deepEqual(result.initial,reads,'published PvE / skill identity remains unchanged');
 }
 assert.deepEqual(errors,[]);
 console.log('PASS 51 memberships, 2601 PvP pair modifiers, temporary element precedence, old skill/PvE alignment, and actual Curie damage',JSON.stringify(result.hit));
 if(process.argv.includes('--online'))await online(b);
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function online(browser){
 const h=await(await browser.createBrowserContext()).newPage(),g=await(await browser.createBrowserContext()).newPage(),err=[];
 for(const p of [h,g]){p.on('pageerror',e=>err.push(e.message));await p.goto(base);await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:16000});
 await h.evaluate(()=>{MYLINE=['lincoln'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['curie'];sendLine();});
 await new Promise(r=>setTimeout(r,700));await h.evaluate(()=>startRoom());
 for(const p of [h,g])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='curie',{timeout:12000});
 const damage=[];
 for(const el of ['energy',null]){
   await h.evaluate(el=>{
    const [a,p]=G.players,y=(GT+GB)/2;
    Object.assign(a,{x:455,y,z:0,face:-1,state:'idle',vx:0,vy:0,vz:0,hp:650,maxHp:650,inv:0,guard:0,barrier:0,stun:0,hardStun:0,brk:false,rad:0,el:undefined});
    Object.assign(p,{x:410,y,z:0,face:1,state:'idle',vx:0,vy:0,vz:0,hp:650,maxHp:650,inv:0,pc:0,combo:0,el:el||undefined});
   },el);
   await g.evaluate(()=>{devRelease(DEV.solo,'light');devPress(DEV.solo,'light');});
   await h.waitForFunction(()=>G.players[0].hp<650,{timeout:8000});
   await g.evaluate(()=>devRelease(DEV.solo,'light'));
   await g.waitForFunction(()=>G.players[0].hp<650,{timeout:8000});
   const hp=await h.evaluate(()=>G.players[0].hp), replicated=await g.evaluate(()=>G.players[0].hp);
   assert.equal(Number(hp.toFixed(1)),replicated,'new multiplier HP agrees on peers');
   damage.push(650-hp);
   await new Promise(r=>setTimeout(r,600));
 }
 assert.ok(Math.abs(damage[1]/damage[0]-1.3)<.001,JSON.stringify(damage));
 assert.deepEqual(err,[]);
 console.log('PASS actual two-client Curie basic hit on Lincoln gained exactly 1.3× after the roster affinity change',JSON.stringify(damage));
}
