import {milestoneX} from './events.js'
import * as T from './vendor/three.module.min.js'
// Soft penumbrae under small display pieces supplement the vertex lighting on large flat surfaces.
export function shadowKit({store,front,logo,makers,map,archive}){
 const size=128,shade=new Uint8Array(size*size*4)
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  let x=i/64-1,y=j/64-1
  const v=Math.exp(-4.86*(x*x+y*y))
  shade.set([255,255,255,Math.round(255*v)],(j*size+i)*4)
 }
 const tex=new T.DataTexture(shade,size,size)
 tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 const geometry=new T.PlaneGeometry()
 const shadow=(g,x,y,z,w,h,a=.54)=>{
  const mat=new T.MeshBasicMaterial({color:0x492a20,map:tex,transparent:true,opacity:a,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  const decal=new T.Mesh(geometry,mat)
  decal.rotation.x=-Math.PI/2;decal.position.set(x,y,z)
  decal.scale.set(w,h,1);decal.renderOrder=-2;g.add(decal)
 }
 for(let s of [-1,1]){
  const x=s*.824,y=s<0?1.557:1.397
  shadow(store,x-.254,y,.335,1.082,.783,.29)
  shadow(store,x-.074,y,.242,1.169,.824,.114)
  shadow(store,x+.302,y,.128,.45,.384,.42)
  shadow(store,x+.081,1.23,.164,2.41,2.13,.22)
  shadow(store,s*1.869,1.233,.228,1.145,1.138,.29)
  shadow(store,s*3.609,.073,-1.35,2.65,2.67,.63)
  for(let [tx,tz] of [[2.714,5.65],[4.63,6.13],[5.22,6.49],[6.646,7.944]]){
   shadow(front,tx*s+.186,.068,tz-.12,2.62,1.82,.56)
  }
  shadow(makers,s*4.476,.096,-.595,2.85,2.26,.51)
 }
 for(let i=0;i<8;i++){
   shadow(archive,milestoneX(i),2.12,-1.818,1.89,1.785,.42)
   shadow(archive,milestoneX(i),2.232,-1.818,1.186,1.03,.37)
 }
 shadow(logo,1.965,1.012,-1.18,2.241,1.375,.339)
 shadow(store,.17,.073,.11,8.4,4.95,.23)
 shadow(front,-3.32,.068,6.766,1.572,1.408,.68)
 shadow(front,3.58,.065,6.856,3.855,.836,.58)
 shadow(map,.193,-.078,.22,15,12.3,.24)
}
