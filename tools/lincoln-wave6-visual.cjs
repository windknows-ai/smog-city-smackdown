
const fs=require('fs'),path=require('path'),{chromium}=require(process.env.APPDATA+'/npm/node_modules/@playwright/cli/node_modules/playwright'),assert=require('assert/strict');
const url=process.argv[2],out=process.argv[3];
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const p=await b.newPage({viewport:{width:1280,height:720}}),err=[];
 p.on('pageerror',e=>err.push(e.message));await p.addInitScript(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
 await p.waitForFunction(()=>globalThis.LINCOLN_FILM?.ready()&&LINCOLN_BATTLE.ready()&&['lincoln','curie','newton','brucelee','ranger'].every(id=>SPR[id]?.naturalWidth),{},{polling:75});
 await p.keyboard.press('Enter');
 const dims=await p.evaluate(()=>{
 const r=[],d=CanvasRenderingContext2D.prototype.drawImage,log=[];
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(im?.src?.includes('/spr/'))log.push([im.src.split('/').pop(),a.at(-1)]);return d.call(this,im,...a);};
 try{for(const id of ['lincoln','curie','newton','brucelee','ranger']){toTitle();startTraining(id,true);G.training.collapsed=true;log.length=0;drawPlayer(G.players[0]);r.push([id,log.find(q=>q[0]===id+'.webp')?.[1]]);}}finally{CanvasRenderingContext2D.prototype.drawImage=d;}
 return r;
 });
 assert.ok(dims.every(r=>r[1]===122),JSON.stringify(dims));
 const cases=[['q','stride',13],['q','land',26],['e','speech',19],['r','brace',10],['f','rail-overlay',30],['f','rail-world',18],['i','union-overlay',49],['i','union-world',15]];
 const report=[];
 for(const [k,id,t] of cases){
  await p.evaluate(({k,id})=>{
   toTitle();startTraining('lincoln',true);G.training.collapsed=true; const a=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
   Object.assign(a,{x:330,y,z:0,hp:55,maxHp:105,meter:180,ultCool:0,face:1,state:'idle',inv:0});
   Object.assign(e,{x:k==='q'?590:469,y,z:0,hp:650,maxHp:650,face:-1,state:'idle',inv:0});G.props=[];G.truck=null;
   if(id.endsWith('overlay'))CINE_PROFILE.lincoln={beam:.88,ult:1.65};else delete CINE_PROFILE.lincoln;
  },{k,id});
  await p.keyboard.down(k);
  const result=await p.evaluate(({k,id,t})=>{
   const draw=CanvasRenderingContext2D.prototype.drawImage,log=[];
   CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(im?.src?.includes('lincoln'))log.push([im.src.split('/').pop(),Math.round(a.at(-1))]);return draw.call(this,im,...a);};
   try{for(let j=0;j<t;j++)step(); const view=pvpCinematicView();G.shake=0;render();return {id,cue:view?.slot,progress:view?.progress,hp:G.players[1].hp,assets:log};}finally{CanvasRenderingContext2D.prototype.drawImage=draw;}
  },{k,id,t});
  await p.keyboard.up(k);
  report.push(result);
  if(out)await p.screenshot({path:path.join(out,id+'.png')});
 }
 console.log('visual frames '+JSON.stringify(report));
 const film=report.find(r=>r.id==='union-overlay');assert.equal(film.cue,'ult');assert.equal(film.assets.filter(q=>q[0]==='lincoln-rotunda.webp').length,1);assert.equal(film.assets.filter(q=>/lincoln-(?:brace|land)\.webp/.test(q[0])).length,1);assert.ok(!film.assets.some(q=>q[0]==='lincoln.webp'));
 const rail=report.find(r=>r.id==='rail-overlay');assert.equal(rail.cue,'beam');assert.ok(!rail.assets.some(q=>q[0]==='lincoln-axe.webp')&&rail.assets.some(q=>q[0]==='lincoln-rail.webp')&&rail.assets.some(q=>/^lincoln[_\.]/.test(q[0])));
 const audio=await p.evaluate(async()=>{
  CINE_PROFILE.lincoln={beam:.88,ult:1.65};await AC.resume();const a=AC.createAnalyser(), data=new Float32Array(a.fftSize),nul=AC.createGain();nul.gain.value=0;master.connect(a);a.connect(nul).connect(AC.destination);
  const rows=[];
  for(const nm of ['lincoln-basic-light','lincoln-basic-heavy','lincoln-step','lincoln-paper','lincoln-haft','lincoln-return','lincoln-split','lincoln-stitch','beam','ult']){
    resetSfx();if(nm==='beam'||nm==='ult')CINE_ART.lincoln.sound({slot:nm});else sfx(nm);
    let max=0;for(let j=0;j<(nm==='ult'?43:17);j++){await new Promise(r=>setTimeout(r,29));a.getFloatTimeDomainData(data);max=Math.max(max,...data.map(Math.abs));}
    rows.push([nm,max]);await new Promise(r=>setTimeout(r,400));
  }master.disconnect(a);a.disconnect();nul.disconnect();return rows;
 });
 console.log(JSON.stringify({dims,report,audio,err},null,2));assert.deepEqual(err,[]);assert.ok(audio.every(q=>q[1]>.0005));
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
