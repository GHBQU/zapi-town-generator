import {icon} from './icons.js';
import {slots} from './story.js';
export const renderTile=(kind,item,art)=>`<span class="tile ${kind}" data-id="${item.id}" style="background-color:${item.color}"><img alt="" draggable="false" src="${art[item.id]}"></span>`;
export function btn(key,title,img,cls='',attr='',size=21){
  return `<button data-btn="${key}" class="square-btn ${cls}" aria-label="${title}" title="${title}" ${attr}>${icon(img,size)}</button>`;
}
export function renderRows(s,locked,art){
  return slots.map(({key,label,items})=>{
    const item=items[s[key]],held=locked.includes(key);
    return `<div class="slot" id="slot-${key}" data-key="${key}" data-locked="${held}">
      <button class="pick" data-btn="choose" aria-label="选择${label}，当前${item.name}" aria-haspopup="dialog">
       ${renderTile(key,item,art)}<span class="field"><small>${label}</small><strong><span>${item.name}</span>${icon('down',17)}</strong></span>
      </button>
      <div class="slot-ops">
        ${btn('shuffle','随机更换'+label,'dice','single',held?'disabled':'',23)}
        ${btn('lock',(held?'解锁':'锁定')+label,held?'lock':'unlock','latch',`aria-pressed="${held}"`,21)}
      </div>
    </div>`;
  }).join('');
}
