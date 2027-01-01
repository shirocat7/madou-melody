// Crow (hovers in jump paths), Turret (fires shots), Brute (hammer boss) and the turret's shot. All face right.
import {Px,outline,save} from './kit.mjs';
const poly=(p,pts,c)=>{const ys=pts.map(q=>q[1]),n=pts.length;for(let y=Math.floor(Math.min(...ys));y<=Math.ceil(Math.max(...ys));y++)for(let x=-60;x<=64;x++){let s=0,t=0;for(let k=0;k<n;k++){const [a,b]=pts[k],[d,e]=pts[(k+1)%n],v=(d-a)*(y-b)-(e-b)*(x-a);if(v>=-.01)s++;if(v<=.01)t++}if(s===n||t===n)p.set(x,y,c)}};
const disc=(p,x,y,a,b,c)=>{for(let j=-b;j<=b;j++)for(let i=-a;i<=a;i++)if((i/(a+.4))**2+(j/(b+.4))**2<=1)p.set(x+i,y+j,c)};
// ---- crow, 24 px hit box standing on the origin
{const W=52,H=46,O=[26,36],mk=(k,d)=>{const B=new Px(W,H,...O),F=new Px(W,H,...O),w=[-11,-5,3,7,2,-6][k],bob=[0,0,-1,-1,0,0][k];
    // tail, body, head
    poly(B,[[-8,-10+bob],[-17,-6+bob],[-18,-3+bob],[-8,-5+bob]],'crowDark');disc(B,-1,-9+bob,9,6,'crow');disc(B,-1,-6+bob,7,3,'crowDark');disc(B,7,-15+bob,6,5,'crow');disc(B,6,-17+bob,3,2,'crowLight');
    B.set(3,-21+bob,'crow');B.set(4,-21+bob,'crow');B.set(1,-20+bob,'crow');
    poly(B,[[12,-17+bob],[19,-13+bob],[12,-12+bob]],'gold');B.row(-12+bob,12,16,'goldDark');B.rect(9,-17+bob,2,3,'neonRose');B.set(10,-17+bob,'white');
    B.rect(-2,-2+bob,2,2,'goldDark');B.rect(3,-2+bob,2,2,'goldDark');
    // near wing sweeps from above to below
    const t=-11+bob,WING=[[[3,0],[-6,1],[-15,-15],[-9,-18],[1,-9]],[[3,0],[-6,2],[-17,-9],[-13,-13],[1,-6]],[[3,-2],[-4,-4],[-18,1],[-15,4],[1,4]],[[3,-1],[-5,0],[-14,12],[-9,13],[2,5]],[[3,-2],[-5,-2],[-17,6],[-12,8],[1,4]],[[3,-1],[-6,0],[-18,-5],[-15,-8],[1,-5]]][k].map(([a,b])=>[a,t+b]);
    poly(F,WING,'crowLight');const [tx,ty]=WING[k<2||k===5?2:3],[ux,uy]=WING[1];for(let q=0;q<=1;q+=.1){const X=ux+(tx-ux)*q,Y=uy+(ty-uy)*q;F.set(X,Y,'crowDark');F.set(X+1,Y,'crow');F.set(X+2,Y,'crow')}
    return {dur:d,layers:{outline:outline(W,H,...O,[B,F]),body:B,wing:F}}};
  save('crow',['outline','body','wing'],{fly:[mk(0,80),mk(1,60),mk(2,60),mk(3,80),mk(4,60),mk(5,60)]})}
