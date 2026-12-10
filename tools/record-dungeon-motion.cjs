'use strict';
/* Capture the real game Canvas at 30 FPS. Inputs within each shot are ordinary Chrome key events;
 * room staging and repeatable enemy clears are fixtures, disclosed in the video and JSON. */
const assert=require('node:assert/strict');
const fs=require('node:fs'), os=require('node:os'), path=require('node:path');
const {spawnSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const map=require('../dungeon-world/map');
const opt=Object.fromEntries(process.argv.slice(2).map(a=>a.replace(/^--/,'').split(/=(.*)/s).slice(0,2).map((x,i)=>i===1&&x===''?true:x)).map(x=>x.length===1?[x[0],true]:x));
const base=opt.url||'http://127.0.0.1:54390/';
const out=path.resolve(opt.out||path.join(os.tmpdir(),'smog-dungeon-motion'));
const seed=Number(opt.seed||2);
const wanted=opt.only?new Set(String(opt.only).split(',')):null;
const smoke=!!opt.smoke;
const bpath=process.env.CHROME_BIN||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

function exe(name,args,read=false){
 const c=spawnSync(name,args,{encoding:'utf8',windowsHide:true,maxBuffer:8*1024*1024});
 if(c.error||c.status!==0)throw new Error(name+': '+(c.error||c.stderr||c.stdout));
 return read?c.stdout:c;
}

function probe(file){
 const p=JSON.parse(exe('ffprobe',['-v','error','-show_entries','format=duration:stream=codec_name,codec_type,width,height,avg_frame_rate,duration','-of','json',file],true));
 assert.ok(+p.format.duration>0);
 assert.ok(p.streams.some(s=>s.codec_type==='video'&&s.width===1280&&s.height===720&&s.codec_name==='h264'));
 return p;
}

async function recordStart(page,label,fixture){
 await page.evaluate(async({label,fixture})=>{
  const source=document.querySelector('canvas#c');
  if(!source)throw new Error('Native canvas missing');
  const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720;
  const c=canvas.getContext('2d',{alpha:false}), t0=performance.now();
  let frames=0,running=true,next=t0,raf;
  const draw=now=>{
   if(!running)return;
   raf=requestAnimationFrame(draw);
   if(now<next-0.3)return;
   next=Math.max(next+1000/30,now-1000/30);
   c.drawImage(source,0,0,1280,720);
   if(now-t0<3000||fixture){
    c.fillStyle='#081417df';c.beginPath();c.roundRect(20,675,fixture?328:288,34,6);c.fill();
    c.font='600 16px system-ui';c.fillStyle='#d4f9ea';c.textBaseline='middle';c.fillText(label,31,692);
   }
   frames++;
  };
  draw(t0);
  const stream=canvas.captureStream(30);
  let audioTap=null,audioTrack=null,audioSource=null;
  try{
   if(AC&&master){await AC.resume();audioSource=master;audioTap=AC.createMediaStreamDestination();audioSource.connect(audioTap);audioTrack=audioTap.stream.getAudioTracks()[0];stream.addTrack(audioTrack);}
  }catch(e){audioTap=null;}
  const mime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(k=>MediaRecorder.isTypeSupported(k));
  const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:4800000});
  const chunks=[];
  const finished=new Promise((res,reject)=>{
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   recorder.onstop=res;
   recorder.onerror=e=>reject(e.error||new Error('MediaRecorder error'));
  });
  recorder.start(450);
  window.__motionRecording={
   stop:async()=>{
    running=false;cancelAnimationFrame(raf);recorder.stop();await finished;
    const info={frames,ms:performance.now()-t0,audio:!!audioTrack,mime};
    stream.getTracks().forEach(t=>t.stop());if(audioTap)audioSource.disconnect(audioTap);
    window.__motionBlob=new Blob(chunks,{type:mime});
    return {...info,size:window.__motionBlob.size};
   }
  };
 },{label,fixture});
}

async function recordStop(page,filename){
 const info=await page.evaluate(()=>window.__motionRecording.stop());
 assert.ok(info.frames>=14 && info.size>3_000,'actual frames and chunk size '+JSON.stringify(info));
 const fd=fs.openSync(filename,'w');
 try{
  for(let ofs=0;ofs<info.size;ofs+=384*1024){
   const bin=await page.evaluate(async (ofs)=>{
    const part=window.__motionBlob.slice(ofs,ofs+384*1024);
    return await new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=reject;r.readAsDataURL(part);});
   },ofs);
   fs.writeSync(fd,Buffer.from(bin,'base64'));
  }
 }finally{fs.closeSync(fd);}
 return info;
}

