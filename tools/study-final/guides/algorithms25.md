## F25-1 | 00B | J | 2 | 20 | 十个命题里，谁把存在说成了必然 | Ten true or false claims | Sp01-1 | 5
Classify (a)–(j) as true or false, 2 marks each. Write the letter and your choice.
(a) $n^{9999999}(\log_{99}n)^{999999}=\omega(2^n)$.
(b) In a simple directed graph with no negative cycle, if $a,b,c,d,e$ is a shortest route from a to e, its prefix through d is shortest from a to d.
(c) Alonzo Church introduced Turing machines before Alan Turing did.
(d) Quantum computing has formally disproved the Church–Turing thesis.
(e) An undirected complete graph on n vertices has $n!$ Hamiltonian cycles beginning at one fixed vertex.
(f) An array of n integers contains at least one 1. Repeatedly sample an independent uniform array position until the item is odd, then return it. Expected time is $O(n)$.
(g) To select the most pairwise disjoint closed intervals, repeatedly take an interval of latest start and delete all intervals intersecting it. This is optimal.
(h) Distinct strongly connected components of a directed graph cannot each reach the other.
(i) Some matching in an undirected graph can be larger than a minimum vertex cover of that graph.
(j) In a simple directed graph without negative cycles, every shortest route between distinct vertices has no repeated vertex.
中 逐项判断 T 或 F，各 2 分。卷面只要求标明字母与判断。
(a) $n^{9999999}(\log_{99}n)^{999999}=\omega(2^n)$。
(b) 无负环简单有向图中，若 a、b、c、d、e 依次构成从 a 到 e 的最短路，截到 d 的前缀也是 a 到 d 的最短路。
(c) Church 先于 Turing 提出图灵机模型。
(d) 量子计算的出现已经形式化地推翻 Church–Turing 论题。
(e) 无向完全图固定起点后仍有 $n!$ 条不同的哈密顿回路。
(f) 长度为 n 的整数数组里至少有一个 1。独立均匀地反复抽一个下标，遇到奇数就返回该数。期望用时为 $O(n)$。
(g) 从闭区间集合反复选择开始最晚的一个，删掉所有与它相交的区间，可以选出最多的两两不交区间。
(h) 两个不同的强连通分量不可能双向可达。
(i) 无向图里可能存在大小超过最小顶点覆盖的匹配。
(j) 无负环简单有向图中，任意两不同顶点间的每一条最短路线都不会重复顶点。
提 (b) 若前缀更短，接回原尾段会怎样？(j) 把一段代价恰为零的绕行放回最短路试试。(f) 每一抽只需下界成功概率。(i) 数互不共享端点的边。
Hint Compare replacing a prefix with erasing a zero-cost cycle. Bound the success probability per draw. Count how many disjoint matching edges a single vertex can cover.
图 先把题分成增长率、计算能力、计数、随机试验与图论。每项的量词都单独判断。
图 令 b 到 c 再回 b 的环总成本为 0。同一个最优值可以由一条简单路线和一条有重复点的路线实现。
解 |小问|结论|核对理由|
|---|---|---|
|(a)|F|取对数后，左边是常数倍的 $\log n$ 与 $\log\log n$ 之和，右边是 $n\log2$。原左式与 $2^n$ 的比趋于 0。|
|(b)|T|若到 d 有严格更短的走法，接上 $d\to e$ 会严格改善全程。如有重复点，无负环保证删环不会更贵。|
|(c)|F|图灵机由 Turing 提出。Church 的 λ 演算是另一种计算模型。|
|(d)|F|经典论题讨论哪些函数能有效计算。加速某类计算与扩大可计算函数的集合是两件事。|
|(e)|F|已固定第一点，只需排列其余 $n-1$ 点。若正反向算同一条，$n\ge3$ 时还要除以 2。|
|(f)|T|有 k 个奇数则每抽成功率 $p=k/n\ge1/n$。平均次数 $1/p=n/k\le n$，每次常数时间。|
|(g)|T|无区间可选时停止。否则把某个最优解中最后的区间换成开始最晚者。它开始得至少一样晚，故不会碰到先前的区间。余下同理。|
|(h)|T|若可双向到达，结合分量内部的路径，两边所有点都会互相可达。两部分可合并，与强连通分量按包含关系的极大性矛盾。|
|(i)|F|每条匹配边都要贡献至少一个端点。匹配边互不相交，同一顶点无法抵扣两条边。|
|(j)|F|无负环仍可有零权环。存在简单最短路不能推出所有最短路线都简单。|
**把 (b) 和 (j) 放在同一张图上核对。** 仅有 $a\to b$ 权 1、$b\to c$ 权 2、$c\to b$ 权 −2、$b\to d$ 权 1。直接走 a,b,d 花 2，绕成 a,b,c,b,d 也花 2。后者重复 b，但前缀到第二个 b 仍花 1，确实也是最短的。若某门课把 path 定义成顶点不重复的序列，应先说明术语。这里按题中“能否保证不重复”的问法允许考察绕行。
**(f) 的边界。** 只有一个奇数时平均抽 n 次。若 $n=1$，首抽必定命中。若 $n>1$，连续 t 次都落空的概率 $(1-1/n)^t$ 对任何有限的 t 都大于零。期望时间有线性上界，单次运行却可能拖得很长。
EN The answers, in order, are **F, T, F, F, F, T, T, T, F, F**.
(a) The logarithm of the ratio is $O(\log n)-n\log 2\to-\infty$. (b) A strictly better prefix would improve the whole route. Removing any resulting cycles cannot raise its cost. (c) Turing proposed the machine model. (d) A speed advantage does not refute the computability thesis. (e) Fixing the first vertex leaves at most $(n-1)!$ directed orders.
(f) If k entries are odd, the geometric waiting time has mean $n/k\le n$. When $k<n$, no finite number of draws guarantees success. (g) Stop on the empty instance. A latest-start interval can replace the last interval of an optimum without touching any earlier interval. Repeat on the remaining instance. (h) Mutual reachability would merge the components, contradicting maximality. (i) Every matching edge needs a distinct covering vertex. (j) A zero-cost cycle can be inserted on a shortest route without changing its length.

