'use strict';
// Real canvases and real cast state; record title layout separately from art review.
const fs=require('node:fs'),assert=require('node:assert/strict'),pp=require('puppeteer-core');
const [url,out]=process.argv.slice(2);if(!url||!out)throw Error('usage: cinematic-title-audit.js URL JSON');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const result=[];
  for(const [profile,view] of [['desktop',{width:1280,height:720}],['compact',{width:960,height:540}],['phone',{width:844,height:390,isMobile:true,hasTouch:true,deviceScaleFactor:2}]]){
   const p=await b.newPage();await p.setViewport(view);await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(url);
   const rows=await p.evaluate(()=>{
    const result=[];
    for(const [language,mode] of [['en',true],['zh',true],['en',false],['zh',false]]){
     setLang(language);
     for(const cls of CLASS_ORDER)for(const slot of ['beam','ult']){
      toTitle();startTraining(cls,mode);const [a]=G.players;G.training.collapsed=true;
      a.meter=slot==='ult'?ultCost(1,a):240;
      const logs=[], orig=drawPvpSkillName;
      drawPvpSkillName=function(cue){
       const text=ctx.fillText,r=ctx.roundRect;
       const painted=[],rects=[];
       ctx.fillText=function(value,x,y,maxWidth){painted.push({label:L(value),x,y,maxWidth,width:ctx.measureText(value).width,alpha:ctx.globalAlpha});return text.apply(this,arguments);};
       ctx.roundRect=function(...a){rects.push(a.slice(0,4));return r.apply(this,a);};
       try{return orig(cue);}
       finally{ctx.fillText=text;ctx.roundRect=r;logs.push({slot:cue.slot,p:cue.progress,painted,rects});}
      };
      devPress(DEV.solo,slot);step();devRelease(DEV.solo,slot);
      try{const peak=pvpCinematicView()?.duration||0;let held=0;
       for(const until of [3,peak?Math.round(peak*.52):20,peak||45,(peak||45)+3]){
        while(held<until){step();held++;}
        render();
       }
       const label=L(slot==='ult'?CLASSES[cls].ult:CLASSES[cls].sk[3][1]);const box=logs[1]?.rects[0]||null;
       const issue=mode?!(logs.length>=2&&logs[1].painted.some(x=>x.label===label)&&box&&box[0]===14&&box[1]<120&&box[2]<=272&&box[3]===31):logs.length>0;
       result.push({language,mode,cls,slot,peak,visible:logs.length,box,title:logs[1]?.painted.at(-1),issue});
      }finally{drawPvpSkillName=orig;}
     }
    }return result;
   });
   assert.equal(rows.length,408);result.push({profile,rows});await p.close();
  }
  const issues=result.flatMap(r=>r.rows.filter(x=>x.issue).map(x=>({profile:r.profile,...x})));
  const squashed=result.flatMap(r=>r.rows.filter(x=>x.title?.width>x.title?.maxWidth*1.20).map(({mode,language,cls,slot,title})=>({mode,language,cls,slot,title})));
  fs.writeFileSync(out,JSON.stringify({url,results:result,issues,squashed},null,2));console.log(JSON.stringify({cases:result.length*408,issues,squashed:squashed.length}));
  assert.equal(issues.length,0);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});