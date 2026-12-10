'use strict';
// Test-only transport: the application's real Room message / close handlers behind local WS adapters.
const {createServer}=require('node:http'),{pathToFileURL}=require('node:url'),{resolve}=require('node:path');
const {WebSocketServer}=require('ws');
(async()=>{
 const {Room}=await import(pathToFileURL(resolve('relay/worker.js')));
 global.WebSocketRequestResponsePair=class{};
 const rooms=new Map();
 const http=createServer((req,res)=>{
   res.setHeader('Access-Control-Allow-Origin','*');
   if(req.url==='/turn')return res.writeHead(200,{'Content-Type':'application/json'}).end('{"iceServers":[]}');
   if(req.url==='/__metrics')return res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify({rooms:rooms.size,...stats}));
   res.writeHead(404).end();
 });
 const stats={joins:0,presence:0,signals:0,closes:0};
 const ws=new WebSocketServer({noServer:true,maxPayload:8192});
 http.on('upgrade',(req,socket,head)=>{
   const u=new URL(req.url,'http://127.0.0.1'), m=u.pathname.match(/^\/room\/([a-z0-9][a-z0-9_.-]{0,47})$/); const id=u.searchParams.get('id')||'';
   if(!m||!(/^[a-z0-9]{6,24}$/).test(id))return socket.destroy();
   let room=rooms.get(m[1]);
   if(!room){room=new Room({setWebSocketAutoResponse(){},getWebSockets(){return [];}});rooms.set(m[1],room);}
   if(room.peers().size>=8&&!room.peers().has(id))return socket.destroy();
   ws.handleUpgrade(req,socket,head,s=>{
     stats.joins++;
     s.deserializeAttachment=()=>s.testAttachment;
     s.serializeAttachment=a=>{s.testAttachment=a;};
     const old=room.peers().get(id);
     if(old){old.serializeAttachment({id:null});old.close(1000,'replaced');}
     room.peers().set(id,s);s.serializeAttachment({id});room.send(s,{t:'hi',you:id});
     for(const [k,v] of room.peers())if(k!==id){
       const p=room.pres.get(k);room.send(s,{t:'p',peer:k,p:p||{}});if(!p)room.send(v,{t:'rs'});
     }
     if(!old)room.broadcast(id,{t:'p',peer:id,p:{}});
     s.on('message',(buf,binary)=>{if(binary)return;const text=buf.toString();if(text==='{"t":"k"}'){s.send(text);return;}
       let data;try{data=JSON.parse(text);}catch{return;}
       if(data?.t==='p')stats.presence++;if(data?.t==='s')stats.signals++;
       room.webSocketMessage(s,text);
     });s.on('close',()=>{room.gone(s);stats.closes++;});
   });
 });
 http.listen(Number(process.env.PORT||58012),'127.0.0.1',()=>console.log('private WS fixture bound to loopback'));
})().catch(e=>{console.error(e);process.exitCode=1;});
