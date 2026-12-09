const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv.find(a=>/^https?:/.test(a))||'http://127.0.0.1:52477/index.html',base=process.argv.includes('--baseline');
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
 const p=await b.newPage(),err=[];tap(p,err);
 await p.setViewport({width:1280,height:720});await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
 await p.goto(url);await p.waitForFunction(()=>SPR.carney?.naturalWidth);
 const res=await p.evaluate(base=>{
   const matrix=[],fail=[],check=(ok,s)=>{if(!ok)fail.push(s);};
   const profile=typeof CARNEY_VIS==='undefined'?null:CINE_PROFILE.carney;
   if(!base&&!profile)return{matrix,fail:['Carney authored registered body/FX/cinematics missing']};
   if(profile)delete CINE_PROFILE.carney;
   function prep(pv,lv,slot){
     let x=12345;Math.random=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);
     toTitle();startTraining('carney',pv);Object.assign(G.training,{level:lv,invincible:false,noCooldown:false,unlimitedEnergy:false,collapsed:true});
     const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
     Object.assign(p,{x:335,y,z:0,face:1,inv:0,meter:slot==='ult'?ultCost(1,p):190,anim:0,state:'idle',barrier:0,barrierT:0});
     Object.assign(e,{x:485,y,z:0,vx:0,vy:0,inv:0,hp:985,maxHp:985});
     return [p,e];
   }
   const skills=['gale','root','vac','beam','ult'];
   for(const [pv,lv] of [[false,1],[false,3],[true,1]])for(const [i,slot] of skills.entries()){
     const [p,e]=prep(pv,lv,slot),start=p.meter,hits=[],seen=new Set(),poses=new Set(),kinds={};
     let cost,cd,root=0, recession=0,amount=0,peak=0,reset=null,swap=null;
     if(slot==='ult')p.cds.beam=490;
     p.buf[slot]=5;
     for(let f=0;f<450;f++){
       const old=e.hp,preCD=p.cds.beam;step();
       if(f===0){cost=start-p.meter;cd=p.cds[slot]||0;p.buf[slot]=0;}
       if(f===5)swap=[Math.round(p.x),Math.round(e.x)];
       const d=Math.max(0,old-e.hp);if(d>.001){amount+=d;hits.push([G.frame,Math.round(d*100)/100]);}
       if(e.pinUntil>G.frame)root++;
       if(e.recT>G.frame)recession++;
       peak=Math.max(p.barrier,peak);
       if(slot==='ult'&&preCD>5&&p.cds.beam===0&&reset===null)reset=G.frame;
       if(!base)poses.add(CARNEY_VIS.poseKey(p));
       for(const o of G.hk)if(o.by===p&&!seen.has(o)){seen.add(o);
         const key=o.kind+(o.r<0?'/'+o.r:'');kinds[key]=(kinds[key]||0)+1;
         if(!base&&o.kind==='carbon'){
           const q=unpackSkillFx(packSkillFx(o));check(q.by===p&&q.kind===o.kind&&q.r===o.r,slot+' packet failed');
         }
       }
       if(slot!=='gale'){e.x=485;e.y=p.y;e.vx=e.vy=0;}
     }
     if(!base){
       check(poses.size>1,slot+' pose missing');
       check(Object.hasOwn(kinds,['carbon/-21','coin','carbon/-22','carbon','carbon/-23'][i]),slot+' authored real FX missing: '+JSON.stringify(kinds));
       if(slot==='ult')check(!!kinds['carbon/-24'],'no actual delayed Boom stage');
     }
     matrix.push({pv,lv,slot,cost,cd,peak,root,recession,amount:Math.round(amount*100)/100,reset,swap,hits});
   }
   for(const pv of [false,true])for(const e of [0,29,30,31]){
     const [p]=prep(pv,1,'vac');p.meter=e;p.buf.vac=5;
     for(let f=0;f<12;f++){step();if(!f)p.buf.vac=0;}
     const material=G.hk.some(o=>o.by===p&&o.kind==='carbon'&&o.r===-22);
     check(e<30?(!p.barrier&&p.meter===e&&p.cds.vac===0):(p.barrier===20&&p.meter===e-30&&p.cds.vac>0),pv+': invalid 30 threshold '+e);
     if(!base){
       check(material===(e>=30),pv+': unfunded or missing authored reserve '+e);
       if(e>=30){
         p.barrier=0;step();p.barrier=10;step();
         check(!G.hk.some(o=>o.r===-22&&o.by===p),'expired reserve art reappeared on external shield');
       }
     }
   }
   if(profile){
    CINE_PROFILE.carney=profile;
    for(const pv of [true,false])for(const slot of ['beam','ult']){
     const [p,e]=prep(pv,1,slot),f=G.frame,m=p.meter,h=e.hp;p.buf[slot]=5;step();const cue=pvpCinematicView();
     check(pv?cue?.slot===slot:!cue,slot+' time freeze in incorrect mode');
     if(cue){for(let i=0;i<19;i++)step();check(G.frame===f&&p.meter===m&&e.hp===h,slot+' actual clock or resources advanced');}
    }
   }
   return{matrix,fail};
 },base);
 assert.deepEqual(res.fail,[]);assert.deepEqual(err,[]);
 if(base){console.log(JSON.stringify(res.matrix));return;}
 if(process.env.CARNEY_BASE)assert.deepEqual(res.matrix,JSON.parse(fs.readFileSync(process.env.CARNEY_BASE,'utf8').trim().replace(/^\uFEFF/,'')),'combat changed from stable base');
 await p.waitForFunction(()=>Object.values(CARNEY_VIS.images).every(i=>i.complete&&i.naturalWidth));
 assert.deepEqual(await p.evaluate(()=>Object.entries(CARNEY_VIS.images).filter(([n,i])=>{
   const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);
   return [[0,0],[i.width-1,0],[0,i.height-1],[i.width-1,i.height-1]].some(([x,y])=>g.getImageData(x,y,1,1).data[3]>13);
 }).map(([n])=>n)),[],'transparent asset corners');
 const out=process.env.CARNEY_SHOTS;if(out)fs.mkdirSync(out,{recursive:true});
 for(const [id,slot,f] of [['swap','gale',8],['coin','root',15],['reserve','vac',13],['carbon-warning','beam',20],['carbon-active','beam',34],['recession','ult',51],['boom','ult',208],['cinema-f','beam',30],['cinema-u','ult',75]]){
  const diff=await p.evaluate((id,slot,f)=>{
   toTitle();startTraining('carney',id.startsWith('cinema'));G.training.collapsed=true;
   const p=G.players[0],e=G.training.target,y=(GT+GB)/2;Object.assign(p,{x:347,y,z:0,face:1,meter:slot==='ult'?ultCost(1,p):192});
   Object.assign(e,{x:499,y,z:0,inv:0});
   const pix=()=>[...ctx.getImageData(Math.round(52*RS),Math.round(146*RS),1,1).data];
   G.shake=0;render();const before=pix();
   p.buf[slot]=5;
   if(id==='boom'){
    let i=0;while(i++<350&&!G.hk.some(o=>o.by===p&&o.r===-24))step();
    if(!G.hk.some(o=>o.by===p&&o.r===-24))throw Error('actual Boom moment missing');
    for(let k=0;k<12;k++)step();
   }else for(let j=0;j<f;j++)step();
   G.shake=G.flash=0;render();
   return pix().reduce((n,v,i)=>n+Math.abs(v-before[i]),0);
  },id,slot,f);
  if(id.startsWith('cinema'))assert.ok(diff>50,id+' artwork failed to draw');
  if(out)await p.screenshot({path:path.join(out,id+'.png')});
 }
 console.log('PASS 15 original combat traces, exact 30 reserve threshold both modes, 6 alpha sprites, 9 Canvas states, PvP-only F/U');
 if(process.argv.includes('--online'))await net(b);
 assert.deepEqual(err,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
function tap(page,err){page.on('pageerror',e=>err.push(e.message));page.on('console',m=>{if(m.text().includes('Cinematic artwork skipped'))err.push(m.text());});}
async function net(browser){
 const host=await(await browser.createBrowserContext()).newPage(),guest=await(await browser.createBrowserContext()).newPage(),errors=[];
 for(const p of [host,guest]){tap(p,errors);await p.goto(url);await p.keyboard.press('Enter');}
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:15000});
 await guest.evaluate(()=>{MYLINE=['carney'];sendLine();});
 await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,850));await host.evaluate(()=>startRoom());
 for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='carney',{timeout:16000});
 await host.evaluate(()=>{const p=G.players[1];p.meter=29;p.anim=0;p.cds.vac=0;p.barrier=0;});
 await guest.evaluate(()=>{devRelease(DEV.solo,'vac');devPress(DEV.solo,'vac');});
 await host.waitForFunction(()=>G.texts.some(t=>t.str==='NEED 30 ENERGY'),{timeout:6000}).catch(async e=>{
   const s=await host.evaluate(()=>[G.players[1].meter,G.texts.map(t=>t.str)]);
   throw Error('live low-energy attempt was not observed: '+JSON.stringify(s),{cause:e});
 });
 assert.deepEqual(await host.evaluate(()=>{const p=G.players[1];return [p.meter,p.barrier,p.cds.vac,pst(p).casts[2],G.hk.some(o=>o.by===p&&o.r===-22)];}),[29,0,0,0,false]);
 for(const [slot,id,fx,cine] of [['gale','cnflight','carbon/-21'],['root','cncoin','coin'],['vac','cnreserve','carbon/-22'],['beam','cntax','carbon'],['ult',null,'carbon/-23',true]]){
   await host.waitForFunction(()=>G.frame>=(G.cineNext||0),{timeout:7500});
   await host.evaluate(slot=>{
     const [e,p]=G.players,y=(GT+GB)/2;
     Object.assign(e,{x:394,y,z:0,face:1,hp:666,maxHp:666,state:'idle',inv:0,pinUntil:0,rooted:0,vx:0,vy:0});
     Object.assign(p,{x:541,y,z:0,face:-1,meter:slot==='ult'?ultCost(1,p):slot==='vac'?30:192,anim:0,state:'idle',inv:0,vx:0,vy:0});
   },slot);
   await guest.evaluate(slot=>{devRelease(DEV.solo,slot);devPress(DEV.solo,slot);},slot);
   if(cine||slot==='beam'){
     for(const p of [host,guest])await p.waitForFunction(s=>pvpCinematicView()?.slot===s&&pvpCinematicView()?.player===1,{timeout:7000},slot);
     const f=await host.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter,pvpCinematicView().id]);
     await new Promise(r=>setTimeout(r,130));assert.deepEqual(await host.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter,pvpCinematicView()?.id]),f);
     assert.equal(await guest.evaluate(()=>pvpCinematicView()?.id),f[4]);
   }
   if(id)await guest.waitForFunction(id=>G.players[1].cast===id,{timeout:7500},id);
   await guest.waitForFunction(fx=>G.hk.some(o=>o.by?.cls==='carney'&&(o.kind===fx||o.kind+'/'+o.r===fx)),{timeout:9500},fx);
   if(slot==='vac'){
     await guest.waitForFunction(()=>G.players[1].meter===0&&G.players[1].barrier>=20,{timeout:7500});
   }else await guest.waitForFunction(()=>G.players[0].hp<666,{timeout:11000});
   if(slot==='ult')await guest.waitForFunction(()=>G.hk.some(o=>o.r===-24&&o.by?.cls==='carney'),{timeout:7000});
   await new Promise(r=>setTimeout(r,340));
 }
 assert.deepEqual(errors,[]);console.log('PASS real host/guest Q/E/R/F/U; funded reserve, same F/U cue and frozen clocks, genuine hits and delayed Boom');
}
