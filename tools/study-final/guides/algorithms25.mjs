// Layer the two verified papers onto the existing interactive edition. The
// original 22 learning units and their executable examples remain the source.
import {pairs} from './pairs.mjs';
import {terms,tutorials} from './terms.mjs';
import assert from 'node:assert/strict';
import {parseHTML} from 'linkedom';
import {esc} from '../../study.mjs';
import {questions,md,pad} from './content.mjs';
import {bfInput,algorithmFigure} from './algorithms-figures.mjs';
import {paper21,rule21,intro21} from './algorithms21.mjs';
import {updateComparison} from './algorithms-matrix.mjs';

const types={J:'综合判断',T:'执行与手算',P:'证明推理',C:'构造反例',A:'算法设计',M:'建模与归约'};
const levels=['','基础','常规','综合','挑战'];
const definitions={
  '01':'递归（recursion）把同一个问题交给规模更小的自己来解。先确定最小规模能直接做，再说明每次调用为什么会靠近它。',
  '02':'分治（divide and conquer）先拆出规模更小的同类问题，分别求解，再把答案合起来。归并排序的最后一步正好能单独拿出来看。',
  '03':'贪心算法（greedy algorithm）每轮按一条局部规则做选择，选定后就不回头。要证明它能得到全局最优解，先说清哪几项能同时选，以及要最大化什么。'
};
const plan=[
 ['mixed','Sp03-1 Sp10-2 Sp12-1','十个判断各 2 分，按字母给 T 或 F。','最短路的前缀性质与排除零权环是两件事。注意最坏输入与运行期望的区别。'],
 ['shortest','Sp10-4','按题设顺序写完每轮的五个距离。','同一轮的新值沿后续边传播。专项未指定边序，本题的每一轮都指定。'],
 ['divide','Sp01-4','两次找秩，一次报告，并说明期望时间。','报告不要求有序。由互异条件建立数值区间和秩区间的双向关系。'],
 ['approx','Sp12-2','从单子句的成功概率证明总得分的期望界。','专项止于单个子句。求和不要求子句独立，还要与最优值比较。'],
 ['approx','Sp12-1','构造一张图使给定二倍近似算法必取到界。','需要同时证明算法的选择和最优值，不能只给一个更小的可行解。'],
 ['approx','Sp13-2','证明最优解仍有集合未取，并给出下一轮收益下界。','未选的最优集合可以交叠，求和时把重复计数写成正确方向的不等式。'],
 ['approx','Sp12-1 Sp14-1','用最大独立集求解最小顶点覆盖，交代转换成本。','黑盒必须在目标问题一侧。区分极大和最大。'],
 ['greedy','Sp04-4','写出交换证明、逆删正确性、线性判环与平方时间分析。','证明处理到的边确实是当前环上的最重边。区分存在一棵与所有树。'],
 ['dp','Sp07-4','定义前缀状态，列全边界和内点递推，说明最优性与时间。','选前驱时取最小，合并当前距离时取最大，不能将沿途距离相加。']
];
const formatRef=k=>k.replace('-',' Q');
const yearName=k=>formatRef(k).replace(/^F/,'20');
const section=(h,a,b)=>{
  const i=h.indexOf(a),j=h.indexOf(b,i+a.length);
  assert(i>=0&&j>i,'Missing 3160 source section '+a+' ... '+b);
  return h.slice(i,j);
};
const swap=(s,find,value)=>{
  assert(s.includes(find),'Not present in 3160: '+find);
  return s.replace(find,()=>value);
};
const grade=q=>`<span class="formName">${types[q.type]}</span><b class="grade" data-grade="${q.rank}"><i aria-hidden="true"><u></u><u></u><u></u><u></u></i>${levels[q.rank]}</b>`;
const details=q=>`<dl class="breakdown"><div><dt>作答要求</dt><dd>${q.task}</dd></div><div><dt>难点</dt><dd>${q.pitfall}</dd></div>
  <div><dt>${q.relation}</dt><dd class="qlinks">${q.sp||'独立训练本题的判断方法。'}</dd></div></dl>`;
