'use strict';
const pp=require('puppeteer-core'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path');
const roles=(process.env.OVERLAY_ROLES||'arnold gilgamesh haaland hamilton homelander kobe laojun leechongwei lightyagami lindan luffy neymar rock saitama thor tyson verstappen zhugeliang buffett hawking jackma brucelee').split(' ');
const out=path.resolve(process.argv[2]),origin='http://127.0.0.1:59721';
(async()=>{await fs.mkdir(out,{recursive:true});const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking']});try{
 const p=await b.newPage();await p.setViewport({width:960,height:540});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.setRequestInterception(true);p.on('request',r=>new URL(r.url()).origin===origin?r.continue():r.abort());
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
 await p.goto(origin+'/?newKits=private-eighteen-release&interactiveLobby=0');
 assert.equal(await p.evaluate(()=>CLASS_ORDER.length),69);
 const evidence={};
 for(const id of roles){
  await p.evaluate(id=>{toTitle();globalThis.SmogFXAssets?.warm(id);startTraining(id,true);render();},id);
  await p.waitForFunction(id=>G.training&&G.players[0]?.cls===id&&SPR[id]?.naturalWidth>0,{timeout:9000,polling:35},id);
  const captures=await p.evaluate(id=>{
   const skill=['gale','root','vac','beam','ult'], raw=ctx.drawImage, stroke=ctx.stroke;
   const summary=[], sheet=document.createElement('canvas');sheet.width=1040;sheet.height=350;const sheetCtx=sheet.getContext('2d');sheetCtx.fillStyle='#272f38';sheetCtx.fillRect(0,0,1040,350);
   const probe=document.createElement('canvas');probe.width=208;probe.height=152;const probeCtx=probe.getContext('2d');
   let frames,cur,lines;
   ctx.drawImage=function(im,...args){
    const u=im?.currentSrc||im?.src||'';
    if(/\/(?:fx|football-art|racing-art|hero-art|fists-art)\//.test(u))cur.add(u.split('/').slice(-2).join('/'));
    return raw.call(this,im,...args);
   };
   ctx.stroke=function(...args){lines++;return stroke.apply(this,args);};
   try{for(let j=0;j<5;j++){
    toTitle();startTraining(id,true);
    Object.assign(G.training,{level:1,collapsed:true,invincible:false,noCooldown:false,unlimitedEnergy:false,sparring:false});
    const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
    const base={y,z:0,inv:0,vx:0,vy:0,vz:0,hp:700,maxHp:700,barrier:0,guard:0,state:'idle',t:0};
    Object.assign(p,base,{x:300,face:1,meter:250});
    Object.assign(e,base,{x:366,face:-1,el:pvpElementOf(p)});
    G.haz=0;G.props=[];G.truck=null;SET.shake=false;DEV.solo.held={};DEV.solo.pressed={};
    const prep=id==='gilgamesh'&&j===3?['gale']:id==='lightyagami'&&j===3?['root']:id==='laojun'&&j>=3?['gale','root']:[];
    if(id==='lightyagami'&&j===3)e.x=212;
    for(const k of prep){p.buf[k]=6;for(let i=0;i<38;i++)step();}
    if(prep.length){Object.assign(e,base,{x:366,face:-1,el:pvpElementOf(p)});p.meter=250;G.hitstop=0;}
    p.buf[skill[j]]=6;
    const best=[{v:-1},{v:-1}], seen=new Set(), effects=new Set();let cast=false;
    for(let i=0;i<160;i++){
     if(id==='haaland'&&p.fbPass&&!['cast','ult'].includes(p.state)&&i>10){
       const a=p.fbPass,dest=j===2?a.next:j===4?a.far:a.where;
       if(dest){p.x=dest.x;p.y=dest.y;p.vx=p.vy=0;e.x=p.x+60;e.y=p.y;}
     }
     if(id==='thor'&&j===4&&i===15&&NW_THOR.reserve(p)>0){NW_THOR.absorb(p,12);}
     if(id==='thor'&&j===4&&i===22)p.buf.ult=6;
     step();if(G.players[0]!==p)break;
     const live=(G.hk||[]).filter(q=>q.by===p&&!q.dead);
     if(p.state==='cast'||p.state==='ult'||live.length)cast=true;
     for(const q of live)effects.add(q.kind+':'+q.r);
     if(i%3!==0)continue;
     cur=new Set();lines=0;render();
     for(const n of cur)seen.add(n);
     const row=+(i>=25), score=cur.size*3+live.length*.2+(e.hp<700?1:0)+Math.min(lines,60)*.02+((p.state==='cast'||p.state==='ult')?1:0);
     if(score>best[row].v){
       best[row]={v:score,time:i,assets:[...cur],lines};
       const sx=Math.max(0,Math.min(648,(p.x+e.x)*.5-156)),sy=Math.max(0,Math.min(310,p.y-210));
       probeCtx.clearRect(0,0,208,152);probeCtx.drawImage(ctx.canvas,sx,sy,312,228,0,0,208,152);
       sheetCtx.drawImage(probe,j*208,26+row*160);
     }
    }
    sheetCtx.font='bold 14px sans-serif';sheetCtx.fillStyle='white';sheetCtx.fillText(id+' '+['Q','E','R','F','I'][j],j*208+8,19);
    summary.push({slot:skill[j],cast,loss:700-e.hp,assets:[...seen],effects:[...effects],best});
   }}finally{ctx.drawImage=raw;ctx.stroke=stroke;}
   return {summary,png:sheet.toDataURL('image/png').split(',')[1]};
  },id);
  await fs.writeFile(path.join(out,id+'.png'),Buffer.from(captures.png,'base64'));evidence[id]=captures.summary;console.log(id,captures.summary.map(k=>[k.cast,k.loss,k.assets.length]));
 }
 assert.deepEqual(errors,[]);await fs.writeFile(path.join(out,'roster.json'),JSON.stringify(evidence,null,2));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
