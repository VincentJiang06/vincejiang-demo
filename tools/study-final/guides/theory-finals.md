## F25-1 | 06 | 文法变换 | 2 | 10 | 从空产生式到 CNF | Nullable variables and CNF
Convert $S\to AB\mid aB,\ A\to abb\mid\lambda,\ B\to bbA$ to Chomsky normal form.
中 把 $S\to AB\mid aB,\ A\to abb\mid\lambda,\ B\to bbA$ 转成乔姆斯基范式。$S$ 是开始变量，$\lambda$ 表示空串。
提 $A$ 可空。它在两个不同的右部出现过，分别省去以后多了哪些规则？
Hint Delete each nullable occurrence in turn. Does one new rule have a lone variable on the right?
图 省略 A → AB 给出 B，bbA 给出 bb → 复制 B 的两条非单位规则 → 隔离 a、b，再拆三项
解 $B$ 至少写下两个 b，$S$ 的两条路都经过 $B$，所以只有 $A$ 能消成空串。删除空规则并补齐省略形式后，$S\to AB\mid B\mid aB$，$B\to bbA\mid bb$。此时 $A$ 仍可生成 abb。
把新出现的单位规则 $S\to B$ 换成 $B$ 的两个右部。引入 $X\to a,\ Y\to b,\ D\to YY$，用 $D$ 代表连续两个 b，得到
$$
\begin{aligned}S&\to AB\mid XB\mid DA\mid YY\\ A&\to XD\\ B&\to DA\mid YY\\ D&\to YY,\quad X\to a,\quad Y\to b.\end{aligned}
$$
不能写 $S\to D$，尽管它同样能产生 bb，形式上却只接了一个变量。检查最短串 bb 仍可由 $S\Rightarrow YY$ 产生。反向把 $X,Y,D$ 展开，恰好回到清理后的各条规则。
EN Only $A$ is nullable. Add $S\to B$ and $B\to bb$ before removing $A\to\lambda$. Inline the two alternatives of $B$ into $S\to B$. With $X\to a,\ Y\to b,\ D\to YY$, take $S\to AB\mid XB\mid DA\mid YY$, $A\to XD$, $B\to DA\mid YY$. Every production has one terminal or two variables. Expanding the helpers recovers precisely the cleaned alternatives.

## F25-2 | 07 | 机器构造 | 2 | 20 | 模式重叠与余数 | Two NPDAs over a and b
Construct an NPDA over $\{a,b\}$ for each language. (a) The word ends in ab and contains aaa. (b) The number of b's is not a multiple of three. Each part is worth 10 points.
中 在字母表 $\{a,b\}$ 上分别构造两台 NPDA。第一台要求既出现 aaa，又以 ab 结尾。第二台要求 b 的总数不是 3 的倍数。两问各 10 分。
提 试试 aaab。两个条件能共用一个字符吗？第二问中空串应该走到哪个状态？
Hint Track what can still change after the first occurrence of aaa. For (b), compare zero and three b's.
图 aaab → q₀ → q₁ → q₂ → A → F ✓
图 aaabb → F 再读 b → B ✗
图 bbb → r₀ → r₁ → r₂ → r₀ ✗
解 两问都只需要有限记忆。栈中始终只有底符 $Z$，若表中第 $q$ 行、字符 $x$ 列填 $r$，就写 $\delta(q,x,Z)=\{(r,Z)\}$。意思是读掉 $x$，保留栈底并转到 $r$。输入必须耗尽。
**(a)** 还没见过 aaa 时，$q_i$ 记录结尾连续 a 的个数，初态是 $q_0$。第三个 a 把机器送进 $A$。此后“已见 aaa”不会再改变，但后缀还会改变。$A$ 表示以 a 结尾，$F$ 表示以 ab 结尾，$B$ 表示其余以 b 结尾的情形。只有 $F$ 接受。
| 当前状态 | 读 a | 读 b |
|---|---|---|
| $q_0$ | $q_1$ | $q_0$ |
| $q_1$ | $q_2$ | $q_0$ |
| $q_2$ | $A$ | $q_0$ |
| $A$ | $A$ | $F$ |
| $F$ | $A$ | $B$ |
| $B$ | $A$ | $B$ |
aaab 的第三个 a 同时开始后缀 ab。若见到 aaa 后回到“等待全新 ab”的状态，就会漏掉这个最短正例。
**(b)** 初态 $r_0$，在 $r_i$ 读 a 留在原地，读 b 转到 $r_{(i+1)\bmod 3}$。每一步都保持下标等于已读 b 的个数除以 3 的余数，因此终态为 $r_1,r_2$。空串和 aaa 的余数都是 0，都拒绝。
EN Leave $Z$ unchanged throughout. In state order $q_0,q_1,q_2,A,F,B$, use a-targets $(q_1,q_2,A,A,A,A)$ and b-targets $(q_0,q_0,q_0,F,B,B)$. Start in $q_0$ and accept only in $F$. The first three states count the trailing a's until aaa occurs. The last three remember its occurrence and distinguish suffix a, suffix ab and all other endings. For (b) use $r_0$ initially, loop on a and advance cyclically modulo three on b. Accept in $r_1,r_2$. Both are valid NPDAs by final state with exhausted input.

## F25-3 | 08 | 反证 | 3 | 20 | 平方关系和质数长度 | Squares and prime lengths
Use the CFL pumping lemma to prove that neither language is context-free. (a) $\{a^n b^j:n=j^2\}$. (b) $\{a^p:p\text{ is prime}\}$. Each part is worth 10 points. In (b) use the usual definition of a prime.
中 用 CFL 泵引理分别证明 (a) $\{a^n b^j:n=j^2\}$ 和 (b) $\{a^p:p\text{ 为质数}\}$ 都不是上下文无关语言。每问 10 分。原卷 (b) 中有多余的 n，且质数说明漏了“自身”这个例外。这里取通常定义，即大于 1 且只有 1 与自身两个正因子的整数。
提 两段能泵的部分合计至多多长？平方差随长度增长。第二问要让泵后的长度保留原质数作为因子。
Hint Compare the largest possible deletion with the gap between consecutive squares. In (b), choose the pumping exponent after seeing the decomposition.
图 p = 4 → 16 个 a 配 4 个 b → 少一个 b 只许剩 9 个 a → 至少要删 7 个，窗口只够 4 个
图 q = 7，d = 2 → 泵 8 份 → 长度 7 + 7 × 2 → 21 = 7 × 3
解 两问各自反设语言是 CFL，取泵长 $p\ge2$。若给定的泵长是 1，把它放宽到 2 仍成立，因为要求覆盖的串更少而允许的窗口更长。各自选串后，任取满足 $w=uvxyz,\ |vxy|\le p,\ |vy|>0$ 的分解。要破坏的是“对所有 $i\ge0$ 都有 $uv^ixy^iz$ 属于语言”。
**(a)** 取 $w=a^{p^2}b^p$。设 $v,y$ 合计含 $\alpha$ 个 a、$\beta$ 个 b，故 $1\le\alpha+\beta\le p$。取 $i=0$，删除后顺序不变。若 $\beta=0$，a 少了至少一个，b 没少。若 $\beta\ge1$，可容纳的 a 最多为 $(p-1)^2$。可实际至少剩 $p^2-p$ 个 a，比上限多 $p-1>0$。这样连跨界的分解也排除了。
**(b)** 另选质数 $q\ge p$，取 $w=a^q$。任意分解给出 $d=|vy|\ge1$。一次额外复制增加 $d$ 个 a，想增加 $qd$ 个就要在原有一份上再加 $q$ 份，即取 $i=q+1$。新长度 $q+(i-1)d=q(1+d)$ 有两个大于 1 的因子。两问都让每个合法分解遇到反例，矛盾。
EN Assume each language is context-free with pumping length $p\ge2$. For any legal split of $a^{p^2}b^p$, delete both pumped substrings. If no b is lost the a-count drops below $p^2$. Otherwise at most $p-1$ b's remain but at least $p^2-p>(p-1)^2$ a's remain. For the unary language choose a prime $q\ge p$. Any split of $a^q$ has $d=|vy|>0$. Pumping with $i=q+1$ yields length $q(1+d)$, composite. Each argument contradicts the lemma for every admissible split.

## F25-4 | 08 | 构造证明 | 3 | 10 | 四段串中谁和谁配对 | Comparing two sums
Prove that $\{a^n b^j a^k b^\ell:n+j\le k+\ell\}$ is context-free.
中 证明 $L=\{a^n b^j a^k b^\ell:n+j\le k+\ell\}$ 是上下文无关语言。按非负整数指数理解，允许空段。
提 读到 b 时，机器凭什么知道这是第二段还是第四段？想想 NPDA 究竟需要猜对多少次。
Hint Guess the four phases in order. What should a right-half symbol do once the stack reaches the bottom?
图 aab | abb → 压入 XXX → 读 a 弹一个 → 读 bb 露出 Z
图 a | bbb → 压入 X → 第一个 b 完成抵消 → 多出的 b 可继续读
解 设状态 $P,Q,R,T$ 依次只读 a、b、a、b。由 $P$ 出发，相邻状态之间可用不动栈的空边单向前进。这样即使某段长度为零也能越过它。对 $U\in\{Z,X\}$，$P,Q$ 各在本段字母上把 $U$ 换成 $XU$。在 $R,T$，若栈顶是 $X$ 就弹出，若已到 $Z$ 就保留它。最后仅从 $T$ 在 $Z$ 上空移到无出边终态，按读尽输入且到终态接受。
沿任一成功分支，换段时刻给出一种合法分解。进入 $R$ 时有 $n+j$ 个 $X$，后面每个字符至多消一个，最终清空必有 $n+j\le k+\ell$。反过来，任一满足不等式的分解都能照其段长选择空边，读完必到 $Z$。允许余量是非严格不等式成立的关键。若硬要只在最后一次弹栈时结束，会误拒绝右边更长的串。
EN Use consecutive phases $P,Q,R,T$ reading respectively a, b, a, b with stack-preserving epsilon moves to the next phase. Push one $X$ per symbol in the first two phases. In the other phases pop an $X$ if present and otherwise preserve the bottom marker. From $T$ enter a final state by epsilon only at the bottom. Require exhausted input. Every accepting run witnesses an ordered split with at least as many right symbols as left symbols. Conversely, guessing any valid split leaves no debt, so the machine accepts.

