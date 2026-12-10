'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const pp=require(process.env.PUPPETEER_LOCAL||'puppeteer-core');
const [role,inputRoot,out]=process.argv.slice(2),root=path.resolve(inputRoot);
assert.ok(['arnold','rock'].includes(role)&&out,'usage: node arnold-rock-native-pose-linked.cjs ROLE ROOT OUTPUT');
const cfg={
 rock:{ready:'ROCK',fx:['rk-shoulder-hit','rk-whip-hit','rk-brace-hit','rk-drop','rk-elbow'],pose:[['shoulder'],['grip'],['guard'],['f-load','f-land','plaque-f'],['fly','land','plaque-i']]},
 arnold:{ready:'ARNOLD',fx:['ar-punch','ar-dolly','ar-sandbags','ar-wave','ar-last'],pose:[['jab'],['slip'],['bag'],['lift','buckle'],['press','stomp','marquee']]}
}[role];
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{

 const origin='http://127.0.0.1:53967';
 const ns='qa-body-'+crypto.randomBytes(12).toString('hex');
 const errors=[],offsite=[],pages=[];
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
 fs.mkdirSync(out,{recursive:true});
 for(let i=0;i<2;i++){
  const p=await(await b.createBrowserContext()).newPage();pages.push(p);
  await p.setViewport({width:1280,height:720});
  p.on('pageerror',e=>{errors.push(e.message);console.warn(e.stack);});
  await p.setRequestInterception(true);
  p.on('request',r=>{if(r.url().startsWith('data:'))return r.continue();if(r.url().startsWith(origin+'/')){ const n=new URL(r.url()).pathname;const f=path.resolve(root,'.'+decodeURIComponent(n==='/'?'/index.html':n)); if(!f.startsWith(root+path.sep)||!fs.existsSync(f)) return r.respond({status:404}); return r.respond({status:200,contentType:mime[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)}); }offsite.push(r.url());return r.abort();});
  await p.evaluateOnNewDocument((role,ns)=>{
   const Socket=window.WebSocket;
   window.WebSocket=class extends Socket{
    constructor(address,...rest){
     const u=new URL(address,location.href);
     if(u.protocol!=='wss:'||u.hostname!=='smog-city-relay.smogcity.workers.dev'||!/^\/room\/ssm-nw18-[a-z0-9]{4}$/i.test(u.pathname)) throw Error('Refusing to open any non-test relay room');
     u.pathname+='-'+ns;super(u.href,...rest);
    }
   };
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   window.localEvidence={expected:[],image:{},painted:{},effects:[],cues:[]};
   CanvasRenderingContext2D.prototype.drawImage=function(a,...args){
    const res=draw.call(this,a,...args), key=a?.src?.split('/').at(-1);
    if (this.canvas.id==='c' && this.globalAlpha>.035 && a?.naturalWidth>0 && key?.startsWith(role+'-')){
     const e=window.localEvidence,name=key.slice(role.length+1,-5);
     e.painted[name]=(e.painted[name]||0)+1;
     if(e.expected.includes(name)&&e.image[name]===undefined){
      e.image[name]=null;
      queueMicrotask(()=>{if(e===window.localEvidence)e.image[name]=this.canvas.toDataURL('image/jpeg',.9);});
     }
    }
    return res;
   };
  },role,ns);
  await p.goto(origin+'/?newKits=private-eighteen');
 }
 const [host,guest]=pages;
 const one=(p,f,...a)=>p.waitForFunction(f,{timeout:12000},...a);
 const both=(f,...a)=>Promise.all(pages.map(p=>one(p,f,...a)));
 await Promise.all(pages.map(p=>p.evaluate(()=>{
  if(pvpCinematicView())throw Error('portrait smoke must have no live cue');
  for(const id of ['kobe','saitama','rock','arnold'])drawPortrait(id,400,300,.7);
 })));
 await host.evaluate(()=>{
   window.fExit={};const run=castTick0;
   castTick0=function(p){const k=p.cast,t=p.t,was=p.state==='cast'&&['rkDrop','arLift'].includes(k);const v=run(p);if(was&&p.state!=='cast')fExit[k]=t;return v;};
 });
 await host.evaluate(()=>netHost());await one(host,()=>NET.room&&NET.code);
 await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await one(guest,()=>NET.hostPeer);
 await guest.evaluate(r=>{MYLINE=[r];sendLine();},role);
 await host.evaluate(()=>{MYLINE=['odin'];sendLine();Object.assign(RULES,{mode:1,fmt:1,haz:0});syncPVP();});
 await delay(800);await host.evaluate(()=>startRoom());
 await both(r=>G.pvp?.st==='fight'&&G.players[1]?.cls===r&&(r==='rock'?ROCK.ready():ARNOLD.ready()),role);
 for(const p of pages)await p.evaluate(()=>setInterval(()=>{
  const e=window.localEvidence,c=pvpCinematicView();
  for(const x of G.hk)if(x.by===G.players[1]&&!e.effects.includes(x.kind))e.effects.push(x.kind);
  if(c?.player===1&&!e.cues.some(o=>o.slot===c.slot&&o.id===c.id))e.cues.push({slot:c.slot,id:c.id});
 },9));
 const rows={};
 for(const [i,key] of ['q','e','r','f','i'].entries()){
  const dx=i===2?48:75;
  await host.evaluate(({dx,i})=>{
   const [a,p]=G.players,y=(GT+GB)/2;G.hk=[];G.proj=[];G.props=[];G.truck=null;G.hitstop=0;G.cineNext=0;
   for(const [j,x] of G.players.entries())Object.assign(x,{x:435+j*dx,y,z:0,vx:0,vy:0,vz:0,face:j?-1:1,inv:0,brk:0,state:'idle',t:0,hp:250,maxHp:250,barrier:0,guard:0,stun:0,hardStun:0});
   p.meter=i===4?ultCost(1,p):128; Object.assign(p,{rockHeat:0,rockGuard:0,arTake:0,arCover:null});
  },{dx,i});
  await both(()=>G.players[0].hp===250&&G.players[1].hp===250);
  for(const p of pages)await p.evaluate(expected=>{window.localEvidence={expected,image:{},painted:{},effects:[],cues:[]};},cfg.pose[i]);
  await guest.keyboard.press('Key'+key.toUpperCase());
  if(i===2){
   await one(host,r=>r==='rock'?G.players[1].rockGuard>G.frame:G.players[1].arCover?.b>0,role);
   await host.keyboard.press('KeyJ');
  }
  const victim=i===2?1:0;
  await both((kind,j)=>localEvidence.effects.includes(kind)&&G.players[j].hp<250,cfg.fx[i],victim);
  await both(required=>required.every(x=>localEvidence.painted[x]>0&&localEvidence.image[x]),cfg.pose[i]);
  await both(()=>G.players[1].state==='idle'&&!pvpCinematicView());
  const data=await Promise.all(pages.map(p=>p.evaluate(j=>({hp:G.players[j].hp,...localEvidence}),victim)));
  assert.equal(Math.round(data[0].hp*10)/10,data[1].hp,role+' '+key+' HP mismatch');
  const cue=i===3?'beam':i===4?'ult':null;
  if(cue)assert.deepEqual(data.map(v=>v.cues.map(c=>c.slot)),[[cue],[cue]]);
  else assert.deepEqual(data.map(v=>v.cues),[[],[]]);
  if(cue)assert.equal(data[0].cues[0].id,data[1].cues[0].id);
  data.forEach((v,k)=>Object.entries(v.image).forEach(([name,img])=>fs.writeFileSync(path.join(out,key+'-'+(k?'guest':'host')+'-'+name+'.jpeg'),Buffer.from(img.split(',')[1],'base64'))));
  rows[key]={victim,hostHP:data[0].hp,guestHP:data[1].hp,art:data.map(v=>Object.fromEntries(cfg.pose[i].map(k=>[k,v.painted[k]]))),cue,FX:cfg.fx[i]};
  console.log(key,JSON.stringify(rows[key]));
 }
 const fExit=await host.evaluate(()=>window.fExit);assert.deepEqual(fExit,role==='rock'?{rkDrop:15}:{arLift:17});
 assert.deepEqual(errors,[]);assert.deepEqual(offsite.filter(u=>u!=='https://smog-city-relay.smogcity.workers.dev/turn'),[]);
 fs.writeFileSync(path.join(out,'result.json'),JSON.stringify({role,localhostHttpOnly:true,blockedTurnRequests:offsite.length,fExit,keySource:'guest Q E R F I; host J for R',rows},null,2));
 }finally{for(const p of pages)await p.evaluate(()=>netLeave()).catch(()=>{});await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
