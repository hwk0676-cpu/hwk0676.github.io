// The reel sits between stops 2 and 3 on the original camera path.
export const reelStart=2.327,reelEnd=2.673
export const reelTime=value=>reelStart+(reelEnd-reelStart)*value
export const isReel=t=>t>=2.275&&t<=2.725
export const onTrack=index=>index<=2?index:index>=4?index-1:2+(index-2)/2
export const chapterTime=t=>t<=2?t:t>=3?t+1:2+(t-2)*2
const clamp=v=>Math.max(0,Math.min(1,v))
export const reveal=t=>clamp((t-reelStart)/(reelEnd-reelStart))
export const stopText='포장과 매장, 온라인 어디서든 핏토를 한눈에 알아볼 수 있도록 로고를 새로 그렸습니다. 실처럼 이어진 글자는 도봉 제조사들의 협력을, 주황색은 따뜻함과 활력을 상징합니다.'
export function compareControls(host,change){
 const panel=document.createElement('div')
 panel.className='compare';panel.hidden=true
 panel.setAttribute('role','group');panel.setAttribute('aria-label','핏토 로고 비교')
 panel.innerHTML='<button type="button" data-ratio="0">첫 로고</button><input type="range" min="0" max="100" step="1" value="50" aria-label="첫 로고와 새 로고 비교"><button type="button" data-ratio="1">새 로고</button><button type="button" data-ratio="0.5">나란히</button>'
 const lens=host.id==='note-body'
 const surface=lens?document.getElementById('lens'):host
 const grip=document.createElement('div')
 grip.className='reel-grip'
 grip.title='라벨을 좌우로 밀어 두 로고를 비교해 보세요'
 grip.setAttribute('aria-hidden','true')
 grip.hidden=true
 surface.append(grip)
 const range=panel.querySelector('input'),buttons=[...panel.querySelectorAll('button')]
 let raf=0
 const halt=()=>{cancelAnimationFrame(raf);raf=0}
 function update(value){
  grip.hidden=value==null
  if(value==null){halt();panel.hidden=true;return}
  panel.hidden=false
  const n=Math.round(value*100)
  range.value=String(n)
  range.setAttribute('aria-valuetext',n===0?'2024년 첫 로고':n===100?'새 로고':n===50?'두 로고 나란히':'새 로고 쪽으로 '+n+'%')
  for(const b of buttons)b.setAttribute('aria-pressed',String(+b.dataset.ratio*100===n))
 }
 function select(target){
  halt()
  const from=range.valueAsNumber/100,start=performance.now()
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return change(target)
  function step(now){
   const k=clamp((now-start)/460)
   change(from+(target-from)*k*k*(3-2*k))
   if(k<1&&!panel.hidden)raf=requestAnimationFrame(step)
  }
  raf=requestAnimationFrame(step)
 }
 range.oninput=()=>{halt();change(range.valueAsNumber/100)}
 buttons.forEach(b=>b.onclick=()=>select(+b.dataset.ratio))
 for(const key of ['pointerdown','pointerup','keydown'])panel.addEventListener(key,e=>e.stopPropagation())
 panel.addEventListener('pointerdown',halt)
 // Slide the fabric itself in either direction. Vertical gestures still scroll.
 let drag
 grip.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  halt();e.stopPropagation()
  grip.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,start:range.valueAsNumber/100,w:grip.clientWidth}
 }
 grip.onpointermove=e=>{
  if(!drag||!e.isPrimary)return
  const dx=drag.x-e.clientX
  if(Math.abs(dx)<4||Math.abs(dx)<Math.abs(drag.y-e.clientY))return
  change(clamp(drag.start+dx/drag.w))
 }
 grip.onpointerup=e=>{
  e.stopPropagation()
  if(!drag)return
  const dx=drag.x-e.clientX,value=range.valueAsNumber/100
  if(Math.hypot(dx,e.clientY-drag.y)<5){
   const x=(e.clientX-grip.getBoundingClientRect().left)/drag.w
   select((value>.85||value<.15) ? .5 : (x<.5?0:1))
  }else if(Math.abs(dx)>4){
   if(value<.16)select(0)
   else if(value>.84)select(1)
   else if(Math.abs(value-.5)<.085)select(.5)
  }
  drag=null
 }
 grip.onlostpointercapture=grip.onpointercancel=()=>{drag=null}
 host.append(panel)
 return update
}

