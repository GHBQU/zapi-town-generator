// One deterministic offline mix is used for both the player and the encoder.
import {rng, clamp, tau} from './geometry.js';
const RATE=48000;
const decoded=new WeakMap();
export function toBytes(base64){const s=atob(base64),y=new Uint8Array(s.length);for(let i=0;i<s.length;i++)y[i]=s.charCodeAt(i);return y.buffer}
export function base64of(bytes){let s='';for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(s)}
export function convertAudio(buf){
  // Store recordings at 24 kHz, mono 16-bit, so a saved project stays portable.
  const n=Math.floor(buf.duration*24000),pcm=new Int16Array(n),a=buf.getChannelData(0),stride=buf.sampleRate/24000;
  let max=0;for(let j=0;j<a.length;j++)max=Math.max(max,Math.abs(a[j]));
  if(max<.003)throw new Error('没有录到声音，请检查麦克风');
  const gain=Math.min(9,.89/max);
  for(let j=0;j<n;j++)pcm[j]=Math.round(a[Math.floor(j*stride)]*gain*32767);
  return {pcm:base64of(new Uint8Array(pcm.buffer)),duration:n/24000};
}
// The standalone build carries MP3s inline. Pages fetches only the original
// prerecorded clips in the current story, never the user's script or recording.
const samples=new WeakMap();
async function loadClip(audio){
  if(!samples.has(audio)){
    const request=fetch(audio.url,{cache:'force-cache',signal:AbortSignal.timeout?.(45000)})
      .then(response=>{
        if(!response.ok)throw new Error('旁白素材暂时无法加载，请检查网络后重试。');
        return response.arrayBuffer();
      }).catch(()=>{samples.delete(audio);throw new Error('旁白素材暂时无法加载，请检查网络后重试，或关闭中文旁白。')});
    samples.set(audio,request);
  }
  return samples.get(audio);
}
export function prepareNarration(plan){
  for(const {audio} of plan.beats)if(audio?.url)loadClip(audio).catch(()=>{});
}
export function unpack(audio,context){
  if(decoded.has(audio))return decoded.get(audio);
  const job=(async()=>{
    if(audio.pcm){const pcm=new Int16Array(toBytes(audio.pcm));const b=context.createBuffer(1,pcm.length,24000);const v=b.getChannelData(0);for(let i=0;i<pcm.length;i++)v[i]=pcm[i]/32768;return b}
    // Decoding transfers the ArrayBuffer. Keep the cached bytes for subsequent plays.
    const source=audio.url?(await loadClip(audio)).slice(0):toBytes(audio.mp3);
    return context.decodeAudioData(source);
  })();
  decoded.set(audio,job);job.catch(()=>decoded.delete(audio));return job;
}
function score(total,settings,beds){
  const rand=rng(35591);
  const sample=(at,dur,fn,level=1,pan=0,att=.004,rel=.035)=>{
    const n=Math.round(dur*RATE),offset=Math.round(at*RATE),l=level*Math.sqrt(1-pan),r=level*Math.sqrt(1+pan);
    for(let j=Math.max(0,-offset);j<n&&offset+j<total;j++){
      const t=j/RATE,s=fn(t,j/n)*Math.min(1,t/att,(dur-t)/rel);
      beds[0][offset+j]+=s*l;beds[1][offset+j]+=s*r;
    }
  };
  const chirp=(start,from,to,dur=.16,amp=.06,pan=0,decay=2)=>sample(start,dur,(t,u)=>Math.sin(t*tau*(from+(to-from)*u*.5))*Math.exp(-decay*u),amp,pan);
  const swish=(start,d=.18,amp=.034,pan=0)=>{let a=0,b=0;sample(start,d,(t,u)=>{a=a*.79+(rand()*2-1)*.21;b=b*.98+.02*a;return (a-b)*Math.sin(Math.PI*u)**2},amp,pan)};
  const bell=(start,f,v=.048,pan=0)=>{
    sample(start,.49,(t,u)=>(Math.sin(tau*t*f)+.42*Math.sin(tau*t*f*2.016)+.14*Math.sin(tau*t*f*3.23))*Math.exp(-7.2*u),v,pan);
  };
  const blop=(start,v=.08,pitch=1,pan=0)=>chirp(start,312*pitch,1150*pitch,.106,v,pan,2.8);
  const coins=(at,dur,base)=>{
    for(let j=0;j<Math.floor(dur*6);j++){
      const moment=at+.071+j*.153+(j%2)*.027,pan=.625*Math.sin(1.54*j);bell(moment,[1318.51,1760,1975.53,1046.5,1567.98][j%5],base,pan);chirp(moment+.046,1790,1245,.045,.012,pan);
    }
  };
  const squeak=(start,shift=1)=>{
    sample(start,.266,(t,u)=>{
      const f=tau*shift*t*(345+135*(1-u)+12*Math.sin(6*u));
      return Math.exp(-u*2)*(Math.sin(f)+.42*Math.sin(f*2)+.51*Math.sin(f*3)+.19*Math.sin(4*f));
    },.086,-.23,.014,.054);
  };
  return {
    music(duration){
      // Original 8-bar mallet and muted bass miniature. No external samples or music files.
      const pulse=60/118;
      const phrases=[
        [[50,57,62,66,69],[4,2,-1,3,-1,1,2,-1]],
        [[47,54,59,62,66],[3,-1,2,4,2,-1,1,-1]],
        [[43,50,55,59,62],[2,-1,4,3,-1,1,-1,2]],
        [[45,52,57,61,64],[1,2,-1,4,3,2,-1,-1]],
        [[50,57,62,66,69],[2,3,4,-1,2,-1,1,-1]],
        [[42,49,54,57,61],[3,-1,2,4,-1,2,-1,1]],
        [[43,50,55,59,62],[2,-1,4,3,1,-1,3,-1]],
        [[45,52,57,62,64],[3,-1,2,1,-1,4,1,-1]],
      ];
      const hz=v=>440*2**((v-69)/12);
      for(let i=0;i<duration/(pulse*.5);i++){
        const t=i*pulse/2+(i%2?.024:0),k=i%8,[ch,notes]=phrases[Math.floor(i/8)%8];
        if(t>duration-.65)break;
        if(k===0||k===5||k===4){
          const f=hz(ch[k===4?1:0]-12);
          sample(t,.394,(s,u)=>(Math.sin(tau*s*f)+.395*Math.sin(tau*s*f*2))*Math.exp(-5*u),k===5?.017:.041,.092,.012,.065);
        }
        if(k===2||k===6){swish(t-.015,.113,.047,.24);chirp(t,243,111,.058,.022)}
        if(i%2)swish(t,.05,.026,-.15);
        if(notes[k]>=0){
          const f=hz(ch[notes[k]]+(k%2===0?12:0));
          sample(t,.385,(s,u)=>(Math.sin(tau*f*s)+.28*Math.sin(tau*f*2*s)+.15*Math.sin(tau*f*3.02*s))*Math.exp(-u*6.6),.019+rand()*.009,.21*Math.sin(i),.006,.077);
        }
        if(k===3||k===7)for(const j of [2,3,4])chirp(t+.012*j,hz(ch[j]),hz(ch[j]),.213,.009,-.3,3.9);
      }
      bell(duration-.64,587.33,.028);bell(duration-.51,880,.026);bell(duration-.38,1174.66,.021);
    },
    effects(movie){
      const rule=movie.rule.id,end=movie.ending.id;
      const time=i=>movie.beats[i].start,dur=i=>movie.beats[i].duration;
      blop(.014,.062,.84);bell(.121,987.767,.033);
      for(const i of [1,3,4,7,8])swish(time(i)-.097,.232,.096,i%2?.19:-.16);
      for(let i=0;i<6;i++){const t=time(4)+.16+i*(dur(4)-.22)/6;chirp(t,177,81,.088,.08,i%2?.18:-.18,3.2);swish(t,.073,.063)}
      for(const i of [2,7,9]){
        const s=time(i),d=dur(i);
        if(i===9&&end==='rich'){coins(s,d,.029);continue}
        if(i===9&&end==='dream'){chirp(s+.25,379,787,.35,.044);if(rule==='gold'||rule==='duck')squeak(s+d-.48);continue}
        if(i===9&&end==='news'){blop(s,.069,1.4);bell(s+.16,1244);continue}
        if(rule==='gold')coins(s,d,.029);
        if(rule==='duck')for(let j=0;j<Math.min(5,Math.floor(d/.33));j++)squeak(s+.061+j*.337,.87+.37*rand());
        if(rule==='sky'||rule==='giant'){swish(s,.562,.124);chirp(s+.053,125,853,.488,.052,.2);bell(s+d*.62,988,.034)}
        if(rule==='flip'){swish(s+.07,.57,.117);chirp(s+.095,702,122,.71,.058)}
        if(rule==='clone'){for(let n=0;n<(i===2?1:i===7?2:5);n++)blop(s+.146+n*.182,.074,1+.13*n,n%2?.33:-.33)}
        if(rule==='bloom'){for(let j=0;j<7;j++){blop(s+.07+j*.081,.036,.58+.16*j);bell(s+.051+j*.128,698+70*j,.018)}}
        if(rule==='mini'){chirp(s+.07,1030,198,.497,.075);blop(s+.622,.105,1.56)}
      }
      if(rule==='gold'){
        const st=time(5)+dur(5)*.512;
        sample(st,.46,(t,u)=>{const a=t*tau*(454+315*u-288*u*u);return (Math.sin(a)+.344*Math.sin(2*a)+.151*Math.sin(3*a))*Math.sin(Math.PI*u)},.069,-.224);
      }
      if(rule==='duck')for(const i of[1,6])chirp(time(i)+dur(i)*.44,1027,1558,.257,.066);
      if(rule==='clone')for(const i of[1,6]){for(const t of i===1?[.633]:[.37,.796]){swish(time(i)+dur(i)*t-.037,.093,.236);chirp(time(i)+dur(i)*t,374,142,.077,.057)}}
      if(rule==='sky')swish(time(6)+.201,.312,.201);
      if(rule==='flip')chirp(time(6)+.422,152,77,.291,.109);
      if(end==='dream')for(let i=0;i<4;i++)bell(time(8)+.023+.143*i,1412,.041);
      if(end==='news')for(let i=0;i<3;i++)swish(time(8)+.034+.21*i,.11,.14);
      if(end==='mayor')chirp(time(8),223,153,.193,.068);
      bell(movie.seconds-.424,1320,.051);
    }
  };
}
export async function mixTrack(plan,prefs){
  if(!prefs.narration&&!prefs.music&&!prefs.sfx)return null;
  const len=Math.round(plan.seconds*RATE),context=new OfflineAudioContext(2,len,RATE);
  const dest=context.createBuffer(2,len,RATE),beds=[dest.getChannelData(0),dest.getChannelData(1)];
  const backing=score(len,prefs,beds);
  if(prefs.music)backing.music(plan.seconds);
  if(prefs.sfx)backing.effects(plan);
  if(prefs.narration)await Promise.all(plan.beats.map(async b=>{
    if(!b.audio)return;
    const clip=await unpack(b.audio,context);
    const stride=clip.sampleRate/RATE,src=clip.getChannelData(0),n=Math.min(Math.floor((src.length-1)/stride),Math.floor((b.duration-.042)*RATE));
    const pos=Math.floor((b.start+.023)*RATE);
    for(let i=0;i<n;i++){
      const k=i*stride,q=k|0;const val=(src[q]+(src[q+1]-src[q])*(k-q))*Math.min(1,i/141,(n-i)/312)*.93;
      beds[0][pos+i]+=val;beds[1][pos+i]+=val;
    }
  }));
  for(const c of beds)for(let j=0;j<len;j++)c[j]=clamp(c[j],-.972,.972)*Math.min(1,(len-j)/5300,j/96);
  return dest;
}
export class Sound {
  constructor(){this.context=null;this.gain=null;this.current=null;this.volume=.87;this.muted=false}
  unlock(){
    if(!this.context){this.context=new AudioContext();this.gain=this.context.createGain();this.gain.connect(this.context.destination);this.volumeTo(this.volume)}
    if(this.context.state!=='running')return this.context.resume();return Promise.resolve();
  }
  volumeTo(volume){this.volume=volume;if(this.gain)this.gain.gain.value=this.muted?0:volume}
  mute(on){this.muted=on;this.volumeTo(this.volume)}
  stop(){if(this.current){try{this.current.stop()}catch{}this.current.disconnect();this.current=null}}
  play(buffer,offset=0,onEnd=null){
    this.stop();if(!buffer)return;
    const el=this.context.createBufferSource();el.buffer=buffer;el.connect(this.gain);el.start(0,Math.min(offset,buffer.duration));
    this.current=el;el.onended=()=>{if(this.current===el){this.current=null;el.disconnect();onEnd?.()}};
  }
}
