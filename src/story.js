// The four slots are independent. Each ending has its own two-beat punchline for every rule.
export const cast = [
  ['mail','邮差阿麦','今天，邮差阿麦，','#ffe8a3'],
  ['flower','花匠小桃','今天，花匠小桃，','#ffd7dc'],
  ['pilot','发明家阿蓝','今天，发明家阿蓝，','#bce5ff'],
  ['chef','面包师可可','今天，面包师可可，','#ffd5b5'],
  ['music','鼓手悠悠','今天，鼓手悠悠，','#e0d2ff'],
  ['detective','侦探大福','今天，侦探大福，','#c8efda'],
].map(([id,name,line,color])=>({id,name,line,color}));
export const places = [
  ['square','麦芽广场','刚走到麦芽广场，','#bceaff'],
  ['bay','海风码头','刚走上海风码头，','#bceaff'],
  ['park','泡泡乐园','刚来到泡泡乐园，','#ffe3ec'],
  ['farm','风车农场','刚走进风车农场，','#ffdfac'],
  ['snow','雪松车站','刚赶到雪松车站，','#c9e8ff'],
  ['night','星光夜市','刚逛到星光夜市，','#d4ccff'],
].map(([id,name,line,color])=>({id,name,line,color}));
export const endings = [
  ['town','全镇一起中招','#e2d8ff'],['mayor','镇长也没躲过','#ffd9bf'],['rich','意外发了财','#fff0b6'],['dream','原来是场梦？','#d9dcff'],['news','登上小镇头条','#bfeee6']
].map(([id,name,color])=>({id,name,color}));
// A slash is an authored subtitle line break. These are never sent to a remote service.
export const rules = [
  {
    id:'gold',name:'一笑就掉金币',color:'#ffecad',
    lines:['只要有人笑，','天上就会/掉金币。','就看见一只鸭子/在学猫叫。','没忍住，/噗嗤一声！','头顶立刻下起了/金币雨。'],
    ends:[['全镇人都来/听鸭子叫。','第二天，/一枚金币只值一粒米！'],['镇长赶来/宣布禁止大笑。','念到一半，/自己先笑出了年终奖！'],['于是，每天对着镜子/练习假笑。','一个月后，/买下了整条街！'],['闹钟一响，/金币全没了。','枕头底下却传来/一声猫叫。'],['这事上了/小镇日报。','头版写着，/一只鸭子救活了银行！']],
  },
  {
    id:'sky',name:'打喷嚏就会飞',color:'#c3edff',
    lines:['谁要是打个喷嚏，','就会原地起飞。','一粒花粉/就飘进了鼻子。','阿嚏！','再一低头，/脚下全是云。'],
    ends:[['一阵风吹散了/剩下的花粉。','小镇第一次，/在天上堵车了！'],['镇长抬头大喊，/快下来！','刚喊完，/就从旁边飞了过去！'],['有人问，/顺路能送个快递吗？','就这样，/小镇有了第一家航空公司！'],['突然从床上惊醒，/还好是梦。','可整张床，/还在往上飘！'],['小镇日报/紧急通知。','明天起，/出门请系好安全带！']],
  },
  {
    id:'clone',name:'一拍手就分身',color:'#e3d5ff',
    lines:['只要拍一下手，','就会多出/一个自己。','就听见了/最喜欢的歌。','跟着节奏，/拍了两下。','这下，连自己/都认不出自己了。'],
    ends:[['路人看完/纷纷鼓掌。','小镇的人口，/五秒翻了八倍！'],['镇长赶来/维持秩序。','他拍了拍手说，/各位镇长请安静！'],['分身们决定/一起去上班。','从此每天睡到中午，/照领六份工资！'],['一觉醒来，/房间里空荡荡的。','门外却有三个声音/催着起床！'],['记者拍下了/全家福。','结果一张照片，/印了整整八版！']],
  },
  {
    id:'giant',name:'一说谎就长高',color:'#c6efd5',
    lines:['每说一句谎话，','就会长高一倍。','就被问起/今天迟到的事。','我可从来/不睡懒觉！','话音刚落，/头就顶到了屋檐。'],
    ends:[['大家纷纷安慰，/一点也不高。','现在，/屋顶全都不够用了！'],['镇长说，/我从不说谎。','他成了全镇/最高的建筑！'],['大家都想/站上肩膀看日落。','一张门票十块钱，/周末还得排队！'],['从梦里醒来，/身高终于正常了。','等等，/天花板怎么这么低？'],['记者问，/有什么想对大家说的？','明天的头条，/请写我只有一米八！']],
  },
  {
    id:'mini',name:'跳一下就变小',color:'#ffd6e7',
    lines:['每跳一次，','个头就会/缩小一半。','就碰上了一摊水。','轻轻一跳，','水坑变成了/一片大海！'],
    ends:[['大家赶来帮忙，/也跳过了水坑。','当天，/全镇都坐着树叶回家。'],['镇长说，/看我跳给你看。','人是跳过去了，/镇长找不到了！'],['从此一块饼干，/能吃整整一年。','光省下的饭钱，/就买了套别墅！'],['睁开眼睛，/原来只是一场梦。','可这张床，/怎么一眼望不到头？'],['小镇日报/登出了寻人启事。','请各位读者，/拿出放大镜！']],
  },
  {
    id:'duck',name:'一吹口哨就下鸭子雨',color:'#ffebaf',
    lines:['只要吹声口哨，','天上就会/掉小黄鸭。','就想叫住/远处的朋友。','一声口哨，','一群小黄鸭/从天而降！'],
    ends:[['全镇人都想/试一试。','现在出门，/得先扒开鸭子！'],['镇长吹响哨子，/示意大家停下。','这次，/掉下来一只大号的！'],['于是开了一家/玩具店。','每天只要吹声口哨，/进货就结束了！'],['一觉醒来，/鸭子都不见了。','直到水壶/烧开了。'],['天气预报/临时改了稿子。','明天多云，/局部有大鸭！']],
  },
  {
    id:'flip',name:'一打嗝重力就反转',color:'#cfddff',
    lines:['只要打个嗝，','重力就会反过来。','就一口气/喝完了半瓶汽水。','一个响嗝！','整个世界/都倒了过来。'],
    ends:[['今天的汽水/刚好免费。','五分钟后，/全镇都在倒着走！'],['镇长倒了一杯汽水，/压压惊。','现在，/两个人面对面飘着。'],['这成了小镇/最火的杂技。','每天倒着站一会儿，/就赚够了生活费！'],['好在一睁眼，/一切都正常了。','除了床，/还粘在天花板上！'],['报纸上说，/重力已经恢复了。','可这份报纸，/得倒过来看！']],
  },
  {
    id:'bloom',name:'一挥手就开花',color:'#ffdbdc',
    lines:['在这里挥一挥手，','脚下就会开花。','就看见了/好久不见的朋友。','刚挥了挥手，','脚边就冒出了/一片花海。'],
    ends:[['整条街的人/都在挥手打招呼。','回家的路，/变成了植物园！'],['镇长举起手说，/先听我讲。','一朵大花，/把镇长顶了起来！'],['于是，/站在花店门口迎客。','从那以后，/花店再也没进过货！'],['一觉醒来，/花海消失了。','可被子上，/又开出了一朵花。'],['小镇日报/发出紧急提醒。','花粉过敏的人，/见面请点头！']],
  },
];
export const slots=[
  {key:'actor',label:'故事主角',items:cast}, {key:'place',label:'故事场景',items:places},
  {key:'rule',label:'小镇规则',items:rules}, {key:'end',label:'反转结局',items:endings},
];
export const firstStory={actor:0,place:0,rule:0,end:0};
export const beatNames=['开场','触发条件','小镇规则','主角登场','来到现场','意外发生','触发规则','结果','转折','结局'];
export function normalizeStory(value) {
  return Object.fromEntries(slots.map(({key,items})=>[key, Number.isInteger(value?.[key]) && items[value[key]] ? value[key]:0]));
}
export function roll(story,locks=[],key=null,random=Math.random){
  const next={...story};
  for(const slot of slots){
    if(locks.includes(slot.key) || key && slot.key!==key) continue;
    next[slot.key]=(next[slot.key]+1+Math.floor(random()*(slot.items.length-1)))%slot.items.length;
  }
  return next;
}
export function baseLines(s) {
  const {lines,ends}=rules[s.rule];
  return ['在扎啤小镇，',lines[0],lines[1],cast[s.actor].line,places[s.place].line,...lines.slice(2),...ends[s.end]];
}
export function allLines(){
  const lines=new Set();
  for(let actor=0;actor<cast.length;actor++) for(let place=0;place<places.length;place++)
    for(let rule=0;rule<rules.length;rule++) for(let end=0;end<endings.length;end++)
      for(const l of baseLines({actor,place,rule,end})) lines.add(l);
  return Array.from(lines);
}
export function bare(s){return s.replaceAll('/','').replace(/[，。]$/u,'')}
export function titleFor(s){return '扎啤小镇 · '+cast[s.actor].name+'的'+places[s.place].name+'奇遇'}
export const FPS = 24;
export function plan(s, edits, audioBank) {
  let frames = 0;
  const beats = baseLines(s).map((base,i)=>{
    const edit=edits?.[i];
    const line=edit?.text?.trim()||base;
    const custom=bare(line)!==bare(base);
    const audio=edit?.audio || (custom?null:audioBank[base]);
    const length=audio?.duration || bare(line).length * .19 + .12;
    const start=frames, min=[1.46,1.14,1.44,1.28,1.26,1.64,1.06,1.68,1.66,2.10][i];
    frames+=Math.ceil(Math.max(min,length+(i===9?.55:.17))*FPS);
    return {base,line,audio,custom,index:i,start:start/FPS,end:frames/FPS,duration:(frames-start)/FPS,frame:start};
  });
  return {story:{...s},beats,frames,seconds:frames/FPS,actor:cast[s.actor],place:places[s.place],rule:rules[s.rule],ending:endings[s.end]};
}
export function locate(plan,sec){
  let i=plan.beats.length-1;
  while(i>0&&sec<plan.beats[i].start-1e-6)i--;
  const b=plan.beats[i], t=Math.max(0,sec-b.start);
  return {...b,i,t,u:Math.min(1,t/b.duration)};
}
