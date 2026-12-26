import {workshop} from './looms.js'
import * as T from './vendor/three.module.min.js'
const fern=0x205947,brass=0xc69152,oak=0xc78c60,milk=0xfff1d7,rose=0xcf2253,ink='#30261e'
const swatches=[0xba3858,0xee9c7a,0xecc860,0x92b498,0xd9235e,0x80aec4,0x364b6a]
export function galleryKit({b,mesh,plate,thread,sock,yarn,cyl,historyCards,identityObjects}){
 const unit=new T.BoxGeometry()
 const group=(g,x,y,z)=>{let r=new T.Group();r.position.set(x,y,z);g.add(r);return r}
 const wood=(...a)=>{let m=b(...a);m.userData.surface=-2;return m}
 const metal=(...a)=>{let m=cyl(...a);m.userData.surface=-5;return m}
 const bar=(g,x,y,z,w,h,d,c)=>{const m=mesh(g,unit,c,x,y,z,w,h,d);m.userData.surface=-2;return m}
 const {machine,pedestal,cone,lamp}=workshop({mesh,b,group,thread,plate,bar,metal})
 function frame(w,c){
  const g=new T.Group()
  wood(g,0,2.6,-3.222,w,5.2,.23,c)
  for(let i of [-1,1]){
   wood(g,0,2.6+i*2.48,-3.06,w+.1,.194,.257,oak)
   for(let j=0;j<3;j++)bar(g,i*(w/2-.072-.113*j),2.63,-3.038,.066,4.96,.094,brass)
  }
  for(let x of [-3,0,3])lamp(g,x)
  for(let j=0;j<2;j++)bar(g,0,5.278+j*.061,-3.166,w+.154-j*.066,.061,.271,j?oak:brass)
  return g
 }
 function archive(){
  const g=frame(11.01,fern)
  plate(g,'A THREAD THROUGH TIME',0,4.027,-3.078,7.661,.693,{color:'#ffeccc'})
  const months=['2022.11','2023.08','2024.04','2024.07','2024.08','2025.12','2026.09']
  const titles=['연합회 설립','개발 협약','매장 개점','이름 확정','핏토 공개','장려상 수상','세계한상대회']
  wood(g,0,.495,-2.05,10.398,.865,1.594,oak)
  wood(g,0,.961,-2.05,10.506,.124,1.677,milk)
  for(let i=0;i<7;i++){
   let x=(i-3)*1.391,c=swatches[i]
   wood(g,x,.543,-1.207,1.334,.712,.087,0xe7bc8d)
   for(const d of [-1,1]){
    metal(g,x+d*.204,.568,-1.121,.035,.102,brass).rotation.x=Math.PI/2
    metal(g,x+d*.493,3.479,-2.825,.027,.019,milk).rotation.x=Math.PI/2
   }
   metal(g,x,.568,-1.073,.035,.477,brass).rotation.z=Math.PI/2
   bar(g,x,2.504,-2.936,.506,.014,.008,c)
   historyCards.push(b(g,x,2.381,-3.016,1.29,2.27,.143,milk))
   wood(g,x,3.476,-2.92,1.303,.114,.179,c)
   plate(g,months[i],x,3.035,-2.925,1.213,.382,{color:ink})
   plate(g,titles[i],x,2.702,-2.923,1.224,.218,{color:ink})
   pedestal(g,x,1.023,-1.971,.579,.137,c)
   sock(g,x+.171,1.161,-2.022,.565,c,milk,Math.PI+.696,{height:[25,34,37,29,36,23,41][i],design:[3,5,2,6,4,2,1][i],third:[rose,milk,fern,fern,0xeeb18b,rose,0xa7bcbe][i],lod:true})
   metal(g,x+.205,1.47,-1.973,.022,.615,brass)
  }
  return g
 }
 function identity(){
  const g=frame(10.07,0xf3d3b6)
  for(let i=0;i<2;i++){
   const x=i?2.268:-2.268
   wood(g,x,2.678,-2.982,4.333,3.856,.22,i?rose:fern)
   identityObjects.push(b(g,x,2.609,-2.833,4.137,3.58,.115,milk))
   plate(g,i?'MADE IN DOBONG':'도봉 양말 공동브랜드',x,3.998,-2.755,3.772,.289,{color:ink})
   plate(g,i?'100%':'핏토',x,3.286,-2.744,3.398,1.137,{wordmark:false,color:i?'#d52459':'#215647'})
   for(let j=-1;j<=1;j++)bar(g,x+j*.531,2.673,-2.721,.501,.049,.018,(i?[rose,0xb1ce39,milk]:[fern,brass,0x9bbda5])[j+1])
   wood(g,x,.534,-1.44,4.164,.973,1.571,i?0xca7069:fern)
   wood(g,x,1.085,-1.438,4.257,.137,1.698,milk)
   for(let j=0;j<26;j++)bar(g,x+(j-12.5)*.155,.536,-.647,.079,.766,.035,i?0xb65458:0x174b3f)
   bar(g,x,.18,-.643,4.148,.042,.045,brass)
   for(let j=-1;j<=1;j+=2){
    const cx=x+j*.9
    const a=i?(j<0?rose:0xa7c936):j<0?fern:brass
    pedestal(g,cx,1.154,-1.448,.705,.153,0xdeaf76)
    metal(g,cx+.174,1.673,-1.47,.025,.725,brass)
    sock(g,cx+.19,1.308,-1.59,.67,milk,a,Math.PI+.69,{height:(j<0?32:25),design:i?(j<0?0:2):(j<0?5:4),third:fern})
   }
  }
  yarn(g,-.41,.506,-.4,.44,rose);yarn(g,.345,.387,-.19,.334,0xa8bf49)
  thread(g,[[.16,.12,-.09],[-.3,.115,.16],[-.67,.12,.55],[-.183,.115,.86],[.8,.12,.77],[1.53,.117,.92]],.023,rose)
  return g
 }
 function makers(){
  const g=frame(11.14,0x2b5346)
  plate(g,'THE WALL OF MAKERS',0,4.133,-3.077,7.854,.623,{color:'#ffeecd'})
  for(let i=0;i<40;i++){
   const x=(i%8-3.5)*1.22,y=3.384-Math.floor(i/8)*.664
   let c=swatches[(i*3+Math.floor(i/8))%7]
   b(g,x,y,-2.99,1.158,.596,.19,i%8===0?0xfbd1b7:milk)
   plate(g,String(i+1).padStart(2,'0'),x+.199,y,-2.879,.609,.337,{color:ink})
   cone(g,x-.295,y-.046,-2.686,c,1.039)
   if(i%8===0)wood(g,0,y-.285,-2.869,9.806,.047,.625,oak)
  }
  for(let d of [-1,1])machine(g,d,swatches)
  return g
 }
 const ident=identity(),partners=makers()
 // Keep the green backing and both display assemblies inside the gallery envelope.
 for(const child of partners.children)child.position.z+=.64
 for(const child of ident.children)child.position.z+=.514
 return [archive(),ident,partners]
}
