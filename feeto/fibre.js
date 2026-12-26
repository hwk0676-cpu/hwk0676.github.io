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

// Satin stitches suspended directly on the model surface. Combine the stitches
// into one indexed mesh per pair of embroidered faces for the WebGL renderer.
const tau=Math.PI*2
export function daisies(surface,accent,large){
 const positions=[],idx=[],colors=[],circ=large?6:4,samples=large?9:6
 const trim=new T.Color(accent),center=new T.Color(0xffb72a)
 function yarn(points,col,r){
  const start=positions.length/3
  for(let k=0;k<points.length;k++){
   const p=points[k],tan=points[Math.min(points.length-1,k+1)].clone().sub(points[Math.max(k-1,0)]).normalize()
   const side=new T.Vector3(-tan.y,tan.x,0).normalize(),out=new T.Vector3().crossVectors(tan,side)
   for(let j=0;j<circ;j++){
    const phi=tau*j/circ
    const q=p.clone().addScaledVector(side,Math.cos(phi)*r).addScaledVector(out,Math.sin(phi)*r)
    positions.push(q.x,q.y,q.z)
    colors.push(col.r,col.g,col.b)
    const a=start+k*circ+j,b=start+k*circ+(j+1)%circ
    if(k)idx.push(a-circ,b-circ,a,b-circ,b,a)
   }
  }
 }
 for(const sign of [-1]){
  const stitch=(x,y,z)=>{
   const a=(sign>0?1.4:4.94)+x/4.042
   const f=surface(a,0,8.46+y)
   f.x+=Math.cos(a)*z;f.z+=Math.sin(a)*z;return f
  }
  const count=large?21:13
  for(let pet=0;pet<6;pet++){
   const theta=pet*tau/6+.18,c=Math.cos(theta),s=Math.sin(theta),length=1.475+.036*Math.sin(7*pet)
   for(let row=0;row<count;row++){
    const t=(row+.5)/count,w=.516*Math.sqrt(1-(2*t-1)**2)*(.84+.21*t),r=.268+t*length,pts=[]
    for(let k=0;k<=samples;k++){
     let u=k/samples*2-1,q=r+.058*(1-u*u)
     pts.push(stitch(c*q-s*w*u,s*q+c*w*u,.022+(.174+.04*Math.sin(4*t))*Math.sqrt(1-u*u)*Math.sin(t*Math.PI)**.42))
    }
    yarn(pts,trim.clone().multiplyScalar(.91+.1*Math.sin(12.7*row)),.70*length/count)
   }
  }
  for(let row=-7;row<=7;row++){
   const x=row*.063,w=Math.sqrt(.244-x*x),pts=[]
   for(let j=0;j<=samples;j++){
    const t=j/samples*2-1
    pts.push(stitch(x,w*t,.192+.204*Math.sqrt(Math.max(0,1-(x*x+w*w*t*t)/.244))))
   }
   yarn(pts,center,.048)
  }
 }
 const g=new T.BufferGeometry();g.setIndex(idx)
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.77,side:T.DoubleSide}))
 m.name='Embroidery • satin stitch';m.userData.cotton=true
 return m
}
