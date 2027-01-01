// Attack effects and the on-screen display.
import {Px,outline,save} from './kit.mjs';
// ---- greatsword slash: a thin crescent that sweeps down, then breaks up. Origin is the centre of the swing
{const W=124,H=116,O=[56,58],R=52,A0=-2.35,A1=1.2,mk=(d,tail,tip,th,gap)=>{const p=new Px(W,H,...O),a0=A0+(A1-A0)*tail,a1=A0+(A1-A0)*tip;
    for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const r=Math.hypot(x,y),a=Math.atan2(y,x);if(a<a0||a>a1)continue;const q=(a-a0)/(a1-a0),w=th*Math.sin(Math.PI*Math.min(1,.12+q*.95))**.8,e=R-r;if(e<0||e>w)continue;
      if(gap&&((Math.floor(a*9+r*.5)%3===0)||(gap>1&&(x+y)%2)))continue;p.set(x,y,e<1.6?'crimson':e<w*.34?'neonRose':e<w*.8?'cream':'crimsonPale')}
    return {dur:d,layers:{slash:p}}};
  save('slash',['slash'],{cut:[mk(40,0,.55,13,0),mk(50,.06,1,17,0),mk(50,.3,1,13,0),mk(50,.5,1,9,1),mk(50,.68,1,6,2)]})}
// ---- impact burst
{const mk=(d,r,inner,c1,c2)=>{const p=new Px(44,44,22,22);for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const a=Math.abs(x),b=Math.abs(y),n=Math.min(a,b),m=Math.max(a,b),long=n*5+m<r,diag=Math.abs(a-b)*3+m<r*.62;if((long||diag)&&m>=inner)p.set(x,y,m<r*.45?c1:c2)}return {dur:d,layers:{burst:p}}};
  save('impact',['burst'],{hit:[mk(40,13,0,'white','cream'),mk(50,19,0,'white','neonRose'),mk(60,21,8,'cream','neonRose')],parry:[mk(40,15,0,'white','goldPale'),mk(50,21,0,'white','gold'),mk(60,21,8,'goldPale','gold')]})}
// ---- ninja star, a quarter turn in four frames
{const mk=k=>{const p=new Px(20,20,10,10),t=k*Math.PI/8;for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){const r=Math.hypot(x,y),a=((Math.atan2(y,x)-t)%(Math.PI/2)+Math.PI/2)%(Math.PI/2),q=Math.min(a,Math.PI/2-a)/(Math.PI/4);if(r<=8.4-5.4*Math.min(1,q*1.15))p.set(x,y,a<Math.PI/4?'tealPale':'teal')}
    p.rect(-1,-1,2,2,'ink');return {dur:30,layers:{outline:outline(20,20,10,10,[p]),star:p}}};save('ninjaStar',['outline','star'],{spin:[0,1,2,3].map(mk)})}
// ---- hearts, gem counter, shield pips
const grid=(w,h,rows,key)=>{const p=new Px(w,h,-1+2,1);rows.forEach((r,y)=>[...r].forEach((q,x)=>{if(key[q])p.set(x,y,key[q])}));return {dur:100,layers:{outline:outline(w,h,1,1,[p]),icon:p}}};
const HEART=['.###...###.','#######LL##','########LL#','###########','###########','.#########.','..#######..','...#####...','....###....','.....#.....'].map(r=>[...r].reverse().join(''));
const half=n=>HEART.map(r=>[...r].map((q,x)=>q==='.'?'.':x<n?(q==='L'?'L':'#'):'e').join(''));
const HK={'#':'crimson',L:'crimsonPale',e:'plum2'};save('heart',['outline','icon'],{full:[grid(13,12,half(99),HK)],half:[grid(13,12,half(6),HK)],empty:[grid(13,12,half(0),HK)]});
save('hudGem',['outline','icon'],{gem:[grid(11,12,['..LLgg...','.LLggggg.','LLgggggdd','LLgggggdd','.LLggggd.','..Lgggd..','...ggd...','....d....'].map(r=>r),{L:'goldPale',g:'gold',d:'goldDark'})]});
const PIP=['#####','#L###','#####','.###.','..#..'];save('pip',['outline','icon'],{full:[grid(7,7,PIP,{'#':'plate',L:'plateWhite'})],empty:[grid(7,7,PIP,{'#':'plum2',L:'plum2'})],broken:[grid(7,7,PIP,{'#':'crimson',L:'crimsonPale'})]});
// ---- costume buttons: lit in the costume colour while worn
const ICON={
  ninja:[['......m......','......m......','.....mmt.....','.....mmt.....','....mmmtt....','..mmmmktttt..','mmmmmkkkttttt','..ttttkmmmm..','....tttmm....','.....ttm.....','.....ttm.....','......t......','......t......'],{m:'tealPale',t:'teal',k:'ink'}],
  valkyrie:[['..........www','.........wwWw','........wwWw.','.......wwWw..','......wwWw...','.....wwWw....','.g..wwWw.....','.gg.wWw......','..ggww.......','...ggg.......','..bb.gg......','.bb...g......','rb...........'],{w:'cream',W:'crimson',g:'gold',b:'goldDark',r:'crimson'}],
  maiden:[['.ppppppppppp.','.pPPPPyPPPdp.','.pPPPPyPPPdp.','.pPPPyyyPPdp.','.pyyyyYyyyyp.','.pPPPyyyPPdp.','.pPPPPyPPPdp.','.pPPPPyPPPdp.','..pPPPyPPdp..','...pPPyPdp...','....pPydp....','.....ppp.....','......p......'],{p:'plateLight',P:'plate',d:'plateDark',y:'gold',Y:'goldPale'}]};
const FILL={ninja:['tealDark','teal'],valkyrie:['crimsonDark','crimson'],maiden:['steelDark','steel']};
const slot=(n,on)=>{const p=new Px(25,25),[a,b]=on?FILL[n]:['signBack','plum'];p.rect(1,0,23,25,'ink');p.rect(0,1,25,23,'ink');p.rect(2,1,21,23,on?'cream':'mauve');p.rect(1,2,23,21,on?'cream':'mauve');p.rect(2,2,21,21,a);if(on){p.rect(2,2,21,9,b);p.rect(3,3,6,1,'cream');p.rect(3,4,1,3,'cream')}
  const q=new Px(25,25,6,6),[rows,key]=ICON[n];rows.forEach((r,y)=>[...r].forEach((c,x)=>key[c]&&q.set(x,y,key[c])));const o=outline(25,25,6,6,[q]);
  if(!on)for(let y=-5;y<19;y++)for(let x=-5;x<19;x++)if(q.has(x,y)&&(x+y)%2)q.set(x,y,'mauve');return {dur:100,layers:{frame:p,outline:o,icon:q}}};
save('slot',['frame','outline','icon'],{off:Object.keys(ICON).map(n=>slot(n,false)),on:Object.keys(ICON).map(n=>slot(n,true))});
