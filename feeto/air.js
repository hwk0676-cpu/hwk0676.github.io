import * as T from './vendor/three.module.min.js'
import {mergeRoom} from './finish.js'

// A car runs past the cut edge of the miniature before reappearing on the
// opposite side. All cars in a lane share a speed field, preserving headway.
const period=86
const wrap=x=>x-period*Math.floor((x+period/2)/period)
const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
function crossing(u){
 const d=u+2.8
 return u-.467*d*Math.exp(-d*d/56)
}
function startAt(x){
 let a=-43,b=43
 for(let n=0;n<30;n++){
  const m=(a+b)/2
  if(crossing(m)<x)a=m
  else b=m
 }
 return (a+b)/2
}
export function streetMotion(renderer,town,district){
 const fleet=district.children.filter(o=>o.userData.traffic)
 const solids=new Set(),actors=[]
 const ends=[new T.Plane(new T.Vector3(1,0,0),40),new T.Plane(new T.Vector3(-1,0,0),40)]
 renderer.localClippingEnabled=true
 let paint
 function bodyMaterial(part){
  if(!paint){
   paint=part.material.clone()
   paint.onBeforeCompile=part.material.onBeforeCompile
   paint.clippingPlanes=ends
  }
  part.material=paint
 }
 for(const [i,body] of fleet.entries()){
  // Retain just the independent transforms after baking the street lighting.
  // The wheel arch and fender stay on the chassis.
  district.remove(body)
  const wheels=[],brakes=[]
  body.traverse(n=>{
   if(n.userData.rotor)wheels.push(n)
   if(n.userData.brake)brakes.push(n)
   if(n.name==='Contact shadow')n.material.clippingPlanes=ends
  })
  const lights=new T.MeshBasicMaterial({color:0xe44d28,clippingPlanes:ends,toneMapped:false})
  for(const b of brakes){b.material=lights;solids.add(b)}
  for(const wheel of wheels){
   const rim=mergeRoom(wheel,[],solids)
   bodyMaterial(rim)
   solids.add(rim)
  }
  bodyMaterial(mergeRoom(body,[],solids))
  const sign=body.userData.traffic.sign
  const home=body.position.clone(),main=body.scale.x>.8
  const phase=main?startAt(home.x*sign):home.x*sign
  const pace=main?(sign===1?4.36:4.12):2.13+.31*Math.sin(home.z*1.52)
  const radius=body.scale.x*.337
  actors.push({body,wheels,home,main,sign,phase,pace,lights,radius,index:i})
 }
 let windows
 town.traverse(o=>{if(o.material?.uniforms?.cars)windows=o.material.uniforms})
 const reflected=actors.filter(a=>a.main).slice(0,5)
 if(windows)reflected.forEach(({body},i)=>{
   windows.paints.value[i].setHex(body.userData.traffic.tone).convertLinearToSRGB()
 })
 function restore(){district.add(...fleet)}
 function update(time){
  const extent=town.scale.x*39.981
  for(const plane of ends)plane.constant=extent
  for(const {body,wheels,sign,phase,main,home,pace,lights,radius,index} of actors){
   const driver=index*2.858
   const odometer=phase+time*pace+.414*(Math.sin(time*.637+driver)-Math.sin(driver))
   const u=wrap(odometer),road=main?crossing(u):u
   const x=sign*road
   const path=odometer-u+road-home.x*sign
   body.position.x=x
   const sideStreets=Math.max(smooth((1.88-Math.abs(Math.abs(x)-31.5))/.95),
     home.z< -26?0:smooth((1.68-Math.abs(Math.abs(x)-17.5))/.86))
   body.position.y=home.y+(main?.058*smooth((Math.abs(x)-29)/1.19):.017*sideStreets)
   const pitch=main?Math.sin(Math.PI*smooth((Math.abs(x)-28.19)/2.94))*.022*Math.sign(road):0
   body.rotation.z=pitch
   for(const wheel of wheels)wheel.rotation.z=-(path/radius)%(2*Math.PI)
   const brake=main?smooth((u+12)/3.5)*(1-smooth((u+4.9)/2.3)):0
   lights.color.setRGB(.435+brake*.91,.016+.041*brake,.009+.014*brake)
   body.visible=Math.abs(x)<39.981+2.48*body.scale.x
  }
  if(windows)reflected.forEach(({body},i)=>windows.cars.value[i].set(body.position.x,body.position.z,body.userData.traffic.variant==="van"?1.73:1.26))
 }
 return {restore,update}
}

