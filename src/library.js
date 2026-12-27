// Local projects only. Each one stores its four element choices, any recorded voice, settings and a cover.
const open=()=>new Promise((resolve,reject)=>{
  const req=indexedDB.open('zapi-studio-local',1);
  req.onupgradeneeded=()=>{req.result.createObjectStore('projects',{keyPath:'id'})};
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
});
async function request(mode,perform){
  const db=await open();try{
    return await new Promise((resolve,reject)=>{
      const txn=db.transaction('projects',mode);const q=perform(txn.objectStore('projects'));
      txn.oncomplete=()=>resolve(q.result);txn.onerror=txn.onabort=()=>reject(txn.error);
    });
  }finally{db.close()}
}
export class Library {
  saved=[];privateMode=false;
  async read(){try{this.saved=await request('readonly',s=>s.getAll());this.saved.sort((a,b)=>b.at-a.at)}catch{this.privateMode=true}}
  find(key){return this.saved.find(p=>p.id===key)}
  async put(project){
    if(!this.privateMode){try{await request('readwrite',s=>s.put(project))}catch{this.privateMode=true}}
    this.saved=[project,...this.saved.filter(s=>s.id!==project.id)];
  }
  async remove(key){
    if(!this.privateMode){try{await request('readwrite',s=>s.delete(key))}catch{throw new Error('浏览器暂时无法删除本地作品')}}
    this.saved=this.saved.filter(s=>s.id!==key);
  }
}
// A compact stable identifier for an edit, independent of time and playback position.
export function projectKey(state){
  const src=JSON.stringify([state.story,state.edits,state.prefs]);
  let a=0x12345678,b=0x30914;
  for(let i=0;i<src.length;i++){
    a=Math.imul(a^src.charCodeAt(i),16777619);b=Math.imul(b+src.charCodeAt(i),65599);
  }
  return (a>>>0).toString(36)+'-'+(b>>>0).toString(36);
}
