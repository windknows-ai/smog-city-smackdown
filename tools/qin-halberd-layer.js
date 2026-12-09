const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),pp=require('puppeteer-core');
(async()=>{
 const browser=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.evaluateOnNewDocument(()=>requestAnimationFrame=()=>1);await page.goto(process.argv[2]||'http://127.0.0.1:53077/');
  await page.waitForFunction(()=>fxOk('qin-court'));
  const out=await page.evaluate(()=>{
   const check=(v,m)=>{if(!v)throw Error(m);},seen=[];
   for(const [pvp,face,x,t] of [[false,1,324,54],[false,1,324,63],[true,-1,640,57],[true,-1,640,64],[true,1,W-63,64]]){
    toTitle();startTraining('qin',pvp);
    Object.assign(G.training,{level:1,invincible:false,unlimitedEnergy:false,noCooldown:false,sparring:false,collapsed:true});
    const p=G.players[0],e=G.training.target,y=(GT+GB)/2,ex=Math.max(44,Math.min(W-45,x+face*73));
    Object.assign(p,{x,y,z:0,vx:0,vy:0,face,state:'idle',inv:0,meter:ultCost(1,p)});
    Object.assign(e,{x:ex,y,z:0,inv:0,hp:950,maxHp:950,state:'idle'});
    const tick=()=>{Object.assign(e,{x:ex,y,z:0,vx:0,vy:0,vz:0,inv:0,state:'idle',guard:0});step();};
    p.buf.ult=5;tick();while(pvpCinematicView())tick();p.buf.ult=0;
    let court;for(let i=0;i<200;i++){court=G.hk.find(o=>o.kind==='qi-circle');if(court?.t>=t)break;tick();}
    check(court?.t===t,'missing actual court phase');
    G.flash=0;G.shake=0;G.hurtFlash=0;G.wipe=0;
    const order=[],dr=ctx.drawImage,el=ctx.ellipse,player=drawPlayer,enemy=drawEnemy,tag=drawPlayerTag;
    let omit=false,changed=null;
    const img=()=>ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height).data;
    ctx.drawImage=function(im,...args){
     if(im.src?.endsWith('qin-court.webp')&&args[0]/args[2]===1){
      if(omit)return;
      order.push('halberd');
      const before=img(),next=dr.call(this,im,...args),after=img();
      changed=[];for(let i=0;i<before.length;i+=4)if(Math.abs(before[i]-after[i])+Math.abs(before[i+1]-after[i+1])+Math.abs(before[i+2]-after[i+2])>=15)changed.push(i);
      return next;
     }
     return dr.call(this,im,...args);
    };
    ctx.ellipse=function(cx,cy,rx,ry,...args){if(cx===court.x&&cy===court.y&&Math.abs(ry-court.b)<.1)order.push('guide');return el.call(this,cx,cy,rx,ry,...args);};
    drawPlayer=function(q,...args){if(q===p||q===e)order.push('actor');return player(q,...args);};
    drawEnemy=function(q,...args){if(q===e)order.push('actor');return enemy(q,...args);};
    drawPlayerTag=function(q,...args){if(q===p)order.push('tags');return tag(q,...args);};
    let original,empty,shot,sequence;
    try{
     render();original=img();shot=ctx.canvas.toDataURL();sequence=order.slice();omit=true;render();empty=img();
    }finally{ctx.drawImage=dr;ctx.ellipse=el;drawPlayer=player;drawEnemy=enemy;drawPlayerTag=tag;}
    const first=sequence.indexOf('actor'),last=sequence.lastIndexOf('actor'),w=sequence.indexOf('halberd'),h=sequence.indexOf('tags');
    const visible=changed?.filter(i=>Math.abs(original[i]-empty[i])+Math.abs(original[i+1]-empty[i+1])+Math.abs(original[i+2]-empty[i+2])>=15).length||0;
    const ratio=visible/(changed?.length||1);
    seen.push({pvp,face,x,t,ratio,order:sequence,shot});
    check(first>=0&&sequence.indexOf('guide')>=0&&sequence.indexOf('guide')<first,'ground guide must remain underneath');
    check(last<w&&w<h,'actual aerial halberd must clear both fighters but stay below tags: '+JSON.stringify({t,ratio,sequence}));
    check(ratio>.87,'main halberd silhouette still lost combat pixels '+JSON.stringify({t,ratio,pvp,face}));
   }
   return seen;
  });
  if(process.env.QIN_HALBERD_SHOTS){
   fs.mkdirSync(process.env.QIN_HALBERD_SHOTS,{recursive:true});
   for(const [i,c] of out.entries())fs.writeFileSync(path.join(process.env.QIN_HALBERD_SHOTS,'qin-halberd-'+i+'.png'),Buffer.from(c.shot.split(',')[1],'base64'));
  }
  for(const c of out)delete c.shot;
  assert.deepEqual(errors,[]);
  console.log('PASS real Qin ground guide below actors with aerial halberd above (windup, impact, mirrors, edge) and below tags',out);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});