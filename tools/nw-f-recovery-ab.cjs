const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path'),fs=require('node:fs'),pp=require('puppeteer-core');
const cfg={'base':path.resolve(process.argv[2]||'../smog-new23-private-luffy'),'test':path.resolve(process.cwd())};
const mt={'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.css':'text/css'};
const httpd=http.createServer((q,r)=>{
 const u=new URL(q.url,'http://local'),[_,scope,...seg]=u.pathname.split('/');
 if(!cfg[scope]){r.writeHead(404).end();return;}
 const f=path.resolve(cfg[scope],seg.join('/')||'index.html');
 if(!f.startsWith(cfg[scope]+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile()){r.writeHead(404).end();return;}
 r.setHeader('Content-Type',mt[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r);
});
(async()=>{
 await new Promise(r=>httpd.listen(53967,'127.0.0.1',r));
 const br=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--host-resolver-rules=MAP candidate.invalid 127.0.0.1','--no-proxy-server']});
 try {
 const maps=[];
 for(const branch of ['base','test']){
  const page=await br.newPage(), errs=[];page.on('pageerror',x=>errs.push(x.message));
  await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  const host='http://127.0.0.1:53967/'+branch+'/index.html';
  await page.goto(host+'?newKits=private-six&interactiveLobby=0');
  const out=await page.evaluate(()=>{
   const expected=['captain','ironman','doctorstrange','harrypotter','dumbledore','luffy'];
   const rows=[];
   const tick=n=>{for(let j=0;j<n;j++)step();};
   const wait=(cb)=>{for(let j=0;j<170;j++){if(cb())return;step();}throw Error('Frame wait expired');};
   const press=k=>{devRelease(DEV.solo,k);devPress(DEV.solo,k);step();devRelease(DEV.solo,k);};
   for(const id of expected)for(const mode of [false,true]){
    let seed=314159;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    toTitle();startTraining(id,mode);
    Object.assign(G.training,{level:1,collapsed:true,invincible:false,unlimitedEnergy:false,noCooldown:false,sparring:false});
    const p=G.players[0],e=G.training.target;
    const set=(x=370)=>Object.assign(e,{x,y:420,z:0,state:mode?'idle':'move',hp:10000,maxHp:10000,vx:0,vy:0,vz:0,inv:0,brk:false,ko:false,dead:false,remove:false,pinUntil:0,stun:0,cd:999});
    Object.assign(p,{x:300,y:420,z:0,meter:240,vx:0,vy:0,face:1,inv:0,state:'idle'});
    const wanted=CLASSES[id].sk[3][0];
    set();
    if(id==='ironman'){press('gale');tick(37);set();}
    if(id==='doctorstrange'){press('gale');tick(31);set(322);press('vac');tick(31);set(350);}
    if(id==='dumbledore'){press('root');tick(32);set(373);}
    p.meter=190;
    press('beam');const cue=pvpCinematicView()?.duration??0;
    try{wait(()=>p.state==='cast'&&p.cast===wanted);}catch(e){throw Error(JSON.stringify({id,mode,wanted,cue,cls:p.cls,state:p.state,meter:p.meter,cd:p.cds.beam,fx:G.hk.map(o=>o.kind), roster:CLASS_ORDER.length})+' '+e.message);}
    const accepted=G.frame,meter=p.meter,cd=p.cds.beam,startHP=e.hp;
    const at=HK[wanted].at;
    wait(()=>p.state!=='cast');
    const exit=G.frame-accepted;
    while(G.frame-accepted<30)step();
    if(id==='luffy'||id==='harrypotter')press('beam');
    tick(88);
    const damage=startHP-e.hp;
    rows.push({id,mode,at,exit,cue,meter,cd,damage});
   }
   return {rows,list:CLASS_ORDER.slice(),helper:typeof privateFRecoveryEnd==='function'};
  });
  maps.push(out);assert.deepEqual(errs,[]);
  await page.goto(host+'?interactiveLobby=0');assert.equal(await page.evaluate(()=>CLASS_ORDER.length),51);
  await page.goto(host.replace('127.0.0.1','candidate.invalid')+'?newKits=private-six&interactiveLobby=0');assert.equal(await page.evaluate(()=>CLASS_ORDER.length),51);
  await page.close();
 }
 const [a,b]=maps;assert.equal(a.helper,false);assert.equal(b.helper,true);
 assert.deepEqual(a.list,b.list);assert.equal(b.list.length,57);assert.equal(a.rows.length,12);
 const proof=[];
 for(let i=0;i<a.rows.length;i++){
  const {exit:old,...prev}=a.rows[i],{exit:now,...next}=b.rows[i];
  assert.deepEqual(next,prev);assert.ok(prev.cd>0);
  assert.equal(now,prev.at+Math.floor((old-prev.at)/4));
  proof.push([prev.id,prev.mode?'PvP':'PvE',old-prev.at,now-prev.at,prev.damage]);
 }
 console.log(JSON.stringify(proof));
 }finally{await br.close();httpd.close();}
})().catch(e=>{console.error(e);httpd.close();process.exitCode=1});
