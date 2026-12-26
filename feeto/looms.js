import * as T from './vendor/three.module.min.js'
const gold=0xd0a469,ivory=0xffe8bd,iron=0x26433e,copper=0xa76c46,white=0xfff4dd
// All cross-sections are specified from the underside to the lip.
export function workshop({mesh,b,group,thread,plate,bar,metal,animate}){
 const forms=new Map()
 function lathe(parent,x,y,z,path,color,finish=-5,n=28){
  const key=path.join(':')+n
  if(!forms.has(key)){
   const form=new T.LatheGeometry(path.map(p=>new T.Vector2(...p)),n)
   if(finish===-10){
    const weave=[]
    for(let i=0;i<form.attributes.uv.count;i++){
     const uv=form.attributes.uv
     weave.push(uv.getX(i),form.attributes.position.getY(i),2)
    }
    form.setAttribute('fabric',new T.Float32BufferAttribute(weave,3))
   }
   forms.set(key,form)
  }
  const m=mesh(parent,forms.get(key),color,x,y,z)
  m.userData.surface=finish
  return m
 }
 function cone(g,x,y,z,c,scale){
  const p=group(g,x,y,z);p.scale.setScalar(scale)
  lathe(p,0,0,0,[[0,-.208],[.174,-.208],[.182,-.2],[.182,-.18],[.167,-.168],[.057,-.168],[.057,.168],[.148,.168],[.157,.177],[.157,.188],[.149,.201],[.052,.201],[.052,.215],[.032,.215],[.032,.18],[0,.18]],gold,-5,18)
  lathe(p,0,0,0,[[.051,-.175],[.15,-.17],[.163,-.159],[.168,-.095],[.162,-.031],[.156,.064],[.143,.149],[.135,.164],[.058,.17]],c,-10,20)
 }
 function pedestal(g,x,y,z,r,h,c){
  const p=group(g,x,y,z);p.scale.set(r,h,r)
  lathe(p,0,0,0,[[0,0],[.912,0],[.943,.012],[.965,.12],[.965,.22],[.96,.24],[.951,.64],[.978,.687],[.99,.714],[1,.84],[.996,.935],[.966,1],[0,1]],c,-2,48)
  lathe(p,0,0,0,[[.955,.235],[.968,.25],[.97,.37],[.956,.38]],gold,-5,48)
 }
 function lamp(g,x){
  metal(g,x,4.87,-2.736,.022,.422,gold)
  lathe(g,x,4.521,-2.736,[[0,-.006],[.205,-.006],[.221,.002],[.212,.021],[.162,.052],[.142,.085],[.12,.133],[.094,.145],[.055,.161],[.054,.196],[.049,.21],[0,.21]],gold)
  lathe(g,x,4.52,-2.736,[[0,-.042],[.073,-.04],[.118,-.028],[.171,-.009],[.188,.003],[0,.011]],white,-9)
 }
 function eyelet(g,x,y,z,r,color){
  const m=mesh(g,new T.TorusGeometry(r,.013,6,16),color,x,y,z)
  m.userData.surface=-5
 }
 function machine(g,d,palette){
  const p=group(g,d*4.476,.091,-1.235);p.scale.setScalar(.677);p.rotation.y=-d*.17
  const enamel=d<0?0xb85942:0x387b70
  b(p,0,.125,0,1.893,.249,1.63,iron).userData.surface=-6
  b(p,0,.641,0,1.984,1.012,1.733,enamel).userData.surface=-6
  b(p,0,1.119,0,2.068,.152,1.775,ivory)
  b(p,0,1.039,0,2.047,.03,1.749,gold).userData.surface=-5
  b(p,0,.639,.878,1.757,.626,.046,iron).userData.surface=-6
  b(p,0,.643,.907,1.684,.569,.031,enamel).userData.surface=-6
  plate(p,'feeto',-.208,.655,.929,1.095,.471,{color:'#fff3db',wordmark:true})
  for(let j=0;j<4;j++)bar(p,.54,.48+j*.096,.934,.315,.042,.031,iron)
  for(let sign of [-1,1]){
   const x=sign*.829
   for(let j=0;j<5;j++)bar(p,sign*.996,.43+j*.09,0,.018,.048,.733,iron)
   metal(p,x,2.073,-.5,.041,1.757,gold)
   metal(p,x,1.227,-.5,.096,.057,gold)
   metal(p,x,2.984,-.5,.064,.082,ivory)
   for(let j=0;j<3;j++){
    let y=1.528+j*.481
    bar(p,x,y-.222,-.36,.08,.047,.351,iron)
    cone(p,x,y,-.193,palette[2+(j-1)*d+sign],.988)
    if(j===2){
      eyelet(p,x*.758,2.941,-.463,.051,gold)
      const path=thread(p,[[x,2.698,-.193],[x*.82,2.902,-.436],[x*.763,2.94,-.463],[x*.56,2.71,-.218],[x*.392,2.411,.012],[x*.368,2.049,.084]],.012,palette[2+d+sign])
      path.userData.surface=-7
    }
   }
  }
  bar(p,0,2.962,-.501,1.707,.055,.068,gold)
  lathe(p,0,1.195,0,[[0,0],[.633,0],[.68,.04],[.683,.105],[.668,.135],[.561,.152],[.543,.181],[.532,.533],[.585,.563],[.605,.671],[.554,.687],[.32,.689],[.304,.674],[.301,.346],[0,.319]],iron,-6,54)
  lathe(p,0,1.29,0,[[.55,0],[.679,.012],[.682,.042],[.642,.082],[.554,.103]],gold,-5,48)
  for(let j=0;j<48;j++){
   const a=Math.PI*j/24,dx=Math.cos(a),dz=Math.sin(a)
   const needle=bar(p,.554*dx,1.655,.554*dz,.028,.581+.074*Math.sin(3*a),.028,j%2===0?white:gold)
   needle.rotation.y=-a;needle.userData.surface=-5
  }
  for(let j=0;j<2;j++)lathe(p,0,1.493+j*.282,0,[[.552,-.039],[.612,-.035],[.622,-.024],[.622,.017],[.614,.022],[.607,.031],[.558,.036]],j?gold:copper,-5,50)
  lathe(p,0,1.883,0,[[.28,-.021],[.535,-.021],[.546,.003],[.532,.048],[.505,.06],[.368,.06],[.351,.114],[.337,.122],[.265,.122],[.258,.097],[.258,-.022]],gold,-5,56)
  for(let j=0;j<10;j++){
   const a=Math.PI*j/5
   metal(p,.445*Math.cos(a),1.945,.445*Math.sin(a),.036,.034,iron)
  }
  for(let j=0;j<3;j++){
   const x=(j-1)*.16
   metal(p,x,1.223,.763,.076,.054,iron)
   metal(p,x,1.268,.763,.058,.042,[0xf74847,ivory,0xabe359][j])
  }
  const wheel=group(p,-d*.713,1.531,.381);wheel.rotation.y=-d*.55
  animate(wheel,'Flywheel',t=>wheel.rotation.z=d*(t*1.76+.19*Math.sin(2.72*t)))
  metal(wheel,0,0,-.116,.045,.46,gold).rotation.x=Math.PI/2
  eyelet(wheel,0,0,.141,.181,gold)
  for(let j=0;j<3;j++)bar(wheel,0,0,.137,.361,.019,.026,ivory).rotation.z=j*Math.PI/3
  metal(wheel,.132,.062,.193,.031,.134,copper).rotation.x=Math.PI/2
 }
 return {cone,pedestal,lamp,machine}
}
