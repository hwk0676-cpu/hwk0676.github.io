import * as T from './vendor/three.module.min.js'
import {crew} from './cotton.js'
const PI=Math.PI
import {bundle,threadOnFloor} from './winding.js'
export function still(canvas){
 const gl=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-30,30,25,-25,1,150)
 cam.position.z=78
 const key=new T.DirectionalLight(0xfff0e3,2.175),rim=new T.DirectionalLight(0xffe1ca,2.13)
 key.position.set(-9,10,6);rim.position.set(7,5,-6)
 scene.add(key,rim,new T.HemisphereLight(0xfff8f0,0xffd5d2,1.52))
 const pair=new T.Group();scene.add(pair)
 const lineup=[
  [0xfff6e7,0xf05635,0xe9b655,33.6,0,-11.7,15.2,.913,-.071],
  [0x26544b,0xa1c999,0x1b393a,43.5,1,.58,20.1,.847,.017],
  [0xfff6e7,0xe96338,0x34645c,22.2,2,12.86,5.01,.914,.1]
 ]
 const socks=lineup.map(([base,accent,third,height,design,x,y,scale,tilt],i)=>{
  const pivot=new T.Group();pair.add(pivot)
  const m=crew(base,accent,true,height,design,third)
  pivot.position.set(x,y,i===0?5:i===1?0:-4)
  pivot.scale.setScalar(scale)
  pivot.rotation.set(.214,PI+.75,tilt,'ZXY')
  pivot.add(m)
  return pivot
 })
 const tex=document.createElement('canvas');tex.width=tex.height=256
 const ctx=tex.getContext('2d'),grad=ctx.createRadialGradient(128,128,0,128,128,128)
 for(let i=0;i<=12;i++)grad.addColorStop(i/12,'rgba(99,51,34,'+Math.exp(-.039*i*i)+')')
 ctx.fillStyle=grad;ctx.fillRect(0,0,256,256)
 const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace
 function shadow(x,y,w,h,alpha,angle){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({transparent:true,map,opacity:alpha,depthWrite:false}))
  m.position.set(x,y,-18);m.rotation.z=angle;scene.add(m)
 }
 shadow(-16.87,-16.04,22.1,3.82,.26,.09);shadow(-17.66,-16.35,12,1.89,.19,.05)
 shadow(-4.91,-16.58,21.8,3.6,.3,.09);shadow(9,-16.64,21.12,3.56,.31,.07)
 shadow(20.89,-21.37,19,3.94,.34,.045);shadow(18.86,-21.6,10,1.6,.55,0)
 bundle(scene);threadOnFloor(scene)
 let x=0,y=0,toX=0,toY=0,frame=0
 function draw(){
  frame=0
  x+=(toX-x)*.135;y+=(toY-y)*.135
  socks[0].rotation.y=PI+.81+x*.139;socks[1].rotation.y=PI+.792+x*.13;socks[2].rotation.y=PI+.794+x*.187
  socks[0].rotation.x=.211+y*.06;socks[1].rotation.z=.017-y*.026;socks[2].rotation.x=.285+y*.073
  gl.render(scene,cam)
  if(Math.abs(toX-x)+Math.abs(toY-y)>.004)frame=requestAnimationFrame(draw)
 }
 function resize(){
  let w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  let H=Math.max(50,56*h/w),W=H*w/h
  Object.assign(cam,{left:-W/2,right:W/2,top:H/2,bottom:-H/2});cam.updateProjectionMatrix()
  gl.setPixelRatio(Math.min(2,Math.max(1.65,devicePixelRatio),Math.sqrt(2550000/(w*h))));gl.setSize(w,h,false)
  draw();canvas.classList.add('rendered')
 }
 new ResizeObserver(resize).observe(canvas);resize()
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 addEventListener('pointermove',e=>{
   if(scrollY>innerHeight||reduced.matches||e.pointerType!=='mouse')return
   toX=e.clientX/innerWidth*2-1;toY=e.clientY/innerHeight*2-1
   if(!frame)frame=requestAnimationFrame(draw)
 },{passive:true})
}
