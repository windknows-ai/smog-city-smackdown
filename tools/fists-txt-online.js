'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core'),fs=require('node:fs');
const url=(process.argv[2]||'http://127.0.0.1:53167/')+'?debut=fists-txt';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 try{
 const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),errors=[];
 for(const p of [h,g]){p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:17000});
 await g.evaluate(()=>{MYLINE=['tyson'];sendLine();});
 await h.evaluate(()=>{MYLINE=['saitama'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,760));await h.evaluate(()=>startRoom());
 const both=(fn,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(fn,{timeout:9500},...args)));
 const press=(p,k)=>p.evaluate(k=>{devRelease(DEV.solo,k);devPress(DEV.solo,k);},k);
 const release=(p,k)=>p.evaluate(k=>devRelease(DEV.solo,k),k);
 await both(()=>G.pvp?.st==='fight'&&G.players[0]?.cls==='saitama'&&G.players[1]?.cls==='tyson');
 const shots=process.argv.includes('--shots');
 if(shots)fs.mkdirSync('shots/fists-linked',{recursive:true});
 for(const p of [h,g]){
    await p.setViewport({width:1024,height:576});
    await p.evaluate(()=>{
       window.poseTrace={};window.fxTrace={};const original=ctx.drawImage;
       ctx.drawImage=function(im,...args){
         const match=im?.src?.match(/\/spr\/saitama_([^\/]+)\.webp$/);
         if(match)poseTrace[match[1]]=(poseTrace[match[1]]||0)+1;
         const fx=im?.src?.match(/\/fx\/saitama-([^\/]+)\.webp$/);
         if(fx){
           if(args.length!==8)throw Error('Saitama ink requires an alpha bounds crop');
           if(Math.abs(args[2]/args[3]-args[6]/args[7])>.002)throw Error('Saitama ink aspect must remain native');
           fxTrace[fx[1]]=(fxTrace[fx[1]]||0)+1;
         }
         return original.call(this,im,...args);
       };
    });
 }
 const data=[];
 for(const [i,slot,d,loss] of [
  [1,'gale',48,8],[1,'root',54,10],[1,'vac',54,6],[1,'beam',54,16],[1,'ult',50,34],
  [0,'gale',48,10],[0,'root',54,8],[0,'vac',54,4],[0,'beam',148,18],[0,'ult',94,35],[0,'ult',222,35]
 ]){
  const a=i?g:h,e=i?h:g;
  await release(a,slot);await release(e,'light');
  await h.evaluate(({i,d})=>{
    const p=G.players[i],q=G.players[1-i],y=(GT+GB)/2;
    for(const k of [p,q]){
       Object.assign(k,{y,z:0,inv:0,hp:650,maxHp:650,barrier:0,vx:0,vy:0,vz:0,state:'idle',stun:0,hardStun:0,brk:false,cbD:0,meter:250,ultCool:0,cds:{},el:'steel',fistStance:null,txTag:null,saBasic:null});
       for(const s in k.buf)k.buf[s]=0;
    }
    Object.assign(p,{x:330,face:1});Object.assign(q,{x:330+d,face:-1});
    G.cineNext=0;G.hitstop=0;G.hk=[];G.proj=[];G.props=[];
  },{i,d});
  const poseKey=i?null:({gale:'q',root:'e',vac:'r',beam:'f',ult:d<116?'i_near':'i_long'})[slot];
  const fxKey=({q:'jab',e:'combo',r:'pivot',f:'air',i_near:'impact',i_long:'long'})[poseKey];
  if(poseKey)for(const page of [h,g])await page.evaluate((k,fx)=>{poseTrace[k]=0;fxTrace[fx]=0;fxTrace.plaque=0;},poseKey,fxKey);
  await press(a,slot);let marked=false;
  if(slot==='beam'){
    const m=await both(()=>pvpCinematicView()?.slot==='beam'&&pvpCinematicView().id);
    marked=await m[0].jsonValue();assert.equal(marked,await m[1].jsonValue());
  }
  if(slot==='ult'){
    await h.waitForFunction(i=>G.players[i].fistStance&&!pvpCinematicView(),{timeout:7000},i);
    if(i){
      await release(a,'ult');
      await h.waitForFunction(()=>G.players[1].state==='idle',{timeout:6000});
      await press(e,'light');
      await h.waitForFunction(()=>G.players[1].fistStance?.eligible,{timeout:3500});
      await release(e,'light');
      await h.waitForFunction(()=>G.players[1].state==='idle',{timeout:4000});
      await press(a,'ult');
    }
    if(!i&&d<116)await release(a,'ult');
    await both(i=>G.hk.some(o=>o.kind==='fists-txt'&&o.r===3&&o.by?.idx===i),i);
    marked=true;
  }
  let poses=null;
  if(poseKey){
    await both((k,f,title)=>(poseTrace[k]||0)>0&&(fxTrace[f]||0)>0&&(!title||fxTrace.plaque>0),poseKey,fxKey,slot==='beam'||slot==='ult');
    poses=await Promise.all([h,g].map(p=>p.evaluate(k=>poseTrace[k],poseKey)));
    if(shots)await Promise.all([h,g].map((p,n)=>p.screenshot({path:'shots/fists-linked/'+poseKey+'-'+(n?'guest':'host')+'.png'})));
  }
  await both((i,loss)=>G.players[1-i].hp<=650-loss+.05,i,loss);
  if(poseKey==='f'){
    await both(()=>G.hk.some(o=>o.r===8&&o.kind==='fists-txt'));
    if(shots)await Promise.all([h,g].map((p,n)=>p.screenshot({path:'shots/fists-linked/f-contact-'+(n?'guest':'host')+'.png'})));
  }
  await release(a,slot);
  await h.waitForFunction(i=>G.players[i].state==='idle'&&!G.hitstop&&!G.hk.some(o=>o.r===3&&o.kind==='fists-txt'&&o.t<9),{timeout:7000},i);
  const [hostHp,guestHp]=await Promise.all([h,g].map(p=>p.evaluate(i=>displayHp(G.players[1-i].hp),i)));
  assert.equal(hostHp,guestHp);assert(Math.abs(650-loss-hostHp)<.06);
  const r={hero:i?'tyson':'saitama',slot,damage:+(650-hostHp).toFixed(2),sharedCue:!!marked,poseKey,poses};
  data.push(r);console.log(JSON.stringify(r));
 }
 await press(h,'right');
 await both(()=>Object.keys(poseTrace).filter(k=>/^k[0-3]$/.test(k)).length>=4);
 await release(h,'right');
 for(const p of [h,g])await p.waitForFunction(()=>poseTrace.e_alt>0&&poseTrace.i_gather>0,{timeout:5000});
 const visual=await Promise.all([h,g].map(p=>p.evaluate(()=>({body:poseTrace,ink:fxTrace}))));
 assert.deepEqual(errors,[]);console.log('PASS 2 browsers / '+data.length+' distinct slot fixtures',JSON.stringify(visual));
 if(shots)fs.writeFileSync('docs/fists-linked-visual-evidence.json',JSON.stringify({cases:data,draws:visual},null,2)+String.fromCharCode(10));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
