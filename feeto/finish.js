import * as T from './vendor/three.module.min.js'

const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
export function lightRig(renderer,world,camera){
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.toneMapping=T.NeutralToneMapping
 renderer.toneMappingExposure=1.11
 const key=new T.DirectionalLight(0xffefdc,2.42)
 key.position.set(-9,6.1,9)
 const dome=new T.HemisphereLight(0xfffafa,0xffe9dc,1.66)
 const rim=new T.DirectionalLight(0xffe4c7,.78)
 rim.position.set(5,4,-6)
 const lamp=new T.PointLight(0xffddb3,5.3,7,1.6)
 lamp.position.set(.38,3.87,-1.18)
 const bounce=new T.PointLight(0xffe1c5,7.5,9,1.7);bounce.position.set(9,3.43,.4)
 world.add(key,dome,rim,lamp,bounce)
 const fog=new T.FogExp2(0xfbe8d2,.013)
 world.fog=fog
 // Low resolution studio environment, a large side window with mullions and a warm floor.
 const W=128,H=64,buf=new Uint8Array(W*H*4)
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const u=i/W,v=j/H,win=u>.18&&u<.48&&v>.42&&v<.82&&i%12>1
   buf.set(win?[255,248,234,255]:v<.48?[135,93,65,255]:[111,126,140,255],(j*W+i)*4)
 }
 const hdr=new T.DataTexture(buf,W,H);hdr.mapping=T.EquirectangularReflectionMapping
 hdr.colorSpace=T.SRGBColorSpace;hdr.needsUpdate=true;world.environment=hdr;world.environmentIntensity=.415
 return (t,scene=world,view=camera)=>{
   const interior=smooth((t-.37)/.43)*(1-smooth((t-4.72)/.28))
   key.intensity=2.57-.94*interior
   dome.intensity=1.48-.145*interior
   rim.intensity=.8+.245*interior
   fog.density=.0094*(1-smooth((t-5.26)/.34))
   renderer.render(scene,view)
 }
}
const noiseTex=(()=>{
 const w=128,values=new Uint8Array(w*w)
 let n=732198
 for(let i=0;i<values.length;i++){n=Math.imul(n,1664525)+1013904223|0;values[i]=n>>>24}
 const map=new T.DataTexture(values,w,w,T.RedFormat,T.UnsignedByteType)
 map.wrapT=map.wrapS=T.RepeatWrapping
 map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true
 map.needsUpdate=true
 return map
})()
const atlas={value:null}
export function useLightAtlas(data){
 const tex=new T.DataTexture(data,1024,1024,T.RedFormat,T.UnsignedByteType)
 tex.magFilter=tex.minFilter=T.LinearFilter
 tex.needsUpdate=true;atlas.value=tex
}
const surface= new T.MeshStandardMaterial({vertexColors:true,roughness:.72})
surface.onBeforeCompile=s=>{
 s.uniforms.fleck={value:noiseTex}
 s.uniforms.illumination=atlas;s.uniforms.hasBake={value:!!atlas.value}
 s.vertexShader='attribute vec3 fabric; varying float faceUp; varying vec3 vWeave; varying vec3 vLocal;\n'+s.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\n faceUp=normal.y;vWeave=fabric;vLocal=position;')
 s.fragmentShader='uniform sampler2D illumination; uniform bool hasBake; varying float faceUp; uniform sampler2D fleck;varying vec3 vWeave;varying vec3 vLocal;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    float kind=vWeave.z;
    vec2 clothPlane=vLocal.xy+vLocal.z*vec2(.687,.793);
    float grain=texture2D(fleck,clothPlane*1.341).r-.5;
    float bigNoise=texture2D(fleck,clothPlane*.058).r-.5;
    float knit=0.;
    // World-space light transport from the offline cosine-weighted visibility bake.
    if(hasBake && faceUp>.68){
     vec2 uv=vec2(-2.);
     if(abs(vLocal.y-.0695)<.0013||abs(vLocal.y-.062)<.0018){
      if(vLocal.z>5.014){
        uv=vec2((vLocal.x+12.)/24.,(480.+272.*(vLocal.z-5.)/6.36)/1024.);
      }else if(vLocal.z> -4.16&&vLocal.x> -6.&&vLocal.x<16.){
        uv=vec2((vLocal.x+6.)/22.,480.*(vLocal.z+4.2)/10240.);
      }
     }else if(abs(vLocal.x)<2.475&&abs(vLocal.z)<1.418){
      if(abs(vLocal.y-1.227)<.0018)uv=vec2(.5*(vLocal.x+2.49)/4.98,(752.+272.*(vLocal.z+1.24)/2.69)/1024.);
      if(abs(vLocal.y-1.391)<.0017||abs(vLocal.y-1.551)<.0017)uv=vec2(.5+.5*(vLocal.x+1.64)/3.28,(752.+272.*(vLocal.z+.737)/1.747)/1024.);
     }
     if(uv.x>.0&&uv.x<1.&&uv.y>.0&&uv.y<1.){
       float e=texture2D(illumination,uv).r;
       float sun=smoothstep(.642,.986,e);
       diffuseColor.rgb*=mix(vec3(.93,.949,1.01),vec3(1.24,1.136,.965),sun)*(.176+1.518*e*e);
     }
    }
    if(kind< -9.5){
      vec3 N=normalize(vNormal);
      vec3 wn=inverseTransformDirection(N,viewMatrix);
      vec2 across=vec2(abs(wn.x)>.71?vLocal.z:vLocal.x,vLocal.y);
      if(abs(wn.y)>.68)across=vLocal.xz;
      if(kind> -11.5){
        bool masonry=kind> -10.5;
        vec2 uv=across*(masonry?vec2(3.14,8.83):vec2(2.16,3.12));
        if(masonry)uv.x+=.5*mod(floor(uv.y),2.);
        vec2 span=abs(fract(uv)-.5);
        float variation=fract(sin(dot(floor(uv),vec2(1.363,31.27)))*361.04);
        vec2 px=min(vec2(.49),fwidth(uv)*.51);
        vec2 line=smoothstep(vec2(.478,.446)-px,vec2(.499,.49)+px,span);
        float joint=max(line.x,line.y)*(1.-smoothstep(.16,.77,px.y));
        diffuseColor.rgb*=.87+variation*.23+.1*grain+.16*bigNoise;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.37,.313,.251),joint*(masonry?.64:.44));
      }else if(kind> -12.5){
        vec3 eye=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
        vec3 ray=reflect(-eye,wn);
        float street=sin(floor((ray.x+.45*ray.z)*13.)*25.162);
        float sky=smoothstep(-.10,.123,ray.y-.091*street);
        float glint=ray.x+ray.y*.414;
        float edge=smoothstep(.16,.19,glint)-smoothstep(.26,.27,glint);
        float fresnel=pow(1.-abs(dot(wn,eye)),2.);
        diffuseColor.rgb*=.76+sky*.51;
        diffuseColor.rgb+=vec3(.45,.632,.79)*(.025+sky*.133+fresnel*.24+edge*.06);
      }else if(kind> -13.5){
        vec2 uv=vLocal.xz;
        float grit=texture2D(fleck,uv*.288).r-.5;
        float repair=texture2D(fleck,uv*.009).r-.5;
        float rut=sin(uv.y*4.24+.217*repair);
        diffuseColor.rgb*=.975+.21*grit+.23*repair+.29*grain+rut*.042;
      }else{
        diffuseColor.rgb*=1.+grain*.022;
        if(kind< -14.5&&kind> -15.5){
          vec2 uv=vLocal.xy-vec2(7.5312,2.9736);
          float halo=exp(-2.*dot(uv,uv));
          float haze=smoothstep(.05,.994,3.667-vLocal.y);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.754,.412),.32*halo+.24*haze);
        }
      }
    }else if(kind>1.5){
      float t=6.283185*(vWeave.y*41.+.64*sin(6.283185*vWeave.x*2.));
      float fade=1.-smoothstep(2.55,7.,fwidth(t));
      diffuseColor.rgb*=.98+.165*grain+fade*(.22*cos(t)+.09*cos(t*2.));
    }else if(kind>.5){
      vec2 v=vWeave.xy;
      vec2 st=fract(v)-.5;
      float twist=6.283185*(1.55*abs(st.x)-.46*st.y);
      float vis=1.-smoothstep(.26,.8,max(fwidth(v.x),fwidth(v.y)));
      float rib=cos(3.14159*v.x);
      knit=vis*(.152*cos(twist-.85)+.075*cos(2.*twist)+.064*cos(6.283*st.y)+.105*rib);
      diffuseColor.rgb*=.962+knit+grain*.113;
    }else if(kind<-.5&&kind> -1.5){
      diffuseColor.rgb*=.984+grain*.314+bigNoise*.148+(texture2D(fleck,clothPlane*.32).r-.5)*.189;
    }else if(kind< -1.5&&kind> -2.5){
      vec2 oak=faceUp>.76?vec2(vLocal.z,vLocal.x):vec2(vLocal.x+.762*vLocal.z,vLocal.y);
      float twist=.06*sin(1.7*oak.x)+.038*sin(3.46*oak.x+oak.y*3.);
      float curl=texture2D(fleck,oak*.017).r*.041;
      vec2 q=vec2(oak.x*.018,(oak.y+twist+curl)*.17);
      float grainY=texture2D(fleck,q).r-.5;
      float vein=texture2D(fleck,q*vec2(.23,3.79)).r-.5;
      float fibres=sin(212.*q.y + 5.32*grainY + 3.8*vein);
      diffuseColor.rgb*=vec3(.962,.966,.987)+vec3(.12,.185,.215)*grainY+.144*vein+.067*grain+.036*fibres;
    }else if(kind< -2.5&&kind> -3.5){
      diffuseColor.rgb*=.96+.155*grain+.119*bigNoise;
    }else if(kind< -3.5&&kind> -4.5){
      diffuseColor.rgb*=.97+.136*grain+.021*cos(252.*vLocal.x);
    }else if(kind< -6.5&&kind> -7.5){
      diffuseColor.rgb*=.962+.22*grain+.05*cos(160.*(vLocal.x+vLocal.z));
    }else if(kind< -7.5&&kind> -8.5){
      diffuseColor.rgb*=.93+.26*bigNoise+.24*grain;
    }
   `)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
     if(kind< -4.5&&kind> -5.5)roughnessFactor=.29;
     if(kind< -11.5&&kind> -12.5)roughnessFactor=.213;
     if(kind< -13.5)roughnessFactor=kind< -14.5?.91:.25;
     if(kind> .5)roughnessFactor=.96;
     if(kind< -5.5&&kind> -6.5)roughnessFactor=.27;
     if(kind< -1.5&&kind> -2.5)roughnessFactor=.52+grain*.18;`)
   .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
     if(kind< -4.5&&kind> -5.5)metalnessFactor=.65; if(kind< -13.5&&kind> -14.5)metalnessFactor=.15;`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     if(kind< -15.5)totalEmissiveRadiance+=vec3(.49,.044,.018);
     if(kind< -8.5&&kind> -9.5)totalEmissiveRadiance+=vec3(1.,.72,.32);
     if(kind< -4.5&&kind> -5.5)totalEmissiveRadiance+=vec3(.062,.033,.009);`)
   .replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.rgb += (fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)*.012;')
}

