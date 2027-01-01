// Earth tileset. A ground tile is built in layers: soil, then open sides, then the grass cap, then tufts above it.
import {Px,save} from './kit.mjs';
const t=fn=>{const p=new Px(20,20);fn(p);return {dur:100,layers:{tile:p}}};
const NEAR={base:'earth',lit:'earthLight',dim:'earthDark'},DEEP={base:'earthDeep',lit:'earthDark',dim:'earthDeeper'};
// clods: short curved marks, lit from the upper left. stones: [x,y,w,h]
const clod=(p,x,y,w,c)=>{p.rect(x+1,y,w-1,1,c.lit);p.set(x,y+1,c.lit);p.rect(x+1,y+2,w,1,c.dim);p.set(x+w,y+1,c.dim)};
const stone=(p,x,y,w,h,deep)=>{const a=deep?'stoneDark':'stone',b=deep?'earthDeeper':'stoneDark';
  p.rect(x,y+1,w,h-2,a);p.rect(x+1,y,w-2,h,a);p.rect(x+1,y+h-1,w-2,1,b);p.set(x+w-1,y+h-2,b);if(!deep){p.rect(x+1,y,Math.max(1,w-4),1,'stoneLight');p.set(x,y+1,'stoneLight')}
  p.rect(x+1,y+h,w-2,1,deep?'earthDeeper':'earthDark')};
const MARKS=[ // most tiles are quiet, so the ground does not look like a grid
  {c:[[4,5,4]],s:[]},{c:[[13,12,3]],s:[]},{c:[[2,14,3],[11,2,2]],s:[]},{c:[[8,9,5]],s:[]},{c:[[14,5,2]],s:[[4,10,7,5]]},{c:[[5,2,3]],s:[[13,13,4,4]]}];
const soil=(v,deep)=>t(p=>{const c=deep?DEEP:NEAR;p.rect(0,0,20,20,c.base);MARKS[v].c.forEach(([x,y,w])=>clod(p,x,y,w,c));MARKS[v].s.forEach(a=>stone(p,...a,deep))});
// grass hangs over the soil in uneven tongues; the first and last columns match so caps join up
const HANG=[[5,5,6,7,7,6,5,5,6,8,8,7,5,5,5,6,7,6,5,5],[5,6,7,6,5,5,5,6,7,8,7,6,5,6,6,5,5,6,6,5],[5,5,5,6,8,9,8,6,5,5,6,6,5,5,6,7,7,6,5,5],[5,6,6,5,5,6,7,7,6,5,5,5,6,8,7,6,5,5,6,5]];
const cap=v=>t(p=>{HANG[v].forEach((h,x)=>{h+=2;p.rect(x,0,1,h,'grass');p.set(x,0,'ink');p.set(x,1,'grassLight');p.set(x,h-1,'grassDark');p.set(x,h,'earthDark');if(h>8){p.set(x,h-2,'grassDark');p.set(x,h-3,'grassDark')}});
  for(const x of [[2,8,13],[4,10,16],[1,9,15],[6,12,17]][v]){p.set(x,2,'grassLight');p.set(x+1,2,'grassLight');p.set(x+1,3,'grassLight')}});
const TUFT=[[[5,3],[7,5],[9,4],[10,2]],[[3,2],[4,4],[6,3]],[[12,3],[13,5],[15,4],[17,2]],[[8,3],[9,4],[11,2]]];
const tuft=(v,flower)=>t(p=>{for(const [x,h] of TUFT[v]){p.rect(x-1,20-h,3,h,'ink');p.set(x,19-h,'ink')}for(const [x,h] of TUFT[v]){p.rect(x,20-h,1,h,'grass');p.set(x,20-h,'grassLight')}
  if(flower){const [x,h]=TUFT[v][1],y=15-h;p.rect(x-1,y-1,3,5,'ink');p.rect(x-2,y,5,3,'ink');p.rect(x,y+3,1,3,'grassDark');p.rect(x-1,y+1,3,1,'cream');p.rect(x,y,1,3,'cream');p.set(x,y+1,'gold')}});
