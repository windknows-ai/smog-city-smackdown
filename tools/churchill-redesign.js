const assert=require('node:assert/strict'),pw=require('puppeteer-core'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',err=>errors.push(err.message));
  await page.evaluateOnNewDocument(()=>requestAnimationFrame=()=>1);
  await page.goto(process.argv[2]||'http://127.0.0.1:53085/index.html');
  assert(await page.evaluate(()=>!!globalThis.CC_CIVIC),'Churchill authored kit missing');
  await page.waitForFunction(()=>CC_CIVIC.ready());
  const proof=await page.evaluate(()=> {
   const check=(v,msg)=>{if(!v)throw Error(msg);},rows=[],m=CC_CIVIC.mode;
   const metrics=(p,e)=>[p.x,e.hp,p.meter,G.frame,G.pvp?.time,G.hk.length].join('/');
   function init(pvp,dx=80,dy=0,x=225){
    toTitle();startTraining('churchill',pvp);
    Object.assign(G.training,{level:1,invincible:false,sparring:false,noCooldown:false,unlimitedEnergy:false,collapsed:true});
    const p=G.players[0],e=G.training.target,y=(GT+GB)/2,ex=x+dx,ey=y+dy;
    Object.assign(p,{x,y,z:0,face:1,state:'idle',inv:0});
    Object.assign(e,{x:ex,y:ey,z:0,inv:0,state:'idle',hp:950,maxHp:950});
    const tick=()=>{Object.assign(e,{x:ex,y:ey,z:0,vx:0,vy:0,vz:0,inv:0,guard:0,state:'idle'});step();};
    const fire=s=>{p.buf[s]=5;tick();if(!pvpCinematicView())p.buf[s]=0;};
    return {p,e,y,tick,fire};
   }
   window.ccFixture=init;
   for(const pvp of [false,true])for(const s of ['gale','root','vac','beam','ult']){
    const a=init(pvp,s==='root'?305:s==='ult'?390:82),{p,e,tick,fire}=a;
    p.meter=s==='ult'?ultCost(1,p):s==='beam'?50:0;
    const old=metrics(p,e);fire(s);
    if(pvp&&['beam','ult'].includes(s)){
     check(pvpCinematicView()?.slot===s&&old===metrics(p,e),'PvP presentation changed fight clock');
     for(let i=0;i<150&&pvpCinematicView();i++)tick();
    }else check(!pvpCinematicView()&&old!==metrics(p,e),'native skill incorrectly froze');
    p.buf[s]=0;
    if(['beam','ult'].includes(s))check(p.meter<1,'base energy cost changed '+p.meter);
    const skin=new Set(),uses=new Set(),fx=[],hits=[],prev=new Set();let hp=e.hp,maxns=0,boost=1,wardProof=false,counter=0;
    const original=ctx.drawImage;
    ctx.drawImage=function(im,...args){
     if(im.src?.endsWith('churchill-acts.webp'))skin.add(args[0]/args[2]);
     if(im.src?.endsWith('churchill-props.webp'))uses.add(args[0]/args[2]);
     return original.call(this,im,...args);
    };
    try{
     G.flash=G.hurtFlash=G.wipe=0;render();
     for(let i=0;i<173;i++){
      tick();
      maxns=Math.max(maxns,(p.nsT||0)-G.frame);boost=Math.max(boost,sigOf(p).dmg(p));
      for(const o of G.hk.filter(o=>o.by===p&&(o.kind==='bark'||o.kind==='vblade'))){
       const row=unpackSkillFx(packSkillFx(o));check(o.kind===row.kind&&o.a===row.a,'wire deduced wrong kind/mode');
       if(!prev.has(o)){prev.add(o);fx.push([o.kind,o.a,o.r,o.b]);}
      }
      if(e.hp<hp){hits.push([i,p.t,Number((hp-e.hp).toFixed(2))]);hp=e.hp;}
      if(s==='vac'&&p.nsT>G.frame&&i===28){
       const stay=p.hp;p.hp=2;wardProof=sigOf(p).preHurt(p,500)==='hit'&&p.hp===1&&p.inv>=12;p.hp=stay;
      }
      if(s==='ult'&&(e.hardStun>G.frame||e.stun>20))counter++;
      if([1,4,7,11,16,21,27,34,41,48,56,66,78,93].includes(i)){
       G.flash=G.hurtFlash=G.wipe=0;render();
      }
     }
    }finally{ctx.drawImage=original;}
    check(skin.size>=2&&uses.size>=1,'painted motion missing '+JSON.stringify({s,pvp,skin:[...skin],uses:[...uses]}));
    if(s==='gale')check(hits.length===1&&p.x===480&&fx.some(v=>v[1]===m.chargeHit),'Q native single hit or 17 stepping frames changed '+JSON.stringify({x:p.x,hits,fx}));
    if(s==='root')check(hits.length>=1&&fx.filter(v=>v[0]==='vblade').length===2,'E shards do not intersect at native damage '+JSON.stringify({hits,fx}));
    if(s==='vac')check(wardProof&&maxns===180&&hits.length===0&&fx.some(v=>v[1]===m.clash),'R floor, duration or deflection missing '+JSON.stringify({wardProof,maxns,hits,fx}));
    if(s==='beam')check(fx.filter(v=>v[1]===m.combo).map(v=>v[2]).join()==='1,2,3,4'&&hits.length>=2,'F four actual sequences not found '+JSON.stringify({hits,fx}));
    if(s==='ult')check(boost===1.3&&counter>65&&hits.length===1&&fx.some(v=>v[1]===m.echo),'U stun, impact or 30% buff missing '+JSON.stringify({hits,fx,boost,counter}));
    rows.push({s,pvp,hits,fx,poses:[...skin],props:[...uses],boost,maxns,counter});
   }
   const geometry=[];
   for(const pvp of [false,true]){
    const q=init(pvp,82,48),{p,e,tick,fire}=q;fire('gale');
    for(let i=0;i<7;i++)tick();
    const dr=ctx.drawImage,fill=ctx.strokeRect,body=drawPlayer,tag=drawPlayerTag,order=[];
    ctx.strokeRect=function(x,y,w,h){if(y===p.y-40&&h===80)order.push('actual Q bound');return fill.call(this,x,y,w,h);};
    ctx.drawImage=function(im,...a){if(im.src?.endsWith('churchill-props.webp'))order.push('prop'+a[0]/a[2]);return dr.call(this,im,...a);};
    drawPlayer=function(q,...a){if(q===p)order.push('fighter');return body(q,...a);};drawPlayerTag=function(q,...a){if(q===p)order.push('HUD');return tag(q,...a);};
    try{G.flash=G.hurtFlash=G.wipe=0;render();}finally{ctx.strokeRect=fill;ctx.drawImage=dr;drawPlayer=body;drawPlayerTag=tag;}
    check(order.indexOf('actual Q bound')>-1&&order.indexOf('prop0')<order.indexOf('fighter')&&order.indexOf('prop5')>order.indexOf('fighter')&&order.indexOf('prop5')<order.indexOf('HUD'),'Q prop visibility/footprint order wrong '+order);
    for(let i=0;i<34;i++)tick();check(e.hp===950,'Q hit outside actual Y=40 corridor');
    geometry.push({pvp,order});
   }
   for(const key of ['none','down']){
    const a=init(false,435);a.fire('root');
    if(key==='down')devPress(DEV.solo,'down');
    for(let i=0;i<22&&!G.hk.some(o=>o.kind==='vblade');i++)a.tick();
    if(key==='down')devRelease(DEV.solo,'down');
    const sh=G.hk.filter(o=>o.kind==='vblade');
    check(sh.length===2&&sh.every(o=>o.vx===12&&o.life===60&&Math.abs(o.vy)===(key==='down'?0:1.6)),'E choice did not keep base vx/range');
    geometry.push({key,vel:sh.map(o=>o.vy)});
   }
   {
    const a=init(false,305);a.fire('root');
    for(let i=0;i<15;i++)a.tick();
    const candidate=G.hk.find(o=>o.kind==='vblade'),events=[];
    check(candidate?.r===14,'E physical strike radius lost on renderer wire');
    const sc=ctx.strokeRect,dr=ctx.drawImage,body=drawPlayer,tag=drawPlayerTag;
    ctx.strokeRect=function(x,y,w,h){if(y===candidate.y-36&&h===72&&w===2*(14+fw(a.e)*.5))events.push('E bound');return sc.call(this,x,y,w,h);};
    ctx.drawImage=function(i,...d){if(i.src?.endsWith('churchill-props.webp')&&d[0]/d[2]===1)events.push('E wedge');return dr.call(this,i,...d);};
    drawPlayer=function(p,...d){if(p===a.p)events.push('fighter');return body(p,...d);};
    drawPlayerTag=function(p,...d){if(p===a.p)events.push('HUD');return tag(p,...d);};
    try{render();}finally{ctx.strokeRect=sc;ctx.drawImage=dr;drawPlayer=body;drawPlayerTag=tag;}
    check(events.indexOf('E bound')>-1&&events.indexOf('E bound')<events.indexOf('fighter')&&events.indexOf('E wedge')>events.indexOf('fighter')&&events.indexOf('E wedge')<events.indexOf('HUD'),'E obscured or lost original rectangle '+events);
    geometry.push({E:events});
   }
   {
    const a=init(false,213);G.training.level=3;a.p.meter=50;a.fire('beam');
    for(let i=0;i<66;i++)a.tick();
    check(a.e.hp<950&&a.e.hp>938,'L3 F outer rumble should hit outside punch radius with its own 10 base damage: '+a.e.hp);
    const u=init(false,670);u.p.meter=ultCost(1,u.p);u.fire('ult');
    for(let i=0;i<86;i++)u.tick();
    check(u.e.hp===950&&!u.e.stun&&u.p.fhT>G.frame+430,'Ult reached outside native 640 range or missed its self buff');
   }
   const c=document.createElement('canvas');c.width=960;c.height=540;const g=c.getContext('2d');
   const p={x:240,y:420,z:0,face:1,cls:'churchill'};
   for(const t of [.14,.4,.65,.86]){
    g.clearRect(0,0,960,540);CINE_ART.churchill(p,{slot:'beam',progress:t},g);CINE_F_LOCAL.churchill(p,{slot:'beam',progress:t},g);
    check(!g.getImageData(700,210,1,1).data[3],'F put a film on the board');
    g.clearRect(0,0,960,540);CINE_ART.churchill(p,{slot:'ult',progress:t},g);
    check(g.getImageData(700,210,1,1).data[3]>90&&g.globalAlpha===1&&g.getTransform().isIdentity,'U original film missing/leaked state');
   }
   return {rows,geometry};
  });
  if(process.env.CC_SHOTS){
   fs.mkdirSync(process.env.CC_SHOTS,{recursive:true});
   const canvas=await page.$('canvas');
   for(const [k,n,dx] of [['gale',9,80],['root',15,300],['vac',110,80],['beam',20,80],['ult',40,390],['ult',66,390]]){
    await page.evaluate((k,n,dx)=>{const a=ccFixture(false,dx);a.p.meter=k==='ult'?ultCost(1,a.p):k==='beam'?50:0;a.fire(k);for(let i=0;i<n;i++)a.tick();G.flash=G.hurtFlash=G.wipe=0;render();},k,n,dx);
    await canvas.screenshot({path:path.join(process.env.CC_SHOTS,k+'-'+n+'.jpg'),type:'jpeg',quality:85});
   }
   for(const t of [.2,.43,.63,.82]){
    await page.evaluate(t=>{ctx.clearRect(0,0,W,H);CINE_ART.churchill(G.players[0],{slot:'ult',progress:t},ctx);},t);
    await canvas.screenshot({path:path.join(process.env.CC_SHOTS,'movie-'+t+'.jpg'),type:'jpeg',quality:85});
   }
  }
  assert.deepEqual(errors,[]);console.log('PASS Churchill actual five skills PvE/PvP, native tradeoffs, E lanes, current hit footprint, native body/foreground/HUD, fixed F and new U film');console.log(JSON.stringify(proof));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
