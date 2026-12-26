const $ = id => document.getElementById(id)
const all = selector => [...document.querySelectorAll(selector)]
const icon = name => '<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>'
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const products = [
  [28,'스마일 중목 양말','패션','밝은 색 바탕에 커다란 미소를 넣었습니다. 발목을 드러내는 바지와 함께 신으면 웃는 얼굴이 보여요.','오렌지, 블랙, 화이트, 크림, 브라운'],
  [31,'두줄 스포츠 중목 양말','스포츠','종아리 아래까지 오는 중목에 두 줄을 더했습니다. 발목을 살짝 덮는 운동화와도 줄무늬가 잘 어울려요.','화이트, 블랙'],
  [32,'도봉구 캐릭터 양말','캐릭터','발목을 두른 파스텔색 띠 위에 도봉구 캐릭터를 담았습니다. 도봉을 기억할 작은 선물로도 좋아요.','블루, 핑크'],
  [70,'스포츠 망사 파일 덧신','스포츠','신발 위로 양말이 많이 보이지 않도록 발등을 낮게 감싸는 덧신입니다.','화이트, 블랙, 그레이'],
  [11,'무지 기본 중목 양말','베이직','무늬 없이 단정한 중목 양말입니다. 차분한 무채색부터 화사한 원색까지 옷에 맞춰 고를 수 있어요.','버건디, 민트, 오트밀 등 20색'],
  [12,'아가일 패턴 양말','패션','발목 위로 마름모가 겹치는 클래식한 패턴입니다. 로퍼와 스니커즈에 포인트를 더해 보세요.','화이트, 그레이, 블랙, 버건디, 딥그린'],
  [14,'롱 니삭스 양말','베이직','무릎 가까이 올라오는 긴 기장에 발목부터 종아리까지 하나의 색을 담았습니다.','블랙, 그레이, 화이트'],
  [21,'K캐릭터 동물 중목 양말','캐릭터','발등에서 발목으로 이어지는 동물 그림이 포인트인 중목 양말입니다.','핑크, 그레이, 화이트, 베이지, 블랙'],
  [72,'두줄 스포츠 장목 양말','스포츠','두 줄의 선명한 배색을 넣은 장목 양말입니다. 중목보다 높이 올라와 반바지와 잘 어울려요.','화이트, 블랙'],
  [84,'미니 링글 기본 양말','베이직','짧은 발목에 두 줄의 스트라이프를 더한 데일리 양말입니다. 공식몰에서 10켤레 단위로 소개합니다.','화이트, 블랙','미니-링글-기본-양말-1죽10켤레'],
  [39,'기능성 발가락 양말','베이직','다섯 발가락을 하나씩 감싸는 형태입니다. 그레이부터 블랙까지 차분한 색으로 구성했습니다.','그레이, 차콜, 블랙'],
  [27,'골프 스포츠 스니커즈 파일 양말','스포츠','발목 부분에 가는 선을 둘러 포인트를 준 짧은 양말입니다. 공식몰에서 10켤레 단위로 소개합니다.','화이트, 그레이, 블랙','골프-스포츠-스니커즈-파일-양말-1죽10켤레']
]
const historyItems = [
  ['2022.11','도봉양말제조연합회 설립','도봉구 양말 제조사 25곳이 제품을 함께 알리고 판매할 길을 넓히기 위해 연합회를 세웠습니다.'],
  ['2023.08','공동 브랜드 개발 협약','도봉구와 도봉양말제조연합회, 서울시양말제조지원센터가 공동 브랜드를 개발하기로 뜻을 모았습니다.'],
  ['2024.04','도봉구 양말상회 개점','도봉구 희망플랫폼 2층에 동네에서 만든 양말을 직접 만나 볼 수 있는 공동판매장이 문을 열었습니다.'],
  ['2024.07','공동브랜드 이름 확정','도봉구 양말 제조사들이 함께 쓸 이름이 ‘핏토’로 정해졌습니다.'],
  ['2024.08','핏토 공식 공개','8월 26일, 도봉의 양말 제조사가 함께 만든 브랜드 핏토(FEETO)를 공개했습니다.'],
  ['2025.12','지역과 기업의 협업 성과','행정안전부가 선정하는 지역·기업 협업 우수사례에서 장려상을 받았습니다.'],
  ['2026.09','세계한상대회 참가','제24차 세계한상대회에서 국내외 바이어에게 도봉에서 만든 핏토 양말을 소개했습니다.']
]
const sources = [
  [
    "서울 자치구 경계 · 통계청 2013, southkorea/seoul-maps (단순화)",
    "https://github.com/southkorea/seoul-maps"
  ],
  [
    "FEETO 공식 홈페이지",
    "https://feeto.co.kr/"
  ],
  [
    "도봉구 양말상회 위치와 교통 안내",
    "https://www.dobong.go.kr/dong/bbs.asp?bmode=D&code=10009668&pcode=12726629"
  ],
  [
    "핏토 이름의 의미",
    "https://www.sisanews.org/articles/223563589865"
  ],
  [
    "도봉양말제조연합회 소개",
    "https://feeto.co.kr/shopinfo/company.html"
  ],
  [
    "공동브랜드 개발 협약",
    "https://sssc.or.kr/bbs/board.php?bo_table=news&wr_id=34"
  ],
  [
    "브랜드 공개 보도",
    "https://www.khan.co.kr/article/202408260940001"
  ],
  [
    "협업 우수사례 수상",
    "https://welfare.dobong.go.kr/dobongBokji/bbs/BMSR00002/view.do?boardId=1399&menuNo=200099"
  ],
  [
    "세계한상대회 홍보",
    "https://biz.heraldcorp.com/article/10891179"
  ],
  [
    "도봉구 산업 현황 보고서",
    "https://welfare.dobong.go.kr/user/cmmn/file/fileDown.do?atchFileId=17c232ad0d16476daa050ddb262276b8&fileSn=1"
  ],
  [
    "지원센터 업체정보",
    "https://sssc.or.kr/bbs/board.php?bo_table=company"
  ]
]
import {manufacturers,techniques} from './register.js'



