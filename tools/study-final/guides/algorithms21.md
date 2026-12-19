# CSCI3160 · 2021T1

## F21-1 | 00B | J | 2 | 0 | 五个判断怎样换回各自的计算模型 | Comparing growth, selection and traversal | Sp10-6 | 1
Select all true statements.
(a) Solving a Rubik’s cube can be formulated as finding a path.
(b) $n\log n=O(n^{1.01})$.
(c) Both extremes among $n$ integers can be found with at most $\lceil3n/2\rceil-2$ comparisons.
(d) A stack of frontier edges implements ordinary breadth-first search in a digraph.
(e) Unless P = NP, dynamic programming cannot solve general SUBSET SUM in polynomial time.
中 选出所有正确说法。依次判断能否把复原魔方写成寻路、$n\log n$ 能否被 $n^{1.01}$ 渐近控制、找最小与最大值能否把比较次数压到 $\lceil3n/2\rceil-2$、栈能否直接充当 BFS 的待访问队列，以及在 P 与 NP 不相等时能否用动态规划在多项式时间内解一般的子集和。
提 先两两比较，让胜者只争最大、败者只争最小。考虑奇数个数时，第一项可以同时初始化两个极值。子集和则要分清目标数值与它的编码长度。
Hint Separate magnitude from input length. Compare the numbers in pairs before searching for the two extremes.
图 以 6 个数为例，先花 3 次把它们分成候选最大的一组和候选最小的一组。
图 每组三项再用 2 次比较，共 7 次。把这里的 3 对换成 m 对，就能得到偶数个输入的一般式。
解 **选择 (a)、(b)、(c)、(e)。**
(a) 每个顶点表示一个合法摆法，转动一步就是连到下一个摆法的边。从给定摆法走到复原状态的路径依次给出动作。
(b) 将左边除以右边，得到 $\log n/n^{0.01}$。任何固定正次幂最终都快于对数，所以比值趋于 0。指数差很小只会推迟这一现象。
(c) 若 $n=2m$，用 m 次比较分出 m 个较大者与 m 个较小者。最大值只可能在第一组，最小值只可能在第二组，两组再各用 $m-1$ 次，共 $3m-2$。若 $n=2m+1$，留下一个数兼作当前最大最小，其余每对先互比，再各与一个极值比，共 $3m$ 次。两式合为 $\lceil3n/2\rceil-2$。相等时任取一项进大组即可。
(d) BFS 必须让同一层先于下一层出队。后进先出的栈可能提前沿一条分支深入，普通 BFS 使用先进先出队列。
(e) 对非负整数，常见 DP 每行记前 i 个数能凑出的和，至目标 B 共 $O(nB)$ 个状态。B 若由 b 位给出，可以达到 $2^b-1$，因而这是伪多项式时间。一般 SUBSET SUM 是 NP 完全问题，若有按输入位数计算的多项式算法，则 P = NP。
EN Choose (a), (b), (c) and (e). Legal cube configurations form a graph with moves as edges. The ratio $\log n/n^{0.01}$ tends to zero. For $2m$ items compare m pairs, then take the maximum of the winners and the minimum of the losers in $2(m-1)$ more comparisons. For $2m+1$ items start with one item as both extrema and use three comparisons per remaining pair. BFS uses FIFO order. The usual subset-sum table is pseudopolynomial in the target. A polynomial-time algorithm for this NP-complete problem would imply P = NP.

