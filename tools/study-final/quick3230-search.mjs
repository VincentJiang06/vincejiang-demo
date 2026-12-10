import {esc} from '../study.mjs';

// The comparison and traces share the weighted example from the main revision book.
const algorithms = [
  {
    id:'bfs', name:'BFS · 广度优先', en:'Breadth-first search', frontier:'FIFO 队列，先发现的先出', policy:'入队即标记，每个状态入队一次', result:'S → B → G，2 步，成本 10',
    why:'队列先清空深度 1，再取深度 2。第一次发现 G 的父结点是 B。适用于求最少步数，只有步价相同时才能据此保证最低成本。',
    trace:'取 S 后队列为 [A, B]。取 A 得 [B, C]，取 B 得 [C, G]。C 也能到 G，但 G 已入队，父结点保持 B。',
    code:`BFS(s):
  Q ← 空队列
  Q.enqueue(s)
  seen ← {s}
  parent[s] ← NIL
  while Q 非空:
    u ← Q.dequeue()
    if goal(u): return PATH(parent, u)
    for (v, w) in adj[u]:
      if v in seen: continue
      seen.add(v)
      parent[v] ← u
      Q.enqueue(v)
  return FAILURE`
  },
  {
    id:'ucs', name:'UCS · 一致代价', en:'Uniform-cost search', frontier:'最小堆，按累计成本 g', policy:'新 g 更小时更新父结点并重新入堆', result:'S → A → C → G，3 步，成本 3',
    why:'堆顶给出当前最低的累计成本。非负边权下，目标以有效最低成本出堆时可交卷。若在生成目标时就返回，堆里可能还有通往同一目标的便宜路径。',
    trace:'取 S 后是 A(1)、B(5)。取 A 加入 C(2)，取 C 加入 G(3)。G(3) 先于 B(5) 出堆。',
    code:`UCS(s):
  P ← 空最小堆
  best ← 默认值为 ∞ 的映射
  best[s] ← 0
  parent[s] ← NIL
  P.push(0, s)
  while P 非空:
    (g, u) ← P.popMin()
    if g ≠ best[u]: continue
    if goal(u): return PATH(parent, u)
    for (v, w) in adj[u]:
      new ← g + w
      if new < best[v]:
        best[v] ← new
        parent[v] ← u
        P.push(new, v)
  return FAILURE`
  },
  {
    id:'dfs', name:'DFS · 深度优先', en:'Depth-first search', frontier:'递归栈，先走第一个孩子到底', policy:'只排除当前路径上的状态，回溯时撤销', result:'S → A → C → G，3 步，成本 3',
    why:'递归栈保存这条路上各层接下来要试的孩子。有限图中，当前路径避环足以遍历所有简单路径。若某条分支无限深，DFS 可能一直走下去。',
    trace:'S 先试 A，A 先试 C，在 G 成功，B 尚未访问。若把 S 的孩子顺序颠倒，首解就变成成本 10。',
    code:`DFS(s):
  path ← [s]
  function visit(u):
    if goal(u): return copy(path)
    for (v, w) in adj[u]:
      if v in path: continue
      path.append(v)
      r ← visit(v)
      if r ≠ FAILURE: return r
      path.pop()
    return FAILURE
  return visit(s)`
  },
  {
    id:'dls', name:'DLS · 深度受限', en:'Depth-limited search', frontier:'递归栈，余量 r 从上限 ℓ 减到 0', policy:'当前路径避环，区分截断与搜尽', result:'ℓ=1 截断，ℓ=2 返回 S → B → G，成本 10',
    why:'目标检查放在余量检查前，恰好在边界的目标也能命中。CUTOFF 表示碰到深度边界，FAILURE 表示这一支已搜尽。兄弟里只要有一支截断且都无解，就向上传回截断。',
    trace:'上限 2 时，S → A → C 用完余量，先返回 CUTOFF。回到 S 后还要试 B，经 B 到 G 恰好两步，返回成功。',
    code:`DLS(s, ℓ):
  path ← [s]
  function visit(u, r):
    if goal(u): return copy(path)
    if r = 0: return CUTOFF
    cut ← false
    for (v, w) in adj[u]:
      if v in path: continue
      path.append(v)
      ans ← visit(v, r − 1)
      path.pop()
      if ans is a path: return ans
      if ans = CUTOFF: cut ← true
    if cut: return CUTOFF
    return FAILURE
  return visit(s, ℓ)`
  },
  {
    id:'iddfs', name:'IDDFS · 迭代加深', en:'Iterative deepening DFS', frontier:'上限依次取 0、1、2…，每轮用 DLS', policy:'每轮从根重新开始，搜尽即可停', result:'首次成功在 ℓ=2，S → B → G，成本 10',
    why:'第一次成功前，所有更浅的深度都已检查，因此返回最少步数。每轮只保留当前深搜所需空间。若跨轮沿用全局访问标记，下一轮可能根本走不到更深处。',
    trace:'第 0 轮只查 S 后截断。第 1 轮查到 A、B 又截断。第 2 轮先试 A 分支，再从 B 到 G，随即停止。',
    code:`IDDFS(s):
  ℓ ← 0
  loop:
    ans ← DLS(s, ℓ)     # 每次新建 path
    if ans is a path: return ans
    if ans = FAILURE: return FAILURE
    ℓ ← ℓ + 1          # 只有截断才加深`
  },
  {
    id:'greedy', name:'Greedy · 贪心最佳优先', en:'Greedy best-first search', frontier:'最小堆，只按剩余估计 h', policy:'本例入堆即标记，首次发现确定父结点', result:'S → B → G，2 步，成本 10',
    why:'每次挑看起来离目标最近的候选，其他候选仍留在堆中。有限图配合去重能找到可达目标。首次找到的路径可能很贵，即使用的是可采纳且一致的启发。',
    trace:'A 的 h=2，B 的 h=0，于是先取 B。B 生成 G，其 h 也为 0，接着取 G。两条花费 5 的边从未参与排序。',
    code:`GREEDY(s):
  P ← 空最小堆
  P.push(h(s), s)
  seen ← {s}
  parent[s] ← NIL
  while P 非空:
    (_, u) ← P.popMin()
    if goal(u): return PATH(parent, u)
    for (v, w) in adj[u]:
      if v in seen: continue
      seen.add(v)
      parent[v] ← u
      P.push(h(v), v)
  return FAILURE`
  },
  {
    id:'astar', name:'A* · A-star 搜索', en:'A-star search', frontier:'最小堆，按 f = g + h', policy:'保存最低 g，发现更便宜路径时允许重开', result:'S → A → C → G，3 步，成本 3',
    why:'用 g 判断到同一状态的路径有无改善，用 f 比较不同候选。启发可采纳、目标启发为 0 且允许重开时，有效目标出堆即可返回最优解。若启发一致，已按最小 f 展开的状态无须重开。令 h 恒为零就得到 UCS。',
    trace:'从 S 到 A 的 f=1+2=3，到 B 的 f=5+0=5。先取 A，再取 C(2+1=3)，最后取 G(3+0=3)。B 的 h 虽小，走到它的成本仍计入排序。',
    code:`ASTAR(s):
  P ← 空最小堆
  best ← 默认值为 ∞ 的映射
  best[s] ← 0
  parent[s] ← NIL
  P.push(h(s), (0, s))
  while P 非空:
    (_, (g, u)) ← P.popMin()
    if g ≠ best[u]: continue
    if goal(u): return PATH(parent, u)
    for (v, w) in adj[u]:
      new ← g + w
      if new < best[v]:
        best[v] ← new
        parent[v] ← u
        P.push(new + h(v), (new, v))
  return FAILURE`
  }
];

