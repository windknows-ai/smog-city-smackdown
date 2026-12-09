const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53048/';
(async()=>{const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.setViewport({width:960,height:540});
await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(url);
const out=await p.evaluate(()=>{
 const result=[];
 const stage=(hero,pvp=true)=>{toTitle();startTraining(hero,pvp);const [a]=G.players;a.meter=240;return a;};
 const press=slot=>{devRelease(DEV.solo,slot);devPress(DEV.solo,slot);step();};
 const settle=()=>{let i=0;while(pvpCinematicView()&&++i<170)step();};
 const q=stage('qin');press('beam');settle();
 for(let i=0;i<20&&!q.barrier;i++)step();
 if(q.barrier!==10)throw Error('Qin native F did not apply original shield');
 const authorityMask=statusFxMask(q), skin=(authorityMask>>QIN_SKIN_SHIFT)&3;
 if(skin!==2)throw Error('F shield style not transmitted');
 // Reproduce a guest with an expired/missing transient VFX but an outstanding
 // authoritative Qin shield. It may fade but must never become the default circle.
 const real=G.hk,old=paintFx;
 let generic=0, props=0;
 paintFx=function(id,n,...r){if(id==='status-protection'&&n===0)generic++;return old(id,n,...r);};
 // Read the actual body-registered material draw, rather than a front prop.
 const img=ctx.drawImage;
 let drewBody=false;
 ctx.drawImage=function(im,...a){if(im instanceof HTMLCanvasElement&&drewBody)props++;drewBody=!!im.src?.includes('/qin');return img.call(this,im,...a);};
 q.netStatus=(authorityMask & ~(15<<QIN_FADE_SHIFT))|(2<<QIN_FADE_SHIFT);
 G.hk=real.filter(o=>!((o.kind==='qi-sentinel')&&o.by===q&&o.z===5));
 NET.role='guest';drawStatusFx(q);drawPlayer(q);
 if(generic!==0||props!==1)throw Error('one snapshot visual gap falls back to old ring '+generic+'/'+props);
 const after=props;q.barrier=0;drawStatusFx(q);drawPlayer(q);
 if(generic||props!==after)throw Error('a stale guest mask showed a shield after expiry');
 q.barrier=50;q.netStatus=STATUS_FX.shield;drawStatusFx(q);
 if(generic!==1)throw Error('unrelated outside shields must retain normal rendering');
 NET.role=null;G.hk=real;paintFx=old;ctx.drawImage=img;
 for(const locale of ['en','zh']){
   setLang(locale);
   for(const id of ['wukong','qin','earhart']){
    for(const slot of ['beam','ult']){
     const p=stage(id);press(slot);
     const cue=pvpCinematicView();if(!cue)throw Error('missing '+slot+' '+id);
     const expected=L(slot==='ult'?classOf(p).ult:classOf(p).sk[3][1]);
     const native=ctx.fillText, seen=[];ctx.fillText=function(...a){seen.push(a);return native.apply(this,a);};
     try{drawPvpSkillName({...cue,progress:.5});}finally{ctx.fillText=native;}
     if(seen.length!==2||seen[1][0]!==expected||seen[1][1]>80||seen[1][2]>155||seen[1][3]>243)throw Error('missing/incorrect local name '+JSON.stringify(seen));
     result.push({locale,id,slot,label:expected});
     settle();
    }
   }
 }
 for(const [pvp,slot] of [[false,'beam'],[false,'ult'],[true,'gale'],[true,'root'],[true,'vac']]){
  stage('wukong',pvp);press(slot);if(pvpCinematicView())throw Error('a non-cinematic slot paused '+slot);
  const native=ctx.fillText;let calls=0;ctx.fillText=function(...v){calls++;return native.apply(this,v);};
  try{drawPvpSkillName(pvpCinematicView());}finally{ctx.fillText=native;}
  if(calls)throw Error('name outside cut-in');
 }
 return {result,genericOnlyForUnrelatedShield:generic};
});
assert.deepEqual(errors,[]);console.log('PASS Qin shield expiry/packet visual gap and skill-ID labels, per locale and mode:',JSON.stringify(out));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
