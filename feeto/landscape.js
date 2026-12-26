import * as T from './vendor/three.module.min.js'

// Deterministic meshes. The light baker and the WebGL scene must see the same vertices.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),tau=Math.PI*2,golden=2.39996322973
const {sin,cos,sqrt,abs,floor,pow,max,min}=Math,up=V(0,1,0)
const radial=(a,r,y)=>V(sin(a)*r,y,cos(a)*r)
const random=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const color=h=>new T.Color(h),sat=x=>max(0,min(1,x)),smooth=x=>sat(x)**2*(3-2*sat(x))
const tint=(c,f)=>c.clone().multiplyScalar(f)
const mix=(a,b,k)=>a.clone().lerp(b,sat(k))

// One indexed buffer per material, including the small twigs and edge shoots.
class Batch{
 constructor(){this.p=[];this.c=[];this.n=[];this.idx=[]}
 add(p,c,n=up,l=1){
  this.p.push(p.x,p.y,p.z)
  this.c.push(c.r*l,c.g*l,c.b*l)
  this.n.push(n.x,n.y,n.z)
  return this.p.length/3-1
 }
 quad(a,b,c,d){this.idx.push(a,b,c,a,c,d)}
 end(parent,name,style='leaf'){
  const geo=new T.BufferGeometry()
  for(const [k,v] of [['position',this.p],['normal',this.n],['color',this.c]])geo.setAttribute(k,new T.Float32BufferAttribute(v,3))
  geo.setIndex(this.idx)
  if(style==='stone')geo.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({roughness:.94,vertexColors:true,side:style==='leaf'?T.DoubleSide:T.FrontSide})
  if(style==='leaf')mat.onBeforeCompile=s=>{
   // Bent leaf normals describe the illuminated envelope on both sides of a shoot.
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal *= faceDirection;')
  }
  if(style==='stone')granite(mat)
  if(name==='Park canopy and understory'||name==='Tree line')dapple(mat)
  const mesh=new T.Mesh(geo,mat)
  mesh.name=name;mesh.userData.nature=style;parent.add(mesh)
  this.p=this.n=this.c=this.idx=null
  return mesh
 }
}

// Sweep a tapering stem in a parallel-transport frame. Longitudinal grooves follow
// each fork and root without twisting at changes in the direction of growth.
function branch(b,controls,radii,segments,sides,base,phase){
 const path=new T.CatmullRomCurve3(controls)
 let axis=V(1,0,.24).normalize()
 for(let j=0;j<=segments;j++){
  const t=j/segments,u=t*(radii.length-1),l=min(radii.length-2,floor(u)),q=u-l
  const r=radii[l]*(1-q)+radii[l+1]*q,center=path.getPoint(t),dir=path.getTangent(t)
  axis.addScaledVector(dir,-axis.dot(dir)).normalize()
  const cross=dir.clone().cross(axis)
  for(let i=0;i<sides;i++){
   const a=tau*i/sides+.12*sin(t*4+phase),flute=sin(7*a+phase+.6*t)+.57*sin(4*a+phase)+.3*sin(13*a-phase)
   const unit=axis.clone().multiplyScalar(cos(a)).addScaledVector(cross,sin(a))
   const p=center.clone().addScaledVector(unit,r*(1+.052*flute))
   const normal=unit.addScaledVector(dir,min(.32,(radii[l]-radii[l+1])/.47)).normalize()
   const k=b.add(p,base,normal,(.91+.104*flute+.054*cos(17*a))*min(1,.68+t*1.95))
   if(j){const next=i+1===sides?k-sides+1:k+1;b.quad(k-sides,next-sides,next,k)}
  }
 }
}

