const assert=require('node:assert/strict'),puppeteer=require('puppeteer-core');
(async()=>{
 const browser=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1});
  await page.goto(process.argv[2]||'http://127.0.0.1:51870/index.html');
  const r=await page.evaluate(()=>{
   const advance=n=>{for(let i=0;i<n;i++)step();};
   const cast=(id,distance,versus)=>{
    toTitle(); startTraining(id,versus); G.training.noCooldown=false; G.training.invincible=false;
    const a=G.players[0], d=G.training.target, y=(GT+GB)/2;
    Object.assign(a,{x:380,y,z:0,meter:100,face:1});
    Object.assign(d,{x:380+distance,y,z:0,inv:0}); ME=a;
    const hp=d.hp, target=G.frame+HK[classOf(a).sk[3][0]].at+2;
    a.buf.beam=5;
    // Read the result on the native combat frame, not during the presentation hold.
    for(let i=0;i<220&&G.frame<target;i++)step();
    if(G.frame!==target||G.cine||a.cds.beam<=0||(versus&&pst(a).casts[3]!==1))throw Error(id+' F did not resume and cast once');
    return {a,d,hp};
   };
   const pvpD=cast('darwin',390,true);
   const d=pvpD.a, before=d.barrier, shieldMask=statusFxMask(d);
   G.training.invincible=false;
   const hp=d.hp;
   hkHit(pvpD.d,d,{id:'L1',dmg:10,reflected:true,chip:true,kb:0,stun:0,hs:0,noMeter:true},-1);
   const damage=d.barrier<before && d.hp===hp;
   advance(260);
   const pvDarwin={before,mask:!!(shieldMask&STATUS_FX.shield),damage,remaining:d.barrier,paid:100-d.meter};
   const inF=cast('confucius',145,true), starts={stun:inF.d.hardStun-G.frame,mark:inF.d.stuT-G.frame,taken:hkTaken(inF.d),spent:100-inF.a.meter};
   advance(245);
   starts.expires=hkTaken(inF.d);
   const outF=cast('confucius',270,true).d;
   const pveD=cast('darwin',70,false).a;
   const newF=['carney','ponyma','jensen','greta'].map(id=>{const {a,d,hp:before}=cast(id,150,true); advance(145); return {id,dmg:before-d.hp,casts:pst(a).casts[3]};});
   return {newF,pvDarwin,starts,out:outF.stuT||0,pve:pveD.barrier,copy:[matchSkillText('darwin',3,true).intro,matchSkillText('confucius',3,true).intro]};
  });
  assert(r.pvDarwin.before===18&&r.pvDarwin.mask&&r.pvDarwin.damage&&r.pvDarwin.remaining===0,JSON.stringify(r));
  assert(r.starts.stun>=87&&r.starts.stun<=90&&r.starts.mark>=236&&r.starts.mark<=240&&r.starts.taken===1.3&&r.starts.expires===1&&r.starts.spent===50&&r.out===0,JSON.stringify(r));
  assert.equal(r.pve,0);
  for(const {id,dmg,casts} of r.newF)assert(dmg>({carney:4.6,ponyma:5.1,jensen:6.0,greta:10.9})[id]&&casts===1,JSON.stringify(r.newF));
  assert.match(r.copy[0],/18/);assert.match(r.copy[1],/1\.5/);
  assert.deepEqual(errors,[]);console.log(r);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
