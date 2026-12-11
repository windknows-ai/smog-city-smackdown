'use strict';
const pp=require('puppeteer-core');
const base=process.argv[2]||'http://127.0.0.1:8775/';
const expose='window.CampaignAudit=()=>({S,resetFloor,shopStand,takeShop,shopPopup,rollShop,chestLoot,interactables});\n';
(async()=>{
 const browser=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const page=await browser.newPage(),errors=[];
  await page.setViewport({width:1280,height:720});
  await page.setRequestInterception(true);
  page.on('request',async r=>{const u=new URL(r.url());
    if(u.pathname.endsWith('/dungeon-world/runtime.js')){const js=await fetch(u).then(s=>s.text());const key="document.addEventListener('DOMContentLoaded',boot,{once:true});";return r.respond({status:200,contentType:'application/javascript',body:js.replace(key,expose+key)});}
    return r.continue();});
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&seed=51');
  await page.waitForFunction(()=>window.CampaignAudit&&document.querySelector('[data-dungeon-hero]:enabled'));
  await page.click('[data-dungeon-hero=wukong]');await new Promise(r=>setTimeout(r,1500));
  const res=await page.evaluate(async()=>{
   const A=CampaignAudit(),{S}=A,p=G.players[0],stock=[];
   for(let f=1;f<=15;f++){S.floor=f;A.resetFloor(S.seed,false);const r=S.map.rooms.find(r=>r.type==='shop');stock.push(f+': '+A.shopStand(r,p).map(o=>o.it.k+(o.it.g?'/'+o.it.g:'')+' '+o.it.price).join(', '));}
   // buy every kind on floor 3
   S.floor=3;A.resetFloor(S.seed,false);RUN.cr=5000;
   const buys=[];
   for(const kind of ['maxhp','revive','gear','energy','scroll']){
     for(let f=1;f<=15;f++){S.floor=f;A.resetFloor(S.seed,false);const r=S.map.rooms.find(r=>r.type==='shop');const e=A.shopStand(r,p).find(o=>o.it.k===kind);if(!e)continue;
       p.meter=0;p.hp=p.maxHp*.5;const b={hp:p.maxHp,rev:RUN.revive|0,cr:RUN.cr};const pop=A.shopPopup(e.it,p);A.takeShop(e.i,p);
       buys.push({kind,floor:f,name:pop.name,sold:e.it.sold,paid:b.cr-RUN.cr,maxHp:[b.hp,p.maxHp],rev:[b.rev,RUN.revive|0]});break;}
   }
   // chest loot stats
   const kinds={};const sk0=JSON.stringify(runSk(p));
   for(let i=0;i<300;i++){Object.assign(runSk(p),JSON.parse(sk0));S.drops.length=0;S.pickups=[];p.hp=p.maxHp*.3;A.chestLoot({x:0,y:0,room:'chest'});const coins=S.drops.filter(d=>d.kind==='coin').reduce((a,d)=>a+d.v,0);
     const k=S.drops.some(d=>d.kind==='gear')?'gear':S.drops.some(d=>d.kind==='energy')?'energy':(S.pickups[0]?.kind||'?');kinds[k]=(kinds[k]||0)+1;kinds.cmin=Math.min(kinds.cmin??99,coins);kinds.cmax=Math.max(kinds.cmax??0,coins);}
   Object.assign(runSk(p),JSON.parse(sk0));
   // revive token use
   RUN.revive=1;p.hp=0;G.overT=1;await new Promise(r=>setTimeout(r,300));const revived={hp:Math.round(p.hp),state:G.state,left:RUN.revive};
   // shop screenshot setup
   S.floor=8;A.resetFloor(S.seed,false);const r=S.map.rooms.find(r=>r.type==='shop');p.hp=p.maxHp;RUN.cr=900;for(const k of SLOTS)runSk(p)[k]=1;S.shopItems=null;
   const st=A.shopStand(r,p),sc=st.filter(o=>o.it.k==='scroll');let chain=null;if(sc.length===2&&sc[0].it.slot===sc[1].it.slot){const sl=sc[0].it.slot;A.takeShop(sc[1].i,p);const a=runSk(p)[sl];A.takeShop(sc[0].i,p);const b=runSk(p)[sl];A.takeShop(sc[1].i,p);chain={afterSecondFirst:a,afterFirst:b,afterSecond:runSk(p)[sl]};sc.forEach(o=>o.it.sold=false);runSk(p)[sl]=1;RUN.cr=900;}window.__chain=chain;
   const c=S.props.find(o=>o.room===r.id&&o.kind==='counter');p.x=c.x;p.y=c.y+120;p.vx=p.vy=0;S.legal=new WeakMap();S.current=r.id;window.__dbg=[r.x,r.y,r.w,r.h,c.x,c.y];
   return {chain:window.__chain,kinds,revived,maxHp:p.maxHp,cap:classOf(p).hp*2.2,base:classOf(p).hp};
  });
  await new Promise(r=>setTimeout(r,1200));
  await page.screenshot({path:'D:/Documents/smog-claude-tools/shots/shop.png'});
  console.log(JSON.stringify(res,null,1));console.log('errors',JSON.stringify(errors));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
