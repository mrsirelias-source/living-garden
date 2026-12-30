// Authored against the original portrait (normalized from its visible landmarks).
// Depth is distance from the entrance camera, in scene units. The shapes
// are masks for a continuous depth surface; the photograph remains the texture.
export const DEPTH_REGIONS = [
  {name:'middle cliffs',distance:8.2,feather:.08,points:[[0,.29],[.24,.15],[.39,.17],[.53,.32],[.55,.47],[.42,.51],[0,.49]]},
  {name:'pink tree',distance:6.7,feather:.045,points:[[.69,.29],[.76,.25],[.92,.24],[1,.28],[1,.52],[.93,.48],[.89,.36],[.66,.39],[.61,.37]]},
  {name:'left waterfall',distance:6.3,feather:.045,points:[[0,.42],[.25,.44],[.33,.58],[.25,.63],[0,.61]]},
  {name:'stone steps and bank',distance:5.7,gradient:3.0,feather:.045,points:[[.66,.44],[.79,.44],[.8,.51],[.92,.62],[1,.63],[1,1],[.52,1],[.49,.79],[.61,.67],[.66,.57]]},
  {name:'stream',distance:6.7,gradient:3.9,feather:.05,points:[[.18,.59],[.34,.59],[.49,.64],[.58,.65],[.54,.78],[.49,.91],[.65,1],[.2,1],[.23,.84],[.28,.73],[.23,.65]]},
  {name:'near flowers and leaves',distance:2.6,gradient:.8,feather:.028,points:[[0,.56],[.09,.57],[.2,.61],[.22,.65],[.26,.68],[.29,.73],[.32,.81],[.36,.88],[.35,.96],[.32,1],[0,1]]},
  {name:'arch and trailing greenery',distance:2.75,feather:.035,points:[[0,0],[1,0],[1,.27],[.92,.21],[.87,.15],[.8,.12],[.72,.1],[.63,.085],[.54,.052],[.44,.05],[.32,.085],[.25,.13],[.23,.21],[.18,.29],[.14,.36],[.09,.42],[0,.43]]},
  {name:'hanging vines',distance:3.65,feather:.026,points:[[.19,.12],[.32,.074],[.48,.043],[.65,.066],[.77,.12],[.81,.22],[.72,.23],[.69,.15],[.61,.21],[.56,.12],[.48,.18],[.43,.095],[.36,.17],[.34,.24],[.28,.25],[.25,.34],[.19,.35]]}
];
const clamp=v=>Math.max(0,Math.min(1,v));
export const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
export function signedDistance(x,y,points){
 let inside=false,ds=Infinity;
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const [a,b]=points[j],[c,d]=points[i],dx=c-a,dy=d-b;
  if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;
  const t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1));
  ds=Math.min(ds,(x-a-dx*t)**2+(y-b-dy*t)**2);
 }
 return (inside?1:-1)*Math.sqrt(ds);
}
export function depthAt(u,v){
 let z=12.8-3.1*smooth(.28,.65,v)-4.5*smooth(.54,1,v);
 for(const p of DEPTH_REGIONS){
   const f=smooth(-p.feather,p.feather,signedDistance(u,v,p.points));
   const dst=p.distance-(p.gradient||0)*smooth(.46,1,v);
   z+=f*(dst-z);
 }
 return Math.max(1.7,z);
}
export function meshGrid(cols,rows,aspect){
 const pos=[],uv=[],indices=[],depth=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const u=i/cols,v=j/rows,z=depthAt(u,v);
  pos.push((u-.5)*aspect*z,(.5-v)*z,-z);uv.push(u,1-v);depth.push(z);
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const a=j*(cols+1)+i,b=a+1,d=a+cols+1,e=d+1;indices.push(a,d,b,b,d,e);
 }
 return {pos,uv,indices,depth,cols,rows,aspect};
}
export function referenceRect(w,h,aspect){
 const width=Math.max(w,h*aspect)*1.08,height=width/aspect;
 return {width,height,ox:(w-width)*(w/h<.6?.29:.5)+width/2,oy:(h-height)*.453+height/2};
}
export function cameraPose(w,h,aspect,pan,pitch,dolly){
 const r=referenceRect(w,h,aspect),k=smooth(0,1,dolly);
 return {...r,ox:r.ox-w*.105*k,oy:r.oy-h*.06*k,
  cx:(.73-.5)*aspect*.92*k-pan*.23,
  cy:(.5-.56)*.92*k+pitch*.17,
  travel:.92*k};
}
export function projectPoint(u,v,z,p,aspect){
 const inv=p.height/Math.max(.4,z-p.travel);
 return [p.ox+((u-.5)*aspect*z-p.cx)*inv,p.oy-((.5-v)*z-p.cy)*inv];
}
