'use strict';
const assert=require('node:assert/strict'),pp=require(process.env.SOLO_PUPPETEER), fs=require('node:fs');
(async()=>{const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.setViewport({width:1280,height:780});
 const url='http://127.0.0.1:'+ (process.env.SOLO_DUNGEON_PORT ||54390);
 await p.goto(url);
 const original=await p.evaluate(()=>{
   const owner=mkPlayer(0,['solo'],'solo',null,'wukong'),a=ctx.getTransform();
   let point=null; dungeonSkillArt(owner,90,100,()=>{const t=ctx.getTransform();point=t.transformPoint({x:110,y:130});});
   const exact=a.transformPoint({x:110,y:130});
   return {stable:point.x===exact.x&&point.y===exact.y,route:CLASS_ORDER.map(id=>[id,...CLASSES[id].sk.map(s=>s[0]),CLASSES[id].ult])};
 });
 assert.ok(original.stable);assert.equal(original.route.length,51);assert.ok(original.route.every(r=>r.length===6&&r.every(Boolean)));
 await p.goto(url+'/?soloDungeon=1&seed=2');await p.waitForSelector('[data-dungeon-hero=wukong]:enabled');await p.click('[data-dungeon-hero=wukong]');
 const fixture=await p.evaluate(()=>{
   let native=dungeonSkillArt;
   const seen=[];window.__scaleSeen=seen;
   dungeonSkillArt=(owner,x,y,draw,axis)=>native(owner,x,y,()=>{
     if(owner?.isP){const t=ctx.getTransform();seen.push({a:t.a,d:t.d,x,y});if(seen.length>300)seen.shift();}
     return draw();
   },axis);
   function probe(owner,axis,callback){const before=ctx.getTransform();let data;
     dungeonSkillArt(owner,90,100,()=>{const t=ctx.getTransform();data=[+(t.a/before.a).toFixed(6),+(t.d/before.d).toFixed(6),t.transformPoint({x:90,y:100}).x===before.transformPoint({x:90,y:100}).x];callback?.();},axis);
     return {data,restored:ctx.getTransform().toString()===before.toString()};
   }
   const player=G.players[0],both=probe(player),yOnly=probe(player,'height'),enemy=probe({isP:false});
   let thrown=false;const before=ctx.getTransform().toString();
   try{dungeonSkillArt(player,90,100,()=>{throw Error('restore');});}catch{thrown=before===ctx.getTransform().toString();}
   window.__scaleSeen.length=0;
   return {both,yOnly,enemy,thrown,scale:DungeonWorld.scale(player)};
 });
 assert.deepEqual(fixture,{both:{data:[.616,.616,true],restored:true},yOnly:{data:[1,.616,true],restored:true},enemy:{data:[1,1,true],restored:true},thrown:true,scale:.616});
 const expected=await p.evaluate(()=>CLASSES.wukong.sk.map(s=>s[0]));
 for(const [i,k] of ['q','e','r','f','i'].entries()){
   await p.evaluate(k=>{const z=G.players[0]; if(k==='i')RUN.ult=true;z.meter=k==='i'?ultCost(1,z):180;window.__scaleSeen.length=0;},k);
   await p.keyboard.press(k);
   await p.waitForFunction((k,name)=>k==='i'?G.players[0].state==='ult':G.players[0].cast===name,{timeout:4500},k,expected[i]);
   await p.waitForFunction(()=>window.__scaleSeen.length>0,{timeout:4500});
   if(k==='e'){
      await p.waitForFunction(()=>G.hk.some(e=>e.kind==='wuReach')&&!!FXI['wu-staff']?.naturalWidth,{timeout:3500});
      const exact=await p.evaluate(()=>{
         const o=G.hk.find(e=>e.kind==='wuReach'); if(!o)return null;
         const paint=ctx.drawImage,m=ctx.getTransform(),range=vfxRangeRect,boxes=[],ends=[];
         vfxRangeRect=(left,right,top,bottom)=>boxes.push([left,right,top,bottom]);
         ctx.drawImage=function(im,...a){
            if(im===FXI['wu-staff']&&a.length===8)ends.push(ctx.getTransform().transformPoint({x:a[4]+a[6],y:0}).x);
            return paint.call(ctx,im,...a);
         };
         const originalT=o.t,originalXY=[o.x,o.y,o.r,o.z];
         try{o.t=0;HKD.wuReach.draw(o);o.t=o.b;HKD.wuReach.draw(o);}
         finally{o.t=originalT;ctx.drawImage=paint;vfxRangeRect=range;}
         const tip=o.x+(o.a||1)*o.r;
         return {warning:boxes[0],expected:[Math.min(o.x,tip),Math.max(o.x,tip),o.y-o.z,o.y+o.z],tip:ends.at(-1),expectedTip:m.transformPoint({x:tip,y:o.y}).x,unchanged:JSON.stringify(originalXY)===JSON.stringify([o.x,o.y,o.r,o.z])};
      });
      assert.ok(exact);assert.deepEqual(exact.warning,exact.expected);assert.ok(Math.abs(exact.tip-exact.expectedTip)<.002);assert.ok(exact.unchanged);
      console.log('Wukong E: full-size exact warning and active staff tip unchanged.');
   }

   if(k==='q')await p.waitForFunction(()=>G.players[0].z>10,{timeout:2000});
   if(process.env.SOLO_VISUAL_OUTPUT) await p.screenshot({path:process.env.SOLO_VISUAL_OUTPUT+'/wukong-'+k+'.png'});
   await p.waitForFunction(()=>['idle','walk'].includes(G.players[0].state),{timeout:9000});
 }
 const extra=await p.evaluate(()=>{const o=G.players[0];const kinds=[{owner:'player',kind:'shot',sub:'volt'},{owner:'enemy',kind:'smog'}];const results=[];
  for(const k of kinds){window.__scaleSeen.length=0;const pr={by:k.owner==='player'?o:null,x:o.x+25,y:o.y,z:30,vx:5,r:14,...k}; const before={x:pr.x,y:pr.y,z:pr.z,r:pr.r};drawProj(pr);results.push({scaled:window.__scaleSeen.length>0,unchanged:JSON.stringify(before)===JSON.stringify({x:pr.x,y:pr.y,z:pr.z,r:pr.r})});}
  window.__scaleSeen.length=0;skillProp({by:o,x:o.x,y:o.y,t:6,life:28},'tesla-coil',60,85);const prop=window.__scaleSeen.length>0;
  return {results,prop};});
 assert.deepEqual(extra,{results:[{scaled:true,unchanged:true},{scaled:false,unchanged:true}],prop:true});
 assert.deepEqual(errors,[]);
 console.log('PASS 51 roster routes / 255 slots (existence only); real dungeon keyboard Wukong Q/E/R/F/I, cloud Z; player projectile + generic prop scale, enemy projectile and collision fields stay unchanged, matrix restores after exception, nondungeon identity; no browser errors.');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});



