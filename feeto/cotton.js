import * as T from './vendor/three.module.min.js'
import {section} from './sock.js'
import {jersey,daisies} from './fibre.js'
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),bell=x=>Math.exp(-x*x)
const tau=2*Math.PI,forms=new Map(),fabrics=new Map()
const measure=t=>{const [x0,h0,x1,h1,w]=section(t);return {x0,h0,x1,h1,w,h:(h0+h1)/2,t}}
function sampleHeight(h){
 let lo=6,hi=11
 for(let j=0;j<11;j++){
  const t=(lo+hi)/2
  if(measure(t).h<h)lo=t;else hi=t
 }
 return measure((lo+hi)/2)
}
// Five sets of measurement rings control the heel, bottom profile, instep and
// changing width across the metatarsals. A positive X points towards the toes.
function surface(a,m,inner,raise=0,height=34){
 const {x0,h0,x1,h1,h,w,t}=m
 const c=Math.cos(a),s=Math.sin(a),heel=bell((h-18.46)/3.41),foot=smooth((h-18.74)/6.17),toe=smooth((t-22.4)/5)
 const pressure=bell((h-12.48)/3.12)*(.42+.13*c)*clamp((height-19)/15)
 const hollow=((h-18.68)/3.64)**2+(1+c)*.852
 const rib=(1-smooth((h-10)/3.4))+.65*smooth((h-10.4)/3.5)*(1-smooth((t-23.5)/1.29))*smooth((hollow-.84)/.51)
 const step=24*a+.35*Math.sin(.72*h)+.16*Math.sin(2*a+.56*h)
 const groove=Math.cos(step)*.81-.196*Math.cos(step*2)
 const y0=h+.72*s-.49*c+.33*Math.sin(2*a)
 const fold=pressure*(.54*bell((y0-10.8)/.74)-.26*bell((y0-11.68)/.37)+.6*bell((y0-12.61)/.6)-.16*bell((y0-13.4)/.36)+.29*bell((y0-14.3)/.71))
 const stretch=bell((h-15)/2.45)*Math.max(0,c)**2*(.26*Math.sin(h*3.86-s*2.85))
 const curl=.144*bell((h-.32)/.35)-.112*bell((h-1.938)/.153)
 const toeLine=t-24.74+.34*s*s+.14*s
 const seam=.09*bell(toeLine/.117)-.066*bell((toeLine+.21)/.111)
 const cuff=1-smooth((h-1.72)/.43)
 const soft=.024*Math.sin(5*a+h*.64)+.03*Math.sin(7*a-h*.23)+.032*Math.cos(3*a+h*1.31)
 let swell=1+(rib*(.144*groove+.019*Math.cos(3*step))+fold+curl+seam+soft+stretch+raise)/4.26
 swell+=.045*pressure+.04*foot
 let depth=h
 if(inner!==undefined){
   const turn=Math.PI*clamp((inner-.59)/.41)
   swell=swell*(.93-.071*Math.cos(turn)-.36*(1-inner)**1.7)
   depth=8.64*Math.max(0,1-inner/.59)**1.25-.32*Math.sin(turn)
 }
 const f=c*(1+.136*foot*s*s)*swell
 let x=(x0+x1+(x1-x0)*f)/2
 let y=depth+(h1-h0)*f/2
 x-=.439*heel*Math.max(0,-c)
 x+=foot*((h-21)*.146+.38*toe*s)
 x+=.55*bell((h-25)/2.22)*Math.max(0,-c)
 x+=.27*foot*(1-toe)*c
 y+=.193*toe+.139*toe*bell((t-28)/3.23)
 y+=.171*Math.sin(2*a+.17)*(1-smooth(h/9))+.13*s*(1-toe)
 let z=w*s*swell*(.978+.069*toe)+.35*foot-.52*toe
 const fade=smooth((t-30)/3)
 x=x*(1-fade)+17.69*fade;y=y*(1-fade)+33.41*fade;z*=1-fade
 // Change the number of courses above the ankle, retaining a constant foot.
 const leg=clamp((h-1.95)/14.5),long=clamp((height-32)/12)
 const curve=foot*.308+smooth((t-24)/8)*.018
 const bias=inner!==undefined?1:1-leg
 const fullness=1-.104*bias+.106*long*bell((h-6.97)/3.9)-(.048+.049*clamp((height-21)/11))*bell((h-12.9)/3.5)+.042*toe
 x*=fullness
 x-=Math.max(0,x-1)*curve
 x-=1.18*long*bell((h-6.7)/5.78)
 x-=.18*bias
 x+=clamp((27-height)/6)*.56*bias
 z*=fullness*(1+.04*foot)
 const course=inner!==undefined?0:leg
 y+=course*(height-30.56)-4.46*clamp((h-16.45)/17.36)
 y-=.174*smooth((t-27)/6)
 y-=.186*c*(1-leg)
 if(inner!==undefined)y*=clamp((height-15)/12)
 y+=.34*heel*clamp(-c)*(1-fade)
 y-=.146*toe*clamp(-c)*(1-fade)
 const occlusion=(inner===undefined?1:.109+.891*smooth((inner-.222)/.788))*(.989+.149*groove*rib-.104*pressure+Math.min(0,fold)*.52)
 return {x,y:-y,z,occlusion,hollow,toeLine,cuff}
}
function body(N,R,height){
 const key=N+'/'+R+'/'+height
 if(forms.has(key))return forms.get(key)
 const points=[],uv=[],attr=[],idx=[],rows=[]
 for(let k=0;k<=15;k++)rows.push({t:0,lin:k/15})
 for(let k=1;k<=33*R;k++)rows.push({t:k/R})
 let arc=0,prev
 for(let j=0;j<rows.length;j++){
  const {t,lin}=rows[j],m=measure(t),mid=(m.x1+m.x0)*.5
  if(prev)arc+=Math.hypot(mid-prev.mid,m.h-prev.h)
  prev={mid,h:m.h}
  for(let i=0;i<=N;i++){
   let a=i/N*tau
   const p=surface(a,m,lin,0,height)
   points.push(p.x,p.y,p.z)
   attr.push((lin===undefined?m.h:-p.y),p.hollow,p.toeLine,p.occlusion)
   uv.push(i/N*48/8,(lin===undefined?arc+clamp((m.h-1.95)/14.5)*(height-30.56)-clamp((m.h-16.45)/17.36)*5.8:-p.y)*2.44/8)
   if(j>0&&i<N){
    const k=(j-1)*(N+1)+i,v=k+N+1
    idx.push(k,k+1,v+1,k,v+1,v)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('knit',new T.Float32BufferAttribute(attr,4))
 g.setIndex(idx);g.computeVertexNormals()
 const normal=g.attributes.normal
 for(let j=0;j<rows.length;j++){
  let i=j*(N+1)
  const v=new T.Vector3().fromBufferAttribute(normal,i).add(new T.Vector3().fromBufferAttribute(normal,i+N)).normalize()
  for(let k of [i,i+N])normal.setXYZ(k,...v.toArray())
 }
 forms.set(key,g);return g
}
function clothColor(base,accent,design,third){
 const mat=new T.MeshPhysicalMaterial({...jersey(),color:base,normalScale:new T.Vector2(.87,.87),roughness:.98,sheen:.36,sheenColor:0xffead9,sheenRoughness:.7,specularIntensity:.17})
 mat.userData.accent=accent;mat.userData.design=design
 mat.onBeforeCompile=shader=>{
  shader.uniforms.styleID={value:design}
  shader.uniforms.secondColor={value:new T.Color(third)}
  shader.uniforms.trimColor={value:new T.Color(accent)}
  shader.vertexShader='attribute vec4 knit; varying vec4 vKnit;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vKnit=knit;')
  shader.fragmentShader='uniform float styleID;uniform vec3 secondColor;uniform vec3 trimColor; varying vec4 vKnit;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float h=vKnit.x;
    float st=cos(6.2832*8.*vMapUv.x);
    float stripes=min(abs(h-3.11),abs(h-4.96))-.493+st*.024;
    float heel=(vKnit.y-1.)*1.65+.014*st;
    float line=vKnit.z-.018*st;
    float d=min(min(stripes,heel),-line);
    float yarn=max(.032,.57*fwidth(d));
    float contrast=1.-smoothstep(-yarn,yarn,d);
    vec3 fiber=texture2D(map,vMapUv).rgb;
    vec3 cloth=diffuseColor.rgb;
    float angle=vMapUv.x/6.;
    if(styleID<.5){
       cloth=mix(cloth,trimColor*fiber,contrast);
    }else if(styleID<1.5){
       // Wrap diamonds in woven columns and cross each one with a fine bias thread.
       vec2 grid=vec2(angle*6.,(h-2.16)*.263);
       vec2 cells=abs(fract(grid)-.5);
       float body=(1.-smoothstep(12.8,13.,h))*smoothstep(2.1,2.29,h);
       float ax=cells.x+cells.y;
       float bx=abs(cells.x-cells.y);
       vec3 motif=mix(secondColor*fiber,trimColor*fiber,smoothstep(.46,.507,ax));
       float wire=1.-smoothstep(.017,.046,min(bx,abs(ax-1.)));
       float tint=step(.5,fract(.5*floor(grid.x)+.5*floor(grid.y)+.25));
       motif=mix(motif,cloth,.45*tint);
       cloth=mix(cloth,mix(motif,vec3(.98,.77,.52)*fiber,wire),body);
       cloth=mix(cloth,trimColor*fiber,1.-smoothstep(-yarn,yarn,min(heel,-line)));
    }else if(styleID<2.5){
       float stripe=min(abs(h-3.31)-.35,abs(h-4.88)-.35);
       cloth=mix(cloth,trimColor*fiber,1.-smoothstep(-.053,.053,stripe));
       cloth=mix(cloth,secondColor*fiber,1.-smoothstep(.076,.129,abs(h-6.04)));
    }else if(styleID<3.5){
       vec2 grid=vec2(angle*10.,vMapUv.y*1.32);
       grid.x+=.5*floor(grid.y);
       float dotfield=(1.-smoothstep(.134,.192,length(fract(grid)-.5)))*smoothstep(1.87,2.,h)*(1.-smoothstep(23.,24.,h));
       cloth=mix(cloth,secondColor*fiber,dotfield);
       cloth=mix(cloth,trimColor*fiber,1.-smoothstep(-yarn,yarn,min(min(heel,-line),h-1.76)));
    }else if(styleID<4.5){
       float width=.48+.17*cos(h*.83);
       float band=abs(fract((h-1.62)*.385)-.5);
       cloth=mix(cloth,trimColor*fiber,(1.-smoothstep(.11,.14,band))*smoothstep(1.7,2.,h)*(1.-smoothstep(13.,13.1,h)));
       cloth=mix(cloth,secondColor*fiber,1.-smoothstep(-yarn,yarn,min(heel,-line)));
    }else if(styleID<5.5){
       cloth=mix(cloth,trimColor*fiber,(1.-smoothstep(1.62,1.698,h))*.78);
    }
    diffuseColor.rgb=cloth*vKnit.w*1.083;
    float hem=exp(-pow(abs(line+.09)/.135,2.));
    diffuseColor.rgb*=1.+hem*(-.273+.225*cos(vMapUv.x*603.18));
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    diffuseColor.rgb*=1.+(grain-.5)*.127;
  `)
 }
 return mat
}
// Flyaway fibres break the machined outline at the rim and at the bends.
function nap(geo,col,accent,design){
 const n=geo.attributes.normal,p=geo.attributes.position,knit=geo.attributes.knit
 const pos=[],rgb=[],base=new T.Color(col),trim=new T.Color(accent)
 let seed=719
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 for(let j=0;j<18500;j++){
  const i=Math.floor(rand()*p.count),h=knit.getX(i)
  const block=knit.getY(i)<1||knit.getZ(i)>0
   const dyed=design===0?(block||Math.abs(h-3.1)<.48||Math.abs(h-4.95)<.48):design===1?block:design===3?(block||h<1.78):design===2?(Math.abs(h-3.3)<.352||Math.abs(h-4.88)<.35):false
   const c=dyed?trim:base
  const length=.035+.113*rand()**2
  let v=new T.Vector3().fromBufferAttribute(p,i),normal=new T.Vector3().fromBufferAttribute(n,i)
  pos.push(v.x,v.y,v.z)
  v.addScaledVector(normal,length)
  pos.push(v.x+.13*(rand()-.5),v.y+.14*(rand()-.5),v.z+.13*(rand()-.5))
  rgb.push(c.r,c.g,c.b,c.r,c.g,c.b)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 return new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,opacity:.264,transparent:true,depthWrite:false}))
}
export function crew(base,accent,large=false,height=34,design=0,third=0xfff5e4){
 const id=[base,accent,large,height,design,third].join('/')
 if(!fabrics.has(id)){
  const sample=large==="sample"
  const g=sample?body(64,2,height):body(large?240:120,large?8:4,height)
  const sock=new T.Mesh(g,clothColor(base,accent,design,third))
  sock.userData.cotton=true;sock.castShadow=sock.receiveShadow=true;sock.name='FEETO / '+['Floral','Argyle','Athletic','Dots','Stripe','Contrast welt','Plain'][design]
  if(!sample&&design===0){
  const patch=daisies((a,_,h)=>{
   const p=surface(a,sampleHeight(h),undefined,.079,height)
   return new T.Vector3(p.x,p.y,p.z)
  },accent,large)
  sock.add(patch)
  }
  if(large===true)sock.add(nap(g,base,accent,design))
  fabrics.set(id,sock)
 }
 return fabrics.get(id).clone()
}
