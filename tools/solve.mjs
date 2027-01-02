// Finds a run that clears a level in the real rules, and prints a map. Usage:
//   node tools/solve.mjs <level id or level.mjs> [--map] [--beam=400] [--costumes=012] [--from=cp] [--to=cp] [--hits] [--out=run.json] [--secs=300]
// --goto=x,y only walks to that tile, from lamp --from or from --start=x,y. --flags=hook,hatch gives her those first (connected city).
// --costumes limits what she may wear (0 Ninja, 1 Valkyrie, 2 Iron Maiden), to prove a route needs one. --hits allows being hit.
import {writeFileSync} from 'node:fs';
import {loadSim,findLevel,play} from './sim.mjs';
const arg=(k,d)=>{const a=process.argv.find(a=>a===`--${k}`||a.startsWith(`--${k}=`));return a?a.includes('=')?a.split('=')[1]:true:d};
const sim=loadSim(),lv=await findLevel(sim,process.argv[2]),{T}=sim;
if(lv.ops)sim.useLevel(lv);
const W=sim.W,H=sim.H;
if(arg('map')){const g=[...Array(H)].map((_,y)=>[...Array(W)].map((_,x)=>' #=^%|T~B'[sim.S.map[y*W+x]]));const put=(x,y,ch)=>{x=Math.floor(x);y=Math.floor(y);if(g[y]?.[x]!=null)g[y][x]=ch};
  lv.bridges?.forEach(([a,b,y])=>{for(let x=a;x<=b;x++)put(x,y,'~')});lv.beams?.forEach(([x,a,b])=>{for(let y=a;y<=b;y++)put(x,y,'!')});lv.gems.forEach(([x,y])=>put(x,y,'*'));
  lv.en.forEach(([k,x,y])=>put(x,k==='snatch'?y:y-.5,{mute:'m',bell:'c',horn:'t',brute:'R',snatch:'S',warden:'W',crawl:'C',puppet:'P',shade:'H'}[k]));lv.cp.forEach(([x,y],k)=>put(x,y-.5,k));lv.npc?.forEach(q=>put(q.at[0],q.at[1]-.5,'X'));put(lv.goal[0],lv.goal[1]-.5,'G');
  console.log('     '+[...Array(W)].map((_,x)=>x%10?' ':Math.floor(x/10)%10).join(''));g.forEach((r,y)=>console.log(String(y).padStart(3)+'  '+r.join('')))}
const allow=String(arg('costumes','012')).split('').map(Number),BEAM=+arg('beam',400),N=12,secs=+arg('secs',300),t0=Date.now();
const from=+arg('from',0),to=arg('to')!=null?+arg('to'):null;const begin=()=>{if(arg('flags'))sim.S.flag=Object.fromEntries(arg('flags').split(',').map(f=>[f,1]));if(from||arg('flags')){sim.S.cp=from;sim.respawn()}if(arg('start')){const [x,y]=arg('start').split(',').map(Number),p=sim.S.p;p.x=p.ox=x*T;p.y=p.oy=y*T}};begin();
/* walking distance to a target through anything that can be opened, ignoring gravity but avoiding spikes */
const SOL=t=>t===1||t===6||t===8;
function field(tx,ty){const d=new Float32Array(W*H).fill(1e6),q=[];const push=(x,y,v)=>{if(x<0||y<0||x>=W||y>=H)return;const i=y*W+x;if(SOL(sim.S.map[i])||sim.S.map[i]===3||v>=d[i])return;d[i]=v;q.push([x,y])};
  push(Math.floor(tx),Math.floor(ty)-1,0);for(let h=0;h<q.length;h++){const [x,y]=q[h],v=d[y*W+x];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])push(x+a,y+b,v+1)}return d}
