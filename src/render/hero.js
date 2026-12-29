import * as T from '../vendor/three.js';
import { parts } from './adventurer.js';
// Reuse the game skeleton, clothes and pose library. Never edit its cached materials.
const cache = new Map();
function cached(key, fn) {
  if (!cache.has(key)) cache.set(key,fn());
  return cache.get(key);
}
const mat = color => cached(color,()=>new T.MeshToonMaterial({color}));
function mesh(parent,geo,color,x,y,z) {
  const part = new T.Mesh(geo,mat(color));
  parent.add(part);
  part.position.set(x,y,z);
  return part;
}
export function oval(parent,color,x,y,z,a,b,c) {
  const o=mesh(parent,cached('round',()=>new T.SphereGeometry(1,24,16)),color,x,y,z);
  o.scale.set(a,b,c);
  return o;
}
function trim(parent,color,x,y,z,r,t) {
  return mesh(parent,cached([r,t].join('/'),()=>new T.TorusGeometry(r,t,8,40)),color,x,y,z);
}
export function dressHero(p,wear,{add,paint,hc,w,tall,cape,lock,hair,hair2}) {
  const h=p.head, gold=0xf3b551, cocoa=new T.Color(hc).multiplyScalar(.74).getHex();
  const fitted=(parent,id,color,x=0,y=0,z=0,sx=1)=>add(parent,part(id),brushed(paint(color)),[x,y,z],undefined,[sx,1,1]);
  if(wear.pack){
    for(const [id,color] of [['4Green',0x5d391d],['4LightGreen',0xe6ab6a],['4Gold',0xf5bd62],['4Brown',0x85502e]])
      fitted(p.body,id,color,0,.02,cape?-.254:-.127);
  }
  p.root.traverse(o=>{
    if(!o.material?.isMeshToonMaterial)return;
    const hex=o.material.color.getHex();
    const palette={0xc8402e:0x537329,0x64823c:0x648729,0x7f9c4e:0x99ae43,0x5b3b28:0x422631,0x86552f:0x95512c,0x5a4d55:0x323048};
    if(palette[hex]){const source=o.material;o.material=cached(source,()=>{const m=source.clone();m.color.setHex(palette[hex]);return m});}
  });
  h.scale.setScalar(1.08);
  h.position.y=.826;
  if(wear.head){
    const hood=h.children.find(o=>o.geometry?.parameters?.radius===.448);
    if(hood)hood.material=brushed(paint(0x98b540,0,1),true);
    trim(h,gold,0,.015,.255,.366,.006);
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12;
      oval(h,0xffdc86,.36*Math.cos(a),.015+.36*Math.sin(a),.258,.011,.003,.004).rotation.z=a+Math.PI/2;
    }
    oval(h,cocoa,0,.193,.261,.298,.117,.128);
    for(const [x,end,y] of [[-.16,-.333,.09],[-.085,-.279,.03],[.018,-.145,.035],[.023,.11,.047],[.11,.274,.04]]){
      const z=.417-end*end*1.26;
      add(h,lock([x,.315,.227],[x,.12,.502],[end,y,z],.097,.61,.48),hair);
      add(h,lock([x,.265,.344],[x,.135,.512],[end*.9,y+.038,z+.045],.012,.41),hair2,undefined,undefined,undefined,false);
    }
    for(const s of [-1,1]){
      add(h,lock([s*.21,.22,.24],[s*.405,.05,.235],[s*.284,-.16,.23],.074),hair);
      oval(p.body,0x608129,0,.375,.075,.234,.068,.19).rotation.z=s*.16;
    }
  }
  p.legs.forEach(([leg,shin,foot],i)=>{
    leg.position.x=(i?1:-1)*.13*w;
    if(wear.boots){
      oval(foot,tall?0x793c21:0x994d28,0,.003,0,.09,.113,.094);
      fitted(foot,'1Grey',tall?0x9b5031:0xc58450,0,0,0,i?1:-1);
      fitted(foot,'1Black',0x422537,0,0,0,i?1:-1);
      trim(foot,0xc5833e,0,-.075,.062,.103,.008).scale.set(1,1.56,1);
      foot.children.at(-1).rotation.x=Math.PI/2;
      trim(shin,0xb47534,0,-.105,0,.091,.022).rotation.x=Math.PI/2;
    }
  });
  for(const [arm,fore,hand] of p.arms){
    if(wear.hands){
      oval(hand,0x844523,0,0,0,.062,.069,.066);
      trim(fore,gold,0,-.13,0,.057,.009).rotation.x=Math.PI/2;
    }
  }
  if(wear.jewel) trim(p.arms[0][2],gold,0,0,.041,.054,.011).rotation.x=Math.PI/2;
  if(wear.off){
    const shield=p.arms[1][1].children.find(o=>o.isGroup&&o.rotation.y>1);
    if(shield){
      shield.rotation.y=1.05;
      shield.position.z=.06;
      shield.scale.setScalar(1.13);
      trim(shield,gold,0,0,.017,.19,.015);
      for(let i=0;i<8;i++) oval(shield,gold,.165*Math.sin(i*.7854),.165*Math.cos(i*.7854),.033,.011,.011,.011);
    }
  }
  if(wear.torso?.split(':')[0]==='tunic_worn'){
    fitted(p.body,'0Green',0xbb7246,0,0,0,w);
    fitted(p.body,'0LightGreen',0xf0aa60,0,0,0,w);
    for(const s of [-1,1]) for(let i=0;i<5;i++)
      oval(p.body,0xeaa74f,.045*s,.13+i*.04,.175,.006,.009,.006);
  }
  // Keep the player's painted face and blink state. Scale about the eye line.
  const face=p.setFace;
  p.setFace=blink=>{
    face(blink);
    const original=p.face.material;
    p.face.material=cached(original,()=>{
      const m=original.clone(); m.map=original.map.clone();
      m.map.repeat.set(.85,.85); m.map.offset.set(.075,.064); m.map.needsUpdate=true;
      return m;
    });
  };
}

