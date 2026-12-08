const assert=require('node:assert/strict'),p=require('puppeteer-core');
(async()=>{const b=await p.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const page=await b.newPage();const e=[];page.on('pageerror',x=>e.push(x.message));await page.setViewport({width:1440,height:800});await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});
 await page.goto(process.argv[2]);
 await page.waitForFunction(()=>DEBUT_ROSTER.every(({id})=>ART[id]?.complete),{timeout:12000});
 const out=await page.evaluate(()=>{
 const a=[];
 const ctx2=document.createElement('canvas').getContext('2d');ctx2.canvas.width=70*7;ctx2.canvas.height=106*2;
 for(const [i,{id}] of DEBUT_ROSTER.entries()){
  const im=ART[id];if(!im||!im.naturalWidth)throw Error('asset not decoded: '+id);
  a.push([id,im.naturalWidth,im.naturalHeight,new URL(im.src).pathname]);
  ctx2.drawImage(im,(i%7)*70,Math.floor(i/7)*106,70,106);
 }
 setLang('zh');toTitle();openSelect('heroes');selectHero(CLASS_ORDER.indexOf('yuanzhang'));render();G.frame+=20;render();
 return {a, preview:ctx2.canvas.toDataURL('image/png')};
 });
 assert.equal(out.a.length,14);assert.equal(new Set(out.a.map(q=>q[3])).size,14);
 assert(out.a.every(([id,w,h,url])=>w>=500&&h>=700&&url==='/art/'+id+'.webp'),JSON.stringify(out.a));
 if(process.env.ART_PROOF){
  require('fs').writeFileSync(process.env.ART_PROOF+'/Smog New Heroes Art.png',Buffer.from(out.preview.split(',')[1],'base64'));
  await page.screenshot({path:process.env.ART_PROOF+'/Smog Zhu in Game.png'});
 }
 assert.deepEqual(e,[]);console.log('14 painted WebP assets decoded, picker rendered');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
