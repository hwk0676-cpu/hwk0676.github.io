import {compareControls,reelTime,reveal,isReel,stopText} from './comparison.js'
const $=id=>document.getElementById(id)
export const scenes=[
 ['입구','도봉구 양말상회','벽돌 건물 모서리, 분홍색과 연두색 양말이 그려진 창이 보이시나요? 도봉2동 희망플랫폼 2층에 동네 공장들이 함께 쓰는 매장이 있습니다.',0],
 ['매장','취향대로 고르는 한 켤레','운동화 안에 쏙 숨는 덧신부터 종아리를 감싸는 장목까지. 같은 길이라도 골지의 폭, 발목을 잡아 주는 시보리, 발끝의 배색에 따라 느낌이 달라집니다.',1],
 ['연혁','핏토가 걸어온 길','2022년, 양말 제조사 25곳이 제품을 함께 알리기 위해 연합회를 세웠습니다. 2024년 4월에 양말상회를 열고, 그해 8월 공동 브랜드 핏토를 선보였습니다.',2],
 ['로고','한 올로 이어진 새 로고',stopText,2.5],
 ['브랜드','핏토라는 이름','핏토에는 발가락부터 뒤꿈치까지 발 전체를 감싼다는 뜻이 담겨 있습니다. 앞코의 이음선은 발가락을 따라 휘고, 뒤꿈치는 발의 곡선에 맞춰 둥글게 짜여 있습니다.',3],
 ['제조사','양말을 만드는 사람들','왼쪽 실타래 40개는 핏토에 참여하는 제조사 40곳을 뜻합니다. 오른쪽 선반에는 도봉 지역 업체 24곳의 상호와 편직, 자수, 논슬립 등 각 업체가 맡는 공정을 담았습니다.',4],
 ['도봉','양말의 도시, 도봉','1970년대부터 창동과 방학동 일대에 작은 양말 공장이 모이기 시작했습니다. 골목마다 이어져 온 제조 기술을 이제 양말상회에서 한 켤레씩 만나볼 수 있습니다.',5],
 ['서울','서울 속 도봉구','서울 북동쪽, 청록색 천에 한 땀씩 테두리를 수놓은 곳이 도봉구입니다. 동네 곳곳에서 만든 양말이 방학역 근처의 공동판매장으로 모입니다.',6],
 ['확대','양말상회 가는 길','방학역 1번 출구에서 도봉로156길로 들어오세요. 17번지 희망플랫폼 2층에서 직접 원단을 만져 보고 길이와 색을 비교할 수 있습니다.',7]
]
export function details(button,i){
 const entry=({2:['milestones','연혁 자세히'],3:['milestones','연혁 자세히'],4:['identity','브랜드 이야기'],5:['makers','상호·공정 보기']})[i]
 button.hidden=!entry
 if(!entry){button.dataset.dialog="";return}
 button.dataset.dialog=entry[0]
 button.textContent=entry[1]
}
const tour=$('tour'),nav=$('chapters'),stage=$('stage'),canvas=$('world')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const auto=$('auto')
canvas.addEventListener('inspect',()=>{pause();cancelAnimationFrame(raf)})