## F25-5 | 09 | 机器构造 | 2 | 15 | 六状态以内判定整串 | A six-state budget
Give a transition graph or function for a TM accepting $ab(ba)^*$ over $\{a,b\}$, with at most six states.
中 在字母表 $\{a,b\}$ 上，用至多六个状态的图灵机识别 $ab(ba)^*$。交出转移图或转移函数。
提 刚刚读完 ab 时，右边可能还有什么？终态能不能再退出？
Hint Put the machine in a checking state at a complete block boundary. Distinguish blank from the first symbol of another block.
图 abba → q₀ 读 a → q₁ 读 b → q₂ 读 b → q₃ 读 a → q₂ 读空白 ✓
图 abb → q₂ 读 b → q₃ 读空白 ✗
解 让 $q_0,q_1$ 核对开头，$q_2$ 表示此时停下就合法，$q_3$ 表示新一组还欠一个 a。设 $B$ 为空白，记号 $q,x\to r$ 缩写为 $\delta(q,x)=(r,x,R)$，即原样写回并右移。
$$
q_0,a\to q_1,\quad q_1,b\to q_2,\quad q_2,b\to q_3,\quad q_3,a\to q_2,\quad q_2,B\to F.
$$
只有 $F$ 是接受停机态，未列转移停机拒绝，共五态。若要求显式拒绝态，增加一个拒绝停机态仍不超限。第一次到 $q_2$ 恰读完 ab，以后每圈恰读 ba，所以读到空白时进入 $F$ 的串恰好是所求。每次都右移，有限串不会死循环。
EN Use the transitions $(q_0,a)\to q_1$, $(q_1,b)\to q_2$, $(q_2,b)\to q_3$, $(q_3,a)\to q_2$, $(q_2,B)\to F$, each preserving the symbol and moving right. All other cases reject. Only $F$ accepts. The prefix at $q_2$ is exactly $ab(ba)^k$. Checking the blank there enforces full consumption. This uses five states, or six with an explicit reject state.

## F25-6 | 09 | 算法设计 | 2 | 15 | 一元截断减二 | Truncated subtraction
Design a Turing machine in pseudocode for $f(x)=x-2$ if $x>2$, and $0$ otherwise.
中 写图灵机伪代码计算截断减二。$x>2$ 时输出 $x-2$，$x\le2$ 时输出 0。题面未指定编码，先声明零如何表示、停机时读头在哪里。
提 用一个可辨认的结束符表示空的一元串。删掉一位后，怎样保证结束符和剩余数字之间没有空洞？
Hint Keep a unique end marker. Check what is immediately to its left before each deletion.
图 111T → 11T → 1T → 读头回到 1
图 1T → T → 左边空白，停止删除 → 读头回到 T
解 约定整数 $x\ge0$ 编为 $1^xT$，左右为空白，头在首格，$T$ 单独表示 0。要删至多两个 1。第一次发现尾标左侧已经空白，就知道当前值为 0。
~~~text
右移越过所有 1，到达 T
重复至多两轮
    左移一格
    若为空白，右移回 T，退出循环
    否则把 1 改写为 T，右移，擦掉旧 T，左移回新 T
从 T 先左移一格，再向左越过所有 1 到空白
右移到首格，停机
~~~
归位时若尾标左侧就是空白，右移一步便停在尾标本身。每轮最多把尾标左移一格，不触动更左侧的输入。若成功 $r$ 轮，带上恰为 $1^{x-r}T$，其中 $r=\min(x,2)$。输入 $T,1T,11T$ 最终都留下 $T$，而 $111T$ 留下 $1T$。轮数可由有限状态区分，无需无限计数器。
EN Encode $x$ by $1^xT$ with the head on the first symbol. Scan to $T$. Twice, move left. On blank return right and break. Otherwise replace the 1 by $T$, erase the old marker one step to the right and return to the new marker. From $T$ move left, cross the 1's to the first blank, then step right and halt. Exactly $\min(x,2)$ digits are erased, so the representation is $1^{\max(0,x-2)}T$ even for zero.

## F25-7 | 10 | 反证 | 2 | 10 | 被遗漏的子集 | A subset missing from every list
Prove that the power set $\mathcal P(\mathbb N)$ is uncountable.
中 证明自然数集的幂集不可数。
提 先分清表的一行和一列各代表什么。要排除第 $k$ 行，只需要在哪一个位置制造不同？
Hint Define one subset by reversing the membership of each row's own index. Check that it belongs to the set being listed.
图 第 1 行包含 1 → D 不含 1
图 第 2 行不含 2 → D 含 2
图 任取 k → k 属于 D 当且仅当 k 不属于 Aₖ → D 不等于 Aₖ
解 假设能列全 $A_1,A_2,\ldots$，每一行都是一个自然数子集。取 $\mathbb N$ 从 1 开始，定义 $D=\{i\in\mathbb N:i\notin A_i\}$。这个规则给每个自然数一个明确的去留决定，因此 $D$ 本身就是自然数的子集，也应在表里。
若它出现在第 $k$ 行，就有 $A_k=D$。但按构造 $k\in D\iff k\notin A_k$，代入后变成 $k\in D\iff k\notin D$。矛盾。这里 $k$ 可以是任意行号，允许重复列举也救不了这张表。
EN Suppose $A_1,A_2,\ldots$ lists every subset of the positive integers. Then $D=\{i:i\notin A_i\}$ is itself a subset, hence equals $A_k$ for some $k$. But $k\in D$ iff $k\notin A_k=D$, impossible. No enumeration is surjective.

## F24-1 | 07 | 机器构造 | 3 | 10 | 同一段 b 的两种用途 | Two stack disciplines
Construct NPDAs over $\{a,b,c\}$ for (1) $a^nb^{3n}$ with $n\ge0$ and (2) $a^nb^{n+m}c^m$ with $n\ge0,m\ge1$.
中 在 $\{a,b,c\}$ 上分别构造两台 NPDA，识别 (1) $a^n b^{3n}$，其中 $n\ge0$，以及 (2) $a^n b^{n+m}c^m$，其中 $n\ge0,m\ge1$。
提 试跑 b、bc 和 ab。在哪一刻可以断定第二问中的 $m$ 已经为正？
Hint Separate paying off the a's from counting the surplus b's. How do you force the surplus to be positive?
图 (1) abbb → XXXZ → XXZ → XZ → Z ✓
图 (2) abbbcc → XZ → Z → YZ → YYZ → YZ → Z ✓
解 栈顶写在左，$Z$ 为底，终态接受都要求读完输入。写 $a,U/V$ 表示读 a，把原顶 $U$ 换成 $V$。
**(1)** 在初态 $P$ 对 $U=Z,X$ 用 $a,U/XXXU$ 自环。空移保留顶到 $Q$，仅允许 $b,X/\lambda$ 自环。$Q$ 见底可空移终态。压入时保留旧顶，所以读两个 a 后真有六个 X。切换后无法再读 a，且没有读 c 的边。空串沿两次空移接受。
**(2)** 在 $P$ 每读 a 压一个 X，空移到 $Q$。$Q$ 上读 b 弹 X，第一次遇到 $b,Z/YZ$ 转入 $R$，以后 $R$ 上每读 b 增一个 Y。第一次读 c 弹 Y 并进入 $T$，$T$ 只读 c 弹 Y，露出 Z 才能空移接受。通过 $Q\to R$ 保证至少一个多出的 b。设整串共有 $j$ 个 b。前 $n$ 个正好抵消全部 X，其余每个 b 都留下一个 Y 给 c 抵消。故每条接受路径都满足 $j=n+m$ 且 $m\ge1$，反过来合法串按此分配必能读完。bc 接受，ab 只能还完 X，不能进入 $R$。
EN Keep the stack top on the left and require exhausted input. (1) Push three X's per a, switch by epsilon to a b-only phase, pop one X per b and enter a final state at the bottom. (2) Push an X per a, switch to matching b's and pop an X per b. At the bottom a mandatory extra b pushes Y and starts a surplus phase. Push one Y per further b. Enter a c-only phase by popping the first Y on c and pop the rest one per c. Accept only at the bottom in that phase. The mandatory transition enforces $m\ge1$ and no return edge permits disorder.

