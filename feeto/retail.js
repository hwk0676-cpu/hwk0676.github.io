import * as T from './vendor/three.module.min.js'
export function retail({store,box,slat,plant,group,thread,beam,plate,drum,folded,flower}){
 const cream=0xfcf0dc,berry=0xd92056,teal=0x204c43,oak=0xc38e63,gold=0xc49059
 function parcel(g,x,y,z,angle,c){
  const p=group(g,x,y,z);p.rotation.y=angle
  box(p,0,.106,0,.768,.213,.51,c,-3)
  box(p,0,.204,0,.788,.085,.531,c,-3)
  for(let s of [-1,1])slat(p,0,.12,s*.269,.219,.255,.008,cream,-3)
  slat(p,0,.25,0,.22,.008,.541,cream,-3)
  plate(p,'feeto',0,.13,.279,.18,.089,{wordmark:true,color:'#ba1743'})
 }
 function bag(g,x,y,z,angle,c){
  const p=group(g,x,y,z);p.rotation.y=angle
  for(let s of [-1,1]){
   box(p,0,.48,s*.203,.826,.947,.023,c,-3)
   slat(p,0,.877,s*.183,.794,.146,.012,0xddc19c,-3)
   for(let d of [-1,1]){
    const flap=slat(p,s*.384,.48,d*.101,.018,.932,.212,c,-3);flap.rotation.y=s*d*.235
    drum(p,d*.19,.846,s*.218,.027,.009,gold,-5).rotation.x=Math.PI/2
   }
   thread(p,[[-.19,.846,s*.22],[-.2,1.121,s*.219],[-.124,1.26,s*.201],[.025,1.3,s*.214],[.173,1.201,s*.227],[.19,.846,s*.22]],.015,teal)
  }
  plate(p,'feeto',0,.52,.218,.64,.281,{wordmark:true,color:c===cream?'#cc164d':'#fff3d2'})
  plate(p,'SEOUL   /   DOBONG',0,.308,.219,.468,.066,{color:c===cream?'#37322b':'#ffedc4'})
  slat(p,0,.027,0,.796,.024,.394,c,-3)
 }
 // Wrapping bench behind the island, with drawers and a small payment terminal.
 const bench=group(store,.02,.069,-2.25)
 box(bench,0,.61,0,3.37,1.17,.763,oak,-2)
 for(let i=-1;i<=1;i++){
  box(bench,i*1.097,.626,.4,1.069,.982,.044,0xe3ae7c,-2)
  beam(bench,[i*1.097-.12,1.005,.45],[i*1.097+.12,1.005,.45],.026,gold,-5)
 }
 box(bench,0,1.219,0,3.54,.123,.975,cream,-3)
 box(bench,0,1.304,.106,.494,.052,.301,teal,-5)
 box(bench,0,1.415,.128,.1,.2,.121,teal,-5)
 const screen=group(bench,0,1.642,.133);screen.rotation.x=-.32
 box(screen,0,0,0,.688,.435,.074,0x2d302c,-5)
 box(screen,0,0,.044,.64,.378,.016,teal)
 plate(screen,'feeto',0,0,.058,.407,.205,{wordmark:true,color:'#ffeecc'})
 bag(bench,-1.056,1.28,.26,.14,cream)
 parcel(bench,1.03,1.28,.152,.07,teal);parcel(bench,1.01,1.53,.137,-.12,berry)
 for(const s of [-1,1]){
  const p=group(store,s*2.82,1.02,4.22);p.rotation.y=Math.PI
  bag(p,-.655,0,0,.31,s<0?cream:berry)
  for(let j=0;j<3;j++)parcel(p,.672,j*.25,0,-.1+j*.09,[teal,cream,berry][j])
 }
 const poster=group(store,-5.509,2.33,3.477);poster.rotation.y=Math.PI/2
 box(poster,0,0,0,1.96,2.97,.075,oak,-2);box(poster,0,0,.045,1.834,2.832,.025,0xf5bfc3,-3)
 plate(poster,'feeto',0,.881,.074,1.62,.76,{wordmark:true,color:'#be2451'})
 flower(poster,0,-.198,.081,.665,berry)
 plate(poster,'KNIT IN DOBONG',0,-1.145,.088,1.42,.185,{color:'#482d21'})
 for(let i=-1;i<=1;i++){
  const h=group(store,i*3.21,4.375,.18)
  slat(h,0,0,0,.075,.06,6.048,teal,-5)
  for(let z of [-2,0,2]){
   drum(h,0,-.114,z,.033,.198,teal,-5)
   const head=group(h,0,-.289,z);head.rotation.z=i*.42
   drum(head,0,0,0,.102,.231,teal,-5)
   drum(head,0,-.121,0,.095,.015,0xffe2ba,-9)
  }
 }
}
