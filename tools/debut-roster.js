const assert=require('node:assert/strict'),puppeteer=require('puppeteer-core');
const ids='qin yuanzhang lubu guanyu hawking wright altman oppenheimer naruto gojo wukong zeus odin mbappe'.split(' ');
(async()=>{
 const b=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await b.newPage();const errors=[], missing=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&/heroes\/|art\/debut\//.test(r.url()))missing.push(r.url());});
  await page.setViewport({width:1280,height:720});await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1});
  const base=process.argv[2]||'http://127.0.0.1:51880/index.html';
  await page.goto(base);
  await page.waitForFunction(ids=>ids.every(id=>ART[id]?.naturalWidth>0),{timeout:15000},ids);
  const result=await page.evaluate(ids=>{
    const failures=[],summary={};const seen=new Set();const slots=[...SLOTS,'ult'];
    if(CLASS_ORDER.length!==51)failures.push('roster '+CLASS_ORDER.length);
    if(DEBUT_ROSTER.length!==14)failures.push('modules '+DEBUT_ROSTER.length);
    for(const id of ids){
      const c=CLASSES[id];
      if(!c||!HULT[id]||!SIG[id]||c.sk.length!==4||c.sk[3][3]!==50){failures.push(id+' incomplete');continue;}
      if(!PICK_ROLES[pickRole(id)].ids.includes(id)||CLS_K.indexOf(id)<37||!ART[id]?.naturalWidth)failures.push('registration '+id);
      if(c.sk.some(([k])=>{if(seen.has(k)||!HK[k]||!CST.includes(k))return true;seen.add(k);return false;}))failures.push('unique/network skills '+id);
      const l=LANG;setLang('zh');if(L(c.name)!==DEBUT_BY_ID[id].zh)failures.push('zh '+id);setLang(l);
      summary[id]={pvp:[],pve:[],net:0};
      for(const versus of [false,true])for(const lv of versus?[1]:[1,3])for(const [i,slot] of slots.entries()){
        const key=versus?'pvp':'pve';let max=0;
        for(const dx of [65,160,250]){
          toTitle(); startTraining(id,versus);
          G.training.level=lv;G.training.invincible=false;G.training.noCooldown=false;G.training.unlimitedEnergy=false;
          const me=G.players[0], foe=G.training.target,y=(GT+GB)/2;
          Object.assign(me,{x:345,y,z:0,inv:0,meter:500,face:1,state:'idle'});
          Object.assign(foe,{x:345+dx,y,z:0,inv:0,hp:999,maxHp:999});ME=me;
          if(slot==='ult')me.meter=ultCost(1,me);
          me.buf[slot]=5;
          let started=false, sum=0, sawPack=false;
          for(let j=0;j<435;j++){
            const hp=foe.hp;step();
            if(G.cine){
              const frame=G.frame,d=G.cine.duration;
              if(!versus||!(slot==='beam'||slot==='ult'))failures.push(id+' unexpected '+slot+' cinematic');
              for(let cue=1;cue<d;cue++){step();if(G.frame!==frame){failures.push(id+' cinematic advanced battle');break;}}
              step();if(G.cine)failures.push(id+' cinematic did not resume');
            }
            sum+=Math.max(0,hp-foe.hp);if(j===0)me.buf[slot]=0;
            started ||= me.state==='ult'||me.state==='qte'||me.state==='cast'||(slot!=='ult'&&(me.meter<499.9||me.cds[slot]>0));
            if(j===1&&versus&&me.state==='cast'&&me.cast===c.sk[i]?.[0])sawPack=buildSnap().P[0][16]===CST.indexOf(me.cast);
            if(j===4||j===30||j===70){ render(); for(const fx of G.hk||[])if(fx.by===me){const q=unpackSkillFx(packSkillFx(fx));if(q.kind!==fx.kind)failures.push(id+' '+fx.kind+' FX serialization');}}
            if(!Number.isFinite(foe.hp)||![me.x,me.y,me.z].every(Number.isFinite)) {failures.push('invalid state '+id+' '+slot);break;}
            foe.x=345+dx;foe.y=y;
          }
          if(!started)failures.push(id+' '+key+' '+lv+' '+slot+' did not cast');
          if(sawPack)summary[id].net++;
          max=Math.max(max,sum);
        }
        summary[id][key].push(Math.round(max*10)/10);
      }
      if(summary[id].net<8||summary[id].pvp.at(-1)<10||summary[id].pve.at(-1)<=0)failures.push('ultimate/net cast '+id+' '+JSON.stringify(summary[id]));
    }
    const reserve=[];
    for(const [versus,energy] of [[true,0],[true,29.9],[true,30],[false,0],[false,29.9],[false,30]]){
      startTraining('carney',versus);G.training.freeEnergy=false;G.training.noCooldown=false;const p=G.players[0];p.meter=energy;ME=p;p.buf.vac=5;trySkills();
      const ok=p.cast==='cnreserve', remaining=p.meter, preview=L(skRows(p)[2].cd);for(let i=0;i<8;i++)step();
      reserve.push({versus,energy,ok,remaining,shield:p.barrier,preview});
      if(ok!==(energy>=30)||remaining!==(ok?0:energy)||(ok&&p.barrier<20)||(!ok&&p.barrier>0)||(!/30/.test(preview)))failures.push('Carney energy '+JSON.stringify(reserve.at(-1)));
    }
    return {summary,failures,reserve};
  },ids);
  console.log(JSON.stringify(result,null,0));assert.deepEqual(missing,[]);assert.deepEqual(errors,[]);assert.deepEqual(result.failures,[]);
  if(process.env.DEBUT_SHOTS){
    await page.evaluate(()=>{toTitle();openSelect('heroes');selectHero(CLASS_ORDER.indexOf('wukong'));render();for(let i=0;i<45;i++)step();render()});
    await page.screenshot({path:process.env.DEBUT_SHOTS+'/debut-hero-select.png'});
    await page.setViewport({width:844,height:390});await new Promise(r=>setTimeout(r,180));
    await page.evaluate(()=>{toTitle();startTraining('hawking',true);G.training.collapsed=true;const me=G.players[0];me.meter=500;ME=me;me.buf.beam=5;for(let i=0;i<42;i++)step();G.wipe=0;G.flash=0;render();});
    await page.screenshot({path:process.env.DEBUT_SHOTS+'/debut-training-mobile.png'});
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});