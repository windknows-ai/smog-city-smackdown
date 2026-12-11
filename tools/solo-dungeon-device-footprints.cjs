const pp=require(process.env.SOLO_PUPPETEER),assert=require('node:assert/strict');
(async()=>{const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.setViewport({width:1280,height:780});
 await p.goto('http://127.0.0.1:'+process.env.SOLO_DUNGEON_PORT+'/?soloDungeon=1&seed=2');
 await p.waitForSelector('[data-dungeon-hero=wukong]:enabled');await p.click('[data-dungeon-hero=wukong]');
 await p.evaluate(()=>{const base=DungeonWorld.snapshot(), h=mkPlayer(0,['solo'],'solo',null,'leijun');Object.assign(h,{x:base.x,y:base.y,z:0,meter:180});G.players=[h];RUN.hero='leijun';});
 await p.keyboard.press('f');await p.waitForFunction(()=>['robovac','mifan','speaker'].every(kind=>G.hk.some(o=>o.kind===kind)),{timeout:5000});
 const markers=await p.evaluate(()=>{let proof={};const drawRect=vfxRangeRect,drawOval=vfxRangeOval,drawArt=dungeonSkillArt;
 try{
   for(const [kind,t] of [['robovac',16],['mifan',15],['speaker',29]]){
     const o=G.hk.find(e=>e.kind===kind), old=o.t, boxes=[],dims=[];
     const base=ctx.getTransform();
     o.t=t;
     vfxRangeRect=(l,r,top,bottom)=>boxes.push({w:r-l,h:bottom-top,m:ctx.getTransform().a/base.a});
     vfxRangeOval=(x,y,rx,ry)=>boxes.push({w:rx*2,h:ry*2,m:ctx.getTransform().a/base.a});
     dungeonSkillArt=(owner,x,y,paint,axis)=>drawArt(owner,x,y,()=>{dims.push(+(ctx.getTransform().a/base.a).toFixed(6));return paint();},axis);
     try{HKD[kind].draw(o);}finally{o.t=old;dungeonSkillArt=drawArt;}
     proof[kind]={boxes,dims};
   }
 }finally{vfxRangeRect=drawRect;vfxRangeOval=drawOval;dungeonSkillArt=drawArt;}
 return proof;});
 assert.deepEqual(markers,{robovac:{boxes:[{w:80,h:60,m:1}],dims:[.616]},mifan:{boxes:[{w:300,h:120,m:1}],dims:[.616]},speaker:{boxes:[{w:240,h:108,m:1}],dims:[.616]}});
 if(process.env.SOLO_VISUAL_OUTPUT)await p.screenshot({path:process.env.SOLO_VISUAL_OUTPUT+'/leijun-f-active-devices.png'});
 assert.deepEqual(errors,[]);console.log('PASS Lei Jun F: native deployment; 3 chassis transforms .616; unscaled robovac 80×60, fan 300×120, speaker 240×108 footprint boxes; no browser errors.');
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
