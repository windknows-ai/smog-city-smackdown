'use strict';
const {strict:assert}=require('node:assert'),puppeteer=require('puppeteer-core');
(async()=>{
 const browser=await puppeteer.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const page=await browser.newPage(); const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await page.setViewport({width:960,height:540});
  await page.goto(process.argv[2]||'http://127.0.0.1:53054/');
  await page.waitForFunction(()=>SPRK.qin?.[2]&&SPRW.qin?.filter(Boolean).length===4&&fxOk('qin-acts-a')&&fxOk('qin-acts-b'));
  const stats=await page.evaluate(()=>{
   const stats=[];
   for(const mode of [true,false])for(const face of [1,-1]){
    toTitle();startTraining('qin',mode);
    const a=G.players[0];a.meter=250;a.face=face;
    const raw=ctx.drawImage,f=[];
    function capture(){
     f.length=0;
     ctx.drawImage=function(im,...v){
      const m=ctx.getTransform();
      f.push({im,v,m:[m.a,m.b,m.c,m.d,m.e,m.f]});
      return raw.call(this,im,...v);
     };
     try{drawPlayer(a);}finally{ctx.drawImage=raw;}
     return f.slice();
    }
    const base=capture();
    a.buf.vac=5;let casting=false;
    for(let i=0;i<20;i++){step();if(a.barrier>0&&a.state==='cast'){casting=true;break;}}
    assertIn(casting,'did not cast');
    for(const mode of ['cast','idle','walk','atk','hurt','down','gap','expired']){
     if(mode==='gap'){
       const real=G.hk;const mask=statusFxMask(a);
       NET.role='guest';a.netStatus=mask;G.hk=G.hk.filter(o=>o.kind!=='qi-sentinel');a.state='idle';
       const rows=capture();assertIn(rows.some(x=>x.im instanceof HTMLCanvasElement),'authoritative guest gap lost its armour');
       NET.role=null;G.hk=real;
       continue;
     }
     if(mode==='expired'){a.barrier=0;a.state='idle';assertIn(!capture().some(x=>x.im instanceof HTMLCanvasElement),'ward remained after expiry');continue;}
     a.state=mode;a.face=face;
     if(mode!=='cast')a.t=mode==='atk'?10:8;
     if(mode==='atk')a.atk=ATK.L1;
     const rows=capture(),layers=rows.filter((x,i)=>x.im instanceof HTMLCanvasElement&&rows[i-1]?.im?.src?.includes('/qin'));
     assertIn(layers.length>0,'missing material in '+mode);
     for(const layer of layers){
      const i=rows.indexOf(layer),prev=rows[i-1];
      assertIn(prev&&prev.im instanceof HTMLImageElement,'material drawn away from base art');
      assertIn(prev.m.every((v,j)=>v===layer.m[j]),'body transform mismatch');
      assertIn(layer.v.every((v,j)=>Math.abs(v-prev.v.at(j-4))<.0001),'body rect mismatch');
      const im=layer.im, t=im.getContext('2d').getImageData(0,0,im.width,im.height).data;
      let content=0,aboveCap=0;
      for(let j=0;j<t.length;j+=4)if(t[j+3]>25){content++;if(j<im.width*4*47)aboveCap++;}
      assertIn(content>80&&aboveCap===0,'mask lacks armour or covers cap');
     }
     stats.push({pvp:mode,face,count:layers.length});
    }
    let generic=0;const old=paintFx;
    paintFx=function(id,n,...args){if(id==='status-protection'&&n===0)generic++;return old(id,n,...args);};
    try{a.barrier=50;drawStatusFx(a);}finally{paintFx=old;}
    assertIn(generic===1&&base.length>0,'outside shield or prior body sprite lost');
   }
   return stats;
   function assertIn(ok,label){if(!ok)throw Error(label);}
  });
  if(process.env.QIN_ARMOUR_SHOT){
    await page.evaluate(()=>{toTitle();startTraining('qin',true);G.training.collapsed=true;const a=ME=G.players[0];a.buf.vac=5;for(let i=0;i<27;i++)step();render();});
    await page.screenshot({path:process.env.QIN_ARMOUR_SHOT});
  }
  assert.deepEqual(errors,[]);
  console.log('PASS Qin body armour bound to every native pose; host guest fallback and expiration, '+stats.length+' cases');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
