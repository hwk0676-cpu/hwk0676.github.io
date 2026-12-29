import {reveal} from './comparison.js'
import {inspector} from './focus.js'
import {streetMotion,breeze,drift} from './air.js'
import {shadowKit} from './shadows.js'
import {galleryKit} from './gallery.js'
import {neighborhood,seoul} from './city.js'
import {makeAtelier} from './atelier.js'
import {mergeRoom,lightRig,instanceRuns,useLightAtlas} from './finish.js'
import {positionCamera} from './motion.js'
import {crew} from './cotton.js'
import {form} from './sock.js'

import * as T from './vendor/three.module.min.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
const P={pink:0xf05635,lime:0xb1ce39,cream:0xfff5df,brick:0xe18c65,brick2:0xc9764f,ink:0x5a4236,glass:0x638d85,white:0xfff9ee,floor:0xe9cfb8,leaf:0xa9ba45};
const sockColors=[0xbb384c,0x8c6fc6,0xfff7de,0xe4c398,0xf6d465,0xefa838,0xa7dbce,0xb3c9e4,0xcbb5e4,0xedb2bf,0xe85367,0x565354,0xc8b59f,0x8abdb5];
const boxGeo=new RoundedBoxGeometry(1,1,1,1,.045),sphereGeo=new T.SphereGeometry(1,14,10),cylGeo=new T.CylinderGeometry(1,1,1,16),mats=new Map();
function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.78,metalness:0}));return mats.get(c)}
function mesh(g,geo,c,x,y,z,sx=1,sy=1,sz=1,shadow=true){const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=shadow;m.receiveShadow=true;g.add(m);return m}
const boxes=new Map()
function b(g,x,y,z,w,h,d,c,shadow=true){
 const key=[w,h,d].join('/');
 if(!boxes.has(key)){
  const r=Math.min(.069,Math.min(w,h,d)*.24),L=[w,h,d]
  let div=L.map(a=>a>.32?Math.min(42,Math.ceil(a/.36))+2:1)
  if(Math.max(...L)<.32||Math.min(...L)<.022)div=[1,1,1]
  if(Math.min(...L)<.09)div=L.map(a=>a>.7?4:1)
  const geo=new T.BoxGeometry(w,h,d,...div),p=geo.attributes.position,n=geo.attributes.normal
  for(let i=0;i<p.count;i++){
   let a=new T.Vector3().fromBufferAttribute(p,i)
   for(let j=0;j<3;j++){
    let v=a.getComponent(j),s=L[j],k=div[j],l=Math.round((v/s+.5)*k)
    if(l>0&&l<k)a.setComponent(j,((l-1)/(k-2)-.5)*(s-2*r))
   }
   let inner=a.clone().clamp(new T.Vector3(-w/2+r,-h/2+r,-d/2+r),new T.Vector3(w/2-r,h/2-r,d/2-r))
   let v=a.sub(inner).normalize()
   inner.addScaledVector(v,r);p.setXYZ(i,...inner.toArray())
   if(Math.min(...div)>1)n.setXYZ(i,...v.toArray())
  }
  boxes.set(key,geo)
 }
 return mesh(g,boxes.get(key),c,x,y,z,1,1,1,shadow)
}
const sphere=(g,x,y,z,r,c,sy=1)=>mesh(g,sphereGeo,c,x,y,z,r,r*sy,r);
const cyl=(g,x,y,z,r,h,c)=>mesh(g,cylGeo,c,x,y,z,r,h,r);

