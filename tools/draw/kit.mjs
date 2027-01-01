// Small pixel-drawing kit for the art scripts.
import fs from 'node:fs';import crypto from 'node:crypto';import {writeAse} from '../ase.mjs';
const root=new URL('../../art/',import.meta.url);
export const spec=JSON.parse(fs.readFileSync(new URL('spec.json',root)));
const rgb=Object.fromEntries(Object.entries(spec.palette).map(([k,v])=>[k,[1,3,5].map(i=>parseInt(v.slice(i,i+2),16))]));
export class Px{
  constructor(w,h,ox=0,oy=0){Object.assign(this,{w,h,ox,oy,d:new Uint8ClampedArray(w*h*4)})}
  i(x,y){x=Math.round(x)+this.ox;y=Math.round(y)+this.oy;return x<0||y<0||x>=this.w||y>=this.h?-1:(y*this.w+x)*4}
  has(x,y){const i=this.i(x,y);return i>=0&&this.d[i+3]>0}
  set(x,y,c){const i=this.i(x,y);if(i<0)return;if(!c)return this.d.fill(0,i,i+4);if(!rgb[c])throw Error('no colour '+c);this.d.set([...rgb[c],255],i)}
  rect(x,y,w,h,c){for(let b=0;b<h;b++)for(let a=0;a<w;a++)this.set(x+a,y+b,c)}
  row(y,x0,x1,c){for(let x=Math.round(x0);x<=Math.round(x1);x++)this.set(x,y,c)}
  line(pts,w,c){for(let k=1;k<pts.length;k++){const [a,b]=pts[k-1],[x,y]=pts[k],n=Math.max(1,Math.ceil(Math.max(Math.abs(x-a),Math.abs(y-b))));
    for(let j=0;j<=n;j++){const X=Math.round(a+(x-a)*j/n-(w-1)/2),Y=Math.round(b+(y-b)*j/n-(w-1)/2);this.rect(X,Y,w,w,c)}}}
  art(x,y,rows,key){rows.forEach((r,b)=>[...r].forEach((q,a)=>{if(q!=='.'&&q!==' ')this.set(x+a,y+b,key[q])}))}
}
export function outline(w,h,ox,oy,parts,c='ink'){const o=new Px(w,h,ox,oy),any=(x,y)=>parts.some(p=>p.has(x,y));
  for(let y=-oy;y<h-oy;y++)for(let x=-ox;x<w-ox;x++)if(!any(x,y)&&(any(x-1,y)||any(x+1,y)||any(x,y-1)||any(x,y+1)))o.set(x,y,c);return o}
/** anims: {tag:[{dur,layers}]}. Never replaces a file that was edited by hand unless --force is given. */
export function save(name,layers,anims){
  const s=spec.sprites[name],frames=[],tags=[];
  for(const [n,f] of Object.entries(anims)){tags.push({name:n,from:frames.length,to:frames.length+f.length-1});frames.push(...f)}
  const buf=writeAse({w:s.size[0],h:s.size[1],layers,tags,frames:frames.map(f=>({dur:f.dur,layers:Object.fromEntries(Object.entries(f.layers).map(([k,v])=>[k,v.d]))})),palette:Object.values(spec.palette)});
  const file=new URL(`src/${name}.aseprite`,root),mf=new URL('generated.json',root),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
  const m=fs.existsSync(mf)?JSON.parse(fs.readFileSync(mf)):{};
  if(fs.existsSync(file)&&m[name]!==sha(fs.readFileSync(file))&&!process.argv.includes('--force')){console.error(`${name}: edited by hand since it was generated, so it was left alone (--force replaces it)`);process.exitCode=1;return}
  fs.writeFileSync(file,buf);m[name]=sha(buf);fs.writeFileSync(mf,JSON.stringify(m,null,2)+'\n');console.log(`${name}: ${frames.length} frames`)}
