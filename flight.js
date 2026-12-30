import {Vector3,Quaternion,Euler,CubicBezierCurve3} from 'three';
import shell from './body.json';
const {sin,cos,PI}=Math, V=(...a)=>new Vector3(...a), Y=V(0,1,0);
const surfaces=shell.map(([pts,faces])=>[pts.map(p=>V(...p)),faces]);
export function draw(c,img,type,x,y,size,beat,turn,tilt,detail){
 const q=new Quaternion().setFromEuler(new Euler(tilt,.25*sin(turn*2),turn,'ZXY'));
 const project=(v)=>v.applyQuaternion(q);
 c.save();c.translate(x,y);c.scale(size/2,size/2);
 const path=ps=>{c.beginPath();for(let p of ps)c.lineTo(p.x,p.y)};
 c.strokeStyle='#251712';c.lineWidth=.016;
 for(let s of [-1,1]){
 for(let i=0;i<3;i++){path([V(0,0,0),V(.11*s,i*.11-.15,-.09),V(.15*s,i*.14-.14,-.24)].map(project));c.stroke()}
 path([V(0,-.17,0),V(s*.08,-.32,.08),V(s*.18,-.48,.13)].map(project));c.stroke()
 }
 // Orthographic wing planes. Each pair articulates separately around its thoracic hinge.
 for(let s of [-1,1])for(let rear of [1,0]){
 const angle=beat*(rear?.87:1),u=project(V(s,0,0).applyAxisAngle(Y,-s*angle)),v=project(V(0,1,0)),o=project(V(s*.023,0,0));
 c.save();c.transform(u.x,u.y,v.x,v.y,o.x,o.y);
 const edge=rear?-.032:-.022;
 c.beginPath();c.moveTo(0,edge);c.lineTo(1.02,edge-.09);c.lineTo(1.02,rear?.74:-.68);c.lineTo(0,rear?.74:-.68);c.closePath();c.clip();
 if(s<0)c.scale(-1,1);
 let sx=type%2*627,sy=Math.floor(type/2)*418;
 c.globalAlpha*=.99-.14*Math.abs(sin(angle));
 c.drawImage(img,sx+3,sy+4,621,409,-1,-.629,2,1.32);
 c.restore()
 }
 if(detail&&size>60){
 for(let [pts,faces] of surfaces){
 const p=pts.map(v=>project(v.clone()));
 for(let f of faces){
 const a=p[f[0]],b=p[f[1]],d=p[f[2]],n=b.clone().sub(a).cross(d.clone().sub(a)).normalize();
 if(n.z<0)continue;
 const l=Math.round(22+55*Math.max(0,.6*n.z-.55*n.x-.55*n.y));
 c.fillStyle=c.strokeStyle='rgb('+l+','+l*.74+','+l*.5+')';c.lineWidth=.008;path(f.map(i=>p[i]));c.closePath();c.fill();c.stroke()
 }}
 }else{c.lineWidth=.095;c.strokeStyle='#342217';c.lineCap='round';path([project(V(0,-.2,0)),project(V(0,.38,0))]);c.stroke()}
 c.restore()
}
export class Flier{
 constructor(i){this.i=i;this.start=0;this.p=V(Math.random(),.25+Math.random()*.4,.65);this.turn=0;this.end=0;this.phase=i*8}
 fly(t,dest,dur){
 let p=this.p;this.start=t;this.end=t+dur;
 this.curve=new CubicBezierCurve3(p.clone(),V(.1+.8*Math.random(),.12+Math.random()*.22,1),V(dest.x+(Math.random()-.5)*.4,dest.y-.2,.48+Math.random()*.8),dest)
 }
 step(t,flowers){
 const i=this.i;
 if(!this.curve||t>this.end+this.rest){
 this.rest=i<3?4+Math.random()*5:0;
 this.fly(t,i<3?flowers[i]:V(.05+.9*Math.random(),.24+.38*Math.random(),.21+Math.random()*.44),2.6+Math.random()*3)
 }
 const k=Math.min(1,(t-this.start)/(this.end-this.start)),w=sin(k*PI);
 this.curve.getPoint(k*k*(3-2*k),this.p);
 this.p.y+=.027*w*sin(t*4+i);this.p.x+=.048*w*sin(t*2.7+i);
 this.turn+=.085*(this.curve.getTangent(k).x*1.1*w+.34*sin(i*7+1)-this.turn);
 return k===1
 }
}
