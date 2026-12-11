'use strict';
const pp=require('puppeteer-core'),assert=require('node:assert/strict');
(async()=>{const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{const pg=await b.newPage(),errors=[];pg.on('pageerror',e=>errors.push(e.message));await pg.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.61;});await pg.goto(process.argv[2]);
await pg.evaluate(()=>warmCombatFighter('hamilton'));await pg.waitForFunction(()=>!!SPR.hamilton?.naturalWidth&&[1,2].every(i=>SPRK.hamilton[i]?.naturalWidth),{polling:40});
await pg.keyboard.press('Enter');
const actual=await pg.evaluate(async()=>{
 const sounds=[],base=sfxX;
 sfxX=function(n,...a){if(n.startsWith('lh-'))sounds.push(n);return base(n,...a);};
 function setup(pvp,slot,side,mode='clean'){
  toTitle();startTraining('hamilton',pvp);Object.assign(G.training,{level:1,freeEnergy:false,sparring:false,unlimitedEnergy:false,invincible:false,collapsed:true,noCooldown:false});
  const p=G.players[0],e=G.training.target, y=(GT+GB)/2;
  for(const a of [p,e])Object.assign(a,{x:443,y,z:0,hp:600,maxHp:600,meter:a===p?245:0,state:a===p||pvp?'idle':'move',t:0,inv:0,barrier:0,guard:0,hardStun:0,pinUntil:0,vx:0,vy:0,vz:0,stun:0,face:a===p?side:-side,tgt:p});
  e.x=p.x+side*({Q:105,E:83,F:126,J:32,K:30}[slot]||88);
  if(mode==='depth')e.y+=slot==='E'?54:43;
  if(mode==='back')e.x=p.x-side*140;
  if(mode==='shield')Object.assign(e,pvp?{barrier:400,barrierT:500}:{shield:400});
  if(pvp)e.el=pvpElementOf(p);
  tap('Key'+slot);sounds.length=0;
  return {p,e,ex:e.x,ey:e.y};
 }
 function tap(code){dispatchEvent(new KeyboardEvent('keydown',{code}));dispatchEvent(new KeyboardEvent('keyup',{code}));}
 const rows=[],out={};
 for(const pvp of [true,false])for(const slot of ['Q','E','F'])for(const side of [-1,1])for(const mode of ['clean','depth','back','air','shield',...(pvp?['guard']:[])]){
  const {p,e,ex,ey}=setup(pvp,slot,side,mode);let first=null,cues=0,peakPin=0,maxFlinch=0,shown=[],paused=0;
  for(let i=0;i<144;i++){
   if(first==null&&mode==='air')Object.assign(e,{x:ex,y:ey,z:73,vz:0,state:pvp?'jump':'air'});
   if(mode==='guard')e.guard=999;
   const before=G.frame;step();if(G.frame===before&&pvpCinematicView())paused++;
   if(pvpCinematicView())cues++;
   if(e.hp<600&&first===null)first=G.frame;
   peakPin=Math.max(peakPin,Math.max(0,(e.pinUntil||0)-G.frame),e.hardStun||0);maxFlinch=Math.max(maxFlinch,e.stun||0);
   for(const u of G.hk)if(u.by===p&&u.r===10&&!shown.some(a=>a.r===u.a))shown.push({r:u.a,n:u.pts.length,x0:u.pts[0][0],x1:u.pts.at(-1)[0]});
  }
  rows.push({pvp,slot,side,mode,first,cues,paused,peakPin,maxFlinch,shown,loss:+(600-e.hp).toFixed(3),shield:(pvp?e.barrier:e.shield)||0,sounds:sounds.slice()});
 }
 for(const pvp of [true,false])for(const slot of ['J','K']){
   const {p,e}=setup(pvp,slot,1);const paint=new Set(),native=ctx.drawImage.bind(ctx);
   for(let i=0;i<49;i++){
    step();
    ctx.drawImage=function(img,...args){if(p.state==='atk'&&img.src?.includes('/spr/hamilton'))paint.add(new URL(img.src).pathname);return native(img,...args);};
    drawSpritePlayer(p,0,SPR.hamilton);ctx.drawImage=native;
   }
   out[(pvp?'pvp':'pve')+slot]={loss:+(600-e.hp).toFixed(3),paint:[...paint]};
 }
 const analyzer=AC.createAnalyser();analyzer.fftSize=1024; master.connect(analyzer);await AC.resume();
 let audio={};for(const k of ['lh-hit','lh-finish']){
   await new Promise(r=>setTimeout(r,200));const buffer=new Float32Array(analyzer.fftSize);
   let peak=0;sfx(k);for(let i=0;i<13;i++){await new Promise(r=>setTimeout(r,8));analyzer.getFloatTimeDomainData(buffer);peak=Math.max(peak,...Array.from(buffer,Math.abs));}audio[k]=peak;
 }
 return {rows,basics:out,audio};
});
console.log(JSON.stringify({actual,errors},null,2));assert.deepEqual(errors,[]);assert.equal(actual.rows.length,66);
for(const r of actual.rows){assert.equal(r.peakPin,0,JSON.stringify(r));if(r.mode==='clean'){assert(r.loss>0,JSON.stringify(r));assert.deepEqual(r.sounds,['lh-hit']);}else assert.deepEqual(r.sounds,[],JSON.stringify(r));if(['back','depth','air','shield'].includes(r.mode))assert.equal(r.loss,0,JSON.stringify(r));}
for(const r of Object.values(actual.basics))assert(r.loss>0&&r.paint.some(p=>/_(?:k\d|h)\.webp$/.test(p)),JSON.stringify(r));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
