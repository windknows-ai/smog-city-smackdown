'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:52733/',baseline=process.argv[3],shotDir=process.env.SHAKESPEARE_SHOTS;
assert.equal(new URL(url).hostname,'127.0.0.1','Only localhost');
async function localOnly(p){
 await p.setRequestInterception(true);
 p.on('request',r=>(r.url().startsWith('http://127.0.0.1:')||r.url().startsWith('data:'))?r.continue():r.abort());
 await p.evaluateOnNewDocument(()=>{
  const WS=WebSocket,RTC=RTCPeerConnection,F=fetch;
  window.WebSocket=class extends WS{constructor(u,...a){if(new URL(u).hostname!=='127.0.0.1')throw Error('remote WS blocked in QA');super(u,...a);}};
  window.fetch=(x,...a)=>new URL(typeof x==='string'?x:x.url,location.href).hostname==='127.0.0.1'?F(x,...a):Promise.reject(Error('remote fetch blocked'));
  window.RTCPeerConnection=class extends RTC{constructor(c){super({...c,iceServers:[]});}};
 });
}
const cases=[
 {name:'exit-charge',key:'gale',dx:127,hit:true,art:['pose-exit','bear-run','bear-step'],shots:[3,11,20]},
 {name:'exit-depth',key:'gale',dx:125,dy:56,hit:false},
 {name:'exit-roar',key:'gale',x:200,dx:594,dy:57,hit:false},
 {name:'tongue',key:'root',dx:153,hit:true,art:['pose-quill','quill','insult-mark'],shots:[4,12,22]},
 {name:'tongue-miss',key:'root',dx:153,dy:49,hit:false},
 {name:'tongue-provoke',key:'root',dx:153,second:215,hit:true},
 {name:'tempest',key:'vac',dx:88,hit:false,art:['pose-wind','wind-left','wind-right'],shots:[5,19,47]},
 {name:'tempest-catch',key:'vac',dx:175,proj:true,hit:false},
 {name:'tempest-tier-three',key:'vac',dx:132,third:true,art:['wind-left','wind-right']},
 {name:'coin-default-heads',key:'beam',dx:173,random:.15,hit:true,art:['pose-coin','pose-flick','comedy'],shots:[7,11,18]},
 {name:'coin-default-tails',key:'beam',dx:173,random:.85,hit:false,art:['tragedy'],shots:[18]},
 {name:'coin-default-far',key:'beam',dx:363,random:.15,hit:true},
 {name:'coin-poor',key:'beam',dx:117,random:.15,energy:49,hit:false},
 {name:'spotlight',key:'ult',dx:157,hit:true,art:['pose-bow','curtain','footlights','spotlight'],shots:[9,25,43,50,61,90]},
 {name:'spotlight-out',key:'ult',x:55,dx:789,hit:false},
 {name:'spotlight-sequence',key:'ult',dx:153,second:270,hit:true}
];
const direction=[
 {name:'front-overrides-tail',dx:116,random:.85,result:1},
 {name:'rear-overrides-head',dx:-116,random:.15,result:0},
 {name:'faces-left-front',dx:-116,face:-1,random:.85,result:1},
 {name:'faces-left-rear',dx:116,face:-1,random:.15,result:0},
 {name:'center-keeps-head',dx:18,random:.15,result:1},
 {name:'center-keeps-tail',dx:18,random:.85,result:0},
 {name:'out-of-mark',dx:260,random:.15,result:null},
 {name:'off-depth',dx:116,dy:33,random:.15,result:null},
 {name:'jump-over',dx:116,z:49,random:.15,result:null},
 {name:'side-step-before-cue',dx:116,moveAt:6,moveY:34,random:.15,result:null},
 {name:'step-in-before-cue',dx:116,dy:34,moveAt:6,moveY:0,random:.85,result:1},
 {name:'release-locks-blocking',dx:116,releaseAt:5,random:.85,result:1},
 {name:'late-press-no-blocking',dx:116,lateAt:6,random:.85,result:0,ordinary:true},
 {name:'near-edge-no-reach-extension',x:55,dx:789,random:.15,result:null},
 {name:'ally-on-front-mark',dx:320,ally:116,random:.15,result:null}
].map(c=>({...c,key:'beam',direction:true,shots:[5,13,19]}));
function save(k,s){if(!shotDir||!s)return;fs.mkdirSync(shotDir,{recursive:true});fs.writeFileSync(path.join(shotDir,k+'.png'),Buffer.from(s.split(',')[1],'base64'));}
async function load(b,u,view,suspend=true){
 const p=await b.newPage(),errors=[],bad=[];await localOnly(p);
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&/\/fx\/shakespeare-v2-/.test(r.url()))bad.push(r.url());});
 await p.setViewport({width:1200,height:675});
 if(suspend)await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});
 await p.goto(u,{waitUntil:'load'});
 await p.waitForFunction(()=>CLASSES.shakespeare&&SPR.shakespeare,{timeout:12000,polling:75});
 if(view)await p.waitForFunction(()=>typeof SHAKESPEARE_STAGE!=='undefined'&&SHAKESPEARE_STAGE.ready(),{timeout:4000,polling:75});
 return {p,errors,bad};
}
async function battle(page,c,v,level,view){
 return page.evaluate(({c,v,level,view,proof})=>{
   CINE_PROFILE.shakespeare=undefined;toTitle();startTraining('shakespeare',v);
   Object.assign(G.training,{level,invincible:false,freeEnergy:false,unlimitedEnergy:false,noCooldown:false,collapsed:true});
   const a=G.players[0],e=G.training.target,x=c.x??440,y=(GT+GB)/2,dir=c.face||1,ex=x+c.dx,dy=c.dy||0,en=c.key==='ult'?ultCost(1,a):c.energy??130;
   Object.assign(a,{x,y,z:0,inv:0,meter:en,face:dir,state:'idle',vx:0,vy:0,vz:0,hp:540,maxHp:650});
   Object.assign(e,{x:ex,y:y+dy,z:c.z||0,hp:900,maxHp:900,inv:0,state:e.isP?'idle':'move',face:-dir,vx:0,vy:0,vz:0});
   let e2;
   if(!v&&c.second){e2=spawn('gob',true);Object.assign(e2,{x:x+c.second,y,z:0,hp:900,maxHp:900,inv:0,state:'move',trainingDummy:true});}
   if(c.ally){spawnTrainingAlly();Object.assign(G.training.ally,{x:x+c.ally,y,z:0,hp:650,maxHp:650,inv:0,state:'idle'});}
   const out={hit:[],hit2:[],locks:[],pull:[],casts:[],outcome:null,marks:null,stun:0,actor:[],img:{},wire:[],art:[],catch:false,allyHp:G.training.ally?.hp};
   const art=new Set(),last=new Set(),di=ctx.drawImage,random=Math.random;
   ctx.drawImage=function(img,...aa){const m=img?.src?.match(/\/fx\/shakespeare-v2-(.+)\.webp$/);if(m)art.add(m[1]);return di.call(this,img,...aa);};
   Math.random=()=>c.random??.17;
   devRelease(DEV.solo,'down'); if(c.direction&&!c.ordinary)devPress(DEV.solo,'down');a.buf[c.key]=5;
   try{
    for(let f=1;f<=88;f++){
     const hp=e.hp,hp2=e2?.hp,ey=y+(c.moveAt&&f>=c.moveAt?c.moveY:dy);
     // Let actual F/U hit and displacement occur; reset only the dummy's controlled starting line.
     Object.assign(e,{x:ex,y:ey,z:c.z||0,vx:0,vy:0,vz:0});
     if(c.releaseAt===f)devRelease(DEV.solo,'down');
     if(c.lateAt===f)devPress(DEV.solo,'down');
     if(c.proj&&f===12)G.proj.push({owner:'enemy',kind:'smog',el:'flow',x:a.x+97,y:a.y,z:45,vx:-.01,life:15,r:12,dmg:3});
     G.mols=[];G.props=[];G.pickups=[];
     step();
     if(f===1){out.debit=+(en-a.meter).toFixed(4);out.cd=c.key==='ult'?a.ultCool:a.cds[c.key]||0;a.buf[c.key]=0;}
     if(e.hp!==hp)out.hit.push([f,+(hp-e.hp).toFixed(4)]);
     if(e2&&e2.hp!==hp2)out.hit2.push([f,+(hp2-e2.hp).toFixed(4)]);
     if(e.x!==ex)out.pull.push([f,+(e.x-ex).toFixed(3)]);
     if(e.stun>out.stun){out.stun=e.stun;out.locks.push([f,e.stun,e.rooted||0]);}
     if(f<10&&a.state==='cast')out.casts.push([a.cast,a.t]);
     if(f===4||f===20)out.actor.push([+(a.x-x).toFixed(3),a.inv||0]);
     if(c.proj&&f===12)out.catch=!G.proj.some(q=>q.owner==='enemy'&&q.life>0);
     for(const o of G.hk.filter(o=>o.by===a)){
      if(o.kind==='skmask'&&o.a<=1&&out.outcome===null)out.outcome=o.a;
      if(o.kind==='spot'&&o.a===2)out.marks=[o.x,o.y,o.b];
      const id=o.kind+':'+o.a+':'+(o.kind==='spot'||o.kind==='skmask'?o.b:0);
      if(!view||last.has(id))continue;
      last.add(id);const u=unpackSkillFx(packSkillFx(o));if(o.kind!==u.kind||o.a!==u.a||o.b!==u.b||o.tg&&o.tg!==u.tg)throw Error('wire changed '+id);
      ctx.save();try{HKD[o.kind].draw(u);}finally{ctx.restore();}out.wire.push(id);
     }
     if(view&&(f<=34||f%3===0||c.shots?.includes(f))){G.flash=G.wipe=0;render();}
     if(view&&proof&&c.shots?.includes(f))out.img[f]=document.querySelector('canvas').toDataURL('image/png');
     if(![a.x,a.y,a.hp,e.hp,a.meter].every(Number.isFinite))throw Error('nonfinite combat');
    }
   }finally{ctx.drawImage=di;Math.random=random;devRelease(DEV.solo,"down");}
   out.art=[...art];
   if(G.training.ally)out.allyHp=G.training.ally.hp;
   return out;
 },{c,v,level,view,proof:Boolean(shotDir&&v&&level===1&&(!c.direction||['front-overrides-tail','rear-overrides-head','side-step-before-cue'].includes(c.name)))});
}
async function passive(page,v,view){
 return page.evaluate(({v,view})=>{
   CINE_PROFILE.shakespeare=undefined;toTitle();startTraining('shakespeare',v);
   Object.assign(G.training,{level:1,invincible:false,freeEnergy:false,unlimitedEnergy:false,noCooldown:false,collapsed:true});
   const a=G.players[0],e=G.training.target,x=410,y=(GT+GB)/2;
   Object.assign(a,{x,y,z:0,inv:0,meter:20,face:1,state:'idle',vx:0,vy:0,vz:0});
   Object.assign(e,{x:v?450:759,y,z:0,hp:950,maxHp:950,inv:0,state:e.isP?'idle':'move',face:-1,vx:0,vy:0,vz:0});
   const hit=[],acts=[],notes=[],seen=new Set(),grants=[],oldGain=gainMeter;
   let round,prev=a.sigK,cdBefore;
   gainMeter=(p,amt,raw)=>{if(raw&&p===a&&amt>=10)grants.push(amt);return oldGain(p,amt,raw);};
   try{
    for(round=0;round<(v?25:5);round++){
     Object.assign(a,{x,y,z:0,face:1,state:'idle',t:0,cast:null,vx:0,vy:0,vz:0,atk:null,pinUntil:0});
     for(const slot of SLOTS)a.cds[slot]=450;
     const enemy=v?e:spawn('gob',true);
     Object.assign(enemy,{x:447,y,z:0,inv:0,stun:0,rooted:0,vx:0,vy:0,vz:0,t:0,face:-1,state:v?'idle':'move',trainingDummy:true});
     if(!v){enemy.hp=1;enemy.maxHp=10;}
     a.buf.light=5;
     for(let f=0;f<39;f++){
      const frame=G.frame,cd=a.cds.beam;
      Object.assign(enemy,{x:447,y,z:0,vx:0,vy:0,vz:0});
      G.mols=[];G.props=[];G.pickups=[];step();
      if(f===0)a.buf.light=0;
      if(a.sigK!==prev){hit.push([a.sigK,enemy.hp<1]);prev=a.sigK;}
      if(cd-a.cds.beam>G.frame-frame)acts.push([a.sigK,cd-a.cds.beam-(G.frame-frame),a.cds.beam]);
      if(view)for(const o of G.hk)if(o.kind==='spot'&&o.a===6&&!seen.has(o)){seen.add(o);notes.push(o.r);}
     }
    }
   }finally{gainMeter=oldGain;}
   const armed=Boolean(a.actBuf);
   if(v){
    Object.assign(a,{x,y,z:0,state:'idle',t:0,cast:null,vx:0,vy:0,vz:0,atk:null,pinUntil:0});a.cds.vac=0;a.buf.vac=5;
    for(let t=0;t<10;t++)step();
   }
   return {hit,acts,notes,grants,armed,spent:!a.actBuf,age:G.frame-(a.actT||-999)};
 },{v,view});
}

