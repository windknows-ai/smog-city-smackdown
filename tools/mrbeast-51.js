const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv.find(a=>/^https?:/.test(a))||'http://127.0.0.1:52507/index.html',base=process.argv.includes('--baseline');
function tap(p,e){p.on('pageerror',x=>e.push(x.message));p.on('console',m=>{if(m.text().includes('Cinematic artwork skipped'))e.push(m.text());});}
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
 const p=await b.newPage(),err=[];tap(p,err);
 await p.setViewport({width:1280,height:720});await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
 await p.goto(url);await p.waitForFunction(()=>SPR.mrbeast?.naturalWidth);
 const res=await p.evaluate(base=>{
   const matrix=[],fail=[],check=(ok,s)=>{if(!ok)fail.push(s);},profile=typeof MB_BATTLE_ART==='undefined'?null:CINE_PROFILE.mrbeast;
   if(!base&&!profile)return{matrix,fail:['MrBeast art and cut-ins not registered']};
   if(profile)delete CINE_PROFILE.mrbeast;
   function prep(pv,lv,slot,seed=31871){
     Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
     toTitle();startTraining('mrbeast',pv);Object.assign(G.training,{level:lv,invincible:false,noCooldown:false,collapsed:true});
     const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2,ex=slot==='root'?520:465;
     Object.assign(p,{x:320,y,z:0,face:1,inv:0,meter:slot==='ult'?ultCost(1,p):190,state:'idle',hp:96,maxHp:149});
     Object.assign(e,{x:ex,y,z:0,vx:0,vy:0,inv:0,hp:880,maxHp:880});
     return [p,e,ex,y];
   }
   const slots=['gale','root','vac','beam','ult'];
   for(const [pv,lv] of [[false,1],[false,3],[true,1]])for(const [i,slot] of slots.entries()){
     const [p,e,ex,y]=prep(pv,lv,slot),start=p.meter,hits=[],seen=new Set(),body=new Set(),count={},reveal=[];
     let cost,cd,loc=0,sum=0,root=0,saplings=0;
     p.buf[slot]=5;
     for(let f=0;f<260;f++){
       const old=e.hp;step();
       if(f===0){cost=start-p.meter;cd=p.cds[slot]||0;p.buf[slot]=0;}
       if(f===3)loc=Math.round(p.x);
       const hit=Math.max(0,old-e.hp);if(hit>.001){sum+=hit;hits.push([G.frame,Math.round(hit*100)/100]);}
       if(e.rooted>0)root++;
       if(!base)body.add(MB_BATTLE_ART.poseKey(p));
       for(const o of G.hk)if(o.by===p&&!seen.has(o)){seen.add(o);
         const k=o.kind+(o.r<0?'/'+o.r:'');count[k]=(count[k]||0)+1;if(k==='sapling')saplings++;
         if(k==='mystery-reveal')reveal.push(o.a);
         if(!base&&o.kind==='circle'&&o.r<0){
           const rt=unpackSkillFx(packSkillFx(o));check(rt.by===p&&rt.kind===o.kind&&rt.r===o.r,slot+' FX did not roundtrip');
         }
       }
       e.x=ex;e.y=y;e.vx=e.vy=0;
     }
     if(!base){
       check(body.size>=2,slot+' insufficient pose phases');
       check(!!count[['circle/-31','mystery-reveal','sapling','circle','circle/-33'][i]],slot+' missing real FX '+JSON.stringify(count));
       if(slot==='beam')check(!!count['circle/-32']&&hits.length===1&&cost===50,'F must retain one real delayed hit and one charge');
     }
     matrix.push({pv,lv,slot,cost,cd,loc,damage:Math.round(sum*100)/100,hp:Math.round(p.hp*100)/100,root,saplings,reveal,hits});
   }
   for(const pv of [true,false])for(const [random,k] of [[.01,1],[.40,2],[.99,0]]){
     const [p,e,ex,y]=prep(pv,1,'root');Math.random=()=>random;p.buf.root=5;let found=false,pack=false;
     for(let i=0;i<74;i++){step();if(!i)p.buf.root=0;e.x=ex;e.y=y;found||=G.hk.some(o=>o.kind==='mystery-reveal'&&o.by===p&&o.a===k);pack||=G.pickups.some(o=>Math.abs(o.x-520)<2);}
     check(found,'Mystery Box selector not verified '+pv+'/'+k);
     check(k===0?e.hp<880:k===1?e.rooted>0&&e.hp===880:pack&&e.hp===880,'Wrong actual box outcome '+pv+'/'+k);
     check(!pvpCinematicView(),'E must never freeze battle clock');
   }
   if(profile){
      CINE_PROFILE.mrbeast=profile;
      for(const pv of [true,false])for(const slot of ['beam','ult']){
        const [p,e]=prep(pv,1,slot),f=G.frame,m=p.meter,h=e.hp;p.buf[slot]=5;step();const cue=pvpCinematicView();
        check(pv?cue?.slot===slot:!cue,slot+' cue entered wrong mode');
        if(cue){for(let i=0;i<15;i++)step();check(G.frame===f&&p.meter===m&&e.hp===h,slot+' simulation advanced while frozen');}
      }
   }
   return{matrix,fail};
 },base);
 assert.deepEqual(res.fail,[]);assert.deepEqual(err,[]);
 if(base){console.log(JSON.stringify(res.matrix));return;}
 if(process.env.BEAST_BASE)assert.deepEqual(res.matrix,JSON.parse(fs.readFileSync(process.env.BEAST_BASE,'utf8').trim().replace(/^\uFEFF/,'')),'Combat mechanics changed');
 await p.waitForFunction(()=>Object.values(MB_BATTLE_ART.images).every(i=>i.complete&&i.naturalWidth));
 assert.deepEqual(await p.evaluate(()=>Object.entries(MB_BATTLE_ART.images).filter(([_,i])=>{
  const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);
  return [[0,0],[i.width-1,0],[0,i.height-1],[i.width-1,i.height-1]].some(([x,y])=>g.getImageData(x,y,1,1).data[3]>13);
 }).map(([n])=>n)),[]);
 const dir=process.env.BEAST_SHOTS;if(dir)fs.mkdirSync(dir,{recursive:true});
 for(const [id,slot,f] of [['rush','gale',8],['box-air','root',19],['box-ice','root',41],['trees','vac',29],['challenge','beam',62],['challenge-result','beam',133],['rain','ult',55],['pvpf-map','beam',23],['pvpu','ult',64]]){
  const deltas=await p.evaluate((id,slot,f)=>{
    toTitle();startTraining('mrbeast',id.startsWith('pvp'));G.training.collapsed=true;
    const p=G.players[0],e=G.training.target,y=(GT+GB)/2;Object.assign(p,{x:325,y,face:1,z:0,meter:slot==='ult'?ultCost(1,p):195});
    Object.assign(e,{x:490,y,inv:0,z:0});
    if(id==='box-ice')Math.random=()=>.01;
    const px=(x,y)=>[...ctx.getImageData(Math.round(x*RS),Math.round(y*RS),1,1).data];
    const spots=[[52,133],[872,300]];
    for(let y=392;y<=446;y+=9)for(let x=422;x<=520;x+=9)spots.push([x,y]);
    const block=()=>spots.map(([x,y])=>px(x,y));
    G.shake=G.flash=0;render();const before=block();
    p.buf[slot]=5;
    if(id==='rain'){let i=0;while(i++<130 && !G.hk.some(o=>o.by===p&&o.r===-33))step();if(!G.hk.some(o=>o.by===p&&o.r===-33))throw Error('cash impact not reached');for(let n=0;n<4;n++)step();}
    else for(let i=0;i<f;i++)step();
    G.shake=G.flash=0;render();
     const diff=after=>after.map((p,i)=>p.reduce((n,c,j)=>n+Math.abs(c-before[i][j]),0));
     const shown=diff(block());
     if(id!=='pvpf-map')return {shown};
     // The upper-left sample intersects the intentionally visible, separate move-title overlay.
     const paintTitle=drawPvpSkillName;
     let world;
     try{drawPvpSkillName=()=>{};render();world=diff(block());}finally{drawPvpSkillName=paintTitle;}
     return {shown,world};
  },id,slot,f);
  if(id==='pvpf-map'){
    assert.ok(deltas.shown[0]>90,'F should retain its separate upper-left move title');
    assert.deepEqual(deltas.world.slice(0,2),[0,0],'F changed remote arena pixels without the move title');
    assert.ok(deltas.world.slice(2).some(n=>n>16),'F local field prop failed to render');
  }
   if(id==='pvpu')assert.ok(deltas.shown[0]>90,'U studio picture absent');
  if(dir)await p.screenshot({path:path.join(dir,id+'.png')});
 }
 console.log('PASS 15 baseline combats, three actual box outcomes in both modes, exact F footprint/time, local-only PvP F, full PvP U, 6 sprites/9 frames');
 if(process.argv.includes('--online'))await net(b);
 assert.deepEqual(err,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function net(b){
 const a=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),err=[];
 for(const p of [a,g]){tap(p,err);await p.goto(url);await p.keyboard.press('Enter');}
 await a.evaluate(()=>netHost());await a.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await g.evaluate(c=>netJoin(c),await a.evaluate(()=>NET.code));await g.waitForFunction(()=>!!NET.hostPeer,{timeout:15000});
 await g.evaluate(()=>{MYLINE=['mrbeast'];sendLine();});
 await a.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,850));await a.evaluate(()=>startRoom());
 for(const p of [a,g])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='mrbeast',{timeout:16000});
 for(const [slot,cast,event,hit] of [['gale','mbcash','circle/-31',true],['root','mbbox','mystery-reveal',true],['vac','mbtrees','sapling',false],['beam','mblast','circle',true],['ult',null,'circle/-33',true]]){
   await a.waitForFunction(()=>G.frame>=(G.cineNext||0),{timeout:9000});
   await a.evaluate(slot=>{
     const [e,p]=G.players,y=(GT+GB)/2;
     Object.assign(e,{x:slot==='root'?347:400,y,z:0,face:1,hp:667,maxHp:667,state:'idle',inv:0,vx:0,vy:0,rooted:0});
     Object.assign(p,{x:548,y,z:0,face:-1,meter:slot==='ult'?ultCost(1,p):192,state:'idle',inv:0,vx:0,vy:0});
     if(slot==='root')Math.random=()=>.99;
   },slot);
   await g.evaluate(slot=>{devRelease(DEV.solo,slot);devPress(DEV.solo,slot);},slot);
   if(slot==='beam'||slot==='ult'){
     for(const p of [a,g])await p.waitForFunction(s=>pvpCinematicView()?.slot===s&&pvpCinematicView()?.player===1,{timeout:8000},slot);
     const f=await a.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter,pvpCinematicView().id]);
     await new Promise(r=>setTimeout(r,110));
     assert.deepEqual(await a.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter,pvpCinematicView()?.id]),f);
     assert.equal(await g.evaluate(()=>pvpCinematicView()?.id),f[4]);
   }
   if(cast)await g.waitForFunction(s=>G.players[1].cast===s,{timeout:8000},cast);
   await g.waitForFunction(k=>G.hk.some(o=>o.by?.cls==='mrbeast'&&(o.kind===k||o.kind+'/'+o.r===k)), {timeout:10000},event);
   if(hit)await g.waitForFunction(()=>G.players[0].hp<667,{timeout:11000});
   if(slot==='beam')await g.waitForFunction(()=>G.hk.some(o=>o.by?.cls==='mrbeast'&&o.kind==='circle'&&o.r===-32),{timeout:5500});
   await new Promise(r=>setTimeout(r,330));
 }
 assert.deepEqual(err,[]);console.log('PASS real host & guest: five default skill inputs, frozen F/U, actual delayed zone and hit FX');
}