## F21-2 | 00B | J | 3 | 0 | 输入位数、输出长度和固定参数怎样改变多项式性 | Polynomial time depends on the encoding | Sp06-1 | 1
Which tasks admit polynomial-time algorithms? Integers have their usual binary encoding.
(a) Output the $n$th Fibonacci number $f_n$. (b) Decide whether $f_n\le k$.
(c) Find a shortest path in a graph with unrestricted integer edge weights.
(d) Split n integers from $[1,n^3]$ into two equal-sum parts.
(e) Find a clique of size at least 1000 in an n-vertex graph, if any.
(f) Find a vertex cover of size at most $\log n$ in an n-vertex graph, if any.
中 哪些任务可以在多项式时间内完成？(a) 写出第 n 个斐波那契数。(b) 只判断它是否至多为 k。(c) 在边权为任意整数的图中求最短路径。(d) 把 n 个介于 1 与 $n^3$ 之间的整数分成等和两组。(e) 找至少 1000 个点的团。(f) 找不超过 $\log n$ 个点的顶点覆盖。后两问允许报告不存在。本解按二进制输入讨论。
提 写出答案可能比判断一个不等式昂贵得多。对顶点覆盖，先取一条未覆盖边。两个端点能给出几个分支？
Hint Compare the output length with the bit length of n. For vertex cover, branch on the two endpoints of one uncovered edge.
图 第 n 项有线性于 n 的位数，而写下 n 只需对数位。若只比较阈值，超过阈值即可停止。
图 预算为 $\lfloor\log_2 n\rfloor$ 时，每带走一个端点就少一层，二叉树的叶子至多 n 个。
解 **按卷面圈选和简单路径口径，选 (b)、(d)、(e)、(f)。** 本题的两处约定直接影响判断。
(a) 对足够大的 n 有 $f_{n+2}\ge2f_n$，而 $f_{n+1}\le2f_n$。因此 $f_n$ 的二进制长度为 $\Theta(n)$。输入 n 只占 $\Theta(\log n)$ 位，即便只输出答案也可能花指数时间。
(b) 取 $f_0=0,f_1=1$。若 $k<0$ 立即答否。否则从小到大算到第 n 项或首次超过 k。由每两步至少翻倍，至多做 $O(\log(k+2))$ 次加法，每次只需 $O(\log(k+2))$ 位。即使 n 极大，也能在多项式位复杂度内给出是或否。
(c) **先写路径约定。** 若要求简单路径，给每条边权重 $-1$，越长的简单路径越便宜。判断能否达到 $-(n-1)$ 就能判断是否存在 Hamilton 路，故一般情形 NP 难。若允许重复顶点，允许报告不可达或代价无下界，则可用 Bellman–Ford 检测影响终点的负环并求有限距离。这一解释下 (c) 的判断会改变。原题没有写无负环保证。
(d) 总和 $S\le n^4$。奇数直接失败，偶数用子集和 DP 检查能否凑出 $S/2$。状态数 $O(nS)=O(n^5)$，此处伪多项式算法成为真正的多项式算法。
(e) 枚举 1000 个点的所有组合，每个组合检查所有点对。更大的团一定含有一个 1000 点子团。上界 $O(n^{1000})$，指数是固定常数。
(f) 选任意未覆盖边 uv。所有可行解都要选 u 或 v，分别删去该端点及其关联边，并把预算减一。没有边即成功，没预算还有边即失败。深度 $k=\lfloor\log_2 n\rfloor$，叶子至多 $2^k\le n$，每个节点只做多项式工作。成功路径给出实际覆盖。
EN Under the simple-path interpretation choose (b), (d), (e), (f). The output in (a) needs $\Theta(n)$ bits, exponential in the length of the index. For (b) stop as soon as a term exceeds k. This takes at most $O(\log(k+2))$ additions for nonnegative k since the sequence at least doubles every two steps after the initial terms. For (c) weights $-1$ encode longest simple path. A walk formulation with detection of relevant negative cycles is different and admits Bellman–Ford. For (d) the sum is at most $n^4$, so subset-sum DP is polynomial. For (e) enumerate all subsets of size 1000. For (f) branch on either endpoint of an uncovered edge. At depth $\lfloor\log_2 n\rfloor$ there are at most n leaves.

## F21-3 | 12 | J | 3 | 0 | 单个顶点的完成时间能否代替整个分量 | DFS post numbers and source components | Sp09-4 | 8
In an arbitrary DFS of a digraph, which claims are always true?
(a) A path from u to v implies $post(u)>post(v)$.
(b) The same inequality holds if u reaches v but v cannot reach u.
(c) The vertex with maximum post number belongs to a source SCC.
(d) The vertex with minimum pre number belongs to a sink SCC.
中 对任意有向图的任意一轮完整 DFS，判断下列断言。(a) 从 u 可达 v 就有 $post(u)>post(v)$。(b) 若还能保证 v 不能回到 u，该不等式必成立。(c) 完成时间最大的顶点属于源强连通分量。(d) 发现时间最小的顶点属于汇强连通分量。
提 让路径上有个点在进入 u 时已经是灰色。比较单个顶点出栈的时间和它所在分量最后一个点出栈的时间。
Hint An intermediate vertex on a path may already be gray when u is discovered. Distinguish a vertex exit time from the maximum exit time in its SCC.
图 从 w 开始，先搜 u 后搜 v。u 唯一的边返回灰色的 w，所以 u 要先退出。
图 虽然存在 $u\to w\to v$ 且 v 不能返回 u，退出顺序却是 u、v、w。分量最大完成时间仍满足正确的大小关系。
解 **按题面中的任意路径，只有 (c) 必然成立。扫描件圈了 (b)、(c)，其中 (b) 有反例。**
取三个顶点以及三条边 $w\to u,u\to w,w\to v$。从 w 开始，先处理 u。若每次进入、退出各把时钟加一，时间线为进入 w、进入 u、退出 u、进入 v、退出 v、退出 w。因此 $post(u)=3<5=post(v)$。u 可经 w 到 v，v 没有出边。这个例子同时否定 (a) 和 (b)。最早发现的是 w，它所在的分量有出边，也否定 (d)。
(b) 的误区在于，把“白路径”中的白色条件省掉了。当进入 u 时，路径中间的 w 已是灰色，DFS 不会从 u 重新展开 w。若把路径改为一条直接边，并保持 v 不可达 u，则 v 不可能是 u 的灰色祖先，完成时间不等式才有保证。
(c) 给每个强连通分量 X 定义 $F(X)=\max_{x\in X}post(x)$。若不同分量间有边 $X\to Y$，先进入 X 时能在返回前访问完 Y。先进入 Y 时则无法从 Y 前往 X，Y 会先结束。两种情况下都得 $F(X)>F(Y)$。含有全局最大完成时间的分量不能再有入边，故为源。例中 $F(\{w,u\})=6>5=F(\{v\})$，与单点反例完全相容。
EN Under the literal path condition only (c) is guaranteed. The scan marks (b) as well. Take $w\to u$, $u\to w$, $w\to v$, with w explored first and u before v. The exit times of u, v, w are 3, 5, 6. Thus u reaches v without a return path, yet exits earlier. This disproves (a) and (b). The first vertex is in a nonsink component, disproving (d). Across any condensation edge $X\to Y$ the maximum post number of X exceeds that of Y, so the component with the global maximum has no incoming edge.

