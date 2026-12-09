'use strict';
// Local QA only. The roster is behind the existing fixed dev-port/query gate.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8',
 '.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.json':'application/json; charset=utf-8'};
http.createServer((req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1');
  const local=decodeURIComponent(url.pathname)==='/'?'index.html':decodeURIComponent(url.pathname).slice(1);
  const file=path.resolve(root,local);
  if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile())throw Error('not found');
  res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream','cache-control':'no-store'});
  fs.createReadStream(file).pipe(res);
 }catch{res.writeHead(404);res.end('Not found');}
}).listen(53190,'127.0.0.1',()=>console.log('Private candidate on http://127.0.0.1:53190/?newKits=luffy'));


