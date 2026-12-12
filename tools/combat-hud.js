
const assert = require('node:assert/strict');
const puppeteer = require('puppeteer-core');
(async () => {
  const b=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  try {
    const page=await b.newPage(), errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.setViewport({width:1280,height:720});
    await page.evaluateOnNewDocument(()=>{window.requestAnimationFrame=()=>1;});
    await page.goto(process.argv[2]||'http://127.0.0.1:51849/index.html');
    await page.waitForFunction(()=>fxOk('charge-aura'),{polling:100,timeout:12000});
    const result=await page.evaluate(()=>{
      const cards=[], tags=[], sprites=[], shields=[];
      const hp=drawHealthShield, over=drawOverheadResources, row=drawSkillRow, image=ctx.drawImage;
      drawHealthShield=(p,x,y,w)=>{shields.push([p.idx,+p.barrier||0,w]);return hp(p,x,y,w);};
      drawOverheadResources=(p,x,y)=>{tags.push([p.idx,x,y,p.hp,p.meter]);return over(p,x,y);};
      drawSkillRow=(p,...a)=>{cards.push([p.idx,+((ctx.getTransform().a)/RS).toFixed(3)]);return row(p,...a);};
      ctx.drawImage=function(im,...args){if(im.src?.includes('/fx/charge-aura.webp'))sprites.push(im.src);return image.call(this,im,...args);};
      const scenes=[];const take=(label)=>{
        cards.length=tags.length=shields.length=0;
        G.players.forEach((p,i)=>{p.hp=p.maxHp*0.72;p.barrier=20;p.meter=70;p.x=420+i*12;p.y=410;});
        render();scenes.push({label,n:G.players.length,cards:cards.slice(),tags:tags.slice(),shields:shields.filter(x=>x[2]===64)});
      };
      const make=(mode,n)=>{toTitle();MODE=mode;RUNON=false;
        Object.assign(RULES,{mode:mode==='pvp'?1:0,fmt:1,haz:0,can:0,time:0,dmg:100,hp:100});
        PVP=mode==='pvp'?{teams:n===4}:null;
        newGame('play',Array.from({length:n},(_,i)=>mkPlayer(i,['solo'],'solo',null,['ranger','musk','biden','shakespeare'][i])));
        if(G.pvp){G.pvp.st='fight';G.pvp.teams=n===4;G.pvp.chaos=false;}G.truck=null;
      };
      SOLO_CLS='ranger';MODE='solo';PVP=null;RUN={v:1,hero:SOLO_CLS,world:0,stage:0,loop:0,cr:0,gas:0,sk:{gale:1,root:1,vac:1,beam:1},ult:true,perks:[],hp:1,meter:125};RUNON=true;newGame('play');take('Solo shared dungeon state');
      startTraining('ranger',false);G.training.withAlly=true;spawnTrainingAlly();take('Training PvE');
      startTraining('ranger',true);take('Training PvP');
      make('solo',2);take('Local co-op');
      make('solo',2);G.players[1].peer='fixture';NET.role='host';take('Online co-op host render');NET.role=null;
      for(const n of [2,3,4]){ make('pvp',n);take(n===4?'Local 2v2':n===3?'Local free-for-all':'Local 1v1'); }
      make('pvp',2);G.players[0].peer='host-fighter';G.players[1].peer='guest-fighter';NET.role='guest';NET.myPeer='guest-fighter';take('Online PvP guest render');NET.role=null;
      startTraining('ranger',false);G.training.collapsed=true;
      const p=G.players[0];p.meter=0;
      const keys=LAYOUTS.solo; const heavy=Array.isArray(keys.heavy)?keys.heavy[0]:keys.heavy;
      const down = code=>window.dispatchEvent(new KeyboardEvent('keydown',{code}));
      const up = code=>window.dispatchEvent(new KeyboardEvent('keyup',{code}));
      const hkey = typeof heavy==='string'?heavy:'KeyK';
      down(hkey);for(let i=0;i<30;i++)step();render(); const regular={state:p.state,art:sprites.length,frame:p.t};
      up(hkey);step();const fullRelease=p.atk?.id;
      sprites.length=0; startTraining('ranger',false); G.training.collapsed=true;
      const q=G.players[0];q.meter=ultCost(3,q);q.buf.ult=5;step();render();
      return {scenes,regular,combo:{state:q.state,art:sprites.length,fullRelease},alpha:FXI['charge-aura'].naturalWidth};
    });
    for(const x of result.scenes){
      assert.equal(x.tags.length,x.n,x.label+' overhead resources');
      assert.equal(x.shields.length,x.n,x.label+' white shields');
      assert.ok(x.cards.length>=1&&x.cards.every(([,n])=>n===.7),x.label+' 70% cards');
      for(let i=0;i<x.tags.length;i++)for(let j=i+1;j<x.tags.length;j++)
        assert.ok(Math.abs(x.tags[i][1]-x.tags[j][1])>60 || Math.abs(x.tags[i][2]-x.tags[j][2])>=42,x.label+' close fighter labels');
      console.log('PASS '+x.label+' local/remote HUD elements');
    }
    assert.equal(result.regular.state,'charge');assert.ok(result.regular.art>0 && result.regular.frame>=26);
    assert.equal(result.combo.fullRelease,'HC');assert.equal(result.combo.state,'qte');assert.ok(result.combo.art>0);
    assert.ok(result.alpha>=128);assert.deepEqual(errors,[]);
    console.log('PASS held heavy releases a charged attack; combo startup uses the painted texture without changing mechanics');
    if(process.env.QA_SCREENSHOT) await page.screenshot({path:process.env.QA_SCREENSHOT});
  } finally { await b.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
