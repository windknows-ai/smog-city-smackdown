'use strict';
const {spawnSync}=require('node:child_process');
const path=require('node:path'), fs=require('node:fs'), os=require('node:os');
const out=fs.mkdtempSync(path.join(os.tmpdir(),'smog-integrated-'));
const target=process.argv.find(x=>/^https?:/.test(x))||'http://127.0.0.1:53054/';
const net=process.argv.includes('--online');
const tests=[
 ['player-feedback-combat',['--fixed']],
 ['f-value',[]],
 ['pvp-healing',[]],
 ['pvp-ult-nameplate',[]],
 ['ultimate-visibility-audit',[path.join(out,'ultimate-readability.json'),'--visible']],
 ['davinci-pose-lifecycle',[]],
 ['qin-armor-material',[]],
 ['feedback-visual-bindings',[out]],
 ['roster-matchup-fixtures',[]],
 ['roster-picker-ui',[path.join(out,'picker')],net?{PICKER_ONLINE:'1'}:{}],
 ['einstein-redesign',[],net?{EI_NET:'1'}:{}],
 ['edison-sweat-combat',[]],
 ['edison-performance',net?['--online']:[]],
 ['tesla-redesign',[],net?{TS_NET:'1'}:{}],
 ['greta-51',net?['--online']:[]],
 ['mendeleev-redesign',[],net?{MD_NET:'1'}:{}],
 ['buffett-performance',net?['--online','--counterplay']:[]],
 ['darwin-redesign',[]],
 ['lubu-render-layers',[]],
 ['lubu-redesign',[]],
 ['roster-idle-pose-audit',[path.join(out,'idle-poses.json'),'--strict']],
 ['roster-interrupt-pose-audit',[path.join(out,'interrupt-poses.json')]],
 ['lincoln-redesign',net?['--online']:[]],
 ['bolt-multihit',['--expect-fixed']],
 ['jensen-ult-budget',[path.join(out,'jensen.json'),'--expect-35']]
];
if(net)tests.push(['room-reconnect-live',[]],['room-teams-live',[]],['room-ffa-live',[]],['roster-matchup-online',[]],['lubu-online',['--local']],['qin-redesign',[],{QIN_NET:'yes'}],['guanyu-gate-online',['--local']],['bolt-51',['--online']],['jensen-redesign',['--expect-35'],{JH_NET:'1'}]);
let failures=[];
for(const [name,args,vars] of tests){
 const r=spawnSync(process.execPath,[path.join(__dirname,name+'.js'),target,...args],{stdio:'inherit',env:{...process.env,...vars}});
 if(r.status!==0)failures.push(name);
 console.log(r.status===0?'PASS':'FAIL',name,target);
}
console.log(JSON.stringify({target,tests:tests.length,failures,scope:'focused combined candidate regression, not whole-project acceptance'}));
if(failures.length)process.exitCode=1;