// Flatten only opaque, stationary meshes. Keep the two doors on separate transforms.
export function mergeRoom(root,doors,dynamic){
 const list=[]
 root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert()
 let count=0,ic=0
 root.traverse(m=>{
   if(!m.isMesh||m.userData.cotton||m.userData.nature||m.material.transparent||doors.includes(m.parent)||dynamic.has(m))return
   list.push(m)
   count+=m.geometry.attributes.position.count
   ic+=m.geometry.index?.count||m.geometry.attributes.position.count
 })
 const pos=new Float32Array(3*count),nor=new Float32Array(3*count),rgb=new Float32Array(3*count),fab=new Float32Array(3*count)
 const ind=count>65535?new Uint32Array(ic):new Uint16Array(ic)
 const mv=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3()
 let base=0,cursor=0
 for(const m of list){
   mv.multiplyMatrices(inv,m.matrixWorld)
   nm.getNormalMatrix(mv)
   const {position:p,normal:n,fabric:weave}=m.geometry.attributes,idx=m.geometry.index?.array
   const col=m.material.color
   for(let i=0;i<p.count;i++){
     const k=(base+i)*3
     v.fromBufferAttribute(p,i).applyMatrix4(mv).toArray(pos,k)
     v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize().toArray(nor,k)
     const a=(m.userData.light?.[i]??255)/255
     const outside=m.userData.surface<=-9.5
     const ao=m.userData.surface===-15?.74+.26*a:m.material.color.getHex()===0x2b6150?.8:outside?.22+.78*Math.pow(a,1.15):Math.pow(a,1.52)
     rgb[k]=col.r*ao;rgb[k+1]=col.g*ao;rgb[k+2]=col.b*ao
     if(weave){fab[k]=weave.getX(i);fab[k+1]=weave.getY(i);fab[k+2]=weave.getZ(i)}
     else fab[k+2]=m.userData.surface||0
   }
   for(let j=0;j<(idx?.length||p.count);j++)ind[cursor++]=base+(idx?idx[j]:j)
   base+=p.count
   m.removeFromParent()
 }
 const geo=new T.BufferGeometry()
 for(const [k,data] of [['position',pos],['normal',nor],['color',rgb],['fabric',fab]])geo.setAttribute(k,new T.BufferAttribute(data,3))
 geo.setIndex(new T.BufferAttribute(ind,1))
 const result=new T.Mesh(geo,surface)
 root.add(result)
 return result
}