function row(q){
  return `<div class="bankRow" id="row-${q.id}" data-qkey="${q.id}" data-set="${q.series}" data-rank="${q.rank}" data-type="${q.type}" data-link="${q.distance}" data-unit="${q.lec}" data-topic="${q.topic}">
    <div class="bankName"><a href="#${q.id}"><b>${q.label} ↗</b><span lang="en">${esc(q.en)}</span></a><span class="byline">L${q.lec} · ${q.scoreLabel}<small class="doneLabel"></small></span></div>
    <div class="metrics">${grade(q)}</div><details><summary>${q.relation}<small>查看分析</small></summary>${details(q)}<a class="toOrig" href="#${q.id}">做这道题 ↗</a></details>
  </div>`;
}
function entry(q,sample){
  const copy=sel=>sample.querySelector(sel).outerHTML.replaceAll('F24-2',q.id)
    .replaceAll('2024 Q2',q.label).replaceAll('F24 Q2',q.short).replaceAll('原题','题面');
  const {id,lec,points}=q;
  const peek='<button type="button" aria-haspopup="dialog" title="对照英文题面" class="peek">题面</button>';
  const refer=`<a class="note-ref" href="#${q.noteId}">L${lec} · ${pad(q.link)}</a>`;
  const part=q.part?'data-printed="'+q.printed+'" data-part="'+q.part+'" ':'';
  return `<article class="card pastrow" id="${id}" data-lec="${lec}" data-series="${q.series}" ${part}data-stepnow="1" data-score="${q.part?'':points}" data-minutes="1" aria-label="${q.label}">
  <header class="qHeader"><div class="qIndex"><b>${q.label}</b><small class="paperScore">${q.scoreLabel}</small><small class="qTag">L${lec}</small><small class="routeTime"></small>${copy('.mark')}</div>
  <h2 class="normalTitle" lang="en">${esc(q.en)}</h2></header>${copy('.stepTabs')}
  <section id="paper-${id}" class="paper18 original" data-layer="1" tabindex="-1">
   <div class="partLabel"><h4 lang="en">${q.problem||'Problem '+q.num+' ('+points+' marks) · Restated'}</h4></div>
   <div class="prose ask18" lang="en" id="text-${id}">${q.ask}${q.input}</div>
  </section>
  <section class="translation" id="zh-${id}" data-layer="2" hidden tabindex="-1"><h4 class="layerTitle"><b>02</b>中文翻译${peek}</h4><div class="prose translated">${q.zh}</div></section>
  <section class="hintBlock" id="hint-${id}" data-layer="3" hidden tabindex="-1"><h4 class="layerTitle"><b>03</b>Hint <small>解题提示</small>${peek}</h4>
    <div class="hintText"><div class="prose zhOnly">${q.hint}</div><div class="prose enOnly" lang="en">${q.hintEn}</div></div>
    <details class="analyse"><summary><span>题型与难度</span>${grade(q)}</summary>${details(q)}<div class="criteria">${q.series==='F25'&&[2,3,4].includes(+q.num)?'原卷标为专项来源。对照程度另按作答要求判断。':''}难度为复习建议。<a href="#analysis">对照五年 Final ↗</a></div></details>
  </section>
  <section data-layer="4" hidden tabindex="-1" id="answer-${id}" class="solution finalsol">${copy('.solveTop')}
    <ol class="steps20 zhOnly">${q.trace.map(s=>'<li><div class="prose">'+md(s)+'</div></li>').join('')}</ol>
    <div class="worked">${q.figure}</div>${copy('.readingNav')}
    <div class="complete" id="model-${id}" tabindex="-1"><div class="zhOnly"><h4 class="writeTitle">完整推导${peek}</h4><div class="prose ans">${q.solution}</div></div>
    <section class="english enOnly" lang="en"><h4 class="writeTitle">Model answer <small lang="zh-CN">英文参考作答</small>${peek}</h4>
    <div class="prose englishbody">${q.english}</div></section></div>
    ${copy('.outcome')}
    <div class="qbase"><div class="qlinks">${q.sp}${refer}</div><a class="reviewlink" href="#L${lec}">↑ 回看 L${lec}</a></div>
  </section>${copy('.nextActions')}</article>`;
}
export function paper25(){
  const paper=questions('algorithms25.md');
  assert.equal(paper.length,9);
  assert.equal(paper.reduce((n,q)=>n+q.points,0),100);
  for(const [i,q] of paper.entries()){
    assert.equal(q.id,'F25-'+(i+1));
    const [topic,keys,task,pitfall]=plan[i];
    const refs=keys.split(' '),distance=[2,3].includes(i+1)?0:1;
    Object.assign(q,{task,pitfall,topic,refs,distance,rank:q.num==='8'?4:q.difficulty,label:yearName(q.id),
      search:yearName(q.id),input:q.num==='2'?bfInput():'',figure:algorithmFigure(+q.num)});
  }
  return paper;
}

