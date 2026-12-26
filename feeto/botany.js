import {streetTree} from './landscape.js'
import * as T from './vendor/three.module.min.js'
const tau=Math.PI*2,blades=new Map()
function leaf(fine=false,curve=.43){
 const key=fine+':'+curve
 if(blades.has(key))return blades.get(key)
 const p=[],ids=[],m=fine?9:4,n=fine?4:2
 for(let j=0;j<=m;j++){
  const t=j/m
  for(let i=0;i<=n;i++){
   const u=2*i/n-1,width=Math.max(.014,Math.sin(Math.PI*t)**.72)*(.21+.116*t)
   p.push(width*u+.034*Math.sin(t*5),t,curve*t*t+.069*Math.abs(u)*Math.sin(t*3.142)+.013*Math.sin(11*t+u))
   if(i&&j){
    const k=j*(n+1)+i,a=k-n-2
    ids.push(a,a+1,k,a,k,k-1)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ids);g.computeVertexNormals()
 const pos=g.attributes.position.array,nor=g.attributes.normal.array,doubled=new T.BufferGeometry()
 doubled.setAttribute('position',new T.Float32BufferAttribute([...pos,...pos],3))
 doubled.setAttribute('normal',new T.Float32BufferAttribute([...nor,...Array.from(nor,v=>-v)],3))
 doubled.setIndex([...ids,...ids.slice().reverse().map(i=>i+pos.length/3)])
 blades.set(key,doubled);return doubled
}
export function nursery({turn,skin,group,mesh,beam,rim,drum,bead,thread}){
 let seed=77117
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const greens=[0x42765a,0x6c995a,0x839b55,0x527744,0x95aa60,0x496f46,0x9aac6a]
 function plant(g,x,y,z,k,flowers=false){
  const pot=group(g,x,y,z);pot.scale.setScalar(k)
  const clay=x>0?0xba7453:0xc6815c
  turn(pot,0,0,0,[[0,0],[.239,0],[.26,.012],[.271,.034],[.272,.061],[.295,.089],[.348,.476],[.36,.497],[.376,.51],[.378,.573],[.37,.597],[.357,.6],[.334,.59],[.329,.566],[.325,.487],[.313,.438],[0,.438]],clay,-3)
  rim(pot,0,.116,0,.298,.008,0xd7a285,-3)
  rim(pot,0,.551,0,.377,.008,0xf6cf9f,-3)
  drum(pot,0,.52,0,.325,.04,0x503d2a,-3)
  for(let i=0;i<23;i++){
   const a=i*2.3999,d=.45+rand()*.254,c=greens[i%greens.length]
   const l=skin(mesh(pot,leaf(k>=1,.36+(.13*(i%3))),c,Math.sin(a)*.14,.526,Math.cos(a)*.14,d*.79,d,d),-8)
   l.rotation.set(.092+(i%7)*.189,a,.24*Math.sin(a*8),'YXZ')
   if(k>=1&&i%3===1){
    const vein=group(pot,l.position.x,.538,l.position.z);vein.rotation.copy(l.rotation)
    thread(vein,[[0,0,0],[.017,.32*d,d*.047],[0,.622*d,d*.201],[-.018,.97*d,d*(.36+.13*(i%3))+.012]],.0038,0x8eab65)
   }
  }
  if(flowers)for(let i=0;i<7;i++){
   const a=i*2.4,b=Math.sin(a)*.382,d=Math.cos(a)*.369,h=1.032+rand()*.42
   thread(pot,[[0,.54,0],[b*.47,.791,d*.47],[b*.87,h-.14,d*.87],[b,h,d]],.011,0x4d7541)
   const head=group(pot,b,h,d);head.rotation.set(-.22-rand()*.78,.49*Math.sin(a),a)
   for(let j=0;j<9;j++){
    const q=j*tau/9
    const m=bead(head,.061*Math.cos(q),.061*Math.sin(q),.011,.057,.023,.014,[0xfff7e3,0xf3a289,0xffdd81,0xfbe9c9][i%4],-4)
    m.rotation.set(-.136,.123,q)
   }
   bead(head,0,0,.023,.039,.039,.021,0xdd9b34,-7)
  }
  return pot
 }
 function tree(g,side){
  const p=group(g,side*6.61,.061,7.91)
  turn(p,0,0,0,[[0,0],[.816,0],[.886,.044],[.886,.219],[.869,.237],[.755,.236],[.755,.034],[0,.029]],0xb59c7e,-3)
  drum(p,0,.118,0,.75,.142,0x5a4833,-3)
  streetTree(p,side)
 }
 return {plant,tree}
}