const menu = $('menu'), menuButton=$('menu-btn')
const links=all('.mainnav a')
const sections=links.map(link=>document.querySelector(link.hash))
const mobileLinks=menu.querySelector('nav')
mobileLinks.innerHTML=document.querySelector('.mainnav').innerHTML+'<button data-tour="0">3D 매장 투어</button>'
menuButton.onclick=()=>{menu.showModal();menuButton.setAttribute('aria-expanded','true')}
menu.onclose=()=>menuButton.setAttribute('aria-expanded','false')
menu.addEventListener('click',event=>{if(event.target.closest('a,[data-tour]'))menu.close()})
let pending=false
function markSection(){
  pending=false
  $('header').classList.toggle('pinned',scrollY>12)
  const atBottom=scrollY+innerHeight>=document.documentElement.scrollHeight-4
  const index=atBottom?sections.length-1:sections.findLastIndex(s=>s.getBoundingClientRect().top<=innerHeight*.3)
  links.forEach((link,i)=>i===index?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'))
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(markSection)}}
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',()=>{schedule();})
markSection()
all('[data-close]').forEach(button=>{button.innerHTML=icon('close');button.onclick=()=>button.closest('dialog').close()})
all('dialog').forEach(d=>d.addEventListener('click',e=>{
  if(e.target!==d)return
  const r=d.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
}))
function openDialog(id){
  const dialog=$(id)
  dialog.showModal()
  dialog.scrollTop=0
}
all('[data-dialog]').forEach(b=>b.onclick=()=>openDialog(b.dataset.dialog))
// Keep the product-length image independent, including when opened from the brand dialog.
const streetViews=[
 ['entrance','희망플랫폼과 도봉구 양말상회 외관'],
 ['lane','도봉로156길에서 바라본 양말상회'],
 ['corner','동네 상가와 가로수'],
 ['panorama','도봉산을 배경으로 한 거리 전경']
]
const viewer=$('photo'),photoImage=viewer.querySelector('img'),switcher=$('street-views')
let pictureIndex=0

