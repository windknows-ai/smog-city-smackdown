const assert=require('node:assert/strict'),pp=require(process.env.SOLO_PUPPETEER);
(async()=>{const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.setViewport({width:1280,height:800});
 const base=process.argv[2]||'http://127.0.0.1:54389/';await p.goto(base+'?soloConnected=1');await p.click('[data-native-hero=wukong]');
 const st=()=>p.evaluate(()=>ConnectedSolo.snapshot()),wait=(fn)=>p.waitForFunction(fn,{timeout:6500});
 const travel=async(k,fn)=>{await p.keyboard.down(k);try{await wait(fn);}finally{await p.keyboard.up(k);}};
 assert.deepEqual(await p.evaluate(()=>runSk(G.players[0])),{gale:1,root:1,vac:1,beam:1});
 assert.equal((await st()).ult,false);
 await p.keyboard.press('Space');await new Promise(r=>setTimeout(r,170));assert.equal((await st()).z,0);
 await travel('ArrowRight',()=>ConnectedSolo.snapshot().room==='hall');const hall=await st();assert.ok(hall.x>=220&&hall.x<294);assert.equal(hall.y,318);
 await p.screenshot({path:process.env.TEMP+'/smog-connected-corridor.png'});
 await travel('ArrowRight',()=>ConnectedSolo.snapshot().phase==='yard');
 await p.keyboard.press('q');await wait(()=>G.players[0].cast==='wukong' || G.players[0].state==='cast' || Object.values(G.players[0].cds).some(v=>v>0));
 assert.equal(await p.evaluate(()=>G.players[0].cls),'wukong');
 assert.equal(await p.evaluate(()=>!!G.cine),false);
 await p.waitForFunction(()=>G.players[0].state==='idle' || G.players[0].state==='walk',{timeout:6500});
 await travel('ArrowRight',()=>ConnectedSolo.snapshot().x>514);await p.keyboard.down('ArrowRight');await new Promise(r=>setTimeout(r,300));await p.keyboard.up('ArrowRight');assert.ok((await st()).x<=554,'door physically blocks player');
 await p.evaluate(()=>{for(const e of G.enemies.slice())if(!e.dead)kill(e,1,{kb:8,by:G.players[0]});});
 await wait(()=>ConnectedSolo.snapshot().cleared);
 await travel('ArrowLeft',()=>ConnectedSolo.snapshot().x<443);
 await travel('ArrowUp',()=>ConnectedSolo.snapshot().shop);
 assert.equal((await st()).room,'market');await p.screenshot({path:process.env.TEMP+'/smog-connected-shop.png'});
 await p.click('[data-purchase=meter]');assert.equal((await st()).credits,8);await p.click('#nativeLeave');
 await travel('ArrowDown',()=>ConnectedSolo.snapshot().y>=315);
 await travel('ArrowRight',()=>ConnectedSolo.snapshot().phase==='boss');
 assert.equal((await st()).ult,true);assert.ok(await p.evaluate(()=>G.enemies.some(e=>e.type==='golem')));
 await p.screenshot({path:process.env.TEMP+'/smog-connected-boss.png'});
 await p.evaluate(()=>{for(const e of G.enemies.slice())if(!e.dead)kill(e,1,{kb:8,by:G.players[0]});});await wait(()=>ConnectedSolo.snapshot().done);
 const phone=await b.newPage();phone.on('pageerror',e=>errs.push(e.message));await phone.setViewport({width:844,height:390,deviceScaleFactor:1,isMobile:true,hasTouch:true,isLandscape:true});await phone.goto(base+'?soloConnected=1');await phone.tap('[data-native-hero=tesla]');await phone.waitForSelector('#conStick',{visible:true});assert.equal(await phone.$('[data-action=jump]'),null);const loc=await phone.$eval('#conStick',e=>{const r=e.getBoundingClientRect();return [Math.round(r.left+r.width/2),Math.round(r.top+r.height/2)]});const mobile=await phone.createCDPSession();await mobile.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:loc[0],y:loc[1]}]});await mobile.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:loc[0]+24,y:loc[1]}]});try{await phone.waitForFunction(()=>ConnectedSolo.snapshot().x>146,{timeout:3000});}finally{await mobile.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}await phone.tap('[data-action=gale]');await phone.waitForFunction(()=>Object.values(G.players[0].cds).some(v=>v>0),{timeout:3000});await phone.screenshot({path:process.env.TEMP+'/smog-connected-mobile.png'}); const p2=await b.newPage();p2.on('pageerror',e=>errs.push(e.message));await p2.goto(base);assert.equal(await p2.evaluate(()=>window.ConnectedSolo),undefined);
 await p2.evaluate(()=>startTraining('wukong'));await p2.keyboard.press('Space');await p2.waitForFunction(()=>G.players[0].z>0,{timeout:3500});
 assert.deepEqual(errs,[]);console.log('Connected map native Q and no jump, continuous corridor, locked exit, native clear and same actor/shop/Boss, normal-mode jumping unaffected.');
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});