## F24-2 | 07 | 文法模拟 | 2 | 10 | 单位规则怎样入栈 | Simulating a unit rule
Build an NPDA for $S\to aABB\mid aAA,\ A\to aBB\mid b,\ B\to bBB\mid A$.
中 构造与 $S\to aABB\mid aAA,\ A\to aBB\mid b,\ B\to bBB\mid A$ 等价的 NPDA。注意 $B\to A$ 没有写出终结符。
提 把栈当作还没完成的句型。若顶是变量，是否一定需要读输入？
Hint A unit production changes the pending work without consuming a letter. Keep the leftmost pending symbol on top.
图 S → aAA → 读 a 后 AA → bA → 读 b 后 A → b → 读 b 后空
解 取初态 $I$、工作态 $P$ 和终态 $F$，初栈为 $Z$。从 $I$ 空移到 $P$，把 $Z$ 换成 $SZ$。在 $P$ 对下表每个右部各给一条空输入自环，栈顶写左。
| 顶 | 可替换为 |
|---|---|
| $S$ | $aABB$ 或 $aAA$ |
| $A$ | $aBB$ 或 $b$ |
| $B$ | $bBB$ 或 $A$ |
在 $P$ 加 $a,a/\lambda$ 与 $b,b/\lambda$ 两条自环。顶为 $Z$ 时可空移到 $F$。栈上的终结符要和下一个输入一致才弹出，变量替换恰好对应最左推导的一步。因此每条读尽输入的成功路径给出推导，反向跟着任一最左推导也能选到这条路径。$B\to A$ 只换顶，若在这里猜读一个 b，会重复消费。
EN On the initial epsilon move replace the sole bottom marker $Z$ by $SZ$, top at left. In the work state add an epsilon replacement $V\mapsto\alpha$ for each of the six productions $V\to\alpha$, including $B\mapsto A$. Pop a terminal only on reading that same terminal. Enter the final state on an exposed $Z$ and require all input consumed. The stack above $Z$ holds the unprocessed suffix of a leftmost derivation. Replacements and matches simulate it in both directions.

## F24-3 | 07 | 确定性 | 2 | 10 | 多出的第一个 b | Strictly more b's
Show that $\{a^nb^m:n<m\}$ is deterministic context-free.
中 证明 $\{a^nb^m:n<m\}$ 是确定型上下文无关语言。注意顺序必须先 a 后 b，且 b 的数目严格更多。
提 恰好读完相同数目的 b 时还不能接受。哪一个输入符号能提供严格不等式的证据？
Hint Make the first b seen at the bottom do the decisive work. Avoid an epsilon choice.
图 aabb → XXZ → XZ → Z，仍拒绝
图 aabbb → Z 上再读 b → F ✓
解 令 $P$ 为初态，$Q$ 为配对态，$F$ 为唯一终态。$P$ 每读 a 压一个 X。$P,Q$ 遇 $b,X$ 均弹栈并去 $Q$。两态遇 $b,Z$ 均保留底符进入 $F$。$F$ 只在 $b,Z$ 自环。未列边拒绝。
读完 $a^n$ 时栈为 $X^nZ$，底符 Z 不计入欠额。开始读 b 后再没有 a 边，确保串形正确。只有第 $n+1$ 个 b 才能见底进入终态，包含 $n=0$ 的情形。所有转移都消耗输入，给定状态、字符、栈顶只有至多一个后继，故这是 DPDA。
EN In the initial state push X for each a. On b with X on top, pop it and enter or stay in a matching state. From either state a b at the bottom enters an accepting b-only loop, preserving the bottom. Leave other moves undefined. The first surplus b exists exactly when $m>n$. No a is possible after a b, and the input moves are unique with no epsilon moves.

## F24-4 | 08 | 反证 | 3 | 20 | 把不等式压到边界 | Two pumping windows
Use the CFL pumping lemma on (1) $\{a^n b^j c^k:n<j,\ n\le k\le j\}$ and (2) $\{a^n b^{2n}a^n\}$. Determine whether each is context-free.
中 用 CFL 泵引理判断两个语言是否为上下文无关语言。(1) $\{a^n b^j c^k:n<j,\ n\le k\le j\}$，其中 $k$ 可取端点。(2) $\{a^n b^{2n}a^n\}$。
提 第一问让 $k=n$，$j$ 只比 n 多一。能否有一扇合法窗口同时改变 a 和 c？第二问要分清两端的 a。
Hint Make one inequality tight and the other off by one. For the second word keep the two runs of a's separate.
图 (1) p，p+1，p → 增加左端会超过右端 → 减少右端会低于左端 → 只减中间会失去严格性
图 (2) p，2p，p → 至少一端没变 → 它锁定 n → 其余长度不能少
解 对每问反设是 CFL，泵长为 $p$。任取 $w=uvxyz$，其中 $|vxy|\le p,\ |vy|>0$，以下按 $v,y$ 合计影响各段的数量讨论。若复制破坏了字母顺序，已经离开语言。
**(1)** 取 $a^pb^{p+1}c^p$，中段超过窗口长度。若泵到 a 就泵两份，c 不变，变成 $n>k$。若泵到 c 就泵零份，a 不变，变成 $k<n$。否则只有 b 被泵，泵零份后 $j\le p=n$。三种情形穷尽所有分解。
**(2)** 取 $a^pb^{2p}a^p$。删去 $v,y$，中间至少还有 p 个 b，因而两端仍可区分。窗口无法同时碰到两端，至少一端仍长 p，若合法就得两端各 p、中间 $2p$。但至少一个字符已删，矛盾。两者均非 CFL。
EN For any legal decomposition of $a^pb^{p+1}c^p$ the window misses at least one outer block. If an a is pumped, doubling violates $n\le k$ or the block order. If a c is pumped, deletion gives $k<n$. Otherwise deletion makes $j\le n$. For $a^pb^{2p}a^p$, deletion preserves at least p middle b's and one complete outer block. That block fixes $n=p$, incompatible with any shortening. Both violate the CFL pumping lemma.

## F24-5 | 08 | 构造证明 | 3 | 10 | 同一串能有几种分段 | Four ordered blocks
Prove that $\{a^nb^ja^kb^\ell:n+j\le k+\ell\}$ is context-free.
中 证明 $L=\{a^nb^ja^kb^\ell:n+j\le k+\ell\}$ 是 CFL。按非负整数指数理解，分段可能不唯一。
提 若读到的全是 a，可否把第二段和第四段都取空？先考虑怎样猜分段，再考虑比较。
Hint Guess the phase boundaries, including empty phases. Maintain the positive part of the unpaid balance.
图 aabbab → 若分 aa / bb / a / b，4 大于 2，失败
图 aabbab → 若分 a / 空 / a / bbab，末段含 a，失败
图 aabb → 若分 a / 空 / a / bb，1 小于 3，成功
解 设计 NPDA，四个状态从左到右只能分别读 a、b、a、b。可随时空移至下一态，不能回头。初态在第一段，栈只有 $Z$。前两段每读一字压 X，后两段每读一字有 X 则弹、无 X 则保留 $Z$。第四态见底可空移到无出边终态，仍须读尽输入。
进入第三态时有 $n+j$ 个 X，之后读 $t$ 个字符就剩 $\max(0,n+j-t)$ 个。能接受就存在一组所猜段长使该值在 $t=k+\ell$ 时为零。给定任意符合条件的分段，沿着它选择状态也必然见底，因此既不多收也不漏收。若右半更长，见底后仍能继续读正是关键。
EN Use four consecutive phases reading $a^*,b^*,a^*,b^*$, with epsilon transitions only forward. Push X per symbol in the first two phases. In the last two, pop if possible and preserve the bottom otherwise. Accept at the bottom in phase four with exhausted input. After $t$ right-hand symbols the debt is $\max(0,n+j-t)$. It vanishes exactly for a valid guessed split. Every valid split has a corresponding run.

## F24-6 | 09 | 机器构造 | 2 | 10 | 星号只管哪一个字符 | Reading the scope of a star
Give a TM transition graph or function for $aaaa^*b^*$ over $\{a,b\}$.
中 在字母表 $\{a,b\}$ 上构造图灵机识别 $aaaa^*b^*$，给出转移图或转移函数。
提 数一数不受星号控制的 a。最短的合法串有多长？
Hint Mark the three mandatory positions before considering either star.
图 aa → q₂ 见空白 ✗
图 aaa → q₃ 见空白 ✓
图 aaaba → 进入 b 段后又见 a ✗
解 前三个 a 必须出现，第四个 a 可重复零次。令一切边都原样写回并右移，以 $B$ 表示空白。初态 $q_0$，$\delta(q_i,a)=(q_{i+1},a,R)$，$i=0,1,2$。在 $q_3$ 读 a 时保持状态，读头仍然右移。$q_3$ 或 $q_4$ 读 b 就到 $q_4$。仅 $q_3,q_4$ 可读空白进入接受停机态 $F$。其他情形停机拒绝。
到 $q_3$ 时至少读了三个 a，$q_4$ 不能再读 a，所以每个成功串恰是至少三个 a 后接任意多个 b。反向这样的串一定能走到合法空白边。
EN Preserve each scanned symbol and move right. From $q_i$ on a go to $q_{i+1}$ for $i=0,1,2$. Loop on a in $q_3$. On b from $q_3$ or $q_4$ go to $q_4$. A blank in either $q_3$ or $q_4$ accepts. Reject every other case. The first three a's are mandatory and no a can follow a b.

## F24-7 | 09 | 算法设计 | 2 | 15 | 归位也属于输出 | Computing with a unary tail marker
Give TM pseudocode for $f(x)=x-2$ when $x>2$ and $f(x)=0$ when $x\le2$.
中 设计图灵机伪代码。输入自然数 x，若 $x>2$ 输出 $x-2$，若 $x\le2$ 输出 0。
提 给零留一个实际符号。删掉最后两位会不会迫使头越过输入左端？
Hint Settle the encoding first. Try zero, one and two before generalising.
图 1111T → 111T → 11T → 首格停机
图 11T → 1T → T → 首格停机
解 采用 $1^xT$，头从左端开始，$T$ 是尾标。每减一把它左移一格。先确认左边有 1 再写，避免从零继续减。
~~~text
向右扫描到 T
做两次
    左移
    若为空白，向右回到 T，跳出
    写 T，右移擦掉原 T，左移