// The same canvas can sit in the scroll story, chapter dialog or street viewer.
// Keep the pre-rendered images as a fallback for browsers without WebGL.
const streetHost=$('live-window')
let streetModel
function redrawStreet(){
 if(streetModel&&viewer.open&&!switcher.hidden&&streetHost.contains($('world'))){
  streetModel.streetView(pictureIndex)
 }
}
async function enterStreet(){
 try{
  const scene=await (await import('./tour.js')).getScene()
  if(!scene.hardware||!viewer.open||switcher.hidden||$('tour').open)return
  streetModel=scene
  streetHost.append($('world'))
  redrawStreet()
 }catch(error){
  exitStreet()
  console.warn('Street viewer fallback',error)
 }
}
function exitStreet(){
 if(!streetModel)return
 $('walk').append($('world'))
 streetModel.streetView(-1)
 streetModel=null
 window.dispatchEvent(new Event('tourreturn'))
}
new ResizeObserver(redrawStreet).observe(streetHost)
viewer.addEventListener('close',exitStreet)

function showPhoto(i){
 pictureIndex=(i+streetViews.length)%streetViews.length
 const [asset,title]=streetViews[pictureIndex]
 photoImage.src='./assets/'+asset+'.webp'
 photoImage.alt=title
 $('picture-title').textContent=title
 $('view-index').textContent=(pictureIndex+1)+' / '+streetViews.length
 redrawStreet()
}
$('view-prev').onclick=()=>showPhoto(pictureIndex-1)
$('view-next').onclick=()=>showPhoto(pictureIndex+1)
viewer.addEventListener('keydown',e=>{
 if(switcher.hidden)return
 if(e.key==='ArrowLeft')showPhoto(pictureIndex-1)
 if(e.key==='ArrowRight')showPhoto(pictureIndex+1)
})
let dragStart
photoImage.addEventListener('touchstart',e=>{dragStart=e.touches[0].clientX},{passive:true})
photoImage.addEventListener('touchend',e=>{
 if(switcher.hidden||dragStart==null)return
 const dx=e.changedTouches[0].clientX-dragStart
 if(Math.abs(dx)>47)showPhoto(pictureIndex-(dx>0?1:-1))
 dragStart=null
},{passive:true})
all('[data-photo]').forEach(b=>b.onclick=()=>{
 const store=b.dataset.photo==='store'
 switcher.hidden=store
 if(store){
  photoImage.src='./assets/store.webp'
  photoImage.alt='길이와 무늬가 다른 네 가지 양말'
  $('picture-title').textContent=photoImage.alt
 }else showPhoto(0)
 openDialog('photo')
 if(!store)enterStreet()
})
$('regional').innerHTML=manufacturers.map((n,i)=>'<li><strong>'+n+'</strong><span>'+techniques[i]+'</span></li>').join('')
$('source-list').innerHTML=sources.map(([title,url])=>'<li><a href="'+url+'" target="_blank" rel="noopener">'+title+'</a></li>').join('')
const buttons=all('[data-logo]')
const brandStory=$('design-copy').textContent
buttons.forEach(button=>button.onclick=()=>{
  const store=button.dataset.logo==='1'
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  document.querySelector('.design-display .knit-detail').hidden=store
  document.querySelector('.design-display .shop-detail').hidden=!store
  document.querySelector('#identity [data-photo="store"]').hidden=store
  document.querySelector('#identity [data-photo="entrance"]').hidden=!store
  $('design-copy').textContent=store?'도봉양말제조연합회가 운영하는 공동판매장입니다. 방학역 인근 희망플랫폼 2층에서 여러 공장이 만든 양말을 나란히 놓고 길이와 두께, 발목의 조임을 비교해 보세요.':brandStory
})
$('chronology').innerHTML=historyItems.map(([date,title,copy])=>
 '<li><time datetime="'+date.replace('.','-')+'">'+date+'</time><div><strong>'+title+'</strong><p>'+copy+'</p></div></li>').join('')
