// City at night: sky, moon, clouds, three skylines that repeat every 640 px, and the street objects (gem, lamp, goal doorway).
import {Px,outline,save} from './kit.mjs';
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,ri=(a,b)=>a+Math.floor(rnd()*(b-a+1)),pick=a=>a[ri(0,a.length-1)];
const one=(p,dur=100,l='art')=>({dur,layers:{[l]:p}});
// ---- sky: flat bands with a dithered edge, and stars near the top
{const W=320,p=new Px(W,360),B=[['sky1',0],['sky2',70],['sky3',132],['sky4',186],['sky5',232],['sky6',270]];
  for(let y=0;y<360;y++)for(let x=0;x<W;x++){let k=0;while(k<5&&y>=B[k+1][1])k++;const n=B[k+1]&&B[k+1][1]-y;let c=B[k][0];
    if(n&&n<=8&&((n<=2&&(x+y)%2===0)||(n<=5&&n>2&&x%4===(y%2)*2)||(n>5&&x%8===(y%2)*4)))c=B[k+1][0];p.set(x,y,c)}
  for(let k=0;k<46;k++){const x=ri(2,W-4),y=Math.floor(rnd()**1.5*170)+4,c=rnd()<.3?'starBright':'starDim';p.set(x,y,c);if(rnd()<.14&&c==='starBright')for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])p.set(x+a,y+b,'starDim')}
  save('sky',['art'],{sky:[one(p)]})}
{const p=new Px(96,96);for(let y=0;y<96;y++)for(let x=0;x<96;x++){const d=Math.hypot(x-47.5,y-47.5);if(d<30)p.set(x,y,Math.hypot(x-41,y-42)<27?'moon':'moonShade');else if(d<37||(d<41&&(x+y)%2))p.set(x,y,'moonGlow')}
  for(const [a,b,r] of [[38,40,5],[54,34,3],[50,56,6],[34,58,3],[60,48,2]])for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(Math.hypot(x,y)<=r)p.set(a+x,b+y,y<-r*.3?'moonDark':'moonShade');save('moon',['art'],{moon:[one(p)]})}
{const mk=lumps=>{const p=new Px(112,30);for(const [x,y,r] of lumps)for(let b=-r;b<=r;b++)for(let a=-r*2;a<=r*2;a++)if((a/2)**2+b*b<=r*r&&y+b<26)p.set(x+a,y+b,'cloudShade');
    for(let x=0;x<112;x++)for(let y=0;y<30;y++)if(p.has(x,y)){p.set(x,y,'cloud');p.set(x,y+1,'cloud');break}return one(p)};
  save('cloud',['art'],{cloud:[mk([[30,19,8],[50,14,11],[72,18,8],[86,22,4]]),mk([[28,21,5],[46,18,7],[64,20,6]]),mk([[24,20,6],[42,13,9],[60,10,10],[80,17,8],[94,22,4]])]})}
// ---- neon signs: simple shapes, no writing
const SIGN={glass:['#.......#','#########','.#.....#.','..#...#..','...#.#...','....#....','....#....','....#....','..#####..'],star:['....#....','....#....','...###...','#########','.#######.','..#####..','..##.##..','.##...##.','.#.....#.'],
  moon:['..####...','.##......','##.......','##.......','##.......','##.....#.','.##...##.','..#####..'],heart:['.##.##.','#######','#######','#######','.#####.','..###..','...#...'],bolt:['...###','..###.','.###..','######','..###.','.###..','.##...','.#....'],cat:['#.....#','##...##','#######','#.###.#','#######','.#####.','..###..']};
