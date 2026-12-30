import {WebGLRenderer,Scene,PerspectiveCamera,BufferGeometry,Float32BufferAttribute,CanvasTexture,ShaderMaterial,Mesh,DoubleSide,LinearFilter} from 'three';
import {meshGrid,projectPoint} from './entrance-depth.js';

const vertexShader=`
varying vec2 vUV;
void main(){
 vUV=uv;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
}`;
const fragmentShader=`
uniform sampler2D plate;
varying vec2 vUV;
void main(){gl_FragColor=texture2D(plate,vUV);}
`;

// Browser-neutral textured mesh. GPU uses a true depth buffer; the
// Canvas fallback draws the same geometry back-to-front, with overlapping
// sub-pixel triangle edges. The rest of the site keeps its old renderer.
export class EntranceRenderer{
 constructor(source,aspect){
  this.source=source;this.aspect=aspect;
  this.software=meshGrid(14,24,aspect);this.sortTriangles();
  this.projected=[];
  const surface=document.createElement('canvas');
  try {
   const gl=surface.getContext('webgl2',{alpha:true,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
   if(!gl)return;
   this.renderer=new WebGLRenderer({canvas:surface,context:gl,alpha:true,antialias:false,preserveDrawingBuffer:true});
   this.renderer.setClearColor(0x05160e,0);
   this.scene=new Scene();this.camera=new PerspectiveCamera(50,1,.1,80);
   this.texture=new CanvasTexture(source);this.texture.minFilter=LinearFilter;this.texture.magFilter=LinearFilter;this.texture.generateMipmaps=false;
   const data=meshGrid(96,160,aspect),g=new BufferGeometry();
   g.setAttribute('position',new Float32BufferAttribute(data.pos,3));
   g.setAttribute('uv',new Float32BufferAttribute(data.uv,2));
   g.setIndex(data.indices);
   const m=new ShaderMaterial({uniforms:{plate:{value:this.texture}},vertexShader,fragmentShader,depthTest:true,depthWrite:true,side:DoubleSide});
   this.scene.add(new Mesh(g,m));
   surface.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true});
   surface.addEventListener('webglcontextrestored',()=>{this.lost=false});
  }catch{this.renderer=null;}
 }
 sortTriangles(){
  const m=this.software;
  this.tris=[];
  for(let i=0;i<m.indices.length;i+=3){
   const ids=m.indices.slice(i,i+3);
   this.tris.push({ids,z:ids.reduce((sum,id)=>sum+m.depth[id],0)/3});
  }
  this.tris.sort((a,b)=>b.z-a.z);
 }
 get backend(){return this.renderer&&!this.lost?'WebGL2':'Canvas 2D'}
 draw(c,p,w,h,dpr){
  const sx=p.ox-p.width/2,sy=p.oy-p.height/2;
  // A full plate beneath the depth mesh only fills the narrow overscan boundary.
  c.drawImage(this.source,sx,sy,p.width,p.height);
  if(this.renderer&&!this.lost){
   const r=this.renderer,cam=this.camera;
   const ratio=Math.min(dpr,1.45);
   const rw=Math.round(w*ratio),rh=Math.round(h*ratio);
   if(r.domElement.width!==rw||r.domElement.height!==rh)r.setSize(rw,rh,false);
   cam.fov=2*Math.atan(h/(2*p.height))*180/Math.PI;cam.aspect=w/h;
   cam.position.set(p.cx,p.cy,-p.travel);cam.updateProjectionMatrix();
   cam.projectionMatrix.elements[8]=1-2*p.ox/w;
   cam.projectionMatrix.elements[9]=2*p.oy/h-1;
   cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
   this.texture.needsUpdate=true;
   // Clear is transparent when compositing; on supported devices the mesh covers
   // the whole viewport within the permitted camera range.
   r.render(this.scene,cam);
   c.drawImage(r.domElement,0,0,w,h);return;
  }
  if(Math.abs(p.cx)+Math.abs(p.cy)+p.travel<.0005)return;
  this.drawSoftware(c,p,w,h);
 }
 drawSoftware(c,p,w,h){
  const m=this.software,sw=this.source.width,sh=this.source.height;
  const pts=[];
  for(let j=0;j<=m.rows;j++)for(let i=0;i<=m.cols;i++){
   const id=j*(m.cols+1)+i;
   pts[id]=projectPoint(i/m.cols,j/m.rows,m.depth[id],p,m.aspect);
  }
  const tw=sw/m.cols,th=sh/m.rows;
  for(const tri of this.tris){
   const [i,j,k]=tri.ids,A=pts[i],B=pts[j],C=pts[k];
   if(Math.max(A[0],B[0],C[0])<0||Math.min(A[0],B[0],C[0])>w||Math.max(A[1],B[1],C[1])<0||Math.min(A[1],B[1],C[1])>h)continue;
   const X=[i,j,k].map(n=>(n%(m.cols+1))*tw),Y=[i,j,k].map(n=>Math.floor(n/(m.cols+1))*th);
   const dx1=X[1]-X[0],dy1=Y[1]-Y[0],dx2=X[2]-X[0],dy2=Y[2]-Y[0],det=dx1*dy2-dx2*dy1;
   const a=((B[0]-A[0])*dy2-(C[0]-A[0])*dy1)/det,b=((B[1]-A[1])*dy2-(C[1]-A[1])*dy1)/det;
   const cc=((C[0]-A[0])*dx1-(B[0]-A[0])*dx2)/det,d=((C[1]-A[1])*dx1-(B[1]-A[1])*dx2)/det;
   const center=[(A[0]+B[0]+C[0])/3,(A[1]+B[1]+C[1])/3];
   c.save();c.beginPath();
   for(const p of [A,B,C]){const dx=p[0]-center[0],dy=p[1]-center[1],len=Math.hypot(dx,dy)||1;c.lineTo(p[0]+.9*dx/len,p[1]+.9*dy/len)}
   c.closePath();c.clip();c.transform(a,b,cc,d,A[0]-a*X[0]-cc*Y[0],A[1]-b*X[0]-d*Y[0]);
   const x0=Math.max(0,Math.min(...X)-3),y0=Math.max(0,Math.min(...Y)-3),x1=Math.min(sw,Math.max(...X)+3),y1=Math.min(sh,Math.max(...Y)+3);
   c.drawImage(this.source,x0,y0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);c.restore();
  }
 }
}
