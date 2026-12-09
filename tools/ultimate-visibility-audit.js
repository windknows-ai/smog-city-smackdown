'use strict';
// Viewport occlusion audit at actual ultimate flash events. This is not a
// photosensitivity certification, and authored pre-fight cinematics are excluded.
const assert=require('node:assert/strict'),fs=require('node:fs'),pp=require('puppeteer-core');
const args=process.argv.slice(2), [url='http://127.0.0.1:53054/',out,filter]=args.filter(a=>!a.startsWith('--'));
const picked=filter&&new Set(filter.split(','));
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const results=[],errors=[];
  for(const reduce of [false,true]){
   const page=await b.newPage();page.on('pageerror',e=>errors.push(e.message));
   await page.setViewport({width:960,height:540});
   await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:reduce?'reduce':'no-preference'}]);
   await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.613;});
   await page.goto(url);
   const roster=await page.evaluate(()=>CLASS_ORDER.slice());assert.equal(roster.length,51);
   for(const id of roster.filter(x=>!picked||picked.has(x)))results.push(...await page.evaluate(({id,reduce})=>{
    const results=[],r=x=>+x.toFixed(4);
    for(const versus of [false,true]){
     toTitle();startTraining(id,versus);G.training.collapsed=true;
     const [p]=G.players,d=G.training.target,y=(GT+GB)/2;
     Object.assign(p,{x:330,y,z:0,face:1,inv:0,meter:ultCost(1,p)});
     Object.assign(d,{x:465,y,z:0,inv:0,hp:2000,maxHp:2000});
     G.truck=null;G.truckT=999999;p.buf.ult=5;
     const flashes=[],damage=[];
     let prev=0,initial=G.frame,cast=false;
     for(let t=1;t<=440;t++){
      const before=d.hp;step();cast||=p.ultCool>0;
      if(d.hp<before)damage.push([G.frame-initial,r(before-d.hp)]);
      if(!pvpCinematicView()&&G.flash>prev+.002){
       G.shake=0;
       render();const {width:w,height:h}=cv,img=ctx.getImageData(0,0,w,h).data;
       let near=0,n=0;
       for(let j=Math.floor(h*.22);j<h-4;j+=8)for(let i=4;i<w-4;i+=8){
        const k=4*(j*w+i);n++;
        if(img[k]>=242&&img[k+1]>=242&&img[k+2]>=232)near++;
       }
       flashes.push({age:G.frame-initial,alpha:r(G.flash),nearWhite:r(near/n)});
      }
      prev=G.flash;
     }
     results.push({id,reduce,versus,casts:versus?pst(p).casts[4]:Number(cast),flashes,damage,sum:r(2000-d.hp)});
    }
    return results;
   },{id,reduce}));
   await page.close();
  }
  assert.deepEqual(errors,[]);
  if(out)fs.writeFileSync(out,JSON.stringify(results,null,2));
  const severe=results.flatMap(r=>r.flashes.filter(f=>f.nearWhite>.45).map(f=>[r.id,r.versus,r.reduce,f.age,f.nearWhite]));
  console.log(JSON.stringify({cases:results.length,severe}));
  if(args.includes('--visible'))for(const r of results){
   assert.ok(!r.flashes.some(f=>f.nearWhite>.08),r.id+' arena washed out '+JSON.stringify(r.flashes));
   assert.equal(r.casts,1,r.id+' must actually cast its U');
  }
  const against=args.find(x=>x.startsWith('--compare='))?.slice(10);
  if(against){
   const before=JSON.parse(fs.readFileSync(against,'utf8'));
   const k=r=>[r.id,r.reduce,r.versus].join(':');
   const old=new Map(before.map(r=>[k(r),r]));
   for(const r of results){const was=old.get(k(r));assert.ok(was,'missing baseline '+k(r));assert.deepEqual([r.damage,r.sum],[was.damage,was.sum],k(r)+' combat damage/release changed');}
   console.log('PASS '+results.length+' exact ultimate damage frames and cumulative loss against pinned baseline');
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
