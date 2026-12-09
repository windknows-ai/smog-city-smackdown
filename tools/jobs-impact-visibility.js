'use strict';
const assert=require('node:assert/strict'), pp=require('puppeteer-core'),fs=require('node:fs');
const [candidate,baseline,jpeg,hero='jobs']=process.argv.slice(2); const requiredHits={jobs:2,edison:1}[hero]; if(!requiredHits)throw Error('unsupported hero');
if(!candidate||!baseline)throw Error('usage: jobs-impact-visibility.js CANDIDATE BASELINE [SHEET.jpg] [jobs|edison]');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  async function test(url, reduced, labels){
   const p=await b.newPage();await p.setViewport({width:1280,height:720});await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]);
   await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(url);
   await p.waitForFunction(id=>sprOf({cls:id}),{},hero);
   const data=await p.evaluate(({labels,hero})=>{
    const cases=[],sheet=document.createElement('canvas');sheet.width=720;sheet.height=890;
    const g=sheet.getContext('2d');g.fillStyle='#10151a';g.fillRect(0,0,sheet.width,sheet.height);g.fillStyle='#fff';g.font='18px sans-serif';g.fillText(labels,12,22);
    for(const [i,[v,face]] of [[false,1],[true,1],[false,-1],[true,-1]].entries()){
     toTitle();startTraining(hero,v);G.training.collapsed=true;
     const [a]=G.players,e=G.training.target,y=(GT+GB)/2;
     const x=face===1?W-106:105;
     Object.assign(a,{x,y,face,meter:ultCost(1,a),inv:0});
     Object.assign(e,{x:x+face*45,y,hp:650,maxHp:650,inv:0});a.buf.ult=5;
     const hits=[];
     for(let t=0;t<380;t++){
      const hp=e.hp;step();if(hp-e.hp<.01)continue;
      render();const pixels=ctx.getImageData(0,0,cv.width,cv.height).data;let bright=0;
      for(let k=0;k<pixels.length;k+=28){if(pixels[k]>=245&&pixels[k+1]>=245&&pixels[k+2]>=228)bright++;}
      const row={t,hp:e.hp,flash:G.flash,bright:bright/(pixels.length/28),cam:[a.x,a.y,a.z],cd:a.ultCool,light:a.lightT??0,blind:e.blindT??0};
      const dx=hits.length*360,dy=36+i*213;
      if(hits.length<2){
       g.drawImage(cv,0,0,cv.width,cv.height,dx,dy+24,360,188);g.fillStyle='#fff';
       g.fillText((v?'PvP ':'PvE ')+(face===1?'right':'left')+' | t'+t+' | '+G.flash.toFixed(2),dx+8,dy+18);
      }
      hits.push(row);
     }
     cases.push({PvP:v,face,hits});
    }
    return {cases,jpg:sheet.toDataURL('image/jpeg',.9).split(',')[1]};
   },{labels,hero});
   await p.close();return data;
  }
  const old=await test(baseline,false,'Before'), newer=await test(candidate,false,'After'), slow=await test(candidate,true,'Reduced motion');
  const combat=a=>a.cases.map(c=>c.hits.map(({t,hp,cam,cd,light,blind})=>[t,hp,cam,cd,light,blind]));
  assert.deepEqual(combat(newer),combat(old));assert.deepEqual(combat(slow),combat(old));
  for(const c of old.cases){assert.ok(c.hits.length>=requiredHits);assert.ok(c.hits[0].bright>.72,'baseline must reproduce unreadable full flash');}
  for(const c of newer.cases){assert.ok(c.hits.every(x=>x.flash<=.17&&x.bright<.25),'new impact obscures arena');}
  for(const c of slow.cases){assert.ok(c.hits.every(x=>x.flash<.001),'reduced flashes still present');}
  console.log(JSON.stringify({before:old.cases,after:newer.cases,reduced:slow.cases}));
  if(jpeg)fs.writeFileSync(jpeg,Buffer.from(newer.jpg,'base64'));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
