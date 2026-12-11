const pp=require('puppeteer-core');const [W,H]=(process.argv[3]||'2560x1440').split('x').map(Number);
(async()=>{const b=await pp.launch({headless:'new',executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-frame-rate-limit'],defaultViewport:{width:W,height:H}});
 for(const hero of ['tesla','wukong','zeus']){const p=await b.newPage();await p.goto((process.argv[2]||'http://127.0.0.1:8775/')+'?soloDungeon=1&soloDungeonCampaign=1&seed=51',{waitUntil:'domcontentloaded'});
 await p.waitForSelector('[data-dungeon-hero='+hero+']:enabled',{timeout:40000});await p.click('[data-dungeon-hero='+hero+']');await p.waitForFunction(()=>DungeonWorld.active());await new Promise(r=>setTimeout(r,2500));
 const r=await p.evaluate(async()=>{const P=G.players[0],room=DungeonWorld.snapshot().current;for(let i=0;i<3;i++){const e=spawn(['gob','brute','bot'][i]);e._dungeonRoom=room;e.x=P.x+120+i*50;e.y=P.y+(i-1)*30;e.maxHp=e.hp=99999;}
  RUN.ult=1;const keys=['gale','root','vac','beam','ult'];let k=0;const iv=[];let last=performance.now();
  await new Promise(res=>{let n=0;const f=now=>{iv.push(now-last);last=now;P.inv=999;P.hp=P.maxHp;P.meter=500;P.pveUltCD=0;for(const s of ['gale','root','vac','beam'])P.cds[s]=0;if(n%40===0)P.buf[keys[k++%5]]=5;if(P.state==='qte'&&P.qte)P.buf[QKEYS[P.qte.seq[P.qte.i]]]=5;if(++n<600)requestAnimationFrame(f);else res();};requestAnimationFrame(f);});
  const a=iv.slice(5).sort((x,y)=>x-y),avg=a.reduce((s,x)=>s+x,0)/a.length;return {fps:+(1000/avg).toFixed(0),p50:+a[a.length>>1].toFixed(1),p95:+a[Math.floor(a.length*.95)].toFixed(1),p99:+a[Math.floor(a.length*.99)].toFixed(1),worst:+a.at(-1).toFixed(0)};});
 console.log(W+'x'+H,hero,JSON.stringify(r));await p.close();}
 await b.close();})();
