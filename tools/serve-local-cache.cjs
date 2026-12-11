// Local static server. CACHE=prod mimics production (no-cache, must-revalidate + 304); CACHE=none sends no-store. Logs a request count.
const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2], port=+(process.env.PORT||8770), mode=process.env.CACHE||'none';
const MT={'.html':'text/html; charset=utf-8','.webp':'image/webp','.png':'image/png','.js':'text/javascript','.css':'text/css','.json':'application/json','.mp3':'audio/mpeg','.ogg':'audio/ogg','.svg':'image/svg+xml','.ico':'image/x-icon'};
let n=0, n304=0;
http.createServer((q,r)=>{
  n++;
  if(q.url==='/__count'){r.writeHead(200,{'content-type':'application/json','cache-control':'no-store'});r.end(JSON.stringify({n:n-1,n304}));n--;return;}
  if(q.url==='/__reset'){n=0;n304=0;r.writeHead(204);r.end();return;}
  let u=decodeURIComponent(q.url.split('?')[0]); if(u==='/')u='/index.html';
  const f=path.join(root,path.normalize(u).replace(/^([\/]\.\.)+/,''));
  if(!f.startsWith(path.resolve(root))||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}
  const st=fs.statSync(f), etag='"'+st.size.toString(16)+'-'+Math.floor(st.mtimeMs).toString(16)+'"';
  const h={'content-type':MT[path.extname(f)]||'application/octet-stream'};
  if(mode==='prod'){h['cache-control']='no-cache, must-revalidate';h.etag=etag;if(q.headers['if-none-match']===etag){n304++;r.writeHead(304,h);r.end();return;}}
  else h['cache-control']='no-store';
  r.writeHead(200,h);fs.createReadStream(f).pipe(r);
}).listen(port,'127.0.0.1',()=>console.log('serving',root,'on',port,'cache',mode));
