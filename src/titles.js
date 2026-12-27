import {clamp,pi,soft,ramp,mix,tau} from './geometry.js';
import {bare} from './story.js';
// A fixed logical coordinate system keeps the preview and all export sizes aligned.
const typeface='Town, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
const pop=u=>{const t=clamp(u)-1;return 1+2.7*t**3+1.7*t*t};
function strokeText(ctx,text,x,y,size,fill,edge='#331a27',stroke=7,weight=900){
  ctx.font=`${weight} ${size}px ${typeface}`;
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineCap='round';
  if(stroke){
    ctx.lineWidth=stroke;ctx.strokeStyle=edge;ctx.strokeText(text,x,y+stroke*.29);ctx.strokeText(text,x,y);
  }
  ctx.fillStyle=fill;ctx.fillText(text,x,y);
}
function star(ctx,x,y,r,color,angle=0){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.fillStyle=color;ctx.beginPath();
  for(let i=0;i<8;i++){const a=i*pi/4;ctx.lineTo(Math.cos(a)*r*(i%2?.292:.92),Math.sin(a)*r*(i%2?.292:1.19))}
  ctx.closePath();ctx.fill();ctx.restore();
}
function round(ctx,x,y,w,h,r,fill,stroke,line=4){
  ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}
}
function splitText(line,custom){
  const text=bare(line);
  if(line.includes('/')&&!custom)return line.split('/').map(s=>s.replace(/[，。]$/u,''));
  const val=[...text];if(val.length<=9)return [text];
  const n=Math.ceil(val.length/9),out=[];
  for(let i=0;i<n;i++){
    let k=Math.ceil(val.length/(n-i));
    if(n-i>1)for(let a=k-2;a<Math.min(9,k+2);a++)if('，。？！'.includes(val[a])){k=a+1;break}
    out.push(val.splice(0,k).join('').replace(/[，。]$/u,''));
  }
  return out;
}
function captions(ctx,b,style){
  const {u,t,i,line,custom}=b;
  let parts=splitText(line,custom);
  const simple=style==='plain',poster=i===0&&!custom&&!simple;
  const main=style==='peach'?'#ffaca8':'#ffdb26';
  const black=style==='peach'?'#502337':'#26161a';
  const y=poster?757:765-(parts.length-1)*26;
  const font=poster?68:Math.max(31,Math.min(simple?44:54,449/Math.max(6,...parts.map(s=>[...s].length))));
  ctx.save();ctx.translate(270,y);
  if(!simple){
    const scale=(i===0?1:.79)+pop(t/.165)*(i===0?.035:.21)-.018*clamp(t-.18);
    ctx.scale(scale,scale);ctx.rotate(poster?-.049+(u*.046):Math.sin(u*pi)*.012*(i%2===0?-1:1));
  }
  if(poster){
    const xOffset=-6;
    const runs=['在','扎啤小镇'];
    ctx.font=`900 ${font}px ${typeface}`;
    let left=-ctx.measureText(runs.join('')).width/2;
    let k=0;
    for(const run of runs){
      const w=ctx.measureText(run).width;
      strokeText(ctx,run,left+w/2,xOffset,font,k===0?'#ffffff':main,black,12);left+=w;k++;
    }
    const r=14+4*Math.sin(t*8);
    star(ctx,-202,-22,r,'#fffdf2',-.26);star(ctx,205,3,19,'#fff3af',.22);
    star(ctx,187,-42,8.744,'#fffdee');
  }else{
    if(simple)round(ctx,-Math.min(243,font*Math.max(...parts.map(s=>[...s].length))/2+16),-font*.68,Math.min(486,font*Math.max(...parts.map(s=>[...s].length))+32),font*(parts.length*1.225+.13),12,'#191423cf');
    for(let j=0;j<parts.length;j++){
      const active=(parts.length===1?([2,6,7,9].includes(i)):j===parts.length-1);
      strokeText(ctx,parts[j],0,j*(font*1.207),font,simple?'#fff':active?main:'#fffdf5',black,simple?0:Math.max(5.5,font*.17),simple?750:900);
    }
  }
  ctx.restore();
}
function weather(p,plan,b){
  if(plan.place.id!=='snow'&&plan.place.id!=='night'&&plan.place.id!=='park')return;
  const t=b.start+b.t,night=plan.place.id==='night',petals=plan.place.id==='park';
  for(let i=0;i<(night?23:petals?17:53);i++){
    const y=(1000+((i*673.229+t*(night?-54:petals?91:116)*(1+.331*Math.sin(i*.65)))%1000))%1000-20;
    const x=(i*183.44+51+41*Math.sin(.774*t+i*96))%568-14;
    if(x>135&&x<399&&y>180&&y<514)continue;
    const r=1.147+(i%5)*.95;p.fillStyle=night?'#fff598':petals?'#ffd4ed':'#ffffff';
    p.globalAlpha=night?.59+.29*Math.sin(i*27+t*3):.79;
    if(night)star(p,x,y,r*1.5,'#ffe17e',.21);
    else{p.beginPath();p.ellipse(x,y,r,petals?r*1.79:r,t+i,0,tau);p.fill()}
  }p.globalAlpha=1;
}
function comic(p,b,id){
  const {u,t}=b;
  if(b.i!==7&&b.i!==2)return;
  if(u>.487)return;
  p.save();const pulse=Math.sin(pi*u/.487);
  p.globalAlpha=.67*pulse;
  for(let k=0;k<36;k++){
    const a=tau*k/36,rx=Math.cos(a),ry=Math.sin(a);
    const r=1/Math.max(Math.abs(rx)/275,Math.abs(ry)/480);
    const length=(55+42*Math.sin(19.68*k))*(.61+.72*pulse);
    p.beginPath();p.moveTo(270+rx*r-6*ry,438+ry*r+6*rx);p.lineTo(270+(r-length)*rx,438+(r-length)*ry);p.lineTo(270+rx*r+6*ry,438+ry*r-6*rx);p.closePath();
    p.fillStyle=k%4?'#fffbef':'#fff179';p.fill();
  }
  p.restore();
}
export function lettering(p,plan,b,options={}){
  const {i,t,u}=b;
  weather(p,plan,b);comic(p,b,plan.rule.id);
  const dream=plan.ending.id==='dream'&&i>=8;
  if(dream&&i===8){
    p.globalAlpha=1-ramp(t,0,.27);p.fillStyle='#fffde9';p.fillRect(0,0,540,960);p.globalAlpha=1;
  }
  if(options.captions!==false){
    if(i===5&&plan.rule.id==='gold'&&u>.347&&!b.custom){
      const v=clamp((u-.347)/.45);
      p.save();p.translate(132,341+15*Math.cos(v*5.7));p.rotate(-.16);p.scale(pop(v*3.4),pop(v*3.4));
      strokeText(p,'喵～',0,0,51,'#ffdb27','#492629',7);p.restore();
    }
    if(i===8&&plan.ending.id==='news'){
      p.save();p.translate(270,171);p.rotate(-.06);round(p,-130,-42,260,84,10,'#e83825','#462129',5);
      strokeText(p,'小镇日报',0,-2,48,'#fff7d8','#462129',0);p.restore();
    }
    if(!b.custom&&i===7&&plan.rule.id==='clone'){
      p.save();p.translate(276,140);p.rotate(.095);
      strokeText(p,'× '+(u>.21?'3':u>.09?'2':'1'),0,0,79,'#ffea46','#321937',10);p.restore();
    }
    const g=p.createLinearGradient(0,623,0,947);g.addColorStop(0,'rgba(37,18,6,0)');g.addColorStop(.54,'rgba(37,18,6,.11)');g.addColorStop(1,'rgba(22,10,10,.20)');p.fillStyle=g;p.fillRect(0,623,540,337);
    captions(p,b,options.style||'yellow');
  }
  if(i===9&&u>.84){
    const m=ramp(u,.839,.979);p.fillStyle=`rgba(30,15,39,${.08*m})`;p.fillRect(0,0,540,960);
  }
}
