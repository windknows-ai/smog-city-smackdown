const assert=require('node:assert/strict'),pw=require('puppeteer-core'),path=require('node:path'),fs=require('node:fs');
(async()=>{
 const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const page=await b.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.evaluateOnNewDocument(()=>requestAnimationFrame=()=>1);
  await page.goto(process.argv[2]||'http://127.0.0.1:53083/index.html');
  assert(await page.evaluate(()=>!!globalThis.CURIE_ART),'Curie authored kit missing');
  await page.waitForFunction(()=>CURIE_ART.ready(),{timeout:10000});
  const answer=await page.evaluate(()=>{
   const check=(v,m)=>{if(!v)throw Error(m);},rows=[],frames={},m=CURIE_ART.mode;
   function init(pvp,x=300,ex=x+30,ey=null){
    toTitle();startTraining('curie',pvp);
    Object.assign(G.training,{level:1,invincible:false,sparring:false,noCooldown:false,unlimitedEnergy:false,collapsed:true});
    const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
    ey??=y;
    Object.assign(p,{x,y,z:0,face:1,state:'idle',inv:0});
    Object.assign(e,{x:ex,y:ey,z:0,inv:0,state:'idle',hp:950,maxHp:950,rad:0,radT:0});
    const tick=()=>{Object.assign(e,{x:ex,y:ey,z:0,vx:0,vy:0,vz:0,inv:0,guard:0,state:'idle'});step();};
    const fire=s=>{p.meter=s==='ult'?ultCost(1,p):s==='beam'?50:0;p.buf[s]=5;tick();if(!pvpCinematicView())p.buf[s]=0;};
    return {p,e,y,tick,fire};
   }
   for(const pvp of [false,true])for(const s of ['gale','root','vac','beam','ult']){
    const {p,e,tick,fire}=init(pvp,300,s==='root'?520:s==='beam'||s==='ult'?605:332);
    if(s==='vac'){p.wet=100;p.burn=100;p.pinUntil=G.frame+100;}
    if(s==='beam'){e.rad=4;e.radT=290;e.radBy=p;}
    const money=s==='ult'?ultCost(1,p):s==='beam'?50:0;p.meter=money;
    const state=()=>[G.frame,G.pvp?.time,p.x,p.meter,e.hp,G.hk.length].join(':');
    const prior=state();fire(s);
    if(pvp&&['beam','ult'].includes(s)){
     check(pvpCinematicView()?.slot===s&&prior===state(),'Curie real PvP cue must hold');
     for(let i=0;i<160&&pvpCinematicView();i++)tick();
    }else check(!pvpCinematicView()&&prior!==state(),'Curie PvE action froze');
    p.buf[s]=0;
    if(['beam','ult'].includes(s))check(p.meter<1,'resource cost changed: '+[pvp,s,p.meter,p.state,p.t,prior,state()]);
    const props=new Set(),poses=new Set(),phases=new Set(),high=[];
    let hp=e.hp,maxRad=0,maxWard=0;
    const draw=ctx.drawImage;
    ctx.drawImage=function(im,...args){
     if(im.src?.endsWith('curie-acts.webp'))poses.add(args[0]/args[2]);
     if(im.src?.endsWith('curie-props.webp'))props.add(args[0]/args[2]);
     return draw.call(this,im,...args);
    };
    try{
     const wanted={gale:[1,4,10,22,29,35,41],root:[1,2,11,19,37,51,67,71,100],vac:[2,7,17,22,110,175],beam:[2,7,11,17,23,31],ult:[1,15,42,46,61,65,70,78]}[s];
     for(let i=1;i<=190;i++){
      tick();maxRad=Math.max(maxRad,e.rad||0);maxWard=Math.max(maxWard,p.apronT||0);
      for(const o of G.hk)if(['ghost','flaskfly','pool','nobel'].includes(o.kind)&&o.by===p){
       const q=unpackSkillFx(packSkillFx(o));check(q.kind===o.kind&&q.a===Math.round(o.a*10)/10,'published wire drift');
       if(o.kind==='nobel')phases.add(o.a);
      }
      if(e.hp<hp-2.8){high.push([i,Math.round((hp-e.hp)*100)/100,G.hk.filter(o=>o.by===p&&(['ghost','pool','nobel'].includes(o.kind))).map(o=>[o.kind,o.a,o.t])]);}
      hp=e.hp;
      if(wanted.includes(i)){G.flash=G.hurtFlash=G.wipe=0;render();frames[(pvp?'pvp':'pve')+'-'+s+'-'+i]=ctx.canvas.toDataURL();}
     }
    }finally{ctx.drawImage=draw;}
    check(props.size>=1&&poses.size>=2,'painted props/body missing '+s+': '+JSON.stringify({props:[...props],poses:[...poses]}));
    if(s==='gale')check(p.x>435&&maxRad>=2&&high[0]?.[2].some(o=>o[0]==='ghost'&&o[2]===30),'Q real blink or starting-site blast timing changed '+JSON.stringify(high));
    if(s==='root')check(e.hp<948&&maxRad>=2&&G.hk.some(o=>o.kind==='pool'&&o.x===520&&o.r===80),'E real field missing '+e.hp+' '+maxRad);
    if(s==='vac')check(maxWard>=177&&p.apronT===0&&!p.wet&&!p.burn&&!pinned(p)&&maxRad===4&&phases.has(m.ward),'R real cleanse/armor/stack changed '+JSON.stringify({maxWard,maxRad,ph:[...phases]}));
    if(s==='beam')check(high.some(o=>o[2].some(f=>f[1]===m.spend))&&e.rad===0,'F actual cashout missing '+JSON.stringify(high));
    if(s==='ult')check(high.some(o=>o[2].some(f=>f[1]===m.ultHit))&&e.rad===0&&maxRad===5,'U actual mark then authoritative cashout missing '+JSON.stringify(high));
    rows.push({s,pvp,maxWard,maxRad,hp:e.hp,phases:[...phases],props:[...props],poses:[...poses],high});
   }
   const layer=[];
   for(const pvp of [false,true]){
    const {p,e,y,tick,fire}=init(pvp,300,680);fire('root');
    for(let i=0;i<70&&!G.hk.some(o=>o.kind==='pool'&&o.t===9);i++)tick();
    const o=G.hk.find(o=>o.kind==='pool');check(o?.t===9,'pool did not deploy');
    const events=[],ell=ctx.ellipse,dr=ctx.drawImage,body=drawPlayer,tag=drawPlayerTag;
    ctx.ellipse=function(x,y,rx,ry,...a){if(x===o.x&&y===o.y&&rx===o.r+fw(e)*.3&&ry===rx/2.2)events.push('bound');return ell.call(this,x,y,rx,ry,...a);};
    ctx.drawImage=function(im,...a){if(im.src?.endsWith('curie-props.webp'))events.push('prop'+a[0]/a[2]);return dr.call(this,im,...a);};
    drawPlayer=function(q,...a){if(q===p)events.push('body');return body(q,...a);};
    drawPlayerTag=function(q,...a){if(q===p)events.push('hud');return tag(q,...a);};
    try{G.flash=G.hurtFlash=G.wipe=0;render();}finally{ctx.ellipse=ell;ctx.drawImage=dr;drawPlayer=body;drawPlayerTag=tag;}
    for(let i=0;i<61;i++)tick();
    check(e.hp===950&&!e.rad,'E damaged opponent outside drawn boundary');
    check(events.indexOf('bound')>=0&&events.indexOf('bound')<events.indexOf('body')&&events.indexOf('prop2')<events.indexOf('body')&&events.indexOf('prop1')>events.indexOf('body')&&events.indexOf('prop1')<events.indexOf('hud'),'E ground/liquid/body/dripping glass/HUD order wrong '+events);
    layer.push({pvp,events});
    const ward=init(pvp);ward.fire('vac');for(let i=0;i<6;i++)ward.tick();
    const got=sigOf(ward.p).hurt(ward.p,20);check(got===10,'R did not give half damage');ward.p.apronT=0;
    check(sigOf(ward.p).hurt(ward.p,20)===20,'R protected after expiration');
   }
   for(const key of ['none','left']){
    const a=init(false);a.fire('root');
    if(key==='left')devPress(DEV.solo,key);
    for(let i=0;i<35&&!G.hk.some(o=>o.kind==='flaskfly');i++)a.tick();
    const fly=G.hk.find(o=>o.kind==='flaskfly');
    if(key==='left')devRelease(DEV.solo,key);
    check(fly?.a===a.p.x+(key==='none'?220:155),'E short option does not preserve neutral or direction '+fly?.a);
   }
   const upgrades={};
   for(const slot of ['gale','root','vac','beam']){
    const {p,e,tick,fire}=init(false,300,slot==='root'?520:363);
    G.training.level=3;
    if(slot==='beam')radAdd(p,e,5);
    fire(slot);
    const direct=[],rises=[];
    let hp=e.hp,span=0,pulses=0,wasPulse=false;
    for(let i=0;i<273;i++){
     tick();
     const origin=G.hk.find(q=>q.kind==='ghost'),field=G.hk.find(q=>q.kind==='pool'),pulse=G.hk.some(q=>q.a===m.pulse);
     if(origin&&(origin.t===30||origin.t===70)&&e.hp<hp)direct.push(origin.t);
     if(field)span=Math.max(span,field.r);
     if(pulse&&!wasPulse)pulses++;
     if(slot==='beam'&&G.hk.some(q=>q.a===m.spend)&&!rises.length)rises.push(e.rad,e.radT);
     wasPulse=pulse;hp=e.hp;
    }
    if(slot==='gale')check(direct.join()==='30,70','L3 Q double-blast regress '+direct);
    if(slot==='root')check(span>147&&span<170,'L3 E native growing pool regress '+span);
    if(slot==='vac')check(pulses===4&&p.apronT===0,'L3 R timed pulses regress '+pulses);
    if(slot==='beam')check(rises[0]===2&&rises[1]===300,'L3 F did not leave two fresh stacks '+rises);
    upgrades[slot]={direct,span,pulses,rises};
   }
   const c=document.createElement('canvas');c.width=960;c.height=540;const g=c.getContext('2d'), p={x:235,y:405,z:0,cls:'curie',face:1};
   for(const slot of ['beam','ult'])for(const t of [.1,.3,.53,.72,.88]){
    g.clearRect(0,0,960,540);CINE_ART.curie(p,{slot,progress:t},g);
    const alpha=()=>g.getImageData(650,210,1,1).data[3];
    if(slot==='beam'){check(!alpha(),'F emitted a global film');CINE_F_LOCAL.curie(p,{slot,progress:t},g);check(!alpha(),'F paints far from actor');}
    else check(alpha()>60,'U authored film missing');
    frames['cine-'+slot+'-'+t]=c.toDataURL();
   }
   return {rows,layer,frames,upgrades};
  });
  if(process.env.CURIE_SHOTS){fs.mkdirSync(process.env.CURIE_SHOTS,{recursive:true});for(const [k,s] of Object.entries(answer.frames))fs.writeFileSync(path.join(process.env.CURIE_SHOTS,k+'.png'),Buffer.from(s.split(',')[1],'base64'));}
  assert.deepEqual(errors,[]);console.log('PASS Curie five native skills in PvE and PvP, normal local F/title, original U timing, native hit boundaries and layers');console.log(JSON.stringify(answer.rows));console.log(JSON.stringify(answer.layer));console.log('PASS Curie all L3 native variants '+JSON.stringify(answer.upgrades));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
