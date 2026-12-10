'use strict';
const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..');
const origin='http://127.0.0.1:53194/';
const mime={'.js':'application/javascript','.html':'text/html','.webp':'image/webp','.png':'image/png','.css':'text/css','.json':'application/json'};
async function pinLocalCandidate(page) {
 await page.setRequestInterception(true);
 page.on('request',async req=>{
  const url=new URL(req.url());
  if(url.origin!==new URL(origin).origin&&url.hostname!=='candidate.invalid')return req.continue();
  const name=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
  if(!name.startsWith(root+path.sep))return req.abort();
  try{await req.respond({status:200,contentType:mime[path.extname(name)]||'application/octet-stream',body:await fs.promises.readFile(name)});}
  catch{if(!req.isInterceptResolutionHandled())await req.respond({status:404,body:''});}
 });
}
async function watchArt(page){
 await page.evaluateOnNewDocument(capture=>{
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  window.linkedPaint={};window.linkedFrames={};
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
   const n=im?.src?.split('/').at(-1);
   const result=draw.call(this,im,...args);
   if(n&&im.naturalWidth&&this.globalAlpha>.03&&/^(kobe_|light_|nw-kobe-|nw-light-)/.test(n)){linkedPaint[n]=(linkedPaint[n]||0)+1;
    if(capture&&/^(?:kobe|light)_(?:q|e|r|f(?:_brake|_release)?|i(?:_gather|_release)?)\.webp$/.test(n)&&!(n in linkedFrames)){linkedFrames[n]=null; const canvas=this.canvas; queueMicrotask(()=>{linkedFrames[n]=canvas.toDataURL('image/jpeg',.85);});}
   }
   return result;
  };
 },!!process.env.NW_LINKED_SHOTS);
}
async function artMark(pages){
 return Promise.all(pages.map(p=>p.evaluate(()=>({...window.linkedPaint}))));
}
async function actualArt(pages,names,before){
 return Object.fromEntries(await Promise.all(names.map(async n=>{
  await Promise.all(pages.map(async(p,j)=>{try{await p.waitForFunction((f,c)=>linkedPaint[f]>c,{timeout:4000},n,before[j][n]||0);}catch(e){throw Error(n+' peer '+j+' '+e.message+' '+JSON.stringify(await p.evaluate(()=>({actors:G.players.map(a=>[a.cls,a.x,a.hp,a.state]),paints:linkedPaint}))))}}));
  return [n,await Promise.all(pages.map((p,j)=>p.evaluate(f=>linkedPaint[f],n).then(k=>k-(before[j][n]||0))))];
 })));
}
async function exportArt(page,label){
 if(!process.env.NW_LINKED_SHOTS)return;
 const frames=await page.evaluate(()=>linkedFrames);
 for(const [name,data] of Object.entries(frames))fs.writeFileSync(path.join(process.env.NW_LINKED_SHOTS,label+'-'+name.replace('.webp','.jpg')),Buffer.from(data.split(',')[1],'base64'));
}
module.exports={origin,pinLocalCandidate,watchArt,artMark,actualArt,exportArt};
