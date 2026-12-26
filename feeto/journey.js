import {still} from './still.js'
import {scenes,getScene} from './tour.js'
const $=id=>document.getElementById(id),root=$('entrance'),frame=$('viewport'),nav=$('markers')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
const en=['THE SHOP','THE COLLECTION','OUR HISTORY','OUR BRAND','40 MAKERS','DOBONG','SEOUL','VISIT THE STORE']
let model,last=-1,t=0,raf=0,active=-1,length=1
try{still($('still'))}catch(error){console.warn(error);$('art').classList.add('fallback')}
function jump(i){
 window.scrollTo({top:root.offsetTop+length*i/7,behavior:reduced.matches?'instant':'smooth'})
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
 else jump(Math.min(7,Math.floor(t+.05)+1))
}
function present(settled){
 const intro=ease((t-.008)/.179)
 const i=Math.round(t)
 frame.style.setProperty('--advance',intro)
 frame.style.setProperty('--progress',(12.5+t/8*100)+'%')
 frame.classList.toggle('inside',t>.65&&t<4.85)
 frame.classList.toggle('atlas',t>5.704)
 frame.classList.toggle('showroom',t>.11)
 $('first').style.visibility=t>=.19?'hidden':'visible'
 $('first').inert=t>.11
 $('header').classList.toggle('over-map',t>5.692&&scrollY<length+12)
 $('header').classList.toggle('clear-sign',(t>.107&&t<.54)||(t>4.73&&t<5.01))
 $('header').classList.toggle('approaching',t>4.69&&t<4.99)
 $('header').classList.toggle('in-world',t>.12&&scrollY<length+12)
 if(i!==active){
  active=i
  $('part').textContent=en[i]
  $('cut').textContent=scenes[i][1];$('detail').textContent=scenes[i][2]
  $('wide').dataset.tour=i
  $('step').textContent=String(i+1).padStart(2,'0')
  ;[...nav.children].forEach((el,k)=>{if(k===i)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')})
 }
 const alpha=intro*(1-ease((Math.abs(t-i)-.398)/.101))
 // Reading at rest remains possible even at the midpoint between chapters.
 $('caption').classList.toggle('reading',settled&&t>.2&&alpha<.99)
 $('caption').style.opacity=alpha
 $('caption').style.transform='translateY('+(1-alpha)*14+'px)'
 $('explore').querySelector('span').textContent=t>6.95?'SOCK COLLECTION':'SCROLL TO EXPLORE'
}
function paint(now){
 raf=0
 if($('tour').open||$('live-window').contains($('world')))return
 const dest=7*clamp((scrollY-root.offsetTop)/length)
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
 if(!$('tour').open&&!$('live-window').contains($('world')))model?.resize()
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
  model.timeline(4);model.identity(1)
  if(!$('tour').open){model.resize();model.move(t)}
  root.classList.add('ready')
  measure()
 }catch(error){console.error(error);root.classList.add('offline')}
}
requestAnimationFrame(()=>requestAnimationFrame(init))