// Hardware instances for repeated small parts. Keep local grain and average baked contact
// per instance. Complex parts with unique shading stay in the room's vertex-lit batch.
export function instanceRuns(root,doors,dynamic){
 const buckets=new Map(),runs=[]
 root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert()
 root.traverse(m=>{
   if(!m.isMesh||m.material.transparent||m.userData.cotton||m.userData.nature||dynamic.has(m)||doors.includes(m.parent))return
   const p=m.geometry.attributes.position
   if(p.count>300||m.geometry.attributes.fabric||![-5,-8,-7].includes(m.userData.surface))return
   const key=m.geometry.uuid+'/'+m.userData.surface
   if(!buckets.has(key))buckets.set(key,[])
   buckets.get(key).push(m)
 })
 for(const list of buckets.values()){
   if(list.length<36)continue
   const src=list[0],type=src.userData.surface,geo=src.geometry.clone()
   const n=geo.attributes.position.count,rgb=new Float32Array(3*n),fab=new Float32Array(3*n)
   for(let j=0;j<n;j++){
    let sum=0
    for(let m of list)sum+=(m.userData.light?.[j]??255)/255
    const k=Math.pow(sum/list.length,.86)
    rgb.set([k,k,k],j*3);fab[j*3+2]=type
   }
   geo.setAttribute('color',new T.BufferAttribute(rgb,3))
   geo.setAttribute('fabric',new T.BufferAttribute(fab,3))
   const run=new T.InstancedMesh(geo,surface,list.length)
   list.forEach((m,i)=>{
    let a=1
    if(m.userData.light)a=m.userData.light.reduce((p,v)=>p+v,0)/(255*n)
    run.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,m.matrixWorld))
    run.setColorAt(i,m.material.color.clone().multiplyScalar(Math.pow(a,.79)))
    m.removeFromParent()
   })
   run.computeBoundingSphere()
   runs.push(run)
 }
 return runs
}
