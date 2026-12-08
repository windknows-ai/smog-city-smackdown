const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{const browser=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{const page=await browser.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));await page.setViewport({width:1100,height:620});
await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1});
await page.goto(process.argv[2]||'http://127.0.0.1:51928/index.html');
const samples=await page.evaluate(()=>{
 const list=[];
 const init=(pvp,dx=155,dy=0,face=1,x=300,lv=1)=>{
  toTitle();startTraining('wukong',pvp);G.wipe=0;G.flash=0;
  Object.assign(G.training,{collapsed:true,level:lv,invincible:false,freeEnergy:false,noCooldown:false});
  const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
  Object.assign(p,{x,y,z:0,vx:0,vy:0,vz:0,meter:300,inv:0,state:'idle',face});
  Object.assign(e,{x:x+face*dx,y:y+dy,z:0,inv:0,hp:900,maxHp:900});ME=p;return [p,e,x,y];};
 const cast=(p,k)=>{p.buf[k]=5;step();p.buf[k]=0;};
 function check(x,m){if(!x)throw Error(m);}
 for(const pvp of [false,true])for(const face of [1,-1]){
   let [p,e,x,y]=init(pvp,155,0,face,face===1?300:650);
   cast(p,'gale');let active=[],loss=[];
   for(let i=1;i<=30;i++){step();active.push([(p.x-x)*face,p.z]);loss.push(e.hp);if(i===11||i===21)render();}
   check(active.slice(4,17).filter(a=>a[0]>2&&a[0]<150).length>=7,'Q did not travel through intermediate positions');
   check(active.some(a=>a[1]>12),'Q did not leave ground');
   check(Math.abs(active[20][0]-152)<.1&&active[20][1]===0,'Q endpoint/landing frame');
   check(loss[18]===900&&loss[19]<900,'Q landing hit frame '+JSON.stringify({pvp,face,loss:loss.slice(16,23),active:active.slice(16,23)}));
   const qDamage=+(900-loss[20]).toFixed(3);
   [p,e,x,y]=init(pvp,155,0,face,face===1?300:650);
   cast(p,'gale');for(let i=1;i<=10;i++)step();
   const abortX=p.x; p.state='hurt';p.t=0;p.stun=30;
   for(let i=11;i<=21;i++)step();
   check(Math.abs(p.x-abortX)<.01&&e.hp===900,'interrupted Q moved or detonated');
   [p,e,x,y]=init(pvp,200,0,face,face===1?300:650);
   cast(p,'root');let eHit;
   for(let i=1;i<=24;i++){
     step();if(eHit===undefined&&e.hp<900)eHit=i;
     if(i===8){const o=G.hk.find(o=>o.kind==='wuReach');check(o&&o.t>0,'E spear visual missing');check(unpackSkillFx(packSkillFx(o)).kind==='wuReach','E network kind');}
     if(i===14||i===15)render();
   }
   check(eHit===15,'E attack tick changed: '+eHit);
   const eDamage=+(900-e.hp).toFixed(3);
   [p,e]=init(pvp,288,0,face,face===1?300:650);cast(p,'root');for(let i=1;i<=35;i++)step();check(e.hp===900,'E hit beyond tip');
   [p,e]=init(pvp,60);
   cast(p,'vac');for(let i=1;i<=4;i++)step();
   const expected=pvp?17:24;
   check(p.barrier===expected&&p.barrierT===198,'R shield amounts/timer changed');
   let o=G.hk.find(o=>o.kind==='wuStoneSkin');check(o&&o.a===0,'R body not stone');render();
   check(unpackSkillFx(packSkillFx(o)).kind==='wuStoneSkin','R network kind');
   p.barrier=expected-3;step();check(o.a===0,'R drops after partial absorb');
   p.barrier=0;step();check(o.a===1,'R no shatter on depletion');render();
   [p,e]=init(pvp,60);p.barrier=expected+5;p.barrierT=275;cast(p,'vac');for(let i=1;i<=4;i++)step();
   check(p.barrier===expected+5&&!G.hk.some(o=>o.kind==='wuStoneSkin'),'R shows shell for denied stronger shield');
   list.push({pvp,face,qDamage,eDamage});
 }
 return list;});
assert.deepEqual(errs,[]);
if(process.env.WU_ART==='yes')await page.waitForFunction(()=>['wu-nimbus','wu-staff','wu-basalt'].every(fxOk),{timeout:15000});
console.log(JSON.stringify(samples));}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
