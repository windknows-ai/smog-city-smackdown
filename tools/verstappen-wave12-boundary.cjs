'use strict';
const C=require('node:assert/strict'),P=require('puppeteer-core');
const u=process.argv[2]||'http://127.0.0.1:53992/?newKits=private-eighteen-release';C.equal(new URL(u).hostname,'127.0.0.1');
(async()=>{const b=await P.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const pg=await b.newPage(),errors=[];pg.on('pageerror',e=>errors.push(e.message));await pg.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.567;});await pg.goto(u);
 await pg.evaluate(()=>warmCombatFighter('verstappen'));await pg.waitForFunction(()=>SPR.verstappen?.naturalWidth&&NW_RACING.active,{polling:60});
 const rows=await pg.evaluate(()=>{
  const out=[];
  for(const mode of [true,false])for(const face of [-1,1])for(const tag of ['inside','outside','late-out','dash','too-high','diagonal']){
   toTitle();startTraining('verstappen',mode);Object.assign(G.training,{collapsed:true,level:1,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
   const [p]=G.players,e=G.training.target,x=530,y=(GT+GB)/2;G.truck=null;G.truckT=9999;ME=p;DEV.solo.held={};DEV.solo.pressed={};
   Object.assign(p,{x,y,z:0,face,state:'idle',t:0,inv:0,vx:0,vy:0,meter:50});Object.assign(e,{x:x+face*78,y,z:0,face:-face,state:mode?'idle':'move',hp:800,maxHp:800,inv:0,vx:0,vy:0,vz:0,guard:0,barrier:0});
   if(mode)e.el=elOf(p);if(tag==='diagonal')devPress(DEV.solo,'down');
   const ex=x+face*78,ez=tag==='too-high'?70:0,ey=y+(tag==='inside'?17.45:tag==='outside'?17.70:tag==='diagonal'?32:0);
   let cue=false,guide=null,hitClock=null,damage=0,alphaStroke=false;const moves=[],guides=[];
   p.buf.beam=5;
   for(let n=0;n<140;n++){
    Object.assign(e,{x:ex,y:tag==='late-out'&&p.state==='cast'?y+72:ey,z:ez,vx:0,vy:0,vz:0});
    if(tag==='dash'&&mode&&!pvpCinematicView()){e.state='dash';e.t=4;e.dashDir=0;e.dashY=0;}
    const frame=G.frame,hp=e.hp,oldx=p.x,oldy=p.y;
    step();if(p.state==='cast')p.buf.beam=0;
    if(pvpCinematicView())cue=true;
    if(G.frame!==frame&&(Math.abs(oldx-p.x)+Math.abs(oldy-p.y)>.01))moves.push([p.x,p.y]);
    if(e.hp<hp){hitClock=G.frame;damage+=(hp-e.hp);}
    if(!guide){
     const o=G.hk.find(a=>a.by===p&&a.r===10&&a.kind==='race-authored'&&a.a===27);
     if(!o)continue;
     guide=o.pts.map(a=>a.slice());
     const raw=ctx.stroke;ctx.stroke=function(...a){const m=ctx.getTransform();if(ctx.lineWidth===54&&Math.abs(Math.abs(m.d)/Math.abs(m.a)-1/1.54)<1e-3)alphaStroke=true;return raw.apply(this,a);};try{render();}finally{ctx.stroke=raw;}
    }
   }
   devRelease(DEV.solo,'down');
   out.push({tag,mode,face,cue,guide,moves,hitClock,damage:Math.round(damage*1000)/1000,alphaStroke,meter:p.meter});
  }
  return out;
 });
 console.log(JSON.stringify(rows));
 for(const r of rows){C.equal(r.cue,r.mode);if(['inside','diagonal'].includes(r.tag))C.equal(r.damage,18,JSON.stringify(r));if(['outside','late-out','too-high'].includes(r.tag))C.equal(r.damage,0,JSON.stringify(r));if(r.tag==='dash'&&r.mode)C.equal(r.damage,18);
  if(process.env.VERST_ASSERT){C.ok(r.alphaStroke);C.equal(r.guide.length,15);C.ok(r.guide.slice(1).every(([x,y],i)=>Math.abs(r.moves[i]?.[0]-x)<.02&&Math.abs(r.moves[i]?.[1]-y)<.02),JSON.stringify(r));}}
 C.deepEqual(errors,[]);
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
