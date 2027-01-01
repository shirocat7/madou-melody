// First-pass Mute: a soft dark blob with its mouth crossed out.
import {Px,outline,save} from './kit.mjs';
const W=40,H=36,OX=20,OY=32,L=['outline','ears','body','face'];
function frame(dur,i,hurt){const P=Object.fromEntries(L.map(n=>[n,new Px(W,H,OX,OY)])),q=hurt?-3:Math.round(Math.sin(i/6*2*Math.PI)*1.6),top=-20-q,hw=12-q*.6;
  const edge=y=>{const t=(y-top)/(-top);return hw*Math.min(1,Math.sqrt(Math.max(0,1-(1-Math.min(1,t*1.5))**2)))+(t>.85?1:0)};
  for(let y=top;y<0;y++){const w=edge(y+.6);P.body.row(y,-w,w,'plum2');P.body.row(y,-w,-w+2,'plum');if(y>-5)P.body.row(y,-w,w,'plum')}
  for(let x=-9;x<7;x++){const y=top+2+Math.round((x+2)**2/22);if(x>-7&&x<2)P.body.set(x,y,'mauve')}
  for(let k=0;k<3;k++){const x=-9+k*7+(hurt?0:[0,1,2,2,1,0][i]);P.body.rect(x,-1,3,1,null)}   // little feet
  const e=hurt?2:0;for(const [x,d] of [[-8,-1],[7,1]])for(let r=0;r<9;r++){const w=Math.ceil(r*.45),c=x+d*(8-r)*.3*(1+e);P.ears.row(top-5+r+e,c-w,c+w,'violet');if(r>3)P.ears.row(top-5+r+e,c-w+2,c+w-2,'crimsonPale')}
  const F=P.face,y=top+8;
  if(hurt)for(const x of [1,8])for(const [a,b] of [[0,0],[2,0],[1,1],[0,2],[2,2]])F.set(x+a,y+b,'cream');
  else for(const x of [1,8]){F.rect(x,y,3,4,'cream');F.rect(x+1,y+1,1,2,'ink')}
  for(let k=0;k<4;k++){F.set(4+k,y+6+k,'crimson');F.set(5+k,y+6+k,'crimson');F.set(8-k,y+6+k,'crimson');F.set(7-k,y+6+k,'crimson')}
  P.outline=outline(W,H,OX,OY,[P.ears,P.body]);return {dur,layers:P}}
save('mute',L,{walk:Array.from({length:6},(_,i)=>frame(130,i)),hurt:[frame(150,0,true)]});
