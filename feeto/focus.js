import {compareControls} from './comparison.js'
import * as T from './vendor/three.module.min.js'
import {history,makers} from './exhibits.js'

const $=id=>document.getElementById(id)
const mix=(a,b,t)=>a+(b-a)*t
const two=n=>String(n).padStart(2,'0')
const curve=t=>t*t*(3-2*t)
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const xyz=new T.Vector3()

export function inspector({canvas,cam,archive,makers:wall,gl,move,draw,returnTo}){
 const dialog=$('closeup'),lens=$('lens'),subject=$('subject')
 const targets=document.createElement('div'),tip=document.createElement('button')
 targets.id='exhibit-targets';targets.hidden=true
 targets.setAttribute('role','group')
 tip.className='inspect-tip';tip.type='button';tip.setAttribute('aria-haspopup','dialog')
 tip.onclick=()=>{if(!dialog.open&&!targets.hidden)open(0,{detail:0})}
 let chapter=0,items=[],room,nodes=[],time=0,current=0,source,origin,pose,raf,closing=false
 let listEntry=null
 const camera=cam.clone()
 const heading=$('focus-name')
 const updateCompare=compareControls($('note-body'),value=>{
  archive.userData.windLabel?.(value)
  updateCompare(value)
  if(!closing)render(pose)
 })
 const point=([x,y,z])=>xyz.set(x,y,z).applyMatrix4(room.matrixWorld).project(cam)
 const targetCamera=()=>({
   p:cam.position.clone(),q:cam.quaternion.clone(),f:cam.fov,near:cam.near,
   x:cam.projectionMatrix.elements[8],y:cam.projectionMatrix.elements[9]
 })
 function mount(id){
  chapter=id;items=id===2?history:makers;room=id===2?archive:wall
  targets.setAttribute('aria-label',id===2?'연혁 모형 확대':'실타래와 제조사 확대')
  targets.dataset.chapter=id
  tip.innerHTML='<svg class="icon" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M10 7v6M7 10h6"/></svg>'+(id===2?'모형을 눌러 확대':'실타래를 눌러 확대')
  nodes=items.map((obj,i)=>{
   const b=document.createElement('button')
   b.type='button'
   b.dataset.object=i
   b.setAttribute('aria-label',obj.short+' 확대')
   b.setAttribute('aria-haspopup','dialog')
   b.title=obj.short
   let down
   b.onpointerdown=e=>{down=[e.clientX,e.clientY]}
   b.onpointercancel=()=>{down=null}
   b.onclick=e=>{
    if(e.detail&&(!down||Math.hypot(down[0]-e.clientX,down[1]-e.clientY)>12))return
    if(!targets.hidden&&!dialog.open)open(i,e)
   }
   b.onkeydown=e=>{
    const step={ArrowRight:1,ArrowLeft:-1,ArrowDown:id===2?1:4,ArrowUp:id===2?-1:-4}[e.key]
    if(!step)return
    e.preventDefault();e.stopPropagation()
    nodes[(i+step+nodes.length)%nodes.length].focus({preventScroll:true})
   }
   return b
  })
  targets.replaceChildren(...nodes,tip)
 }
 function sync(t){
  if(dialog.open)return
  time=t
  const host=canvas.parentElement,stage=host===$('stage'),walk=host===$('walk')
  const id=t>=1.63&&t<2.206?2:t>3.56&&t<4.29?4:0
  if(!id||(!stage&&!walk)){targets.hidden=true;return}
  if(id!==chapter)mount(id)
  const parent=stage?host:$('viewport')
  if(targets.parentNode!==parent){
   if(stage)parent.append(targets)
   else parent.insertBefore(targets,$('caption'))
  }
  targets.hidden=false
  room.updateWorldMatrix(true,false);cam.updateMatrixWorld()
  const w=canvas.clientWidth,h=canvas.clientHeight
  let min=h,max=0,count=0
  for(let i=0;i<items.length;i++){
   const el=nodes[i],points=[]
   let l=Infinity,r=-Infinity,u=Infinity,v=-Infinity,behind=false
   for(const corner of items[i].outline){
    const p=point(corner)
    if(p.z>1||p.z< -1)behind=true
    const x=(1+p.x)*w*.5,y=(1-p.y)*h*.5
    l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);v=Math.max(v,y)
    points.push([x,y])
   }
   el.hidden=behind||r<4||l>w-4||v<4||u>h-4||r-l<8||v-u<7
   if(el.hidden)continue
   count++;min=Math.min(min,u);max=Math.max(max,v)
   const pad=id===2?2:0
   el.style.cssText='left:'+(l-pad)+'px;top:'+(u-pad)+'px;width:'+(r-l+2*pad)+'px;height:'+(v-u+2*pad)+'px;clip-path:polygon('+points.map(([x,y])=>(x-l+pad).toFixed(1)+'px '+(y-u+pad).toFixed(1)+'px').join(',')+')'
  }
  const below=max+27,above=min-34
  const y=below<h*(stage?.96:.63)?below:above
  tip.hidden=count<2||y<(stage?18:82)||y>h-14
  tip.style.top=y+'px'
 }
 function copy(){
  const item=items[current],event=item.kind==='event',wheel=item.kind==='wheel'
  dialog.dataset.kind=item.kind
  dialog.classList.toggle('rebrand',!!item.rebrand)
  updateCompare(item.rebrand ? .5 : null)
  archive.userData.windLabel?.(item.rebrand ? .5 : 1)
  $('focus-kind').textContent=event?'핏토가 걸어온 길':wheel?'공동브랜드 이야기':'도봉 지역 제조사'
  $('focus-count').textContent=two(current+1)+' / '+two(items.length)
  $('focus-meta').textContent=item.meta
  heading.textContent=item.title
  $('focus-copy').textContent=item.copy
  const link=$('focus-link')
  link.hidden=!item.link
  if(item.link){link.href=item.link;link.textContent='도봉양말제조지원센터 업체정보 ↗'}
  dialog.style.setProperty('--read',(current+1)*100/items.length+'%')
  $('note-body').scrollTop=0
 }
 function render(p){
  pose=p
  camera.position.copy(p.p);camera.quaternion.copy(p.q)
  camera.near=p.near;camera.fov=p.f;camera.aspect=canvas.clientWidth/canvas.clientHeight
  camera.updateProjectionMatrix()
  camera.projectionMatrix.elements[8]=p.x;camera.projectionMatrix.elements[9]=p.y
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  camera.updateMatrixWorld()
  draw(time,camera)
 }
 // The inspection camera dolly uses a shifted projection to keep the object
 // square to the lens even when the reading pane moves below it on a phone.
 function destination(){
  const item=items[current],event=item.kind==='event',wheel=item.kind==='wheel'
  const box=subject.getBoundingClientRect(),w=canvas.clientWidth,h=canvas.clientHeight
  const cx=box.left+.5*box.width,cy=box.top+.5*box.height
  const scale=Math.min(box.width/item.width,box.height/item.height)
  const [x,y,z]=item.aim
  const focus=room.localToWorld(new T.Vector3(x,y,z))
  const eye=room.localToWorld(new T.Vector3(x+(event&&!item.rebrand?(current===2?.38:-.34):0),y+(item.rebrand ? .215 : event?.645:wheel?0:.096),z+(event?3.93:wheel?5.82:3.54)))
  const view=new T.Matrix4().lookAt(eye,focus,cam.up)
  const vertical=h*room.scale.x/scale
  const f=T.MathUtils.radToDeg(2*Math.atan(.5*vertical/eye.distanceTo(focus)))
  for(const [k,v] of Object.entries({cx,cy,unit:scale}))dialog.style.setProperty('--'+k,v+'px')
  // Clear the two foreground knitting machines on the lowest rack close-ups.
  const near=event?cam.near:eye.distanceTo(focus)-.83*room.scale.x
  return {p:eye,near,q:new T.Quaternion().setFromRotationMatrix(view),f,x:1-2*cx/w,y:2*cy/h-1}
 }
 function travel(end,duration,complete){
  cancelAnimationFrame(raf)
  const from=pose,start=performance.now()
  if(reduced()||!gl||duration===0){render(end);complete?.();return}
  function step(now){
   const k=Math.max(0,Math.min(1,(now-start)/duration)),u=curve(k)
   render({p:from.p.clone().lerp(end.p,u),q:from.q.clone().slerp(end.q,u),
    near:mix(from.near,end.near,u),f:mix(from.f,end.f,u),x:mix(from.x,end.x,u),y:mix(from.y,end.y,u)})
   if(k<1)raf=requestAnimationFrame(step)
   else complete?.()
  }
  raf=requestAnimationFrame(step)
 }
 function fit(){
  if(!gl)return
  const w=canvas.clientWidth,h=canvas.clientHeight
  gl.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2930000/(w*h))))
  gl.setSize(w,h,false)
 }
 function open(i,e){
  current=i;closing=false
  $('focus-back').lastChild.textContent=listEntry?'목록으로 돌아가기':'전시로 돌아가기'
  source=canvas.parentElement;origin=pose=targetCamera()
  canvas.dispatchEvent(new Event('inspect'))
  const from=canvas.getBoundingClientRect()
  selectSpindle(e)
  copy()
  dialog.showModal()
  lens.append(canvas)
  fit()
  if(!listEntry&&!reduced()&&source===$('stage')){
   const transform='translate('+from.left+'px,'+from.top+'px) scale('+from.width/lens.clientWidth+','+from.height/lens.clientHeight+')'
   lens.animate([{transform},{transform:'none'}],{duration:450,easing:'cubic-bezier(.32,0,.2,1)'})
  }
  travel(destination(),610)
 }
 function selectSpindle(e){
  const indicator=$('pinpoint')
  indicator.hidden=true
  if(current!==0||chapter!==4||!e.detail)return
  const b=canvas.getBoundingClientRect(),ray=new T.Raycaster()
  ray.setFromCamera({x:(e.clientX-b.left)*2/b.width-1,y:1-(e.clientY-b.top)*2/b.height},cam)
  const local=ray.ray.clone().applyMatrix4(room.matrixWorld.clone().invert())
  const v=local.intersectPlane(new T.Plane(new T.Vector3(0,0,1),1.859),new T.Vector3())
  if(!v||Math.hypot(v.x+3.424,v.y-2.935)<.78)return
  const a=Math.atan2(v.x+3.424,v.y-2.935),delta=Math.PI/20
  const phase=wall.getObjectByName('Forty spindles').rotation.z
  const theta=Math.round((a+phase)/delta)*delta-phase
  indicator.hidden=false
  indicator.style.setProperty('--px',1.366*Math.sin(theta))
  indicator.style.setProperty('--py',-1.366*Math.cos(theta))
 }
 function next(step){
  if(closing)return
  current=(current+step+items.length)%items.length
  $('pinpoint').hidden=true
  copy()
  if(!reduced())$('note-body').animate([{opacity:.3,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:245})
  travel(destination(),440)
 }
 function close(){
  if(closing)return
  closing=true;dialog.classList.add('leaving')
  archive.userData.windLabel?.(1)
  travel(origin,375,()=>dialog.close())
 }
 dialog.onclose=()=>{
  cancelAnimationFrame(raf)
  updateCompare(null)
  dialog.classList.remove('leaving')
  source.prepend(canvas)
  closing=false
  if(listEntry){
   const {at,button}=listEntry
   listEntry=null
   returnTo(at)
   button.focus({preventScroll:true})
   return
  }
  returnTo(time)
  if(!nodes[current].hidden)nodes[current].focus({preventScroll:true})
 }
 dialog.oncancel=e=>{e.preventDefault();close()}
 dialog.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();next(e.key==='ArrowRight'?1:-1)
  }
 }
 let start
 lens.onpointerdown=e=>{start=[e.clientX,e.clientY]}
 lens.onpointercancel=()=>{start=null}
 lens.onpointerup=e=>{
  if(!start)return
  const dx=e.clientX-start[0],dy=e.clientY-start[1]
  if(Math.abs(dx)>50&&Math.abs(dx)>1.25*Math.abs(dy))next(dx<0?1:-1)
  start=null
 }
 $('focus-next').onclick=()=>next(1)
 $('focus-prev').onclick=()=>next(-1)
 $('focus-back').onclick=close
 addEventListener('resize',()=>{if(dialog.open&&!closing){fit();travel(destination(),0)}})
 // Give small screens a second route to the same models via the larger text lists.
 function shortcuts(selector,id,offset,label){
  const entries=id===2?history:makers
  document.querySelectorAll(selector).forEach((row,i)=>{
   const button=document.createElement('button'),index=i+offset
   button.type='button';button.className='to-model'
   button.setAttribute('aria-haspopup','dialog')
   button.setAttribute('aria-label',entries[index].short+' 3D 확대')
   button.innerHTML=(entries[index].rebrand&&label?'두 로고 비교하기':label)+'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M10 7v6M7 10h6"/></svg>'
   button.onclick=()=>{
    if(dialog.open)return
    listEntry={at:time,button}
    move(id)
    open(index,{detail:0})
   }
   row.append(button)
  })
 }
 shortcuts('#chronology li',2,0,'')
 shortcuts('#regional li',4,1,'')
 shortcuts('#timeline details p',2,0,'3D 모형 보기')
 return sync
}
