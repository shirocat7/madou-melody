// Checks art/src/*.aseprite against art/spec.json, packs one sheet and embeds it in index.html.
//   node tools/build.mjs            build
//   node tools/build.mjs --check    only check
//   node tools/build.mjs --snap     build, moving off-palette pixels to the nearest palette colour
//   node tools/build.mjs --watch    rebuild whenever a source file is saved
import fs from 'node:fs';import {readAse,png} from './ase.mjs';
const root=new URL('../',import.meta.url),at=p=>new URL(p,root),has=a=>process.argv.includes(a);
function build(){
  const spec=JSON.parse(fs.readFileSync(at('art/spec.json'))),errs=[],warns=[],rects=[],sprites={};
  const pal=Object.values(spec.palette).map(h=>parseInt(h.slice(1),16)),ok=new Set(pal);
  const near=(r,g,b)=>pal.reduce((m,c)=>{const d=((c>>16)-r)**2+((c>>8&255)-g)**2+((c&255)-b)**2;return d<m[0]?[d,c]:m},[1e9,0])[1];
  const files=fs.readdirSync(at('art/src/')).filter(f=>/\.(ase|aseprite)$/.test(f));
  for(const n in spec.sprites)if(!files.some(f=>f.replace(/\.\w+$/,'')===n))errs.push(`${n}: no file in art/src`);
  for(const f of files){const name=f.replace(/\.\w+$/,''),s=spec.sprites[name];if(!s){errs.push(`${f}: not listed in art/spec.json`);continue}
    let a;try{a=readAse(fs.readFileSync(at('art/src/'+f)))}catch(e){errs.push(`${f}: ${e.message}`);continue}
    a.warn.forEach(w=>warns.push(`${name}: ${w}`));
    if(a.w!==s.size[0]||a.h!==s.size[1]){errs.push(`${name}: canvas is ${a.w}x${a.h}, should be ${s.size.join('x')}`);continue}
    for(const [t,n] of Object.entries(s.tags)){const g=a.tags.find(g=>g.name===t);if(!g)errs.push(`${name}: tag "${t}" is missing`);else if(g.to-g.from+1!==n)errs.push(`${name}: "${t}" has ${g.to-g.from+1} frames, spec says ${n}`)}
    a.tags.forEach(t=>{if(!(t.name in s.tags))warns.push(`${name}: tag "${t.name}" is not in the spec, so the game ignores it`);if(t.dir)warns.push(`${name}: "${t.name}" is set to reverse or ping-pong; the game plays frames forward`)});
    const out=a.frames.map((fr,i)=>{let bad=0,soft=0,first,x0=a.w,y0=a.h,x1=-1,y1=-1;const d=fr.img;
      for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){const o=(y*a.w+x)*4;if(!d[o+3])continue;
        if(d[o+3]<255){soft++;first??=[x,y];if(has('--snap')){d[o+3]=d[o+3]<128?0:255;if(!d[o+3])continue}}
        if(!ok.has(d[o]<<16|d[o+1]<<8|d[o+2])){bad++;first??=[x,y];if(has('--snap')){const c=near(d[o],d[o+1],d[o+2]);d[o]=c>>16;d[o+1]=c>>8&255;d[o+2]=c&255}}
        x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
      if(bad||soft){const m=`${name}: frame ${i+1} has ${[bad&&bad+' off-palette',soft&&soft+' see-through'].filter(Boolean).join(' and ')} pixels, first at ${first}`;has('--snap')?warns.push(m+' (snapped)'):errs.push(m)}
      const tag=a.tags.find(t=>i>=t.from&&i<=t.to)?.name;
      if(s.grounded?.includes(tag)&&tag!=='run'&&y1+1!==s.pivot[1])warns.push(`${name}: "${tag}" frame ${i-a.tags.find(t=>t.name===tag).from+1} ends at row ${y1+1}, but the ground is at ${s.pivot[1]}`);
      // cloth mask: visible pixels on clothing layers, minus skin, hair, eyes and outlines; lone pixels (eye highlights) are dropped
      let cloth=null;if(s.cloth){const no=new Set(spec.notCloth.map(k=>parseInt(spec.palette[k].slice(1),16))),off=new Set(s.cloth.skipLayers);cloth=new Uint8Array(a.w*a.h);
        for(let n=0;n<a.w*a.h;n++)if(d[n*4+3]&&fr.top[n]>=0&&!off.has(a.layers[fr.top[n]].name)&&!no.has(d[n*4]<<16|d[n*4+1]<<8|d[n*4+2]))cloth[n]=1;
        for(let n=0;n<a.w*a.h;n++)if(cloth[n]&&![n-1,n+1,n-a.w,n+a.w].some(m=>cloth[m]))cloth[n]=0}
      const r={cloth,w:Math.max(0,x1-x0+1),h:Math.max(0,y1-y0+1),x0,y0,img:d,sw:a.w,out:null,dur:fr.dur,px:s.pivot};rects.push(r);return r});
    sprites[name]={s,a,out}}
  warns.forEach(w=>console.warn('note  '+w));errs.forEach(e=>console.error('ERROR '+e));
  if(errs.length){console.error('Nothing was built.');return false}
  if(has('--check')){console.log('All art matches the spec.');return true}
  // shelf packing, tallest first, 1px gap
  const AW=1024;let x=0,y=0,row=0;const live=rects.filter(r=>r.w&&r.h).sort((a,b)=>b.h-a.h||b.w-a.w);
  for(const r of live){if(x+r.w>AW){x=0;y+=row+1;row=0}r.x=x;r.y=y;x+=r.w+1;row=Math.max(row,r.h)}
  const AH=y+row,sheet=new Uint8ClampedArray(AW*AH*4),mask=new Uint8ClampedArray(AW*AH*4);
  for(const r of live)if(r.cloth)for(let j=0;j<r.h;j++)for(let i=0;i<r.w;i++)if(r.cloth[(r.y0+j)*r.sw+r.x0+i])mask.fill(255,((r.y+j)*AW+r.x+i)*4,((r.y+j)*AW+r.x+i)*4+4);
  for(const r of live)for(let j=0;j<r.h;j++){const o=((r.y0+j)*r.sw+r.x0)*4;sheet.set(r.img.subarray(o,o+r.w*4),((r.y+j)*AW+r.x)*4)}
  const P=png(AW,AH,sheet),M=png(AW,AH,mask),data={};
  // frame = [x, y, w, h, offset x from pivot, offset y from pivot, ms]
  for(const [n,{s,a,out}] of Object.entries(sprites))data[n]={group:s.group,hit:s.hitbox,anims:Object.fromEntries(Object.keys(s.tags).map(t=>{const g=a.tags.find(g=>g.name===t);return [t,out.slice(g.from,g.to+1).map(r=>[r.x||0,r.y||0,r.w,r.h,r.w?r.x0-r.px[0]:0,r.h?r.y0-r.px[1]:0,r.dur])]}))};
  fs.mkdirSync(at('art/out/'),{recursive:true});fs.writeFileSync(at('art/out/sheet.png'),P);fs.writeFileSync(at('art/out/sheet.json'),JSON.stringify(data,null,1)+'\n');
  fs.writeFileSync(at('art/palette.gpl'),'GIMP Palette\nName: Madou Melody\n#\n'+Object.entries(spec.palette).map(([k,h])=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(' ')+'\t'+k).join('\n')+'\n');
  const js=`const ART=${JSON.stringify({src:'data:image/png;base64,'+P.toString('base64'),cloth:'data:image/png;base64,'+M.toString('base64'),sprites:data})};`;
  const put=(file,tpl)=>{const h=fs.readFileSync(at(tpl||file),'utf8'),re=/\/\*ART\*\/[\s\S]*?\/\*END ART\*\//;if(!re.test(h))throw Error(`${file}: the ART markers are missing`);const nl=h.replace(re,()=>`/*ART*/${js}/*END ART*/`);if(!fs.existsSync(at(file))||fs.readFileSync(at(file),'utf8')!==nl)fs.writeFileSync(at(file),nl)};
  put('index.html');put('art/preview.html','tools/preview.template.html');
  console.log(`${live.length} frames packed into ${AW}x${AH}, ${((P.length+M.length)/1024).toFixed(1)} KB. Updated index.html and art/preview.html.`);return true}
const safe=()=>{try{return build()}catch(e){console.error('ERROR '+e.message);return false}};
if(!safe())process.exitCode=1;
if(has('--watch')){let t;console.log('Watching art/ …');for(const d of ['art/src/','art/'])fs.watch(at(d),(_,f)=>{if(/\.(ase|aseprite)$|spec\.json$/.test(f||'')){clearTimeout(t);t=setTimeout(safe,250)}})}
