import {T, group, makeGL, lights, disposeTree, pi, Shape} from '../src/geometry.js';
import {Player} from '../src/actors.js';
import {makeSet} from '../src/world.js';
import {Objects} from '../src/props.js';
import {slots,cast,places} from '../src/story.js';
export function art(){
 const gl=makeGL();gl.setSize(208,208,false);
 const data={};
 for(const {key,items} of slots)for(const {id}of items){
   const scene=new T.Scene();const keyLight=lights(scene,id==='night',false);
   const cam=new T.PerspectiveCamera(40,1,.09,228);let target=[0,1,0],dist=5,az=-.26,el=.172;
   const actor=(id,x,y,z,sz,yaw,face='happy',action='idle')=>new Player(scene,id).pose({x,y,z,size:sz,yaw,face,action,u:.4,shadowOn:false});
   const props=new Objects(scene);
   if(key==='actor'||id==='mayor'){
     actor(id,0,0,0,1,12);target=[0,4.975,0];dist=id==='chef'||id==='mayor'?6.89:6.1;az=-.047;el=.094;
   }else if(key==='place'){
     const world=makeSet(scene,id);world.animate(.53);
     const map={square:[.24,5.24,-12,16,.136,.088],bay:[2.2,5.36,-17.47,22,-.162,.137],park:[-1.43,7.19,-17,24,.21,.13],farm:[1.1,6.58,-15.14,19.51,.051,.073],snow:[-.75,5.41,-14.82,17.74,-.104,.056],night:[1.21,4.94,-9.11,15.319,-.14,.091]};
     const [x,y,z,d,a,e]=map[id];target=[x,y,z];dist=d;az=a;el=e;
   }else{
     az=0;
     if(id==='gold'){
       dist=4.825;el=.16;
       for(let j=0;j<3;j++)props.get('coin',.6,.193+j*.287,-.33,.74,0,.02,pi/2);
       props.get('coin',-.431,1.17,0,1.163,.44,.27,-.062);props.get('shine',.77,1.91,.21,.30);props.get('ray',1.21,1.485,.122,.159);
     }else if(id==='sky'){
       actor('pilot',-.07,0,0,1,-16,'wink','fly');props.get('cloud',.06,.6,1.343,1.91);dist=11.47;target=[0,3.033,0];
     }else if(id==='clone'||id==='town'){
       const group=id==='clone';
       actor('mail',-.03,.3,1.463,.625,.1,group?'wink':'wow');
       actor(group?'mail':'music',-1.956,1.574,-.277,.58,22,'happy');
       actor(group?'mail':'flower',1.929,1.394,-.179,.59,-18,'joy');
       dist=9.977;target=[0,3.736,.66];el=.085;
     }else if(id==='giant'||id==='mini'){
       actor('detective',-.94,0,0,1,20,'wow');actor('detective',1.42,0,.22,.488,-18,'happy');
       props.get('shine',1.55,4.58,.04,.617);dist=10.258;target=[0,3.18,0];
     }else if(id==='duck'){
       props.get('duck',0,0,0,1,.543,-.131);dist=4.259;el=.226;
     }else if(id==='flip'){
       props.get('can',-.14,.082,0,1,.256,-.157);props.get('dot',.851,1.99,0,.147);props.get('dot',.826,2.534,0,.121);dist=4.563;el=.139;target=[0,1.285,0];
     }else if(id==='bloom'){
       props.get('bloom1',.19,.17,0,1,.132,.18);props.get('bloom2',.733,.03,.11,.56,.32,-.17);dist=4.44;target=[0,1.31,0];
     }else if(id==='rich'){
       props.get('chest',0,0,0,1,.311,-.093);dist=5.25;el=.281;
     }else if(id==='dream'){
       props.get('clock',0,0,0,1,-.303,.151);dist=4.484;el=.074;target=[-.21,1.336,0];
     }else if(id==='news'){
       props.get('book',0,1,0,1,.413,-.213);dist=5.82;el=.054;
     }
   }
   cam.position.set(target[0]+dist*Math.sin(az)*Math.cos(el),target[1]+dist*Math.sin(el),target[2]+dist*Math.cos(az)*Math.cos(el));cam.lookAt(...target);
   gl.render(scene,cam);data[id]=gl.domElement.toDataURL('image/webp',.937);disposeTree(scene);keyLight.shadow.dispose();
 }
 gl.dispose();return data;
}
window.art=art;
