import {workshop} from './looms.js'
import {chronicle} from './chronicle.js'
import {signature} from './signature.js'
import {registry} from './registry.js'
import * as T from './vendor/three.module.min.js'

export function galleryKit({b,mesh,plate,thread,sock,yarn,cyl}){
 const unit=new T.BoxGeometry(),orb=new T.SphereGeometry(1,18,12)
 const group=(g,x=0,y=0,z=0)=>{let r=new T.Group();r.position.set(x,y,z);g.add(r);return r}
 const finish=(m,s=-5)=>{m.userData.surface=s;return m}
 const wood=(...a)=>finish(b(...a),-2)
 const metal=(...a)=>finish(cyl(...a))
 const bar=(g,x,y,z,w,h,d,c,s=-2)=>finish(mesh(g,unit,c,x,y,z,w,h,d),s)
 const ball=(g,x,y,z,r,c,s=-5)=>finish(mesh(g,orb,c,x,y,z,r,r,r),s)
 const ring=(g,x,y,z,r,t,c,n=64)=>finish(mesh(g,new T.TorusGeometry(r,t,8,n),c,x,y,z))
 const disk=(g,x,y,z,r,d,c,s=-5)=>{
   const m=finish(mesh(g,new T.CylinderGeometry(r,r,d,64),c,x,y,z),s)
   m.rotation.x=Math.PI/2;return m
 }
 const animate=(o,name,fn)=>{o.name=name;o.userData.animate=fn;return o}
 const {machine,pedestal,cone,lamp}=workshop({mesh,b,group,thread,plate,bar,metal,animate})
 const gold=0xdda85c,oak=0xb47344,cream=0xffedd4
 // A lit recess with a stepped walnut surround, brass reveal and concealed light strip.
 function frame(w,c){
  const g=new T.Group()
  wood(g,0,2.6,-3.222,w,5.2,.23,c)
  for(const side of [-1,1]){
   const x=side*(w/2-.126)
   wood(g,x,2.6,-2.868,.228,5.18,.65,0x855637)
   for(let j=0;j<4;j++)bar(g,x+side*(j-1.5)*.056,2.6,-2.519,.043,5.14,.052,j===0?gold:oak,j===0?-5:-2)
   bar(g,x-side*.145,2.59,-2.868,.021,4.89,.12,cream,-9)
  }
  for(let i=0;i<3;i++)wood(g,0,5.075+i*.084,-2.879,w+i*.105,.083,.822+.057*i,i===1?gold:oak)
  bar(g,0,4.999,-2.646,w-.58,.046,.111,cream,-9)
  bar(g,0,.126,-2.886,w,.12,.67,gold,-5)
  for(const x of [-.35,0,.35]){
    const h=group(g,x*w,0,0)
    metal(h,0,5.236,-2.193,.017,.713,gold).rotation.x=1.752
    metal(h,0,5.132,-1.851,.092,.221,0x203d3b)
    metal(h,0,5.04,-1.851,.105,.038,gold)
    metal(h,0,5.01,-1.851,.088,.031,cream).userData.surface=-9
  }
  return g
 }
 const kit={wood,metal,bar,plate,sock,thread,mesh,group,finish,ball,ring,disk,animate,frame,machine,cone,pedestal,yarn}
 const archive=chronicle(kit),identity=signature(kit),makers=registry(kit)
 for(const child of makers.children)child.position.z+=.64
 for(const child of identity.children)child.position.z+=.514
 return [archive,identity,makers]
}
