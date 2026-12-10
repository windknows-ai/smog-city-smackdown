'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),port=Number(process.argv[2]||0);
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
http.createServer((req,res)=>{
 try{
   const pathName=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
   const file=path.resolve(root,'.'+(pathName==='/'?'/index.html':pathName)),real=fs.realpathSync(file);
   if(!file.startsWith(root+path.sep)||!real.startsWith(fs.realpathSync(root)+path.sep)||!fs.statSync(real).isFile())throw Error('not a local asset');
   res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
   fs.createReadStream(real).pipe(res);
 }catch{res.writeHead(404).end();}
}).listen(port,'127.0.0.1',function(){console.log('http://127.0.0.1:'+this.address().port+'/');});
