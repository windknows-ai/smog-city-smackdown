const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:52161/';
const baseline=process.argv[3]||null;
const keys=['cut','bend','turf','strike','bounce','mesh','ball','pose-cut','pose-pass','pose-stop','pose-load','pose-shot'];
const cases=[
 {name:'q-up',slot:'gale',targetX:405,offset:-32,held:{up:true},hit:true,kinds:['mbapp-lane','mbapp-contact'],draw:['pose-cut','cut','ball'],shot:9},
 {name:'q-down',slot:'gale',targetX:405,offset:32,held:{up:true,down:true},hit:true,shot:9},
 {name:'q-not-swept',slot:'gale',targetX:405,offset:0,held:{down:true},hit:false},
 {name:'e-bank',slot:'root',targetX:450,hit:true,kinds:['mbapp-wall','mbapp-contact'],draw:['pose-pass','bend','ball'],shot:15},
 {name:'e-outside',slot:'root',targetX:650,hit:false},
 {name:'r-stop',slot:'vac',targetX:620,enter:16,enterX:390,hit:true,kinds:['mbapp-trap','mbapp-trap-snap'],draw:['pose-stop','turf','ball'],shot:11},
 {name:'r-air',slot:'vac',targetX:395,air:42,hit:false},
 {name:'r-expired',slot:'vac',targetX:685,enter:197,enterX:398,hit:false},
 {name:'f-ready',slot:'beam',targetX:425,boost:true,hit:true,kinds:['mbapp-lane','mbapp-contact'],draw:['pose-load','pose-shot','strike','ball'],shot:25},
 {name:'f-flat',slot:'beam',targetX:425,hit:true},
 {name:'f-cancelled',slot:'beam',targetX:425,boost:true,cancel:13,hit:false},
 {name:'f-poor',slot:'beam',targetX:425,energy:49,hit:false},
 {name:'u-overlap',slot:'ult',targetX:505,hit:true,kinds:['mbapp-ultimate','mbapp-contact'],draw:['pose-pass','bounce','mesh','ball'],shot:82},
 {name:'u-second',slot:'ult',targetX:582,hit:true,shot:112},
];
const load=async (b,base,verify)=>{
 const page=await b.newPage(),errors=[],missing=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&/\/fx\/mbappe-/.test(r.url()))missing.push(r.url())});
 await page.setViewport({width:1120,height:630});
 await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1});
 await page.goto(base,{waitUntil:'load'});
 await page.evaluate(()=>warmCombatFighter('mbappe'));
 await page.waitForFunction(()=>CLASSES.mbappe&&ART.mbappe&&SPR.mbappe?.naturalWidth&&SPRK.mbappe?.[2]?.naturalWidth,{timeout:15000,polling:60});
 if(verify){
  const images=await page.evaluate(async keys=>{
    const c=document.createElement('canvas');c.width=c.height=1;const ctx=c.getContext('2d');
    return Promise.all(keys.map(async k=>{
      const im=new Image();im.src='fx/mbappe-'+k+'.webp';await im.decode();
      ctx.clearRect(0,0,1,1);ctx.drawImage(im,0,0);
      return [k,im.naturalWidth,im.naturalHeight,ctx.getImageData(0,0,1,1).data[3]];
    }));
  },keys);
  assert.equal(images.length,12);assert.ok(images.every(([,w,h,a])=>w>20&&h>20&&a===0),JSON.stringify(images));
 }
 return {page,errors,missing};
};
const simulate=(page,c,opt)=>page.evaluate(({c,opt})=>{
 const {versus,level,shots}=opt;
 toTitle(); startTraining('mbappe',versus);
 G.training.level=level;G.training.invincible=false;G.training.noCooldown=false;
 G.training.freeEnergy=false;G.training.unlimitedEnergy=false;G.training.collapsed=true;
 const p=G.players[0],e=G.training.target,y=(GT+GB)/2,x=345;
 const energy=c.slot==='ult'?ultCost(1,p):c.energy??100;
 Object.assign(p,{x,y,z:0,inv:0,meter:energy,face:1,state:'idle',vx:0,vy:0});
 Object.assign(e,{x:c.targetX,y:y+(c.offset||0),z:c.air||0,inv:0,hp:650,maxHp:650,vx:0,vy:0});
 ME=p;if(c.boost)p.mbFinish=G.frame+240;
 const drawn=new Set(),kinds=new Set(),wireTypes=new Set(),timeline=[],stage=[],effects={};
 const draw=ctx.drawImage;
 let blockedCooldown=0,debit=0;
 ctx.drawImage=function(im,...rest){
  const fname=(im?.currentSrc||im?.src||'').match(/\/fx\/mbappe-(.+)\.webp$/);
  if(fname)drawn.add(fname[1]);
  return draw.call(this,im,...rest);
 };
 p.buf[c.slot]=5;
 const devices=p.devs.map(id=>DEV[id]).filter(Boolean);
 const route=()=>{for(const d of devices){d.held.up=!!c.held?.up;d.held.down=!!c.held?.down;}}; route();
 const until=c.enter?215:125;
 try{
  for(let t=0;t<until;t++){
    const hp=e.hp;
    if(c.cancel===t){
      p.cast=null;p.state='idle';p.t=0;
    }
    Object.assign(e,{x:c.enter!==undefined&&t>=c.enter?c.enterX:c.targetX,y:y+(c.offset||0),z:c.air||0});
    if(c.air)e.vz=0; // keep the test target hovering without accumulating gravity
    G.mols=[];G.props=[];G.pickups=[]; // exclude ambient gas pickups from the energy comparison
    step();if(t===0){
      // Let the approved visual reservation finish before clearing the input.
      // A freeze tick doesn't consume the game's buffered cast.
      if(pvpCinematicView()){while(pvpCinematicView())step();step();}
      p.buf[c.slot]=0;debit=Math.max(0,energy-p.meter);
    } route();
    if(e.hp!==hp)timeline.push([t+1,Math.round((hp-e.hp)*1000)/1000]);
    for(const o of G.hk.filter(o=>o.by===p&&o.kind.startsWith('mbapp-'))){
      kinds.add(o.kind);
      if(o.kind==='mbapp-lane'&&o.life===30&&o.z)effects.fired=o.z;
      if(o.kind==='mbapp-trap-snap')effects.pinned=o.b;
      if(o.kind==='mbapp-ultimate'&&o.t===o.life-10&&!stage.some(([b])=>b===o.b))stage.push([o.b,t+1]);
      const z=unpackSkillFx(packSkillFx(o));
      if(z.kind!==o.kind || z.t!==o.t || (o.px!==undefined&&Math.abs(z.px-o.px)>.051))throw Error('bad FX wire '+o.kind);
      if(o.kind==='mbapp-wall'&&o.px!==undefined)wireTypes.add('wall origin');
      if(o.kind==='mbapp-lane'&&o.life===30&&o.z===z.z&&z.z>0)wireTypes.add('shot issued');
      if(o.kind==='mbapp-ultimate'&&o.b===z.b)wireTypes.add('ult phase');
      // Guest code uses the reconstructed objects, not the authority-only closures.
      if(HKD[z.kind]){ctx.save();try{HKD[z.kind].draw(z);}finally{ctx.restore();}}
    }
    if(t<=30||(t%4===0)||(c.shot===t+1)){G.wipe=0;G.flash=0;render();}
    if(shots&&c.shot===t+1)window.mbaProof=document.querySelector('canvas').toDataURL('image/png');
    if(![p.x,p.y,p.z,p.meter,e.hp].every(Number.isFinite))throw Error('non-finite combat');
    if(t===6){blockedCooldown=p.cds[c.slot]||0;}
  }
 }finally{ctx.drawImage=draw;}
 return {name:c.name,mode:versus?'pvp':'pve',level,timeline,stage,effects,wire:[...wireTypes],kinds:[...kinds],draw:[...drawn],
  x:Math.round(p.x*1000)/1000,y:Math.round(p.y*1000)/1000,spent:energy-p.meter,debit,primed:p.mbFinish>G.frame,pin:e.pinUntil>0,blockedCooldown,
  img:shots?window.mbaProof:null};
},{c,opt});
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const live=await load(b,url,true),old=baseline?await load(b,baseline,false):null;
  const shots=process.env.MBAPPE_SHOTS||null;if(shots)fs.mkdirSync(shots,{recursive:true});
  let count=0;const summary=[];
  for(const [versus,level] of [[false,1],[false,3],[true,1]]){
   const out=[];
   for(const c of cases){
    const capture=!!(shots&&!versus&&level===1&&c.shot);
    const r=await simulate(live.page,c,{versus,level,shots:capture});
    assert.equal(r.timeline.length>0,c.hit,JSON.stringify({...r,img:undefined}));
    for(const k of c.kinds||[])assert.ok(r.kinds.includes(k),k+' '+JSON.stringify({...r,img:undefined}));
    for(const k of c.draw||[])assert.ok(r.draw.includes(k),k+' '+JSON.stringify({...r,img:undefined}));
    if(c.name==='f-ready'){assert.equal(r.effects.fired,2);assert.equal(r.primed,false);assert.ok(r.wire.includes('shot issued'));}
    if(c.name==='f-flat')assert.equal(r.effects.fired,1);
    if(c.name==='f-cancelled'){assert.equal(r.effects.fired,undefined);assert.equal(r.primed,true);assert.ok(!r.draw.includes('strike'));}
    if(c.name==='f-poor'){assert.equal(r.blockedCooldown,0);assert.equal(r.debit,0);}
    if(c.name==='r-stop'){assert.equal(r.effects.pinned,1);assert.equal(r.timeline.length,1);}
    if(c.name==='e-bank')assert.ok(r.wire.includes('wall origin'));
    if(c.slot==='ult'){
     assert.equal(r.stage.length,2,JSON.stringify({...r,img:undefined}));
     assert.ok(r.stage[1][1]-r.stage[0][1]>=31);
     assert.ok(r.wire.includes('ult phase'));
    }
    if(old){
     const prev=await simulate(old.page,c,{versus,level,shots:false});
     const keys=['timeline','stage','x','y','debit','primed','pin','blockedCooldown'];
     for(const k of keys)assert.deepEqual(r[k],prev[k],c.name+' '+r.mode+' '+level+' changed '+k);
    }
    if(capture){assert.ok(r.img?.startsWith('data:image/png'));fs.writeFileSync(path.join(shots,c.name+'.png'),Buffer.from(r.img.split(',')[1],'base64'));}
    out.push({k:c.name,h:r.timeline});count++;
   }
   summary.push({versus,level,out});
  }
  assert.deepEqual(live.errors,[]);assert.deepEqual(live.missing,[]);
  if(old)assert.deepEqual(old.errors,[]);
  console.log(JSON.stringify({passed:count,baselineCompared:!!old,decoded:keys.length,summary}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
