import {cameraPose,referenceRect,depthAt,projectPoint,smooth} from './entrance-depth.js';
import {EntranceRenderer} from './entrance-render.js';
import {screen} from './nature.js';
import {draw as butterfly} from './flight.js';

const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const ease=t=>1-(1-clamp(t))**3;
const cubic=(a,b,c,d,t)=>{let r=1-t;return r*r*r*a+3*r*r*t*b+3*r*t*t*c+t*t*t*d};
const crop=(c,img,w,h,scale)=>{
 let ww=Math.max(w,h*img.width/img.height)*scale,hh=ww*img.height/img.width;
 screen(c,img,(w-ww)*.5,(h-hh)*.38,ww,hh,0,1,1);
};

export class Entrance {
 constructor({canvas,ctx,pics,complete}){
  this.canvas=canvas;this.c=ctx;this.pics=pics;this.complete=complete;
  this.plate=document.createElement('canvas');this.pc=this.plate.getContext('2d',{alpha:false});
  this.reveal=document.createElement('canvas');this.rc=this.reveal.getContext('2d');
  this.title=document.querySelector('#welcome h1');
  this.enter=document.querySelector('#enter');this.skip=document.querySelector('#skipIntro');
  this.welcome=document.querySelector('#welcome');this.reset();
  this.skip.onclick=()=>this.skipIntro();
 }
 reset(){
  this.elapsed=0;this.journey=-1;this.finished=false;
  this.lastPlate=-10;this.lastW=0;this.lastH=0;
  this.welcome.classList.remove('departing');
  this.ui(0,false);
 }
 skipIntro(){this.elapsed=Math.max(8,this.elapsed);this.ui(this.elapsed,false)}
 start(reduce){
  if(this.journey>=0||this.finished)return false;
  this.skipIntro();this.journey=0;this.welcome.classList.add('departing');this.ui(8,true);
  if(reduce){this.finished=true;this.complete();}
  return true;
 }
 ui(t,departing){
  const a=departing?0:smooth(5,7,t),b=departing?0:smooth(6,8,t);
  this.title.style.setProperty('--reveal',a);
  this.enter.style.setProperty('--reveal',b);
  this.enter.disabled=departing||t<6;
  this.skip.hidden=departing||t>=8;
  this.welcome.style.setProperty('--shade',departing?0:Math.max(a,b)*.92);
 }
 init(){
  const photo=this.pics[0];if(!photo.naturalWidth)return false;
  if(!this.renderer){
   this.aspect=photo.width/photo.height;
   this.renderer=new EntranceRenderer(this.plate,this.aspect);
   this.canvas.dataset.entranceRenderer=this.renderer.backend;
  }
  return true;
 }
 updatePlate(t,q){
  const maxH=[900,1440,1672][q],h=Math.min(this.pics[0].height,maxH),w=Math.round(h*this.aspect);
  if(this.plate.width!==w||this.plate.height!==h){this.plate.width=w;this.plate.height=h;this.lastPlate=-10}
  if(t-this.lastPlate<.056&&t>=this.lastPlate)return;
  this.lastPlate=t;
  screen(this.pc,this.pics[0],0,0,w,h,t,0,q,h);
  // Gentle warm shafts; keep the luminosity of the underlying photograph.
  const c=this.pc,a=smooth(.8,2.8,t);
  c.save();c.scale(w,h);c.globalCompositeOperation='screen';
  const light=c.createRadialGradient(.5+.014*Math.sin(t*.36),.12,.025,.5,.18,.42);
  light.addColorStop(0,'rgba(250,220,154,'+(.033+.032*a)+')');light.addColorStop(.52,'rgba(250,224,163,.026)');light.addColorStop(1,'rgba(250,224,163,0)');
  c.fillStyle=light;c.fillRect(0,0,1,1);c.restore();
 }
 render({dt,w,h,dpr,pan,pitch,q,reduce}){
  if(!this.init())return false;
  const c=this.c,photo=this.pics[0],wings=this.pics[3],dome=this.pics[1];
  this.elapsed=reduce?Math.max(8,this.elapsed):this.elapsed+dt;
  if(this.journey>=0)this.journey+=dt;
  const t=this.elapsed,journey=this.journey,going=journey>=0;
  const duration=4.2;
  const p=going?clamp(journey/duration):0,
        travel=going?smooth(0,.84,p):0;
  this.ui(t,going);
  this.updatePlate(reduce?0:t,q);
  const pose=cameraPose(w,h,this.aspect,reduce?0:pan*(1-travel),reduce?0:pitch*(1-travel),travel);
  this.renderer.draw(c,pose,w,h,dpr);
  this.canvas.dataset.entranceRenderer=this.renderer.backend;
  const unit=Math.min(w,h*.66);
  // A single recognizable blue morpho. Its resting point is on the actual
  // near peony, so it stays attached when the perspective changes.
  const perch=[.116,.61],restZ=depthAt(...perch);
  if(wings.naturalWidth&&t>=2){
   let u,v,z,turn,beat,tilt,alpha,size;
   if(going){
    const s=smooth(0,.95,p);
    u=cubic(perch[0],.25,.78,.72,s);v=cubic(perch[1],.43,.57,.45,s);z=mix(restZ,8.5,s);
    turn=mix(.38,-.16,s)+.22*Math.sin(journey*3);beat=.68+.60*Math.sin(journey*25);
    tilt=.38;alpha=1-smooth(.70,1,p);size=unit*mix(.18,.075,s);
   }else{
    const s=smooth(2,5.75,t);
    u=cubic(.76,.67,.34,perch[0],s);v=cubic(.25,.37,.45,perch[1],s);
    z=mix(7.7,restZ,s);turn=mix(-.29,.40,s)+.19*Math.sin(t*3)*(1-s);
    beat=t>=5.75?.48+.15*Math.sin(t*2.7):.66+.56*Math.sin(t*22);
    tilt=t>=5.75?.23:.4;alpha=smooth(2,2.65,t);size=unit*mix(.085,.18,s);
   }
   if(reduce){u=perch[0];v=perch[1];z=restZ;beat=.4;turn=.4;tilt=.2}
   const [x,y]=projectPoint(u,v,z,pose,this.aspect);
   // A narrow foreground-occlusion check suppresses the flyer if it passes
   // directly behind the arch or the left leaf curtain in photo space.
   let occlusion=1;
   if(!going&&t<5.4&&z>depthAt(u,v)+1.2)occlusion=smooth(.22,.37,u);
   c.save();c.globalAlpha=alpha*occlusion;
   if(going&&p>.66)c.filter='blur('+Math.min(1.3,(p-.66)*3)+'px)';
   butterfly(c,wings,0,x,y,size,beat,turn,tilt,q);c.restore();
  }
  if(going&&p>.43&&dome.naturalWidth){
   const f=smooth(.43,.985,p);
   // An expanding soft portal starts at the route's upper steps.
   // The existing conservatory plate is revealed through a feathered mask,
   // with continuous camera motion and a shared golden light during the join.
   const rr=this.reveal,rc=this.rc,rw=Math.round(w),rh=Math.round(h);
   if(rr.width!==rw||rr.height!==rh){rr.width=rw;rr.height=rh}
   rc.globalCompositeOperation='source-over';rc.clearRect(0,0,rw,rh);
   const scale=mix(1.25,1.08,ease(f));
   crop(rc,dome,rw,rh,scale);
   rc.globalCompositeOperation='destination-in';
   const cx=mix(w*.73,w*.5,f),cy=mix(h*.50,h*.5,f),maxR=Math.hypot(w,h);
   const r0=maxR*Math.max(.001,f*.89),r1=r0+maxR*(.17+.20*(1-f));
   const g=rc.createRadialGradient(cx,cy,Math.max(0,r0*.65),cx,cy,r1);
   g.addColorStop(0,'rgba(255,255,255,'+smooth(0,.19,f)+')');g.addColorStop(1,'rgba(255,255,255,0)');
   rc.fillStyle=g;rc.fillRect(0,0,rw,rh);rc.globalCompositeOperation='source-over';
   c.save();c.globalAlpha=1;c.drawImage(rr,0,0,w,h);
   const glow=.075*Math.sin(f*Math.PI);c.globalCompositeOperation='screen';c.fillStyle='rgba(255,231,173,'+glow+')';c.fillRect(0,0,w,h);c.restore();
  }
  if(!going&&t<1.5){
   c.fillStyle='rgba(4,13,9,'+(1-smooth(0,1.5,t))+')';c.fillRect(0,0,w,h);
  }
  if(going&&p>=1&&dome.naturalWidth&&!this.finished){this.finished=true;this.complete()}
  return true;
 }
}
