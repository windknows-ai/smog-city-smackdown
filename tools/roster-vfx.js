const assert=require('node:assert/strict'),pw=require('puppeteer-core'),fs=require('fs'),path=require('path');
const base=process.argv[2]||'http://127.0.0.1:51857/index.html', old=process.argv[3];
(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 async function play(url,verify){
  const p=await b.newPage(),errors=[],fetch=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&r.url().includes('/fx/'))fetch.push(r.url());});
  await p.setViewport({width:1280,height:720});
  await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;window.resetVfxSeed=()=>{let seed=59;Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);};});
  await p.goto(url);
  await p.waitForFunction(()=>[...WIDE_PAINT,...Object.keys(PAINTED_FX)].every(fxOk),{polling:100,timeout:25000});
  const ids=await p.evaluate(()=>CLASS_ORDER.slice()), traces=[];
  for(const id of ids){
   const f=await p.evaluate((id,verify)=>{
    const out=[];let count=0, guides=0, casts=0;
    window.resetVfxSeed();
    const cut=(paint=false)=>{
      if(!G.cine)return;
      const frame=G.frame,len=G.cine.duration;
      for(let i=1;i<=len;i++){
        if(paint&&i%12===0)render();
        step();if(i<len&&G.frame!==frame)throw Error('battle advanced during cinematic');
      }
      if(G.cine)throw Error('cinematic did not resume');
    };
    for(const versus of [false,true])for(const slot of ['gale','root','vac','beam','ult'])
     for(const tier of versus?[1]:(slot==='ult'?[1,2,3,4,5]:[1,2,3])){
      resetVfxSeed();toTitle();startTraining(id,versus);G.training.collapsed=true;G.training.level=tier;
      const a=G.players[0],e=G.training.target;Object.assign(a,{x:270,y:(GT+GB)/2,hp:a.maxHp*.63,face:1});
      Object.assign(e,{x:411,y:a.y,hp:950,maxHp:950});a.meter=slot==='ult'?ultCost(tier,a):MAXM;
      const push=()=>a.buf[slot]=5;push();step();cut();
      if(slot==='ult'&&tier>1){const seq=a.qte?.seq.slice()||[];for(const i of seq){a.buf[QKEYS[i]]=5;step();}}
      let transitioned=false,frames=[];
      for(let t=0;t<=228;t++){
       if(slot==='ult'?a.state==='ult'&&a.ultTier===tier:a.state==='cast')transitioned=true;
       if(t%7===0)frames.push([t,a.hp,a.meter,a.x,a.y,a.z,e.hp,e.state,e.x,e.y,e.z,e.stun,e.pinUntil,a.cds[slot]]);
       step();
      }
      // Render in a separate identical cast so renderer RNG cannot mask gameplay equality.
      if(verify){
       resetVfxSeed();toTitle();startTraining(id,versus);G.training.collapsed=true;G.training.level=tier;
       const r=G.players[0],d=G.training.target;r.x=270;d.x=411;r.hp=r.maxHp*.63;r.meter=slot==='ult'?ultCost(tier,r):MAXM;
       r.buf[slot]=5;step();cut(true);if(slot==='ult'&&tier>1){for(const i of r.qte?.seq.slice()||[]){r.buf[QKEYS[i]]=5;step();}}
       for(let t=0;t<=180;t++){if(t%9===0){G.shake=0;render();count++;if(G.skillGuides?.some(x=>[0,1,2,3].includes(x.type)))guides++;}step();}
      }
      casts+=+transitioned;out.push([id, versus,slot,tier,transitioned,frames]);
     }
    return {out,count,guides,casts};
   },id,verify);
   traces.push(...f.out);console.log(id,f.casts,f.count,f.guides);assert.equal(f.casts,22,id+' cast coverage');
  }
  assert.deepEqual(errors,[]);assert.deepEqual(fetch,[]);
  // The revised two-pass painted rail footprint is checked in biden-51.js.
  if(verify&&!await p.evaluate(()=>typeof BIDEN_ART!=='undefined')){
   const wake=await p.evaluate(()=>{
    startTraining('biden',true);G.training.collapsed=true;const a=G.players[0];a.meter=ultCost(1,a);a.buf.ult=5;
    let o;for(let i=0;i<150;i++){step();o=G.hk.find(o=>o.kind==='hsr');if(o&&o.x>440&&o.x<500)break;}
    const capture=[],dr=drawWidePaint, rect=ctx.rect;
    let clips=[];ctx.rect=function(...a){clips.push(a);return rect.call(this,...a);};
    drawWidePaint=function(key,x,y,w,h,...args){if(key==='express-rail-wake')capture.push([x,y,w,h,FXI[key].naturalWidth,FXI[key].naturalHeight,clips.at(-1)]);return dr.call(this,key,x,y,w,h,...args);};
    G.shake=0;render();drawWidePaint=dr;ctx.rect=rect;
    return {capture, expected:[o.x-120,GT,240,GB-GT]};
   });
   const [x,y,w,h,sw,sh,c]=wake.capture[0];
   assert.deepEqual(c,wake.expected);assert.ok(w>=240&&h>=wake.expected[3]);assert.ok(Math.abs(w/h-sw/sh)<1e-6);
   if(process.env.ROSTER_SHOT)await p.screenshot({path:process.env.ROSTER_SHOT});
   console.log('PASS Biden painted wake occupies the active collision strip without warping the train.');
  }
  await p.close();return traces;
 }
 const actual=await play(base,true);
 if(old){
  const previous=await play(old,false);
  const reviewed=new Set(process.env.REVIEWED_VFX_GAMEPLAY?.split(',')||[]);
  const intentional=new Set();
  let i=actual.findIndex((v,i)=>{
   if(JSON.stringify(v)===JSON.stringify(previous[i]))return false;
   const broad=v[0]+':'+v[2],key=broad+(v[1]?':pvp':':pve');if(!reviewed.has(key)&&!reviewed.has(broad))return true;
   intentional.add(key);return false;
  });
  assert.equal(i,-1,i>=0?'changed simulation in '+actual[i].slice(0,4).join(' '):undefined);
  console.log('PASS '+actual.length+' compared combat traces; reviewed gameplay differences: '+([...intentional].join(', ')||'none'));
 }
 console.log('PASS '+actual.length+' real casts rendered.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
