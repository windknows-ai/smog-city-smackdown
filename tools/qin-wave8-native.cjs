const {chromium}=require(process.env.APPDATA+'/npm/node_modules/@playwright/cli/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
const p=await b.newPage({viewport:{width:1280,height:720}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>{requestAnimationFrame=()=>0;});await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
await p.goto(process.argv[2]);await p.waitForFunction(()=>SPR.qin?.naturalWidth&&fxOk('qin-acts-b'),{},{polling:75});
const out={};for(const mode of ['pvp','pve'])for(const [key,pose] of [['q','near'],['q','high'],['q','buried'],['q','edge'],['q','depthout'],['e','near'],['e','high'],['e','off'],['e','rank3'],['e','boss'],['r','near'],['f','near'],['f','boss'],['f','high'],['f','outside'],['f','dash'],['f','protection'],['f','lowenergy'],['i','near'],['i','late'],['i','initialOutside'],['j','near'],['k','near']]){
if(mode==='pve'&&key==='i')continue; await p.evaluate(({mode,key,pose})=>{Math.random=()=>.42;toTitle();startTraining('qin',mode==='pvp');Object.assign(G.training,{level:pose==='rank3'?3:1,invincible:false,noCooldown:false,collapsed:true});
const a=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
Object.assign(a,{x:275,y,z:0,face:1,inv:0,meter:pose==='lowenergy'?49:250,hp:108,maxHp:150});
const dx=key==='e'?166:key==='i'?145:key==='j'||key==='k'?36:145;
Object.assign(e,{x:a.x+(pose==='outside'||pose==='late'||pose==='initialOutside'?390:pose==='buried'?-9:pose==='edge'?219:dx),y:y+(pose==='off'?37:pose==='depthout'?36:0),z:pose==='high'?180:0,inv:0,hp:1000,maxHp:1000,face:-1,vx:0,vy:0,vz:0});if(pose==='boss')e.T={...e.T,boss:true};
if(pose==='protection'&&mode==='pvp')e.inv=300; if(pose==='high'){e.state='jump';e.vz=.01;}
G.frame=9;if(G.pvp){G.pvp.time=9999;G.pvp.chaos=false;}
window.fixture={a,e,ax:a.x,ay:a.y,ex:e.x,ey:e.y};delete CINE_PROFILE.qin;},{mode,key,pose});
console.error('case',mode,key,pose); await p.keyboard.down(key);
out[mode+'/'+key+'/'+pose]=await p.evaluate(({mode,key,pose})=>{
const {a,e,ax,ay,ex,ey}=fixture, damage=[],fx={},poseShots=[];let cast,release,shield=0,pin=0,control=0,shieldFrame,initialEnergy=a.meter,energyOnCast,cd=0,expired,legacy=0,painted=0,late=0,stable=0;const old=paintFx,im=ctx.drawImage;
paintFx=function(id,n,...x){if(id==='status-protection'&&n===0)legacy++;return old(id,n,...x)};
ctx.drawImage=function(i,...a){if(i instanceof HTMLCanvasElement)painted++;return im.call(this,i,...a)};
try{for(let i=0;i<220;i++){
 if(pose==='high'){e.z=180;e.vz=0;e.state='jump';}
 if(pose==='dash'&&mode==='pvp'&&i<22){e.state='dash';e.t=4;e.vx=e.vy=0;e.x=ex;e.y=ey;} if(pose==='late'&&i>70){e.x=ax+145;e.y=ay;}
 if(key==='e'&&(pose==='rank3'||pose==='boss'||pose==='near')){e.x=ex;e.y=ey;}
 const hp=e.hp,t=G.frame;step();
 if(a.state==='cast'||a.state==='ult'||a.state==='atk'){if(cast===undefined){cast=i;energyOnCast=a.meter;}}
 else if(cast!==undefined&&release===undefined)release=i;
 if(e.hp<hp)damage.push([i,G.frame, +(hp-e.hp).toFixed(3)]);
 shield=Math.max(shield,a.barrier||0); if(a.barrier>0&&shieldFrame===undefined)shieldFrame=i;
 pin=Math.max(pin,(e.pinUntil||0)-G.frame);control=Math.max(control,e.state==='stun'?(e.stun||0)-(e.t||0):0);
 cd=Math.max(cd,...Object.values(a.cds||{}).filter(Number.isFinite));
 for(const o of G.hk){if(o.kind.startsWith('qi-'))fx[o.kind+':'+o.z]=Math.max(fx[o.kind+':'+o.z]||0,o.t);}
 if((key==='r'||key==='f')&&(a.barrierT===70||(shieldFrame!==undefined&&i<190&&a.barrierT<4&&expired===undefined))){const prior=painted;drawPlayer(a);drawStatusFx(a);if(shieldFrame!==undefined&&!a.barrier){expired??=i;late+=painted-prior;}if(a.barrier>0&&painted>prior)stable++;}
}
}finally{paintFx=old;ctx.drawImage=im}
return {cast,release,damage,shield,shieldFrame,expired,legacy,late,stable,pin,control,energyOnCast,initialEnergy,cd,fx,end:a.state};
},{mode,key,pose});
await p.keyboard.up(key); console.error('result',mode,key,pose,JSON.stringify(out[mode+'/'+key+'/'+pose]));
}
assert.deepEqual(errors,[]); console.log(JSON.stringify(out,null,2)); if(process.env.QIN_ASSERT){for(const m of ['pvp','pve']){const v=(k,x='near')=>out[m+'/'+k+'/'+x];assert.ok(v('q').damage.length);assert.equal(v('q','high').damage.length,0);assert.equal(v('q','depthout').damage.length,0);assert.ok(v('e').damage.length>=2);assert.equal(v('e','high').damage.length,0);assert.ok(v('r').shield);assert.ok(v('f').shield);assert.equal(v('f').pin,90);assert.equal(v('f','high').pin,0);assert.equal(v('f','outside').pin,0);assert.equal(v('f','lowenergy').shield,0);for(const k of ['r','f']){assert.equal(v(k).legacy,0);assert.equal(v(k).late,0);assert.ok(v(k).stable>0)}if(m==='pvp'){assert.equal(v('i').damage.length,3);assert.equal(v('f','dash').pin,90);assert.equal(v('f','protection').pin,0);}}assert.equal(out['pve/f/boss'].pin,18);assert.equal(out['pvp/i/late'].damage.length,0);}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
