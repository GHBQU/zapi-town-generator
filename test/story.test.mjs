import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cast,places,rules,endings,roll,firstStory,plan,locate,normalizeStory,baseLines,slots,FPS,allLines} from '../src/story.js';
import {projectKey} from '../src/library.js';
const asset=name=>JSON.parse(readFileSync(new URL('../assets/'+name+'.json',import.meta.url),'utf8'));
const bank=asset('voices');

test('Every combination has ten synchronized beats and a contextual ending',()=>{
  const stories=new Set(),tails=new Set();
  for(let actor=0;actor<cast.length;actor++)for(let place=0;place<places.length;place++)
   for(let rule=0;rule<rules.length;rule++)for(let end=0;end<endings.length;end++){
    const s={actor,place,rule,end},p=plan(s,{},bank);
    const words=baseLines(s);
    assert.equal(p.beats.length,10);assert.ok(p.seconds>=13&&p.seconds<=24);
    assert.equal(p.beats[0].start,0);assert.equal(p.beats.at(-1).end,p.seconds);
    assert.equal(p.seconds,p.frames/FPS);
    for(const b of p.beats){
      assert.ok(b.audio?.mp3?.length>2000);assert.ok(b.audio.duration>.2&&b.audio.duration<b.duration);
      assert.equal(locate(p,b.start).i,b.index);assert.equal(locate(p,b.end-.001).i,b.index);
      assert.ok(Math.abs(b.frame-b.start*FPS)<.00001);
      assert.equal(b.line,words[b.index]);assert.equal(b.custom,false);
      assert.ok(b.line.split('/').length<=2);
    }
    stories.add(words.join(''));tails.add(words.slice(-2).join(''));
  }
  assert.equal(stories.size,1440);assert.equal(tails.size,40);
  assert.deepEqual(new Set(Object.keys(bank)),new Set(allLines()));
});

test('A roll always changes each unlocked element, a single roll changes one',()=>{
  for(let bits=0;bits<16;bits++){
    const locks=slots.filter((_,i)=>bits&(1<<i)).map(v=>v.key);
    for(const key of [null,...slots.map(s=>s.key)])for(const rnd of [0,.4,.99999999]){
      const s=roll(firstStory,locks,key,()=>rnd);assert.deepEqual(s,normalizeStory(s));
      for(const {key:k} of slots)assert.equal(s[k]===firstStory[k],locks.includes(k)||key!=null&&k!==key);
    }
  }
});

test('Replacing text never narrates a stale line, voice recordings change duration',()=>{
  const a=plan(firstStory,{0:{text:'我的小镇开门啦！'}},bank);
  assert.equal(a.beats[0].custom,true);assert.equal(a.beats[0].audio,null);
  const sound={pcm:'AAAA',duration:9.89};const b=plan(firstStory,{0:{text:'我的小镇开门啦！',audio:sound}},bank);
  assert.equal(b.beats[0].audio,sound);assert.ok(b.beats[1].start>9.89);
  assert.equal(plan(firstStory,{},bank).beats[0].custom,false);
});

test('Motion tracks and art include every rig and selection tile',()=>{
  const {motions,fps}=asset('motion');assert.equal(fps,30);
  for(const key of ['hello','wave','run','walk','clap','jump','fly','shock','sneeze','look','dance']){
    assert.ok(motions[key].f.length>=24);
    assert.ok(motions[key].f.every(v=>v.length===22&&v.every(Number.isFinite)));
    assert.ok(new Set(motions[key].f.map(v=>v.join(','))).size>4);
  }
  const art=asset('art');for(const {items} of slots)for(const item of items)assert.ok(art[item.id].startsWith('data:image/webp;base64,'));
});

test('Each saved variant can be recovered independently',()=>{
 const s={story:firstStory,edits:{},prefs:{music:true}};
 assert.equal(projectKey(s),projectKey(structuredClone(s)));
 assert.notEqual(projectKey(s),projectKey({...s,prefs:{music:false}}));
 assert.notEqual(projectKey(s),projectKey({...s,edits:{0:{text:'开场白'}}}));
});

test('Narration has room for the complete line, including any speaker attribution',()=>{
  for(const [line,clip] of Object.entries(bank)){
    const length=line.replace(/[，。！？、/]/gu,'').length;
    assert.ok(length/clip.duration < 7.5, 'Check for omitted words in ' + line);
  }
});
