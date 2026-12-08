const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
const page=await b.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});await page.goto(process.argv[2]||'http://127.0.0.1:51863/index.html');
const val=await page.evaluate(()=>{
 const y=(GT+GB)/2, reset=(id,pvp)=>{toTitle();startTraining(id,pvp);const n=G.players[0], e=G.training.target;Object.assign(n,{x:215,y,inv:0,hp:120,z:0,state:'idle'});Object.assign(e,{x:420,y,hp:900,maxHp:900,z:0,vx:0,inv:0,state:'move'});return [n,e];};
 const round=(n,lv)=>{const s=mkSrc(n,'vac');srcRun(s,()=>HK.nwthird.fn(n,lv));return s;};
 const [n,a]=reset('newton',false);const decoy=spawn('gob');Object.assign(decoy,{x:235,y,hp:900,maxHp:900,state:'move'});a.x=690;
 round(n,1);const seq=[];
 for(let i=0;i<3;i++){a.inv=0;a.state='move';const before=a.hp;const r=hurtPlayer(n,8,1,false,'none',a);seq.push([r,n.reflN,n.hp,before-a.hp]);}
 const didDecoy=900-decoy.hp;
 const fourth=hurtPlayer(n,8,1,false,'none',a), fourthHp=n.hp;
 const [haz,he]=reset('newton',false);round(haz,1);hurtPlayer(haz,8,1,false,'none',null);
 const hazard=[haz.hp,he.hp,haz.reflN];
 const [pr,nz]=reset('newton',false);round(pr,3);nz.x=745;const start=nz.hp;
 const p={kind:'smog',owner:'enemy',from:nz,x:pr.x-4,y,z:42,vx:4,dmg:5,life:150,el:'none'};
 updateProj(p);if(p.life>0)updateProj(p);const projectile=[p.life,pr.reflN,start-nz.hp,pr.hp];
 const [gun,enemy]=reset('newton',false);enemy.x=760;enemy.face=-1;round(gun,1);fireSmog(enemy);const shot=G.proj.at(-1);shot.x=gun.x-shot.vx;shot.y=gun.y;shot.z=42;const origin=shot.from===enemy;updateProj(shot);const realShot=origin&&shot.life===0&&enemy.hp<900&&gun.reflN===2;
 const [time,te]=reset('newton',false);round(time,2);for(let i=0;i<360;i++){G.frame++;sigOf(time).tick(time);}const expired=[time.reflN,(statusFxMask(time)>>18)&7];
 const [g,e]=reset('newton',true);g.el=e.el='flow';g.armorK=1;e.x=900;const src=round(g,1), results=[];
 for(const raw of [3,3,30]){e.inv=0;e.state='idle';e.z=0;const hp=e.hp;hitPvP(g,{by:e,dmg:raw,id:'L1',chip:true},-1);results.push([hp-e.hp,g.reflN,g.hp]);}
 return {seq,realShot,didDecoy,fourth,fourthHp,hazard,projectile,expired,results,pvpCap:src.cap, pvpUsed:src.used.get(e)||0};
});
assert.deepEqual(val.seq.map(x=>x[1]),[2,1,0],'each new hit spends exactly one charge');
assert.ok(val.seq.every(x=>x[0]==='reflected'&&x[2]===120&&Math.abs(x[3]-16)<.0001),'distant attacker receives exactly double before their defenses');
assert.equal(val.didDecoy,0,'never damages the closest innocent enemy instead');
assert.ok(val.fourth==='hit'&&val.fourthHp<120);
assert.deepEqual(val.hazard,[120,900,2],'environmental hits only get blocked, with no fake target');
assert.deepEqual(val.projectile,[0,3,15,120],'reflection consumes a bullet, uses its source and level III multiplier');
assert.ok(val.realShot,'real enemy projectile must carry its actual shooter');assert.deepEqual(val.expired,[0,0]);
assert.deepEqual(val.results.map(x=>x[1]),[2,1,0]);assert.ok(val.results.every(x=>x[0]>0&&x[2]===120));assert.ok(Math.abs(val.pvpUsed-val.pvpCap)<1e-6);assert.ok(Math.abs(val.results[0][0]+val.results[1][0]+val.results[2][0]-val.pvpCap)<1e-6);
assert.deepEqual(errs,[]);
console.log('PASS rapid successive hits, melee and projectile source, no bystander damage, 6-second expiry, PvP return and cap');
console.log(JSON.stringify(val));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