## F21-4 | 17 | J | 1 | 0 | NP 的两个字母和验证器的关系 | What does NP stand for | - | 2
Which expansion of NP is correct? (a) Not practical. (b) Not polynomial time. (c) No-witness polynomial time. (d) Nonstandard polynomial time. (e) Nondeterministic polynomial time.
中 NP 的全称是哪一项？(a) 不实用。(b) 非多项式时间。(c) 无见证多项式时间。(d) 非标准多项式时间。(e) 非确定性多项式时间。
提 给一张图和候选的 k 个顶点。验证它们两两相邻需要枚举其他顶点组合吗？
Hint Think about a short certificate for a clique and a verifier that checks every pair in it.
图 输入是一张图与 k。见证给出 k 个不同顶点，验证器逐对检查是否有边。
图 k 取 4 时只需检查 6 对。这个过程没有说明如何高效地找到这 4 个点。
解 **选 (e)。** 非确定性机器可以理解为先猜一串长度受多项式限制的见证，再用多项式时间核对。一个“是”实例至少有一个见证通过，一个“否”实例没有任何见证能通过。
例如 CLIQUE 的输入是图 G 和整数 k，见证是 k 个顶点的编号。先确认各点有效且互异，再检查 $\binom{k}{2}=k(k-1)/2$ 对是否都有边。这是从 k 个点挑两个不计顺序的数量。$k=4$ 时检查 6 对，邻接矩阵下每对一次查表。
P 中的问题可以忽略见证，直接运行原判定算法，所以 $P\subseteq NP$。据此即可排除“非多项式时间”的说法。是否好用或是否存在实用近似算法也不能决定类名。
EN Choose (e), nondeterministic polynomial time. Equivalently, a yes-instance has some polynomial-size certificate verifiable in polynomial time, while no certificate works for a no-instance. A clique certificate lists k distinct vertices and requires checking $\binom{k}{2}$ edges. Every deterministic polynomial-time decider can ignore the certificate, so P is contained in NP.

## F21-5 | 03 | J | 2 | 0 | 活动安排正着选和倒着选各看哪个端点 | Greedy rules for activity selection | Sp03-1 | 2
Which choices give a correct greedy algorithm for selecting as many mutually compatible intervals as possible? (a) Earliest start. (b) Latest start. (c) Earliest finish. (d) Shortest duration. (e) Largest number of compatible activities.
中 从一组区间中选出最多的互不冲突活动。每轮选择一个活动，删除与它冲突的其他活动。哪些准则一定正确？(a) 最早开始。(b) 最晚开始。(c) 最早结束。(d) 持续时间最短。(e) 与最多其他活动相容。
提 把整条时间轴左右翻转。对 (e)，试让中间活动同时挡住两项最优活动，而两旁的干扰项彼此重叠。
Hint Reverse the time axis. To test compatibility counts, place dense overlapping groups on both sides of an interval that blocks two optimal activities.
图 正着排，第一项越早结束，后面留下的空间越多。倒着排，最后一项越晚开始越好。
图 让中间的 X 只碰 B 与 C，两边再各放一簇干扰活动。X 冲突最少，却使原本能选的四项减到三项。
解 **选择 (b)、(c)。**
(c) 设 g 是结束最早的活动，某最优方案第一项为 a。因为 $f_g\le f_a$，把 a 换成 g 后，后面的每项仍然相容，项数不减。剩下的活动构成相同问题，逐次交换即可。(b) 沿反方向应用同一论证。把每段 $[s,f]$ 映成 $[-f,-s]$，最晚开始就变成最早结束。
(a) 给 $[0,10],[1,2],[3,4]$。最早开始只拿一项，后两项可一起拿。(d) 给 $[0,4],[3,5],[4.5,8]$。最短的是中间一段，两端本能一起入选。
(e) 取四个互不重叠的活动 $A=[0,2], B=[4,6], C=[7,9], D=[11,13]$。加 $X=[5.5,7.5]$。左侧另加 $[1,5],[1.1,4.9],[1.2,4.8]$，右侧另加 $[8,12],[8.1,11.9],[8.2,11.8]$。
左簇的三段相互重叠，并且每段都和 A、B 重叠。右簇对 C、D 同理。X 只挡 B、C，其他活动至少各挡三项，故规则唯一选 X。删去 B、C 后，左右两侧各至多再取一项，共 3 项。原来可以同时取 A、B、C、D 共 4 项，足以推翻该规则。
EN Choose (b) and (c). Replace the first interval of an optimum by an earliest-finishing interval. Every subsequent interval still fits. Repeating this proves the forward rule. Reversal of time proves latest start. The earliest start can enclose two disjoint intervals, and a short central interval can overlap both. For (e) take the four disjoint intervals $[0,2],[4,6],[7,9],[11,13]$, add $X=[5.5,7.5]$, and add $[1+t,5-t]$ and $[8+t,12-t]$ for $t=0,0.1,0.2$. X uniquely minimizes conflicts. Choosing it leaves two mutually disjoint groups, each internally overlapping. At most three intervals are then taken instead of four.

