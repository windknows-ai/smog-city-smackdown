'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(), errors=[];p.on('pageerror',e=>errors.push(e.message));const touch=process.env.SOLO_TOUCH==="1";await p.setViewport(touch?{width:844,height:390,deviceScaleFactor:1,isMobile:true,hasTouch:true,isLandscape:true}:{width:1280,height:720});const url=process.argv[2]||'http://127.0.0.1:53243/';
 const wait=(source)=>p.waitForFunction(source,{timeout:6500});
 const clear=()=>p.evaluate(()=>{const u=G.players[0]; for(let f=0;f<10000&&G.state==='play';f++){u.hp=u.maxHp;if(f%63===0)for(const e of G.enemies.slice())if(!e.dead)kill(e,1,{kb:8,by:u});step();}return G.state;});
 await p.goto(url+'?soloRooms=1');await wait("typeof runNew==='function' && G");
 await p.evaluate(()=>{runNew('ranger');RUN.stage=1;RUN.seed=42;runEnter();});
 assert.equal(await clear(),'rclear');
 assert.equal(await p.evaluate(()=>districtDoors().length),5,'four physical choices and market exit');
 await p.screenshot({path:process.env.TEMP+(touch?'/smog-district-mobile.png':'/smog-district-hub.png')});
 const x0=await p.evaluate(()=>G.players[0].x);
 await p.keyboard.down('a');await wait('G.players[0].x < '+(x0-24));await p.keyboard.up('a');
 async function go(x,y){await wait("UIR_PREV.some(v=>v.on && v.y>190) && G.frame>5");const pt=await p.evaluate(({x,y})=>{const r=cv.getBoundingClientRect();return [r.left+x*r.width/W,r.top+y*r.height/H];},{x,y});if(touch)await p.touchscreen.tap(...pt);else await p.mouse.click(...pt);}
 await go(145,358);await wait("RUN.route==='room:repair'");
 await p.evaluate(()=>{G.players[0].hp=G.players[0].maxHp*.4;}); await go(480,382);await wait("RUN.route==='choose'&&RUN.districtVisited.includes('repair')");
 const heal=await p.evaluate(()=>[RUN.hp,runLoad().hp,districtDoors().length]);assert.ok(heal[0]>.73&&heal[0]<.77);assert.equal(heal[0],heal[1]);assert.equal(heal[2],4);
 await go(585,358);await wait("RUN.route==='room:cache'");await p.reload();await wait("typeof runEnter==='function'&&G");
 await p.evaluate(()=>{RUN=runLoad();runEnter();});await wait("RUN.route==='room:cache'");
 const cr=await p.evaluate(()=>RUN.cr);
 await go(480,382);await wait("RUN.stage===2&&G.state==='shop'");
 const result=await p.evaluate(()=>[RUN.cr,RUN.districtVisited,runLoad().cr]);assert.ok(result[0]>cr);assert.deepEqual(result[1],['repair','cache']);assert.equal(result[0],result[2]);
 await p.evaluate(()=>{runNew('ranger');RUN.stage=1;runEnter();});await clear();await go(365,358);await wait("RUN.route==='fight'&&G.state==='play'");assert.equal(await p.evaluate(()=>G.waves.length),1);await clear();await p.keyboard.press('1');await wait("RUN.route==='choose'&&RUN.districtVisited.includes('combat')");
 assert.equal(await p.evaluate(()=>RUN.sk.gale),2);await go(800,358);await wait("RUN.route==='room:shrine'");await go(480,382);await wait("RUN.stage===2&&G.state==='shop'");assert.equal(await p.evaluate(()=>RUN.perks.length),1);
 assert.deepEqual(errors,[]); console.log('PASS: four room paths, actual movement and pointer, loop cap, stable reload and no duplicate awards; Canvas clean.');
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
