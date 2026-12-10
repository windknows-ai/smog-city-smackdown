'use strict';
// CDN experiment for generated builds; not used by checked-in runtime.
const SmogFXAssets = (() => {
 const proto=HTMLImageElement.prototype;
 const src=Object.getOwnPropertyDescriptor(proto,'src');
 const keys=new Map(), groups=new Map(); let synthetic=false;
 const aliases={bruce:'brucelee',naiwa:'naiwa',ts:'tesla',lei:'leijun',leijun:'leijun',jh:'jensen',wu:'wukong',nw:'newton',es:'einstein',dw:'darwin',md:'mendeleev',jb:'jobs',cr:'curie',lv:'lubu',hh:'hawking',mend:'mendeleev',gv:'guanyu',op:'oppenheimer',mb:'mbappe',oppe:'oppenheimer',wri:'wright',judo:'brucelee',ranged:'common'};
 const fallback={imperial:['qin','lubu','guanyu','yuanzhang'],science:['hawking','oppenheimer','curie'],myth:['wukong','gojo','odin','zeus','naruto'],sport:['mbappe','bolt','ronaldo'],newton:['newton'], 'f-local':['ranger','musk','mrbeast','greta','carney','leijun','ronaldo','jackma','ponyma','trump','biden','newton','einstein','darwin','davinci','picasso','curie','tesla','mozart','shakespeare','brucelee','confucius','mendeleev','edison','bolt','lincoln','earhart','vangogh','turing','jobs','gates','jensen','churchill','yuan','washington','buffett','naiwa','qin','yuanzhang','altman','oppenheimer','hawking','wright','naruto','gojo','lubu','guanyu','odin','mbappe','wukong','zeus']};
 const roleNames=new Set(fallback['f-local']);
 const special={su7:'leijun',starship:'musk',robovac:'leijun','glass-screen-wide':'jobs','periodic-table-wide':'mendeleev','market-chart-wide':'buffett','economic-moat-wide':'buffett','express-rail-wide':'biden','express-rail-wake':'biden','bamboo-slips-wide':'confucius','banquet-fx-wide':'yuanzhang','radium-fx-wide':'curie','adaptation-ward':'darwin','noble-gas-trail':'mendeleev','jupiter-score-wide':'mozart'};
 function names(group,url){
   const k=url.split('/').at(-1).split('.')[0], prefix=k.split('-')[0];
   // These files are used by common casts or another character; keep them eager.
   if(['mbappe-ball','wu-staff','wu-double-rush','wu-hair-tuft','wu-hair-split','wu-hair-nimbus','wu-hair-petals','qin-seal','qin-banner'].includes(k))return [];
   if(prefix==='debut')return [k.slice(6)];
   if(k==='forest-fx-wide')return ['greta','ranger'];
   if(special[k])return [special[k]];
   if(aliases[prefix]&&aliases[prefix]!=='common')return [aliases[prefix]];
   if(roleNames.has(prefix))return [prefix];
   if(group==='shared-engine'||group==='f-local')return [];
   return fallback[group]||[aliases[group]||group];
 }
 class QueuedImage extends Image {
  constructor(group,...args){super(...args);this.fxLoadGroup=group;}
  set src(value){
   const u=new URL(value,document.baseURI);
   if(!u.pathname.includes('/fx/')){src.set.call(this,value);return;}
   const owners=names(this.fxLoadGroup,u.pathname);if(!owners.length){src.set.call(this,value);return;}
   this.fxNext=u.href;this.fxStarted=false;
   keys.set(this.fxNext,this);
   for(const group of owners){let members=groups.get(group);if(!members){members=new Set();groups.set(group,members);}members.add(this);}
  }
  get src(){return this.fxNext||src.get.call(this);}
  fxKick(priority){if(synthetic)return;if(priority==='high')this.fetchPriority='high';if(this.fxNext&&!this.fxStarted){this.fxStarted=true;src.set.call(this,this.fxNext);}}
  get complete(){this.fxKick();return super.complete;}
  get width(){this.fxKick();return super.width;}
  set width(n){super.width=n;}
  get height(){this.fxKick();return super.height;}
  set height(n){super.height=n;}
  get naturalWidth(){this.fxKick();return super.naturalWidth;}
  get naturalHeight(){this.fxKick();return super.naturalHeight;}
  decode(){this.fxKick();return super.decode();}
 }
 function warm(role){if(synthetic)return;for(const im of groups.get(role)||[])im.fxKick('high');}
 return {Image:QueuedImage,warm,groups,keys,get synthetic(){return synthetic;},set synthetic(v){synthetic=!!v;}};
})();
