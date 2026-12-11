/* Original seeded top-down room geometry. No combat or renderer dependencies. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.DungeonMap=api;
})(typeof globalThis==='object'?globalThis:window,function(){
  'use strict';
  const tile=48, span=144, thick=32;
  const template=[
    ['shop','shop',0,0,'market'],['elite','elite',1,0,'reactor'],['fight-c','fight',2,0,'laboratory'],
    ['fight-a','fight',0,1,'maintenance'],['fight-b','fight',1,1,'filtration'],['boss','boss',2,1,'reactor'],
    ['start','start',0,2,'transit'],['chest','chest',1,2,'depot'],['exit','exit',2,2,'transit']
  ];
  const mandatory=[
    ['start','fight-a'],['start','chest'],['fight-a','shop'],['shop','elite'],['fight-a','fight-b'],
    ['fight-b','chest'],['fight-b','elite'],['elite','fight-c'],['fight-b','boss'],['boss','exit']
  ];
  const optional=[['fight-c','boss']];
  const fixtures={
    start:[['console',-148,-127,24],['column',140,134,24]],
    'fight-a':[['crate',-128,-115,25],['crate',-178,-116,25],['tank',152,119,36]],
    'fight-b':[['column',-138,-92,31],['column',126,114,31],['crate',168,-128,25],['tank',-160,145,35]],
    'fight-c':[['tank',-160,-116,36],['console',145,-116,30],['crate',139,122,25]],
    shop:[['counter',0,-112,48],['console',-146,114,26]],
    chest:[['chest',116,-117,38],['crate',-168,-103,24]],
    elite:[['column',-130,-105,30],['tank',144,-132,36],['column',125,118,31],['crate',-165,120,24]],
    boss:[['column',-201,-143,31],['column',201,-143,31],['column',-201,143,31],['column',201,143,31]],
    exit:[['portal',0,124,39],['console',-143,-102,23]]
  };
  const contains=(q,x,y)=>x>=q.x&&y>=q.y&&x<=q.x+q.w&&y<=q.y+q.h;
  const midpoint=r=>[r.x+r.w/2,r.y+r.h/2];
  const rect=(x,y,w,h)=>({x,y,w,h});
  function rng(seed){
    let u=seed>>>0;
    return ()=>{u=(u+0x6d2b79f5)>>>0;let t=u;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return (t^t>>>14)>>>0;};
  }
  function num(seed){
    if(typeof seed==='number'&&Number.isFinite(seed))return seed>>>0;
    let n=2166136261;for(const c of String(seed??0))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;
  }
  function make(seed){
    seed=num(seed);
    const next=rng(seed), pick=n=>next()%n, w=3264,h=2640;
    const mirror=!!pick(2), invert=!!pick(2);
    const cols=[600,1632,2664].map(x=>x+(pick(3)-1)*48);
    const rows=[456,1320,2184].map(y=>y+(pick(3)-1)*48);
    const rooms=template.map(([id,type,i,j,theme])=>{
      const cx=cols[mirror?2-i:i],cy=rows[invert?2-j:j];
      const xSize=type==='boss'?864:type==='start'?600:(648+pick(5)*48);
      const ySize=type==='boss'?648:type==='start'?480:(480+pick(4)*48);
      const props=fixtures[id].map(([kind,dx,dy,r])=>({kind,x:cx+dx*(mirror?-1:1),y:cy+dy*(invert?-1:1),r}));
      return {id,type,x:cx-xSize/2,y:cy-ySize/2,w:xSize,h:ySize,theme,props};
    });
    return assemble(seed,w,h,rooms,mandatory.concat(pick(2)?optional:[]));
  }
  function assemble(seed,w,h,rooms,links){
    const by=Object.fromEntries(rooms.map(r=>[r.id,r]));
    const corridors=links.map(([a,b])=>join(by[a],by[b]));
    const map={seed,tile,w,h,rooms,corridors};
    Object.defineProperty(map,'floorRects',{value:rooms.concat(corridors.flatMap(c=>c.rects))});
    return map;
  }
  function join(a,b){
    const [ax,ay]=midpoint(a),[bx,by]=midpoint(b);
    const id=a.id+'--'+b.id;
    if(ay===by){
      const [l,r]=ax<bx?[a,b]:[b,a];
      const from=l.x+l.w,to=r.x,y=ay-span/2;
      return {id,a:a.id,b:b.id,rects:[rect(from-2,y,to-from+4,span)],doors:[
        {...rect(from-thick,y,thick,span),room:l.id,axis:'x',side:'east'},
        {...rect(to,y,thick,span),room:r.id,axis:'x',side:'west'}
      ]};
    }
    if(ax!==bx)throw Error('Rooms must be on one corridor axis');
    const [t,d]=ay<by?[a,b]:[b,a];
    const from=t.y+t.h,to=d.y,x=ax-span/2;
    return {id,a:a.id,b:b.id,rects:[rect(x,from-2,span,to-from+4)],doors:[
      {...rect(x,from-thick,span,thick),room:t.id,axis:'y',side:'south'},
      {...rect(x,to,span,thick),room:d.id,axis:'y',side:'north'}
    ]};
  }
  function roomAt(map,x,y){return map.rooms.find(q=>contains(q,x,y))||null;}
  function corridorAt(map,x,y){return map.corridors.find(q=>q.rects.some(r=>contains(r,x,y)))||null;}
  function isFloor(map,x,y){
    if(x<0||y<0||x>map.w||y>map.h)return false;
    return map.floorRects?map.floorRects.some(q=>contains(q,x,y)):!!(roomAt(map,x,y)||corridorAt(map,x,y));
  }
  function canStand(map,x,y,r=0,closed=[],props=[]){
    if(!isFloor(map,x,y))return false;
    for(const d of closed){
      const cx=Math.max(d.x,Math.min(d.x+d.w,x)),cy=Math.max(d.y,Math.min(d.y+d.h,y));
      if((cx-x)**2+(cy-y)**2<=r*r)return false;
    }
    for(const p of props){
      // Props with an elliptical footprint (rx/ry, centred at fy) match their sprite base; others keep the old circle.
      if(p.rx){const u=(x-p.x)/(p.rx+r),v=(y-(p.fy??p.y))/(p.ry+r);if(u*u+v*v<1)return false;}
      else if((p.x-x)**2+(p.y-y)**2<(p.r+r)**2)return false;
    }
    if(!r)return true;
    const diag=r*.70710678118;
    return isFloor(map,x-r,y)&&isFloor(map,x+r,y)&&isFloor(map,x,y-r)&&isFloor(map,x,y+r)&&
      isFloor(map,x-diag,y-diag)&&isFloor(map,x+diag,y+diag)&&isFloor(map,x-diag,y+diag)&&isFloor(map,x+diag,y-diag);
  }
  return Object.freeze({make,assemble,roomAt,corridorAt,isFloor,canStand});
});
