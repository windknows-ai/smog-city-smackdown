'use strict';
// QA-only loopback upgrade adapter. Uses the repository's worker message handlers.
// Not a Durable Object hibernation/TURN or external-network test.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{randomUUID}=require('node:crypto');
const {WebSocketServer}=require('ws');
const [, , target,mode,out]=process.argv;
(async()=>{
 if(!target||!mode||!out)throw Error('expected QA script, kit and evidence directory');
 global.WebSocketRequestResponsePair=class{};
 const worker=fs.readFileSync(path.join(__dirname,'../relay/worker.js'));
 const {Room}=await import('data:text/javascript;base64,'+worker.toString('base64'));
 const root=path.resolve(process.env.NW_TEST_HTTP_ROOT||path.join(__dirname,'..'));
 const mime={'.html':'text/html','.js':'application/javascript','.webp':'image/webp','.png':'image/png','.css':'text/css','.json':'application/json'};
 const rooms=new Map(),server=http.createServer((req,res)=>{
   const u=new URL(req.url,'http://localhost');
   try{
    if(u.pathname==='/turn'){res.setHeader('content-type','application/json');return res.end('{"iceServers":[]}');}
    const f=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
    if(!f.startsWith(root+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();
    res.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');
    if(/\.(?:js|html)$/.test(f))return res.end(fs.readFileSync(f,'utf8').replaceAll("'53967'","'"+server.address().port+"'"));
    fs.createReadStream(f).pipe(res);
   }catch{res.writeHead(400).end();}
 }),wss=new WebSocketServer({server,maxPayload:8192});let peers=0,msgs=0;
 wss.on('connection',(ws,r)=>{
   const u=new URL(r.url,'http://localhost'),name=u.pathname.split('/').at(-1);
   if(!/^ssm-nw\d+-[a-z0-9]{4}-[a-f0-9]{10}$/.test(name)){ws.close(1008,'invalid test namespace');return;}
   const asked=u.searchParams.get('id')||'',me=/^[a-z0-9]{6,24}$/.test(asked)?asked:randomUUID().replace(/-/g,'').slice(0,16);
   if(!rooms.has(name))rooms.set(name,new Room({setWebSocketAutoResponse(){},getWebSockets(){return [];}}));
   const room=rooms.get(name),all=room.peers(),old=all.get(me);
   if(!old&&all.size>=8){ws.close(1013,'room full');return;}
   let attachment={id:me};ws.serializeAttachment=a=>{attachment=a;};ws.deserializeAttachment=()=>attachment;
   if(old){old.serializeAttachment({id:null});old.close(1000,'replaced');}
   all.set(me,ws);peers++;room.send(ws,{t:'hi',you:me});
   for(const [id,q] of all)if(id!==me){const p=room.pres.get(id);room.send(ws,{t:'p',peer:id,p:p||{}});if(!p)room.send(q,{t:'rs'});}
   if(!old)room.broadcast(me,{t:'p',peer:me,p:{}});
   ws.on('message',(buf,binary)=>{if(binary)return;msgs++;const data=buf.toString();if(data==='{"t":"k"}'){room.send(ws,data);return;}room.webSocketMessage(ws,data);});
   ws.on('close',()=>room.webSocketClose(ws));ws.on('error',()=>room.webSocketError(ws));
 });
 await new Promise((ok,no)=>{server.once('error',no);server.listen(0,'127.0.0.1',ok);});
 const proc=spawn(process.execPath,[path.join(__dirname,'new23-private-eight-linked.cjs'),target,mode,out],{
   stdio:'inherit',env:{...process.env,NW_LOCAL_RELAY:'ws://127.0.0.1:'+server.address().port,NW_LOCAL_TEST_PORT:String(server.address().port)}
 });
 const code=await new Promise((ok,no)=>{proc.once('error',no);proc.once('exit',ok);});
 console.log('loopback relay accepted='+peers+' packets='+msgs+' rooms='+rooms.size);
 for(const p of wss.clients)p.terminate();wss.close();server.close();
 process.exitCode=code??1; if(peers<2||msgs<2)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
