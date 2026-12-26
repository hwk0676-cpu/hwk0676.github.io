import * as T from './vendor/three.module.min.js'
const ink=0x142f37,cream=0xffedcc,brass=0xe1b069,rose=0xd82950,jade=0x1d6c67
// Letterpress: outlined forms with a chamfered edge and jersey stitches across each face.
function letters(g,{finish,mesh,group}){
 const h=group(g,-4.298,2.752,-2.928)
 const path=(commands)=>{const p=new T.Shape();for(const [op,...xy] of commands)p[op](...xy);return p}
 const m='moveTo',l='lineTo',q='quadraticCurveTo',a='absarc'
 const f=path([[m,.14,0],[l,.14,.664],[l,.016,.664],[l,.016,.854],[l,.14,.854],[l,.14,.965],[q,.14,1.29,.578,1.209],[l,.578,1.032],[q,.363,1.065,.363,.94],[l,.363,.854],[l,.55,.854],[l,.55,.664],[l,.363,.664],[l,.363,0]])
 const t=path([[m,.151,.657],[l,.023,.657],[l,.023,.854],[l,.151,.854],[l,.151,1.102],[l,.381,1.102],[l,.381,.854],[l,.568,.854],[l,.568,.657],[l,.381,.657],[l,.381,.314],[q,.381,.152,.575,.19],[l,.575,.007],[q,.15,-.076,.15,.243]])
 const e=path([[m,.814,.36],[l,.227,.36],[q,.23,.154,.431,.154],[q,.566,.154,.607,.255],[l,.809,.235],[q,.737,-.018,.418,-.018],[q,.005,-.016,.005,.426],[q,.005,.877,.416,.877],[q,.837,.877,.814,.36]])
 e.holes.push(path([[m,.223,.517],[l,.604,.517],[q,.596,.702,.42,.702],[q,.256,.702,.223,.517]]))
 const o=path([[a,.438,.427,.442,0,Math.PI*2,false]])
 o.holes.push(path([[a,.438,.427,.213,0,Math.PI*2,true]]))
 for(const [s,x] of [[f,0],[e,.628],[e,1.546],[t,2.459],[o,3.157]]){
  const geom=new T.ExtrudeGeometry(s,{depth:.142,bevelEnabled:true,bevelSegments:4,bevelThickness:.032,bevelSize:.02,curveSegments:24})
  const p=geom.attributes.position,knit=[]
  for(let i=0;i<p.count;i++)knit.push(p.getX(i)*36,p.getY(i)*44,1)
  geom.setAttribute('fabric',new T.Float32BufferAttribute(knit,3))
  finish(mesh(h,geom,brass,x+.017,-.041,0),-5)
  finish(mesh(h,geom,cream,x,0,.095),-7)
 }
 h.scale.setScalar(1.053)
}

export function signature(kit){
 const {frame,wood,group,bar,disk,ring,ball,thread,sock,metal,cone,plate,animate}=kit
 const g=frame(10.07,ink)
 // A framed knit study mounted between a bobbin rail and a brass embroidery hoop.
 for(let i=0;i<68;i++){
  const x=(i-33.5)*.136
  if(x<.14)bar(g,x,2.85,-3.066,.076,4.255,.06,0x254950,-7)
 }
 for(const side of [-1,1])bar(g,4.628*side,2.8,-2.997,.018,4.348,.023,brass,-5)
 for(const y of [.827,4.805])bar(g,0,y,-2.995,9.24,.017,.025,brass,-5)
 letters(g,kit)
 plate(g,'도봉 양말 공동브랜드',-2.179,4.348,-2.804,2.472,.246,{color:'#ffd499'})
 for(const x of [-3.824,-.485])bar(g,x,4.355,-2.874,.816,.016,.031,brass,-5)
 plate(g,'발끝에서 뒤꿈치까지',-2.154,2.118,-2.734,4.129,.53,{color:'#fff5dd'})
 const cx=2.305,cy=2.803
 disk(g,cx,cy,-2.963,1.875,.16,0x1f5857,-7)
 ring(g,cx,cy,-2.81,1.902,.056,brass,128)
 ring(g,cx,cy,-2.808,1.808,.015,0xd49c56,128)
 for(let j=0;j<72;j++){
  const a=Math.PI*j/36
  bar(g,cx+1.711*Math.sin(a),cy+1.711*Math.cos(a),-2.852,.012,j%6?.052:.136,.022,j%6?0xcfaa70:cream,-5).rotation.z=-a
 }
 for(let d of [-1,1])metal(g,cx+d*.088,4.735,-2.808,.057,.186,brass)
 metal(g,cx,4.782,-2.808,.028,.465,brass).rotation.z=Math.PI/2
 const sample=group(g,2.665,2.916,-2.1)
 sock(sample,0,-1.428,0,1.683,0xffefd4,rose,Math.PI+.486,{height:30,design:0,third:0x265a51})
 animate(sample,'Heel and toe',t=>sample.rotation.y=Math.sin(t*.94)*.098)
 for(const [x,y,dx,dy,name,en] of [[1.934,1.872,-.904,.839,'발끝','TOE'],[2.657,2.788,.453,.587,'뒤꿈치','HEEL']]){
  const sign=Math.sign(dx)
  const end=x+dx
  thread(g,[[x,y,-1.036],[end-.14*sign,y+dy,-1.036],[end+.33*sign,y+dy,-1.036]],.011,brass)
  ring(g,x,y,-1.028,.068,.016,cream,24)
  ball(g,x,y,-1.018,.024,brass,-9)
  wood(g,end+.084*sign,y+dy+.199,-1.093,.873,.284,.076,ink)
  plate(g,name,end+.084*sign,y+dy+.205,-1.023,.807,.273,{color:'#fff2cd'})
  plate(g,en,end+.12*sign,y+dy-.132,-1.021,.568,.154,{color:'#ffdc95'})
 }
 // Sweeping strands from the cones wrap around the typographic installation.
 wood(g,0,.477,-2.02,9.546,.834,1.746,0x874a32)
 for(let i=0;i<76;i++)bar(g,(i-37.5)*.123,.498,-1.132,.08,.654,.07,0xb37950)
 wood(g,0,.943,-2.018,9.703,.125,1.832,cream)
 bar(g,0,.854,-1.083,9.585,.041,.039,brass,-5)
 for(const s of [-1,1]){
  for(let j=0;j<3;j++){
   const x=s*(4.257-j*.421),k=[1.68,1.306,.921][j]
   cone(g,x,1.005+.208*k,-1.926-j*.14,(s<0?[rose,0xdf825f,0xffc470]:[jade,0x73a69b,cream])[j],k)
  }
 }
 const tail=thread(g,[[-4.252,1.698,-1.91],[-4.56,2.17,-2.3],[-4.32,2.542,-2.494],[-3.42,2.52,-2.451],[-1.7,2.493,-2.454],[-.53,2.544,-2.469],[-.052,2.326,-2.435],[.099,1.536,-2.41],[.656,1.189,-2.293],[1.757,1.66,-2.02]],.036,rose)
 const bead=ball(g,0,0,0,.057,brass,-9)
 animate(bead,'Thread guide',t=>tail.geometry.parameters.path.getPointAt(.5-.5*Math.cos(t*.826),bead.position))
 return g
}
