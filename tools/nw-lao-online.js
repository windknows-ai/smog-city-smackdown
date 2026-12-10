'use strict';
const a=require('node:assert/strict'),pp=require('puppeteer-core'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 try{
 const pages=[],errs=[];
 for(let i=0;i<4;i++){
  const p=await(await b.createBrowserContext()).newPage();pages.push(p);p.on('pageerror',e=>errs.push(e.stack));
  await p.evaluateOnNewDocument(()=>{
   window.laoFrames={};const draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    const r=draw.call(this,im,...args),file=im?.src?.split('/').at(-1);
    if(this.canvas.id==='c'&&im?.naturalWidth>0&&this.globalAlpha>.03&&/^(laojun_[qerfi]|nw-lao-plaque)\.webp$/.test(file||'')&&!(file in laoFrames)){
     laoFrames[file]=null;queueMicrotask(()=>laoFrames[file]=this.canvas.toDataURL('image/jpeg',.86));
    }
    return r;
   };
  });
  await p.goto('http://127.0.0.1:53195/?newKits=lao');await p.keyboard.press('Enter');
 }
 const [h,enemy,ally,other]=pages;
 const w=(p,f,...args)=>p.waitForFunction(f,{timeout:16000,polling:40},...args);
 const all=(f,...args)=>Promise.all(pages.map(p=>w(p,f,...args)));
 await h.evaluate(()=>netHost());await w(h,()=>NET.code&&NET.room);
 const code=await h.evaluate(()=>NET.code),roster=['laojun','greta','mozart','bolt'];
 for(let j=1;j<pages.length;j++){
  const p=pages[j];await p.evaluate(c=>netJoin(c),code);await w(p,()=>NET.hostPeer);
  await p.evaluate(k=>{MYLINE=[k];sendLine();},roster[j]);await w(h,n=>G.players.length===n,j+1);
 }
 await h.evaluate(()=>{MYLINE=['laojun'];sendLine();Object.assign(RULES,{mode:2,fmt:1,time:170,haz:0,can:0,dmg:100,hp:100,en:0});syncPVP();});
 await w(h,r=>G.players.slice(1).every((p,i)=>p.pkRaw?.[0]===r[i+1]),roster);
 await h.evaluate(()=>startRoom());await all(()=>G.pvp?.teams&&G.pvp.st==='fight'&&G.players[0].cls==='laojun');
 async function seed(eX,allyX,root=false){
  await h.evaluate((eX,allyX,root)=>{
   const [p,e,a,b]=G.players,y=(GT+GB)/2,t={z:0,vx:0,vy:0,vz:0,inv:0,stun:0,t:0,pinUntil:0,hardStun:0,brk:false,barrier:0,state:'idle'};
   Object.assign(p,t,{x:300,y,meter:160,face:1,ultCool:0});p.cds={gale:0,root:0,vac:0,beam:0};
   Object.assign(e,t,{x:eX,y,face:-1,hp:500,maxHp:500});Object.assign(a,t,{x:allyX,y,hp:110,maxHp:200,pinUntil:root?G.frame+120:0});
   Object.assign(b,t,{x:780,y:y+50,hp:500,maxHp:500,face:-1});G.cineNext=0;
  },eX,allyX,root);
  await all(()=>G.players[1].hp===500&&G.players[2].hp===110);
 }
 async function press(p,k){await p.bringToFront();await p.keyboard.down(k);await new Promise(r=>setTimeout(r,59));await p.keyboard.up(k);}
 const out={};
 function eq(n){return p=>Math.abs(p-n)<.06;}
 async function report(name,want,heal,shield){
   await all((d,he,sh)=>Math.abs(500-G.players[1].hp-d)<.06&&Math.abs(G.players[2].hp-110-he)<.06&&G.players[2].barrier===sh,want,heal,shield);
   out[name]=await Promise.all(pages.map(p=>p.evaluate(()=>[500-G.players[1].hp,G.players[2].hp-110,G.players[2].barrier])));
 }
 await seed(426,365);await press(h,'q');await report('Q',6.5,4,0);
 await seed(350,363);await press(h,'e');await report('E',5.2,0,7);
 await seed(342,363,true);await press(h,'r');await report('R',2.6,0,0);
 a.equal(await h.evaluate(()=>G.players[2].pinUntil),0);
 await seed(700,690);
 await press(h,'q');await w(h,()=>G.players[0].state==='idle');
 await press(h,'e');await w(h,()=>G.players[0].state==='idle');
 await h.evaluate(()=>{G.players[1].x=416;G.players[2].x=411;});
 for(const p of pages)await p.evaluate(()=>{globalThis.seen=new Set();setInterval(()=>{const c=pvpCinematicView();if(c)seen.add(c.id);},10);});
 await press(h,'f');const cues=await all(()=>Array.from(seen)[0]);const ids=await Promise.all(cues.map(x=>x.jsonValue()));a(ids.every(k=>k===ids[0]));
 await report('F',11.7,4,3);
 await seed(713,534);
 await press(h,'q');await w(h,()=>G.players[0].state==='idle');
 await press(h,'e');await w(h,()=>G.players[0].state==='idle');
 await press(h,'i');
 await all(()=>G.hk.some(o=>o.r===7&&o.by?.cls==='laojun'));
 a.deepEqual(await Promise.all(pages.map(p=>p.evaluate(()=>!!pvpCinematicView()))),[false,false,false,false]);
 await ally.bringToFront();await ally.keyboard.down('ArrowLeft');
 await all(()=>G.hk.some(o=>o.by?.cls==='laojun'&&o.r===10&&o.tg?.uid===G.players[2].uid));
 await ally.keyboard.up('ArrowLeft');
 await report('I-picked',0,2.4,0);
 // A single ally cannot claim the same pill a second time; the independent field and buff expire.
 const healAfter=await Promise.all(pages.map(p=>p.evaluate(()=>G.players[2].hp)));
 const walks=async(key,cond)=>{await ally.bringToFront();await ally.keyboard.down(key);await all(cond);await ally.keyboard.up(key);};
 await walks('ArrowRight',()=>G.players[2].x>475);
 await walks('ArrowLeft',()=>G.players[2].x<422);
 a.deepEqual(await Promise.all(pages.map(p=>p.evaluate(()=>G.players[2].hp))),healAfter);
 await all(()=>!pvpCinematicView()&&!G.hk.some(o=>o.kind.startsWith('nw-lao-')&&o.by?.cls==='laojun'));
 a.equal(await h.evaluate(()=>NW_LAO.readyF(G.players[0])),false);
 const req=['laojun_q.webp','laojun_e.webp','laojun_r.webp','laojun_f.webp','laojun_i.webp','nw-lao-plaque.webp'];
 await all(files=>files.every(f=>!!laoFrames[f]),req);
 const outDir=process.env.NW_LINKED_SHOTS;
 if(outDir)for(const [i,p] of pages.entries()){
  const cap=await p.evaluate(()=>laoFrames);
  for(const f of req)fs.writeFileSync(path.join(outDir,`peer-${i}-${f.replace('.webp','.jpg')}`),Buffer.from(cap[f].split(',')[1],'base64'));
 }
 console.log('Lao cleanup: return to same furnace cannot pick a second pill, field and buff expire, no stale F dose');
 a.deepEqual(errs,[]);
 console.log('PASS four real clients Q/E/R/F/I current rules, ally walking pickup, one F cue across peers and no hostile I hold:',JSON.stringify(out));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
