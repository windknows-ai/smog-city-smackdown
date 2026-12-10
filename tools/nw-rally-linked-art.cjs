'use strict';
const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..');
const origin='http://127.0.0.1:53182/';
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
  window.rallyPaint={};window.rallyFrames={};
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
   const n=im?.src?.split('/').at(-1);
   const result=draw.call(this,im,...args);
   if(n&&im.naturalWidth&&this.globalAlpha>.03&&/^(lindan_|leechongwei_|nw-rally-)/.test(n)){rallyPaint[n]=(rallyPaint[n]||0)+1;
    if(capture&&/^lindan_(?:q|e|r|f|i_toss|i_strike)\.webp$/.test(n)&&!rallyFrames[n])rallyFrames[n]=this.canvas.toDataURL('image/jpeg',.85);
   }
   return result;
  };
 },!!process.env.RALLY_SHOTS);
}
async function artMark(pages){
 return Promise.all(pages.map(p=>p.evaluate(()=>({...window.rallyPaint}))));
}
async function actualArt(pages,names,before){
 return Object.fromEntries(await Promise.all(names.map(async n=>{
  await Promise.all(pages.map(async(p,j)=>{try{await p.waitForFunction((f,c)=>rallyPaint[f]>c,{timeout:4000},n,before[j][n]||0);}catch(e){throw Error(n+' peer '+j+' '+e.message+' '+JSON.stringify(await p.evaluate(()=>({actors:G.players.map(a=>[a.cls,a.x,a.hp,a.state]),paints:rallyPaint}))))}}));
  return [n,await Promise.all(pages.map((p,j)=>p.evaluate(f=>rallyPaint[f],n).then(k=>k-(before[j][n]||0))))];
 })));
}
async function exportArt(page,label){
 if(!process.env.RALLY_SHOTS)return;
 const frames=await page.evaluate(()=>rallyFrames);
 for(const [name,data] of Object.entries(frames))fs.writeFileSync(path.join(process.env.RALLY_SHOTS,label+'-'+name.replace('.webp','.jpg')),Buffer.from(data.split(',')[1],'base64'));
}
module.exports={origin,pinLocalCandidate,watchArt,artMark,actualArt,exportArt};