// Use the same long waves for branches and foliage. The slower bend fades
// towards the roots. Short ripples add motion to the exposed leaf tips only.
export function breeze(town){
 const seconds={value:0}
 town.traverse(node=>{
  const kind=node.userData.nature
  if(!kind||kind==='stone'||node.name==='Tree line')return
  const mat=node.material,leaf=kind==='leaf'
  const street=node.parent.name.startsWith('Zelkova')
  const offset=street?node.parent.position.x:0
  const original=mat.onBeforeCompile
  const id=mat.customProgramCacheKey()
  mat.customProgramCacheKey=()=>id+'-breeze-'+kind+'-'+offset
  mat.onBeforeCompile=function(s,renderer){
   original.call(this,s,renderer)
   s.uniforms.windSeconds=seconds
   s.vertexShader='uniform float windSeconds;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float sec=windSeconds;
    float height=max(0.,position.y-.374);
    vec3 garden=position+vec3(${offset.toFixed(3)},0.,0.);
    float sway=smoothstep(.14,4.978,height);
    float phase=.39*garden.x+.286*garden.z-.215*height;
    float front=sec*1.37-phase;
    float gust=.78+.22*sin(sec*.689-.205*garden.x);
    float longWave=(sin(front)+.38*sin(sec*2.174-.72*phase+.44))*gust;
    float weight=.137*sway;
    transformed.x+=weight*longWave;
    transformed.z+=weight*(.38*sin(front-.647)+.22*sin(sec*1.72+.446*phase));
    transformed.y-=.13*weight*longWave*longWave;
    ${leaf?`
    float flutter=sin(sec*3.34+garden.x*3.48+garden.z*2.09+position.y*1.35);
    float shoots=sin(sec*5.86-4.13*garden.x+3.51*garden.z+5.1*height);
    float lifted=smoothstep(.12,1.65,height)*gust;
    transformed.x+=lifted*(.026*flutter+.009*shoots);
    transformed.y+=lifted*(.017*shoots+.012*flutter);
    transformed.z+=lifted*.017*sin(sec*2.96+garden.z*3.19+height);
    `:''}
    `)
  }
 })
 return t=>{seconds.value=t}
}


// A single instanced draw for leaves tumbling down from the two street zelkovas.
// The short landing phase reduces the angle of attack before they settle.
export function drift(front){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute([
   -.52,0,0, -.21,.043,-.19, .205,.04,-.174, .5,0,0,
   .161,.062,.164,-.221,.073,.193,-.01,-.031,0],3))
 geo.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6])
 geo.computeVertexNormals()
 const leaves=new T.InstancedMesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.88}),18)
 leaves.name='Windfall';leaves.frustumCulled=false;front.add(leaves)
 const colors=[0xc7cc48,0xf7c04b,0x95b637,0xcdd94b,0xf6d670]
 for(let i=0;i<leaves.count;i++)leaves.setColorAt(i,new T.Color(colors[i%5]))
 const pose=new T.Object3D()
 return t=>{
  for(let i=0;i<leaves.count;i++){
   const side=i%2?1:-1,phase=i*7.43
   const u=(t/(7.2+1.24*Math.cos(phase))+i*.328717)%1
   const q=Math.min(1,u*1.42),free=1-smooth((q-.9)*10)
   const gust=.53*Math.sin(phase+2.2*t)+.16*Math.sin(phase-.91*t)
   const x=6.61*side+1.57*Math.cos(phase)+2.81*u+gust*free
   const y=.086+(1-q)*(3.58+Math.cos(phase)*.49)+.118*free*Math.sin(phase+t*3.4)
   const z=7.82+.78*Math.sin(phase)+1.315*u+Math.sin(phase+t*2.24)*.3*free
   pose.position.set(x,y,z)
   pose.rotation.set(free*(.73*Math.sin(phase+2.97*t)+.25),phase+2.11*q,free*.686*Math.sin(phase+t*2.7))
   pose.scale.setScalar((.124+.029*Math.cos(phase))*smooth(u*8)*smooth((1-u)*7))
   pose.updateMatrix()
   leaves.setMatrixAt(i,pose.matrix)
  }
  leaves.instanceMatrix.needsUpdate=true
 }
}
