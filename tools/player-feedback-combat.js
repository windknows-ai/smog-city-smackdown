'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),pp=require('puppeteer-core');
(async()=>{
const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try {
 const page=await b.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0});await page.goto(process.argv[2]||'http://127.0.0.1:53054/');
 const r=await page.evaluate(()=>{
   const rd=x=>Math.round(x*1e4)/1e4;
   function setup(id,pvp){
    toTitle();startTraining(id,pvp);
    Object.assign(G.training,{level:1,noCooldown:false,unlimitedEnergy:false,invincible:false,collapsed:true});
    const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x:280,y,z:0,face:1,inv:0,meter:190,state:'idle'});
    Object.assign(e,{x:480,y,z:0,vx:0,vy:0,inv:0,hp:800,maxHp:800});
    return [p,e,y];
   }
   const r={einstein:[],tesla:[],greta:[],buffett:[]};
   for(const pvp of [false,true]){
    for(const action of ['still','dash']){
     const [p,e]=setup('einstein',pvp);p.buf.vac=5;
     let first=null,free=null,recovered=null;
     for(let i=0;i<150;i++){
      if(action==='dash'&&pvp&&p.state==='cast'&&p.t===6){e.inv=14;} // pre-existing protection, no exceptional hit path
      step();
      if(first===null&&pinned(e))first=G.frame;
      if(first!==null&&free===null&&!pinned(e))free=G.frame;
      if(first!==null&&recovered===null&&p.state==='idle')recovered=G.frame;
     }
     r.einstein.push({pvp,action,hold:first!==null?free-first:0,usable:first!==null?free-recovered:0});
    }
    for(const el of ['energy','flow','nature'])for(const inside of [true,false]){
      const [p,e,y]=setup('tesla',pvp);e.el=el;e.y=y+(inside?0:62);p.buf.beam=5;
      let cd=0,spent=null,hit=[];
      for(let i=0;i<180;i++){
        const hp=e.hp,m=p.meter;step();cd=Math.max(cd,p.cds.beam);
        if(spent===null&&cd>0)spent=rd(m-p.meter);
        if(hp>e.hp)hit.push([G.frame,rd(hp-e.hp)]);
      }
      r.tesla.push({pvp,el,inside,loss:rd(800-e.hp),hit,cd,spent,cap:pvp?pvpMaxCastDamage('tesla','beam'):null});
    }
    for(const fixture of ['standing','down-during-second']){
      const [p,e]=setup('buffett',pvp);e.x=410;p.meter=ultCost(1,p);p.buf.ult=5;
      const events=[];
      for(let i=0;i<480;i++){
        const o=G.hk.find(a=>a.kind==='cash');
        if(fixture==='down-during-second'&&o?.t===86&&pvp)Object.assign(e,{state:'down',t:0,z:0,vz:0,vx:0,inv:0});
        const hp=e.hp,isProtected=pvp&&!pvpHittable(e);
        step();
        if(o&&o.t%60===30&&!events.some(d=>d.t===o.t))events.push({t:o.t,hp:rd(hp-e.hp),protected:isProtected,state:e.state});
      }
      r.buffett.push({pvp,fixture,events,total:rd(800-e.hp)});
    }
   }
   for(const fixture of ['front','rear','expired','ultimate','no-skill','throw']){
     const [p,e]=setup('greta',true);p.face=1;
     if(fixture!=='no-skill')p.buf.vac=5;
     const run=n=>{for(let i=0;i<n;i++)step();};run(fixture==='expired'?90:18);
     const hits=[];
     for(let i=0;i<2;i++){
      const before=p.hp,dir=fixture==='rear'?1:-1;
      hitEnemy(p,{by:e,id:'fixture',dmg:10,ult:fixture==='ultimate',toss:fixture==='throw',chip:true},dir);
      hits.push(rd(before-p.hp));
     }
     r.greta.push({fixture,hits});
   }
   return r;
 });
 assert.deepEqual(errors,[]);
 if(process.argv[3]&&!process.argv[3].startsWith('--'))fs.writeFileSync(process.argv[3],JSON.stringify(r,null,2));
 if(process.argv.includes('--fixed')){
   assert.ok(r.einstein.filter(x=>x.action==='still').every(x=>x.hold>=90&&x.usable>=72),JSON.stringify(r.einstein));
   assert.equal(r.einstein.find(x=>x.pvp&&x.action==='dash').hold,0);
   assert.ok(r.tesla.filter(x=>x.pvp&&x.inside).every(x=>x.loss>=12&&x.loss<=x.cap&&x.hit.length===1),JSON.stringify(r.tesla));
   assert.ok(r.tesla.filter(x=>!x.inside).every(x=>x.loss===0));
   const g=f=>r.greta.find(x=>x.fixture===f).hits;
   assert.equal(g('front')[0],g('no-skill')[0]*.5);
   for(const f of ['rear','expired','ultimate','throw','no-skill'])assert.equal(g(f)[0],g('front')[1],f+' inadvertently reduced');
 }
 console.log(JSON.stringify(r));
} finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
