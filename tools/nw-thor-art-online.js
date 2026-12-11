'use strict';
const a=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 try{
 const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),errs=[];
 for(const p of [h,g]){p.on('pageerror',e=>errs.push(e.stack));await p.goto(process.env.THOR_ART_URL||'http://127.0.0.1:53193/?newKits=thor');await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.code&&NET.room,{timeout:16000});
 await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:16000});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['thor'];sendLine();});await new Promise(r=>setTimeout(r,850));await h.evaluate(()=>startRoom());
 const both=(f,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(f,{timeout:12000},...args)));
 await both(()=>G.pvp?.st==='fight'&&G.players[1].cls==='thor'&&ART.thor?.naturalWidth&&SPR.thor?.naturalWidth);
 for(const p of [h,g])await p.evaluate(()=>{
    globalThis.thorVisualSeen={};const paint=ctx.drawImage;
    ctx.drawImage=function(im,...args){
       const k=String(im.src||'').split('/').at(-1);
       if(/^thor(?:-away|-hammer|-thunder-guard|-thunder-release)?\.webp$/.test(k)){
         const r=G.hk?.filter(o=>o.by?.cls==='thor'&&!o.dead).map(o=>o.r)||[];
         for(const id of r){const list=thorVisualSeen[id]||=[];if(!list.includes(k))list.push(k);}
       }
       return paint.call(this,im,...args);
    };
 });
 const capture=async(name)=>{if(process.env.THOR_ART_OUTPUT)for(const [label,page] of [['host',h],['guest',g]])await page.screenshot({path:process.env.THOR_ART_OUTPUT+'/'+name+'-'+label+'.png'});};
 async function seed(x){
  await h.evaluate(x=>{
   const y=(GT+GB)/2,[e,p]=G.players,v={hp:400,maxHp:400,z:0,vx:0,vy:0,vz:0,inv:0,stun:0,pinUntil:0,brk:false,state:'idle',t:0,barrier:0};
   Object.assign(p,v,{x:300,y,face:1,meter:160,ultCool:0});Object.assign(e,v,{x,y,face:-1,el:pvpElementOf(p)});p.cds={gale:0,root:0,vac:0,beam:0};G.cineNext=0;
  },x);
  await both(()=>G.players.every(p=>p.hp===400));
  for(const p of [h,g])await p.evaluate(()=>{globalThis.seen={};});
 }
 for(const p of [h,g])await p.evaluate(()=>setInterval(()=>{
  const c=pvpCinematicView();if(c&&G.players[c.player]?.cls==='thor')seen[c.slot]=c.id;
 },10));
 const key=async(p,k)=>{await p.bringToFront();await p.keyboard.down(k);await new Promise(r=>setTimeout(r,65));await p.keyboard.up(k);};
 const result={};
 async function hp(k,n){
  await both(d=>Math.abs(400-G.players[0].hp-d)<.07,n);
  const scores=await Promise.all([h,g].map(p=>p.evaluate(()=>400-G.players[0].hp)));
  a(Math.abs(scores[0]-scores[1])<.07);result[k]=scores;
 }
 async function cue(k){const C=await both(k=>seen[k],k);a.equal(await C[0].jsonValue(),await C[1].jsonValue());}
 await seed(390);await key(g,'q');await hp('q',5.6);await both(()=>G.hk.some(o=>o.r===2&&o.by?.cls==='thor'&&o.t>=18)&&sprOf(G.players[1])?.src.endsWith('thor-away.webp'));
 await both(()=>thorVisualSeen[2]?.includes('thor-hammer.webp')&&thorVisualSeen[2]?.includes('thor-away.webp'));
 for(const page of [h,g]){
   const plantedAnchor=await page.evaluate(()=>{
     const o=G.hk.find(o=>o.kind==='nw-thor-hammer'&&o.r===2&&o.t>=18),raw=ctx.drawImage;if(!o)return null;
     const base=ctx.getTransform(),expected=base.transformPoint({x:o.x,y:o.y-20});let actual=null;
     ctx.drawImage=function(im,...args){
       if(im.src.endsWith('/thor-hammer.webp')){const t=ctx.getTransform();actual={x:t.e,y:t.f};}
       return raw.call(this,im,...args);
     };
     try{HKD[o.kind].draw(o);}finally{ctx.drawImage=raw;}
     return {expected:{x:expected.x,y:expected.y},actual};
   });
   a.ok(plantedAnchor?.actual&&Math.hypot(plantedAnchor.expected.x-plantedAnchor.actual.x,plantedAnchor.expected.y-plantedAnchor.actual.y)<.01);
 }

 await capture('thor-planted');
 await seed(435);await key(g,'e');await hp('e',5.6);await both(()=>G.players[1].x===435&&G.players[1].barrier===6);
 await seed(435);await key(g,'r');await hp('r',5.6);await both(()=>G.players[1].x===300&&G.players[1].barrier===12);
 await seed(380);await key(g,'f');await cue('beam');await hp('f',11.2);
 await both(()=>thorVisualSeen[3]?.includes('thor-hammer.webp')&&thorVisualSeen[3]?.includes('thor-away.webp'));
 await both(()=>sprOf(G.players[1])?.src.endsWith('/thor.webp'));
 await seed(346);await key(g,'i');
 await both(()=>G.hk.some(o=>o.r===7&&o.by?.cls==='thor'&&o.px===26));
 a.deepEqual(await Promise.all([h,g].map(p=>p.evaluate(()=>!!pvpCinematicView()))),[false,false]);
 await both(()=>thorVisualSeen[7]?.includes('thor-thunder-guard.webp'));await capture('thor-charge');
 await key(h,'j');
 await both(()=>G.hk.some(o=>o.r===7&&o.by?.cls==='thor'&&o.py>0));
 const charge=await h.evaluate(()=>G.hk.find(o=>o.r===7&&o.by?.cls==='thor').py);
 a.ok(charge>0&&charge<26);
 await both(()=>G.players[1].state==='idle');
 await key(g,'i');await cue('ult');const at=await h.evaluate(()=>G.players[0].x);
 await h.bringToFront();for(const k of ['ArrowRight','Space','l'])await h.keyboard.down(k);
 for(const page of [h,g])await page.evaluate(()=>{globalThis.thorTrace=[];setInterval(()=>{const e=G.players[0];thorTrace.push([pvpCinematicView()?.slot,G.frame,e.x,e.z,e.hp,G.hk.some(o=>o.r===8&&o.by?.cls==='thor')]);},15);});
 await hp('iPartial',23.8*charge/26);
 await both(()=>thorVisualSeen[8]?.includes('thor-thunder-release.webp'));await capture('thor-discharge');
 for(const page of [h,g]){
   const tr=await page.evaluate(()=>thorTrace);
   const during=tr.filter(r=>r[0]==='ult');
   const opening=tr.filter(r=>!r[0]&&r[4]===400&&r[5]);
   a.ok(during.length>=4&&opening.length>=2);
   a.ok([...during,...opening].every(r=>Math.abs(r[2]-at)<.55&&r[3]===0));
   console.log('Lock receipt',JSON.stringify({authoritativeX:at,renderedX:during[0][2],frozenSamples:during.length,releaseBeforeHit:opening.length}));
 }
 for(const k of ['ArrowRight','Space','l'])await h.keyboard.up(k);
 await both(()=>!pvpCinematicView()&&!G.hk.some(o=>o.kind==='nw-thor-hammer'&&[7,8].includes(o.r)));
 a.equal(await h.evaluate(()=>NW_THOR.reserve(G.players[1])),0);
 a.equal(await h.evaluate(()=>NW_THOR.freeze(G.players[0])),false);
 console.log('Thor reserve, discharge and target lock naturally clear');
 a.deepEqual(errs,[]);console.log('PASS independent linked Thor five real inputs and actual opponent light hit stored',JSON.stringify({charge,result}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
