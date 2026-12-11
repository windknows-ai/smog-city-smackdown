'use strict';
// E key in the dungeon: next to the chest / a shop item it interacts and does NOT cast the E skill;
// away from anything interactable it casts the E skill. Usage: node tools/dungeon-e-interact.cjs [http://127.0.0.1:8775/]
const pp=require('puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const base=process.argv[2]||'http://127.0.0.1:8775/';
const expose='window.CampaignAudit=()=>({S,shopStand,interactables});\n';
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
  await page.goto(base+'?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&seed=51&dungeonHero=wukong');
  await page.waitForFunction(()=>window.CampaignAudit&&typeof G!=='undefined'&&G.state==='play'&&window.DungeonWorld?.active(),{timeout:30000});await sleep(1200);
  const out={};
  // 1) open floor, nothing near: E casts the skill
  out.skill=await page.evaluate(async()=>{const p=G.players[0];p.cds.root=0;p.meter=500;return {prompt:!!CampaignAudit().S.prompt?.do};});
  await page.keyboard.press('KeyE');await sleep(120);
  out.skill.cast=await page.evaluate(()=>{const p=G.players[0];return p.state==='cast'&&p.cast==='root'||(p.cds.root||0)>0;});
  await sleep(1500);
  // 2) next to the chest: E opens it, no skill
  const placed=await page.evaluate(async()=>{const {S}=CampaignAudit(),p=G.players[0];const r=S.map.rooms.find(r=>r.type==='chest');const o=S.props.find(o=>o.room===r.id&&o.kind==='chest');
    S.rooms[r.id].visited=true;p.x=o.x;p.y=o.y+40;p.cds.root=0;p.state='idle';await new Promise(r=>setTimeout(r,300));return {near:!!S.prompt?.do,name:S.prompt?.name||null};});
  await page.keyboard.press('KeyE');await sleep(150);
  out.chest={...placed,...await page.evaluate(()=>{const {S}=CampaignAudit(),p=G.players[0];const r=S.map.rooms.find(r=>r.type==='chest');const o=S.props.find(o=>o.room===r.id&&o.kind==='chest');return {opened:o.openF!=null,skillCast:p.cast==='root'&&p.state==='cast'||(p.cds.root||0)>0};})};
  await sleep(800);
  // 3) at the shop: E buys, no skill
  const shop=await page.evaluate(async()=>{const A=CampaignAudit(),{S}=A,p=G.players[0];const r=S.map.rooms.find(r=>r.type==='shop');S.rooms[r.id].visited=true;RUN.cr=999;p.hp=Math.round(p.maxHp*.4);p.meter=0;
    const st=A.shopStand(r,p)[0];p.x=st.x;p.y=st.y+30;p.cds.root=0;p.state='idle';await new Promise(r=>setTimeout(r,300));return {near:!!S.prompt?.do,name:S.prompt?.name||null,cr:RUN.cr};});
  await page.keyboard.press('KeyE');await sleep(150);
  out.shop={...shop,...await page.evaluate(()=>{const p=G.players[0];return {crAfter:RUN.cr,skillCast:p.cast==='root'&&p.state==='cast'||(p.cds.root||0)>0};})};
  out.hint=await page.evaluate(()=>DungeonScene.interactKey);
  console.log(JSON.stringify(out),errors);
  const ok=!out.skill.prompt&&out.skill.cast&&out.chest.near&&out.chest.opened&&!out.chest.skillCast&&out.shop.near&&out.shop.crAfter<out.shop.cr&&!out.shop.skillCast&&out.hint==='E'&&!errors.length;
  console.log(ok?'PASS E interacts when something is interactable, otherwise casts the E skill':'FAIL');if(!ok)process.exitCode=1;
 }finally{await browser.close();}
})();
