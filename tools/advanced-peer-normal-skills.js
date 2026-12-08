const assert=require('node:assert/strict'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:51929/';
(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
try{
 const clients=[],errs=[];
 for(let i=0;i<2;i++){
  const p=await (await b.createBrowserContext()).newPage();clients.push(p);
  p.on('pageerror',e=>errs.push(e.message));await p.goto(url);
 }
 const [host,guest]=clients;
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:17000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>NET.hostPeer,{timeout:17000});
 await guest.evaluate(()=>{MYLINE=['ronaldo'];sendLine();});
 await host.evaluate(()=>{MYLINE=['washington'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(resolve=>setTimeout(resolve,800));await host.evaluate(()=>startRoom());
 for(const p of clients){
   await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[0]?.cls==='washington'&&G.players[1]?.cls==='ronaldo',{timeout:16000});
   await p.evaluate(()=>{
    window.measured={};
    const base=ctx.drawImage;
    ctx.drawImage=function(im,...args){
     const p=G.players.find(q=>q.cls==='ronaldo');
     if(p?.state==='cast'&&Object.values(CR_POSES).includes(im))measured[p.cast]=(measured[p.cast]||0)+1;
     return base.call(this,im,...args);
    };
    for(const name of ['washington']){
     const old=HERO_ACT_POSE[name];HERO_ACT_POSE[name]=p=>{
      const result=old(p);if(result)measured[p.cast]=(measured[p.cast]||0)+1;return result;
     };
    }
   });
 }
 const traces=[];
 for(const [i,slot,cast,fx,hit,dx] of [
   [0,'gale','gwboat','boat',true,120],[0,'root','gwsword','swave',true,148],[0,'vac','gwforge','forge',false,124],
   [1,'gale','crstep','kball',false,110],[1,'root','crknuckle','kball',true,148],[1,'vac','crsiu','kball',true,110]
 ]){
   await host.evaluate(({i,dx})=>{
    const a=G.players[i], e=G.players[1-i],y=(GT+GB)/2,d=i?-1:1;
    G.hk=[];G.proj=[];G.pvp.chaos=false;G.truck=null;G.hitstop=0;
    Object.assign(a,{x:480,y,z:0,inv:0,state:'idle',hp:650,maxHp:650,face:d,meter:200,vx:0,vy:0,vz:0});
    Object.assign(e,{x:480+dx*d,y,z:0,inv:0,state:'idle',hp:650,maxHp:650,face:-d,meter:0,vx:0,vy:0,vz:0});
   },{i,dx});
   await clients[i].evaluate(k=>devPress(DEV.solo,k),slot);
   for(const p of clients)await p.waitForFunction(({i,cast,fx})=>{
    const by=G.players[i];
    return measured[cast]>0 && !pvpCinematicView() && G.hk.some(o=>o.by===by&&o.kind===fx);
   },{timeout:9500},{i,cast,fx});
   if(hit)for(const p of clients)await p.waitForFunction(i=>G.players[1-i].hp<650,{timeout:9500},i);
   await new Promise(resolve=>setTimeout(resolve,140));
   if(hit){
    const hp=await host.evaluate(i=>displayHp(G.players[1-i].hp),i);
    await guest.waitForFunction(({i,hp})=>G.players[1-i].hp===hp,{timeout:4500},{i,hp});
   }
   const frames=await Promise.all(clients.map(p=>p.evaluate(cast=>measured[cast],cast)));
   for(const frame of frames)assert.ok(frame>0);traces.push({cast,frames});
 }
 assert.deepEqual(errs,[]);console.log(JSON.stringify(traces));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
