const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pp=require('puppeteer-core');
(async()=>{
 const browser=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.evaluateOnNewDocument(()=>requestAnimationFrame=()=>1);await page.goto(process.argv[2]||'http://127.0.0.1:53076/');
  await page.waitForFunction(()=>LUBU_ART.ready());
  const result=await page.evaluate(()=>{
   const output=[],check=(condition,m)=>{if(!condition)throw Error(m);};
   const fixtures=[
    ['shield front',false,3,338,1,'vac',61,22,3,true],
    ['shield mirrored',false,3,680,-1,'vac',61,22,3,true],
    ['plume front',false,1,338,1,'vac',58,10,2,true],
    ['plume mirrored PvP',true,1,660,-1,'vac',58,10,2,true],
    ['cape behind during binding',false,1,338,1,'vac',58,10,1,false],
    ['ultimate rubble behind',false,1,338,1,'ult',65,77,4,false]
   ];
   for(const [name,pvp,level,x,d,key,mode,at,tile,above] of fixtures){
    toTitle();startTraining('lubu',pvp);
    Object.assign(G.training,{level,invincible:false,unlimitedEnergy:false,noCooldown:false,sparring:false,collapsed:true});
    const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x,y,z:0,vx:0,vy:0,face:d,state:'idle',inv:0,meter:key==='ult'?ultCost(1,p):0});
    Object.assign(e,{x:735,y:y+36,z:0,state:'idle',inv:0,hp:950,maxHp:950});
    p.buf[key]=5;step();p.buf[key]=0;
    let o;for(let i=0;i<205;i++){o=G.hk.find(o=>o.kind==='lb-circle'&&o.z===mode);if(o?.t>=at)break;step();}
    check(!!o,'Missing real combat VFX '+name);
    G.flash=0;G.hurtFlash=0;G.shake=0;G.wipe=0;
    const order=[],draw=ctx.drawImage,actor=drawPlayer,tag=drawPlayerTag;
    ctx.drawImage=function(im,...args){
     if(im.src?.endsWith('lb-props.webp')&&args[0]/args[2]===tile){
      const m=ctx.getTransform();
      order.push(['prop',m.e/RS,m.f/RS,ctx.globalAlpha]);
     }
     return draw.call(this,im,...args);
    };
    drawPlayer=function(q,...args){if(q===p)order.push(['fighter']);return actor(q,...args);};
    drawPlayerTag=function(q,...args){if(q===p)order.push(['overlay']);return tag(q,...args);};
    try{render();}finally{ctx.drawImage=draw;drawPlayer=actor;drawPlayerTag=tag;}
    const art=order.findIndex(v=>v[0]==='prop'),fighter=order.findIndex(v=>v[0]==='fighter'),overlay=order.findIndex(v=>v[0]==='overlay');
    check(art>=0&&fighter>=0&&overlay>=0,'renderer did not use expected combat sprite '+name+': '+JSON.stringify(order));
    check(above?(fighter<art&&art<overlay):(art<fighter),name+' wrong layer: '+JSON.stringify(order));
    if(above)check(d*(order[art][1]-p.x)>=20&&d*(order[art][1]-p.x)<=49,'body cue does not clear the torso: '+name);
    output.push({name,order,shot:ctx.canvas.toDataURL()});
   }
   toTitle();startTraining('lubu',true);
   {
    const p=G.players[0];p.buf.vac=5;
    let casting=false;
    for(let i=0;i<110;i++){
     step();
     if(p.state==='cast'&&p.cast==='lbTempo')casting=true;
     if(casting&&p.state==='idle')break;
    }
    check(casting&&p.state==='idle','missing actual Lü Bu cast/recovery');
    check(!HERO_ACT_POSE.lubu(p),'old skill pose reappears as Lü Bu returns to idle');
   }
   const modes=LUBU_ART.mode;
   for(const [phase,age,tile] of [[modes.fracture,29,5],[modes.ultFirst,18,8],[modes.ultBack,43,1]]){
    for(const d of [-1,1]){
     const o={z:phase,t:age,x:470,y:420,r:186,b:36,a:d,life:81};
     const old=[ctx.strokeRect,ctx.lineTo,ctx.drawImage],rows=[];let segments=0;
     ctx.strokeRect=function(...v){rows.push(['guide',...v]);return old[0].call(this,...v);};
     ctx.lineTo=function(...v){segments++;return old[1].call(this,...v);};
     ctx.drawImage=function(im,...v){if(im.src?.endsWith('lb-props.webp'))rows.push(['paint',v[0]/v[2],ctx.globalAlpha]);return old[2].call(this,im,...v);};
     try{HKD['lb-lane'].draw(o);}finally{[ctx.strokeRect,ctx.lineTo,ctx.drawImage]=old;}
     const guide=rows.find(a=>a[0]==='guide'),pad=PT.w*.5;
     check(guide?.[1]===(d>0?o.x-pad:o.x-o.r)&&guide[2]===o.y-o.b&&guide[3]===o.r+pad&&guide[4]===o.b*2,'warning no longer matches existing lane');
     check(!segments&&rows.some(a=>a[0]==='paint'&&a[1]===tile),'pre-hit lane must use painted cues instead of loose chevrons: '+JSON.stringify({phase,d,segments,rows}));
    }
   }
   return output;
  });
  if(process.env.LUBU_LAYER_SHOTS){
   fs.mkdirSync(process.env.LUBU_LAYER_SHOTS,{recursive:true});
   for(const c of result)fs.writeFileSync(path.join(process.env.LUBU_LAYER_SHOTS,c.name.replace(/[^a-z0-9]+/gi,'-')+'.png'),Buffer.from(c.shot.split(',')[1],'base64'));
  }
  for(const c of result)delete c.shot;
  assert.deepEqual(errors,[]);console.log('PASS Lu Bu body cues paint above fighter below HUD; cloth trail and rocks remain grounded',result);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});