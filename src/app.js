import {slots,roll,normalizeStory,firstStory,baseLines,plan,FPS} from './story.js';
import bank from '../assets/voices.json';
import {Movie} from './movie.js';
import {Sound,mixTrack,prepareNarration} from './audio.js';
import {icon,icons} from './icons.js';
import {contentRows,el,chooser,guide,toast,Modal,optionsPanel,scriptPanel,shelf,escapeHTML} from './ui.js';
import {Library,projectKey} from './library.js';

const defaults={narration:true,sfx:true,music:true,captions:true,style:'yellow',width:1080};
const small=()=>matchMedia('(max-width:780px)').matches;
const format=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
const stateCopy=s=>structuredClone(s);
const previewWidth=()=>small()?540:720;
icons();
const modal=new Modal(),sound=new Sound(),library=new Library();
let movie,project={story:{...firstStory},edits:{},prefs:{...defaults}},current=plan(firstStory,{},bank),key=projectKey(project);
let locks=[],back=[],ahead=[],cursor=0,playing=false,busy=false,queued=0,progressTimer=0,scrubbing=false,showAfterSeek=false;
let origin=0,frameId=0,lastFrame=-1,mix=null,cover='',exported=null,ready=false,toastId=0;
const ui=el('slots'),seek=el('seek'),stage=el('stage');
function syncHeader(){
  const saved=!!library.find(key);const star=el('bookmark');
  star.innerHTML=icon(saved?'saved':'bookmark',22);star.title=star.ariaLabel=saved?'已收藏，查看我的作品':'收藏到我的作品';
  star.setAttribute('aria-pressed',saved);el('savedDot').hidden=!library.saved.length;
  el('undo').disabled=!back.length;el('redo').disabled=!ahead.length;
  el('random').disabled=locks.length===4;el('random').title=locks.length===4?'已锁定所有元素，请先解锁一项':'随机更换未锁定的元素';
  el('random').querySelector('span').textContent=locks.length===4?'已全部锁定':'随机一下';
}
function syncRows(changed=[]){
  const focus=document.activeElement?.closest('.slot'),btn=document.activeElement?.dataset.btn;
  ui.innerHTML=contentRows(project.story,locks);
  for(const k of changed)el('slot-'+k).classList.add('swap');
  if(focus&&btn)el(focus.id)?.querySelector('[data-btn="'+btn+'"]').focus({preventScroll:true});
  syncHeader();
}
function syncTime(){
  const t=Math.min(current.seconds,cursor),r=t/current.seconds;
  seek.max=current.seconds;seek.value=t;seek.style.setProperty('--seek',r*100+'%');
  seek.setAttribute('aria-valuetext',format(t)+' / '+format(current.seconds));
  el('elapsed').textContent=format(t);el('duration').textContent=format(current.seconds);
}
function draw(){
  if(!movie||busy)return;
  movie.render(current,cursor,project.prefs,previewWidth());lastFrame=Math.floor(cursor*FPS);syncTime();
}
function shotPreview(){
  // A saved cover is always frame zero, even after scrubbing or changing an ending.
  if(!cover&&movie){
    const buf=document.createElement('canvas');buf.width=288;buf.height=512;
    if(cursor>0||busy)movie.render(current,0,project.prefs,previewWidth());
    buf.getContext('2d').drawImage(el('movie'),0,0,buf.width,buf.height);cover=buf.toDataURL('image/webp',.9);
    if(!busy&&cursor>0)draw();
  }return cover;
}
function controls(isOn){
  const name=isOn?'暂停':cursor>=current.seconds?'重播':'播放';
  el('play').innerHTML=icon(isOn?'pause':cursor>=current.seconds?'back':'play',isOn?19:23);el('play').ariaLabel=name;el('play').title=name+'（空格）';
  el('tapPlay').ariaLabel=name+'短片';
}
let warmTimer;
function prepare(){
  clearTimeout(warmTimer);
  if(project.prefs.narration)warmTimer=setTimeout(()=>prepareNarration(current),450);
}
function audioTrack(){
  if(!mix){
    const pending=mixTrack(current,project.prefs);
    pending.catch(()=>{if(mix===pending)mix=null});
    mix=pending;
  }
  return mix;
}
function stop(){
  queued++;playing=false;sound.stop();cancelAnimationFrame(frameId);controls(false);
}
function tick(){
  if(!playing)return;
  cursor=Math.min(current.seconds,(performance.now()-origin)*.001);
  if(Math.floor(cursor*FPS)!==lastFrame||cursor===current.seconds)draw();
  if(cursor>=current.seconds){stop();return}
  frameId=requestAnimationFrame(tick);
}
async function play(){
  if(!ready||busy||modal.dialog.open)return;
  if(cursor>=current.seconds-.008){cursor=0;draw()}
  const token=++queued;playing=true;controls(true);
  const waiting=setTimeout(()=>{if(token===queued)toast('正在载入本段旁白…',1800)},750);
  try{
    const [buf]=await Promise.all([audioTrack(),sound.unlock()]);if(token!==queued||!playing)return;
    sound.play(buf,cursor);
  }catch(e){if(token!==queued)return;console.error(e);toast('暂时无法播放声音，正在静音预览。')}
  finally{clearTimeout(waiting)}
  if(token!==queued)return;origin=performance.now()-cursor*1000;tick();
}
function togglePlay(animate=false){
  if(!ready||busy)return;
  if(playing)stop();else play();
  if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const q=el('feedback');q.innerHTML=icon(playing?'play':'pause',28);q.hidden=true;void q.offsetWidth;q.hidden=false;
    clearTimeout(progressTimer);progressTimer=setTimeout(()=>q.hidden=true,520);
  }
}
function jumpTo(t,keep=playing){stop();cursor=Math.min(current.seconds,Math.max(0,t));draw();controls(false);if(keep&&cursor<current.seconds)play()}
function mute(){
  sound.mute(!sound.muted);el('mute').innerHTML=icon(sound.muted?'mute':'volume');el('mute').title=el('mute').ariaLabel=sound.muted?'打开预览声音':'预览静音';
}
function updateScreen(){
  const enlarged=!!document.fullscreenElement||stage.classList.contains('expanded');
  el('screen').title=el('screen').ariaLabel=enlarged?'退出全屏':'全屏预览';el('screen').innerHTML=icon(enlarged?'shrink':'expand',24);
  document.body.style.overflow=enlarged?'hidden':'';el('bookmark').hidden=enlarged;
}
async function expand(){
  if(document.fullscreenElement){try{await document.exitFullscreen()}catch{}return}
  if(stage.classList.contains('expanded')){stage.classList.remove('expanded');updateScreen();return}
  try{await stage.requestFullscreen()}catch{stage.classList.add('expanded');updateScreen()}
}
function dropOutput(){if(exported)URL.revokeObjectURL(exported.url);exported=null}
function replace(next,{remember=true,position=0}={}){
  if(busy||!ready)return;
  const newKey=projectKey(next);if(key===newKey)return;
  const changed=slots.filter(s=>project.story[s.key]!==next.story[s.key]).map(s=>s.key);
  const resume=playing;stop();
  if(remember){back.push(project);if(back.length>40)back.shift();ahead=[]}
  project=next;key=newKey;dropOutput();mix=null;cover='';
  current=plan(project.story,project.edits,bank);
  cursor=position==='end'?current.beats[8].start:Math.min(current.seconds,Math.max(0,position));
  syncRows(changed);draw();controls(false);prepare();
  if(resume)play();
}
function chooseStory(story){
  const prev=baseLines(project.story),next=baseLines(story),edits={};let removed=false;
  for(const [i,edit] of Object.entries(project.edits)){
    if(prev[i]===next[i])edits[i]=edit;else removed=true;
  }
  const changes=slots.filter(s=>story[s.key]!==project.story[s.key]);
  if(!changes.length)return;
  const ending=changes.length===1&&changes[0].key==='end';
  replace({story,edits,prefs:project.prefs},{position:ending?'end':0});
  if(removed)toast('情节已更新，点击撤销可找回上版台词和录音。');else if(ending)toast('已切到结局，按播放试试看',1800);
}
function historyMove(direction){
  if(busy||modal.dialog.open)return;
  const src=direction==='back'?back:ahead,dest=direction==='back'?ahead:back;
  if(!src.length)return;dest.push(project);replace(src.pop(),{remember:false});
}
async function saveProject(silent=false){
  const p={state:stateCopy(project),id:key,cover:shotPreview(),at:Date.now()};
  await library.put(p);syncHeader();
  if(!silent)toast(library.privateMode?'存储受限，已在本次页面内收藏。':'已保存到“我的作品”');
}
function openLibrary(){
  stop();shelf(modal,library,p=>{
    const saved=stateCopy(p);saved.story=normalizeStory(p.story);saved.prefs={...defaults,...p.prefs};
    if(projectKey(saved)===key)jumpTo(0,false);else replace(saved);toast('已打开收藏的作品');
  },()=>saveProject(),()=>syncHeader());
}
function saveLink(url,name){
  const a=document.createElement('a');a.href=url;a.download=name;a.rel='noopener';document.body.appendChild(a);a.click();a.remove();
}
function finished(file,download=true){
  const {url,name,size,ext}=file;
  const body=`<div class="encode"><img class="progress-cover" src="${cover}" alt=""><p class="status-main">${current.rule.name}</p>
    <p class="note">${ext.toUpperCase()} · ${project.prefs.width}p · ${current.seconds.toFixed(1)} 秒 · ${(size/1048576).toFixed(1)} MB</p>
    <div class="note">已请求下载。如果没有开始，请点下方按钮。</div>
    <a class="button primary re-download" href="${url}" download="${escapeHTML(name)}">${icon('download',20)}再次下载视频</a>
    <button data-btn="poster" class="again">${icon('camera',17)}另存封面图片</button>
    ${library.privateMode?'<p class="note warn">本机存储受限，请保留下好的视频。</p>':''}</div>`;
  modal.open('短片制作完成',body,{action:n=>{
    if(n==='poster'){
      movie.render(current,0,project.prefs,1080);
      const png=el('movie').toDataURL('image/png');saveLink(png,name.replace(/\.[a-z0-9]+$/i,'.png'));draw();
    }
  }});
  if(download)saveLink(url,name);
}
async function renderOut(){
  if(!ready||busy)return;stop();
  if(exported?.key===key){finished(exported);return}
  const image=shotPreview(),ctrl=new AbortController();busy=true;
  const prefs=project.prefs,width=prefs.width;
  const html=`<div class="encode"><img src="${image}" alt="" class="progress-cover"><div class="status-main" id="exportHeadline">正在准备声音与画面</div><div class="progress-bar" role="progressbar" aria-label="视频导出进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div id="progress" style="width:0%"></div></div><p class="note" id="exportDetail">本机处理，无需上传</p></div>`;
  modal.open('正在制作短片',html,{noClose:true,footer:'<button class="text-btn" data-btn="cancel">取消导出</button>',action:(n,b)=>{if(n==='cancel'){ctrl.abort();b.disabled=true;b.textContent='正在取消…'}}});
  let wake=null;
  try{
    const resume=sound.unlock().catch(()=>null);
    if(navigator.wakeLock?.request){try{wake=await navigator.wakeLock.request('screen')}catch{}}
    // Download the encoder only when exporting on Pages. The single-file
    // version resolves both dynamic imports from its embedded bundle.
    const interrupted=new Promise((_,reject)=>{
      ctrl.signal.addEventListener('abort',()=>reject(ctrl.signal.reason),{once:true});
    });
    ctrl.signal.throwIfAborted();
    const codec=import('./export.js').catch(()=>{throw new Error('无法加载视频编码器，请检查网络并刷新网页后重试。')});
    const [buf,{encode,encoderFor}]=await Promise.race([Promise.all([audioTrack(),codec]),interrupted]);
    const profile=await Promise.race([encoderFor(width,!!buf),interrupted]);
    if(profile.recorder)await resume;
    const detail=`${profile.ext.toUpperCase()} · ${width} × ${width*16/9} · 请保持页面打开`;
    const progress=r=>{
      const percent=Math.min(99,Math.floor(100*r));el('progress').style.width=percent+'%';
      el('progress').parentNode.setAttribute('aria-valuenow',percent);
      el('exportHeadline').textContent=`${percent===99?'正在封装文件':'正在生成视频'}　${percent}%`;
      el('exportDetail').textContent=detail;
    };
    progress(0);
    const blob=await encode({movie,plan:current,prefs,width,profile,buffer:buf,signal:ctrl.signal,progress,context:sound.context});
    if(ctrl.signal.aborted)throw new DOMException('已取消','AbortError');
    const url=URL.createObjectURL(blob);const name=`扎啤小镇-${current.actor.name}-${current.rule.name}-${width}p.${profile.ext}`;
    exported={key,url,name,size:blob.size,ext:profile.ext};
    finished(exported);saveProject(true).catch(console.warn);
  }catch(e){
    if(e.name==='AbortError'||ctrl.signal.aborted){modal.close(true);toast('已取消导出，故事仍在编辑区。')}
    else{
      console.error(e);
      modal.open('视频没有导出',`<p class="note warn">${escapeHTML(/[一-\u9fa5]/.test(e.message)?e.message:'当前设备暂时无法完成编码，请尝试较低画质，或用 Chrome、Edge 打开本页。')}</p>`,{footer:'<button data-btn="settings" class="button primary">调整视频设置</button><button data-btn="close" class="button">返回</button>',action:()=>{modal.close();openSettings()}});
    }
  }finally{
    try{await wake?.release()}catch{}busy=false;if(!movie.lost)draw();
  }
}
function openSettings(){stop();optionsPanel(modal,project.prefs,prefs=>{replace({...project,prefs},{position:cursor});toast('视频设置已应用',1400)})}
function edit(){stop();scriptPanel(modal,current,project.edits,sound,bank,edits=>{
  const custom=Object.keys(edits).length;
  replace({...project,edits,prefs:custom?{...project.prefs,captions:true}:project.prefs});
  toast(current.beats.some(b=>b.custom&&!b.audio)?'台词已更新，未录音的改写句将只显示字幕。':'台词已应用');
})}
function events(){
  el('random').onclick=()=>chooseStory(roll(project.story,locks));
  ui.onclick=e=>{
    const btn=e.target.closest('[data-btn]');if(!btn||btn.disabled||busy)return;
    const key=btn.closest('.slot').dataset.key,name=btn.dataset.btn,held=locks.includes(key);
    if(name==='lock'){
      locks=held?locks.filter(x=>x!==key):[...locks,key];syncRows();
      if(locks.length===4)toast('已锁定全部元素。解锁任意一项即可随机。');return;
    }
    if(name==='shuffle')chooseStory(roll(project.story,locks,key));
    if(name==='choose'){
      stop();chooser(modal,key,project.story[key],held,k=>chooseStory({...project.story,[key]:k}));
    }
  };
  el('play').onclick=()=>togglePlay();el('tapPlay').onclick=()=>togglePlay(true);
  el('mute').onclick=mute;el('screen').onclick=expand;document.addEventListener('fullscreenchange',updateScreen);
  el('undo').onclick=()=>historyMove('back');el('redo').onclick=()=>historyMove('ahead');
  el('shelf').onclick=openLibrary;el('help').onclick=()=>{stop();guide(modal)};
  el('bookmark').onclick=()=>{if(library.find(key))openLibrary();else saveProject()};
  el('script').onclick=edit;el('settings').onclick=openSettings;el('download').onclick=renderOut;
  seek.addEventListener('pointerdown',()=>{showAfterSeek=playing;scrubbing=true;stop()});
  seek.addEventListener('input',()=>{const v=Number(seek.value);jumpTo(v,!scrubbing&&playing)});
  const scrubEnd=()=>{if(!scrubbing)return;scrubbing=false;if(showAfterSeek&&cursor<current.seconds)play()};
  window.addEventListener('pointerup',scrubEnd);window.addEventListener('pointercancel',scrubEnd);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stop()});
  document.addEventListener('keydown',e=>{
    if(modal.dialog.open||busy||!ready)return;
    if(e.key==='Escape'&&stage.classList.contains('expanded')){expand();return}
    if(e.target?.matches('input,textarea,[contenteditable]'))return;
    if(e.code==='Space'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){if(e.target?.matches('button:focus-visible')&&e.target.id!=='play'&&e.target.id!=='tapPlay')return;e.preventDefault();if(!e.repeat)togglePlay(true)}
    if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();jumpTo(cursor+(e.code==='ArrowRight'?1:-1))}
    if(e.code==='KeyZ'&&(e.metaKey||e.ctrlKey)){e.preventDefault();historyMove(e.shiftKey?'ahead':'back')}
  });
  window.addEventListener('pagehide',()=>{stop();dropOutput()});
  window.addEventListener('resize',()=>{if(!busy&&ready&&el('movie').width!==previewWidth())draw()});
}
async function init(){
  syncRows();syncTime();const read=library.read().then(syncHeader);
  try{
    await document.fonts.load('900 58px Town','在扎啤小镇').catch(()=>{});await document.fonts.ready;
    movie=new Movie(el('movie'));draw();events();ready=true;el('loading').hidden=true;el('app').inert=false;prepare();
    movie.onRestore=()=>{stop();if(!busy)draw()};
    await read;
  }catch(e){
    console.error(e);el('app').inert=false;el('loading').classList.remove('boot');el('loading').innerHTML='<strong>浏览器暂时无法显示 3D 画面</strong><span>请使用支持 WebGL 2 的 Chrome 或 Edge</span><button class="button primary" id="retry">重新载入</button>';
    el('retry').onclick=()=>location.reload();
    el('help').onclick=()=>guide(modal);
  }
}
init();
