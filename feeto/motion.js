// v8 dolly. The 1,681 samples, viewport compensation and door cues are preserved.
import track from './track.js'
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
export function positionCamera(cam,canvas,t,doors){
 const a=t*240,i=Math.min(1679,Math.floor(a)),u=a-i
 const [x,y,z,yaw,pitch,f]=track[i].map((n,j)=>n+(track[i+1][j]-n)*u)
 const aspect=canvas.clientWidth/canvas.clientHeight
 cam.aspect=aspect
 const shopFocus=ease((t-.64)/.36)*(1-ease((t-1)/.35))
 const scale=Math.max(1,Math.min(3.1,(1.37+.085*shopFocus)/aspect))
 cam.fov=2*Math.atan(Math.tan(f*Math.PI/360)*scale)*180/Math.PI
 cam.position.set(x+.87*shopFocus,y+.035*shopFocus,z+.42*shopFocus)
 cam.rotation.set(-pitch+.043*shopFocus,-yaw-.139626*shopFocus,0,'YXZ')
 cam.updateProjectionMatrix()
 const gap=ease((t-.39)/.27)*(1-ease((t-4.8)/.15));
 doors.forEach((d,i)=>d.position.x=(i?1:-1)*(.75+1.49*gap));
}
