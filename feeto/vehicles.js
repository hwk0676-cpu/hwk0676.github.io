import * as T from './vendor/three.module.min.js'
import {glass,chrome,enamel,ash,iron,ivory,zinc} from './quarter.js'

const tire=0x222630,stop=0xbd2530,white=0xfff1d2,windowTint=0x243d50,silver=0xc0c2bf
const bodyProfile=[[.831,0],[.932,.028],[.997,.174],[1,.408],[.974,.776],[.921,.943],[.76,.982],[0,1]]
const roofProfile=[[.866,0],[.977,.029],[1,.094],[.948,.243],[.823,.828],[.757,.943],[.682,.985],[0,1]]
// Cross-sections from boot to nose. The longitudinal highlight follows the
// shoulder creases around the bonnet, doors, wheel wells and window belt.
function shell(stations,profile){
 const cross=profile.concat(profile.slice(0,-1).reverse().map(([z,y])=>[-z,y]))
 const positions=[],index=[],n=cross.length
 for(const [x,w,bottom,top] of stations){
  const start=positions.length/3
  for(let j=0;j<n;j++){
   const [z,y]=cross[j]
   positions.push(x,bottom+(top-bottom)*y,w*z)
   const k=start+j,l=start+(j+1)%n
   if(start>0)index.push(k-n,k,l,l,l-n,k-n)
  }
 }
 for(let s=0;s<2;s++){
  const offset=s?(stations.length-1)*n:0
  for(let j=1;j<n-1;j++){
   const a=offset+j
   if(!s)index.push(offset,a,a+1)
   else index.push(offset,a+1,a)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setIndex(index);geo.computeVertexNormals()
 return geo
}
const shells=new Map()
function coach(key,stations,canopy=false){
 if(!shells.has(key))shells.set(key,shell(stations,canopy?roofProfile:bodyProfile))
 return shells.get(key)
}
function carShadow(p,a){
 const {group}=a
 const g=group(p,0,.029,0)
 // Fade a low contact shadow out past the tyres, without an image dependency.
 const pos=[],indices=[],rgba=[]
 for(const [r,alpha] of [[.01,.758],[.62,.688],[.851,.51],[1.14,0]]){
  for(let j=0;j<28;j++){
   const t=j*Math.PI/14,round=x=>Math.sign(x)*Math.abs(x)**.51
   const k=pos.length/3,l=j===27?k-27:k+1
   pos.push(2.184*r*round(Math.cos(t))+.152,.005,1.032*r*round(Math.sin(t))-.087)
   rgba.push(.037,.023,.019,alpha)
   if(k>=28)indices.push(k-28,k,l,l,l-28,k-28)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 geo.setIndex(indices);geo.computeVertexNormals()
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false})
 const shade=new T.Mesh(geo,mat);shade.name='Contact shadow';shade.renderOrder=-1;g.add(shade)
}
export function vehicles(g,a){
 const {shape,group,slab:S,rod:R,loop}=a
 function car(x,z,dir,tone,variant,scale=1,y=-.129){
  const p=group(g,x,y,z,dir)
  p.scale.setScalar(scale)
  p.name='Traffic / '+variant
  p.userData.traffic={sign:dir===0?1:-1,variant,tone}
  const close=scale>.82,van=variant==='van',estate=variant==='estate',cab=variant==='taxi'
  const belt=van?.993:estate?.929:.87,top=van?1.826:estate?1.548:1.416
  const rear=van?-1.979:estate?-1.91:-1.576
  const a1=van?.757:.322,a2=van?1.417:1.115,b1=van?-1.874:estate?-1.446:-.924
  const id=van?'freight':estate?'suv':'saloon'
  const stations=[
   [-2.125,.621,.314,belt-.111],[-2.084,.775,.244,belt-.047],[-1.943,.866,.201,belt-.005],
   [-1.535,.897,.192,belt+.029],[-1.24,.895,.189,belt+.037],[-.384,.9,.179,belt+.021],
   [.687,.899,.179,belt+.011],[1.248,.89,.188,belt-.011],[1.654,.862,.184,belt-.071],
   [1.966,.818,.201,belt-.13],[2.078,.733,.227,belt-.199],[2.118,.594,.275,belt-.244]
  ]
  shape(p,coach(id,stations),0,0,0,tone,enamel)
  carShadow(p,a)
  const roofStations=[[rear,.763,belt-.051,belt+.072],[b1-.124,.788,belt-.041,top-.11],
    [b1,.795,belt-.037,top-.036],[b1+.22,.807,belt-.031,top],[a1-.18,.803,belt-.039,top],
    [a1,.796,belt-.035,top-.042],[a2-.12,.781,belt-.051,belt+.099],[a2,.732,belt-.064,belt+.027]]
  shape(p,coach(id+' glass',roofStations,true),0,0,0,windowTint,glass)
  shape(p,coach(id+' roof',[[b1-.11,.553,top-.085,top-.051],[b1+.025,.62,top-.047,top+.016],
   [b1+.294,.636,top-.015,top+.037],[a1-.174,.631,top-.015,top+.036],[a1+.075,.593,top-.059,top+.003]]),0,0,0,tone,enamel)
  for(const s of [-1,1]){
   const z=.794*s
   R(p,[a1,top-.061,.576*s],[a2,belt-.013,z*.99],.047,tone,enamel,8,.056)
   R(p,[rear,belt,.734*s],[b1,top-.069,.594*s],estate?.095:.074,tone,enamel,8,.071)
   R(p,[b1,top-.063,.57*s],[a1,top-.058,.562*s],.041,tone,enamel)
   R(p,[rear,belt+.014,.767*s],[a2,belt-.009,.771*s],.024,silver,chrome,6)
   const b=van?.072:-.356
   R(p,[b,belt,.805*s],[b,top-.046,.61*s],.061,iron)
   if(estate||van)R(p,[b1+.273,belt,.789*s],[b1+.248,top-.086,.599*s],.058,iron)
   if(estate)R(p,[b1+.124,top+.044,.483*s],[a1-.103,top+.048,.484*s],.027,ash)
   if(van){
    S(p,-1.026,1.295,.77*s,1.589,.618,.078,tone,enamel)
    S(p,-.966,1.209,.814*s,1.29,.067,.012,0x548b87)
    S(p,-.866,1.103,.814*s,1.097,.038,.012,0xeaa75d)
   }
   S(p,0,.225,.885*s,2.29,.086,.043,iron)
   S(p,-.075,.34,.901*s,2.193,.024,.026,silver,chrome)
   const finish=(van||estate)?iron:0x4a5051
   for(const wx of [-1.357,1.347]){
    const hub=group(p,wx,.343,.843*s)
    R(hub,[0,0,.026*s],[0,0,.062*s],.34,0x202025,0,close?26:12)
    const w=group(hub);w.userData.rotor=true;w.name='Wheel'
    R(w,[0,0,-.107*s],[0,0,.115*s],.332,tire,0,close?32:14)
    R(w,[0,0,.115*s],[0,0,.132*s],.226,0x4e5055,0,close?24:12)
    loop(w,0,0,.14*s,.222,.021,silver,chrome,close?26:12)
    if(close)loop(w,0,0,.101*s,.299,.039,tire,0,26)
    for(let j=0;j<(close?9:5);j++){
     const theta=j*Math.PI*2/(close?9:5)
     S(w,.119*Math.cos(theta),.119*Math.sin(theta),s*.146,.184,.039,.028,silver,chrome).rotation.z=theta+.164
    }
    R(w,[0,0,s*.131],[0,0,s*.183],.069,0xc0b8aa,chrome,12)
    if(close){
     for(let j=0;j<12;j++){
      const arc=i=>[.389*Math.cos(i*Math.PI/12),.389*Math.sin(i*Math.PI/12),s*.049]
      R(hub,arc(j),arc(j+1),.022,finish,0,5)
     }
    }
   }
   if(close){
    R(p,[b1+.065,top-.074,s*.618],[a1,top-.069,s*.602],.024,iron)
    R(p,[b1-.134,belt+.024,s*.797],[a2-.167,belt+.024,s*.791],.022,iron)
    R(p,[rear+.093,belt+.028,s*.77],[a2-.032,belt+.028,s*.785],.012,silver,chrome)
    R(p,[b,belt+.019,.798*s],[b,top-.071,.62*s],.044,0x202a31)
    R(p,[.815,belt-.102,.857*s],[-1.722,belt-.087,.864*s],.012,tone,enamel)
    for(const dx of [b,.876,-.976]){
     R(p,[dx,.224,s*.899],[dx,.598,s*.896],.008,ash,0,5)
     R(p,[dx,.598,s*.896],[dx-.04,belt-.048,s*.817],.008,ash,0,5)
    }
    for(const dx of [-.783,b+.232])S(p,dx,belt-.169,s*.899,.184,.041,.044,silver,chrome)
    R(p,[a2-.272,belt+.022,s*.791],[a2-.38,belt+.103,s*.956],.027,iron)
    S(p,a2-.377,belt+.117,s*.97,.154,.098,.224,tone,enamel).rotation.y=.174*s
    S(p,a2-.462,belt+.117,s*.95,.021,.069,.18,zinc,glass)
    R(p,[1.345,belt-.016,.576*s],[1.947,belt-.14,.536*s],.013,silver,chrome,5)
   }
   const lamp=group(p,2.051,belt-.297,.564*s,-s*.43)
   S(lamp,0,0,0,.083,.132,.445,0x38434a)
   S(lamp,.039,.009,0,.047,.083,.416,white)
   S(lamp,.059,-.019,.153*s,.02,.044,.079,0xffb149)
   const rearLamp=group(p,-2.09,belt-.24,.549*s,s*.379)
   S(rearLamp,0,0,0,.081,.157,.421,stop)
   S(rearLamp,-.048,.013,0,.019,.031,.326,0xffb791).userData.brake=true
   S(p,2.047,.315,s*.587,.069,.068,.2,ash)
  }
  S(p,-2.135,.519,0,.041,.213,.81,0x3b4141)
  S(p,-2.145,.699,0,.046,.043,1.39,silver,chrome)
  S(p,2.116,.424,0,.054,.263,.785,0x1f272d)
  for(let j=0;j<4;j++)S(p,2.152,.352+j*.052,0,.019,.015,.746,zinc,chrome)
  S(p,2.117,.281,0,.063,.062,1.318,0x282f39)
  S(p,-2.106,.31,0,.077,.108,1.393,0x2e363a)
  for(const s of [-1,1]){
   S(p,2.166*s,.425,0,.022,.12,.455,cab?0xf9b542:ivory)
   for(let j=0;j<6;j++)S(p,2.183*s,.43,-.147+j*.058,.015,.046,.023,ash)
  }
  if(cab){
   S(p,-.19,top+.115,0,.216,.174,.644,0xf9edd6)
   S(p,-.19,top+.13,0,.219,.097,.646,0xf6ba42)
   for(let s of [-1,1])S(p,0,.584,s*.908,1.85,.099,.014,0xffedcb)
  }
 }
 car(-7.668,15.473,0,0x638695,'estate',.947)
 car(7.874,12.526,Math.PI,0xf4f0e3,'sedan',.943)
 car(-16.346,12.482,Math.PI,0xf08136,'taxi',.934)
 car(17.642,15.352,0,0xd9e6dd,'van',.94)
 car(26.35,12.577,Math.PI,0x44515a,'estate',.93)
 for(const [x,z,s,color,model] of [
  [-12.1,29.57,1,0xf1e8d5,'sedan'],[22.91,28.41,-1,0x658890,'estate'],[-23.22,28.417,-1,0xe88946,'taxi'],
  [13,-6.927,1,0xd7e4dd,'van'],[-26,-16.42,1,0xe6dfce,'sedan'],[8,-17.59,-1,0x4e8286,'estate'],
  [-12,-8.12,-1,0x375062,'sedan'],[-25,-28.587,-1,0xede0ac,'estate'],[18,-27.413,1,0xc45a48,'sedan']
 ])car(x,z,s>0?0:Math.PI,color,model,.554,-.081)
}

