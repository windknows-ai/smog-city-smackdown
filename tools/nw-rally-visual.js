'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core'),path=require('node:path'),os=require('node:os');
(async()=>{
 const browser=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await browser.newPage(),fails=[],errors=[];
  await page.setViewport({width:1200,height:730});
  page.on('pageerror',e=>errors.push(e.stack));
  page.on('response',r=>{if(r.status()>=400&&/(lindan|leechongwei|nw-rally)/.test(r.url()))fails.push(r.url()+':'+r.status());});
  await page.evaluateOnNewDocument(()=>{
    window.requestAnimationFrame=()=>0;
    window.artDraws=[];
    const draw=CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
      if(img?.src&&/(lindan|leechongwei|nw-rally)/.test(img.src))window.artDraws.push(img.src.split('/').at(-1));
      return draw.call(this,img,...args);
    };
  });
  await page.goto('http://127.0.0.1:53182/?newKits=rally');
  const checks=await page.evaluate(async()=>{
    const ids=['lindan','leechongwei'], actual={};
    for(const id of ids){
      const prefix=id==='lindan'?['q','e','r','f','i_toss','i_strike']:['q','e','r','f_lift','f_return','i'];
      const paths=[...['','w','h','k0','k1','k2','k3',...prefix].map(s=>'spr/'+id+(s?'_'+s:'')+'.webp'),'art/'+id+'.webp', ...['shuttle','trail','impact','plaque'].map(k=>'fx/nw-rally-'+(id==='lindan'?'lin':'lee')+'-'+k+'.webp')];
      actual[id]=await Promise.all(paths.map(async u=>{const i=new Image();i.src=u;await i.decode();return [u,i.naturalWidth,i.naturalHeight];}));
    }
    return {actual,slots:ids.map(id=>CLASSES[id].sk.map(s=>[s[2],s[3]||0]))};
  });
  assert.deepEqual(checks.slots,[[[390,0],[360,0],[570,0],[750,50]],[[390,0],[510,0],[630,0],[780,50]]]);
  const cases=[
    ['lindan','gale','lindan_q.webp'],['lindan','root','lindan_e.webp'],['lindan','vac','lindan_r.webp'],
    ['lindan','beam','lindan_f.webp'],['lindan','i-toss','lindan_i_toss.webp'],['lindan','i-strike','lindan_i_strike.webp'],
    ['leechongwei','gale','leechongwei_q.webp'],['leechongwei','root','leechongwei_e.webp'],['leechongwei','vac','leechongwei_r.webp'],
    ['leechongwei','beam','leechongwei_f_lift.webp'],['leechongwei','f-return','leechongwei_f_return.webp'],['leechongwei','ult','leechongwei_i.webp'],
    ['lindan','f-contact','nw-rally-lin-impact.webp'],['leechongwei','f-contact','nw-rally-lee-impact.webp']
  ];
  const actual=[];
  for(const [id,slot,expected] of cases){
    const r=await page.evaluate((id,slot,expected)=>{
      toTitle();startTraining(id,true);Object.assign(G.training,{collapsed:true,freeEnergy:false,unlimitedEnergy:false,noCooldown:false,withAlly:true});
      const [p,q]=G.players,y=(GT+GB)/2;
      Object.assign(p,{x:302,y,face:1,meter:170,state:'idle'});
      Object.assign(q,{x:568,y:y+45,face:-1,hp:240,maxHp:240});
      spawnTrainingAlly();const ally=G.players[2];Object.assign(ally,{x:slot==='vac'?403:693,y:y-16,hp:100,maxHp:230});
      const stepN=n=>{for(let i=0;i<n;i++)step();};
      if(slot==='i-toss'||slot==='i-strike'){
        p.buf.ult=5;stepN(slot==='i-toss'?8:23);
        if(slot==='i-strike'){p.buf.ult=5;stepN(41);}
      }else if(slot==='f-contact'){
        const isLin=id==='lindan';Object.assign(q,{x:isLin?473:505,y});
        p.buf.beam=5;stepN(isLin?57:60);
        if(!isLin){p.x=403;p.y=y;p.buf.beam=5;stepN(14);}
      }else if(slot==='f-return'){
        p.buf.beam=5;stepN(60);p.x=403;p.y=y;p.buf.beam=5;stepN(8);
      }else{
        p.buf[slot]=5;stepN(slot==='beam'?19:6);
      }
      window.artDraws.length=0;render();
      const a=ctx.getImageData(Math.floor(cv.width*.93),Math.floor(cv.height*.34),1,1).data;
      const arenaColor=a[0]+a[1]+a[2];
      return {role:id,slot,state:p.state,frame:p.t,cue:pvpCinematicView()?.slot||null,asset:expected,drawn:window.artDraws.includes(expected),fx:[...new Set(window.artDraws.filter(k=>k.startsWith('nw-rally-')))],arenaColor,x:p.x,y:p.y};
    },id,slot,expected);
    assert(r.drawn,JSON.stringify(r));
    if(['beam','i-strike','ult'].includes(slot))assert(r.fx.some(x=>x.includes('plaque')),JSON.stringify(r));
    if(id==='leechongwei'&&slot==='ult')assert(!r.cue&&r.arenaColor>150,JSON.stringify(r));
    if(slot==='i-toss')assert(r.fx.some(x=>x.includes('shuttle')),JSON.stringify(r));
    if(slot==='f-contact')assert(r.fx.some(x=>x.includes('impact')),JSON.stringify(r));
    await page.screenshot({path:path.join(os.tmpdir(),'nw-rally-'+id+'-'+slot+'.png')});
    actual.push(r);
  }
  assert.deepEqual(fails,[]);assert.deepEqual(errors,[]);
  console.log('PASS all 36 asset decodes and 14 actual canvas action/contact draws (including both plaques) '+JSON.stringify(actual));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
