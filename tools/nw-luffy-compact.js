'use strict';
const a=require('node:assert/strict'),pp=require('puppeteer-core'),path=require('node:path'),os=require('node:os');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage();
 await p.setViewport({width:430,height:932,hasTouch:true,isMobile:true,deviceScaleFactor:1});
 await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);
 await p.goto((process.env.NW_LUFFY_URL||'http://127.0.0.1:53190/?newKits=luffy'));
 await p.evaluate(()=>{
  toTitle();startTraining('luffy',true);LANG='zh';Object.assign(G.training,{collapsed:true,noCooldown:false});
  const [a,e]=G.players,y=(GT+GB)/2;Object.assign(a,{x:300,y,face:1,z:0,meter:170});Object.assign(e,{x:501,y,hp:240,maxHp:240});
 });
 for(const slot of ['beam','ult']){
  const sample=await p.evaluate(slot=>{
    const [a,e]=G.players,y=(GT+GB)/2,run=n=>{for(let i=0;i<n;i++)step();};
    if(slot==='ult'){
     G.cine=null;G.cineNext=0;a.buf.beam=0;a.state='idle';a.buf.ult=6;run(2);a.buf.ult=6;run(24);a.buf.ult=6;run(24);
     Object.assign(a,{x:386,y:y+52});Object.assign(e,{x:525,y:y+52});
    }
    a.buf[slot]=6;run(22);
    const result={},fill=ctx.fillText;
    ctx.fillText=function(text,x,y,...args){if(['拔地盖章','四档弹跳人'].includes(text)){
      result.name={text,x,y,w:this.measureText(text).width};
    }return fill.call(this,text,x,y,...args);};
    render();ctx.fillText=fill;
    return {...result,cue:pvpCinematicView()?.slot,canvas:cv.getBoundingClientRect().toJSON()};
  },slot);
  a.equal(sample.cue,slot);a(sample.name.w<214&&sample.name.y===160&&sample.canvas.width<=430);
  await p.screenshot({path:path.join(os.tmpdir(),'nw-luffy-compact-'+slot+'.png')});
 }
 console.log('PASS compact 430×932 emulated Chinese cast plaques, no text clipping');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
