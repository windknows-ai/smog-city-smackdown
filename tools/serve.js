const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2], MT={'.html':'text/html; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.js':'text/javascript','.css':'text/css; charset=utf-8'};
http.createServer((q,r)=>{
  let u = decodeURIComponent(q.url.split('?')[0]); if(u==='/' ) u='/index.html';
  const f = path.join(root, path.normalize(u).replace(/^([\/]\.\.)+/, ''));
  if(!f.startsWith(path.resolve(root)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ r.writeHead(404); r.end(); return; }
  r.writeHead(200,{'content-type':MT[path.extname(f)]||'application/octet-stream','cache-control':'no-store'}); fs.createReadStream(f).pipe(r);
}).listen(8765,'127.0.0.1');
