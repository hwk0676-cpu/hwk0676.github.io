import * as T from './vendor/three.module.min.js'
const tau=2*Math.PI
function spun(){
 const m=new T.MeshStandardMaterial({roughness:.97,vertexColors:true})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 cord;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cord=uv;')
  s.fragmentShader='varying vec2 cord;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float nf=fract(52.983*fract(dot(gl_FragCoord.xy,vec2(.067,.00584))));
    float spiral=6.28318*(cord.x*1.66+cord.y*3.);
    diffuseColor.rgb*=.943+.32*(nf-.5)+.142*sin(spiral)+.08*sin(spiral*2.02+nf*.65);
  `)
 }
 return m
}
function rope() {
 const points=[],normals=[],uv=[],index=[],colors=[],wisps=[],edge=[]
 let seed=52547
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function strand(path,r,col,steps,closed,turns=8,vertical=0){
  const start=points.length/3
  const p=path.getSpacedPoints(steps),frame=path.computeFrenetFrames(steps,closed)
  const vec=new T.Vector3(),v=new T.Vector3(),normal=new T.Vector3()
  const dye=new T.Color(col)
  let dist=0
  for(let i=0;i<=steps;i++){
   if(i)dist+=p[i].distanceTo(p[i-1])
   const scale=r*(1+.042*Math.sin(dist*1.61)+.034*(rand()-.5))
   for(let j=0;j<=turns;j++){
    const a=tau*j/turns
    vec.copy(frame.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(frame.binormals[i],Math.sin(a))
    v.copy(p[i]).addScaledVector(vec,scale)
    const press=closed?.61+.39*Math.max(.02,vec.dot(normal.copy(p[i]).normalize())):1
    const light=press*(closed?(.62+.38*Math.min(1,(v.y+4.6)/3))*(.66+.34*Math.min(1,Math.max(0,(v.length()-4.12)*1.9))):1)
    colors.push(dye.r*light,dye.g*light,dye.b*light)
    points.push(v.x,v.y+vertical,v.z);normals.push(vec.x,vec.y,vec.z);uv.push(dist,j/turns)
    if(i&&j){
     const q=start+i*(turns+1)+j;index.push(q-turns-2,q-turns-1,q,q-turns-2,q,q-1)
    }
    if(j&&rand()<(closed?.18:.28)){
     wisps.push(v.x,v.y+vertical,v.z)
     v.addScaledVector(vec,.025+rand()*.12).addScaledVector(frame.tangents[i],rand()*.18)
     wisps.push(v.x,v.y+vertical,v.z)
     edge.push(dye.r,dye.g,dye.b,dye.r,dye.g,dye.b)
    }
   }
  }
 }
 function result(){
  const geo=new T.BufferGeometry()
  for(let [key,arr,k] of [['position',points,3],['normal',normals,3],['uv',uv,2],['color',colors,3]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,k))
  geo.setIndex(index)
  const mesh=new T.Mesh(geo,spun()),tuft=new T.BufferGeometry()
  tuft.setAttribute('position',new T.Float32BufferAttribute(wisps,3));tuft.setAttribute('color',new T.Float32BufferAttribute(edge,3))
  mesh.add(new T.LineSegments(tuft,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.33,depthWrite:false})))
  return mesh
 }
 return {strand,result}
}

export function bundle(scene){
 const g=new T.Group();scene.add(g);g.position.set(18.8,-17.18,4.2)
 const core=new T.Mesh(new T.SphereGeometry(4.064,48,32),new T.MeshStandardMaterial({color:0x9a2d15,roughness:1}))
 g.add(core)
 const skein=rope()
 const dyes=[0xf1542c,0xf86235,0xff7545,0xdf431f,0xf55931]
 for(let i=0;i<11;i++){
  const spin=new T.Euler(.56+.42*Math.cos(i*2.3),.29+.577*Math.sin(3*i),i*2.42,'ZXY')
  const width=i<7?6:4
  for(let j=-width;j<=width;j++){
   let points=[]
   for(let k=0;k<68;k++){
    const a=tau*k/68,offset=j*.357+.43*Math.cos(2*a+.16*j+i)+.094*Math.sin(3*a+.16*j)
    const r=Math.sqrt((4.0+i*.058+.053*Math.sin(i+a*4))**2-offset**2)
    points.push(new T.Vector3(r*Math.cos(a),r*Math.sin(a),offset).applyEuler(spin))
   }
   skein.strand(new T.CatmullRomCurve3(points,true),.203,dyes[(i+j+width)%5],88,true)
  }
 }
 g.add(skein.result());g.rotation.set(.64,-.72,-.35);return g
}
export function threadOnFloor(scene){
 const p=[[-26,-21.48,0],[-24,-21.96,1],[-22,-22.11,1],[-14,-20.9,2],[-10,-19.04,2],[-8,-19.35,2],[-8.78,-20.54,2],[-11.25,-21,2],[-12.7,-20,3],[-10,-18.97,3],[-5,-19.37,3],[2,-21.3,3],[8,-22,3],[14,-20.55,3],[18,-20.08,3]]
 const path=new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v)))
 const twine=rope()
 twine.strand(path,.151,0xf05635,480,false,10)
 scene.add(twine.result())
 for(let i=0;i<6;i++){
   const offset=.22+.023*i
   const shade=new T.Mesh(new T.TubeGeometry(path,190,.102+.066*i,7),new T.MeshBasicMaterial({color:0x5b291a,transparent:true,opacity:.083/(1+.5*i),depthWrite:false}))
   shade.position.set(.12,-offset,-1);scene.add(shade)
 }
}
