import * as T from './vendor/three.module.min.js'

// One continuous leg of the knit, as two oblique loops. Z encodes which stitch
// passes over the previous course. The same relief drives albedo, normal and roughness.
let cache
export function jersey(){
 if(cache)return cache
 const W=384,S=48,n=W/S,sz=W*W,layer=new Float32Array(sz),nm=new Uint8Array(sz*4),col=new Uint8Array(sz*4)
 const at=(x,y)=>(x+W)%W+W*((y+W)%W)
 let seed=721
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  let phase=6*rnd(),ox=rnd()*.028
  for(let dir of [-1,1])for(let k=0;k<=50;k++){
   const t=k/50
   const x=(i+.5+dir*(.022+.408*t+.052*Math.sin(4*t))+ox)*S
   const y=(j-.16+t*1.26)*S
   const r=(.235+.018*Math.sin(18*t+phase))*S
   for(let a=Math.floor(x-r);a<x+r;a++)for(let b=Math.floor(y-r);b<y+r;b++){
    let dx=a-x,dy=b-y,q=(dx*dx+dy*dy)/(r*r)
    if(q>=1)continue
    const key=at(a,b),height=.12+.35*Math.sin(Math.PI*t)+.57*Math.sqrt(1-q)+.061*Math.cos(.95*dx+dir*t*19+phase)
    layer[key]=Math.max(layer[key],height)
   }
  }
 }
 for(let k=0;k<sz;k++)layer[k]+=(rnd()-.5)*.1
 for(let a=0;a<W;a++)for(let b=0;b<W;b++){
  const k=at(a,b)
  const dx=(layer[at(a-2,b)]-layer[at(a+2,b)])*2.9,dy=(layer[at(a,b-2)]-layer[at(a,b+2)])*2.9
  const l=127/Math.hypot(dx,dy,1),v=Math.max(.09,layer[k])
  nm.set([128+dx*l,128+dy*l,128+l,255],4*k)
  let c=Math.min(255,84+169*v+28*(rnd()-.5))
  col.set([c,c,c,255],4*k)
 }
 const tile=a=>{
  let m=new T.DataTexture(a,W,W,T.RGBAFormat)
  m.wrapS=m.wrapT=T.RepeatWrapping;m.generateMipmaps=true;m.anisotropy=4
  m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter;m.needsUpdate=true
  return m
 }
 cache={map:tile(col),roughnessMap:tile(col),normalMap:tile(nm)}
 return cache
}
