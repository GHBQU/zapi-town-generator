import {Output,BufferTarget,Mp4OutputFormat,WebMOutputFormat,CanvasSource,AudioBufferSource,canEncodeAudio,canEncodeVideo} from 'mediabunny';
import {FPS} from './story.js';
let softwareAac=false;
const timing=()=>new Promise(resolve=>setTimeout(resolve,0));
export const bitrateFor=width=>width>=1080?9_600_000:width>=720?5_900_000:3_250_000;
export async function encoderFor(width,withAudio=true){
  const options={width,height:width*16/9,bitrate:bitrateFor(width),frameRate:FPS};
  if(await canEncodeVideo('avc',options)){
    if(withAudio&&!softwareAac&&!(await canEncodeAudio('aac',{numberOfChannels:2,sampleRate:48000,bitrate:160000}))){
      const {registerAacEncoder}=await import('@mediabunny/aac-encoder');
      registerAacEncoder();softwareAac=true;
    }
    return {ext:'mp4',video:'avc',audio:'aac',type:'video/mp4'};
  }
  for(const codec of ['vp9','vp8']){
    if(await canEncodeVideo(codec,options)&&(!withAudio||await canEncodeAudio('opus',{numberOfChannels:2,sampleRate:48000,bitrate:144000}))){
      return {ext:'webm',video:codec,audio:'opus',type:'video/webm'};
    }
  }
  if(typeof MediaRecorder==='function'&&HTMLCanvasElement.prototype.captureStream){
    for(const [ext,mimes] of [['mp4',['video/mp4;codecs=avc1.42E028,mp4a.40.2','video/mp4']],['webm',['video/webm;codecs=vp8,opus','video/webm']]]){
      const mime=mimes.find(m=>MediaRecorder.isTypeSupported(m));if(mime)return {ext,type:'video/'+ext,recorder:mime};
    }
  }
  throw new Error('浏览器缺少视频编码支持。请用 Chrome 或 Edge 打开此页面。');
}
function abort(signal){if(signal.aborted)throw new DOMException('已取消导出','AbortError')}
// Older browsers record at real time. The frame-accurate WebCodecs path is preferred.
async function realtime({movie,plan,prefs,width,profile,buffer,progress,signal,context}){
  const element=movie.render(plan,0,prefs,width),stream=element.captureStream(FPS);
  const chunks=[];let track,rec;
  try{
    if(buffer){
      const route=context.createMediaStreamDestination();track=context.createBufferSource();track.buffer=buffer;track.connect(route);
      for(const a of route.stream.getAudioTracks())stream.addTrack(a);
    }
    rec=new MediaRecorder(stream,{mimeType:profile.recorder,videoBitsPerSecond:bitrateFor(width),audioBitsPerSecond:160000});
    let failed=false;
    const done=new Promise((resolve)=>{rec.onstop=resolve;rec.onerror=()=>{failed=true;resolve()};rec.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)}});
    rec.start(600);if(track)track.start();const start=performance.now();let last=-1;
    while(!failed){
      abort(signal);
      if(document.hidden)throw new Error('请保持网页在前台，重新导出。');
      const t=(performance.now()-start)*.001;
      if(t>=plan.seconds)break;
      if(Math.floor(t*FPS)!==last){movie.render(plan,t,prefs,width);last=Math.floor(t*FPS);progress(t/plan.seconds)}
      await new Promise(r=>setTimeout(r,10));
    }
    if(rec.state!=='inactive')rec.stop();await done;
    if(failed||!chunks.length)throw new Error('录制失败，请降低分辨率再试。');
    return new Blob(chunks,{type:profile.type});
  }finally{
    if(rec&&rec.state!=='inactive')rec.stop();
    if(track){try{track.stop()}catch{} track.disconnect()}
    stream.getTracks().forEach(t=>t.stop());
  }
}
export async function encode(args){
  const {movie,plan,prefs,width,profile,buffer,progress,signal}=args;
  abort(signal);
  if(profile.recorder)return realtime(args);
  const element=movie.render(plan,0,prefs,width);
  const target=new BufferTarget();
  const output=new Output({format:profile.ext==='mp4'?new Mp4OutputFormat({fastStart:'in-memory'}):new WebMOutputFormat(),target});
  const video=new CanvasSource(element,{codec:profile.video,bitrate:bitrateFor(width),keyFrameInterval:2,latencyMode:'quality'});
  output.addVideoTrack(video,{frameRate:FPS});
  let audio;
  if(buffer){audio=new AudioBufferSource({codec:profile.audio,bitrate:160000});output.addAudioTrack(audio)}
  const starts=new Set(plan.beats.map(b=>b.frame));
  try{
    await output.start();abort(signal);
    if(audio){await audio.add(buffer);audio.close()}
    let lastYield=performance.now();
    for(let i=0;i<plan.frames;i++){
      abort(signal);
      if(i)movie.render(plan,i/FPS,prefs,width);
      await video.add(i/FPS,1/FPS,{keyFrame:starts.has(i)});
      if(i%3===0||i===plan.frames-1)progress((i+1)/plan.frames);
      if(performance.now()-lastYield>45){await timing();lastYield=performance.now()}
    }
    video.close();await output.finalize();abort(signal);
    if(!target.buffer?.byteLength)throw new Error('导出失败，未收到视频数据。');
    return new Blob([target.buffer],{type:profile.type});
  }catch(error){try{if(output.state!=='finalized'&&output.state!=='canceled')await output.cancel()}catch{}throw error}
}
