import {icon} from './icons.js';
import art from '../assets/art.json';
import {cast,places,rules,endings,slots,beatNames,bare} from './story.js';
import {unpack,convertAudio} from './audio.js';
export const el=id=>document.getElementById(id);
export const escapeHTML=str=>String(str).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const tile=(kind,item)=>`<span class="tile ${kind}" data-id="${item.id}" style="background-color:${item.color}"><img alt="" draggable="false" src="${art[item.id]}"></span>`;
export function btn(key,title,img,cls='',attr='',size=21){
  return `<button data-btn="${key}" class="square-btn ${cls}" aria-label="${title}" title="${title}" ${attr}>${icon(img,size)}</button>`;
}
export function contentRows(s,locked){
  return slots.map(({key,label,items})=>{
    const item=items[s[key]],held=locked.includes(key);
    return `<div class="slot" id="slot-${key}" data-key="${key}" data-locked="${held}">
      <button class="pick" data-btn="choose" aria-label="选择${label}，当前${item.name}" aria-haspopup="dialog">
       ${tile(key,item)}<span class="field"><small>${label}</small><strong><span>${item.name}</span>${icon('down',17)}</strong></span>
      </button>
      <div class="slot-ops">
        ${btn('shuffle','随机更换'+label,'dice','single',held?'disabled':'',23)}
        ${btn('lock',(held?'解锁':'锁定')+label,held?'lock':'unlock','latch',`aria-pressed="${held}"`,21)}
      </div>
    </div>`;
  }).join('');
}
let timer;
export function toast(message,ms=2300){
  clearTimeout(timer);el('snack').textContent=message;el('snack').classList.add('show');timer=setTimeout(()=>el('snack').classList.remove('show'),ms);
}
export class Modal {
  constructor(){
    this.dialog=el('modal');this.shell=el('shell');
    this.dialog.addEventListener('cancel',e=>{e.preventDefault();this.close()});
    this.dialog.addEventListener('click',e=>{
      if(e.target===this.dialog){const r=this.dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)this.close()}
    });
    this.shell.onclick=e=>{const x=e.target.closest('[data-btn]');if(!x||x.disabled)return;
      const name=x.dataset.btn;if(name==='close'){this.close();return}
      Promise.resolve(this.action?.(name,x)).catch(err=>{console.error(err);this.error(err.message||'请稍后再试')})
    };
  }
  open(title,body,{footer='',wide=false,action=()=>{},cleanup=null,noClose=false}={}){
    this.cleanup?.();this.cleanup=cleanup;this.noClose=noClose;this.action=action;
    this.shell.innerHTML=`<div class="dialog-top"><h2 id="dialogtitle">${title}</h2><div class="spacer"></div>${noClose?'':btn('close','关闭','close','close','',20)}</div><div class="dialog-body">${body}<div class="line-status" id="notice" role="status"></div></div>${footer?`<div class="dialog-bottom">${footer}</div>`:''}`;
    this.dialog.className=wide?'wide':'';
    if(!this.dialog.open)this.dialog.showModal();
    else this.dialog.querySelector('.close')?.focus({preventScroll:true});
  }
  close(force=false){
    if(!this.dialog.open||this.noClose&&!force)return;
    this.cleanup?.();this.cleanup=null;this.noClose=false;this.dialog.close();this.shell.textContent='';this.action=null;
  }
  error(msg){if(el('notice')){el('notice').textContent=msg;el('notice').scrollIntoView({block:'nearest'})}}
}
export function chooser(modal,key,index,locked,onDone){
  const {items,label}=slots.find(s=>s.key===key);
  const html=`<div class="options ${key==='rule'?'rules':key==='end'?'ends':''}">${items.map((item,k)=>`<button data-btn="choose" data-id="${k}" class="option" aria-pressed="${index===k}">
    ${tile(key,item)}<span>${item.name}</span>${index===k?`<span class="picked">${icon('check',15)}</span>`:''}</button>`).join('')}</div>
    ${locked?'<p class="note">手动选择会更新已锁定的内容，之后随机时仍会保留。</p>':''}`;
  modal.open('选择'+label,html,{action:(name,b)=>{if(name==='choose'){modal.close();onDone(+b.dataset.id)}}});
}
export function guide(modal){
  const steps=[
   ['挑选故事元素','点图片或名称手动选择。行尾的小骰子只换这一项，锁住想保留的元素，再点“随机一下”。'],
   ['试听和改词','点画面或按空格播放。拖动进度条，或按左右方向键前后跳一秒。“编辑台词”可以逐句改写、试听和录音。'],
   ['保留喜欢的版本','点预览右上角的书签收藏作品。在“我的作品”里可以打开已收藏或已导出的故事，接着修改。'],
   ['下载竖屏短片','在“视频设置”选画质、配音和字幕，点“下载视频”即可导出。推荐使用 Chrome 或 Edge，编码期间请保持页面打开。'],
  ];
  modal.open('使用帮助',`<div class="guide">${steps.map(([head,msg])=>`<div class="help-line"><div><h3>${head}</h3><p class="note">${msg}</p></div></div>`).join('')}</div>
   <div class="credit">所有动画、混音与导出都在当前浏览器完成，无需登录或大语言模型。收藏和录音只保存在本机当前浏览器，清除网站数据或移动单页文件可能使记录不可用。<br>动作引擎来自 <a href="https://github.com/CocajolaOffical/town-story-engine" target="_blank" rel="noopener">Town Story Engine</a>，角色和场景为原创。<br><button class="text-btn" data-btn="credits">开源组件与许可 ${icon('right',15)}</button></div>`,{action:name=>{if(name==='credits')modal.open('开源组件与许可','<div class="note">本页面使用 Town Story Engine 的动作与弹簧模拟代码、Three.js、Mediabunny、FFmpeg AAC 编码器、Noto Sans SC 字体，以及用 MeloTTS 预先制作的中文旁白。完整许可随本页保存。</div><button class="button re-download" data-btn="licenses">下载许可文本</button>',{action:n=>{if(n==='licenses'){const a=document.createElement('a');const link=URL.createObjectURL(new Blob([LICENSE_TEXT],{type:'text/plain;charset=UTF-8'}));a.href=link;a.download='开源组件许可.txt';a.click();setTimeout(()=>URL.revokeObjectURL(link),5000)}}})}});
}
export function optionsPanel(modal,prefs,save){
  let choice={...prefs};
  function toggle(key,msg,img){return `<button data-btn="toggle" data-kind="${key}" class="toggle-row" role="switch" aria-checked="${choice[key]}"><span class="label">${icon(img,20)}${msg}</span><span class="toggle"></span></button>`}
  function row(kind,caption,img,items){return `<div class="setting"><span class="label">${icon(img,20)}${caption}</span><div class="choices">${items.map(([k,v])=>`<button data-btn="set" data-kind="${kind}" aria-pressed="${k===choice[kind]}" data-val="${k}">${v}</button>`).join('')}</div></div>`}
  const html=toggle('narration','中文旁白与录音','mic')+toggle('music','背景音乐','music')+toggle('sfx','动作音效','sound')+toggle('captions','视频字幕','text')+
   row('style','字幕样式','text',[['yellow','活力黄'],['peach','蜜桃粉'],['plain','简洁白']])+row('width','导出画质','format',[[540,'540p'],[720,'720p'],[1080,'1080p']])+`<p class="note" id="quality"></p><p class="note">播放器静音只影响试听。上面的声音设置会同时应用到预览和下载的视频。</p>`;
  const update=()=>{
    el('quality').textContent=`竖屏 9:16　·　${choice.width} × ${choice.width*16/9}　·　24 帧/秒`;
    modal.shell.querySelectorAll('[data-kind]').forEach(b=>{
      const k=b.dataset.kind;
      if(b.dataset.btn==='toggle')b.setAttribute('aria-checked',!!choice[k]);
      else{b.setAttribute('aria-pressed',b.dataset.val===String(choice[k]));b.disabled=k==='style'&&!choice.captions}
    });
  };
  modal.open('视频设置',html,{footer:'<button data-btn="close" class="text-btn">取消</button><button data-btn="save" class="button primary">应用设置</button>',action:(n,b)=>{
    const key=b.dataset.kind;if(n==='save'){modal.close();save(choice);return}
    if(n==='toggle')choice[key]=!choice[key];else choice[key]=key==='width'?+b.dataset.val:b.dataset.val;update();
  }});update();
}
export function shelf(modal,library,onOpen,onSave,onRemove){
  const projects=library.saved;
  if(!projects.length){modal.open('我的作品',`<div class="empty"><img src="${art.rich}" alt=""><h3>还没有收藏的作品</h3><p class="note">收藏后可以在这里重新打开，接着修改或下载。</p><button class="button primary" data-btn="save">${icon('bookmark',18)} 收藏当前作品</button></div>`,{action:()=>{modal.close();onSave()}});return}
  const items=projects.map(({state,id,cover,at})=>{
    const s=state.story,date=new Date(at);
    return `<div class="card"><button class="card-open" data-btn="open" data-id="${id}"><img src="${cover}" alt="" loading="lazy"><strong>${rules[s.rule].name}</strong><small>${cast[s.actor].name} · ${places[s.place].name}</small><small>${date.getFullYear()}/${date.getMonth()+1}/${date.getDate()}</small></button>${btn('remove','删除作品','trash','card-del',`data-id="${id}"`,17)}</div>`;
  });
  modal.open('我的作品',`<p class="note">${library.privateMode?'本机存储不可用，作品仅在本次打开期间保留。':'作品保存在当前浏览器里，点击封面即可继续编辑。'}</p><div class="shelf-list">${items.join('')}</div>`,{wide:true,action:async(n,b)=>{
    const key=b.dataset.id,project=library.find(key);if(!project)return;
    if(n==='open'){modal.close();onOpen(project.state);return}
    modal.open('删除这条作品？',`<div class="shelf-remove"><p class="note">将删除《${rules[project.state.story.rule].name}》在当前浏览器里的收藏，包括随作品保存的录音。已下载的视频会保留。</p><div><button class="button" data-btn="back">保留</button><button class="button danger" data-btn="yes">删除</button></div></div>`,{action:async name=>{if(name==='yes'){await library.remove(key);onRemove()}shelf(modal,library,onOpen,onSave,onRemove)}});
  }});
}


