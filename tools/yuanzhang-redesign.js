const assert=require('node:assert/strict'),pw=require('puppeteer-core'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const base=process.argv[2]||'http://127.0.0.1:52069/index.html',errors=[];
  const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.evaluateOnNewDocument(()=>requestAnimationFrame=()=>1);await page.goto(base);
  assert(await page.evaluate(()=>!!globalThis.ZHU_ART),'Zhu combat and movie modules must be registered');
  await page.waitForFunction(()=>ZHU_ART.ready(),{timeout:10000});
  const result=await page.evaluate(()=>{
   const check=(v,m)=>{if(!v)throw Error(m);};
   const frames={},results=[];
   for(const pvp of [false,true])for(const s of ['gale','root','vac','beam','ult']){
    toTitle();startTraining('yuanzhang',pvp);G.flash=0;G.wipe=0;
    Object.assign(G.training,{level:1,invincible:false,noCooldown:false,unlimitedEnergy:false,collapsed:true,sparring:false});
    const p=G.players[0],q=G.training.target,y=(GT+GB)/2,x=280,enemy=x+(s==='gale'?160:106),face=1;
    Object.assign(p,{x,y,face,z:0,inv:0,state:'idle',meter:s==='beam'?50:s==='ult'?ultCost(1,p):0});
    const hp=p.maxHp;p.hp=hp-40;
    Object.assign(q,{x:enemy,y,z:0,inv:0,hp:900,maxHp:900,state:'idle'});
    const stopState=()=>[G.frame,G.pvp?.time,p.x,p.y,p.hp,p.meter,q.hp,G.hk.length].join('/');
    const advance=()=>{Object.assign(q,{x:enemy,y,z:0,inv:0,state:'idle',guard:0,vx:0,vy:0,vz:0});step();};
    const before=stopState(),origMeter=p.meter;
    p.buf[s]=5;advance();
    if(pvp&&['beam','ult'].includes(s)){
     check(pvpCinematicView()?.slot===s&&stopState()===before,'Qin-style clock contract broken for Zhu '+s);
     while(pvpCinematicView())advance();
    }else check(!pvpCinematicView()&&stopState()!==before,'unexpected hold on '+s+' pvp='+pvp);
    p.buf[s]=0; if(s==="beam"||s==="ult")check(p.meter===0,"wrong cast cost for "+s);
    const stem=ctx.drawImage,poses=new Set(),names=new Set(),damage=[],hps=[];let ward=0;
    ctx.drawImage=function(im,...args){
     if(im.src?.endsWith('zy-acts.webp'))poses.add(args[0]/args[2]);
     if(im.src?.endsWith('zy-props.webp'))names.add(args[0]/args[2]);
     return stem.call(this,im,...args);
    };
    const points=[],drawn=(n)=>{
     if(!points.includes(n))return;
     G.flash=0;
     render();
     frames[(pvp?'PvP':'PvE')+'-'+s+'-'+n]=ctx.canvas.toDataURL();
    };
    try{
     points.push(...({gale:[2,9,29,35],root:[2,6,9,16],vac:[2,7,13,26],beam:[4,12,42,50,124],ult:[17,47,65,81,115,146,194,206]})[s]);
     for(let i=1;i<=253;i++){
      const old=q.hp,own=p.hp;
      advance();ward=Math.max(ward,p.barrier);
      if(q.hp<old)damage.push([i,Math.round((old-q.hp)*100)/100,G.hk.find(o=>o.kind==="zy-camp")?.t]);
      if(p.hp>own)hps.push([i,p.hp-own]);
      drawn(i);
     }
    }finally{ctx.drawImage=stem;}
    check(poses.size>=2,'two actual body poses missing: '+s+' '+[...poses]);
    check(names.size>=1,'authored battlefield props missing: '+s);
    if(s==='gale')check(damage.length===1&&damage[0][2]===24,'Q 24-frame delayed single strike changed '+JSON.stringify(damage));
    if(s==='root')check(damage.length===0&&hps.length===1&&Math.abs(hps[0][1]-(pvp?3.64:9.1))<.001,'E actual healing changed '+JSON.stringify(hps));
    if(s==='vac')check(damage.length===0&&hps.length===0&&ward===(pvp?7:11),'R cannot cause phantom damage or heal');
    if(s==='beam')check(damage.length===2&&damage[0][2]===39&&damage[1][2]===112&&p.meter<origMeter+8&&hps.length>=4,'F two damage/independent heal ticks changed '+JSON.stringify({damage,hps}));
    if(s==='ult')check(damage.length===3&&damage[0][2]===33&&damage[1][2]===89&&damage[2][2]===145&&hps.length>=5,'U three damage/independent heal ticks changed '+JSON.stringify({damage,hps}));
    results.push({s,pvp,poses:[...poses],prop:[...names],damage,heals:hps.map(([i])=>i)});
   }
   const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;const g=canvas.getContext('2d');
   for(const slot of ['beam','ult'])for(const t of [0,.2,.45,.65,.83,1]){
    g.clearRect(0,0,960,540);CINE_ART.yuanzhang({face:1},{progress:t,slot},g);
    check(g.globalAlpha===1&&g.getTransform().isIdentity,'cinematic changed canvas state');
    const d=g.getImageData(450,280,1,1).data;
    check((t===0||t===1)?d[3]===0:d[3]>90,'cinematic has no clear entry/exit or missing art');
    frames['cine-'+slot+'-'+t]=canvas.toDataURL();
   }
   check(frames['cine-beam-0.65']!==frames['cine-ult-0.65'],'two cinematics must look different');
   return {frames,results};
  });
  if(process.env.ZY_SHOTS){fs.mkdirSync(process.env.ZY_SHOTS,{recursive:true});for(const [n,f] of Object.entries(result.frames))fs.writeFileSync(path.join(process.env.ZY_SHOTS,n+'.png'),Buffer.from(f.split(',')[1],'base64'));}
  assert.deepEqual(errors,[]);console.log('PASS Zhu five native abilities twice, painted poses/props, verified field clocks, and 12 real cinema keyframes');console.log(JSON.stringify(result.results));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});