'use strict';
const A=require('node:assert/strict'), pw=require('puppeteer-core');
const u=process.argv[2]||'http://127.0.0.1:53988/';
A.equal(new URL(u).hostname,'127.0.0.1');
(async()=>{const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const page=await b.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));
 await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.614;});await page.goto(u);
 await page.evaluate(()=>warmCombatFighter('mbappe'));await page.waitForFunction(()=>SPR.mbappe?.naturalWidth&&SPRK.mbappe?.[2]?.naturalWidth&&typeof HK.mbappTrap==='object',{polling:65,timeout:12000});
 const rows=await page.evaluate(()=>{
  const out=[];
  for(const versus of [true,false])for(const tag of ['left','right','air','outside','inv','protected','absorbed','boss','earlier-pin']){
   if(versus&&tag==='boss')continue;if(!versus&&tag==='protected')continue;
   toTitle();startTraining('mbappe',versus);
   Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false,level:1});
   const [p]=G.players, e=tag==='boss'?mkEnemy('golem',1):G.training.target,y=(GT+GB)/2,face=tag==='left'?-1:1,x=480;
   if(tag==='boss')G.enemies=[e];ME=p;G.truck=null;G.truckT=99999;
   Object.assign(p,{x,y,z:0,face,inv:0,vx:0,vy:0,vz:0,state:'idle',meter:100});
   const ex=tag==='outside'?x+160:x+38*face, ez=tag==='air'?42:0;
   Object.assign(e,{x:ex,y,z:ez,face:-face,inv:tag==='inv'?160:0,hp:800,maxHp:800,rooted:0,barrier:tag==='absorbed'&&versus?100:0,barrierT:300,
    shield:tag==='absorbed'&&!versus?100:0,state:versus?'idle':'move',stun:0,hardStun:0,pinUntil:tag==='earlier-pin'?G.frame+150:0,vx:0,vy:0,vz:0});
   p.buf.vac=5;
   let obs, drawn=false;
   for(let i=0;i<34;i++){
    if(tag==='protected'){e.guard=7;}
    Object.assign(e,{x:ex,y,z:ez,vx:0,vy:0,vz:0});
    const before=e.hp;step();if(i===0)p.buf.vac=0;
    const o=G.hk.find(a=>a.kind==='mbapp-trap-snap');
    if(!o)continue;
    if(!obs){obs={frame:G.frame,r:e.pinUntil-G.frame,held:o.b,life:o.life,damage:Math.round((before-e.hp)*1000)/1000,pinBefore:tag==='earlier-pin'?150:0};}
    if(o.t>=16&&o.t<=30&&o.b===1){const d=ctx.drawImage,reads=[];ctx.drawImage=function(i,...args){if(i.src?.endsWith('/fx/mbappe-turf.webp'))reads.push(i.src);return d.call(this,i,...args);}; try{G.shake=G.flash=0;render();}finally{ctx.drawImage=d;} drawn=drawn||reads.length>0;}
   }
   out.push({versus,tag,obs:obs||null,drawn,remainingHp:e.hp,barrier:e.barrier,shield:e.shield});
  }
  return out;
 });
 console.log(JSON.stringify(rows));
 A.deepEqual(errs,[]);for(const s of rows){if(['air','outside'].includes(s.tag)||s.tag==='inv'&&s.versus){A.equal(s.obs,null,s.tag);continue;} A.ok(s.obs,s.tag);
  if(s.tag==='inv'&&s.versus)A.equal(s.obs.held,0);
  if(s.tag==='earlier-pin')A.equal(s.obs.held,0);
  if(s.tag==='boss')A.equal(s.obs.r,18);
  if(process.env.MBP_ROOT_ASSERT&&['left','right','protected','absorbed'].includes(s.tag)){A.equal(s.obs.r,90,JSON.stringify(s));A.equal(s.obs.life,90);A.ok(s.drawn);}
 }
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
