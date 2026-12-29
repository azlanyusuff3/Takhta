import * as T from './src/vendor/three.js';
import {build,pose} from './src/render/model.js';
import {DEFAULT_LOOK} from './src/data/people.js';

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
// Curved, tapered locks with a raised centre and swept tips.
function curl(h,x,y,z,dx,dy,dz,width,color) {
  const geometry=cached([x,y,z,dx,dy,dz,width].join(','),()=>{
    const vertices=[], indices=[];
    for(let i=0;i<=18;i++){
      const t=i/18, bend=Math.sin(Math.PI*t), radius=width*(.02+.98*Math.sin(Math.PI*(.12+.88*t)));
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6, side=radius*Math.cos(a);
        vertices.push(dx*t-.035*bend-side*dy/.24,dy*t+.035*bend+side*dx/.24,dz*t+.055*bend+radius*.64*Math.sin(a));
        const k=i*12+j, next=i*12+(j+1)%12;
        if(i) indices.push(k-12,next-12,k,next-12,next,k);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setIndex(indices); g.computeVertexNormals(); return g;
  });
  mesh(h,geometry,color,x,y,z);
}
export function hero(wear) {
  const p=build({ancestry:'beastkin',look:{...DEFAULT_LOOK,tint:1},wear});
  const h=p.head, gold=0xf3b551, cocoa=0x492637;
  p.root.traverse(o=>{
    if(!o.material?.isMeshToonMaterial)return;
    const hex=o.material.color.getHex();
    const palette={0xc8402e:0x537329,0x64823c:0x648729,0x7f9c4e:0x99ae43,0x5b3b28:0x422631,0x86552f:0x95512c,0x5a4d55:0x323048};
    if(palette[hex]){const source=o.material;o.material=cached(source,()=>{const m=source.clone();m.color.setHex(palette[hex]);return m});}
  });
  h.scale.setScalar(1.12);
  h.position.y=.84;
  if(wear.head){
    trim(h,gold,0,.015,.255,.366,.006);
    for(let i=0;i<42;i++){
      const a=i*Math.PI/21;
      oval(h,0xffdc86,.36*Math.cos(a),.015+.36*Math.sin(a),.258,.011,.003,.004).rotation.z=a+Math.PI/2;
    }
    for(let i=-3;i<=3;i++){
      const x=i*.076;
      curl(h,x*.72,.268,.305-x*x,x<0?-.115:.094,-.22+Math.abs(x)*.13,.12-x*x,.076,i%2?0x56302b:0x42232a);
    }
    for(const s of [-1,1]){
      curl(h,s*.25,.165,.216,s*.075,-.29,.022,.066,cocoa);
      oval(p.body,0x608129,0,.375,.075,.234,.068,.19).rotation.z=s*.16;
    }
  }
  p.legs.forEach(([leg,shin,foot],i)=>{
    leg.position.x=(i?1:-1)*.135;
    if(wear.boots){
      oval(foot,0x7d4126,0,-.026,.115,.105,.079,.117);
      trim(foot,0xc5833e,0,-.072,.06,.102,.009).scale.set(1,1.48,1);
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
  if(wear.torso==='tunic_worn'){
    for(const s of [-1,1]) for(let i=0;i<5;i++)
      oval(p.body,0xeaa74f,.045*s,.13+i*.04,.175,.006,.009,.006);
  }
  // Enlarge the painted eyes and eyebrows together on the face mask.
  const face=p.setFace;
  p.setFace=blink=>{
    face(blink);
    const original=p.face.material;
    p.face.material=cached(original,()=>{
      const m=original.clone(); m.map=original.map.clone();
      m.map.repeat.set(.87,.84); m.map.offset.set(.065,.068); m.map.needsUpdate=true;
      return m;
    });
  };
  pose(p,'idle');
  return p;
}
