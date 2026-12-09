const assert=require('node:assert/strict'),pw=require('puppeteer-core'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
 args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
 const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>1);
 await p.goto(process.argv[2]||'http://127.0.0.1:52071/index.html');
 assert(await p.evaluate(()=>!!globalThis.GUAN_ART),'Guan Yu painted module not loaded');
 await p.waitForFunction(()=>GUAN_ART.ready()&&GUAN_ART.railReady(),{timeout:10000});
 const result=await p.evaluate(()=>{
  const check=(v,m)=>{if(!v)throw Error(m);};
  const report=[],frames={};
  for(const pvp of [false,true])for(const slot of ['gale','root','vac','beam','ult']){
   toTitle();startTraining('guanyu',pvp);G.flash=0;G.wipe=0;
   Object.assign(G.training,{level:1,invincible:false,noCooldown:false,unlimitedEnergy:false,collapsed:true,sparring:false});
   const a=G.players[0],b=G.training.target,x=252,y=(GT+GB)/2,ex=x+(slot==='ult'?100:135);
   Object.assign(a,{x,y,z:0,face:1,state:'idle',inv:0,meter:slot==='beam'?50:slot==='ult'?ultCost(1,a):0});
   Object.assign(b,{x:ex,y,z:0,inv:0,state:'idle',hp:950,maxHp:950});
   const tick=()=>{
    const beat=slot==='ult'?G.hk.find(o=>o.kind==='gy-ring'&&o.z>=31&&o.z<=33&&o.t===21+(o.z-31)*26):null;
    Object.assign(b,{x:beat?.x??ex,y,z:0,vx:0,vy:0,vz:0,inv:0,guard:0,state:'idle'});step();
   };
   const state=()=>[G.frame,G.pvp?.time,a.x,a.hp,a.meter,b.x,b.hp,G.hk.length].join('/');
   const before=state();
   a.buf[slot]=5;tick();
   if(pvp&&['beam','ult'].includes(slot)){
    check(pvpCinematicView()?.slot===slot&&state()===before,'must hold combat, '+slot);
    while(pvpCinematicView())tick();
   }else check(!pvpCinematicView()&&state()!==before,'PvE/non-cinematic cast must advance: '+slot);
   a.buf[slot]=0;
   if(['beam','ult'].includes(slot))check(a.meter===0,'wrong initial resource cost: '+slot);
   const seen=new Set(),props=new Set(),rails=new Set(),hits=[],phases=[],draw=ctx.drawImage;
   ctx.drawImage=function(im,...args){if(im.src?.endsWith('gy-acts.webp'))seen.add(Math.round(args[0]/args[2]));
    if(im.src?.endsWith('gy-props.webp'))props.add(Math.round(args[0]/args[2]));
    if(im.src?.endsWith('gy-gate-rail.webp'))rails.add(args[0]/args[2]);return draw.call(this,im,...args);};
   let ward=0,pin=false;
   const picks={gale:[2,7,10,17],root:[2,10,19,27],vac:[2,6,16,27],beam:[4,9,16,33,38,45,62,105],ult:[18,49,64,73,78,82,106,143]}[slot];
   try{
    for(let i=1;i<=242;i++){
     const hp=b.hp;tick();ward=Math.max(ward,a.barrier);pin=pin||b.pinUntil>G.frame;
     for(const o of G.hk.filter(o=>o.kind.startsWith('gy-')))if(!phases.includes(o.z)){
       phases.push(o.z);
       const packet=unpackSkillFx(packSkillFx(o));check(packet.kind===o.kind&&packet.z===o.z&&packet.t===o.t,'wire lost Guan phase '+JSON.stringify([pvp,slot,o.kind,o.z,o.t,packet.kind,packet.z,packet.t,packSkillFx(o)]));
     }
     if(b.hp<hp)hits.push([i,Math.round((hp-b.hp)*100)/100]);
     if(picks.includes(i)){G.flash=0;render();frames[(pvp?'pvp':'pve')+'-'+slot+'-'+i]=ctx.canvas.toDataURL();}
    }
   }finally{ctx.drawImage=draw;}
   check(seen.size>=2,'two real cast poses missing '+slot+' '+[...seen]);check(props.size>=1,'real painted prop missing '+slot);
   if(slot==='gale')check(a.x===x+105&&hits.length===1&&!pin,'Q must move 105 and strike only landing');
   if(slot==='root')check(a.x===x&&hits.length===1&&pin,'E must launch single real moving hit and pin');
   if(slot==='vac')check(ward===(pvp?10:16)&&hits.length===0,'R must give live shield but no damage by itself');
   if(slot==='beam')check(hits.length===1&&!pin&&rails.has(0)&&rails.has(1),'F must land one hit, draw both rail states, and leave a stationary enemy unpinned');
   if(slot==='ult')check(ward===(pvp?9:15)&&hits.length===(pvp?2:3)&&[31,32,33].every(k=>phases.includes(k)),'Ultimate must shield and hit actual marked lane '+JSON.stringify({pvp,hits,ward,phases}));
   report.push({pvp,slot,hits,ward,pin,poses:[...seen],props:[...props],phases});
  }
  for(const distance of [90,190]){
   toTitle();startTraining('guanyu',true);
   const a=G.players[0],b=G.training.target,y=(GT+GB)/2;
   Object.assign(G.training,{invincible:false,noCooldown:false,sparring:false});
   Object.assign(a,{x:280,y,z:0,state:'idle',inv:0});
   Object.assign(b,{x:280+distance,y,z:0,state:'idle',inv:0});
   a.buf.vac=5;step();a.buf.vac=0;for(let i=0;i<9;i++)step();
   check(a.barrier===10,'fixture ward failed to launch');
   a.inv=0;
   hitPvP(a,{by:b,dmg:22,reflected:true,el:'steel',hs:0,kb:0,stun:0},-1);
   for(let i=0;i<10;i++)step();
   check(a.barrier===0&&G.hk.some(o=>o.z===25&&o.by===a),'real counter shield depletion does not draw shatter');
   check(distance===90?b.stun>0:!b.stun,'only an in-range actual PvP breaker may be stunned');
  }
  const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;const g=canvas.getContext('2d');
  const mounted=new Set(), paint=g.drawImage;
  g.drawImage=function(im,...args){
   if(im.src?.endsWith('gy-riders.webp'))mounted.add(args[0]/args[2]);
   return paint.call(this,im,...args);
  };
  for(const slot of ['beam','ult'])for(const t of [0,.19,.42,.61,.81,1]){
   const actor={cls:'guanyu',face:1,x:280,y:413},cue={slot,progress:t};
   g.clearRect(0,0,960,540);CINE_ART.guanyu(actor,cue,g);
   if(slot==='beam'){
    check(!g.getImageData(480,270,1,1).data[3],'F painted outside the fight');
    CINE_F_LOCAL.guanyu(actor,cue,g);
    const values=g.getImageData(438,397,4,32).data;
    const visible=values.some((v,i)=>i%4===3&&v>20);
    check(visible===(t!==0&&t!==1),'F must show one precise crossbar at the real crossing coordinate');
   }else{
    const a=g.getImageData(480,270,1,1).data[3];check((t!==0&&t!==1)?a>80:a===0,'empty or blocked Ultimate transition: '+t);
   }
   check(g.globalAlpha===1&&g.getTransform().isIdentity,'cine leaked canvas state');
   frames['cine-'+slot+'-'+t]=canvas.toDataURL();
  }
  check(mounted.size===2,'mounted film needs both painted gallop frames');
  check(frames['cine-beam-0.61']!==frames['cine-ult-0.61'],'distinct scenes must not render same');
  return {frames,report};
 });
 if(process.env.GY_SHOTS){fs.mkdirSync(process.env.GY_SHOTS,{recursive:true});for(const [n,d] of Object.entries(result.frames))fs.writeFileSync(path.join(process.env.GY_SHOTS,n+'.png'),Buffer.from(d.split(',')[1],'base64'));}
 assert.deepEqual(errors,[]);console.log('PASS Guan Yu native five moves / both rulesets, clock, art, wire phases and film keyframes');console.log(JSON.stringify(result.report));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});