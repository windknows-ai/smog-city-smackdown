const assert=require('node:assert/strict'),pw=require('puppeteer-core'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await b.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.evaluateOnNewDocument(()=>requestAnimationFrame=()=>1);await page.goto(process.argv[2]||'http://127.0.0.1:53089/index.html');
  assert(await page.evaluate(()=>!!globalThis.PONY_NET),'Pony Ma authored kit missing');
  await page.waitForFunction(()=>PONY_NET.ready(),{timeout:10000});
  const out=await page.evaluate(()=>{
   const check=(v,m)=>{if(!v)throw Error(m);},rows=[],m=PONY_NET.mode;
   const snap=(p,e)=>[G.frame,G.pvp?.time,p.meter,p.x,e.hp,G.hk.length].join('/');
   function init(pvp,dx=140,dy=0,px=255){
    toTitle();startTraining('ponyma',pvp);
    Object.assign(G.training,{level:1,invincible:false,sparring:false,noCooldown:false,unlimitedEnergy:false,collapsed:true});
    const p=G.players[0],e=G.training.target,y=(GT+GB)/2-20,ex=px+dx,ey=y+dy;
    Object.assign(p,{x:px,y,z:0,face:1,state:'idle',inv:0,dealt:0,dealt0:0});
    Object.assign(e,{x:ex,y:ey,z:0,inv:0,state:'idle',hp:950,maxHp:950,friendBy:null});
    const tick=()=>{Object.assign(e,{x:ex,y:ey,z:0,vx:0,vy:0,vz:0,inv:0,guard:0,state:'idle'});step();};
    const fire=s=>{p.buf[s]=5;tick();if(!pvpCinematicView())p.buf[s]=0;};
    return {p,e,y,ex,ey,tick,fire};
   }
   window.ponyFixture=init;
   for(const PvP of [false,true])for(const s of ['gale','root','vac','beam','ult']){
    const {p,e,y,tick,fire}=init(PvP,s==='vac'?93:140);
    p.meter=s==='ult'?ultCost(1,p):s==='beam'?50:0;
    const old=snap(p,e);fire(s);
    if(PvP&&['beam','ult'].includes(s)){
     check(pvpCinematicView()?.slot===s&&old===snap(p,e),'PvP title hold advanced gameplay');
     for(let i=0;i<150&&pvpCinematicView();i++)tick();
    }else check(!pvpCinematicView()&&old!==snap(p,e),'Native cast unexpectedly froze');
    p.buf[s]=0;
    if(['beam','ult'].includes(s))check(p.meter<1,'energy not charged normally');
    const poses=new Set(),props=new Set(),fx=new Set(),seen=new Set(),phase=[],hits=[];
    const dr=ctx.drawImage,oldSfx=sfx,played=new Set();
    // Keep native effect/audio call timing, count authored cue invocations.
    sfx=function(id,...args){if(id?.startsWith('pm-'))played.add(id);return oldSfx(id,...args);};
    ctx.drawImage=function(im,...args){
     if(im.src?.endsWith('pony-acts.webp'))poses.add(args[0]/args[2]);
     if(im.src?.endsWith('pony-props.webp'))props.add(args[0]/args[2]);
     return dr.call(this,im,...args);
    };
    let hp=e.hp,maxEnergy=0,didRoot=false,halt=0,didBlock=false,returned=false,readded=false,left=0,readStart=-1;
    try{
     G.flash=G.hurtFlash=G.wipe=0;render();
     for(let i=0;i<287;i++){
      tick();
      if(s==='gale'&&i===23&&p.state==='idle'){p.x=477;fire('gale');returned=p.x===255&&p.y===y;p.buf[s]=0;}
      for(const o of G.hk.filter(o=>o.by===p&&['callpt','packet','fwall','bubble','read'].includes(o.kind))){
       if(!seen.has(o)){
        seen.add(o);const q=unpackSkillFx(packSkillFx(o));check(q.kind===o.kind&&q.b===R1(+o.b||0),'wire fields changed '+JSON.stringify({native:o.kind,a:o.a,b:o.b,decoded:q.kind,db:q.b,s,PvP}));
        fx.add(o.kind+':'+(o.kind==='read'?o.b:o.kind==='callpt'?o.a:''));
        phase.push({k:o.kind,a:o.a,b:o.b,x:o.x,life:o.life,r:o.r});
        if(o.kind==='read'&&o.b===0)readStart=i;
       }
      }
      if(s==='vac'&&i===21){
       const w=G.hk.find(o=>o.kind==='fwall'),good={owner:'enemy',life:20,x:w.x,y:w.y,z:37,vx:2},miss={owner:'enemy',life:20,x:w.x+26,y:w.y,z:37,vx:2};
       G.proj.push(good,miss);hkBlock();didBlock=good.life===0&&miss.life===20;G.proj=G.proj.filter(q=>q!==good&&q!==miss);
      }
      if(s==='ult'&&G.hk.some(o=>o.kind==='read'&&o.b===0)){
       halt+=e.stun>60||e.hardStun>G.frame?1:0;
       if(!readded&&i>readStart+35){p.dealt+=20;readded=true;} // fixture input; native response formula must use this amount.
       left=p.state==='idle'?left+1:left;
      }
      if(e.hp<hp){hits.push([i,Math.round((hp-e.hp)*100)/100]);hp=e.hp;}
      maxEnergy=Math.max(maxEnergy,p.meter);didRoot||=e.pinUntil>G.frame;
      if([2,5,9,15,20,24,29,35,46,55,67,78,93,105,122,170,203,220,243,262].includes(i)){
       G.flash=G.hurtFlash=G.wipe=0;render();
      }
     }
    }finally{ctx.drawImage=dr;sfx=oldSfx;}
    check(poses.size>=2&&props.size>=1,'native drawings missing '+JSON.stringify({s,PvP,poses:[...poses],props:[...props]}));
    check(played.size>=2,'not enough authored sound hooks used for '+s+' '+[...played]);
    if(s==='gale')check(returned&&fx.has('callpt:0')&&fx.has('read:'+m.connect)&&hits.length===0,'Video Call recall moved incorrectly '+JSON.stringify({returned,fx:[...fx],phase}));
    if(s==='root')check(phase.filter(o=>o.k==='packet').map(o=>o.life).join()==='20,26,32'&&hits.length>=2&&maxEnergy>=6&&fx.has('read:'+m.delivery),'Native packets or energy receipts wrong '+JSON.stringify({phase,hits,maxEnergy}));
    if(s==='vac')check(didBlock&&hits.length>2&&fx.has('read:'+m.filtered),'Shield did not preserve block bounds or contact damage '+JSON.stringify({didBlock,hits,phase}));
    if(s==='beam')check(hits.length===1&&didRoot&&fx.has('read:'+m.mentionHit),'Group mention did not land rooted at receipt '+JSON.stringify({hits,didRoot,phase}));
    if(s==='ult')check(hits.length===1&&phase.some(q=>q.k==='read'&&q.b===m.reply&&q.r===32)&&holdCheck(halt,left,hits[0][0]-readStart),'Reply no longer uses live three-second accumulation '+JSON.stringify({halt,left,hits,readStart,phase}));
    rows.push({s,PvP,hits,phase,maxEnergy,halt,left,poses:[...poses],props:[...props],audio:[...played]});
   }
   function holdCheck(h,l,d){return h>60&&l>100&&d>=179&&d<=196;} // Native hitstop can delay steps, not the 180-tick deployment clock.
   {
    const a=init(false);
    const second=mkEnemy(a.e.type,1);
    Object.assign(second,{x:a.e.x+100,y:a.e.y,z:0,hp:950,maxHp:950,friendBy:a.p});
    G.enemies.push(second);
    HK.pmpacket.fn(a.p,1);
    const sent=G.hk.filter(o=>o.kind==='packet');
    check(sent.length===3&&sent[0].tg===second&&sent[1].tg===a.e&&sent[2].tg===second,'E PvE contact priority/round-robin changed');
   }
   {
    const a=init(false);a.p.meter=ultCost(1,a.p);a.fire('ult');
    for(let i=0;i<245;i++)a.tick();
    const normal=950-a.e.hp,charged=rows.find(q=>q.s==='ult'&&!q.PvP).hits[0][1];
    check(Math.abs(charged/normal-1.6)<.02,'U actual damage not using original 20+0.6*damage tracked: '+[charged,normal]);
   }
   {
    const a=init(false,160,0,220);a.p.meter=50;a.fire('beam');
    for(let i=0;i<20;i++)a.tick();
    check(G.hk.some(o=>o.kind==='bubble'&&o.tg===a.e),'F native recipient should be locked initially');
    for(let i=0;i<83;i++){Object.assign(a.e,{x:905,y:a.y,vx:0,vy:0,vz:0,inv:0,guard:0,state:'idle'});step();}
    check(a.e.hp===950&&!(a.e.pinUntil>G.frame),'F false hit on a recipient which left the actual reach during warning');
   }
   const order=[];
   for(const PvP of [false,true]){
    const {p,e,tick,fire}=init(PvP,90,93);fire('vac');
    for(let i=0;i<18;i++)tick();
    const f=G.hk.find(o=>o.kind==='fwall'),found=[];
    const sc=ctx.strokeRect,dr=ctx.drawImage,body=drawPlayer,tag=drawPlayerTag;
    ctx.strokeRect=function(x,y,w,h){if(x===f.x-40&&y===f.y-90&&w===80&&h===180)found.push('wall touch');if(x===f.x-24&&y===f.y-90&&w===48&&h===180)found.push('projectile block');return sc.call(this,x,y,w,h);};
    ctx.drawImage=function(im,...a){if(im.src?.endsWith('pony-props.webp'))found.push('prop'+a[0]/a[2]);return dr.call(this,im,...a);};
    drawPlayer=function(q,...a){if(q===p)found.push('fighter');return body(q,...a);};drawPlayerTag=function(q,...a){if(q===p)found.push('tag');return tag(q,...a);};
    try{render();}finally{ctx.strokeRect=sc;ctx.drawImage=dr;drawPlayer=body;drawPlayerTag=tag;}
    check(found.indexOf('wall touch')>=0&&found.indexOf('projectile block')<found.indexOf('fighter')&&found.indexOf('prop4')>found.indexOf('fighter')&&found.indexOf('prop4')<found.indexOf('tag'),'R footprint or actual native drawing layered wrong '+found);
    const sparse={x:f.x,y:f.y+92,life:15,owner:'enemy'};G.proj.push(sparse);hkBlock();G.proj=[];
    check(sparse.life===15&&e.hp===950,'Firewall touched or blocked beyond depth 90');
    order.push({PvP,found});
   }
   const cv=document.createElement('canvas');cv.width=960;cv.height=540;const g=cv.getContext('2d');
   const p={x:244,y:416,z:0,face:1,cls:'ponyma'};
   for(const t of [.11,.32,.64,.87]){
    g.clearRect(0,0,960,540);CINE_ART.ponyma(p,{slot:'beam',progress:t},g);CINE_F_LOCAL.ponyma(p,{slot:'beam',progress:t},g);
    check(g.getImageData(725,200,1,1).data[3]===0,'F overlaid a remote part of the arena');
    g.clearRect(0,0,960,540);CINE_ART.ponyma(p,{slot:'ult',progress:t},g);
    check(g.getImageData(725,200,1,1).data[3]>90&&g.getTransform().isIdentity,'U authored shot did not paint or leaked context state');
   }
   initAudio();
   check(AC&&AC.state==='running','real browser audio engine did not start');
   const create=AC.createOscillator,buffer=AC.createBufferSource;let builds=0;
   AC.createOscillator=function(...a){builds++;return create.apply(this,a);};
   AC.createBufferSource=function(...a){builds++;return buffer.apply(this,a);};
   const sounds={};
   try{
    for(const id of ['pm-dial','pm-connected','pm-dispatch','pm-received','pm-panel','pm-filter','pm-meet','pm-mention','pm-mention-pop','pm-outgoing','pm-read','pm-reply']){
     const before=builds;sfxX(id,1);sounds[id]=builds-before;check(sounds[id]>0,'No real Web Audio nodes for '+id);
    }
   }finally{AC.createOscillator=create;AC.createBufferSource=buffer;}
   return {rows,order,sounds};
  });
  if(process.env.PONY_SHOTS){
   fs.mkdirSync(process.env.PONY_SHOTS,{recursive:true});
   const c=await page.$('canvas');
   for(const [s,n,dx] of [['gale',17,140],['root',25,160],['vac',60,90],['beam',30,160],['ult',100,160],['ult',245,160]]){
    await page.evaluate((s,n,dx)=>{const a=ponyFixture(false,dx);a.p.meter=s==='ult'?ultCost(1,a.p):s==='beam'?50:0;a.fire(s);for(let i=0;i<n;i++)a.tick();G.flash=G.hurtFlash=G.wipe=0;render();},s,n,dx);
    await c.screenshot({path:path.join(process.env.PONY_SHOTS,s+'-'+n+'.jpg'),type:'jpeg',quality:86});
   }
   for(const t of [.17,.37,.64,.84]){
    await page.evaluate(t=>{ctx.clearRect(0,0,W,H);CINE_ART.ponyma(G.players[0],{slot:'ult',progress:t},ctx);},t);
    await c.screenshot({path:path.join(process.env.PONY_SHOTS,'movie-'+t+'.jpg'),type:'jpeg',quality:86});
   }
  }
  assert.deepEqual(errors,[]);console.log('PASS Pony Ma 5 native skills PvE/PvP, cue hold, actual range geometry and layering, audio events and separate U film');console.log(JSON.stringify(out));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
