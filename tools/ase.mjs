// Reads and writes .aseprite files and writes PNGs. No dependencies, and Aseprite itself is not needed.
import zlib from 'node:zlib';
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));

export function readAse(buf){
  if(buf.readUInt16LE(4)!==0xA5E0)throw Error('not an .aseprite file');
  const n=buf.readUInt16LE(6),w=buf.readUInt16LE(8),h=buf.readUInt16LE(10),bpp=buf.readUInt16LE(12)/8,flags=buf.readUInt32LE(14),trans=buf[28];
  const layers=[],tags=[],pal=[],frames=[],warn=new Set();let at=128;
  for(let f=0;f<n;f++){
    const end=at+buf.readUInt32LE(at),old=buf.readUInt16LE(at+6),dur=buf.readUInt16LE(at+8),cnt=buf.readUInt32LE(at+12)||old;
    const cels=[];let p=at+16;
    for(let k=0;k<cnt;k++){
      const size=buf.readUInt32LE(p),type=buf.readUInt16LE(p+4),d=buf.subarray(p+6,p+size);
      if(type===0x2004){const L=d.readUInt16LE(16);
        layers.push({visible:!!(d.readUInt16LE(0)&1),reference:!!(d.readUInt16LE(0)&64),kind:d.readUInt16LE(2),level:d.readUInt16LE(4),opacity:flags&1?d[12]:255,name:d.toString('utf8',18,18+L)});
        if(d.readUInt16LE(10))warn.add('a layer uses a blend mode other than Normal; it is flattened as Normal')}
      else if(type===0x2005){const kind=d.readUInt16LE(7),c={layer:d.readUInt16LE(0),x:d.readInt16LE(2),y:d.readInt16LE(4),op:d[6],z:d.readInt16LE(9)};
        if(kind===1)c.link=d.readUInt16LE(16);
        else if(kind===0||kind===2){c.w=d.readUInt16LE(16);c.h=d.readUInt16LE(18);c.px=kind?zlib.inflateSync(d.subarray(20)):d.subarray(20)}
        else throw Error('tilemap layers are not supported; convert the layer to a normal one');
        cels.push(c)}
      else if(type===0x2018){let q=10;for(let j=d.readUInt16LE(0);j--;){const L=d.readUInt16LE(q+17);tags.push({from:d.readUInt16LE(q),to:d.readUInt16LE(q+2),dir:d[q+4],name:d.toString('utf8',q+19,q+19+L)});q+=19+L}}
      else if(type===0x2019){const a=d.readUInt32LE(4),b=d.readUInt32LE(8);let q=20;for(let j=a;j<=b;j++){const nm=d.readUInt16LE(q)&1;pal[j]=[d[q+2],d[q+3],d[q+4],d[q+5]];q+=6;if(nm)q+=2+d.readUInt16LE(q)}}
      p+=size}
    frames.push({dur,cels});at=end}
  // a layer inside a hidden group is hidden too
  const on=[],stack=[];layers.forEach((l,i)=>{stack.length=l.level;const v=l.visible&&!l.reference&&stack.every(Boolean);stack[l.level]=v;on[i]=v&&l.kind===0});
  const out=frames.map(fr=>{const img=new Uint8ClampedArray(w*h*4),top=new Int16Array(w*h).fill(-1); // top: which layer shows at each pixel
    const cs=fr.cels.map(c=>c.link==null?c:{...frames[c.link].cels.find(q=>q.layer===c.layer),z:c.z}).sort((a,b)=>(a.layer+a.z)-(b.layer+b.z)||a.z-b.z);
    for(const c of cs){if(!on[c.layer])continue;
      for(let y=0;y<c.h;y++)for(let x=0;x<c.w;x++){const X=c.x+x,Y=c.y+y;if(X<0||Y<0||X>=w||Y>=h)continue;
        const i=(y*c.w+x)*bpp;let r,g,b,a;
        if(bpp===4)[r,g,b,a]=c.px.subarray(i,i+4);else if(bpp===2){r=g=b=c.px[i];a=c.px[i+1]}else{if(c.px[i]===trans)continue;[r,g,b,a]=pal[c.px[i]]||[0,0,0,0]}
        a=a*c.op*layers[c.layer].opacity/65025;if(a<=0)continue;
        const o=(Y*w+X)*4,s=a/255,t=img[o+3]/255,z=s+t*(1-s);
        [r,g,b].forEach((v,j)=>img[o+j]=(v*s+img[o+j]*t*(1-s))/z);img[o+3]=z*255;top[Y*w+X]=c.layer}}
    return {dur:fr.dur,img,top}});
  return {w,h,layers,tags,frames:out,warn:[...warn]}}