export function scriptPanel(modal,movie,edits,sound,bank,onApply){
  let draft=structuredClone(edits),capture=null,requesting=false,stream=null,open=true,activeListen=null,recordTime=0,timer,op=0;
  const keys=movie.beats.map(b=>b.index);
  const html=`<p class="note">每句最多 24 个字。改写后该句只显示字幕，点麦克风可录入自己的旁白。恢复原句会带回预设配音。</p><div class="line-status" id="micNotice" aria-live="polite"></div><div class="lines">${movie.beats.map((b,i)=>`<div class="sentence" data-line="${i}">
   ${btn('listen','试听第'+(i+1)+'句','play','speak','',16)}
   <label><small></small><input spellcheck="false" maxlength="24" aria-label="第${i+1}句台词" placeholder="${escapeHTML(bare(b.base))}" value="${escapeHTML(draft[i]?.text??bare(b.base))}"></label>
   ${btn('record','录制第'+(i+1)+'句','mic','record','',18)}
   ${btn('reset','恢复第'+(i+1)+'句','back','reset','',17)}
  </div>`).join('')}</div>`;
  const row=i=>modal.shell.querySelector('[data-line="'+i+'"]');
  const canRecord=typeof MediaRecorder!=='undefined'&&!!navigator.mediaDevices?.getUserMedia;
  const msg=(text)=>{if(el('micNotice')){el('micNotice').textContent=text;el('micNotice').scrollIntoView({block:'nearest'})}};
  const audio=i=>{
    const b=movie.beats[i];
    if(draft[i]?.audio)return draft[i].audio;
    if(draft[i]?.text&&bare(draft[i].text)!==bare(b.base))return null;
    return bank[b.base];
  };
  const refresh=()=>{
    for(const i of keys){
      const r=row(i),listen=r.querySelector('.speak'),record=r.querySelector('.record'),reset=r.querySelector('.reset');
      const text=!!draft[i]?.text,hasVoice=!!draft[i]?.audio,working=capture?.line===i,playing=activeListen===i,unavailable=requesting||!!capture;
      listen.disabled=!audio(i)||unavailable;listen.classList.toggle('on',playing);
      listen.innerHTML=icon(playing?'stop':'play',16);
      listen.title=listen.ariaLabel=playing?'停止试听':audio(i)?'试听第'+(i+1)+'句':'这一句没有旁白';
      record.disabled=!canRecord||unavailable&&!working;record.classList.toggle('voice',hasVoice);record.classList.toggle('on',working);
      record.innerHTML=icon(working?'stop':'mic',18);
      record.title=record.ariaLabel=working?'停止录音':hasVoice?'重新录制第'+(i+1)+'句':'录制第'+(i+1)+'句';
      r.classList.toggle('recording',working);r.querySelector('input').disabled=unavailable;
      reset.disabled=unavailable||!text&&!hasVoice;
      const tag=working?'正在录音 '+Math.floor(recordTime/1000)+' 秒，点方块停止':hasVoice?'已录音 '+draft[i].audio.duration.toFixed(1)+' 秒':!audio(i)?'仅字幕':beatNames[i];
      r.querySelector('small').textContent=String(i+1).padStart(2,'0')+' · '+tag;
    }
    modal.shell.querySelector('[data-btn="resetAll"]').disabled=requesting||!!capture||!Object.keys(draft).length;
    modal.shell.querySelector('[data-btn="apply"]').disabled=requesting||!!capture;
  };
  function release(){clearInterval(timer);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null}
  function stopAudio(){op++;sound.stop();activeListen=null}
  function reset(i){delete draft[i];row(i).querySelector('input').value=bare(movie.beats[i].base)}
  async function record(i){
    if(capture){if(capture.media.state==='recording')capture.media.stop();return}
    if(requesting)return;
    stopAudio();requesting=true;refresh();
    try{
      await sound.unlock();if(!open)return;
      stream=await navigator.mediaDevices.getUserMedia({audio:{noiseSuppression:true,echoCancellation:true,channelCount:1},video:false});
      if(!open){release();return}
      const media=new MediaRecorder(stream),parts=[];const start=performance.now();
      capture={media,line:i};recordTime=0;msg('');
      media.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
      media.onerror=()=>{release();if(open){msg('录音失败，请检查麦克风。');capture=null;refresh()}};
      media.onstop=async()=>{
        release();if(!open)return;
        try{
          if(performance.now()-start<350||!parts.length)throw new Error('录音太短，请再试一次。');
          const buf=await sound.context.decodeAudioData(await new Blob(parts,{type:media.mimeType}).arrayBuffer());
          if(!open)return;
          if(buf.duration<.25||buf.duration>13)throw new Error('请将每句录音控制在 12 秒以内。');
          draft[i]={...draft[i],audio:convertAudio(buf)};
        }catch(e){if(open)msg(e.message||'录音无法读取，请重试。')}
        finally{capture=null;if(open)refresh()}
      };
      media.start();timer=setInterval(()=>{
        recordTime=performance.now()-start;
        if(recordTime>=12000&&media.state==='recording'){clearInterval(timer);media.stop()}
        if(open)row(i).querySelector('small').textContent='正在录音 '+Math.ceil(recordTime/1000)+' 秒，点方块停止';
      },350);
    }catch(e){
      release();capture=null;msg(e.name==='NotAllowedError'?'麦克风尚未获准使用。可以继续编辑字幕，或在浏览器中允许麦克风后重试。':'没有可用的麦克风，可继续编辑字幕。');
    }finally{requesting=false;if(open)refresh()}
  }
  modal.open('编辑台词',html,{wide:true,footer:'<button class="text-btn" data-btn="resetAll">全部还原</button><div class="spacer"></div><button class="button primary" data-btn="apply">应用台词</button>',
    cleanup:()=>{open=false;stopAudio();if(capture?.media.state==='recording')capture.media.stop();release()},
    action:async(n,b)=>{
      const i=Number(b.closest('[data-line]')?.dataset.line);
      if(n==='record'){await record(i);return}
      const last=activeListen;stopAudio();
      if(n==='apply'){
        for(const i of keys){if(draft[i]?.text)draft[i].text=draft[i].text.trim()}
        modal.close();onApply(draft);return;
      }
      if(n==='resetAll')keys.forEach(reset);
      if(n==='reset')reset(i);
      if(n==='listen'&&last!==i&&audio(i)){
        const num=op;activeListen=i;refresh();
        try{await sound.unlock();const buf=await unpack(audio(i),sound.context);if(num!==op||!open)return;sound.play(buf,0,()=>{activeListen=null;if(open)refresh()})}
        catch{msg('无法播放这段音频，请检查浏览器声音权限。');activeListen=null}
      }
      if(open)refresh();
    }});
  modal.shell.querySelector('.lines').addEventListener('input',e=>{
    const i=Number(e.target.closest('[data-line]').dataset.line),v=e.target.value.trim();stopAudio();
    const copy=draft[i]?.audio;
    if(!v||bare(v)===bare(movie.beats[i].base))delete draft[i];else draft[i]={text:v};
    if(copy)draft[i]={...draft[i],audio:copy};refresh();
  });
  if(!canRecord)msg('当前浏览器不支持麦克风录音，可以改写字幕。');refresh();
}

