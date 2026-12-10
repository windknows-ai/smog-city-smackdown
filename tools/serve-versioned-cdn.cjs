'use strict';
// Mirrors the emitted local artifact's cache directives, and Claude's counter interface.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=fs.realpathSync(process.argv[2]||'.'), port=Number(process.env.PORT||8771), cfg=JSON.parse(fs.readFileSync(path.join(root,'vercel.json'),'utf8'));
const rules=(cfg.headers||[]).map(r=>[new RegExp('^'+r.source+'$'),r.headers.find(h=>h.key.toLowerCase()==='cache-control')?.value]);
const MIME={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.ico':'image/x-icon'};
let n=0,n304=0,paths={};
const rewrite=(cfg.rewrites||[]).map(r=>[new RegExp('^'+r.source.replace(':asset(','(')+'
http.createServer((q,s)=>{
 let u;
 try{u=decodeURIComponent(new URL(q.url,'http://localhost').pathname)}catch{s.writeHead(400).end();return;}
 if(u==='/__count'){s.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});s.end(JSON.stringify({n,n304,paths}));return;}
 if(u==='/__reset'){n=n304=0;paths={};s.writeHead(204,{'Cache-Control':'no-store'}).end();return;}
 n++;paths[u]=(paths[u]||0)+1;
 const matches=rewrite.map(([rx,dest])=>[rx.exec(u),dest]).filter(([m])=>m);assert.ok(matches.length<=1,'overlapping rewrites');
 const target=matches.length?matches[0][1].replace(':asset',matches[0][0][1]):u;
 const file=path.resolve(root,'.'+(target==='/'?'/index.html':target));let real;
 try{real=fs.realpathSync(file);if(!file.startsWith(root+path.sep)||!real.startsWith(root+path.sep)||!fs.statSync(real).isFile())throw Error('invalid static filename');}
 catch{s.writeHead(404,{'Cache-Control':'no-cache, must-revalidate'}).end();return;}
 const policy=rules.filter(([r])=>r.test(u));assert.ok(policy.length<=1,'overlapping cache rules for '+u);
 const bytes=known.get(real)||fs.readFileSync(real);known.set(real,bytes);
 const eTag='"'+crypto.createHash('sha256').update(bytes).digest('hex')+'"';
 const code=q.headers['if-none-match']===eTag?304:200;n304+=(code===304);
 s.writeHead(code,{'Cache-Control':policy[0]?.[1]||'no-cache, must-revalidate','Content-Type':MIME[path.extname(real)]||'application/octet-stream','ETag':eTag});
 s.end(code===304?undefined:bytes);
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/ '+root));
),r.destination]);
const known=new Map();
http.createServer((q,s)=>{
 let u;
 try{u=decodeURIComponent(new URL(q.url,'http://localhost').pathname)}catch{s.writeHead(400).end();return;}
 if(u==='/__count'){s.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});s.end(JSON.stringify({n,n304,paths}));return;}
 if(u==='/__reset'){n=n304=0;paths={};s.writeHead(204,{'Cache-Control':'no-store'}).end();return;}
 n++;paths[u]=(paths[u]||0)+1;
 const file=path.resolve(root,'.'+(u==='/'?'/index.html':u));let real;
 try{real=fs.realpathSync(file);if(!file.startsWith(root+path.sep)||!real.startsWith(root+path.sep)||!fs.statSync(real).isFile())throw Error('invalid static filename');}
 catch{s.writeHead(404,{'Cache-Control':'no-cache, must-revalidate'}).end();return;}
 const policy=rules.filter(([r])=>r.test(u));assert.ok(policy.length<=1,'overlapping cache rules for '+u);
 const bytes=known.get(real)||fs.readFileSync(real);known.set(real,bytes);
 const eTag='"'+crypto.createHash('sha256').update(bytes).digest('hex')+'"';
 const code=q.headers['if-none-match']===eTag?304:200;n304+=(code===304);
 s.writeHead(code,{'Cache-Control':policy[0]?.[1]||'no-cache, must-revalidate','Content-Type':MIME[path.extname(real)]||'application/octet-stream','ETag':eTag});
 s.end(code===304?undefined:bytes);
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/ '+root));