// Cupped leaves taper gently to rounded ends. The midrib, edges and tip catch
// different amounts of skylight, even on leaves smaller than a screen pixel.
function leaflet(b,root,dir,w,out,base,size){
 const side=w.clone().normalize(),n=out.clone().lerp(up,.21).normalize()
 const along=dir.clone().normalize().multiplyScalar(size)
 const a=b.add(root,base,n,.54)
 const mid=root.clone().addScaledVector(along,.51)
 const near=mid.clone().addScaledVector(side,-size*.247)
 const far=mid.clone().addScaledVector(side,size*.247)
 b.add(near,base,n.clone().addScaledVector(side,-.49).normalize(),.86)
 b.add(mid.clone().addScaledVector(n,size*.113),base,n,1.12)
 b.add(far,base,n.clone().addScaledVector(side,.49).normalize(),.91)
 const tip=root.clone().addScaledVector(along,.851).addScaledVector(up,-.048*size)
 b.add(tip.clone().addScaledVector(side,-size*.181),base,n,1.07)
 b.add(tip.clone().addScaledVector(side,size*.181),base,n,1.15)
 b.add(tip.clone().addScaledVector(along,.152),base,n,1.24)
 b.idx.push(a,a+1,a+2,a,a+2,a+3,a+1,a+4,a+2,a+2,a+4,a+5,a+2,a+5,a+3,a+4,a+6,a+5)
}
function whorl(b,center,rx,ry,rz,c,rng,fine=0){
 const m=fine?11:6,n=fine?7:4,phase=rng()*tau
 function radius(x,y,z){
  return .94+.109*sin(x*5+phase)*cos(y*5-z*2)+.078*sin(z*6+y*4+phase)*cos(x*7)+.039*cos(12*x+9*y-8*z)
 }
 for(let j=0;j<=n;j++){
  const v=Math.PI*j/n,y=cos(v),r=sin(v)
  for(let i=0;i<m;i++){
   const a=tau*i/m+.4*v,x=sin(a)*r,z=cos(a)*r,d=radius(x,y,z)*(fine?.912:1)
   const p=V(x*rx,y*ry,z*rz).multiplyScalar(d).add(center)
   const normal=V(x,y+.19,z).normalize()
   const k=b.add(p,c,normal,(fine?.48:.81)*(.83+.31*y)*(.88+.26*rng()))
   if(j){const h=i+1===m?k-m+1:k+1;b.quad(k-m,k,h,h-m)}
  }
 }
 if(!fine)return
 for(let i=0;i<fine;i++){
  const y=(i+.5)/fine*2-1,a=i*golden+phase+.26*rng(),r=sqrt(1-y*y)
  const unit=radial(a,r,y),d=radius(unit.x,y,unit.z)
  const root=V(unit.x*rx,y*ry,unit.z*rz).multiplyScalar(d*.924).add(center)
  const side=radial(a+Math.PI/2,1,0),across=unit.clone().cross(side)
  const tone=tint(c,(.84+.23*y)*(.8+.42*rng()))
  const size=(.312+.194*rng())*rx
  for(let j=0;j<4;j++){
   const angle=phase+i*2.4+j*1.571
   const edge=side.clone().multiplyScalar(cos(angle)).addScaledVector(across,sin(angle))
   const dir=unit.clone().addScaledVector(edge,.67+.638*rng()).addScaledVector(up,.18)
   const w=unit.clone().cross(edge)
   leaflet(b,root,dir,w,unit,tone,size*(.78+.43*rng()))
  }
 }
}
const bark=color(0xa57747),tops=[0x89bc49,0x9ac447,0x73ad46,0x639c42,0x93b740,0x779c35].map(color)
export function streetTree(p,side){
 const rand=random(997+side*331),wood=new Batch(),leaves=new Batch()
 p.name='Zelkova '+(side>0?'east':'west')
 const stem=t=>V(.067*sin(t*3.46)*side,t,.04*sin(t*3.1))
 branch(wood,[.133,.27,.51,1.3,1.92,2.45,3.29,4.39].map(stem),[.289,.25,.193,.142,.145,.117,.075,.021],34,32,bark,3)
 for(let j=0;j<8;j++){
  const a=j*golden+.18*rand(),r=.48+.235*rand()
  branch(wood,[stem(.56),radial(a,.183,.31),radial(a+.127,r*.72,.226),radial(a+.223,r,.169)],[.115,.099,.059,.014],10,12,bark,j)
 }
 // Stagger the spreading lower boughs, the open second tier and the small crown.
 const tiers=[[0,1.225,2.48,.726],[1.57,1.288,2.64,.786],[3.07,1.17,2.69,.81],[4.81,1.317,2.53,.75],
 [.84,.89,3.55,.79],[2.4,1.02,3.69,.85],[3.93,1.06,3.52,.751],[5.57,1.08,3.69,.755],
 [.06,.62,4.31,.75],[2.26,.65,4.296,.772],[4.32,.639,4.39,.69],[2.9,.084,4.81,.668]]
 for(const [i,[theta,r,y,s]] of tiers.entries()){
  const a=theta+(side<0?.26:.68)+.17*rand(),h=y+rand()*.16-.08
  const node=radial(a,r,h),t=stem(h-(i<4?1.25:1.14)),elbow=radial(a-.19,r*.54,h-.677)
  const fork=radial(a+.06,r*.824,h-.412)
  const k=i<4?1:.72
  branch(wood,[t,elbow,fork,node],[.108*k,.078*k,.051*k,.018],14,12,bark,a)
  for(let j=0;j<6;j++){
   const angle=a+j*golden,offset=j===5?0:s*(.489+.118*rand())
   const at=radial(angle,offset,j===5?s*.253:s*(.112*rand()-.174+.069*j)).add(node)
   const tip=at.clone().addScaledVector(up,-.08)
   if(j!==5)branch(wood,[j%2?fork:elbow,node.clone().lerp(tip,.63).addScaledVector(up,-.22),tip],[.045*k,.025*k,.007],6,7,bark,j)
   const d=s*(j===5?.646:.436+.093*rand())
   const tone=mix(tops[floor(rand()*tops.length)],tops[1],(h-3)*.168)
   whorl(leaves,at,d*1.09,d*(j===5?.89:.85),d,tone,rand,73)
  }
 }
 // A loose planting of sedge, woodland sorrel and small bronze stones.
 for(let j=0;j<146;j++){
  const a=j*golden,root=radial(a,.31+.397*sqrt(rand()),.18)
  if(j%5===0){
   const r=.046+rand()*.039
   whorl(leaves,root,r,.041,r*.83,color(j%2?0xc9ad7d:0x907052),rand)
  }else for(let i=0;i<5;i++){
   const u=a+golden*i
   leaflet(leaves,root,radial(u,.85,.41+rand()),radial(u+1.57,1,0),radial(u,.568,.86),tops[(j+i)%6],.084+.149*rand())
  }
 }
 wood.end(p,'Forks and roots','wood');leaves.end(p,'Leaf rosettes')
}