$('timeline').innerHTML=historyItems.map(([date,title,copy],i)=>
 '<details name="history" '+(i===0?'open':'')+'><summary><time datetime="'+date.replace('.','-')+'">'+date+'</time>'+title+icon('plus')+'</summary><p>'+copy+'</p></details>').join('')
let resetCopy
$('copy').onclick=async()=>{
  const node=$('address')
  let copied=false
  try{await navigator.clipboard.writeText(node.textContent+' 희망플랫폼 2층');copied=true}
  catch{
    const range=document.createRange()
    range.selectNodeContents(node)
    getSelection().removeAllRanges()
    getSelection().addRange(range)
    try{copied=document.execCommand('copy')}catch{}
  }
  $('copy').textContent=copied?'복사 완료':'주소 선택됨'
  clearTimeout(resetCopy)
  resetCopy=setTimeout(()=>$('copy').textContent='주소 복사',2300)
}

let category='전체',expanded=false
const filters=all('.filters button')
function showProducts(){
  const items=products.filter(p=>category==='전체'||p[2]===category)
  const visible=expanded?items:items.slice(0,4)
  $('products').innerHTML=visible.map(([id,title,type])=>
    '<button class="item" data-item="'+id+'" aria-haspopup="dialog" aria-label="'+title+' 자세히 보기"><span class="item-image"><img loading="lazy" src="./assets/sock-'+id+'.webp" alt="" width="500" height="500">'+icon('plus')+'</span><small>'+type+'</small><b>'+title+'</b></button>'
  ).join('')
  $('count').textContent=category+' 제품 '+items.length+'종 중 '+visible.length+'종 표시'
  $('more').hidden=items.length<=4
  $('more').querySelector('span').textContent=expanded?'접기':'제품 더 보기'
  $('more').setAttribute('aria-expanded',String(expanded))
  schedule()
}
filters.forEach(b=>b.onclick=()=>{
  category=b.textContent
  expanded=false
  filters.forEach(el=>el.setAttribute('aria-pressed',String(el===b)))
  showProducts()
})
$('more').onclick=()=>{
  expanded=!expanded
  showProducts()
  if(!expanded)$('collection').scrollIntoView({behavior:'instant'})
  else{
    const added=all('.item')[4]
    if(added){added.focus({preventScroll:true});added.scrollIntoView({block:'nearest'})}
  }
}
$('products').onclick=e=>{
  const id=Number(e.target.closest('[data-item]')?.dataset.item)
  if(!id)return
  const [,name,type,description,colors,slug]=products.find(p=>p[0]===id)
  const path=slug||name.toLowerCase().replaceAll(' ','-')
  $('product-body').innerHTML='<img width="500" height="500" alt="'+name+'" src="./assets/sock-'+id+'.webp">'+
    '<div class="product-text"><div class="label">FEETO · '+type+'</div><h3 id="product-title">'+name+'</h3><p>'+description+'</p>'+
    '<dl><div><dt>색상</dt><dd>'+colors+'</dd></div><div><dt>생산지</dt><dd>서울 도봉구</dd></div></dl>'+
    '<a class="btn dark" href="https://feeto.co.kr/product/'+path+'/'+id+'/" target="_blank" rel="noopener">'+icon('bag')+'공식몰에서 보기</a></div>'
  openDialog('product')
}
showProducts()

// Reuse the scroll renderer for the chapter tour.
let tourModule
async function launchTour(start) {
  openDialog('tour')
  try{
    tourModule ||= await import('./tour.js')
    await tourModule.start(start)
  }catch(error){
    console.warn(error)
    $('loading').hidden=false
    $('loading').textContent='3D 화면을 불러오지 못했습니다. 잠시 후 다시 열어 주세요.'
    $('stage').classList.add('failed')
  }
}
all('[data-tour]').forEach(button=>button.onclick=()=>launchTour(+button.dataset.tour))
const legacy={makers:'makers',identity:'identity',dobong:'visit',seoul:'visit'}
function deepLink(){
  const id=legacy[location.hash.slice(1)]
  if(id==='visit')$('visit').scrollIntoView({behavior:'instant'})
  else if(id&&!$(id).open)openDialog(id)
}
addEventListener('hashchange',deepLink)
deepLink()