// ---- turret, 26x34 hit box; barrel mouth at (17,-17)
{const W=56,H=50,O=[24,46],mk=(d,{eye='neonCyan',kick=0,heat=0,droop=0,flash=0,led=0})=>{const A=new Px(W,H,...O),B=new Px(W,H,...O),G=new Px(W,H,...O);
    A.rect(-12,-4,25,4,'steelDark');A.rect(-12,-4,25,1,'steel');A.rect(-9,-11,19,7,'steel');A.rect(-9,-11,19,1,'steelLight');A.rect(6,-10,4,6,'steelDark');
    for(let x=-8;x<6;x++)for(let y=-9;y<-5;y++)A.set(x,y,(x+y+40)%6<3?'gold':'ink');A.rect(-3,-14,7,3,'steelDark');
    const y=droop,x=-kick;B.rect(-9+x,-27+y,17,13,'steel');B.rect(-7+x,-30+y,13,3,'steel');B.rect(-7+x,-30+y,13,1,'steelLight');B.rect(-9+x,-27+y,17,1,'steelLight');B.rect(-9+x,-17+y,17,3,'steelDark');B.rect(-12+x,-24+y,3,7,'steelDark');
    B.rect(8+x,-20+y,8,6,'steelDark');B.rect(8+x,-20+y,8,1,'steelLight');B.rect(14+x,-21+y,4,8,heat?['steel','goldDark','gold','crimson'][heat]:'steel');B.rect(17+x,-19+y,1,4,'ink');
    B.rect(-3+x,-26+y,9,6,'ink');B.rect(-1+x+(eye==='ink'?0:1),-25+y,4,4,eye==='ink'?'steelDark':eye);if(eye!=='ink')B.set(1+x,-25+y,'white');
    B.rect(-5+x,-35+y,1,5,'steelDark');B.rect(-6+x,-37+y,3,3,led?'crimson':'goldDark');
    if(flash){disc(G,21,-17,4,5,'gold');disc(G,21,-17,2,3,'white');G.rect(24,-18,4,2,'goldPale');G.rect(20,-25,2,3,'goldPale');G.rect(20,-11,2,3,'goldPale')}
    if(droop)for(const [a,b] of [[-12,-34],[10,-33],[2,-38]]){G.rect(a,b+(led?1:0),3,1,'goldPale');G.rect(a+1,b-1+(led?1:0),1,3,'goldPale')}
    return {dur:d,layers:{outline:outline(W,H,...O,[A,B]),base:A,head:B,light:G}}};
  save('turret',['outline','base','head','light'],{idle:[mk(450,{}),mk(450,{led:1})],charge:[mk(170,{eye:'gold',heat:1,led:1}),mk(170,{eye:'crimson',heat:2,kick:1}),mk(170,{eye:'crimson',heat:3,kick:2,led:1})],fire:[mk(70,{eye:'white',heat:3,kick:4,flash:1,led:1}),mk(90,{eye:'crimson',heat:2,kick:2})],stun:[mk(140,{eye:'ink',droop:3}),mk(140,{eye:'ink',droop:3,led:1})]})}
// ---- shot: red when fired, gold once it has been parried back
{const mk=(a,b,r)=>{const p=new Px(20,20,10,10);disc(p,0,0,6,6,a);disc(p,-1,-1,4,4,b);disc(p,-1,-1,r,r,'white');return {dur:60,layers:{outline:outline(20,20,10,10,[p]),shot:p}}};
  save('shot',['outline','shot'],{red:[mk('crimson','crimsonPale',1),mk('crimson','crimsonPale',2)],gold:[mk('goldDark','gold',1),mk('goldDark','gold',2)]})}
