const pp=require('puppeteer-core');
const expose='window.CampaignAudit=()=>({S,resetFloor,trigger,spawnWave});\n';
(async()=>{const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await b.newPage();const errs=[];page.on('pageerror',e=>errs.push(e.message));await page.setViewport({width:1280,height:720});await page.setRequestInterception(true);
page.on('request',async r=>{const u=new URL(r.url());if(u.pathname.endsWith('/dungeon-world/runtime.js')){const js=await fetch(u).then(s=>s.text());const key="document.addEventListener('DOMContentLoaded',boot,{once:true});";return r.respond({status:200,contentType:'application/javascript',body:js.replace(key,expose+key)});}return r.continue();});
await page.goto((process.argv[2]||'http://127.0.0.1:8775/')+'?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&seed=51');
await page.waitForSelector('[data-dungeon-hero=wukong]');await page.click('[data-dungeon-hero=wukong]');await new Promise(r=>setTimeout(r,1200));
await page.evaluate(()=>{const A=CampaignAudit(),{S}=A;S.floor=5;A.resetFloor(S.seed,false);const r=S.map.rooms.find(r=>r.type==='boss');const p=G.players[0];
 p.x=r.x+r.w/2+200;p.y=r.y+r.h/2+60;S.legal=new WeakMap();S.current=r.id;A.trigger(r);A.spawnWave();p.hp=p.maxHp=9999;window.__r=r;});
const snap=()=>page.evaluate(()=>{const b=CampaignAudit().S.puri,c=b.camp||{};return {pos:[b.body.x|0,b.body.y|0],k:b.body.dmgTakenK,kind:b.phase?.kind,charge:!!c.charge,p2:!!c.p2,pools:(c.pools||[]).length,valves:[!!(b.left&&!b.left.dead&&!b.left.remove),!!(b.right&&!b.right.dead&&!b.right.remove)],hp:b.body.hp|0};});
const log=[];
for(let i=0;i<6;i++){await new Promise(r=>setTimeout(r,1000));log.push(await snap());}
await page.screenshot({path:'D:/Documents/smog-claude-tools/shots/boss1.png'});
const gate=await page.evaluate(()=>{const b=CampaignAudit().S.puri,p=G.players[0],out=[];for(const k of [1,.2,1,.2]){b.body.dmgTakenK=k;const h0=b.body.hp;hitEnemy(b.body,{dmg:20,kb:0,by:p,noMeter:true},1);out.push([k,+(h0-b.body.hp).toFixed(2)]);}for(const v of [b.left,b.right])if(v&&!v.dead)kill(v,1,{by:p});return {upDmg:out};});
await new Promise(r=>setTimeout(r,300));
gate.down=await page.evaluate(()=>{const b=CampaignAudit().S.puri,p=G.players[0];const h0=b.body.hp;hitEnemy(b.body,{dmg:20,kb:0,by:p},1);return {dmg:h0-b.body.hp,k:b.body.dmgTakenK,kind:b.phase?.kind,repair:b.camp.repair};});
// phase 2
await page.evaluate(()=>{const b=CampaignAudit().S.puri;b.body.hp=b.body.maxHp*.45;});
for(let i=0;i<5;i++){await new Promise(r=>setTimeout(r,1000));log.push(await snap());}
await page.screenshot({path:'D:/Documents/smog-claude-tools/shots/boss2.png'});
for(let i=0;i<10;i++){await new Promise(r=>setTimeout(r,1000));}
log.push(await snap());
console.log(JSON.stringify({log,gate}),errs);await b.close();})();
