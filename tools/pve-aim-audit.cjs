// PvE aim audit: in the Solo dungeon, every hero casts every skill with ONE goblin placed in front / above / below / diagonal / behind.
// A skill that hits the goblin in front but never one above or below (inside the auto-target range) aims only along the facing line.
const pp=require('puppeteer-core');
const base=process.argv[2]||'http://127.0.0.1:8779/';const only=(process.argv[3]||'').split(',').filter(Boolean);
const POS={front:[200,0],up:[0,-130],down:[0,130],diagUp:[170,-110],diagDown:[170,110],back:[-200,0]};
(async()=>{const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 const page=await b.newPage();await page.setViewport({width:1280,height:720});const errs=[];page.on('pageerror',e=>errs.push(String(e.message).slice(0,200)));
 // test hook: expose the dungeon state (same trick as the other dungeon tests)
 await page.setRequestInterception(true);
 page.on('request',async rq=>{
  const path=new URL(rq.url()).pathname;
  if(path!=='/dungeon-world/runtime.js'&&path!=='/index.html')return rq.continue();
  try{
   const r=await fetch(rq.url());let t=await r.text();
   if(path==='/dungeon-world/runtime.js')t=t.replace("document.addEventListener('DOMContentLoaded',boot,{once:true});","window.__AIM_S=()=>S;document.addEventListener('DOMContentLoaded',boot,{once:true});");
   // Select the real damaging crate reward in all six test directions. The deployed game keeps its random draw.
   else if(!t.includes("shuffle(['boom', 'ice', 'pack'])"))throw Error('Missing Mystery Box draw');
   else t=t.replace("shuffle(['boom', 'ice', 'pack'])","(['boom', 'ice', 'pack'])");
   await rq.respond({status:r.status,contentType:path.endsWith('.js')?'application/javascript':'text/html; charset=utf-8',body:t});
  }catch(e){errs.push(String(e.message));await rq.abort();}
 });
 await page.goto(base+'index.html');await page.waitForFunction(()=>typeof CLASS_ORDER!=='undefined');
 const ids=only.length?only:await page.evaluate(()=>CLASS_ORDER.slice());const res={};
 for(const id of ids){
  await page.goto(base+`index.html?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&fromInteractiveLobby=1&dungeonHero=${id}&dungeonReplace=1`);
  try{await page.waitForFunction(()=>window.DungeonWorld?.active?.()&&G.state==='play'&&G.players[0],{timeout:30000});}catch(e){res[id]={err:'no dungeon'};continue;}
  res[id]=await page.evaluate((POS)=>{
   const DS=__AIM_S(),R=DS.map.rooms.filter(r=>r.id!=='start').sort((a,b)=>b.w*b.h-a.w*a.h)[0];
   DS.props=DS.props.filter(o=>o.room!==R.id);R.props=[];DS.rooms[R.id].visited=true;DS.rooms[R.id].clear=true;DS.encounters&&delete DS.encounters[R.id];
   const P=G.players[0],out={},sx=R.x+R.w/2,sy=R.y+R.h/2;out._room=[R.id,R.w,R.h];const names=classOf(P).sk.map(s=>s[0]);
   const run=(k,pos)=>{
    G.enemies.length=0;G.proj.length=0;if(G.zones)G.zones.length=0;if(G.roots)G.roots.length=0;
    for(let i=0;i<40;i++)step(); // let previous objects die
    G.enemies.length=0;G.proj.length=0;if(G.zones)G.zones.length=0;if(G.roots)G.roots.length=0;
    Object.assign(P,{x:sx,y:sy,z:0,vx:0,vy:0,face:1,state:'idle',t:0,cast:null,meter:500,hp:P.maxHp,inv:9999});
    for(const s of ['gale','root','vac','beam']){P.cds[s]=0;if(P.chg)P.chg[s]=3;}P.ultCool=0;P.pveUltCD=0;if(typeof RUN!=="undefined"&&RUN)RUN.ult=true;
    const e=pos?spawn('gob'):null;let ex,ey;
    if(e){ex=sx+pos[0];ey=sy+pos[1];Object.assign(e,{x:ex,y:ey,hp:400,maxHp:400,elite:false,affix:null,_dungeonRoom:R.id});}
    let pressed=!k,hit=0;
    for(let f=0;f<170;f++){P.inv=9999;P.hp=P.maxHp;
     if(!pressed&&['idle','walk'].includes(P.state)){pressed=true;P.face=1;if(k==='ult'){ME=P;startUlt(1);}else P.buf[k]=6;}
     if(e&&e.hp>0){e.x=ex;e.y=ey;e.vx=0;e.vy=0;e.cd=999;}
     step();
    }
    if(k&&!pressed)throw Error('Cast did not start: '+P.cls+' '+k);
    if(e)hit=400-Math.max(0,e.hp);return {hit:Math.round(hit),pressed};
   };
   const base=run(null,POS.front).hit; // passive-only damage
   for(const [i,k] of ['gale','root','vac','beam','ult'].entries()){
    const r={};for(const [n,pos] of Object.entries(POS))r[n]=Math.max(0,run(k,pos).hit-base);
    out[(k==='ult'?'ult':'QERF'[i])+':'+(names[i]||'ult')]=r;
   }
   return out;
  },POS);
  const line=Object.entries(res[id]).filter(([k])=>k[0]!=='_').map(([k,r])=>{const f=r.front>0,v=r.up>0||r.down>0,d=r.diagUp>0||r.diagDown>0;const flag=f&&!v&&!d?' ⚠只打正前':f&&(r.up>0)!==(r.down>0)?' ⚠上下不对称':'';return `${k} F${r.front} U${r.up} D${r.down} dU${r.diagUp} dD${r.diagDown} B${r.back}${flag}`;});
  console.log(id+'\n  '+line.join('\n  '));
 }
 require('fs').writeFileSync(process.env.OUT||'pve-aim-audit.json',JSON.stringify(res,null,1));
 const missing=Object.entries(res).filter(([,row])=>row.err).map(([id])=>id); console.log('heroes',ids.length,'dungeons missing',missing);
 const front=[];for(const [id,o] of Object.entries(res))for(const [k,r] of Object.entries(o||{})){if(k[0]==='_'||!r||typeof r!=='object')continue;if(r.front>0&&!(r.up>0||r.down>0||r.diagUp>0||r.diagDown>0))front.push(id+' '+k);}
 console.log('front-only skills',front.length,front.join(' | '));
 console.log('errs',errs.slice(0,5));await b.close();
 if(!ids.length||missing.length||front.length||errs.length)process.exitCode=1;
})();
