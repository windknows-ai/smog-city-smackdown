const assert=require('node:assert/strict'),puppeteer=require('puppeteer-core');
(async()=>{
const b=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
const page=await b.newPage();const errs=[];page.on('pageerror',e=>errs.push(e.message));await page.setViewport({width:1440,height:800});await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1});
const url=process.argv[2]||'http://127.0.0.1:51884/index.html';await page.goto(url);
await page.waitForFunction(()=>CLASS_ORDER.every(id=>ART[id]?.naturalWidth),{timeout:15000});
const results=await page.evaluate(()=>{
 const bad=[];let drawn=0;const save=ctx.fillText;let out=[];
 ctx.fillText=function(s,...args){out.push(String(s));return save.call(this,s,...args);};
 try{
 for(const lang of ['zh','en'])for(const mode of [false,true])for(const id of CLASS_ORDER)for(let tab=0;tab<4;tab++){
   setLang(lang);toTitle();openDex();DEX.i=CLASS_ORDER.indexOf(id);DEX.versus=mode;DEX.tab=tab;
   if(tab===0&&!Object.hasOwn(ELC,HERO_EL[id]))bad.push([id,lang,mode,'invalid element']);
   try{
    render();G.frame+=16;out=[];render();
    if(!out.length||out.some(t=>/undefined|NaN/.test(t)))bad.push([id,lang,mode,tab,out.filter(t=>/undefined|NaN/.test(t))]);
    else drawn++;
   }catch(e){bad.push([id,lang,mode,tab,e.message]);}
 }
 }finally{ctx.fillText=save;}
 return {drawn,bad};
});
console.log(JSON.stringify({...results,bad:results.bad.slice(0,15),totalBad:results.bad.length}));
assert.deepEqual(results.bad,[]);assert.equal(results.drawn,51*2*2*4);assert.deepEqual(errs,[]);
if(process.env.DEX_SHOT){
 await page.evaluate(()=>{setLang('zh');toTitle();openDex();DEX.i=CLASS_ORDER.indexOf('yuanzhang');DEX.versus=false;DEX.tab=0;render();G.frame+=20;render();});
 await page.screenshot({path:process.env.DEX_SHOT});
}
}finally{await b.close();}
})().catch(e=>{console.error(String(e).slice(0,1300));process.exitCode=1;});