const key=s=>{const p=s.p;return [Math.round(p.x/9),Math.round(p.y/11),Math.round(p.vx/90),Math.round(p.vy/140),p.c,p.guard?1:0,p.atk?1:0,p.rip>0?1:0,s.rooms.join(''),p.zip?p.zip.k+1:0,p.hkT>0?p.hk:-1,s.br.map(v=>v<0?0:1+Math.floor(v*3)).join(),s.en.reduce((n,e)=>n+(e.dead>0?0:e.hp),0),s.shut].join()};
const ACTS=[];for(const x of [1,-1,0])for(const j of [0,1,2])ACTS.push([x,j,-1,0]);
for(const x of [1,-1,0])for(const j of [0,2])for(const a of [1,2])ACTS.push([x,j,-1,a]); // 1 press action, 2 keep holding it
for(const w of allow)for(const x of [1,-1])for(const j of [0,2])for(const a of [0,1])ACTS.push([x,j,w,a]);
const runOf=n=>{const r=[];for(;n.par;n=n.par)r.push(n.in);return r.reverse()};
function stage(start,target,done){const d=field(...target);const cost=s=>{const p=s.p,x=Math.floor(p.x/T),y=Math.min(H-1,Math.max(0,Math.floor((p.y-6)/T)));let v=d[y*W+x];if(v>=1e6)v=d[Math.max(0,y-1)*W+x];if(v>=1e6)v=500;
    const k=s.rooms.indexOf(1);if(k>=0)v=v*.1+60+s.en.reduce((n,e)=>n+(e.room===k&&e.dead<=0?e.hp*8+Math.hypot(e.x-p.x,e.y-p.y)/T*.5:0),0);
    if(s.shut&&sim.LV.boss)for(const e of s.en)if(e.k==='brute'&&e.dead<=0)v+=e.hp*6-(e.stun>0?4:0);
    v+=200*s.rooms.filter(r=>r===0).length; // going into a closed room is progress, even though its score starts higher
    return v-(p.rip>0?1.5:0)+(p.ground?0:.3)+(s.hurt||0)*3};
  let B=[start],best=1e9,stuck=0;
  for(let depth=0;depth<1500;depth++){if((Date.now()-t0)/1000>secs)return {fail:'out of time',at:B[0]};
    const seen=new Map();for(const n of B)for(const [x,j,w,a] of ACTS){const p0=n.s.p;if(a===1&&(w>=0?w:p0.c)===0&&p0.starCd>.1)continue;if(w===p0.c)continue;if(p0.c===3&&w<0)continue;if(a===2&&!n.held)continue;if(j===2&&!p0.jumping)continue;
      sim.S=sim.cloneS(n.s);const sh=+(j>0),ah=+(a>0),inp=[x,0,sh,ah,+(j===1),+(a===1),w,N];play(sim,[inp]);const s=sim.S;if(s.dead>0||s.deaths>n.s.deaths)continue;if(!HITS&&s.p.hp<n.s.p.hp)continue;
      const m={s,par:n,in:inp,held:!!ah};if(done(s))return {ok:m};m.c=cost(s)+depth*0;const k=key(s),o=seen.get(k);if(!o||m.c<o.c)seen.set(k,m)}
    const all=[...seen.values()].sort((a,b)=>a.c-b.c);if(!all.length)return {fail:'every path dies or is hit',at:B[0]};
    // keep the best, plus a spread so detours survive
    const keep=all.slice(0,BEAM),per={};for(const m of all.slice(BEAM)){const q=Math.floor(m.s.p.x/40)+'/'+Math.floor(m.s.p.y/40);if((per[q]=(per[q]||0)+1)<=3)keep.push(m);if(keep.length>BEAM*2)break}
    B=keep;if(B[0].c<best-.5){best=B[0].c;stuck=0}else if(++stuck>140)return {fail:'no progress',at:B[0]}}
  return {fail:'too long',at:B[0]}}
const HITS=!!arg('hits');
let node={s:sim.cloneS(sim.S),par:null},ok=true;const last=to??sim.CP.length;
if(arg('goto')){const g=arg('goto').split(',').map(Number),r=stage(node,g,s=>s.p.ground&&Math.abs(s.p.x/T-g[0])<1.5&&Math.abs(s.p.y/T-g[1])<1),p=(r.ok||r.at)?.s.p;console.log(r.ok?`reached in ${(r.ok.s.t-node.s.t).toFixed(1)} s, hp ${p.hp}`:`FAIL ${r.fail}; closest ${p?(p.x/T).toFixed(1)+', '+(p.y/T).toFixed(1):'?'}`,`(${((Date.now()-t0)/1000).toFixed(0)} s of search)`);process.exit(r.ok?0:1)}
for(let k=from+1;k<=last;k++){const end=k===sim.CP.length,tg=end?[sim.GOAL.x/T,sim.GOAL.y/T]:sim.CP[k];const r=stage(node,tg,s=>end?s.win:s.cp>=k);
  if(r.fail){const p=r.at?.s.p;console.log(`FAIL before ${end?'goal':'checkpoint '+k}: ${r.fail}; closest at tile ${p?(p.x/T).toFixed(1)+', '+(p.y/T).toFixed(1):'?'}, costume ${p?.c}, enemies left near: ${r.at?.s.en.filter(e=>e.dead<=0&&Math.abs(e.x-p.x)<300).map(e=>e.k+'@'+(e.x/T).toFixed(1)+' hp'+e.hp).join(' ')}`);ok=false;break}
  node=r.ok;const worn=new Set();for(let n=node;n.par;n=n.par)worn.add(n.s.p.c);console.log(`${end?'goal':'checkpoint '+k} reached at ${node.s.t.toFixed(1)} s, gems so far ${node.s.notes.reduce((a,b)=>a+b,0)}/${lv.gems.length}, costumes worn ${[...worn].filter(c=>c<3).sort()}`)}
if(ok){const run=runOf(node);if(arg('out'))writeFileSync(arg('out'),JSON.stringify({id:lv.id,from,run}));
  sim.useLevel(lv);begin();play(sim,run);console.log('replay:',sim.S.win?'cleared':'cp '+sim.S.cp,'hp',sim.S.p.hp,'falls',sim.S.deaths,`(${((Date.now()-t0)/1000).toFixed(0)} s of search)`)}
process.exit(ok?0:1);
