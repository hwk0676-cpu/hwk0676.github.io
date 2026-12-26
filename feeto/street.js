import {hopePlatform} from './platform.js'
import * as T from './vendor/three.module.min.js'

// Angle-dependent storefront reflections. The merchandise remains visible behind each pane.
function shopGlass(){
 return new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.FrontSide,
   uniforms:{cars:{value:Array.from({length:5},()=>new T.Vector3(80,16,1.32))},
    paints:{value:Array.from({length:5},()=>new T.Color())}},
   vertexShader:`
    varying vec3 pos;
    void main(){
      vec4 p=modelMatrix*vec4(position,1.);
      pos=p.xyz;
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
   fragmentShader:`
    uniform vec3 cars[5],paints[5];
    varying vec3 pos;
    void main(){
      vec3 eye=normalize(cameraPosition-pos);
      vec3 ray=reflect(-eye,vec3(0.,0.,1.));
      float side=pow(1.-abs(ray.z),3.);
      float pane=ray.y+.072*ray.x;
      float sky=smoothstep(-.04,.2,pane);
      float buildings=step(pane,.033+.045*sin(floor(ray.x*8.)*53.));
      vec3 reflection=mix(vec3(.29,.53,.56),vec3(.71,.88,.98),sky);
      reflection=mix(reflection,vec3(.35,.5,.51),buildings*.63);
      float lower=(1.-smoothstep(3.,3.2,pos.y))*smoothstep(2.9,7.,length(cameraPosition-pos));
      reflection=mix(reflection,vec3(.11,.155,.164),lower*.68);
      // Mirror the road at the depth of each passing car, including its tinted windows.
      if(pos.y<3.2 && ray.z>.21 && cameraPosition.z>6.){
        for(int i=0;i<5;i++){
          vec2 off=pos.xy+ray.xy*((cars[i].y-pos.z)/ray.z);
          float u=abs(off.x-cars[i].x),h=cars[i].z-.49*smoothstep(.88,1.79,u);
          float edge=1.-smoothstep(1.9,2.11,u);
          float mask=edge*smoothstep(.025,.18,off.y)*(1.-smoothstep(h-.07,h+.02,off.y));
          float tint=smoothstep(.74,.84,off.y)*(1.-smoothstep(h-.164,h-.031,off.y));
          vec3 coat=mix(paints[i],vec3(.118,.18,.209),tint);
          reflection=mix(reflection,coat,.49*mask*lower);
        }
      }
      float seam=ray.x-.42*ray.y;
      float sheen=smoothstep(.25,.28,seam)-smoothstep(.34,.37,seam);
      sheen+=smoothstep(.38,.39,seam)-smoothstep(.396,.405,seam);
      gl_FragColor=vec4(reflection+sheen*.24,.115+side*.38+sky*.092+sheen*.065+smoothstep(2.8,9.,length(cameraPosition-pos))*.16+lower*.433);
    }`
 })
}
export function buildStreet({tree,front:g,box,slat,bead,drum,beam,rim,flower,plant,group,skin,sample,plate,thread,yarn,rand,gl}){
 const dark=0x2a3433,pale=0xfff2cf,gold=0xca9646,red=0xc73454,rose=0xe62d63
 const glass=shopGlass()
 const pane=(p,x,y,z,w,h)=>{
   if(!gl)return
   const m=new T.Mesh(new T.BoxGeometry(w,h,.018),glass)
   m.position.set(x,y,z); p.add(m)
 }
 hopePlatform({g,box,slat,bead,drum,beam,rim,plant,group,skin,plate,thread,pane,gl})
 box(g,0,2.994,5.157,3.117,.169,.288,dark)
 box(g,0,2.899,5.184,2.984,.026,.179,gold,-5)
 box(g,0,2.959,5.285,.243,.071,.135,0x172728)
 // Sliding door hardware belongs to the animated leaf, including the vinyl logo.
 const doors=[-1,1].map(s=>{
   const d=group(g,0,0,0)
   for(let side of [-1,1]){
     box(d,.713*side,1.506,5.206,.071,2.843,.116,dark)
     box(d,0,1.492+side*1.356,5.207,1.47,.137,.134,dark)
   }
   box(d,0,.264,5.201,1.413,.215,.06,dark)
   box(d,0,.371,5.245,1.411,.025,.021,gold,-5)
   for(let y of [.967,1.615])beam(d,[-s*.539,y,5.2],[-s*.539,y,5.39],.033,gold,-5)
   beam(d,[-s*.539,.891,5.386],[-s*.539,1.719,5.386],.039,gold,-5)
   for(let y of [.882,1.721])bead(d,-s*.539,y,5.386,.041,.042,.041,gold,-5)
   plate(d,s===1?'양말상회':'2F  도봉구',0,1.494,5.254,.872,.237,{color:'#fff9e6'});plate(d,s<0?'행':'복',0,2.244,5.266,.459,.355,{color:'#fff7e4'})
   for(let side of [-1,1])slat(d,side*.499,1.477,5.246,.304,.011,.004,pale)
   pane(d,0,1.511,5.202,1.421,2.681)
   return d
 })
 // Sunlit paving, runners and grate.
 box(g,0,-.314,2.6,60,.524,17.38,0xc7a995,-3)
 for(let j=0;j<6;j++)for(let i=-9;i<10;i++){
   const x=(i+j%2*.5)*1.327,z=5.47+j*.942
   box(g,x,.004,z,1.313,.114,.925,[0xe1c5ab,0xdcbc9d,0xe3c6a7,0xead2b6,0xdcbfa4][Math.floor(rand()*5)],-3)
 }
 for(let i=-9;i<=9;i++)box(g,i*1.321,-.039,10.875,1.307,.192,.386,0xdac7b9,-3)
 for(let z of [5.137,5.33])slat(g,0,.08,z,3.107,.026,.043,0x626262,-5)
 box(g,0,.074,6.04,2.878,.037,1.177,dark,-7)
 for(let i=-11;i<=11;i++)slat(g,i*.119,.096,6.042,.018,.005,1.042,0x36504a)
 plate(g,'feeto',0,.103,6.04,1.24,.534,{wordmark:true,color:'#f0dab5'}).rotation.x=-Math.PI/2
 for(let s of [-1,1]){
   plant(g,4.63*s,.073,6.13,.928,true)
   plant(g,5.22*s,.072,6.49,.716)
 }
 yarn(g,-3.395,.479,6.792,.42,rose)
 thread(g,[[-3.16,.277,6.812],[-2.89,.098,6.945],[-1.65,.092,7.32],[-.7,.093,7.52],[.741,.094,7.465],[1.042,.094,7.934],[.354,.094,8.013],[-.21,.105,7.51],[-.41,.093,7.111],[.559,.092,6.878],[1.365,.097,6.619]],.029,rose)
 const board=group(g,-2.839,.064,6.407)
 board.rotation.y=.19
 for(let s of [-1,1])for(let dir of [-1,1])beam(board,[s*.39,0,dir*.39],[s*.39,1.42,0],.038,0x8c5135,-2)
 const face=group(board,0,.84,.191)
 face.rotation.x=-.261
 box(face,0,0,0,.925,1.211,.081,0xab7352,-2)
 box(face,0,0,.046,.829,1.113,.025,dark)
 plate(face,'feeto',0,.315,.067,.633,.276,{wordmark:true,color:'#fff4cf'})
 thread(face,[[-.143,-.153,.092],[-.05,-.053,.092],[.04,.041,.092],[.145,.109,.092]],.022,pale)
 thread(face,[[.013,.11,.092],[.144,.112,.092],[.148,-.027,.092]],.022,pale)
 plate(face,'양말상회  2F',0,-.347,.072,.714,.163,{color:'#fcdfaa'})
 // A parked mint bicycle in front of the windows.
 const bike=group(g,3.636,.073,6.832)
 bike.rotation.y=-.287
 const tire=0x39302b,mint=0x78bfa6,leather=0x9b542d
 for(let s of [-1,1]){
   const x=.722*s
   rim(bike,x,.474,0,.437,.036,tire,0,52).rotation.x=0
   rim(bike,x,.474,0,.403,.018,pale,-5,48).rotation.x=0
   for(let j=0;j<16;j++){
     let a=j*Math.PI/8
     beam(bike,[x,.474,0],[x+Math.sin(a)*.4,.474+Math.cos(a)*.4,0],.004,0xc4b58d,-5,5)
   }
   beam(bike,[x,.474,-.066],[x,.474,.073],.054,gold,-5)
 }
 const A=[-.724,.474,0],B=[.724,.474,0],C=[-.51,1.126,0],D=[.14,.403,0],E=[.28,1.108,0]
 for(let [p,q] of [[A,C],[B,D],[D,E],[E,B],[[-.561,.976,0],D],[C,[.203,.787,0]]])beam(bike,p,q,.031,mint)
 beam(bike,C,[-.49,1.303,0],.021,gold,-5)
 beam(bike,[-.563,1.307,-.194],[-.45,1.31,.213],.03,tire)
 bead(bike,.263,1.157,0,.194,.055,.082,leather)
 rim(bike,.146,.412,.065,.134,.023,dark).rotation.x=0
 beam(bike,[.146,.412,.069],[.267,.31,.114],.016,gold,-5)
 beam(bike,[.267,.318,.114],[.267,.318,.28],.032,tire)
 box(bike,-.804,1.106,0,.395,.263,.418,0xc38e53,-2)
 for(let i=0;i<4;i++)box(bike,-.807,.998+i*.072,0,.399,.015,.429,0xf1bd7c,-2)
 for(let i=0;i<6;i++)flower(bike,-.937+rand()*.245,1.233+rand()*.16,.011+rand()*.162,.068,i%2?pale:rose)
 // Street trees have branching trunks, clusters of leaves and a stone surround.
 for(let s of [-1,1]){
   tree(g,s)
 }
 return doors
}