function part(id){
  return cached(id,()=>{
    const [n,data]=parts[id], bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
    const view=new DataView(bytes.buffer), xyz=new Float32Array(n*3), uv=new Float32Array(n*2), indices=[];
    for(let i=0;i<n*3;i++)xyz[i]=view.getInt16(i*2,true)/10000;
    for(let i=0;i<n;i++){
      uv[i*2]=.5+xyz[i*3]*1.75;
      uv[i*2+1]=Math.min(1,Math.max(0,(xyz[i*3+1]+.11)*1.68));
    }
    for(let i=n*6;i<bytes.length;i+=2)indices.push(view.getUint16(i,true));
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();return g;
  });
}

// Soft edge light and short dry-brush strokes baked once per fabric.
function brushed(base,hood=false){
  return cached('cloth'+base.uuid,()=>{
    const c=document.createElement('canvas');c.width=c.height=256;
    const g=c.getContext('2d'),grad=g.createLinearGradient(0,0,0,256);
    const colors=hood?['#56613e','#bcbd68','#fff9ad','#f4e898','#8b8e51']:
      ['#9e7267','#ffd4ab','#ffefda','#dfb09a','#a47e69'];
    colors.forEach((s,i)=>grad.addColorStop(i/4,s));
    g.fillStyle=grad;g.fillRect(0,0,256,256);
    let seed=41;
    const rand=()=>(seed=seed*16807%2147483647)/2147483647;
    for(let i=0;i<820;i++){
      const x=rand()*256,y=rand()*256;
      g.strokeStyle=i%2?'#fff7ce21':'#42253b12';
      g.lineWidth=.6+2*rand();
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+4,y-3,x+11,y-rand()*5);g.stroke();
    }
    const m=base.clone();
    m.map=new T.CanvasTexture(c);m.map.colorSpace=T.SRGBColorSpace;
    return m;
  });
}
