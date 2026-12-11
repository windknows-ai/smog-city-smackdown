const assert=require('node:assert/strict'),pw=require('puppeteer-core'),path=require('node:path'),fs=require('node:fs');
(async()=>{
 const browser=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
 args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.evaluateOnNewDocument(()=>requestAnimationFrame=()=>1);await page.goto(process.argv[2]||'http://127.0.0.1:52073/index.html');
  assert(await page.evaluate(()=>!!globalThis.LUBU_ART),'Lü Bu authored kit missing');
  await page.waitForFunction(()=>LUBU_ART.ready(),{timeout:10000});
  const data=await page.evaluate(()=>{
   const check=(v,m)=>{if(!v)throw Error(m);},frames={},rows=[];
   for(const pvp of [false,true])for(const slot of ['gale','root','vac','beam','ult']){
    toTitle();startTraining('lubu',pvp);G.flash=0;G.wipe=0;
    Object.assign(G.training,{level:1,invincible:false,noCooldown:false,unlimitedEnergy:false,collapsed:true,sparring:false});
    const a=G.players[0],b=G.training.target,y=(GT+GB)/2,x=385,dx=slot==='gale'?110:slot==='root'?100:110;
    Object.assign(a,{x,y,z:0,face:1,state:'idle',inv:0,meter:slot==='beam'?50:slot==='ult'?ultCost(1,a):0,sigK:0});
    Object.assign(b,{x:x+dx,y,z:0,inv:0,state:'idle',hp:950,maxHp:950});
    const modes=LUBU_ART.mode;
    const before=()=>[G.frame,G.pvp?.time,a.x,a.y,a.hp,a.meter,b.hp,G.hk.length].join(':');
    const tick=()=>{
     const act=slot==='ult'?G.hk.find(o=>o.z===modes.ultFirst&&o.t===21||o.z===modes.ultBack&&o.t===47||o.z===modes.ultEnd&&o.t===70):null;
     Object.assign(b,{x:act?(act.z===modes.ultEnd?act.x:act.x+act.a*107):x+dx,y,z:0,inv:0,state:'idle',guard:0,vx:0,vy:0,vz:0});step();
    };
    const f=before();a.buf[slot]=5;tick();
    if(pvp&&['beam','ult'].includes(slot)){
     check(pvpCinematicView()?.slot===slot&&before()===f,'PvP clock not held for '+slot);
     while(pvpCinematicView())tick();
    }else check(!pvpCinematicView()&&before()!==f,'PvE must not hold for '+slot);
    a.buf[slot]=0;
    if(['beam','ult'].includes(slot))check(a.meter===0,'F/Ult consumed wrong energy: '+slot);
    const old=ctx.drawImage,poses=new Set(),props=new Set(),phases=[],hits=[];
    ctx.drawImage=function(im,...args){if(im.src?.endsWith('lb-acts.webp'))poses.add(Math.round(args[0]/args[2]));if(im.src?.endsWith('lb-props.webp'))props.add(Math.round(args[0]/args[2]));return old.call(this,im,...args);};
    const picks={gale:[1,4,7,14],root:[3,10,14,21],vac:[3,9,14,25],beam:[4,10,15,29,42,47],ult:[19,51,65,76,83,103,124,136]}[slot];
    let armed=false;
    try{
     for(let i=1;i<=205;i++){
      const hp=b.hp;tick();armed=armed||a.sigT>G.frame;
      if(b.hp<hp)hits.push([i,Math.round((hp-b.hp)*100)/100,G.hk.find(o=>o.z===modes.fracture)?.t]);
      for(const o of G.hk.filter(o=>o.kind.startsWith('lb-')))if(!phases.includes(o.z)){
       phases.push(o.z);const row=unpackSkillFx(packSkillFx(o));check(row.kind===o.kind&&row.z===o.z,'old FX wire index or integer phase changed');
      }
      if(i<=23&&!picks.includes(i)){G.flash=0;render();}
      if(a.state==='cast'||a.state==='ult') HERO_ACT_POSE.lubu(a);
      if(picks.includes(i)){G.flash=0;render();frames[(pvp?'pvp':'pve')+'-'+slot+'-'+i]=ctx.canvas.toDataURL();}
     }
    }finally{ctx.drawImage=old;}
    check(poses.size>=2&&props.size>=1,slot+' missing native art '+JSON.stringify([...poses,...props]));
    if(slot==='gale')check(a.x-x===190&&hits.length===1,'Q original rush distance/one target hit changed '+JSON.stringify(hits));
    if(slot==='root')check(hits.length===1&&a.x===x,'E original sweep changed');
    if(slot==='vac')check(armed&&a.sigT<G.frame&&hits.length===0,'R must arm real existing basic window then expire');
    if(slot==='beam')check(hits.length===1&&hits[0][2]===33,'F must hit once at field tick 33');
    if(slot==='ult')check((pvp?hits.length>=2:hits.length===3)&&[modes.ultFirst,modes.ultBack,modes.ultEnd].every(m=>phases.includes(m)),'Ult strikes/cap no longer match baseline '+JSON.stringify(hits));
    rows.push({pvp,slot,poses:[...poses],props:[...props],phases,hits,armed});
   }
   // R remains the short empower window, not a free damage spell. A blocked
   // basic leaves it alone; a genuine unblocked basic spends it.
   function initR(versus){
    toTitle();startTraining('lubu',versus);
    const a=G.players[0],b=G.training.target,y=(GT+GB)/2;
    Object.assign(G.training,{level:3,invincible:false,noCooldown:false,unlimitedEnergy:false,sparring:false});
    Object.assign(a,{x:354,y,z:0,state:'idle',inv:0});Object.assign(b,{x:410,y,z:0,face:-1,inv:0,state:'idle'});
    a.buf.vac=5;step();a.buf.vac=0;for(let i=0;i<8;i++)step();
    return [a,b];
   }
   const [upgraded]=initR(false);
   check(upgraded.barrier===7&&upgraded.sigT>G.frame,'PvE R level three must give real shield and active window');
   const [a,b]=initR(true);
   check(a.barrier===0&&a.sigT>G.frame,'PvP must retain level-one R without extra shield');
   const slot=a.sigT;
   b.guard=9;b.inv=0;hitPvP(b,{by:a,id:'L1',dmg:3,hs:0,stun:0,el:'steel'},1);
   check(a.sigT===slot&&!G.hk.some(o=>o.z===LUBU_ART.mode.spent),'blocked hit consumed R window');
   b.guard=0;b.inv=0;b.state='idle';hitPvP(b,{by:a,id:'L1',dmg:3,hs:0,stun:0,el:'steel'},1);
   check(a.sigT===0&&G.hk.some(o=>o.z===LUBU_ART.mode.spent),'clean hit did not spend R window');
   const c=document.createElement('canvas');c.width=960;c.height=540;const g=c.getContext('2d');
   for(const slot of ['beam','ult'])for(const t of [0,.19,.39,.58,.78,.87,1]){
    g.clearRect(0,0,960,540);
    const actor={cls:'lubu',x:300,y:408,z:0,face:1},cue={progress:t,slot};
    CINE_ART.lubu(actor,cue,g);
    if(slot==='beam'){
     check(g.getImageData(0,0,960,540).data.every((v,i)=>i%4!==3||v===0),'F must never paint a fullscreen layer');
     CINE_F_LOCAL.lubu(actor,cue,g);
     const img=g.getImageData(0,0,960,540).data;let n=0;
     for(let i=3;i<img.length;i+=4)if(img[i]>9){
      n++;const id=(i-3)/4,px=id%960,py=Math.floor(id/960);
      check(px>=actor.x-PT.w*.5-1&&px<=actor.x+270&&Math.abs(py-actor.y)<=43,'F drew outside actual authored line');
     }
     check(t===0||t===1?n===0:n>40,'F local cue must fade in/out and retain telegraph');
    }else{
     const a=g.getImageData(480,280,1,1).data[3];
     check(t===0||t===1?a===0:a>80,'Ultimate must open/close clear and paint all keyframes');
    }
    check(g.getTransform().isIdentity&&g.globalAlpha===1,'movie leaked transforms');
    frames['cine-'+slot+'-'+t]=c.toDataURL();
   }
   check(frames['cine-beam-0.58']!==frames['cine-ult-0.58'],'F and U should be different scenes');
   return {frames,rows};
  });
  if(process.env.LB_SHOTS){fs.mkdirSync(process.env.LB_SHOTS,{recursive:true});for(const [k,d] of Object.entries(data.frames))fs.writeFileSync(path.join(process.env.LB_SHOTS,k+'.png'),Buffer.from(d.split(',')[1],'base64'));}
  assert.deepEqual(errors,[]);console.log('PASS Lü Bu five actual native casts, exact mechanics, stable wire, both rulesets, and 14 rendered cinematic frames');console.log(JSON.stringify(data.rows));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});