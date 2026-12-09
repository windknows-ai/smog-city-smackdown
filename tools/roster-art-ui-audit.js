'use strict';
// Native render audit; asset metadata is evidence, not an art-quality verdict.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pp=require('puppeteer-core');
const [url,dir,only]=process.argv.slice(2);if(!url||!dir)throw Error('usage: roster-art-ui-audit.js URL OUTPUT [hero-id]');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const missing=[],requests=new Set(),errors=[],summaries=[];
  for(const [mode,viewport] of [['desktop',{width:1280,height:720}],['compact',{width:960,height:540}],['phone-landscape-emulation',{width:844,height:390,isMobile:true,hasTouch:true,deviceScaleFactor:2}],['phone-portrait-emulation',{width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2}]]){
   const p=await b.newPage();p.on('pageerror',e=>errors.push(mode+': '+e.message));p.on('response',r=>{if(/\.(webp|png|svg)(?:\?|$)/i.test(r.url())){requests.add(r.url());if(r.status()>=400)missing.push(mode+': '+r.url());}});
   await p.setViewport(viewport);await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(url,{waitUntil:'load'});
   await p.waitForFunction(()=>CLASS_ORDER.every(k=>ART[k]?.naturalWidth&&SPR[k]?.naturalWidth),{timeout:30000});
   fs.mkdirSync(dir,{recursive:true});
   const ids=await p.evaluate(()=>CLASS_ORDER.slice());assert.equal(ids.length,51);
   const rows=[];
   if(only)assert.ok(ids.includes(only),'unknown hero '+only);
   for(const id of (only?[only]:ids)){
    const r=await p.evaluate(({id,mode})=>{
     const ix=CLASS_ORDER.indexOf(id),C=CLASSES[id],w=285,h=161, sheet=document.createElement('canvas');
     sheet.width=4*w;sheet.height=h+25;const g=sheet.getContext('2d');g.fillStyle='#171e24';g.fillRect(0,0,sheet.width,sheet.height);
     g.fillStyle='#eee';g.font='15px sans-serif';
     function snap(i,title){g.fillText(id+' / '+title,i*w+5,19);g.drawImage(cv,0,0,cv.width,cv.height,i*w,25,w,h);}
     toTitle();G.state='heroes';G.heroI=ix;G.heroLast=ix;G.heroT=0;G.frame=18;render();snap(0,'gallery');
     toTitle();openSelect('solo');SEL.i=ix;SEL.last=ix;SEL.t=0;G.frame=22;render();snap(1,'picker');
     const nativeText=ctx.fillText;const decks=[],check=[];
     try{
      for(const lng of ['en','zh'])for(const versus of [false,true])for(let sk=0;sk<5;sk++){
       const got=new Set();ctx.fillText=function(str,...args){got.add(L(String(str)));return nativeText.call(this,str,...args);};
       setLang(lng);openDex();Object.assign(DEX,{i:ix,last:ix,y:ix,tab:1,sk,versus,tier:0,t:0});G.frame=22;render();
       const name=L(sk<4?C.sk[sk][1]:C.ult),key=L(sk<4?KEYLAB.solo[sk]:KEYLAB.solo[6]);
       const finding={lng,versus,sk,name,key,nameDrawn:got.has(name),keyDrawn:got.has(key)};
       if(!finding.nameDrawn||!finding.keyDrawn)check.push(finding);
       if(sk===4&&(lng==='zh'&&versus))snap(2,'codex PvP');
       if(sk<4){const keyId=C.sk[sk][0];decks.push([lng,versus,sk,keyId,!!matchSkillText(id,sk,versus).body]);}
       else{const t=matchUltimateTiers(id,versus)[0];decks.push([lng,versus,sk,'ult',!!t.effect&&t.cost>0]);}
      }
     }finally{ctx.fillText=nativeText;}
     toTitle();startTraining(id,true);G.training.collapsed=true;
     G.players[0].barrier=18;G.players[0].meter=74;G.players[0].hp=G.players[0].maxHp*.7;G.players[0].x=380;G.training.target.x=550;
     render();snap(3,'battle + HUD');
     function imData(im,label){
      if(!im?.naturalWidth)return {label,missing:true};
      const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d');x.drawImage(im,0,0,48,48);
      const pix=x.getImageData(0,0,48,48).data;let clear=0,xMin=48,yMin=48,xMax=-1,yMax=-1;
      for(let j=0;j<2304;j++){if(pix[j*4+3]<12){clear++;continue;}const xx=j%48,yy=j/48|0;xMin=Math.min(xMin,xx);xMax=Math.max(xMax,xx);yMin=Math.min(yMin,yy);yMax=Math.max(yMax,yy);}
      return {label,path:new URL(im.src).pathname,w:im.naturalWidth,h:im.naturalHeight,transparent:Math.round(clear/23.04),bounds:[xMin,yMin,xMax,yMax]};
     }
     const sprites=mode==='desktop'?[imData(ART[id],'key art'),imData(SPR[id],'idle'),...([1,2].map(n=>imData(SPRK[id]?.[n],'combat '+n))),...(SPRWM[id]?[0,1,2,3].map(n=>imData(SPRW[id]?.[n],'walk '+n)):[])]:[];
     delete ARTF[id];
     return {id,sprites,check,decks,canvas:[cv.width,cv.height],jpg:sheet.toDataURL('image/jpeg',.86).split(',')[1]};
    },{id,mode});
    if(only||mode==='desktop'||['wukong','einstein','biden','guanyu','jobs','naiwa'].includes(id))fs.writeFileSync(path.join(dir,mode+'-'+id+'.jpg'),Buffer.from(r.jpg,'base64'));
    delete r.jpg;rows.push(r);
   }
   const fx=mode==='desktop'?await p.evaluate(()=>Object.entries(FXI).map(([key,im])=>({key,url:im.src,width:im.naturalWidth,height:im.naturalHeight,complete:im.complete}))):[];
   summaries.push({mode,rows,fx});console.log(mode+' '+rows.length+' hero UI passes, '+rows.flatMap(r=>r.check).length+' label flags, '+fx.length+' combat FX entries');
   await p.close();
  }
  fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify({site:url,summaries,missing,errors,requested:[...requests]},null,2));
  assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
