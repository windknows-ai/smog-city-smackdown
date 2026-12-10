'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=(process.argv[2]||'http://127.0.0.1:53223/')+'?debut=homelander';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 try{
  const host=await(await b.createBrowserContext()).newPage(),guest=await(await b.createBrowserContext()).newPage(),pages=[host,guest],errors=[];
  for(const p of pages){
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.url().startsWith('http://127.0.0.1:53223/homelander-art/')&&r.status()>=400)errors.push(r.url());});
    await p.evaluateOnNewDocument(()=>{
      window.zgDraw=new Set();const d=CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage=function(i,...a){
        if(i instanceof HTMLImageElement&&i.src.includes('/homelander-art/'))zgDraw.add(new URL(i.src).pathname);
        return d.call(this,i,...a);
      };
    });
    await p.goto(url);await p.keyboard.press('Enter');await p.setViewport({width:1280,height:720});await p.evaluate(async()=>{for(const k of ['q','e','r','f','i','air','beam','vent','guard','shock','focus','hit','plaque']){const im=new Image();im.src='/homelander-art/'+k+'.webp';await im.decode();}});
  }
  const one=(page,f,...args)=>page.waitForFunction(f,{timeout:12000},...args);
  const both=(f,...args)=>Promise.all(pages.map(page=>one(page,f,...args)));
  await host.evaluate(()=>netHost());await one(host,()=>NET.room&&NET.code);
  await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await one(guest,()=>NET.hostPeer);
  await guest.evaluate(()=>{MYLINE=['bolt'];sendLine();});
  await host.evaluate(()=>{MYLINE=['homelander'];sendLine();Object.assign(RULES,{mode:1,fmt:1,haz:0,dmg:100,hp:100,can:0});syncPVP();});
  await one(host,()=>G.players[1]?.pkRaw?.[0]==='bolt');
  await host.evaluate(()=>startRoom());await both(()=>G.pvp?.st==='fight'&&G.players[0]?.cls==='homelander'&&G.players[1]?.cls==='bolt');
  async function reset(dx,dy=0){
    await host.keyboard.up('i');await host.keyboard.up('s');await guest.keyboard.up('d');await guest.keyboard.up('w');await guest.keyboard.up('a'); await one(host,()=>!G.players[1].inp.held?.right&&!G.players[1].inp.held?.up&&Math.abs(G.players[1].vx)<.10&&Math.abs(G.players[1].vy)<.10);
    await host.evaluate(({dx,dy})=>{
     const [a,v]=G.players,y=(GT+GB)/2;
     for(const p of [a,v])Object.assign(p,{x:350,y,z:0,hp:650,maxHp:650,meter:245,state:'idle',t:0,vx:0,vy:0,vz:0,guard:0,barrier:0,inv:0,stun:0,hardStun:0,brk:false,cbD:0,cds:{},ultCool:0,el:'smog',pinUntil:0,rooted:0});
     Object.assign(a,{face:1});Object.assign(v,{x:350+dx,y:y+dy,face:-1});
     sigOf(a).reset(a);G.hk=[];G.proj=[];G.props=[];G.truck=null;G.hitstop=0;G.cineNext=0;
    },{dx,dy});
    await both(dx=>Math.abs(G.players[1].x-(350+dx))<.06,dx);
  }
  const health=async (loss)=>{
    await both(n=>Math.abs(G.players[1].hp-(650-n))<.06,loss).catch(async err=>{console.log(loss,await host.evaluate(()=>G.players.map(p=>[p.cls,p.hp,p.x,p.y,p.state,p.cast,p.inv,p.el])));throw err;});
    const a=await Promise.all(pages.map(p=>p.evaluate(()=>displayHp(G.players[1].hp))));
    assert.equal(a[0],a[1]);
  };
  await reset(112);await host.keyboard.press('q');await health(7);
  await reset(120);await host.keyboard.press('e');await health(8.5);
  await reset(49);await host.keyboard.press('r');await health(10);
  await one(host,()=>G.players[0].hlGuard>G.frame);await wait(230);
  await reset(100);await host.keyboard.press('f');
  const c=await both(()=>pvpCinematicView()?.slot==='beam'&&pvpCinematicView().id);
  assert.equal(await c[0].jsonValue(),await c[1].jsonValue());await health(14);
  if(process.env.HL_SHOTS)await guest.screenshot({path:process.env.HL_SHOTS+'/hl-vent.png'});
  await reset(142);await host.keyboard.down('i');await health(3.2);
  await guest.keyboard.down('s');await health(12.8);
  assert.equal(await host.evaluate(()=>G.players[1].y),(await host.evaluate(()=>(GT+GB)/2)));
  if(process.env.HL_SHOTS)await guest.screenshot({path:process.env.HL_SHOTS+'/hl-live.png'});
  await host.keyboard.up('i');await one(host,()=>!G.players[0].hl.u&&G.players[0].state==='idle');await guest.keyboard.up('s');
  assert((await host.evaluate(()=>650-G.players[1].hp))<32);
  await reset(152,69);await host.keyboard.down('i');await one(host,()=>G.players[0].hl.u?.started);
  await guest.keyboard.down('w');await one(host,()=>G.players[1].y<(GT+GB)/2+38);await health(0);await guest.keyboard.up('w');
  await host.keyboard.up('i');await one(host,()=>!G.players[0].hl.u);
  await reset(-43);
  await host.evaluate(()=>{G.players[1].face=1;});await host.keyboard.down('i');
  await one(host,()=>G.players[0].hl.u?.started);await guest.keyboard.press('j');
  await both(()=>G.players[0].hp<650&&G.players[1].hp===650);
  await one(host,()=>!G.players[0].hl.u);await host.keyboard.up('i');
  await reset(129);await host.keyboard.down('i');await health(32);await host.keyboard.up('i');
  for(const [i,p] of pages.entries()){
    const seen=await p.evaluate(()=>[...zgDraw]);for(const x of ['q','e','r','f','i','air','beam','vent','guard','shock','focus','hit','plaque'])
      assert(seen.includes('/homelander-art/'+x+'.webp'),String(i)+' '+x);
  }
  assert.deepEqual(errors,[]);console.log('actual two clients Q/E/R/F/I, scope/cap/early-release, native rendering and synchronized F');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
