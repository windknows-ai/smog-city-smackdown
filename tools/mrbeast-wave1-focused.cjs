'use strict';
const assert=require('node:assert/strict'),P=require('puppeteer-core'),fs=require('fs');
const url=process.argv[2],out=process.argv[3];
(async()=>{const b=await P.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(url);await p.waitForFunction(()=>SPR.mrbeast?.naturalWidth);
const data=await p.evaluate(()=>{
const results={},sounds=[],oldSfx=sfx;sfx=(n,...args)=>{sounds.push(n);return oldSfx(n,...args)};
function seed(pvp,range=200){toTitle();startTraining('mrbeast',pvp);Object.assign(G.training,{invincible:false,collapsed:true,noCooldown:false});const q=G.players[0],t=G.training.target,y=(GT+GB)/2;Object.assign(q,{x:300,y,face:1,hp:70,maxHp:150,meter:175});Object.assign(t,{x:300+range,y,face:-1,hp:700,maxHp:700,inv:0,z:0});return [q,t];}
function frames(n){for(let i=0;i<n;i++)step();}
function cmd(u,k){u.buf[k]=5;step();u.buf[k]=0;}
for(const mode of [true,false])for(const attack of ['light','heavy']){const [q,t]=seed(mode,35);cmd(q,attack);frames(36);results[`basic/${mode}/${attack}`]={damage:700-t.hp};}
for(const mode of [true,false]){
 const [q,t]=seed(mode);Math.random=()=>.01;cmd(q,'root');for(let i=0;i<80&&!t.frostT;i++)step();
 const land=G.frame,expires=t.frostT,raw=t.stun; if(mode&&expires>land){frames(20);hitPvP(t,{by:q,id:'L1',dmg:3,kb:0,stun:9,el:'nature'},1);}
 let hurtThrough=0;const initial=t.x; if(mode)t.inp.held.right=true; while(G.frame<expires+2&&G.frame-land<130){step();if(t.state==='hurt')hurtThrough=G.frame-land;}
 results[mode?'ice-pvp':'ice-pve']={land,frames:expires-land,raw,hurtThrough,before:initial,after:t.x};
}
for(const mode of [true,false])for(const [k,offset] of [['gale',94],['vac',195],['beam',150],['ult',205]]){
 const [q,t]=seed(mode,offset);const energy=q.meter,hp=q.hp;const at=G.frame;let furthest=0,cue=null,impact=null,returned=null,seen=new Set();
 cmd(q,k);for(let i=0;i<260;i++){const before=t.hp;step();cue||=pvpCinematicView()?.slot||null;for(const o of G.hk.filter(o=>o.by===q))seen.add(o.kind+'/'+o.r);if(t.hp<before)impact??=G.frame-at;if((q.state==='idle'||q.state==='walk')&&G.frame>at+6)returned??=G.frame-at;if(k==='gale'&&i===38){const o=G.hk.find(o=>o.by===q&&o.kind==='bill'&&!o.dead);if(o)Object.assign(q,{x:o.x,y:o.y});}if(k==='vac'&&i===29){const o=G.hk.find(o=>o.by===q&&o.kind==='sapling');if(o)Object.assign(q,{x:o.x,y:o.y});}}
 results[k+'/'+mode]={damage:700-t.hp,received:q.hp-hp,deltaEnergy:energy-q.meter,cooldown:q.cds[k]??q.ultCool,cue,impact,returned,seen:[...seen]};
}
let [q]=seed(true);q.pc=5;q.pcT=G.frame;results.passivePvp=sigOf(q).dmg(q);[q]=seed(false);G.combo=10;results.passivePve=sigOf(q).dmg(q);
toTitle();SEL.i=CLASS_ORDER.indexOf('mrbeast');startSolo();results.solo={cls:G.players[0]?.cls,notPvp:!G.pvp,state:G.state,run:!!RUN};results.sounds=[...new Set(sounds.filter(s=>s.startsWith('mb-')))];return results;
});
console.log(JSON.stringify(data,null,2));if(out)fs.writeFileSync(out,JSON.stringify(data,null,2));assert.deepEqual(errors,[]);assert.equal(data['ice-pvp'].frames,90);assert.equal(data['ice-pvp'].hurtThrough,89);assert.equal(data['ice-pve'].frames,120);assert.equal(data.solo.cls,'mrbeast');assert.equal(data.solo.notPvp,true);assert.equal(data.passivePvp,1.05);assert.equal(data.passivePve,1.05);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