从 T 左移一格，继续越过所有 1 到左侧空白
右移一步，停机
~~~
每轮要么发现 0 停止，要么删去一位且恢复尾标。两轮后剩余 1 的个数是 $x-\min(x,2)$。最后一步把头送回第一位，结果为 0 时它读的正是 T。
EN Use $1^xT$. Find $T$. Repeat at most twice: move left, and on blank move right and break. Otherwise write $T$, move right to erase the former marker and move left to the new one. Move left past all remaining 1's to blank, then move right and halt. Each success removes one digit, so precisely $x-\min(x,2)$ remain.

## F24-8 | 10 | 可数性 | 2 | 15 | 为什么每一对都会轮到 | Enumerating natural pairs
Prove that $\mathbb N\times\mathbb N$ is countable. You may use the fact that the union of two countable sets is countable.
中 证明所有自然数有序对组成的集合可数。可以使用两个可数集之并仍可数。
提 如果按行列下去，第一行没有尽头。什么分组能确保每组有限？
Hint Choose a rank with finite layers, then argue both coverage and uniqueness.
图 和为 0 → (0,0)
图 和为 1 → (0,1) → (1,0)
图 和为 2 → (0,2) → (1,1) → (2,0)
解 从 0 开始编号。固定和 $s=i+j$，按第一坐标从 0 到 s 列出 $(i,s-i)$。这一层恰有 $s+1$ 项，之前各层一共 $1+\cdots+s=s(s+1)/2$ 项。于是从零起的编号是 $s(s+1)/2+i$。例如 $(1,1)$ 的和为 2，前面三项，再越过同层的 $(0,2)$，编号为 4。
任取 $(i,j)$，前面只有有限项，故一定能到达。和不同就在不同层，同层第一坐标不同也不会重复。每层紧接上一层，形成双射。若自然数从 1 开始，两坐标各减 1 再编号即可。
EN Enumerate the finite diagonals $s=i+j$ in increasing order, then increase $i$ within each diagonal. The zero-based index is $s(s+1)/2+i$. Every pair has finitely many predecessors. Distinct diagonals are disjoint and the first coordinate distinguishes positions on one diagonal. The consecutive blocks of lengths $1,2,3,\ldots$ exhaust the natural indices.

## F23-1 | 06 | 文法变换 | 3 | 20 | 会递归就能生成串吗 | Removing a nonproductive cycle
Eliminate unit, useless and $\lambda$ productions, then convert to CNF. $S\to aA\mid aBB,\ A\to aaA\mid\lambda,\ B\to bB\mid bbC,\ C\to B$.
中 给定 $S\to aA\mid aBB,\ A\to aaA\mid\lambda,\ B\to bB\mid bbC,\ C\to B$。清除全部单位、无用和空产生式，再转成 CNF。
提 先问 B 和 C 有没有一条最终只剩终结符的路。$A$ 若被省掉，$S$ 的最短串是什么？
Hint Look for a terminating alternative, not just a reachable variable. Retest the shortest word after removing nullable occurrences.
图 S ⇒ aA ⇒ a → 必须保留 S → a
图 B ⇒ bbC ⇒ bbB → 每一步还留 B 或 C → 这条支路无法结束
解 只有 $A$ 可空。对 $aA$ 和 $aaA$ 分别补出 a 和 aa，再删 $A\to\lambda$。用 B 的非单位右部替换 $C\to B$ 得 $C\to bB\mid bbC$。此时从 B 或 C 开始，每一步后仍至少有一个 B 或 C，永远不能只剩终结符。删除相关规则，包括 $S\to aBB$。
清理后剩 $S\to aA\mid a,\ A\to aaA\mid aa$。让 $X\to a,\ D\to XX$，则一份 CNF 是
$$
S\to XA\mid a,\qquad A\to DA\mid XX,\qquad D\to XX,\qquad X\to a.
$$
$A$ 现在生成正偶数个 a，$S$ 另外加一个 a 或直接生成 a，与原来“一个 a 后跟零组或多组 aa”吻合。保留 $A\to XX$ 而不写 $A\to D$，可免于重新引入单位边。
EN Eliminate nullable $A$ by adding $S\to a$ and $A\to aa$. Replace $C\to B$ with $C\to bB\mid bbC$. Neither B nor C can terminate, so remove them and $S\to aBB$. The cleaned grammar is $S\to aA\mid a$, $A\to aaA\mid aa$. A CNF is $X\to a,\ D\to XX,\ S\to XA\mid a,\ A\to DA\mid XX$. Both grammars generate all positive odd lengths of a's.

## F23-2 | 07 | 机器构造 | 2 | 10 | 一次压入两份欠额 | Twice as many b's
Find an NPDA for $\{a^nb^{2n}:n\ge0\}$.
中 构造 NPDA 识别 $\{a^nb^{2n}:n\ge0\}$。a 在前、b 在后，b 的数目恰为 a 的两倍，允许空串。
提 把栈顶 X 替换成 XX，净增加了几个 X？
Hint Count the symbol removed by a replacement. Try two consecutive pushes.
图 aabbbb → Z → XXZ → XXXXZ → XXXZ → XXZ → XZ → Z
解 初栈为 $Z$，栈顶在左。对 $U\in\{X,Z\}$，初态 $P$ 读 a 时把 $U$ 换成 $XXU$，空移可保留栈顶进入 $Q$。$Q$ 读 b 只能弹 X，见 $Z$ 可空移到终态 $F$。没有其他转移，要求输入读尽。
一开始是 $Z\mapsto XXZ$，以后是 $X\mapsto XXX$，两种都净增二。切换到 $Q$ 后再不能读 a，读少了 b 不能见底，读多了没有边。反之每个合法串在最后一个 a 后切换就恰能清空欠额。$n=0$ 时连走两条空边。
EN In initial state P replace top $U$ by $XXU$ on a for $U=X,Z$, and nondeterministically switch to Q by epsilon without changing the stack. In Q pop one X per b, then move on epsilon at Z to a terminal accepting state. Exhaustion of input forces exactly $2n$ b's, and switching immediately also accepts the empty word.

## F23-3 | 07 | 文法模拟 | 2 | 10 | 把一条产生式压成一步 | Consuming the leading terminal
Build an NPDA equivalent to $S\to aAA,\ A\to aS\mid bS\mid a$.
中 将 $S\to aAA,\ A\to aS\mid bS\mid a$ 转成等价的 NPDA。
提 栈顶是 A，下一字符是 a。现在有几条合法边？
Hint Two productions of A start with a. A nondeterministic machine may retain both choices.
图 栈顶在左 → SZ，待读 aaa → AAZ，待读 aa → AZ，待读 a → Z，读尽 ✓
解 从初态空移令栈为 $SZ$，进入工作态。用“输入，旧顶／新串”写四条自环。
$$
a,S/AA\qquad a,A/S\qquad b,A/S\qquad a,A/\lambda .
$$
顶为 $Z$ 就能空移到无出边终态，必须读尽输入。每一步读掉最左变量产生的首字母，再把尚未展开的变量放回栈顶，所以余栈总是当前最左推导的待办序列。每条成功路径给出一个最左推导。反过来，每个成员串都有最左推导，按这个顺序才能逐步对应栈顶的转移。
为什么同一组 $(a,A)$ 条件下两条边都得保留？读 aaa 时，两次都用 $A\to a$ 弹栈即可。读 aaaaaa 时，一条成功路径先选 $A\to aS$，再展开 S，最后连续弹掉三个 A。每读一字后的栈依次为 $AAZ,SAZ,AAAZ,AAZ,AZ,Z$。若只允许弹栈，读完第三个 a 就已见底，余下三字无处可读。
EN Replace the initial stack $Z$ by $SZ$ with S on top. Use the work-state loops $a,S/AA$, $a,A/S$, $b,A/S$, $a,A/\lambda$, followed by an epsilon transition at Z to a final state. Require exhausted input. A move consumes the leading terminal and replaces the leftmost remaining variable by the remaining right-hand side. Thus accepting runs correspond to leftmost derivations. On aaa both A's are popped. On aaaaaa one accepting run has stacks $AAZ,SAZ,AAAZ,AAZ,AZ,Z$ after successive letters. It uses $A\to aS$ before the three pops. Keeping only one of the two moves on $(a,A)$ would lose one of these words.

## F23-4 | 08 | 闭包证明 | 2 | 10 | 相等和模五各交给谁 | Counting and a modular filter
Prove that $\{a^nb^n:n\ge0,\ 5\nmid n\}$ is context-free.
中 证明 $\{a^nb^n:n\ge0,\ 5\nmid n\}$ 是上下文无关语言。两段等长，段长不能是 5 的倍数。
提 只需要检查哪一段的余数？交集的两个操作数分别属于哪一类？
Hint Intersect an equal-count language with a regular filter. Check whether the filter admits zero.
图 aabb → 两段等长 ✓ → 余数 2 ✓
图 aaaaabbbbb → 两段等长 ✓ → 余数 0 ✗
解 先由 $S\to aSb\mid\lambda$ 生成 $C=\{a^nb^n:n\ge0\}$。每包一层恰加一对，任意 n 都可包 n 层。再用正则语言 $R=(aaaaa)^*(a\mid aa\mid aaa\mid aaaa)b^*$ 过滤。完整的五个一组可以有任意组，末尾必须还剩 1 至 4 个 a，故空串也会被排除。
所求恰为 $C\cap R$。同步运行 PDA 和 DFA，在 PDA 的有限状态中多记一个 DFA 状态，读输入时一起前进，空边上 DFA 不动，最后要求二者都接受。仍然只要一个栈，所以是 CFL。
EN Generate equal counts by $S\to aSb\mid\lambda$. Intersect this CFL with the regular language $(aaaaa)^*(a\mid aa\mid aaa\mid aaaa)b^*$. The regex allows exactly the four nonzero residues. The product of a PDA and a DFA needs only the PDA's stack and keeps the DFA state unchanged on epsilon moves. Thus the intersection is context-free.