// Smaller deciduous trees and flower beds share two buffers across the district.
export function parks(g){
 const wood=new Batch(),foliage=new Batch(),rand=random(99411)
 const tints=[0x649958,0x83ad40,0x508962,0x527c43,0x85ac61,0x9fb944,0x659249,0x579567,0x73964c].map(color)
 function tuft(at,r,c,amount){
  for(let i=0;i<amount;i++){
   const a=golden*i+at.z,y=i/amount*1.48-.51,vec=radial(a,sqrt(1-y*y),y)
   const base=at.clone().addScaledVector(vec,r*.78),side=radial(a+1.57,.167*r,0)
   const n=vec.clone().lerp(up,.26).normalize()
   const k=foliage.add(base.clone().sub(side),c,n,.62)
   foliage.add(base.clone().addScaledVector(vec,r*.39).addScaledVector(up,r*.33),c,n,1.42)
   foliage.add(base.clone().add(side),c,n,.67)
   foliage.idx.push(k,k+1,k+2)
  }
 }
 function plant(x,z,h,seed){
  const center=V(x,-.196,z),angle=seed*tau,c=tints[floor(seed*tints.length)],slim=.78+.24*rand()
  const fork=center.clone().add(radial(angle,h*.044,h*.48))
  const crown=center.clone().add(radial(angle+.6,h*.057,h*.857))
  branch(wood,[center,fork,crown],[h*.037,h*.025,.019],4,6,bark,angle)
  for(let j=0;j<9;j++){
   const a=j*golden+angle,y=j/9
   const offset=radial(a,slim*h*(.223-.159*y),h*(.563+.331*y))
   const at=center.clone().add(offset),r=(.168+.061*rand())*h
   if(j<5)branch(wood,[center.clone().lerp(fork,.71),at.clone().lerp(fork,.42),at],[h*.022,h*.014,.01],3,5,bark,a)
   whorl(foliage,at,r*slim,r*.96,r*slim,mix(c,tops[j%6],.21+y*.31),rand)
   for(let k=0;k<4;k++){
    const s=a+1.57*k,top=(.09+rand()*.86)*r
    const tip=at.clone().add(radial(s,.73*r,top*.75))
    whorl(foliage,tip,r*.49,r*.58,r*.51,tint(c,.88+rand()*.53),rand)
    if(k%2===0)tuft(tip,r*.53,tint(c,1.05),13)
   }
  }
 }
 function bed(x,z,scale){
  for(let k=0;k<8;k++){
   const r=scale*(.192+.203*rand()),pos=V(x+scale*(k-3.5)*.195,r*.69-.178,z+scale*sin(2*k)*.16)
   whorl(foliage,pos,r*1.25,r,r,tints[floor(rand()*9)],rand)
   tuft(pos,r,tops[k%6],14)
   for(let j=0;j<7;j++){
    const a=j*golden,bud=pos.clone().add(radial(a,r*.69,r*(.25+rand()*.43)))
    leaflet(foliage,bud,radial(a,.56,1),radial(a+1.57,1,0),radial(a,.68,.81),tops[j%6],r*.847)
    if(j%4===0&&rand()>.55){
     bud.y+=r*.65
     whorl(foliage,bud,.064,.048,.061,color(k%3?0xffce75:0xff8863),rand)
    }
   }
  }
 }
 function finish(){
  for(const z of [21.71,26.77,31.52,36.67])for(const side of [-1,1]){
   for(const x of [2.4,5,7.53,10.3,14.68]){
    bed(x*side,z+.22*rand(),1.14+rand()*.32)
    for(let blade=0;blade<21;blade++){
     const origin=V((x-1.23+2.46*rand())*side,-.166,z+(rand()<.5?-1:1)*(.47+.45*rand()))
     tuft(origin,.11+.129*rand(),tops[blade%6],8)
    }
   }
  }
  for(const side of [-1,1]){
   for(const x of [13.6,16.07,19.44,21.72,24.26,26.85,29.1])bed(side*x,16.67,1.26)
  }
  wood.end(g,'Grove trunks','wood');foliage.end(g,'Park canopy and understory')
 }
 return {plant,finish}
}

