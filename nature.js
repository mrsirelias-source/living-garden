const {sin,cos}=Math;
const falls=[
 [[.535,.328,.432,.048],[.23,.467,.564,.105],[.296,.573,.595,.04]],
 [[.538,.243,.397,.044],[.533,.41,.437,.035],[.531,.45,.48,.045],[.424,.473,.536,.034],[.69,.378,.42,.022]],
 [[.163,.375,.402,.043],[.215,.409,.45,.057]]
];
const ponds=[[[.39,.68,.118,.035],[.434,.745,.126,.041],[.36,.86,.127,.072],[.436,.969,.21,.03]],[[.465,.553,.059,.013],[.543,.703,.087,.025],[.55,.877,.052,.086]],[[.497,.479,.173,.013],[.082,.681,.083,.05]]];
export function screen(c,img,x,y,w,h,t,s,q,viewportHeight=innerHeight){
 c.save();c.translate(x,y);c.scale(w,h);c.drawImage(img,0,0,1,1);
 const W=img.naturalWidth,H=img.naturalHeight;
 for(const [a,b,d,r] of falls[s]){
 if(y+b*h>viewportHeight||y+d*h<0)continue;
 c.save();c.beginPath();c.rect(a-r*.58,b,r*1.16,d-b);c.clip();
 for(let i=0;i<32+20*q;i++){
 const j=sin(i*25.121)*.45,z=(t*(.82+.24*sin(i*7))+i*.618)%1;
 const top=b+(d-b)*z*z,xx=a+r*(j+.026*sin(14*t+i)+z*z*.075),hh=(d-b)*(.05+.22*z);
 const g=c.createLinearGradient(0,top,0,top+hh);g.addColorStop(0,'#e1faff00');g.addColorStop(.52,'#efffff42');g.addColorStop(1,'#e1faff00');
 c.fillStyle=g;c.fillRect(xx,top,r*.032,hh)
 }
 c.restore();c.fillStyle='#edffff66';
 for(let i=0;i<24;i++){let p=(t*2+i*.618)%1;c.beginPath();c.ellipse(a+r*sin(i*14)*p*.83,d-.009*sin(p*3.14)*cos(i),.0014,.0008,0,0,7);c.fill()}
 }
 for(let [a,b,r,v] of ponds[s]){
 if(y+(b-v)*h>viewportHeight||y+(b+v)*h<0)continue;
 let dy=(q?1.6:3)/h;
 for(let j=-v;j<v;j+=dy){
 let l=r*Math.sqrt(1-j*j/v/v),ty=b+j,dx=.004*sin(ty*501+t*2.7)*cos(ty*214-t);
 c.globalAlpha=.72*(1-j*j/v/v);
 c.drawImage(img,(a-l)*W,ty*H,l*2*W,dy*H,a-l+dx,ty,l*2,dy*1.04)
 }
 c.globalAlpha=1;
 for(let j=0;j<20;j++){c.fillStyle='rgba(255,244,198,'+Math.max(0,.52*sin(j*91+t*2.3))+')';c.fillRect(a+.74*r*cos(j*97+t*.2),b+.63*v*sin(j*55),.012,.0009)}
 }
 // Moving highlights on the illuminated canopy
 if(s!==2){
 const sun=c.createRadialGradient(.49-s*.36,.19,0,.49-s*.36,.19,.53);
 sun.addColorStop(0,'rgba(255,232,174,'+(.065+.042*sin(t*.9))+')');sun.addColorStop(1,'#ffecbb00');c.fillStyle=sun;c.fillRect(0,0,1,1)
 }
 c.restore()
}
