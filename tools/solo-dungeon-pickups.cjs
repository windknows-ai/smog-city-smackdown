const a=require('node:assert/strict'),path=require('node:path'),pp=require(process.env.SOLO_PUPPETEER);
const map=require('../dungeon-world/map.js').make(2),room=id=>map.rooms.find(r=>r.id===id),prop=(id,kind)=>room(id).props.find(o=>o.kind===kind);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try {
 const p=await b.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.setViewport({width:1152,height:720});
 await p.goto(process.argv[2]||'http://127.0.0.1:54390/?soloDungeon=1&seed=2');
 await p.waitForSelector('[data-dungeon-hero=wukong]:enabled');await p.click('[data-dungeon-hero=wukong]:enabled');
 const place=async(x,y)=>{await p.evaluate(({x,y})=>{const p=G.players[0];Object.assign(p,{x,y,z:0,vx:0,vy:0});DungeonWorld.bound(p,[x,y]);},{x,y});await sleep(150)};
 const snap=()=>p.evaluate(()=>DungeonWorld.snapshot());
 const shot=(name)=>p.screenshot({path:path.join(process.env.TEMP,name+'.png')});
 const box=prop('chest','chest');
 await place(box.x,box.y+65);a.equal((await snap()).pickupFeed.length,0);await p.evaluate(()=>{window._labels=[];const old=ctx.fillText.bind(ctx);ctx.fillText=(txt,x,y,...args)=>{if(x>760&&txt==='+20 CR'){_labels.push([ctx.globalAlpha,x,y]);}return old(txt,x,y,...args);};});
 await p.keyboard.press('x');
 await p.waitForFunction(()=>DungeonWorld.snapshot().chest[0].openF!=null);
 a.equal((await snap()).pickupFeed.length,0,'opening is not payment');
 await p.waitForFunction(()=>DungeonWorld.snapshot().credits===20);
 const chest=(await snap()).pickupFeed;
 const coin=chest.find(x=>x.kind==='coin');a.equal(coin.amount,20);a.equal(coin.count,4);
 await p.waitForFunction(()=>DungeonWorld.snapshot().pickupFeed.some(x=>x.kind==='energy'&&x.amount===28));
 await sleep(320);await shot('smog-pickup-chest');
 const stand=prop('shop','counter');await place(stand.x-95,stand.y+89);
 await p.keyboard.press('x');await sleep(170);
 a.ok((await snap()).pickupFeed.every(x=>x.kind!=='heal'),'blocked purchase created no heal');
 await p.evaluate(()=>{RUN.cr=280;G.players[0].hp=30;});
 await p.keyboard.press('x');await p.waitForFunction(()=>DungeonWorld.snapshot().pickupFeed.some(x=>x.kind==='heal'));
 const healed=(await snap());a.equal(healed.credits,250);a.ok(healed.pickupFeed.find(x=>x.kind==='heal').amount>50);
 await place(stand.x-187,stand.y+88);await p.keyboard.press('x');
 await p.waitForFunction(()=>DungeonWorld.snapshot().pickupFeed.some(x=>x.kind==='scroll'));
 a.equal((await snap()).pickupFeed.find(x=>x.kind==='scroll').amount,1);
 await sleep(350);await shot('smog-pickup-shop');
 await p.waitForFunction(()=>DungeonWorld.snapshot().pickupFeed.length===0,{timeout:13000});
 const samples=await p.evaluate(()=>window._labels);
 a.ok(samples.some(r=>r[0]>.98));a.ok(samples.some(r=>r[0]>0&&r[0]<.6));
 const end=room('elite');a.ok(end);await place(end.x+end.w/2,end.y+end.h/2);
 for(let i=0;i<15&&!((await snap()).cleared.includes('elite'));i++){
  await p.evaluate(()=>{let by=G.players[0];for(const e of G.enemies.slice())if(!e.dead){kill(e,1,{kb:8,by});poof(e);}});await sleep(340);
 }
 await p.waitForFunction(()=>DungeonWorld.snapshot().pickupFeed.some(x=>x.kind==='gear'&&x.amount===15),{timeout:12000});
 a.equal((await snap()).pickupFeed.find(x=>x.kind==='gear').tier,1);
 await shot('smog-pickup-elite');a.deepEqual(err,[]);
 console.log('PASS chest drop commits and merges 4/20; energy +28; blocked purchase emits nothing; heal/scroll receipt; slide/fade; elite armor +15 (enemy-clear fixture).');
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

