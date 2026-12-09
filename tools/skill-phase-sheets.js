'use strict';
// Evidence capture, not a pass/fail oracle. Inspect full frames before adjudicating art.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict'), pp=require('puppeteer-core');
const [url,out,selector,fixtureName='front']=process.argv.slice(2);
if(!url||!out)throw Error('usage: skill-phase-sheets.js URL OUTPUT_DIR [comma-separated-hero-ids]');
const fixture={front:{face:1,wall:false,delta:135},reverse:{face:-1,wall:false,delta:135},wall:{face:1,wall:true,delta:38}}[fixtureName];if(!fixture)throw Error('unknown fixture');
const ids=new Set((selector||'').split(',').filter(Boolean));
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const p=await b.newPage(), errors=[], missing=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&/\/(fx|heroes|spr|sprites)\//.test(r.url()))missing.push(r.url());});
  await p.setViewport({width:1280,height:720});
  await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;let s=37;Math.random=()=>((s=(1664525*s+1013904223)>>>0)/4294967296)});
  await p.goto(url,{waitUntil:'load'});
  await p.waitForFunction(()=>[...WIDE_PAINT,...Object.keys(PAINTED_FX)].every(fxOk),{timeout:30000});
  const roster=await p.evaluate(()=>CLASS_ORDER.slice());assert.equal(roster.length,51);assert.ok([...ids].every(x=>roster.includes(x)),'unknown hero filter');
  const result=[];fs.mkdirSync(out,{recursive:true});
  for(const id of roster.filter(x=>!ids.size||ids.has(x))){
   const r=await p.evaluate(async ({id,fixture})=>{
    const rows=[['Q','gale',false],['E','root',false],['R','vac',false],['F (PvE)','beam',false],['U (PvE)','ult',false],['Q (PvP)','gale',true],['E (PvP)','root',true],['R (PvP)','vac',true],['F (PvP)','beam',true],['U (PvP)','ult',true]];
    const w=300,h=170, gap=20, sheet=document.createElement('canvas');sheet.width=w*6;sheet.height=gap+rows.length*(h+gap);
    const g=sheet.getContext('2d');g.fillStyle='#141818';g.fillRect(0,0,sheet.width,sheet.height);
    g.fillStyle='#fff';g.font='13px sans-serif';g.fillText(id+' | actual Canvas | facing '+fixture.face+(fixture.wall?' wall/near':' centre')+' | PvP training, not remote',6,14);
    const cases=[];
    for(let ix=0;ix<rows.length;ix++){
     const [label,slot,mode]=rows[ix];toTitle();startTraining(id,mode);
     const [a]=G.players, e=G.training.target;G.training.collapsed=true;
     const y=(GT+GB)/2;
     const x=fixture.wall?W-88:fixture.face===1?350:W-350;
     Object.assign(a,{x,y,z:0,face:fixture.face,inv:0,hp:a.maxHp*.70,meter:slot==='ult'?ultCost(1,a):240});
     Object.assign(e,{x:x+fixture.face*fixture.delta,y,z:0,face:-fixture.face,inv:0,hp:1400,maxHp:1400});
     const req=performance.now();while(!sprOf(a)&&performance.now()-req<2000)await new Promise(r=>setTimeout(r,30));
     devRelease(DEV.solo,slot);devPress(DEV.solo,slot);step();
     const initial=pvpCinematicView()?.duration||0;let native=0,tick=0,accepted=slot==='ult'?a.ultCool>0:a.cds[slot]>0;
     const wanted=initial?[Math.round(initial*.24),Math.round(initial*.66),initial+9]:[3,12,25];
     const frames=[], cy=gap+ix*(h+gap);
     function snap(col,event){
      render();g.fillStyle='#141818';g.fillRect(col*w,cy,w,gap);
      g.drawImage(cv,0,0,cv.width,cv.height,col*w,cy+gap,w,h);
      const cue=pvpCinematicView(), phase=cue?'hold '+Math.round(cue.progress*100)+'%':a.state+' '+a.t;
      g.fillStyle='#fff';g.fillText(label+' | '+event+' '+phase+' | t'+tick,col*w+5,cy+14);
      frames[col]={tick,event,phase,native,owner:[Math.round(a.x),Math.round(a.y),Math.round(a.z)],targetHp:Number(e.hp.toFixed(2))};
     }
     let lastHp=e.hp, lastOwner=a.hp, impacts=0, firstImpact=null, lastImpact=null, strongest=0, hpTouched=false;
     for(;tick<=initial+280;){
      if(!pvpCinematicView())native++;step();tick++; accepted=accepted||(slot==='ult'?a.ultCool>0:a.cds[slot]>0);
      const col=wanted.indexOf(tick);
      if(col>=0)snap(col,'phase');
      const loss=lastHp-e.hp, gain=a.hp-lastOwner;
      if(loss>.01||gain>.01){
       const kind=loss>.01?'target HP down':'caster HP up';
       impacts++; lastImpact={tick,kind};
       if(!firstImpact||(loss>.01&&!hpTouched)){firstImpact={tick,kind};snap(3,kind);}
       if(loss>.01)hpTouched=true;
       if(Math.max(loss,gain)>strongest){strongest=Math.max(loss,gain);snap(4,'peak '+kind);}
      }
      lastHp=e.hp;lastOwner=a.hp;
      if(tick===initial+85&&!firstImpact){snap(3,'no HP event by');snap(4,'no HP event by');}
     }
     snap(5,'late');devRelease(DEV.solo,slot);
     cases.push({label,slot,mode,hold:initial,accepted,impacts,firstImpact,lastImpact,frames});
    }
    return {id,cases,jpg:sheet.toDataURL('image/jpeg',.86).split(',')[1]};
   },{id,fixture});
   fs.writeFileSync(path.join(out,id+'.jpg'),Buffer.from(r.jpg,'base64'));
   result.push({id:r.id,cases:r.cases});console.log('CAPTURE '+id+' '+r.cases.length+' cases');
  }
  fs.writeFileSync(path.join(out,selector?'index-selection.json':'index.json'),JSON.stringify({game:url,fixture:fixtureName,results:result,errors,missing},null,2));
  assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});