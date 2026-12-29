import * as T from './vendor/three.module.min.js'
import {milestoneX} from './events.js'

// The last exhibit is a continuous woven label on two upright brass rollers.
export function buildReel(g,{group,wood,bar,metal,disk,ring,ball,cone,animate}){
 const reel=group(g,milestoneX(7),2.229,-1.821)
 const gold=0xe6b466,dark=0x173841,navy=0x112547,orange=0xf05635
 const post=.483
 wood(reel,0,.067,0,1.026,.122,.376,dark)
 bar(reel,0,.114,0,1.045,.018,.39,gold,-5)
 bar(reel,0,.038,.187,.945,.009,.017,gold,-5)
 metal(reel,0,.188,.186,.013,.782,gold).rotation.z=Math.PI/2
 const shuttle=group(reel,0,.188,.186)
 disk(shuttle,0,0,0,.051,.023,gold)
 disk(shuttle,0,0,.015,.032,.016,orange,-9)
 // Preserve the slide's local origin through the renderer's static batching.
 animate(shuttle,'Label shuttle',()=>{})
 for(const d of [-1,1]){
  const x=post*d,ink=d<0?navy:orange
  metal(reel,x,.539,0,.033,.878,gold)
  for(const y of [.281,.891]){
   metal(reel,x,y,0,.092,.043,gold)
   metal(reel,x,y+(y<.5?-.032:.032),0,.079,.033,ink)
   metal(reel,x,y+(y<.5?-.059:.059),0,.058,.019,gold)
  }
  ball(reel,x,.972,0,.033,gold)
  for(const y of [.204,.91])disk(reel,x,y,.075,.019,.022,gold)
  cone(reel,d*.324,.968,-.129,ink,.32)
  metal(reel,d*.324,.899,-.077,.016,.278,gold)
  bar(reel,x,.867,-.087,.039,.037,.115,gold,-5)
 }
 bar(reel,0,.893,-.113,.99,.036,.051,gold,-5)
 bar(reel,0,.587,-.087,.96,.567,.051,dark,-7)
 if(typeof document.getElementById!=='function')return
 const cloth=labelCloth()
 reel.add(cloth)
 g.userData.windLabel=f=>{
  // The printed area follows the motion of the bolt. At its midpoint the
  // viewer sees both complete marks at the same scale.
  const t=Math.max(0,Math.min(1,f))
  const opening=1-Math.pow(Math.abs(2*t-1),1.44)
  const span=1.103+1.397*opening
  const tex=cloth.material.map
  tex.repeat.set(span/3,span*.5/1.5)
  tex.offset.set((1.5+(t-.5)*1.192)/3-tex.repeat.x/2,.5-tex.repeat.y/2)
  shuttle.position.x=.736*(t-.5)
 }
 g.userData.windLabel(1)
}

function labelCloth(){
 // The original transparent PNGs are printed once. Scrolling only changes
 // the texture coordinates of a curved mesh, never the pixels of a logo.
 const panel=document.createElement('canvas')
 panel.width=2304;panel.height=1152
 const c=panel.getContext('2d')
 c.fillStyle='#fff4dd';c.fillRect(0,0,2304,1152)
 const mark=(id,x,w)=>{
  const pic=document.getElementById(id),h=w*pic.naturalHeight/pic.naturalWidth
  c.drawImage(pic,x-w/2,576-h/2,w,h)
 }
 mark('brand-2024',694.27,836)
 mark('brand-day',1609.73,610)
 c.strokeStyle='#97603185';c.lineWidth=3;c.setLineDash([9,9])
 c.beginPath();c.moveTo(1152,120);c.lineTo(1152,521);c.moveTo(1152,631);c.lineTo(1152,1032);c.stroke()
 c.setLineDash([]);c.lineWidth=8;c.lineCap='round';c.lineJoin='round';c.strokeStyle='#a36128'
 c.beginPath();c.moveTo(1127,576);c.lineTo(1177,576);c.lineTo(1157,557);c.moveTo(1177,576);c.lineTo(1157,595);c.stroke()
 for(let y=0;y<1152;y+=4){c.fillStyle='#5224100a';c.fillRect(0,y,2304,1)}
 for(let x=0;x<2304;x+=5){c.fillStyle='#814f2510';c.fillRect(x,0,1,1152)}
 const tex=new T.CanvasTexture(panel);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const pos=[],uv=[],col=[],idx=[],n=96
 for(let i=0;i<=n;i++){
  const s=(i/n-.5)*1.166,a=Math.max(0,(Math.abs(s)-.483)/.064)
  const x=Math.sign(s)*(Math.min(.483,Math.abs(s))+.064*Math.sin(a))
  const z=.064*Math.cos(a)+.012*Math.max(0,1-(x/.483)**2)
  for(let j=0;j<9;j++){
   const y=j/8
   const shade=(.995-.39*(1-Math.cos(a))+.025*Math.cos(11*x))*(1-.105*Math.pow(2*y-1,8))
   pos.push(x,.586+.565*(y-.5),z)
   col.push(shade,shade,shade);uv.push(i/n,y)
   if(i<n&&j<8){
    const k=i*9+j
    idx.push(k,k+9,k+1,k+1,k+9,k+10)
   }
  }
 }
 const geo=new T.BufferGeometry()
 for(const [key,attr,size] of [['position',pos,3],['color',col,3],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(attr,size))
 geo.setIndex(idx);geo.computeVertexNormals()
 const mat=new T.MeshBasicMaterial({map:tex,vertexColors:true,toneMapped:false,transparent:true})
 // Keep the woven hems parallel to the spindles' upper and lower caps.
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 hemUv;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nhemUv=uv;')
  shader.fragmentShader='varying vec2 hemUv;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    float edge=min(hemUv.y,1.-hemUv.y);
    float seam=1.-smoothstep(.004,.008,abs(edge-.044));
    float stitch=smoothstep(.14,.21,fract(hemUv.x*47.));
    vec3 thread=mix(vec3(.02,.045,.104),vec3(.86,.128,.039),smoothstep(.475,.525,vMapUv.x));
    diffuseColor.rgb=mix(diffuseColor.rgb,thread,.72*seam*stitch);
    diffuseColor.rgb*=.81+.19*smoothstep(.0,.021,edge);`)
 }
 const fabric=new T.Mesh(geo,mat);fabric.name='FEETO woven label'
 return fabric
}

