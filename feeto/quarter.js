import * as T from './vendor/three.module.min.js'

// Narrow shop lots along Dobong-ro 156-gil. Background shops use generic trade
// names and are not a tenant directory. Units match the existing tour model.
export const ash=0x394248, zinc=0x98a3a3, ivory=0xf5ecd9, iron=0x343b3b
export const glass=-12, brick=-10, tiles=-11, asphalt=-13, enamel=-14, concrete=-3, chrome=-5
export function tools(mesh,plate){
 const block=new T.BoxGeometry(),pool=new Map()
 function shape(g,geo,x,y,z,c,s=0,w=1,h=1,d=1){
  const m=mesh(g,geo,c,x,y,z,w,h,d);m.userData.surface=s;return m
 }
 function group(g,x=0,y=0,z=0,angle=0){
  const a=new T.Group();a.position.set(x,y,z);a.rotation.y=angle;g.add(a);return a
 }
 function slab(g,x,y,z,w,h,d,c,s=0){return shape(g,block,x,y,z,c,s,w,h,d)}
 function rod(g,from,to,r,c,s=0,n=8,r2=r){
  const a=new T.Vector3(...from),b=new T.Vector3(...to),u=b.clone().sub(a),k=n+':'+(r2/r)
  if(!pool.has(k))pool.set(k,new T.CylinderGeometry(r2/r,1,1,n))
  const m=shape(g,pool.get(k),(a.x+b.x)*.5,(a.y+b.y)*.5,(a.z+b.z)*.5,c,s,r,u.length(),r)
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.normalize())
  return m
 }
 function loop(g,x,y,z,r,t,c,s=chrome,n=24){
  const k='t'+n+':'+t/r
  if(!pool.has(k))pool.set(k,new T.TorusGeometry(1,t/r,5,n))
  return shape(g,pool.get(k),x,y,z,c,s,r,r,r)
 }
 function label(g,str,x,y,z,w,h,c='#fff9e7'){
  return plate(g,str,x,y,z,w,h,{color:c,street:true})
 }
 return {shape,group,slab,rod,loop,label}
}
export function shophouses(g,a){
 const {shape,group,slab:S,rod:R,loop,label}=a
 const glassColors=[0x567880,0x345360,0x68858a,0x496673,0x69878d,0x476870]
 const sill=0xcac7bb
 function unit(p,x,y,z,u){
  const ac=group(p,x,y,z);ac.scale.setScalar(u)
  S(ac,0,0,0,.85,.538,.39,0xdeddd3,-3)
  S(ac,.249,0,.201,.261,.478,.026,0xd6d1c2)
  S(ac,.255,.154,.224,.163,.053,.022,0x368c9e)
  R(ac,[-.146,0,.185],[-.146,0,.214],.216,0x394445,0,20)
  for(let i=0;i<5;i++){
   const t=i*1.257
   S(ac,-.146+.095*Math.cos(t),.095*Math.sin(t),.222,.132,.071,.017,0x7f8887).rotation.z=t+.46
  }
  for(const r of [.083,.139,.184,.215])loop(ac,-.146,0,.237,r,.009,sill)
  for(const d of [-.31,.31]){
   S(ac,d,-.303,0,.038,.065,.47,zinc,chrome)
   R(ac,[d,-.488,-.18],[d,-.31,.177],.018,zinc)
  }
 }
 function windowBay(p,x,y,z,w,h,i,bars=false){
  const frame=i%3===0?0x544f49:0xe0dcd0
  const count=w>1.72?3:2
  S(p,x,y,z,w+.129,h+.127,.089,0x4c443e)
  S(p,x,y,z+.045,w+.079,h+.078,.092,frame)
  for(let j=0;j<count;j++){
   const dx=x-w/2+(j+.5)*w/count
   S(p,dx,y,z+.095,w/count-.047,h-.06,.035,glassColors[(i*3+j)%6],glass)
   if((j+i)%4===1){
    const hh=.18+.17*((i+1)%3)
    S(p,dx,y+h/2-hh/2-.03,z+.12,w/count-.053,hh,.011,0xc7c3ac)
    for(let k=0;k<hh/.055;k++)S(p,dx,y+h/2-.044-k*.055,z+.131,w/count-.062,.01,.013,0x968f84)
   }
  }
  S(p,x,y-h/2-.047,z+.095,w+.241,.079,.267,sill,-3)
  S(p,x,y+h*.5+.05,z+.07,w+.15,.069,.207,sill)
  if(i%2===1)S(p,x,y-h*.234,z+.133,w,.041,.038,frame)
  if(!bars)return
  const rail=group(p,x,y-h*.5,z+.337)
  for(const dy of [.065,.526,.602])S(rail,0,dy,0,w+.13,.028,.032,ash,chrome)
  for(let j=0;j<=10;j++)S(rail,(j/10-.5)*(w+.1),.32,0,.021,.533,.022,ash,chrome)
  for(const d of [-1,1])for(const dy of [.065,.602])S(rail,d*(w+.09)/2,dy,-.158,.029,.033,.339,ash,chrome)
 }
 function roof(p,w,h,d,i,c){
  const top=group(p,0,h,0)
  S(top,0,.024,0,w+.146,.124,d+.146,sill,-3)
  S(top,0,.09,0,w-.172,.047,d-.172,[0x66837b,0x80978a,0x578780][i%3],-3)
  for(const s of [-1,1]){
   S(top,0,.237,s*(d/2-.055),w,.34,.116,c,-3)
   S(top,0,.421,s*(d/2-.055),w+.096,.048,.198,0xcac6b9)
   S(top,s*(w/2-.052),.228,0,.116,.34,d,c,-3)
  }
  const cabin=group(top,(i%2?1:-1)*w*.19,0,-.19*d)
  S(cabin,0,.666,0,w*.424,1.16,1.67,c,i%2?brick:concrete)
  S(cabin,0,1.29,0,w*.474,.117,1.82,0xb9b6ab)
  S(cabin,0,.631,.85,.628,1.059,.054,0x536b6c)
  S(cabin,.2,.606,.884,.046,.117,.032,ivory)
  for(let j=0;j<2;j++){
   const x=(.11+j*.13)*w*(i%2?-1:1),z=-.22*d+j*.349
   R(top,[x,.12,z],[x,.77,z],.109,zinc,chrome,10)
   R(top,[x,.711,z],[x,.806,z],.171,0x747e7c,chrome,10)
   R(top,[x,.819,z],[x,.957,z],.192,sill,chrome,10,.034)
  }
  if(i%2===0){
   const x=w*.289
   R(top,[x,.14,.67],[x,1.729,.67],.022,ash)
   for(let j=0;j<4;j++)S(top,x,1.403+j*.091,.67,.72-.09*j,.017,.028,ash)
  }
 }
 function canopy(p,w,z,c,i){
  const shade=group(p,0,2.37,z)
  const stripes=13
  for(let j=0;j<stripes;j++){
   const x=(j-6)*w/stripes,cloth=i%3===1&&j%2?0xffedd2:c
   S(shade,x,-.153,.42,w/stripes+.002,.044,.92,cloth,-7).rotation.x=.355
   S(shade,x,-.408,.853,w/stripes-.004,.199,.032,cloth,-7)
   S(shade,x,-.478,.874,w/stripes,.018,.012,0xf3dbb7)
  }
  for(const s of [-1,1]){
   const x=s*(w/2-.086)
   R(shade,[x,-.58,.025],[x,-.326,.835],.024,ash)
  }
 }
 function merchandise(p,w,z,i,accent){
  for(const s of [-1,1]){
   const x=s*w*.32
   for(let j=0;j<2;j++){
    const y=.369+j*.435
    S(p,x,y,z+.158,w*.243,.05,.193,0xa78259,-2)
    for(let k=0;k<5;k++){
     const tint=[accent,ivory,0xbca780,0x649284,0xbbb7a2][(k+i+2*j)%5],xx=x+(k-2)*w*.045
     const h=.103+.04*((k+i+j)%4)
     S(p,xx,y+.03+h*.5,z+.162,w*.038,h,.102,tint)
     S(p,xx,y+.03+h*.52,z+.218,w*.023,h*.347,.012,ivory)
    }
   }
  }
 }
 function frontage(p,w,h,d,i,name,c,accent,material,canvas=false){
  const z=d/2
  S(p,0,h/2,0,w,h,d,c,material)
  S(p,0,.134,z+.042,w,.262,.164,0x766859,-3)
  S(p,0,1.32,z+.042,w-.36,2.29,.113,iron)
  const span=(w-.518)/4
  for(let j=0;j<4;j++){
   const x=(j-1.5)*span
   S(p,x,1.31,z+.121,span-.055,2.155,.056,glassColors[(j+i)%6],glass)
   S(p,x,1.993,z+.175,span,.044,.098,0xb8b6ac)
   S(p,x,.33,z+.174,span,.104,.058,0x535d5c)
   if(j===1||j===2){
    S(p,(j===1?-1:1)*.102,1.177,z+.21,.034,.56,.062,ivory,chrome)
    S(p,x,1.37,z+.179,span,.059,.023,0xf3e6d1)
   }
  }
  for(const s of [-1,1])S(p,s*(w/2-.132),1.29,z+.079,.206,2.58,.235,i%2?0xbca898:0x837d72,-3)
  S(p,0,.108,z+.224,w-.116,.112,.462,0xb8b6aa,-3)
  S(p,0,2.739,z+.094,w-.082,.754,.323,0x4b4e46)
  S(p,0,2.751,z+.252,w-.163,.669,.137,accent)
  S(p,0,3.129,z+.143,w+.022,.087,.488,0xebe1cb,chrome)
  label(p,name,0,2.76,z+.33,w*.76,.488)
  if(canvas)canopy(p,w-.213,z+.108,accent,i)
  if(i%3!==2)merchandise(p,w,z+.026,i,accent)
  else for(let j=0;j<12;j++)S(p,-1.485*span,.346+j*.119,z+.22,span-.05,.107,.052,0xa7afa9,chrome)
  // A blade sign reads from the sidewalk in both directions.
  const sign=group(p,(w/2-.26)*(i%2?1:-1),3.74,z+.59,Math.PI/2)
  S(sign,0,0,0,.78,1.33,.162,0x4a534b)
  for(const s of [-1,1]){
   S(sign,0,0,s*.087,.69,1.244,.054,accent)
   for(const h of [-.41,.41])S(sign,.49,h,0,.41,.055,.102,iron)
   for(let j=0;j<2;j++){
    const t=label(sign,name.replaceAll(' ','').slice(-2)[j],0,.239-j*.478,.119*s,.54,.489)
    if(s<0)t.rotation.y=Math.PI
   }
  }
  const stories=h>7.1?2:1,dy=(h-3.19)/stories
  for(let j=0;j<stories;j++){
   const y=3.19+(j+.497)*dy
   for(let k=0;k<2;k++)windowBay(p,(k-.5)*w*.457,y,z+.029,w*.371,Math.min(1.426,dy*.651),i+k+j*3,(i+j)%2===0)
   if(j>0)S(p,0,3.19+dy,z+.035,w,.097,.132,sill)
  }
  if(i!==3)unit(p,w*.276,3.495,z+.26,.761)
  for(let j=0;j<2;j++){
   const x=(w/2-.085)*(j?1:-1),to=j?h-.01:3.27
   R(p,[x,.217,z+.239],[x,to,z+.239],.043,j?0x856447:zinc,chrome)
   for(let k=.57;k<to;k+=1.56)S(p,x,k,z+.214,.119,.044,.132,iron)
  }
  for(let s of [-1,1]){
   const face=group(p,s*w/2,0,0,s*Math.PI/2)
   if(d>4)for(let j=0;j<2;j++)windowBay(face,(j-.5)*d*.456,4.369,.022,d*.224,1.064,i+j)
  }
  if(d<1){
   const q=group(p,0,0,z-4.33)
   S(q,0,(h+4.825)*.5,0,w,h-4.82,8.621,c,material)
   roof(q,w,h,8.66,i,c)
  }else roof(p,w,h,d,i,c)
 }
 const shops=[
  [-9.47,4.317,4.316,6.071,0,'동네  세탁소',0xb5846d,0x27656c,brick,true],
  [-14.06,4.26,4.755,8.126,1,'골목커피',0xd3c9b3,0x7d4933,tiles,true],
  [-18.864,3.982,4.529,6.26,2,'양말  편직',0xa77961,0x444a59,brick,false],
  [8.62,5.676,4.148,5.44,3,'오늘의 커피',0xc4b59b,0x395745,tiles,true],
  [12.91,5.661,4.341,5.09,4,'꽃 과 나 무',0xc58869,0x9d454b,brick,true],
  [17.85,4.575,4.958,7.80,5,'한식  밥집',0xf0d5ae,0x376285,tiles,false]
 ]
 for(const [x,z,w,h,i,name,paint,accent,finish,canopy] of shops){
   // The two shopfronts to the east share the wall of the existing exhibition hall.
   const d=i===3||i===4?.13:6.79
   const p=group(g,x,0,z-d*.5);p.name='Shopfront '+i
   frontage(p,w,h,d,i,name,paint,accent,finish,canopy)
 }
}