// Small distant leaf clusters catch dappled light below the scale of the mesh.
function dapple(mat){
 const standard=mat.onBeforeCompile
 mat.onBeforeCompile=s=>{
  standard(s)
  s.vertexShader='varying vec3 spray;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nspray=position;')
  s.fragmentShader='varying vec3 spray;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 pt=spray*36.;
   float leaflets=sin(pt.x+cos(pt.z))*cos(pt.y+sin(pt.x))*sin(pt.z*.8+pt.y);
   float tufts=sin(.51*pt.x+.33*pt.y)*cos(.42*pt.y+sin(pt.z*.63))*cos(.48*pt.z);
   float attenuation=clamp(2.15-length(fwidth(pt))*.29,.42,1.);
   diffuseColor.rgb*=1.+(.44*leaflets+.32*tufts)*attenuation;`)
 }
}

// A single watertight-looking terrain, with crags shaped by adjacent drainages.
// Coordinates are in the model's local metres. Rock streaks follow the fall line.
const lattice=new Float32Array(256*256)
const seedRock=random(691)
for(let i=0;i<lattice.length;i++)lattice[i]=2*seedRock()-1
function noise(x,y){
 const a=floor(x),b=floor(y),u=smooth(x-a),v=smooth(y-b)
 const j=(b&255)<<8,k=((b+1)&255)<<8,m=a&255,n=(a+1)&255
 return (lattice[j+m]*(1-u)+lattice[j+n]*u)*(1-v)+(lattice[k+m]*(1-u)+lattice[k+n]*u)*v
}
function granite(mat){
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 crag;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n crag=position;')
  s.fragmentShader=`varying vec3 crag;
    float latticeHash(vec2 p){
      vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
      a+=dot(a,a.yzx+33.33);
      return fract((a.x+a.y)*a.z);
    }
    float lichen(vec2 p){
      vec2 i=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(latticeHash(i),latticeHash(i+vec2(1,0)),f.x),
                 mix(latticeHash(i+vec2(0,1)),latticeHash(i+vec2(1,1)),f.x),f.y);
    }
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 rock=vec2(crag.x+.32*crag.z+.22*crag.y,crag.y-.37*crag.z);
    rock.x+=.226*lichen(rock*vec2(.8,.38))+.058*lichen(rock*vec2(2.7,1.73));
    float joints=abs(.5-lichen(rock*vec2(4.9,.32)));
    float seams=abs(.5-lichen(rock*vec2(2.28,.74)));
    float vein=lichen(rock*vec2(11.3,1.4));
    float grains=lichen(rock*vec2(18.,5.7));
    float striae=lichen(rock*vec2(8.,1.9))*.46+grains*.35+lichen(rock*52.)*.19;
    float cracks=smoothstep(.006,.052,joints);
    float graniteMask=smoothstep(.74,1.,diffuseColor.r/max(.001,diffuseColor.g));
    float fine=clamp(1.-length(fwidth(rock))*1.8,0.,1.);
    float relief=mix(.75+.50*lichen(crag.xz*6.8+crag.y),
      (.22+.9*striae+.45*vein+.25*joints+.24*seams)*(.77+.23*cracks),graniteMask);
    diffuseColor.rgb*=mix(1.,relief,.54+.46*fine);
    vec3 slopeN=normalize(cross(dFdx(crag),dFdy(crag)));
    float sun=smoothstep(-.25,.84,dot(slopeN,normalize(vec3(-.81,.56,.28)))+.48*(relief-1.));
    vec3 bounce=mix(vec3(.52,.63,.765),vec3(1.21,1.14,1.025),sun);
    diffuseColor.rgb*=mix(vec3(1.),bounce,.44+.56*graniteMask);`)
 }
}
const spurs=[
 // crest x, distance from road, altitude, widths, lean
 [-33.5,8.7,7.5,6.2,4.6,.21],[-28.8,7.4,9,6.5,5.3,-.14],[-23.6,9.7,7.4,5.5,4.5,.09],
 [-18.6,7.2,10.2,6.8,5.5,.24],[-14.4,9.2,14.9,6.5,5.3,.29],[-12.7,9.1,14.83,5.2,4.7,.34],
 [-10.6,7.9,12.13,5.4,4.32,.38],[-6.51,7.6,8.69,6.9,4.93,.4],[-.53,8.1,10.2,6.6,5.8,.17],
 [4.63,8.23,14.77,7.16,6.335,-.24],[6.12,8.49,14.92,5.65,5.247,-.29],[8.11,8.86,13.17,5.9,5.27,-.28],
 [11.9,9.24,10.65,7.41,5.22,-.21],[15.8,7.81,8.45,6.97,5.41,.45],[22.4,8.3,9.8,7.47,5.33,.16],
 [26.16,9.37,12.87,5.26,4.55,.36],[28.72,8.66,11.89,5.6,5.12,.41],[32.6,7.57,7.8,5.71,5.21,-.14],[36.2,8,5.7,5.28,4.79,-.34]
]
function terrain(x,z){
 const edge=smooth((39.9-abs(x))/4.6)*smooth(z/2.58)*smooth((14.96-z)/3.43)
 const dx=x+.62*noise(x*.32,z*.26)+.245*noise(x*.91,z*.82)
 const dz=z+.57*noise(x*.347+8,z*.44)+.176*noise(x*.75,z)
 let h=0
 for(const [cx,cz,alt,w,d,lean] of spurs){
   const y=dz-cz,xx=dx-cx+y*lean
   const r=sqrt((xx/w)**2+(y/d)**2)
   // Sharp shoulders above a long, gentler scree apron.
   const candidate=alt*(.74/(1+2.33*r*r)+.26*max(0,1-.78*r))
   const blend=max(0,1-abs(h-candidate)/1.12)
   h=max(candidate,h)+.28*blend*blend
 }
 const u=dx+.22*dz,v=dz*.49
 const gully=.84*abs(noise(.81*u,v))+.42*abs(noise(1.62*u,1.73*v))+.22*abs(noise(3.5*u,2.96*v))
 const debris=.49*noise(x*.67,z*.66)+.24*noise(x*1.31,z*1.16)+.137*noise(x*3.61,z*2.97)+.093*noise(x*6.31,z*6)
 return -.23+edge*max(0,h-.83+(gully-.53)*min(1.56,h*.19)+debris+.86*noise(x*.21+33,z*.29))
}
const graniteGrey=color(0x9f9b90),sunstone=color(0xe7d9bf),shadow=color(0x586474)
const moss=color(0x789053),pine=color(0x305944),sage=color(0x597746)
function fir(b,x,y,z,h,r,c,rand){
 const root=V(x,y-h*.19,z),phase=rand()*tau
 for(let i=0;i<3;i++){
  const tip=root.clone().add(V(0,h*(.59+i*.295),0)),k=b.add(tip,c,up,1.32)
  for(let j=0;j<7;j++){
   const a=phase+j*tau/7+i*1.61
   const p=radial(a,r*(1.14-.234*i)*(.71+.47*rand()),h*(i*.31+.127*rand())).add(root)
   b.add(p,c,radial(a,.87,.49),.56+rand()*.29)
   b.idx.push(k,k+1+j,k+1+(j+1)%7)
  }
 }
}
export function mountains(g){
 const ridge=new T.Group();ridge.name='Dobong ridge';g.add(ridge)
 const rock=new Batch(),forest=new Batch(),rand=random(8737)
 const w=572,d=113,dx=79.8/w,dz=14.96/d
 function loc(i,j){return j*(w+1)+i}
 const rows=new Float32Array((w+1)*(d+1))
 for(let j=0;j<=d;j++)for(let i=0;i<=w;i++)rows[loc(i,j)]=terrain(dx*i-39.9,dz*j)
 for(let j=0;j<=d;j++)for(let i=0;i<=w;i++){
  const x=dx*i-39.9,t=j*dz,z=-29.63-t,k=loc(i,j),h=rows[k]
  const e=rows[loc(min(w,i+1),j)],west=rows[loc(max(0,i-1),j)],n=rows[loc(i,min(d,j+1))],s=rows[loc(i,max(0,j-1))]
  const grad=Math.hypot((e-west)/dx,(n-s)/dz)*.5
  const bowl=sat(.48+1.26*(h-(e+west+n+s)*.25))
  const patches=noise(x*1.24,t*1.46)*.14+noise(x*.41,t*.39)*.27
  const alpine=smooth((h-3.42)/6.9+patches+(grad-1.53)*.28)
  const mineral=mix(mix(shadow,graniteGrey,.48+bowl*.56),sunstone,(h-5.7)/11+patches)
  const ground=mix(mix(pine,sage,bowl),moss,.23+patches+.27*rand())
  const c=mix(ground,mineral,alpine)
  rock.add(V(x,h,z),c,up,(.48+.77*bowl)*(.81+.37*rand()))
  if(i&&j)rock.quad(k-w-2,k-w-1,k,k-1)
  if(h<.24||alpine>.65||grad>2.43||t>12.77||rand()>.13*(1.08-alpine))continue
  const scale=(.28+.49*rand())*(1-.049*h)
  const tone=mix(pine,moss,.17+patches+.52*rand())
  if(rand()<.58)fir(forest,x,h-.067,z,scale*1.24,scale*.39,tone,rand)
  else whorl(forest,V(x,h-.088,z),scale*.54,scale*.67,scale*.59,tone,rand)
 }
 rock.end(ridge,'Granite cliffs and gullies','stone')
 forest.end(ridge,'Tree line')
}

