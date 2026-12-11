'use strict';
const assert=require('node:assert/strict'),pw=require('puppeteer-core'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.setViewport({width:1280,height:720});
  await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await p.goto(process.argv[2]||'http://127.0.0.1:53985/?newKits=private-eighteen-release');
  await p.evaluate(()=>warmCombatFighter('gilgamesh'));
  await p.waitForFunction(()=>!!sprOf({cls:'gilgamesh'})&&NW_GIL.basicFrame({cls:'gilgamesh',state:'atk',evoT:0,atk:ATK.H,t:ATK.H.a0})?.im?.naturalWidth,{polling:60,timeout:10000});
  const modes=await p.evaluate(()=>{
    const all=[];
    for(const versus of [true,false]){
     for(const key of ['light','heavy']){
      toTitle();startTraining('gilgamesh',versus);Object.assign(G.training,{invincible:false,collapsed:true});
      const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
      const old=sfx, sounds=[];
      sfx=(k,...a)=>{sounds.push(k);return old(k,...a);};
      const rows=new Map(),imgs=new Set(),drawn=new Set();
      Object.assign(p,{x:420,y,face:1,z:0,inv:0,meter:100});
      Object.assign(e,{x:458,y,z:0,hp:10000,maxHp:10000,inv:0,z:0,cbD:0});
      for(let i=0;i<265;i++){
       if(i%4===0&&i<(key==='light'?170:35))devPress(DEV.solo,key);else devRelease(DEV.solo,key);
       e.x=p.x+33;e.y=y;e.z=0;e.inv=0;e.cbD=0;
       const hp=e.hp;step();
       if(p.state==='atk'&&p.atk){
        const a=p.atk, r=rows.get(a.id)||{frames:0,damage:0};
        r.frames++;r.damage+=Math.max(0,hp-e.hp);rows.set(a.id,r);
        const q=NW_GIL.basicFrame(p);if(q){imgs.add(q.im.src.split('/').at(-1));if(i%7===0){ const draw=ctx.drawImage;ctx.drawImage=function(im,...d){if(im===q.im&&Math.abs(d[2]/d[3]-im.naturalWidth/im.naturalHeight)<.002)drawn.add(im.src.split('/').at(-1));return draw.call(this,im,...d);};try{render();}finally{ctx.drawImage=draw;} }}
       }
      }
      sfx=old;devRelease(DEV.solo,key);
      all.push({versus,key,attacks:Object.fromEntries(rows),images:[...imgs],drawn:[...drawn],sounds:[...new Set(sounds.filter(s=>s.startsWith('gil-basic')))]});
     }
    }
    return all;
  });
  console.log(JSON.stringify(modes));
  for(const r of modes){
   assert.equal(r.images.length,2,JSON.stringify(r));assert.equal(r.drawn.length,2,JSON.stringify(r));
   assert.ok(r.images.every(x=>r.key==='heavy'?['gilgamesh_k1.webp','gilgamesh_h.webp'].includes(x):x.includes(r.key)),JSON.stringify(r));
   assert.ok(Object.values(r.attacks).some(x=>x.damage>0),JSON.stringify(r));
   if(r.key==='light'){assert.ok(['L1','L2','L3'].every(k=>r.attacks[k]),JSON.stringify(r));assert.ok(r.sounds.includes('gil-basic-hit'));}
   else {assert.ok(Object.keys(r.attacks).some(k=>/^(H|HC)$/.test(k)));assert.ok(r.sounds.includes('gil-basic-heavy'));}
  }
  const contacts=await p.evaluate(()=>{
   return Object.fromEntries(['guard','barrier','miss','clean'].map(kind=>{
    toTitle();startTraining('gilgamesh',true);Object.assign(G.training,{invincible:false,collapsed:true});
    const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x:420,y,face:1,z:0,inv:0});
    Object.assign(e,{x:kind==='miss'?870:455,y,face:-1,z:0,hp:500,maxHp:500,inv:0,guard:kind==='guard'?100:0,barrier:kind==='barrier'?25:0,barrierT:200});
    const old=sfx, sounds=[];sfx=(n,...a)=>{sounds.push(n);return old(n,...a);};
    devPress(DEV.solo,'light');for(let f=0;f<28;f++){step();if(f===0)devRelease(DEV.solo,'light');}
    sfx=old;
    return [kind,{hp:e.hp,barrier:e.barrier,sounds:[...new Set(sounds.filter(n=>n.startsWith('gil-basic')))]}];
   }));
  });
  console.log(JSON.stringify(contacts));
  assert.ok(contacts.guard.sounds.includes('gil-basic-guard')&&contacts.guard.hp<500);
  assert.ok(contacts.barrier.sounds.includes('gil-basic-shield')&&contacts.barrier.hp===500&&contacts.barrier.barrier<25);
  assert.deepEqual(contacts.miss.sounds,['gil-basic-flick']);assert.equal(contacts.miss.hp,500);
  assert.ok(contacts.clean.sounds.includes('gil-basic-hit')&&contacts.clean.hp<500);
  const folder=process.env.GIL_BASIC_SHOTS;if(folder){fs.mkdirSync(folder,{recursive:true});
   for(const [n,attack,pose] of [['light-wind','L1',0],['light-contact','L1',1],['heavy-wind','H',0],['heavy-contact','H',1]]){
    await p.evaluate((attack,pose)=>{toTitle();startTraining('gilgamesh',true);G.training.collapsed=true;
     const p=ME=G.players[0],y=(GT+GB)/2,a=ATK[attack];Object.assign(p,{x:420,y,face:1,z:0,state:'atk',atk:a,t:pose?a.a0:Math.max(1,a.a0-2)});
     Object.assign(G.training.target,{x:485,y,z:0});render();
    },attack,pose);
    await p.screenshot({path:path.join(folder,'gilgamesh-'+n+'.png')});
   }
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
