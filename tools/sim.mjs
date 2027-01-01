// The game's own rules without the drawing, for checking levels from the command line.
import {readFileSync} from 'node:fs';
const ROOT=new URL('..',import.meta.url);
export function loadSim(file=new URL('index.html',ROOT)){
  const s=readFileSync(file,'utf8'),a=s.indexOf('/* ───────── movement values'),b=s.indexOf('/* ───────── sound');
  const body=s.slice(a,b).replace("load('mm-feel',FD)",'{...FD}');
  return new Function(`const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sgn=Math.sign,abs=Math.abs,PI=Math.PI;
    const toward=(v,t,d)=>v<t?Math.min(v+d,t):Math.max(v-d,t);const FX={};${body}
    quiet=true;return {get S(){return S},set S(v){S=v},step,cloneS,newRun,respawn,useLevel,LEVELS,T,F,tile,isS,get W(){return W},get H(){return H},get LV(){return LV},get CP(){return CP},get GOAL(){return GOAL},get BEAMS(){return BEAMS},hash:()=>JSON.stringify([S.p.x,S.p.y,S.p.hp,S.t,S.cp,S.win,S.deaths,S.notes,S.en.map(e=>[e.x,e.y,e.hp])])}`)();
}
export async function findLevel(sim,ref){ // an id from the game, or a path to a .mjs file whose default export is a level
  if(/\.mjs$/.test(ref)){const {pathToFileURL}=await import('node:url');const l=(await import(pathToFileURL(ref).href)).default;return l}
  const l=sim.LEVELS.find(l=>l.id===ref);if(!l)throw Error('no level '+ref);return l}
/* A run is a list of [x, y, jumpHeld, actHeld, jump, act, swap, ticks]; jump, act and swap apply to the first tick only. */
export function play(sim,run){for(const [x,y,jh,ah,j,a,sw,n] of run)for(let k=0;k<n&&!sim.S.win;k++)sim.step({x,y,jumpHeld:!!jh,actHeld:!!ah,jump:k?0:j,act:k?0:a,swap:k?-1:sw})}
