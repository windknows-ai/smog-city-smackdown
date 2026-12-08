const browser=require('puppeteer-core'), assert=require('node:assert/strict'),fs=require('fs');
const cases=[
 ['periodic-collapsed','mendeleev',null,73,'periodic-table-wide',false,false],
 ['periodic-expanded','mendeleev',null,73,'periodic-table-wide',true,true],
 ['market','buffett','beam',37,'market-chart-wide',false,false],
 ['market-left','buffett','beam',37,'market-chart-wide',false,false,-1],
 ['moat','buffett','vac',21,'economic-moat-wide',false,false],
 ['glass','jobs',null,101,'glass-screen-wide',false,false],
 ['market-rebound','buffett','beam',35,'market-chart-wide',false,false,1,true],
];
(async()=>{const b=await browser.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
for(const width of [1280,844]){
 const p=await b.newPage(),errors=[],requests=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().includes('-wide.webp'))requests.push([r.url(),r.status()]);});
 await p.setViewport({width,height:width===1280?720:390});
 await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>1);
 await p.goto(process.argv[2]||'http://127.0.0.1:51852/index.html');
 await p.waitForFunction(()=>WIDE_PAINT.every(fxOk),{polling:100,timeout:12000});
 for(const scene of cases){
  const out=await p.evaluate(([label,hero,slot,frames,name,expanded,ally,dir,pve])=>{
   setLang('zh');toTitle();startTraining(hero,!pve);G.training.collapsed=!expanded;
   if(pve)G.training.level=3;if(ally){G.training.withAlly=true;spawnTrainingAlly();}
   const a=G.players[0],e=G.training.target;
   if(dir===-1){a.x=670;e.x=479;a.face=-1;}else{a.x=275;e.x=490;a.face=1;}
   const asset=FXI[name], before=e.hp;
   a.meter=ultCost(1,a);a.buf[slot||'ult']=5;
   const di=ctx.drawImage, recorded=[];ctx.drawImage=function(im,...p){
    if(im===asset){const tr=this.getTransform();recorded.push({w:p[6],h:p[7],sw:p[2],sh:p[3],logicalY:tr.f/RS,logicalX:tr.e/RS,flip:tr.a<0});}
    return di.call(this,im,...p);
   };
   for(let i=0;i<frames;i++)step();G.shake=0;render();ctx.drawImage=di;
   return {recorded,caption:label,relativeDamage:before-e.hp};
  },scene);
  assert.ok(out.recorded.length>0,scene[0]+' used its own loaded asset');
  if(scene[0]==='market-rebound')assert.equal(out.recorded.length,2,'both market effects render at PvE tier III');
  for(const x of out.recorded){
   assert.ok(Math.abs(x.w/x.h-x.sw/x.sh)<0.00001,scene[0]+' maintains source aspect');
   assert.ok(x.sw>=x.w*1.25&&x.sh>=x.h*1.25,scene[0]+' rendered below native resolution');
   if(scene[0].startsWith('periodic')){
    assert.ok(x.logicalY-x.h/2 >= 105,scene[0]+' below fighter cards');
    if(scene[5])assert.ok(x.logicalX+x.w/2 < 312,scene[0]+' left of stats, ally and settings panels');
   }
   if(scene[0]==='market-left')assert.equal(x.flip,true);
  }
  console.log(width,scene[0],JSON.stringify(out.recorded));
  if(process.env.WIDE_SHOTS) await p.screenshot({path:require('path').join(process.env.WIDE_SHOTS,'wide-'+scene[0]+'-'+width+'.png')});
 }
 assert.ok(requests.length>=4&&requests.every(x=>x[1]===200||x[1]===304));assert.deepEqual(errors,[]);
 await p.close();
}
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
