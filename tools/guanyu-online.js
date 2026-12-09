const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{
const browser=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
try{
const err=[];
async function open(){const p=await(await browser.createBrowserContext()).newPage();p.on('pageerror',e=>err.push(e.message));await p.goto(process.argv[2]||'http://127.0.0.1:52071/index.html');return p;}
const [h,g]=await Promise.all([open(),open()]);
const both=(f,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(f,{timeout:10000},...args)));
await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:15000});
await g.evaluate(()=>{MYLINE=['guanyu'];sendLine();});
await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.time=180;RULES.haz=0;syncPVP();});
await new Promise(r=>setTimeout(r,800));await h.evaluate(()=>startRoom());
await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='guanyu');
await h.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:7000});
for(const p of [h,g])await p.evaluate(()=>{
 window.poses=new Set();window.movie={beam:0,ult:0};window.names=new Set();window.guardAbove=0;const draw=ctx.drawImage,text=ctx.fillText,player=drawPlayer;
 let actorDrawn=false;const bg=drawBackground;drawBackground=function(){actorDrawn=false;return bg();};
 drawPlayer=function(p,...a){const res=player(p,...a);if(p.cls==='guanyu')actorDrawn=true;return res;};
 ctx.fillText=function(str,...a){const c=pvpCinematicView(),p=c&&G.players[c.player];if(p?.cls==='guanyu'&&str===L(c.slot==='ult'?classOf(p).ult:classOf(p).sk[3][1])&&a[0]<80&&a[1]<155)window.names.add(c.id);return text.call(this,str,...a);};
 ctx.drawImage=function(im,...args){if(actorDrawn&&im.src?.endsWith('gy-props.webp')&&args[0]===args[2]&&!pvpCinematicView())window.guardAbove++;
 if(im.src?.endsWith('gy-acts.webp')||im.src?.endsWith('gy-riders.webp')){
   const slot=pvpCinematicView()?.slot;if(slot)window.movie[slot]++;else window.poses.add(Math.round(args[0]/args[2]));
 }return draw.call(this,im,...args);};
});
const specs=[['gale','gy-ring',20,1],['root','gy-moon',23,3],['vac','gy-ring',24,5],['beam','gy-lane',26,7],['ult','gy-ring',31,9]];
for(const [slot,kind,z,pose] of specs){
 await h.bringToFront();
 await h.waitForFunction(()=>G.frame>=(G.cineNext||0)&&G.players[1].state==='idle',{timeout:11000});
 await h.evaluate(slot=>{const [b,a]=G.players,y=(GT+GB)/2;
  Object.assign(a,{x:280,y,z:0,face:1,state:'idle',inv:0,meter:slot==='ult'?ultCost(1,a)+10:65,barrier:0,barrierT:0,hp:40});
  Object.assign(b,{x:421,y,z:0,face:-1,state:'idle',inv:0,hp:650,maxHp:650,barrier:0,barrierT:0});
 },slot);
 await g.waitForFunction(()=>G.players[0].hp===650&&G.players[1].hp===40&&G.players[1].x===280,{timeout:7000});
 await g.evaluate(slot=>{devRelease(DEV.solo,slot);devPress(DEV.solo,slot);},slot);
 if(['beam','ult'].includes(slot)){
   await both(s=>pvpCinematicView()?.slot===s&&pvpCinematicView().player===1&&window.movie[s]>0&&window.names.has(pvpCinematicView().id),slot);
   const frozen=p=>p.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,pvpCinematicView()?.id,pvpCinematicView()?.progress]);
   const hf=await frozen(h),gf=await frozen(g);
   await h.bringToFront();
   await h.waitForFunction((id,t)=>pvpCinematicView()?.id===id&&pvpCinematicView().progress>t+.035,{timeout:5000},hf[3],hf[4]);
   const h2=await frozen(h),g2=await frozen(g);
   assert.equal(hf[3],gf[3]);assert.deepEqual(hf.slice(0,4),h2.slice(0,4));assert.deepEqual(gf.slice(0,4),g2.slice(0,4));
   assert(h2[4]>hf[4]&&g2[4]>gf[4]);
 }
 await both((kind,z,pose)=>G.hk.some(o=>o.kind===kind&&o.z===z)&&window.poses.has(pose),kind,z,pose);
 if(slot==='root'){await both(()=>G.players[0].hp<650);await g.waitForFunction(()=>G.players[0].netStatus&STATUS_FX.root,{timeout:7000});}
 else if(slot==='vac')await both(()=>G.players[1].barrier===10&&G.players[0].hp===650);
 else await both(()=>G.players[0].hp<650);
 if(slot==='ult')await both(()=>G.players[1].barrier>0&&window.guardAbove>0&&!pvpCinematicView());
 console.log('PASS actual Guan Yu guest '+slot+'; both peers drew its authored release and observed its native effect'+(['beam','ult'].includes(slot)?' after the real synchronized hold':''));
}
assert.deepEqual(err,[]);
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});