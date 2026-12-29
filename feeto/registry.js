import {manufacturers,techniques} from './register.js'
const ink=0x193f3d,oak=0xb57648,cream=0xffefc8,brass=0xd5a55a
const skeins=[0xc41e49,0xf3665b,0xf7935e,0xffc253,0xfadc85,0xa3c482,0x52a791,0x56b9c6,0x538ab3,0xaf89af]
// Separate the count of participating companies from the regional trade directory.
export function registry({frame,wood,bar,group,plate,metal,disk,ball,thread,cone,machine,ring,animate}){
 const g=frame(11.14,0x153935)
 const loom=group(g,-3.424,2.935,-2.85)
 disk(loom,0,0,0,1.69,.205,0x245e58,-6)
 ring(loom,0,0,.113,1.644,.028,brass,96)
 const wheel=group(loom,0,0,.166)
 for(let i=0;i<40;i++){
  const a=Math.PI*i/20,c=skeins[Math.floor(i/4)]
  const spoke=group(wheel)
  spoke.rotation.z=-a
  bar(spoke,0,.966,.069,.014,.887,.023,c,-7).rotation.z=.14
  const bob=group(spoke,0,1.36,.059);bob.rotation.x=Math.PI*.5
  cone(bob,0,0,0,c,.525)
  disk(spoke,0,1.36,.173,.084,.013,c,-7)
  disk(spoke,0,1.36,.185,.031,.024,brass)
  ball(spoke,0,1.095,.085,.019,cream)
 }
 animate(wheel,'Forty spindles',t=>wheel.rotation.z=-t*.062)
 disk(loom,0,0,.337,.755,.168,ink,-6)
 ring(loom,0,0,.422,.714,.026,brass)
 plate(loom,'40',0,.091,.44,1.019,.765,{color:'#fff2cf'})
 plate(loom,'핏토 참여사',0,-.282,.44,.987,.205,{color:'#ffc67d'})
 const rack=group(g,1.736,0,-2.885)
 wood(rack,0,2.638,-.095,6.789,3.475,.15,0x7e492d)
 wood(rack,0,4.528,-.081,6.772,.774,.225,0x185148)
 plate(rack,'도봉 지역 제조사',0,4.65,.074,3.311,.396,{color:'#ffeed4'})
 plate(rack,'서울시 도봉양말제조지원센터  ·  업체정보',0,4.361,.08,4.69,.197,{color:'#f6c887'})
 for(const sign of [-1,1])bar(rack,sign*2.477,4.587,.075,1.231,.016,.015,brass,-5)
 for(let j=0;j<=6;j++){
   const y=4.173-.523*j
   wood(rack,0,y,.193,6.82,.04,.581,oak)
   bar(rack,0,y,.491,6.801,.018,.019,brass,-5)
 }
 for(let j=0;j<=4;j++)bar(rack,(j-2)*1.688,2.609,.183,.046,3.183,.5,0xb7794b)
 manufacturers.forEach((name,i)=>{
  const col=i%4,row=Math.floor(i/4),x=(col-1.5)*1.688,y=3.911-.523*row
  const c=skeins[Math.floor(i/2.4)]
  wood(rack,x+.151,y,.064,1.254,.427,.148,0xffebc9)
  plate(rack,name,x+.151,y+.067,.149,1.184,.278,{color:'#1a403e',street:true})
  plate(rack,techniques[i],x+.151,y-.115,.15,.994,.157,{color:'#79442d',street:true})
  cone(rack,x-.599,y-.041,.228,c,.919)
 })
 wood(g,0,.55,-2.281,10.35,.922,1.478,0x245448)
 for(let j=-42;j<=42;j++)bar(g,j*.12,.552,-1.556,.083,.706,.132,0x366858)
 wood(g,0,.974,-2.237,10.454,.122,1.522,0xe4b979)
 for(const d of [-1,1]){
   const p=group(g,d*.411,-.002,.261)
   machine(p,d,skeins)
 }
 return g
}