const NEON=[['neonCyan','neonCyanDim'],['neonRose','neonRoseDim'],['neonGold','neonGoldDim'],['neonLime','neonLimeDim'],['neonViolet','neonVioletDim']];
function skyline(name,H,{wall,side,lit,glass,glows,trim},hs,ws,signs,sd){
  // drawn twice from the same seed so that only the neon differs between the two frames
  const frame=off=>{seed=sd;const p=new Px(640,H);let x=0,n=0;const W=v=>((v%640)+640)%640,R=(a,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)p.set(W(a+i),y+j,c)};
  while(x<640){let w=ri(...ws);if(640-x-w<ws[0])w=640-x;const h=ri(...hs),y=H-h,s=Math.max(3,Math.round(w*.28)),roof=pick(['flat','flat','step','spire','slope','tank','dish','box']);
    R(x,y,w,h,wall);R(x+w-s,y,s,h,side);R(x,y,w,1,trim);
    if(roof==='step'){const a=Math.round(w*.2),b=ri(8,16);R(x+a,y-b,w-2*a,b,wall);R(x+w-a-Math.round(s*.7),y-b,Math.round(s*.7),b,side);R(x+a,y-b,w-2*a,1,trim);if(signs)R(x+(w>>1),y-b-9,1,9,side)}
    if(roof==='spire'){const m=x+(w>>1);R(m-3,y-6,7,6,wall);R(m+1,y-6,3,6,side);R(m-1,y-14,3,8,wall);R(m,y-26,1,12,side);R(m,y-27,1,1,off?side:'beacon');if(signs&&!off)R(m-1,y-28,3,3,'beacon')}
    if(roof==='slope')for(let i=0;i<w;i++){const u=Math.round((w-i)*.35);R(x+i,y-u,1,u,i>=w-s?side:wall);R(x+i,y-u,1,1,trim)}
    if(roof==='tank'&&w>20){const a=x+ri(4,w-17);R(a,y-12,11,8,wall);R(a+7,y-12,4,8,side);R(a+1,y-14,9,2,side);R(a+4,y-15,3,1,side);for(const k of [1,5,9])R(a+k,y-4,1,4,side)}
    if(roof==='dish'){R(x+5,y-11,1,11,side);R(x+3,y-9,5,1,side);R(x+4,y-6,3,1,side);if(signs){R(x+w-10,y-4,7,4,side);R(x+w-10,y-4,7,1,trim)}}
    if(roof==='box'){R(x+4,y-6,Math.min(12,w-8),6,wall);R(x+4,y-6,Math.min(12,w-8),1,trim);if(w>26)R(x+w-11,y-4,6,4,side)}
    const kind=pick(['grid','grid','strip','tall']),x0=x+4,x1=x+w-4,g=()=>pick(glows);
    if(w>11)for(let wy=y+6;wy<H-3;wy+=kind==='tall'?11:kind==='strip'?7:8){
      if(kind==='strip'){const on=rnd()<lit,c=g();for(let a=x0;a<x1;a++)R(a,wy,1,3,on&&a<x+w-s?c:glass);if(signs)for(let a=x0+4;a<x1;a+=5)R(a,wy,1,3,a>=x+w-s?side:wall)}
      else for(let a=x0;a+3<=x1+1;a+=6){const on=rnd()<lit,c=g();R(a,wy,3,kind==='tall'?7:4,on&&a<x+w-s-1?c:glass)}}
    if(signs){const [on,dim]=NEON[n%5],blink=n%3===1,c=off&&blink?dim:on;
      if(n%2===0&&w>36){const art=SIGN[Object.keys(SIGN)[(n>>1)%6]],aw=art[0].length,a=x+Math.max(3,((w-s-aw-8)>>1)),b=y+ri(12,30);   // framed sign on the wall
        R(a-1,b-1,aw+10,art.length+10,dim);R(a,b,aw+8,art.length+8,'signBack');R(a+1,b+1,aw+6,1,c);R(a+1,b+art.length+6,aw+6,1,c);R(a+1,b+1,1,art.length+6,c);R(a+aw+6,b+1,1,art.length+6,c);
        art.forEach((r,j)=>[...r].forEach((q,i)=>q==='#'&&R(a+4+i,b+4+j,1,1,c)))}
      else if(h>70){const a=x+w-3,b=y+ri(8,20);R(a,b,10,38,'signBack');R(a,b,10,1,c);R(a,b+37,10,1,c);R(a,b,1,38,c);R(a+9,b,1,38,c);   // tall sign on the corner
        for(let k=0;k<4;k++){const q=b+4+k*8;if((k+n)%3===0){R(a+3,q,4,1,c);R(a+3,q+5,4,1,c);R(a+2,q+1,1,4,c);R(a+7,q+1,1,4,c)}else if((k+n)%3===1){R(a+2,q,6,2,c);R(a+4,q+2,2,4,c)}else{R(a+2,q+1,6,1,c);R(a+2,q+4,6,1,c)}}}}
    n++;x+=w+(rnd()<.25?ri(2,7):0)}
  return one(p,700)};
  save(name,['art'],{city:[frame(0),frame(1)]})}
