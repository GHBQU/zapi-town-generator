import {T,clamp,pi,tau,rad,mix,soft,ramp,group,disposeTree,lights,makeGL,canvas} from './geometry.js';
import {Player} from './actors.js';
import {Objects} from './props.js';
import {makeSet} from './world.js';
import {cast,locate} from './story.js';
import {lettering} from './titles.js';

const wave=Math.sin,cos=Math.cos;
const mod1=v=>v-Math.floor(v);
const fast=v=>1-Math.pow(1-clamp(v),3);
const jump=v=>Math.sin(pi*clamp(v));
const pop=u=>{const t=clamp(u)-1;return 1+2.51*t*t*t+1.51*t*t};
const ruleMoves={gold:['laugh','laugh','rich','up'],sky:['sneeze','sneeze','wow','fly'],clone:['clap','clap','wow','dance'],giant:['deny','proud','wow','shock'],mini:['jump','jump','worry','shock'],duck:['whistle','whistle','wow','up'],flip:['sneeze','sneeze','wow','fly'],bloom:['wave','wave','joy','dance']};
const living=['happy','joy','wink','smile'];
const reactions=['wow','worry','talk','rich'];

export class Movie {
  constructor(screen,renderer=null){
    this.gl=renderer||makeGL();this.screen=screen;this.out=screen.getContext('2d',{alpha:false});
    this.scene=new T.Scene();this.camera=new T.PerspectiveCamera(46.5,9/16,.09,226);
    this.stage=group(this.scene);this.props=new Objects(this.stage);
    this.actors={};this.used={};this.set=null;this.light=null;this.lastScene='';
    this.elapsed=0;this.gl.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();this.lost=true});
    this.gl.domElement.addEventListener('webglcontextrestored',()=>{this.lost=false;this.onRestore?.()});
  }
  world(id){
    if(this.lastScene===id)return;
    if(this.set){disposeTree(this.set.root);this.key.shadow.dispose();this.scene.remove(...this.scene.children.filter(q=>q!==this.stage))}
    this.set=makeSet(this.scene,id);this.key=lights(this.scene,id==='night');this.lastScene=id;
  }
  resize(w){
    const h=w*16/9;
    if(this.gl.domElement.width!==w)this.gl.setSize(w,h,false);
    if(this.screen.width!==w){this.screen.width=w;this.screen.height=h}
  }
  player(id,p){
    const all=this.actors[id]??=[],idx=this.used[id]||0;
    if(!all[idx])all[idx]=new Player(this.stage,id);
    this.used[id]=idx+1;
    return all[idx].pose({u:this.b.u,clock:this.elapsed,blink:idx*.72,...p});
  }
  people(id,n=2,opt={}){
    for(let j=0;j<n;j++){
      const side=j%2===0?-1:1,idx=(this.plan.story.actor+j+1)%cast.length;
      this.player(id||cast[idx].id,{x:(j<2?2.834:1.658)*side,z:j<2?-1.35:-4.54,size:j<2?.728:.71,yaw:(-23+6*wave(this.elapsed))*side,action:['look','wave','think','dance'][j%4],face:living[j%4],u:mod1(this.b.u+.32*j),...opt});
    }
  }
  view({d=14,tx=0,ty=3,az=0,el=4,fov=46.5,roll=0,shake=0}={}){
    const cam=this.camera,sa=az*rad,sd=el*rad;
    cam.position.set(tx+d*Math.sin(sa)*Math.cos(sd),ty+d*Math.sin(sd),d*Math.cos(sa)*Math.cos(sd));
    const t=this.elapsed;
    cam.lookAt(tx+shake*wave(t*87),ty+shake*wave(t*103+.174),0);
    if(roll)cam.rotateZ(rad*roll);
    cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  }
  burst(x,y,z,u,count=10,scale=1){
    if(u<=0||u>=1)return;
    for(let j=0;j<count;j++){
      const angle=j*tau/count+u*.366, r=(1+fast(u)*2.93)*scale;
      this.props.get(j%3?'shine':'ray',x+r*Math.sin(angle),y+r*Math.cos(angle)-1.34*u*u,z+.3*Math.sin(2*j),scale*(.13+.18*Math.abs(wave(j*81)))*jump(u)**.55,.07,angle*2.1);
    }
  }
  skyBits(y){
    for(let j=0;j<10;j++){
      this.props.get('cloud',(j%2===0?-1:1)*(3.2+3.4*Math.abs(wave(j*66))),y-2.6+9*mod1(1.4*j-this.elapsed*.23),-3.18-3.8*(j%3),.865+.35*Math.sin(j+1));
    }
  }
  shower(id,u,weight=1,count=20,start=0){
    const duck=id==='duck',t=2.7*u+start;
    for(let j=0;j<count;j++){
      const n=mod1((j*.61803+t*.545)*(.85+.28*Math.abs(cos(j*.953))));
      const radius=weight*(duck?.393:.402)*(.79+.496*Math.abs(wave(j*6.347)));
      let x=wave(j*9.139+1.64)*4.235+.185*wave(2*t+j*1.10),z=-.71-2.35*mod1(.33381*j);
      if(Math.abs(x)>2.31&&j%3!==0)z=1.6*wave(j*3.715)+.82;
      const fall=11.82-13*n**1.47;
      const y=fall>0?fall:Math.abs(wave(6*fall))*.37;
      this.props.get(id,x,y+radius*(duck?0:.83),z,radius,duck?(x<0?.78:-.76)+wave(j+4*t)*.5:(n*8.3+j*2.08),.29*wave(t*4.71+j*5.26),duck?wave(j*11+2*t)*.17:.27*wave(j*4+t));
    }
  }
  groundPile(id,factor,u,amount=15){
    const duck=id==='duck';
    for(let j=0;j<amount;j++){
      const x=wave(.526+j*7.477)*4.08,z=-2+.8*(j%6);
      if(Math.abs(x)<1.51&&z>-.18)continue;
      const s=(.315+.18*mod1(j*.3875))*factor;
      this.props.get(id,x,(duck?.046:.226)+.084*Math.sin(j+u*4),z,s,duck?-x*.31+.33*wave(j+u*4):j*.821,duck?.065*wave(u*6+j):.18*wave(j),duck?0:1.22+.25*Math.sin(j));
    }
  }
  blooms(u,scale=1,count=23){
    for(let j=0;j<count;j++){
      const x=(j%2===0?-1:1)*(1.34+mod1(j*.384)*2.56),z=(mod1(.717*j)*4.78-2.63);
      const s=pop((u-.53*mod1(j*.435))/.22)*scale*(.55+.38*Math.abs(cos(5.68*j)));
      this.props.get('bloom'+j%4,x,.05,z,s,-x*.171+.13*wave(j),wave(j+.68*this.elapsed)*.14);
    }
  }
  titleShot(){
    const {u,t}=this.b,sec=this.elapsed,id=this.plan.rule.id;
    const run=fast(u*.65);
    this.view({d:14.075-1.294*run,ty:3.08+.15*u,az:1.8-5.45*u,el:3.24+.74*u});
    this.player(this.plan.actor.id,{action:'hello',u,face:u>.66?'wink':'happy',yaw:-10+8*run});
    const focus=this.plan.actor.id==='chef'?1.7:1;
    if(id==='gold'){
      const golds=[[-2.42,6.41,.56,.55,-.36,.31],[2.39,7.06,-.29,.44,.38,-.37],[-2.075,1.74,1.57,.539,.38,.22],[2.48,2.93,.83,.38,-.42,-.23],[-2.873,4.24,-1.16,.253,.34,.09]];
      golds.forEach(([x,y,z,s,az,r],i)=>{
        const a=sec*2.65+i*1.5;
        this.props.get('coin',x+.11*wave(a),y+.24*wave(.5+a)+.382*u-.51*u*u,z,s*(1-.23*u),az+1.154*wave(u*4.12),r+.36*u,.117);
        this.props.get('shine',x+.35*wave(i+1),y+.24*wave(.5+a)+s*.89,z+.27,.144+.069*wave(t*6+i),0,t*1.456);
      });
    }else if(id==='duck'){
      this.props.get('duck',-2.093,.02+.16*Math.abs(wave(5*t)),1.14,.71,.73,.068*wave(t*7));this.props.get('duck',2.176,0,-.37,.51,-.61);
      this.props.get('duck',-2.23,5.99+.263*cos(t*4),.96,.52,.43,-.32);
    }else if(id==='bloom')this.blooms(.9+u*.11,.94,15);
    else if(id==='clone')this.people(this.plan.actor.id,2,{action:'wave',z:-3.23,size:.658});
    else if(id==='flip'){
      this.props.get('can',-2.245,5.28+.23*wave(t*4),.48,.617,.63,t*2+.27);
      this.props.get('can',2.067,1.88+.15*wave(t*5),.94,.561,-.535,-t*4+.436);
    }else if(id==='sky'){
      this.props.get('cloud',2.63,1.41+.42*wave(t*3),-1,.968);this.props.get('cloud',-2.65,6.59+.43*wave(3*t+.2),0,.854);
    }else if(id==='mini')this.props.get('duck',-2.132,0,1,.83,.41);
    else this.props.get('bloom2',-2.19,0,0,1.35,.282,-.204);
    for(let i=0;i<(id==='gold'?3:7);i++){
      const side=i%2===0?1:-1,a=i*.91+sec*3.2;
      this.props.get(i%2?'shine':'ray',side*(1.93+.76*Math.abs(cos(a))),focus*.1+2.14+4.51*mod1(.41*i+.52)+.363*wave(a),.81,.147+.108*Math.abs(wave(a*1.33)),0,.25*wave(a));
    }
  }
  trigger(preview){
    const {u,t}=this.b,{rule:{id},actor}=this.plan;
    const action=ruleMoves[id][preview?0:1];
    const close=!['mini','bloom','flip'].includes(id);
    let d=close?(preview?9.48:8.82):14.28;
    if(id==='clone'||id==='sneeze')d=10.14;
    const punch=ramp(u,.293,.46);
    const ease=fast(u*1.328);
    this.view({d:d+.58-u*.643-.65*punch,ty:close?4.051+.13*punch:3.18,az:preview?33-11.55*ease:-21+8.86*u,el:preview?2.73:4.5,roll:(preview?-1.77:1.97)*(1-u),shake:.023*jump((u-.35)*3.42)});
    const e=id==='clone'?'happy':id==='gold'?u<.183?'wink':'joy':id==='sky'||id==='flip'?u>.198&&u<.49?'sneeze':'wow':id==='giant'?'hmm':id==='duck'?'whistle':'happy';
    const p=this.player(actor.id,{action,face:e,u:id==='mini'?clamp(.624*u+.064):id==='clone'?(preview?.253:.444)*u+.033:u,yaw:preview?17:-12});
    if(action==='jump')p.parts[1].rotation.x-=.6*clamp(p.parts[0].rotation.x,0,1);
    if(id==='sky'||id==='flip'){
      this.burst(0,4.46,1.92,(u-.32)*2,13,.87);
      for(let j=0;j<5;j++){
        const q=clamp((u-.31-j*.053)*3.356);
        if(q>0&&q<1)this.props.get('cloud',-.25+(j-2)*q*.89,4.23+q*cos(j*7),1.12+q*2,.45*jump(q));
      }
    }else if(id==='clone'){
      for(let i=0;i<(preview?1:2);i++)this.burst(0,3.64,2.127,(u-(preview?.632:.373)-i*.425)*5.87,8,.553);
    }else if(id==='duck'){
      for(let i=0;i<3;i++){
        const q=mod1(1.51*u+i*.283);this.props.get('note',1.67+q,4.19+q*1.962,.903,.351*jump(q),0,-.32*wave(8*q));
      }
    }else if(id==='gold')this.burst(-.08,4.81,-.37,(u-.075)*1.4,11,.76);
    else if(id==='mini')this.props.get('water',0,.025,.68,.68);
    else if(id==='bloom')this.blooms(u*.47,.774,10);
  }
  power(preview=false,isMayor=false,isTown=false){
    const {u,t}=this.b,{rule:{id},actor}=this.plan;
    const hero=isMayor?'mayor':actor.id,sec=this.elapsed,stop=fast(u*.826);
    const castAction=ruleMoves[id],mode=castAction[3];
    const face=u<.392?castAction[2]:['duck','mini','flip'].includes(id)?'wow':'happy';
    const kick=.123*jump((u-.174)/.224);
    const strength=preview?.81:isTown?1.115:1;
    const dist=(preview?15.6:14.82)-stop*1.521;
    const az=preview?-14.71+u*16.2:13-u*18.5;

    if(id==='gold'||id==='duck'){
      this.view({d:dist+(isTown?2.451:0),el:preview?-1.9+5.14*u:7.48-8.8*u,ty:3.29,az,shake:kick*.571});
      this.player(hero,{yaw:az*.35,face:id==='gold'&&u>.48?'rich':face,action:isTown?'dance':mode});
      if(isTown)this.people(null,4,{action:id==='gold'?'laugh':'up',face:id==='gold'?'rich':'wow'});
      if(isMayor&&id==='duck'){
        this.props.get('duck',-1.51,Math.max(.025,9.23-24*u*u),-2.85,3.12,.46,.035*wave(u*11));
      }else{
        this.shower(id==='gold'?'coin':id,u,strength,id==='duck'?18:25,preview?.24:.03);
        this.groundPile(id==='gold'?'coin':id,strength*pop(u/.49),u,isTown?25:16);
      }
    }else if(id==='sky'){
      const height=2.99*fast(u*1.5)+4.44*ramp(u,.16,.91)+.23*wave(t*6.1);
      this.view({d:dist+(isTown?2.16:0),ty:2.94+height*.903,el:-11+16.1*u,az:az*1.21,roll:4.5*wave(pi*u),shake:kick*.21});
      this.player(hero,{y:height,action:mode,face,yaw:az+12*wave(u*5.74),wheel:9.2*wave(u*7.4)});
      this.skyBits(height);
      if(isTown||isMayor){
        for(const d of[-1,1])this.player(d>0&&isMayor?actor.id:cast[(this.plan.story.actor+(d<0?2:1))%6].id,{x:2.73*d,z:-2,y:height+(d<0?1.4:-1.4)+1.25*wave(6*u+d),yaw:-d*21,wheel:26*wave(t*4+d),size:.68,action:'fly',face:'wow',u:mod1(u+.22*d)});
      }
    }else if(id==='clone'){
      this.view({d:15.95+1.84*stop,ty:3.54,az:az*.56,el:3+stop*6.54,shake:kick*.4});
      const count=isTown||isMayor?6:preview?1:2;
      for(let j=0;j<count;j++){
        const q=clamp((u-.044-(j>>1)*.158)*3.81),side=j%2===0?-1:1;
        if(!q)continue;
        const arr=[3.04,2.15,4.49];
        this.player(hero,{x:side*(preview?2.114:arr[j>>1])*pop(q),z:-1.3-((j>>1)*3.22),y:jump(q)*1.32,yaw:-side*13.32*pop(q),action:j>2?'dance':j>1?'clap':'wave',face:living[j%4],u:mod1(u+j*.131),size:(j>1?.835:.753)*pop(q)});
        this.burst(side*2.87,3.7,-1.45,q,7,.62);
      }
      this.player(hero,{x:preview?1.063:0,face,action:u>.54?'look':'shock',yaw:7*wave(t*8)});
    }else if(id==='giant'){
      const k=1+1.08*pop((u-.078)/.58);
      this.view({d:14.224+5.816*ramp(u,.08,.62),ty:3.11+(k-1)*2.608,el:1-11.834*stop,az,shake:kick*.669});
      this.player(hero,{action:isMayor?'chief':'proud',yaw:az*.76,size:k,face:u>.62?'wow':'hmm'});
      if(isTown)this.people(null,2,{action:'up',face:'wow',size:1.241,z:-6});
      else this.player(hero==='mayor'?actor.id:'mayor',{action:'up',x:-3.29,z:.105,face:'wow',yaw:26,size:.704});
      this.burst(0,3.25,.5,(u-.046)*1.514,12,1.69);
      this.props.get('cloud',-3.475,8.153+.72*wave(u*4),-.69,1.068*pop((u-.4)/.236));
      this.props.get('cloud',3.954,10.519+.51*wave(u*4),.45,1.19*pop((u-.53)/.256));
    }else if(id==='mini'){
      const shrink=ramp(u,.129,.467),k=1-.648*shrink;
      this.view({d:14.57-6.124*ramp(u,.392,1),ty:2.94-1.556*shrink,el:15-11.52*u,az,shake:kick*.46});
      this.props.get('water',.12,.021,-.47,1.43);
      if(isTown)this.props.get('leaf',0,.104,.148,1.115+.016*wave(6*t),.13,0,.012*wave(t*6));
      this.player(hero,{action:u<.49?'jump':'shock',u:u<.49?u/.49:(u-.49)/.51,y:jump(u/.51)*.79+(isTown?.25:.046),yaw:az-8,size:k,face:'wow'});
      if(isTown)this.people(null,2,{size:.285,z:0,y:.27,action:'wave'});
      this.props.get('duck',-1.741,.124,-1.99,1.31,.436,.041*wave(t*2));
      this.props.get('bloom2',1.665,.052,-1.338,2.71,.19,.154*wave(t*3.11));
      this.burst(0,1.82,1.23,(u-.21)*2.31,8,.76);
    }else if(id==='flip'){
      const spin=ramp(u,.044,.522),y=2.161*fast(u/.441)+6.634*spin+.263*wave(u*7.77);
      this.view({d:15.263+stop*1.1,ty:3.35+2.114*stop,el:-4.51+5.17*u,az:az*.687,roll:preview?0:-7.71*wave(u*pi),shake:kick*.47});
      this.player(hero,{y,action:mode,face:'wow',yaw:az*.64,wheel:180*spin+6.758*wave(u*7.4)});
      for(let j=0;j<5;j++)this.props.get('can',(j%2===0?1:-1)*(2.152+.651*wave(j+5*u)),mod1(j*.632+.83*u)*10,-.648-j*.22,.54,j+u*5.1,j+u*7.97);
      if(isTown||isMayor)this.people(null,2,{action:'fly',face:'wow',y:6.74+wave(t*4),wheel:180*spin,size:.612});
    }else{
      this.view({d:dist+(isTown?2.51:0),ty:3.094,el:6.3-u*8.56,az});
      const raised=isMayor?3.16*pop((u-.22)/.56):0;
      this.player(hero,{action:isMayor?'shock':'dance',face:isMayor?'wow':'joy',yaw:az*.72,y:raised});
      this.blooms(u,1.14*strength,27);this.burst(0,3.24,.65,(u-.149)*1.71,12,1.04);
      if(isMayor)this.props.get('bloom1',0,.021,.33,raised*.53,.08,0,-.13);
      if(isTown)this.people(null,2,{action:'wave',face:'joy',z:-1.8});
    }
  }
  setup(){
    const {u,t}=this.b,{actor:{id},rule:{id:key}}=this.plan;
    const z=fast(u*.94);
    if(key==='gold'){
      this.view({d:10.98-.91*z,tx:-.04,ty:2.37+.41*z,el:3.25+2.21*u,az:-22+14*u});
      this.player(id,{x:1.38,z:-1.61,size:.833,action:'look',face:u<.54?'hmm':'wink',yaw:-36});
      this.props.get('duck',-1.259,.035+.183*Math.abs(wave(u*10)),.456,1.06,.817+.475*wave(u*7.178),-.101*wave(u*8.103));
      this.props.get('note',-1.17+.31*u,2.72+.63*u,.78,.454*pop((u-.28)/.37),.14,.265*wave(7*u));
      this.props.get('note',-.541,2.42+.444*u,.769,.297*pop((u-.37)/.34),-.36,-.171);
    }else if(key==='mini'){
      this.view({d:13.11,el:14.23+4.13*u,ty:2.38,az:22-13*u});this.player(id,{z:-1.44,face:'hmm',action:'think',yaw:11});this.props.get('water',0,.03,1.53,1.15);
      this.props.get('duck',-.789,.097,1.128,.64,.51,.24*wave(t*2.76));
    }else if(['bloom','duck','giant'].includes(key)){
      const far=key!=='giant',x=far?1.91:1.672;
      this.view({d:far?15.826:14.166,ty:2.946,az:-6.46+u*12.15,el:3.314+3.116*z});
      this.player(id,{x:-1.37,z:.415,action:far?'look':'think',yaw:34,face:far?'happy':'worry',size:.891});
      this.player(far?cast[(this.plan.story.actor+1)%6].id:'mayor',{x,z:far?-2.661:-.71,yaw:far?-27:-39,action:far?'wave':'chief',face:far?'wink':'serious',size:far?.81:.843});
    }else{
      this.view({d:10.51-1.571*z,ty:3.91,az:26.46-19.81*u,el:3.21+u});
      this.player(id,{face:key==='flip'?'whistle':key==='sky'?'hmm':'joy',action:key==='clone'?'dance':key==='flip'?'whistle':'think',yaw:7});
      if(key==='sky'){
        for(let j=0;j<8;j++){
          const q=clamp((u-.038*j)*1.38),x=mix(-3.4-j*.09,.123,q);
          this.props.get('dot',x,4.991+.59*wave(q*8+j)*(1-q),1.445,.073+.022*wave(j*1.03));
        }
        this.props.get('bloom3',-2.29,1.291,.245,1.23,.37,-.396+.134*wave(t*3));
      }else if(key==='clone'){
        for(let j=0;j<6;j++){
          const q=mod1(j*.714+u*.766);this.props.get('note',(j%2===0?1:-1)*(1.57+.46*wave(j+3*u)),2.42+q*4.192,-.24, .528*jump(q),-.044,.22*wave(j*13.92+t*3.17));
        }
      }else this.props.get('can',-1.677+.66*z,2.18+1.14*z,1.322,.611,.08,-.58*z);
    }
  }
  endBeat(){
    const {u,t,i}=this.b,{rule:{id},actor,ending:{id:out}}=this.plan;
    const hero=actor.id,final=i===9;
    if((out==='town'||out==='mayor')&&final){this.power(false,out==='mayor',out==='town');return}
    if(out==='mayor'){
      this.view({d:11.32-1.417*fast(u),ty:3.783,az:-13.54+8.25*u,el:1.26+2.818*u});
      this.player('mayor',{action:id==='clone'?'clap':'chief',face:u<.48?'serious':'talk',yaw:-14});
      if(id==='duck')this.props.get('whistle',-.31*wave(u*5),3+1.398*ramp(u,.4,.71),1.2,.48,0,.21);
      if(id==='flip')this.props.get('can',-1.5,3+.321*u,1,.61,.12,.38);
    }else if(out==='town'){
      this.view({d:17.71-1.67*u,ty:3.14,az:14-27*u,el:9.36-5.45*u});
      this.player(hero,{action:'point',face:'happy',yaw:-8});
      this.people(null,4,{action:ruleMoves[id][0],face:'joy'});
      if(id==='gold')this.props.get('duck',1.01,.038+.11*wave(t*6),1.534,.859,-.6,.109*wave(7*t));
      if(id==='bloom')this.blooms(.72+u*.28,.83,15);
      if(id==='flip')for(const d of[-1,1])this.props.get('can',d*1.946,.04,1.584,.645,0,.023);
    }else if(out==='rich'){
      if(!final){
        this.view({d:13.884-1.97*u,ty:3.315,az:-14.75+16*u,el:2.63+2.77*u});
        this.player(hero,{action:id==='clone'?'proud':ruleMoves[id][1],face:'wink',yaw:-11});
        if(id==='clone')this.people(hero,2,{action:'run',face:'happy'});
        if(id==='duck'||id==='mini')this.groundPile('duck',1.054,u,12);
        if(id==='bloom')this.blooms(.6+.4*u,.91,17);
        if(id==='sky')this.props.get('cloud',-1.92,1.15,.64,.921);
        if(id==='flip')this.props.get('can',1.71,4.42,.28,.753,.117,7*u);
      }else{
        this.view({d:15.825-1.62*u,ty:3.316,az:13.14-17.35*u,el:5.85-2.28*u});
        this.player(hero,{action:'dance',face:'rich',yaw:6.58,z:-.48});
        this.props.get('chest',-.76,.02,1.17,1.01*pop(u/.286),.308,-.025);this.shower('coin',u,1.12,22,.3);this.groundPile('coin',1.06,u);
        this.burst(-.66,1.63,1.61,(u-.063)*1.713,11,1.14);
      }
    }else if(out==='dream'){
      this.view({d:(final?12.458:14.672)-2.23*u,ty:(final?3.331:2.925)+.512*u,az:-15.61+15.385*u,el:5.163-3.531*u,roll:final?u*(id==='flip'?69:3):0});
      const flight=final&&id==='sky'?ramp(u,.32,.85)*2.06:0;
      this.player(hero,{action:final?'shock':u<.38?'idle':'look',face:final?'wow':u<.42?'sleep':'hmm',yaw:-7,y:flight});
      this.props.get('clock',1.734,.019,1.45,.706,-.512,.081*wave(t*35));
      if(final){
        if(id==='duck'||id==='gold')this.props.get('duck',-1.473,.109+1.043*jump(u),1.058,.86*pop((u-.253)/.345),.41,.156*wave(t*7));
        else if(id==='clone')this.people(hero,2,{action:'wave',face:'smile'});
        else if(id==='bloom')this.blooms(u,1.24,17);
        else if(id==='mini'||id==='giant')this.props.get('bloom3',-2.413,.054,.136,(id==='mini'?2.493:.73)*pop(u/.544));
        else this.skyBits(1.149+flight);
      }
    }else{
      this.view({d:(final?13.13:14.19)-1.869*u,ty:3.136+u*.335,el:4.11,az:13.17-19.99*u,roll:id==='flip'&&final?180*ramp(u,.57,.88):0});
      this.player(hero,{action:final?'shock':'look',face:final?'wow':'hmm',yaw:7-13*u});
      if(!final)this.props.get('book',.824,2.45+.265*wave(u*4),1.497,.891,0,-.132);
      else{
        this.props.get('book',0,2.476+.06*wave(11*u),1.697,.876+.07*pop(u/.21),.11*wave(t*5),-.032*wave(u*6));
        if(id==='duck'||id==='gold')this.shower('duck',u,.969,9,.35);
        if(id==='clone')this.people(hero,2,{action:'shock',size:.64});
        if(id==='bloom')this.blooms(u,.85,18);
      }
    }
  }
  render(plan,time,options,width=540){
    if(this.lost)throw new Error('画面渲染已暂停，请稍后重试');
    this.world(plan.place.id);this.resize(width);
    this.plan=plan;this.elapsed=Math.min(Math.max(0,time),plan.seconds-1/48);
    const b=this.b=locate(plan,this.elapsed),{i,u,t}=b,hero=plan.actor.id;
    for(const ids of Object.values(this.actors))for(const a of ids)a.hide();this.used={};this.props.clear();
    this.set.animate(this.elapsed);
    switch(i){
      case 0:this.titleShot();break;
      case 1:this.trigger(true);break;
      case 2:this.power(true);break;
      case 3:{
        this.view({d:10.598-1.172*fast(u),ty:3.737,az:18.723-17.733*u,el:2.25+2.839*u,roll:-1.352+1.6*u});
        this.player(hero,{face:u>.53?'wink':'happy',action:'wave',yaw:11-8*u});
        this.burst(0,4.52,-1,clamp(u*1.387),12,.833);break;
      }
      case 4:{
        this.view({d:17.142-3.253*fast(u),ty:3+1.052*(1-u),el:12.91-9.525*fast(u),az:10.73-15.301*u});
        this.player(hero,{action:'run',u:.13+.703*u,x:-1.7+1.94*fast(u*.731),z:-4.339+5.039*u,face:'happy',yaw:19-8.49*u});
        this.people(null,2,{action:'walk',face:'smile',size:.65,z:-4.215+1.841*u});
        break;
      }
      case 5:this.setup();break;
      case 6:this.trigger(false);break;
      case 7:this.power(false);break;
      default:this.endBeat();
    }
    this.gl.render(this.scene,this.camera);
    const p=this.out;const h=this.screen.height;
    p.setTransform(1,0,0,1,0,0);p.drawImage(this.gl.domElement,0,0,width,h);
    p.save();p.scale(width/540,h/960);lettering(p,plan,b,options);p.restore();
    return this.screen;
  }
}
