'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core'),fs=require('node:fs'),path=require('node:path');
const out=process.env.NW_LINKED_SHOTS, mode=process.env.NW_NEW18_ART_QUERY==='1';
assert.ok(out);
const url='http://127.0.0.1:53967/?newKits=private-eighteen-release';
const roster=['arnold','gilgamesh','haaland','hamilton','homelander','kobe','laojun','leechongwei','lightyagami','lindan','luffy','neymar','rock','saitama','thor','tyson','verstappen','zhugeliang'];
const wait=(p,f,...a)=>p.waitForFunction(f,{timeout:14000,polling:30},...a);
const shot=(p,f)=>p.$('#c').then(x=>x.screenshot({path:path.join(out,f+'.png')}));
(async()=>{const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,
args:['--disable-features=WebRtcHideLocalIpsWithMdns','--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
try{
 const errors=[],failures=[],invalid=[],pages=[];
 for(let i=0;i<2;i++){
  const p=await (await b.createBrowserContext()).newPage();pages.push(p);
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{const u=new URL(r.url());if(r.status()>=400&&!u.pathname.endsWith('/favicon.ico'))failures.push(u.pathname);});
  p.on('request',r=>{const u=new URL(r.url());if(u.pathname.includes('art-review')||/nw-(?:captain|ironman|strange|harry|dumbledore)\.js/.test(u.pathname))invalid.push(u.pathname);});
  await p.setViewport({width:1152,height:648});
  await p.evaluateOnNewDocument(()=>{
   window.reviewAssets=Object.create(null);window.reviewPng=Object.create(null);window.bodyAsset=Object.create(null);
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    const rv=draw.call(this,im,...args);
    if(this.canvas.id!=='c'||!im?.naturalWidth||!im?.src)return rv;
    const url=new URL(im.src), name=url.pathname.split('/').pop();
    if(!/\/(?:spr|fx)\//.test(url.pathname))return rv;
    const ids=typeof G!=='undefined'?G.players.map(x=>x.cls):[];
    if(url.pathname.includes('/spr/'))for(const id of ids){
      if(name===id+'.webp'||name.startsWith(id+'-')||name.startsWith(id+'_')){
        bodyAsset[id]||={name,width:im.naturalWidth,height:im.naturalHeight};
      }
    }
    if(name==='thor-q-throw-review.webp'||name==='thor-er-support-review.webp'||/^tyson-q-.+review\.webp$/.test(name)){
      const p=G.players.find(x=>name.startsWith(x.cls+'-'));
      if(!p)return rv;
      if(!reviewAssets[name]){
        reviewAssets[name]={w:im.naturalWidth,h:im.naturalHeight,t:p.t,cast:p.cast,state:p.state,face:p.face,frame:G.frame,args:args.slice(0,4)};
        queueMicrotask(()=>{reviewPng[name]=this.canvas.toDataURL('image/png').split(',')[1];});
      }
    }
    return rv;
   };
  });
  await p.goto(url,{waitUntil:'domcontentloaded'});await p.keyboard.press('Enter');await wait(p,()=>G.state==='title');
  assert.equal(await p.evaluate(()=>CLASS_ORDER.length),69);
 }
 const [h,g]=pages; const both=(f,...a)=>Promise.all(pages.map(p=>wait(p,f,...a)));const portrait=[];
 if(mode){
  for(const id of roster){
   await h.evaluate(()=>{toTitle();openSelect('heroes');});
   await wait(h,()=>document.querySelector('#smog-roster:not([hidden])[data-mode=heroes]'));
   await h.evaluate(id=>{SEL.i=CLASS_ORDER.indexOf(id);},id);
   const item=await wait(h,id=>{const p=document.querySelector('.roster-portrait');
      return p&&p.naturalWidth&&p.src.endsWith('/art/'+id+'.webp')&&!document.getElementById('smog-roster').hidden&&{width:p.naturalWidth,height:p.naturalHeight};},id).then(x=>x.jsonValue());
   if(id==='thor'||id==='tyson')await h.screenshot({path:path.join(out,id+'-portrait.png')});
   await h.evaluate(id=>{delete bodyAsset[id];startTraining(id,false);},id);
   const body=await wait(h,id=>bodyAsset[id],id).then(x=>x.jsonValue());
   portrait.push({id,portrait:item,body});console.log('FIRST_DRAW',id,body.name);
  }
 }
 await h.evaluate(()=>{toTitle();netHost();});await wait(h,()=>NET.room&&NET.code);
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await wait(g,()=>NET.hostPeer);
 await g.evaluate(()=>{MYLINE=['tyson'];sendLine();});await wait(h,()=>G.players[1]?.pkRaw?.[0]==='tyson');
 await h.evaluate(()=>{MYLINE=['thor'];sendLine();Object.assign(RULES,{mode:1,fmt:1,time:170,haz:0,dmg:100,hp:100,can:0});syncPVP();startRoom();});
 await both(()=>G.pvp?.st==='fight'&&G.players[0]?.cls==='thor'&&G.players[1]?.cls==='tyson');
 for(const p of pages)await p.evaluate(()=>{SET.shake=false;for(const k of Object.keys(reviewAssets))delete reviewAssets[k];for(const k of Object.keys(reviewPng))delete reviewPng[k];});
 await wait(h,()=>G.players.every(p=>p.state==='idle'));
 if(mode)await shot(h,'linked-thor-tyson-first-body');
 const placed=async()=>{await h.evaluate(()=>{
   const y=(GT+GB)/2,[a,e]=G.players,common={y,z:0,vx:0,vy:0,vz:0,ivx:0,ivy:0,inv:0,barrier:0,guard:0,hp:550,maxHp:550,state:'idle',t:0,stun:0,hardStun:0,pinUntil:0,ncombo:0,cbD:0,brk:false,meter:170,ultCool:0};
   G.hk=[];G.proj=[];G.props=[];G.truck=null;G.hitstop=0;G.cineNext=0;
   Object.assign(a,common,{x:480,face:1,cds:{gale:0,root:0,vac:0,beam:0}});Object.assign(e,common,{x:549,face:-1,cds:{gale:0,root:0,vac:0,beam:0}});
 });await both(()=>G.players[0].hp===550&&G.players[1].hp===550&&G.players[1].x===549);};
 const pvp=[];
 await placed();await h.bringToFront();await h.keyboard.press('KeyQ',{delay:45});
 await both(()=>G.players[1].hp<550);
 pvp.push({skill:'thor-q',hp:await Promise.all(pages.map(p=>p.evaluate(()=>G.players[1].hp))),casts:await h.evaluate(()=>pst(G.players[0]).casts[0])});
 if(mode)await both(()=>!!reviewAssets['thor-q-throw-review.webp']&&!!reviewPng['thor-q-throw-review.webp']);
 await h.waitForFunction(()=>G.players[0].state==='idle',{timeout:10000});
 await placed();await h.bringToFront();await h.keyboard.press('KeyE',{delay:45});
 if(mode)await both(()=>!!reviewAssets['thor-er-support-review.webp']&&!!reviewPng['thor-er-support-review.webp']);
 await wait(h,()=>pst(G.players[0]).casts[1]===1&&G.players[0].state==='idle');
 await placed();await g.bringToFront();await g.keyboard.press('KeyQ',{delay:45});
 await both(()=>G.players[0].hp<550);
 pvp.push({skill:'tyson-q',hp:await Promise.all(pages.map(p=>p.evaluate(()=>G.players[0].hp))),casts:await h.evaluate(()=>pst(G.players[1]).casts[0])});
 if(mode)await both(()=>!!reviewAssets['tyson-q-hook-review.webp']&&!!reviewPng['tyson-q-hook-review.webp']);
 pvp.forEach(x=>{assert.equal(x.hp[0],x.hp[1]);assert.equal(x.casts,1);});
 const frames=[];
 for(const [i,p] of pages.entries()){
  const {reviewAssets,reviewPng}=await p.evaluate(()=>({reviewAssets,reviewPng}));
  if(mode){assert.ok(['thor-q-throw-review.webp','thor-er-support-review.webp','tyson-q-hook-review.webp'].every(f=>reviewPng[f]));}
  else assert.deepEqual(Object.keys(reviewAssets),[]);
  for(const [name,value] of Object.entries(reviewPng))fs.writeFileSync(path.join(out,'peer'+i+'-'+name.replace(/\.webp$/,'.png')),Buffer.from(value,'base64'));
  frames.push(reviewAssets);
 }
 assert.deepEqual(errors,[]);assert.deepEqual([...new Set(failures)],[]);assert.deepEqual(invalid,[]);
 const proof={mode,roster:69,firstDraws:portrait,linked:pvp,frames,errors,failures,invalid};
 fs.writeFileSync(path.join(out,'first-draw-proof.json'),JSON.stringify(proof,null,2));
 console.log(JSON.stringify({mode,roster:69,paintedPortraitBody:portrait.length,linked:pvp,frames:frames.map(x=>Object.keys(x))}));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
