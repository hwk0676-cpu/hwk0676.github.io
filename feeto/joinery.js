import * as T from './vendor/three.module.min.js'
const tau=Math.PI*2
const brass=0xc19557,linen=0xf9efdd,teal=0x204d43
// Mill and revolve section profiles. Each return along the back of the profile
// creates a lip with real thickness, including at grazing angles.
export function fittings({skin,mesh,box,slat,bead,beam,group,plate,drum,thread,rim,rand}){
 const profiles=new Map()
 function turn(g,x,y,z,section,c,kind,n=44){
  const id=section.join(',')+'|'+n
  if(!profiles.has(id)){
   const shape=new T.LatheGeometry(section.map(([u,v])=>new T.Vector2(u,v)),n)
   profiles.set(id,shape)
  }
  return skin(mesh(g,profiles.get(id),c,x,y,z),kind)
 }
 function shade(g,x,z,drop,r,c){
  const p=group(g,x,drop,z)
  turn(p,0,4.454-drop,0,[[0,0],[.071,0],[.093,.014],[.099,.029],[.1,.076],[0,.076]],teal,-5)
  beam(p,[0,4.454-drop,0],[0,.29,0],.01,0x3b3430)
  turn(p,0,0,0,[[0,.176],[.075,.18],[.078,.229],[.061,.239],[.058,.29],[.04,.315],[.027,.319],[.026,.355],[0,.36]],brass,-5)
  for(let j=0;j<3;j++)rim(p,0,.245+j*.018,0,.059,.004,0xe6be7e,-5,24)
  const profile=[[.18,.233],[.3,.226],[.42,.208],[.54,.18],[.63,.122],[.68,.089],[.75,.067],[.88,.046],[.99,.014],[1,-.004],[.975,-.012],[.86,.018],[.69,.053],[.6,.086],[.51,.15],[.44,.17],[.29,.195],[.18,.206]].reverse()
  turn(p,0,0,0,profile.map(([u,v])=>[u*r,v]),c,-6,48)
  rim(p,0,-.007,0,r*.985,.009,0xf7ce89,-5)
  turn(p,0,0,0,[[0,-.104],[r*.13,-.101],[r*.27,-.084],[r*.4,-.051],[r*.443,-.009],[r*.46,.021],[r*.432,.068],[r*.35,.104],[.02,.13]],0xffedca,-9,36)
 }
 function pad(g,x,y,z,h){
  const p=group(g,x,y,z)
  const wood=0xc78751
  turn(p,0,0,0,[[0,0],[.65,.002],[.682,.012],[.696,.026],[.702,.038],[.702,h-.043],[.687,h-.025],[.679,h-.006],[0,h]],wood,-2,74)
  for(let j=0;j<2;j++)rim(p,0,.024+.017*j,0,.696,.005,0x825531,-2,72)
  if(h>.16)for(let j=0;j<4;j++)rim(p,0,.081+.029*j,0,.702,.005,0xa96b43,-2,72)
  turn(p,0,h,0,[[0,-.028],[.676,-.028],[.714,-.022],[.725,-.006],[.725,.016],[.712,.029],[.684,.032],[0,.032]],brass,-5,80)
  turn(p,0,h+.028,0,[[0,-.01],[.674,-.01],[.71,-.004],[.724,.01],[.722,.031],[.713,.044],[.694,.049],[0,.049]],0xf5e4c9,-3,80)
  const base=group(p,.305,h+.077,-.029)
  turn(base,0,0,0,[[0,0],[.127,0],[.129,.023],[.12,.034],[.095,.04],[.077,.05],[.04,.077],[.04,.121],[.031,.127],[.027,.138],[.026,.932],[0,.932]],brass,-5,40)
  rim(base,0,.084,0,.042,.006,0xf4cb87,-5,24)
  return y+h+.077
 }
 function folded(g,x,y,z,w,c,belt,close=false){
  const p=group(g,x,y,z);p.rotation.y=(rand()-.5)*(close?.24:.105)
  // The leading edge is bent around a hairpin turn. Back edges of the two
  // layers separate slightly where the cuff lies on top of the folded foot.
  const outline=[[-.216,-.054],[-.058,-.059],[.134,-.061],[.202,-.059],[.239,-.048],[.259,-.024],[.265,.005],[.259,.038],[.234,.069],[.194,.079],[.065,.082],[-.148,.08],[-.194,.079],[-.207,.068],[-.207,.04],[-.19,.022],[-.074,.014],[.108,.014],[.18,.011],[.191,.003],[.16,-.004],[-.199,-.005],[-.223,-.012],[-.229,-.032],[-.216,-.054]]
  const n=close?22:8,l=outline.length,verts=[],stitches=[],ids=[]
  let phase=rand()*tau
  for(let i=0;i<=n;i++){
   const u=i/n-.5,end=Math.abs(u*2)**8
   for(let j=0;j<l;j++){
    const [depth,h]=outline[j],v=h-.009
    const ripple=.007*Math.sin(10*u+phase+depth*2)*(belt?.53:1)
    verts.push(w*u*(1-.052*Math.abs(v)*10+.011*Math.cos(depth*12+phase)),.009+v*(1-end*.41)+ripple,depth*(1-.079*end)+.008*Math.sin(phase+u*11))
    stitches.push((u+.5)*37,j*1.41,1)
    if(i&&j){const k=i*l+j;ids.push(k-l-1,k-l,k,k-l-1,k,k-1)}
   }
  }
  const geo=new T.BufferGeometry();geo.setIndex(ids.reverse())
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geo.setAttribute('fabric',new T.Float32BufferAttribute(stitches,3));geo.computeVertexNormals()
  mesh(p,geo,c,0,0,0)
  for(const side of [-1,1]){
   const edge=group(p,side*w*.466,.009,0)
   for(let d of [-1,1])bead(edge,0,d*.028,.009,.023,.029,.233,c,-7)
  }
  if(belt){
   const dx=.021+w*(rand()-.36)*.23
   const shape=[[-.246,-.064],[.173,-.065],[.233,-.059],[.261,-.034],[.274,.003],[.272,.039],[.25,.072],[.212,.088],[-.212,.092],[-.238,.077],[-.246,-.064]]
   const verts=[],ids=[]
   for(let i=0;i<shape.length;i++){
    const [d,h]=shape[i]
    for(const s of [-1,1])verts.push(dx+s*.082,h,d)
    if(i){let k=i*2;ids.push(k-2,k,k+1,k-2,k+1,k-1)}
   }
   const band=new T.BufferGeometry();band.setIndex(ids.reverse());band.setAttribute('position',new T.Float32BufferAttribute(verts,3));band.computeVertexNormals()
   skin(mesh(p,band,linen,0,0,0),-3)
   if(close){
    plate(p,'feeto',dx,.016,.277,.148,.065,{wordmark:true,color:'#933246'})
    for(let j=0;j<2;j++)slat(p,dx,.093,-.09+j*.045,.096,.002,.009,teal)
   }else slat(p,dx,.014,.28,.087,.021,.006,teal)
  }
 }
 function hanging(g,x,y,c,sock,index){
  const hook=group(g,x,y,0)
  beam(hook,[0,0,.059],[0,0,.359],.021,brass,-5)
  bead(hook,0,0,.363,.036,.035,.029,brass,-5)
  thread(hook,[[-.054,.012,.291],[-.03,.053,.291],[.02,.052,.291],[.052,.019,.291],[.037,-.032,.291],[0,-.055,.291],[0,-.11,.367]],.009,brass)
  box(hook,0,-.175,.375,.321,.147,.061,linen,-3)
  const height=[34,24,40,28,21,32][index%6]
  const design=[1,2,4,3,6,1][index%6]
  const m=sock(hook,-.024,0,.258,.425,c,index%3?linen:teal,-.468,{height,design,third:index%2?0xf59977:0xffd88a,lod:true})
  m.position.y=-.223
  m.scale.z*=.57
  m.rotation.z=.048
  m.name='Sock sample';m.userData.animate=t=>m.rotation.z=.048+.061*Math.sin(.97*t+index*.48)*(.64+.36*Math.cos(t*1.27))

  plate(hook,'feeto',0,-.168,.41,.241,.108,{wordmark:true,color:'#97344c'})
 }
 return {turn,shade,pad,folded,hanging}
}
