import {T,Shape,clamp,pi,tau,rad,rng,shadow,group,canvas,texture,plane} from './geometry.js';
import {blossom} from './actors.js';
const chalk='#fff6cf',white='#fffbe9',rail='#64332b',wood='#a6572d',deep='#452638',glass='#468cba',red='#ef3e2e',yellow='#ffbd19',grass='#86c545';
const robin=['#ffe27d','#ff9875','#ffcc55','#6fd5c5','#ffbc97','#ffeea2'];
const roofs=['#e44521','#ea5924','#347db0','#d03b38','#dd5731','#eb7a2e'];
const flags=['#f74225','#ffcc1e','#1683ce','#fff4c8','#1ec898'];
const nightFlags=['#ff7643','#fff481','#fa5bb0','#99feff','#ffba41'];
function windowpane(s,x,y,z,w,h,night=false,shutters=true){
  const col=night?'#ffb942':glass;
  s.box(x,y,z,w+.31,h+.28,.18,rail);
  s.box(x,y,z+.11,w+.12,h+.14,.12,chalk);
  s.box(x,y,z+.19,w,h,.056,col);
  s.box(x,y,z+.22,.088,h,.056,chalk);
  s.box(x,y+h*.1,z+.22,w,.09,.056,chalk);
  s.box(x,y-h*.56,z+.07,w+.53,.16,.46,wood);
  if(shutters)for(const d of [-1,1]){
    s.box(x+d*(w*.5+.34),y,z+.076,.38,h+.14,.13,'#39867b');
    for(const v of [-1,1])s.box(x+d*(w*.5+.34),y+v*.31*h,z+.15,.39,.081,.056,'#256565');
  }
}
function roof(s,w,h,d,y,col,snow=false){
  const slope=Math.atan2(h,w/2),len=Math.hypot(w/2,h);
  for(const f of [-1,1]){
    const r=-f*slope,x=f*w/4;
    s.box(x,y+h/2,0,len+.67,.4,d+.88,rail,0,r);
    s.box(x,y+h/2+.17,0,len+.65,.34,d+.9,col,0,r);
    for(let n=0;n<5;n++){
      const q=(n+.12)/5;
      s.box(f*q*w/2,y+h*(1-q)+.36,0,.32,.15,d+.9,col,0,r);
    }
    s.box(x,y+h/2-.015,d/2+.48,len+.62,.29,.16,chalk,0,r);
    if(snow)s.box(x,y+h/2+.38,0,len+.88,.3,d+1.2,'#e3f7ff',.12,r);
  }
  s.box(0,y+h+.32,0,.57,.44,d+1.05,snow?'#eaf9ff':col,.085);
}
function shop(s,x,z,k,rot=0,opts={}){
  const {night=false,snow=false,level=1}=opts;
  const wall=robin[k%robin.length],rc=roofs[k%roofs.length],w=6.8,d=5.4,h=6.68+(k%3)*.35;
  s.at(x,0,z,[0,rot,0],level,()=>{
    s.box(0,h/2,0,w,h,d,wall);s.box(0,.31,0,w+.17,.62,d+.12,'#c67f50');
    s.prism(0,h,0,[[-w/2,0],[0,3.02],[w/2,0]],d,chalk);
    for(const side of[-1,1]){
      s.box(side*3.25,h/2,2.705,.31,h,.26,rail);
      s.box(side*1.43,h+1.17,2.74,.18,2.29,.15,wood,0,side*-.82);
      windowpane(s,side*1.65,h-1.56,2.74,1.35,1.67,night);
      s.box(side*1.65,h-2.47,3.18,1.96,.32,.42,wood);
      for(let i=0;i<5;i++){
        const xx=side*1.65+(i-2)*.35;
        s.rock(xx,h-2.22,3.2,.36,.31,.31,'#53ae38');
        s.ball(xx+.074,h-2.11,3.35,.185,.155,.17,i%2?'#f74c40':'#ffb22e',null,6);
      }
      windowpane(s,side*2.11,1.82,2.72,1.63,1.76,night,false);
      s.box(side*2.11,.68,2.93,2.05,.27,.37,rail);
      s.box(side*3.43,h/2,-2.57,.24,h,.24,rail);
      s.box(side*3.41,h/2,.0,.17,h,.23,rail);
    }
    s.box(0,h+.084,2.7,w,.28,.28,rail);s.box(0,h+1.17,2.74,.22,2.29,.16,wood);
    s.box(0,h-1.55,2.735,.19,3.05,.15,rail);
    s.box(0,3.58,0,w+.25,.38,d+.36,rail);
    s.box(0,1.377,2.78,1.792,2.75,.26,rail);s.box(0,1.33,2.97,1.53,2.66,.17,'#b95a27');
    s.box(0,1.86,3.1,1.1,1.12,.11,night?yellow:glass);
    s.box(0,1.86,3.17,.081,1.16,.09,chalk);s.box(0,1.86,3.17,1.15,.09,.09,chalk);
    s.ball(.53,.975,3.139,.105,.105,.11,yellow);s.box(0,.083,3.2,2.06,.166,1.11,'#bb8664');
    for(let i=0;i<11;i++){
      const xx=(i-5)*.574,c=i%2===0?(k%3===1?'#17887d':red):chalk;
      s.box(xx,3.41,3.39,.575,.135,1.68,c,0,[.362]);s.box(xx,3.016,4.155,.572,.375,.122,c,.052);
    }
    s.box(-1.82,h+1,0,1.0,3.25,.91,'#bd5932');s.box(-1.82,h+2.65,0,1.3,.37,1.22,snow?white:rail);
    roof(s,w,3.02,d,h,rc,snow);
    s.cyl(0,h+1.05,2.775,.607,.607,.16,rail,[pi/2],16);
    s.cyl(0,h+1.05,2.874,.442,.442,.09,night?yellow:glass,[pi/2],16);
    s.box(0,h+1.05,2.945,.082,.93,.05,chalk);s.box(0,h+1.05,2.945,.93,.082,.05,chalk);
  });
}
function tower(s,x,z,size=1,snow=false){
  s.at(x,0,z,null,size,()=>{
    s.box(0,6,0,3.62,12,3.58,'#ffdc87');
    for(const f of [-1,1])s.box(f*1.68,6,1.84,.31,12,.25,chalk);
    for(const y of [5.22,8.02,11.7])s.box(0,y,0,4.05,.4,3.99,rail);
    windowpane(s,0,6.7,1.86,1.36,1.62,false,false);
    s.cyl(0,9.92,1.968,1.49,1.49,.3,rail,[pi/2],24);s.cyl(0,9.92,2.153,1.32,1.32,.11,white,[pi/2],24);
    for(let i=0;i<12;i++){const a=tau*i/12;s.box(1.1*Math.sin(a),9.92+1.1*Math.cos(a),2.222,.09,.22,.044,rail,0,-a)}
    s.rod(0,9.92,2.32,-.49,10.26,2.32,.085,deep);s.rod(0,9.92,2.32,.31,10.73,2.32,.057,deep);
    s.cyl(0,9.92,2.37,.14,.14,.1,red,[pi/2]);
    s.box(0,11.96,0,4.4,.28,4.4,snow?white:red);
    s.cyl(0,13.97,0,.35,3.14,3.93,snow?'#3f86ab':red,[0,pi/4],4);
    s.rod(0,15.72,0,0,17.52,0,.087,rail);s.ball(0,16.1,0,.315,.315,.315,yellow);
    s.prism(.05,17.4,0,[[0,0],[1.87,-.48],[0,-.96]],.07,'#ff5326');
  });
}
function tree(s,x,z,n=1,flavor='green'){
  s.at(x,0,z,null,n,()=>{
    s.cyl(0,1.4,0,.16,.32,2.8,wood,null,7);
    if(flavor==='snow'||flavor==='spruce'){
      for(let i=0;i<3;i++){
        const y=2.54+i*1.38,r=2-i*.31;
        s.cyl(0,y,0,.1,r,3.06,'#198560',null,8);
        if(flavor==='snow')s.cyl(0,y+.41,0,.04,r*.91,2.74,'#effbff',null,8);
      }
    }else if(flavor==='palm'){
      s.cyl(0,3,0,.17,.23,3.8,wood);
      for(let i=0;i<7;i++)s.at(0,4.93,0,[0,i*.91,0],1,()=>{
        s.rock(1.37,.08,0,1.86,.42,.72,i%2?'#5bb929':'#17a365',.17);
        s.rock(2.41,-.25,0,.93,.27,.47,i%2?'#59a923':'#10916b',-.57);
        s.ball(.29,-.14,.08,.29,.32,.31,'#a9612a',null,7);
      });
    }else{
      const colors=flavor==='pink'?['#eb699b','#ff9eb7','#ffbfd1']:flavor==='orange'?['#ef8b21','#f9b22d','#ffcf49']:['#49a72c','#79c831','#98d93a'];
      s.rod(0,1.46,0,.97,2.65,.05,.153,wood);
      s.rock(0,3.11,0,1.65,1.92,1.55,colors[0],[.12,.37,.2],1);
      s.rock(-.67,3.63,.4,1.36,1.52,1.44,colors[1],[.49,.25,.1],1);
      s.rock(.85,3.56,.27,1.1,1.25,1.25,colors[1],[.21,.53,.6],1);
      s.rock(.12,4.67,.28,1.25,1.13,1.28,colors[2],[.44,0,.8],1);
    }
  });
}
function flowerbed(s,x,z,n=1,kind='box'){
  s.at(x,0,z,null,n,()=>{
    const H=kind==='box'?.69:.24;
    if(kind==='box'){
      s.box(0,.31,0,2.74,.62,1.05,'#ad5c2d');s.box(0,.604,0,2.9,.18,1.21,'#dc8440');
      for(const d of [-1,1])s.box(d*1.04,.29,.54,.15,.65,.09,rail);
    }
    for(let i=0;i<6;i++){
      const xx=(i-2.5)*.45;
      s.rock(xx,H+.14,0,.54,.49,.57,i%2?'#47a728':'#78c531');
      const col=['#ff5751',white,'#ffc322'][i%3];
      s.rod(xx,H+.27,.03,xx+.085,H+.655,i%2?.31:.11,.041,'#389437');
      blossom(s,xx+.04,H+.62+(i%2)*.16,i%2?.32:.21,.295,col,i*.8);
    }
  });
}
function lamp(s,x,z,night=false,h=1){
  s.at(x,0,z,null,h,()=>{
    const trim='#27415a';
    s.cyl(0,.15,0,.43,.55,.3,trim,null,8);s.cyl(0,.64,0,.19,.31,.91,trim,null,8);
    s.cyl(0,2.69,0,.101,.14,3.92,trim);s.cyl(0,1,0,.225,.234,.177,yellow);
    s.cyl(0,4.38,0,.41,.225,.32,trim);s.cyl(0,4.93,0,.53,.39,.96,night?'#ffca3a':'#ffe797',[0,pi/4],4);
    for(const d of [-1,1])s.rod(.273*d,4.45,.295,.389*d,5.43,.374,.062,trim);
    s.cyl(0,5.57,0,.16,.85,.4,trim,[0,pi/4],4);s.ball(0,5.91,0,.166,.205,.166,yellow);
  });
}
function bunting(s,z,base,drop,n=23,light=false){
  const coords=i=>[24*(i/n-.5),base-drop*Math.sin(pi*i/n),z];
  for(let j=0;j<n;j++){
    const a=coords(j),b=coords(j+1),[x,y]=coords(j+.5),r=Math.atan2(b[1]-a[1],b[0]-a[0]);
    s.rod(...a,...b,.04,light?'#e7a060':rail,6);
    if(light){
      s.cyl(x,y-.21,z,.1,.13,.4,'#784130',null,8);
      s.ball(x,y-.609,z,.367,.49,.367,nightFlags[j%5]);
      s.cyl(x,y-1.1,z,.15,.075,.18,yellow);
    }else{
      s.prism(x,y,z,[[-.405,0],[0,-.92],[.405,0]],.048,flags[j%5],r);
      s.box(x,y,z,.86,.091,.073,white,0,r);
    }
  }
}
function fence(s,x,z,n,k=0,color='#f3c877',b=.93){
  s.at(x,0,z,[0,k],b,()=>{
    for(let j=0;j<n;j++){
      s.box(j*.8,.79,0,.494,1.52,.16,color);
      s.prism(j*.8,1.55,0,[[-.247,0],[0,.254],[.247,0]],.16,color);
    }
    for(const y of [.46,1.25])s.box((n-1)*.4,y,-.12,n*.8,.195,.15,wood);
  });
}
function ground(s,place,rand){
  const isBay=place==='bay',snow=place==='snow',night=place==='night',park=place==='park',farm=place==='farm';
  const base=isBay?'#28c5d8':snow?'#e7f5ff':night?'#655788':farm?'#b5cc37':grass;
  s.box(0,isBay?-1.2:-.282,0,170,.48,150,base);
  if(isBay){
    for(let j=0;j<35;j++){
      const co=['#e8a557','#f3ba69','#d79a55','#edac5a'][Math.floor(rand()*4)];
      s.box(0,-.165,11-j*.71,12.55,.33,.688,co);
      for(let k=0;k<3;k++)s.box((rand()-.5)*11.5,.004,11-j*.71+rand()*.39-.19,.47+rand()*.74,.008,.031,'#ba783c');
      for(const d of [-1,1])s.cyl(d*5.77,.008,11-j*.71,.055,.055,.013,rail,null,6);
    }
    for(let j=0;j<210;j++)s.box((rand()-.5)*70,-.942,-rand()*37,rand()*3+.36,.055,.132+rand()*.3,j%3?'#86f4ec':'#2aa6c4');
    return;
  }
  const tiles=night?['#a28ab0','#9581ac','#827da6','#9e91bc']:snow?['#d4ebfa','#e4f7ff','#cde7f3','#e8f6ff']:park?['#ffe09e','#f6c489','#ffd591','#f6cc99']:farm?['#f0b96d','#fcc774','#febd5f','#ffcf82']:['#ffd68b','#ecc387','#ffd48d','#f5ca8a','#f6bc73'];
  const width=park?3:farm?2:5;
  s.box(0,-.072,0,width*3.6+.9,.092,45,tiles[1]);
  for(let j=0;j<33;j++){
    const z=9.36-j*.968;
    for(let i=-width;i<=width;i++){
      const x=1.81*i+(j%2)*.905-.47;
      s.box(x,-.06,z,1.786,.12,.945,tiles[Math.floor(rand()*tiles.length)]);
      if(rand()<.27)s.box(x+rand()*.65-.35,.002,z+rand()*.3,.16+rand()*.21,.004,.088,tiles[0]);
    }
  }
  if(park||farm){
    for(const d of[-1,1]){
      for(let j=0;j<26;j++){
        const z=7-j*1.04;
        s.box(d*(width+.57)*1.81,.048,z,.29,.177,.997,chalk);
        for(let k=0;k<4;k++){
          const x=d*((width+.7)*1.81+rand()*7.5),h=.15+rand()*.3;
          s.rock(x,h*.37,z,.09,h,.135,'#649d21',rand()-.5);
          if(k%3===0)s.ball(x,h,z,.127,.12,.12,k?'#ff8748':white,null,7);
        }
      }
    }
  }
}
function horizon(s,place,rand){
  const night=place==='night',snow=place==='snow',bay=place==='bay';
  for(let i=0;i<18;i++){
    const x=(i-9)*5.7,r=3+5*rand(),z=(i%2?-40:-51)+rand()*3;
    const c=night?'#46437a':snow?'#89badb':bay?'#71bfa3':i%2?'#70bd77':'#74c99d';
    if(snow){s.cyl(x,r,z,0,11,2*r+7,c,null,7);s.cyl(x,r*2+1,z,0,4,5,white,null,7)}
    else s.rock(x,-2.27,z,10.57,(bay?.56:1)*(9+r),9,c,[rand()*.3,rand(),rand()*.5],1);
  }
}
function funwheel(parent,animate,x,y,z,R){
  const s=new Shape(),sp=group(parent,x,y,z),ring=new Shape(),seat=new Shape();
  for(const d of [-1,1]){
    s.rod(x,y,z+.29,x+R*.52*d,-.04,z+.29,.21,'#ec534c');
    s.rod(x,y,z-.29,x+R*.52*d,-.04,z-.29,.21,'#c84b48');
    s.rod(x+R*.32*d,0,z+.35,x+R*.32*d,0,z-.36,.3,white);
    ring.torus(0,0,d*.32,R,.138,'#ef4b53',null,42);
    ring.torus(0,0,d*.32,R-.71,.092,white,null,42);
  }
  s.cyl(x,y,z+.64,.97,.97,.41,yellow,[pi/2]);s.star(x,y,z+.9,.68,red);
  const seats=[];
  for(let i=0;i<12;i++){
    const a=i*tau/12,dx=R*Math.sin(a),dy=R*Math.cos(a);
    ring.rod(0,0,0,dx,dy,0,.082,white);
    ring.ball(dx,dy,.49,.17,.17,.17,yellow,null,8);
    const g=group(sp,dx,dy,0);seats.push(g);
    const m=new Shape(),c=flags[i%5];
    m.rod(0,0,0,0,-.5,0,.08,rail);m.box(0,-.64,0,1.68,.25,1.43,c,.111);m.box(0,-1.18,0,1.27,1.02,1.1,'#64bad5',.08);
    m.box(0,-1.69,0,1.5,.68,1.28,c,.12);m.box(0,-1.025,.58,.1,.69,.12,white);m.mesh(g,false);
  }
  ring.mesh(sp,false);s.mesh(parent,false);
  animate.push(t=>{sp.rotation.z=t*.14;seats.forEach(g=>g.rotation.z=-t*.14)});
}
function windmill(s,parent,animate,x,z){
  s.cyl(x,4.8,z,1.9,2.88,9.6,'#ffe3b1',null,10);s.cyl(x,10.58,z,.34,2.72,2.91,red,null,10);
  s.cyl(x,5.47,z,2.91,2.93,.31,rail);s.cyl(x,.32,z,2.92,2.95,.63,wood);
  windowpane(s,x,3.86,z+2.53,1,1.5);
  const axle=group(parent,x,8.66,z+2.82),blade=new Shape();
  blade.cyl(0,0,.205,.53,.53,.56,wood,[pi/2]);blade.cyl(0,0,.522,.31,.31,.12,yellow,[pi/2]);
  for(let j=0;j<4;j++)blade.at(0,0,0,j*pi/2,1,()=>{
    blade.box(0,3,0,.178,6.42,.175,rail);blade.box(.72,3.66,0,1.32,4.73,.085,white);
    blade.box(1.42,3.66,0,.161,4.83,.116,wood);
    for(let i=0;i<6;i++)blade.box(.73,1.31+.938*i,.082,1.45,.135,.1,wood);
  });
  blade.mesh(axle,false);animate.push(t=>{axle.rotation.z=.5+t*.45});
}

