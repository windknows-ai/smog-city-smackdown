'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:58201/';assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/$/);
(async()=>{
 const browser=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-gpu']});
 try {
 const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.setViewport({width:960,height:540});
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;let r=98131;Math.random=()=>((r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296);});
 await p.goto(url,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>[SPR.musk,SPRK.musk[1],SPRK.musk[2],...SPRW.musk].every(Boolean),{timeout:12000,polling:50});
 const data=await p.evaluate(async()=>{
   const row={model:[],moves:[],budgets:[],negative:[]};
   function reset(pvp,slot,energy=240,withAlly=false){
    toTitle();
    // The previous fixture's mode must not keep a skill flag into the next comparison.
    G.training={withAlly,level:1};startTraining('musk',pvp);Object.assign(G.training,{collapsed:true,noCooldown:false,unlimitedEnergy:false,invincible:false,sparring:false});
    const a=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(a,{x:253,y,z:0,vx:0,vy:0,vz:0,face:1,inv:0,state:'idle',meter:energy==='I'?ultCost(1,a):energy,ultCool:0,ultRecovery:0});
    Object.assign(e,{x:415,y,z:0,vx:0,vy:0,vz:0,face:-1,inv:0,state:pvp?'idle':'move',hp:900,maxHp:900,guard:0});
    DEV.solo.pressed={};DEV.solo.held={};ME=a;return[a,e];
   }
   function frames(n){while(n-->0)step();}
   const targetH=()=>G.training?.target?.hp;
   for(const pvp of [false,true]){
     let [a,e]=reset(pvp,'basic');
     const basic=[];
     for(const id of ['L1','L2','L3','L4','HC']){
       [a,e]=reset(pvp,'basic');e.x=a.x+12;
       const old=e.hp;
       startAtk(id);let shot=false;for(let t=0;t<45;t++){step();shot||=G.proj.some(o=>o.kind==='shot');}
       basic.push({id,damage:old-e.hp,shot,resolved:a.state,combo:G.combo,maxCombo:G.maxCombo});
     }
     [a,e]=reset(pvp,'stance');
     const names=new Set();const real=ctx.drawImage;ctx.drawImage=function(i,...args){if(i===SPR.musk||SPRW.musk.includes(i)||SPRK.musk.includes(i))names.add(i.currentSrc.split('/').at(-1));return real.call(this,i,...args);};
     try{
      drawPlayer(a);const idle=[...names];names.clear();
      a.state='walk';a.running=false;a.vx=3;a.vy=0;
      for(let j=0;j<60;j++){a.cyc=j/8;drawPlayer(a);}
      row.model.push({pvp,standardSpriteHeight:SPR_H,bodySource:[SPR.musk.naturalWidth,SPR.musk.naturalHeight],physics:fw(a)&&fh(a)?[fw(a),fh(a)]:null,idle,gait:[...names]});
     } finally{ctx.drawImage=real;}
     row.moves.push({pvp,basic});
     for(const [slot,energy,input] of [['beam',49,true],['beam',50,true],['ult',0,true],['ult','I',true]]){
      [a,e]=reset(pvp,slot,energy);const previous=a.meter;if(input)a.buf[slot]=6;const served=[];
      for(let i=0;i<200;i++){step();if(pvpCinematicView()&&!served.length)served.push(pvpCinematicView().slot);}
      row.budgets.push({pvp,slot,prev:previous,remaining:a.meter,cd:a.cds[slot]||a.ultCool,loss:900-e.hp,served});
     }
     [a,e]=reset(pvp,'root',240,pvp);
     const ally=G.players.find(p=>p!==a&&p!==e);
     if(ally){Object.assign(ally,{x:345,y:a.y,z:0,face:-1,inv:0,hp:900,maxHp:900,state:'idle'});}
     if(pvp)G.pvp.teams=true;
     a.buf.root=6;frames(90);
     row.negative.push({pvp,slot:'root',enemyLoss:900-e.hp,allyPresent:!!ally,allyLoss:ally?900-ally.hp:null});
   }
   return row;
 });
 assert.deepEqual(errors,[]);console.log(JSON.stringify(data,null,1));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
