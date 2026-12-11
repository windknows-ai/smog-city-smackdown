'use strict';
const {execFileSync}=require('node:child_process'),assert=require('node:assert/strict'),path=require('node:path');
const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core'),cwd=path.resolve(__dirname,'..');
const groups={
 c4381e7:['rock'],d8d5857:['arnold'],'7ae3473':['neymar','haaland'],fa501e4:['lindan','leechongwei'],
 '3f468e4':['verstappen','hamilton'],d2fa353:['kobe'],'16b53f5':['luffy'],'19c6646':['lightyagami'],
 '7ffb07d':['gilgamesh'],'1c52171':['thor'],'4d9f39a':['homelander'],'004889b':['laojun'],a0ca7b8:['zhugeliang'],'6bebc87':['tyson','saitama']
};
const git=(...a)=>execFileSync('git',a,{cwd,stdio:['ignore','pipe','pipe']});
function files(rev,id){
 const wanted=['art/'+id+'.webp','spr/'+id+'.webp',...['_h','_w','_k0','_k1','_k2','_k3'].map(s=>'spr/'+id+s+'.webp')];
 return new Map(git('ls-tree','-l',rev,'--',...wanted).toString('utf8').trim().split(/\r?\n/).filter(Boolean).map(s=>{
  const [meta,file]=s.split('\t'),[,,,size]=meta.trim().split(/\s+/);
  return [file,{size:+size,hash:meta.trim().split(/\s+/)[2]}];
 }));
}
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const p=await b.newPage(), out=[];
  for(const [rev,ids] of Object.entries(groups))for(const id of ids){
   const rows=files(rev,id); for(const f of ['art/'+id+'.webp','spr/'+id+'.webp'])assert.ok(rows.has(f),id+' essentials');
   for(const [f,meta] of rows){
    const data=git('show',rev+':'+f);assert.equal(data.length,meta.size);
    const check=await p.evaluate(async d=>{
     const bytes=Uint8Array.from(atob(d),c=>c.charCodeAt(0));
     const bm=await createImageBitmap(new Blob([bytes],{type:'image/webp'}));
     const cv=document.createElement('canvas');cv.width=bm.width;cv.height=bm.height;
     const ctx=cv.getContext('2d');ctx.drawImage(bm,0,0);const z=ctx.getImageData(0,0,cv.width,cv.height).data;
     let clear=0,opaque=0;for(let i=3;i<z.length;i+=4){clear+=z[i]<12;opaque+=z[i]>242;}
     return {w:bm.width,h:bm.height,transparent:clear/(z.length/4),opaque:opaque/(z.length/4)};
    },data.toString('base64'));
    if(f.startsWith('spr/'))assert.ok(check.transparent>.03&&check.opaque>.03,f+' populated transparent figure');
    Object.assign(meta,check);
   }
   const missingStandard=['_h','_w','_k0','_k1','_k2','_k3'].filter(k=>!rows.has('spr/'+id+k+'.webp'));
   out.push({id,rev,missingStandard,files:Object.fromEntries(rows)});
  }
  assert.equal(out.length,18);
  console.log(JSON.stringify({fighters:out.length,files:out.reduce((n,o)=>n+Object.keys(o.files).length,0),details:out},null,2));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
