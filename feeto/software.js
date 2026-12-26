export function software(canvas,T,box,sock,shape,ball,cylinder){
 const ctx=canvas.getContext('2d'),simple=new T.BoxGeometry(),round=new T.SphereGeometry(1,16,12),tube=new T.CylinderGeometry(1,1,1,12),foot=new T.ExtrudeGeometry(shape,{depth:.29,bevelEnabled:false,curveSegments:4});
 let W,H,buf,zbuf,pix;
 const view=new T.Matrix4(),matrix=new T.Matrix4(),normal=new T.Matrix3(),n=new T.Vector3(),light=new T.Vector3(-.42,.79,.45).normalize(),tmp=new T.Vector3();
 const cache=new WeakMap();
 let red,green,blue,cloth,uv,ia,ib,ic;
 function tri(ax,ay,az,bx,by,bz,cx,cy,cz,f0,f1,f2){
 const dx=bx-ax,dy=by-ay,ex=cx-ax,ey=cy-ay,det=dx*ey-dy*ex;
 if(det>=-.001)return;
 const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.floor(Math.max(ax,bx,cx))),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(H-1,Math.floor(Math.max(ay,by,cy)));
 if(x0>x1||y0>y1)return;
 const du=ey/det,dv=-dy/det;
 for(let y=y0;y<=y1;y++){
 let u=((x0-ax)*ey-(y-ay)*ex)/det,v=((y-ay)*dx-(x0-ax)*dy)/det;
 for(let x=x0,i=y*W+x;x<=x1;x++,i++,u+=du,v+=dv){
 if(u<-.00001||v<-.00001||u+v>1.00001)continue;
 const z=az+(bz-az)*u+(cz-az)*v;
 if(z>zbuf[i]){zbuf[i]=z;let f=f0+(f1-f0)*u+(f2-f0)*v;
 if(cloth&&det< -3){
  let a=uv[ia]*(1-u-v)+uv[ib]*u+uv[ic]*v,b=uv[ia+1]*(1-u-v)+uv[ib+1]*u+uv[ic+1]*v
  let twist=6.283185*(2*Math.abs(a-Math.floor(a)-.5)-.48*(b-Math.floor(b)-.5))
  f*=1+Math.min(1,-det/14)*(.114*Math.cos(twist-.85)+.028*Math.cos(2*twist)+.052*Math.cos(a*3.141593)-.049*Math.cos(b*6.283185)-.026)
 }
 const grain=((i*1973^(i>>9)*789221)&7)*.62-2;
 pix[i]=0xff000000|Math.min(255,red*f*1.042+grain+4)|Math.min(255,green*f*.978+grain+2)<<8|Math.min(255,blue*f*.93+grain+6)<<16}
 }}
 }
 return function render(){
 const ratio=Math.min(devicePixelRatio,(arguments[3]?850:1700)/canvas.clientWidth);
 let w=Math.floor(canvas.clientWidth*ratio),h=Math.floor(canvas.clientHeight*ratio);
 if(w!==W||h!==H){canvas.width=W=w;canvas.height=H=h;buf=ctx.createImageData(W,H);pix=new Uint32Array(buf.data.buffer);zbuf=new Float32Array(W*H)}
 pix.fill(0);zbuf.fill(0);
 const scene=arguments[1],camera=arguments[2];scene.updateMatrixWorld();camera.updateMatrixWorld();view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 const labels=[],lines=[],frustum=new T.Frustum().setFromProjectionMatrix(view);
 scene.traverseVisible(m=>{
 if(!m.geometry||!frustum.intersectsObject(m))return;
 matrix.multiplyMatrices(view,m.matrixWorld);
 if(m.isLine){let pts=m.geometry.attributes.position,arr=[];for(let i=0;i<pts.count;i++){tmp.fromBufferAttribute(pts,i).applyMatrix4(matrix);arr.push([(1+tmp.x)*W/2,(1-tmp.y)*H/2])}lines.push(arr);return}
 const g=m.geometry;
 const pos=g.attributes.position,idx=g.index?.array,e=matrix.elements;
 let p=cache.get(g);if(!p){p=new Float64Array(pos.count*3);cache.set(g,p)}
 let outside=31;
 const ao=m.userData.light;
 let intensity=g.userData.shade;
 if(!intensity)intensity=g.userData.shade=new Float32Array(pos.count);
 normal.getNormalMatrix(m.matrixWorld);
 const norm=g.attributes.normal;
 
 for(let i=0;i<pos.count;i++){
 const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),d=e[3]*x+e[7]*y+e[11]*z+e[15],k=i*3;
 const X=p[k]=W*.5*(1+(e[0]*x+e[4]*y+e[8]*z+e[12])/d),Y=p[k+1]=H*.5*(1-(e[1]*x+e[5]*y+e[9]*z+e[13])/d);p[k+2]=d;
 n.fromBufferAttribute(norm,i).applyNormalMatrix(normal)
 intensity[i]=(.813+.273*Math.max(0,n.dot(light))+.072*n.y)*((ao?.[i]??255)/255);
 outside&=d<.04?16:(X<0?1:X>W?2:0)|(Y<0?4:Y>H?8:0)
 }
 if(outside)return;
 if(m.material.map&&!m.userData.cotton){if(p[2]>.1&&p[5]>.1&&p[8]>.1)labels.push([p.slice(),m.material.map]);return}
 uv=g.attributes.fabric?.array;cloth=!!uv;const col=m.material.color.getHex();red=col>>16;green=col>>8&255;blue=col&255;
 normal.getNormalMatrix(m.matrixWorld);
 for(let i=0;i<(idx?.length||pos.count);i+=3){
 const a=(idx?idx[i]:i)*3,j=(idx?idx[i+1]:i+1)*3,k=(idx?idx[i+2]:i+2)*3;
 if(p[a+2]<.04&&p[j+2]<.04&&p[k+2]<.04)continue;
 if(g.attributes.knit){
   const s=g.attributes.knit,o=a/3,h=s.getX(o),block=s.getY(o)<1||s.getZ(o)>0,style=m.material.userData.design,trim=style===1?block||((h>2&&h<13)&&(Math.abs(((g.attributes.uv.getX(o)+1)%1)-.5)+Math.abs((h*.264%1)-.5)>.5)):style===2?(Math.abs(h-3.3)<.35||Math.abs(h-4.88)<.35):style===3?(block||h<1.78):style===4?(h>1.8&&h<13&&Math.cos(h*2.4)>.5):style>4?h<1.7:block||Math.abs(h-3.11)<.49||Math.abs(h-4.96)<.49,c=trim?m.material.userData.accent:col,k=s.getW(o)
   red=k*(c>>16);green=k*(c>>8&255);blue=k*(c&255)
 }else if((m.userData.cotton||m.userData.nature)&&g.attributes.color){const rgb=g.attributes.color;red=255*Math.sqrt(rgb.getX(a/3));green=255*Math.sqrt(rgb.getY(a/3));blue=255*Math.sqrt(rgb.getZ(a/3))}
 if(cloth){ia=a;ib=j;ic=k}const f0=intensity[a/3],f1=intensity[j/3],f2=intensity[k/3];
 if(p[a+2]<.04||p[j+2]<.04||p[k+2]<.04){
 const out=[],points=[a,j,k];for(let l=0;l<3;l++){let A=points[l],B=points[(l+1)%3],da=p[A+2],db=p[B+2];if(da>=.04)out.push([p[A],p[A+1],1/da]);if((da<.04)!=(db<.04)){let t=(.04-da)/(db-da);out.push([0,1].map(s=>(p[A+s]*da*(1-t)+p[B+s]*db*t)/.04).concat(25))}}
 for(let l=2;l<out.length;l++)tri(...out[0],...out[l-1],...out[l],f0,f1,f2)
 }else tri(p[a],p[a+1],1/p[a+2],p[j],p[j+1],1/p[j+2],p[k],p[k+1],1/p[k+2],f0,f1,f2)
 }
 });
 ctx.putImageData(buf,0,0);
 ctx.strokeStyle='#fff9ee';ctx.lineWidth=1.6;for(const path of lines){ctx.beginPath();for(const pt of path)ctx.lineTo(...pt);ctx.stroke()}
 for(const [p,map] of labels){const x=Math.round((p[0]+p[9])/2),y=Math.round((p[1]+p[10])/2);
 if(x<0||x>=W||y<0||y>=H||zbuf[y*W+x]>1/((p[2]+p[11])/2-.08))continue;
 ctx.save();ctx.transform((p[3]-p[0])/map.image.width,(p[4]-p[1])/map.image.width,(p[6]-p[0])/map.image.height,(p[7]-p[1])/map.image.height,p[0],p[1]);ctx.drawImage(map.image,0,0);ctx.restore()}
 }
}