## F23-5 | 07 | 确定性 | 3 | 10 | 少弹一次怎样看得出来 | Strictly more a's
Show that $\{a^nb^m:n>m\}$ is deterministic context-free.
中 证明 $\{a^nb^m:n>m\}$ 是确定型上下文无关语言。按读尽输入且处于终态接受，不额外假设结束符。
提 进入终态不能靠猜输入结束。能否给最底下那份未配对的 a 一个专用记号？
Hint Mark the first a differently. Popping that marker tells the machine immediately that the surplus vanished.
图 aab → AZ → XAZ → AZ，仍有余量 ✓
图 aabb → AZ → XAZ → AZ → Z，刚好相等 ✗
解 设 $I$ 为初态，$P,Q$ 为终态，$E$ 为无出边非终态。$I$ 读 a 把底 $Z$ 换为 $AZ$ 并到 $P$。在 $P$ 读 a 对任意顶 $U\in\{A,X\}$，把 U 替换成 $XU$。在 $P,Q$ 读 b 时，若顶为 X 就弹 X 到 $Q$，若为 A 就弹 A 到 $E$。
$P$ 代表只读了正数个 a，$Q$ 代表开始读 b 且仍有多余 a。特别标记的 A 总在所有 X 下方，所以弹 A 时恰好抵消最后一个 a。之后再有输入也不可能合法。没有空移，每组条件至多一条边，且 $Q$ 不接受新的 a。连只含 a 的非空串也正确接受。
EN Start in I with bottom Z. On the first a push a special A and enter accepting P. Further a's in P push ordinary X's. From either P or accepting Q, on b pop X and enter Q, or pop A and enter a nonaccepting dead state. All other moves are absent. The marker identifies the last unmatched a at the instant it is popped. Exactly P and Q represent a positive surplus in the required order. The transitions are deterministic.

## F23-6 | 08 | 反证 | 3 | 20 | 两个不能同时变化的端点 | Outer blocks and strict inequalities
Use the CFL pumping lemma to show that (a) $\{a^nb^{2n}a^n\}$ and (b) $\{0^a1^b2^c:a<b<c\}$ are not context-free.
中 用 CFL 泵引理分别证明 (a) $\{a^nb^{2n}a^n\}$ 和 (b) $\{0^a1^b2^c:a<b<c\}$ 均不是上下文无关语言。
提 把三段长度选得足够近。若首段被复制、末段不动，两者之间还塞得下中间的整数吗？
Hint Leave just one integer strictly between the two endpoint counts. Can that remain true after pumping?
图 (a) p，2p，p → 删一份 → 一端仍长 p → 总长却小于 4p
图 (b) p，p+1，p+2 → 左端加一或右端减一 → 两端之间没有整数
解 分别反设为 CFL，取泵长 $p$。以下均任取 $w=uvxyz$，$|vxy|\le p$ 且 $|vy|\ge1$，故窗口不能跨过整个中段触及两端。
**(a)** 取 $a^pb^{2p}a^p$，泵零份。中段仍非空，至少一端没变，故若合法就仍需 $n=p$、总长 $4p$。删除使总长严格变小，矛盾。
**(b)** 取 $0^p1^{p+1}2^{p+2}$。若 $vy$ 含 0，泵两份，末段不动，新首段至少 $p+1$，末段长减去首段长至多为 1，甚至可能为负数。严格递增的三个整数要求末段长至少比首段长多 2，所以无法满足。若 $vy$ 含 2，泵零份，首段不动，末段至多 $p+1$，同样不行。若只含 1，泵零份使中段至多 p。复制若打乱块序更已失败。任意合法分解都无法满足引理。
EN For any legal split the window cannot touch both outer blocks. Delete the pumped pieces in $a^pb^{2p}a^p$. One outer block still forces $n=p$ and the middle remains nonempty, but the total length is below $4p$. In $0^p1^{p+1}2^{p+2}$ double if a zero is pumped, delete if a two is pumped. In either case the last count minus the first is at most one, whereas three strictly increasing integers need a difference of at least two. If only ones are pumped, delete them to obtain at most p ones. Both contradict the lemma.

## F23-7 | 09 | 机器构造 | 3 | 20 | 先验顺序，再消去两份配对 | Three ordered runs
Draw a TM transition graph accepting $\{0^a1^b2^c:a+c=b\}$.
中 画图灵机转移图，识别 $\{0^a1^b2^c:a+c=b\}$。按 0、1、2 排列，两端总长等于中段长度。允许空段。
提 光做配对能排除 10 吗？把验顺序和配对分成两趟。某个 0 已找到 1 后，下一轮要从哪里开始？
Hint Check order before crossing off symbols. Mark one 1 per 0 first, then one 2 per remaining 1.
图 001112 → X0Y112 → XXYY12 → XXYYYZ → 接受
图 10 → 验序遇逆序 → 拒绝
解 把上面的转移图按出发状态写成边表。$B$ 表示空白，$x/R$ 表示原样写回并向右走，$x:y/R$ 表示把 x 改成 y 再右走。集合标号展开为各字符的平行边。$P_0$ 初态，$F$ 唯一接受停机态，缺边停机拒绝。
~~~text
P₀ ── 0/R ──▶ P₀     P₀ ── 1/R ──▶ P₁     P₀ ── 2/R ──▶ P₂
P₁ ── 1/R ──▶ P₁     P₁ ── 2/R ──▶ P₂     P₂ ── 2/R ──▶ P₂
P₀,P₁,P₂ ── B/L ──▶ R
R ── {0,1,2,X,Y,Z}/L ──▶ R       R ── B/R ──▶ S
S ── {X,Y,Z}/R ──▶ S             S ── B/R ──▶ ((F))
S ── 0:X/R ──▶ A                  S ── 1:Y/R ──▶ C
A ── {0,Y}/R ──▶ A               A ── 1:Y/L ──▶ R
C ── {1,Z}/R ──▶ C               C ── 2:Z/L ──▶ R
~~~
预检只允许块号不减，右端空白把头送回左端。$S$ 找第一个未标字符。若是 0 就标 X，到 $A$ 找最左未用 1。若是 1 说明 0 全部配完，到 $C$ 找第一个可用 2。若只剩 2 或目标不存在，缺边即拒绝。
每轮消掉一个 1 和一个端点，未标的 $b-a-c$ 不变。若最初差值为零，还有 0 时就有足够的 1 可配。0 全部消去后，剩余的 1 和 2 等量，也都能配完。若能接受则全标，倒推差值本来就为零。例如 001112 经过三轮依次变为 X0Y112、XXYY12、XXYYYZ，最后只扫到标记。每轮少两个未标字符，所以终止。空串预检后从 $R$ 回到原格，在 $S$ 见空白接受。
EN Graph labels above preserve the scanned symbol unless a replacement is shown. First validate the order in $P_0,P_1,P_2$, then rewind in R. In S find the leftmost unmarked symbol. A marked 0 requires the next unused 1 via A. Once no 0 remains, a marked 1 requires the next unused 2 via C. Return left after every match. Reject on missing edges, including a leftover 2. Only a fully marked tape accepts. For the unmarked counts, each round preserves $b-a-c$. Acceptance therefore implies the initial difference was zero. Conversely, if it was zero, every remaining 0 has a 1 available. Once the 0's are exhausted the remaining 1's and 2's pair exactly. Each round removes two unmarked symbols and every scan is finite, so the machine halts.

## F22-1 | 02 | 机器构造 | 2 | 10 | 结尾恰为 ba | Remembering a suffix
Give a minimal DFA for words over $\{a,b\}$ ending in ba. Provide a distinguishing word for every pair of states.
中 给出识别 $\{a,b\}$ 上以 ba 结尾的串的最小 DFA，并为每对状态找一个区分后缀。
提 已经读完 ba 后再读 a，还能接受吗？哪些后缀仍有希望延长为 ba？
Hint Keep the longest suffix that is also a prefix of ba. Include the empty distinguishing word.
图 λ → 读 b 到 B → 读 a 到 F ✓ → 再读 a 回 I ✗
解 初态 I、状态 B、唯一终态 F 分别表示当前最长可用后缀是空、b、ba。按输入 a、b 排列转移，$I:(I,B)$，$B:(F,B)$，$F:(I,B)$。连续 b 只用记最后一个。三态由 $\lambda,b,ba$ 可达。F 与另外两态都由 $\lambda$ 区分。B 接 a 到 F，I 接 a 仍拒绝。所以不能再合并。
EN Use reachable states I, B, F for the longest suffix in $\{\lambda,b,ba\}$. Their target pairs on (a,b) are (I,B), (F,B), (I,B). Only F accepts. The empty suffix distinguishes F from I and B. The suffix a distinguishes I and B. All three are necessary.

## F22-2 | 03 | 正则表达式 | 1 | 10 | 两种计数的奇偶性 | Different parities
Give and justify a regular expression over $\{a,b\}$ for words whose numbers of a's and b's have different parity. For example bab qualifies and ab does not.
中 在字母表 $\{a,b\}$ 上写正则表达式，使 a 与 b 的出现次数一奇一偶，并证明它恰好识别这些串。例如 bab 合格，ab 不合格。
提 两个整数奇偶性不同，它们的和有何特征？
Hint The two counts sum to the length, because the alphabet has only two letters.
图 bab → 1 + 2 = 3 ✓
图 ab → 1 + 1 = 2 ✗
解 令 $U=(a+b)$，其中加号表示选择。答案 $U(UU)^*$。两个计数奇偶性不同当且仅当它们的和为奇数。字母表只有 a、b，和就是长度。先取一个字符再任取若干对，得到的长度恰为 $1+2k$，每个位置又任选 a 或 b，所以覆盖全部奇长串。若允许第三个字母，总长就不再等于这两项之和。
EN Let $U=(a+b)$. The expression $U(UU)^*$ generates exactly the odd-length words. Over this alphabet the length is the sum of the two counts, which is odd exactly when the counts have opposite parity.

