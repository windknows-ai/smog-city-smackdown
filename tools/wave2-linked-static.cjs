'use strict';
// Local-only static adapter for older two-browser fixtures. The candidate's only
// substitution in served bytes is transport endpoints; no gameplay patch.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=fs.realpathSync(process.argv[2]||'.');
const port=Number(process.env.PORT||53779),relayPort=Number(process.env.RELAY_PORT||53767);
assert.ok(port>1023&&relayPort>1023&&port!==relayPort);
const relay='ws://127.0.0.1:'+relayPort;
const mime={'.html':'text/html; charset=utf-8','.webp':'image/webp','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'};
http.createServer((req,res)=>{
 try{
  const u=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname),p=u==='/'?'/index.html':u;
  const f=fs.realpathSync(path.resolve(root,'.'+p));
  if(!f.startsWith(root+path.sep)||!fs.statSync(f).isFile())throw Error('not a candidate resource');
  res.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});
  if(p==='/index.html'){
   const code=fs.readFileSync(f,'utf8').replace(/const RELAY_URL = '[^']+';/,"const RELAY_URL = '"+relay+"';")
    .replace(/const PEER_SIG = '[^']+';/,"const PEER_SIG = '"+relay+"/disabled-fallback';").replace(/const STUN_ONLY = \[[^\n]+;/,'const STUN_ONLY = [];');
   return res.end(code);
  }
  fs.createReadStream(f).pipe(res);
 }catch(e){res.writeHead(404).end();}
}).listen(port,'127.0.0.1',()=>console.log('Wave two loopback mirror 127.0.0.1:'+port));