const RAG=[5,5,6,4,3,2,2,4,6,7,7,5,3,3,4,6,6,4,4,5];
const SIDE=[[2,2,3,3,2,2,2,3,4,4,3,2,2,2,3,3,3,2,2,2],[2,3,3,2,2,2,3,3,2,2,2,2,3,4,3,2,2,3,3,2]];
const wood=(l,r)=>t(p=>{p.rect(0,0,20,9,'ink');p.rect(0,1,20,7,'wood');p.rect(0,1,20,1,'woodLight');p.rect(0,2,20,1,'woodLight');p.rect(0,7,20,1,'earthDark');
  for(const [x,y,w] of [[3,4,6],[12,5,5],[8,6,3]])p.rect(x,y,w,1,'earthDark');
  if(!l&&!r){p.rect(0,1,1,7,'ink');p.set(1,2,'wood')}
  for(const [on,x,d] of [[l,0,1],[r,19,-1]])if(on){p.rect(x,1,1,7,'ink');p.rect(Math.min(x+d,x+2*d),1,2,7,'woodLight');p.set(x+2*d,4,'earthDark');p.set(x+2*d,5,'earthDark');p.set(x,0,null);p.set(x,8,null)}});
save('tiles',['tile'],{
  soil:[0,1,2,3,4,5].map(v=>soil(v,false)),
  deep:[0,1,2,3,4,5].map(v=>soil(v,true)),
  // crumbly join between the two soils, drawn on a deep tile. join: lighter soil above, right, below, left. nub: only at a corner
  join:[0,1,2,3].map(d=>t(p=>{RAG.forEach((n,k)=>{for(let q=0;q<=n;q++){const c=q<n?'earth':'earthDark';const [x,y]=[[k,q],[19-q,k],[k,19-q],[q,k]][d];p.set(x,y,c)}})})),
  nub:[0,1,2,3].map(d=>t(p=>{for(let y=0;y<6;y++)for(let x=0;x<6;x++){const r=x+y;if(r>6)continue;const c=r<5?'earth':'earthDark';p.set(d===1||d===2?19-x:x,d>1?19-y:y,c)}})),
  left:[0,1].map(v=>t(p=>SIDE[v].forEach((w,y)=>{p.set(0,y,'ink');p.rect(1,y,w-1,1,'earthLight');p.set(w,y,'earthDark')}))),
  right:[0,1].map(v=>t(p=>SIDE[v].forEach((w,y)=>{p.set(19,y,'ink');p.rect(20-w,y,w-1,1,'earthDeep')}))),
  bottom:[0,1].map(v=>t(p=>SIDE[v].forEach((w,x)=>{p.set(x,19,'ink');p.rect(x,20-w,1,w-1,'earthDeeper')}))),
  grass:[0,1,2,3].map(cap),
  // rounded grass ends where the ground stops
  endL:[t(p=>{p.rect(0,0,1,9,'ink');p.rect(1,1,3,9,'grass');p.rect(1,1,1,7,'grassLight');p.rect(1,9,3,1,'grassDark');p.rect(1,10,3,1,'earthDark');p.rect(0,9,1,2,'ink')})],
  endR:[t(p=>{p.rect(19,0,1,9,'ink');p.rect(16,1,3,9,'grass');p.rect(18,2,1,8,'grassDark');p.rect(16,9,3,1,'grassDark');p.rect(16,10,3,1,'earthDark');p.rect(19,9,1,2,'ink')})],
  tuft:[tuft(0),tuft(1),tuft(2),tuft(3,true)],
  // wooden ledge you can drop through: middle, left end, right end, single
  ledge:[wood(0,0),wood(1,0),wood(0,1),wood(1,1)],
  spikes:[t(p=>{for(const k of [0,10])for(let r=0;r<17;r++){const w=Math.floor(r*.3);p.row(3+r,k+4-w,k+5+w,'crimson');p.set(k+4-w,3+r,r>2?'crimsonPale':'white');p.set(k+5+w,3+r,'crimsonDark')}p.rect(0,19,20,1,'ink')})],
  crystal:[t(p=>{p.rect(0,0,20,20,'crystal');for(let y=1;y<19;y++)for(let x=1;x<19;x++)if(x+y<19)p.set(x,y,'crystalLight');for(let k=0;k<7;k++)p.rect(3,3+k,7-k,1,'white');for(let k=0;k<5;k++)p.set(16-k,12+k,'crystalLight');p.rect(0,19,20,1,'steelDark');p.rect(19,0,1,20,'steelDark')})],
  gate:[t(p=>{p.rect(2,0,16,20,'ink');p.rect(4,0,1,20,'plum2');p.rect(6,4,8,12,'gold');p.rect(6,14,8,2,'goldDark');p.rect(12,4,2,12,'goldDark');p.rect(7,5,2,3,'cream')})]});
