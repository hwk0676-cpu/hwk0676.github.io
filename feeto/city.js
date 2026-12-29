import {vehicles} from './vehicles.js'
import {tools,shophouses,glass,tiles,brick,asphalt} from './quarter.js'
import {roads} from './roads.js'
import {parks,mountains} from './landscape.js'
import {jersey} from './fibre.js'
import * as T from './vendor/three.module.min.js'
import districts from './districts.js'
const green=0x639067,cream=0xffedce
const dobongTeal=0x135953,pinOrange=0xf05635
export function neighborhood({g,mesh,b,cyl,plate}){
 const panel=new T.BoxGeometry()
 const slab=(group,x,y,z,w,h,d,c)=>mesh(group,panel,c,x,y,z,w,h,d)
 let seed=54
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const park=parks(g)
 function tree(x,z,h){
  park.plant(x,z,h,rand())
  // Preserve the layout generator's position for the next building.
  rand();rand()
 }
 const kit=tools(mesh,plate)
 function block(x,z,w,d,h,factory=false){
  const {slab:S,group,rod:R,label}=kit
  const p=group(g,x,0,z)
  const tone=[0xb76952,0xcebd9d,0xc79679,0xe3ceb0,0xbcb6a7][Math.floor(rand()*5)]
  const id=Math.abs(Math.floor(x*19+z*1.76)),near=Math.abs(x)===23
  const material=id%4<2?brick:tiles
  const storeys=Math.max(2,Math.floor(h/1.59)),level=h/storeys
  const panel=0xe6e0ce,ink=0x46504d
  b(p,0,h/2,0,w,h,d,tone).userData.surface=material
  S(p,0,h+.038,0,w+.178,.154,d+.177,panel,-3)
  S(p,0,h+.13,0,w-.167,.089,d-.167,[0x4b827b,0x64827a,0x739180,0x978e7d][id%4],-3)
  for(let s of [-1,1]){
   S(p,s*(w/2-.036),h+.212,0,.077,.21,d,panel)
   S(p,0,h+.212,s*(d/2-.036),w,.21,.073,panel)
  }
  if(factory){
   for(let j=-1;j<2;j++){
    const roof=S(p,j*w/3,h+.354,0,w*.306,.068,d*.847,0x527575)
    roof.rotation.z=.205
    S(p,j*w/3,h+.247,0,w*.284,.179,d*.82,0xcbdbd6)
    for(let v of [-1,1])S(p,j*w/3,h+.41,v*.173*d,w*.297,.041,.057,0xb4b7b2).rotation.z=.205
   }
  }else{
   S(p,-w*.18,h+.49,-d*.168,w*.399,.763,d*.357,tone,material)
   S(p,-w*.18,h+.894,-d*.168,w*.435,.09,d*.396,panel)
   S(p,-w*.183,h+.477,.021,w*.16,.59,.063,0x5f7676)
   for(let k=0;k<2;k++){
    S(p,w*.237,h+.364,k*.866,.77,.38,.641,0xddd6bc)
    S(p,w*.237,h+.569,k*.866,.507,.047,.489,0x6d7773)
   }
  }
  for(let j=0;j<2;j++){
   const xx=-w*.304+j*.397,zz=d*.309
   R(p,[xx,h+.156,zz],[xx,h+.833,zz],.079,ink,0,6)
   R(p,[xx,h+.767,zz],[xx,h+.875,zz],.133,0xb4b7b2,0,6)
  }
  const directions=near?[0,-Math.sign(x),Math.sign(x),2]:[0,-1,1,2]
  for(const face of directions){
   const wall=group(p,0,0,0,face*Math.PI/2),side=Math.abs(face)===1
   const W=side?d:w,Z=(side?w:d)/2
   const n=side?2:3
   const style=(id+face+5)%3
   for(let j=0;j<storeys;j++){
    const row=group(wall,0,j*level,Z)
    if(j===0&&(face===0||(near&&face===-Math.sign(x)))){
     const trim=[0x315659,0x495579,0x793c37,0xb07744][id%4]
     S(row,0,level*.422,.036,W*.801,level*.739,.091,0x365967,glass)
     for(let i=-1;i<=1;i++)S(row,W*.211*i,level*.42,.097,.029,level*.723,.057,panel)
     S(row,0,level*.892,.087,W*.925,level*.207,.203,trim)
     if(near)label(row,['편 직','원 단','세 탁','인 쇄','공 방','수 선'][id%6],0,level*.895,.202,W*.746,level*.201)
     continue
    }
    const y=level*.511
    for(let i=0;i<n;i++){
     const xx=(i-(n-1)*.5)*(W*.836/n),ww=W*(style===1?.69:.619)/n
     S(row,xx,y,.022,ww+.084,level*.632,.08,style===1?ink:panel)
     S(row,xx,y,.074,ww,level*.561,.043,[0x527382,0x364f5b,0x649094][(id+i+j)%3],glass)
     S(row,xx,y+level*.095,.113,ww,.051,.038,panel)
     if(near||face===0)S(row,xx,y,.123,.039,level*.568,.034,style===1?ink:panel)
    }
    S(row,0,level*.177,.056,W*.921,.076,.184,panel)
    if(near&&j===1){
     for(const k of [.24,.47,.68])S(row,0,k,.23,W*.948,.035,.039,ink)
     for(let k=-7;k<=7;k++)S(row,k*.065*W,.467,.23,.023,.592,.026,ink)
    }
   }
   if(near||face===0)S(wall,-W*.45,h*.497,Z+.096,.066,h,.076,0x8f8071)
  }
 }
 // Turned edge of the scale model, street markings and workshop lanes.
 for(const [w,h,y,c] of [[40.5,.855,-1.14,0x996040],[40.67,.175,-.53,0xe2ab6a],[40.56,.301,-.365,0x95ac79]]){
  let p=new T.Shape(),d=42.07,k=3.44
  p.moveTo(-w+k,-d);p.lineTo(w-k,-d);p.quadraticCurveTo(w,-d,w,-d+k);p.lineTo(w,d-k)
  p.quadraticCurveTo(w,d,w-k,d);p.lineTo(-w+k,d);p.quadraticCurveTo(-w,d,-w,d-k)
  p.lineTo(-w,-d+k);p.quadraticCurveTo(-w,-d,-w+k,-d)
  const plinth=mesh(g,new T.ExtrudeGeometry(p,{depth:h,bevelThickness:.044,bevelSize:.047,bevelSegments:2}),c,0,y-h*.5,0)
  plinth.rotation.x=-Math.PI/2;plinth.position.z=-3.2
 }
 for(let z of [-28,-17,-7.5,29]){
  slab(g,0,-.124,z,80,.076,2.846,0x626468).userData.surface=asphalt
  for(let j=-19;j<=19;j++)slab(g,j*2,-.077,z,1.971,.017,.059,0xd9a146)
 }
 for(let x of [-31.5,31.5]){
  slab(g,x,-.121,0,2.573,.098,76,0x676867).userData.surface=asphalt
 }

 for(const x of [-31.5,31.5]){
   for(let i=-18;i<19;i++)slab(g,x,-.063,2*i,.063,.013,1.977,0xe7b646)
   for(const z of [-17,-7.5,29])for(let j=-2;j<=2;j++){
    slab(g,x+j*.45,-.061,z+1.976,.256,.023,.86,cream)
    slab(g,x+Math.sign(x)*1.981,-.061,z+j*.45,.86,.023,.254,cream)
   }
 }
 for(const x of [-17.5,17.5]){
  for(const z of [-17.859,28.788])slab(g,x,-.121,z,2.13,.088,18.846,0x818482)
 }
 for(let z of [-23,-12,24,34])for(let i=-5;i<=5;i++){
  const x=i*7,h=2.95+rand()*4.1
  if(z>19&&Math.abs(x)<19)continue
  slab(g,x,-.103,z,4.66,.206,7.18,0xd1bda2)
  block(x,z,3.5+rand()*.721,4.34,h,i%3===0)
  tree(x-1.391,z+2.982,2.121+rand())
 }
 for(let x of [-23.64,23.64])for(let [j,z] of [-3.2,2.124,7.476].entries()){
   slab(g,x,-.071,z,5.52,.142,5.31,0xcaba9d)
   block(x,z,4.876,4.688,[5.974,7.695,5.581][j],j===0)
 }
 for(let i=0;i<20;i++){
  let x=-31+i*3.171
  if(Math.abs(x)>12)tree(x,19.53,2.65+rand())
 }

 for(let side of [-1,1]){
  for(let j=0;j<9;j++){
   const x=side*(1.54+j*1.76)
   for(let z of [21.8,26.2,31.6,36.39])if(rand()>.23)tree(x,z+rand()*.41,1.58+rand()*2.21)
  }
  for(let z of [24,34]){
   slab(g,side*8.11,-.134,z,16.28,.101,1.421,0xe7caa5)
   slab(g,side*12.561,-.116,z,1.12,.128,7.46,0xd3be97)
   for(let x of [3.8,9.21]){
    slab(g,side*x,.168,z+.907,1.485,.16,.412,0xab603d)
    for(let dx of [-.515,.515])slab(g,side*x+dx,-.024,z+.907,.122,.289,.283,0x364b44)
   }
  }
  for(let z of [-5,-1,3,6.5,9.62,18.99])tree(side*(33.78+rand()*2),z,3.02+2.3*rand())
 }
 for(let z of [24,34])cyl(g,0,-.07,z,1.978,.217,cream)
 for(let z of [24,34])cyl(g,0,.041,z,1.699,.103,0x70b4c6)
 shophouses(g,kit)
 roads(g,kit)
 vehicles(g,kit)
 park.finish()
 mountains(g)
}
// Stitch the lifted patch at constant arc length, including along the small notches.
function runningStitch(child,pts){
 const ring=pts.slice(0,-1).map(([x,y])=>new T.Vector2(x,y))
 let length=0
 const path=ring.map((p,i)=>{
  const prev=ring[(i+ring.length-1)%ring.length],next=ring[(i+1)%ring.length]
  const dir=next.clone().sub(prev).normalize()
  return p.clone().addScaledVector(new T.Vector2(dir.y,-dir.x),.044)
 })
 const seg=path.map((p,i)=>{
  const next=path[(i+1)%path.length],d=next.distanceTo(p),start=length
  length+=d;return {p,next,d,start}
 })
 function sample(x){
  const v=seg.find(s=>s.d+s.start>=x)||seg.at(-1)
  return v.p.clone().lerp(v.next,(x-v.start)/v.d)
 }
 const n=Math.round(length/.076)
 const xyz=[],faces=[]
 for(let j=0;j<n;j++){
   let a=sample((j+.118)*length/n),b=sample((j+.882)*length/n)
   const dir=b.clone().sub(a).normalize()
   for(let k=0;k<=4;k++){
     const p=a.clone().lerp(b,k/4),r=(k===0||k===4)?.003:.0064
     for(let i=0;i<6;i++){
      const t=i*Math.PI/3,h=Math.cos(t)*r
      xyz.push(p.x+h*dir.y,p.y-h*dir.x,.253+.005*Math.sin(Math.PI*k/4)+r*Math.sin(t))
      if(k>0){
       const u=(5*j+k)*6+i,v=(5*j+k)*6+(i+1)%6
       faces.push(u-6,u,v,v,v-6,u-6)
      }
     }
   }
 }
 const geo=new T.BufferGeometry();geo.setIndex(faces);geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.computeVertexNormals()
 child.add(new T.Mesh(geo,new T.MeshStandardMaterial({color:0xffdfbf,side:T.DoubleSide})))
}
export function seoul({map,mesh,plate,thread,gl}){
 map.position.set(-51.68,-10,153.14);map.scale.setScalar(38)
 let db
 const pear=[0x88aa98,0xa6c2ad,0xbdc6a2,0xb8cdb9,0x9fc3b6]
 districts.forEach(([name,pts],i)=>{
  const shape=new T.Shape(pts.map(p=>new T.Vector2(...p))),hot=name==='도봉구'
  const fabric=hot?dobongTeal:pear[i%5]
  const m=mesh(map,new T.ExtrudeGeometry(shape,{depth:.238,bevelEnabled:true,bevelThickness:.014,bevelSize:.008,bevelSegments:2}),fabric,0,0,0)
  m.rotation.x=-Math.PI/2;m.name=name
  if(gl){
   const uv=m.geometry.attributes.uv
   for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*5.42,uv.getY(j)*5.42)
   m.material=new T.MeshStandardMaterial({color:fabric,...jersey(),normalScale:new T.Vector2(.619,.619),roughness:1})
  }
  if(hot){
   db=m
   runningStitch(m,pts)
   if(gl)for(let j=0;j<4;j++){
     const edge=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({transparent:true,opacity:.086,depthWrite:false,color:0x412215}))
     edge.rotation.x=-Math.PI*.5;edge.position.set(.036+j*.021,.285,-.003+j*.033);map.add(edge);edge.visible=false;edge.name="Stitch shadow"
   }
  }
  const pts3=pts.map(([x,y])=>new T.Vector3(x,y,.26))
  const border=new T.LineLoop(new T.BufferGeometry().setFromPoints(pts3),new T.LineBasicMaterial({color:0xfff7e8}))
  m.add(border)
  const bottom=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color:0x4a3422,transparent:true,opacity:.16,depthWrite:false}))
  bottom.rotation.x=-Math.PI/2;bottom.position.set(.073,-.023,.113);map.add(bottom)
 })
 const pin=new T.Group();map.add(pin);pin.position.set(1.36,1,-4.03)
 const face=new T.Group();pin.add(face);face.rotation.x=-1.374
 const drop=new T.Shape()
 drop.moveTo(0,0);drop.bezierCurveTo(-.04,.088,-.299,.233,-.299,.465)
 drop.bezierCurveTo(-.299,.854,.299,.854,.299,.465);drop.bezierCurveTo(.299,.233,.04,.088,0,0)
 const hole=new T.Path();hole.absarc(0,.463,.15,0,Math.PI*2,true);drop.holes.push(hole)
 const marker=mesh(face,new T.ExtrudeGeometry(drop,{depth:.081,bevelSegments:4,bevelSize:.018,bevelThickness:.014,curveSegments:40}),pinOrange,0,0,.027)
 const center=mesh(face,new T.CylinderGeometry(.156,.156,.048,64),0xfff7e8,0,.463,.08)
 center.rotation.x=Math.PI/2
 if(gl){
  // Keep the flat face in brand orange and let the light catch the bevel.
  marker.material=[new T.MeshBasicMaterial({color:pinOrange,toneMapped:false,fog:false}),
   new T.MeshStandardMaterial({color:0xd94820,roughness:.55})]
  const shadow=new T.Mesh(new T.ShapeGeometry(drop),new T.MeshBasicMaterial({transparent:true,opacity:.29,depthWrite:false,color:0x092e2b}))
  shadow.rotation.x=-Math.PI/2;shadow.position.set(.047,-.013,.037);pin.add(shadow)
 }
 const label=plate(pin,'도봉구',-.011,.049,.349,.847,.279,{color:'#fff9ee'})
 label.rotation.x=-Math.PI/2
 return {pin,db}
}
