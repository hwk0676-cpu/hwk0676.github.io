import {pitch,milestoneX,miniatureScale} from './events.js'
import {buildReel} from './ribbon.js'
import * as T from './vendor/three.module.min.js'
const gold=0xe5ae62,brass=0xb88342,paper=0xffedcd,sea=0x164745,ink=0x143942,rose=0xf05635
const months=['2022.11','2023.08','2024.04','2024.07','2024.08','2025.12','2026.09','지금']
const events=['연합회 설립','개발 협약','양말상회 개점','이름 확정','핏토 공개','장려상 수상','세계한상대회','새 로고']

// A continuous, layered miniature street. All the silhouettes have their own depth.
export function chronicle({frame,group,mesh,wood,bar,ball,plate,disk,ring,thread,metal,finish,cone,pedestal,sock,animate}){
 const g=frame(11.01,0x8cb8ae)
 let seed=39207
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function relief(profile,z,c,d=.035){
  const shape=new T.Shape()
  shape.moveTo(...profile[0]);for(const p of profile.slice(1))shape.lineTo(...p);shape.closePath()
  const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:2})
  return finish(mesh(g,geo,c,0,0,z),c===0x91c7c6?-15:-3)
 }
 const glow=(x,y,z,w,h,c)=>bar(g,x,y,z,w,h,.012,c,-9)
 // Pale sunrise, layered ridges, eaves and the elevated railway.
 relief([[-5.25,2],[-5.25,5.01],[5.25,5.01],[5.25,2]],-3.083,0x91c7c6)
 disk(g,-2.04,4.13,-3.013,.628,.03,0xffc257,-3)
 for(let i=0;i<12;i++){
   const x=rand()*9.17-4.65,y=3.88+rand()*.97
   const w=.15+rand()*.47
   wood(g,x,y,-2.974,w,.035,.036,paper)
   if(i%2===0)wood(g,x-.07,y+.059,-2.975,w*.66,.034,.03,paper)
 }
 const ridge=[[0,3.58],[1.3,3.89],[1.68,4.1],[2.15,3.86],[2.65,3.77],[3.44,3.58],[4.11,3.87],[4.43,4.04],[4.83,4.13],[5.16,4.47],[5.46,4.18],[5.6,4.28],[5.78,4.02],[6.39,3.72],[6.82,3.7],[7.28,3.94],[7.54,4.01],[7.84,4.21],[8.06,4.13],[8.58,3.81],[9.4,3.56],[10.5,4.02]]
 for(let j=0;j<3;j++){
  const line=[[-5.25,2.1]]
  for(let i=1;i<ridge.length;i++){
   const [x,y]=ridge[i-1],[a,b]=ridge[i]
   for(let n=0;n<6;n++){
    const t=n/6,u=x+(a-x)*t-5.25
    line.push([u,(1-t)*y+t*b+rand()*.061-j*.321+j*.136*Math.sin(u*2.3+j)])
   }
  }
  relief([...line,[5.25,3.75-j*.28],[5.25,2.1]],-2.932+j*.079,[0x78a9a3,0x457c78,0x225858][j])
 }
 for(const [x,y,w] of [[-.09,4.49,.45],[.36,4.29,.19],[2.58,4.23,.34],[-3.57,4.14,.21]])
 relief([[x,y],[x-w,y-.47],[x-.097,y-.28],[x+.035,y-.327]],-2.888,0xb1c8ae)
 for(let i=0;i<45;i++){
  const x=(i-22)*.228,h=.28+rand()*.852,c=[0x568583,0x80a793,0xc3c098,0x386468][i%4]
  bar(g,x,2.51+h/2,-2.651,.201,h,.089,c,-3)
  bar(g,x,2.544+h,-2.65,.156,.046,.087,c)
  for(let k=0;k<h*6-1;k++)for(let s of [-1,1])bar(g,x+s*.046,2.637+k*.153,-2.597,.042,.064,.019,rand()<.31?paper:sea)
 }
 bar(g,0,2.945,-2.469,10.2,.06,.2,sea)
 bar(g,0,2.986,-2.387,10.2,.02,.04,gold,-5)
 for(let j=-6;j<=6;j++)bar(g,j*.782,2.63,-2.45,.084,.57,.084,sea)
 // The train disappears inside the two abutments before looping.
 const rail=group(g,0,3.036,-2.47)
 for(let i=-1;i<=1;i++){
  const car=group(rail,i*.835,.079,0)
  wood(car,0,0,0,.818,.225,.14,paper)
  bar(car,0,-.047,.076,.807,.041,.015,0x177a72)
  for(let j=-2;j<=2;j++)bar(car,j*.139,.033,.072,.104,.08,.018,ink)
  for(const s of [-1,1])disk(car,s*.282,-.112,.01,.037,.041,ink)
 }
 for(const car of rail.children){
  const offset=car.position.x
  animate(car,'Local train',t=>{
   car.position.x=(t*.92+5.68)%12.62-6.31+offset
   car.scale.x=Math.max(.001,Math.min(1,(4.996-Math.abs(car.position.x))/.39))
   car.visible=Math.abs(car.position.x)<4.992
  })
 }
 // Continuous frieze and plinth.
 wood(g,0,1,-2.047,10.417,1.876,1.925,sea)
 for(let j=-50;j<=50;j++)bar(g,j*.102,.557,-1.072,.048,.796,.075,0x27665c)
 wood(g,0,1.505,-1.014,10.335,1.051,.118,0x103f40)
 for(const y of [.199,1.021,2.007])bar(g,0,y,-.935,10.369,.033,.055,gold,-5)
 wood(g,0,2.061,-2.05,10.431,.116,1.985,0xe7b17c)
 const strand=[]
 for(let i=0;i<months.length;i++){
  const x=milestoneX(i)
  const pod=group(g,x,2.119,-1.818)
  pedestal(pod,0,0,0,.579,.111,[0xc66c48,0x578b82,0xe7a351,0xd96c52,0x578b82,0xb96746,0x569196,0xf05635][i])
  plate(g,months[i],x,1.686,-.932,1.176,.405,{color:'#ffdea7'})
  plate(g,events[i],x,1.348,-.932,1.196,.285,{color:'#fff9e7'})
  if(i<months.length-1)bar(g,x+pitch/2,1.528,-.921,.012,.603,.024,brass,-5)
  disk(g,x,2.023,-.883,.059,.059,gold)
  strand.push([x,2.034,-.836])
  if(i<months.length-1)strand.push([x+pitch/2,1.954,-.82])
 }
 const line=thread(g,strand,.019,rose)
 const tracer=ball(g,0,0,0,.051,paper,-9)
 const path=line.geometry.parameters.path
 animate(tracer,'Chronology thread',t=>path.getPointAt((t*.081)%1,tracer.position))
 buildReel(g,{group,wood,bar,metal,disk,ring,ball,cone,animate})
 // Keep the original seven assemblies at their relative positions and scale
 // them together so the train and the frame retain their full width.
 const street=group(g,milestoneX(3),2.23*(1-miniatureScale),-1.818*(1-miniatureScale))
 street.scale.setScalar(miniatureScale)
 // Three small workshops, a signed agreement, and the corner of Hope Platform.
 function house(x,y,z,w,h,c,store=false){
  const r=group(street,x,y,z)
  wood(r,0,h/2,0,w,h,.596,c)
  wood(r,0,h,0,w+.048,.044,.658,paper)
  for(let i=0;i<3;i++){
   for(const d of [-1,1]){
    bar(r,0,h*(i+.5)/3,.303,w*.88,h*.215,.032,ink)
    bar(r,d*w*.16,h*(i+.5)/3,.326,.021,h*.214,.022,paper)
    bar(r,d*w*.504,h*(i+.5)/3,.093,.019,h*.17,.14,sea)
   }
   bar(r,0,h*(i+.124)/3,.311,w*.94,.025,.073,paper)
  }
  if(store){
   wood(r,0,h*.727,.353,w*.908,.166,.09,sea)
   plate(r,'양말상회',0,h*.727,.406,w*.833,.143,{color:'#fff1d3'})
   disk(r,w*.551,h*.586,.317,.092,.051,paper)
   plate(r,'2F',w*.551,h*.586,.35,.14,.104,{color:'#b02345'})
   for(let i=0;i<7;i++)bar(r,-.196+.044*i,h*.535,.356,.023,h*.197,.043,c)
  }
  return r
 }
 for(let j=0;j<3;j++)house(-4.293+(j-1)*.35,2.229,-1.837,.326,[.564,1.051,.692][j],[0xb85e43,0xe2a35d,0xffd79c][j])
 const page=group(street,-2.846,2.683,-1.815);page.rotation.z=.1
 wood(page,0,0,0,.764,.951,.107,0xbd733f)
 wood(page,0,0,.061,.697,.882,.033,paper)
 for(let i=0;i<5;i++)bar(page,-.039,.295-.102*i,.086,i?.47:.361,i?.016:.044,.012,i?brass:sea)
 disk(page,.174,-.227,.122,.121,.068,rose)
 ring(page,.174,-.227,.16,.091,.011,gold)
 metal(page,.374,.117,.157,.032,.874,ink).rotation.z=-.389
 house(-1.426,2.229,-1.859,.835,1.205,0xe48f67,true).rotation.y=-.357
 // The July selection and the August unveiling both predate the script wordmark.
 const stock=0xfff5dc,navy=0x112547
 const tag=group(street,0,2.748,-1.824);tag.rotation.z=-.211
 wood(tag,0,0,0,.768,.946,.13,stock);ring(tag,0,.351,.07,.061,.016,gold)
 thread(tag,[[0,.338,.086],[-.11,.627,.019],[.112,.705,-.031],[0,.343,-.07]],.017,brass)
 plate(tag,'핏토',0,-.245,.076,.47,.214,{color:'#112547'})
 plate(tag,'Feeto',0,.05,.077,.837,.337,{wordmark:'2024',color:'#112547'})
 const bag=group(street,1.31,2.564,-1.872)
 wood(bag,0,0,0,.74,.655,.367,stock)
 thread(bag,[[-.18,.25,.193],[-.157,.564,.184],[0,.637,.173],[.163,.55,.162],[.18,.25,.193]],.023,navy)
 plate(bag,'Feeto',-.04,-.01,.2,.746,.3,{color:'#112547',wordmark:'2024'})
 sock(street,1.81,2.235,-1.669,.483,paper,rose,3.88,{height:39,design:0,lod:true})
 const trophy=group(street,2.846,2.23,-1.821)
 wood(trophy,0,.104,0,.654,.208,.539,ink)
 bar(trophy,0,.111,.278,.396,.104,.016,gold,-5)
 metal(trophy,0,.364,0,.072,.39,gold)
 for(const d of [-1,1])ring(trophy,d*.273,.762,0,.168,.032,gold)
 finish(mesh(trophy,new T.LatheGeometry([[0,.417],[.13,.484],[.237,.569],[.309,.819],[.313,.985],[.279,.985],[.239,.684],[0,.513]].map(v=>new T.Vector2(...v)),40),gold,0,0,0))
 ring(trophy,0,.986,0,.31,.03,gold).rotation.x=Math.PI/2
 const globe=group(street,4.269,2.882,-1.828)
 metal(globe,0,-.511,0,.049,.29,gold)
 ring(globe,0,0,0,.528,.034,gold)
 const earth=group(globe);ball(earth,0,0,0,.442,0x22747b,-6)
 for(let i=0;i<6;i++)ring(earth,0,0,0,.444,.009,gold,32).rotation.y=i*Math.PI/6
 for(let i=-2;i<=2;i++)ring(earth,0,.141*i,0,Math.sqrt(.446**2-(.141*i)**2),.009,gold,32).rotation.x=Math.PI/2
 earth.rotation.order='ZXY';earth.rotation.z=-.37
 animate(earth,'Globe',t=>earth.rotation.y=.307*t)
 return g
}
