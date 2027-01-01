// First-pass Ninja. Origin is between her feet; she faces right. Hair tails are simulated by the game, not drawn here.
import {Px,outline,save} from './kit.mjs';
const W=64,H=56,OX=32,OY=49,LAYERS=['outline','scarf','far arm','far leg','near leg','body','head','near arm'];
const KEY={h:'hairLight',H:'hair',j:'hairDark',T:'teal',t:'tealPale',d:'tealDark',G:'steelPale',g:'steelLight',S:'skin',s:'skinShade',K:'ink',W:'white',V:'hair',D:'tealDeep',E:'tealDark'};
const HEAD=[
'......HHhhhhH.......',
'....HHhhhhhhhHH.....',
'...HHHhhHHHhhHHHH...',
'..HHHHHHHHHHHHHHHH..',
'.HHHHHHHHHHHHHHHHHH.',
'.TTTTttTTTTTgGGGGgT.',
'.TTTTTTTTTTTgGWGGgT.',
'.ddddTTTTTTTgggggdd.',
'.HHHHHHHHSHHHSSHHSH.',
'.HHHHHHHSSHHSSSHSSS.',
'.HHHHHHSSKKSSSSKKSS.',
'.HHHHHjSSKWSSSSKWSS.',
'.jHHHHjSSKVSSSSKVSS.',
'.jHHHjjssKVssssKVss.',
'..jHHEEEEEEEEEEEEEE.',
'..jHjDDDDDDDDDDDDD..',
'...jj.DDDDDDDDDDD...',
'.......DDDDDDDD.....'];
const shut=HEAD.map((r,y)=>y<10||y>13?r:r.replace(/K[KWV]/g,y===12?'KK':y===13?'ss':'SS'));
// a: near foot, b: far foot, ha/hb: near/far hand, y: body drop, l: forward lean, hem/sc: cloth and scarf swing
function pose(dur,{a,b,ha,hb,y=0,l=0,hem=0,sc=[0,0],eyes=HEAD,hy=0,star=0}){
  const P=Object.fromEntries(LAYERS.map(n=>[n,new Px(W,H,OX,OY)])),hip=-10+y,sh=-18+y;
  const leg=(p,h,f,c,boot)=>{const k=[(h+f[0])/2+(f[1]<-1?3:1),(hip+f[1])/2-(f[1]<-1?1:0)];p.line([[h,hip],k,[f[0],f[1]-3]],3,c);p.rect(f[0]-2,f[1]-3,4,1,boot[1]);p.rect(f[0]-2,f[1]-2,5,2,boot[0]);p.set(f[0]+3,f[1]-1,boot[0])};
  leg(P['far leg'],-2+l*.3,b,'tealDeep',['plum','tealDeep']);leg(P['near leg'],2+l*.3,a,'tealDark',['plum2','crimson']);
  const arm=(p,x,h,c,skin)=>{p.line([[x,sh],[(x+h[0])/2-1,(sh+h[1])/2+1],h],3,c);p.rect(h[0]-1,h[1]-1,3,3,skin)};
  arm(P['far arm'],-2+l,hb,'tealDeep','skinShade');arm(P['near arm'],2+l,ha,'tealDark','skin');
  const B=P.body;for(let r=0;r<12;r++){const t=r/11,q=l*(1-t)+hem*t*t,w=r<6?4:4+(r-5)*.55;B.row(-20+y+r,q-w,q+w,'teal');B.set(q-w,-20+y+r,'tealDark');if(r>6)B.set(q-w+1,-20+y+r,'tealDark')}
  for(let r=0;r<5;r++){B.set(l+1-r*.6,-20+y+r,'cream');B.set(l+2+r*.3-2,-20+y+r,'cream');B.set(l+3-r*.5,-20+y+r,'cream')}
  B.row(-15+y,l*.6-4,l*.6+4,'crimson');B.row(-14+y,l*.6-4,l*.6+4,'crimson');B.row(-13+y,l*.6-4,l*.6+4,'crimsonDark');B.row(-9+y,hem-5,hem+6,'tealPale');
  P.head.art(-11+l,-38+y+hy,eyes,KEY);
  const S=P.scarf,[s0,s1]=sc;S.line([[-3+l,-19+y],[-10+l,-20+y+s0],[-17+l,-16+y+s1]],3,'crimson');S.line([[-3+l,-18+y],[-9+l,-16+y+s1],[-14+l,-11+y+s0]],2,'crimsonDark');
  B.row(-20+y,l-4,l+4,'crimson');B.row(-19+y,l-3,l+3,'crimsonDark');
  // near arm gets a thin dark edge where it crosses the body
  const N=P['near arm'];for(let yy=-30;yy<0;yy++)for(let x=-16;x<16;x++)if(!N.has(x,yy)&&B.has(x,yy)&&(N.has(x+1,yy)||N.has(x-1,yy)||N.has(x,yy-1)||N.has(x,yy+1)))B.set(x,yy,'tealDeep');
  P.outline=outline(W,H,OX,OY,LAYERS.slice(1).map(n=>P[n]));return {dur,layers:P}}
const run=Array.from({length:8},(_,i)=>{const q=i/8*2*Math.PI,s=Math.sin(q),c=Math.cos(q),low=Math.abs(s)>.9?1:0;
  const A=[s*9,-Math.max(0,c)*6],B=[-s*9,-Math.max(0,-c)*6];
  return pose(60,{a:A.map(Math.round),b:B.map(Math.round),ha:[-9+Math.round(s),-16],hb:[-11-Math.round(s),-13],y:low,l:3,hem:-2,sc:[Math.round(Math.sin(q*1)*2),Math.round(Math.cos(q)*2)-3]})});
const idle=[0,0,1,1].map((d,i)=>pose(i%2?220:180,{a:[4,0],b:[-4,0],ha:[7,-10+d],hb:[-7,-10+d],y:d,sc:[[1,2],[2,4],[3,5],[2,3]][i]}));
const thr=air=>[{ha:[-4,-22],l:-1,star:0},{ha:[13,-18],l:2}].map((o,i)=>pose(i?110:50,{a:air?[5,-7]:[7,0],b:air?[-5,-2]:[-6,0],hb:i?[-9,-14]:[8,-15],y:air?0:1,hem:-1,sc:[-1,1],...o}));
save('ninja',LAYERS,{idle,run,
  jump:[pose(100,{a:[5,-8],b:[-3,-1],ha:[8,-22],hb:[-8,-12],l:1,hem:-1,sc:[6,9]})],
  apex:[pose(100,{a:[5,-6],b:[-4,-4],ha:[8,-17],hb:[-9,-16],l:1,sc:[2,3]})],
  fall:[0,1].map(i=>pose(90,{a:[4,-3],b:[-5,-1],ha:[9,-24+i],hb:[-10,-23+i],hem:0,sc:[-6-i,-9+i*2]})),
  land:[pose(90,{a:[6,0],b:[-6,0],ha:[9,-8],hb:[-9,-9],y:3,sc:[-4,-5]})],
  slide:[0,1].map(i=>pose(120,{a:[5,-4],b:[2,0],ha:[7,-24],hb:[-6,-13],l:-1,sc:[-5+i,-8+i*2]})),
  throw:thr(false),throwAir:thr(true),
  hurt:[pose(200,{a:[7,-4],b:[-1,-1],ha:[9,-20],hb:[-3,-23],l:-3,hem:2,sc:[-3,-2],eyes:shut})]});
