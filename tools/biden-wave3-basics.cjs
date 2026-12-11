const assert=require('node:assert/strict'),pw=require('puppeteer-core'),fs=require('node:fs');
const url=process.argv[2]||'http://127.0.0.1:53801/';assert.equal(new URL(url).hostname,'127.0.0.1');
(async()=>{const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const p=await b.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.setViewport({width:1280,height:720});
 await p.setRequestInterception(true);p.on('request',r=>r.url().startsWith('http://127.0.0.1:')||r.url().startsWith('data:')?r.continue():r.abort());
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
 await p.waitForFunction(()=>SPR.biden?.naturalWidth&&SPRK.biden?.[1]?.naturalWidth&&SPRK.biden?.[2]?.naturalWidth&&Object.values(BIDEN_ART.warmBasics()).every(i=>i.naturalWidth),{polling:50});
 const rows=[];
 for(const versus of [true,false])for(const mode of ['light','heavy','charge','passive-high','passive-low','brace']){
  await p.evaluate((versus,mode)=>{
   Math.random=()=>.371;
   toTitle();startTraining('biden',versus);Object.assign(G.training,{collapsed:true,invincible:false,sparring:false,noCooldown:false});
   const q=ME=G.players[0],e=G.training.target,y=(GT+GB)/2,h=mode==='passive-low'?50:80;
   Object.assign(q,{x:465,y,z:0,face:1,inv:0,state:'idle',meter:120,hp:h,maxHp:150,guard:0,tariffT:0});
   Object.assign(e,{x:496,y,z:0,face:-1,inv:0,hp:650,maxHp:650,barrier:0,cbD:0});
   const capture={q,e,y,h,hit:[],audio:[],frames:[],shots:new Set(),draw:CanvasRenderingContext2D.prototype.drawImage,sound:sfx};
   window.bdBasic=capture;
   sfx=(n,...a)=>{capture.audio.push(n);return capture.sound(n,...a);};
  },versus,mode);
  const proc=n=>p.evaluate(n=>{
   const c=window.bdBasic,{q,e,y,draw}=c;
   for(let i=0;i<n;i++){
    e.x=q.x+31;e.y=y;e.z=0;e.vz=0;e.inv=0;e.cbD=0;
    const before=e.hp,old=q.meter;step();
    for(const o of G.proj)if(o.by===q&&o.sub==='scoop')c.shots.add(o);
    if(e.hp<before)c.hit.push([q.atk?.id,before-e.hp,q.meter-old,G.frame]);
    if(q.state==='atk'&&q.t===q.atk.a0&&!c.frames.some(f=>f[0]===q.atk.id)){
     const paint=[];
     CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
      const name=im?.src?.split('/').at(-1)?.split('?')[0];
      if(/^(biden(_.+)?|biden-local-.+)\.webp$/.test(name||'')&&this.globalAlpha>.04)paint.push([name,this.globalAlpha]);
      return draw.call(this,im,...a);
     };
     try{G.shake=0;render();c.frames.push([q.atk.id,paint]);}finally{CanvasRenderingContext2D.prototype.drawImage=draw;}
    }
   }
  },n);
  if(mode==='heavy'||mode==='charge'){await p.keyboard.down('k');await proc(mode==='charge'?32:5);await p.keyboard.up('k');await proc(65);}
  else if(mode==='light'){for(let j=0;j<45;j++){await p.keyboard.press('j');await proc(3);}}
  else if(mode==='brace'){await p.keyboard.press('r');await proc(120);}
  else{await p.keyboard.press('j');await proc(13);}
  const row=await p.evaluate((mode,versus)=>{
    const c=window.bdBasic,{q,e,h,hit,audio,frames,shots,sound}=c;sfx=sound;
    let brace=null;
    if(mode==='brace'){
     const bd=q.hp;const active=q.againT>G.frame;
     const dealt=()=>{const hp=q.hp;q.inv=0;q.state='idle';q.stun=0;q.hardStun=0;q.cbD=0;if(versus)hkHit(e,q,{dmg:10,stun:0,kb:0},-1);else hurtPlayer(q,10,-1,false,{},e);return hp-q.hp;};
     const reduced=dealt();q.againT=0;const normal=dealt();brace={healed:bd-h,active,reduced,normal};
    }
    return {mode,versus,hit,audio:[...new Set(audio)],frames,shots:shots.size,brace};
  },mode,versus);
  rows.push(row);
  if(mode==='light'){
   assert.equal(row.shots,0,JSON.stringify(row));
   assert.ok(['L1','L2','L3'].every(id=>row.hit.some(x=>x[0]===id)),JSON.stringify(row));
   assert.ok(row.frames.every(([,art])=>art.length===1&&art[0][0].startsWith('biden-local-')),JSON.stringify(row));
   assert.ok(row.audio.includes('bd-staff-light'));
  }
  if(mode==='heavy'||mode==='charge'){
   assert.ok(row.hit.length>0&&row.frames.every(([,art])=>art.length===1&&art[0][0]==='biden_h.webp'),JSON.stringify(row));
   assert.ok(row.audio.includes('bd-staff-heavy'));
  }
  if(mode==='brace')assert.ok(row.brace.active&&row.brace.healed>0&&Math.abs(row.brace.reduced/row.brace.normal-.6)<.002,JSON.stringify(row));
 }
 for(const versus of [true,false]){
  const hi=rows.find(x=>x.versus===versus&&x.mode==='passive-high').hit[0],lo=rows.find(x=>x.versus===versus&&x.mode==='passive-low').hit[0];
  assert.ok(hi&&lo&&Math.abs(lo[1]/hi[1]-1.3)<.003,JSON.stringify({versus,hi,lo}));
  assert.ok(Math.abs(lo[2]/hi[2]-1.5)<.003,JSON.stringify({versus,hi,lo}));
 }
 assert.deepEqual(err,[]);
 if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(rows,null,2));console.log('PASS 12 true keyboard and Canvas local basic/paid role passive/solo R cases.');console.log(JSON.stringify(rows));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
