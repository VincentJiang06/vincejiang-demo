import {parseHTML} from 'linkedom';
import {read} from './content.mjs';
export const sourceDoc=file=>parseHTML(read(file)).document;

// Work only on the republished knowledge sections. Do not pull navigation,
// source-page locators, screenshots or unrelated assignment text into a lesson.
export function tidyText(el,transform) {
  for(const item of Array.from(el.childNodes)){
    if(item.nodeType===3){
      item.nodeValue=transform(item.nodeValue);
    }else if(item.nodeType===1&&!item.matches('svg,math,.katex,script,style,code,pre')){
      tidyText(item,transform);
    }
  }
}
export function accessibleMath(el){
  for(const part of el.querySelectorAll('.katex-mathml')){
    const latex=part.querySelector('annotation')?.textContent.trim();
    if(latex&&part.parentElement.querySelector('.katex-html')){
      part.parentElement.setAttribute('aria-label',latex);
      part.parentElement.setAttribute('role','math');
      part.remove();
    }
  }
  for(const t of el.querySelectorAll('.tablewrap,.twrap,.gridtable'))t.setAttribute('tabindex','0');
}

function fixTheory(s){
  return s
    .replace('讲义 p.49–50 的输入框为','先算一条输入').replace('p.51 起变成','再换一条输入')
    .replace('页码','步骤')
    .replace('提出的图灵机（Turing machine，TM）。','提出了图灵机（Turing machine，TM）。')
    .replace('p.153–155 中','设')
    .replace('给出默认起点。','先约定初始读头位置。')
    .replace('图上将','将')
    .replace('图上只有','只有')
    .replace('沿原图','按这组约定')
    .replace('原图给的栈','例子中的栈')
    .replace('由原图展开的复制步骤。','复制步骤如何实现？')
    .replace('保留原图从两端','保留从两端')
    .replace('先按原图跑。','先从两端标记开始。')
    .replace('按图不收','因此不收')
    .replace(/原图/g,'这个构造')
    .replace('由 p.34 展开。','为什么步数固定？')
    .replace('看最容易跳过的 p.111–113','看最容易跳过的连续三步')
    .replace('例如 p.112 是','例如展开一次 T 之后是')
    .replace('p.129 图在拆边的两段都写了','若在拆边的两段都写')
    .replace('讲义 p.167–168 引用的事实是','这里用到的结论是')
    .replace('p.1–3 给出本讲两部分，先从文法入手。','先从文法入手。')
    .replace('先沿 p.5 推到最后一行','先看一条完整推导')
    .replace('p.7 树上两个红框之间的路径','树上两处同名变量之间的路径')
    .replace('p.32 的树还要求','推导树还要求')
    .replace('补充（把 p.32、41 的树高理由写全）。','树高怎样给出长度界？')
    .replace('p.51 提出要检查所有位置。','要检查所有位置。')
    .replace('p.43 与 p.130','两种泵引理')
    .replace('p.131 写了','先看')
    .replace('p.133 末式写作','若把末式写成').replace('p.134 把只含一种字母的情形都归到删除','若把只含一种字母的情形都归到删除')
    .replace('p.162 最后一条边画成','若把最后一条边写成')
    .replace('p.163–164 的两个方向','两个方向')
    .replace('p.178 选的','这条路径')
    .replace('p.1–3 介绍了 Alan Turing 在','Alan Turing 在')
    .replace('p.12 暂定输入非空。p.64 的题明写','先假定输入非空。若另一个问题明写')
    .replace('下图还把第三格的','一种常见错误是把第三格的')
    .replace('下面给出由 p.56 展开的','下面给出')
    .replace('p.83–84 后带上','完成改写后带上')
    .replace('p.85–89 要求它','还要让它')
     .replace('若要求单带，可按 p.43–47 用六轨模拟','若要求单带，可用六轨模拟')
    .replace('p.17–19 从相同的','从相同的')
    .replace('本页标题为 nondeterministic Turing machines，没有单独写目标语言。先按图解释它。','给定一台非确定图灵机，先按动作推断它会识别哪些串。')
    .replace('第二个严格包含是本页给出的结论，不能只凭这两个例子推出。p.129 是提问页。','第二个严格包含还需要别的证据。LBA 的配置图有限，故其语言可判定，而一般图灵机还能识别某些不可判定的语言。')
    .replace('原页分别写了','先分开讨论')
    .replace('是课件简写','是一种简写')
    .replace(/按讲义，|按原解|讲义/g,'')
    .replace(/（p\.\d+(?:[–-]\d+)?(?:、\d+(?:[–-]\d+)?)*(?:，[^）]+)?）/g,'')
    .replace(/，p\.\d+(?:[–-]\d+)?/g,'，')
    .replace(/\s*p\.\d+(?:[–-]\d+)?\s*(?:，|的\s*|中(?=[上下两]))?/g,'')
    .replace(/，+([。，）])/g,'$1')
    .replace(/([。，]) +(?=[\u4e00-\u9fff])/g,'$1')
    .replace(/@(?:85|86|101|105)\b/g,'')
    .replace(/^(?:这是)?图中换了一组输入。/,'换一组输入。')
    .replace(/。中上层/g,'。上层')
    .replace(/(^|\s)例 \d+\.\d+ /g,'$1')
    .replace(/(^|。)的(?=\S)/g,'$1');
}

export function theoryUnits(alias){
  const doc=sourceDoc('../csci3130.html');
  const sections=new Map();
  for(const block of doc.querySelectorAll('section.group')){
    const first=block.querySelector('section.unit')?.id;
    if(first&&block.id.includes('-part-'))alias[block.id]=first;
    for(const e of block.querySelectorAll('section.unit')){
      if(!/^l\d\d-s\d+$/.test(e.id)||e.id==='l06-s16')continue;
      const title=e.querySelector('h4');
      title.textContent=title.textContent.replace(/^\d+\. */,'');
      for(const q of e.querySelectorAll('blockquote.prompt>small'))q.textContent='例题';
      if(e.id==='l07-s16'){
        for(const [i,t] of Array.from(e.querySelectorAll('tr')).entries())t.firstElementChild.textContent=i?String(i-1):'步骤';
      }
      accessibleMath(e);
      tidyText(e,fixTheory);
      for(const p of e.querySelectorAll('p'))if(!p.textContent.trim()&&!p.querySelector('.katex'))p.remove();
      sections.set(e.id,e.outerHTML);
    }
  }
  return (lec,spec)=>{
    if(!spec)return [];
    const [l,r]=spec.split('-').map(Number);
    const result=[];
    for(let i=l;i<=(r||l);i++){
      const key='l'+lec+'-s'+i;
      const value=sections.get(key);
      if(!value)throw Error('Missing theory example '+key);
      result.push(value);
    }
    return result;
  };
}
