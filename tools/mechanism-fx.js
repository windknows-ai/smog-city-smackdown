const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
for(const viewport of [{width:1280,height:720},{width:844,height:390}]){
 const page=await b.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));await page.setViewport(viewport);
 await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});await page.goto(process.argv[2]||'http://127.0.0.1:51860/index.html');
 await page.waitForFunction(()=>WIDE_PAINT.every(fxOk));
 const got=await page.evaluate(()=>{
  const draws=[],base=drawWidePaint;drawWidePaint=(key,...args)=>{draws.push(key);return base(key,...args);};
  const reset=(id,pvp)=>{NET.role='';toTitle();startTraining(id,pvp);G.training.collapsed=true;const p=G.players[0];p.x=440;p.y=(GT+GB)/2;return p;};
  const shot=()=>{draws.length=0;G.texts=[];G.shake=0;render();return [...new Set(draws)].sort();};
  const state=e=>{const mask=statusFxMask(e);const local=shot();e.netStatus=buildSnap().P.find(row=>row[0]===e.idx)[44]; if(e.netStatus!==mask)throw Error('snapshot omitted active mechanic');NET.role='guest';const remote=shot();NET.role='';return [local,remote,mask];};
  const palette=[];
  for(const pvp of [false,true]){
   const a=reset('picasso',pvp);
   for(const mode of [1,1,1,...(pvp?[]:[3])]){
    for(const k of Object.keys(a.cds))a.cds[k]=0;
    G.training.level=mode;a.state='idle';a.t=0;a.cast=null;a.buf.vac=5;
    for(let i=0;i<21;i++)step();
    palette.push([a.palC,...state(a)]);
   }
   G.frame=a.palT+1;palette.push(['expired',...state(a)]);
  }
  const adapt=[];
  for(const el of ['none',...MD_EL,'all']){
   const a=reset('darwin',false);a.lastEl=el;HK.dwshield.fn(a,el==='all'?3:1); adapt.push([el,...state(a)]);
  }
  const reagents=[];
  for(const el of MD_EL){
   const a=reset('mendeleev',false);a.el=el;HK.mdvial.fn(a,1);
   const lob=G.hk.find(o=>o.kind==='reagent-lob');const flight=lob ? unpackSkillFx(packSkillFx(lob)) : null;
   mdVial(a,el,540,a.y,1);
   for(let i=0;i<6;i++)step();
   reagents.push([el,shot(),flight?.kind,flight?.r]);
  }
  const boxes=[];
  for(let i=0;i<3;i++){
   const a=reset('mrbeast',false),old=Math.random;
   HK.mbbox.fn(a,1);Math.random=old; const o=G.hk.find(o=>o.kind==='lob'), end=o.end; o.end=q=>{let n=0;Math.random=()=>[[.95,.95],[.95,.05],[.05,.95]][i][n++]??old();try{end(q)}finally{Math.random=old;}};
   for(let j=0;j<28;j++)step();
   boxes.push(shot());
  }
  const shields=[]; for(const [id,skill] of [['newton','nwthird'],['greta','grhold'],['lincoln','lnhonest']]){const a=reset(id,false);HK[skill].fn(a,1);for(let j=0;j<12;j++)step();shields.push([id,...state(a)]);}
  const n=reset('newton',false);HK.nwthird.fn(n,1);const before=statusFxMask(n);for(let i=0;i<3;i++){n.inv=0;hurtPlayer(n,6,-1,false,'flow');}const empty=statusFxMask(n);
  const a=reset('picasso',false);HK.pcpalette.fn(a,3);a.x=200;a.y=380;const target=G.training.target;target.x=250;target.y=380;n.inv=0;const red=G.hk.length;SIG.picasso.hurt(a,10,target);const riposte=G.hk.slice(red).some(o=>o.kind==='palette-return');
  return {palette,adapt,reagents,boxes,shields,before,empty,riposte};
 });
 for(const [mode,local,remote,mask] of got.palette){
   const expect=mode==='all'?['palette-blue','palette-red','palette-yellow']:mode==='expired'?[]:['palette-'+mode];
   assert.deepEqual(local.filter(k=>k.startsWith('palette-')&&!k.endsWith('-ground')),expect,'Palette silhouette: '+mode);
   assert.deepEqual(remote,local,'Palette snapshot carries active art: '+mode);
   assert.equal(!!(mask&8),false,'Palette never an absorption shield');
 }
 assert.equal(new Set(got.adapt.map(r=>r[3])).size,7,'Specific and full immunity distinguishable in snapshots');
 for(const [el,local,remote,mask] of got.adapt){assert.ok(local.includes('adaptation-ward'));assert.deepEqual(remote,local);assert.equal(!!(mask&32),el==='all','Only all-element immunity gets generic immunity');}
 for(const [el,draws,kind,r] of got.reagents){assert.ok(draws.includes('reagent-'+el),el+' landing');assert.equal(kind,'reagent-lob');assert.ok(r>=1);}
 const expected=['mystery-blast','mystery-freeze','mystery-health'];
 got.boxes.forEach((keys,i)=>assert.ok(keys.includes(expected[i]),'Box outcome '+expected[i]));
 for(const [id,local,remote,mask] of got.shields){const k={newton:'newton-reflection',greta:'greta-barricade',lincoln:'lincoln-counter'}[id];assert.ok(local.includes(k),k);assert.deepEqual(remote,local);assert.equal(!!(mask&32),false,id+' is not unrestricted invulnerability');}
 assert.equal(got.before>>18,3);assert.equal(got.empty>>18,0);assert.ok(got.riposte);
 assert.deepEqual(errs,[]);
 console.log('PASS',viewport.width,got.palette.length,'Palette active/expired states,',got.adapt.length,'Darwin cases, 5 Reagents, 3 Box outcomes');
 await page.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});