function textTexture(text,opts,ratio){
 const c=document.createElement('canvas')
 c.width=opts.street?(text.length>5?512:256):text.length<=4?512:text.length>9?1536:1024
 c.height=Math.ceil(c.width/ratio)
 const ctx=c.getContext('2d')
 ctx.fillStyle=opts.color||'#4c342c'
 ctx.textAlign='center'
 ctx.textBaseline='alphabetic'
 const family=opts.wordmark?'880 ':(opts.italic?'italic ':'')+'800 '
 const font='px Pretendard, "Noto Sans KR", sans-serif'
 ctx.font=family+'100'+font
 const metric=ctx.measureText(text)
 const fs=Math.min(.92*c.width/metric.width*100,.72*c.height)
 ctx.font=family+fs+font
 const {actualBoundingBoxAscent:a,actualBoundingBoxDescent:d}=ctx.measureText(text)
 ctx.fillText(text,c.width*.5,(c.height+a-d)*.5)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=8
 return tex
}
const signatures=new Map()
function plate(g,text,x,y,z,w,h,opts={}){
 if(opts.wordmark && document.getElementById){
  const variant=opts.wordmark==='2024'?'brand-2024':opts.color.startsWith('#f')?'brand-night':'brand-day'
  if(!signatures.has(variant)){
   const tex=new T.Texture(document.getElementById(variant))
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;tex.needsUpdate=true
   signatures.set(variant,tex)
  }
  const {naturalWidth,naturalHeight}=signatures.get(variant).image
  const ratio=naturalWidth/naturalHeight
  w=Math.min(w,h*ratio);h=w/ratio
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
   map:signatures.get(variant),transparent:true,depthWrite:false,side:T.FrontSide,toneMapped:false
  }))
  m.position.set(x,y,z);g.add(m);return m
 }
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
  map:textTexture(text,opts,w/h),transparent:true,depthWrite:false,side:T.FrontSide
 }))
 m.position.set(x,y,z);g.add(m);return m
}
function thread(g,points,r=.045,color=P.pink){const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return mesh(g,new T.TubeGeometry(path,points.length<4?9:55,r,7,false),color,0,0,0)}
const sh=new T.Shape();sh.moveTo(-.28,1.15);sh.lineTo(.30,1.15);sh.quadraticCurveTo(.36,1.15,.36,1.04);sh.lineTo(.36,.15);sh.quadraticCurveTo(.35,-.04,.58,-.07);sh.lineTo(1.0,-.07);sh.quadraticCurveTo(1.25,-.07,1.25,-.35);sh.quadraticCurveTo(1.2,-.57,.90,-.57);sh.lineTo(-.13,-.57);sh.quadraticCurveTo(-.43,-.54,-.43,-.28);sh.lineTo(-.38,1.04);sh.quadraticCurveTo(-.38,1.15,-.28,1.15);const sockGeo=new T.ExtrudeGeometry(sh,{depth:.22,bevelEnabled:true,bevelThickness:.09,bevelSize:.08,bevelSegments:3,steps:1,curveSegments:12});
const shapes=new Map()
function knitGeometry(N){
 if(shapes.has(N))return shapes.get(N)
 const {points,uv,faces,zones}=form(N,N>=96?3:1)
 const parts=[[],[],[],[]]
 faces.forEach(([a,b,c,d],i)=>{
  parts[zones[i]].push(a,b,c)
  if(d!==undefined)parts[zones[i]].push(a,c,d)
 })
 let prev=0
 for(const [radius,y] of [[.975,.015],[.944,-.14],[.91,-1.84],[.69,-7],[.001,-9]]){
  const now=points.length/3
  for(let i=0;i<N;i++){
   points.push(points[3*i]*radius,y,points[3*i+2]*radius)
   uv.push(i/N,-y*.025)
   const k=(i+1)%N
   parts[3].push(now+i,now+k,prev+i,prev+i,now+k,prev+k)
  }
  prev=now
 }
 const base=new T.BufferGeometry()
 base.setAttribute('position',new T.Float32BufferAttribute(points,3))
 base.setIndex(parts.flat());base.computeVertexNormals()
 const normals=base.attributes.normal.array
 const result=parts.map((part,zone)=>{
  const geom=new T.BufferGeometry(),lookup=new Map(),pos=[],nor=[],stitches=[],idx=[]
  for(let t=0;t<part.length;t+=3){
   const seam=part.slice(t,t+3).some(i=>uv[2*i]>.8)
   for(let k=t;k<t+3;k++){
    const i=part[k],u=uv[2*i],wrap=seam&&u<.2?1:0,key=i*2+wrap
    if(!lookup.has(key)){
     lookup.set(key,pos.length/3)
     pos.push(...points.slice(i*3,i*3+3));nor.push(...normals.subarray(i*3,i*3+3))
     stitches.push((u+wrap)*72,uv[2*i+1]*91,zone===3?0:1)
    }
    idx.push(lookup.get(key))
   }
  }
  geom.setIndex(idx)
  for(const [key,values] of [['position',pos],['normal',nor],['fabric',stitches]])geom.setAttribute(key,new T.Float32BufferAttribute(values,3))
  return geom
 })
 shapes.set(N,result);return result
}
function sock(g,x,y,z,s,c,accent=P.pink,angle=0,hero=false){
 const group=new T.Group();group.name='FEETO Crew'
 const {height=34,design=0,third=0xfff2d7,lod=false}=typeof hero==='object'?hero:{}
 group.position.set(x+(hero?0:.08*s),y+(hero?height:34.66)*.056*s,z+.08*s)
 group.scale.setScalar(s*.056);group.rotation.y=angle;g.add(group)
 if(hero){
  const obj=crew(c,accent,lod||hero==="sample"?"sample":false,height,design,third)
  if(!obj.geometry.boundingBox)obj.geometry.computeBoundingBox()
  group.position.y=y-obj.geometry.boundingBox.min.y*s*.056
  group.add(obj)
 }
 else knitGeometry(s>.52?40:32).forEach((geom,i)=>mesh(group,geom,[c,accent,accent,0x958b94][i],0,0,0))
 return group
}
function yarn(g,x,y,z,r,c){
 const roll=new T.Group();g.add(roll);roll.name='Wound yarn';roll.position.set(x,y,z);roll.scale.setScalar(r)
 sphere(roll,0,0,0,.987,c)
 for(let j=0;j<3;j++)for(let i=-3;i<=3;i++){
  const a=.115*i,ring=mesh(roll,new T.TorusGeometry(Math.sqrt(1-a*a)+.015*j,.054,6,36),c,0,0,0)
  ring.rotation.set(.28*j,1.55,j*1.18-.6)
  ring.quaternion.setFromEuler(new T.Euler(.21*j,1.57,j*1.05-.59,'ZXY'));ring.translateZ(a)
 }
 return roll
}

