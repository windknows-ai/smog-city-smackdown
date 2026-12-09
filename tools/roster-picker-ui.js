'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core'),fs=require('node:fs'),path=require('node:path');
const url=process.argv[2]||'http://127.0.0.1:53054/',out=process.argv[3];const q='#smog-roster', rail='.roster-window', cta='.roster-cta';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const errors=[];
  async function browser(v={width:1440,height:810},fresh=false){
   const page=await (fresh?await b.createBrowserContext():b).newPage();page.on('pageerror',e=>errors.push(e.message));
   await page.setViewport(v);await page.goto(url);await page.evaluate(()=>setLang('zh'));return page;
  }
  const state=p=>p.evaluate(()=>({mode:document.querySelector('#smog-roster').dataset.mode,hero:document.querySelector('#smog-roster').dataset.hero,state:G.state,top:document.querySelector('.roster-window').scrollTop,visible:!document.querySelector('#smog-roster').hidden}));
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  async function open(p,mode){await p.evaluate(mode=>openSelect(mode),mode);await p.waitForFunction(mode=>document.querySelector('#smog-roster')?.dataset.mode===mode&&!document.querySelector('#smog-roster').hidden,{timeout:9000},mode);}
  async function shot(p,name){if(out){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:path.join(out,name+'.jpg')});}}
  function geometry(){const w=document.querySelector('.roster-window'),rect=w.getBoundingClientRect(),cards=[...w.querySelectorAll('.roster-card:not([hidden])')];return {rect:rect.toJSON(),cols:new Set(cards.slice(0,3).map(c=>Math.round(c.getBoundingClientRect().x))).size,count:cards.length,width:w.clientWidth,inner:w.scrollWidth,full:cards.filter(c=>{const r=c.getBoundingClientRect();return r.top>=rect.top&&r.bottom<=rect.bottom}).length,selectionStroke:document.querySelector('.roster-card[aria-pressed=true] .roster-edge')?.getBoundingClientRect().width,hero:document.querySelector('.roster-hero-name').textContent,preview:document.querySelector('.roster-spotlight').getBoundingClientRect().toJSON(),footer:document.querySelector('.roster-bottom').getBoundingClientRect().toJSON()};}
  const p=await browser();await open(p,'training');
  const cardNames=await p.$$eval('.roster-card',els=>els.map(el=>({id:el.dataset.hero,label:el.querySelector('strong').textContent,art:new URL(el.querySelector('img').src).pathname})));
  const canon=await p.evaluate(()=>Object.fromEntries(CLASS_ORDER.map(id=>[id,L(CLASSES[id].name)])));
  assert.equal(cardNames.find(x=>x.id==='qin').label,'秦始皇');
  assert.equal(cardNames.find(x=>x.id==='jensen').label,'黄仁勋');
  assert.equal(new Set(cardNames.map(x=>x.label)).size,51);
  for(const {id,label,art} of cardNames){assert.equal(label,canon[id],id+' label');assert.ok(art.endsWith('/'+id+'.webp'),id+' portrait');}
  await p.evaluate(()=>setLang('en'));
  await p.waitForFunction(()=>document.querySelector('.roster-heading').textContent==='TRAINING ROSTER');
  const english=await p.$$eval('.roster-card strong',els=>els.map(el=>el.textContent));
  assert.equal(new Set(english).size,51);
  await p.evaluate(()=>setLang('zh'));
  await p.waitForFunction(()=>document.querySelector('.roster-rail-head [data-filter="all"]').textContent==='全部');
  const before=await p.evaluate(geometry);assert.equal(before.count,51);assert.equal(before.cols,3);assert.equal(before.width,before.inner);assert.ok(before.full>=15&&before.full<=18);assert.ok(before.selectionStroke>40);
  const layouts=tab=>tab.evaluate(()=>Object.fromEntries(['.roster-spotlight','.roster-portrait','.roster-rail','.roster-panel','.roster-skill-text'].map(k=>{const e=document.querySelector(k),r=e.getBoundingClientRect();return [k,{x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom,clip:e.clientHeight<e.scrollHeight}]})));
  const desktopLayout=await layouts(p);
  const left=desktopLayout['.roster-spotlight'],railBox=desktopLayout['.roster-rail'],info=desktopLayout['.roster-panel'];
  assert.ok(left.right<=info.x+.5&&info.right<=railBox.x+.5,'desktop order must be art, details, roster');
  assert.ok(info.h>=railBox.h-.5&&info.w>=320,'details need an independent tall, readable column');
  await p.$eval('.roster-card[data-hero="hawking"]',el=>el.scrollIntoView({block:'center'}));
  await p.click('.roster-card[data-hero="hawking"]');
  assert.equal(await p.$$eval('.roster-skillbar button',els=>els.length),6);
  await p.$eval('.roster-card[data-hero="wright"]',el=>el.scrollIntoView({block:'center'}));
  await p.click('.roster-card[data-hero="wright"]');
  await p.click('.roster-skillbar button:last-child');
  for(const [i,mode] of [false,true].entries()){
   await p.click('[data-preview] button:nth-child('+(i+1)+')');
   const expected=await p.evaluate(mode=>[L(CLASSES.wright.passive[0]),L(passiveModeText('wright',mode))],mode);
   assert.ok(expected[0]&&expected[1]);
   assert.equal(await p.$eval('.roster-skill-text b',el=>el.textContent),expected[0]);
   assert.ok((await p.$eval('.roster-skill-text',el=>el.textContent)).includes(expected[1]));
  }
  await p.click('[data-preview] button:first-child');
  await p.$eval('.roster-card[data-hero="hawking"]',el=>el.scrollIntoView({block:'center'}));
  await p.click('.roster-card[data-hero="hawking"]');
  await p.click('.roster-skillbar button:nth-child(2)');
  const hawking=await p.$eval('.roster-skill-text',el=>({title:el.querySelector('b').textContent,lines:el.innerText.split('\n'),clipped:el.clientHeight<el.scrollHeight,top:el.scrollTop}));
  assert.ok(hawking.title&&hawking.lines.length>=4&&!hawking.clipped&&hawking.top===0,'Hawking E must show its title and tiers without a cramped nested scroller');
  if(out){
   await p.waitForFunction(()=>document.querySelector('.roster-portrait').src.endsWith('/hawking.webp')&&[...document.querySelectorAll('.roster-card img')].filter(img=>{const r=img.getBoundingClientRect(),v=img.closest('.roster-window').getBoundingClientRect();return r.top>=v.top&&r.bottom<=v.bottom;}).every(im=>im.complete&&im.naturalWidth));
   await sleep(250);
  }
  await shot(p,'hawking-vertical-detail');
  await p.click('.roster-skillbar button:nth-child(2)');
  await p.$eval('.roster-card[data-hero="ranger"]',el=>el.scrollIntoView({block:'start'}));
  await p.click('.roster-card[data-hero="ranger"]');
  await p.$eval('.roster-window',el=>el.scrollTop=0);
  await p.mouse.move(before.rect.x+before.rect.width*.5,before.rect.y+60);await p.mouse.wheel({deltaY:570});await sleep(450);
  const wheel=await state(p);assert.ok(wheel.top>300);assert.equal(wheel.hero,'ranger');
  const after=await p.evaluate(geometry);assert.deepEqual(before.preview,after.preview);assert.deepEqual(before.footer,after.footer);
  // The five filters share one viewport; changing filters must not implicitly pick a fighter.
  assert.equal(await p.$$eval('.roster-rail-head button',els=>els.length),5);
  assert.equal(await p.$eval('.roster-rail-head button[data-filter="all"]',el=>el.textContent),'全部');
  assert.equal(await p.$eval('.roster-rail-head button[aria-pressed="true"]',el=>el.dataset.filter),'all');
  const grouped=await p.evaluate(()=>PICK_ROLES.map((_,i)=>PICK_ORDER.map(j=>CLASS_ORDER[j]).filter(id=>pickRole(id)===i)));
  const visibleCards=tab=>tab.$$eval('.roster-card:not([hidden])',els=>els.map(el=>el.dataset.hero));
  const changeFilter=(tab,key)=>tab.click('.roster-rail-head [data-filter="'+key+'"]');
  let testedGroupTop=0;
  for(let i=0;i<grouped.length;i++){
   await changeFilter(p,i);
   assert.deepEqual(await visibleCards(p),grouped[i]);
   assert.equal((await state(p)).hero,wheel.hero);
   assert.equal((await state(p)).top,0);
   assert.equal(await p.$eval('.roster-rail-head button[aria-pressed="true"]',el=>el.dataset.filter),String(i));
   const bounds=await p.evaluate(geometry);assert.equal(bounds.cols,3);assert.equal(bounds.width,bounds.inner);
   if(i===1){
    await p.mouse.move(bounds.rect.x+bounds.rect.width*.5,bounds.rect.y+60);await p.mouse.wheel({deltaY:120});await sleep(310);
    testedGroupTop=(await state(p)).top;assert.ok(testedGroupTop>0);
   }
  }
  await changeFilter(p,1);assert.equal((await state(p)).top,testedGroupTop);
  await p.keyboard.press('ArrowDown');await p.waitForFunction(id=>document.querySelector('#smog-roster').dataset.hero===id,{},grouped[1][0]);
  await p.click('[data-back]');await p.waitForFunction(()=>G.state==='title');await open(p,'training');
  assert.deepEqual(await visibleCards(p),grouped[1]);assert.equal((await state(p)).hero,grouped[1][0]);
  await changeFilter(p,'all');assert.equal((await visibleCards(p)).length,51);assert.equal((await state(p)).top,wheel.top);
  await p.evaluate(()=>{selectHero(CLASS_ORDER.indexOf('ranger'));});
  const touchable=after.rect;
  await p.mouse.move(touchable.x+touchable.width*.40,touchable.y+280);await p.mouse.down();await p.mouse.move(touchable.x+touchable.width*.4,touchable.y+108,{steps:12});await p.mouse.up();await sleep(400);
  const dragged=await state(p);assert.ok(dragged.top>wheel.top+65);assert.equal(dragged.hero,'ranger');
  // Explicitly exercise every card, including the last three.
  for(const id of await p.evaluate(()=>PICK_ORDER.map(i=>CLASS_ORDER[i]))){
   await p.$eval('[data-hero="'+id+'"].roster-card',el=>el.scrollIntoView({block:'nearest'}));
   await p.click('[data-hero="'+id+'"].roster-card');
   assert.equal((await state(p)).hero,id);
  }
  await p.click('[data-hero="wukong"].roster-card');await sleep(260);
  for(let i=1;i<=5;i++){await p.click('.roster-skillbar button:nth-child('+i+')');assert.ok(await p.$eval('.roster-skill-text b',el=>el.textContent.length>0));}
  await p.click('[data-preview] button:nth-child(2)');assert.equal(await p.$eval('[data-preview] button:nth-child(2)',b=>b.getAttribute('aria-pressed')),'true');
  const kept=await state(p);await shot(p,'desktop');
  await p.click('[data-back]');await p.waitForFunction(()=>G.state==='title');await open(p,'training');
  const reopened=await state(p);assert.equal(reopened.hero,'wukong');assert.ok(Math.abs(kept.top-reopened.top)<2);
  await p.click(cta);await p.waitForFunction(()=>G.state==='play'&&G.training?.versus===true&&G.players[0].cls==='wukong');
  await p.waitForSelector(q,{hidden:true});
  await p.evaluate(()=>toTitle());await open(p,'training');
  await p.click('[data-preview] button:first-child');const keyFrom=await state(p);
  await p.keyboard.press('ArrowDown');await p.waitForFunction(id=>document.querySelector('#smog-roster').dataset.hero!==id,{timeout:4000},keyFrom.hero);
  const keyTo=await state(p);const offset=await p.evaluate(({a,b})=>PICK_ORDER.indexOf(CLASS_ORDER.indexOf(b))-PICK_ORDER.indexOf(CLASS_ORDER.indexOf(a)),{a:keyFrom.hero,b:keyTo.hero});
  assert.equal(offset,3);
  await p.click(cta);await p.waitForFunction(id=>G.state==='play'&&G.training?.versus===false&&G.players[0].cls===id,{timeout:8000},keyTo.hero);
  await p.evaluate(()=>toTitle());await open(p,'solo');await p.click('[data-hero="musk"].roster-card');await p.click(cta);
  await p.waitForFunction(()=>G.state==='play'&&G.players[0].cls==='musk'&&!G.training);
  for(const mode of ['coop','pvp']){
   await p.evaluate(mode=>{toTitle();MODE=mode;PVP=mode==='pvp'?{teams:false}:null;newGame('classpick');},mode);
   await p.waitForSelector(q+':not([hidden])[data-mode="local"]');
   if(mode==='coop'){await p.click('[data-hero="mrbeast"].roster-card');assert.equal(await p.evaluate(()=>G.players[0].cls),'ronaldo');}
   await changeFilter(p,await p.evaluate(()=>pickRole('qin')));
   await p.evaluate(()=>{const player=G.players[0];player.buf.right=1;classPickInput();});
   assert.equal(await p.evaluate(()=>pickRole(G.players[0].cls)===pickRole('qin')),true);
   await p.click('[data-hero="qin"].roster-card');assert.equal(await p.evaluate(()=>G.players[0].cls),'qin');
   await p.click('[data-options] button:last-child');assert.equal(await p.evaluate(()=>G.players[0].locked),true);
   await p.click(cta);await p.waitForFunction(()=>G.state==='play'&&G.players[0].cls==='qin');
   assert.equal(await p.evaluate(()=>!!G.pvp),mode==='pvp');
  }
  await p.close();
  for(const [width,height,label] of [[390,844,'portrait'],[844,390,'landscape']]){
   const m=await browser({width,height,isMobile:true,hasTouch:true,deviceScaleFactor:1});await open(m,'training');
   const a=await m.evaluate(geometry),initialMobile=await state(m);assert.equal(a.cols,3);assert.ok(a.full>=12);assert.equal(a.width,a.inner);
   const c=await m.createCDPSession(),x=Math.round(a.rect.x+a.rect.width*.52),y=Math.round(a.rect.y+a.rect.height*.73);
   await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   for(let i=1;i<=10;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-i*15}]});await sleep(19);}
   await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(400);
   assert.ok((await state(m)).top>60);assert.equal((await state(m)).hero,initialMobile.hero);
   const boxes=await layouts(m), infoBox=boxes['.roster-panel'], artBox=boxes['.roster-spotlight'], railBox=boxes['.roster-rail'];
   assert.ok(artBox.right<=infoBox.x+.5,'mobile detail must not overlap art');
   if(label==='portrait')assert.ok(infoBox.bottom<=railBox.y+.5,'portrait phone stacks roster below hero and detail');
   else assert.ok(infoBox.right<=railBox.x+.5,'landscape order must be art, details, roster');
   const heroRole=await m.evaluate(()=>pickRole('wukong'));
   await m.tap('.roster-rail-head [data-filter="'+heroRole+'"]');
   assert.deepEqual(await visibleCards(m),grouped[heroRole]);
   const tap=await m.$eval('.roster-card[data-hero="wukong"]',el=>{el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};});
   await m.touchscreen.tap(tap.x,tap.y);assert.equal((await state(m)).hero,'wukong');
   await shot(m,label);await m.close();
  }
  if(process.env.PICKER_ONLINE){
   for(const mode of [0,1]){
    const host=await browser(undefined,true),guest=await browser(undefined,true);
    await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:18000});
    await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>NET.hostPeer,{timeout:19000});
    await host.evaluate(mode=>{RULES.mode=mode;RULES.run=0;RULES.fmt=1;syncPVP();LOBBY.sub='pick';},mode);
    await guest.evaluate(()=>LOBBY.sub='pick');
    for(const tab of [host,guest])await tab.waitForSelector(q+':not([hidden])[data-mode="lobby"]');
    await changeFilter(guest,await guest.evaluate(()=>pickRole('wukong')));
    await changeFilter(host,await host.evaluate(()=>pickRole('qin')));
    await guest.$eval('.roster-card[data-hero="wukong"]',el=>el.scrollIntoView({block:'center'}));await guest.click('.roster-card[data-hero="wukong"]');await guest.click(cta);
    await host.$eval('.roster-card[data-hero="qin"]',el=>el.scrollIntoView({block:'center'}));await host.click('.roster-card[data-hero="qin"]');await host.click(cta);
    await host.waitForFunction(()=>G.players.length===2&&G.players.every(p=>p.line?.length===1),{timeout:14000});
    await host.keyboard.press('Enter');await host.waitForFunction(()=>G.state==='play'&&G.players[0].cls==='qin'&&G.players[1].cls==='wukong',{timeout:13000});
    await guest.waitForFunction(()=>G.state==='play'&&G.players[0].cls==='qin'&&G.players[1].cls==='wukong',{timeout:15000});
    assert.equal(await host.evaluate(()=>!!G.pvp),!!mode);await host.close();await guest.close();
   }
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({desktop:before.full,cards:before.count,filters:grouped.map(g=>g.length),wheel:wheel.top,mouseDrag:dragged.top,retained:reopened.top,portrait:true,landscape:true,solo:true,trainingPvp:true,localCoopPvp:true,online:!!process.env.PICKER_ONLINE}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
