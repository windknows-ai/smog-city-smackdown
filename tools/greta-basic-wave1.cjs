'use strict';
const assert=require('node:assert/strict'),pw=require('puppeteer-core'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.setViewport({width:1280,height:720});
  await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await p.goto(process.argv[2]||'http://127.0.0.1:52584');
  await p.waitForFunction(()=>GRETA_BASIC_SPRITES.every(q=>q.im.complete&&q.im.naturalWidth));
  const modes=await p.evaluate(()=>{
    const all=[];
    for(const versus of [true,false]){
     for(const key of ['light','heavy']){
      toTitle();startTraining('greta',versus);Object.assign(G.training,{invincible:false,collapsed:true});
      const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
      const old=sfx, sounds=[];
      sfx=(k,...a)=>{sounds.push(k);return old(k,...a);};
      const rows=new Map(),imgs=new Set();
      Object.assign(p,{x:420,y,face:1,z:0,inv:0,meter:100});
      Object.assign(e,{x:458,y,z:0,hp:10000,maxHp:10000,inv:0,z:0,cbD:0});
      for(let i=0;i<265;i++){
       if(i%4===0&&i<(key==='light'?170:35))devPress(DEV.solo,key);else devRelease(DEV.solo,key);
       e.x=p.x+33;e.y=y;e.z=0;e.inv=0;e.cbD=0;
       const hp=e.hp;step();
       if(p.state==='atk'&&p.atk){
        const a=p.atk, r=rows.get(a.id)||{frames:0,damage:0};
        r.frames++;r.damage+=Math.max(0,hp-e.hp);rows.set(a.id,r);
        const q=gretaBasicFrame(p);if(q){imgs.add(q.im.src.split('/').at(-1));render();}
       }
      }
      sfx=old;devRelease(DEV.solo,key);
      all.push({versus,key,attacks:Object.fromEntries(rows),images:[...imgs],sounds:[...new Set(sounds.filter(s=>s.startsWith('greta-sign')))]});
     }
    }
    return all;
  });
  console.log(JSON.stringify(modes));
  for(const r of modes){
   assert.equal(r.images.length,2,JSON.stringify(r));
   assert.ok(r.images.every(x=>x.includes(r.key)),JSON.stringify(r));
   assert.ok(Object.values(r.attacks).some(x=>x.damage>0),JSON.stringify(r));
   if(r.key==='light'){assert.ok(['L1','L2','L3','L4'].every(k=>r.attacks[k]),JSON.stringify(r));assert.ok(r.sounds.includes('greta-sign-tap'));}
   else {assert.ok(Object.keys(r.attacks).some(k=>/^(H|HC)$/.test(k)));assert.ok(r.sounds.includes('greta-sign-thump'));}
  }
  const folder=process.env.GRETA_SHOTS;if(folder){fs.mkdirSync(folder,{recursive:true});
   for(const [n,attack,pose] of [['light-wind','L1',0],['light-contact','L1',1],['heavy-wind','H',0],['heavy-contact','H',1]]){
    await p.evaluate((attack,pose)=>{toTitle();startTraining('greta',true);G.training.collapsed=true;
     const p=ME=G.players[0],y=(GT+GB)/2,a=ATK[attack];Object.assign(p,{x:420,y,face:1,z:0,state:'atk',atk:a,t:pose?a.a0:Math.max(1,a.a0-2)});
     Object.assign(G.training.target,{x:485,y,z:0});render();
    },attack,pose);
    await p.screenshot({path:path.join(folder,'greta-'+n+'.png')});
   }
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