import {software} from './software.js';
export function createExperience(canvas,bake){
const world=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.037,1800);
let gl,draw;
try{if(canvas.getContext('webgl2',{alpha:true,antialias:true})){
 gl=new T.WebGLRenderer({canvas,alpha:true,antialias:true});gl.setPixelRatio(Math.min(2,devicePixelRatio));
 draw=lightRig(gl,world,cam)
}}catch{}
if(!draw)draw=software(canvas,T,boxGeo,sockGeo,sh,sphereGeo,cylGeo);
const front=new T.Group();front.name='Shop exterior';

const white=0xfff5da,steel=0x243c3c,aqua=0x548fa6,coral=0xff5572;
const store=new T.Group(),map=new T.Group()
const [archive,logo,makers]=galleryKit({b,mesh,plate,thread,sock,yarn,cyl})
const doors=makeAtelier({front,store,b,mesh,sock,plate,thread,yarn,gl})
const town=new T.Group();town.name='Dobong';world.add(town,map);
town.add(front,store,archive,logo,makers);
archive.position.set(9,0,-1.38);archive.scale.setScalar(.72);
logo.position.set(13,0,.67);logo.scale.setScalar(.72);logo.rotation.y=-Math.PI/2;
makers.position.set(9,0,3.28);makers.scale.setScalar(.7);makers.rotation.y=Math.PI;
const gallery=new T.Group();town.add(gallery);
b(gallery,9.7,-.1,.69,11,.27,9.04,0xd2966c);
b(gallery,9.65,4.6,.69,10.35,.16,9.08,white);
b(gallery,9.8,2.3,-3.88,10.3,4.6,.16,white);
b(gallery,15.1,2.3,.6,.18,4.6,9.1,white);
b(gallery,9.82,2.3,5.25,10.28,4.6,.17,0xd9b48c);
b(gallery,9.82,4.76,.63,10.45,.2,9.5,0xb47c59);
for(let j=0;j<4;j++){
 let x=6.14+j*2.45;
 b(gallery,x,2.19,5.39,2.08,2.87,.14,white);
 b(gallery,x,2.19,5.48,1.87,2.65,.11,aqua);
 b(gallery,x,2.19,5.58,.08,2.77,.1,white);
 b(gallery,x,3.05,5.58,1.98,.08,.11,white);
 b(gallery,x,4.45,1,.1,.12,6,white);
 for(let z of [-1.9,2.8]){cyl(gallery,x,4.26,z,.14,.28,steel);cyl(gallery,x,4.09,z,.12,.07,white)}
}
for(let i=0;i<18;i++)b(gallery,10.395,.042,-3.58+i*.5,9.275,.04,.493,[0xdfb78d,0xe8c39f,0xeac8a5,0xe6bc92][i%4]).userData.surface=-2
thread(gallery,[[5.768,.091,2.391],[6.732,.091,1.72],[7.887,.091,.735],[8.91,.091,.885],[9.189,.091,1.622],[8.466,.092,1.715],[8.513,.115,.594],[9.9,.091,-.417],[11.346,.091,.356]],.024,P.pink)
const district=new T.Group();town.add(district)
neighborhood({g:district,mesh,b,cyl,plate})
const mist=new T.Group();world.add(mist);
;[store,archive,logo,makers,gallery,district,map,mist].forEach((o,i)=>o.name=['Store','Archive','Identity','Makers','Exhibition','Neighborhood','Seoul','Clouds'][i]);
const {db,pin}=seoul({map,mesh,plate,thread,gl})
let start=0;
town.traverse(o=>{
 if(!o.isMesh||o.material.transparent)return;
 const count=o.geometry.attributes.position.count;
 if(bake)o.userData.light=bake.subarray(start,start+count);
 if(gl&&bake&&o.userData.nature){
   const colors=o.geometry.attributes.color.array,light=o.userData.light
   const low=o.userData.nature==='wood'?.28:.21
   for(let i=0,k=0;i<count;i++){
    const f=low+(.99-low)*Math.pow(light[i]/255,1.17)
    colors[k++]*=f;colors[k++]*=f;colors[k++]*=f
   }
 }
 if(gl&&bake&&o.geometry.attributes.knit){
   const original=o.geometry,copy=new T.BufferGeometry()
   for(const k of Object.keys(original.attributes))copy.setAttribute(k,original.attributes[k])
   copy.index=original.index
   const knit=original.attributes.knit.clone()
   for(let i=0;i<count;i++)knit.setW(i,knit.getW(i)*(.45+.61*(o.userData.light[i]??255)/255))
   copy.setAttribute('knit',knit);o.geometry=copy
 }
 start+=count
})