## F22-3 | 07 | 机器构造 | 2 | 10 | 乱序也能比较总数 | Unequal letter counts
Construct a PDA accepting words over $\{a,b\}$ with unequal numbers of a's and b's. For instance bab is accepted and ab is rejected.
中 给出 PDA，接受 $\{a,b\}$ 上两种字母数量不等的任意排列。例如 bab 应接受，ab 应拒绝。
提 读一次 ab 或 ba 都可以抵消。抵消完以后，栈底上方可能同时有两种标记吗？
Hint Store only one sign of unmatched symbols. Final acceptance must also require exhausted input.
图 bab → Z → BZ → Z → BZ ✓
图 abba → Z → AZ → Z → BZ → Z ✗
解 初态 P、初栈 Z。读 a 时若顶是 B 就弹 B，否则压 A。读 b 时若顶是 A 就弹 A，否则压 B。顶是 A 或 B 时都可空移到没有出边的唯一终态 F，保留顶。若过早空移，剩余输入无法读完，该分支失败。
设已读前缀中 a 比 b 多 $d$ 个。归纳看 $d>0$ 时栈为 $A^dZ$，$d<0$ 时为 $B^{-d}Z$，相等时只有 Z。因为每次增加同号或抵消一份异号，性质始终成立。最后能走终态边恰好等价于 $d\ne0$。
EN In P, reading a pops B if possible and otherwise pushes A. Reading b pops A if present and otherwise pushes B. From either nonbottom top enter a final state by epsilon, with no outgoing moves there. The stack above Z always encodes the signed excess in unary. An accepting run can take its last move only with exhausted input and nonzero excess.

## F22-4 | 08 | 反证 | 3 | 10 | 等量回文的三段限制 | Balanced palindromes
Prove that the binary palindromes with equally many a's and b's do not form a CFL.
中 证明在 a、b 上既是回文又有同样多 a 和 b 的语言不是 CFL。
提 限制到 $a^*b^*a^*$ 后，回文和等量条件各给出哪一条等式？
Hint Intersect with a regular block pattern. Determine the middle length from either outer length.
图 回文 → 两端各 n 个 a → b 必有 2n 个 → 短窗口碰不到两端
解 假设原语言是 CFL。与正则语言 $a^*b^*a^*$ 求交仍应是 CFL。含 b 的回文必须两端 a 一样多，等量又要求中间 b 的数目等于两端之和。没有 b 时只能是空串。因此交集正好是 $\{a^nb^{2n}a^n:n\ge0\}$。
取交集的泵长 p 和串 $a^pb^{2p}a^p$。任意合法分解的窗口至多 p 长，不能触及两端。删去两段可泵部分后，至少一端仍长 p，中间仍有 b。于是若合法，全长应仍为 $4p$，却已删掉至少一个字符。交集非 CFL，与假设矛盾。
EN Intersect with the regular language $a^*b^*a^*$. Palindromicity equates the outer runs and balance doubles the middle one, so the intersection is $\{a^nb^{2n}a^n\}$. For pumping length p, a legal window in $a^pb^{2p}a^p$ misses an outer run. Pumping down leaves that run and some b's but decreases the required total $4p$. This contradicts closure under regular intersection.

