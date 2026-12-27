import {T, Shape, mix, clamp, pi, tau, rad, plane, texture, canvas, shadow, group} from './geometry.js';
import motions from '../assets/motion.json';
const paint={
 mail:      ['#ffbd79','#603225','#3673cd','#234981','#f04433','#ffce41','#191e3b'],
 flower:    ['#ffc183','#a04124','#ff8ca8','#327d6b','#ef497a','#ffde67','#215644'],
 pilot:     ['#d9945b','#3f2533','#0fafa9','#145875','#ffad36','#ff6229','#18384e'],
 chef:      ['#ffbc84','#683e26','#fff0d8','#c74634','#ec6042','#ffca44','#633122'],
 music:     ['#c88051','#32203b','#a76aea','#492c80','#8b47eb','#67e5bc','#302344'],
 detective: ['#ffb07b','#402536','#ba7343','#784228','#3c997c','#f5af3b','#402438'],
 mayor:     ['#feb47d','#fff1d3','#273967','#14264f','#ec3640','#ffd45a','#18223c'],
};
const ink='#361e25',ivory='#fff8dc',cheek='#f78067';
const faceMap=new Map();
function faceTexture(name){
  if(faceMap.has(name))return faceMap.get(name);
  const c=canvas(512,336),p=c.getContext('2d');
  const dot=(x,y,rx,ry,color=ink,angle=0)=>{p.fillStyle=color;p.beginPath();p.ellipse(x,y,rx,ry,angle,0,tau);p.fill()};
  const line=(x,y,a,b,x2,y2,w=9,color=ink)=>{p.beginPath();p.moveTo(x,y);p.quadraticCurveTo(a,b,x2,y2);p.lineWidth=w;p.strokeStyle=color;p.lineCap='round';p.stroke()};
  for(const side of [-1,1]){
    const x=256+side*121,y=140;
    dot(x+side*32,208,46,20,'#f58769',side*-.10);
    for(let i=0;i<3;i++)line(x+side*33-22+i*17,208,x+side*33-19+i*17,203,x+side*33-16+i*17,198,3.5,'#ffc09b');
    if(name==='joy'||name==='laugh'||name==='wink'&&side===1){
      line(x-35,162,x,95,x+35,162,18);
      line(x-27,78,x,56,x+24,75,10,'#6a3828');
    }else if(name==='blink'||name==='sleep'){
      line(x-30,158,x,178,x+30,158,13);
    }else if(name==='sneeze'){
      line(x-side*25,148,x,135,x+side*31,121,14);line(x-side*25,148,x,159,x+side*31,177,14);
    }else if(name==='dizzy'){
      line(x-25,121,x,147,x+25,176,13);line(x-25,176,x,147,x+25,121,13);
    }else if(name==='rich'){
      p.save();p.translate(x,y);p.fillStyle='#ffcc21';p.strokeStyle=ink;p.lineWidth=8;p.beginPath();
      for(let j=0;j<10;j++){const r=j%2?27:58;p.lineTo(Math.sin(j*pi/5)*r,-Math.cos(j*pi/5)*r)}p.closePath();p.fill();p.stroke();p.restore();
    }else{
      const shock=name==='wow'||name==='worry';
      if(shock)dot(x,y,51,51,'#fff8e9');
      dot(x,y,shock?25:27,shock?34:42);
      dot(x-6,y-15,8.3,9.7,'#fffef4');dot(x+8,y+17,4.5,4.5,'#b87959');
      if(name==='serious')line(x-29,78-12*side,x,79,x+29,78+12*side,14);
      else if(name==='hmm')line(x-32,76-10*side,x,62-17*side,x+30,77-13*side,12,'#67392a');
      else if(name==='worry')line(x-side*39,58,x,88,x+side*30,78,12,'#643124');
      else line(x-29,shock?59:79,x,shock?36:65,x+24,shock?58:75,11,'#5e3027');
    }
  }
  if(name==='wow'||name==='talk'||name==='sleep'){
    dot(256,233,34,name==='wow'?44:26);dot(256,252,23,12,'#f5706c');
  }else if(name==='worry'||name==='dizzy')line(210,250,245,208,302,246,13);
  else if(name==='hmm'||name==='serious')line(220,231,254,241,292,229,12);
  else if(name==='whistle'){dot(249,229,21,18);dot(268,229,13,13);}
  else if(name==='smile'||name==='blink')line(190,210,255,288,322,210,15);
  else{
    p.save();p.beginPath();p.moveTo(172,202);p.bezierCurveTo(213,208,301,208,341,198);p.bezierCurveTo(321,315,197,322,172,202);p.closePath();p.fillStyle=ink;p.fill();p.clip();
    dot(269,288,60,34,'#fc6b64');p.fillStyle='#fffdf7';p.beginPath();p.roundRect(190,180,132,46,17);p.fill();p.restore();
    line(174,203,254,217,338,200,8);
  }
  const tex=texture(c);tex.userData.keep=true;faceMap.set(name,tex);return tex;
}
export function envelope(s,x,y,z,w,front=ivory,edge='#e59842'){
  s.at(x,y,z,0,w,()=>{
    s.box(0,0,0,1,.65,.11,front,.035);
    for(const d of [-1,1])s.rod(0,-.055,.066,d*.44,.255,.065,.032,edge);
    s.cyl(0,-.07,.072,.07,.07,.03,'#e84a32',[pi/2],10);
  });
}
export function blossom(s,x,y,z,r,pink='#ff6e81',rot=0){
  s.at(x,y,z,rot,r,()=>{
    for(let i=0;i<5;i++){const a=i*tau/5;s.ball(.52*Math.sin(a),.52*Math.cos(a),0,.35,.45,.21,pink,-a,8)}
    s.ball(0,0,.16,.38,.38,.22,'#ffd040',0,9);
  });
}
function headModel(id,palette){
  const [skin,hair,coat,trim,hat,accent]=palette,s=new Shape();
  const long=id==='flower'||id==='music';
  s.box(0,1.02,0,2.38,2.08,2.03,skin,.44);
  for(const d of [-1,1]){
    s.ball(d*1.2,.89,.05,.22,.29,.23,skin);
    s.ball(d*1.26,.89,.18,.12,.17,.1,cheek);
  }
  s.box(0,1.76,-.12,2.58,1.02,2.29,hair,.32);
  s.box(0,1.17,-.72,2.51,1.55,1.05,hair,.31);
  for(const d of [-1,1]){
    s.box(d*1.09,1.4,.37,.36,.89,.98,hair,.14,d*.08);
    s.box(d*1.14,1.58,.74,.41,.88,.48,hair,.13,d*.22);
    s.box(d*1.23,1.14,-.41,.34,.68,.54,hair,.11,d*-.17);
    if(long){
      s.box(d*1.14,.66,-.49,.67,1.48,.86,hair,.26,d*.14);
      s.ball(d*1.47,1.18,-.9,.68,.7,.7,hair);
      s.ball(d*1.58,.9,-.9,.49,.58,.58,hair);
      s.torus(d*1.29,1.4,-.5,.39,.11,accent,[1.24,0,0]);
    }
  }
  const locks=[[-.93,1.81,.55,.58,-.29],[-.53,1.9,.75,.61,-.34],[-.07,1.89,.62,.51,-.35],[.36,1.94,.57,.52,-.28],[.8,1.8,.7,.55,.37]];
  for(const [x,y,w,h,r]of locks){
    s.box(x,y,1.005,w,h,.33,hair,.105,r);
    if(id==='mail'||id==='chef')s.box(x-.08,y+.023,1.178,w*.48,.033,.017,'#925139',.007,r-.05);
  }
  if(id==='mail'||id==='pilot'){
    s.at(0,2.06,0,[.085,.018,-.045],1,()=>{
      s.box(0,.19,-.08,2.86,.86,2.54,hat,.38);
      s.box(0,-.09,.03,2.83,.27,2.57,id==='mail'?'#b82c23':'#be5c18',.125);
      s.box(0,-.08,1.15,2.75,.18,1.16,hat,.09,[-.012]);
      s.ball(0,.65,-.1,.18,.09,.18,accent);
      if(id==='mail'){
        s.box(0,.29,1.169,1.07,.55,.12,'#b42a1e',.06);envelope(s,0,.283,1.245,.75,'#fff9e3','#e5a138');
        for(const d of[-1,1]){
          s.box(d*.57,.327,1.24,.35,.082,.04,accent,.02,d*.19);
          s.box(d*.535,.192,1.24,.22,.076,.044,accent,.02,d*.19);
          s.cyl(d*1.4,-.06,.65,.08,.08,.12,accent,[0,0,pi/2]);
        }
      }else{
        s.box(0,.21,1.165,2.2,.18,.25,ink,.05);
        for(const d of [-1,1]){
          s.cyl(d*.59,.22,1.27,.48,.48,.25,trim,[pi/2],18);s.cyl(d*.59,.22,1.41,.36,.36,.1,'#63e6ed',[pi/2],16);
          s.box(d*.59-.09,.28,1.48,.095,.31,.04,ivory,.01,-.56);
          s.box(d*1.29,-.45,0,.34,1.1,.96,hat,.14);s.cyl(d*1.52,-.42,0,.37,.37,.2,trim,[0,0,pi/2]);
        }
      }
    });
  }else if(id==='chef'){
    s.box(0,2.18,-.04,2.7,.68,2.36,ivory,.22);
    s.box(0,2.08,-.04,2.74,.17,2.4,hat,.08);s.star(0,2.14,1.19,.24,accent);
    for(let i=-1;i<2;i++)s.ball(i*.86,2.63-(i?.08:0),-.17,.82,i?.66:.91,1.14,'#ffffff');
  }else if(id==='flower'){
    s.at(0,2.07,-.025,[.06,-.05,.1],1,()=>{
      s.cyl(0,0,0,1.88,1.94,.16,'#ffd767',null,22);
      s.cyl(0,.43,0,1.05,1.32,.88,'#ffc452',null,18);
      s.cyl(0,.25,0,1.28,1.34,.27,hat,null,18);
      blossom(s,.83,.23,1.18,.48,'#fffce9',-.14);blossom(s,.31,.17,1.35,.27,'#fa6988',.20);
    });
  }else if(id==='music'){
    s.torus(0,1.17,.03,1.48,.19,hat,null,22);
    for(const d of[-1,1]){
      s.cyl(d*1.38,.99,.25,.58,.58,.36,trim,[0,0,pi/2],16);
      s.cyl(d*1.64,.99,.25,.51,.51,.29,hat,[0,0,pi/2],16);
      s.cyl(d*1.80,.99,.25,.31,.31,.085,accent,[0,0,pi/2],16);
      s.star(d*.93,1.72,1.21,.235,accent,d*.22);
    }
    s.ball(.03,2.38,-.49,.8,.7,.85,hair);s.torus(0,2.23,-.47,.66,.11,accent,[pi/2]);
  }else if(id==='detective'){
    s.at(0,2.1,-.04,[.05,0,-.1],1,()=>{
      s.cyl(0,-.04,0,1.74,1.76,.16,trim,null,22);
      s.cyl(0,.39,0,1.02,1.27,.82,coat,null,14);
      s.cyl(0,.22,0,1.2,1.28,.24,hat,null,14);
      s.box(.85,.52,.79,.22,.78,.11,'#f0b25c',.055,-.55);
    });
    for(const d of[-1,1])s.torus(d*.563,.943,1.034,.376,.041,ink);
    s.box(0,.98,1.04,.37,.07,.04,ink);
  }else{
    s.cyl(0,.12+2,0,1.69,1.68,.15,'#1c2b48',null,20);
    s.cyl(0,2.66,0,1.2,1.1,1.05,'#253864',null,18);
    s.cyl(0,2.36,0,1.19,1.17,.3,hat,null,18);
    s.star(0,2.42,1.2,.29,accent);
    for(const d of[-1,1])s.ball(d*.27,.675,1.085,.37,.15,.12,'#fff7dd',d*.15);
  }
  return s;
}
function torsoModel(id,palette){
  const [skin,hair,coat,trim,hat,accent,pants]=palette,s=new Shape();
  s.box(0,-.015,0,1.97,1.96,1.23,coat,.16);
  s.box(0,-.865,0,1.99,.25,1.245,trim,.09);
  s.cyl(0,.947,0,.62,.64,.28,skin,null,12);
  for(const d of[-1,1]){
    s.box(d*.345,.76,.607,.56,.38,.133,id==='mail'?'#89bfff':ivory,.056,d*-.61);
    s.box(d*.73,.952,.02,.38,.115,.78,trim,.045);
  }
  for(let i=0;i<3;i++)s.cyl(0,.33-.39*i,.628,.057,.057,.065,accent,[pi/2]);
  if(id==='mail'||id==='detective'){
    s.box(-.535,.10,.605,.54,.49,.1,trim,.045);s.box(-.535,.26,.669,.59,.11,.055,'#8dc3fc',.027);
    envelope(s,-.542,.054,.667,.28,ivory,accent);
    s.box(.033,-.06,.676,.211,2.27,.11,'#86401f',.048,-.66);
    s.box(.39,.414,.745,.272,.165,.066,accent,.028,-.66);
    s.box(-.89,-.8,.505,.92,.84,.67,'#a55427',.125);s.box(-.89,-.64,.795,.94,.45,.22,'#d77d36',.081);
    s.box(-.89,-.84,.911,.18,.2,.08,accent,.026);s.box(0,.71,.736,.23,.37,.177,accent,.06);
  }else if(id==='flower'||id==='chef'){
    const color=id==='chef'?'#ede2cf':trim;
    s.box(0,-.273,.645,1.54,1.36,.135,color,.07);
    for(const d of [-1,1]){s.box(d*.58,.53,.675,.18,.92,.13,color,.023,-d*.18);s.ball(d*.554,.267,.76,.076,.076,.035,accent)}
    s.box(0,-.48,.746,.9,.59,.105,coat,.04);
    if(id==='flower')blossom(s,0,-.421,.83,.235,'#ffefbd');
    else for(const d of [-1,1])s.box(d*.2,.646,.77,.42,.29,.15,hat,.057,d*.34);
  }else if(id==='pilot'){
    s.box(0,.79,0,2.08,.38,1.38,accent,.145);
    s.box(-.44,.342,.776,.46,.92,.161,accent,.066,-.38);
    s.box(-.584,.047,.86,.468,.153,.041,hat,.02,-.38);
    s.box(.5,-.17,.61,.64,.54,.15,trim,.054);s.star(.51,-.138,.71,.22,ivory);
  }else if(id==='music'){
    s.box(0,.0,.61,1.33,1.5,.10,trim,.045);s.star(0,.04,.71,.5,accent,.16);
    for(const d of[-1,1])s.box(d*.72,-.02,.64,.13,1.53,.1,ivory,.033);
  }else if(id==='mayor'){
    s.box(0,.14,.67,.47,1.59,.11,ivory,.05);
    for(const d of[-1,1])s.box(d*.22,.591,.815,.45,.28,.14,hat,.047,d*.27);
    s.box(.028,-.04,.721,.3,2.4,.077,accent,.037,-.68);s.star(-.52,-.566,.80,.28,hat);
  }
  return s;
}
function armModel(d,p,id){
  const [skin,hair,coat,trim,hat,accent]=p,s=new Shape();
  s.box(d*.465,-.196,0,.91,1.45,1.082,coat,.15);
  s.box(d*.465,-.69,0,.943,.24,1.105,trim,.085);
  s.box(d*.465,-.516,0,.931,.117,1.083,accent,.038);
  s.box(d*.465,-1.094,.01,.879,.827,.952,skin,.174);
  s.box(d*.183,-1.06,.35,.395,.47,.36,skin,.133);
  if(id==='mail')s.box(d*.47,.16,.54,.55,.124,.034,'#ffca43',.016);
  return s;
}
function legModel(d,p,id){
  const [skin,hair,coat,trim,hat,accent,pants]=p,s=new Shape();
  s.box(0,-.758,0,.95,1.515,1.105,pants,.122);
  s.box(0,-1.26,0,.962,.28,1.111,trim,.08);
  s.box(0,-1.54,0,.89,.398,.995,ivory,.095);
  const shoe=id==='chef'?'#913e26':hat;
  s.box(0,-1.688,.104,.984,.47,1.335,shoe,.15);
  s.box(0,-1.906,.115,1.002,.194,1.362,'#fff4d7',.086);
  for(let i=0;i<2;i++)s.box(0,-1.538+i*.073,.69-i*.133,.562,.062,.125,ivory,.027);
  return s;
}
const coords=[ [0,3,0],[0,1.00,.043],[1,.5,0],[-1,.5,0],[.5,-1,0],[-.5,-1,0] ];
const pieces=new Map();
function models(id){
  if(!pieces.has(id)){
    const p=paint[id];
    const shapes=[torsoModel(id,p),headModel(id,p),armModel(1,p,id),armModel(-1,p,id),legModel(1,p,id),legModel(-1,p,id)];
    const base=new T.Group();pieces.set(id,shapes.map(s=>{const m=s.mesh(base);m.geometry.userData.keep=true;return m}));
  }
  return pieces.get(id);
}
export class Player {
  constructor(parent,id){
    this.root=group(parent);this.model=group(this.root);this.id=id;
    this.parts=[];
    for(const [j,b]of models(id).entries()){
      const g=group(j?this.parts[0]:this.model,...coords[j]);g.add(b.clone());this.parts.push(g);
    }
    this.face=plane(this.parts[1],faceTexture('happy'),2.077,1.363,0,.863,1.024,.17);
    this.face.material.side=T.FrontSide;
    this.shade=shadow(parent,0,0,2.37,1.32,.42,.033);
  }
  pose({x=0,y=0,z=0,size=1,yaw=0,wheel=0,lean=0,action='idle',face='happy',u=0,clock=0,shadowOn=true,moving=false,mirror=false,blink=0}){
    const seq=motions.motions[action].f;
    const offset=clamp(u)*(seq.length-1),a=Math.floor(offset),b=Math.min(seq.length-1,a+1);
    const value=k=>mix(seq[a][k],seq[b][k],offset-a)*.001;
    this.root.visible=true;
    this.root.position.set(x,y,z);this.root.scale.set(size*(mirror?-1:1),size,size);
    this.root.rotation.set(0,yaw*rad,wheel*rad,'YXZ');
    this.model.rotation.set(lean*rad,value(3),0,'YXZ');
    this.model.position.set(value(0),value(1),moving?value(2):0);
    for(let j=0;j<this.parts.length;j++){
      const k=4+j*3;
      this.parts[j].rotation.set(value(k),value(k+1),value(k+2),j<2?'YZX':'ZYX');
    }
    this.parts[0].position.y=3+.018*Math.sin(5*clock);
    this.parts[1].rotation.z+=.026*Math.sin(clock*3.05);
    if((clock+blink)%3.49>3.35&&['happy','smile'].includes(face))face='blink';
    this.face.material.map=faceTexture(face);
    this.shade.visible=shadowOn;
    this.shade.position.set(x,.035,z);this.shade.scale.setScalar(size*clamp(1+y*.045,.75,1.8));
    this.shade.material.opacity=.47*clamp(1-(y+value(1))*.13,.14,1);
    return this;
  }
  hide(){this.root.visible=this.shade.visible=false}
}
