
const fs=require('fs'),path=require('path'),{chromium}=require(process.env.APPDATA+'/npm/node_modules/@playwright/cli/node_modules/playwright'),assert=require('assert/strict');
const url=process.argv[2],out=process.argv[3];
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const p=await b.newPage({viewport:{width:1280,height:720}}),err=[];
 p.on('pageerror',e=>err.push(e.message));await p.addInitScript(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
 await p.waitForFunction(()=>globalThis.CC_CIVIC?.ready()&&['churchill','curie','newton','brucelee','ranger'].every(id=>SPR[id]?.naturalWidth),{},{polling:75});
 await p.keyboard.press('Enter');
 const dims=await p.evaluate(()=>{
 const r=[],d=CanvasRenderingContext2D.prototype.drawImage,log=[];
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(im?.src?.includes('/spr/'))log.push([im.src.split('/').pop(),a.at(-1)]);return d.call(this,im,...a);};
 try{for(const id of ['churchill','curie','newton','brucelee','ranger']){toTitle();startTraining(id,true);G.training.collapsed=true;log.length=0;drawPlayer(G.players[0]);r.push([id,log.find(q=>q[0]===id+'.webp')?.[1]]);}}finally{CanvasRenderingContext2D.prototype.drawImage=d;}
 return r;
 });
 assert.ok(dims.every(r=>r[1]===122),JSON.stringify(dims));
 const cases=[['q','charge',12],['e','wedges',21],['r','ward',8],['f','f-overlay',27],['f','f-world',29],['i','hour-overlay',47],['i','hour-world',14]];
 const report=[];
 for(const [k,id,t] of cases){
  await p.evaluate(({k,id})=>{
   toTitle();startTraining('churchill',true);G.training.collapsed=true; const a=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
   Object.assign(a,{x:330,y,z:0,hp:55,maxHp:105,meter:180,ultCool:0,face:1,state:'idle',inv:0});
   Object.assign(e,{x:k==='q'?460:k==='e'?635:k==='f'?434:469,y,z:0,hp:650,maxHp:650,face:-1,state:'idle',inv:0});G.props=[];G.truck=null;
   if(id.endsWith('overlay'))CINE_PROFILE.churchill={beam:.82,ult:1.57};else delete CINE_PROFILE.churchill;
  },{k,id});
  await p.keyboard.down(k);
  const result=await p.evaluate(({k,id,t})=>{
   const draw=CanvasRenderingContext2D.prototype.drawImage,log=[];
   CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(im?.src?.includes('churchill'))log.push([im.src.split('/').pop(),Math.round(a.at(-1))]);return draw.call(this,im,...a);};
   try{for(let j=0;j<t;j++)step(); const view=pvpCinematicView();G.shake=0;render();return {id,cue:view?.slot,progress:view?.progress,hp:G.players[1].hp,assets:log};}finally{CanvasRenderingContext2D.prototype.drawImage=draw;}
  },{k,id,t});
  await p.keyboard.up(k);
  report.push(result);
  if(out)await p.screenshot({path:path.join(out,id+'.png')});
 }
 console.log('visual frames '+JSON.stringify(report));
 const film=report.find(r=>r.id==='hour-overlay');assert.equal(film.cue,'ult');assert.equal(film.assets.filter(q=>q[0]==='churchill-acts.webp').length,1);assert.ok(!film.assets.some(q=>q[0]==='churchill.webp'));
 const seen=report.find(r=>r.id==='f-overlay');assert.equal(seen.cue,'beam');assert.ok(seen.assets.filter(q=>q[0]==='churchill-props.webp').length>=1);
 const audio=await p.evaluate(async()=>{
  CINE_PROFILE.churchill={beam:.82,ult:1.57};await AC.resume();const a=AC.createAnalyser(), data=new Float32Array(a.fftSize),nul=AC.createGain();nul.gain.value=0;master.connect(a);a.connect(nul).connect(AC.destination);
  const rows=[];
  for(const nm of ['cc-basic-light','cc-basic-heavy','cc-brick-step','cc-wedges','cc-lock','cc-stay','cc-knuckle-four','cc-bell','beam','ult']){
    resetSfx();if(nm==='beam'||nm==='ult')CINE_ART.churchill.sound({slot:nm});else sfx(nm);
    let max=0;for(let j=0;j<(nm==='ult'?43:17);j++){await new Promise(r=>setTimeout(r,29));a.getFloatTimeDomainData(data);max=Math.max(max,...data.map(Math.abs));}
    rows.push([nm,max]);await new Promise(r=>setTimeout(r,400));
  }master.disconnect(a);a.disconnect();nul.disconnect();return rows;
 });
 console.log(JSON.stringify({dims,report,audio,err},null,2));assert.deepEqual(err,[]);assert.ok(audio.every(q=>q[1]>.0005));
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
