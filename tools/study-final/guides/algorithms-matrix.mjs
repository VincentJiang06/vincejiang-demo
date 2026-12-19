import assert from 'node:assert/strict';
import {parseHTML} from 'linkedom';

const sum=items=>items.reduce((s,item)=>s+item.score,0);
const all=(el,selector)=>Array.from(el.querySelectorAll(selector));
const field=(el,value)=>el.textContent=String(value);
const more=(el,html)=>el.insertAdjacentHTML('beforeend',html);
const href=q=>`<a class="final-ref" href="#${q.id}">${q.label}</a>`;
const level=['基础','常规','综合','挑战'];
function connect(d,paper){
  const table=d.querySelector('#match table');
  for(const q of paper)for(const k of q.refs){
    const r=d.getElementById('row-'+k);
    assert(r,'No row for '+k);
    const group=all(r,'dl>div').find(v=>v.querySelector('dt').textContent===q.relation);
    if(group)more(group.querySelector('dd'),href(q));
    else more(r.querySelector('dl'),`<div><dt>${q.relation}</dt><dd class="qlinks">${href(q)}</dd></div>`);
    if(+r.dataset.link>q.distance){
      r.dataset.link=String(q.distance);
      r.querySelector('summary').innerHTML=q.relation+'<small>查看分析</small>';
    }
    if(q.distance===0){
      const row=table.querySelector('a[href="#'+k+'"]').closest('tr');
      more(row.querySelector('td .qlinks'),href(q));
      const last=row.lastElementChild;
      field(last,+last.textContent+q.points);
    }
  }
}

function profile(d,finals){
  const types=d.querySelector('#profile table');
  const graded=finals.filter(f=>f.score>0);
  assert.equal(graded.length,37);
  field(types.querySelector('caption'),'按主要任务分类。题数含五份卷子，分值只统计 2022 至 2025 有单题分数的 37 题。');
  field(types.querySelector('thead th:last-child'),'2022–25 分值');
  for(const row of all(types,'tbody tr')){
    const group=finals.filter(f=>f.form===row.firstElementChild.textContent);
    const [,count,points]=row.querySelectorAll('td');
    field(count,group.length);field(points,sum(group));
  }
  const combined=graded.filter(f=>['A','M'].includes(f.type));
  field(types.parentElement.nextElementSibling,
    `可逐题计分的 37 题中，算法设计和建模合计 ${combined.length} 题、${sum(combined)} 分。要说明怎样转换输入、怎样证回原目标，以及额外的时间开销。证明题另占 ${sum(graded.filter(f=>f.type==='P'))} 分。2021 II–5 也考建模，试试把团的门槛改成固定比例。`);
  const meter=d.querySelector('#profile .meterPair').lastElementChild;
  let left=0;
  const bands=level.map((title,i)=>{
    const size=finals.filter(f=>f.rank===i+1).length;
    const x=left;left+=320*size/finals.length;
    return {
      bar:`<g><rect x="${x.toFixed(2)}" y="0" width="${(left-x).toFixed(2)}" height="14" class="bar${i+1}"></rect></g>`,
      legend:`<li class="dot${i+1}">${title} <b>${size}</b></li>`
    };
  });
  assert(Math.abs(left-320)<1e-6);
  meter.innerHTML=`<h3>Final　${finals.length} 题</h3><svg viewBox="0 0 320 14" aria-hidden="true">${bands.map(b=>b.bar).join('')}</svg><ol>${bands.map(b=>b.legend).join('')}</ol>`;
  const complex=finals.filter(f=>f.rank>=3);
  field(meter.parentElement.nextElementSibling,
    `专项以常规题为主，共 37 / 73 道。五份真题中，综合与挑战题共 ${complex.length} / ${finals.length} 道。只看 2022 至 2025，这两档合计 ${sum(complex)} / ${sum(graded)} 分。练完手算，再检查自己能否补全交换证明、选择归约方向和修改目标函数。`);
  const topics=d.querySelector('#profile .topicStats');
  field(d.getElementById('topics'),'各主题的题数与分值');
  field(topics.previousElementSibling,'专项和 2021 两列按题数统计，其余四年按收录分值统计。每题归入一个主要主题。2022 和 2025 的 Q1 各自算一道综合判断。点击主题可筛选练习。');
  const header=topics.querySelector('thead tr');
  more(header,'<th scope="col">2025</th>');
  for(const h of all(header,'th').slice(2))more(h,'<span>分值</span>');
  more(header.children[1],'<span>题数</span>');
  header.children[1].insertAdjacentHTML('afterend','<th scope="col">2021<span>题数</span></th>');
  for(const [key,name] of [['np','NP 与归约'],['walk','闭走法与奇偶性']]){
    more(d.getElementById('by-topic'),`<option value="${key}">${name}</option>`);
    topics.querySelector('tbody').lastElementChild.insertAdjacentHTML('beforebegin',`<tr><th scope="row"><a href="#analysis-matrix" data-topicview="${key}" aria-label="筛选主题 · ${name}">${name} ↗</a></th><td>0</td><td>0</td><td>0</td><td>0</td></tr>`);
  }
  const f21=finals.filter(f=>f.key.startsWith('F21-'));
  let items21=0;
  for(const row of all(topics,'tbody tr')){
    const key=row.querySelector('[data-topicview]')?.dataset.topicview;
    const values=finals.filter(f=>f.key.startsWith('F25-')&&(!key||f.topic===key));
    const count=f21.filter(f=>!key||f.topic===key).length;
    if(key)items21+=count;
    row.children[1].insertAdjacentHTML('afterend','<td>'+count+'</td>');
    more(row,'<td>'+sum(values)+'</td>');
  }
  assert.equal(items21,f21.length);
  field(topics.nextElementSibling,
    '2021 II–4 求最长严格递减子序列。接着看 2022 至 2025，动态规划分别占 25、0、10、10 分。2022 Q5 数方案，2024 Q7 求最小费用，2025 Q9 要将沿途的最大距离降到最低。DFS、强连通分量与最短路四年合计分别占 30、60、25、10 分。');
  topics.nextElementSibling.nextElementSibling.innerHTML=topics.nextElementSibling.nextElementSibling.innerHTML.replace('三份卷中','五份卷中');
  more(d.querySelector('#profile .studyFocus'),'<a class="final-ref" href="#F21-12">2021 II–4</a><a class="final-ref" href="#F25-9">2025 Q9</a>');
}

