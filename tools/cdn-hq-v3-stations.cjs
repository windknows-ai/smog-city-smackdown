'use strict';
const pp=require('puppeteer-core'),a=require('node:assert/strict');
const [u]=process.argv.slice(2);a.match(u,/^http:\/\/127\.0\.0\.1:\d+\/$/);
const stateMap={solo:'select',pvp:'joincode',training:'select',heroes:'select',vault:'vault',settings:'settings'};
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try{
  const p=await b.newPage(),errors=[],failed=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&/\/(?:lobby|dungeon-world)\//.test(new URL(r.url()).pathname))failed.push(r.url());});
  await p.setViewport({width:1280,height:800});
  await p.evaluateOnNewDocument(()=>{
   if(history.state?.hqFixture)sessionStorage.setItem('ssm_hq_v3_position',JSON.stringify(history.state.hqFixture));
   window.paintedHQ=new Set();const d=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(im,...rest){if(im?.src?.includes('/lobby/art/v3/'))paintedHQ.add(im.src.split('/').at(-1));return d.call(this,im,...rest);};
  });
  const enter=async(uri,point)=>{
   await p.goto(uri,{waitUntil:'domcontentloaded'});
   if(point){
    await p.evaluate(x=>sessionStorage.setItem('ssm_hq_v3_position',JSON.stringify(x)),point);
    await p.reload({waitUntil:'domcontentloaded'});
   }
   await p.waitForFunction(()=>typeof G!=='undefined'&&['splash','title'].includes(G.state));
   if(await p.evaluate(()=>G.state==='splash'))await p.keyboard.press('Enter');
   await p.waitForSelector('#interactive-hero-lobby:not([hidden])',{visible:true});
  };
  await enter(u);
  await p.waitForFunction(()=>InteractiveHeroLobby.snapshot().v3&&['base.webp','concept.webp','foreground.webp'].every(n=>paintedHQ.has(n)));
  const details=await p.evaluate(()=>{
   const h=HqV3,{x,y}=h.spawn,others=Object.entries(h.stations),available={};const obs=others.map(([,v])=>v).concat(h.command,h.solids);
   const can=(x,y)=>DungeonMap.canStand(h.floor,x,y,15,h.walls,obs);
   // 5-unit flood from real spawn; exact matching hq collision radius, with no wall-crossing turn.
   const quant=v=>Math.round(v/5)*5,queue=[[quant(x),quant(y)]],visit=new Set([queue[0].join(',')]);
   for(let k=0;k<queue.length;k++){
    const [cx,cy]=queue[k];
    const nearby=others.map(([id,o])=>[id,Math.hypot(o.x-cx,o.y-cy)]).sort((a,b)=>a[1]-b[1])[0];
    if(nearby[1]<=118&&!available[nearby[0]])available[nearby[0]]={x:cx,y:cy};
    for(const [dx,dy] of [[0,5],[5,0],[0,-5],[-5,0]]){const ax=cx+dx,ay=cy+dy,key=ax+','+ay;
      if(!visit.has(key)&&can(ax,ay)){visit.add(key);queue.push([ax,ay]);}
    }
   }
   return {available,walkable:visit.size,roster:CLASS_ORDER.length};
  });
  a.equal(details.roster,51);a.equal(Object.keys(details.available).length,8);
  const initial=await p.evaluate(()=>InteractiveHeroLobby.snapshot());
  await p.keyboard.down('KeyW');await p.waitForFunction(y=>InteractiveHeroLobby.snapshot().y<y-28,{},initial.y);await p.keyboard.up('KeyW');
  const proof={};
  for(const [station,point] of Object.entries(details.available)){
   await enter(u,point);
   await p.waitForFunction(id=>InteractiveHeroLobby.snapshot().near===id&&InteractiveHeroLobby.snapshot().legal,{},station);
   await p.keyboard.press('KeyX');
   if(['solo','pvp','vault','archive','relics'].includes(station)){
    await p.waitForSelector('#lobby-actions:not([hidden])',{visible:true});
    a.equal(await p.$eval('#lobby-actions',n=>n.dataset.kind),station);
    if(station==='pvp'){await p.waitForSelector('[data-lobby-host]');a.ok(await p.$('[data-lobby-team]'));await p.locator('#lobby-actions [data-lobby-join]').click();}
    if(station==='solo'){a.ok(await p.$('[data-lobby-cohost]'));await p.locator('[data-lobby-solo]').click();}
    if(station==='vault')await p.locator('[data-lobby-vault]').click();
   }
   if(stateMap[station])await p.waitForFunction(s=>G.state===s,{},stateMap[station]);
   if(station==='solo'||station==='training'){
    a.equal(await p.evaluate(()=>G.selMode),station==='solo'?'solo':'training');await p.keyboard.press('Enter');
    await p.waitForFunction(tr=>G.state==='play'&&(tr?!!G.training:RUNON),{},station==='training');
   }
   proof[station]={viaX:true,legal:point,dest:await p.evaluate(()=>G.state)};
  }
  await enter(u+'?hqArt=old');a.equal(await p.evaluate(()=>InteractiveHeroLobby.snapshot().v3),false);
  await enter(u+'?hqArchitecture=0');a.equal(await p.evaluate(()=>InteractiveHeroLobby.snapshot().architecture),false);
  await p.locator('#lobby-shortcut-toggle').click();await p.locator('[data-lobby-route=legacy]').click();
  await p.waitForFunction(()=>new URLSearchParams(location.search).get('interactiveLobby')==='0'&&typeof CLASS_ORDER!=='undefined'&&typeof InteractiveHeroLobby==='undefined');
  a.deepEqual(errors,[]);a.deepEqual(failed,[]);
  console.log(JSON.stringify({details,proof,hqArtOld:true,hqArchitecture0:true,nativeMenuOptOut:true,verticalWalk:true,errors,failed}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
