'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core'),fs=require('node:fs'),path=require('node:path');
const url=(process.argv[2]||'http://127.0.0.1:53221/')+'?debut=zhuge';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 try{
  const host=await(await b.createBrowserContext()).newPage(),guest=await(await b.createBrowserContext()).newPage(),pages=[host,guest],errors=[];
  for(const p of pages){
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.url().startsWith('http://127.0.0.1:53221/zhuge-art/')&&r.status()>=400)errors.push(r.url());});
    await p.evaluateOnNewDocument(()=>{
      window.zgDraw=new Set();window.zgFrames={};const d=CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage=function(i,...a){
        const result=d.call(this,i,...a);
        if(this.canvas.id==='c'&&i instanceof HTMLImageElement&&i.naturalWidth>0&&i.src.includes('/zhuge-art/')&&this.globalAlpha>.03){
          const key=new URL(i.src).pathname;zgDraw.add(key);
          if(!(key in zgFrames)){zgFrames[key]=null;queueMicrotask(()=>zgFrames[key]=this.canvas.toDataURL('image/jpeg',.87));}
        }
        return result;
      };
    });
    await p.goto(url);await p.keyboard.press('Enter');await p.setViewport({width:1280,height:720});
  }
  const one=(page,f,...args)=>page.waitForFunction(f,{timeout:12000},...args);
  const both=(f,...args)=>Promise.all(pages.map(page=>one(page,f,...args)));
  await host.evaluate(()=>netHost());await one(host,()=>NET.room&&NET.code);
  await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await one(guest,()=>NET.hostPeer);
  await guest.evaluate(()=>{MYLINE=['bolt'];sendLine();});
  await host.evaluate(()=>{MYLINE=['zhugeliang'];sendLine();Object.assign(RULES,{mode:1,fmt:1,haz:0,dmg:100,hp:100,can:0});syncPVP();});
  await one(host,()=>G.players[1]?.pkRaw?.[0]==='bolt');
  await host.evaluate(()=>startRoom());await both(()=>G.pvp?.st==='fight'&&G.players[0]?.cls==='zhugeliang'&&G.players[1]?.cls==='bolt');
  await host.evaluate(()=>{
    window.zgFFrames=[];const original=castTick0;
    castTick0=function(p){
      const started=p.cls==='zhugeliang'&&p.state==='cast'&&p.cast==='zgFire',before=p.t,tag=p.castF,r=original(p);
      if(started&&p.state!=='cast')zgFFrames.push([p.zg.fReleaseCast===tag,p.zg.fReleaseT,before]);
      return r;
    };
  });
  async function reset(dx,dy=0){
    await guest.keyboard.up('d');await guest.keyboard.up('w');await guest.keyboard.up('a'); await one(host,()=>!G.players[1].inp.held?.right&&!G.players[1].inp.held?.up&&Math.abs(G.players[1].vx)<.10&&Math.abs(G.players[1].vy)<.10);
    await host.evaluate(({dx,dy})=>{
     const [a,v]=G.players,y=(GT+GB)/2;
     for(const p of [a,v])Object.assign(p,{x:350,y,z:0,hp:650,maxHp:650,meter:245,state:'idle',t:0,vx:0,vy:0,vz:0,guard:0,barrier:0,inv:0,stun:0,hardStun:0,brk:false,cbD:0,cds:{},ultCool:0,el:'nature',pinUntil:0,rooted:0});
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
  await reset(187);await host.keyboard.press('q');await health(6.4);
  await one(host,()=>G.players[1].x<531);
  console.log('Q linked 6.4 + pulled toward ox');
  await reset(64);await host.keyboard.press('e');
  await both(()=>G.hk.filter(o=>o.kind==='zhuge-floor'&&o.r===1).length===2);
  await guest.keyboard.down('d');await health(8);await guest.keyboard.up('d');
  const rooted=await host.evaluate(()=>[G.players[1].pinUntil-G.frame,G.players[1].rooted]);
  assert(rooted[0]>13&&rooted[1]>20);console.log('E linked real crossing 8 and native timed bind');
  await reset(86);await host.keyboard.press('r');await health(3.2);
  await one(host,()=>G.players[1].x>439);console.log('R linked 3.2 + pushed');
  await reset(104);await host.keyboard.press('f');
  const c=await both(()=>pvpCinematicView()?.slot==='beam'&&pvpCinematicView().id);
  assert.equal(await c[0].jsonValue(),await c[1].jsonValue());
  if(process.env.ZG_SHOTS)await guest.screenshot({path:process.env.ZG_SHOTS+'/zhuge-fire-cue-linked.png'});
  await health(14.4);console.log('F linked 14.4 and local cue sync');
  if(process.env.ZG_SHOTS)await guest.screenshot({path:process.env.ZG_SHOTS+'/zhuge-fire-linked.png'});
  if(process.env.ZG_TEST_PIVOT==='1'){
    await reset(96);await host.keyboard.press('f');
    await one(host,()=>G.players[0].zg.fire&&G.players[0].t>=4&&G.players[0].t<=10);
    await host.keyboard.press('r');
    await one(host,()=>G.players[0].zg.fire?.turn&&G.players[0].cds.vac>0);
    await host.evaluate(()=>{const [p,q]=G.players,[a,b]=p.zg.fire.path;Object.assign(q,{x:(a[0]+b[0])*.5,y:(a[1]+b[1])*.5,vx:0,vy:0});});
    await health(17.6);
    await one(host,()=>G.players[0].state==='idle'&&!G.players[0].zg.fire);
    console.log('Physical R during F warning pivots once, seeded midpoint receives F + R 17.6');
  }
  await reset(35,0);await host.keyboard.press('i');
  await both(()=>G.hk.filter(o=>o.kind==='zhuge-floor'&&o.r===6).length===4);
  assert.equal(await host.evaluate(()=>G.players[1].hp),650);
  await guest.keyboard.down('w');await health(25.6);await guest.keyboard.up('w');
  await both(()=>G.hk.some(o=>o.kind==='zhuge-front'&&o.r===9));
  if(process.env.ZG_SHOTS)await guest.screenshot({path:process.env.ZG_SHOTS+'/zhuge-gates-linked.png'});
  console.log('I linked 25.6 only after true closed edge crossing');
  const gateTop=await host.evaluate(()=>G.players[0].zg.gates.v.t);
  await both(()=>!pvpCinematicView());
  await one(host,()=>!G.players[0].zg.gates.v.stage&&!AUTHORS_COMBAT.freeze(G.players[1]));
  await guest.keyboard.down('w');await both(y=>G.players[1].y<y-4,gateTop);await guest.keyboard.up('w');
  await guest.keyboard.down('s');await both(y=>G.players[1].y>y+8,gateTop);await guest.keyboard.up('s');
  await health(25.6);
  const stage=await host.evaluate(()=>{const v=G.players[0].zg.gates.v;return [v.spent.size,v.pending.length,!!v.stage]});
  assert.deepEqual(stage,[1,0,false]);
  await both(()=>!pvpCinematicView()&&!G.hk.some(o=>o.kind==='zhuge-floor'&&o.r===6));
  await one(host,()=>!G.players[0].zg.gates&&!AUTHORS_COMBAT.freeze(G.players[1]));
  console.log('Natural gate expiry, successful movement after hold, and nonrepeating closed-edge recross verified');

  await reset(87,0);await host.keyboard.press('i');
  await both(()=>G.hk.filter(o=>o.kind==='zhuge-floor'&&o.r===6&&o.a===1).length===2);
  await guest.keyboard.down('d');
  await one(host,()=>G.players[1].x>466);await guest.keyboard.up('d');
  await health(0);
  await one(host,()=>G.players[0].zg.marks.has(G.players[1]));
  await one(host,()=>G.players[0].state==='idle');
  await host.keyboard.press('i');
  await one(host,()=>G.players[0].zg.gates.v.turned&&G.players[0].meter===125);
  await both(()=>G.hk.filter(o=>o.kind==='zhuge-floor'&&o.r===6&&o.a===1&&o.y===o.py).length===2);
  console.log('I linked open exit unharmed; native same-key rotation swaps openings at no extra energy');
  await host.evaluate(n=>{if(zgFFrames.length!==n||!zgFFrames.every(v=>JSON.stringify(v)===JSON.stringify([true,25,27])))throw Error('Zhuge F timing '+JSON.stringify(zgFFrames));},process.env.ZG_TEST_PIVOT==='1'?2:1);
  console.log('F release normalized at 25, exits at 27, without changing the fire window');
  for(const p of pages){
    const seen=await p.evaluate(()=>[...zgDraw].sort());
    for(const x of ['q','e','r','f','i','ox','flag','wind','fire','open','closed','plaque','command','embers'])assert(seen.includes('/zhuge-art/'+x+'.webp'),x);
    if(process.env.ZG_SHOTS){
      const shots=await p.evaluate(()=>zgFrames);
      for(const [key,img] of Object.entries(shots)) if(img)fs.writeFileSync(path.join(process.env.ZG_SHOTS,(p===host?'h-':'g-')+key.split('/').at(-1).replace('.webp','.jpg')),Buffer.from(img.split(',')[1],'base64'));
    }
    console.log(p===host?'host':'guest',seen.join(' '));
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
