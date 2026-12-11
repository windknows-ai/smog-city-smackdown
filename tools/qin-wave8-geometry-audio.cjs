const assert=require('node:assert/strict'),{chromium}=require(process.env.APPDATA+'/npm/node_modules/@playwright/cli/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--autoplay-policy=no-user-gesture-required']});try{const p=await b.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{requestAnimationFrame=()=>0});await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());await p.goto(process.argv[2]);await p.waitForFunction(()=>['qin','lubu','guanyu','newton','curie'].every(id=>SPR[id]?.naturalWidth),{},{polling:80});await p.keyboard.press('Enter');
const data=await p.evaluate(()=>{
 const scale=[], im=ctx.drawImage;let id;ctx.drawImage=function(x,...v){if(x?.src?.endsWith('/'+id+'.webp'))scale.push([id,v.at(-1)]);return im.call(this,x,...v);};
 try{for(id of ['qin','lubu','guanyu','newton','curie']){toTitle();startTraining(id,true);drawPlayer(G.players[0]);}}finally{ctx.drawImage=im;}
 const base=()=>{toTitle();startTraining('qin',true);Object.assign(G.training,{sparring:true,level:1,collapsed:true,invincible:false});const a=ME=G.players[0],e=G.training.target;G.props=[];G.truck=null;const y=(GT+GB)/2; Object.assign(a,{x:310,y,z:0,inv:0,meter:250,face:1,hp:100,maxHp:150});Object.assign(e,{x:460,y,z:0,inv:0,hp:650,maxHp:650});return [a,e,y];};
 const passive=[];{const [a,e]=base(); G.training.sparring=false; passive.push(sigHurt(a,100));for(let k=0;k<75;k++)step();passive.push(sigHurt(a,100)); a.inp.held.right=true;devPress(DEV.solo,'right'); for(let k=0;k<3;k++)step();devRelease(DEV.solo,'right');passive.push(sigHurt(a,100));}
 const path=[];
 for(const dir of [-1,1])for(const skill of ['gale','root','beam'])for(const pose of ['lane','outside','jump']){
 const [a,e,y]=base(); const from=dir>0?250:710;
 Object.assign(a,{x:from,face:dir});Object.assign(e,{x:from+dir*(skill==='root'?168:125),y:y+(pose==='outside'?55:0),z:pose==='jump'?190:0,face:-dir,state:pose==='jump'?'jump':'idle',vz:0,vx:0,vy:0});
 const raw=trainingOpponentInput;
 trainingOpponentInput=()=>{e.inp.held={left:dir===1,right:dir===-1};if(pose==='jump'){e.z=190;e.vz=0;e.state='jump';}};
 if(skill==='beam')delete CINE_PROFILE.qin;
 a.buf[skill]=5;let h=e.hp,pin=0,traces=[],f;
 try{for(let k=0;k<130;k++){step();if(a.state==='cast'&&f===undefined){f=G.frame;a.buf[skill]=0;} if(e.hp<h){traces.push([G.frame-f,+(h-e.hp).toFixed(3),e.x,e.y,e.z]);h=e.hp;}pin=Math.max(pin,(e.pinUntil||0)-G.frame);}}finally{trainingOpponentInput=raw;}
 path.push({dir,skill,pose,pin,hits:traces});
 }
 const synergy=[];
 for(const f of [false,true]){const [a,e,y]=base();const raw=trainingOpponentInput; trainingOpponentInput=()=>{if(G.frame>44)e.inp.held={right:true};};
 try{if(f)a.buf.beam=5;for(let j=0;j<23;j++)step();a.buf.root=5;const start=e.hp;let hits=0,last=start;for(let j=0;j<130;j++){step();if(e.hp<last){hits++;last=e.hp;}}synergy.push({f,damage:start-e.hp,hits,good:!!f});}finally{trainingOpponentInput=raw;}}
 return {scale,passive,path,synergy};
});
const audio=await p.evaluate(async()=>{await AC.resume();const a=AC.createAnalyser(),v=new Float32Array(a.fftSize),nul=AC.createGain();nul.gain.value=0;master.connect(a);a.connect(nul).connect(AC.destination); const rows=[];
for(const nm of ['qin-basic-light','qin-basic-heavy','qin-seal','qin-clay','qin-jade','qin-wood','qin-trap','qin-drum','qin-slice','qin-maul','beam','ult']){
 resetSfx();if(['beam','ult'].includes(nm))CINE_ART.qin.sound({slot:nm});else sfx(nm);let max=0;for(let j=0;j<(nm==='ult'?40:16);j++){await new Promise(r=>setTimeout(r,31));a.getFloatTimeDomainData(v);max=Math.max(max,...v.map(Math.abs));}rows.push([nm,max]);await new Promise(r=>setTimeout(r,280));
}master.disconnect(a);a.disconnect();nul.disconnect();return rows;});
console.log(JSON.stringify({data,audio,errors},null,2));assert.deepEqual(errors,[]);assert.ok(data.scale.every(q=>q[1]===122));assert.deepEqual(data.passive,[100,82,100]);assert.ok(audio.every(q=>q[1]>.0005));
for(const x of data.path){if(x.skill==='gale'&&x.pose==='lane')assert.ok(x.hits.length);if(x.pose==='outside'||x.pose==='jump'){assert.equal(x.hits.length,0);assert.equal(x.pin,0);}if(x.skill==='beam'&&x.pose==='lane')assert.equal(x.pin,90);}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
