'use strict';
 // Portrait-free title artwork: a hand-drawn insignia and a thematic motion recipe for every fighter.
 // Read only the existing synchronized cinematic clock. No input, damage, or camera side effects.
 const MOVE_TITLE_ART=(()=>{
 const profiles=Object.fromEntries(`thor|crested|slam|#a9cdfa|THUNDER FORGE|雷霆锻炉|M5 6h22v11H5Zm8 11h6l-2 11h-4Zm10 6 6-7h-5l2-5
laojun|folio|unfurl|#e2bc74|ALCHEMIST SEAL|炼丹炉印|M6 14h20l-2 8-4 4h-8l-4-4Zm3 9-3 5m17-5 3 5M12 10q-4-4 1-7m5 7q4-4-1-7M8 14H3m23 0h3
ranger|field|unfurl|#a9e9a4|PARK RANGER|绿境巡守|M16 29V9m0 11Q3 18 4 7q12 0 12 13m0-4Q26 2 30 6q-1 10-14 14M9 29h14
musk|signal|launch|#ff895c|ORBIT SYSTEM|轨道系统|M13 23L9 30l7-3 7-10Q29 8 26 3 16 5 12 17l-7 3 1 6 7-3m8-12a2 2 0 1 0 0 .1
mrbeast|arena|burst|#ff74ab|BEAST CHALLENGE|野兽挑战|M3 5l8 3 5-6 5 6 8-3-3 16-10 10L6 21Zm7 12 3 1m6 0 3-1m-10 6 4 3 4-3
greta|folio|unfurl|#acd576|EARTH STRIKE|地球倡议|M5 8l21-4 3 15-21 5Zm10 15 4 8m-5-15c3-7 10-6 9-6-1 6-4 8-9 6
carney|signal|scan|#ef957b|CENTRAL LEDGER|央行账簿|M3 11l13-8 13 8Zm3 14h20M9 12v11m7-11v11m7-11v11M3 29h26
leijun|arena|dash|#ffc278|VELOCITY GARAGE|极速车库|M4 22v-7l4-2 4-7h11l4 8 3 2v6ZM8 24v4m17-4v4M10 14h15M2 9h5
ronaldo|aerial|vault|#f8d779|AERIAL FOOTBALL|凌空足球|M16 3a9 9 0 1 1-.1 0Zm0 6 4 3-2 5h-4l-2-5Zm0 14v7m-7-6-5 4m19-4 5 4
jackma|folio|unfurl|#f4b87f|MARKET STREAM|万商云集|M5 6h22l4 7H1Zm0 8v15h22V14M10 29V18h7v11M21 19h3v4h-3
ponyma|signal|split|#8ad8ca|LINK NETWORK|联络网络|M4 6h19v12H12l-5 5v-5H4Zm13 16h7l4 4v-4h2V11h-4M9 12h2m3 0h2m3 0h2
trump|blade|slam|#f3c96d|GILDED TOWER|镀金高塔|M5 29h22V12l-5-3V6L16 2l-6 4v3l-5 3Zm5-12h2m3 0h2m4 0h2m-13 5h2m3 0h2m4 0h2
biden|folio|split|#a9c9ff|COALITION BRIEF|联盟会签|M3 9l6-4 7 5 7-5 6 4v9l-8 9-4-2-4 2-10-9Zm6 3 5 5 7-6m-7 10 4 4m1-7 5 4
newton|field|drop|#e6ad77|GRAVITY NOTES|引力札记|M16 10c-6-6-13-3-12 5 2 14 9 16 12 12 3 4 9 2 12-12 1-8-6-11-12-5Zm0 0q-1-8 6-8M9 14v6
einstein|glyph|arc|#d9b6ff|SPACE-TIME|时空相对|M8 28c20-5 19-23 8-23-14 0-10 16 2 16m-14 5q11 5 25-2M15 8v6l5 2
darwin|field|lift|#b1d592|EVOLUTION ATLAS|演化图谱|M16 30V7m0 8q-8-1-11-9m11 6q8 0 11-9m-11 20q-6 0-11-7m11 3q6 0 11-7M12 4l4 3 4-3
davinci|folio|arc|#efc17e|WORKSHOP CODEX|工坊手稿|M16 2a14 14 0 1 1-.1 0ZM6 7h20v20H6ZM16 6v20M9 14l7 4 7-4M10 25l6-8 6 8
picasso|folio|split|#fbd48d|CUBIST STUDIO|立体画室|M4 4h24v24H4Zm0 19L28 8M13 4l7 24M10 13l-2 7 7-1m5-4 5 6
curie|signal|lift|#b4ed92|RADIUM LAB|镭光实验室|M12 3h8m-6 1v9L6 26q0 3 4 3h12q4 0 4-3l-8-13V4M10 21h12m-7-3v1m4 5v1
tesla|signal|burst|#91ceff|COIL RESONANCE|电磁共振|M4 28h24m-18-4h12L11 19l10-4-9-4h8m-4 0V5m0-3 4 3 4-3m-8 3-4 1-6-4
mozart|folio|arc|#fbc98a|CONCERT SCORE|曲谱题名|M5 9h23M5 15h23M5 21h23M13 24c-8-4-4-11 1-8s1 11-5 11m7-4V5l8-2v15
shakespeare|folio|unfurl|#e7bf9c|THE PLAYHOUSE|剧院帷幕|M3 6q6 5 12 0v14q-3 6-6 6-4-1-6-6Zm17 1 9-1v11q-2 6-5 6-3-2-4-6m-13 1 5 1m11-4 4 1
brucelee|blade|strike|#f6c566|JEET KUNE DO|截拳一式|M4 26l7-7v-8l4-2 2 3V6l4-1 1 7 3-4 4 2v8l-6 7h-8l-5 4Zm9-7 8 1m-4-8v5
confucius|folio|unfurl|#f0d596|BAMBOO ANALECTS|竹简章句|M6 4h20v24H6Zm4 0v24m6-24v24m6-24v24M3 9h26M3 23h26m-16-10h6m-6 5h6
mendeleev|signal|split|#f1af8a|ELEMENT TABLE|元素表列|M3 6h7v7H3Zm9 0h7v7h-7Zm9 0h8v7h-8ZM3 15h7v7H3Zm9 0h7v7h-7Zm9 0h8v7h-8Zm-9 9h7v5h-7
edison|relic|lift|#fac88b|LIGHT WORKSHOP|电灯工坊|M11 20Q4 15 8 8t8-4q11 0 10 10-1 4-5 6v5H11ZM12 28h8M13 14l3 5 3-5M16 8v3M2 11h4m20 0h4
bolt|track|dash|#f7e47e|SPRINT TRACK|百米赛道|M2 29 15 5M9 29 20 5m-4 24L25 5m-2 24 7-24M7 23h20M13 10h15
lincoln|folio|slam|#c0d4e8|UNION SEAL|联邦印信|M5 8l5-2h12l5 2-4 5H9Zm6-2V3h10v3m-14 8 2 13h14l2-13M13 18h6m-6 4h6
earhart|field|launch|#abdce9|FLIGHT LOG|飞行航志|M15 3h2l2 12 11 6-1 3-10-3v5l4 3H9l4-3v-5L3 24l-1-3 11-6ZM5 10h6m10 0h6
vangogh|folio|arc|#f5d493|STARRY STUDIO|星夜画室|M3 24c8-18 26-16 24-6-1 7-14 6-12 0 1-4 9-4 8-1M5 10q5-9 15-4m4 0 2-4m1 9 4-1M4 29h25
turing|signal|scan|#9fdac5|CIPHER MACHINE|密码机密录|M2 11h28v12H2Zm6 0v12m8-12v12m8-12v12m-12-8v4m7-4h2v4h-2ZM6 6h21
jobs|signal|split|#d6ebf5|ONE MORE THING|发布会序幕|M8 2h16v28H8Zm4 4h8m-5 19h2m-7-7 4-4 4 3 4-6
gates|signal|unfurl|#a0ded0|SYSTEM WINDOW|系统窗口|M3 7l26-5v28L3 25Zm0 9h26M15 5v22m-5-5 2 1m8-12 3-1
jensen|signal|scan|#c5ef8c|PARALLEL CORE|并行算力|M6 6h20v20H6Zm5 5h10v10H11Zm-8-9v4m5-4v4m6-4v4m5-4v4M3 11h3m-3 5h3m-3 6h3m20-11h4m-4 5h4m-4 6h4m-19 4v4m5-4v4m5-4v4
churchill|relic|slam|#dcc08c|WAR-ROOM SIGNAL|战情电讯|M6 11h20v16H6Zm4 4h12v6H10Zm11 9h2M16 11V5m-6 2q6-5 12 0M6 4q10-7 20 0
yuan|field|unfurl|#e2db92|RICE TERRACE|稻浪田垄|M16 30V6m0 10q-9 0-10-8 7-1 10 8Zm0 1q9 0 10-8-7-1-10 8Zm0 7q-10 0-12-7 8-1 12 7Zm0 2q10 0 12-7-8-1-12 7Z
washington|blade|unfurl|#bbccff|RIVER STANDARD|渡河军旗|M6 29V4l19 3v13L6 17m5-10v9m3-8v9m3-8v9m3-9v9M2 26q5-5 11 0t12-1
buffett|relic|drop|#a9eab6|VALUE RESERVE|价值金库|M4 8h24v18H4Zm3 20h18M16 11a6 6 0 1 1-.1 0Zm0 2v8m-2-4h4M6 11v12
naiwa|field|burst|#f9da7b|POND KING|池塘王印|M4 17q0-5 4-6c-2-8 9-8 9 0 2-8 12-6 9 1 7 4 4 15-10 16Q4 26 4 17Zm6 2q6 5 12 0m-10-8v2m9-2v2
qin|relic|slam|#e6d198|IMPERIAL SEAL|大秦御印|M8 11h16l3 4-2 13H7L5 15Zm4 0V6l4-4 4 4v5M10 18h12m-10 4h8m-4-7v10
yuanzhang|blade|unfurl|#f79a7c|MING BANNER|洪武军旗|M6 29V4l21 1-5 7 5 7H6m13-10a3 3 0 1 1-.1 0M2 28h12
lubu|blade|strike|#e5b4ef|HALBERD MARK|方天战纹|M7 29 23 4l3-2-1 6-16 22m9-19q-8-1-10-7c-4 5-3 12 4 16m10-7q6 7 1 13
guanyu|crested|strike|#8cdeb0|GREEN DRAGON|青龙战匾|M6 29 21 9l2-7q8 5 6 10L20 19l-4 1m-6 2L3 28m9-13 5-7m7 10 4-3
hawking|glyph|arc|#c3adff|EVENT HORIZON|事件视界|M16 7a9 9 0 1 1-.1 0ZM2 21q-2-4 7-9m15-3q10 0 5 6L8 24q-8 2-6-3m14-5h.1
wright|field|launch|#a6dae3|KITTY HAWK|飞行场记|M3 11 29 7v4L3 15Zm2 9 22-3v4L5 24Zm4-6v6m7-8v7m7-8v6m-10 9h9
altman|signal|scan|#ade1cc|MODEL SANDBOX|模型沙盒|M16 3 28 9v14l-12 6L4 23V9Zm0 7 7 4v7l-7 4-7-4v-7Zm0 0V3m7 11 5-5m-19 5L4 9m12 16v4
naruto|folio|burst|#ffae68|SHINOBI SCROLL|忍术卷轴|M3 8q0-4 5-4h18q3 6-1 8v12q-1 4-6 4H5q-3-3 0-7V10m0 11h17m-9-10q8-4 8 3 0 5-7 4-6-2 0-5l3 1
gojo|glyph|split|#a1cbff|LIMITLESS|无下限术式|M3 16c3-12 9-9 13 0s10 12 13 0c-3-12-9-9-13 0S6 28 3 16Zm13-14v4m0 20v4
wukong|cloud|unfurl|#f9da81|CLOUD-SEAL|云纹金匾|M3 24h20c7 0 8-8 2-9q1-8-6-8-5 0-7 5-7-3-9 3-4 4 0 9Zm4-3 17-14m-3 1 4 3m-17 8 3 3
zeus|glyph|burst|#f7e2a6|OLYMPIAN THUNDER|奥林匹斯雷霆|M17 2 6 17h9l-2 13 14-19h-9l4-9Zm-9 5L3 4m21 19 5 4M16 30h4
odin|relic|arc|#b7d6f0|RAVEN RUNES|渡鸦符文|M3 14q7-6 13-2 3-8 11-8l-4 5 7 5-7 1-6 13-2-9Zm4-2 8 7m4-7 4-3
mbappe|breakaway|dash|#afc8ff|BREAKAWAY|疾速反击|M20 4a8 8 0 1 1-.1 0Zm0 5 3 2-1 4h-4l-1-4ZM2 21h13m-11 5h21m-14 4h17M2 14h8
oppenheimer|signal|drop|#e9b786|CHAIN REACTION|链式反应|M16 12a4 4 0 1 1-.1 0Zm0-8c16 0 15 24 0 24S0 4 16 4Zm-11 6 22 12m-22 0L27 10`.trim().split('\n').map(line=>{
  const [id,frame,motion,ink,en,zh,path]=line.split('|');
  return [id,{frame,motion,ink,en,zh,path,mark:new Path2D(path)}];
 }));
 const stops={
  relic:['#312419','#100f11','#ffecd0'],blade:['#24271e','#10141a','#fff1d1'],
  signal:['#122d32','#0b121d','#ecffff'],arena:['#24313c','#0d121c','#ffffff'],
  folio:['#382721','#16121a','#ffecd2'],field:['#25342b','#141a14','#ffffdc'],
  glyph:['#25243e','#111120','#f5eeff'],cloud:['#432719','#1f1111','#fff0b7'],crested:['#194036','#0d1d1c','#edffe5'],aerial:['#342828','#180f20','#fffce4'],track:['#323020','#142117','#fff9d8'],breakaway:['#23466b','#101e36','#f8fbff']
 };
 const sat=x=>Math.min(1,Math.max(0,x)),ease=x=>1-Math.pow(1-sat(x),3);
 function silhouette(f,w,h){
  const k=h/2;
  switch(f){
   case 'cloud':return new Path2D('M1 '+k+'q4-10 12-8-2-12 12-10l7-3H'+(w-36)+'q16 0 17 8 11-3 14 4l-1 4q11 3 1 12-2 10-20 9l-7 5H28l-6-5Q6 '+(h-1)+' 1 '+k+'Z');
   case 'crested':return new Path2D('M2 4h22l9-4H'+(w-9)+'l9 7-19 6 8 7-10 8 7 7-16 '+(h-35)+'H17L2 '+(h-8)+'Z');
   case 'aerial':return new Path2D('M2 '+(h-6)+'Q5 4 36 0h'+(w-55)+'q10 0 18 6l-24 18-8 '+(h-24)+'H13Z');
   case 'track':return new Path2D('M0 '+(h-5)+'L28 0H'+w+'l-9 8h-9l-16 12h10l-21 '+(h-20)+'H4Z');
   case 'breakaway':return new Path2D('M0 '+(h-3)+' 10 13 41 0H'+w+'l-8 11-17 5-8 10 9 4-22 '+(h-30)+'H18l-12-3Z');
   case 'relic':return new Path2D('M0 '+k+'L12 3 23 3 28 0H'+(w-24)+'l6 4h9l9 '+(k-4)+'-9 '+(k-4)+'h-10l-5 4H28l-6-4H12Z');
   case 'blade':return new Path2D('M0 '+(h-5)+'L17 1H'+(w-19)+'l19 7-15 '+(h-11)+'H28l-6 3Z');
   case 'signal':return new Path2D('M0 13 13 0H'+(w-21)+'l20 13v'+(h-22)+'l-9 9H9l-9-9Z');
   case 'arena':return new Path2D('M1 '+(h-8)+'L25 0H'+w+'l-21 '+h+'H0Z');
   case 'folio':return new Path2D('M5 4Q'+(w*.43)+' 0 '+(w-9)+' 4l4-4 5 14-5 10 4 '+(h-26)+'-20-3Q'+(w*.47)+' '+(h+3)+' 2 '+(h-3)+'l4-15-6-11Z');
   case 'field':return new Path2D('M1 '+k+'Q9 2 27 3H'+(w-42)+'q29 0 42 '+(k-3)+'-14 '+(k-4)+'-39 '+(k-3)+'H25Q4 '+(h-1)+' 1 '+k+'Z');
   default:return new Path2D('M0 '+k+'L16 3h21l7-3H'+(w-44)+'l7 3h21l16 '+(k-3)+'-16 '+(k-3)+'h-21l-7 3H44l-7-3H16Z');
  }
 }
 const frames=new Map();
 function frame(f,w,h){const key=f+'/'+w+'/'+h;if(!frames.has(key))frames.set(key,silhouette(f,w,h));return frames.get(key);}
 function translateMotion(kind,a){
  const k=1-a;
  switch(kind){
   case 'slam':return [0,-14*k,1+.075*k,1-.15*k,0];
   case 'drop':return [-2*k,-16*k,1,1+.09*k,-.035*k];
   case 'strike':return [-22*k,3*k,1+.11*k,1,-.029*k];
   case 'dash':return [-25*k,0,1+.08*k,1,0];
   case 'lift':return [0,11*k,.96+.04*a,1,0];
   case 'launch':return [-18*k,11*k,.97+.03*a,1,.024*k];
   case 'burst':return [-5*k,1*k,.89+.11*a,.83+.17*a,0];
   case 'arc':return [-4*k,8*k,.97+.03*a,1,-.048*k];
   case 'vault':return [-9*k,-13*k,.94+.06*a,1,.032*k];
   default:return [0,0,1,1,0]; // scan, split and scroll use distinct wipe paths
  }
 }
 function seg(c,x,y,x2,y2){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();}
 function rail(c,f,w,h,ink,ult){
  c.lineWidth=1;
  switch(f){
   case 'cloud':
    c.strokeStyle=ink+'91';c.beginPath();c.moveTo(w-56,h-6);c.bezierCurveTo(w-42,h-7,w-46,h-17,w-37,h-16);
    c.bezierCurveTo(w-25,h-15,w-35,h-6,w-24,h-7);c.bezierCurveTo(w-14,h-7,w-10,h-16,w-18,h-19);c.stroke();
    seg(c,55,h-4,w-53,h-4);if(ult){c.lineWidth=2;seg(c,w-27,h-14,w-12,6);}break;
   case 'crested':
    c.strokeStyle=ink+'99';seg(c,48,h-5,w-33,h-5);seg(c,w-38,h-5,w-14,7);
    c.beginPath();c.moveTo(w-21,11);c.quadraticCurveTo(w-38,5,w-46,15);c.quadraticCurveTo(w-37,18,w-29,13);c.stroke();break;
   case 'aerial':
    c.strokeStyle=ink+'75';c.beginPath();c.ellipse(w-37,h-10,36,11,-.24,Math.PI,Math.PI*1.83);c.stroke();
    if(ult){c.beginPath();c.arc(w-25,10,4.5,0,6.29);c.stroke();}break;
   case 'track':
    c.strokeStyle=ink+'6f';for(let i=0;i<(ult?5:3);i++)seg(c,57+i*7,h-4-i*2,w-36+i*2,h-4-i*2);
    for(let i=0;i<4;i++)seg(c,w-13-i*9,4,w-22-i*9,13);break;
   case 'breakaway':
    c.strokeStyle=ink+'84';for(let i=0;i<(ult?4:3);i++){
     c.beginPath();c.moveTo(w-50-i*6,h-5-i*2);c.lineTo(w-40-i*6,h-14-i*4);c.lineTo(w-20-i*5,h-23-i*3);c.stroke();
    }break;
   case 'relic':
    c.strokeStyle=ink+'70';seg(c,52,4,w-19,4);seg(c,52,h-4,w-22,h-4);
    for(const x of [14,w-19]){c.strokeRect(x-2,h/2-4,8,8);c.strokeRect(x,h/2-2,4,4);}break;
   case 'blade':
    c.strokeStyle=ink+'6b';seg(c,57,h-6,w-18,h-6);
    for(let i=0;i<(ult?4:2);i++)seg(c,w-23-i*7,8,w-30-i*7,17);break;
   case 'signal':
    c.strokeStyle=ink+'70';seg(c,55,h-6,w-17,h-6);
    for(let i=0;i<(ult?6:4);i++){c.fillStyle=i%2?ink+'35':ink+'9a';c.fillRect(w-17-i*5,7,2,i%2?6:3);}break;
   case 'arena':
    c.strokeStyle=ink+'64';seg(c,52,h-5,w-25,h-5);
    for(let i=0;i<(ult?5:3);i++)seg(c,w-14-i*8,4,w-23-i*8,22);break;
   case 'folio':
    c.strokeStyle=ink+'47';
    for(let i=0;i<3;i++){c.beginPath();c.moveTo(53,h-5-i*2);c.quadraticCurveTo(w*.52,h-8-i*2,w-13,h-5-i*2);c.stroke();}
    break;
   case 'field':
    c.strokeStyle=ink+'55';c.beginPath();c.moveTo(52,h-7);c.quadraticCurveTo(w*.56,h-3,w-16,h-9);c.stroke();
    for(let i=0;i<3;i++){c.beginPath();c.ellipse(w-20-i*8,h-12,4,1.5,-.55,0,6.29);c.stroke();}break;
   case 'glyph':
    c.strokeStyle=ink+'65';seg(c,54,4,w-29,4);seg(c,54,h-4,w-29,h-4);
    for(let i=0;i<(ult?3:2);i++){const x=w-17-i*8;c.beginPath();c.moveTo(x,7);c.lineTo(x+3,11);c.lineTo(x,15);c.lineTo(x-3,11);c.closePath();c.stroke();}break;
  }
 }
 function paint(c,hero,title,cue,layout){
  const d=profiles[hero];if(!d||!title)return null;
  const ult=cue.slot==='ult',reduced=cue.reducedMotion,t=sat(cue.progress),strength=ult?1:.7;
  const entry=ease(t*(ult?6.2:8.5)),leave=ease((t-(ult?.83:.77))/(ult?.17:.23));
  const fade=(reduced?Math.min(1,.76+t*3):.24+.76*entry)*(1-leave);
  const [dx,dy,sx,sy,rotation]=reduced?[0,0,1,1,0]:translateMotion(d.motion,entry);
  const [light,dark,text]=stops[d.frame],ink=d.ink;
  const sans='Bahnschrift, "Segoe UI","Microsoft YaHei",sans-serif',serif='"Songti SC",SimSun,Georgia,serif';
  const font=['folio','relic','blade','cloud','crested'].includes(d.frame)?serif:sans;
  const h=ult?49:44,x=16,y=layout.training?104:layout.players>2?128:68;
  c.save();
  try{
   // Fit the real localized title before drawing so Canvas never compresses the lettering.
   c.font='900 '+(ult?23:21)+'px '+font;
   let n=ult?23:21,natural=c.measureText(title).width;
   while(n>14&&natural>231){n--;c.font='900 '+n+'px '+font;natural=c.measureText(title).width;}
   const w=Math.max(188,Math.min(310,Math.ceil(natural)+78));
   const textFont=c.font;
   c.globalAlpha*=fade;
   c.translate(x+dx-(reduced?0:leave*8),y+dy);
   c.scale(sx,sy);if(rotation)c.rotate(rotation);
   if(!reduced&&(d.motion==='scan'||d.motion==='split'||d.motion==='unfurl')){
    const span=(.42+.58*entry)*w;
    c.beginPath();
    if(d.motion==='split')c.rect((w-span)*.5,-3,span,h+6);
    else if(d.motion==='unfurl')c.rect(0,-3,span,h+6);
    else c.rect(0,-3,w,Math.max(10,h*(.33+.67*entry))+6);
    c.clip();
   }
   // Saitama's private kit supplies a painted plate; preserve all existing title paths.
   if(hero==='saitama'&&d.paintPlate?.(c,w,h)){
    c.textAlign='center';c.textBaseline='middle';c.font=textFont;
    c.fillStyle=text;c.lineWidth=2.5;c.strokeStyle='#290b08';c.strokeText(title,w/2,h/2,w-46);c.fillText(title,w/2,h/2,w-46);
    return {x,y,w,h,frame:d.frame,motion:d.motion,path:d.path,fade,natural,max:w-46,entry,dx,dy};
   }
   const plate=frame(d.frame,w,h),g=c.createLinearGradient(0,0,w,h);
   g.addColorStop(0,light);g.addColorStop(.41,dark);g.addColorStop(1,light);
   c.shadowColor='#000a';c.shadowOffsetY=2;c.shadowBlur=ult?9:6;c.fillStyle=g;c.fill(plate);c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;
   c.strokeStyle=ink+(ult?'df':'a7');c.lineWidth=ult?1.6:1.1;c.stroke(plate);rail(c,d.frame,w,h,ink,ult);
   // A second, faint stamp follows the authored entrance then settles into the plaque.
   // It never leaves the plate, including in reduced-motion mode.
   c.save();c.clip(plate);c.globalAlpha*=ult?.22:.14;
   const drift=reduced?0:(1-entry)*(d.motion==='dash'?25:12);
   c.translate(w-51-drift,-5+(reduced?0:(1-entry)*6));c.scale(1.7,1.7);
   c.strokeStyle=ink;c.lineWidth=1.15;c.stroke(d.mark);c.restore();
   // Distinct insignia: manual vector artwork is a title ornament, not a combat hitbox.
   c.save();c.translate(d.frame==='arena'?14:12,ult?8:7);c.scale(ult?.99:.9,ult?.99:.9);
   c.lineJoin='round';c.lineCap='round';c.strokeStyle=ink+'44';c.lineWidth=4.1;c.stroke(d.mark);
   c.strokeStyle=ink;c.lineWidth=ult?1.6:1.45;c.stroke(d.mark);c.restore();
   if(!reduced&&t<.33){
    c.save();c.clip(plate);
    const f=sat(t/.28),alpha=(1-f)*strength,head=(d.motion==='split'?.5+f*.5:f)*w;
    c.globalAlpha*=alpha;
    const l=c.createLinearGradient(Math.max(-48,head-42),0,head+12,0);
    l.addColorStop(0,ink+'00');l.addColorStop(.69,ink+'22');l.addColorStop(1,ink+'80');c.fillStyle=l;
    if(d.motion==='scan')c.fillRect(0,h*f-3,w,3);
    else{c.beginPath();c.moveTo(head-30,0);c.lineTo(head+12,0);c.lineTo(head-12,h);c.lineTo(head-48,h);c.closePath();c.fill();}
    c.restore();
   }
   c.textAlign='left';c.textBaseline='middle';
   c.font='800 '+(ult?9:8)+'px '+sans;c.fillStyle=ink;c.fillText(layout.zh?d.zh:d.en,53,ult?12:10,157);
   c.font=textFont;c.fillStyle=text;c.lineWidth=2;c.strokeStyle='#0009';
   const max=w-67;c.strokeText(title,52,ult?31:28,max);c.fillText(title,52,ult?31:28,max);
   return {x,y,w,h,frame:d.frame,motion:d.motion,path:d.path,fade,natural,max,entry,dx,dy};
  }finally{c.restore();}
 }
 return {profiles,paint};
 })();