if(bake&&bake.length!==start&&bake.length!==start+1024*1024)console.warn('Unexpected lighting mesh size',start,bake.length)
if(gl&&bake?.length===start+1024*1024)useLightAtlas(bake.subarray(start))
let traffic,wind,leaves
const movements=[]
if(gl){
 traffic=streetMotion(gl,town,district)
 wind=breeze(town)
 shadowKit({store,front,logo,makers,map,archive})
 const dynamic=new Set()
 // Batch moving assemblies in local coordinates, retaining their pivot and parent.
 town.traverse(o=>{if(o.userData.animate)movements.push(o)})
 for(const o of movements){
   if(o.isMesh||o.children.every(c=>c.userData.cotton))dynamic.add(o)
   else {
    const batch=mergeRoom(o,doors,dynamic)
    dynamic.add(batch)
   }
 }

 for(const room of [front,store,archive,logo,makers,district,gallery]){
   const runs=instanceRuns(room,doors,dynamic)
   mergeRoom(room,doors,dynamic)
   for(const batch of runs)room.add(batch)
 }
 traffic.restore()
 leaves=drift(front)
}
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));

let last=-1,previous=0,slowFrames=0,scale=1

// One independent clock for both exterior views. Camera motion and ambient
// animation share frames, so scrolling faster never speeds up traffic.
const media=gl?matchMedia('(prefers-reduced-motion: reduce)'):null
let preview=-1,clock=0,stamp=null,lastMove=-Infinity,frame=0,paused=!!media?.matches,contextOK=true
const exterior=()=>preview>=0||(last>=0&&last<.48)||(last>4.75&&last<5.86)
const animated=()=>preview>=0||(last>=0&&last<5.86)
const buttons=gl?[...document.querySelectorAll('[data-street-motion]')]:[]
let lastControls=''
function controls(){
 if(!gl)return
 const mode=preview>=0?'view':canvas.parentElement?.id==='stage'?'tour':'walk'
 const show=animated()&&(mode!=='walk'||last>.156)
 const key=mode+exterior()+'/'+show+'/'+paused
 if(lastControls===key)return
 lastControls=key
 for(const button of buttons){
   button.hidden=!show||button.dataset.streetMotion!==mode
   const text=(exterior()?'거리':'전시')+(paused?' 움직임 재생':' 움직임 일시 정지')
   button.setAttribute('aria-label',text)
   button.title=text
   button.querySelector('use').setAttribute('href',paused?'#play':'#pause')
 }
}
function available(){
 if(!gl||!contextOK||document.hidden||paused||!animated()||!canvas.isConnected)return false
 const host=canvas.parentElement?.id
 if(host==='live-window')return preview>=0&&document.getElementById('photo').open
 if(host==='stage')return document.getElementById('tour').open&&!document.querySelector('dialog.info[open]')
 return host==='walk'&&last>.008&&!document.querySelector('dialog[open]')
}
function sample(now){
 if(!available()){stamp=null;return}
 if(stamp!==null)clock+=Math.max(0,Math.min(.085,(now-stamp)/1000))
 stamp=now
 if(exterior()){
  traffic.update(clock)
  wind(clock);leaves(clock)
 }else for(const o of movements)o.userData.animate(clock)
}
function schedule(){
 controls()
 if(!available()){
  if(frame)cancelAnimationFrame(frame)
  frame=0;stamp=null
 }else if(!frame)frame=requestAnimationFrame(idle)
}
function idle(){
 frame=0
 if(!available()){stamp=null;return}
 const now=performance.now()
 if(now-lastMove>24){
   sample(now)
   draw(last,world,cam,false)
 }
 frame=requestAnimationFrame(idle)
}
function setPaused(value){
 paused=value
 stamp=null
 schedule()
}
if(gl){
 traffic.update(0)
 wind(0);leaves(0)
 for(const button of buttons)button.addEventListener('click',()=>setPaused(!paused))
 media.addEventListener('change',()=>setPaused(media.matches))
 document.addEventListener('visibilitychange',schedule)
 canvas.addEventListener('webglcontextlost',()=>{contextOK=false;schedule()})
 canvas.addEventListener('webglcontextrestored',()=>{contextOK=true;schedule()})
 const dialogs=new MutationObserver(schedule)
 for(const d of document.querySelectorAll('dialog'))dialogs.observe(d,{attributes:true,attributeFilter:['open']})
}
const inspect=document.getElementById?.('closeup')&&inspector({
 canvas,cam,archive,makers,gl,move,draw:(t,c)=>draw(t,world,c,false),
 returnTo(t){resize();move(t);if(canvas.parentElement.id==='walk')window.dispatchEvent(new Event('tourreturn'))}
})
const viewpoints=[
 [[10.2,6.804,25.64],[.25,4.24,5.36],41.4],
 [[12.43,3.345,19.556],[6.61,1.014,10.982],39.55],
 [[-11.83,4.038,21.53],[-6.125,1.26,12.816],43.49],
 [[-21.83,18.404,32.5],[.23,5.97,-1.149],41.51]
]
function streetView(index){
 preview=index
 resize()
 if(index>=0)move(.093)
 else schedule()
}
function resize(){
 last=-1
 if(gl&&canvas.clientWidth&&canvas.clientHeight){
  gl.setPixelRatio(scale*Math.min(canvas.clientWidth<650?1.6:1.75,devicePixelRatio,Math.sqrt(2180000/(canvas.clientWidth*canvas.clientHeight))))
  gl.setSize(canvas.clientWidth,canvas.clientHeight,false)
 }
}
resize()
function move(t){
 if(!canvas.clientWidth||!canvas.clientHeight||last===t)return
 if(gl){
  const now=performance.now(),dt=now-previous
  previous=now
  if(dt>116||dt<23)slowFrames=Math.max(0,slowFrames-2)
  else if(dt>(canvas.clientWidth<650?35:24))slowFrames++
  if(slowFrames>14&&scale>.68){scale=Math.max(.68,scale*.83);slowFrames=0;resize()}
 }
 last=t

 positionCamera(cam,canvas,t,doors)
 const close=ease((t-2.02)/.252)*ease((2.98-t)/.252)
 archive.userData.windLabel?.(t<2.272?1-close:reveal(t))
 if(inspect){
  const stage=canvas.parentElement?.id==='stage'
  const host=stage?canvas.parentElement:document.getElementById('viewport')
  host.classList.toggle('at-label',close>0)
  if(close){
   const unit=canvas.clientHeight/Math.max(stage?1.5:1.75,1.39/cam.aspect)
   host.style.setProperty('--loom-unit',unit+'px')
   host.style.setProperty('--loom-focus',close*close)
  }else if(host.style.getPropertyValue('--loom-focus'))host.style.removeProperty('--loom-focus')
 }
 // Reserve the lower part of the viewport for captions without moving the dolly.
 const display=ease((t-1.75)/.25)*(1-ease((t-4.04)/.26))
 if(display&&canvas.parentElement?.id==='walk'){
   const rise=display*(.048+.026*(1-ease(Math.abs(t-2)/.27))+.038*(1-ease((cam.aspect-.59)/.64)))
   cam.projectionMatrix.elements[9]-=2*(rise*(1-close)+close*(cam.aspect<.91?.133:.145))
   cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
 }
 // Make room for the traffic at the bottom of a wide tour viewport.
 if(preview<0&&canvas.parentElement?.id==='stage'){
  const amount=ease((cam.aspect-1.08)/.6)*Math.max(1-ease(t/.39),1-ease(Math.abs(5-t)/.255))
  cam.rotation.x-=.067*amount
  cam.fov+=6.3*amount
  cam.updateProjectionMatrix()
  if(close){
   cam.projectionMatrix.elements[9]-=.149*close
   cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  }
 }
 if(preview>=0){
  const [eye,aim,fov]=viewpoints[preview]
  cam.position.set(...eye);cam.lookAt(...aim);cam.fov=fov;cam.updateProjectionMatrix()
 }
 const q=ease((t-5.65)/.5);
 town.scale.setScalar(1-.9999*q);town.position.y=-.82*q;town.visible=q<1;
 mist.visible=false;
 mist.scale.setScalar(ease((t-5.37)/.12)*(1-ease((t-5.66)/.3)));
 map.visible=t>5.49;
 district.visible=t<.48||t>4.75;
 front.visible=t<1.34||t>3.47&&t<5.72;
 store.visible=t<5.48
 gallery.visible=archive.visible=t<5.52
 logo.visible=makers.visible=t>=1.19&&t<5.5
 
 for(const item of map.children)if(item.name==="Stitch shadow"){item.visible=t>6.49;item.material.opacity=.084*ease((t-6.49)/.39)}
 db.position.y=.52*ease((t-6.39)/.55);pin.visible=t>6.39;pin.position.y=db.position.y+.27;pin.scale.setScalar(ease((t-6.39)/.32));
 if(gl){lastMove=performance.now();sample(lastMove);schedule()}
 draw(t,world,cam,false)
 inspect?.(t)
}
return {world,cam,gl,move,resize,streetView,hardware:!!gl}
}

