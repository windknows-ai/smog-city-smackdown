const assert=require('node:assert/strict'), puppeteer=require('puppeteer-core');
(async()=>{const browser=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 for(const viewport of [{width:1280,height:720},{width:844,height:390}]){
 const page=await browser.newPage(), errors=[];await page.setViewport(viewport);page.on('pageerror',e=>errors.push(e.message));
 await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});await page.goto(process.argv[2]||'http://127.0.0.1:51862/index.html');
 await page.waitForFunction(()=>WIDE_PAINT.every(fxOk));
 const result=await page.evaluate(()=>{
  const y=(GT+GB)/2, set=(q,x)=>Object.assign(q,{x,y,z:0,vx:0,vy:0,inv:0,stun:0,rooted:0,hardStun:0,brk:false,hp:999,maxHp:999,state:'idle'});
  const scene=(id,pvp)=>{toTitle();startTraining(id,pvp);G.training.collapsed=true;const p=G.players[0],e=G.training.target;set(p,260);set(e,495);return [p,e];};
  const cast=(p)=>{const src=mkSrc(p,'ult');srcRun(src,()=>HULT[p.cls].tick(p,1,true));return src;};
  const advance=(e,n,fx)=>{for(let t=0;t<n;t++){e.inv=0;e.z=0;e.vx=0;e.stun=0;e.state='idle';G.frame++;hkTick();if(fx)fx(t);}};
  const wars=[];
  for(const mode of [false,true]){
   const [p,e]=scene('washington',mode),src=cast(p), open=999-e.hp;
   const soldiers=()=>G.hk.filter(o=>o.kind==='soldier'), wake=soldiers().map(o=>o.x);
   let swings=0,shots=0,aftercast=[];
   advance(e,340,t=>{if(t%60===59)aftercast.push(999-e.hp);swings+=G.hk.filter(o=>o.kind==='army-strike'&&o.a===0&&o.t===1).length;shots+=G.hk.filter(o=>o.kind==='army-strike'&&o.a===1&&o.t===1).length;});
   const delta=Math.max(...soldiers().map((o,i)=>Math.abs(o.x-wake[i])));
   const sync=soldiers().some(o=>unpackSkillFx(packSkillFx(o)).kind==='soldier');
   const used=src?.used?.get(e)||0;
   advance(e,180);
   wars.push({mode,open,aftercast,delta,sync,used,cap:src?.cap,spawn:soldiers().length,swings,shots});
  }
  const [p,e]=scene('washington',true);e.x=850;cast(p);advance(e,500);const out=999-e.hp;
  const [g,ge]=scene('gates',true);g.x=200;ge.x=570;HK.gtwindow.fn(g,1);const gs=cast(g);
  const rebootOpen=999-ge.hp, portals=G.hk.filter(o=>o.kind==='reboot').map(o=>o.x);
  advance(ge,115);const rebootHit=999-ge.hp;
  const [g2,ge2]=scene('gates',true);g2.x=200;ge2.x=300;cast(g2);ge2.x=820;advance(ge2,115);const rebootMiss=999-ge2.hp;
  const [v,ve]=scene('gates',false);ve.x=v.x+70;ve.shield=18;ve.ward=7;cast(v);advance(ve,53);
  const shieldBefore=[ve.shield,ve.ward];advance(ve,2);const shieldAfter=[ve.shield,ve.ward];
  const [s,se]=scene('washington',false);se.x=s.x+130;cast(s);HK.gwsword.fn(s,1);
  advance(se,15); const marked=s.gwOrder===se && G.hk.some(o=>o.kind==='army-order'&&o.tg===se);
  const trace=G.hk.filter(o=>o.kind==='soldier').map(o=>[o.id,o.b,o.x,o.y]);
  const real=()=>{G.shake=0;render();};
  advance(se,75,t=>{if(t%5===0)real();});
  const didRender=G.hk.some(o=>o.kind==='soldier'&&o.x>trace[0][2]+50);
  s.hp=0;advance(se,3);const despawn=!G.hk.some(o=>o.kind==='soldier');
  const [b,be]=scene('buffett',true);be.x=375;b.hp=650;cast(b);const marketOpen=999-be.hp;
  advance(be,55);const first=999-be.hp,healIn=b.hp;be.x=795;b.x=775;advance(be,65);const outside=999-be.hp,healOut=b.hp;
  be.x=375;advance(be,70);const back=999-be.hp;
  return {wars,out,portals,rebootOpen,rebootHit,rebootMiss,marketOpen,first,outside,back,shieldBefore,shieldAfter,marked,didRender,despawn,healIn,healOut};
 });
 console.log(JSON.stringify(result));
 for(const r of result.wars){assert.equal(r.open,0,'soldiers should deal damage, not a cast-wide blast');assert.ok(r.aftercast[0]>0 && r.aftercast[2]>r.aftercast[0],'army lands multiple hits after casting');assert.ok(r.delta>=35,'formation advances toward the enemy');assert.ok(r.sync&&r.spawn===0);assert.ok(r.swings>0 && r.shots>0,'both companies can attack');if(r.mode)assert.ok(r.used<=r.cap && r.used>0);}
 assert.equal(result.out,0,'do not chase opponents to the other end of the arena');
 assert.equal(result.rebootOpen,0);assert.equal(result.portals.length,2);assert.ok(result.rebootHit>0);assert.equal(result.rebootMiss,0);
 assert.ok(result.first>result.marketOpen);assert.equal(result.outside,result.first);assert.ok(result.back>result.outside);
 assert.deepEqual(result.shieldBefore,[18,7]);assert.deepEqual(result.shieldAfter,[0,0]);
 assert.ok(result.marked && result.didRender && result.despawn);assert.ok(result.healIn>650);assert.equal(result.healIn,result.healOut);
 assert.deepEqual(errors,[]);console.log('PASS',viewport.width,'army movement, PvP cap and leash, real Sword order and KO cleanup, Windows combo, market counterplay');await page.close();
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
