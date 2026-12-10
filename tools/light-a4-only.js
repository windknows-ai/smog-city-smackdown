const assert = require('node:assert/strict');
const puppeteer = require('puppeteer-core');
const url = process.argv[2];

(async () => {
  const browser = await puppeteer.launch({executablePath:process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:'new',
    args:['--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows']});
  try {
    const errors=[];
    const makePage=async()=>{
      const p=await (await browser.createBrowserContext()).newPage();
      p.on('pageerror',e=>errors.push(e.message));
      await p.goto(url,{timeout:60000}); return p;
    };
    const host=await makePage();
    const result=await host.evaluate(()=>{
      const out={}; const expected=(p)=>FIN[p.cls] || (styleOf(p)==='kick'?'ball':isShooter(p)?styleOf(p):null);
      for(const id of CLASS_ORDER){
        const proof={};
        for(const versus of [false,true]){
          startTraining(id, versus);
          const p=G.players[0]; ME=p;
          const counts=[];
          const actualShot=expected(p);
          let old=null;
          for(let i=1;i<=4;i++){
            p.buf.light=5;
            for(let f=0;f<40;f++){
              if(i===1 && f===0 || i>1 && p.atk===old) p.buf.light=5;
              G.frame++; updatePlayer(p);
              if(p.state==='atk' && p.atk.id==='L'+i && p.t===p.atk.a0) break;
            }
            counts.push(G.proj.filter(x=>x.kind==='shot').map(x=>[x.sub,x.vx,x.life,x.r,x.pierce,x.atk.dmg]));
            G.proj=[]; old=p.atk;
            if(i===3 && !actualShot)break;
          }
          // Heavy fire behavior and ordinary airborne light fire are evaluated using actual native attack ticks.
          const probe=(attack)=>{
            if(!ATK[attack]) return [];
            const p=G.players[0]; ME=p; G.proj=[]; startAtk(attack);
            p.z=ATK[attack].air?100:0; p.vz=0; p.buf.light=0; p.t=p.atk.a0-1;
            G.frame++; updatePlayer(p);
            return G.proj.filter(x=>x.kind==='shot').map(x=>[x.sub,x.pierce]);
          };
          const air=['A1','A2','A3'].map(probe);
          const h=probe('H'), hc=probe('HC');
          p.odT=200;
          const boosted=['L1','L2','L3','L4','H','HC'].map(probe);
          proof[versus?'pvp':'pve']={actualShot, counts, air, h, hc, boosted, style:styleOf(p)};
        }
        out[id]=proof;
      }
      return out;
    });
    assert.equal(Object.keys(result).length,51);
    const shooters=[];
    for(const [id, modes] of Object.entries(result)){
      if(modes.pve.actualShot) shooters.push([id,modes.pve.actualShot]);
      for(const [mode,o] of Object.entries(modes)){
        const label=id+' '+mode;
        assert.deepEqual(o.counts.slice(0,3),[[],[],[]],label+' L1–L3');
        assert.deepEqual(o.air,[[],[],[]],label+' air');
        const shoot=!!o.style && !['kick','fist'].includes(o.style);
        assert.deepEqual(o.counts[3],o.actualShot?[[o.actualShot,shoot?13:11.5,shoot?34:26,shoot?17:12,shoot,11*.88]]:undefined,label+' L4');
        assert.deepEqual(o.h,shoot || o.style==='kick'?[[o.actualShot,false]]:[],label+' H');
        assert.deepEqual(o.hc,o.actualShot?[[o.actualShot,true]]:[],label+' HC');
        assert.deepEqual(o.boosted.slice(0,4),[[],[],[],[[o.actualShot||'wave',shoot||!o.actualShot]]],label+' Overdrive');
        assert.deepEqual(o.boosted.slice(4),[[['wave',true],...o.h],[['wave',true],...o.hc]],label+' Overdrive heavy');
      }
    }
    console.log('PASS 51 heroes × 2 live simulation modes; shots',JSON.stringify(shooters));
    const impact=await host.evaluate(()=>{
      startTraining('musk',false);
      const p=G.players[0], foe=G.training.target;
      Object.assign(p,{x:300,y:390,z:0,face:1});
      Object.assign(foe,{x:550,y:390,z:0});
      ME=p; startAtk('L4'); p.t=p.atk.a0-1;
      G.frame++; updatePlayer(p);
      const health=foe.hp, shot=G.proj.find(p=>p.kind==='shot');
      for(let i=0;i<26&&shot.life>0;i++){G.frame++;updateProj(shot);}
      return {damage:health-foe.hp, remaining:shot.life};
    });
    assert.ok(impact.damage>0,'The fourth shot must cause native PvE damage');
    console.log('PASS native PvE fourth projectile impact',impact);
    // Native key hold may not autonomously complete a four-press chain.
    await host.evaluate(()=>startTraining('musk',false));
    await host.keyboard.down('KeyJ');
    await host.waitForFunction(()=>G.players[0].atk?.id==='L1');
    await new Promise(r=>setTimeout(r,800));
    assert.equal(await host.evaluate(()=>G.players[0].atk?.id),'L1');
    assert.equal(await host.evaluate(()=>G.proj.some(p=>p.kind==='shot')),false);
    await host.keyboard.up('KeyJ');
    console.log('PASS held KeyJ alone does not advance the combo or fire a shot');
    if(process.env.CHARACTERIZE_ONLY) return;
    const guest=await makePage();
    await host.evaluate(()=>{toTitle();netHost();});
    await host.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
    const code=await host.evaluate(()=>NET.code);
    await guest.evaluate(code=>netJoin(code),code);
    await guest.waitForFunction(()=>NET.hostPeer,{timeout:20000});
    await guest.evaluate(()=>{MYLINE=['tesla'];sendLine();});
    await host.evaluate(()=>{MYLINE=['musk'];sendLine();RULES.mode=1;RULES.fmt=1;syncPVP();});
    await host.waitForFunction(()=>NET.peers.some(p=>p.line?.includes('tesla')||p.cls==='tesla'),{timeout:3500}).catch(()=>{});
    await host.evaluate(()=>startRoom());
    for(const page of [host,guest]) await page.waitForFunction(()=>G.pvp?.st==='fight'&&G.players.some(p=>p.cls==='tesla'),{timeout:15000});
    const record=()=>{
      window.attackAudit={starts:[], shots:[]};
      const loop=()=>{
        if(G.state==='play'){
          for(const p of G.players){
            const at=p.state==='atk'?p.atk?.id:null;
            const seq=attackAudit.starts[p.idx] ||= [];
            if(at&&seq.at(-1)!==at)seq.push(at);
          }
          for(const p of G.proj.filter(p=>p.kind==='shot')){
            if(!attackAudit.shots.includes(p.sub))attackAudit.shots.push(p.sub);
          }
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    };
    await host.evaluate(record);await guest.evaluate(record);
    await host.evaluate(()=>{
      G.pvp.chaos=false;G.truck=null;
      G.players.forEach((p,i)=>Object.assign(p,{x:i?760:200,y:390,face:i?-1:1}));
    });
    for(const [page,id,bullet] of [[host,'musk','rocket'],[guest,'tesla','volt']]){
      const idx=await host.evaluate(id=>G.players.find(p=>p.cls===id).idx,id);
      for(const stage of ['L1','L2','L3','L4']){
        await page.keyboard.press('KeyJ');
        await host.waitForFunction((idx,stage)=>G.players[idx].state==='atk'&&G.players[idx].atk?.id===stage,{polling:'raf',timeout:5000},idx,stage);
        if(stage!=='L4'){
          await host.waitForFunction((idx,stage)=>G.players[idx].atk?.id===stage && G.players[idx].t>=G.players[idx].atk.a1+2,{polling:'raf',timeout:5000},idx,stage);
          for(const q of [host,guest]) assert.equal(await q.evaluate(b=>attackAudit.shots.includes(b),bullet),false);
        }
      }
      for(const q of [host,guest]){
        await q.waitForFunction(b=>attackAudit.shots.includes(b),{timeout:8000},bullet);
        await q.waitForFunction(i=>attackAudit.starts[i]?.includes('L4'),{timeout:8000},idx);
        assert.deepEqual(await q.evaluate(i=>attackAudit.starts[i],idx),['L1','L2','L3','L4']);
      }
      await host.waitForFunction(i=>G.players[i].state==='idle',{timeout:6000},idx);
      console.log('PASS linked native KeyJ four presses (both sides saw the L4 and its only projectile)',id);
    }
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
