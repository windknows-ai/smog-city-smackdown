// Grid test: goblin placed around the player inside the current campaign room; does a plain light attack (J) land?
const pp=require('puppeteer-core');const base=process.argv[2]||'http://127.0.0.1:8775/';
(async()=>{const b=await pp.launch({headless:'new',executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 for(const hero of ['wukong','tesla']){const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(base+'?soloDungeon=1&soloDungeonCampaign=1&seed=51',{waitUntil:'domcontentloaded'});
  await p.waitForSelector('[data-dungeon-hero='+hero+']:enabled',{timeout:40000});await p.click('[data-dungeon-hero='+hero+']');
  await p.waitForFunction(()=>DungeonWorld.active(),{timeout:20000});await new Promise(r=>setTimeout(r,1500));
  const res=await p.evaluate(()=>{const P=G.players[0],x0=P.x,y0=P.y,DX=[-50,-25,0,25,50,80,110,140],DY=[-70,-50,-35,-20,0,20,35,50,70],rows=[];
   for(const dy of DY){let row=(dy+'').padStart(4)+' ';for(const dx of DX){
    G.enemies=[];G.proj=[];P.x=x0;P.y=y0;P.z=0;P.vx=P.vy=0;P.state='idle';P.face=1;P.hitMap?.clear?.();
    const e=spawn('gob');e._dungeonRoom=DungeonWorld.snapshot().current;Object.assign(e,{x:x0+dx,y:y0+dy,z:0,maxHp:999,hp:999,vx:0,vy:0,cd:999});
    try{const r=A_ROOM?.();}catch{}
    const foe=foes(P).includes(e);let hit=false;
    for(let f=0;f<40&&!hit;f++){P.inv=999;e.cd=999;e.x=x0+dx;e.y=y0+dy;if(f%8===0)P.buf.light=5;step();if(e.hp<999)hit=true;}
    row+=(hit?' HIT':foe===false?' ---':'  . ');}
    rows.push(row);}
   return '     '+DX.map(d=>(d+'').padStart(4)).join('')+'\n'+rows.join('\n');});
  console.log('== '+hero+' (columns dx in front(+)/behind(-), rows dy depth; --- = not counted as a foe)\n'+res+'\nerrs '+JSON.stringify(errs).slice(0,300));await p.close();}
 await b.close();})();
