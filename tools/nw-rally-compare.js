'use strict';
// Compare the exact committed pre-paint game to this game, serving both
// views through the same loopback origin and unchanged action fixture.
const pp=require('puppeteer-core'),cp=require('node:child_process'),path=require('node:path'),os=require('node:os');
const root=path.resolve(__dirname,'..'),before='18764fe',src=['index.html','heroes/nw-rally-common.js','heroes/nw-rally-lin.js','heroes/nw-rally-lee.js'];
const cached=new Map(src.map(f=>[f,cp.execFileSync('git',['show',before+':'+f],{cwd:root,maxBuffer:12*1024*1024})]));
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 for(const version of ['before','after']){
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.stack));
 await p.setViewport({width:1200,height:730});await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
 if(version==='before'){
  await p.setRequestInterception(true);
  p.on('request',r=>{
   const u=new URL(r.url()),f=u.pathname==='/'?'index.html':u.pathname.slice(1),payload=u.host==='127.0.0.1:53182'&&cached.get(f);
   if(payload)r.respond({status:200,contentType:(f==='index.html'?'text/html':'text/javascript')+'; charset=utf-8',body:payload});else r.continue();
  });
 }
 await p.goto('http://127.0.0.1:53182/?newKits=rally');
 for(const [id,slot,frames] of [['lindan','beam',19],['lindan','contact',57],['leechongwei','ult',6]]){
  const proof=await p.evaluate((id,slot,frames)=>{
   toTitle();startTraining(id,true);
   Object.assign(G.training,{collapsed:true,freeEnergy:false,noCooldown:false,withAlly:true});
   const [a,e]=G.players,y=(GT+GB)/2;
   Object.assign(a,{x:302,y,face:1,meter:170});Object.assign(e,{x:slot==='contact'?473:568,y:slot==='contact'?y:y+45,face:-1,hp:240,maxHp:240});
   spawnTrainingAlly();Object.assign(G.players[2],{x:693,y:y-16,hp:100,maxHp:230});
   a.buf[slot==='ult'?'ult':'beam']=5;for(let i=0;i<frames;i++)step();render();
   const q=ctx.getImageData(Math.floor(cv.width*.93),Math.floor(cv.height*.34),1,1).data;
   return {state:a.state,t:a.t,hp:e.hp,cue:pvpCinematicView()?.slot||null,arena:[q[0],q[1],q[2]]};
  },id,slot,frames);
  const f=path.join(os.tmpdir(),'nw-rally-'+version+'-'+id+'-'+slot+'.png');await p.screenshot({path:f});console.log(version,id,slot,JSON.stringify(proof));
 }
 if(errors.length)throw Error(errors.join('\n'));await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
