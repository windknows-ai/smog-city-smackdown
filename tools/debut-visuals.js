const assert=require('node:assert/strict'),puppeteer=require('puppeteer-core');
(async()=>{
 const b=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await b.newPage(), problems=[];
  page.on('pageerror',e=>problems.push(e.message));page.on('response',r=>{if(r.status()>=400&&/\/(spr|art|fx)\/.*(?:qin|yuanzhang|lubu|guanyu|hawking|wright|altman|oppenheimer|naruto|gojo|wukong|zeus|odin|mbappe)/.test(r.url()))problems.push(r.url());});
  await page.setViewport({width:1280,height:720});
  await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1});
  await page.goto(process.argv[2]||'http://127.0.0.1:51889/');
  await page.waitForFunction(()=>DEBUT_ROSTER.every(({id})=>[SPR[id],SPRW[id]?.[1],SPRK[id]?.[2],ART[id]].every(im=>im?.naturalWidth)&&fxOk('debut-'+id)),{timeout:20000});
  const result=await page.evaluate(()=>{
    const summary=[],c=document.createElement('canvas'),m=c.getContext('2d');
    for(const {id} of DEBUT_ROSTER){
      for(const source of [SPR[id],SPRW[id][1],SPRK[id][2]]){
        c.width=source.width;c.height=source.height;m.drawImage(source,0,0);
        if(m.getImageData(0,0,1,1).data[3]!==0)throw Error(id+' missing alpha');
      }
      if(SPRW[id][1]===SPR[id]||SPRK[id][2]===SPR[id])throw Error(id+' missing poses');
      for(const pvp of [false,true]){
        toTitle();startTraining(id,pvp);
        if(!G.players.some(q=>q.cls===id&&sprOf(q)===SPR[id]))throw Error(id+' wrong battle sprite');
        const q=G.players.find(q=>q.cls===id);
        for(const state of ['idle','walk','charge','cast','ult','down']){
          q.state=state;q.t=12;G.frame+=4;drawPlayer(q);
        }
      }
      summary.push(id);
    }
    return summary;
  });
  assert.equal(result.length,14);assert.deepEqual(problems,[]);
  console.log('verified 14 portraits; 42 transparent battle poses; six states in each training mode; all 14 skill paint assets');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});