## F25-2 | 14 | T | 2 | 10 | 指定边序下的四轮原地松弛 | Four ordered Bellman–Ford passes | Sp10-4 | 6
Use source a on the directed graph below. Give every distance estimate after each of four full Bellman–Ford passes. In each pass relax in this exact order, updating the current array in place.
$$ac(-7),\ ae(3),\ bd(4),\ cb(2),\ cd(5),\ de(-3),\ ec(-2).$$
Here $uv(w)$ denotes the arc from u to v of weight w.
中 源点为 a。每轮按 $ac,ae,bd,cb,cd,de,ec$ 的固定顺序原地更新，七条边的权重依次为 −7、3、4、2、5、−3、−2。列出每轮扫完后的 a、b、c、d、e 距离，共四轮。
提 每扫到一条边先问起点当前是否可达。特别留意 bd 在 cb 前面，而 cd 在 de 前面。轮末的 ec 会严格改善 c 吗？
Hint Check when the tail of each arc becomes reachable. In the first pass bd precedes cb, but cd precedes de. Is the final candidate for c strictly better?
图 第一轮 ac 写入 −7，ae 写入 3。扫到 bd 时 b 还不可达，不能先拿稍后才算出的 −5。
图 cb、cd 写入 −5、−2。随后 de 把 e 改为 −5，ec 给 c 的候选恰为 −7，打平。
图 第二轮 bd 给出 −1，比 d 的 −2 大。无更新后仍要写完整四轮。
解 对边 $u\to v$，计算 $d[u]+w(u,v)$。它是沿当前到 u 的路线再走最后这条边的代价。只在候选严格小于 $d[v]$ 时覆盖旧值。同一轮后面的边立刻能用新值。
|轮末|a|b|c|d|e|
|---|---|---|---|---|---|
|0|0|$\infty$|$\infty$|$\infty$|$\infty$|
|1|0|−5|−7|−2|−5|
|2|0|−5|−7|−2|−5|
|3|0|−5|−7|−2|−5|
|4|0|−5|−7|−2|−5|
第一轮中 $a\to c\to d\to e$ 的三条边按传播方向依次出现，故一次扫描就可以得到 $-7+5-3=-5$。最后 $e\to c$ 给出的 $-5-2=-7$ 未改善 c。第二轮 $b\to d$ 给出 $-5+4=-1$，没有现值 −2 小，其他候选至多打平。距离数组到达不动点。
**和 [2024 Q2](#F24-2) 对照。** 图相同。这次规定了边序，因此不能挑另一个合法次序抄其中间行。两道题最终的五个值相同。
EN Initialize $d[a]=0$ and all other entries to infinity. During pass 1, ac and ae give −7 and 3. Arc bd has no finite tail yet. Then cb gives −5, cd gives −2 and de lowers e to −5. Arc ec ties the current value of c. In pass 2, bd proposes −1, which is worse than −2. No other arc improves an entry. In column order $(a,b,c,d,e)$ the rows after passes 1, 2, 3 and 4 are all $(0,-5,-7,-2,-5)$.

## F25-3 | 01 | A | 2 | 10 | 报告一个闭秩区间里的所有整数 | Reporting a closed interval of ranks | Sp01-4 | 4
An unsorted array S stores n distinct integers. Given $1\le k_1\le k_2\le n$, output every item whose rank is between $k_1$ and $k_2$, inclusive. The rank of x is the number of items at most x. Achieve $O(n)$ expected time. You may use a k-selection procedure without describing its implementation.
中 未排序数组 S 存有 n 个互异整数。x 的秩为数组中不大于 x 的元素个数。给定 $1\le k_1\le k_2\le n$，报告秩落在闭区间 $[k_1,k_2]$ 内的所有整数，期望时间 $O(n)$。可以直接调用第 k 小选择算法。
提 候选数值的大小次序与秩同步。题目要求把元素全部找出来，是否要求按秩排列输出？
Hint Turn the two ranks into two values. Does the requested output need to be sorted?
图 在 8、3、11、5、1、9 中取第 2 小与第 4 小，得到数值边界 3 和 8。
图 再扫原数组，只保留从 3 到 8 的值，按遇到的次序输出 8、3、5。
解 分别调用随机选择，令 $x_1=\operatorname{Select}(S,k_1)$、$x_2=\operatorname{Select}(S,k_2)$。它们是两个端点秩对应的数值。选择过程即使打乱数组也不会改变元素集合。
~~~
lo = Select(S, k1)
hi = Select(S, k2)
for x in S:
    if lo <= x and x <= hi:
        emit(x)
~~~
**正确性。** 元素互异，按数值从小到大排列时秩恰为 1 到 n。若 $x_1\le x\le x_2$，则秩位于两个端点之间。反过来，任何符合秩范围的 x 都不会小于第一个端点或大于第二个端点。两次比较同时保留了边界，故 $k_1=k_2$ 时也恰输出一个元素。
**复杂度。** 两次调用分别花期望 $O(n)$，末次扫描及输出至多线性。由期望线性性，总期望为 $O(n)$，不需要两个运行时间独立。对整个数组排序会引入不必要的工作。
**去掉互异条件会怎样？** 若数组为 $[1,1,2]$，两个 1 的秩按原定义都是 2。问秩 1 时应为空。直接以第 1 小的数值 1 筛选却会报出两个 1，因此证明确实用到了互异。
EN Find $x_1=\operatorname{Select}(S,k_1)$ and $x_2=\operatorname{Select}(S,k_2)$. Scan S and emit each x with $x_1\le x\le x_2$. Distinctness makes the rank order strictly increasing with the value order, so the test is necessary and sufficient. By linearity of expectation the two expected linear selections and one linear reporting scan cost $O(n)$ expected time.

## F25-4 | 17 | P | 3 | 12 | 从单个子句推到整体期望保证 | From a single clause to expected approximation | Sp12-2 | 11
Maximize the number of satisfied clauses. Each clause is a nonempty OR of any number of literals on distinct variables within that clause. Different clauses may share variables. Assign each variable an independent fair bit. Prove the expected approximation guarantee $1/2$ in full, including the passage from one clause to the total objective.
中 每个子句是任意正数个文字的析取，同一子句中的文字使用互不相同的变量。目标是最大化同时满足的子句个数。各变量独立地等概率赋 0 或 1。完整证明这一算法具有 $1/2$ 的期望近似保证，包括从单个子句到目标值的论证。
提 一个析取何时为假？再问在不同子句共用变量时，是否还能把各自的期望相加。最后一步要比较的基准是 OPT。
Hint Count assignments that falsify a single clause. Then identify the expectation rule that still applies when clauses share variables. Compare the result with OPT.
图 长度 k 的子句包含 k 个不同变量。局部赋值共 $2^k$ 种，只有一行会让全部文字为假。
图 为各子句的满足事件各记一个 0 或 1。总分就是这些数相加，共用变量也能把期望相加。
图 每个子句贡献至少 1/2，总期望至少 m/2。最优解最多满足 m 个子句，故已达到 OPT/2。
解 设有 m 个子句，第 j 个长度为 $k_j\ge1$。定义 $I_j$ 为其满足指示变量。若该子句为真，$I_j=1$，否则为 0。一个正文字为假要求相应变量取 0，负文字为假则要求取 1。
该子句内变量不同且独立，故这些要求同时成立的概率为 $(1/2)^{k_j}$。于是
$$\mathbb E[I_j]=\Pr(I_j=1)=1-2^{-k_j}\ge\tfrac12.$$
例如 $x\lor\neg y$ 只在 $(x,y)=(0,1)$ 时为假，满足概率为 $3/4$。一个单文字子句只给 $1/2$，所以不能把三文字的 $7/8$ 套过来。
令 X 为同时满足的子句个数。逐次赋值下都成立 $X=\sum_{j=1}^{m} I_j$，从而
$$\mathbb E[X]=\sum_{j=1}^m\mathbb E[I_j]\ge m/2\ge\mathrm{OPT}/2.$$
最后一项利用所有赋值最多满足 m 个子句。子句之间无须独立，例如子句 x 与 $\neg x$ 互斥，两者贡献的期望仍为 $1/2+1/2=1$。独立性只在单个子句内部计算失败概率时使用。
EN Let $I_j$ indicate satisfaction of clause j, with $k_j\ge1$ distinct variables. Exactly one of its $2^{k_j}$ equally likely local assignments falsifies every literal. Hence $\mathbb E I_j=1-2^{-k_j}\ge1/2$. With m clauses the value X is $\sum_j I_j$. Linearity of expectation, which requires no independence between clauses, gives $\mathbb E X\ge m/2\ge\mathrm{OPT}/2$, since $\mathrm{OPT}\le m$.

## F25-5 | 17 | C | 1 | 5 | 顶点覆盖的二倍界能不能再收紧 | Tightness of the endpoint cover algorithm | Sp12-1 | 6
The vertex cover algorithm repeatedly picks any uncovered edge, puts both endpoints into its cover and removes all edges now covered. Show that its approximation ratio of 2 is tight. Exhibit a graph on which the algorithm cannot do better.
中 顶点覆盖算法每次取一条还没有被覆盖的边，把两个端点一起加入解，删去所有已经被覆盖的边。证明二倍近似界是紧的。给出一张无论它怎么选都不能得到更好比值的图。
提 如果图上只有一次选择，能否同时确定算法输出和最优解的大小？
Hint Remove all tie-breaking freedom. Find an instance that one vertex can cover but the algorithm must cover with two.
图 只画一条无向边 uv。没有第二条边可供算法改选。
图 算法收下两个端点。最优解只收一个，又不可能一个都不收，因此比值恰为 2。
解 取 $V=\{u,v\}$、$E=\{\{u,v\}\}$。唯一的边迫使算法第一步把 u、v 都选入，输出大小为 2。集合 $\{u\}$ 已覆盖唯一的边，所以 $\mathrm{OPT}\le1$。空集不能覆盖它，故 $\mathrm{OPT}\ge1$，最优值正好为 1。
最小化问题比较 $\mathrm{ALG}/\mathrm{OPT}=2/1=2$。因此任何严格小于 2 的普适上界都会被这个实例推翻。若需任意大例子，取 r 条互不相交的边，算法选 $2r$ 个点，最优解每条边选一个，共 r 个点。
**与二倍上界相接。** 算法每次都删除刚选端点关联的全部边，所选边形成匹配。任意覆盖必须为每条匹配边至少提供一个不同的顶点，算法每条提供两个，故确实不会超过二倍。
EN Use the graph consisting of a single edge uv. The algorithm must take both endpoints. One endpoint alone covers the edge, and an empty cover is impossible. Thus $\mathrm{ALG}/\mathrm{OPT}=2/1=2$ regardless of tie breaking. This attains the given upper bound.

## F25-6 | 19 | P | 3 | 5 | 从平均收益里扣掉已选的最优集合 | Greedy gain after removing the overlap | Sp13-2 | 5
Let $C^\star$ be an optimal set cover. Just before greedy selects $S_i$ by maximum new coverage, $z_{i-1}$ elements remain uncovered. Write $C=\{S_1,\ldots,S_{i-1}\}\cap C^\star$.
(a) Prove $C\ne C^\star$ (2 marks). (b) Prove that the benefit of $S_i$ is at least $z_{i-1}/|C^\star\setminus C|$ (3 marks).
中 $C^\star$ 是最优集合覆盖。贪心每轮选覆盖新元素最多的集合。在即将选 $S_i$ 时，还有 $z_{i-1}$ 个元素没覆盖，前面已选集合与最优解的交为 $C=\{S_1,\ldots,S_{i-1}\}\cap C^\star$。
(a) 证明 $C\ne C^\star$，2 分。(b) 证明 $S_i$ 的新增覆盖数至少为 $z_{i-1}/|C^\star\setminus C|$，3 分。
提 把仍未覆盖的元素单独圈成 R。它们中有任何一个能出现在 C 所含的集合中吗？剩下的最优集合之间有交叠时，该用等号还是不等号？
Hint Restrict each optimal set to the residual universe. Check which sets have zero gain, and what overlap does to the sum of gains.
图 尚有下一轮，至少一个元素没覆盖。若已包含整个最优解，贪心早该停止。
图 把剩下的最优集合限制到未覆盖部分。它们的并集恰好是 R，大小之和至少是 R 的大小。
图 最大新增量至少是平均新增量。贪心在所有候选里取最大，也不会更小。
解 **(a)** 记 R 为此刻未覆盖元素的集合。既然第 i 次选择真的要发生，$|R|=z_{i-1}>0$。若 $C=C^\star$，此前已经选进一个完整覆盖，R 应为空。矛盾。特别地，下一步的分母为正。
**(b)** 设 $D=C^\star\setminus C$。任何 $x\in R$ 都属于某个最优集合，但不能属于已选的任何集合，所以必被 D 中的集合覆盖。对候选 S，它本轮的收益为 $b(S)=|S\cap R|$。于是
$$z_{i-1}=\left|\bigcup_{S\in D}(S\cap R)\right|\le\sum_{S\in D} b(S)\le |D|\max_{S\in D} b(S).$$
第一个不等式允许某元素被重复数到。D 的成员都尚未选，贪心可与其中任何一个比较，于是 $b(S_i)\ge\max_{S\in D} b(S)\ge z_{i-1}/|D|$。
例如最优解有 5 个集合 $U_1,\ldots,U_5$，其中 $U_1,U_2$ 已被贪心选中。尚余 8 个元素，只有 $U_3,U_4,U_5$ 能在这个最优解中覆盖它们。把每个元素分给一个覆盖它的集合，至少一组有 $\lceil8/3\rceil=3$ 个。因此贪心此轮至少新盖 3 个。若仍用 5 作分母只能保住 2 个，丢掉了已知信息。
EN Let R be the residual universe. Since iteration i occurs, $|R|=z_{i-1}>0$. If $C=C^\star$, the sets already chosen would cover everything, a contradiction. Hence $D=C^\star\setminus C$ is nonempty. Each residual element belongs to a member of D because no previously selected set contains it. Therefore $\sum_{S\in D}|S\cap R|\ge|R|$. Some available member of D gains at least $|R|/|D|$ elements. The greedy choice gains at least as many.

## F25-7 | 17 | M | 2 | 10 | 从最小顶点覆盖归约到最大独立集 | Reducing vertex cover to maximum independent set | Sp12-1 | 2
In an undirected graph an independent set has no two adjacent members. Show that computing a maximum independent set is at least as hard as computing a minimum vertex cover. Give a polynomial-time reduction from the latter problem to the former.
中 无向图中，独立集内任意两点都不相邻。要证明求最大独立集至少和求最小顶点覆盖一样难，给出从最小顶点覆盖到最大独立集的多项式时间归约。
提 假设你只有求最大独立集的黑盒。送进去的图需要换成补图吗？从它返回的点集怎样得到题目要的解？
Hint Assume the black box returns a maximum independent set. Which object must be complemented, the graph or the returned vertex set?
图 同一张图上，若 I 内有边，补集就漏掉该边。若补集漏边，两端必同时在 I 内。
图 将 G 原样交给最大独立集黑盒。拿到 I 后扫一遍顶点，输出没有被 I 选中的所有点。
解 **先证可行解之间的双向关系。** 对任意 $I\subseteq V$，令 $C=V\setminus I$。一条边没有被 C 覆盖，当且仅当它的两端都在 I。于是 I 独立当且仅当 C 是顶点覆盖。
**再证最优性。** 用最大独立集算法求出 $I^\star$，返回 $C=V\setminus I^\star$。若有更小的覆盖 $C'$，它的补集也独立，且 $|V|-|C'|>|V|-|C|=|I^\star|$，与最大性矛盾。故 C 是最小覆盖。用的是集合的补，原图的顶点和边没有改变。
**时间与方向。** 实例映射保留原图，复制至多 $O(|V|+|E|)$。取得独立集后用标记数组求补只需 $O(|V|)$。因此如果最大独立集可多项式时间求解，最小顶点覆盖也可以。判定版把“是否有至多 k 个点的覆盖”改成“是否有至少 $|V|-k$ 个点的独立集”。
**容易混淆的两个词。** maximal 只要求再加一个点就失败，maximum 要全图最大的基数。三点路径只选中央点已是极大独立集，但两端合起来才是最大独立集。
EN For every $I\subseteq V$, $I$ is independent iff $V\setminus I$ covers every edge. Indeed, an uncovered edge would have both endpoints in I. Call a maximum-independent-set solver on the original graph and return the complement of its answer $I^\star$. A strictly smaller vertex cover would have a strictly larger independent complement, contradicting maximal cardinality. Copying the graph and complementing a vertex set take $O(|V|+|E|)$ additional time. In decision form map $(G,k)$ to $(G,|V|-k)$ with the independent-set lower bound.

## F25-8 | 04 | P | 3 | 18 | 从环性质到逆删最小生成树 | The cycle property and reverse deletion | Sp04-4 | 6
Let G be a connected undirected graph with edge weights. (a) Pick any cycle and any maximum-weight edge e on it. Prove that some minimum spanning tree excludes e (5 marks).
(b) Scan all edges by nonincreasing weight, breaking ties arbitrarily. Delete an edge exactly when it currently lies on a cycle. Prove that the remaining graph is an MST (5 marks).
(c) Give and justify an $O(|V|+|E|)$ test for a cycle containing a specified edge (5 marks). (d) Prove that the entire reverse-deletion algorithm runs in $O(|E|^2)$ time (3 marks).
中 连通无向带权图 G 中，(a) 任取一个环，再取其中一条最重边 e。证明存在一棵不含 e 的最小生成树，5 分。
(b) 按边权从大到小逐条扫描，等权任意排序。若当前边此时属于某个环就删除，最后返回余图。证明算法正确，5 分。
(c) 给定一条边，在线性时间 $O(|V|+|E|)$ 内判断它是否在环上，并证明判断正确，5 分。(d) 证明总时间为 $O(|E|^2)$，3 分。
提 交换证明只承诺存在某棵 MST。关键在于，处理一条边时，若当前环里还有更重的边，那条边先前被处理时为什么没有删除？
Hint After proving exchange, justify that an edge being deleted really is heaviest on its current cycle. Think about what an earlier edge would have seen in a graph with more edges.
图 删掉 MST 中的 e 会分成两块。原环绕过 e 的路径至少还有一条边跨过这道割，换上去不会更贵。
图 若本轮的环还带一条更重的边，该边更早被扫描。图只删边，当时这个环也存在，它早就该被删掉。
图 临时屏蔽 e 后，从一端搜索另一端。有替代路就能闭成环，没有则是桥。
解 **(a) 换边。** 选任意 MST T。若 $e\notin T$ 已完成。否则删除 e，使 T 分为两块。原环去掉 e 后仍用一条路径连接 e 的两端，故路径上至少有一条边 f 从一块跨到另一块。f 不在 $T-e$ 中，且 $w(f)\le w(e)$。
把 f 加回得到生成树 $T'=T-e+f$。它不含 e，权重至多与 T 相同。由 T 的最优性必恰好相同。等权时只能推出**某棵** MST 可以避开 e。例如三条权重都为 1 的三角形，每条边都能出现在某棵 MST 里。
**(b) 维持一个不变量。** 每次扫描之前，当前图仍含有原图的一棵 MST，初始显然成立。若保留边，不变量不变。若要删 e，取当前含 e 的环 K。K 里不可能有更重的边 f。否则扫描 f 的时刻更早，当时尚未删去 K 的任何边，f 当时就该被删，矛盾。因此 e 是 K 的一条最重边。
在当前图应用 (a)，存在不含 e 的当前最小生成树。当前图是原图的子图，且仍含原图的某棵 MST，两个最优权值相等。这次删除后不变量仍成立。最终若还有环，取环中最早被检查的边，它当时就应该被删除。故余图无环，又含一棵 MST，只能就是这棵树。
**(c) 判环。** 对 $e=\{u,v\}$ 临时忽略这条边，从 u 作一次 DFS 或 BFS。若还能到 v，取一条简单的替代路径加上 e 就构成环。反过来，含 e 的环删去 e 就提供了这样的路径。邻接表搜索一次花 $O(|V|+|E|)$。处理平行边时用边编号屏蔽指定的那一条。
~~~
for e = (u, v) in descending_weight_order:
    disable(e)
    if not reachable(u, v):
        enable(e)
return all_enabled_edges
~~~
**(d) 合计。** 写 $n=|V|,m=|E|$。初次排序 $O(m\log m)$，随后共 m 次搜索，每次 $O(n+m)$。连通性给出 $n\le m+1$。非平凡图上总时间 $O(m\log m+m(n+m))=O(m^2)$。只有一个顶点且没有边时直接返回。
EN (a) Take an MST T. If it contains e, removing e gives a cut. The rest of the cycle connects the two sides using some edge f across that cut. Then $T-e+f$ is a tree of cost at most that of T, so it is an MST avoiding e. If T omits e, use T itself.
(b) Keep the invariant that the current graph contains an original MST. When e lies on a surviving cycle, no strictly heavier edge of that cycle can remain. It would have seen the same cycle earlier and been removed. Thus (a) preserves a current MST avoiding e. By the invariant its weight equals the original optimum. No cycle survives the entire scan, since its first inspected edge would have been deleted. A forest containing a spanning tree is that tree.
(c) Ignore just e and run DFS between its endpoints. Reachability is equivalent to an alternate path, which together with e is a cycle. Conversely any such cycle supplies an alternate path. A single adjacency-list search takes $O(n+m)$.
(d) There are m tests after one sort. Since $n\le m+1$ for a connected graph, the total is $O(m\log m+m(n+m))=O(m^2)$.

## F25-9 | 08 | A | 3 | 10 | 一人一犬共同前进，绳子最短能有多长 | Discrete Fréchet distance | Sp07-4 | 3
A walker visits $p_1,\ldots,p_n$ and a dog visits $q_1,\ldots,q_m$ in order. Start at $(p_1,q_1)$ and finish at $(p_n,q_m)$. At each step either one or both advance by exactly one position, with no backward moves. Only distances at visited pairs of points count. Give and justify an efficient algorithm for the minimum leash length that permits such a walk. Explain its running time.
中 人沿 $p_1,\ldots,p_n$ 走，狗沿 $q_1,\ldots,q_m$ 走。两者从首点同时出发，在各自末点结束行程。每步允许人前进一格、狗前进一格或两者同时前进一格，不能后退。只算每次停在一对点时的距离。设计并证明一个高效算法，求能完成全程的最短牵引绳长度，分析效率。
提 对一条固定路线，哪一步决定它需要的绳长？对同一个终点，三种来路可以任选哪一种？这两个问题分别用哪个极值？
Hint For one fixed walk, identify the step that determines the required leash. Then distinguish this maximum from the choice among predecessor walks.
图 前缀到达 $(i,j)$，只可能来自上、左、左上。第一行只能由左进入，第一列只能由上进入。
图 选择前缀时取最小。接上当前点对后，绳子必须兼顾沿途最大距离与本格距离，所以再取最大。
图 例子取一维点列 P=(0,2,5)，Q=(0,1,4,5)。沿 (0,0)、(2,1)、(5,4)、(5,5) 走，所需绳长为 1。
解 设 $d_{ij}=\lVert p_i-q_j\rVert$ 为这一对点的实际距离。设 $D_{ij}$ 为从首对走到 $(p_i,q_j)$ 所需的最小绳长。固定一条走法时绳子必须覆盖沿途最远的一次分离，故代价是路径上 $d$ 的最大值。现在要在所有合法走法里最小化它。
**边界。** $D_{11}=d_{11}$。第一列只有人能动，$D_{i1}=\max(D_{i-1,1},d_{i1})$。第一行只有狗能动，$D_{1j}=\max(D_{1,j-1},d_{1j})$。只给首行首列填本地距离会忘掉之前更远的点。
**内部。** 末步恰好三种可能。选最好的前缀，然后强制满足当前距离。
$$D_{ij}=\max\{d_{ij},\min(D_{i-1,j},D_{i,j-1},D_{i-1,j-1})\}.$$
任意一条合法走法的前缀至少需要对应前驱的最优绳长，最后还要覆盖本格，故不会比右式小。取达到最小前驱值的走法再补合法一步，恰能达到右式。这证明了下界和可达性。
**手算。** 用一维点列 $P=(0,2,5)$，$Q=(0,1,4,5)$，距离取绝对差。以下各格写最优绳长。左上角的 0 是首对点的实际距离。
|人所在点 / 狗所在点|0|1|4|5|
|---|---|---|---|---|
|0|0|1|4|5|
|2|2|1|2|3|
|5|5|4|1|1|
例如 $D_{33}$ 的前驱为 2、4、1，实际距离是 1，所以填 $\max(1,\min(2,4,1))=1$。回溯可取 $(0,0)\to(2,1)\to(5,4)\to(5,5)$。人走到 2 时，离最近的狗的位置也差 1，故不可能更短。
~~~
D[1,1] = dist(p[1], q[1])
for i = 2..n: D[i,1] = max(D[i-1,1], dist(p[i], q[1]))
for j = 2..m: D[1,j] = max(D[1,j-1], dist(p[1], q[j]))
for i = 2..n:
    for j = 2..m:
        prev = min(D[i-1,j], D[i,j-1], D[i-1,j-1])
        D[i,j] = max(prev, dist(p[i], q[j]))
return D[n,m]
~~~
每个格子按行序所需的三个前驱都已计算。固定维度下距离和比较均花常数时间，故时间和整表空间均为 $\Theta(nm)$。只求长度可让较短序列作列，保留相邻两行，只用 $O(\min(n,m))$ 空间。要同时交路线，可在完整表中记录最小前驱。
EN Let $D_{ij}$ minimize the maximum distance encountered on a legal walk ending at $(i,j)$, and put $d_{ij}=d(p_i,q_j)$. Set $D_{11}=d_{11}$. Fill the first column and first row with running maxima of their local distances. For $i,j>1$ use
$$D_{ij}=\max\{d_{ij},\min(D_{i-1,j},D_{i,j-1},D_{i-1,j-1})\}.$$
Every valid last step has one of these three predecessors. The prefix costs at least its optimal value and the new pair forces $d_{ij}$. Conversely, extend an optimal walk for a minimizing predecessor by that last step. It attains the displayed bound. Fill in row-major order and return $D_{nm}$. With constant-time distances, each of the nm states takes constant time. The full table takes $\Theta(nm)$ space, reducible to two rows for the value alone.