export function updateComparison(html,paper,numbers){
  const d=parseHTML(html).document;
  const result=d.getElementById('analysis');
  const list=d.querySelector('#matrix .resultList');
  const old=paper.filter(q=>q.series==='F21'),recent=paper.filter(q=>q.series==='F25');
  d.getElementById('row-F22-1').insertAdjacentHTML('beforebegin',old.map(q=>q.row).join(''));
  more(list,recent.map(q=>q.row).join(''));
  d.querySelector('#by-set [value="F22"]').insertAdjacentHTML('beforebegin','<option value="F21">2021 Final</option>');
  more(d.getElementById('by-set'),'<option value="F25">2025 Final</option>');
  const finals=numbers.map(item=>{
    const el=d.getElementById('row-'+item.key);
    assert(el,'Missing analysis for '+item.key);
    return {...item,form:el.querySelector('.formName').textContent.trim(),type:el.dataset.type,
      topic:el.dataset.topic,rank:+el.dataset.rank,link:+el.dataset.link};
  });
  assert.equal(sum(finals),430);
  assert.equal(list.querySelectorAll('.bankRow').length,124);
  connect(d,paper);
  const close=finals.filter(f=>f.link===0);
  const partial=finals.filter(f=>f.link===1);
  const far=finals.filter(f=>f.link===2);
  const total=d.querySelector('#match .bigData');
  total.innerHTML=`8 道专项对应 <b>${close.length} / ${finals.length}</b> 道真题。按 2022 至 2025 的单题分值计，占 <b>${sum(close)} / ${sum(finals)}</b> 分。`;
  field(total.nextElementSibling,
    `按目标、主要解法和作答要求判断整题是否接近。另有 ${partial.length} 道真题和专项共用部分步骤，${far.length} 道没有直接对应。同一题有多个小问时只按整题计一次。`);
  const [first,years]=d.querySelectorAll('#match table');
  const pts=all(first,'tbody tr').reduce((a,b)=>a+Number(b.lastElementChild.textContent),0);
  assert.equal(pts,sum(close));
  const added=finals.filter(f=>f.key.startsWith('F25-'));
  const firstYear=finals.filter(f=>f.key.startsWith('F21-'));
  years.querySelector('tbody').insertAdjacentHTML('afterbegin',`<tr><th scope="row"><a href="#finals-F21">2021 ↗</a></th>
    ${[0,1,2].map(i=>'<td>'+firstYear.filter(f=>f.link===i).length+'</td>').join('')}<td>按部分计分</td></tr>`);
  more(years.querySelector('tbody'),`<tr><th scope="row"><a href="#finals-F25">2025 ↗</a></th>
    ${[0,1,2].map(i=>'<td>'+added.filter(f=>f.link===i).length+'</td>').join('')}<td>${sum(added.filter(f=>f.link===0))} / 100</td></tr>`);
  field(d.querySelector('#match p.deskNote'),
    '2021 两部分各 18 分，未标单题分值。这 14 题只计入题数，36 分不参加分项比较。2024 缺 Q1，仅统计 Q2–Q11。2022 和 2025 的判断题各为 20 分。2025 Q4 还要求从单个子句推导整份赋值的期望保证，故列为部分对应。');
  profile(d,finals);
  more(d.querySelector('#gap .prepTime .localnav'),'<a href="#exam-F25">2025 限时卷</a>');
  d.querySelector('#gap .prepTime .localnav').insertAdjacentHTML('afterbegin','<a href="#exam-F21">2021 限时卷</a>');
  field(d.querySelector('#gap h2'),'按五份卷子的差异补练');
  d.querySelector('#gap .gapline').insertAdjacentHTML('beforebegin',
    `<article class="gapline"><h3>2021 · 先检查命题的量词，再核对答案框</h3><p>多选题 I–3 要区分单个点与整个分量的完成时间。I–5 可用几个区间检验一个声称总是正确的规则。填空题 II–3 和 II–6 各给一张图，前者只把新接通分量的边计入总权重，后者要让每个点的度数变为偶数。II–4 还要考虑子序列提前结束的情况。</p><div class="qlinks">${old.filter(q=>[3,5,11,12,14].includes(+q.num)).map(href).join('')}</div></article>`);
  d.querySelector('#gap details').insertAdjacentHTML('beforebegin',
    `<article class="gapline"><h3>2025 · 多走一步才得到的结论</h3><p>原卷把 Q2、Q3 和 Q4 标为源自专项。Q2 指定了边序，Q3 要用期望线性时间报告秩区间。Q4 还需从一个子句的概率推出总得分保证，因此与单子句练习只算部分对应。Q6 用的是剩余最优集合的个数。Q8 要把换边证明连到逆删过程。Q9 的前驱取最小，本格和前驱再取最大。</p><div class="qlinks">${recent.slice(1).map(href).join('')}</div></article>`);
  return result.outerHTML;
}
