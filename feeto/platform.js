import * as T from './vendor/three.module.min.js'
// Dobong 2-dong Hope Platform. Dimensions reconstructed from street and corner views.
// Local coordinates place the projecting bay along +Z and its return along +X.
export function hopePlatform({g,box,slat,bead,drum,beam,rim,plant,group,skin,plate,thread,pane,gl}){
 const plaster=0xe5dfd2,bronze=0x4d423a,white=0xfff9ec,ink=0x2c3030,roast=0x50382a,rail=0xbdb8ad
 const coral=0xe54a7e,lime=0xb5cd4e,mid=0xdca177,window=0x365256
 let seed=31976
 const jitter=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const colors=[0xe1aa83,0xdfa67e,0xd6986e,0xd89972,0xd89b76,0xe6ad80,0xdba17a,0xd2956d]
 const clay=()=>colors[Math.floor(jitter()*colors.length)]
 const tile=(p,x,y,z,w,h,d)=>slat(p,x,y,z,w,h,d,clay(),-1)
 function field(p,a,b,lo,hi,z,open=false){
  const w=b-a,h=hi-lo,ny=Math.max(1,Math.round(h/.119)),nx=Math.max(1,Math.round(w/.322))
  const cw=w/nx,r=h/ny
  box(p,(a+b)*.5,(lo+hi)*.5,z-.119,w,h,.161,open?0x683f2d:0xb58968,-3)
  for(let j=0;j<ny;j++)for(let i=0;i<nx+(j%2);i++){
   const left=Math.max(0,i-.5*(j%2)),right=Math.min(nx,i+1-.5*(j%2))
   const slit=open&&(j%2===0)&&i>0&&i<nx-1
   const thickness=open?(slit?.148:.172):.087
   tile(p,a+cw*(left+right)*.5,lo+r*(j+.5),z+(open?.024:0)+jitter()*.005,cw*(right-left)-(slit?.113:.009),r-.009,thickness)
  }
 }
 function band(p,x,y,z,w,deep=.41){
  box(p,x,y,z,w,.081,deep,plaster,-3)
  slat(p,x,y-.057,z,w-.03,.029,deep-.058,0x9d7357,-5)
 }
 function glazing(p,x,y,z,w,h,stair=false){
  box(p,x,y,z-.201,w+.036,h,.091,bronze,-5)
  for(let s of [-1,1]){
   slat(p,x+s*(w/2-.029),y,z-.051,.06,h,.316,bronze,-5)
   slat(p,x,y+s*(h/2-.034),z-.07,w,.066,.296,rail,-5)
  }
  box(p,x,y,z-.136,w-.088,h-.075,.035,stair?0x52666b:window,-6)
  if(stair){
   slat(p,x,y+h*.114,z-.024,w,.091,.232,bronze,-5)
   slat(p,x,y+h*.313,z-.094,w-.145,h*.327,.025,0x8a9998,-5)
   for(let j=0;j<2;j++){
    const xx=x-.28+j*.56,yy=y-h/2+.165
    drum(p,xx,yy,z-.042,.133,.246,j?0xc88163:white,-3,.863)
    for(let k=-2;k<=2;k++)bead(p,xx+k*.053,yy+.204+.116*jitter(),z-.039,.049,.179,.034,0x789967,-8).rotation.z=-k*.34
   }
  }else{
   slat(p,x-.15,y+h*.178,z-.088,w*.637,.023,.023,0xffedbe,-9)
   slat(p,x,y-h*.221,z-.086,w*.881,.021,.024,0x769193,-5)
  }
  pane(p,x,y,z+.004,w-.054,h-.063)
 }
 // Paired socks on the window vinyl and the projecting disc.
 const silhouette=new T.Shape()
 silhouette.moveTo(-.18,.48);silhouette.lineTo(.174,.48);silhouette.lineTo(.173,-.134)
 silhouette.bezierCurveTo(.173,-.361,.034,-.491,-.181,-.47)
 silhouette.lineTo(-.49,-.412);silhouette.bezierCurveTo(-.738,-.357,-.656,-.059,-.455,-.065)
 silhouette.lineTo(-.192,-.102);silhouette.lineTo(-.18,.48)
 const sockIcon=new T.ExtrudeGeometry(silhouette,{depth:.023,bevelThickness:.007,bevelSize:.007,bevelSegments:2,curveSegments:9})
 const porcelain=new T.MeshStandardMaterial({color:white,roughness:.56})
 function pair(parent,x,y,z,scale){
  const h=group(parent,x,y,z);h.scale.setScalar(scale)
  for(const d of [-1,1]){
   const s=group(h,d*.264,0,0);s.rotation.z=-d*.131
   const key=d<0?coral:lime
   const m=new T.Mesh(sockIcon,porcelain);s.add(m);m.scale.x=-d
   box(s,0,.403,.025,.371,.167,.054,key,-6)
   bead(s,d*.513,-.231,.031,.149,.181,.034,key,-6).rotation.z=d*.203
   bead(s,-d*.06,-.306,.035,.129,.154,.027,key,-6)
  }
  return h
 }
 function lightbox(p,x,y,z,w,h){
  let root=group(p,x,y,z)
  for(let [dep,k,c] of [[-.049,1,rail],[.048,.935,white],[.101,.83,0xfff3d6]]){
   const r=k*h/2
   slat(root,0,0,dep,w-h,r*2,.147,c,-6)
   for(let s of [-1,1])drum(root,s*(w-h)*.5,0,dep,r,.148,c,-6,1,40).rotation.x=Math.PI/2
  }
  return root
 }
 // Roof parapet, three courses of windows and the high corner wall.
 const z=6.114,z2=5.512,L=-6.39,R=3.377,E=6.274
 box(g,-.068,8.85,.668,12.519,8.336,8.598,mid,-1)
 box(g,-1.475,8.845,5.319,9.569,8.355,1.143,mid,-1)
 for(let [x,w,d,zz] of [[-1.51,9.9,9.99,1.245],[4.879,3.021,9.128,.814]]){
  box(g,x,13.121,zz,w,.205,d,plaster,-3)
  box(g,x,13.236,zz,w-.251,.041,d-.35,0x86776b,-3)
 }
 for(let x of [-4,.913]){
  box(g,x,13.491,.542,1.713,.501,1.099,0xc6bbad,-5)
  for(let j=0;j<4;j++)slat(g,x,13.375+.067*j,1.097,1.427,.026,.035,ink)
 }
 // Front soffit shades the recessed ground-level entrance.
 box(g,(L+R)/2,3.149,5.568,R-L,.166,1.153,0xe3c3a7,-3)
 box(g,(R+E)/2,3.149,5.35,E-R,.166,.345,0xe3c3a7,-3)
 for(let j=0;j<5;j++)drum(g,-4.843+j*1.893,3.056,5.659,.113,.028,0xffe6b2,-9)
 const stairA=-4.268,stairB=-2.771
 field(g,L,stairA,3.203,13.032,z)
 field(g,stairA,stairB,3.203,3.963,z)
 field(g,stairB,R,3.203,5.016,z)
 field(g,R,E,3.203,4.681,z2)
 for(let i=0;i<3;i++){
  const y=5.017+i*2.784
  const end=i===2?13.035:y+2.784
  glazing(g,(stairA+stairB)*.5,y+.192,z,stairB-stairA,2.346,true)
  band(g,(stairA+stairB)*.5,y-.979,z,1.623)
  field(g,stairA,stairB,y+1.365,i===2?end:y+1.802,z)
  field(g,stairB,-.496,y,y+1.583,z,true)
  glazing(g,1.441,y+.787,z,3.86,1.582)
  field(g,stairB,R,y+1.588,end,z)
  band(g,.326,y,z+.033,6.331);band(g,-.434,y+1.624,z+.037,7.916,.516)
  const a=i?y-.196:y-.331
  glazing(g,4.824,a+.849,z2,2.899,1.698)
  field(g,R,E,a+1.705,end-.196*(i<2),z2,i>0)
  band(g,4.887,a,z2,3.043);band(g,4.841,a+1.727,z2,2.975)
  if(i)for(let j=0;j<3;j++){
   slat(g,1.44,y+.185+j*.181,z-.086,3.569,.079,.02,0x637279,-6)
   slat(g,4.82,a+.164+j*.167,z2-.089,2.587,.085,.021,0x56666a,-6)
  }
 }
 const corner=group(g,R,0,z);corner.rotation.y=Math.PI/2
 field(corner,0,z-z2,3.2,5.015,0)
 for(let i=0;i<3;i++){
  const h=5.017+i*2.784
  glazing(corner,.447,h+.787,0,.89,1.582)
  field(corner,0,.889,h+1.588,i===2?13.035:h+2.784,0)
  band(corner,.422,h,.034,1.11);band(corner,.425,h+1.624,.026,1.138)
 }
 // Side stair windows, ventilation caps and the brick return.
 for(const s of [-1,1]){
  const p=group(g,s>0?E:L,0,s>0?z2:z);p.rotation.y=s*Math.PI/2
  const length=s>0?9.178:9.768
  field(p,s>0?0:-length,s>0?length:0,s>0?4.724:3.204,13.027,0)
  for(let j=0;j<3;j++){
   const h=5.654+j*2.784
   for(let k=0;k<3;k++){
    const x=s*(2.323+k*2.167)
    box(p,x,h,.073,.91,1.311,.18,bronze,-5)
    box(p,x,h,.181,.771,1.201,.056,0x597071,-6)
    slat(p,x,h+.121,.223,.828,.048,.039,rail,-5)
    band(p,x,h-.671,.073,1.03,.375)
   }
   for(let k=0;k<2;k++){
    const x=s*(1.197+1.753*k)
    drum(p,x,h+.806,.138,.121,.18,rail,-5,1,24).rotation.x=Math.PI/2
    bead(p,x,h+.843,.235,.133,.103,.087,0xb0ae9e,-5)
   }
  }
  beam(p,[s*8.285,s>0?4.764:.109,.161],[s*8.285,12.987,.161],.063,rail,-5)
 }
 // Window graphics use the bent lettering and sock silhouette seen from the street.
 // Printed socks suspended from the high display cord in the return window.
 thread(g,[[3.516,6.231,z2-.019],[4.815,6.12,z2-.019],[6.18,6.235,z2-.019]],.009,0xd5b584)
 for(let j=0;j<6;j++){
   const x=3.71+j*.441,y=6.121+.019*(j-2.5)**2,c=[coral,0xe1ad61,lime,white,0xd9837f,0xa4cfd1][j]
   const h=group(g,x,y-.122,z2-.026)
   h.rotation.z=.26*Math.sin(j*4.15)
   const tiny=new T.Mesh(sockIcon,new T.MeshStandardMaterial({color:c,roughness:.918}))
   h.add(tiny);tiny.scale.set(.184,.261,.203)
   box(h,0,.11,.014,.073,.031,.029,plaster,-7)
   box(h,0,.155,.023,.019,.068,.031,0xcc9762,-2)
 }
 const tint={color:'#fff7e4'}
 plate(g,'D O B O N G S O',1.437,6.356,z+.041,3.762,.426,tint)
 plate(g,'D O B O N G S O',1.437,5.259,z+.041,3.762,.426,tint).rotation.z=Math.PI
 for(let d of [-1,1])plate(g,'C K S',1.44+d*1.673,5.813,z+.043,.931,.362,tint).rotation.z=-d*Math.PI/2
 pair(g,1.428,5.817,z+.064,.831)
 plate(g,'DOBONG',4.835,5.709,z2+.044,2.15,.339,tint)
 plate(g,'SOCK STORE',4.835,5.41,z2+.044,2.317,.33,tint)
 for(let j=0;j<4;j++)pair(g,3.816+j*.647,4.966+.008*Math.sin(j),z2+.053,.24).rotation.z=.216*(j-1)
 const shop=lightbox(g,1.415,7.131,z+.159,3.854,.676)
 plate(shop,'도봉구 양말상회',.284,0,.183,2.937,.509,{color:'#382c28'})
 pair(shop,-1.317,0,.184,.316)
 const disc=group(g,3.872,7.157,z+.216);disc.rotation.y=.974
 beam(g,[R-.014,7.157,z-.135],[3.896,7.157,z+.202],.074,plaster,-5)
 drum(disc,0,0,0,.481,.175,rail,-5,1,54).rotation.x=Math.PI/2
 for(let d of [-1,1]){
  const h=group(disc,0,0,.087*d);h.rotation.y=d<0?Math.PI:0
  drum(h,0,0,0,.45,.057,white,-3,1,52).rotation.x=Math.PI/2
  pair(h,0,.078,.036,.342)
  plate(h,'도봉구 양말상회',0,-.189,.066,.709,.118,{color:'#413329'})
 }
 const street=lightbox(g,1.541,3.603,z+.116,3.311,.566)
 plate(street,'행복나눔매장',.218,.047,.184,2.388,.358,{color:'#403828'})
 plate(street,'도 봉 구 새 마 을 부 녀 회',.214,-.133,.185,1.881,.108,{color:'#36533d'})
 drum(street,-1.08,0,.186,.187,.039,0xdecb42,-6,1,32).rotation.x=Math.PI/2
 for(let d of [-1,1])bead(street,-1.08+d*.055,.015,.216,.039,.113,.014,0x2d7445).rotation.z=-d*.72
 const left=lightbox(g,-4.172,3.609,z+.123,3.558,.51)
 plate(left,'도봉녹색구매지원센터',0,0,.187,3.212,.326,{color:'#293748'})
 // Tinted ground floor and discreet directions to the upstairs cooperative.
 for(const d of [-1,1]){
  const x=d>0?2.714:-4.985
  drum(g,x,1.566,5.664,.253,3.024,0xf1ede4,-3,1,40)
  rim(g,x,.147,5.664,.254,.013,rail,-5)
  box(g,d*5.666,1.585,d>0?5.291:4.848,1.244,3.089,.212,0x634a3e,-1)
  field(g,d<0?-6.389:5.202,d<0?-5.203:6.274,.065,3.169,d>0?5.457:5.081)
  for(let j=0;j<=4;j++){
   const xx=d*(1.48+j*.928)
   slat(g,xx,1.543,5.088,.081,3.051,.159,ink,-5)
   if(j<4){
    slat(g,xx+d*.459,2.697,5.111,.911,.066,.098,ink,-5)
    pane(g,xx+d*.463,1.581,5.114,.861,2.958)
   }
  }
  slat(g,d*3.343,.136,5.093,3.739,.139,.149,ink,-5)
  slat(g,d*3.341,3.031,5.097,3.742,.116,.19,ink,-5)
 }
 for(let j=0;j<4;j++)plate(g,'나눔매장'[j],1.888+j*.921,2.244,5.17,.459,.355,tint)
}