function sailboat(s,x,z,n,flip=1){
  s.at(x,-.9,z,[0,-.3,0],n,()=>{
    s.prism(0,.1,0,[[-2,.2],[-1.18,-.2],[1.4,-.2],[2.1,.51],[-2,.51]],1,'#eb603a');
    s.box(0,.65,0,4.3,.16,1.21,white);s.rod(-.22,.66,0,-.22,4.92,0,.065,wood);
    s.prism(-.05,.9,0,[[0,0],[1.92,0],[0,3.71]],.09,white);s.prism(-.42,.88,0,[[0,0],[-1.39,0],[0,2.7]],.1,'#ffd542');
    s.prism(-.22,4.93,0,[[0,0],[0,-.61],[1.13,-.32]],.09,red);
  });
}
function dock(s,parent,animate){
  for(const d of[-1,1]){
    for(let i=0;i<5;i++){
      const z=-.21-i*3.31;
      s.cyl(5.72*d,.32,z,.29,.36,2.6,'#9d5e39',null,9);
      for(let j=0;j<3;j++)s.cyl(5.72*d,1.262+j*.091,z,.329,.329,.076,chalk,null,9);
      if(i>0){
        const x=5.72*d;
        s.rod(x,1.44,z,x,1.03,z+1.66,.09,'#b57b39');s.rod(x,1.03,z+1.66,x,1.44,z+3.31,.09,'#b57b39');
      }
    }
    tree(s,d*6.36,-5.98,1.13,'palm');
    s.box(d*4.66,.59,-5.96,1.24,1.22,1.5,wood);s.box(d*4.66,.59,-5.224,.204,1.48,.156,'#e2a653',0,.82);
    s.torus(d*4.667,1.03,-4.86,.82,.17,red,[0,d*-.29,.02]);
    for(let j=0;j<4;j++)s.ball(d*4.667+.78*Math.sin(j*pi/2),1.03+.82*Math.cos(j*pi/2),-4.86+d*.227*Math.sin(j*pi/2),.211,.218,.17,white);
  }
  const x=5.5,z=-22;
  s.rock(x,-.9,z,6.98,2.18,5.71,'#8bb77c',null,1);
  for(let j=0;j<6;j++)s.cyl(x,2+j*1.66,z,2.4-(j+1)*.168,2.4-j*.168,1.66,j%2?white:red,null,14);
  s.cyl(x,11.42,z,2.023,2.023,.38,deep);s.cyl(x,12.53,z,1.37,1.37,2.2,'#ffe99a');
  for(let j=0;j<8;j++)s.rod(x+1.37*Math.sin(j*pi/4),11.44,z+1.37*Math.cos(j*pi/4),x+1.37*Math.sin(j*pi/4),13.61,z+1.37*Math.cos(j*pi/4),.108,deep);
  s.cyl(x,14.12,z,.31,2.07,1.42,red);s.cyl(x,15.18,z,.097,.097,1.78,rail);s.ball(x,16.06,z,.22,.22,.22,yellow);
  for(let i=0;i<3;i++){
    const boat=group(parent,[-4.7,-10.45,10][i],0,[-16.4,-26,-18][i]),g=new Shape();
    sailboat(g,0,0,[1.17,1.76,1.4][i]);g.mesh(boat,false);
    animate.push(t=>{boat.position.y=Math.sin(t*2.24+i*2)*.153;boat.rotation.z=Math.cos(t*1.88+.6*i)*.081});
  }
}
function train(s,x,z){
  s.at(x,0,z,null,1,()=>{
    for(let j=0;j<3;j++){
      const xx=-j*8.6;
      s.box(xx,1.52,0,8.49,.84,3.56,'#924030');
      for(const d of [-1,1]){
        s.cyl(xx+d*2.31,1.01,1.59,1,1,.56,deep,[pi/2],16);
        s.cyl(xx+d*2.31,1.01,1.916,.77,.77,.135,red,[pi/2],16);
        s.cyl(xx+d*2.31,1.01,2.01,.24,.24,.126,yellow,[pi/2]);
      }
      s.box(xx,1.024,2.03,4.7,.23,.12,wood);
      if(j){
        s.box(xx,3.33,0,8.16,3.5,3.3,'#1b775b');s.box(xx,4.95,0,8.39,.32,3.45,white,.15);
        for(let i=0;i<4;i++)windowpane(s,xx-2.93+i*1.92,3.75,1.63,1.105,1.16,true,false);
      }else{
        s.cyl(1.58,2.9,0,1.33,1.33,5.58,'#d3342e',[0,0,pi/2],18);
        for(let i=0;i<3;i++)s.cyl(1.04+i*1.42,2.9,0,1.41,1.41,.23,'#f8ac35',[0,0,pi/2],18);
        s.box(-2.43,3.45,0,3.54,4.25,3.24,'#b52426');s.box(-2.43,5.68,0,4.1,.33,3.82,white,.1);
        windowpane(s,-2.48,4.39,1.63,1.7,1.32,true,false);
        s.cyl(2.9,4.63,0,.58,.4,1.74,deep);s.cyl(2.9,5.6,0,.72,.72,.31,deep);
      }
    }
  });
}
function balloon(s,x,y,z,scale,colors){
  s.at(x,y,z,null,scale,()=>{
    for(let i=0;i<10;i++){
      const t=i*tau/10;
      s.ball(.99*Math.cos(t),0,.99*Math.sin(t),1.032,2.06,1.04,colors[i%2],null,9);
    }
    s.cyl(0,-1.63,0,1.39,.529,1.43,colors[0]);s.cyl(0,-2.37,0,.65,.62,.19,yellow);
    for(const d of [-1,1])s.rod(.52*d,-2.32,0,.425*d,-3.29,0,.054,rail);
    s.box(0,-3.43,0,1.06,.68,.85,wood,.12);s.box(0,-3.08,0,1.22,.14,.99,'#e7a440');
  });
}
function clouds(s,x,y,z,n){
  s.at(x,y,z,null,n,()=>{
    for(const [a,b,r]of [[-2.9,.12,1.28],[-1.6,.56,1.91],[.21,1.153,2.25],[2.04,.27,1.72],[3.24,-.18,1.06]]){
      s.ball(a,b,0,r,r*.91,r,'#fffdf7',null,10);
    }
    s.box(.12,-.55,0,7.6,1.26,2.4,'#fffdf7',.62);
  });
}
function sign(parent,x,y,z,txt,color='#ffea89',width=5.4){
  const c=canvas(640,160),p=c.getContext('2d');
  p.fillStyle='#6c3326';p.fillRect(0,0,640,160);p.fillStyle=color;p.fillRect(9,9,622,142);
  p.fillStyle='#693026';p.font='900 110px Town, sans-serif';p.textAlign='center';p.textBaseline='middle';p.fillText(txt,320,80,586);
  return plane(parent,texture(c),width,width/4,x,y,z);
}
function stall(s,x,z,c){s.at(x,0,z,null,1,()=>{
  for(const d of [-1,1])s.box(2.1*d,2.31,0,.19,4.62,.24,rail);
  s.box(0,.79,0,4.86,1.58,2.28,wood);s.box(0,1.54,0,5.08,.24,2.51,chalk);
  for(let i=0;i<6;i++){
    const xx=(i-2.5)*.815;
    s.box(xx,4.34,0,.827,.28,3.69,i%2?chalk:c,0,[.055]);s.box(xx,3.91,1.77,.814,.67,.11,i%2?chalk:c,.05);
    s.rod(xx,1.64,.19,xx-.18,3.28,.11,.033,'#f5cc91');
    for(let j=0;j<3;j++)s.ball(xx-.18+j*.053,3.015-.37*j,.135,.218,.24,.205,i%2?red:yellow,null,8);
  }
})}
export function makeSet(scene,id){
  const root=group(scene),animate=[],s=new Shape(),env=new Shape(),rand=rng(448);
  const night=id==='night',snow=id==='snow',farm=id==='farm',bay=id==='bay',park=id==='park';
  // Sky and atmospheric perspective use the same palette, with an independent night rig.
  scene.fog=new T.Fog(night?'#69498c':snow?'#c6eeff':'#b7e8f3',night?10:12,night?56:65);
  const sky=new T.Mesh(new T.SphereGeometry(126,28,14),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{high:{value:new T.Color(night?'#2b2374':snow?'#338ad7':park?'#22a9f6':'#14a4f9')},low:{value:new T.Color(night?'#ff8b97':snow?'#daf5ff':'#baf6ff')}},
    vertexShader:'varying vec3 worldPos; void main(){vec4 p=modelMatrix*vec4(position,1.0);worldPos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`varying vec3 worldPos;uniform vec3 high;uniform vec3 low;
    void main(){float u=clamp(normalize(worldPos-cameraPosition).y*1.85+.09,0.,1.);gl_FragColor=vec4(mix(low,high,1.-pow(1.-u,2.2)),1.);
    #include <colorspace_fragment>
    }`}));root.add(sky);
  ground(s,id,rand);horizon(s,id,rand);
  if(!night){
    for(let i=0;i<13;i++){
      const g=group(root),sh=new Shape(),x=i%2?8+rand()*32:-(6+rand()*29),y=8.76+rand()*22,z=-22-rand()*21;
      clouds(sh,x,y,z,.56+rand()*1.28);sh.mesh(g,false,false);animate.push(t=>g.position.x=.082*t);
    }
    clouds(env,-8.28,14.47,-22.7,1.023);clouds(env,8.81,17.84,-25.94,1.36);
    const hot=group(root,park?6.4:-4.73,park?14.1:14.18,-24),h=new Shape();
    if(!snow){balloon(h,0,0,0,park?.91:.69,park?['#ff805a','#fff8c5']:['#f74937','#ffdc4a']);h.mesh(hot,false);animate.push(t=>{hot.position.y=14.18+Math.sin(1.04*t)*.39;hot.position.x=(park?6.4:-4.73)+Math.sin(.6*t)*.6})}
  }else{
    env.ball(-5.25,17.54,-28,2.3,2.3,2.3,'#fff3af',null,20);
    for(let i=0;i<95;i++)env.star(rand()*48-24,6+rand()*27,-32,.07+.114*rand(),white,0,.03,4);
  }
  if(bay)dock(s,root,animate);
  else if(park){
    funwheel(root,animate,-3.5,9.1,-17.45,7.16);
    stall(s,5.3,-8,'#ef4d77');stall(s,-6,-9,'#209ecd');
    for(const d of[-1,1]){
      tree(s,d*6,-4,1.28,'pink');tree(s,d*7.55,-8,1.68,'green');
      flowerbed(s,d*3.89,-3.03,.91);lamp(s,d*4.7,-6.04,false,1.12);
      fence(s,d*3.51,-4,11,pi/2,white);
      for(let j=0;j<4;j++){
        const xx=d*(3.32+rand()*1.23),y=3.96+rand()*2.02;
        s.rod(d*3.85,.27,-5,xx,y,-4.91,.02,rail,5);
        s.ball(xx,y,-4.94,.49,.657,.48,flags[j]);
      }
    }
    shop(s,4.39,-20.4,3,0,{level:.91});bunting(s,-12,11.55,2.08);
  }else if(farm){
    windmill(s,root,animate,3.73,-15.26);shop(s,-5,-14,0,.05,{level:.98});
    for(const d of[-1,1]){
      fence(s,d*4.07,-1,15,pi/2,'#fff1c9');flowerbed(s,3.78*d,-4,.86,'field');
      tree(s,d*5.67,-3.33,1.11,d>0?'orange':'green');tree(s,d*6.71,-8.66,1.16);
      for(let k=0;k<42;k++){
        const x=d*(4.61+rand()*4.82),z=-rand()*11,h=rand()*.54+.67;
        s.rod(x,0,z,x+.25,h,z,.063,'#d68e21',5);s.rock(x+.298,h,z,.22,.4,.21,yellow,-.36);
      }
      for(let j=0;j<8;j++){
        const x=d*(3.5+rand()*1.57),z=-.67-j*1.037,h=.69+rand()*.61;
        s.rod(x,0,z,x,h,z,.056,'#548b2c',6);blossom(s,x,h,z,.42,'#ffb728',j*.5);s.ball(x,h,z+.1,.2,.2,.1,wood);
      }
    }
  }else if(snow){
    tower(s,-3.9,-20.1,1.014,true);shop(s,3.67,-16,3,-.08,{level:1.16,snow:true,night:true});
    const trainG=group(root,6,0,-10.15),body=new Shape();train(body,0,0);body.mesh(trainG,false);animate.push(t=>{trainG.position.x=6+.26*t});
    for(const d of[-1,1]){
      tree(s,d*4.9,-4.46,1.248,'snow');tree(s,d*7.99,-6,1.63,'snow');lamp(s,d*3.86,-3.11,true,1.28);
      s.ball(d*3.74,.84,-5.55,.957,1.02,.99,white);s.ball(d*3.74,2.07,-5.55,.76,.8,.79,white);
      for(const e of[-1,1])s.ball(d*3.74+e*.285,2.16,-4.831,.076,.084,.084,deep);
      s.cyl(d*3.74,2,-4.53,.04,.165,.67,'#fb8425',[pi/2]);s.cyl(d*3.74,2.7,-5.55,.95,.97,.183,red);
      s.cyl(d*3.74,2.965,-5.55,.51,.677,.556,red);
    }
    sign(root,3.47,5.77,-5.428,'雪松车站');bunting(env,-15,12.44,2.5,21,true);
  }else if(night){
    for(let i=-2;i<=2;i++)shop(s,i*7.12,-16.72,i+2,0,{level:1.04,night:true});
    for(const d of [-1,1]){
      stall(s,d*4.07,-6.01,d>0?'#f94742':'#178ec2');lamp(s,3.73*d,-2.32,true,1.18);
      stall(s,d*6.44,-10.32,d>0?'#308eb1':'#fa9043');tree(s,d*6.76,-4.29,1.62,'pink');
      if(d>0)sign(root,d*4.37,5.063,-5.043,'星光夜市','#fcbd4c',4.58);
      for(let j=0;j<4;j++){
        env.ball(d*(3.93+j*.67),3.266+j*1.28,-2.32-j*.57,.436,.477,.436,j%2?'#ff6040':'#ffb731');
      }
    }
    bunting(env,-3.59,12.27,3.66,18,true);bunting(env,-10.22,10.22,2.42,24,true);
  }else{
    tower(s,4.04,-20.4,1.0);
    shop(s,-3.85,-17.66,0,.042,{level:1.11});
    shop(s,10.09,-18.3,3,-.16,{level:1.12});
    shop(s,-10.9,-15.24,1,.17,{level:1.12});
    for(const d of [-1,1]){
      shop(s,d*8.4,-7.2,d>0?5:3,-d*.54,{level:1.03});
      tree(s,d*4.91,-5.52,1.22,d>0?'green':'green');tree(s,3.78*d,-11,1.11,d>0?'orange':'green');
      lamp(s,d*3.787,-4.46,false,1.089);
      flowerbed(s,d*4.272,-2.19,1.048);
      flowerbed(s,d*4.48,-6.02,.97);
      tree(s,d*6.85,-.65,1.55);flowerbed(s,d*3.73,.45,.78,'field');
    }
    bunting(s,-6.92,11.41,2.73,21);
  }
  s.mesh(root,true);env.mesh(root,false,false);
  // The sun lights both the character and the ground. Plant shadows keep thin props grounded.
  if(!bay)for(const d of [-1,1]){shadow(root,d*4.51,-4,2.56,2.07,.25);shadow(root,d*4.011,-1.95,1.88,.81,.245)}
  return {root,animate:t=>animate.forEach(fn=>fn(t))};
}