(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await pp.launch({executablePath:bpath,headless:true,args:['--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 const layout=map.make(seed), rr=id=>layout.rooms.find(r=>r.id===id), cx=id=>rr(id).x+rr(id).w/2, cy=id=>rr(id).y+rr(id).h/2;
 const logs=[],diag=[],page=await browser.newPage(), responseHashes={}, pending=[];
 const recordedSha=exe('git',['rev-parse','HEAD'],true).trim();
 const hashPaths=new Set(['/','/dungeon-world/runtime.js','/dungeon-world/scene.js','/dungeon-world/map.js']);
 page.on('response',res=>{const route=new URL(res.url()).pathname;if(hashPaths.has(route))pending.push(res.buffer().then(bytes=>{responseHashes[route]=createHash('sha256').update(bytes).digest('hex');}).catch(()=>{}));});
 page.on('pageerror',e=>diag.push(e.message));await page.setViewport({width:1280,height:800});
 const S=()=>page.evaluate(()=>DungeonWorld.snapshot());
 const wait=(fn,...args)=>page.waitForFunction(fn,{timeout:9000},...args);
 const press=k=>page.keyboard.press(k);
 const point=async(axis,v)=>{
  const a=await S(); if(Math.abs(v-a[axis])<=7)return;
  const k=axis==='x'?(v>a.x?'ArrowRight':'ArrowLeft'):(v>a.y?'ArrowDown':'ArrowUp');
  await page.keyboard.down(k);
  try{await wait((axis,v)=>Math.abs(DungeonWorld.snapshot()[axis]-v)<8,axis,v);}
  finally{await page.keyboard.up(k);}
  await sleep(90);
 };
 const stage=async(x,y,face=1)=>{await page.evaluate(({x,y,face})=>{const p=G.players[0];Object.assign(p,{x,y,z:0,vx:0,vy:0,vz:0,t:0,face,state:'idle'});DungeonWorld.bound(p,[x,y]);},{x,y,face});await sleep(700);};
 const shot=async(id,label,fixture,action)=>{
  if(wanted&&!wanted.has(id))return false;
  const file=path.join(out,id+'.webm'), mp4=path.join(out,id+'.mp4');
  await recordStart(page,label,fixture); const t0=Date.now();
  try{
   await sleep(800);await action();await sleep(1350);
  }catch(e){
   console.error(id,'capture action failed',await S());
   try{const debug=await recordStop(page,path.join(out,id+'-diagnostic.webm'));console.error(JSON.stringify(debug));}catch(_){}
   throw e;
  }
  const info=await recordStop(page,file);
  assert.ok(Math.abs(info.ms-(Date.now()-t0))<3000);
  exe('ffmpeg',['-y','-hide_banner','-loglevel','error','-i',file,'-map','0:v:0','-map','0:a:0?','-vf','fps=30','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','faststart',mp4]);
  const meta=probe(mp4);
  const audio=meta.streams.some(s=>s.codec_type==='audio');
  let audioDb=null;
  if(audio){const loud=exe('ffmpeg',['-hide_banner','-i',mp4,'-vn','-af','volumedetect','-f','null','NUL']).stderr;const m=/max_volume:\s*(-?[0-9.]+)\s*dB/.exec(loud||'');if(m)audioDb=Number(m[1]);}
  const result={id,fixture,info,meta,audioDb,mp4};logs.push(result);console.log(id,JSON.stringify({seconds:+meta.format.duration,frames:info.frames,audioDb}));
  return true;
 };
 const clear=async id=>{
  for(let i=0;i<12;i++){
   if((await S()).cleared.includes(id))return;
   await page.evaluate(()=>{let a=G.players[0];for(const e of G.enemies.slice())if(!e.dead){kill(e,1,{kb:8,by:a});poof(e);}});
   await sleep(500);
  }
  await wait(id=>DungeonWorld.snapshot().cleared.includes(id),id);
 };
 try{
  await page.goto(base+'?soloDungeon=1&seed='+seed,{waitUntil:'networkidle2',timeout:60000});
  await page.waitForSelector('[data-dungeon-hero=wukong]:enabled',{timeout:30000});
  await page.click('[data-dungeon-hero=wukong]:enabled');await wait(()=>!!DungeonWorld.snapshot());
  if(smoke){
   await shot('probe','实机画面 / 录制验证',false,async()=>{await page.keyboard.down('ArrowLeft');await sleep(850);await page.keyboard.up('ArrowLeft');await press('q');});
  }else if(opt['pve-check']){
   const chest=rr('chest').props.find(o=>o.kind==='chest');
   await stage(chest.x-135,chest.y+10);
   await shot('01-chest','01 / 靠近显示宝箱说明 · 实机',true,async()=>{
    await point('x',chest.x-65);await wait(()=>!!DungeonWorld.snapshot().prompt);
    await sleep(1800);await press('g');await wait(()=>DungeonWorld.snapshot().chest.some(c=>c.openF!=null));
    await sleep(900);
   });
   const counter=rr('shop').props.find(o=>o.kind==='counter');
   await stage(counter.x-99,counter.y+145);
   await page.evaluate(()=>{RUN.cr=110;const p=G.players[0];p.hp=p.maxHp*.42;});
   await shot('02-shop','02 / 商品说明与购买 · 辅助置位及金币',true,async()=>{
    await point('y',counter.y+91);await wait(()=>!!DungeonWorld.snapshot().prompt);
    await sleep(2200);await press('g');await wait(()=>RUN.cr===80);await sleep(900);
   });
   const entry=layout.corridors.flatMap(c=>c.doors).find(d=>d.room==='fight-a'&&d.side==='south');
   if(entry){
    await stage(entry.x+entry.w/2,entry.y+entry.h+50,-1);
    await shot('03-move','03 / 门锁、位移与冷却 · 实机',true,async()=>{
     await page.keyboard.down('ArrowUp');try{await wait(()=>DungeonWorld.snapshot().fighting==='fight-a');}finally{await page.keyboard.up('ArrowUp');}
     await wait(()=>DungeonWorld.snapshot().doors>0&&DungeonWorld.snapshot().enemy>0);
     await page.keyboard.down('ArrowDown');try{await press('q');await wait(()=>G.players[0].cds.gale>300);await sleep(1900);await press('l');await sleep(450);}finally{await page.keyboard.up('ArrowDown');}
     assert.equal((await S()).current,'fight-a');await sleep(700);
    });
   }
  }else if(opt['scroll-check']){
   const counter=rr('shop').props.find(v=>v.kind==='counter');
   await stage(counter.x-187,counter.y+148,1);
   await page.evaluate(()=>{RUN.cr=250;});
   await shot('07-scroll','额外实机 / 购买原版技能卷轴',false,async()=>{
    await point('y',counter.y+80);await wait(()=>DungeonWorld.snapshot().prompt.includes('技能强化'));
    const prices=await page.evaluate(()=>G.shop.items.filter(it=>it.k==='scroll').map(it=>({price:it.price,slot:it.slot})));
    assert.equal(prices.length,1);
    await press('g');
    await wait((p,k)=>RUN.cr===250-p&&RUN.sk[k]===2,prices[0].price,prices[0].slot);
    console.log('native scroll',JSON.stringify(prices[0]));
   });
  }else{
   if(!opt['chest-check'])await shot('00-explore','00 / 原速实机 · 镜头跟随与探索',false,async()=>{await point('x',cx('chest')+204);await wait(()=>DungeonWorld.snapshot().current==='chest');await sleep(760);});
   const chest=rr('chest').props.find(v=>v.kind==='chest'); await stage(chest.x-121,chest.y+15,1);
   await shot('01-chest','01 / 开宝箱 · 掉落拾取',false,async()=>{
    await point('x',chest.x-72);await wait(()=>!!DungeonWorld.snapshot().prompt);const n=(await S()).credits;
    await press('g');await wait(()=>DungeonWorld.snapshot().chest.some(o=>o.openF!=null&&!o.dropped));
    await wait(()=>DungeonWorld.snapshot().drop.some(d=>d.mode==='air'));
    await wait(()=>DungeonWorld.snapshot().drop.some(d=>d.mode==='floor'||d.mode==='magnet'));
    await sleep(580);
    await point('y',chest.y+64);await point('x',chest.x);
    await wait(n=>DungeonWorld.snapshot().credits>n,n);
   });
   if(!opt['chest-check']){
   const first=rr('fight-a');await stage(cx('fight-a'),first.y+first.h+55,-1);
   await shot('02-gates','02 / 战斗房门开关 · 辅助清怪',true,async()=>{
    const old=(await S()).doors;
    await page.keyboard.down('ArrowUp');try{await wait(()=>DungeonWorld.snapshot().fighting==='fight-a');}finally{await page.keyboard.up('ArrowUp');}
    await wait(n=>DungeonWorld.snapshot().doors>n,old);
    await wait(()=>DungeonWorld.snapshot().enemy>0);
    await press('q');await sleep(1800);await clear('fight-a');
    await wait(n=>DungeonWorld.snapshot().doors===n,old);await sleep(850);
   });
   if(!(await S()).cleared.includes('fight-a')){
    await stage(cx('fight-a'),cy('fight-a'));await wait(()=>DungeonWorld.snapshot().fighting==='fight-a');await clear('fight-a');
   }
   const counter=rr('shop').props.find(v=>v.kind==='counter');
   await stage(counter.x+95,counter.y+142);
   await page.evaluate(()=>{RUN.cr=Math.max(100,RUN.cr);G.players[0].meter=40;});
   await shot('03-shop','03 / 商店购买与补给',false,async()=>{
    await point('y',counter.y+84);await wait(()=>!!DungeonWorld.snapshot().prompt);
    const before=await page.evaluate(()=>[RUN.cr,G.players[0].meter]);await press('g');
    await wait(n=>DungeonWorld.snapshot().credits<n,before[0]);await sleep(750);
   });
   const crate=first.props.filter(v=>v.kind==='crate').sort((a,b)=>b.x-a.x)[0];
   await stage(crate.x+87,crate.y,-1);
   await shot('04-crate','04 / 击碎木箱与拾取',false,async()=>{
    await point('x',crate.x+51);const n=(await S()).credits;await press('k');await sleep(630);
    await point('x',crate.x+13);await wait(n=>DungeonWorld.snapshot().credits>n,n);
   });
   const boss=rr('boss'), portal=rr('exit').props.find(v=>v.kind==='portal');
   await stage(boss.x+boss.w+54,cy('boss'),-1);
   await shot('05-boss','05 / Boss 房 · 辅助清怪',true,async()=>{
    await page.keyboard.down('ArrowLeft');try{await wait(()=>DungeonWorld.snapshot().fighting==='boss');}
    finally{await page.keyboard.up('ArrowLeft');}
    await wait(()=>DungeonWorld.snapshot().enemy>0);
    assert.equal((await S()).ult,true);await press('q');await sleep(2200);
    await page.evaluate(()=>{const a=G.players[0],e=G.boss;if(e&&!e.dead)kill(e,a.face,{kb:8,by:a});});
    await wait(()=>DungeonWorld.snapshot().cleared.includes('boss'));await sleep(850);
   });
   if(!(await S()).cleared.includes('boss')){await stage(cx('boss'),cy('boss'));await wait(()=>DungeonWorld.snapshot().fighting==='boss');await clear('boss');}
   await stage(portal.x,portal.y-143);
   await shot('06-portal','06 / 传送门与下一层',false,async()=>{
    await point('y',portal.y-56);await wait(()=>!!DungeonWorld.snapshot().prompt);
    await press('g');await wait(()=>DungeonWorld.snapshot().done);
    await sleep(1300);await page.click('#dngNext');await wait(()=>DungeonWorld.snapshot().floor===2);await sleep(1000);
   });
   }
  }
  assert.deepEqual(diag,[]);
  assert.ok(logs.length>0);
  await Promise.all(pending);
  if(logs.length>1){
   const list=path.join(out,'parts.txt');fs.writeFileSync(list,logs.map(e=>"file '"+e.mp4.replace(/\\/g,'/').replace(/'/g,"'\\''")+"'").join('\n'));
   const combined=path.join(out,'smog-city-solo-motion.mp4');
   exe('ffmpeg',['-y','-hide_banner','-loglevel','error','-f','concat','-safe','0','-i',list,'-vf','fps=30','-c:v','libx264','-preset','veryfast','-crf','20','-maxrate','2500k','-bufsize','5M','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','faststart',combined]);
   exe('ffmpeg',['-hide_banner','-loglevel','error','-i',combined,'-f','null','NUL']);
   console.log(combined,JSON.stringify(probe(combined)));
  }
  fs.writeFileSync(path.join(out,'motion-recording.json'),JSON.stringify({seed,recordedSha,responseHashes,normalSpeed:true,framesPerSecond:30,shots:logs},null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

