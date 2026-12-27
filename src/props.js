import {T,Shape,pi,tau,group,shadow,canvas,texture,plane} from './geometry.js';
import {blossom} from './actors.js';
const yellow='#ffd526',orange='#fb9521',ivory='#fff8db',red='#f84038',brown='#68362a';
export function coin(s){
  s.cyl(0,0,-.018,.943,.943,.29,'#e78807',[pi/2],24);
  for(let j=0;j<20;j++){
    const a=j*tau/20;s.box(.918*Math.sin(a),.918*Math.cos(a),0,.083,.089,.24,'#ffce24',0,-a);
  }
  for(const d of [1,-1]){
    s.cyl(0,0,.142*d,.94,.94,.067,yellow,[pi/2],26);
    s.cyl(0,0,.176*d,.802,.802,.042,'#f19a0b',[pi/2],26);
    s.cyl(0,0,.20*d,.711,.711,.025,'#ffc817',[pi/2],26);
    s.star(.017,-.035,.235*d,.6,'#d97905',.086,.078);
    s.star(-.017,.041,.277*d,.596,'#fff072',.086,.068);
    for(const a of[-.99,-.61,-.24])s.box(.872*Math.sin(a),.872*Math.cos(a),.19*d,.24,.095,.025,'#fff9a4',.012,-a);
  }
}
export function duck(s){
  s.ball(0,.6,0,.915,.663,1.043,'#ffc214',null,16);
  s.ball(0,1.387,.401,.79,.756,.767,yellow,null,16);
  s.ball(0,.745,-.867,.52,.397,.53,'#ffbc1d',[.49]);
  s.ball(0,1.232,1.113,.469,.174,.415,'#f66414');
  s.ball(0,1.145,1.103,.38,.095,.317,'#cf4e14');
  for(const d of[-1,1]){
    s.ball(d*.388,1.527,1.064,.089,.127,.086,'#2d1c27');s.ball(d*.377,1.568,1.141,.026,.033,.023,ivory);
    s.ball(d*.549,1.316,.959,.109,.067,.057,'#ff8946',[0,d*.67,0]);
    s.ball(d*.805,.71,-.055,.232,.342,.641,'#ffdc37',[.23]);
  }
  s.rock(0,2.094,.317,.21,.308,.216,'#ffb823',.43,1);
}
function cloud(s){
  s.ball(0,0,0,.84,.74,.73,'#fffdff');s.ball(-.72,-.12,.042,.63,.541,.62,'#fcfdff');s.ball(.71,-.135,-.085,.692,.56,.61,'#e6f8ff');
}
function flower(s,n){
  const c=['#ff633e','#ff9adc','#fff7ef','#fcaf17'][n];
  s.rod(0,.12,0,.11,1.55,0,.074,'#37832e');
  for(const d of [-1,1])s.ball(.088+d*.291,.57+d*.12,0,.43,.164,.179,'#7fbe34',d*.55,8);
  blossom(s,.12,1.529,0,.78,c,n*.42);
}
function clock(s){
  for(const d of [-1,1]){
    s.rod(.55*d,1.935,0,.825*d,2.251,0,.071,brown);
    s.ball(d*.839,2.244,0,.554,.334,.36,red,-d*.51);
    s.rod(.68*d,.45,.046,.838*d,.107,.15,.127,brown);
  }
  s.cyl(0,1.24,0,1.104,1.104,.72,red,[pi/2],28);s.cyl(0,1.24,.378,.966,.966,.074,ivory,[pi/2],28);
  for(let i=0;i<12;i++){const a=i*tau/12;s.box(.807*Math.sin(a),1.24+.807*Math.cos(a),.43,.066,.152,.057,brown,0,-a)}
  s.rod(0,1.24,.47,-.4,1.5,.47,.069,brown);s.rod(0,1.24,.47,.063,1.9,.47,.064,brown);s.ball(0,1.24,.5,.135,.135,.063,orange);
}
function treasure(s){
  s.box(0,.49,0,2.5,1.12,1.6,'#994b24',.113);
  for(const y of[.11,.98])s.box(0,y,0,2.58,.17,1.69,yellow,.056);
  s.box(0,1.623,-.76,2.56,1.37,.52,'#77391d',.12,[-.33]);
  for(const d of[-1,1]){
    s.box(d*.88,.56,0,.185,1.128,1.725,orange,.075);s.box(d*.9,1.641,-.695,.18,1.51,.64,orange,.032,[-.33]);
  }
  s.box(0,.916,.893,.53,.46,.22,yellow,.08);s.box(0,.93,1.02,.12,.21,.03,brown);
  for(let j=0;j<16;j++)s.ball(.99*Math.sin(j*1.9),1.125+.22*Math.abs(Math.cos(j)),.61*Math.cos(j*3.9),.304,.27,.29,j%2?yellow:'#ffec5b',null,9);
}
function water(s){
  s.cyl(0,.023,0,2.35,2.52,.041,'#5fcbec',null,21);
  for(let j=0;j<6;j++)s.box(Math.sin(j*4.11)*1.41,.048,Math.cos(j*1.1)*1.51,.565,.011,.127,'#c6fbff');
}
function leaf(s){
  s.ball(0,.016,0,2.18,.14,.956,'#7cd247');s.rod(-2.36,.157,0,1.895,.157,.03,.055,'#448c37');
  for(const d of[-1,1])for(let i=0;i<3;i++)s.rod(-1.33+i*.938,.154,.0,-.85+i*.938,.154,d*.694,.038,'#45ab31');
}
function can(s){
  s.cyl(0,.99,0,.567,.56,1.92,'#f54d34');s.cyl(0,.97,0,.566,.574,1.18,'#fa6643');
  for(const v of [.064,1.936])s.cyl(0,v,0,.571,.574,.12,'#e2f2e7');
  s.cyl(0,2,0,.505,.53,.12,'#b0c1d3');s.star(0,1,.59,.45,yellow,.13);s.rod(.16,2,.19,.277,2.78,.26,.08,'#1c909a');s.rod(.277,2.78,.26,.75,2.94,.26,.08,'#1c909a');
}
function note(s){
  s.rod(.287,0,0,.287,.9,0,.095,'#512c71');s.ball(0,0,.03,.34,.26,.21,'#63298c',.35);s.box(.524,.917,0,.659,.248,.22,'#73349a',.09,-.24);
}
function book(s){
  s.box(0,0,0,3.41,2.589,.15,'#f5e5bb',.06);s.box(0,.8,.11,3.03,.08,.052,'#59323c');s.box(0,.22,.15,1.89,.74,.03,'#eba23d');s.box(-1.2,.22,.137,.375,.731,.033,'#9ca9a0');
  for(let i=0;i<5;i++)s.box(-.033,-.43-i*.135,.12,i===4?1.67:2.885,.067,.05,'#4e4651');
}
function whistle(s){s.cyl(0,0,0,.51,.51,.76,'#fed444',[pi/2]);s.torus(0,0,.41,.34,.056,'#e79018');s.box(.61,.24,0,.92,.51,.639,'#f2b327',.071);s.box(.389,.51,0,.27,.046,.386,brown)}
const make={coin,duck,clock,chest:treasure,can,note,water,leaf,cloud,book,whistle,
  dot:s=>s.ball(0,0,0,1,1,1,'#fff6c5',null,7),
  shine:s=>s.star(0,0,0,1,'#fff898',0,.12,4),
  ray:s=>s.star(0,0,0,1,'#ffab1a',0,.14,4),
  grass:s=>s.rock(0,0,0,.36,.82,.35,'#64c037',.35,1),
};
for(let j=0;j<4;j++)make['bloom'+j]=s=>flower(s,j);
const models=new Map();
export function propModel(id){
  if(!models.has(id)){
    const s=new Shape(),p=new T.Group();make[id](s);const m=s.mesh(p,['coin','duck','clock','bloom0','bloom1','bloom2','bloom3','chest'].includes(id),!['shine','dot','ray','cloud'].includes(id));
    m.geometry.userData.keep=true;models.set(id,m);
  }
  return models.get(id).clone();
}
export class Objects {
  constructor(root){this.root=root;this.entries={};this.used={}}
  clear(){for(const list of Object.values(this.entries))for(const item of list)item.visible=false;this.used={}}
  get(id,x,y,z,size=1,yaw=0,roll=0,tilt=0){
    const i=this.used[id]||0;
    const list=this.entries[id]??=[];
    if(!list[i]){list[i]=propModel(id);this.root.add(list[i])}
    const mesh=list[i];this.used[id]=i+1;mesh.visible=size>.005;
    mesh.position.set(x,y,z);mesh.rotation.set(tilt,yaw,roll,'YXZ');mesh.scale.setScalar(Math.max(.001,size));return mesh;
  }
}
