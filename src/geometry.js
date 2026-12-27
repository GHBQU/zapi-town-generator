// A lightweight mesh builder. A static set or one moving body part becomes one draw call.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export {T};
export const pi=Math.PI,tau=2*pi, rad=pi/180;
export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
export const mix=(a,b,v)=>a+(b-a)*v;
export const soft=v=>clamp(v)**2*(3-2*clamp(v));
export const ramp=(t,a,b)=>soft((t-a)/(b-a));
export function rng(seed=5){let a=seed;return ()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296}}
export function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
export function texture(c){const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map}
export function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent?.add(g);return g}
const common=new T.MeshPhongMaterial({vertexColors:true,shininess:16,specular:0x121111});
const basic=new T.MeshBasicMaterial({vertexColors:true});
const rgbCache=new Map(), geoCache=new Map();
const RGB=s=>{if(!rgbCache.has(s))rgbCache.set(s,new T.Color(s));return rgbCache.get(s)};
const geo=(id,builder)=>{if(!geoCache.has(id))geoCache.set(id,builder());return geoCache.get(id)};
const vec=new T.Vector3(),nv=new T.Vector3(),nmat=new T.Matrix3(),tr=new T.Matrix4();
const p3=new T.Vector3(),s3=new T.Vector3(),qu=new T.Quaternion(),eu=new T.Euler();
const up=new T.Vector3(0,1,0);
function matrix(x,y,z,sx,sy,sz,r){
  if(r?.isQuaternion)qu.copy(r);
  else qu.setFromEuler(eu.set(r?.[0]||0,r?.[1]||0,typeof r==='number'?r:r?.[2]||0,'YXZ'));
  return tr.compose(p3.set(x,y,z),qu,s3.set(sx,sy,sz));
}
export class Shape {
  constructor(){this.p=[];this.n=[];this.c=[];this.i=[];this.mat=new T.Matrix4()}
  at(x,y,z,r,size,fn){
    const old=this.mat;
    this.mat=old.clone().multiply(matrix(x,y,z,size,size,size,r));
    fn(this);this.mat=old;return this;
  }
  add(g,m,col,shade=.08){
    m.premultiply(this.mat);nmat.getNormalMatrix(m);
    const p=g.attributes.position,n=g.attributes.normal,offset=this.p.length/3;
    const b=RGB(col);
    if(!g.boundingBox)g.computeBoundingBox();
    const {min,max}=g.boundingBox,range=(max.y-min.y)||1;
    for(let j=0;j<p.count;j++){
      vec.fromBufferAttribute(p,j);const s=1-shade*(max.y-vec.y)/range;
      vec.applyMatrix4(m);nv.fromBufferAttribute(n,j).applyNormalMatrix(nmat);
      this.p.push(vec.x,vec.y,vec.z);this.n.push(nv.x,nv.y,nv.z);this.c.push(s*b.r,s*b.g,s*b.b);
    }
    const ix=g.index?.array;
    if(ix)for(let j=0;j<ix.length;j++)this.i.push(offset+ix[j]);
    else for(let j=0;j<p.count;j++)this.i.push(offset+j);
    return this;
  }
  box(x,y,z,w,h,d,col,bevel=0,r){
    if(bevel){
      const id=[w,h,d,bevel].join(',');
      return this.add(geo(id,()=>new RoundedBoxGeometry(w,h,d,1,Math.min(bevel,w/2,h/2,d/2))),matrix(x,y,z,1,1,1,r),col,.12);
    }
    return this.add(geo('cube',()=>new T.BoxGeometry()),matrix(x,y,z,w,h,d,r),col);
  }
  ball(x,y,z,rx,ry,rz,col,r,seg=12){
    return this.add(geo('ball'+seg,()=>new T.SphereGeometry(1,seg,Math.max(6,Math.round(seg*.62)))),matrix(x,y,z,rx,ry,rz,r),col,.18);
  }
  rock(x,y,z,rx,ry,rz,col,r,detail=0){
    return this.add(geo('i'+detail,()=>new T.IcosahedronGeometry(1,detail)),matrix(x,y,z,rx,ry,rz,r),col,.19);
  }
  cyl(x,y,z,rt,rb,h,col,r,seg=12){
    const base=Math.max(rt,rb),a=rt/base,b=rb/base;
    return this.add(geo('c'+[a,b,seg].join(','),()=>new T.CylinderGeometry(a,b,1,seg)),matrix(x,y,z,base,h,base,r),col,.09);
  }
  torus(x,y,z,R,t,col,r,seg=24){
    return this.add(geo('t'+[R,t,seg].join(','),()=>new T.TorusGeometry(R,t,7,seg)),matrix(x,y,z,1,1,1,r),col);
  }
  rod(x,y,z,x2,y2,z2,width,col,seg=8){
    const e=new T.Vector3(x2-x,y2-y,z2-z),len=e.length();
    if(len<.00001)return this;
    return this.cyl((x+x2)/2,(y+y2)/2,(z+z2)/2,width,width,len,col,new T.Quaternion().setFromUnitVectors(up,e.normalize()),seg);
  }
  prism(x,y,z,points,d,col,r){
    const key='poly'+JSON.stringify(points),g=geo(key,()=>{
      const s=new T.Shape();points.forEach(([vx,vy],i)=>i?s.lineTo(vx,vy):s.moveTo(vx,vy));s.closePath();
      return new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false}).translate(0,0,-.5);
    });
    return this.add(g,matrix(x,y,z,1,1,d,r),col,.10);
  }
  star(x,y,z,r,col,rot=0,d=.07,arms=5){
    const pts=Array.from({length:arms*2},(_,i)=>{const a=pi/arms*i;return [Math.sin(a)*(i%2?.48:1),Math.cos(a)*(i%2?.48:1)]});
    return this.at(x,y,z,rot,r,()=>this.prism(0,0,0,pts,d/r,col));
  }
  mesh(parent,shadows=true,lit=true){
    if(!this.i.length)return null;
    const g=new T.BufferGeometry();
    for(const [name,arr] of [['position',this.p],['normal',this.n],['color',this.c]])g.setAttribute(name,new T.Float32BufferAttribute(arr,3));
    g.setIndex(this.i);g.computeBoundingSphere();
    const m=new T.Mesh(g,lit?common:basic);
    m.castShadow=shadows;m.receiveShadow=lit;
    parent.add(m);return m;
  }
}
export function disposeTree(g){
  const gs=new Set(),ms=new Set(),ts=new Set();
  g.traverse(m=>{if(m.geometry)gs.add(m.geometry);if(m.material&&!m.material.userData.keep&&m.material!==common&&m.material!==basic){ms.add(m.material);if(m.material.map&&!m.material.map.userData.keep)ts.add(m.material.map)}});
  for(const q of [...gs,...ts,...ms])if(!q.userData.keep)q.dispose();
  g.removeFromParent();g.clear();
}
let spot;
export function shadow(parent,x,z,rx,rz,opacity=.27,y=.019){
  if(!spot){const c=canvas(96,96),k=c.getContext('2d'),g=k.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'rgba(46,25,34,1)');g.addColorStop(.54,'rgba(49,30,40,.74)');g.addColorStop(.86,'rgba(49,30,40,.18)');g.addColorStop(1,'rgba(48,22,22,0)');k.fillStyle=g;k.fillRect(0,0,96,96);spot=texture(c);spot.userData.keep=true;}
  const m=new T.Mesh(new T.PlaneGeometry(2*rx,2*rz),new T.MeshBasicMaterial({map:spot,transparent:true,opacity,depthWrite:false}));m.rotation.x=-pi/2;m.position.set(x,y,z);parent.add(m);return m;
}
export function plane(parent,map,w,h,x,y,z,mask=.1,unlit=true){
  const opt={map,alphaTest:mask,side:T.DoubleSide};
  const m=new T.Mesh(new T.PlaneGeometry(w,h),unlit?new T.MeshBasicMaterial(opt):new T.MeshLambertMaterial(opt));
  m.position.set(x,y,z);parent.add(m);return m;
}
export function lights(scene,night=false,shadows=true){
  const sky=new T.HemisphereLight(night?0xc6d5ff:0xfffbfa,night?0xd59cd3:0xffdabd,night?1.84:1.71);
  scene.add(sky);
  const key=new T.DirectionalLight(night?0xffdbbb:0xfff2db,night?1.88:2.05);
  key.position.set(-7,11,9);key.castShadow=shadows;
  key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.6,far:46});key.shadow.camera.updateProjectionMatrix();key.shadow.bias=-.00045;key.shadow.normalBias=.038;key.shadow.radius=2;
  scene.add(key);scene.add(key.target);
  const rim=new T.DirectionalLight(night?0x88acff:0xfff6cc,night?2.9:1.55);
  rim.position.set(5,8,-9);scene.add(rim);
  const front=new T.DirectionalLight(night?0xffdbd0:0xe6f6ff,.6);front.position.set(4,4,10);scene.add(front);
  return key;
}
export function makeGL(){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;return renderer;
}