## F21-6 | 17 | J | 2 | 0 | NP 完全性保证的归约方向 | Which way does NP-completeness reduce | - | 2
If a decision problem $\Pi$ is NP-complete, which conclusion follows?
(a) No polynomial algorithm for $\Pi$ exists. (b) $\Pi$ reduces to every problem in NP.
(c) A polynomial algorithm for $\Pi$ would also solve SUBSET SUM in polynomial time.
(d) $\Pi$ is polynomially equivalent to every NP problem. (e) A polynomial algorithm for some NP problem implies one for $\Pi$.
中 若判定问题 $\Pi$ 是 NP 完全的，哪些结论成立？(a) 它一定没有多项式算法。(b) 它能归约到 NP 中每个问题。(c) 若它可多项式求解，子集和也可以。(d) 它与 NP 中每个问题都多项式等价。(e) 只要有某个 NP 问题能多项式求解，它就可以。
提 假设手里已经有一个求解 $\Pi$ 的程序。要借它解决别的问题，应该把什么送进这个程序？
Hint Start from an arbitrary SUBSET SUM instance and ask which solver is available at the end of the reduction.
图 先把待解问题的输入映到 $\Pi$ 的实例。映射要保持答案，求解程序接收的是转换后的实例。
图 读反箭头会产生一个荒谬要求，例如让只有“否”实例的空语言替我们保留一个“是”实例。
解 **选 (c)。** NP 完全包含两条要求。其一是 $\Pi\in NP$，其二是任意 $A\in NP$ 均有 $A\le_p\Pi$。符号的左边是待解问题，右边是可以调用的求解器。多项式时间映射 f 满足 $x\in A\iff f(x)\in\Pi$。
SUBSET SUM 属于 NP。先把输入变成 $\Pi$ 的实例，再解它，两个多项式过程复合后仍是多项式。由此得到 (c)。
(a) 需要额外假设 P 与 NP 不同。(b)、(d) 均错误地要求反向归约对每个 NP 问题都成立。以空语言为例，任何输入都是“否”，不能保持 $\Pi$ 的“是”实例。(e) 的前提对很多简单问题早已成立，不能由此推出一个 NP 完全问题也有多项式算法。
EN Choose (c). NP-completeness gives $A\le_p\Pi$ for every A in NP. Compose the reduction from SUBSET SUM with the assumed polynomial-time solver for $\Pi$. A reverse reduction to every NP problem is impossible, for instance to the empty language under many-one reductions. The definition does not settle P versus NP. Solving one easy member of NP is insufficient.

