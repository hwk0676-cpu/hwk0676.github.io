// Longitudinal sections, centimetres. Heel-side / instep-side coordinates and half breadth.
// An oblique section through the arch transitions into a flatter forefoot.
const sections=[
 [-4.94,0,4.94,0,4.66],
 [-5.01,.18,5.01,.18,4.74],
 [-4.97,.65,4.95,.65,4.71],
 [-4.88,1.42,4.81,1.42,4.55],
 [-4.77,1.75,4.71,1.75,4.45],
 [-4.64,1.93,4.58,1.93,4.32],
 [-4.59,2.2,4.54,2.2,4.29],
 [-4.39,4.6,4.27,4.6,4.01],
 [-4.18,7.7,3.95,7.7,3.64],
 [-4.11,10.1,3.87,10.1,3.45],
 [-4.14,11.9,3.92,11.8,3.42],
 [-4.32,13.2,4.07,13,3.52],
 [-4.61,14.6,4.32,14,3.63],
 [-5.23,16.3,4.62,14.9,3.65],
 [-5.61,17.95,5.03,15.95,3.59],
 [-5.55,19.41,5.39,16.91,3.52],
 [-4.96,20.64,5.75,17.94,3.49],
 [-3.91,21.61,6.12,19.05,3.51],
 [-2.22,22.45,6.51,20.3,3.59],
 [-.75,23.42,6.94,21.55,3.71],
 [.42,24.77,7.43,22.96,3.94],
 [1.37,26.56,8.09,24.41,4.18],
 [2.15,28.38,8.91,25.86,4.46],
 [3.02,29.89,9.81,27.06,4.64],
 [4.17,31.38,10.91,28.21,4.69],
 [5.58,32.72,12.17,29.31,4.52],
 [7.18,33.77,13.44,30.02,4.29],
 [9.02,34.44,14.3,30.46,4.03],
 [10.84,34.64,15.08,30.83,3.66],
 [12.55,34.49,15.78,31.35,3.06],
 [13.88,34.19,16.12,31.98,2.33],
 [14.94,33.85,16.17,32.61,1.44],
 [15.57,33.51,16.06,33.03,.59],
 [15.87,33.31,15.87,33.31,0]
]
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const bell=x=>Math.exp(-x*x)
export function section(t){
 let i=Math.min(Math.floor(t),sections.length-2),u=t-i
 return sections[i].map((v,k)=>{
  const p=sections[Math.max(0,i-1)][k],q=sections[i+1][k],r=sections[Math.min(i+2,sections.length-1)][k]
  return v+(q-p)*u*(1-u)**2/2+(q-v)*smooth(u)+(r-v)*u*u*(u-1)/2
 })
}
export function form(N=96,res=2){
 const points=[],uv=[],faces=[],zones=[],rings=(sections.length-1)*res
 for(let j=0;j<=rings;j++){
  let [x0,h0,x1,h1,w]=section(j/res)
  let h=(h0+h1)*.5
  const foot=smooth((h-20)/8),tip=smooth((h-29)/3)
  for(let i=0;i<N;i++){
   let a=i*2*Math.PI/N,c=Math.cos(a),s=Math.sin(a)
   const rib=smooth((13-h)/1.45),edge=smooth((2.2-h)/.45)
   const fold=clamp(c+.42)*(.22*bell((h-13.74+.59*s)/.27)-.13*bell((h-14.12+.53*s)/.27)+.185*bell((h-15.17-.54*s)/.31)-.098*bell((h-15.53-.46*s)/.24))
   const ripple=N<64?0:(.048*rib*Math.cos(a*24)+.032*edge*Math.cos(a*48))
   const radial=1+(fold+ripple)/4
   const t=c*(1+.12*foot*s*s)*radial
   let x=(x0+x1+(x1-x0)*t)*.5,y=(h0+h1+(h1-h0)*t)*.5,z=w*s*radial
   z+=.27*foot-.55*tip+.25*bell((h-24)/3)*s*s
   if(tip>0){
    const asym=tip*(.72*s+.09*Math.sin(s*14))*smooth((33.31-h)/.5)
    x+=asym;y+=asym*.26
   }
   if(j===rings&&i)continue
   points.push(x,-y,z)
   uv.push(i/N,j/rings)
   if(j<rings){
    const a0=j*N+i,b0=j*N+(i+1)%N
    faces.push(j===rings-1?[a0,b0,rings*N]:[a0,b0,b0+N,a0+N])
    zones.push(h<1.92?1:h>30.9||((h-18.75)/3.35)**2+(1+c)*1.55<1?2:0)
   }
  }
 }
 return {points,uv,faces,zones}
}

