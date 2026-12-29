import {historyItems,milestoneX,pitch} from './events.js'
import {manufacturers,techniques,areas,directoryPage} from './register.js'

const objects=['공장 세 채','협약서와 펜','희망플랫폼','핏토 이름표','쇼핑백과 양말','트로피','지구본','롤러와 두 로고']
const context=[
 '나란히 선 작은 공장들은 도봉 곳곳에서 양말을 만들어 온 이웃들을 상징합니다.',
 '작은 협약서와 펜은 각자의 공장에서 나온 양말에 하나의 이름을 붙이기로 한 약속을 보여 줍니다.',
 '모형의 벽돌 건물에서 ‘2F’ 간판을 찾아보세요. 방학역 근처 도봉로156길에 있는 매장입니다.',
 '이름표에 보이는 남색 로고는 당시 디자인입니다. 핏토라는 이름에는 발가락부터 뒤꿈치까지 발 전체를 감싼다는 뜻이 담겨 있습니다.',
 '쇼핑백에는 그해 7월에 정한 첫 로고를 담았습니다. 로고 아래에는 ‘SEOUL DOBONG SOCKS’라고 적혀 있습니다.',
 '작은 금빛 트로피는 도봉구와 지역 양말 제조사들이 함께 판로를 넓혀 온 과정을 기념합니다.',
 '지구본은 동네 매장에서 시작해 더 넓은 시장으로 나아가는 도봉 양말의 여정을 나타냅니다.',
 '부드러운 곡선에는 양말의 편안함을, 주황색에는 따뜻함과 활력을 담았습니다.'
]
const work={
 '편직':'가는 실로 고리를 만들고 그 고리에 다음 실을 통과시켜 양말을 짜는 공정입니다. 발목의 골지와 발등의 매끈한 짜임을 비교해 보세요.',
 '논슬립':'양말 바닥에 미끄러짐을 줄이는 무늬를 더하는 공정입니다. 발을 디딜 때 바닥에 닿는 작은 돌기들이 마찰을 더해 줍니다.',
 '논슬립 · 완성':'발바닥에 미끄럼 방지 무늬를 더하고, 짜여 나온 양말의 모양을 잡아 한 켤레로 마무리하는 공정입니다.',
 '자수':'완성된 원단 위에 색실로 무늬를 수놓는 공정입니다. 발목에 놓인 작은 그림에서도 실이 겹치는 방향과 도톰한 질감을 볼 수 있습니다.'
}
// Targets are in each exhibit's coordinate system. They are projected again on every
// camera move, so a label and its physical object stay a single selectable region.
export const history=historyItems.map(([date,title,description],index)=>{
 const x=milestoneX(index),rebrand=index===7
 return {kind:'event',rebrand,title,short:date+' · '+title,meta:rebrand?'리브랜딩':date.replace('.','년 ')+'월',name:objects[index],
  copy:description+' '+context[index],aim:[x,rebrand?2.765:2.689,-1.808],height:1.54,width:rebrand?1.42:1.605,
  outline:[[-.709,3.52,-1.797],[.709,3.52,-1.797],[.709,2.114,-1.119],[.709,1.052,-.923],[-.709,1.052,-.923],[-.709,2.114,-1.119]].map(([dx,y,z])=>[x+dx*pitch/1.423,y,z])}
})
const wheel={kind:'wheel',name:'40개의 실타래',short:'핏토 참여사 40곳',title:'핏토를 잇는 40곳',meta:'도봉 양말 공동브랜드',
 copy:'원형 장치에 둘러 놓은 실타래 하나가 핏토에 참여하는 제조사 한 곳을 뜻합니다. 저마다 다른 양말을 만드는 도봉의 40곳이 핏토라는 이름을 함께 씁니다.',
 aim:[-3.424,2.935,-1.89],width:3.99,height:3.99,outline:[]}
for(let i=0;i<36;i++)wheel.outline.push([-3.424+1.729*Math.sin(i*Math.PI/18),2.935+1.729*Math.cos(i*Math.PI/18),-1.89])
export const makers=[wheel,...manufacturers.map((title,i)=>{
 const x=1.736+(i%4-1.5)*1.688,y=3.911-.523*Math.floor(i/4)
 const process=techniques[i],page=directoryPage(i)
 return {kind:'bobbin',name:title,short:title+' · '+process,title,meta:'도봉구 '+areas[i]+'  ·  '+process,
  copy:work[process],link:'https://sssc.or.kr/bbs/board.php?bo_table=company&page='+page,
  aim:[x,y,-2.044],height:.777,width:1.955,
  outline:[[-.84,.259],[.84,.259],[.84,-.259],[-.84,-.259]].map(([dx,dy])=>[x+dx,y+dy,-1.98])}
})]
