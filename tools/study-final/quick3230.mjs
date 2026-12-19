import {readFileSync} from 'node:fs';
import katex from 'katex';
import {esc} from '../study.mjs';
import {searchAlgorithms} from './quick3230-search.mjs';
import {networks} from './quick3230-networks.mjs';

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const lectures = JSON.parse(read('quick3230.json'));
const guides = JSON.parse(read('quick3230-steps.json'));
const guideCount = Object.values(guides).flat().length;
const num = n => String(n).padStart(2,'0');
const base = '/study/2026T1/final/csci3230/';
const canonical = 'https://vincejiang.com'+base+'quick/';
const title = 'L01–L10 考前速览 · CSCI3230 人工智能 · Study';
const description = 'CSCI3230 十讲速览，含七种搜索算法的完整伪代码与同图对比，以及 CNN、RNN、Transformer 从输入到梯度更新的计算图。';
const math = tex => katex.renderToString(tex,{throwOnError:true,strict:'error',trust:false});
function inline(text){
  const parts=text.split('$');
  if(parts.length%2===0) throw Error('Unclosed formula in '+text);
  return parts.map((s,i)=>i%2 ? math(s) : esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')).join('');
}

function explain(text){
  return text.split('\n').map((line, index) => index === 0
    ? inline(line)
    : '<span class="explanation">' + inline(line) + '</span>'
  ).join('');
}

const trees = [
  ["BFS", "b^d", "b^d", "同深度共用一层，先入队的先取。", "有限分支且有解时一定找到最浅解。每步同价时最浅也最便宜。最宽一层可能同时在队列中。"],
  ["UCS", "b^{C^\\ast/\\epsilon}", "b^{C^\\ast/\\epsilon}", "按起点至当前点的实际花费排序，取出有效记录后才检查目标。", "若每步至少花费同一个正数，成本不超过最优解的前缀只有有限层。这些候选要排队等待，时间和空间都可能随有效深度指数增长。"],
  ["DFS", "b^m", "bm", "将未试的兄弟留在栈中，优先继续刚进入的分支。", "走入无限分支可能始终遇不到别处的目标，首次找到的解也可能很贵。栈只需容纳当前路径各层的待试兄弟。"],
  ["DLS", "b^\\ell", "b\\ell", "用 DFS 到上限 $\\ell$ 为止，位于上限的节点也要先判目标。", "有限分支下，最浅解若在上限内就能找到。它按分支次序返回首解，可能先找到更深的解。每层暂存的兄弟数仍由分支数控制。"],
  ["IDDFS", "b^d", "bd", "从上限 0 开始，每次发生截断就多放开一层，再从根搜索。", "先成功的一轮给出最浅解，等步价时也最优。浅层重访增加时间，但每轮结束都可释放栈，空间只按一轮的峰值计算。"],
  ["Greedy", "b^m", "b^m", "在所有候选中挑剩余估计 $h$ 最小的，保留其他分支等待。", "忽略已付成本，首解可能更贵。树搜索也可能困在环或无限分支。若估计没有区分力，候选仍可积累到指数规模。"],
  ["A*", "b^m", "b^m", "把已付成本与剩余估计相加，按 $g+h$ 取出，平局遵题意。", "下述条件保证最优解先于更贵的目标出队。较弱的下界可能留下大量候选，最坏时仍需保存指数数量的节点。"]
];

const models = [
  ["二次核 · L04", "n", "1", "先点积再平方，逐个坐标只需维护一个累加值。显式列出所有二次特征时，要存放并计算坐标两两组合，时间和空间均为 $O(n^2)$。此行只算一对输入的核值。"],
  ["K-Means · L05", "IKMN", "(M+K)N", "$M$ 点、$N$ 维、$K$ 簇、$I$ 轮。每轮填 $MK$ 个点与中心的距离，每格要比较 $N$ 维。空间含样本和中心，按点逐个选择最近中心，无须同时保留整张距离表。"],
  ["DBSCAN · L05", "M^2N", "M", "朴素逐点全扫时有平方数量的点对，每次距离计算遍历 $N$ 个坐标。辅助空间计当前邻域、访问标记和簇号。缓存所有邻居时，密集区域最坏占 $O(M^2)$。"],
  ["Single · L05", "n^2", "n^2", "给定距离矩阵，Single linkage 可由稠密图的最小生成树得到。每轮用一行更新树外最近边，再线性选下一点，共做平方次比较。空间按保存完整距离矩阵计算，只存对称矩阵的一半也仍是平方阶。"],
  ["其余三种 · L05", "n^2\\log n", "n^2", "Complete 取最远点对，Average 取点对均值，Centroid 比较质心。对 $n$ 个点用堆管理簇对，每次合并新建一行、按递推式常数时间更新一对距离。总计平方数量的插入与删除，每次至多一个对数因子。每轮重新扫描全表则可达三次方。"],
  ["全连接 · L06", "uv", "uv", "单样本有 $u$ 个输入、$v$ 个输出。每个输出做一个长度为 $u$ 的点积再加一次偏置。这里只存权重与偏置。批量推理会增加乘加次数，但共用同一份参数。"],
  ["卷积 · L07", "AK^2C_i", "A", "$A=H_oW_oC_o$ 个输出，每个输出读取一个横跨 $C_i$ 个通道的窗口，各需 $K^2C_i$ 次乘加。空间只数输出激活，若题问参数还要另外数各卷积核。"],
  ["全局注意力 · L08", "nD^2+n^2D", "n^2", "$n$ 个 token，总宽 $D$。投影逐行计算，配对则需要每个查询读取每个键。空间按单头显式存分数表计。序列翻倍时表的行列都翻倍，格数变为四倍。"],
  ["线性注意力 · L08", "nd^2", "d^2", "单头宽 $d$，先用经过映射的键与值生成一张 $d\\times d$ 汇总表，再让每行查询读取它。此处空间只算该表。宽度固定时，处理更多 token 会增加运算次数，无须增加表的行列。"],
  ["FFN · L08", "nDD_f", "nD_f", "每个 token 的 $D$ 维输入先映到中间宽 $D_f$，再映回原宽度。两次矩阵乘法都按位置重复。空间按所有 token 的中间激活计，因此序列翻倍时这部分内存也翻倍。"]
];

function table(rows, headings){
  const body = rows.map(([label, time, space, ...notes]) => {
    const values = [math('O('+time+')'), math('O('+space+')'), ...notes.map(inline)];
    const cells = values.map((value, i) =>
      `<td role="cell"><span class="cell-label" aria-hidden="true">${headings[i+1]}</span><span>${value}</span></td>`
    );
    return `<tr role="row"><th scope="row" role="rowheader">${esc(label)}${rows===trees?`<a class="code-link" href="#algo-${label==='A*'?'astar':label.toLowerCase()}">伪代码 ↗</a>`:''}</th>${cells.join('')}</tr>`;
  });
  return `<div class="cost-table"><table role="table" aria-label="${headings[0]}复杂度">
    <thead role="rowgroup"><tr role="row">${headings.map(h=>`<th scope="col" role="columnheader">${h}</th>`).join('')}</tr></thead>
    <tbody role="rowgroup">${body.join('')}</tbody></table></div>`;
}
export function costs(){
  return `<section id="cost" class="unit">
  <header><span class="no">Σ</span><div><h2>时空复杂度</h2><p>先认清变量，再看空间一列计入了哪些数据。</p></div></header>
  <div class="topic wide" id="search-cost"><h3>搜索策略 <small>L09 · L10</small></h3>
  <p>${inline(String.raw`按树搜索计，分支数 $b>1$ 且有限，$d$ 为最浅解深度，$m$ 为最大深度，$\ell$ 为人为上限。最优成本 $C^\ast$ 除以步价下界 $\epsilon>0$，得到 UCS 的有效深度估计。例如最优成本为 6、每步至少花 2，优先级不超过 6 的路径最多走三步。时间数展开次数，空间数搜索前沿，BFS 以生成时检测目标为例。若在出队时验目标，又把已生成的下一层计入峰值，BFS 最坏可多算一层。`)}</p>
  <p><a href="#search-comparison">查看同图对比与七种搜索算法的逐段伪代码 →</a></p>
  ${table(trees,['搜索','时间','空间','取点规则','保证条件'])}
  <p>${inline(String.raw`**A* 的条件** 假设有有限代价解，步价有统一正下界，启发非负且可采纳。图搜索须允许更低 $g$ 重开，或采用一致启发。估计若高过真实剩余成本，最优路径的候选可能排到较贵目标后面。表中不另计全局去重表，若实现保存每个已展开状态，还需计入这些记录。`)}</p>
  <p><strong>速记</strong>　按层搜要同时存整层。沿一条分支搜，只需保留当前路径和各层待试的兄弟。迭代加深会重复浅层，但最宽的末层只走一次。例如满二叉树最深一层有八个节点，本轮深搜可以逐个试完，而广搜可能让这八个节点同时等待。</p></div>
  <div class="topic wide" id="model-cost"><h3>模型与聚类 <small>L04 – L08</small></h3>
  <p>变量只在各行对应的算法内使用。先定一次操作算多少，例如一对向量做点积要遍历全部坐标，再数该操作对几个位置或样本重复。空间看同一时刻保存的数据。</p>
  ${table(models,['操作','时间','空间','计数范围'])}
  <p>${inline(String.raw`**补充 · L02–L03** 对 $m$ 个样本、$n$ 个特征，逐条累加稠密线性或逻辑回归的整批梯度，一次更新用 $O(mn)$ 时间、$O(n)$ 额外空间。若显式构造并直接求解满秩正规方程，用 $O(mn^2+n^3)$ 时间、$O(n^2)$ 额外空间。前者每读一行样本就累加一个梯度向量。后者先计算特征列两两之间的内积，因此会多出一张平方大小的矩阵。最后的立方项来自解这个稠密方程组。`)}</p>
  </div></section>`;
}
function instructions(key){
  return (guides[key]||[]).map(({title,steps,check},j)=>`
    <details class="method" id="${key}-how-${j+1}">
      <summary><span>${esc(title)}</span><small>${steps.length} 步</small></summary>
      <ol>${steps.map(s=>`<li>${explain(s)}</li>`).join('')}</ol>
      <p class="check"><strong>核对</strong> ${explain(check)}</p>
    </details>`).join('');
}
const extensions = {7:['cnn-figure','CNN 完整计算图'],8:['rnn-figure','RNN 完整计算图'],9:['search-algorithms','五种无信息搜索伪代码'],10:['algo-greedy','Greedy 与 A* 伪代码']};
function lecture({n,title,en,lead,topics}){
  const id='L'+num(n);
  return `<section class="unit" id="${id}"><header><span class="no">${num(n)}</span><div>
  <h2>${esc(title)} <small>${esc(en)}</small></h2><p>${esc(lead)}</p>${n===8?'<a class="topic-jump" href="#transformer-figure">Transformer 完整计算图 ↓</a>　':''}${extensions[n]?`<a class="topic-jump" href="#${extensions[n][0]}">${extensions[n][1]} ↓</a>`:''}</div>
  <a class="more" href="${base}#lec${num(n)}">本讲详解 ↗</a></header>
  ${topics.map(({name,p,items},i)=>`<div class="topic" id="${id}-${i+1}">
  <h3><a href="#${id}-${i+1}">${esc(name)}</a><small>TOPIC ${num(i+1)}　·　p. ${esc(p)}</small></h3>
  <div class="notes"><ul>${items.map(s=>`<li>${explain(s)}</li>`).join('')}</ul>${instructions(id+'-'+(i+1))}</div></div>`).join('')}
  </section>`;
}
export function renderQuickReview(){
  const links = lectures.map(l=>['L'+num(l.n),({1:'导论与评价',7:'卷积网络',8:'Transformer'})[l.n]||l.title]).concat([['search-algorithms','搜索算法与伪代码','01'],['networks','三种网络计算图','02'],['cost','时空复杂度','Σ']]);
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${description}"><link rel="canonical" href="${canonical}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:url" content="${canonical}"><meta property="og:type" content="article">
<link rel="stylesheet" href="/study/2026T1/katex/katex.min.css"><style>${read('quick3230.css')}</style></head>
<body id="top">
<div class="bar"><div class="inner"><a href="${base}">←　CSCI3230 <span> / 期末复习</span></a>
<div class="actions"><a href="#cost">复杂度表</a><button id="print">打印</button></div></div></div>
<div class="frame">
<aside><div class="rail"><label class="find"><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="m12.5 12.5 5 5"/></svg><input type="search" aria-label="查找概念或算法" id="find" placeholder="查概念或算法" autocomplete="off"><kbd>/</kbd></label>
<select aria-label="跳转到讲次" id="jump"><option value="top">讲次目录</option>${links.map(([id,s,tag=id])=>`<option value="${id}">${tag}　${esc(s)}</option>`).join('')}</select>
<nav aria-label="讲次目录">${links.map(([id,s,tag=id])=>`<a href="#${id}"><span>${tag}</span>${esc(s)}</a>`).join('')}</nav>
<a class="back" href="${base}papers/">逐讲代表题 ↗</a>
<a class="back" href="${base}#paperbank">历年试题解析 ↗</a></div></aside>
<main><div class="intro"><div><div class="overline">CSCI3230　/　ENGG LEC　/　2026 T1</div><h1>L01–L10 考前速览</h1>
<p>按讲次查概念和复杂度。每条先给结论，再解释条件和理由。展开步骤可跟着算到结果。文中补充的小算例用于演示，页码对应本学期讲义的 PDF 页。</p><div class="quick-shortcuts"><a href="#search-algorithms">七种搜索伪代码 ↓</a><a href="#cnn-figure">CNN 计算图 ↓</a><a href="#rnn-figure">RNN 计算图 ↓</a><a href="#transformer-figure">Transformer 计算图 ↓</a></div></div>${read('quick3230.svg')}</div>
<div class="modes">
  <div role="group" aria-label="阅读方式"><button data-mode="quick" aria-pressed="true">概念速览</button>
  <button data-mode="steps" aria-pressed="false">只看算法</button>
  <button data-mode="full" aria-pressed="false">全部展开</button></div>
  <span>${guideCount} 组操作步骤　·　页码对应课件</span>
</div>
<div id="status" hidden><span role="status"></span><button id="clear">清除搜索</button></div>
${lectures.map(lecture).join('')}${searchAlgorithms()}${networks(inline)}${costs()}
<footer><a href="${base}">← 期末复习笔记</a><a href="${base}#paperbank">历年试题解析 ↗</a><a href="#top">回到顶部 ↑</a></footer>
</main></div><script>${read('quick3230.js')}</script></body></html>`;
}