## F21-7 | 17 | J | 2 | 0 | 从 3SAT 构造顶点覆盖时，哪些数由结构决定 | Counting the 3SAT to vertex cover gadgets | Sp12-1 | 2
Use the 3SAT to VERTEX COVER construction with a variable edge per variable and a triangle per clause. For variable set U and clause collection C, select all true statements about the output $(G,k)$.
(a) $|E|=2|U|+3|C|$. (b) $|E|=|U|+6|C|$. (c) $|V|=|U|+3|C|$. (d) $k=|U|+2|C|$. (e) G always has a cover of size at most $|U|+2|C|$.
中 以每个变量一条边、每个子句一个三角形的方式把 3SAT 归约为顶点覆盖。变量集合为 U，子句集合为 C。判断 (a) 边数是 $2|U|+3|C|$，(b) 边数是 $|U|+6|C|$，(c) 点数是 $|U|+3|C|$，(d) 预算是 $|U|+2|C|$，(e) 构造出的图必有不超过这一预算的顶点覆盖。
提 把每个文字的出现位置和表示变量正反取值的两个顶点分开计数。每个三角形还有几条向外的边？
Hint Count variable vertices, occurrence vertices and the three incidence edges leaving each clause triangle separately.
图 每个变量给 2 点、1 边。每个三文字子句给 3 个新点、3 条内部边，另有 3 条连接边。
图 预算只够在变量边取 1 点，在三角形取 2 点。三角形中唯一没有选的点，必须由相应的变量点照顾。
解 **选择 (b)、(d)。** 记 $u=|U|,c=|C|$。每个变量建一对标为 x 与 $\neg x$ 的相邻顶点。每个子句的三次文字出现各建新点并连成三角形，再将各出现点与同名变量文字点相连。
|来源|新增点|新增边|至少选几项|
|---|---:|---:|---:|
|变量对|$2u$|$u$|$u$|
|子句三角形与外连边|$3c$|$6c$|$2c$|
|合计|$2u+3c$|$u+6c$|$u+2c$|
例如 3 个变量、1 个子句共 9 点、9 边，门槛是 5。只数三角形内部会漏掉 3 条连接边。
**门槛未必能达到。** 若有满足赋值，选真文字的变量点，每个三角形留下一个真文字出现点不选，其余两个选上。唯一未选出现点的外边已由变量点覆盖。反向看，达到下界的覆盖必须每对恰选 1 点、每个三角形恰选 2 点。未选出现点的相邻变量点一定入选，按入选的变量文字赋真即可满足每一子句。因此 (e) 只对可满足实例成立。
EN Choose (b) and (d). With $u=|U|$ and $c=|C|$, there are $2u+3c$ vertices and $u+3c+3c$ edges. Each variable edge needs at least one selected endpoint and each triangle needs at least two. Thus $k=u+2c$. A satisfying assignment attains this bound by leaving one true occurrence unselected per clause. Conversely, a cover at this bound chooses exactly one literal per variable and leaves a supported true occurrence in each clause. Existence is conditional on satisfiability.

## F21-8 | 17 | J | 2 | 0 | 子图包含能要求哪几条边必须出现 | A pattern subgraph may omit edges | - | 2
PARTIAL SUBGRAPH asks whether a graph G contains H as a subgraph, not necessarily induced. Which problems are direct special cases? (a) CLIQUE. (b) INDEPENDENT SET. (c) DOMINATING SET. (d) HAMILTONIAN CYCLE. (e) VERTEX COVER.
中 判断 G 能否包含与 H 同构的普通子图，允许删去额外的边。哪些问题可以直接通过指定 H 得到？(a) 团。(b) 独立集。(c) 支配集。(d) Hamilton 环。(e) 顶点覆盖。
提 模式中没有画一条边，是否等于主图里对应的两个点不能相邻？用一个三角形和两个孤立点测试。
Hint Test a pattern of two isolated vertices against a triangle. Think about whether omitted edges forbid extra adjacencies.
图 模式图选成完全图，就能要求所有点对相邻。选成包含原图全部顶点数的环，就能要求每个点在环上出现一次。
图 空边模式只规定点数。即使原图是完全图，也能删边得到它，因此它检验不了独立性。
解 **选择 (a)、(d)。**
设 $k$ 是目标大小，$n=|V(G)|$。取 $H=K_k$，嵌入 H 必须保留每一条点对之间的边，正好要求 G 中存在 k 点团。取 $H=C_n$，映射是单射且两图点数相同，因而环上经过每一个点，正好得到 Hamilton 环。
(b) 最容易与诱导子图混淆。三角形中任选两点，删掉边就得到两个孤立点，但这两点在三角形里本来相邻。普通子图只保证模式列出的边存在，遗漏的边不作限制。
(c) 要求所选集合对外部每个点都有支配关系，(e) 要求主图中的每条边都被所选点碰到。固定一个要求出现的局部图案并不能表达这些约束。一个更直接的检验是，原图加边不会破坏已有模式，却可能破坏一个大小受限的顶点覆盖。这里问的是直接特例，不能把一般多项式归约也算进去。
EN Choose (a) and (d). The pattern $K_k$ requires all pairwise edges of a clique. The pattern $C_n$ must use all n host vertices and gives a Hamiltonian cycle. Extra host edges can be omitted, so an edgeless pattern does not enforce independence. Domination requires a choice of neighbors for outside vertices, and vertex cover quantifies over all host edges. Neither is the direct fixed-pattern requirement in the question.