function prepare(q){
  q.short=q.printed?'F21 '+q.printed:formatRef(q.id);
  q.scoreLabel=q.part?'Part '+q.part+' 共 18 分':q.points+' 分';
  q.noteId='n'+q.lec+'-'+pad(q.link);
  q.relation=['整题接近','部分步骤','无直接对应'][q.distance];
  q.sp=q.refs.map(k=>`<a class="sp-ref" href="#${k}">${formatRef(k)}</a>`).join('');
  q.reverse=`<a class="final-ref" href="#${q.id}" title="${esc(q.en)}">${q.short} ↘</a>`;
  q.row=row(q);
  return q;
}

// Patch only the affected chapter substrings. Re-serialising the entire book
// would alter the embedded mathematical markup, SVG and executable examples.
function addPaper(text,paper){
  const sample=parseHTML(section(text,'<article class="card pastrow" id="F24-2"','</article>')+'</article>').document;
  const units=text.split(/(?=<section class="chapter )/);
  assert.equal(units.length,23);
  const additions=pairs('3160');
  const bySp=Object.create(null);
  for(const q of paper)for(const id of q.refs)(bySp[id]??=[]).push(q);
  const numbers=[];
  const chapters=units.map((unit,i)=>{
    if(i===0)return unit;
    const lec=unit.match(/data-lec="([^"]+)"/)[1];
    if(definitions[lec]){
      const start=unit.indexOf('id="n'+lec+'-01"');
      const intro='<div class="prose gist">';
      assert(start>0);
      unit=unit.slice(0,start)+swap(unit.slice(start),intro,intro+'<p>'+definitions[lec]+'</p>');
    }
    const lessonEnd=unit.indexOf('</div><section class="past"')>=0?'</div><section class="past"':'</div><section class="practice"';
    unit=swap(unit,lessonEnd,additions.get(lec)+lessonEnd);
    const add=paper.filter(q=>q.lec===lec);
    if(add.length){
      const prev=+unit.match(/data-final="(\d+)"/)[1];
      unit=swap(unit,'data-final="'+prev+'"','data-final="'+(prev+add.length)+'"');
      unit=swap(unit,prev+' 道真题',(prev+add.length)+' 道真题');
      const cards=add.map(q=>entry(q,sample)).join('');
      if(!prev){
        unit=swap(unit,'<div class="leclinks">',`<div class="leclinks"><a class="jump" href="#f${lec}">Final 真题 ↓</a>`);
        const next='<section class="practice"';
        unit=swap(unit,next,`<section class="past" id="f${lec}"><div class="sectiontitle"><h2>L${lec} · Final 真题</h2><a class="statLink" href="#analysis">五年真题对照 ↗</a></div>${cards}</section>`+next);
      }else{
        const end=unit.lastIndexOf('</article>',unit.indexOf('<section class="practice"')<0?unit.length:unit.indexOf('<section class="practice"'));
        assert(end>0);
        unit=unit.slice(0,end+10)+cards+unit.slice(end+10);
      }
      for(const q of add){
        const marker='data-lec="'+lec+'" id="'+q.noteId+'">';
        const header=section(unit,marker,'</div></div>');
        unit=swap(unit,header,header+q.reverse).replace('class="note" '+marker,'class="note qCore" '+marker);
      }
    }
    for(const [id,related] of Object.entries(bySp)){
      if(!unit.includes('id="'+id+'"'))continue;
      const start=unit.indexOf('id="'+id+'"'),end=unit.indexOf('</article>',start);
      const card=unit.slice(start,end);
      const target='<div class="qbase"><div class="qlinks">';
      const refs=related.map(q=>q.reverse).join('');
      const group=['F21','F25'].map(series=>{
        const qs=related.filter(q=>q.series===series);
        if(!qs.length)return '';
        const near=qs.some(q=>q.distance===0);
        return `<div><dt>20${series.slice(1)} · ${near?'整题接近':'部分步骤'}</dt><dd class="qlinks">${qs.map(q=>q.reverse).join('')}</dd></div>`;
      }).join('');
      const revised=swap(card,target,target+refs).replace('</dl>',group+'</dl>');
      unit=unit.slice(0,start)+revised+unit.slice(end);
    }
    for(const m of unit.matchAll(/<article class="card pastrow" id="(F\d+-\d+)"[^>]+data-score="(\d*)" data-minutes="(\d+)"/g)){
      numbers.push({key:m[1],score:+m[2],weight:+m[3],index:numbers.length});
    }
    return unit;
  }).join('');
  assert.equal(numbers.length,51);
  // The quick pass still lasts 55 minutes, plus a five-minute final check.
  // Spread a second minute over longer proofs before the shorter drills.
  const extra=new Set(numbers.slice().sort((a,b)=>b.score-a.score||b.weight-a.weight).slice(0,55-numbers.length).map(x=>x.key));
  let total=0,i=0;
  const timed=chapters.replace(/(<article class="card pastrow" id="(F\d+-\d+)"[^>]+data-minutes=")\d+("[\s\S]*?<small class="routeTime">)[^<]*(<\/small>)/g,(_,open,key,mid,end)=>{
    const minutes=1+Number(extra.has(key));total+=minutes;
    return open+minutes+mid+pad(++i)+' / '+numbers.length+'　·　速览至第 '+total+' 分钟'+end;
  });
  assert.equal(total,55);
  return {timed,numbers};
}
function widenScope(html){
  return html.replaceAll('2022–2024 T1','2021–2025 T1').replaceAll('三年真题对照','五年真题对照')
    .replaceAll('对照 3 年 Final','对照 5 年 Final')
    .replaceAll('两份 Final 都直接要求报告秩区间。','2022、2024 与 2025 都直接要求报告秩区间。')
    .replaceAll('两份卷子与专项使用同一张图，都从 a 出发并要求四轮。','2023 至 2025 都从 a 出发并要求四轮。2025 指定了边序。')
    .replaceAll('三卷现有题未直接要求活动选择。先用它检查自己能否始终按指定规则手算。','2021 I–5 比较五种规则。2025 Q1(g) 改为选开始最晚的区间。用交换论证检验逆向选择。')
    .replaceAll('现有 Final 没有递增网格路径题。','2025 Q9 也要在二维表中决定合法前驱，目标改为最小化最大距离。')
    .replaceAll('三卷','五卷').replace(/三份(?=现有题|已知真题|现有卷| Final)/g,'五份')
    .replaceAll('28 道期末真题','51 道期末真题').replaceAll('28 道真题图解','51 道真题图解')
    .replace('Final 仅收 2022、2023、2024 年第一学期。前两份分别含 8 题和 10 题，','Final 收录 2021–2025 年第一学期。2021 有 8 道多选和 6 道填空，保留两个部分各自的题号，单独核算了扫描件的圈选与批注。2022 和 2023 分别含 8 题和 10 题。2025 共 9 题，Q1 的判断与理由为独立推导，Q9 另用小例子手算。2021、2025 的英文题面按原意重述，输入图按题设重绘。')
    .replace('每题先显示英文原题。','每题先显示英文题面。').replace('能重新打开英文原文。','能重新打开英文题面。');
}
export function includePapers(source){
  const paper=[...paper21(),...paper25()].map(prepare);
  const head=section(source,'<!doctype html>','<section id="analysis"');
  const analysis=section(source,'<section id="analysis"','<div id="chapters">');
  const chapters=section(source,'<div id="chapters">','<div id="special"');
  const dialogs=section(source,'<div id="special"','<script id="bookData"');
  const dataLabel='<script id="bookData" type="application/json">';
  const data=JSON.parse(section(source,dataLabel,'</script>').slice(dataLabel.length));
  data.tutorials=tutorials[3160];
  for(const [id,text] of Object.entries(data.search)){
    if(id.startsWith('n'))text[3]+=' '+terms[3160][text[0]];
    if(id.endsWith('-01')&&definitions[text[0]])text[3]+=' '+definitions[text[0]];
  }
  for(const [lec,block] of pairs('3160')){
    const doc=parseHTML(block).document;
    for(const item of doc.querySelectorAll('details[id]')){
      if(item.id.startsWith('pairs'))continue;
      const tag=item.classList.contains('algoLab')?'试算':item.id.startsWith('outline')?'速查':'例题';
      data.search[item.id]=[lec,tag,item.querySelector('summary').textContent,item.textContent];
    }
  }
  for(const q of paper){
    data.search[q.id]=[q.lec,types[q.type],q.title,q.search+' '+q.en+' '+q.task+' '+q.pitfall+' '+q.zh.replace(/<[^>]+>/g,' ')];
  }
  for(const [id,label] of Object.entries(data.tutorials)){
    const key=id==='L16'?'n16-01':id;
    if(data.search[key])data.search[key][3]+=' '+label;
    else assert(['cost','recover'].includes(key),'Missing tutorial index '+key);
  }
  const {timed,numbers}=addPaper(chapters,paper);
  const stats=updateComparison(analysis,paper,numbers);
  const revised=dialogs.replace('<h2>写答案前，再查这几处</h2>',`<h2>写答案前，再查这几处</h2>
    <a href="#F21-3"><b>DFS 走过几个分量</b><span>写下每个点的进入和完成时间。比较两个分量时，先在各自分量内取最大完成时间。</span><em>F21 I–3 ↗</em></a>
    <a href="#F21-11"><b>同权的候选边</b><span>按权重从小到大扫描，接入不同分量时才计入总权重。最后核对边数是否比点数少一。</span><em>F21 II–3 ↗</em></a>
    <a href="#F21-12"><b>最长子序列的终点</b><span>每格记录恰好在这里结束的最优长度。提交前把所有可能的终点都比较一次。</span><em>F21 II–4 ↗</em></a>
    <a href="#F21-14"><b>重复边的下界</b><span>算出奇度点，再给出使它们全部转成偶度的重复边。下界和可行走法都要检查。</span><em>F21 II–6 ↗</em></a>
    <a href="#F25-4"><b>从单个事件到总目标</b><span>子句之间可以共用变量。把指示变量的期望相加后，还要说明 OPT 至多为子句总数。</span><em>F25 Q4 ↗</em></a>
    <a href="#F25-8"><b>只会删边的图</b><span>若本轮环里仍有更重的边，它更早被扫描时就已在这个环上。先排除这种可能，再用交换证明。</span><em>F25 Q8 ↗</em></a>`);
  const js=source.slice(source.indexOf('</script>',source.indexOf(dataLabel)))
    .replace("e.key==='Enter'&&!e.isComposing","e.key==='Enter'&&!e.isComposing&&e.keyCode!==229")
    .replace("a.db=normalized(title+' '+terms)","a.db=normalized(title+' '+terms+' '+(data.tutorials[key]||''))")
    .replace('let count=0,marks=0,nF=0;', 'let count=0,marks=0,nF=0,n21=0;')
    .replace('if(yes){count++;done[node.dataset.done]++', "if(yes){count++;if(node.dataset.set==='F21')n21++;done[node.dataset.done]++")
    .replace(/id\('filterCount'\)\.textContent=.*?;/,`id('filterCount').textContent=count+' / '+matrixRows.length+' 题'+(nF?'　2022–2025 真题 '+nF+' 题 · '+marks+' 分':'')+(n21?'　2021 真题 '+n21+' 题'+(n21===14?' · 36 分':' · 按部分计分'):'');`)
    .replace("const qlabel=q=>q.id.replace","const qlabel=q=>q.dataset.printed?'F21 '+q.dataset.printed:q.id.replace")
    .replace(`+'">Q'+q.id.split('-')[1]+'</a>'`,`+'">'+(q.dataset.printed||'Q'+q.id.split('-')[1])+'</a>'`)
    .replace("q.dataset.score+' 分'", "(q.dataset.part?'Part '+q.dataset.part+' 共 18 分':q.dataset.score+' 分')")
    .replace("points=visible.reduce","points=series==='F21'?36:visible.reduce")
    .replace("F24:7200","F24:7200,F25:7200,F21:7200")
    .replace("prevExam='F22'","prevExam='F25'")
    .replace('if(extra)ungrouped.replaceChildren(...visible);',`if(extra)ungrouped.replaceChildren(...visible);
 if(m==='saved'&&!same)for(const q of visible)stage(q,1,false,true);`)
    .replace("2022 T1 · 2023 T1 · 2024 T1","2021–2025 T1")
    .replace('28 道期末真题','51 道期末真题')
    .replace("['F22','F23','F24']","['F21','F22','F23','F24','F25']")
    .replace('收录范围为 2022 Q1–8','收录范围为 2021 I–1 至 I–8 和 II–1 至 II–6、2022 Q1–8')
    .replace('2024 Q2–11。','2024 Q2–11、2025 Q1–9。')
    .replace("'F22':'全卷", "'F25':'全卷 100 分，120 分钟。Q1 的十个判断各 2 分。英文题面按原意重述，给定条件和分值沿用原卷。Q2 按题设重绘输入图，Q9 另设手算例。','F22':'全卷")
    .replace("id('yearrule').textContent=({",`id('yearrule').textContent=({'F21':${JSON.stringify(rule21)},`)
    .replace("id('abbr22').hidden=series==='F23'","id('abbr22').hidden=series==='F23'||series==='F25'||series==='F21'")
    .replace("hint=series?f24:",`hint=series?series==='F21'?${JSON.stringify(intro21)}:series==='F25'?'2025 T1 · 9 题共 100 分，英文题面为重述。':f24:`)
    .replaceAll('(22|23|24)','(21|22|23|24|25)').replaceAll('(?:22|23|24)','(?:21|22|23|24|25)')
    .replace("const query=inp.value.trim().toLowerCase().normalize('NFKC')",String.raw`const query=inp.value.trim().toLowerCase().normalize('NFKC')
  .replace(/(?:\b(?:final|f)\s*)?(?:20)?21\s*(?:年|t1)?\s*(?:part\s*)?(ii|i)\s*(?:[–—.:-]|question|q)?\s*0*([1-8])\b/gi,(_,part,n)=>'2021q'+(+n+(part.toLowerCase()==='ii'?8:0)))`)
    .replace("if(target?.matches('.walk,.note'))",`if(target?.closest('.referenceFold')){
      compact(false);
      for(let p=target;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
    }
    if(target?.matches('.walk,.note'))`)
    .replace("source.closest('.card,.note,.demo')","source.closest('.card,.note,.demo,.referenceFold')")
    .replace("let title=part.matches('.card')","let title=part.matches('.referenceFold')?$('summary',part).textContent:part.matches('.card')")
    .replace("source.matches('.inputFig')","source.matches('.inputFig,.tutFig')")
    .replaceAll('英文原题','英文题面');
  return widenScope(head+stats+timed+revised).replace(/<span class="(base|strut)"/g,'<span class="katex-$1"')+dataLabel+JSON.stringify(data).replaceAll('<','\\u003c')+js;
}