## F22-5 | 05 | 文法分析 | 2 | 10 | 一次移进造成的冲突 | An LR(0) conflict
Is $S\to bS\mid b$ LR(0)? Explain using an item DFA.
中 用项目 DFA 判断文法 $S\to bS\mid b$ 是否为 LR(0)，并指出判断依据。这是旧卷扩展题。
提 读完第一个 b 以后，点在末尾的项目和点后还有 b 的项目能共存吗？
Hint Close the item with a dot before S. Check for a completed item and a terminal shift in the same state.
图 I₀ 读 b → I₁ 内有 S → b· → 想归约
图 I₁ 的闭包 → 同时有 S → ·bS → 还能移进 b
解 增广 $S'\to S$。初集 $I_0=\{S'\to\cdot S,S\to\cdot bS,S\to\cdot b\}$。读 S 到接受项集 $I_2=\{S'\to S\cdot\}$。读 b 到 $I_1=\{S\to b\cdot S,S\to b\cdot,S\to\cdot bS,S\to\cdot b\}$。$I_1$ 读 b 自环，读 S 到 $I_3=\{S\to bS\cdot\}$。未列转移为空。
$I_1$ 的完成项要求直接按 $S\to b$ 归约，同时又能移进 b。LR(0) 不能靠向前看消解这个冲突，所以答案为否。
EN Augment by $S'\to S$. The initial closure goes on S to the accepting item and on b to $\{S\to b\cdot S,S\to b\cdot,S\to\cdot bS,S\to\cdot b\}$. This set loops on b and goes on S to $\{S\to bS\cdot\}$. The completed item conflicts with a shift on b. Hence the grammar is not LR(0).

## F22-6 | 04 | 判定算法 | 2 | 10 | 如何检查无限多条偶长串 | Covering all even lengths
Give a decision algorithm for whether a regular expression R over $\{a,b\}$ accepts all even-length words.
中 给定字母表 $\{a,b\}$ 上的正则表达式 R。设计一个总会停机的算法，判定 R 是否覆盖该字母表上的所有偶长串。
提 想找的反例须同时满足哪两个条件？别忘了长度零。
Hint Search for a reachable product state witnessing a missed even word, including the initial state.
图 偶长 DFA × 补集 DFA → 从初态搜索 → 有可达双终态即有反例
解 将 R 变成完整 DFA，补齐死状态后交换终态与非终态，得到恰好接受 $\{a,b\}^*\setminus L(R)$ 的补机。这一步需要原机对每个输入都有唯一且完整的运行。再造两态奇偶机，从偶态出发，每读一个字母就换态。同步乘积从初态出发做 BFS。若到达“偶态且补机接受”，马上回答否，否则遍历结束回答是。
每条路径对应同一个输入在两机的运行，所以可达的目标状态与漏掉的偶长串双向对应。若 R 的 DFA 有 m 态，乘积只有 $2m$ 态，各访问一次就能结束。起点本身也要查，否则会漏掉空串。
EN Complement a complete DFA for R. Take its product with a two-state parity DFA and test reachability, including the start pair, of a state accepting in both. Such a path spells precisely an even-length counterexample. Answer yes iff none exists. The finite product makes the search terminate.

## F22-7 | 12 | 归约 | 3 | 10 | 每个输入都不停机 | Looping everywhere
Using undecidability of HALT, prove that the set of TMs looping on every input is undecidable.
中 已知停机问题不可判定。证明“对每个输入都无限运行”的机器编码集合不可判定。
提 把固定实例嵌进新机器，使所有输入触发同一场模拟。最后要不要把判定结果取反？
Hint Ignore the new input. The direction of the final Boolean answer matters.
图 M(w) 停 → N 在所有输入上停 → 判定器答否
图 M(w) 不停 → N 在所有输入上不停 → 判定器答是
解 假设有总停机判定器 D。给定 $(M,w)$，写出机器 N，忽略自己的输入，模拟 $M(w)$，只要模拟停机就接受。构造 N 的描述只需把 M、w 写进程序，无需先等待模拟结束。
若 M 在 w 停机，N 对所有串停机；若不停，N 对所有串不停。把 $D(\langle N\rangle)$ 的答案反转就判定了 HALT，矛盾。即使原模拟拒绝也属于停机，不能只检测接受。
EN Given $(M,w)$, construct N that ignores its input, simulates M on w and accepts whenever M halts, including rejection. Producing N's description takes finite time. N loops everywhere iff M does not halt on w. Negating the hypothetical decider therefore decides HALT, impossible.

## F22-8 | 12 | 识别算法 | 2 | 10 | 某个输入会停机 | Halting somewhere
Give a recognizer for TMs that halt on at least one input.
中 给出识别算法，判断是否存在一个串使给定机器停机。只要求识别。
提 如果第一个输入恰好死循环，怎样保证第十个输入还有机会运行？
Hint Allocate a finite simulation budget to each of the first s words at stage s.
图 第 1 轮 → w₁ 试 1 步
图 第 2 轮 → w₁、w₂ 各试 2 步
图 第 s 轮 → 前 s 个串各试 s 步
解 按长度及同长度字典序列出所有输入，包含空串。第 s 轮从初态分别模拟前 s 个输入至多 s 步，任何一条停机就接受，包括拒绝停机。若见证是第 i 个串并在 t 步停，到 $s=\max(i,t,1)$ 时必定发现。若根本没有见证，算法一直运行，不会误收。这正是识别与判定的区别。
EN Enumerate all inputs including the empty string. At stage s simulate the first s inputs for at most s steps each, accepting on either kind of halt. A halting computation on input i of length t steps is found by stage $\max(i,t,1)$. With no witness the recognizer may run forever.

## F22-9 | 14 | 归约 | 2 | 10 | 把边当作要覆盖的元素 | From vertex cover to set cover
Reduce vertex cover of size k to deciding whether k distinct indices from $W_1,\ldots,W_n\subseteq U$ cover U. Prove NP-hardness. In vertex cover each edge must touch a chosen vertex. In the target problem, for instance, $W_1=\{a,b,c\}$, $W_2=\{b,e\}$ and $W_3=\{d,e\}$ cover $U=\{a,b,c,d,e\}$ with $k=2$ by choosing indices 1 and 3.
中 顶点覆盖要求选出的 $k$ 个顶点接触每条边。把它归约到另一个问题，证明后者 NP-hard。给定 $W_1,\ldots,W_n\subseteq U$，能否恰好选 $k$ 个不同下标，使所选集合之并等于 $U$？例如 $W_1=\{a,b,c\},W_2=\{b,e\},W_3=\{d,e\}$，选 1 和 3 即可覆盖 $U=\{a,b,c,d,e\}$。
提 顶点覆盖要求每条边至少有一个端点入选。把哪个对象放进全集才保留这句话？
Hint Use edges as elements and keep one index per vertex, even for equal incidence sets.
图 路径 1—2—3 → U = {12,23} → W₂ 同时含 12、23 → 选 2 即覆盖
解 已知输入图 $G=(V,E)$，把每条边作为不同元素，令 $U=E$。为每个顶点 $v_i$ 造集合 $W_i$，含所有以它为端点的边。参数 k 原样保留。这里按恰选 k 个点理解。若从常用的“至多 k”版本出发，先把 k 截到顶点总数。覆盖集可以任意补点到这个大小，且补点不会使已覆盖的边丢失。
若 k 个顶点覆盖所有边，则每条边属于至少一个被选集合。若 k 个不同下标的集合覆盖 U，则任一边属于某个 $W_i$，所以有被选端点。即使两个集合内容相同也不能合并，因为题目数的是下标。每条普通边只需登记两次，构造是多项式时间。由已知 NP-hard 的顶点覆盖问题归约至此即得结论。
EN Set $U=E$ and let $W_i$ be the edges incident to vertex $v_i$. Keep k and the separate indices. An edge belongs to the union of the selected sets iff a chosen vertex touches it, proving both directions for exactly k choices. Each edge is recorded at most twice. This polynomial reduction from vertex cover proves NP-hardness.

## F22-10 | 14 | 构造证明 | 3 | 10 | 只会回答是非，如何找出下标 | Recovering a set cover
Suppose A decides in polynomial time whether exactly k distinct indexed subsets cover U. On a yes-instance, output such indices $1\le i_1<\cdots<i_k\le n$ in polynomial time and justify your algorithm.
中 给出 $W_1,\ldots,W_n\subseteq U$ 和 $k$，保证存在恰好 $k$ 个集合覆盖 $U$。已知一个多项式时间判定器 A，请找出一组不同下标 $i_1<\cdots<i_k$，证明正确性与复杂度。
提 暂时删去一个候选。如果仍然有解，就永远不用把它放回去。最后会不会剩下多于 k 个？
Hint Delete an index permanently only if a size-k solution survives. Argue that each remaining index is indispensable.
图 {12}，{12,23}，{23}，k=1 → 删第 1 个仍可 → 第 2 个不能删 → 删第 3 个
解 保留初始下标集合 I。按原编号依次尝试删除 i，若剩下不足 k 个就保留，否则调用 A 检查删后是否还有恰好 k 个覆盖，有则永久删除。初始有解，每次接受删除后也仍有解。
曾被判为不能删的下标，在更小的候选集合里也不能删，因为后面只会失去选择。结束后若还多于 k 个，任选一个存在的 k 元解，必有未用下标，与其不可删矛盾。因此剩下的恰是一个解。按原编号升序输出即可。至多 n 次判定和多项式规模的数据复制即可。$k=0$ 且有解时所有下标都会被删去。
EN Process each original index once. Drop it if at least k indices remain and A still reports a size-k cover. A solution survives every deletion. Once an index is indispensable it remains so under further deletions. If more than k survived, some surviving solution would omit one of them, a contradiction. Return the remaining indices in increasing order after at most n polynomial-time calls.

## F21-1 | 02 | 机器构造 | 2 | 10 | 奇数位必须是 b | Checking pairs
Build a minimal DFA over $\{a,b\}$ for even-length words in which each odd position is b, counting from one. For each pair give a distinguishing string. For example, ba qualifies.
中 在字母表 $\{a,b\}$ 上要求长度为偶数，第一、三、五等位置必须是 b。例如 ba 符合要求。求最小 DFA 并逐对给出区分串。
提 已读偶数个字符时，下一个字符处于哪一种位置？错误发生后还能靠补足两个字符恢复吗？
Hint Separate an invalid prefix from a valid prefix of odd length.
图 初态 E → 读 b 进 O → 任一字符回 E ✓
图 初态 E → 读 a 进 D → 任意后缀都不能修复 ✗
解 用 E、O 记合法前缀的偶长和奇长，用 D 记已经违反奇数位限制。E 初始且唯一接受。按 a、b 两列写，$E:(D,O)$，$O:(E,E)$，$D:(D,D)$。E 中下一位为奇数，必须读 b。O 中下一位偶数，可任读一个。
三态由 $\lambda,b,a$ 到达。E 与 O、E 与 D 都由空串区分，O 与 D 接 a 后分别到 E 和 D。因此无两态等价，已经最小。空串满足两个要求。
EN Start and accept only in E. On (a,b) use E to (D,O), O to (E,E) and D to (D,D). E and O denote valid even and odd prefixes, D a permanent violation. They are reached by the empty word, b and a. The empty suffix separates E from either other state, and a separates O from D. Thus the DFA is minimal.

## F21-2 | 03 | 机器构造 | 1 | 10 | 哪一个字符还没配完 | Parsing blocks ab and b
Give a minimal DFA for $(ab+b)^*$. No minimality proof is required.
中 为正则式 $(ab+b)^*$ 构造最小 DFA。加号表示并，原题不要求证明最小性。
提 每读一个 a，紧接着必须发生什么？单独的 b 会不会制造欠额？
Hint Distinguish a complete sequence of blocks from one pending a.
图 abb → a 等 b → ab 完成 → b 又完成一块 ✓
图 aa → 两个 a 连续出现 → 死状态 ✗
解 设完整块边界为初态兼终态 S，刚读 a 的状态为 A，非法为 D。转移按 a、b 顺序为 $S:(A,S)$，$A:(D,S)$，$D:(D,D)$。每次回 S 恰好完成一个 b 或 ab，停在 A 则还缺 b。空串区分 S 与其余两态，b 区分 A 和 D。
EN Use only S as start and final state. Target pairs on a,b are S to (A,S), A to (D,S), D to (D,D). Returns to S finish either b or ab. A requires a b, whereas D cannot be repaired.

## F21-3 | 07 | 机器构造 | 3 | 10 | 先还左边，再给右边留余量 | A middle block with surplus
Construct a PDA for $\{a^i b^j c^k:j\ge i+k\}$.
中 构造 PDA，识别 $\{a^i b^j c^k:j\ge i+k\}$。中间的 b 要足以配完左边的 a 和右边的 c，允许富余。
提 必须先清完哪一种欠额？输入结束时剩 X 和剩 Y 的含义一样吗？
Hint Match a's first. A surplus b is useful later, but need not be consumed by a c.
图 aabbbbc → XXZ → 两个 b 后 Z → 两个多余 b 后 YYZ → c 后 YZ ✓
解 初栈 Z，初态 P 每读 a 压 X。由 P 空移到 B，B 每读 b 遇 X 就弹，遇 Z 或 Y 就压 Y。只在顶为 Y 或 Z 时允许空移进终态 C，C 只能读 c 弹一个 Y。按输入读尽且在 C 接受。
前一段留下 i 个 X，若 $j<i$ 就进不了 C。否则进 C 时恰有 $j-i$ 个 Y，可读尽 k 个 c 当且仅当 $k\le j-i$。到终点仍有 Y 也合法，这正是允许富余的含义。空串由两次空移接受。反过来任一满足不等式的串都能在真实边界换态通过。
EN In P push X per a. Switch by epsilon to B. On b pop X if present, otherwise push Y. Switch by epsilon to accepting C only with top Y or Z. In C pop Y on c. Require input exhaustion. The switch requires $j\ge i$ and leaves $j-i$ Y's. Reading all c's is possible exactly when $j-i\ge k$, with surplus permitted.

## F21-4 | 08 | 反证 | 3 | 10 | 前缀和后缀都受限 | Prefix and suffix balances
Prove that the words over $\{a,b\}$ in which every prefix and every suffix has at most as many a's as b's do not form a context-free language. If $w=uv$, then $u$ is a prefix and $v$ a suffix, including the cases where either is empty.
中 把 $\{a,b\}$ 上的串 $w$ 任意分为 $uv$，$u$ 是前缀，$v$ 是后缀，允许其中一个为空。证明每个前缀和每个后缀里 a 都不比 b 多的串组成的语言不是 CFL。
提 把 a 集中到中段。要同时保护两个方向，左右两边各自至少要多长？
Hint Restrict to three runs. If the middle grows, can both outer runs grow with it?
图 bᵖ aᵖ bᵖ → 最紧前缀 bᵖaᵖ → 最紧后缀 aᵖbᵖ
图 窗口会漏掉一端 → 中段增长则漏掉的那端不够 → 只动外端则删去它
解 若语言为 CFL，与 $b^*a^*b^*$ 的交集也应为 CFL。对于 $b^ia^jb^k$，前缀最危险的时刻是刚读完所有 a，故须 $i\ge j$。从右边同理得 $k\ge j$。两条件也足够，因为再加入 b 只会放宽限制。
选泵长 p，取 $b^pa^pb^p$。任意合法窗口至多 p 长，无法同时碰两端。若 $v,y$ 中有 a，泵两份。若串形仍对，中央 a 超过 p，而至少一端只有 p，矛盾。若不含 a，则至少泵了一端的 b，泵零份使那端少于 p。交集违背泵引理，故原语言非 CFL。
EN Intersect with $b^*a^*b^*$. The resulting words $b^ia^jb^k$ satisfy exactly $i,k\ge j$, by the prefix ending at the last a and the suffix starting at the first a. In $b^pa^pb^p$ a legal window misses one end. If it pumps a's, double to break the block structure or exceed that end. Otherwise delete to shorten an outer run below p. This contradicts the pumping lemma for the intersection.

## F21-5 | 05 | 文法分析 | 2 | 10 | 终结分支换成 a 后 | An LR(0) item automaton
Is $S\to bS\mid a$ LR(0)? Explain with a DFA.
中 用项目 DFA 判断文法 $S\to bS\mid a$ 是否为 LR(0)，并给出依据。这是旧卷扩展题。
提 对比两条规则的首字母。读 b 后是否已有一条规则完成？
Hint Compute closure after b, then check all completed items for conflicts.
图 I₀ 读 b → I₁ 读 b 自环 → 读 a 到 I₂ 归约
图 I₀ 读 S → I₃ 接受
图 I₁ 读 S → I₄ 归约
解 $I_0=\{S'\to\cdot S,S\to\cdot bS,S\to\cdot a\}$。$I_1=\{S\to b\cdot S,S\to\cdot bS,S\to\cdot a\}$。从任一集合读 b 都到 $I_1$，读 a 都到 $I_2=\{S\to a\cdot\}$。从 $I_0,I_1$ 读 S 分别到 $I_3=\{S'\to S\cdot\}$ 和 $I_4=\{S\to bS\cdot\}$。后三态均无出边。
前两态无完成项，后三态各只有一个完成项，既无移进与归约竞争，也没有两条同时归约，故是 LR(0)。
EN Let $I_0$ be the augmented initial closure and $I_1$ the closure of $S\to b\cdot S$. Both shift b to $I_1$ and a to the singleton $S\to a\cdot$. On S they go respectively to the singleton accept item and $S\to bS\cdot$. Completed items occur only in singleton states without shifts. There are no conflicts, so it is LR(0).

## F21-6 | 04 | 判定算法 | 2 | 10 | 找一条遗漏的串 | A witness outside a regex
Decide whether some word accepted by an NFA N is not generated by a regex R over the same alphabet.
中 给定同一字母表上的 NFA N 和正则表达式 R。判定是否存在一个串被 N 接受，却不属于 R 表示的语言。
提 需要取补的是哪一侧？非确定自动机直接交换终态为什么不行？
Hint Complete and determinize the machine you plan to complement. Search for a reachable accepting pair.
图 N 接受 → 保留
图 R 拒绝 → 完整 DFA 交换终态 → 两个条件在乘积里同时满足
解 将 N 和由 R 构造的自动机各自确定化、补齐转移。乘积状态 $(u,v)$ 记录读完同一前缀后的两态。目标是 $u$ 接受且 $v$ 不接受。由初态对开始搜索，包含空串起点。可达就回答是，遍历完没有就答否。
到达目标的路径标签恰是一个见证。反向每个见证也沿路径到目标。乘积有限，所以算法总停机。NFA 有一条失败路径不代表全部失败，直接交换其终态不能实现补集。
EN Convert N and R to complete DFAs. In the product search from the initial pair for a state where the first component accepts and the second rejects. A path to such a pair spells exactly a witness in $L(N)\setminus L(R)$. The finite search always halts.

## F21-7 | 12 | 归约 | 3 | 10 | 有时停，有时不停 | Mixed halting behavior
Prove undecidability of the set of TMs which halt on at least one input and loop on at least one other input. You may use HALT.
中 证明“至少对一个输入停机，也至少对另一个输入不停机”的机器编码集合不可判定。可使用停机问题不可判定这一结论。
提 固定一个输入，让它一定死循环。其余输入的行为由哪个已有实例控制？
Hint Reserve the empty string for a forced loop. Use all nonempty strings to simulate one fixed computation.
图 输入 λ → 永远循环
图 输入非空 → 模拟 M(w) → 若停则同时存在停和不停两类输入
解 给 HALT 实例 $(M,w)$，构造二元输入机 N。N 在空串上无限循环，在其他任意串上模拟 $M(w)$，模拟一停便停。若 M 停，空串和 0 就是两类见证。若 M 不停，N 对任何串都不停，缺少停机见证。故 N 具有混合行为当且仅当 $(M,w)$ 属于 HALT。若能判定前者，就能判定后者，矛盾。
EN Effectively construct N to loop on the empty word and otherwise simulate M on w, halting on either kind of halt. If M halts, the empty word and 0 witness the two required behaviors. Otherwise N never halts. A decider for mixed behavior would decide HALT.

## F21-8 | 12 | 识别算法 | 2 | 10 | 拒绝和没接受不同 | Explicit rejection as a witness
Recognize pairs of TMs over the same alphabet for which some word is accepted by $M_1$ and rejected by $M_2$.
中 给定同一字母表上的图灵机 $M_1$ 与 $M_2$，识别满足如下条件的机器对。存在同一个串使 $M_1$ 接受、$M_2$ 明确拒绝。
提 第二台运行一万步还没停，能作为拒绝证据吗？若不能，怎样继续考察别的串？
Hint Demand two finite witnesses on the same word. Dovetail the two simulations over all words.
图 w₁ → 第一台接受，第二台未停 → 还不能确认
图 w₂ → 第一台接受，第二台拒绝 → 找到同串见证 ✓
解 枚举所有串 $w_1,w_2,\ldots$。第 t 轮对前 t 个串分别从头模拟两台机至多 t 步。若某个相同下标下看到第一台接受且第二台拒绝，立即接受该机器对。没有找到就进入下一轮。
若见证下标为 j，两个停机步数为 r、s，至迟 $\max(j,r,s)$ 轮能发现。若第二台总循环，永远不把超时算成拒绝。见证不存在时允许一直运行，因为题目只要求识别。
EN At stage t run both machines for at most t steps on each of the first t words. Accept if for one word the first has accepted and the second has explicitly rejected. A true witness has finite index and two finite halting times and will be found. A timeout is never treated as rejection.

## F21-9 | 14 | 归约 | 3 | 10 | 固定消耗一次失败 | Exactly one false clause
Reduce 3SAT to deciding whether a 3CNF formula has an assignment falsifying exactly one clause. Clauses have at most three literals. For example, $(F,F,T,T)$ falsifies $x_1\lor x_2\lor\neg x_3$ and satisfies $x_2\lor x_3\lor x_4$. Try a three-variable formula with exactly one false clause per assignment.
中 从 3SAT 归约，证明“存在赋值使一份 3CNF 恰有一个子句不满足”是 NP-hard。每个子句至多三个文字。例如取 $(x_1,x_2,x_3,x_4)=(F,F,T,T)$，$x_1\lor x_2\lor\neg x_3$ 为假，$x_2\lor x_3\lor x_4$ 为真。原卷提示先用三个变量构造一份每种赋值都恰错一个子句的公式。
提 同三个变量的正负号一共有几种组合？固定赋值后，一条三文字析取在哪种符号下为假？
Hint Include every choice of signs on three fresh variables. Count the false clauses, not the true ones.
图 新变量 x,y,z → 枚举 8 种符号 → 任一赋值仅有 1 条全假 → 原公式必须全真
解 对输入 $\phi$ 另取三个新变量 x、y、z。每个变量任选正文字或负文字，把三个所选文字取或。将 $2^3=8$ 种选择产生的八条子句取合取得 G。任意赋值下每个变量只有一种符号给假，故恰有一条子句三个文字全假，其余七条都真。
输出 $\phi\land G$。若原式可满足，延长到任意新变量赋值就只错一条。反之若新式只错一条，G 已用掉唯一一次错误，所以原式全部满足。输出只增加常数个子句，构造为多项式时间。
EN Conjoin the input with all eight three-literal clauses obtained by choosing signs independently on three fresh variables. For each assignment exactly one sign vector makes all three literals false. Thus exactly one clause in the gadget fails regardless of the extension. The combined formula has exactly one false clause iff the input is satisfiable. The reduction adds constant size.

## F21-10 | 14 | 构造证明 | 3 | 10 | 固定变量却不多花一次失败 | From decision to an assignment
A polynomial-time algorithm A decides whether a 3CNF formula admits an assignment with exactly one false clause. Given a yes-instance, find such an assignment in polynomial time. Clauses may have at most three literals.
中 一个多项式时间判定器 A 能判断 3CNF 是否有赋值恰好使一个子句为假，每个子句至多三个文字。保证有解，设计一个多项式时间算法调用 A 找出这样的赋值。
提 单加一个单位子句可能被故意违反。怎样让违反一个指定值至少损失两条不同的子句？
Hint Force one literal using two independent auxiliary pairs. Make a wrong setting cost at least two false clauses.
图 要求 ℓ 为真 → 加 (ℓ∨u)、(ℓ∨¬u) → 若违背，至少错一条 → 再用 v 加一对
解 对要固定为真的文字 $\ell$，引入全新 $u,v$ 并附加四条子句 $(\ell\lor u),(\ell\lor\neg u),(\ell\lor v),(\ell\lor\neg v)$。若 $\ell$ 真则全满足，若假则两对各恰错一条，超过预算。因此只错一条的解一定遵守所有固定条件，错误只能来自原式。
对原式变量逐个尝试将 $x_i$ 固定为真，调用 A 检查当前式加新条件后是否有解。有则保留这一组约束，否则固定 $\neg x_i$ 为真。之前有解且只有两种取值，所以后一种必可行。最终读出全部原变量，不必搜索辅助变量。n 次调用、增加 $4n$ 条短子句，仍为多项式时间。
EN Force a literal $\ell$ with four clauses $(\ell\lor u),(\ell\lor\neg u),(\ell\lor v),(\ell\lor\neg v)$ on fresh u,v. They are all true when $\ell$ holds and exactly two are false otherwise. For each original variable query A after forcing true along with prior constraints. Keep true if feasible and force false otherwise. Feasibility is preserved and the single violation must occur in the original formula. This needs n calls on instances growing by four clauses per variable.
