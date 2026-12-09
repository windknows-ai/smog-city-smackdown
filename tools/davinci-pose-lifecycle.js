'use strict';
const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await b.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});
  await page.goto(process.argv[2]||'http://127.0.0.1:53054/',{waitUntil:'load'});
  await page.waitForFunction(()=>SPR.davinci?.naturalWidth);
  const all=await page.evaluate(()=>{
   const slots=['left','right','light','root','beam','gale','vac','ult'];
   const samples=[];
   function setup(pvp){
    slots.forEach(k=>devRelease(DEV.solo,k));toTitle();startTraining('davinci',pvp);
    Object.assign(G.training,{collapsed:true,invincible:false,noCooldown:false,unlimitedEnergy:false,level:1});
    const [p]=G.players,e=G.training.target,y=(GT+GB)/2;ME=p;
    Object.assign(p,{x:320,y,z:0,face:1,inv:0,state:'idle',meter:190,hp:150,maxHp:150});
    Object.assign(e,{x:490,y,z:0,face:-1,inv:0,hp:500,maxHp:500});return [p,e];
   }
   function record(p,name){
    const draw=ctx.drawImage;let bow=0,wing=0,compass=0,body=0;
    ctx.drawImage=function(im,...args){const path=im?.src||'';
      if(/\/fx\/davinci-bow\.webp$/.test(path))bow++;
      if(/\/fx\/davinci-wing\.webp$/.test(path))wing++;
      if(/\/fx\/davinci-compass\.webp$/.test(path))compass++;
      if(path.includes('davinci')&&!path.includes('/fx/'))body++;
      return draw.call(this,im,...args);
    };
    try{drawPlayer(p);}finally{ctx.drawImage=draw;}
    samples.push({name,mode:!!G.pvp,state:p.state,cast:p.cast,bow,wing,compass,body});
   }
   function frames(n){while(n--)step();}
   function cast(p,skill){p.buf[skill]=5;step();p.buf[skill]=0;}
   for(const pvp of [false,true]){
    const [p]=setup(pvp);
    record(p,'baseline');
    cast(p,'root');frames(4);record(p,'active-e');
    frames(34);record(p,'normal-end');
    devPress(DEV.solo,'right');frames(4);record(p,'move');devRelease(DEV.solo,'right');
    devPress(DEV.solo,'light');frames(4);record(p,'basic');devRelease(DEV.solo,'light');
    frames(45);cast(p,'gale');frames(3);record(p,'next-q');
    frames(100);
    p.meter=190;p.buf.beam=5;trySkills();
    record(p,'next-f');
   }
   for(const [label,config] of [['interrupt',{}],['knockdown',{knockdown:true}],['death',{kill:true}]]){
    const [p,e]=setup(true);cast(p,'root');frames(3);record(p,'active-before-'+label);
    if(config.kill)p.hp=1;
    hitPvP(p,{by:e,dmg:8,id:'H',el:'steel',...config},-1);record(p,label);
   }
   const [p]=setup(true);cast(p,'root');frames(5);const [fresh]=setup(true);record(fresh,'new-round');
   return samples;
  });
  console.log(JSON.stringify(all));
  assert.deepEqual(errors,[]);
  const rows=name=>all.filter(x=>x.name===name);
  assert.ok(rows('active-e').every(x=>x.state==='cast'&&x.cast==='dvbow'&&x.bow>0));
  for(const name of ['normal-end','move','basic','interrupt','knockdown','death','new-round'])assert.ok(rows(name).every(x=>x.bow===0),name+' retained crossbow');
  for(const [name,expected] of [['normal-end','idle'],['move','walk'],['basic','atk'],['interrupt','hurt'],['knockdown','down'],['death','down'],['new-round','idle']])assert.ok(rows(name).every(x=>x.state===expected),name+' fixture did not reach '+expected);
  assert.ok(rows('next-q').every(x=>x.cast==='dvglider'&&x.wing>0&&x.bow===0));
  assert.ok(rows('next-f').every(x=>x.cast==='dvvitruv'&&x.compass>0&&x.bow===0));
  console.log('PASS Da Vinci sprite lifecycle and consecutive casts');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
