const assert=require('node:assert/strict'),puppeteer=require('puppeteer-core');
(async()=>{
 const b=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await b.newPage(), problems=[];
  page.on('pageerror',e=>problems.push(e.message));page.on('response',r=>{if(r.status()>=400&&/\/(spr|art|fx)\/.*(?:qin|yuanzhang|lubu|guanyu|hawking|wright|altman|oppenheimer|naruto|gojo|wukong|zeus|odin|mbappe)/.test(r.url()))problems.push(r.url());});
  await page.setViewport({width:1280,height:720});
  await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1});
  await page.goto(process.argv[2]||'http://127.0.0.1:51889/');
  await page.waitForFunction(()=>DEBUT_ROSTER.every(({id})=>
    [ART[id],SPR[id],SPRW[id]?.[0],SPRW[id]?.[1],SPRW[id]?.[2],SPRW[id]?.[3],SPRK[id]?.[1],SPRK[id]?.[2]]
      .every(im=>im?.naturalWidth)&&fxOk('debut-'+id)),{timeout:30000});
  const result=await page.evaluate(()=>{
    const summary=[],c=document.createElement('canvas'),m=c.getContext('2d');
    const expectPose=(player,pose)=>{
      const draw=ctx.drawImage;
      let used=false;
      ctx.drawImage=function(image,...args){
        if(image===pose)used=true;
        return draw.call(this,image,...args);
      };
      try{drawPlayer(player);}finally{ctx.drawImage=draw;}
      if(!used)throw Error(player.cls+' did not draw '+pose.src);
    };
    for(const {id} of DEBUT_ROSTER){
      if(ART[id].naturalWidth<864||ART[id].naturalHeight<1296)throw Error(id+' undersized portrait');
      const poses=[SPR[id],...SPRW[id],SPRK[id][1],SPRK[id][2]];
      const fingerprints=new Set();
      for(const source of poses){
        c.width=source.naturalWidth;c.height=source.naturalHeight;m.drawImage(source,0,0);
        const pixels=m.getImageData(0,0,c.width,c.height).data;
        for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
          if((x===0||y===0||x===c.width-1||y===c.height-1)&&pixels[(y*c.width+x)*4+3]!==0){
            throw Error(id+' nontransparent edge in '+source.src);
          }
        }
        fingerprints.add(c.toDataURL());
      }
      if(fingerprints.size!==7)throw Error(id+' has repeated poses');
      for(const pvp of [false,true]){
        setLang('zh');toTitle();startTraining(id,pvp);
        if(!G.players.some(q=>q.cls===id&&sprOf(q)===SPR[id]))throw Error(id+' wrong battle sprite');
        const q=G.players.find(q=>q.cls===id);
        if(!tagLabel(q).includes(DEBUT_BY_ID[id].zh))throw Error(id+' wrong Chinese name on battle tag');
        for(const state of ['idle','walk','charge','cast','ult','down']){
          q.state=state;q.t=12;G.frame+=4;drawPlayer(q);
        }
        q.state='walk';q.vx=2;
        for(let i=0;i<4;i++){
          q.cyc=.01+i*Math.PI/2;G.frame++;
          expectPose(q,SPRW[id][i]);
        }
        q.state='cast';q.t=1;G.frame+=4;
        expectPose(q,SPRK[id][1]);
        q.t=12;G.frame+=4;
        expectPose(q,SPRK[id][2]);
      }
      summary.push(id);
    }
    return summary;
  });
  assert.equal(result.length,14);assert.deepEqual(problems,[]);
  console.log('verified 14 portraits, 98 different transparent battle poses, four walk phases in both training modes, and 14 effect paintings');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