const ref = (a,short=false) => `<a href="#algo-${a.id}">${esc(short?a.name.split(' · ')[0]:a.name)}</a>`;
function compare(){
  const labels=['下一步取谁','重复状态','例图答案'];
  return '<div class="cost-table search-compare"><table role="table" aria-label="七种搜索算法在同一张图上的对比"><thead role="rowgroup"><tr role="row"><th scope="col">算法</th>'+labels.map(l=>'<th scope="col">'+l+'</th>').join('')+'</tr></thead><tbody role="rowgroup">'+algorithms.map(a=>'<tr role="row"><th scope="row">'+ref(a,true)+'</th>'+[a.frontier,a.policy,a.result].map((t,i)=>'<td role="cell"><span class="cell-label" aria-hidden="true">'+labels[i]+'</span><span>'+esc(t)+'</span></td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
const graph = `<svg role="img" aria-label="从 S 到 G。上路 S 到 A 到 C 到 G，每边成本 1。下路 S 到 B 到 G，每边成本 5。" viewBox="0 0 400 147" class="route-map"><defs><marker id="route-tip" viewBox="0 0 8 6" refX="7" refY="3" markerWidth="7" markerHeight="6" orient="auto"><path d="M0 0 L8 3 L0 6 Z" fill="currentColor"/></marker></defs>${[[49,65,119,35],[157,31,240,31],[277,36,349,65],[49,82,178,112],[218,112,349,81]].map(a=>`<line x1="${a[0]}" y1="${a[1]}" x2="${a[2]}" y2="${a[3]}" stroke="currentColor" stroke-width="1.7" marker-end="url(#route-tip)"/>`).join('')}${[[82,40,1],[199,22,1],[320,40,1],[119,90,5],[285,91,5]].map(([x,y,w])=>`<text x="${x}" y="${y}" class="route-weight">${w}</text>`).join('')}${[[32,74,'S'],[138,31,'A'],[259,31,'C'],[198,115,'B'],[367,74,'G']].map(([x,y,n])=>`<circle cx="${x}" cy="${y}" r="17"/><text x="${x}" y="${y+5}" class="route-node">${n}</text>`).join('')}</svg>`;

export function searchAlgorithms(){
  return `<section class="unit study-extra" id="search-algorithms"><header><span class="no">01</span><div><h2>搜索算法对比与伪代码</h2><p>L09 无信息搜索 · L10 启发式搜索</p></div></header>
  <div class="topic wide" id="search-comparison"><h3><a href="#search-comparison">同一张图，七种走法</a></h3>
  <div class="search-example">${graph}<div><p><strong>题设</strong>从 S 出发，唯一目标是 G。箭头上的数是步价。S 的邻居先 A 后 B，同优先级按入队顺序取。</p><p><strong>启发值</strong>h(S)=2，h(A)=2，h(B)=0，h(C)=1，h(G)=0。非目标也可以有零估计。</p></div></div>
  ${compare()}<p>最少步数是 2，最低成本是 3，两者由不同路径达到。点击算法名可跳到伪代码，<a href="#search-cost">时空复杂度和完备性条件见原表</a>。</p>
  <p><strong>代码约定</strong>adj[u] 按题目顺序给出邻居和步价 (v, w)。goal(u) 检查目标，FAILURE 表示搜尽。堆的 push(优先级, 记录) 和 popMin() 分别存入及取出一项。PATH 按父指针还原路径。DFS 和 DLS 的 path 是当前路径栈，可同步维护一个集合，使成员检查平均耗时为常数。</p>
  <pre class="pseudo"><code>PATH(parent, u):
  path ← []
  while u ≠ NIL:
    path.append(u)
    u ← parent[u]
  return reverse(path)</code></pre></div>
  ${algorithms.map((a,i)=>`<div class="topic wide algo" id="algo-${a.id}"><h3>${ref(a)} <small>${String(i+1).padStart(2,'0')} / 07 · ${a.en}</small></h3><p>${esc(a.why)}</p><pre class="pseudo" aria-label="${esc(a.name)}伪代码"><code>${esc(a.code)}</code></pre><p class="trace"><strong>手推</strong> ${esc(a.trace)}</p></div>`).join('')}</section>`;
}
