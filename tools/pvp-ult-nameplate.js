'use strict';
// Run an actual U in both rulesets. Trace canvas text from each presentation
// layer, not just whether cinematic state was requested.
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const page=await b.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewport({width:960,height:540});
  await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.613;});
  await page.goto(process.argv[2]||'http://127.0.0.1:53054/');
  await page.waitForFunction(()=>SPR.shakespeare?.naturalWidth&&SPR.ranger?.naturalWidth);
  const result=await page.evaluate(()=>{
   const rows=[];
   for(const id of ['shakespeare','ranger'])for(const vs of [false,true]){
    toTitle();startTraining(id,vs);G.training.collapsed=true;
    const [p]=G.players,d=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x:330,y,z:0,face:1,meter:ultCost(1,p)});
    Object.assign(d,{x:465,y,z:0,inv:0,hp:2000,maxHp:2000});
    p.buf.ult=5; G.truckT=999999;
    let legacy=0,cue=0;
    const cut=drawCutins, name=drawPvpSkillName, txt=ctx.fillText;
    let layer='';
    drawCutins=function(...args){layer='legacy';try{return cut(...args);}finally{layer='';}};
    drawPvpSkillName=function(...args){layer='cue';try{return name(...args);}finally{layer='';}};
    ctx.fillText=function(v,...args){if(String(v).trim()){if(layer==='legacy')legacy++;if(layer==='cue')cue++;}return txt.call(this,v,...args);};
    try{for(let i=0;i<220;i++){step();if(i%3===0)render();}}
    finally{drawCutins=cut;drawPvpSkillName=name;ctx.fillText=txt;}
    rows.push({id,vs,legacy,cue,hp:d.hp,spent:p.ultCool>=0});
   }
   return rows;
  });
  console.log(JSON.stringify(result));assert.deepEqual(errors,[]);
  for(const row of result)if(row.vs){assert.ok(row.cue>0,row.id+' lost its themed PvP skill name');assert.equal(row.legacy,0,row.id+' displays a second full-width name after the PvP cue');}
  else {assert.equal(row.cue,0);assert.ok(row.legacy>0,row.id+' lost its separate PvE intro');}
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