/** frames: [{dur, layers:{name:RGBA buffer}}] */
export function writeAse({w,h,layers,tags,frames,palette}){
  const u16=(...v)=>{const b=Buffer.alloc(v.length*2);v.forEach((x,i)=>b.writeUInt16LE(x&65535,i*2));return b},u32=v=>{const b=Buffer.alloc(4);b.writeUInt32LE(v);return b};
  const str=s=>{const b=Buffer.from(s);return Buffer.concat([u16(b.length),b])},chunk=(t,...d)=>{const b=Buffer.concat(d);return Buffer.concat([u32(b.length+6),u16(t),b])};
  const body=frames.map((fr,f)=>{const ch=[];
    if(!f){ch.push(chunk(0x2019,u32(palette.length+1),u32(0),u32(palette.length),Buffer.alloc(8),Buffer.concat([[0,0,0,0],...palette.map(c=>[...hex(c),255])].map(c=>Buffer.concat([u16(0),Buffer.from(c)])))));
      for(const l of layers)ch.push(chunk(0x2004,u16(3,0,0,0,0,0),Buffer.from([255,0,0,0]),str(l)));
      const cols=['#0aa396','#e2204a','#6685b3','#f0a400'];
      ch.push(chunk(0x2018,u16(tags.length),Buffer.alloc(8),...tags.map((t,i)=>Buffer.concat([u16(t.from,t.to),Buffer.alloc(9),Buffer.from([...hex(cols[i%4]),0]),str(t.name)]))))}
    layers.forEach((l,i)=>{const im=fr.layers[l];if(!im)return;let x0=w,y0=h,x1=-1,y1=-1;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(im[(y*w+x)*4+3]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
      if(x1<0)return;const cw=x1-x0+1,rows=[];for(let y=y0;y<=y1;y++)rows.push(Buffer.from(im.slice((y*w+x0)*4,(y*w+x1+1)*4)));
      ch.push(chunk(0x2005,u16(i,x0,y0),Buffer.from([255]),u16(2),Buffer.alloc(7),u16(cw,y1-y0+1),zlib.deflateSync(Buffer.concat(rows))))});
    const d=Buffer.concat(ch);return Buffer.concat([u32(d.length+16),u16(0xF1FA,ch.length,fr.dur,0),u32(ch.length),d])});
  const all=Buffer.concat(body),H=Buffer.alloc(128);
  H.writeUInt32LE(all.length+128,0);H.writeUInt16LE(0xA5E0,4);H.writeUInt16LE(frames.length,6);H.writeUInt16LE(w,8);H.writeUInt16LE(h,10);H.writeUInt16LE(32,12);H.writeUInt32LE(1,14);H.writeUInt16LE(100,18);H.writeUInt16LE(palette.length+1,32);H[34]=H[35]=1;H.writeUInt16LE(16,40);H.writeUInt16LE(16,42);
  return Buffer.concat([H,all])}

export function png(w,h,rgba){
  const ch=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),o=Buffer.alloc(b.length+8);o.writeUInt32BE(d.length);b.copy(o,4);o.writeUInt32BE(zlib.crc32(b),b.length+4);return o};
  const I=Buffer.alloc(13);I.writeUInt32BE(w);I.writeUInt32BE(h,4);I[8]=8;I[9]=6;
  const raw=Buffer.alloc((w*4+1)*h);for(let y=0;y<h;y++)Buffer.from(rgba.buffer,rgba.byteOffset+y*w*4,w*4).copy(raw,y*(w*4+1)+1);
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',I),ch('IDAT',zlib.deflateSync(raw,{level:9})),ch('IEND',Buffer.alloc(0))])}
