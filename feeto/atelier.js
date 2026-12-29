import {fittings} from './joinery.js'
import {nursery} from './botany.js'
import {retail} from './retail.js'
import * as T from './vendor/three.module.min.js'
import {buildStreet} from './street.js'

export function makeAtelier({front,store,b,mesh,sock,plate,thread,yarn,gl}){
  const ink=0x193c3b,gold=0xc58542,cream=0xfff1d9,cherry=0xf05635,leaf=0xb5ce37
  const palette=[0xa74a51,0xdb7883,0xeaa79e,0xf2d3b8,0xdb9869,0xedd18b,0xfff2e0,0xbdc377,0x849e7a,0x88b5a9,0x96b4c9,0x4d5c70,0x81789b,0xba9a94]
  let seed=14795
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const group=(g,x,y,z)=>{const h=new T.Group();h.position.set(x,y,z);g.add(h);return h}
  const skin=(m,s=0)=>{m.userData.surface=s;return m}
  const box=(g,x,y,z,w,h,d,c,s)=>skin(b(g,x,y,z,w,h,d,c),s)
  const unit=new T.BoxGeometry(1,1,1)
  const slat=(g,x,y,z,w,h,d,c,s)=>skin(mesh(g,unit,c,x,y,z,w,h,d),s)
  const ellipsoid=new T.SphereGeometry(1,12,8)
  const bead=(g,x,y,z,w,h,d,c,s)=>skin(mesh(g,ellipsoid,c,x,y,z,w,h,d),s)
  const bars=new Map()
  function drum(g,x,y,z,r,h,c,s=0,ratio=1,n=28){
    const key=n+'/'+ratio
    if(!bars.has(key))bars.set(key,new T.CylinderGeometry(ratio,1,1,n))
    return skin(mesh(g,bars.get(key),c,x,y,z,r,h,r),s)
  }
  function beam(g,a,b,r,c,s=0,n=10){
    let p=new T.Vector3(...a),q=new T.Vector3(...b),diff=q.clone().sub(p),mid=q.add(p).multiplyScalar(.5)
    const bar=drum(g,mid.x,mid.y,mid.z,r,diff.length(),c,s,1,n)
    bar.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),diff.normalize())
    return bar
  }
  const rings=new Map()
  function rim(g,x,y,z,r,t,c,s=-5,n=40){
    const key=[r,t,n].join('_')
    if(!rings.has(key))rings.set(key,new T.TorusGeometry(r,t,6,n))
    const m=skin(mesh(g,rings.get(key),c,x,y,z),s)
    m.rotation.x=Math.PI/2
    return m
  }
  function flower(g,x,y,z,r,c){
    const h=group(g,x,y,z)
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3
      const petal=bead(h,r*.58*Math.cos(a),r*.58*Math.sin(a),0,r*.45,r*.26,r*.18,c,-7)
      petal.rotation.z=a
    }
    bead(h,0,0,r*.14,r*.29,r*.29,r*.17,0xffbd2b,-7)
    return h
  }
  const {turn,shade:pendant,pad,folded,hanging}=fittings({skin,mesh,box,slat,bead,beam,group,plate,drum,thread,rim,rand})
  const {plant,tree}=nursery({turn,skin,group,mesh,beam,rim,drum,bead,thread})
  function sample(g,x,y,z,size,accent,angle,lean=0){
    const model=sock(g,x,y,z,size,0xfff2db,accent,angle,true)
    model.rotation.order='YXZ'
    model.rotation.z=lean
    return model
  }
  function spool(g,x,y,z,h,r,c){
    drum(g,x,y+h*.5,z,r,h,c,-7,.82)
    drum(g,x,y+h*.5,z,r*.6,h+.085,0x996745,-2)
    for(let i=0;i<15;i++)rim(g,x,y+h*(i+.45)/15,z,r*(1-.18*i/15),.007,c,-7,16)
    drum(g,x,y+h+.047,z,r*.39,.008,0x533624)
  }
  function casework(g,x,z,count,width){
    const h=group(g,x,0,z),step=width/count
    box(h,0,2.1,-.18,width,3.53,.112,0xd7ac86,-2)
    box(h,0,.43,.01,width,.72,.73,0xa0633d,-2)
    for(let i=0;i<count;i++){
      const tx=(i+.5)*step-width/2
      box(h,tx,.441,.392,step-.033,.653,.067,0xd49a62,-2)
      beam(h,[tx-.107,.614,.446],[tx+.107,.614,.446],.026,gold,-5)
      for(let j=0;j<4;j++){
        const color=palette[(i+(x>0?7:0)+(j%3))%palette.length]
        for(let k=0;k<3+(i+j)%2;k++)folded(h,tx+(rand()-.5)*.065,.907+j*.732+k*.145,.177,step*.775,k===3&&j===1?cream:color,(i+j+k)%5===0)
      }
    }
    for(let i=0;i<=count;i++)box(h,i*step-width/2,2.28,.123,.041,2.97,.595,0xffecd5,-2)
    for(let i=0;i<=4;i++){
      box(h,0,.8+.732*i,.134,width+.08,.063,.672,0xf9ebd4,-2)
      slat(h,0,.77+.732*i,.411,width,.016,.04,0xffcb7c,-9)
    }
    box(h,0,3.82,.142,width+.12,.145,.717,0xe3c09c,-2)
    box(h,0,3.92,.142,width+.17,.061,.76,0xf2ce9a,-2)
    return h
  }
  // Limewash walls, slatted oak ceiling, staggered boards.
  box(store,0,.005,.49,11.56,.11,9.3,0xbb8057,-2)
  for(let i=0;i<24;i++) {
    let z=-3.8
    while(z<5.09){
      const length=Math.min((i%3===0&&z===-3.8)?.97:2.2+rand()*1.12,5.09-z)
      if(length>.024)slat(store,(i-11.5)*.48,.054,z+length/2,.474,.031,length-.008,[0xe6bb8b,0xebc596,0xeac19a,0xe4b792][i%4],-2)
      z+=length
    }
  }
  box(store,0,2.25,-3.74,11.62,4.67,.17,0xffead6,-3)
  box(store,-5.66,2.26,.55,.19,4.78,8.63,cream,-3)
  box(store,0,4.65,.52,11.62,.17,9,cream,-3)
  for(let j=-4;j<=4;j++){
    box(store,j*1.26,4.49,.5,.101,.148,8.04,0xc8986c,-2)
    for(let s of [-1,1])slat(store,j*1.26+s*.074,4.54,.5,.036,.077,8.04,0xe3c09a,-2)
  }
  for(let i of [-2,-1,1,2])pendant(store,i*1.99,-1.44,i%2?3.66:3.74,.337,i%2?0x326051:0xb5684e)
  for(let i of [-1,1])pendant(store,i*2.76,2,3.6,.377,0xd7a069)
  casework(store,-3.61,-3.435,5,3.56)
  casework(store,3.61,-3.435,5,3.56)
  // Back-lit trademark and arched alcove.
  box(store,0,1.427,-3.53,3.43,2.79,.186,0x2b6150)
  drum(store,0,2.75,-3.53,1.716,.186,0x2b6150,0,1,80).rotation.x=Math.PI/2
  const arc=new T.Mesh(new T.TorusGeometry(1.595,.025,8,64,Math.PI),new T.MeshStandardMaterial({color:gold}))
  arc.position.set(0,2.75,-3.42);store.add(skin(arc,-5))
  for(let i=0;i<3;i++){
    const r=1.537-i*.06
    skin(mesh(store,new T.TorusGeometry(r,.012,6,64,Math.PI),[0xffcd80,0x3e8773,0x5c957e][i],0,2.75,-3.418),i?-7:-5)
    for(let d of [-1,1])slat(store,r*d,1.968,-3.423,.018,1.56,.023,i?0x629a7e:gold,-5)
  }
  for(let s of [-1,1])slat(store,s*1.595,1.41,-3.42,.042,2.68,.044,gold,-5)
  plate(store,'feeto',.058,3.457,-3.393,1.736,.847,{color:'#fff5d9',wordmark:true})
  plate(store,'MADE IN DOBONG',.053,2.977,-3.388,1.51,.155,{color:'#ffd495'})
  box(store,0,0.617,-3.04,3.39,1.105,.85,0xc1895f,-2)
  box(store,0,1.22,-3.03,3.4,.084,.9,cream)
  for(let i=-4;i<=4;i++)spool(store,i*.332,1.266,-3,.33+.18*Math.cos(i*.97),.135,palette[i+5])
  // Turn the long shop wall into a sample library. Interlocking loops are full relief.
  const left=group(store,-5.467,0,.731);left.rotation.y=Math.PI/2
  box(left,0,2.198,0,7.562,3.55,.159,0x164a42,-7)
  for(let j=0;j<74;j++)slat(left,(j-36.5)*.101,2.294,.086,.043,3.062,.033,0x25584e,-2)
  for(let y of [.473,.895,3.848,3.991]){
    box(left,0,y,.214,7.688,.096,.663,0xb47749,-2)
    slat(left,0,y-.071,.45,7.534,.026,.039,0xffce8b,-9)
  }
  for(let x of [-3.727,-1.877,.002,1.886,3.722]){
    box(left,x,2.221,.187,.086,3.426,.511,0xdba56e,-2)
    slat(left,x,2.247,.448,.022,3.414,.023,gold,-5)
  }
  for(let i=0;i<4;i++){
    const wall=group(left,2.809-i*1.872,0,0)
    if(i===3){
      plate(wall,'실에서 양말로',0,3.516,.142,1.5,.272,{color:'#fff4dc'})
      // Twelve courses of dyed yarn, each leg weaving in front of and behind the next.
      for(let col=-2;col<=2;col++)for(let row=0;row<8;row++){
        const x=col*.283,y=1.404+.214*row
        const c=[0xc92051,0xe57152,0xf7ba65,0xffe4b2,0x8bb99c,0x55a294,0x6f96ac,0xf9d4a1][row]
        const loop=thread(wall,[[x-.141,y,.212],[x-.133,y+.078,.252],[x-.04,y+.261,.269],[x-.071,y+.387,.194],[x,y+.444,.183],[x+.071,y+.387,.194],[x+.04,y+.261,.269],[x+.133,y+.078,.252],[x+.141,y,.212]],.038,c)
        skin(loop,-7)
      }
      for(let j=-2;j<=2;j++)spool(wall,.281*j,.946,.331,.353,.11,[0xed592d,0xe57152,0xf7ba65,0x8bb99c,0x6f96ac][j+2])
    }else{
      for(let k=0;k<2;k++){
        const y=2.314+k*1.364
        beam(wall,[-.89,y,.147],[.89,y,.147],.023,gold,-5)
        for(let j of [-1,1])hanging(wall,j*.424-.103,y,palette[11-i*3-k-(j>0?2:0)],sock,i*4+2*k+(j>0?1:0))
      }
    }
    for(let j=-2;j<=2;j++)for(let k=0;k<2;k++)folded(wall,j*.326,.585+k*.137,.233,.306,palette[(i*4+j+3)%14],k===1)
  }
  for(let j=-4;j<=4;j++) {
    const x=j*.332
    const cord=thread(store,[[x,1.665+.18*Math.cos(j*.97),-3],[x*.986,2.069,-3.179],[x*.739,2.55,-3.29],[x*.494,2.77,-3.37]],.009,palette[j+5])
    skin(cord,-7);bead(store,x*.494,2.77,-3.364,.022,.022,.021,gold,-5)
  }
  // Fluted display island, turned edge and inset brass rails.
  const island=group(store,0,0,.095)
  island.scale.z=.545
  drum(island,0,.59,0,2.235,.97,0xae6847,-2,1,96)
  for(let i=0;i<128;i++){
    const a=i*Math.PI/64
    drum(island,Math.sin(a)*2.213,.592,Math.cos(a)*2.213,.063,.926,[0xc28c5c,0xc58a5b,0xc88f60,0xc88a59][i%4],-2,1,12)
  }
  for(let y of [.138,1.067])drum(island,0,y,0,2.295,.081,gold,-5,1,96)
  drum(island,0,1.16,0,2.396,.133,cream,-3,1,96)
  rim(island,0,1.222,0,2.365,.028,cream,-3,96)
  for(let s of [-1,1])for(let d of [-1,1])bead(store,s*.747,.685+d*.155,1.421,.021,.021,.016,gold,-5)
  const plaque=box(store,0,.685,1.38,1.65,.462,.048,0x1e554c)
  plate(store,'feeto',0,.688,1.412,1.04,.383,{wordmark:true,color:'#fff5d9'})
  // Four cuts, selected for their different rises, cuffs and fabrics.
  for(let i of [-1,1]){
    const x=i*.824, high=i<0?.16:0
    const top=pad(store,x,1.229,.13,.085+high)
    const highCut=i<0
    const model=sock(store,x+.242,top+.001,-.038,.89,highCut?0xfff3dd:0x205849,highCut?0xb22043:0xa9cfa5,Math.PI+(highCut?.729:.878),{height:highCut?37:31,design:highCut?2:1,third:highCut?0x173d42:0x1a3640})
    const base=model.rotation.y
    model.name='Turntable';model.userData.animate=t=>model.rotation.y=base+.206*Math.sin(t*.72+2*i)
  }
  for(let s of [-1,1]){
    const x=1.858*s
    for(let j=0;j<2;j++)folded(store,x,1.287+j*.146,.235,.58,[0x194e48,cream][j],true,true)
    const prop=group(store,x+.069,1.514,.245)
    drum(prop,0,.009,0,.081,.018,gold,-5,1,20)
    drum(prop,0,.132,0,.014,.243,gold,-5,1,12)
    sock(store,x+.105,1.518,.102,.594,s<0?0x87b1cd:0xebbb61,s<0?0x2a5071:0xd75547,Math.PI+(s<0?1.27:1.064),{height:s<0?19.6:24,design:s<0?3:4,third:cream,lod:true})
    plant(store,s*3.58,.063,-1.35,1.31,false)
    const display=group(store,s*2.74,0,4.33)
    box(display,0,.505,0,2.29,.87,.797,0x824833,-2)
    box(display,0,.972,0,2.43,.088,.91,0xd6965a,-2)
    for(let i=0;i<=0;i++){
      for(let k=0;k<3+(i===0?2:0);k++)
        folded(display,i*.638,1.097+.143*k,.119,.553,palette[6+i*3+2*s],true)
    }
  }
  yarn(store,-1.791,1.408,-.316,.254,cherry)
  thread(store,[[-1.85,1.26,-.266],[-1.54,1.245,.451],[-1.15,1.245,.898],[-.448,1.244,.91],[.11,1.245,1.03],[.43,1.245,.78],[.16,1.245,.771],[-.03,1.248,.998],[.62,1.245,.974],[1.64,1.24,.69]],.015,cherry)
  retail({store,box,slat,plant,group,thread,beam,plate,drum,folded,flower})
  const doors=buildStreet({tree,front,box,slat,bead,drum,beam,rim,flower,plant,group,skin,sample,plate,thread,yarn,rand,gl})
  return doors
}

