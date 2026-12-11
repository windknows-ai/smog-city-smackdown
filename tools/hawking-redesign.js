const assert=require('node:assert/strict'),pw=require('puppeteer-core'),path=require('node:path'),fs=require('node:fs');
(async()=>{
 const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const page=await b.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.evaluateOnNewDocument(()=>requestAnimationFrame=()=>1);await page.goto(process.argv[2]||'http://127.0.0.1:53081/index.html');
  assert(await page.evaluate(()=>!!globalThis.HAW_ART),'Hawking authored kit missing');
  await page.evaluate(()=>warmCombatFighter("hawking")); await page.waitForFunction(()=>HAW_ART.ready()&&SPR.hawking?.naturalWidth,{timeout:10000,polling:75});
  const result=await page.evaluate(()=>{
   const check=(v,m)=>{if(!v)throw Error(m);},rows=[],frames={},mode=HAW_ART.mode;
   function init(pvp,x=300,face=1,ex=x+155){
    toTitle();startTraining('hawking',pvp);
    Object.assign(G.training,{level:1,invincible:false,sparring:false,noCooldown:false,unlimitedEnergy:false,collapsed:true});
    const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x,y,z:0,face,state:'idle',inv:0});
    Object.assign(e,{x:ex,y,z:0,inv:0,state:'idle',hp:950,maxHp:950});
    const tick=()=>{Object.assign(e,{x:ex,y,z:0,vx:0,vy:0,vz:0,inv:0,guard:0,state:'idle'});step();};
    return {p,e,y,tick};
   }
   for(const pvp of [false,true])for(const s of ['gale','root','vac','beam','ult']){
    const {p,e,tick}=init(pvp);
    p.meter=s==='ult'?ultCost(1,p):s==='beam'?50:0;
    const frozen=()=>[G.frame,G.pvp?.time,p.x,p.meter,e.hp,G.hk.length].join(':');
    const initial=frozen();p.buf[s]=5;tick();
    if(pvp&&['beam','ult'].includes(s)){
     check(pvpCinematicView()?.slot===s&&initial===frozen(),'Hawking accepted wrong PvP hold');
     while(pvpCinematicView())tick();
    }else check(!pvpCinematicView()&&initial!==frozen(),'PvE/non- cinematic unexpectedly held');
    p.buf[s]=0;
    if(['beam','ult'].includes(s))check(p.meter===0,'wrong original resource cost '+s);
    let hp0=e.hp,ward=0,root=false,pull=false;
    const hits=[],phase=[],poses=new Set(),props=new Set(),dr=ctx.drawImage;
    ctx.drawImage=function(im,...args){if(im.src?.endsWith('haw-acts.webp'))poses.add(args[0]/args[2]);if(im.src?.endsWith('haw-props.webp'))props.add(args[0]/args[2]);return dr.call(this,im,...args);};
    try{
     const wanted={gale:[3,12,19,23,25,32],root:[3,12,34,70,84,90],vac:[2,8,15,28],beam:[1,3,5,7,9,10,11,12,13,15,27,36,53,98,110],ult:[1,4,16,61,65,89,180,239,244,250,257]}[s];
     for(let i=1;i<=287;i++){
      tick();root=root||e.pinUntil>G.frame;pull=pull||(s==='root'&&G.hk.some(o=>o.z===mode.well&&o.t>10&&o.t<72)&&e.vx>.1);ward=Math.max(ward,p.barrier||0);
      if(e.hp<hp0){hits.push([i,Math.round((hp0-e.hp)*100)/100,G.hk.filter(o=>[mode.lens,mode.well,mode.waveA,mode.waveB,mode.horizon].includes(o.z)).map(o=>[o.z,o.t])]);hp0=e.hp;}
      for(const o of G.hk.filter(o=>['new-well','new-screen'].includes(o.kind)))if(!phase.includes(o.z)){
       const packet=unpackSkillFx(packSkillFx(o));check(packet.kind===o.kind&&packet.z===o.z,'old shared network index or phase changed');phase.push(o.z);
      }
      if(wanted.includes(i)){G.flash=0;G.hurtFlash=0;G.wipe=0;render();frames[(pvp?'pvp':'pve')+'-'+s+'-'+i]=ctx.canvas.toDataURL();}
     }
    }finally{ctx.drawImage=dr;}
    check(poses.size>=(pvp&&s==='ult'?1:2)&&props.size>=1,'authored body/style missing on '+s+' '+[...poses]+' '+[...props]);
    const at=(hit,kind,n)=>hit?.[2].some(([z,t])=>z===kind&&t===n);
    if(s==='gale')check(hits.length===1&&at(hits[0],mode.lens,13)&&root,'Q must hit and pin at lens tick 13');
    if(s==='root')check(hits.length===1&&at(hits[0],mode.well,72)&&pull,'E must pull then hit at well tick 72');
    if(s==='vac')check(hits.length===0&&ward===7,'R must only grant real base shield');
    if(s==='beam')check(hits.length===2&&at(hits[0],mode.waveA,26)&&at(hits[1],mode.waveB,91)&&root,'F original wave cadence or first root changed');
    if(s==='ult'&&!pvp)check(hits.length===1&&!root&&at(hits[0],mode.horizon,180),('PvP collapse on thaw / PvE collapse after 180 frames '+JSON.stringify({pvp,hits,root})));
    rows.push({pvp,s,hits,ward,root,phase,poses:[...poses],props:[...props]});
   }
   const layering=[];
   for(const pvp of [false,true]){
    const {p,e,tick}=init(pvp,300,1,670);
    p.buf.root=5;tick();p.buf.root=0;
    for(let i=0;i<50&&!G.hk.some(o=>o.z===mode.well&&o.t===21);i++)tick();
    const well=G.hk.find(o=>o.z===mode.well),order=[];
    check(well?.t===21,'E layer fixture did not reach active draw at frame 21');
    const dr=ctx.drawImage,ellipse=ctx.ellipse,body=drawPlayer,tag=drawPlayerTag;
    ctx.ellipse=function(x,y,rx,ry,...rest){
     if(x===well.x&&y===well.y&&rx===well.r+(pvp?PT.w*.4:0)&&ry===well.r*.54)order.push('real E outline');
     return ellipse.call(this,x,y,rx,ry,...rest);
    };
    ctx.drawImage=function(im,...a){
     if(im.src?.endsWith('haw-props.webp'))order.push(a[0]/a[2]===2?'painted E optic':a[0]/a[2]===3?'E underlay':'another prop');
     return dr.call(this,im,...a);
    };
    drawPlayer=function(...args){if(args[0]===p)order.push('fighter');return body(...args);};
    drawPlayerTag=function(...args){if(args[0]===p)order.push('HUD tag');return tag(...args);};
    try{G.flash=G.hurtFlash=G.wipe=0;render();}finally{
     ctx.ellipse=ellipse;ctx.drawImage=dr;drawPlayer=body;drawPlayerTag=tag;
    }
    check(['real E outline','E underlay','fighter','painted E optic','HUD tag'].every(k=>order.includes(k))&&order.indexOf('real E outline')<order.indexOf('fighter')&&order.indexOf('E underlay')<order.indexOf('fighter')&&order.indexOf('fighter')<order.indexOf('painted E optic')&&order.indexOf('painted E optic')<order.indexOf('HUD tag'),'native E occlusion/ellipse ordering changed: '+order);
    for(let i=0;i<60&&well.t<73;i++){tick();check(e.vx===0,'E pulled an opponent outside shown hit bound');}
    check(well.t===73&&e.hp===950,'E fixture failed to advance or damaged an opponent outside shown hit bound');
    layering.push({pvp,order});
   }
   for(const dir of [-1,0,1]){
    const {p,y,tick}=init(false);p.meter=ultCost(1,p);
    if(dir)devPress(DEV.solo,dir<0?'up':'down');
    p.buf.ult=5;tick();p.buf.ult=0;
    while(!G.hk.some(o=>o.z===mode.aim)&&p.t<12)tick();
    const mark=G.hk.find(o=>o.z===mode.aim);
    check(mark&&Math.abs(mark.y-Math.max(GT,Math.min(GB,y+dir*54)))<1,'native U directional choice not locked before pull: '+JSON.stringify({dir,y,markY:mark?.y}));
    const locked=mark.y;
    devRelease(DEV.solo,'up');devRelease(DEV.solo,'down');
    if(dir)devPress(DEV.solo,dir<0?'down':'up');
    while(!G.hk.some(o=>o.z===mode.horizon)&&p.t<73)tick();
    const field=G.hk.find(o=>o.z===mode.horizon);check(field&&field.y===locked&&field.r===230,'aim changed during existing U');
    devRelease(DEV.solo,'up');devRelease(DEV.solo,'down');
   }
   const c=document.createElement('canvas');c.width=960;c.height=540;const g=c.getContext('2d');
   const actor={cls:'hawking',face:1,x:250,y:403,z:0};
   for(const slot of ['beam','ult'])for(const t of [0,.18,.40,.62,.83,1]){
    g.clearRect(0,0,960,540);const cue={slot,progress:t};CINE_ART.hawking(actor,cue,g);
    if(slot==='beam'){check(!g.getImageData(470,220,1,1).data[3],'F added a fullscreen stage');CINE_F_LOCAL.hawking(actor,cue,g);}
    else check(t===0||t===1?!g.getImageData(470,220,1,1).data[3]:g.getImageData(470,220,1,1).data[3]>50,'U lacks original film');
    check(g.globalAlpha===1&&g.getTransform().isIdentity,'cinematic leaked context');
    frames['cine-'+slot+'-'+t]=c.toDataURL();
   }
   return {frames,rows,layering};
  });
  if(process.env.HAW_SHOTS){fs.mkdirSync(process.env.HAW_SHOTS,{recursive:true});for(const [k,s] of Object.entries(result.frames))fs.writeFileSync(path.join(process.env.HAW_SHOTS,k+'.png'),Buffer.from(s.split(',')[1],'base64'));}
  assert.deepEqual(errors,[]);console.log('PASS Hawking actual five skills PvP/PvE, both aim directions/neutral, phase-specific native art, fixed-view F presentation and independent film');console.log(JSON.stringify(result.rows));console.log('PASS E true footprint and compositing '+JSON.stringify(result.layering));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
