/* Architecture contract shared by render masks and collision. No image or game mode dependencies. */
(function(root,factory){
  const value=factory();
  if(typeof module==='object'&&module.exports)module.exports=value;
  else root.HqArchitecture=value;
})(typeof globalThis==='object'?globalThis:window,function(){
  'use strict';
  const make=(x,y,w,h)=>({x,y,w,h});
  const zones=[
    {id:'command',material:'limestone',rects:[make(510,295,465,373),make(565,242,367,83),make(465,380,550,201),make(550,615,386,87)]},
    {id:'purification',material:'brass-runway',rects:[make(553,62,376,172),make(624,205,232,109)]},
    {id:'laboratory',material:'porcelain',rects:[make(183,147,339,258),make(111,210,333,199),make(440,295,118,108)]},
    {id:'archives',material:'walnut',rects:[make(96,430,383,204),make(442,445,102,138)]},
    {id:'gallery',material:'walnut',rects:[make(110,633,391,105),make(450,576,101,138)]},
    {id:'lounge',material:'felt',rects:[make(119,707,299,57),make(364,659,190,91)]},
    {id:'arena',material:'gridded-steel',rects:[make(1038,143,337,245),make(1351,187,66,191),make(917,300,153,88)]},
    {id:'training',material:'rubber',rects:[make(1045,407,355,287),make(960,475,147,143),make(1136,670,202,48)]},
    {id:'reception',material:'limestone',rects:[make(553,660,385,90),make(585,724,310,91)]}
  ];
  const stations={
    solo:{x:740,y:150,r:47},pvp:{x:1260,y:245,r:49},
    training:{x:1220,y:541,r:38},vault:{x:340,y:245,r:43},
    archive:{x:227,y:507,r:38},heroes:{x:394,y:482,r:34},
    relics:{x:280,y:677,r:37},settings:{x:743,y:755,r:43}
  };
  const walls=[make(111,410,352,17),make(1075,392,316,12),make(536,150,14,129)];
  const command={x:744,y:445,r:91};
  const research=[
    {x:223,y:223,r:25,a:'bench',w:99,solid:true},
    {x:449,y:249,r:25,a:'filtration',w:76,solid:true,shared:true},
    {x:460,y:206,r:0,a:'pipes',w:57,shared:true},
    {x:218,y:158,r:0,a:'wall-sconce',w:29},
    {x:478,y:158,r:0,a:'wall-sconce',w:29},
    {x:295,y:288,r:12,npc:true,solid:true},
    {x:468,y:294,r:0,a:'vent-panel',w:35}
  ];
  const arenaFixtures=[
    {x:1102,y:230,r:27,a:'relay-console',w:88,solid:true},
    {x:1357,y:358,r:21,a:'bench',w:77,solid:true},
    {x:1063,y:151,r:0,a:'wall-sconce',w:28},
    {x:1345,y:150,r:0,a:'wall-sconce',w:29},
    {x:1338,y:565,r:25,a:'archive-terminal',w:82,solid:true},
    {x:1296,y:671,r:26,a:'bench',w:91,solid:true},
    {x:1353,y:446,r:0,a:'vent-panel',w:38},
    {x:1127,y:418,r:0,a:'wall-sconce',w:25}
  ];
  const civicFixtures=[
    {x:772,y:722,r:0,npc:true,clerk:true},
    {x:591,y:767,r:0,a:'wall-sconce',w:26},
    {x:886,y:767,r:0,a:'wall-sconce',w:26},
    {x:172,y:744,r:25,a:'bench',w:95,solid:true},
    {x:159,y:452,r:0,a:'wall-sconce',w:26},
    {x:442,y:452,r:0,a:'wall-sconce',w:26},
    {x:428,y:684,r:21,a:'holo-map',w:88,dynamic:true,solid:true}
  ];
  const scenery=[
    command,{x:180,y:320,r:30},{x:202,y:727,r:28},
    {x:1126,y:584,r:27},{x:1325,y:568,r:28},{x:1360,y:250,r:19},
    {x:320,y:571,r:26},{x:649,y:763,r:19},{x:849,y:764,r:19}
  ];
  const floor={w:1480,h:860,floorRects:zones.flatMap(z=>z.rects)};
  return Object.freeze({floor,zones,stations,walls,command,research,arenaFixtures,civicFixtures,obstacles:[...Object.values(stations),...scenery,...research.filter(o=>o.solid),...arenaFixtures.filter(o=>o.solid),...civicFixtures.filter(o=>o.solid)],spawn:{x:740,y:652}});
});
