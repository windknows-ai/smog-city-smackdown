'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),pp=require('puppeteer-core');
const [url,out,shots]=process.argv.slice(2);if(!url||!out)throw Error('usage: cinematic-title-audit.js URL JSON [sheets directory]');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const result=[],errors=[];
  for(const [profile,view,reduced] of [['desktop',{width:1280,height:720},false],['compact',{width:960,height:540},false],['phone',{width:844,height:390,isMobile:true,hasTouch:true,deviceScaleFactor:2},false],['reduced',{width:960,height:540},true]]){
   const p=await b.newPage();p.on('pageerror',e=>errors.push(e.message));await p.setViewport(view);await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]);
   await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(url);
   await p.waitForFunction(()=>!!SPR.wukong);
   const data=await p.evaluate(({capture,profile})=>{
    if(typeof MOVE_TITLE_ART==='undefined')throw Error('missing authored move title system');
    const roster=CLASS_ORDER,items=Object.entries(MOVE_TITLE_ART.profiles);
    if(items.length!==51||new Set(items.map(([,d])=>d.path)).size!==51||roster.some(id=>!MOVE_TITLE_ART.profiles[id]))throw Error('missing or reused hero insignia');
    const pages=[],result=[],group=9,tiles=Object.fromEntries(roster.map((id,i)=>[id,i]));
    if(capture)for(let i=0;i<Math.ceil(roster.length/group);i++){
     const el=document.createElement('canvas');el.width=720;el.height=group*82;const c=el.getContext('2d');
     c.fillStyle='#12171d';c.fillRect(0,0,el.width,el.height);pages.push([el,c]);
    }
    const orig=drawPvpSkillName,art=MOVE_TITLE_ART.paint;
    for(const [language,mode] of [['en',true],['zh',true],['en',false],['zh',false]]){
     setLang(language);
     for(const cls of roster)for(const slot of ['beam','ult']){
      toTitle();startTraining(cls,mode);const [a]=G.players;G.training.collapsed=true;
      a.meter=slot==='ult'?ultCost(1,a):240;
      const logs=[];
      MOVE_TITLE_ART.paint=function(canvas,id,title,cue,layout){
       const geometry=art.apply(this,arguments);logs.push({id,title,geometry,t:cue.progress,reduced:cue.reducedMotion});return geometry;
      };
      devPress(DEV.solo,slot);step();devRelease(DEV.solo,slot);
      try{
       const peak=pvpCinematicView()?.duration||0;let held=0;
       for(const [phase,tick] of (peak?[['enter',3],['hold',Math.round(peak*.47)],['exit',peak-1],['done',peak+3]]:[['none',25]])){
        while(held<tick){step();held++;}const n=logs.length;render();
        if(phase==='done'&&logs.length!==n)throw Error('placard rendered after cue ended');
        if(capture&&mode&&language==='zh'&&phase==='hold'&&logs.at(-1)?.geometry){
         const i=tiles[cls], [sheet,c]=pages[Math.floor(i/group)], y=i%group*82,x=slot==='beam'?12:372;
         c.fillStyle='#c6d4dc';c.font='13px system-ui';c.fillText(cls+' / '+(x===12?'F':'ULTIMATE'),x,y+15);
         c.drawImage(cv,0,99*RS,345*RS,61*RS,x,y+19,345,61);
        }
       }
       const label=L(slot==='ult'?CLASSES[cls].ult:CLASSES[cls].sk[3][1]),mid=logs[1]?.geometry;
       const ok=mode?logs.length===3&&logs.every(r=>r.id===cls&&r.title===label&&r.geometry&&r.reduced===(profile==='reduced'))
        &&mid.x>=14&&mid.x+mid.w<=330&&mid.y>=97&&mid.y+mid.h<=160&&mid.natural<=mid.max*1.08
        &&mid.h===(slot==='ult'?49:44)&&mid.fade>.8&&logs[0].geometry.entry<mid.entry&&logs[2].geometry.fade<.4
        &&(profile!=='reduced'||logs.every(r=>!r.geometry.dx&&!r.geometry.dy)):logs.length===0;
       result.push({cls,slot,language,mode,valid:ok,title:label,hold:peak,mid});
      }finally{MOVE_TITLE_ART.paint=art;drawPvpSkillName=orig;}
     }
    }
    for(const id of ['wukong','guanyu','bolt'])for(const slot of ['gale','root','vac']){
     toTitle();startTraining(id,true);G.players[0].meter=240;devPress(DEV.solo,slot);step();devRelease(DEV.solo,slot);
     if(pvpCinematicView())throw Error('ordinary skill entered cinematic');
    }
    return {result,images:pages.map(([el])=>el.toDataURL('image/jpeg',.91).split(',')[1])};
   },{capture:!!shots&&profile==='desktop',profile});
   assert.equal(data.result.length,408);result.push({profile,rows:data.result});
   if(data.images.length){fs.mkdirSync(shots,{recursive:true});data.images.forEach((jpg,i)=>fs.writeFileSync(path.join(shots,'themed-title-'+(i+1)+'.jpg'),Buffer.from(jpg,'base64')));}
   await p.close();
  }
  const issues=result.flatMap(r=>r.rows.filter(x=>!x.valid).map(x=>({profile:r.profile,...x})));
  fs.writeFileSync(out,JSON.stringify({url,results:result,issues},null,2));console.log(JSON.stringify({cases:result.length*408,issues:issues.slice(0,8),errors}));
  assert.equal(issues.length,0);assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
