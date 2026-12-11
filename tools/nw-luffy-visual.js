'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core'),path=require('node:path'),os=require('node:os');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage(),errs=[],fails=[];p.on('pageerror',e=>errs.push(e.stack));p.on('response',r=>{if(r.status()>=400&&/luffy/.test(r.url()))fails.push(r.url());});await p.setViewport({width:1200,height:730});
 await p.evaluateOnNewDocument(()=>{
   requestAnimationFrame=()=>0;globalThis.draws=[];
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(i.src?.includes('luffy'))draws.push(i.src.split('/').at(-1));return draw.call(this,i,...a);};
 });
 await p.goto((process.env.NW_LUFFY_URL||'http://127.0.0.1:53190/?newKits=luffy'));
 const decode=await p.evaluate(async()=>{
   const names=[...['','_w','_h','_k0','_k1','_k2','_k3','_q','_e','_r','_f_gather','_f_stamp','_i_bounce','_i_land'].map(s=>'spr/luffy'+s+'.webp'),'art/luffy.webp',...['arm','leg','rebound','balloon','bounce','punch','impact','plaque'].map(s=>'fx/nw-luffy-'+s+'.webp')];
   return Promise.all(names.map(async path=>{const i=new Image();i.src=path;await i.decode();return i.naturalWidth;}));
 });
 assert.equal(decode.length,23);
 const samples={
  q:['luffy_q.webp','nw-luffy-arm.webp'],e:['luffy_e.webp','nw-luffy-rebound.webp'],r:['luffy_r.webp','nw-luffy-balloon.webp'],
  fcue:['luffy_f_gather.webp','nw-luffy-bounce.webp','nw-luffy-plaque.webp'],
  fhook:['luffy_f_gather.webp','nw-luffy-leg.webp'],ffire:['luffy_f_stamp.webp','nw-luffy-bounce.webp'],fcontact:['nw-luffy-impact.webp'],
  imorph:['luffy_i_bounce.webp','nw-luffy-bounce.webp'],
  icue:['luffy_i_bounce.webp','nw-luffy-bounce.webp','nw-luffy-plaque.webp'],
  ifire:['luffy_i_land.webp','nw-luffy-punch.webp'],icontact:['nw-luffy-impact.webp']
 };
 const actual={};
 for(const k of Object.keys(samples)){
   const result=await p.evaluate(k=>{
    toTitle();startTraining('luffy',true);Object.assign(G.training,{collapsed:true,noCooldown:false});
    const [a,e]=G.players,y=(GT+GB)/2;Object.assign(a,{x:300,y,face:1,z:0,meter:170});Object.assign(e,{x:398,y,hp:240,maxHp:240});
    const run=n=>{for(let i=0;i<n;i++)step();};
    if(k.startsWith('i')){
      e.x=646;a.buf.ult=6;run(2);
      if(k!=='imorph'){a.buf.ult=6;run(24);a.buf.ult=6;run(24);a.buf.ult=6;run({icue:23,ifire:85,icontact:96}[k]);}
    }else if(k==='ffire'||k==='fcontact'){
      a.buf.beam=6;run(72);a.buf.beam=6;run(k==='ffire'?7:12);
    }else{
      e.x=k==='r'?350:398;
      a.buf[{q:'gale',e:'root',r:'vac',fcue:'beam',fhook:'beam'}[k]]=6;run({q:7,e:10,r:10,fcue:20,fhook:44}[k]);
    }
    draws.length=0;render();return {files:[...new Set(draws)],state:a.state,t:a.t,hp:e.hp,cue:pvpCinematicView()?.slot};
   },k);
   actual[k]=result;
   for(const file of samples[k])assert(result.files.includes(file),k+' '+file+' '+JSON.stringify(result));
   await p.screenshot({path:path.join(os.tmpdir(),'nw-luffy-'+k+'.png')});
 }
 assert.deepEqual(errs,[]);assert.deepEqual(fails,[]);
 console.log('PASS 23 image decodes, 11 in-game canvas frames and both plaque/cue illustrations',JSON.stringify(actual));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
