'use strict';
const assert=require('node:assert/strict'),puppeteer=require('puppeteer-core');
(async()=>{
 const b=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try {
  const page=await b.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});
  await page.goto(process.argv[2]||'http://127.0.0.1:53831/',{waitUntil:'load'});
  await page.waitForFunction(()=>BRUCE_ART.ready()&&SPR.brucelee?.naturalWidth&&SPRK.brucelee?.[1]?.naturalWidth&&SPRK.brucelee?.[2]?.naturalWidth,{polling:75,timeout:10000});
  const result=await page.evaluate(()=>{
   const out=[];
   for(const pvp of [true,false]) for(const face of [-1,1]){
    toTitle();startTraining('brucelee',pvp);const [p]=G.players,ox=560,oy=(GT+GB)/2;
    const img=SPR.brucelee,draw=ctx.drawImage,shots=[];
    ctx.drawImage=function(im,...a){
     const url=im?.src||'';
     const m=url.match(/\/(?:spr\/(brucelee[^/?]*)|fx\/bruce-v2-(pose-[^/?]+))\.webp(?:\?|$)/);
     if(m)shots.push([m[1]||m[2],Math.round(ctx.globalAlpha*100),Math.round(a.at(-1)),Math.round(a.at(-2)),Math.round(ctx.getTransform().e)]);
     return draw.call(this,im,...a);
    };
    try{
     for(const id of ['L1','L2','L3','H','HC']){
      const a=ATK[id];if(!a)throw Error(id);
      Object.assign(p,{x:ox,y:oy,z:0,face,hp:500,inv:0,kfKey:0,kfFrom:0,kfAt:G.frame,state:'atk',t:a.a0,atk:a,hurtF:-999,awT:0,spinA:0,sy:1});
      shots.length=0;drawSpritePlayer(p,0,img);out.push({pvp,face,id,shots:shots.slice()});
     }
    }finally{ctx.drawImage=draw;}
   }
   return out;
  });
  console.log(JSON.stringify(result));
  assert.deepEqual(errors,[]);
  for(const item of result)assert.equal(item.shots.length,1,item.id+' should paint exactly one anchored body on its active frame');
  const a=result.slice(0,5).map(item=>item.shots[0][0]);
  assert.equal(new Set(a.slice(0,4)).size,4,'three light poses and heavy active pose must differ, not generic frame 2');
  for(const item of result)assert.equal(item.shots[0][4],560,item.id+' model origin did not stay on actor');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

