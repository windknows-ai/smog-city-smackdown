'use strict';
const a=require('node:assert/strict'),pp=require('puppeteer-core'),fs=require('node:fs'),path=require('node:path');
const [url='http://127.0.0.1:53054/',out]=process.argv.slice(2);
(async()=>{const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(),errors=[];await p.setViewport({width:1280,height:720});p.on('pageerror',e=>errors.push(e.message));
 await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(url);
 const audited=await p.evaluate(()=>{
  const rows=[];
  for(const [id,key,img] of [['ranger','gale','ranger-nature'],['ranger','root','ranger-nature'],['ranger','vac','ranger-nature'],['ranger','beam','ranger-nature'],['ranger','ult','ranger-nature'],['yuanzhang','beam','zy-granary'],['yuanzhang','ult','zy-granary'],['wukong','beam','wu-hair-'],['leijun','beam','lei-device-materials'],['darwin','beam','field-materials'],['carney','beam','field-materials'],['buffett','beam','field-materials']]){
   for(const mode of [false,true]){
    if(['wukong','darwin','carney','buffett'].includes(id)&&!mode)continue;
    toTitle();startTraining(id,mode);G.training.collapsed=true;G.training.level=3;
    const [p]=G.players,e=G.training.target;const y=(GT+GB)/2;
    Object.assign(p,{x:305,y,face:1,hp:p.maxHp*.60,meter:key==='ult'?ultCost(1,p):240,inv:0});
    Object.assign(e,{x:key==='root'?505:455,y,hp:650,maxHp:650,inv:0});
    p.buf[key]=5;let hits=[],near=false;
    for(let t=0;t<150;t++){
     step();
     if(![4,10,19,27,36,47,58,69,88,101,124,148].includes(t))continue;
     const c=pvpCinematicView(),draw=ctx.drawImage,native=ctx.stroke;let n=0,strokes=0;
     ctx.drawImage=function(im,...args){if(im?.src?.includes('/fx/'+img))n++;return draw.call(this,im,...args);};
     ctx.stroke=function(...args){strokes++;return native.apply(this,args);};
     try{render();}finally{ctx.drawImage=draw;ctx.stroke=native;}
     if(n){hits.push({t,n,strokes,hold:c?.slot});if(c?.slot==='beam')near=true;}
     if((id==='ranger'&&key==='gale'&&mode&&t===10)||(id==='yuanzhang'&&key==='beam'&&mode&&t===27)||(id==='wukong'&&t===19)||(id==='leijun'&&mode&&[27,69].includes(t)))rows.push({id,key,mode,t,img:cv.toDataURL('image/jpeg',.9)});
    }
    rows.push({id,key,mode,hits,near});
   }
  }return rows;
 });
 if(out)fs.mkdirSync(out,{recursive:true});
 for(const r of audited){
  if(r.img){if(out)fs.writeFileSync(path.join(out,r.id+'-'+r.key+'-'+r.t+'.jpg'),Buffer.from(r.img.split(',')[1],'base64'));continue;}
  a.ok(r.hits.length>=2,[r.id,r.key,r.mode,'missing material in actual display'].join(' '));
  if(r.mode&&r.key==='beam')a.ok(r.near,[r.id,'no local F artwork during time stop'].join(' '));
 }
 a.deepEqual(errors,[]);console.log(JSON.stringify(audited.filter(r=>!r.img).map(r=>[r.id,r.key,r.mode,r.hits.length,r.near])));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