## F21-9 | 02 | T | 1 | 0 | 每层工作量相同，还差多少层 | A tight recurrence bound | Sp02-3 | 10
Give an asymptotically tight bound on $T(n)=9T(n/3)+\Theta(n^2)$, with constant cost at the base case.
中 求递推式 $T(n)=9T(n/3)+\Theta(n^2)$ 的渐近紧界。规模到常数时直接求解。
提 子问题个数每层乘 9。单个子问题的额外代价每层除以几？题目要求紧界，留意最后使用的渐近符号。
Hint Compare the factor of nine in the number of subproblems with the change in the square of their size.
图 展开到第 i 层，节点数是 $9^i$，单个问题规模是 $n/3^i$。先算这一层合计做多少事。
图 每个内部层都付同阶的代价。层数来自把 n 连续除以 3，直到达到 1。
解 **填 $\Theta(n^2\log n)$。** 第 i 层所有节点的非递归开销为
$$9^i\cdot\Theta\!\left((n/3^i)^2\right)=\Theta(n^2).$$
数量乘 9、每项代价除以 9，恰好抵消。若 $n=3^h$，第 h 层规模为 1，所以有 $h=\log_3 n$ 个内部层。叶子总数 $9^h=n^2$，每片常数成本。相加得到 $\Theta(n^2\log n)+\Theta(n^2)$，前者占主导。通常的向上或向下取整不改变阶。
用 $n=27$ 看前三层的平方规模和，分别是 $27^2$、$9\cdot9^2$、$81\cdot3^2$，全是 729。只写 $O(n^2\log n)$ 仅给了上界，题目还需要同阶下界。
EN $\Theta(n^2\log n)$. At depth i, $9^i$ nodes each contribute $\Theta((n/3^i)^2)$ nonrecursive work. This is $\Theta(n^2)$ per internal level. There are $\log_3 n$ such levels and $n^2$ constant-cost leaves for powers of three. The sum yields the tight bound.

## F21-10 | 05 | T | 2 | 0 | 不必写出码字，怎样数完整文件的位数 | Counting Huffman bits by merging weights | Sp05-1 | 3
A file has 2900 characters with frequencies B 300, R 100, G 500, Y 1000, P 700 and W 300. Find the total number of bits in the Huffman-encoded data.
中 文件有 2900 个字符。B、R、G、Y、P、W 的频数依次为 300、100、500、1000、700、300。使用二进制 Huffman 编码，字符数据一共需要多少位？
提 合并两棵子树相当于让里面每个字符的码长都加一。这个动作让总长度增加多少？
Hint When two subtrees become children of a new root, the depth of every leaf below them increases by one.
图 每轮取当前最轻的两项，新权重要放回候选集合，再选下一对。
图 统计每轮增加的位数，或统计每个叶子的频率乘深度。两个方向应当得到同一个总数。
解 **填 6900 位。** 将频数暂时除以 100，得到 $1,3,3,5,7,10$。每次把两个最小项相加并放回，合并顺序可以是
|轮次|合并|放回后的有序权重|
|---|---|---|
|1|$1+3=4$|3, 4, 5, 7, 10|
|2|$3+4=7$|5, 7, 7, 10|
|3|$5+7=12$|7, 10, 12|
|4|$7+10=17$|12, 17|
|5|$12+17=29$|29|
若两个子树的总频数为 a 和 b，给它们各加一位前缀，文件就多出 $a+b$ 位。每一位只在对应那次合并时记一次，所以总长度为 $100(4+7+12+17+29)=6900$ 位。100 用来恢复原频数单位。
例如第一轮合并 R 和 B，第三轮取内部的 7 与 G。最终 R、B 深度为 4，W 为 3，G、P、Y 为 2。验算 $4(100+300)+3(300)+2(500+700+1000)=6900$。平均码长才需要再除以 2900，题目只问总位数。
EN The encoded data uses 6900 bits. Measure frequencies in hundreds. The successive merged weights are 4, 7, 12, 17 and 29. A merge increases each descendant code length by one, so its weight equals the incremental cost. The total is $100(4+7+12+17+29)=6900$ bits. No codebook overhead is requested.

