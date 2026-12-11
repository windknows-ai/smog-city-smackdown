'use strict';
const A=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
 await p.goto(process.env.LEE_URL||'http://127.0.0.1:53994/?newKits=private-eighteen-release');
 const summary=await p.evaluate(()=>{
 function start(pvp){toTitle();startTraining('leechongwei',pvp);Object.assign(G.training,{invincible:false,noCooldown:false,freeEnergy:false});const [a]=G.players;Object.assign(a,{meter:160,hp:100,maxHp:100,inv:0,barrier:0});return a;}
 const inspect=(pvp,inv)=>{const a=start(pvp);a.buf.ult=5;for(let i=0;i<3;i++)step();a.inv=inv;const before=a.hp;const active=a.state==='ult'&&!!CANDIDATE_RALLY.memory(a).rescue, mask=!!(statusFxMask(a)&STATUS_FX.immune),hit=pvp?pvpHittable(a):hurtPlayer(a,8,1,1,null,{});return {active,mask,hit,hpLoss:before-a.hp,frozen:G.players.some(p=>CANDIDATE_RALLY.freeze(p))};};
 const guides={};
 function shot(key){const a=start(false);a.buf[key]=5;for(let i=0;i<6;i++)step();return G.hk.filter(o=>o.by===a&&o.kind==='nw-rally-shuttle').map(o=>({r:o.r,metadata:packSkillFx(o).slice(10),hit:o.py,guide:o.pts?.[0]}));}
 for(const [k,n] of [['gale','q'],['root','e'],['vac','r'],['beam','f']])guides[n]=shot(k);
 return {pvp:inspect(true,0),pve:inspect(false,0),ordinaryPvP:inspect(true,6),ordinaryPvE:inspect(false,6),guides};
 });
 console.log(JSON.stringify(summary,null,2));A.deepEqual(errors,[]);
 A.deepEqual(summary.guides.q.map(x=>[x.r,x.hit,x.guide]),[[1,11,[54,37]]]);
 A.deepEqual(summary.guides.e.map(x=>[x.r,x.hit,x.guide]),[[1,18,[61,41]],[2,undefined,[34,25]]]);
 A.deepEqual(summary.guides.r.map(x=>[x.r,x.hit,x.guide]),[[0,9,[55,37]]]);
 A.deepEqual(summary.guides.f.map(x=>[x.r,x.hit,x.guide]),[[1,12,[66,46]],[2,undefined,[40,32]]]);
 if(!process.env.LEE_BASELINE){
 A.equal(summary.pvp.active,true);A.equal(summary.pvp.mask,false);A.equal(summary.pvp.hit,true);A.equal(summary.pvp.frozen,false);
 A.equal(summary.pve.active,true);A.equal(summary.pve.mask,false);A.equal(summary.pve.hit,'hit');A(summary.pve.hpLoss>0);
 A.equal(summary.ordinaryPvP.mask,true);A.equal(summary.ordinaryPvP.hit,false);
 A.equal(summary.ordinaryPvE.mask,true);A.equal(summary.ordinaryPvE.hit,'miss');A.equal(summary.ordinaryPvE.hpLoss,0);
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

