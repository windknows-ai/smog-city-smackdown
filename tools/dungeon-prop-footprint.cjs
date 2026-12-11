'use strict';
const pp=require('puppeteer-core');
const base=process.argv[2]||'http://127.0.0.1:8775/';
const expose='window.CampaignAudit=()=>({S,resetFloor,shopStand,takeShop,shopPopup,rollShop,chestLoot,interactables,slide,bodyOK});\n';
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
   const A=CampaignAudit(),{S}=A,out={stuck:0,inside:0,tests:0};
   for(let f=1;f<=15;f++){S.floor=f;A.resetFloor(S.seed,false);
    for(const o of S.props.filter(o=>o.rx)){
     for(const [sx,sy] of [[-1,0],[1,0],[0,-1],[0,1],[-.7,-.7],[.7,.7]]){
      const q={x:o.x+sx*(o.rx+40),y:(o.fy)+sy*(o.ry+40),z:0};if(!A.bodyOK(q.x,q.y,11))continue;out.tests++;
      let moved=0;for(let i=0;i<40;i++){const px=q.x,py=q.y;q.x-=sx*3;q.y-=sy*3;A.slide(q,[px,py],11,null,[px,py]);moved+=Math.hypot(q.x-px,q.y-py);
       const u=(q.x-o.x)/o.rx,v=(q.y-o.fy)/o.ry;if(u*u+v*v<1){out.inside++;break;}}
      if(moved<40){out.stuck++;const k=sx+','+sy;out[k]=(out[k]||0)+1;}
     }}}
   S.floor=1;A.resetFloor(S.seed,false);const o=S.props.find(o=>o.kind==='tank');const p=G.players[0];const q={x:o.x-o.rx-60,y:o.fy+4,z:0};for(let i=0;i<40;i++){const px=q.x,py=q.y;q.x+=3;A.slide(q,[px,py],11,null,[px,py]);}p.x=q.x;p.y=q.y;S.legal=new WeakMap();S.current=o.room;out.tank=[o.x,o.fy,p.x|0,p.y|0];
   return out;});
  await new Promise(r=>setTimeout(r,1200));await page.screenshot({path:'D:/Documents/smog-claude-tools/shots/foot.png'});
  console.log(JSON.stringify(res,null,1));console.log('errors',JSON.stringify(errors));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