## F21-11 | 04 | T | 2 | 0 | 有同权边时如何核对最小生成树的总权重 | Minimum spanning tree with tied edges | Sp04-2 | 4
Find the weight of a minimum spanning tree of the undirected graph in Figure 1. The letters were added for reference. Edge crossings without a vertex are not junctions.
中 求图 1 的最小生成树总权重。为方便手算，重绘时给 13 个顶点加了字母。两条边交叉而没有画点时，不能在那里切换到另一条边。
提 先数顶点，确定何时停止。把同权边放在一组，每考虑一条边都重查两个端点是否已经连通。
Hint Sort the edges into weight classes. Check connectivity after each insertion, even within a tie.
图 权 3 的四条边都能加入。权 4 的三角形 A、C、H 只取两条，另取 DF。
图 权 5、6、7 的边将大部分点接到一起。B 所有邻边都要付 8，最后选一条即可。
解 **填 55。** 按 Kruskal 从轻到重处理。每次连接两个不同分量，已连通的两点再连边只会成环。表中给出一组实际可选的边。
|权重|本轮加入|累计边数|累计权重|
|---:|---|---:|---:|
|3|DE、GM、HI、IL|4|12|
|4|AC、AH、DF|7|24|
|5|IJ、JK|9|34|
|6|LM|10|40|
|7|CD|11|47|
|8|AB|12|55|
权为 4 的 CH 在 AC、AH 都加入后被跳过。到权为 6 时，AJ、CK、JL 的端点已经连通，EF 的两端也可经 D 到达。LM 把下方一块与右端的 GM 接上。权 7 再把包含 D 的分量接过来。B 只有 AB、BC、BD 三条权 8 的边，任选一条。
**为什么 12 条就停？** 13 个孤立点每次成功合并少一个分量。12 次后只有一个分量且从未成环。每条被选边都是当时某个分量跨割的最轻边，可以通过交换保留在一棵最优树中。加权核对 $4\cdot3+3\cdot4+2\cdot5+6+7+8=55$。
EN The MST weight is 55. One Kruskal run takes DE, GM, HI, IL at weight 3, AC, AH, DF at 4, IJ, JK at 5, then LM at 6, CD at 7 and AB at 8. Each accepted edge connects two current components and is safe by the cut property. The 12 edges span all 13 vertices. Their total weight is $12+12+10+6+7+8=55$.

## F21-12 | 09 | T | 2 | 0 | 最长递减子序列一定经过末项吗 | Longest strictly decreasing subsequence | Sp07-4 | 1
Find the length of a longest strictly decreasing subsequence of the following sequence. The chosen positions need not be consecutive.
31, 33, 28, 27, 29, 25, 31, 27, 26, 30, 23, 17, 18, 21, 22, 28, 17, 15, 21.
中 求下面序列的最长严格递减子序列长度。可以跳过元素，但不能颠倒原下标的先后。
31, 33, 28, 27, 29, 25, 31, 27, 26, 30, 23, 17, 18, 21, 22, 28, 17, 15, 21。
提 先强制每个候选方案以某个位置 i 结尾。能接在它前面的 j 需要同时满足哪两个不等式？
Hint Compute the best length ending at each position. The last input position need not be the end of an optimum.
图 位置 15 的值是 22。向左找严格大于 22 的数，最长可接长度为 5，因此这格填 6。
图 位置 18 的 15 可以接到前面值为 17 的长度 7 方案。最后的 21 却接不上 17 或 15，不能直接沿用这一格。
解 **填 8。** 令 $d_i$ 表示一定以第 i 个数 $a_i$ 结尾的最长严格下降子序列长度。倒数第二项只能来自更早且更大的数，因此
$$d_i=1+\max\bigl(\{d_j:j<i,\ a_j>a_i\}\cup\{0\}\bigr).$$
加 1 是把当前数接上，集合中的 0 让没有前驱时也能得到单独一项。任何合法的前驱都能接上当前数，任意长度至少二的候选也必有这样的前驱，所以没有多算或漏算。
|位置|依次算出的结尾长度|
|---|---|
|1–5|1, 1, 2, 3, 2|
|6–10|4, 2, 3, 4, 3|
|11–15|5, 6, 6, 6, 6|
|16–19|4, 7, 8, 7|
**核对扫描件的红笔中间值。** 若记的是结尾长度，第 15 格应为 6，第 19 格应为 7。前者可由第 11 项 23 的长度 5 接出，后者可由第 15 项 22 的长度 6 接出。末项 21 不能接在同为 21 的第 14 项后面。
最终求 $\max_i d_i=8$。下标 $1,3,4,6,11,15,17,18$ 给出 $31,28,27,25,23,22,17,15$。表格给出上界，实际子序列达到这个长度。按上述递推枚举前驱，n 个位置各查至多 n 个候选，耗时 $O(n^2)$，长度表占 $O(n)$ 空间。
EN The answer is 8. Let $d_i$ be the best length ending at i. Set $d_i=1+\max(\{d_j:j<i,\ a_j>a_i\}\cup\{0\})$. The ending lengths are $1,1,2,3,2,4,2,3,4,3,5,6,6,6,6,4,7,8,7$. Their maximum occurs at position 18. The subsequence $31,28,27,25,23,22,17,15$ attains it. The final entry alone would give 7.

