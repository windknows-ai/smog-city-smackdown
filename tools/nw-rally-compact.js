'use strict';
const pp=require('puppeteer-core'),A=require('node:assert/strict'),path=require('node:path'),os=require('node:os');
(async()=>{
const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.stack));
 await p.setViewport({width:430,height:932,isMobile:true,hasTouch:true,deviceScaleFactor:2});
 await p.evaluateOnNewDocument(()=>{
  requestAnimationFrame=()=>0;window.plaqueProof={};
  const d=CanvasRenderingContext2D.prototype.drawImage,t=CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
   if(im?.src?.includes('nw-rally-')&&im.src.endsWith('-plaque.webp')){
    const q=this.getTransform(),[x,y,w,h]=args.slice(-4);window.plaqueProof.plate=[q.e+x*q.a,q.f+y*q.d,w*q.a,h*q.d];
   }return d.call(this,im,...args);
  };
  CanvasRenderingContext2D.prototype.fillText=function(s,x,y,...rest){
   if(['变线跳杀','这一球还活着'].includes(s)){
    const q=this.getTransform(),m=this.measureText(s);
    window.plaqueProof.word=[s,q.e+x*q.a,q.f+y*q.d,m.width*q.a];
   }return t.call(this,s,x,y,...rest);
  };
 });
 await p.goto('http://127.0.0.1:53182/?newKits=rally');
 for(const [id,slot,n,title] of [['lindan','beam',19,'变线跳杀'],['leechongwei','ult',13,'这一球还活着']]){
  const result=await p.evaluate((id,slot,n)=>{
   LANG='zh';toTitle();startTraining(id,true);G.training.collapsed=true;
   const [a,e]=G.players,y=(GT+GB)/2;
   Object.assign(a,{x:302,y,face:1,meter:170});Object.assign(e,{x:572,y:y+32,hp:230,maxHp:230});
   a.buf[slot]=6;for(let i=0;i<n;i++)step();window.plaqueProof={};render();
   return {proof:window.plaqueProof,canvas:[cv.width,cv.height,H],role:id};
  },id,slot,n);
  const {word,plate}=result.proof;A(plate&&word,JSON.stringify(result));A.equal(word[0],title);
  const [x,y,w,h]=plate,[s,cx,cy,tw]=word;A(cx-tw/2>x&&cx+tw/2<x+w&&cy>y&&cy<y+h,JSON.stringify(result));
  const topHUD=98*result.canvas[1]/result.canvas[2];
  A(y+2>=topHUD,JSON.stringify(result));
  await p.screenshot({path:path.join(os.tmpdir(),'nw-rally-compact-'+id+'.png')});
  console.log(id,JSON.stringify(result));
 }
 A.deepEqual(errors,[]);console.log('PASS both localized Chinese plaques stay in their artwork and below the left HUD at 430-pixel browser viewport');
}finally{await b.close();}

})().catch(e=>{console.error(e);process.exitCode=1;});