async function gameplay(b){
 const cur=await load(b,url,true),old=baseline?await load(b,baseline,false):null,summary=[],blocked=[];
 const wire=async page=>page.evaluate(()=>({fx:[...HKK],cast:[...CST]}));
 const now=await wire(cur.p);if(old){const oldWire=await wire(old.p);for(const k of ['cast','fx'])assert.deepEqual(now[k].slice(0,oldWire[k].length),oldWire[k],'published '+k+' IDs');}
 for(const [v,l] of [[false,1],[false,3],[true,1]])for(const c of cases){
  const g=await battle(cur.p,c,v,l,true),n=c.name+' '+(v?'PvP':'PvE-'+l);
  if(old){const a=await battle(old.p,c,v,l,false);for(const k of ['hit','hit2','locks','pull','outcome','stun','actor','cd','debit','catch'])assert.deepEqual(g[k],a[k],n+' baseline '+k);}
  if(c.hit&&!c.third)assert.ok(g.hit.length,n+' expected target hit');
  if(c.name==='coin-poor')assert.equal(g.debit+g.cd,0,n+' energy rejection');
  if(c.proj&&!v){assert.ok(g.catch,n+' projectile interception');assert.ok(g.wire.some(k=>k.startsWith('spot:5:')),n+' missing genuine intercepted shot');}
  if(c.name==='exit-roar'){assert.equal(g.stun>0,l===3,n+' terminal roar reaction');if(l===3)assert.ok(g.art.includes('bear-brake'));}
  if(c.name==='tongue-provoke')assert.equal(g.hit2.length>0,!v,n+' target never brawled another monster or affected a spectator');
  if(c.name==='tempest-tier-three')assert.equal(g.hit.length>0,l===3,n+' unexpected Tempest I / III lightning');
  if(c.name==='spotlight-sequence'&&!v)assert.ok(g.hit2.at(-1)?.[0]>g.hit[0][0],n+' ultimate lost sequential targets');
  for(const a of c.art||[])if(l===1)assert.ok(g.art.includes(a),n+' missing '+a+' '+g.art);
  for(const [f,s] of Object.entries(g.img))save(c.name+'-'+f,s);
  summary.push([n,g.hit,g.hit2,g.stun,g.outcome]); if(process.env.SHAKESPEARE_VERBOSE)console.error(n);
 }
 for(const v of [false,true])for(const c of direction){
  const g=await battle(cur.p,c,v,1,true),n=c.name+' '+(v?'PvP':'PvE');
  assert.equal(g.outcome,c.result,n+' wrong genuine outcome');
  assert.equal(Boolean(g.marks),!c.ordinary,n+' stage marker not rendered');
  if(g.marks){assert.equal(g.marks[2],c.face||1,n+' not mirrored');assert.ok(g.art.includes('stage-tape'),n+' absent painted ground marks');}
  if(c.ally)assert.equal(g.allyHp,650,n+' affected ally');
  assert.equal(g.cd,546,n+' altered cooldown');assert.equal(g.debit,50,n+' altered energy cost');
  if(c.result===0){assert.ok(!g.hit.length&&g.stun>0,n+' changed control branch');}
  if(c.result===null){assert.ok(!g.hit.length&&g.stun===0,n+' changed whiff');}
  if(c.result===1)assert.ok(g.hit.length&&!g.locks.some(([,s,root])=>root>0),n+' changed strike branch');
  if(v&&['front-overrides-tail','rear-overrides-head','side-step-before-cue'].includes(c.name))for(const [f,s] of Object.entries(g.img))save(c.name+'-'+f,s);
  blocked.push([n,g.outcome,g.marks,g.hit,g.stun]); if(process.env.SHAKESPEARE_VERBOSE)console.error(n);
 }
 for(const p of [cur,old].filter(Boolean)){assert.deepEqual(p.errors,[]);assert.deepEqual(p.bad,[]);}
 const pass=[];
 for(const v of [false,true]){
  const m=await passive(cur.p,v,true),label=v?'PvP':'PvE';
  assert.equal(m.hit.length,v?25:5,label+' real basic hits / KOs');
  assert.deepEqual(m.notes,v?[1,2,3,4,5]:[1],label+' painted act transitions');
  assert.deepEqual(m.grants,v?[10,10,10,10,10]:[25],label+' act resources unchanged');
  if(v){assert.ok(m.armed&&m.spent&&m.age<10,'fifth act no finale window');assert.deepEqual(m.acts.map(i=>i[1]),[60,60,60,60,60]);}
  else assert.deepEqual(m.acts.map(i=>i[2]),[0],'PvE act must clear cooldown');
  if(old){const base=await passive(old.p,v,false);for(const key of ['hit','acts','grants','armed','spent','age'])assert.deepEqual(m[key],base[key],label+' passive parity '+key);}
  pass.push([label,m.notes,m.grants,m.armed]);
 }
 const ui=await cur.p.evaluate(()=>{
  LANG='en';const en=[false,true].map(v=>matchSkillText('shakespeare',3,v).body);
  LANG='zh';const zh=[false,true].map(v=>matchSkillText('shakespeare',3,v).body);
  return {en,zh};
 });
 assert.ok(ui.en.every(t=>t.includes('Hold Down when casting F')&&t.includes('jump to dodge')));
 assert.ok(ui.zh.every(t=>t.includes('按住下方向键再按 F')&&t.includes('走出标记或起跳')));
 return {native:summary.length,staged:blocked.length,wire:[now.fx.length,now.cast.length],pass,summary,blocked};
}
async function clock(b){
 const p=await load(b,url,true),rows=[];
 for(const reduced of [false,true]){
  await p.p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]);
  for(const [name,key,versus,need,dur] of [['Q','gale',true,false,0],['E','root',true,false,0],['R','vac',true,false,0],
    ['F','beam',true,true,61],['U','ult',true,true,117],['low-F','beam',true,false,0],['PvE-F','beam',false,false,0],['PvE-U','ult',false,false,0]]){
   const row=await p.p.evaluate(({name,key,versus})=>{
    toTitle();startTraining('shakespeare',versus);G.training.collapsed=true;G.training.freeEnergy=false;G.training.unlimitedEnergy=false;
    const q=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(q,{x:437,y,z:0,face:1,meter:name==='low-F'?49:key==='ult'?ultCost(1,q):130,hp:650,inv:0,state:'idle'});
    Object.assign(e,{x:553,y,hp:900,inv:0,z:0});
    G.mols=[];G.props=[];G.pickups=[];
    const state=()=>[G.frame,q.x,q.y,q.z,q.hp,q.meter,q.cds.beam||0,q.ultCool||0,e.x,e.y,e.hp];
    const initial=state();q.buf[key]=5;step();const first=pvpCinematicView();
    if(!first)return {cue:false,tick:G.frame-initial[0],spent:initial[5]-q.meter};
    const registry=key==='beam'?CINE_F_LOCAL:CINE_ART,orig=registry.shakespeare,d=ctx.drawImage,r=ctx.fillRect,s=ctx.setTransform,sc=ctx.scale,tr=ctx.translate;
    const art=new Set();let inside=false,full=0,cam=0,big=0,visual=0,elapsed=0,img=null;
    registry.shakespeare=(a,c,g)=>{visual++;inside=true;try{return orig(a,c,g);}finally{inside=false;}};
    ctx.drawImage=function(a,...rest){const m=a?.src?.match(/\/fx\/shakespeare-v2-(.+)\.webp$/);if(m)art.add(m[1]);return d.call(this,a,...rest);};
    ctx.fillRect=function(x,y,w,h){if(inside&&w>=W*.66&&h>=H*.55)full++;return r.call(this,x,y,w,h);};
    ctx.setTransform=function(...a){if(inside)cam++;return s.call(this,...a);};
    ctx.scale=function(x,y){if(inside&&(Math.abs(x)!==1||Math.abs(y)!==1))cam++;return sc.call(this,x,y);};
    ctx.translate=function(x,y){if(inside&&Math.hypot(x-q.x,y-q.y)>221)big++;return tr.call(this,x,y);};
    try{
     while(G.cine&&elapsed<140){
      if(state().some((x,i)=>x!==initial[i]))throw Error('simulation advanced inside '+name+' hold');
      if([.18,.35,.52,.68,.72,.75,.79,.83,.87,.89,.92,.95].some(a=>Math.round(first.duration*a)===elapsed)){
       render();
       if(elapsed===Math.round(first.duration*.79))img=document.querySelector('canvas').toDataURL('image/png');
      }
      step();elapsed++;
     }
    }finally{registry.shakespeare=orig;ctx.drawImage=d;ctx.fillRect=r;ctx.setTransform=s;ctx.scale=sc;ctx.translate=tr;}
    return {cue:true,elapsed,dur:first.duration,reduced:first.reducedMotion,visual,art:[...art],full,cam,big,spent:initial[5]-q.meter,img};
   },{name,key,versus});
   assert.equal(row.cue,need,name+' freeze gate');
   if(need){
    assert.deepEqual([row.elapsed,row.dur,row.reduced],[dur,dur,reduced],name+' hold duration');
    assert.equal(row.spent,key==='beam'?50:120,name+' spent before simulation resumed');
    assert.ok(row.visual>1,name+' missing cue across animation');
    const art=key==='beam'?['footlights','folio','pose-coin','pose-flick','coin-head','coin-tail']:['curtain','windlass','spotlight','pose-wind','pose-quill','pose-bow','footlights'];
    for(const k of art)assert.ok(row.art.includes(k),name+' missing cut-in art '+k+' '+row.art);
    if(key==='beam')assert.deepEqual([row.full,row.cam,row.big],[0,0,0],'F must not change camera or darken screen');
    if(!reduced)save('cinematic-'+name,row.img);
   }
   delete row.img;rows.push([name,reduced,row]);
  }
 }
 assert.deepEqual(p.errors,[]);assert.deepEqual(p.bad,[]);
 return {gate:rows.length,rows};
}
async function online(b){
 const host=await(await b.createBrowserContext()).newPage(),guest=await(await b.createBrowserContext()).newPage(),errs=[];
 for(const p of [host,guest]){p.on('pageerror',e=>errs.push(e.message));await localOnly(p);await p.goto(url);}
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>!!NET.room&&!!NET.code,{timeout:15000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:17000});
 await guest.evaluate(()=>{MYLINE=['shakespeare'];sendLine();});
 await host.evaluate(()=>{MYLINE=['ranger'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,850));await host.evaluate(()=>startRoom());
 for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='shakespeare',{timeout:15000});
 const rows=[];
 for(const [key,dx,fx,mode] of [['gale',119,'bear',-1],['root',141,'angry',2],['vac',89,'storm',1],['beam',116,'skmask',1],['ult',147,'spot',0]]){
  const dur=key==='beam'?61:key==='ult'?117:0;
  if(dur)await host.waitForFunction(()=>G.frame>=(G.cineNext||0)&&G.hitstop===0,{timeout:8000});
  await host.evaluate(({key,dx})=>{
   const [e,a]=G.players,y=(GT+GB)/2;
   for(const p of [e,a])Object.assign(p,{x:p===e?650-dx:650,y,z:0,hp:650,maxHp:650,state:'idle',t:0,inv:0,guard:0,stun:0,rooted:0,hardStun:0,pvpSkillStunUntil:0,vx:0,vy:0,vz:0,cast:null,barrier:0,pinUntil:0,knock:false,face:p===e?1:-1});
   G.hk=[];a.meter=key==='ult'?ultCost(1,a):125;
  },{key,dx});
  await guest.waitForFunction(()=>G.players[0].hp===650);
  if(key==='beam')await guest.keyboard.down('s');
  await guest.keyboard.press({gale:'q',root:'e',vac:'r',beam:'f',ult:'i'}[key]);
  if(dur){
   for(const p of [host,guest])await p.waitForFunction(key=>pvpCinematicView()?.slot===key&&G.players[0].hp===650,{timeout:9000},key);
   assert.equal(await guest.evaluate(()=>pvpCinematicView().duration),dur);
  }
  if(key==='beam'){
   const edge=()=>(G.hk||[]).some(o=>o.kind==='spot'&&o.a===2&&o.b===-1&&o.by===G.players[1]);
   for(const p of [host,guest])await p.waitForFunction(edge,{timeout:9000});
   await guest.keyboard.up('s');
  }
  await guest.waitForFunction(({fx,mode})=>G.hk.some(o=>o.kind===fx&&o.a===mode&&o.by===G.players[1]),{timeout:9000},{fx,mode});
  if(key!=='vac')await guest.waitForFunction(()=>G.players[0].hp<650,{timeout:8000});
  else await guest.waitForFunction(()=>G.players[0].x<558,{timeout:8000});
  const a=await host.evaluate(()=>[displayHp(G.players[0].hp)]);
  await guest.waitForFunction(hp=>G.players[0].hp===hp,{timeout:3800},a[0]);
  const z=await guest.evaluate(()=>G.players[0].hp);
  assert.equal(a[0],z,key+' mismatch between authoritative host and guest');
  rows.push({key,host:a[0],guest:z,dur,fx,mode});
 }
 assert.deepEqual(errs,[]);return {online:rows};
}

(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:45000,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});try{console.log(JSON.stringify(await (process.env.SHAKESPEARE_ONLINE?online(b):process.env.SHAKESPEARE_CLOCK?clock(b):gameplay(b))));}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
