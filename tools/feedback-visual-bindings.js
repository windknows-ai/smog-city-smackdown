'use strict';
const pp=require('puppeteer-core'), fs=require('fs'), path=require('path'), assert=require('assert/strict');
(async()=>{
  const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  try{
    const page=await b.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
    const out=process.argv[3]||'.';fs.mkdirSync(out,{recursive:true});
    await page.setViewport({width:1200,height:675});
    await page.evaluateOnNewDocument(()=>requestAnimationFrame=()=>1);
    await page.goto(process.argv[2]||'http://127.0.0.1:53054/');
    await page.waitForFunction(()=>fxOk('zeus-crest')&&CC_CIVIC.ready()&&fxOk('darwin-pose-adapt'));
    const cases=[['zeus','gale',28],['zeus','root',36],['zeus','vac',43],['zeus','beam',29],['zeus','ult',77],
      ['darwin','vac',51],['darwin','beam',53,true],['churchill','vac',44],['churchill','ult',30]];
    for(const [name,slot,frames,pvp=false] of cases){
      const result=await page.evaluate(({name,slot,frames,pvp})=>{
        // The shipped art must be exercised by the real cast, not synthetic effect data.
        delete CINE_PROFILE[name];toTitle();startTraining(name,pvp);
        Object.assign(G.training,{level:1,invincible:false,collapsed:true});
        const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
        Object.assign(p,{x:352,y,face:1,z:0,vx:0,vy:0,inv:0,lastEl:'none',hp:72,meter:slot==='ult'?ultCost(1,p):170});
        Object.assign(e,{x:498,y,face:-1,z:0,inv:0,hp:1000,maxHp:1000});
        p.buf[slot]=5;step();for(let i=1;i<frames;i++){p.buf[slot]=0;step();}
        const props=[],save=ctx.drawImage;
        ctx.drawImage=function(img,...a){
          if(/\/fx\/(field-materials|zeus-\w+|churchill-props)\.webp/.test(img.src||''))props.push([img.src.split('/').at(-1),ctx.getTransform().e,ctx.getTransform().f]);
          return save.call(this,img,...a);
        };
        G.flash=G.wipe=0;render();ctx.drawImage=save;
        return {x:p.x,y:p.y-p.z,props,state:p.state,coverage:e.hp};
      },{name,slot,frames,pvp});
      assert(result.props.length,JSON.stringify({name,slot,result}));
      if(name==='darwin')assert(result.props.some(p=>p[0]==='field-materials.webp'),JSON.stringify(result));
      if(name==='zeus')assert(result.props.some(p=>!p[0].startsWith('zeus-pose')),JSON.stringify(result));
      console.log(name,slot,result.state,result.props.map(p=>p[0]).join(','));
      await page.screenshot({path:path.join(out,name+'-'+slot+'.png')});
    }
    assert.deepEqual(errors,[]);
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
