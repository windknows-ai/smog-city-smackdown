'use strict';
const a=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53054/';
(async()=>{const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(url);
 await p.waitForFunction(()=>TU_ART.loaded());
 const rows=await p.evaluate(()=>{
  const records=[],snap=(fn)=>{
   const list=[],primitives=[],draw=ctx.drawImage,methods=['ellipse','roundRect','fillText'];
   const funcs=Object.fromEntries(methods.map(m=>[m,ctx[m]]));
   for(const m of methods)ctx[m]=function(...args){primitives.push([m,args[0]]);return funcs[m].apply(this,args);};
   ctx.drawImage=function(im,...params){list.push({file:im.src?.split('/').at(-1),params});return draw.call(this,im,...params);};
   ctx.save();try{fn();}finally{ctx.restore();ctx.drawImage=draw;Object.assign(ctx,funcs);}
   return {list,primitives};
  };
  for(const mode of [true,false]){
   toTitle();startTraining('turing',mode);const [p]=G.players;p.meter=ultCost(1,p);p.buf.ult=5;step();
   let j=0;while(pvpCinematicView()&&j++<110){
    if([7,36,69,95].includes(j)) records.push({stage:'cinema',j,...snap(()=>TU_ART.cinema(p,pvpCinematicView()))});
    step();
   }
   for(j=0;j<100;j++){step();if([9,69].includes(j)){
    const o=G.hk.find(x=>x.kind==='tape');
    records.push({stage:o?'worldTape':'worldWind',mode,j,...snap(()=>o?(TU_ART.tapeTop(o),TU_ART.tapeCodes(o)):TU_ART.ultWorld(p,1,p.t))});
   }}
  }return records;
 });
 for(const r of rows){
  a.deepEqual(r.primitives,[],r.stage+' has procedural circles or floating text boxes');
  const components=r.list.filter(x=>/turing-mechanical/.test(x.file));
  a.ok(components.length>=3,r.stage+' missing painted paper/metal components '+JSON.stringify(r.list.map(x=>x.file)));
 }
 a.notDeepEqual(rows[1].list,rows[2].list,'machine parts should move during the real cue');
 a.deepEqual(errors,[]);console.log(JSON.stringify(rows.map(x=>[x.stage,x.j,x.list.length])));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
