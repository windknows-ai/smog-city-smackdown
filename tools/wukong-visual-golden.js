'use strict';
const pp=require('puppeteer-core'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const url=process.argv[2]||'http://127.0.0.1:53051/';
(async()=>{
const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.setViewport({width:960,height:540});await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(url);
await p.waitForFunction(()=>sprOf({cls:'wukong'})&&['wu-nimbus','wu-staff','wu-basalt','wu-hair-cast','wu-double-rush','wu-heaven-raise','wu-heaven-slam'].every(fxOk),{polling:50,timeout:20000});
const out=process.env.WU_BASELINE_SHOTS;if(out)fs.mkdirSync(out,{recursive:true});const rows=[];
for(const [name,slot,frames,pvp] of [['cloud','gale',[2,8,13,19,24],false],['staff','root',[8,9,13,15,23],false],['stone','vac',[0,4,8,13,34,39],false],['hairs','beam',[12,23,31,42],true],['heaven','ult',[22,52,78],true]]){
 await p.evaluate(({slot,pvp})=>{
   toTitle();startTraining('wukong',pvp);G.training.collapsed=true;G.training.invincible=false;
   const [a]=G.players;Object.assign(a,{x:317,y:(GT+GB)/2,face:1,meter:slot==='ult'?ultCost(1,a):150,inv:0,state:'idle'});
   Object.assign(G.training.target,{x:505,y:a.y,z:0,inv:0,hp:900,maxHp:900});a.buf[slot]=5;
 },{slot,pvp});
 let prev=-1;
 for(const frame of frames){
   const row=await p.evaluate(({name,frame,prev})=>{
    for(let i=prev+1;i<=frame;i++){
      if(name==='stone'&&i===34)G.players[0].barrier=0;
      step();
    }
    G.flash=G.shake=0;
    const a=G.players[0],ims=[],cloud=[],raw=ctx.drawImage,rw=drawWidePaint,actor=SPR.wukong;
    drawWidePaint=function(k,x,y,w,h,...args){if(k==='wu-nimbus')cloud.push([x,y,w,h]);return rw(k,x,y,w,h,...args);};
    ctx.drawImage=function(im,...args){
      const id=im.src?.split('/').at(-1);
      if(id?.startsWith('wu-'))ims.push([id,args.length,args.length===8?args[6]:0,args.length===8?args[7]:0]);
      else if(im instanceof HTMLCanvasElement&&[actor,...Object.values(SPRK.wukong||{}),...(SPRW.wukong||[])].some(src=>src&&WU_STONE_POSES.get(src)===im))ims.push(['textured-body',args.length,0,0]);
      return raw.call(this,im,...args);
    };
    try{render();}finally{drawWidePaint=rw;ctx.drawImage=raw;}
    return [name,frame,a.x,a.y,a.z,a.barrier,ims,cloud,pvpCinematicView()?.slot||null];
   },{name,frame,prev}); rows.push(row);prev=frame;
   if(out&&[2,8,13,15,19,23,31,34,42,52,78].includes(frame)){
    await p.screenshot({path:path.join(out,name+'-'+String(frame).padStart(2,'0')+'.jpg'),type:'jpeg',quality:82});
   }
 }
}
const cloud=rows.filter(r=>r[0]==='cloud'&&r[4]>8);
assert(cloud.length>=2&&new Set(cloud.map(r=>r[2])).size===cloud.length&&cloud.every(r=>r[7].some(([x,y])=>Math.abs(x-r[2])<=1&&Math.abs(y-(r[3]-r[4]))<8)),'Q has no mounted painted cloud tracking the moving feet');
const staff=rows.filter(r=>r[0]==='staff').map(r=>r[6].filter(([id,n])=>id==='wu-staff.webp'&&n===8).reduce((v,r)=>v+r[2],0));
assert(staff[0]>0&&Math.max(...staff)>staff[0]*1.6&&staff.at(-1)<Math.max(...staff),'E did not visibly lengthen then retract '+JSON.stringify(staff));
const stone=rows.filter(r=>r[0]==='stone');
assert(stone.filter(r=>r[5]>0).some(r=>r[6].some(p=>p[0]==='textured-body')),'R body texture missing');
assert(stone.some(r=>r[1]>=34&&r[5]===0&&r[6].some(p=>p[0]==='wu-basalt.webp')),'R shatter absent');
assert(!stone.at(-1)[6].some(p=>p[0]==='textured-body'),'R stayed stone after barrier expired');
assert(rows.some(r=>r[0]==='hairs'&&r[8]==='beam'&&r[6].some(p=>p[0]==='wu-hair-nimbus.webp')),'F missing authored hair transformation');
assert(rows.some(r=>r[0]==='heaven'&&r[8]==='ult'&&r[6].some(p=>p[0]==='wu-heaven-slam.webp')),'U missing distinct painted slam');
assert.deepEqual(errors,[]); console.log('PASS actual rendered Wukong golden baseline Q foot-mounted flight, E extends/retracts, R texture/shatter, F/U locally distinct authored sprites');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});