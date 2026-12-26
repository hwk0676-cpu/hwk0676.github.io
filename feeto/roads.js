import * as T from './vendor/three.module.min.js'
import {ash,zinc,ivory,iron,chrome,asphalt} from './quarter.js'
const white=0xeee9d8, yellow=0xe4ab31, gray=0x797e7d, silver=0xc6c4b9
export function roads(g,a){
 const {shape,group,slab:S,rod:R,loop,label}=a
 const dark=0x535960
 const patch=group(g,0,-.131,14.06)
 // Carry the through road to the edge of the model, flush with both junctions.
 for(const s of [-1,1]){
  const deck=group(patch,s*35.084,.058,0)
  S(deck,0,-.08,0,9.832,.16,6.06,dark,asphalt)
  for(const side of [-1,1])for(const stripe of [2.694,2.823])S(deck,1.309*s,.007,side*stripe,7.178,.012,.064,yellow)
  S(deck,1.309*s,.009,0,7.178,.012,.105,yellow)
  const join=group(patch,29.61*s,.029,0)
  S(join,0,-.022,0,1.168,.044,6.06,dark,asphalt).rotation.z=s*.05
  for(const d of [-1,1])for(const stripe of [2.694,2.823])S(join,0,.009,d*stripe,1.17,.014,.064,yellow).rotation.z=s*.05
  S(join,0,.009,0,1.17,.015,.105,yellow).rotation.z=s*.05
 }
 const pavement=new T.PlaneGeometry(61.9,6.06,280,31)
 shape(patch,pavement,0,0,0,dark,asphalt).rotation.x=-Math.PI/2
 S(patch,0,-.082,0,61.91,.156,6.1,dark,asphalt)
 for(const side of [-1,1]){
  const stop=side*2.775
  S(patch,stop,.011,side*1.445,.234,.017,2.686,white)
  S(patch,side*16.62,.009,0,28.1,.013,.105,yellow)
  for(let j=0;j<2;j++){
   const z=side*(2.694+j*.129)
   S(patch,side*16.535,.009,z,28.77,.016,.064,yellow)
   S(patch,-side*16.535,.009,z,28.77,.016,.064,yellow)
  }
  const a=group(patch,side*11,.012,-side*1.4,side>0?Math.PI:0)
  S(a,-.21,0,0,1.28,.018,.14,white)
  for(const d of [-1,1])S(a,.366,0,d*.168,.696,.018,.153,white).rotation.y=d*.52
  const paint=label(patch,'30',side*4.404,.022,-side*1.418,1.297,1.32,'#fdf6de')
  paint.rotation.set(-Math.PI/2,0,side*Math.PI/2)
  const red=loop(patch,side*4.404,.014,-side*1.418,.88,.044,0xdc5133,0,36)
  red.rotation.x=Math.PI*.5;red.scale.y*=.86
 }
 // Worn white zebra, tactile blocks, gratings and a lowered run of kerb.
 for(let j=-3;j<=3;j++)S(patch,j*.561,.01,0,.323,.016,5.335,white)
 for(let j=-22;j<=22;j++){
  const x=j*1.317
  S(g,x,-.021,17.207,1.301,.205,.236,silver,-3)
  if(Math.abs(j)>9)S(g,x,-.04,10.875,1.31,.184,.383,0xc0b8a8,-3)
  if(j%5===2||j%5===-2){
   const z=11.224
   S(g,x,-.116,z,.659,.029,.297,0x32363b)
   for(let k=-6;k<=6;k++)S(g,x+k*.049,-.096,z,.018,.017,.268,0x8a887d,chrome)
  }
 }
 for(let j=-4;j<=4;j++){
  const x=j*.362
  S(g,x,.067,10.418,.353,.037,.347,0xedb535,-3)
  for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)
    R(g,[x+.089*u,.081,10.418+v*.089],[x+.089*u,.101,10.418+v*.089],.028,0xffcc47,0,7)
 }
 for(let j=0;j<7;j++){
   const z=10.063-j*.347
   S(g,1.449,.068,z,.352,.03,.339,yellow)
   for(let v=-1;v<=1;v++)S(g,1.449+v*.08,.091,z,.034,.013,.289,0xffcb43)
 }
 for(const s of [-1,1]){
  const x=2.024*s
  for(let k=0;k<2;k++){
   const pt=group(g,x+s*k*1.232,.06,10.176)
   R(pt,[0,0,0],[0,.072,0],.136,0x57524a,chrome,14)
   R(pt,[0,.066,0],[0,.744,0],.073,iron,0,14,.061)
   R(pt,[0,.744,0],[0,.812,0],.073,zinc,chrome,14)
   for(const y of [.54,.655])R(pt,[0,y,0],[0,y+.055,0],.072,yellow,0,14)
  }
 }
 for(const x of [-18.66,-4.877,7.541,18.81]){
  const p=group(patch,x,.012,.603)
  R(p,[0,-.012,0],[0,.003,0],.324,0x333c42,0,28)
  for(const r of [.118,.276,.303])loop(p,0,.005,0,r,.012,0x777d7b,chrome,32).rotation.x=Math.PI/2
  for(let i=0;i<20;i++){
   const u=i*Math.PI/10
   S(p,Math.cos(u)*.2,.006,Math.sin(u)*.2,.094,.012,.022,0x656d6e).rotation.y=-u
  }
 }
 // Lamps standing only along the outer edges keep the shop and the sky legible.
 for(const x of [-18.03,-8.274,8.994,18.703]){
  const p=group(g,x,.059,9.926)
  R(p,[0,0,0],[0,.595,0],.154,0x435152,chrome,12,.115)
  R(p,[0,.49,0],[0,4.607,0],.087,0x496062,chrome,12,.051)
  R(p,[0,4.509,0],[0,4.866,.494],.055,0x42565a,chrome)
  R(p,[0,4.866,.494],[0,4.866,1.018],.05,0x46575c,chrome)
  S(p,0,4.868,1.102,.359,.129,.767,0x445656,chrome)
  S(p,0,4.79,1.106,.289,.042,.637,0xffefc2,-9)
  for(const y of [.63,.734])R(p,[0,y,0],[0,y+.057,0],.097,0xd19f48)
  if(x===-8.274){
   const panel=group(p,0,3.49,.128,.315)
   S(panel,0,0,0,.829,.95,.086,0xeae7d6)
   S(panel,0,0,.053,.772,.889,.044,0x1c5588)
   label(panel,'횡단보도',0,-.297,.087,.716,.191)
   for(let k=-2;k<=2;k++)S(panel,k*.12,-.122,.089,.075,.088,.012,ivory)
   R(panel,[.034,.309,.087],[.034,.309,.102],.059,ivory,0,12)
   for(const [x1,y1,x2,y2] of [[0,.235,-.053,.096],[-.053,.096,-.19,-.058],[-.053,.096,.111,-.058],[0,.223,.148,.122],[0,.219,-.16,.154]])
    R(panel,[x1,y1,.094],[x2,y2,.094],.024,ivory)
  }
  if(x>0&&x<10){
   const sign=group(p,0,3.83,.14,x<0?.29:-.23)
   sign.scale.setScalar(.79)
   S(sign,0,0,0,2.365,.576,.083,0xede9cd)
   S(sign,0,0,.049,2.315,.535,.042,0x215281)
   label(sign,'도봉로156길',0,.083,.078,2.036,.333)
   label(sign,'Dobong-ro 156-gil',0,-.135,.079,1.904,.177)
   const disc=group(p,0,2.981,.095)
   R(disc,[0,0,0],[0,0,.058],.357,0xc03d33,0,32)
   R(disc,[0,0,.06],[0,0,.077],.274,ivory,0,32)
   label(disc,'30',0,0,.088,.506,.366,'#282e33')
  }
 }
 // Low-voltage service lines at the ends of the alley.
 for(const s of [-1,1]){
  const p=group(g,s*14.888,.061,7.552)
  R(p,[0,0,0],[0,7.25,0],.15,0xb1a698,-3,12,.089)
  for(const y of [5.671,6.742]){
   S(p,0,y,0,1.517,.068,.136,0x4f5251,chrome)
   for(let j=-1;j<=1;j++)R(p,[j*.622,y,0],[j*.622,y+.182,0],.065,0x77a9a2,chrome)
  }
  for(let j=0;j<6;j++)R(p,[0,.23+j*.181,0],[0,.413+j*.181,0],.153,j%2?iron:yellow,0,12)
  S(p,.231,1.613,0,.417,.64,.336,zinc,-3)
  for(let k=-1;k<=1;k++){
   const path=new T.CatmullRomCurve3([new T.Vector3(k*.62,6.883,0),new T.Vector3(k*.63+s*3.018,6.114,-2.773),new T.Vector3(k*.64+s*5.649,6.511,-6.487)])
   shape(p,new T.TubeGeometry(path,16,.013,5,false),0,0,0,0x3f4040)
  }
 }
 for(const s of [-1,1]){
   for(let j=0;j<5;j++)for(let i=0;i<11;i++){
    const x=s*(12.816+i*1.381)
    S(g,x,.005,5.461+j*1.14,1.365,.108,1.128,(i+j)%2?0xcdbda8:0xc1b1a1,-3)
   }
 }

 // Granite verge between the shaded footpath and the two traffic lanes.
 const opposite=group(g,0,0,0)
 for(let j=-23;j<=23;j++){
  const x=j*1.275
  for(let i=0;i<3;i++){
   S(opposite,x,.002,17.828+i*1.024,1.267,.129,1.017,[0xb8ad9b,0xc2b6a4,0xb7a896,0xc2b19e][(j+i+24)%4],-3)
  }
  if(j%4===0&&Math.abs(x)>2.4&&Math.abs(x)<16){
   const screen=group(g,x,.064,17.541)
   for(let sign of [-1,1]){
    const dx=sign*.991
    R(screen,[dx,0,0],[dx,.789,0],.051,0x3c5355)
    R(screen,[dx,.754,0],[dx,.83,0],.054,silver,chrome)
   }
   for(const level of [.174,.64,.736])S(screen,0,level,0,1.988,.04,.043,0x47595b)
   for(let k=-5;k<=5;k++)S(screen,k*.17,.402,0,.023,.464,.022,0x495c5f)
  }
 }
 for(let j=-4;j<=4;j++)S(g,j*.362,.075,17.58,.353,.034,.352,yellow,-3)
 for(const x of [-26.51,25.2]){
  for(let k=0;k<4;k++)for(let i=-1;i<=1;i++){
   const zz=5.7+1.14*k,xx=x+i*1.728
   S(g,xx,.027,zz,1.716,.074,1.133,0xa99f90,-3)
  }
 }
}