$('read-tour').addEventListener('click',pause)
let current=0,pos=0,raf=0,timer=0,playing=false,scene,loading
const updateCompare=compareControls(stage,value=>{
 pause()
 cancelAnimationFrame(raf)
 if(current!==3)label(3)
 render(reelTime(value))
})
function pause(){
  clearTimeout(timer)
  playing=false
  auto.setAttribute('aria-pressed','false')
  auto.querySelector('use').setAttribute('href','#play')
  auto.querySelector('span').textContent='자동 투어'
}
function label(i){
  current=i
  details($('read-tour'),i)
  $('scene-name').textContent=scenes[i][1]
  $('scene-info').textContent=scenes[i][2]
  $('next').textContent=i===scenes.length-1?'처음':'다음'
  ;[...nav.children].forEach((b,k)=>k===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'))
}
function render(time){
  if(!scene||!tour.open)return
  pos=time
  updateCompare(isReel(time)?reveal(time):null)
  stage.classList.toggle('inside',time>.65&&time<4.9)
  stage.classList.toggle('atlas',time>=5.57)
  scene.move(time)
}
function autoplay(){
  if(!playing||!scene||!tour.open)return
  if(current===scenes.length-1)return pause()
  clearTimeout(timer)
  timer=setTimeout(()=>go(current+1,true),4200)
}
function go(idx,automatic=false){
  if(!automatic)pause()
  cancelAnimationFrame(raf)
  idx=(idx+scenes.length)%scenes.length
  const origin=pos,dest=scenes[idx][3],distance=Math.abs(dest-origin)
  label(idx)
  if(!scene||!tour.open)return
  if(reduced.matches||distance>1.3||distance<.01||!scene.hardware){
    render(dest)
    autoplay()
    return
  }
  const start=performance.now(),duration=(idx===3||isReel(origin))?(automatic?3050:1760):(automatic?2400:1260)
  function animate(now){
    if(!tour.open)return
    const t=Math.max(0,Math.min(1,(now-start)/duration))
    render(origin+(dest-origin)*t*t*(3-2*t))
    if(t<1)raf=requestAnimationFrame(animate)
    else autoplay()
  }
  raf=requestAnimationFrame(animate)
}
scenes.forEach(([name,long],i)=>{
  const b=document.createElement('button')
  b.textContent=name
  b.setAttribute('aria-label',long)
  b.onclick=()=>go(i)
  nav.append(b)
})
$('prev').onclick=()=>go(current-1)
$('next').onclick=()=>go(current+1)
auto.onclick=()=>{
  if(playing)return pause()
  if(current===scenes.length-1)go(0)
  playing=true
  auto.setAttribute('aria-pressed','true')
  auto.querySelector('use').setAttribute('href','#pause')
  auto.querySelector('span').textContent='일시 정지'
  autoplay()
}
tour.onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault()
   go(current+(e.key==='ArrowRight'?1:-1))
 }
}
let swipe
let wheelSum=0,lastWheel=0,wheelLock=0
stage.addEventListener('wheel',e=>{
 if(e.ctrlKey||tour.scrollHeight>tour.clientHeight+1)return
 e.preventDefault()
 const now=performance.now()
 if(now-lastWheel>220)wheelSum=0
 lastWheel=now
 if(now<wheelLock)return
 wheelSum+=e.deltaY*(e.deltaMode===1?16:1)
 if(Math.abs(wheelSum)<50)return
 const dest=current+Math.sign(wheelSum)
 if(dest>=0&&dest<scenes.length)go(dest)
 wheelLock=now+(dest===3||current===3?1800:1320)
 wheelSum=0
},{passive:false})
stage.addEventListener('pointerdown',e=>{swipe=[e.clientX,e.clientY]})
stage.addEventListener('pointerup',e=>{
 if(!swipe)return
 const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1]
 if(Math.abs(dx)>50&&Math.abs(dx)>1.3*Math.abs(dy))go(current+(dx<0?1:-1))
 swipe=null
})
stage.onpointercancel=()=>{swipe=null}
tour.onclose=()=>{pause();cancelAnimationFrame(raf);$('walk').append(canvas);window.dispatchEvent(new Event('tourreturn'))}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
new ResizeObserver(()=>{
  if(tour.open&&!$('closeup').open&&scene&&canvas.clientWidth&&canvas.clientHeight){scene.resize();render(pos)}
}).observe(stage)
async function setup(){
  const [lib,light]=await Promise.all([import('./scene.js'),fetch('./assets/ambient.bin').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null),document.fonts.ready,$('brand-day').decode(),$('brand-night').decode(),$('brand-2024').decode()])
  return lib.createExperience(canvas,light?new Uint8Array(light):null)
}
export async function getScene(){
 try{
  scene=await(loading ||= setup())
  return scene
 }catch(e){loading=null;throw e}
}
export async function start(index){
  stage.prepend(canvas)
  pause()
  label(index)
  $('loading').hidden=!!scene
  try{
    scene=await(loading ||= setup())
    if(!tour.open)return
    stage.classList.remove('failed')
    scene.resize()
    render(scenes[current][3])
    $('loading').hidden=true
    autoplay()
  }catch(e){loading=null;throw e}
}

