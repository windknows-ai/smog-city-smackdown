const {chromium}=require(process.env.APPDATA+'/npm/node_modules/@playwright/cli/node_modules/playwright'),assert=require('assert/strict');
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{const p=await b.newPage();p.on('pageerror',e=>console.error(e));await p.addInitScript(()=>{requestAnimationFrame=()=>0});await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await p.goto(process.argv[2]);
const data=await p.evaluate(()=>{
 const rows=[];for(const skill of ['gale','root','vac','beam','ult']){
 toTitle();startTraining('qin',true);const [a,e]=G.players, ally=mkPlayer(2,[],'solo',null,'lubu'),foe=mkPlayer(3,[],'solo',null,'newton'), y=(GT+GB)/2; placeTrainingFighter(ally);placeTrainingFighter(foe);G.pvp.teams=true;
 const base=skill==='root'?481:460;
 for(const [q,x,k] of [[a,315,0],[e,base,0],[ally,base,6],[foe,base+3,-8]])Object.assign(q,{x,y:y+k,z:0,hp:650,maxHp:650,inv:0,face:1,meter:240});
 G.props=[];G.truck=null;G.frame=12;delete CINE_PROFILE.qin;a.buf[skill]=5;let pm=[0,0,0],shield=0;
 for(let k=0;k<257;k++){step();if(a.state==='cast'||a.state==='ult')a.buf[skill]=0;shield=Math.max(shield,a.barrier||0);[e,ally,foe].forEach((x,i)=>pm[i]=Math.max(pm[i],(x.pinUntil||0)-G.frame));}
 rows.push({skill,damage:[e,ally,foe].map(x=>+(650-x.hp).toFixed(2)),pin:pm,shield,allyBarrier:ally.barrier});
 }
 toTitle();startTraining('qin',false);const a=G.players[0],e=G.training.target;Object.assign(a,{hp:100,maxHp:150,barrier:0,barrierT:0,inv:0,armorK:1});a.buf.vac=5;for(let k=0;k<7;k++)step();const prior=[a.hp,a.barrier];hurtPlayer(a,8,1,false,'steel',e);const small=[a.hp,a.barrier];a.inv=0;hurtPlayer(a,14,1,false,'steel',e);const large=[a.hp,a.barrier];
 return {rows,prior,small,large};
});
console.log(JSON.stringify(data,null,2));for(const r of data.rows){assert.equal(r.damage[1],0);assert.equal(r.pin[1],0);assert.equal(r.allyBarrier,0);}assert.equal(data.rows.find(r=>r.skill==='beam').pin[0],90);assert.equal(data.rows.find(r=>r.skill==='beam').pin[2],90);assert.ok(data.prior[1]>=16&&data.small[0]===data.prior[0]&&data.small[1]<data.prior[1]&&data.large[0]<data.prior[0]&&data.large[1]===0);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
