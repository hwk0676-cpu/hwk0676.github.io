import {compareControls,onTrack,chapterTime,reelTime,reveal,isReel} from './comparison.js'
import {still} from './still.js'
import {scenes,getScene,details} from './tour.js'
const $=id=>document.getElementById(id),root=$('entrance'),frame=$('viewport'),nav=$('markers')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
const en=['THE SHOP','THE COLLECTION','OUR HISTORY','LOGO STORY','OUR BRAND','40 MAKERS','DOBONG','SEOUL','VISIT THE STORE']
let model,last=-1,t=0,raf=0,active=-1,length=1
try{still($('still'))}catch(error){console.warn(error);$('art').classList.add('fallback')}
const stops=scenes.length-1
const updateCompare=compareControls(frame,value=>{
 const next=reelTime(value)
 window.scrollTo({top:root.offsetTop+length*chapterTime(next)/stops,behavior:'instant'})
 t=next
 present(true)
 model?.move(t)
})
function jump(i){
 window.scrollTo({top:root.offsetTop+length*i/stops,behavior:reduced.matches?'instant':'smooth'})
}
scenes.forEach(([name,label],i)=>{
 const node=document.createElement('button')
 node.setAttribute('aria-label',label)
 node.title=label;node.onclick=()=>{if(i===0&&t<.2)jump(.32);else jump(i)}
 nav.append(node)
})
$('explore').onclick=()=>{
 if(t<.15)jump(.32)
 else if(t>6.95)$('collection').scrollIntoView()
 else jump(Math.min(stops,Math.floor(chapterTime(t)+.05)+1))
}
function present(settled){
 const intro=ease((t-.008)/.179)
 const section=chapterTime(t)
 const i=t>3.49&&t<3.58?4:Math.round(section)
 updateCompare(isReel(t)?reveal(t):null)
 const samples=t>4.288&&t<4.766
 const key=samples?'samples':i
 frame.style.setProperty('--advance',intro)
 frame.style.setProperty('--progress',((section+1)*100/scenes.length)+'%')
 frame.classList.toggle('inside',t>.65&&t<4.85)
 frame.classList.toggle('atlas',t>5.704)
 frame.classList.toggle('showroom',t>.11)
 $('first').style.visibility=t>=.19?'hidden':'visible'
 $('first').inert=t>.11
 $('header').classList.toggle('over-map',t>5.692&&scrollY<length+12)
 $('header').classList.toggle('clear-sign',(t>.107&&t<.54)||(t>4.73&&t<5.01))
 $('header').classList.toggle('approaching',t>4.69&&t<4.99)
 $('header').classList.toggle('in-world',t>.12&&scrollY<length+12)
 if(key!==active){
  active=key
  details($('read-here'),key)
  $('part').textContent=en[i]
  $('cut').textContent=scenes[i][1];$('detail').textContent=scenes[i][2]
  if(samples){
   $('part').textContent='KNIT STUDY'
   $('cut').textContent='실에서 양말로'
   $('detail').textContent='실 한 올이 고리를 만들고, 다음 줄의 실이 그 고리를 통과합니다. 벽면에 크게 펼친 짜임을 양말의 골지와 비교해 보세요.'
  }
  $('wide').dataset.tour=samples?1:i
  $('step').textContent=String(i+1).padStart(2,'0')
  ;[...nav.children].forEach((el,k)=>{if(k===i)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')})
 }
 const alpha=samples?ease((t-4.288)/.069)*ease((4.766-t)/.076):t>4.2&&t<4.289?1-ease((t-4.2)/.088):intro*(1-ease((Math.abs(section-i)-.398)/.101))
 // Reading at rest remains possible even at the midpoint between chapters.
 $('caption').classList.toggle('reading',settled&&t>.2&&alpha<.99)
 $('caption').inert=alpha<.55&&!settled
 $('caption').style.opacity=alpha
 $('caption').style.transform='translateY('+(1-alpha)*14+'px)'
 $('explore').querySelector('span').textContent=t>6.95?'SOCK COLLECTION':'SCROLL TO EXPLORE'
}
function paint(now){
 raf=0
 if($('closeup').open||$('tour').open||$('live-window').contains($('world')))return
 const dest=onTrack(stops*clamp((scrollY-root.offsetTop)/length))
 let dt=Math.min(62,Math.max(8,now-last));last=now
 if(Math.abs(dest-t)<.00055||reduced.matches||!model?.hardware||Math.abs(dest-t)>1.12)t=dest
 else t+=(dest-t)*(1-Math.exp(-dt/68))
 present(t===dest)
 if(model&&scrollY<=length+innerHeight)model.move(t)
 if(t!==dest)schedule()
}
function schedule(){if(!raf)raf=requestAnimationFrame(paint)}
function measure(){
 length=Math.max(1,root.offsetHeight-innerHeight)
 if(!$('closeup').open&&!$('tour').open&&!$('live-window').contains($('world')))model?.resize()
 schedule()
}
new ResizeObserver(measure).observe(root)
addEventListener('tourreturn',measure)
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',measure)
$('world').addEventListener('webglcontextlost',e=>{e.preventDefault();root.classList.add('lost')})
$('world').addEventListener('webglcontextrestored',()=>{root.classList.remove('lost');measure()})
measure()
async function init(){
 try{
  model=await getScene()
  if(!$('tour').open){model.resize();model.move(t)}
  root.classList.add('ready')
  measure()
 }catch(error){console.error(error);root.classList.add('offline')}
}
requestAnimationFrame(()=>requestAnimationFrame(init))
