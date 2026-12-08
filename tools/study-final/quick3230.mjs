import {readFileSync} from 'node:fs';
import katex from 'katex';
import {esc} from '../study.mjs';

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const lectures = JSON.parse(read('quick3230.json'));
const guides = JSON.parse(read('quick3230-steps.json'));
const guideCount = Object.values(guides).flat().length;
const num = n => String(n).padStart(2,'0');
const base = '/study/2026T1/final/csci3230/';
const canonical = 'https://vincejiang.com'+base+'quick/';
const title = 'L01–L10 考前速览 · CSCI3230 人工智能 · Study';
const description = 'CSCI3230 ENGG LEC 十讲复习。按主题查概念和时空复杂度，逐步练习计算、算法执行与验算。';
const math = tex => katex.renderToString(tex,{throwOnError:true,strict:'error',trust:false});
function inline(text){
  const parts=text.split('$');
  if(parts.length%2===0) throw Error('Unclosed formula in '+text);
  return parts.map((s,i)=>i%2 ? math(s) : esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')).join('');
}

const trees = [
 ['BFS','b^d','b^d','按层，用队列','完备。等步价时最优'],
 ['UCS','b^{C^\\ast/\\epsilon}','b^{C^\\ast/\\epsilon}','取最小 $g$','有正步价下界时完备且最优'],
 ['DFS','b^m','bm','深入，用栈','一般不完备、不最优'],
 ['DLS','b^\\ell','b\\ell','栈限深 $\\ell$','$\\ell\\ge d$ 能找到解，一般不最优'],
 ['IDDFS','b^d','bd','从 0 开始限深','完备。等步价时最优'],
 ['Greedy','b^m','b^m','取最小 $h$','一般不完备、不最优'],
 ['A*','b^m','b^m','取最小 $g+h$','满足下述条件时完备且最优']
];
const models = [
 ['二次核 · L04','n','1','先点积再平方，额外空间。显式列出二次特征则时空均为 $O(n^2)$。'],
 ['K-Means · L05','IKMN','(M+K)N','$M$ 点、$N$ 维、$K$ 簇、$I$ 轮。空间含样本与中心。'],
 ['DBSCAN · L05','M^2N','M','朴素逐点全扫，辅助空间。缓存全部邻居最坏占 $O(M^2)$。'],
 ['Single · L05','n^2','n^2','层次聚类采用课件时间表，空间按完整距离矩阵算。'],
 ['其余三种 · L05','n^2\\log n','n^2','Complete、Average、Centroid，$n$ 为点数。'],
 ['全连接 · L06','uv','uv','单样本，$u$ 入、$v$ 出。空间计权重和偏置。'],
 ['卷积 · L07','AK^2C_i','A','$A=H_oW_oC_o$ 个输出，每个看 $K^2C_i$ 个输入。空间只计输出。'],
 ['全局注意力 · L08','nD^2+n^2D','n^2','$n$ 个 token，总宽 $D$。空间计每头分数表。'],
 ['线性注意力 · L08','nd^2','d^2','单头宽 $d$，先算映射后的键与值的汇总矩阵，只计这张表。宽度固定时，时间随长度线性增长。'],
 ['FFN · L08','nDD_f','nD_f','中间层宽 $D_f$，空间计中间激活。']
];
function table(rows,heads){
  return `<div class="scroll" tabindex="0" role="region" aria-label="${heads[0]}复杂度"><table>
  <thead><tr>${heads.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
  <tbody>${rows.map(([label,time,space,...rest])=>`<tr><th scope="row">${label}</th><td>${math('O('+time+')')}</td><td>${math('O('+space+')')}</td>${rest.map(s=>`<td>${inline(s)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function costs(){
  return `<section id="cost" class="unit">
  <header><span class="no">Σ</span><div><h2>时空复杂度</h2><p>先认清变量，再看空间一列计入了哪些数据。</p></div></header>
  <div class="topic wide" id="search-cost"><h3>搜索策略 <small>L09 · L10</small></h3>
  <p>${inline(String.raw`按讲义的搜索树口径，分支数 $b>1$ 且有限，$d$ 为最浅解深度，$m$ 为最大深度，$\ell$ 为人为上限。最优成本 $C^\ast$ 除以步价下界 $\epsilon>0$，得到 UCS 的有效深度估计。`)}</p>
  ${table(trees,['搜索','时间','空间','取点规则','保证条件'])}
  <p>${inline(String.raw`**A* 的条件** 假设有有限代价解，步价有统一正下界，启发非负且可采纳。图搜索须允许更低 $g$ 重开，或采用一致启发。表中不另计全局去重表。`)}</p>
  <p><strong>速记</strong>　按层搜要同时存整层。沿一条分支搜，只需保留当前路径和各层待试的兄弟。迭代加深会重复浅层，但最宽的末层只走一次。</p></div>
  <div class="topic wide" id="model-cost"><h3>模型与聚类 <small>L04 – L08</small></h3>
  <p>课件列出的重点有二次核、K-Means、层次聚类与注意力。其他项按常见实现补充，变量只在各行对应的算法内使用。</p>
  ${table(models,['操作','时间','空间','计数范围'])}
  <p>${inline(String.raw`**补充 · L02–L03** 对 $m$ 个样本、$n$ 个特征，逐条累加稠密线性或逻辑回归的整批梯度，一次更新用 $O(mn)$ 时间、$O(n)$ 额外空间。若显式构造并直接求解满秩正规方程，用 $O(mn^2+n^3)$ 时间、$O(n^2)$ 额外空间。`)}</p>
  </div></section>`;
}
function instructions(key){
  return (guides[key]||[]).map(({title,steps,check},j)=>`
    <details class="method" id="${key}-how-${j+1}">
      <summary><span>${esc(title)}</span><small>${steps.length} 步</small></summary>
      <ol>${steps.map(s=>`<li>${inline(s)}</li>`).join('')}</ol>
      <p class="check"><strong>核对</strong> ${inline(check)}</p>
    </details>`).join('');
}
function lecture({n,title,en,lead,topics}){
  const id='L'+num(n);
  return `<section class="unit" id="${id}"><header><span class="no">${num(n)}</span><div>
  <h2>${esc(title)} <small>${esc(en)}</small></h2><p>${esc(lead)}</p></div>
  <a class="more" href="${base}#lec${num(n)}">本讲详解 ↗</a></header>
  ${topics.map(({name,p,items},i)=>`<div class="topic" id="${id}-${i+1}">
  <h3><a href="#${id}-${i+1}">${esc(name)}</a><small>TOPIC ${num(i+1)}　·　p. ${esc(p)}</small></h3>
  <div class="notes"><ul>${items.map(s=>`<li>${inline(s)}</li>`).join('')}</ul>${instructions(id+'-'+(i+1))}</div></div>`).join('')}
  </section>`;
}
export function renderQuickReview(){
  const links = lectures.map(l=>['L'+num(l.n),({1:'导论与评价',7:'卷积网络',8:'Transformer'})[l.n]||l.title]).concat([['cost','时空复杂度']]);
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
<select aria-label="跳转到讲次" id="jump"><option value="top">讲次目录</option>${links.map(([id,s])=>`<option value="${id}">${id==='cost'?'Σ':id}　${esc(s)}</option>`).join('')}</select>
<nav aria-label="讲次目录">${links.map(([id,s])=>`<a href="#${id}"><span>${id==='cost'?'Σ':id}</span>${esc(s)}</a>`).join('')}</nav>
<a class="back" href="${base}#paperbank">历年试题解析 ↗</a></div></aside>
<main><div class="intro"><div><div class="overline">CSCI3230　/　ENGG LEC　/　2026 T1</div><h1>L01–L10 考前速览</h1>
<p>按讲次查概念和复杂度。展开算法步骤，看每一步怎么算、何时停、怎样验算。</p></div>${read('quick3230.svg')}</div>
<div class="modes">
  <div role="group" aria-label="阅读方式"><button data-mode="quick" aria-pressed="true">概念速览</button>
  <button data-mode="steps" aria-pressed="false">只看算法</button>
  <button data-mode="full" aria-pressed="false">全部展开</button></div>
  <span>${guideCount} 组操作步骤　·　页码对应课件</span>
</div>
<div id="status" hidden><span role="status"></span><button id="clear">清除搜索</button></div>
${lectures.map(lecture).join('')}${costs()}
<footer><a href="${base}">← 期末复习笔记</a><a href="${base}#paperbank">历年试题解析 ↗</a><a href="#top">回到顶部 ↑</a></footer>
</main></div><script>${read('quick3230.js')}</script></body></html>`;
}
