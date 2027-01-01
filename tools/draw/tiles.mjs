// First-pass piano tileset. left/right/bottom and blackKey are overlays drawn on top of other tiles.
import {Px,save} from './kit.mjs';
const t=fn=>{const p=new Px(20,20);fn(p);return {dur:100,layers:{tile:p}}},NOTE=['...##','...#.','...#.','...#.','.###.','####.','.##..'];
const key=(down,top,shade,lip)=>t(p=>{p.rect(0,0,20,12,'ink');p.rect(1,down,18,11-down,top);p.rect(1,9,18,2,shade);p.rect(17,down,2,9-down,shade);if(!down)p.rect(1,0,18,1,lip);else p.rect(1,down,18,1,shade);p.set(1,10,'ink');p.set(18,10,'ink')});
save('tiles',['tile'],{
  fill:[0,1,2].map(v=>t(p=>{p.rect(0,0,20,20,'plum');
    if(v===1)p.art(7,7,NOTE,{'#':'plum2'});
    if(v===2){for(const y of [6,10,14])p.rect(3,y,14,1,'plum2')}
    if(v===0){p.rect(4,5,2,1,'plum2');p.rect(13,13,2,1,'plum2')}})),
  left:[t(p=>{p.rect(0,0,1,20,'ink');p.rect(1,0,2,20,'mauve')})],
  right:[t(p=>{p.rect(17,0,3,20,'ink')})],
  bottom:[t(p=>{p.rect(0,17,20,3,'ink');for(let x=1;x<20;x+=4)p.rect(x,16,2,1,'ink')})],
  key:[key(0,'cream','creamShade','white')],
  keyDown:[key(3,'tealPale','teal'),key(3,'crimsonPale','crimson'),key(3,'steelPale','steel')],
  blackKey:[t(p=>{p.rect(5,0,10,7,'ink');p.rect(6,0,7,5,'plum');p.rect(6,0,2,4,'mauve')})],
  // thin platform: up, left half pressed, right half pressed, both
  thin:[[0,0],[2,0],[0,2],[2,2]].map(d=>t(p=>d.forEach((dy,k)=>{const x=k*10;p.rect(x,dy,10,9,'ink');p.rect(x+1,dy+1,8,6,'cream');p.rect(x+1,dy+5,8,2,'creamShade');p.rect(x+1,dy+1,8,1,'white')}))),
  spikes:[t(p=>{for(const k of [0,10])for(let r=0;r<17;r++){const w=Math.floor(r*.3);p.row(3+r,k+4-w,k+5+w,'crimson');p.set(k+4-w,3+r,r>2?'crimsonPale':'white');p.set(k+5+w,3+r,'crimsonDark')}p.rect(0,19,20,1,'ink')})],
  crystal:[t(p=>{p.rect(0,0,20,20,'crystal');for(let y=1;y<19;y++)for(let x=1;x<19;x++)if(x+y<19)p.set(x,y,'crystalLight');for(let k=0;k<7;k++)p.rect(3,3+k,7-k,1,'white');for(let k=0;k<5;k++)p.set(16-k,12+k,'crystalLight');p.rect(0,19,20,1,'steelDark');p.rect(19,0,1,20,'steelDark')})],
  gate:[t(p=>{p.rect(2,0,16,20,'ink');p.rect(4,0,1,20,'plum2');p.rect(6,4,8,12,'gold');p.rect(6,14,8,2,'goldDark');p.rect(12,4,2,12,'goldDark');p.rect(7,5,2,3,'cream')})]});
