const puppeteer=require('puppeteer-core'),fs=require('fs'),path=require('path');(async()=>{
const [src,out,...ids]=process.argv.slice(2);const b=await puppeteer.launch({executablePath:(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'),headless:'new'});const p=await b.newPage();await p.goto('about:blank');
for(const id of ids){const data='data:image/png;base64,'+fs.readFileSync(path.join(src,id+'.png')).toString('base64');
const url=await p.evaluate(async d=>{const im=new Image();im.src=d;await im.decode();const c=document.createElement('canvas');c.width=864;c.height=1296;c.getContext('2d').drawImage(im,0,0,864,1296);return c.toDataURL('image/webp',0.86);},data);
fs.writeFileSync(path.join(out,id+'.webp'),Buffer.from(url.split(',')[1],'base64'));console.log(id,fs.statSync(path.join(out,id+'.webp')).size);}
await b.close();})();