skyline('cityFar',200,{wall:'farWall',side:'farSide',lit:.3,glass:'farSide',glows:['farGlow'],trim:'farTrim'},[80,178],[14,30],false,11);
skyline('cityMid',210,{wall:'midWall',side:'midSide',lit:.42,glass:'midSide',glows:['midGlow','midGlow','midGlowCool'],trim:'midTrim'},[70,175],[22,44],false,77);
skyline('cityNear',210,{wall:'nearWall',side:'nearSide',lit:.4,glass:'nearSide',glows:['nearGlow','nearGlow','nearGlowCool','nearGlowWarm'],trim:'nearTrim'},[50,168],[40,66],true,23);
// ---- gem: turns on the spot
{const f=(w,k)=>{const p=new Px(18,18,9,9);for(let y=-6;y<=6;y++){const q=y<-2?w*(.55+.45*(y+6)/4):w*(6-y)/8;for(let x=-Math.round(q);x<=Math.round(q);x++)p.set(x,y,y<-2?(x<0?'goldPale':'gold'):x<-w*.25?'goldPale':x>w*.3?'goldDark':'gold')}
    if(w>2){p.set(-2,-4,'white');p.set(-1,-4,'white');p.set(-2,-3,'white')}
    return {dur:k,layers:{outline:outline(18,18,9,9,[p]),gem:p}}};save('gem',['outline','gem'],{spin:[f(6,260),f(5,90),f(3,80),f(1,80),f(3,80),f(5,90)]})}
// ---- street lamp checkpoint
{const mk=(on,pulse)=>{const g=new Px(40,64,20,63),p=new Px(40,64,20,63);
    p.rect(-4,-3,9,3,'steelDark');p.rect(-3,-5,7,2,'steel');p.rect(-1,-44,3,40,'steelDark');p.rect(-1,-44,1,40,'steel');p.rect(-2,-24,5,2,'steel');p.rect(-5,-45,11,2,'steel');
    for(let y=0;y<11;y++){const w=y<8?5-Math.floor((7-y)/4)*0:4;p.rect(-w+1,-56+y,w*2-1,1,on?(y<3?'goldPale':'gold'):'steelLight')}
    if(on){p.rect(-2,-54,5,6,'cream');p.rect(-1,-53,3,4,'white')}else{p.rect(-3,-55,2,4,'steelPale')}
    p.rect(-5,-57,11,2,'steelDark');p.rect(-3,-59,7,2,'steel');p.rect(0,-61,1,2,'steelDark');
    const o=outline(40,64,20,63,[p]);if(on)for(const [x,y] of pulse?[[-12,-52],[13,-50],[-10,-60],[12,-60],[-11,-43]]:[[-10,-51],[11,-51],[-9,-58],[10,-58],[11,-44]]){g.rect(x,y,2,2,'goldPale')}
    return {dur:300,layers:{glow:g,outline:o,lamp:p}}};save('lamp',['glow','outline','lamp'],{off:[mk(0)],on:[mk(1,0),mk(1,1)]})}
// ---- goal: a lit archway with a star over it
{const mk=k=>{const p=new Px(76,96,38,95),arch=(r,h,c)=>{for(let y=-h;y<0;y++)for(let x=-r;x<=r;x++){const d=y<-h+r?Math.hypot(x,y+h-r):0;if(d<=r+.3)p.set(x,y,c)}};
    arch(30,76,'brick');for(let y=-76;y<0;y+=6)for(let x=-30;x<=30;x++){if(p.has(x,y))p.set(x,y,'brickDark');const o=(y/6)&1?0:6;if((x+36+o)%12===0)for(let j=0;j<6;j++)if(p.has(x,y+j))p.set(x,y+j,'brickDark')}
    arch(22,67,'goldDark');arch(20,65,'gold');arch(16-k,58-k*2,'goldPale');arch(11-k,48-k*2,'cream');arch(6,36,'white');
    const S=[[0,-9],[2,-3],[9,-3],[4,1],[6,8],[0,4],[-6,8],[-4,1],[-9,-3],[-2,-3]];const q=new Px(76,96,38,95);
    for(let y=-9;y<=8;y++)for(let x=-9;x<=9;x++){let c=false;for(let i=0,j=9;i<10;j=i++){const [a,b]=S[i],[m,n]=S[j];if((b>y)!==(n>y)&&x<(m-a)*(y-b)/(n-b)+a)c=!c}if(c)q.set(x,y-79,x<0?'goldPale':'gold')}
    const o=outline(76,96,38,95,[p,q]),o2=outline(76,96,38,95,[q]);for(let y=-94;y<-60;y++)for(let x=-14;x<15;x++)if(o2.has(x,y))o.set(x,y,'ink'),p.set(x,y,'ink');
    return {dur:360,layers:{outline:o,arch:p,star:q}}};save('goal',['outline','arch','star'],{glow:[mk(0),mk(1)]})}
