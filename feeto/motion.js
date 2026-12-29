import {milestoneX} from './events.js'
// v8 dolly. The 1,681 samples, viewport compensation and door cues are preserved.
import track from './track.js'
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
export function positionCamera(cam,canvas,t,doors){
 // Hold the label in focus as the textile passes between the rollers.
 const stop=t>2&&t<3?(t<2.5?2:3):t
 const a=stop*240,i=Math.min(1679,Math.floor(a)),u=a-i
 const [x,y,z,yaw,pitch,f]=track[i].map((n,j)=>n+(track[i+1][j]-n)*u)
 const aspect=canvas.clientWidth/canvas.clientHeight
 cam.aspect=aspect
 const shopFocus=ease((t-.64)/.36)*(1-ease((t-1)/.35))
 const scale=Math.max(1,Math.min(3.1,(1.37+.085*shopFocus)/aspect))
 cam.fov=2*Math.atan(Math.tan(f*Math.PI/360)*scale)*180/Math.PI
 cam.position.set(x+.87*shopFocus,y+.035*shopFocus,z+.42*shopFocus)
 cam.rotation.set(-pitch+.043*shopFocus,-yaw-.139626*shopFocus,0,'YXZ')
 if(t>2&&t<3){
  const k=ease((t-2.02)/.252)*ease((2.98-t)/.252)
  const stage=canvas.parentElement?.id==='stage'
  const distance=2.245,dy=.16
  const height=Math.max((stage?1.5:1.75),1.39/aspect)
  const targetFov=2*Math.atan(height/(2*Math.hypot(distance,dy)))*180/Math.PI
  const lerp=(a,b)=>a+(b-a)*k
  cam.position.set(lerp(x,9+.72*milestoneX(7)),lerp(y,.72*(2.782+dy)),lerp(z,-1.38+.72*(-1.774+distance)))
  cam.rotation.set(lerp(-pitch,-Math.atan2(dy,distance)),lerp(-yaw,0),0,'YXZ')
  cam.fov=lerp(cam.fov,targetFov)
 }
 cam.updateProjectionMatrix()
 const gap=ease((t-.39)/.27)*(1-ease((t-4.8)/.15));
 doors.forEach((d,i)=>d.position.x=(i?1:-1)*(.75+1.49*gap));
}