## F21-13 | 17 | M | 3 | 0 | 加多少个全连接点才能把 k 变成三分之二 | Padding a clique threshold to two thirds | - | 2
The two-thirds CLIQUE problem asks whether an N-vertex graph has a clique of size at least $2N/3$. Starting with an instance $(G,k)$ of CLIQUE on n vertices, add t new vertices forming a clique. Connect every new vertex to every old vertex. Give a value of t that makes this a correct reduction when $k<2n/3$.
中 新问题要求图中存在至少占总点数三分之二的团。原图 G 有 n 个顶点，目标是判断是否有 k 点团。添加 t 个两两相邻的新顶点，每个新点都连到原图每个点。若 $k<2n/3$，应取怎样的 t 才能保持答案？
提 新团大小和图的总点数都会增加。先要求原来恰好 k 个点的方案加上所有新点后刚好达到新门槛。
Hint Count the new vertices on both sides of the threshold. For the reverse direction, remove at most t new vertices from a qualifying clique.
图 取 $n=9,k=5$。此时 $t=3$，新图 12 点，要求团有 8 点。原来的 5 点配上新来的 3 点刚好够。
图 反向从任意 8 点团删掉新点，最多删去 3 点。余下至少 5 个旧点仍然两两相邻。
解 **可填 $t=2n-3k$。** 设新图为 $G'$。原图的团总能补进全部新点。反之，任何新团删除它包含的新点后都成为原图中的团。因此最大团大小满足 $\omega(G')=\omega(G)+t$。
新图有 $n+t$ 个点。让原来的门槛 k 刚好变成新门槛，得到
$$k+t=\frac{2(n+t)}3\quad\Longrightarrow\quad 3k+3t=2n+2t\quad\Longrightarrow\quad t=2n-3k.$$
给定条件保证 t 为正整数，且添加点数小于等于 $2n$。添加新旧之间的 $nt$ 条边和新点内部的 $\binom t2$ 条边，只需 $O(n^2)$ 工作。
**两个方向。** 原图有 k 点团，就连同 t 个新点达到门槛。新图有达到门槛的团，删去至多 t 个点后还剩至少 k 点，旧点之间的边没有改动。
为什么另两个写法也可以？实际人数门槛要向上取整。扣除 t 个新点后，要满足 $\lceil(2n-t)/3\rceil=k$。因此 $2n-3k$、$2n-3k+1$、$2n-3k+2$ 三个整数都可行。题目只需填一个。
EN Take $t=2n-3k>0$. A clique of size k can be extended by all t universal new vertices to size $k+t=2(n+t)/3$. Conversely, removing at most t new vertices from any qualifying clique leaves at least k old vertices, still pairwise adjacent. The graph grows by $O(n)$ vertices and $O(n^2)$ edges. Rounding the threshold up also permits the next two integer values of t.

## F21-14 | 18 | T | 3 | 0 | 闭走法必须重复几条边 | A shortest closed walk covering every edge | Sp12-4 | 4
In Figure 2, a shortest closed walk starts at v and traverses every edge of the undirected graph at least once. How many edges does it traverse twice? Other vertex names were added to the redrawing. Crossings without a circle are not vertices.
中 在图 2 的无向图中，从 v 出发又回到 v，要求每条边都至少经过一次。若总步数最少，有几条边会走两次？除 v 外的点名是为核对补上的。没有圆点的线段交叉处不能转弯。
提 把第二次走的边看成新添的一份。闭走法在每个点进出配对，添加前后有哪些点的度数奇偶性必须改变？
Hint Treat every extra traversal as a duplicate edge. The resulting connected multigraph must have only even degrees. Are any two odd vertices adjacent?
图 逐点数出奇度顶点 v、B、J、P。它们两两之间都没有直接边，所以一次额外走边最多照顾其中一个。
图 复制 $v-A-B$ 和 $J-M-P$。四个端点各加 1，中间的 A、M 各加 2。所有点都变成偶度。
解 **填 4 条边。** 图中圆点才算顶点。以 v 为起点并回到 v，起点也要满足进出配对。按经过的次数复制边后，所有顶点的度数都必须为偶数。
|原度数|顶点|
|---:|---|
|3|v、B、J|
|4|D、E、F、H、M、N、O|
|5|P|
|6|A、C、G、K、L|
|8|I|
度数和为 $3\cdot3+7\cdot4+5+5\cdot6+8=80$，对应 40 条原边。
**下界。** v、B、J、P 都要额外接到奇数次边。四点间没有直接边，每次额外经过一条边只能给其中至多一个点增加一次度数，因此至少多走 4 步。
**达到下界。** 将 vA、AB、JM、MP 各复制一次。奇点各增加 1，A 与 M 各增加 2，其余点不变。图仍连通且所有点的度都是偶数，故存在从 v 开始的欧拉回路。回到原图，它走了 44 步，恰好四条边各经过两次。
**排除同一边走三次的可能。** 若某条原边被额外复制至少两次，删掉两份复制边仍保留原图、连通性和度数奇偶性，能得到更短的闭走法。因此最优解中四个额外步数对应四条不同的边。
EN Four edges are used twice. The odd vertices are v, B, J and P. No two of them are adjacent, so one extra traversal can supply at most one required odd endpoint. At least four extra traversals are necessary. Duplicate the paths $v-A-B$ and $J-M-P$. All degrees become even and the graph stays connected, hence it admits an Euler tour starting at v. No optimum contains two extra copies of one edge, since deleting both would preserve parity and connectivity.
