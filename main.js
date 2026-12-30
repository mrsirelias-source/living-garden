import {Vector3} from 'three';
import {showLetter} from './letters.js';
import {toggle} from './sound.js';
import {draw,Flier} from './flight.js';
import {screen} from './nature.js';
import {Entrance} from './entrance.js';
const $=s=>document.querySelector(s),canvas=$('canvas'),c=canvas.getContext('2d',{alpha:false}),seen=new Set(),motion=matchMedia('(prefers-reduced-motion: reduce)');
let W,H,D,t=0,last=0,scene=0,old=0,changed=-10,pan=0,aim=0,pitch=0,up=0,press,active=-1,touch=-10,quality=(navigator.deviceMemory||6)<=3?0:1,auto=true;
const {sin,cos,min,max}=Math,clamp=x=>max(-1,min(1,x)),lerp=(a,b,u)=>a+(b-a)*u;
const pics=['grotto','dome','garden','wings','flowers'].map(name=>{let im=new Image;im.src=name+'.webp';return im});
const flyers=Array.from({length:15},(_,i)=>new Flier(i)),hits=[],flowers=[],slots=[];
const ready=i=>pics[i].naturalWidth>0;canvas.style.opacity=0;pics[0].decode().then(()=>canvas.style.opacity=1).catch(()=>canvas.style.opacity=1);
function resize(){
 W=innerWidth;H=innerHeight;D=min(devicePixelRatio,[1,1.65,2.4][quality],Math.sqrt(3200000/(W*H)));
 canvas.width=W*D;canvas.height=H*D;canvas.style.width=W+'px';canvas.style.height=H+'px';c.setTransform(D,0,0,D,0,0);
}
onresize=resize;resize();
function mode(n,arrival=false){
 document.body.classList.remove('clean');old=scene;scene=n;changed=arrival?t-2:t;aim=up=0;
 if(n===0){entrance.reset();pan=pitch=0;}
 document.body.classList.toggle('at-entrance',n===0);
 $('#welcome').hidden=n!==0;$('nav').hidden=!n;$('#home').hidden=!n;
 $('#next').textContent=n===2?'В оранжерею':'Письмо от меня';
 $('#hint').textContent=n===2?'Вечерний сад':'Коснись цветка или бабочки';
 $('#targets').hidden=!n;
 for(const f of flyers)f.curve=null;
 if(n===2)setTimeout(()=>{if(scene===2&&!$('#letter').open)openNote(2)},motion.matches?0:1750)
}
function openNote(i){
 if(!scene||$('#letter').open)return;
 document.body.classList.remove('clean');active=i;touch=t;
 setTimeout(()=>{if(scene&&!$('#letter').open){showLetter(i,seen);$('#closeLetter').textContent=scene===2?'К вечернему пруду':'Вернуться в сад'}},motion.matches?0:430)
}
const entrance=new Entrance({canvas,ctx:c,pics,complete:()=>mode(1,true)});
$('#targets').hidden=true;document.body.classList.add('at-entrance');
$('#enter').onclick=()=>entrance.start(motion.matches);$('#home').onclick=()=>mode(0);$('#next').onclick=()=>mode(scene===2?1:2);
$('.close').onclick=$('#closeLetter').onclick=()=>$('#letter').close();
$('#sound').onclick=()=>toggle($('#sound')).catch(()=>$('#sound').hidden=true);
const garden=$('#world');
garden.onpointerdown=e=>{press=[e.clientX,e.clientY,aim,up];if(e.target===canvas)canvas.setPointerCapture(e.pointerId)};
garden.onpointermove=e=>{if(press){aim=clamp(press[2]+(e.clientX-press[0])*2/W);up=clamp(press[3]+(e.clientY-press[1])*2/H)}};
canvas.onpointerup=e=>{if(scene&&press&&Math.hypot(e.clientX-press[0],e.clientY-press[1])<7)document.body.classList.toggle('clean')};
window.onpointerup=window.onpointercancel=()=>press=null;
window.onkeydown=e=>{
 if($('#letter').open)return;
 if(e.key==='ArrowRight')aim=clamp(aim-.4);if(e.key==='ArrowLeft')aim=clamp(aim+.4);
 if(e.key==='ArrowDown')up=clamp(up-.4);if(e.key==='ArrowUp')up=clamp(up+.4);
 if(e.key==='Escape')mode(0)
};
function hit(j,x,y,r){
 let b=hits[j];if(!b){
 b=document.createElement('button');b.ariaLabel=(j<3?['Пион','Роза','Космея'][j]:'Бабочка')+' — '+['Твоя улыбка','Прогулка вдвоём','Обнимаю тебя'][j%3];
 b.onclick=()=>openNote(j%3);$('#targets').append(b);hits[j]=b;
 }
 r=max(48,r);b.style.width=b.style.height=r+'px';b.style.transform='translate('+(x-r/2)+'px,'+(y-r/2)+'px)';
}
function view(s,z,alpha){
 let img=pics[s];if(!ready(s))return;
 let w=max(W,H*img.width/img.height)*z,h=w*img.height/img.width;
 let x=(W-w)*(s===0&&W/H<.6?.29:.5)+pan*min((w-W)*.28,W*.22),y=(H-h)*[.453,.38,.38][s]+pitch*min((h-H)*.365,H*.37);
 c.save();c.globalAlpha=alpha;screen(c,img,x,y,w,h,t,s,quality);c.restore()
}
let stats=0,frames=0;
function frame(now){
 requestAnimationFrame(frame);
 let dt=(now-last)/1000;if(dt<(motion.matches?.075:quality===2?.014:.029))return;
 last=now;if(document.hidden)return;
 if(dt<.24&&auto&&!motion.matches){stats+=dt;frames++;if(frames>=90){
 let avg=stats/frames;
 if(avg>.043&&quality>0){quality--;auto=quality!==1;resize()}else if(avg<.035&&quality===1&&(navigator.deviceMemory||4)>=8){quality=2;resize()}
 stats=frames=0}}
 t+=min(.1,dt);if(motion.matches)t=0;
 pan+=(aim-pan)*.15;pitch+=(up-pitch)*.15;
 if(scene===0){entrance.render({dt:Math.min(.1,dt),w:W,h:H,dpr:D,pan,pitch,q:quality,reduce:motion.matches});return;}
 let a=motion.matches?1:min(1,(t-changed)/1.48);a=a*a*(3-2*a);
 if(a<1||!ready(scene))view(old,1.08+.39*a,1);
 view(scene,1.08+.09*(1-a),a);
 const unit=min(W,H*.66),still=motion.matches,wind=still?0:sin(t*1.42)+.43*sin(t*2.39);
 for(let i=0;i<24+quality*15;i++){
 c.fillStyle='rgba(255,238,172,'+(.27+.25*sin(i*13+(still?0:t)))+')';c.beginPath();c.arc(((i*.618+.017*sin(i+t*.4)+1)%1)*W,((i*.371+1-(still?0:t*.009)%1)%1)*H,.45+i%4*.35,0,7);c.fill()
 }
 const size=unit*.20;
 for(let i=0;i<3;i++){
 let x=W*[.118,.855,.765][i]+pan*unit*.045,y=H*[.744,.666,.811][i]+pitch*H*.057;
 const w=size*[1.22,1,.73][i],sway=still?0:.036*(wind+sin(t*1.62+i*7))+(!still&&active===i?.15*sin((t-touch)*12)*Math.exp(-4*(t-touch)):0);
 x+=w*1.4*sway;
 flowers[i]=new Vector3(x/W,(y-w*.11)/H,[.99,.84,.68][i]);
 if(scene&&ready(4)){
 c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(sway);c.globalAlpha*=scene===2?.76:.96;
 const height=max(w*2.04,H-y+w*.5);
 c.drawImage(pics[4],i*512+6,0,500,532,-w*.5,-w*.43,w,w*1.064);
 c.drawImage(pics[4],i*512+6,531,500,493,-w*.5,w*.632,w,height-w*1.06);c.restore();
 hit(i,x,y,w*.85)
 }}
 for(let j=3;j<hits.length;j++)if(j-3>[6,10,14][quality])hits[j].hidden=true;
 if(!ready(3))return;
 for(let i=(scene?[6,10,14][quality]:3);i>=0;i--){
 let f=flyers[i],x,y,w,rest=false,angle;
 if(!scene&&i===0){
 let k=still?1:min(1,t/3.6);k=k*(2-k);
 let wide=W/H>.6;
 x=lerp(W*.78,wide?W*.27:W*.105,k)+sin(k*6.28)*.18*W;
 y=lerp(H*.29,H*(wide?.44:.603),k)-sin(k*3.14)*.09*H;
 w=unit*(.09+.13*k);angle=.43;rest=k===1;
 }else{
 rest=f.step(still?0:t,flowers);
 if(still&&i<3){f.p.copy(flowers[i]);rest=true}
 if(rest&&i<3)f.p.copy(flowers[i]);
 x=f.p.x*W;y=f.p.y*H;w=unit*.192*f.p.z*(i>2?.76:1);angle=f.turn;
 if(!scene)w*=.49;
 if(scene&&i===0&&a<1){x=lerp(W*.14,x,a)+sin(a*3.14)*W*.31;y=lerp(H*.594,y,a)-sin(a*3.14)*H*.22}
 if(active===i&&t-touch<1&&!still){y-=sin((t-touch)*3.14)*unit*.18;rest=false}
 }
 let beat=still?.3:rest?.47+.36*sin(t*3+i):.54+.78*sin(t*(24+i*.94)+i*17);
 draw(c,pics[3],i%6,x,y,w,beat,angle,rest?.28:.34+.29*sin(t*2+i),quality);
 if(scene&&i<flyers.length){hit(i+3,x,y,w);hits[i+3].hidden=false}
 }
}
requestAnimationFrame(frame)