// ---- brute, 40x56 hit box. ang: hammer angle, 0 = straight up, 90 = forward
{const W=136,H=100,O=[56,92],mk=(d,{ang=-12,step=0,lean=0,sink=0,eye='gold',hot=0,dizzy=0})=>{const N=()=>new Px(W,H,...O),L=N(),B=N(),K=N(),A=N(),y=sink;
    // legs
    L.rect(-17+step*3,-12,13,10,'bruteDark');L.rect(4-step*3,-12,13,10,'brute');L.rect(-19+step*3,-5,16,5,'steelDark');L.rect(3-step*3,-5,17,5,'steel');L.rect(3-step*3,-5,17,1,'steelLight');
    // barrel body, chest plate
    for(let r=0;r<40;r++){const q=r/39,w=13+8*Math.sin(Math.min(1,q*1.25)*Math.PI*.62),s=Math.round(lean*(1-q));B.row(-48+r+y,s-w,s+w,'brute');B.row(-48+r+y,s-w,s-w+5,'bruteDark')}
    for(let r=0;r<22;r++){const w=11-Math.abs(r-8)*.35,s=Math.round(lean*(1-r/39))+3;B.row(-44+r+y,s-w,s+w,'steel');B.row(-44+r+y,s+w-3,s+w,'steelDark')}B.row(-44+y,lean-4,lean+10,'steelLight');
    for(const r of [-37,-31,-25])B.row(r+y,lean-4,lean+9,'steelDark');B.rect(-18,-16+y,37,4,'ink');B.rect(-1,-17+y,7,6,'gold');B.rect(1,-15+y,3,2,'goldDark');
    // head: horned helmet with a glowing slit
    const hx=lean+4,hy=-58+y;disc(B,hx,hy,9,8,'steel');disc(B,hx-2,hy-3,5,3,'steelLight');B.rect(hx-9,hy+2,18,6,'steelDark');B.rect(hx-3,hy-1,12,4,'ink');B.rect(hx,hy,3,2,eye);B.rect(hx+5,hy,3,2,eye);
    for(const [a,b] of [[-8,-7],[-10,-9],[-11,-12],[-11,-14]])B.rect(hx+a,hy+b,3,3,'creamShade');for(const [a,b] of [[6,-8],[8,-10],[10,-13],[10,-15]])B.rect(hx+a,hy+b,3,3,'cream');
    // hammer turns around the fists
    const gx=12+lean,gy=-26+y,t=ang*Math.PI/180,u=[Math.sin(t),-Math.cos(t)],v=[Math.cos(t),Math.sin(t)],P=(a,b)=>[gx+u[0]*a+v[0]*b,gy+u[1]*a+v[1]*b];
    poly(K,[P(-10,-1.6),P(36,-1.6),P(36,1.6),P(-10,1.6)],'wood');poly(K,[P(-10,-1.6),P(36,-1.6),P(36,-.4),P(-10,-.4)],'woodLight');
    const f=hot?'crimson':'steel',g=hot?'crimsonPale':'steelLight',e=hot?'crimsonDark':'steelDark';poly(K,[P(30,-14),P(48,-14),P(48,14),P(30,14)],f);poly(K,[P(44,-14),P(48,-14),P(48,14),P(44,14)],g);poly(K,[P(30,-14),P(33,-14),P(33,14),P(30,14)],e);poly(K,[P(30,-14),P(48,-14),P(48,-10),P(30,-10)],e);poly(K,[P(30,10),P(48,10),P(48,14),P(30,14)],g);
    // near arm with shoulder plate
    const sx=-9+lean,sy=-42+y,q=P(-2,0);A.line([[sx,sy],[(sx+q[0])/2-3,(sy+q[1])/2+7],q],8,'brute');A.line([[sx+1,sy+3],[(sx+q[0])/2-2,(sy+q[1])/2+10]],3,'bruteDark');disc(A,Math.round(q[0]),Math.round(q[1]),5,5,'steelDark');disc(A,Math.round(q[0])-1,Math.round(q[1])-1,3,3,'steel');
    disc(A,sx,sy-1,9,7,'steel');disc(A,sx-2,sy-4,5,2,'steelLight');for(let a=-8;a<9;a++)A.set(sx+a,sy+5,'steelDark');
    for(const Q of [A])for(let Y=-90;Y<6;Y++)for(let X=-54;X<78;X++)if(!Q.has(X,Y)&&(B.has(X,Y)||K.has(X,Y))&&(Q.has(X+1,Y)||Q.has(X-1,Y)||Q.has(X,Y-1)||Q.has(X,Y+1))){if(B.has(X,Y))B.set(X,Y,'ink');if(K.has(X,Y))K.set(X,Y,'ink')}
    const back=ang<0;if(back)for(let Y=-90;Y<6;Y++)for(let X=-54;X<78;X++)if(K.has(X,Y)&&!B.has(X,Y)&&(B.has(X+1,Y)||B.has(X-1,Y)||B.has(X,Y-1)||B.has(X,Y+1)))K.set(X,Y,'ink');
    if(!back)for(let Y=-90;Y<6;Y++)for(let X=-54;X<78;X++)if(!K.has(X,Y)&&B.has(X,Y)&&(K.has(X+1,Y)||K.has(X-1,Y)||K.has(X,Y-1)||K.has(X,Y+1)))B.set(X,Y,'ink');
    const S=N();if(dizzy)for(let k=0;k<3;k++){const a=(k/3+dizzy/6)*Math.PI*2,X=Math.round(hx+Math.cos(a)*15),Y=Math.round(hy-14+Math.sin(a)*4);S.rect(X-2,Y,5,1,'goldPale');S.rect(X,Y-2,1,5,'goldPale');S.set(X,Y,'white')}
    return {dur:d,layers:{outline:outline(W,H,...O,[L,B,K,A]),...(back?{'hammer behind':K}:{hammer:K}),legs:L,body:B,arm:A,stars:S}}};
  save('brute',['outline','hammer behind','legs','body','hammer','arm','stars'],{
    walk:[mk(170,{step:1,ang:-48}),mk(170,{step:0,ang:-51,sink:-1}),mk(170,{step:-1,ang:-48}),mk(170,{step:0,ang:-45,sink:-1})],
    wind:[mk(130,{ang:-58,lean:-2,eye:'crimson'}),mk(130,{ang:-76,lean:-4,eye:'crimson',hot:1}),mk(290,{ang:-92,lean:-5,sink:1,eye:'crimson',hot:1})],
    slam:[mk(40,{ang:40,lean:3,eye:'crimson',hot:1}),mk(260,{ang:97,lean:6,sink:3,eye:'crimson',hot:1}),mk(450,{ang:97,lean:5,sink:2})],
    stun:[1,2].map(k=>mk(160,{ang:98,lean:3,sink:3+(k&1),eye:'goldPale',dizzy:k}))})}
