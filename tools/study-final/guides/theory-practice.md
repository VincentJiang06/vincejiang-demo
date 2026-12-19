## Sp00-1 | 00 | 模型选择 | 1 | 0 | 固定的十八与任意的 n | A fixed threshold and a variable one | | 3
Over $\{a,b\}$, compare remembering whether at least 18 a's have appeared with deciding whether the two letter counts are equal. Give a finite-state construction for the first task and a lower-bound argument for the second.
中 在字母表 $\{a,b\}$ 上，分别判断“至少出现 18 个 a”和“a、b 数量相等”。前者设计有限状态机，后者证明任意固定数量的状态都不够。
提 第 19 个 a 会不会改变第一问的答案？第二问给不同前缀接同一串。
Hint Saturate one counter. For the other task, try a suffix that balances exactly one prefix.
图 17 个 a → 再读 a → 达到 18 → 之后保持
图 两个不同长度的纯 a 前缀 → 接相同的 b 串 → 只平衡一个
解 取状态 0 到 18。读 b 保持，读 a 由 j 进入 $\min(j+1,18)$。初态 0，唯一终态 18。归纳看每一步状态都是迄今 a 的数量与 18 的较小值，所以 19 个状态足够。
若另一台 DFA 只有 m 个状态，在 $\lambda,a,\ldots,a^m$ 这 $m+1$ 个前缀中必有两个 $a^i,a^j$ 到达同一状态，设 $i<j$。两边接 $b^i$ 必同收同拒，实际上第一串平衡、第二串不平衡，矛盾。若起初考虑 NFA，也可先确定化后再用这段反证。
EN Use states $0,\ldots,18$ for the capped count. Only 18 accepts. For any m-state DFA two of the first $m+1$ unary prefixes coincide in state. Appending $b^i$ to the prefixes of lengths $i<j$ distinguishes them, a contradiction. Determinization rules out NFAs as well.

## Sp01-1 | 01 | 集合运算 | 1 | 0 | 九种选法为什么只有五个串 | Choices versus distinct words | | 5
For $A=\{\lambda,a,aa\}$ compute $A^2,A^+,A^*$ and explain why multiplication of set sizes gives only an upper bound on $|A^2|$.
中 设 $A=\{\lambda,a,aa\}$。求 $A^2,A^+,A^*$，解释为什么 $|A|\times|A|$ 只是 $|A^2|$ 的上界。
提 只数 a 的总长度，注意哪几种拼法都会产生 aa。
Hint Replace each word by its length. Are the nine ordered pairs distinguishable after concatenation?
图 长度 0、1、2 → 两两相加 → 0、1、2、3、4 → 五个不同串
解 两次选择长度各为 0 到 2，所有总长 0 至 4 都能达到，故 $A^2=\{\lambda,a,aa,aaa,aaaa\}$。例如 aa 可由空串接 aa、a 接 a、aa 接空串得到。九个有序对只得到五个结果。
反复选 a 可产生任意正长度，选一次空串又给了零长度，因此 $A^+=A^*=\{a^i:i\ge0\}$。星闭包额外允许零次选择，但并未带来新成员。
EN The possible sums of two lengths are 0 through 4. Thus $A^2=\{a^i:0\le i\le4\}$. Concatenation is not injective, since three pairs produce aa. Both closures equal $a^*$, including the empty word already present in A.

## Sp01-2 | 01 | 归纳证明 | 2 | 0 | 反转三块时谁在最前 | Reversing a product | | 5
Prove $(A_1\cdots A_n)^R=A_n^R\cdots A_1^R$ for $n\ge1$. Does the claim require nonempty languages?
中 对 $n\ge1$ 证明 $(A_1\cdots A_n)^R=A_n^R\cdots A_1^R$。某个语言为空时，等式是否仍成立？
提 先对两个语言同时证两个包含，再把前 n 个视作一个语言。
Hint Split each witness into its two factors and prove both inclusions before induction.
图 u · v → 末尾字符先读 → 逆 v · 逆 u → 逐层移出最后一块
解 若 $w\in(AB)^R$，就有 $u\in A,v\in B$ 使 $w=(uv)^R=v^Ru^R$，故 $w\in B^RA^R$。反向从右边任取一对见证，按原顺序拼回 uv 即可。
$n=1$ 时两边都是 $A_1^R$。假设前 n 个因子满足等式，把它们的积当作 A，再与 $A_{n+1}$ 用两因子结论，最后一个的反转就排在最前，余下按归纳假设展开。若有空语言，左右都空，等式仍成立。一个因子是只含空串的语言则只会贡献长度零的一块。
EN For two languages each reversed witness $(uv)^R$ is $v^Ru^R$, and every such pair gives a witness in the original product. Apply this identity to the first n factors as one language and the last factor separately. The base case is immediate. An empty factor makes both sides empty.

## Sp01-3 | 01 | 关系与计数 | 2 | 0 | 四类还是十六对 | Residues as an equivalence relation | | 2
On $\{0,\ldots,7\}$ let $xRy$ iff $4\mid(x-y)$. Prove equivalence, list the classes and count the ordered pairs in R.
中 在 $\{0,\ldots,7\}$ 上定义 $xRy\iff 4\mid(x-y)$。证明 R 是等价关系，列出所有等价类并数出 R 中的有序对。
提 先数一类内部的有序对，留意自反要求的对角元素。
Hint Multiples of four are closed under negation and addition. Include pairs of equal elements.
图 同余 → 四类 → 每类 2 × 2 对 → 合计 16 对
解 $x-x=0$ 是 4 的倍数，所以自反。若 $4\mid x-y$，取相反数仍整除，所以对称。若另有 $4\mid y-z$，两差相加得 $4\mid x-z$，所以传递。
等价类为 $\{0,4\},\{1,5\},\{2,6\},\{3,7\}$。每类有两种第一坐标、两种第二坐标，共四对，且不同类不重叠，故总数 $4\cdot 2^2=16$。
EN Zero, negation and addition of multiples of four give reflexivity, symmetry and transitivity. The classes are $\{r,r+4\}$ for $r=0,1,2,3$. Each contributes four ordered pairs, including both diagonal pairs, so $|R|=16$.

## Sp02-1 | 02 | 状态设计 | 2 | 0 | 结尾只能保留两个 a | A suffix of exactly two a's | | 5
Construct a minimal complete DFA over $\{a,b\}$ for words whose final run of a's has length exactly two.
中 在字母表 $\{a,b\}$ 上构造最小完整 DFA，要求末尾连续 a 的长度恰为 2。
提 读到第三个 a 后还能补救吗？每两个状态找一个区分后缀。
Hint Cap the run at three, then test whether reading b resets even the overflow state.
图 0 → 1 → 2 ✓ → 3 或更多 ✗
图 任意状态读 b → 回到 0 → 再读 aa 可接受
解 用 0、1、2、3 表示末尾连续 a 的长度，3 兼指所有更大长度。初态 0，终态只有 2。读 a 前进一格且封顶 3，读 b 一律回到 0。因此 aa 接受，aaa 拒绝，aaabaa 又接受。
四态由 $\lambda,a,aa,aaa$ 分别可达。任取 $i<j$，必有 $i\le2$，接 $a^{2-i}$ 后 i 恰到 2，j 超过 2，故任一对可区分。四态均不可合并。
EN State j stores the trailing run capped at 3. An a increments with saturation and b resets to 0. Only 2 accepts. All four states are reachable. For $i<j$, the suffix $a^{2-i}$ accepts from i and rejects from j, proving minimality.

## Sp02-2 | 02 | 子集构造 | 2 | 0 | 一条空边和一个丢失的分支 | Closing before and after input | | 3
An NFA starts at 0 and accepts at 2. Its only edges are $0\xrightarrow{\lambda}1$, $1\xrightarrow{a}1$, $1\xrightarrow{a}2$, $2\xrightarrow{b}0$. Construct the reachable subset DFA over $\{a,b\}$ and run it on aba.
中 NFA 的初态为 0，唯一终态为 2，全部边是 $0\xrightarrow{\lambda}1$、$1\xrightarrow{a}1$、$1\xrightarrow{a}2$、$2\xrightarrow{b}0$。在 $\{a,b\}$ 上构造只含可达子集的完整 DFA，并运行 aba。
提 到 0 后立即补空闭包。某个集合的 b 转移完全没有目标时仍要有一格。
Hint Take the closure each time 0 is reached. The empty subset is a reachable DFA state.
图 初态 {0,1} → a 后 {1,2} → b 后 {0,1} → a 后 {1,2} ✓
解 记 $A=\{0,1\},B=\{1,2\},D=\varnothing$。从 A 读 a 时只有 1 贡献，两条边都保留，读 b 则没有边。从 B 读 b 时 2 到 0 又能空移到 1。
| 集合 | a | b |
|---|---|---|
| A | B | D |
| B | B | A |
| D | D | D |
初态 A，只有 B 含 2，故只有 B 接受。aba 的路径为 A、B、A、B。表中所有目标已经列出且均可达，无需枚举其余五个子集。
EN Use $A=E(\{0\})=\{0,1\}$, $B=\{1,2\}$ and $D=\varnothing$. In a,b order the transition rows are $(B,D),(B,A),(D,D)$. Only B accepts. The word aba runs through $A,B,A,B$ and is accepted.

## Sp02-3 | 02 | 最小化 | 2 | 0 | 先删除谁，再合并谁 | Reachability before minimization | | 4
The start state is A and the final states are C and E. In input order 0,1 the rows are A:(B,C), B:(A,C), C:(B,C), D:(D,E), E:(E,E). Minimize this DFA and describe the language.
中 初态为 A，终态为 C、E。按输入 0、1 的顺序，各态的去向为 A→(B,C)，B→(A,C)，C→(B,C)，D→(D,E)，E→(E,E)。先删不可达状态，再最小化并说明语言。
提 只从 A 出发扩展一次可达集合。终态和非终态的行可以相同吗？
Hint Mark reachable states and refine final versus nonfinal blocks. The empty suffix can distinguish two identical transition rows.
图 A 出发 → 只到 A、B、C → 非终态 A 与 B 合并 → 末字符为 1
解 从 A 到 B、C，三者所有目标仍在其中，D、E 不可达。初分块为 $\{A,B\}$ 和 $\{C\}$。A、B 都在 0 时回非终块，1 时进终块，不再细分。C 的转移与 A 相同，空串却能区分它们，不能合并。
两块在读 0 后都拒绝，读 1 后都接受。初态拒绝空串，故语言恰为所有以 1 结尾的串。
EN Delete unreachable D and E. The stable partition is $\{A,B\},\{C\}$. Although A and C have identical rows, their finality differs. Both quotient states go to the nonfinal block on 0 and the final block on 1. The language consists of strings ending in 1.

## Sp02-4 | 02 | 不变量 | 3 | 0 | 倒数第三位只能靠猜吗 | A bit three positions from the end | | 3
Give an NFA with four states for binary words whose third bit from the right is 1. Prove that every equivalent DFA has at least eight states.
中 用四态 NFA 识别倒数第三位是 1 的二进制串，再证明等价 DFA 至少八态。
提 让 NFA 猜哪一个 1 是目标。对两个不同的三位前缀，找一个能把分歧位推到倒数第三位的后缀。
Hint Guess the target 1. Append enough zeros to expose a differing bit in two length-three prefixes.
图 任意前缀 → 猜到 1 → 再读任意两位 → 必须恰好结束
解 初态 $q_0$ 对 0、1 自环，读 1 还可进 $q_1$。$q_1,q_2$ 各读任一位前进一态，只有 $q_3$ 接受且无出边。成功路径恰好在末三位开始时选了 1。
共有八个长度为 3 的前缀。任取不同的 u、v，取从左数第 i 位不同，接 $0^{i-1}$。新总长为 $i+2$，第 i 位就成了倒数第三位，因此恰一串接受。八个前缀两两可区分。用前导 0 补足的三位滑动窗口还能达到八态上界。
EN Loop at $q_0$ on both symbols and additionally go to $q_1$ on 1. Read two arbitrary bits to reach the sole final state $q_3$, which has no exits. Any two three-bit prefixes differing at index i are distinguished by $0^{i-1}$. Thus eight DFA states are necessary and a zero-padded three-bit register suffices.


## Sp03-1 | 03 | 正则表达式 | 1 | 0 | 第一项可不可以消失 | Which factor may disappear? | | 1
Compare $R=a^*b+ab^*$ with $T=(a^*b+a)b^*$. Decide both inclusions and give a shortest separating word if they differ.
中 比较 $R=a^*b+ab^*$ 与 $T=(a^*b+a)b^*$。判断两个包含方向，不相等时给出最短区分串。
提 先把 T 最外层连接分配到两个选择上。试试纯 b 串。
Hint Distribute the final star in T. Inspect short strings with no a's.
图 T 展开 → 第一支允许多个 b → R 的两支都不收 bb
解 $T$ 可改写为 $a^*bb^*+ab^*$。R 第一支的每个串都在 T 第一支里，只要末尾 $b^*$ 取空。第二支相同，所以 $L(R)\subseteq L(T)$。
bb 在 T 中，R 第一支只能以一个 b 收尾，第二支必须以 a 开头，均不合。两者都拒绝空串，都接受 a 和 b，故 bb 确为最短反例，反向包含不成立。
EN Distributing gives $T=a^*bb^*+ab^*$. Choosing the trailing star empty in the first branch includes all of R. The word bb belongs only to T. Both reject the empty word and accept both one-letter words, so bb is a shortest witness.

## Sp03-2 | 03 | 构造证明 | 2 | 0 | b 之间必须有偶数个 a | Even gaps between successive b's | | 2
Give a regular expression over $\{a,b\}$ in which every two consecutive occurrences of b have an even number of a's between them. Include words with fewer than two b's.
中 字母表为 $\{a,b\}$。任意相邻两次出现的 b 之间必须有偶数个 a。允许没有 b 或只有一个 b。写正则表达式并说明正确性。
提 首尾的 a 不被一对 b 夹住，要不要限制它们？
Hint Isolate the first b. Subsequent b's consume an even gap, but the ends are unrestricted.
图 任意前缀 a → 可选第一个 b → 反复接偶数个 a 和下一个 b → 任意尾 a
解 一种写法为 $a^*(\lambda+b((aa)^*b)^*)a^*$。没有 b 时中间选空。若有 b，先放第一个 b，每加一个 b 先写若干对 a，最后可接任意个 a。零对允许 bb。
反过来从任一合格串先剥掉首尾的 a，若仍有 b，就把第一个 b 单列，后面每个 b 连同其左侧的偶长间隔构成一个重复块，所以不会漏串。
EN Use $a^*(\lambda+b((aa)^*b)^*)a^*$. A word with a b has unrestricted exterior runs, a first b, and then zero or more even gaps each ending in b. This decomposition works in both directions. The empty middle handles words without b.

## Sp03-3 | 03 | 状态消去 | 2 | 0 | 自环和返回边同时存在 | Elimination followed by a return loop | | 4
In a generalized graph, s is the start and t the sole final state. The edges are $s\xrightarrow{a}k$, $k\xrightarrow{b}k$, $k\xrightarrow{a}s$, $k\xrightarrow{b}t$, $s\xrightarrow{b}t$. Find the regular expression and test aab and aba.
中 s 是初态，t 是唯一终态，全部边是 $s\xrightarrow{a}k$、$k\xrightarrow{b}k$、$k\xrightarrow{a}s$、$k\xrightarrow{b}t$、$s\xrightarrow{b}t$。消去 k 后求表达式，并检查 aab、aba。
提 需要补两条从 s 出发的边，其中一条又回到 s。
Hint First compute a loop at s, then compute every way to leave s for t.
图 经 k 回 s → ab*a
图 直达或经 k 到 t → b 或 ab*b → 先绕任意次再离开
解 消去 k 后，$s\to s$ 可读 $ab^*a$，$s\to t$ 可读 $b+ab^*b$。t 没有出口，所以完整表达式是 $(ab^*a)^*(b+ab^*b)$。
aab 先以 aa 绕回 s，再读 b 到 t。aba 只能经 k 读完后回 s，或者提前到 t 却余下 a，因此拒绝。只算 s 到 t 的新边会漏掉 aab。
EN Eliminating k creates the loop $ab^*a$ at s and the exit $b+ab^*b$. Hence the expression is $(ab^*a)^*(b+ab^*b)$. The word aab uses the loop aa and exit b. No accepting path reads aba, which ends in a.

## Sp03-4 | 03 | 文法转换 | 2 | 0 | 反转时别忘了字母块 | Reversing terminal blocks | | 5
For $S\to Sab\mid Bc,\ B\to d$, give a right-linear grammar for the same language. Explain what is wrong with $S\to abS\mid cB,\ B\to d$.
中 将左线性文法 $S\to Sab\mid Bc,\ B\to d$ 转成等价的右线性文法。解释为什么 $S\to abS\mid cB,\ B\to d$ 不对。
提 把原文法分别用零次和一次递归展开，观察 cd 和 dc 的顺序。
Hint Write a derivation with one recursive step. Reversing a whole right side also reverses each terminal block.
图 S → Sab → Bcab → dcab
图 先输出 dc → 再接任意份 ab → dc(ab)*
解 用 n 次递归恰得 $dc(ab)^n$。故可用 $S\to dA,\ A\to cC,\ C\to aD\mid\lambda,\ D\to bC$。每一轮 C 回到 C 都打印 ab，可随时用空规则结束。
错误改法给出 $(ab)^*cd$，连最短串 dc 都不保留。若走整体反转路线应把 Sab 反成 baS，最后还要把所得语言反转回来。
EN The original produces $dc(ab)^n$. A right-linear grammar is $S\to dA,\ A\to cC,\ C\to aD\mid\lambda,\ D\to bC$. The proposed grammar generates $(ab)^*cd$, missing even dc. Moving a variable across a terminal block does not preserve derivation order.

## Sp04-1 | 04 | 乘积自动机 | 2 | 0 | 有一个条件成立就够吗 | Exactly one condition | | 1
Build a complete DFA over $\{0,1\}$ accepting when exactly one of these holds. The number of 1's is odd. The last bit is 0. Classify the empty string, 10 and 1001.
中 在 $\{0,1\}$ 上设计完整 DFA，两个条件中恰有一个成立时接受。一是 1 的个数为奇数，二是最后一位为 0。判断 $\lambda$、10 和 1001。
提 初始时有没有末位？用两个布尔量分别表示两个条件。
Hint Encode parity and the last-zero flag. Start with both flags false.
图 10 → 奇数且末 0 → 两个都真 → 拒绝
图 1001 → 偶数且末 1 → 两个都假 → 拒绝
解 状态 $(p,z)$ 中 p 表示奇数个 1，z 表示以 0 结尾。初态 $(0,0)$，读 0 变为 $(p,1)$，读 1 变为 $(1-p,0)$。终态是 $(1,0)$ 与 $(0,1)$。
空串在初态，10 在 $(1,1)$，1001 在 $(0,0)$，三者都拒绝。补验 0 和 1 分别能到两个终态，说明并非没有接受路径。
EN Start in $(0,0)$. On 0 set the second flag to one without changing parity. On 1 toggle parity and clear the second flag. Accept unequal flags. The empty word, 10 and 1001 reach $(0,0),(1,1),(0,0)$ respectively, so all are rejected. Each single bit is accepted.

## Sp04-2 | 04 | 判定算法 | 2 | 0 | 能不能反复绕出新串 | A cycle that contributes words | | 3
A DFA over $\{a,b\}$ has start s, sole final f, and rows s:(f,d), f:(d,d), d:(d,d), u:(u,f) in a,b order. Is its language infinite? Change exactly one transition to make it infinite while preserving the word a.
中 DFA 的初态为 s，唯一终态为 f。按输入 a、b 的顺序，各态的去向为 s→(f,d)，f→(d,d)，d→(d,d)，u→(u,f)。判断语言是否无限。只改一条转移，使语言无限且仍接受 a。
提 分别检查 u 和 d 的环能否出现在一条完整接受路径上。
Hint A useful cycle must be reachable and lead to a final state. Try modifying an exit from f.
图 u 的环 → 起点走不到
图 d 的环 → 不能再到 f
图 把 f 的 b 边改回自己 → ab* 全部接受
解 起点 s 读 a 进 f，此后无论读什么都掉入 d。先读 b 也进 d。u 不可达，d 虽可达却走不到 f，所以语言只有 a。
把 $\delta(f,b)$ 改成 f 后，a 仍接受，而且任意 $ab^k$ 都接受。每绕一圈长度增加 1，得到了无限多个不同的串。
EN The loop at u is unreachable and d cannot reach f. Only a is accepted. Set $\delta(f,b)=f$. Now every $ab^k$ with $k\ge0$ is accepted, and the lengths are all distinct.

## Sp04-3 | 04 | 反证 | 3 | 0 | 间隔比泵段长 | Gaps between powers of two | | 4
Prove that $\{a^{2^j}:j\ge0\}$ is not regular. Explain why pumping down from a length equal to the pumping bound can be risky.
中 证明 $\{a^{2^j}:j\ge0\}$ 非正则。说明为什么若直接挑长度等于泵长的串并删去泵段，证明可能失败。
提 选一个严格大于泵长的 2 的幂，比较向上泵一次后的长度和下一个幂。
Hint Choose a power N strictly larger than p and pump up into the open interval $(N,2N)$.
图 N 大于 p → 增加 1 到 p 个字符 → 长度在 N 与 2N 之间 → 不再是幂
解 假设正则并取泵长 p。选 $N=2^j>p$，取 $w=a^N$。任意合法分解中 $1\le |y|\le p$。取 $i=2$ 得到长度 $N+|y|$，严格大于 N 且小于 $2N$，夹在相邻的两个 2 的幂之间，矛盾。
p 本身未必为 2 的幂，所选串可能根本不在语言里。即使 $p=2^j$ 且 $j\ge1$，也允许取 $|y|=p/2$。删去这段刚好得到前一个幂。要排除所有合法分解，上面的严格不等式更稳妥。
EN Choose a power $N=2^j>p$. For every valid split of $a^N$, doubling the nonempty y produces length strictly between N and $2N$. No power lies there. The bound p itself need not be a valid length, and deleting half of a power can yield another power.

## Sp04-4 | 04 | 闭包证明 | 2 | 0 | 擦掉无关字母后 | Erasing a free suffix | | 2
Let $L=\{a^ib^ic^k:i,k\ge0\}$. Give two closure-based proofs of nonregularity. Explain why mapping all letters to the empty word would not work.
中 设 $L=\{a^ib^ic^k:i,k\ge0\}$。用两种闭包方法证明 L 非正则。说明把全部字母擦掉为何不能证明结论。
提 一次只删 c，另一次只保留没有 c 的串。
Hint Reach the same nonregular language using an erasing homomorphism and a regular filter.
图 h 只擦 c → 等量的两段串
图 与 a*b* 取交 → 仍是等量的两段串
解 设 L 正则。取 $h(a)=a,h(b)=b,h(c)=\lambda$，那么 $h(L)=\{a^ib^i:i\ge0\}$ 应正则，和泵引理结论冲突。反向包含可令 k 取 0，故这个像确实等于已知非正则语言。
另取正则语言 $a^*b^*$ 做交，强制 k 为零，交集同样矛盾。若三个字母全擦掉，像是 $\{\lambda\}$，本来就正则，不能从像正则推出原像正则。
EN Assuming regularity, either erase only c by a homomorphism or intersect with $a^*b^*$. In both cases the result is exactly the nonregular language $\{a^ib^i:i\ge0\}$, since $k=0$ realizes every target. Erasing everything gives the regular singleton $\{\lambda\}$ and no contradiction.


## Sp05-1 | 05 | 文法构造 | 2 | 0 | 中间两段先匹配 | Nested equalities | | 1
Construct a CFG for $\{a^ib^jc^jd^i:i,j\ge0\}$. Prove both inclusions and derive aabcdd.
中 为 $\{a^ib^jc^jd^i:i,j\ge0\}$ 构造 CFG。证明生成语言恰好等于目标并推导 aabcdd。
提 一次递归包住最外面的一对。切换到内层后能否再包 a、d？
Hint Use separate variables for the outer and inner pairs. Switch once from the outer to the inner phase.
图 S → aSd → aaSdd → aaTdd → aabTcdd → aabcdd
解 取 $S\to aSd\mid T,\ T\to bTc\mid\lambda$。一旦切到 T，后续再也不会产生新的 a、d，所以每次成功推导都是若干次外包、一次换段、若干次内包、一次清空，满足顺序和两对等量。
给定任意 i、j，恰做 i 次外包、j 次内包即可，因此没有遗漏。取 $i=2,j=1$，有 $S\Rightarrow aSd\Rightarrow aaSdd\Rightarrow aaTdd\Rightarrow aabTcdd\Rightarrow aabcdd$。两次递归都用零次时还可生成空串。
EN Use $S\to aSd\mid T$ and $T\to bTc\mid\lambda$. Every terminating derivation wraps the outside i times and then the inside j times, producing exactly the required word. Conversely any nonnegative i,j determine such a derivation. For aabcdd the counts are two and one.

## Sp05-2 | 05 | 歧义 | 2 | 0 | 三个 a 的两棵树 | Two trees for three leaves | | 2
Prove $S\to SS\mid a$ ambiguous by two distinct leftmost derivations. Is its language inherently ambiguous?
中 对 $S\to SS\mid a$ 给出同一串的两条不同最左推导，证明文法歧义。再判断该语言是否固有歧义。
提 一次让左子树有两个叶子，另一次让右子树有两个。再找同语言的单链文法。
Hint Place the two-leaf subtree on either side. Look for a grammar with a forced number of recursive steps.
图 根分成两棵子树 → 左 2 右 1 → (aa)a
图 同样三个叶子 → 左 1 右 2 → a(aa)
解 第一条 $S\Rightarrow SS\Rightarrow SSS\Rightarrow aSS\Rightarrow aaS\Rightarrow aaa$。第二条 $S\Rightarrow SS\Rightarrow aS\Rightarrow aSS\Rightarrow aaS\Rightarrow aaa$。两条每次都选最左变量，却在第二步选了不同规则。
该文法只生成非空 a 串，且任一长度都能不断多分一个叶子达到。改用 $S\to aS\mid a$，长度 n 唯一要求前 $n-1$ 步递归、最后一步写 a，所以语言没有固有歧义。
EN The leftmost derivations are $S\Rightarrow SS\Rightarrow SSS\Rightarrow aSS\Rightarrow aaS\Rightarrow aaa$ and $S\Rightarrow SS\Rightarrow aS\Rightarrow aSS\Rightarrow aaS\Rightarrow aaa$. The language is $a^+$, which also has the unambiguous grammar $S\to aS\mid a$. Thus ambiguity is not inherent.

## Sp05-3 | 05 | 语法分析 | 2 | 0 | 输入用完时还有变量 | Pending variables after input | | 3
Use $S\to aS\mid bSS\mid c$ to parse baccc, bacc and bc. Give a counter rule that decides membership in one pass.
中 用 $S\to aS\mid bSS\mid c$ 分析 baccc、bacc 和 bc。用尚待填入的 S 的数量给出单遍判定方法。
提 一个 c 会消掉一个 S，b 在消耗旧 S 后又留下两个。
Hint Start with one pending S. Once the count reaches zero, no further symbol can be consumed.
图 baccc → 1、2、2、1、0 → 还多一个 c
图 bacc → 1、2、2、1、0 → 恰好结束
图 bc → 1、2、1 → 还缺一个子树
解 计数从 1 开始。每读一个字符前要求计数大于 0，否则无变量可展开。读 a 净变化为零，读 b 加 1，读 c 减 1。读完只在计数为零时接受。
因为右部剩余变量全是 S，其数量就完全描述还需哪些工作。bacc 的唯一最左推导为 $S\Rightarrow bSS\Rightarrow baSS\Rightarrow bacS\Rightarrow bacc$。baccc 多一个字符，bc 少一个叶子，均拒绝。
EN Count pending S symbols starting at one. Reject if the count is zero before another symbol. Update by 0,+1,−1 on a,b,c respectively and accept only at final count zero. Only bacc succeeds. The longer word has an extra c while bc leaves one S pending.

## Sp05-4 | 05 | LR(0) | 3 | 0 | 没有移进也会冲突 | A reduce-reduce conflict | | 5
For $S\to A\mid B,\ A\to a,\ B\to a$ construct the initial LR(0) closure and its goto on a. Decide whether the grammar is LR(0).
中 给定 $S\to A\mid B,\ A\to a,\ B\to a$，列初始 LR(0) 项目闭包及读 a 后的项目集，判断这部文法是否为 LR(0)。
提 点后为变量时继续补规则，直到点后全是终结符或项目已补全。
Hint Advance all items with the same symbol after the dot together. How many reductions become possible?
图 初始闭包 → 两条规则都等待 a → 读 a → 两个项目同时完成
解 $I_0=\{S'\to\cdot S,S\to\cdot A,S\to\cdot B,A\to\cdot a,B\to\cdot a\}$。读 a 时最后两项同时前进，因此 $I_1=\{A\to a\cdot,B\to a\cdot\}$。
此时既可把栈顶 a 归约成 A，也可归约成 B。没有移进边仍有归约与归约冲突，故该文法不是 LR(0)。若把两项误拆到不同目标，就会隐藏同一前缀下的选择。
EN The initial closure contains $S'\to\cdot S$, both dotted S alternatives and $A\to\cdot a,B\to\cdot a$. Its goto on a is $\{A\to a\cdot,B\to a\cdot\}$. The two simultaneous reductions conflict, so this grammar is not LR(0).

## Sp06-1 | 06 | 文法代入 | 2 | 0 | 同一变量在右边出现两次 | Independent substitutions | | 1
For $S\to A b A,\ A\to a\mid cc$, eliminate A by substitution. Explain why replacing both occurrences by the same choice loses words.
中 给定 $S\to AbA,\ A\to a\mid cc$。用代入法消去 A，并解释强迫两次 A 展开相同会丢掉什么。
提 一个位置取短串，另一个位置可以取长串。先列位置选择的有序对。
Hint Think of the two occurrences as two independent decisions in a parse tree.
图 左 a → 右 a 或 cc → aba、abcc
图 左 cc → 右 a 或 cc → ccba、ccbcc
解 每个位置各有两种选择，因此 $S\to aba\mid abcc\mid ccba\mid ccbcc$。替换后的每条规则都可由先用原 S 规则，再分别展开左、右两个 A 实现。反过来原文法每次推导都必须作这两个选择，四种组合全在表内。
若强制相同，就只剩 aba 和 ccbcc，漏掉 abcc 和 ccba。变量名相同只规定可用规则相同。
EN Use $S\to aba\mid abcc\mid ccba\mid ccbcc$. Each rule expands the left and right A independently and every old derivation appears. Synchronizing the choices would lose abcc and ccba.

## Sp06-2 | 06 | 消空产生式 | 2 | 0 | 出现三次却不到八种 | Eight choices, fewer alternatives | | 2
For $S\to AAbA,\ A\to a\mid\lambda$, remove the empty production and list all distinct right sides for S. How many different terminal words remain?
中 给定 $S\to AAbA,\ A\to a\mid\lambda$。消去空产生式，列 S 的所有不同右部并数剩下的终结串。
提 b 左边留下一个 A 有两种选法，结果却完全相同。
Hint Count surviving A's on each side of b, rather than counting deletion masks.
图 左侧留下 0、1、2 个 A → 右侧留下 0 或 1 个 → 六种不同结果
解 三个位置理论上有 $2^3=8$ 种保留或删除方案，但左边两个 A 相邻，只留其中一个的两种方式都得到 A。按 b 左右分组，左边有 3 种数量、右边有 2 种。
保留 $A\to a$，取 $S\to b\mid bA\mid Ab\mid AbA\mid AAb\mid AAbA$，恰好得到 b、ba、ab、aba、aab、aaba 六串。无论删几个 A，b 都必须保留，所以 S 不可空。
EN The two adjacent A's create duplicate masks. Use $A\to a$ and $S\to b\mid bA\mid Ab\mid AbA\mid AAb\mid AAbA$. The numbers of surviving variables are 0 through 2 on the left and 0 or 1 on the right, giving six words. The terminal b cannot disappear.

## Sp06-3 | 06 | 单位闭包 | 2 | 0 | 环外的一条出口 | An exit beyond a unit cycle | | 3
Eliminate unit rules from $S\to A\mid s,\ A\to B\mid a,\ B\to A\mid C,\ C\to cC\mid c$. Give the unit closures before deleting anything.
中 给定 $S\to A\mid s,\ A\to B\mid a,\ B\to A\mid C,\ C\to cC\mid c$。先列所有单位闭包，再消掉单位规则，暂不要求删除无用变量。
提 A 和 B 在同一个环中，C 能从它们到达，但能沿单位边走回来吗？
Hint Include the source itself in each closure. Do not follow the mixed right side cC.
图 S → A 与 B 的环 → C → 非单位出口 cC、c
图 A、B → 可互达且都到 C → 共享 a、cC、c
解 闭包分别是 $U(S)=\{S,A,B,C\},U(A)=U(B)=\{A,B,C\},U(C)=\{C\}$。C 的 cC 已经写下一个终结符，不属于单位边。
把可达的非单位右部复制给每个源，得 $S\to s\mid a\mid cC\mid c$，A、B 各有 $a\mid cC\mid c$，$C\to cC\mid c$。C 没有通向 A 的单位路径，不能加上 a，否则会多出 ca 等串。
EN The closures are $\{S,A,B,C\}$, $\{A,B,C\}$ for both A and B, and $\{C\}$ for C. Copy s,a,cC,c into S, a,cC,c into each of A and B, and retain only cC,c in C. Adding a to C would introduce ca.

## Sp06-4 | 06 | 无用变量 | 2 | 0 | 一轮判断漏掉了谁 | Productivity needs a fixed point | | 4
Clean $S\to AB\mid CD,\ A\to a,\ B\to bA,\ C\to c,\ D\to dD,\ E\to e$. Show productivity rounds and then recompute reachability.
中 清理文法 $S\to AB\mid CD,\ A\to a,\ B\to bA,\ C\to c,\ D\to dD,\ E\to e$。列可生成集合的迭代轮次，再按清理后的文法计算可达性，删除无用符号。
提 第一轮只看不含变量的右部。D 每轮都留下什么？C 的唯一入口依靠谁？
Hint D never gets rid of itself. A currently reachable variable may become unreachable after its neighbor is deleted.
图 第 1 轮 A、C、E → 第 2 轮加 B → 第 3 轮加 S
图 去 D 与 CD → 从 S 再出发 → 只剩 S、A、B
解 A、C、E 可一步完成。B 因为 A 已可完成而加入，S 再通过 AB 加入。D 无论展开多少次都留下一个 D，永远不能完成。删去 D 及含 D 的 CD。
此时从 S 只看到 A、B，B 又只引入 A。C 已失去入口，E 从一开始就不可达。留下 $S\to AB,\ A\to a,\ B\to bA$，唯一终结串 aba。若先按旧图检查可达性而不重算，会误留 C。
EN Mark A,C,E first, then B, then S. D is never productive. Delete D and the CD branch. Reachability now leaves only S,A,B. The resulting grammar $S\to AB,\ A\to a,\ B\to bA$ generates just aba.


## Sp06-5 | 06 | CNF | 3 | 15 | 让空串只从新起点出来 | Preserving the empty word in CNF | | 5
Convert $S\to aSb\mid T,\ T\to c\mid\lambda$ to CNF while preserving the entire language. Only the fresh start symbol may produce the empty word and it may not occur on any right side. Verify aabb and acb.
中 将 $S\to aSb\mid T,\ T\to c\mid\lambda$ 转为保留完整语言的 CNF。只有新起点可产生空串，且新起点不得出现在任何右部。验证 aabb 和 acb。
提 原 S 既能消失，又在自身右部里。把内层 S 省去的分支和整个串为空的分支分开。
Hint Separate the empty whole word from the empty middle of a matched pair. Copy nonunit exits into the new start.
图 T 可空 → S 可空 → 加外层空串与内层 ab
图 去单位规则 → 非空分支 aSb、ab、c → 隔离 a、b → 二叉化
解 先增新起点 R。由 $T\Rightarrow\lambda$ 和 $S\Rightarrow T$ 得 T、S 都可空。若在 $aSb$ 内省去 S，应加 ab。若整个串为空，只保留 $R\to\lambda$。消完单位规则，R、S 的非空分支都为 $aSb,ab,c$，T 已无须保留。
令 $A\to a,\ B\to b,\ D\to SB$。最终取
$$R\to AD\mid AB\mid c\mid\lambda,\qquad S\to AD\mid AB\mid c.$$
连同三条辅助规则，每个非空右部都为两个变量或一个终结符。R 不出现在右侧。$R\Rightarrow AD\Rightarrow ASB\Rightarrow AABB\Rightarrow^*aabb$，而改选 $S\to c$ 得 acb。把 D 展开，每次递归仍只包一对 a、b，中心只能是空串或 c。反过来，对原文法配了 $n\ge1$ 对的串，中心若空就递归 $n-1$ 次后选 AB，中心若是 c 就递归 n 次后选 c。零对的两种情况则直接从 R 选空串或 c。因此新文法既不增加也不漏掉成员。
EN Both T and S are nullable. Keep the whole empty word at a new start R and add ab for an omitted middle S. After unit elimination the nonempty alternatives are aSb, ab and c. With $A\to a,B\to b,D\to SB$, use $R\to AD\mid AB\mid c\mid\lambda$ and $S\to AD\mid AB\mid c$. Expanding AD gives ASB. Choosing AB or c for S gives aabb or acb. R never appears on a right side.

## Sp06-6 | 06 | GNF | 2 | 0 | 开头已经是终结符还差什么 | A terminal after the first position | | 5
Put $S\to AB\mid aBb,\ A\to aA\mid a,\ B\to b$ in GNF. Is the result necessarily an s-grammar? Show a derivation of aab.
中 把 $S\to AB\mid aBb,\ A\to aA\mid a,\ B\to b$ 转成 GNF，并判断所得文法是否满足简单文法的唯一选择条件。给出 aab 的推导。
提 先展开左端 A。第二条 S 规则的最后一个 b 仍是终结符。
Hint Replace the final b by an existing variable. Count the choices for a given pair of variable and leading letter.
图 AB → aAB 或 aB
图 aBb → aBB → 合并检查首字母
解 在 AB 的首位代入 A 的两种选择，得到 $aAB,aB$。另一支开头已有 a，却在变量后残留 b，利用 $B\to b$ 将它改为 $aBB$。保留 A、B 原规则，S 取 $aAB\mid aB\mid aBB$。
各右部首字符为终结符，之后全是变量，满足 GNF。但 S 读到 a 时有三条可选，故不是简单文法。$S\Rightarrow aAB\Rightarrow aaB\Rightarrow aab$ 正好三步，每次确定一位。
EN Use $S\to aAB\mid aB\mid aBB$ and keep A and B. Substitution handles the leading A while the final b is represented by B. This is GNF but not an s-grammar because three S rules begin with a. The derivation $S\Rightarrow aAB\Rightarrow aaB\Rightarrow aab$ has three steps.

## Sp06-7 | 06 | CYK | 3 | 15 | 两刀都要试，只有一刀成功 | Two splits, one successful boundary | | 6
Apply CYK to aba with $S\to AB\mid BA,\ A\to a\mid AB,\ B\to b\mid BA$. List every cell, record each successful root split including its parent variable, and determine how many parse trees start at S.
中 用 $S\to AB\mid BA,\ A\to a\mid AB,\ B\to b\mid BA$ 对 aba 做 CYK。列所有格、顶格中每个成功切分及其父变量，并数以 S 为根的树。
提 长度二的格可能同时含 S 和其他变量。顶格出现 S 的次数与顶格中不同变量的数量有什么区别？
Hint Keep all parents for AB and BA. A split that creates A need not be a second derivation of S.
图 a、b、a → 单格 A、B、A → ab 有 S 和 A，ba 有 S 和 B
图 a 与 ba → AB 给 S、A
图 ab 与 a → AA 无规则 → 只有一棵 S 树
解 单格依次为 $\{A\},\{B\},\{A\}$。左侧 ab 对应 AB，父变量为 S、A。右侧 ba 对应 BA，父变量为 S、B，故 $V_{12}=\{S,A\},V_{23}=\{S,B\}$。
顶格切在第一位后，候选 AS、AB，只有 AB 有规则，分别产生 S 和 A。切在第二位后，候选 SA、AA，没有任何父变量。所以 $V_{13}=\{S,A\}$。两个有效父变量都来自第一刀。只有一个 S 根的见证，即 $S\to AB$，右侧 $B\to BA$，各叶的终结符规则唯一。
若把右侧 ba 格只记为 S，顶格反而算不出 S。若仅数顶格变量个数，也会误报两棵。这说明布尔成员、变量集合和树数是三个不同的问题。
EN The singleton cells are A,B,A. The length-two sets are $\{S,A\}$ and $\{S,B\}$. At split 1, AS fails and AB gives S and A. At split 2 neither SA nor AA works. Thus the top cell is $\{S,A\}$, with a single tree rooted at S, using $S\to AB$ and $B\to BA$ on the right.

## Sp06-8 | 06 | CYK | 3 | 0 | 布尔表怎样改成计数表 | Counting trees instead of membership | | 6
For $S\to SS\mid a$ count parse trees of aaaa by a CYK-style recurrence. Explain why the number of top-cell variables is insufficient.
中 对 $S\to SS\mid a$ 用 CYK 式的区间递推计算 aaaa 的语法树数量。解释为何只看顶格中的变量个数不够。
提 固定一个根切点后，左树和右树能独立选择。不同切点之间又是什么关系？
Hint Multiply independent child counts at each split, then add over mutually exclusive root splits.
图 长度 1、2 → 各 1 棵
图 长度 3 → 1×1 + 1×1 → 2 棵
图 长度 4 → 1×2 + 1×1 + 2×1 → 5 棵
解 所有字符相同且只有一个变量，用 $C_n$ 记长度 n 的树数。$C_1=1$。当 $n\ge2$，根只能选 SS。若左边长 k，则右边长 $n-k$，于是 $C_n=\sum_{k=1}^{n-1}C_kC_{n-k}$。每对孩子的树都能组合，根切点又能从树唯一恢复，故不重不漏。
代入得 $C_2=1,C_3=2,C_4=5$。普通 CYK 的顶格只有 $\{S\}$，只说明至少存在一棵树，无法表示五种不同结构。
EN Write $C_1=1$ and $C_n=\sum_{k=1}^{n-1}C_kC_{n-k}$ because each tree determines exactly one root split and the children are chosen independently. The counts for lengths 2,3,4 are 1,2,5. The Boolean cell $\{S\}$ records existence only.

## Sp06-9 | 06 | 复杂度 | 2 | 0 | 到底查了多少个切点 | Counting CYK splits | | 6
In a length-n CYK table, count all split positions examined across all intervals, assuming no pruning. Evaluate the count at $n=5$ and give the asymptotic space for fixed grammar and one witness per variable.
中 串长为 n，CYK 不剪枝。计算所有区间合计检查多少个切点，代入 $n=5$，并说明固定文法下每格为每个变量保留一个见证的空间。
提 在 n 个字符的左右画出 n+1 条边界。每个区间和切点对应几条不同边界？
Hint Choose a left boundary, an interior boundary and a right boundary from $n+1$ possible boundaries.
图 6 条边界 → 任选 3 条 → 左端、切点、右端 → 20 次
解 长度为 j 的区间有 $n-j+1$ 个，每个有 $j-1$ 刀。因此总数为 $\sum_{j=2}^n(n-j+1)(j-1)$。也可从 $n+1$ 个边界中选三个不同位置，按顺序作为左端、切点和右端，故上式等于 $\binom{n+1}{3}=(n^3-n)/6$。
$n=5$ 时为 $4+6+6+4=20$。固定文法下每格的变量数和每个变量存的指针数有常数上界，共 $n(n+1)/2$ 格，按机器字计空间为 $\Theta(n^2)$。存全部切法则不能沿用这一空间结论。
EN Each split corresponds uniquely to three ordered boundaries chosen from $n+1$. Hence there are $\binom{n+1}{3}=(n^3-n)/6$ trials, or 20 for $n=5$. A fixed number of variables and at most one witness per variable per cell require $\Theta(n^2)$ machine words.

## Sp06-10 | 06 | 等价性检查 | 2 | 0 | 公用辅助变量的代价 | An unsafe shared helper | | 7
A conversion replaces $S\to abc\mid abd$ by $S\to AX,\ X\to BC\mid BD$, with $A,B,C,D$ generating a,b,c,d respectively. A second rule $T\to ebc$ is changed to $T\to EX,\ E\to e$. Compare the languages generated from S and from T before and after.
中 原来 $S\to abc\mid abd$，$T\to ebc$。令 A、B、C、D、E 分别生成 a、b、c、d、e，改成 $S\to AX,\ T\to EX,\ X\to BC\mid BD$。比较两个入口各自的语言，若有问题给出修复方案。
提 分别把 X 的每条规则带回两个使用它的地方。哪一个上下文原本不允许 d？
Hint A helper exposes every one of its alternatives at every call site.
图 从 S 调 X → bc、bd 都允许
图 从 T 调 X → 额外得到 ebd → 另设 Y 只生成 bc
解 从 S 出发仍然恰好生成 abc 和 abd。T 通过 $T\Rightarrow EX\Rightarrow EBD\Rightarrow^*ebd$ 多出原来没有的串。即便每条规则外形都符合 CNF，也不能推出两个入口语义保持。
另设 $Y\to BC$，让 $T\to EY$，其余不动。两处真正需要的后缀语言不同，分别用 X 和 Y 就能精确恢复。若只研究以 S 为起点且 T 不可达的单一语言，T 的变化不会影响这个起点，题目明确要分别比较两个入口。
EN S still generates exactly abc and abd. T now also derives ebd via $EX\Rightarrow EBD$, which was impossible before. Give T its own rule $T\to EY$ with $Y\to BC$. CNF shape alone does not guarantee preservation for each entry point.


## Sp07-1 | 07 | 转移追踪 | 1 | 0 | 弹空和读空分别发生在哪一步 | Input versus stack effects | | 1
The stack top is on the left. From $(p,ab,Z)$ apply in order $p:(a,Z)\to(q,XZ)$, $q:(\lambda,X)\to(r,YX)$ and $r:(b,Y)\to(f,\lambda)$. Only f is final. Give all descriptions and compare final-state acceptance with empty-stack acceptance on this run.
中 栈顶在左，从 $(p,ab,Z)$ 依次执行 $p:(a,Z)\to(q,XZ)$、$q:(\lambda,X)\to(r,YX)$ 和 $r:(b,Y)\to(f,\lambda)$。只有 f 是终态。写出每步配置，比较本路径按终态和按空栈接受的结果。
提 第二步的空串在读入位置，第三步的空串在替换位置。
Hint Track unread input and the stack separately. Replace only the old top.
图 p、ab、Z → q、b、XZ → r、b、YXZ → f、空、XZ
解 第一步读走 a，把 Z 换成 XZ，得到 $(q,b,XZ)$。第二步不读输入，把 X 换成 YX，旧栈余下的 Z 保留，所以得到 $(r,b,YXZ)$。第三步读 b 且删除栈顶 Y。
最终 $(f,\lambda,XZ)$ 已读完整串并进入终态，按终态接受。栈上仍有 X、Z，按空栈这条路径未成功。这是在比较同一条运行，两种接受约定下的等价性允许改造机器。
EN The descriptions are $(p,ab,Z)\vdash(q,b,XZ)\vdash(r,b,YXZ)\vdash(f,\lambda,XZ)$. The second step consumes no input and the last removes only Y. The run accepts by final state but does not empty its stack.

## Sp07-2 | 07 | DPDA 设计 | 3 | 15 | 最后一个欠额如何暴露 | Marking the oldest obligation | | 2
Construct a final-state DPDA for $\{a^nb^{2n}:n\ge1\}$ without an input end marker. Specify the stack convention and all transitions. Trace aabbbb and explain why aabbb, aabbbbb and abab fail.
中 为 $\{a^nb^{2n}:n\ge1\}$ 构造按终态接受的 DPDA，不加输入结束标记。列栈约定与全部转移，运行 aabbbb，并说明 aabbb、aabbbbb、abab 为什么被拒绝。
提 第一个 a 留下两份欠额，最靠近栈底的那一份可以用不同符号。这样读哪个 b 时应进入终态？
Hint Mark only the bottommost unpaid unit. The transition that pays it can enter a final state immediately.
图 Z → a 后 XDZ → aa 后 XXXDZ → 三个 b 后 DZ → 第四个 b 后 Z
解 栈顶在左，Z 为底。D 是最后才会被弹出的欠额。初态 s，压栈态 p，消去态 r，唯一终态 f。表外均无转移，表中右栏只替换原栈顶。
| 当前状态 | 输入 | 栈顶 | 目标 | 替换 |
|---|---|---|---|---|
| s | a | Z | p | XDZ |
| p | a | X | p | XXX |
| p | b | X | r | 空 |
| r | b | X | r | 空 |
| r | b | D | f | 空 |
读完 $a^n$ 时栈为 $X^{2n-1}DZ$。第二条把一个 X 换成三个，净增两份。第一枚 b 必定弹 X 并锁住阶段。只有第 $2n$ 枚 b 会看到 D，进入 f，此时输入也必须恰好读完。没有空移，每个状态、栈顶、字符的选择唯一。
从初始栈出发，aabbbb 的逐字符轨迹为 $Z\to XDZ\to XXXDZ\to XXDZ\to XDZ\to DZ\to Z$。aabbb 停在 r，D 未弹。aabbbbb 多一枚 b，f 无出边。abab 在 r 阶段读 a 没有转移。空串也留在非终态 s。
EN Use a left-top stack with bottom Z. From s read a and replace Z by XDZ, entering p. In p replace X by XXX on a, or pop X on b and enter r. In r pop X on b and stay, or pop D on b and enter the sole final state f. No other moves exist. After $n\ge1$ a's the stack is $X^{2n-1}DZ$. On aabbbb the stacks are $Z,XDZ,XXXDZ,XXDZ,XDZ,DZ,Z$ and the states are $s,p,p,r,r,r,f$. The word aabbb leaves D in state r. The extra b in aabbbbb has no move from f, and the second a in abab has no move from r. All moves are deterministic.

## Sp07-3 | 07 | DPDA 设计 | 3 | 15 | 任意排列中的净差额 | Cancelling twice per letter | | 3
Over $\{a,b\}$ design a DPDA accepting by final state exactly when $\#a=2\#b$, in arbitrary order. Use internal moves if needed. State an invariant, trace baabaa and explain why the empty word is accepted.
中 字母表为 $\{a,b\}$，允许任意排列。构造按终态接受的 DPDA 判断 $\#a=2\#b$，允许内部动作。说明不变量、baabaa 的运行及空串。
提 把 b 当作连续两次减一。让未结算第二次的状态只有空移，完成后再检查栈底。
Hint Store a signed unary balance. Use dedicated control states for the second decrement and for testing zero.
图 净额 0 → b 后 −2 → a 后 −1 → a 后 0 → b 后 −2 → aa 后 0
解 令 $d=\#a-2\#b$，只计已读前缀。栈顶在左，每次结算完毕，d 正时保存 $A^dZ$，负时保存 $B^{-d}Z$，零时只有 Z。加一操作对栈顶 $A,B,Z$ 的替换分别为 $AA,\lambda,AZ$。减一操作对应 $\lambda,BB,BZ$。它们会先抵消异号的一个单位。
用 e、n 表示已结算的零与非零，初态与唯一终态都是 e。两态读 a 均做加一后进入检查态 t，读 b 均做一次减一后进入 u。在 u 中 b 已读完，栈暂时表示 $d+1$。u 只许空移，再做一次减一并进入 t，这时栈才表示 d。t 只许空移，原样放回栈顶，见 Z 转 e，见 A 或 B 转 n。以上给定了所有栈顶的操作，没有空移与读入竞争。
baabaa 的结算后栈依次为 BBZ、BZ、Z、BBZ、BZ、Z。每一步加一或减一都保持符号单一，因此每次结算后标记种类给出 d 的正负，标记数恰为 $|d|$。空串直接在 e 接受，读到中途的零只有在输入恰好耗尽时才算成功。
EN At each settled state represent $d=\#a-2\#b$ by $A^dZ$ for positive d, $B^{-d}Z$ for negative d, and Z for zero. Increment by cancelling B or pushing A. Decrement symmetrically. From either ready state, a increments and goes to a test state, b decrements and goes to a dedicated second-decrement state. The temporary stack then represents $d+1$. That state takes only an empty move to decrement again and enter the test. The test preserves the top and branches by empty move to the initial final state on Z or the nonfinal ready state otherwise. The balances for baabaa are −2,−1,0,−2,−1,0. The empty word starts accepted.

## Sp07-4 | 07 | 换段设计 | 2 | 0 | 多一个中心标记有何作用 | A visible center marker | | 4
Design a DPDA for $\{w\#w^R:w\in\{0,1\}^*\}$. Compare its phase change with an NPDA for unmarked even palindromes. Does deleting the marker from your transitions preserve determinism?
中 设计识别 $\{w\#w^R:w\in\{0,1\}^*\}$ 的 DPDA。对比无分隔符的偶回文 NPDA，判断把读分隔符改为空移后是否仍确定。
提 对同一栈顶，既能继续压入又能空移切段，会发生什么？
Hint Let the marker switch phases without modifying the stack. Check conflicts with input moves if it is erased.
图 01 → 压成 10Z → 读 # 换段 → 逐个匹配 1、0 → 到底
解 初态 p 对每个 $x\in\{0,1\}$ 和栈顶 $U\in\{0,1,Z\}$，把 U 替为 xU 并留在 p。初栈为 Z。读 # 时保持栈顶进入 r。r 读 x 且顶为 x 时弹出该位，见 Z 只允许空移到无出口终态 f 并保持 Z。其他情况无转移。输入必须耗尽，单独的 # 也能接受。
将 p 上的 # 边改为空边可猜偶回文中点，成功路径在正确位置切换。此时相同 p、U 既有读 0 或 1 的边，又有空移，破坏 DPDA 的确定性条件。这只说明这台改造机器不确定。
EN Push each pre-marker symbol in p and switch to r on # without changing the top. In r pop an equal input symbol and take an empty move to the sole exitless final state on Z. Require exhaustion. Replacing # by an empty move guesses a midpoint but conflicts with the input moves from p on the same top.

## Sp07-5 | 07 | NPDA 设计 | 2 | 0 | 奇数长度时中心怎样消耗 | Guessing a single central bit | | 4
Build an NPDA for odd-length binary palindromes without a marker. Explain why guessing the center by an empty move accepts the wrong parity. Test 0, 010 and 0110.
中 设计识别无分隔符奇长度二进制回文的 NPDA。说明用纯空移猜中点会怎样改变奇偶性，并测试 0、010 和 0110。
提 正中间的一位没有配对。把它读掉时，栈应发生什么？
Hint Either push the current bit or consume it as the center without pushing it.
图 010 → 压入 0 → 读 1 作中心 → 匹配 0 → 接受
图 0110 → 若两侧等长 → 总长度必须为奇数 → 拒绝
解 初栈为 Z。在压栈态 p，读任一位 x、顶为 $U\in\{0,1,Z\}$，有两个选择。其一用 xU 替换 U 并留 p，其二读掉 x 但保持 U，转入匹配态 r。r 只能读等于栈顶的位并弹出，见底符 Z 可空移进无出口终态。
成功路径若先压 k 位，就恰有一位作中心，再匹配 k 位，且两侧互为反转。任意奇回文选择真实中心即可成功。0 直接作中心，010 按图可行，0110 长度为偶数不行。改为空移切换会变成 $2k$ 位。
EN From p on x either push x or consume x as the unstacked center and switch to r. In r match and pop equal bits, then move to a final state at the bottom. Each successful run reads $k+1+k$ bits with mirrored sides. Thus 0 and 010 pass, while 0110 fails. An empty phase switch would recognize even palindromes.

## Sp07-6 | 07 | 文法模拟 | 2 | 10 | 入栈顺序和最左推导 | Keeping the leftmost variable on top | | 5
Convert $S\to aSB\mid b,\ B\to c$ into a one-working-state NPDA accepting by empty stack, with S initially on the stack. Trace aabcc. How should an implementation push individual symbols if its last push becomes the top?
中 将 $S\to aSB\mid b,\ B\to c$ 变成只有一个工作状态、初栈为 S、按空栈接受的 NPDA。逐步运行 aabcc，说明实体栈逐个压入的顺序。
提 转移消费右部第一个字母，栈只留下未处理的变量串。分清数学记号与实际 push 调用顺序。
Hint The residual variables must be read from the stack in left-to-right derivation order.
图 S → 读 a 后 SB → 再读 a 后 SBB → 读 b 后 BB → 两个 c 后空
解 栈顶在左。三条转移在同一工作态内完成。读 a 且顶 S 时替换为 SB，读 b 且顶 S 时弹 S，读 c 且顶 B 时弹 B。其余未定义。每一步恰模拟一条最左规则，因该规则的首终结符已经读走，栈里只需保留接下来要展开的变量。
输入和栈的对应依次为 $(aabcc,S),(abcc,SB),(bcc,SBB),(cc,BB),(c,B),(\lambda,\lambda)$。两者同时为空，接受。实际逐个 push 时要先放 B，再放 S，才能让 S 在顶。若逆序会提前要求 c。
EN With the top at the left, replace S by SB on a, pop S on b and pop B on c, always staying in the same state. The stacks are S, SB, SBB, BB, B and empty. The remaining stack is precisely the unexpanded suffix of the leftmost derivation. Push B first and S last in a last-in-first-out implementation.


## Sp07-7 | 07 | 机器转文法 | 3 | 0 | 中间状态为什么要枚举 | The intermediate state in a stack grammar | | 6
An empty-stack PDA has states p,q. Its transitions are $(p,a,Z)\to(p,XZ)$, $(p,b,X)\to(q,\lambda)$, $(q,c,Z)\to(q,\lambda)$. Start with Z in p. Use variables $[iAj]$ to derive a grammar and state its language.
中 初态 p、初栈 Z，机器共有 p、q 两态，按空栈接受。全部规则为 $(p,a,Z)\to(p,XZ)$、$(p,b,X)\to(q,\lambda)$、$(q,c,Z)\to(q,\lambda)$。用三元变量 $[iAj]$ 构造文法并求语言。
提 第一条转移留下 XZ，清掉 X 以后是什么状态？先把两种可能都写出来。
Hint A variable removes one stack symbol without touching the suffix. Split the job after X is removed.
图 p 读 a 得 XZ → 读 b 清 X 到 q → 读 c 清 Z 到 q → abc
解 $[iAj]$ 表示从 i 出发刚好清掉栈顶 A、到 j 且不动下方栈的输入串。令 $S\to[pZp]\mid[pZq]$。对每个 $j\in\{p,q\}$ 加 $[pZj]\to a[pXp][pZj]\mid a[pXq][qZj]$，两支分别假定清 X 后到 p 或 q。
两条弹栈给出 $[pXq]\to b,[qZq]\to c$。变量 $[pXp]$ 和 $[qZp]$ 均无出口，所有以它们为必要孩子的分支都不能完成。唯一有效推导为 $S\Rightarrow[pZq]\Rightarrow a[pXq][qZq]\Rightarrow^*abc$，所以 $L=\{abc\}$。
EN Let $[iAj]$ remove just A while going from i to j. Start with either $[pZp]$ or $[pZq]$. For each j use $[pZj]\to a[pXp][pZj]\mid a[pXq][qZj]$. The pops give $[pXq]\to b$ and $[qZq]\to c$. Only the split through q with final q succeeds, so the language is $\{abc\}$.

## Sp07-8 | 07 | 确定性 | 2 | 0 | 同样的输入标签一定冲突吗 | Conflicts depend on the top | | 7
At p the only transitions are $(a,Z)\to(p,XZ)$, $(a,X)\to(p,XX)$, $(b,X)\to(r,\lambda)$ and $(\lambda,Z)\to(f,Z)$. Identify every violation of DPDA determinism. Would replacing the last input label by a fresh end marker fix it?
中 p 只有四条边，分别是 $(a,Z)\to(p,XZ)$、$(a,X)\to(p,XX)$、$(b,X)\to(r,\lambda)$、$(\lambda,Z)\to(f,Z)$。哪些组合违反 DPDA 确定性？把最后一条的空移改为读取新结束标记能否修复？
提 按当前状态和栈顶分组，再查同一输入多目标以及空移竞争。
Hint Compare transitions only within a fixed state and stack-top pair. An empty move competes even with a distinct input symbol.
图 顶为 X → a 与 b 分属两个输入 → 无冲突
图 顶为 Z → 可空移又可读 a → 冲突
解 第一条和第二条虽然都读 a，栈顶条件却分别是 Z 与 X，不会同时可用。第二条和第三条都要求 X，但输入不同。唯一冲突出现在第一条和第四条，相同的 p、Z 下空移可以抢在 a 之前执行。
若把空移改成读新符号 #，并约定输入以 # 结束，这四条边满足确定性条件。是否识别与原机相应的语言还要检查完整机器与结束约定，不能只根据局部无冲突下结论。
EN The only conflict is the a move and the empty move at $(p,Z)$. Equal input labels with different stack tops do not conflict. A fresh end marker replaces the empty move with a distinct consuming label and removes this local conflict, subject to the new input convention.

## Sp07-9 | 07 | DPDA 设计 | 3 | 10 | 相等时一定不能提前接受 | Strict surplus with no marker | | 7
Construct a final-state DPDA for $\{a^ib^j:i>j\ge0\}$, without an input end marker. Test a, ab, aab and aaba. Give all moves in shorthand.
中 为 $\{a^ib^j:i>j\ge0\}$ 构造按终态接受、无结束标记的 DPDA。列出全部转移，测试 a、ab、aab 和 aaba。
提 读完最后一个与 b 抵消的 a 时，机器要立即知道是否刚好相等。可把第一枚 a 特殊标记。
Hint Mark the first a differently. Popping that marker is precisely the moment equality is reached.
图 第一个 a 压 D → 其余 a 压 X → b 先弹 X → 一旦弹 D 转拒绝
解 初态 s 非终，p、r 为终态，d 是无出口非终态。左侧为栈顶。s 读 a 将 Z 换为 DZ 到 p。p 读 a 对 $Y\in\{D,X\}$ 将 Y 换为 XY 并留 p。p 或 r 读 b 见 X 就弹掉到 r，见 D 就弹掉到 d。无其他转移。
p 表示尚未见 b 且至少有一个 a，r 表示已在 b 段且仍有剩余。d 到达等量，继续读也不会再允许 a，因此无需出边。a 接受，ab 到 d 拒绝，aab 留 D 在 r 接受，aaba 在 r 不能读 a。空串停在 s 拒绝。
EN From nonfinal s on a replace Z by DZ and enter final p. In p push X on each further a. In p or final r, b pops X to r or D to a dead nonfinal state. There are no other moves. Popping D means equality. Thus a and aab pass, ab and aaba fail. No empty move or duplicate transition occurs.

## Sp08-1 | 08 | 量词 | 2 | 0 | 一个坏切法能推出什么 | One bad decomposition | | 2
For $L=\{a^nb^n:n\ge0\}$, a student pumps a piece containing only a's and claims L is not context-free. Diagnose the error. For every sufficiently long member give a valid five-part decomposition that pumps correctly.
中 给定 $L=\{a^nb^n:n\ge0\}$，有人只泵 a 就破坏等量，从而断言 L 不是 CFL。解释错误，并给每个足够长的成员串一个能成功泵的五段分解。
提 把两段可重复片段分别放在交界两侧，允许中间片段为空。
Hint The lemma promises one good split. Pick one a and one b next to the boundary.
图 aⁿbⁿ → 窗口取 ab → 各重复 i 次 → 两边同为 n−1+i
解 CFL 泵引理的次序是给定足够长的成员后，存在一个合法分解，使所有次数都成功。反证必须击败每个合法分解。只针对一段全是 a 的切法，仍可能有别的切法保住等量。
取泵长 2。任意 $n\ge1$ 令 $u=a^{n-1},v=a,x=\lambda,y=b,z=b^{n-1}$，有 $|vxy|=2,|vy|=2$，泵到 i 后为 $a^{n-1+i}b^{n-1+i}$。要正面证明它是 CFL，直接给 $S\to aSb\mid\lambda$ 即可。
EN One failing split cannot refute an existential split. With bound 2 choose $u=a^{n-1},v=a,x=\lambda,y=b,z=b^{n-1}$. Pumping keeps both counts $n-1+i$ equal. The grammar $S\to aSb\mid\lambda$ proves context-freeness independently.

## Sp08-2 | 08 | 泵引理 | 3 | 20 | 中间隔着整整一段 | Crossed equalities | | 2
Prove that $L=\{a^ib^jc^id^j:i,j\ge1\}$ is not context-free. Cover all legal locations of the pumping window, including pieces that straddle a boundary.
中 证明 $L=\{a^ib^jc^id^j:i,j\ge1\}$ 不是 CFL。覆盖所有合法泵窗口位置，也要处理被泵片段本身跨界的情况。
提 若取四段都长 p，窗口能同时碰到配对的两段吗？选择一个不会制造字母倒序的泵次数。
Hint Pump down. Each symbol whose count decreases has a matched partner completely outside the window.
图 四段各 p → 窗口至多碰相邻两段 → 删除 v、y → 至少一边变短，远端不变
解 假设是 CFL，取泵长 p 和 $w=a^pb^pc^pd^p$。任取合法分解 $uvxyz$，$|vxy|\le p$，$|vy|\ge1$。要同时碰到 a 与 c，至少得包含一个 a、整段 p 个 b、一个 c，长度至少 $p+2$。同时碰到 b 与 d 同理。因此窗口不能同时碰到 a 与 c，也不能同时碰到 b 与 d。
取 $i_{\rm pump}=0$。删除 v、y 不改变残留字母的相对顺序，即使某段被泵片段跨界也一样。至少一个字符被删。若它为 a 或 c，这一对仅一侧数量下降。若为 b 或 d，则另一对仅一侧下降。整段消失也违反正长度要求。
每一种合法分解都被同一个泵次数破坏，和引理要求存在好分解矛盾，故 L 非 CFL。若题目把配对改成最外对最外、最内对最内，窗口就可同时碰内层两侧，原证明不能照搬。
EN Suppose a pumping length p exists and take $a^pb^pc^pd^p$. Every legal window of length at most p misses at least one side of each pair a,c and b,d, because touching both needs at least $p+2$ positions. Delete both pumped pieces. At least one letter count drops, its partner is unchanged, and deletion preserves order even across a boundary. This contradicts the equalities for every split. Thus L is not context-free.

## Sp08-3 | 08 | 反证 | 3 | 0 | 最长与最短可差三，怎样选泵次数 | A fixed tolerance | | 2
Prove that the ordered triples $a^ib^jc^k$ with nonnegative exponents and $\max(i,j,k)-\min(i,j,k)\le3$ do not form a context-free language.
中 给定所有满足 $\max(i,j,k)-\min(i,j,k)\le3$ 的 $a^ib^jc^k$，其中指数都是非负整数。证明这个有容差的语言不是 CFL。
提 只多泵一次可能没有超出容差。让至少一个增长的字母多出四份。
Hint Keep one block untouched and increase another by at least four. If order breaks, membership already fails.
图 三段初始等长 → 至少一段不变 → v、y 改成五份 → 某段至少多四个
解 假设有泵长 p，选 $w=a^pb^pc^p$。每个长度不超过 p 的窗口最多碰相邻两段，至少一种字母完全不变。又由于 $|vy|\ge1$，至少一种字母会随泵次数增加。
取泵指数 5，即在原有一份之外再添四份。若新串不再按 a、b、c 排列，已经失败。若仍有序，一种字母仍有 p 个，另一种至少 $p+4$ 个，最大值与最小值之差至少 4，超过 3。所有分解都不行。
EN Start with $a^pb^pc^p$. A legal window leaves one letter count fixed and the nonempty pumped pieces increase another. Choosing exponent 5 adds at least four letters of one kind. Either order fails or the spread is at least four. Both violate membership for every legal split.


## Sp08-4 | 08 | 泵引理 | 3 | 20 | 多项式相邻值之间的空隙 | A unary polynomial gap | | 3
Show that $L=\{a^{n(n+1)}:n\ge0\}$ is not context-free using the CFL pumping lemma. Would the same proof work for lengths $5n+2$? Justify your comparison.
中 用 CFL 泵引理证明 $L=\{a^{n(n+1)}:n\ge0\}$ 不是 CFL，并说明长度改成 $5n+2$ 后同样证明是否可用。
提 计算 $f(n+1)-f(n)$，再用泵窗口给增长量一个上界。第二问可以先找表达式。
Hint Compare the size of the next gap with the maximum length added by one extra copy of v and y together.
图 取 n=p → 当前长 p(p+1) → 下一合法长度多 2p+2
图 多泵一次 → 最多只多 p → 落在空隙中
解 反设 L 是 CFL，令泵长为正整数 p。取 $n=p$，$N=p(p+1)$，则 $a^N$ 是长度至少 p 的成员。对每个合法分解 $uvxyz$，令 $d=|v|+|y|$。非空条件给 $d\ge1$，两段都在长度至多 p 的窗口中，故 $d\le p$。
泵指数取 2，新长度是 $N+d$。下一个合法长度为 $(p+1)(p+2)=N+2p+2$。函数在非负整数上严格递增，且 $N<N+d<N+2p+2$，所以不可能是另一合法值。矛盾覆盖每个分解，包括其中一段为空的情况。
若改成 $5n+2$，间距恒为 5，不能保证比任意泵长大。实际该语言由 $aa(aaaaa)^*$ 表示，已经正则，当然也是 CFL。
EN Let p be the pumping bound and take $N=p(p+1)$. For every legal split, $1\le d=|v|+|y|\le p$. Pumping twice gives length $N+d$, strictly between consecutive admissible values N and $N+2p+2$. This contradiction proves non-context-freeness. The progression $5n+2$ has a constant gap and is regular by $aa(aaaaa)^*$.

## Sp08-5 | 08 | 线性语言 | 3 | 0 | 两段独立的括号对 | Two independent matched pairs | | 4
Use the linear-language pumping condition $|uvyz|\le p, |vy|>0$ on $w=uvxyz$ to show that $\{a^nb^nc^md^m:n,m\ge0\}$ is not linear. Also give a CFG for it.
中 对 $w=uvxyz$，利用线性语言泵条件 $|uvyz|\le p,\ |vy|>0$ 证明 $\{a^nb^nc^md^m:n,m\ge0\}$ 非线性，再给出一部 CFG。
提 该上界约束的是两端外壳。若四段都长 p，v 和 y 各自只能位于什么地方？
Hint The left outside piece uv and the right outside piece yz are short. The middle blocks are protected.
图 v 只含 a 或为空 → 中间 b、c 不变 → y 只含 d 或为空
图 删去 v 与 y → 至少一对失衡 → 排除线性文法
解 设语言线性，取 $w=a^pb^pc^pd^p$。因 $|uv|\le p$ 与 $|yz|\le p$，v 只可能含 a，y 只可能含 d。两者至少有一个非空。取泵指数零，b、c 数量仍为 p，a 或 d 至少一侧下降，必破坏一组相等条件。
它仍由 $S\to AB,\ A\to aAb\mid\lambda,\ B\to cBd\mid\lambda$ 生成。第一条有两个变量，不是线性规则。单凭这部文法的外形不能断定语言非线性，所以前面的引理论证不可少。
EN For $a^pb^pc^pd^p$ the outer length bound forces v to consist of a's and y of d's, allowing either to be empty but not both. Pumping down changes at least one exterior count while both interior counts remain p. The language is nevertheless context-free via $S\to AB$, $A\to aAb\mid\lambda$, $B\to cBd\mid\lambda$.

## Sp08-6 | 08 | 闭包构造 | 2 | 0 | 星闭包的空串该交给谁 | Concatenating zero or more balanced blocks | | 5
Give a CFG for $(\{a^nb^n:n\ge1\}\cup\{c\})^*$. Explain whether abcaabb, aabbab and aab are members.
中 为 $(\{a^nb^n:n\ge1\}\cup\{c\})^*$ 构造 CFG，判断 abcaabb、aabbab 和 aab 是否属于它。
提 开始符管块数。块内若允许空串，会不会导致同一串被插入任意多个空块？
Hint Keep blocks nonempty and let the outer repetition stop. Check total counts as a necessary condition.
图 abcaabb → ab、c、aabb → 三个合法块
图 aabbab → aabb、ab → 两个合法块
图 aab → 总数不等 → 不可分块
解 设 $S\to AS\mid cS\mid\lambda,\ A\to aAb\mid ab$。每次 S 递归在左侧追加一个完整的非空块，最后以空串结束。任意有限块序列都能依次选择相应分支，零块也有推导。
$abcaabb=ab\cdot c\cdot aabb$，$aabbab=aabb\cdot ab$，前两串都是成员。第三串总共两个 a、一个 b，每种允许块对两字母的贡献都相等，连接仍相等，因此不可能。若 A 也可空，语言不会增加，但可不断插空块，导致多余推导。
EN Use $S\to AS\mid cS\mid\lambda$ and $A\to aAb\mid ab$. These rules append any finite sequence of legal blocks. The decompositions are ab,c,aabb and aabb,ab. The last word aab has unequal total counts, impossible in every concatenation.

## Sp08-7 | 08 | 闭包证明 | 2 | 10 | 一台栈机和一个三状态计数器 | A stack plus a residue | | 6
Show that $L=\{w\in\{a,b\}^*:\#a=\#b,\ \#a\equiv1\bmod 3\}$ is context-free. Describe product transitions including empty moves, and decide ab, baab and aaaabbbb.
中 字母表为 $\{a,b\}$，允许任意排列，同时要求 $\#a=\#b$ 且 $\#a\equiv1\bmod 3$。证明它是 CFL，说明乘积机读字符与空移时分别怎样同步，并测试 ab、baab、aaaabbbb。
提 等量由栈处理，余数交给有限控制。空移不能偷偷改变余数。
Hint Combine a cancellation PDA with a three-state DFA. Decide exactly when both machines may accept.
图 ab → 等量，a 余 1 → 接受
图 baab → 等量，a 余 2 → 拒绝
图 aaaabbbb → 等量，a 余 1 → 接受
解 等量语言可用 $S\to aSbS\mid bSaS\mid\lambda$ 生成。对非空等量串，按首次回到净差零的位置分出第一对和剩余后缀，递归即得。取一台对应的终态接受 NPDA，记其状态为 q。另用余数 $r\in\{0,1,2\}$，初始为 0。
每条原转移把 q 变为 t 时照抄栈操作。若读 a，状态对从 $(q,r)$ 变到 $(t,(r+1)\bmod3)$。读 b 或空移则到 $(t,r)$。输入耗尽后，原状态为终态且余数为 1 才接受。这样读任意前缀时左分量和栈精确模拟原机，右分量始终等于 a 数量的余数。
图中用抵消法具体实现左机。栈中 A 和 B 永远不会同时出现，同类压入、异类抵消，回到栈底就说明两种字母等量。从 $r_1$ 空移入 f 后无法再读字符，所以提前转去 f 不会导致误收。这就是 CFL 与正则语言的交。三个样例各有 1、2、4 个 a，且都等量，因此依次接受、拒绝、接受。
EN The balanced language has grammar $S\to aSbS\mid bSaS\mid\lambda$. Pair an equivalent final-state PDA with a residue in $\{0,1,2\}$ initially zero. Copy each stack move and increment the residue modulo three exactly on a, leaving it unchanged on b and empty moves. Require both a final PDA state and residue one after exhaustion. The examples have 1,2,4 a's, hence pass, fail, pass.

## Sp08-8 | 08 | 闭包反例 | 3 | 0 | 如果差集总能保住 CFL | Difference and complementation | | 5
Prove that context-free languages are not closed under difference of two CFLs. Then prove that subtracting a regular language from a CFL is safe.
中 证明两个 CFL 作差未必是 CFL，再说明 CFL 减去正则语言为何仍是 CFL。
提 假定任意差都可行，令左边取全集。第二问只需对右边取补。
Hint Full difference closure gives complement relative to the fixed alphabet, then intersection by De Morgan's identity.
图 假设任意作差 → 全集减去 L → 得补 → 并与补推出交 → 矛盾
图 右边为正则 → 先对右边取补 → 再与左边 CFL 取交
解 固定同一字母表。若任意两个 CFL 作差仍为 CFL，取左边 $\Sigma^*$ 便得补封闭。再用 $A\cap B=\overline{\overline A\cup\overline B}$ 和并封闭可得交封闭。
取 $A=\{a^nb^nc^k:n,k\ge0\},B=\{a^kb^nc^n:n,k\ge0\}$，各自只需约束一对，相交却是三段等长。取 $a^pb^pc^p$ 时任何泵窗口够不到三段，泵下至少一段减少且一段不动，故交集非 CFL，矛盾。
若减去的是正则 R，则 $L\setminus R=L\cap\overline R$，补集仍正则，CFL 与正则相交仍为 CFL，得证。
EN Closure under arbitrary difference would give complement by $\Sigma^*\setminus L$, then intersection by union and De Morgan. The CFLs with the first or last pair of ordered blocks equal intersect in the non-CFL $\{a^nb^nc^n\}$. For regular R, however, $L\setminus R=L\cap\overline R$ is context-free because regular languages are closed under complement.

## Sp08-9 | 08 | 判定算法 | 2 | 0 | 存不存在末尾是 01 的串 | Emptiness after a suffix filter | | 7
Given a CFG G over $\{0,1\}$, decide whether every word of $L(G)$ ends in 01. Handle the empty language and a grammar that generates the empty word. Explain why your algorithm halts.
中 给定二进制 CFG G，判断 $L(G)$ 中的每个串是否都以 01 结尾。处理空语言和含空串的语言，并证明算法终止。
提 先寻找一个违反条件的反例。与一个正则过滤器取交后，还需要哪种判定算法？
Hint Search for a word outside the suffix language. A CFG emptiness test can check all lengths at once.
图 末尾 01 的 DFA → 补全后取补 → 与原 CFL 相交 → 判交集是否为空
解 令 $R=(0+1)^*01$。由完整 DFA 取补得到所有不以 01 结尾的串。将 G 转为 NPDA，与这个 DFA 做乘积，再转回 CFG，得到 $L(G)\cap\overline R$ 的文法。
从能直接生成终结串的变量开始标记，反复加入有一条右部中所有变量都已标记的左部。变量有限，达到稳定时开始符未标记就说明无反例，回答是。转换均为有限构造，所以会停。
若原语言为空，没有反例，全称命题为真。若含空串，空串就在补集中，因此必答否。逐个长度测试而没有停止界不能保证在答案为是时停下。
EN Construct a DFA for the complement of $(0+1)^*01$, intersect with the PDA for G, and convert back to a CFG. Test emptiness by the finite productivity fixed point. Answer yes exactly when there is no counterexample. The empty language passes vacuously, while any grammar generating the empty word fails.


## Sp09-1 | 09 | 瞬时描述 | 1 | 0 | 最左端写完以后 | Stepping into the blank | | 1
Use a two-way infinite tape with blank B. The head starts on the first symbol of 10 in state p. Apply $\delta(p,1)=(q,0,L)$ and $\delta(q,B)=(r,1,R)$. Give the final tape and head position using the original first cell as position 0.
中 双向无限带的空白记 B。初始状态 p，输入 10，读头在第一个 1 上。依次执行 $\delta(p,1)=(q,0,L)$ 和 $\delta(q,B)=(r,1,R)$。原首格坐标为 0，写最终非空白区、状态及读头坐标。
提 第一步改写的格和第二步改写的格相邻。左移进入的空白格有实际坐标。
Hint Write before moving. The newly visited blank is at position −1.
图 初始 10 的首位 → 写 0 左移 → 在 −1 格写 1 → 回到 0 格
解 起初第 0、1 格为 1、0。第一步把第 0 格写成 0，左移至第 $-1$ 格，状态 q。该格原来是 B，第二步在那里写入 1，再向右回到第 0 格并进入 r。
非空白区从 $-1$ 至 1 依次是 100。读头看的是中间的 0，用状态插在所读字符前的写法为 $1r00$。若写成 r100，就把移动结果丢了。
EN After step one, cells 0 and 1 read 00 and the head is at −1 in q. Step two writes 1 there and moves right. Cells −1 through 1 read 100 and the final description is $1r00$, with the head at 0.

## Sp09-2 | 09 | 转移设计 | 2 | 10 | 重叠的两个 1 | An overlapping suffix | | 1
Give a deterministic TM with at most four states, including a single accepting state, that decides the binary words ending in 11. Use undefined transitions as halting rejection and keep the tape unchanged. Test 111 and 110.
中 最多四态，含一个接受态，设计判定二进制串是否以 11 结尾的确定型 TM。无转移按停机拒绝，纸带内容不变。测试 111 与 110。
提 见到 11 后未必读完，只在空白处做决定。第三个 1 应保留哪些信息？
Hint Track the trailing run, saturating at two. Accept only on the terminal blank.
图 111 → 初态、一个 1、至少两个、至少两个 → 遇空白接受
图 110 → 至少两个后读 0 → 清零 → 拒绝
解 用 $q_0,q_1,q_2$ 存尾部连续 1 的个数并封顶为 2，初态 $q_0$。每条列出的边原样写回并右移，f 为唯一终态。B 是空白，横线表示缺边。
| 状态 | 0 | 1 | B |
|---|---|---|---|
| $q_0$ | $q_0$ | $q_1$ | — |
| $q_1$ | $q_0$ | $q_2$ | — |
| $q_2$ | $q_0$ | $q_2$ | f |
读完任意前缀，0 都会清零，1 则使计数加一至多为 2，所以该状态含义一直保持。111 到 $q_2$ 后还留在 $q_2$，110 则回到 $q_0$。只有空白处决定接受，每一步都右移，有限输入必停，空串也正确拒绝。
EN Use $q_0,q_1,q_2$ and the accepting state f. From each working state, preserve the symbol and move right, resetting to $q_0$ on 0 and incrementing the subscript up to 2 on 1. Only $q_2$ has a blank transition, to f. All other missing moves reject. The scans of 111 and 110 end in $q_2$ and $q_0$ respectively, and all scans halt.

## Sp09-3 | 09 | 停机分析 | 2 | 0 | 状态重复和配置重复 | Repeated state or repeated configuration | | 2
Over the unary input alphabet $\{1\}$, machine A stays in p, moves right on 1 without changing it, and accepts on blank. Machine B moves right from p to q on 1 and moves left from q to p on either 1 or blank, preserving symbols. In p on blank, machine B accepts. Compare the runs on 111 and the empty string.
中 两台机器的输入字母表均为 $\{1\}$，都不改写纸带。A 在 p 读 1 就右移并留在 p。B 在 p 读 1 就右移进 q，在 q 读 1 或空白都左移回 p。两机在 p 读空白时均接受。比较它们在 111 和空串上的运行，解释何种重复足以证明确定机循环。
提 对比状态、头坐标与整条带的内容，三者要一起相同。
Hint Record each complete configuration after two moves. The same state with a different position need not be a loop.
图 A 在 111 上 → p 一直相同，坐标 0、1、2、3 → 接受
图 B 在 111 上 → p 在 0 → q 在 1 → p 在 0 → 重复
解 A 每次回 p 时头都前进了一格，第三个 1 之后读到空白并接受。B 两步后带未变、头回原位、状态也回 p，完整配置与初始相同。确定性保证此后的两步仍会重复，永不停止。
在空串上两者都一开始就在 p 读空白，均接受。两机作为识别器在本题字母表上的语言分别为 $1^*$ 与 $\{\lambda\}$，B 不是判定器。
EN A reaches blank after three advances and accepts. B repeats the entire initial configuration after two steps on 111, so determinism forces a loop. Both accept the empty word immediately. State repetition alone omits tape contents and head position.

## Sp09-4 | 09 | 机器设计 | 3 | 20 | 先验证分隔，再逐列比较 | Comparing equal copies | | 3
Design a deterministic single-tape decider for $\{w\#w:w\in\{0,1\}^*\}$. Use a finite list of scan phases, state the invariant, trace 01#01, and reject 01#10, 0#00 and strings with the wrong number of separators. Give a time bound.
中 用确定型单带机判定 $\{w\#w:w\in\{0,1\}^*\}$。列有限个扫描阶段，给不变量，追踪 01#01，解释如何拒绝 01#10、0#00 和分隔符数目错误的串。给出时间界。
提 右边要找最左侧未标记位。若从最右向左取，会把题目改成镜像。两边长度也需单独检查。
Hint Cross off the first unmarked symbol on both sides. Keep the current bit in the finite control and perform a final right-side check.
图 01#01 → X1#X1 → XX#XX → 两侧同时用尽 → 接受
图 01#10 → 首位 0 对 1 → 拒绝
图 0#00 → X#X0 → 右侧还有 0 → 拒绝
解 先从左端扫到空白，用两个状态区分没见过 # 和已见一个 #，遇第二个或到末尾仍没有就拒绝。归位到首格。工作符 X 与输入字符都不同。
每轮从左跳过 X。若看到 0 或 1，用状态记住它，改为 X，向右过 # 后跳过右侧 X。第一枚未标记位必须与所记位相同，否则拒绝，包括先遇空白。相同则也标 X，向左回到首格。若左侧跳 X 后直接看到 #，检查右侧是否只有 X 再到空白，若是接受，否则拒绝。
对 01#01，纸带先变成 X1#X1，再变成 XX#XX，最终接受。对 01#10，第一轮就发现左 0 对右 1。对 0#00，标成 X#X0 后右边还剩一个 0，最后一趟才能排除。
第 k 轮成功后，两边各自前 k 位被标记且原值逐位相同，其余顺序未动。故通过最后检查就意味着两个串完全相等。反过来相等的串每次检查都通过。# 表示两串都空，直接通过。每次成功至少消去一枚左字符，最多线性轮，每轮常数次全带扫描，长度 n 的最坏时间为 $O(n^2)$。
EN Validate exactly one separator by a full scan and rewind. From the left, skip X, remember the first remaining bit in the state, mark it X, cross # and skip X on the right. Require and mark the same bit there, then rewind. When the left side is exhausted, accept only if the right side is also exhausted. After k rounds both marked prefixes were equal. Thus 01#01 becomes X1#X1 then XX#XX. The other examples fail on the first mismatch or an extra right bit. Each round marks a new left bit, so the machine halts in $O(n^2)$ time.

## Sp09-5 | 09 | 函数计算 | 2 | 0 | 相加后一个 1 都不能多 | Unary addition with an offset | | 4
Encode n by $1^{n+1}$. On input $1^{m+1}0\,1^{n+1}$ leave exactly $1^{m+n+1}$, with the head on the first 1. Give a scan program and handle $m=n=0$.
中 用 $1^{n+1}$ 编码自然数 n。在 $1^{m+1}0\,1^{n+1}$ 上计算加法，只留下 $1^{m+n+1}$，读头回到第一枚 1。写扫描程序并检查 $m=n=0$。
提 先把分隔符 0 临时写成 1，再重新数一遍。与目标长度差几格？
Hint Replacing the separator by a 1 gives a contiguous run of length $m+n+3$.
图 101 → 111 → 删末两位 → 1 → 头回到首格
解 越过第一段，将唯一的 0 改成 1。此时连续的 1 有 $(m+1)+1+(n+1)=m+n+3$ 个。目标编码只要 $m+n+1$ 个，因此到右端空白后向左，连续擦掉最后两个 1。
再向左越过剩余的 1，遇左空白便向右一步停机。最小输入 101 也有三个格可用，擦去两个后剩一枚 1，正是零的编码。若只擦一位，就会把每个答案都算大一。
EN Turn the separator into 1, obtaining $m+n+3$ consecutive ones. Scan to the right end and erase the last two. Move left across the remaining run to blank, then step right and halt. For 101 this leaves one 1, the encoding of zero.

## Sp09-6 | 09 | 子程序 | 2 | 0 | 两个对的程序为什么接错 | A mismatched entry condition | | 5
On unary input $1^n$ with $n\ge1$, routine D leaves $1^{2n}$ and stops on the first blank to its right. Routine P expects the leftmost 1 and appends one 1, stopping on the new last 1. Compose them to leave $1^{2n+1}$ with the head at its leftmost 1. Specify both adapters.
中 一元输入 $1^n$，$n\ge1$。D 输出 $1^{2n}$ 后停在右边第一格空白。P 要从首位开始，追加一个 1 后停在新末位。如何衔接，才能输出 $1^{2n+1}$ 并停在首位？写出两段归位动作。
提 两次归位的初始格不同。第一次从空白开始，若直接“见空白停止”会怎样？
Hint Move left once before the first rewind. For the second rewind the head already scans a 1.
图 D 完成 → 右空白先左移 → 越过 1 到左空白再右移 → P 追加 → 再归位
解 D 停机出口改接到第一段归位状态。先左移一格进入连续的 1，再反复左移越过所有 1，读到空白时向右一格，进入 P 初态。若不做第一次左移，就会误把右空白当作左空白。
P 的出口已经在一个 1 上，直接沿 1 左扫到空白，再右移一次停机。两段适配均不改带，长度先变 $2n$ 再变 $2n+1$。例如 n 为 1 时从 1 得 11，归位后得 111，最后头在第一枚。
EN Redirect D's exit to a move left off the right blank. Rewind across 1's to the left blank and step right into P. After P, rewind directly from its new last 1 to the left blank and step right to halt. The adapters preserve the tape and enforce both entry and output contracts.

## Sp09-7 | 09 | 函数计算 | 3 | 15 | 删除每对中的第二枚 | Halving a unary integer | | 4
A natural n is encoded as $1^n0$, with trailing marker 0, including zero as 0. Give a single-tape procedure computing $1^{\lfloor n/2\rfloor}0$ in the original starting position. Erase all work marks and return the head to the first output symbol. Trace 111110 and test n equal to 0 and 1.
中 一元数 n 编成 $1^n0$，零的编码是 0。用单带机在原起点输出 $1^{\lfloor n/2\rfloor}0$，清理工作符并归位。展示 111110 的运行，检查 n 为 0、1 的情况。
提 临时处理过的格不能马上都擦成空白，否则归位和找尾标会失去边界。可在找到一对后再把左侧的一格变成确定的输出。
Hint Mark a completed pair with a survivor X and a discarded Y. Compact survivors leftward before erasing the suffix.
图 111110 → XYXYY0 → XXYYY0 → 110 → 头在最左侧
解 从左按两格一组扫描。每组先把第一枚 1 暂标 X，若下一格也是 1，写 Y 并继续。若下一格已是尾标 0，则退一格把孤立的 X 改为 Y，再回到 0。若开始新组时就读到 0，也结束这趟。此时每个完整对恰贡献一个 X。
反复从左到右扫，把相邻 YX 交换为 XY，整趟没有交换就停。交换用有限状态记住 Y 并查看右邻即可。每次都让一个 X 左移一格，逆序对数严格下降，故终止。最终带为 $X^{\lfloor n/2\rfloor}Y^{n-\lfloor n/2\rfloor}0$。
从右边先擦旧尾标，再向左连续擦 Y。遇到 X 或输入左侧的空白时，向右一格写新 0。再左扫将所有 X 改回 1，遇左空白右移一步停机。n 为 5 时两对外加一枚孤位，输出 110。n 为 0 时擦掉旧标后左边已空，仍在原格写回 0。n 为 1 时 Y 也被擦掉，结果同样为 0。
EN Label each complete pair XY, converting a lone final X to Y. Exactly $\lfloor n/2\rfloor$ X's remain. Repeatedly swap adjacent YX into XY until a full pass makes no swap. Each swap decreases the inversion count. Erase the old marker and the trailing Y's from right to left, place 0 just after the X's, restore X to 1 while rewinding and step right from the left blank. The trace is 111110, XYXYY0, XXYYY0, 110. Inputs 0 and 10 both yield 0 in the original first cell.

## Sp09-8 | 09 | 截断减法 | 2 | 0 | 缩到零后还要留下尾标 | Saturating at zero | | 6
The input is $1^n0$ at the original leftmost cell. Compute $1^{\max(n-3,0)}0$ and restore the head. Describe how the control avoids moving the output to the left of its original start.
中 输入为 $1^n0$。在原起点输出 $1^{\max(n-3,0)}0$ 并把读头归位。说明怎样避免 n 不足 3 时把新尾标写到起点左侧。
提 读到第一个左空白就停止删除。擦掉旧尾标后，删了几个 1 可以放在有限状态中。
Hint Count at most three erased 1's in the control. Stop early on the blank immediately left of the original data.
图 110 → 擦 0 → 擦两枚 1 后遇左空白 → 右移写 0
图 111110 → 擦尾标和三枚 1 → 余两枚 → 110
解 扫到 0，擦为 B 并向左。用状态记已删数量，初值零。若不足三且当前是 1，擦掉、向左并增加计数。达到三或读到 B 时停止删除。当前格一定是最后一个保留的 1，或原输入正左侧的空白。
向右一格写 0，再向左扫完剩余 1，至左空白后右移归位。恰删 $\min(n,3)$ 枚 1，故剩余 $n-\min(n,3)=\max(n-3,0)$。空白分支决定了零输入也不会越过原起点安放结果。
EN Erase the marker, then erase at most three 1's moving left. Stop on the first left blank or after three deletions. The head now scans the last retained 1 or the blank just left of the original start. Step right to write 0 and rewind to the first output cell. Exactly $\min(n,3)$ ones were removed.


## Sp10-1 | 10 | 模型模拟 | 2 | 0 | 原地不动怎样拆成两步 | Eliminating stationary moves | | 1
The simulated tape alphabet is $\{0,1,B\}$. Replace $\delta(p,0)=(q,1,S)$, where S means stay, by moves using only L and R. Count the new transition entries and explain the blank case.
中 带字母表为 $\{0,1,B\}$，B 代表空白。把 $\delta(p,0)=(q,1,S)$ 的原地动作拆成只有左右移动的动作。数出新转移表项，解释右邻为空白时怎么办。
提 多走出去的一格可能是未访问过的空白，也可能是已有的 0、1。必须原样保留。
Hint Use a fresh transient state and a return transition for every possible neighbor.
图 p 读 0 → 写 1 右移到 t → 保留右邻内容 → 左移到 q
解 用新状态 t，令 $\delta(p,0)=(t,1,R)$，并对 $x\in\{0,1,B\}$ 令 $\delta(t,x)=(q,x,L)$。这四个表项替掉旧的一项，表项净增三项，模拟一次需执行两步。
若右邻恰为空白也必须有返回边，否则在原本合法的输入末端会错误停机。回到 q 时头位置与原来相同，邻格未改，原格已是 1，配置完全一致。
EN Introduce t. Write 1 and move right from p to t, then on each of 0,1,B write the neighbor back unchanged and move left to q. Four entries replace one, a net increase of three. The blank case is needed at the used boundary.

## Sp10-2 | 10 | 折带模拟 | 2 | 0 | 镜像轨道上的左右 | Crossing the folded origin | | 2
Store logical coordinate $i\ge0$ on the upper track at column i and coordinate $-j-1$ on the lower track at column $j\ge0$. Starting at logical 1 simulate L,L,L,R,R. List track and physical column after each move.
中 逻辑坐标 $i\ge0$ 存在上轨第 i 列，坐标 $-j-1$ 存在下轨第 $j\ge0$ 列。从逻辑坐标 1 模拟 L、L、L、R、R，写每一步的轨道和物理列。
提 0 到 −1 只需换轨。负半轴继续向左意味着物理列号增加。
Hint Columns zero on the two tracks encode adjacent but distinct logical cells.
图 上 1 → 上 0 → 下 0 → 下 1 → 下 0 → 上 0
解 逻辑位置依次为 $1,0,-1,-2,-1,0$，对应上轨 1、上轨 0、下轨 0、下轨 1、下轨 0、上轨 0。把负坐标 i 按 $-i-1$ 映入下轨，于是两次过原点分别从上 0 变到下 0 和从下 0 变到上 0。其余步沿所在轨移动，负半轴方向与列号增长方向相反。
轨道选择可记在控制状态，列 0 可加专用边界标志。若物理机器不允许原地换轨，先向右再向左回到同列，同时改变轨道状态即可。
EN The logical sequence is $1,0,-1,-2,-1,0$. Its encodings are upper 1, upper 0, lower 0, lower 1, lower 0, upper 0. Crossing the origin changes tracks at column zero. A right-left detour implements a stationary switch when needed.

## Sp10-3 | 10 | 多带模拟 | 3 | 10 | 先读完旧值再更新 | One step on two tapes | | 3
A two-tape TM on old symbols (0,1) writes (1,0) and moves (R,L). Describe a one-tape simulation with independent head marks. What if both heads originally have the same column? Bound the total time of full-scan simulation for t steps on input of length n.
中 双带机对旧读数 (0,1) 同时写入 (1,0)，两头分别右移、左移。用有独立头标的单带模拟，处理同列和边界。输入长 n 时给出全扫描模拟 t 步的总时间界。
提 一个物理列要能同时容纳两条轨道各自的头标志。每次扫描长度取决于输入和至今走过的步数。
Hint Read both old symbols before updating. Allow one mark per track, even if the marks share a column.
图 收集旧值 0、1 → 查同一条规则 → 写 1、0 → 分轨移动标志
解 用一格存两轨字符和两个独立标志位。一次扫描收集两个标记处的旧字符并用有限控制保存，查出模拟动作。再扫描把第一轨旧头格写成 1、第二轨旧头格写成 0，并把两个头标分别移向右邻和左邻。可先用临时标记记录新头，最后统一改成正常标记，避免刚移出的头又在同一趟被处理。
若同列，该列原有两个标记，两轨内容独立更新。若有头越过已表示区域，先扩一列空白。每步只需常数趟扫描，第 i 步已用宽度为 $O(n+i+1)$，其中 n 来自输入，每步至多在两端各扩一格。累加时 $\sum_{i=1}^{t}(n+i+1)=t(n+1)+t(t+1)/2$，故模拟开销为 $O(t(n+t))$，另有初始编码 $O(n+1)$。当 $t\ge n$ 且 $t\ge1$ 时可写成 $O(t^2)$。
EN Encode each column with both tape symbols and independent head flags. Collect both old reads before selecting the rule, then update the two tracks and shift the flags right and left, using pending flags if necessary. Both marks can coexist, and blank columns can be added at an edge. A constant number of scans at step i costs $O(n+i+1)$, giving $O(t(n+t))$ after $O(n+1)$ initialization.

## Sp10-4 | 10 | 非确定模拟 | 2 | 0 | 最左分支永远不返回 | Finding a finite accepting branch | | 4
The root has two children. Its left subtree is an infinite chain, with exactly one child per node. Its right subtree has an accepting node at depth four from the root. Branching is at most three. Explain a simulation that guarantees finding acceptance, bound nodes through depth four, and discuss rejection when no branch accepts.
中 根有两个孩子，左孩子开始一条无限单链，右子树在距根深度 4 处有接受节点，最大分支数为 3。说明如何保证找到，给出访问节点上界，并说明无接受节点时能否保证拒绝停机。
提 根的深度为 0。只要所有较浅层加起来有限，有限深度的节点就会被处理。
Hint Explore complete levels. Distinguish a recognizer from a decider when the tree is infinite.
图 第 0 层根 → 逐层展开 → 深度 4 不会被左支挡住 → 接受
解 用队列放配置，取队首，若接受则结束，否则把全部一步后继入队尾。深度 k 至多 $3^k$ 个节点，所以深度 0 至 4 至多 $1+3+9+27+81=121$ 个。这是宽松上界，利用根仅两支且左侧为链还能收紧为 $1+4+(1+3+9+27)=45$ 个。
若没有接受节点且队列最终清空，就能拒绝。若仍有无限链，队列可能永远不空，只保证识别。左优先深搜在本题会一直沿左链，碰不到右侧的接受节点。
EN Breadth-first exploration processes all configurations through depth four in at most $1+3+9+27+81=121$ visits. With the stated root and chain the bound tightens to 45. A finite exhausted tree permits rejection, but a nonaccepting infinite tree may run forever. Left-first depth-first search can miss the accepting branch.

## Sp10-5 | 10 | 机器编码 | 2 | 0 | 连在一起的数字怎样拆开 | Decoding transition fields | | 5
Encode each positive integer k by $1^k$ and separate fields by a single 0, with 00 between transitions. A rule has five fields in order current state, read, next state, write, direction. Decode 1101011101101 and explain why allowing zero as an empty field creates a problem.
中 正整数 k 编成 $1^k$，字段用一个 0 分隔，转移用两个 0 分隔。五个字段依次是现态、读值、次态、写值、方向。解码 1101011101101，说明允许空字段的风险。
提 数每段连续 1。若中间字段为空，它两边的单个 0 会拼成什么？
Hint Check run lengths and the distinction between a field separator and a rule separator.
图 11、1、111、11、1 → 2、1、3、2、1 → 一条五字段转移
解 在单 0 处切开可得 11、1、111、11、1，故整数序列为 $(2,1,3,2,1)$。若约定方向 1 代表左移，就是状态 2 读符号 1，切到状态 3，写符号 2，向左移。
若把整数零写为空串，一个内层空字段会让两个单分隔符合并成 00，与规则边界的局部记号冲突。把非负整数 k 改为 $1^{k+1}$ 保证每段非空，再由解码器减一，就能恢复原有分隔方式。
EN The five runs have lengths $(2,1,3,2,1)$. If direction 1 means left, the transition reads 1 in state 2, writes 2, moves left and enters state 3. An empty field creates adjacent zeros that look like a rule separator. Encode nonnegative k by $1^{k+1}$ to preserve nonempty fields.

## Sp10-6 | 10 | 枚举 | 2 | 0 | 用一条编号公式找回所在层 | Ranking natural pairs | | 6
Enumerate pairs of nonnegative integers by increasing sum, then by increasing first coordinate, using zero-based ranks. Find the rank of (2,3), invert rank 17 and prove the correspondence is bijective.
中 非负整数对先按和、再按第一坐标升序排列，从第 0 项开始。求 (2,3) 的编号和第 17 项，并证明一一对应。
提 和为 s 的层有 s+1 个位置。先数前面的整层，再加本层偏移。
Hint The first rank on diagonal s is the s-th triangular number.
图 和为 5 → 之前有 1+2+3+4+5 项 → 从 15 开始 → 偏移 2 得 17
解 对 $(i,j)$ 令 $s=i+j$。和小于 s 的各层共有 $1+2+\cdots+s=s(s+1)/2$ 项，本层第一坐标由 0 开始，所以编号 $r=s(s+1)/2+i$。代入 $(2,3)$ 得 $15+2=17$。
给 r，找唯一的 $s$ 使 $s(s+1)/2\le r<(s+1)(s+2)/2$，再令 $i=r-s(s+1)/2,\ j=s-i$。区间首尾相接且严格递增至无穷，保证存在且唯一。17 落在 15 与 21 之间，反求 $(2,3)$。
EN Put $s=i+j$. The rank is $s(s+1)/2+i$ because the earlier diagonals contain exactly that triangular number of pairs. The disjoint consecutive intervals $[s(s+1)/2,(s+1)(s+2)/2)$ cover all nonnegative ranks. Subtract the interval start to recover i, then take $j=s-i$. Rank 17 and pair (2,3) correspond.

## Sp10-7 | 10 | 对角化 | 3 | 15 | 只取无限子集还能对角化吗 | Diagonalizing among infinite subsets | | 7
Prove that the collection of infinite subsets of $\mathbb N=\{0,1,\ldots\}$ is uncountable. Explain the gap in using only $D=\{i:i\notin A_i\}$. Contrast with the collection of finite subsets.
中 证明 $\mathbb N=\{0,1,\ldots\}$ 的所有无限子集不能列完。指出仅取 $D=\{i:i\notin A_i\}$ 的证明为什么还差一步，并比较所有有限子集。
提 预留一整类互不干扰的位置保证无限，再用另一类位置逐行制造不同。
Hint Force every odd number into the new set. Use the even positions for diagonal disagreement.
图 所有奇数先入新集合 → 第 i 行看 2i → 该位反着选 → 无限且与每一行不同
解 若全部无限子集可列为 $A_0,A_1,\ldots$，普通对角集合可能是有限的，甚至当每行都含本行编号时就是空集。漏掉一个有限集合与这份清单的目标不矛盾。
改取 $D=\{2i+1:i\ge0\}\cup\{2i:2i\notin A_i\}$。所有奇数都在 D 中，所以 D 一定无限。对任意 k，$2k\in D$ 当且仅当 $2k\notin A_k$，故 $D\ne A_k$。如果 D 也在清单中，取它的行号便得矛盾。
有限子集 F 可编码为 $\sum_{i\in F}2^i$，因为二进制各位唯一，空集编码为零。每个自然数也只有有限个置一位，反向给出有限子集，故这一族可数无穷。
EN The ordinary diagonal might be finite, hence outside the claimed list for an irrelevant reason. Instead take all odd numbers and include each $2i$ exactly when $2i\notin A_i$. The resulting infinite set differs from every row i at position $2i$. Finite sets correspond bijectively to natural numbers by the finite binary sum $\sum_{i\in F}2^i$.

## Sp10-8 | 10 | 空间有界 | 2 | 0 | 有限配置数意味着什么 | A finite configuration graph | | 8
A deterministic LBA uses exactly n marked-off writable cells, n positive, with q states, g possible symbols per cell and one head always within the interval. Bound the number of configurations. Evaluate the bound for $n=4,q=5,g=3$. How would you decide acceptance for a nondeterministic variant?
中 确定型 LBA 有 q 个状态，正好使用 $n>0$ 个可写格，每格可写 g 种符号，一个头始终在区间内。求配置数上界，代入 $n=4,q=5,g=3$，并说明非确定版本如何判断是否接受。
提 分别数带内容、读头位置和控制状态。非确定时某一条路径绕圈不代表所有路径都失败。
Hint Count complete configurations. For a nondeterministic machine, search for reachability rather than following one branch.
图 每格 3 选 1 → 四格共 81 种 → 乘 4 个头位和 5 个状态 → 1620
解 n 个格各有 g 种取值，带内容至多 $g^n$ 种。再乘 n 种头位置与 q 种控制状态，得到 $qng^n$。代入为 $5\cdot4\cdot3^4=1620$。若还有只读边界格可站立，必须另计，本题明确头留在内部。
确定机若在这么多个不同配置之后还继续且未停，下一配置必与之前某个重复，可判循环。非确定机把配置作为节点、转移作为边，广搜并记录访问过的配置。能到接受节点即答是，否则有限图搜索结束后答否。线性空间没有保证运行时间也线性。
EN The product of q states, n positions and $g^n$ tape contents bounds the number by $qng^n=1620$. In a deterministic run a repeated nonhalting configuration forces a loop. For the nondeterministic machine search the finite configuration graph with a visited set. Accept iff some final configuration is reachable.


## Sp11-1 | 11 | 交错模拟 | 2 | 0 | 第七个输入何时轮到第五步 | A fair enumeration schedule | | 2
An enumerator gives one simulation step to each of the first t words in round t, starting at round 1. The seventh input is accepted at its fifth step. In which round is it printed? How many steps have been allocated in total by the end of that round if completed jobs receive idle slots?
中 从第 1 轮开始，第 t 轮给前 t 个输入各分一步。第七个输入在自己的第五步接受。求输出轮次和该轮结束前分配过的总步数，已完成任务也保留空槽。
提 第七轮已经执行了它的第一步。总槽数要把之前每轮的长度加起来。
Hint The first step occurs in round seven, not the round after it.
图 第 7 轮第 1 步 → 第 8 至 10 轮再走 3 步 → 第 11 轮输出
解 第 i 个输入在第 i 轮首次分得一步，到第 t 轮共得到 $t-i+1$ 步。代入 $t-7+1=5$ 得 $t=11$。第 11 轮结束时分配总槽数为 $1+\cdots+11=11\cdot12/2=66$，并非第七个输入独占了 66 步。
任何固定的输入编号 i 和有限接受时间 k 都给出有限的 $i+k-1$，故不会因第一台模拟一直不返回而漏掉其他成员。
EN Input i has received $t-i+1$ steps by round t. With i equal to 7, its fifth step falls in round 11. The schedule allocates $11\cdot12/2=66$ total slots by then. Any finite witness of length k on input i appears by round $i+k-1$.

## Sp11-2 | 11 | 识别与判定 | 2 | 0 | 两边的证据怎样合成答案 | Running two recognizers | | 1
A recognizes L and B recognizes its complement. Neither is guaranteed to halt on nonmembers. Construct a decider and state what changes if B recognizes only a proper subset of the complement.
中 A 识别 L，B 识别其补集，二者在各自非成员上都不保证停。构造判定器，再讨论 B 只识别补集真子集的情形。
提 必须等到一边明确接受。若两个识别语言之间还留有空隙，谁负责给出肯定证据？
Hint Fairly alternate steps and ask whether the two acceptance sets cover all inputs.
图 同时启动 → A 接受则答是 → B 接受则答否 → 恰有一方最终接受
解 两台各保留独立配置，轮流推进还没有停下的模拟。A 一旦接受就答是，B 一旦接受就答否。任一输入恰属于两个语言中的一个，因此对应机器会在有限步接受，答案唯一且正确。显式拒绝的分支可以停用。
若 B 只覆盖真子集，取一个不在 L 且也不在 $L(B)$ 的输入。两台都可能一直不接受，原程序就无法保证停机。由这样的 B 不能推出 L 不可判定，只能说当前证据不足以保证算法有效。
EN Dovetail A and B. Accept when A accepts and reject when B accepts. Exact complements guarantee that exactly one acceptance eventually occurs. If B misses some element outside L, neither simulation must accept that input, so this construction loses its halting guarantee.

## Sp12-1 | 12 | 归约 | 3 | 0 | 一旦写下指定符号 | Ever writing a special mark | | 3
Prove undecidable the following question. On a blank tape, does the given machine ever write a designated fresh mark X? The simulator may encode its work symbols using an alphabet that excludes X.
中 问给定机器从空带开始是否曾写下指定新符号 X。允许用不含 X 的字母表编码所有模拟符号。用归约证明不可判定。
提 不能让初始化或工作带本身误写 X。让目标事件只在原机停下时触发。
Hint Reserve X exclusively for a new transition on detecting either kind of halt.
图 给定 M 与 w → 构造空带机先写编码 → 模拟 M(w) → 仅停机时写 X
解 从停机问题归约。给 $(M,w)$，有效生成一台空带启动的 N。它写入 w 的编码并归位，然后逐步模拟 M。所有编码与临时符号均避开 X，包括原 M 自己可能使用的同名字母。
若检测到模拟机接受、显式拒绝或按约定缺边停机，N 执行一次写 X 并停止。若原机不停，N 永远只模拟，不会写 X。故 $M(w)$ 停机当且仅当 N 曾写 X。若目标可判定，就能先生成 N 再询问，解决停机问题，矛盾。
EN Map $(M,w)$ to a blank-tape simulator N using only symbols other than X. Write X in a dedicated transition exactly when the simulated computation halts, regardless of acceptance or rejection. This effective mapping preserves both answers, so a decider for writing X would decide halting.

## Sp12-2 | 12 | 可计算性 | 3 | 0 | 只求松上界也不行 | A loose computable timeout | | 5
For a fixed tape alphabet sufficient for universal simulation, suppose a total computable function $g(n)$ bounds the blank-tape running time of every halting n-state TM, but may wildly overestimate it. Derive a contradiction. Would a bound only for machines already certified to halt on every input have the same consequence?
中 固定一个足以模拟任意机器的带字母表。假设全可计算函数 $g(n)$ 给出了所有会在空带停机的 n 状态机的空带运行时间上界，允许高估。说明矛盾。若仅覆盖已证明对所有输入都停机的机器，原反证能否直接套用？
提 反证不需要精确最大值，却需要能把任意一台待判机器送入测试。区分“会在空带停”和“已经有全停证明”。
Hint A timeout decides arbitrary blank-tape halting only if it covers every positive instance being tested.
图 读状态数 n → 算 g(n) → 检查初始配置与前 g(n) 步 → 得停机判定器
解 即使固定带字母表，空带停机仍不可判定。给定 $(M,w)$，可把输入 w 写入新机的有限控制，让新机从空带写出它再模拟 M，所需符号均可用定长块编码。这样空带停机就能回答原问题。
对任意给定的这种机器，数状态得 n。先检查起始配置，然后最多模拟 $g(n)$ 步。若见停机就答是，否则若它未来会停，耗时就会超过已保证的上界，矛盾，所以答否。这个程序总停且正确，违反空带停机不可判定性。
只对已认证子类保证时，任意待测机器可能在空带上停机却没有全输入停机证明。超时后不能断定它永远不停。这说明同一个直接论证失去前提，并没有证明某个特定认证体系必有这样的界。
EN Count states and simulate through $g(n)$ steps, including the initial configuration. A halt gives yes. Otherwise the assumed upper bound rules out every later halt, deciding blank-tape halting, a contradiction. A guarantee only for a certified subclass need not cover every positive instance, so the same direct timeout argument fails.

## Sp14-1 | 14 | 多项式归约 | 2 | 0 | 把独立集换成补集 | Independent sets and vertex covers | | 3
Reduce Independent Set with threshold k to Vertex Cover on a simple undirected graph, $0\le k\le |V|$. Prove both directions and describe a certificate for Vertex Cover.
中 简单无向图 $G=(V,E)$ 给定，$0\le k\le|V|$。把大小至少 k 的独立集问题归约到大小至多某个界的顶点覆盖问题。论证双向并给出顶点覆盖的证书与核验方法。
提 一条边的两个端点能同时留在独立集里吗？取补以后它至少撞到哪个集合？
Hint Complement the chosen vertices inside the same graph. Track the inequality when subtracting from the vertex count.
图 至少 k 个互不邻接的点 → 其余点至多 n−k → 每条边至少有一个端点在其余点中
解 令 $n=|V|$，输出同图 G 和界 $n-k$。若 I 独立且 $|I|\ge k$，任一边不能两端都在 I，所以至少一端在 $V\setminus I$，它是大小至多 $n-k$ 的覆盖。
反向若 C 覆盖每条边且 $|C|\le n-k$，补集内没有完整边，故是独立集且大小至少 k。映射只复制图并做整数减法，多项式时间。证书可为 n 位选择向量，先数置一数是否过界，再逐边检查至少一端置一即可。
EN Map $(G,k)$ to $(G,|V|-k)$. No edge lies within an independent set iff every edge meets its complement. The size inequalities reverse on complementation. The transformation is polynomial. Verify a vertex-cover bit vector by counting selected vertices and testing both endpoints of every edge.

## Sp14-2 | 14 | 解的恢复 | 3 | 0 | 从可行性到一条回路 | Recovering a Hamiltonian cycle | | 5
Given a polynomial-time oracle answering whether a simple undirected graph has a Hamiltonian cycle, recover one using at most $|E|+1$ oracle calls, or report none. Justify why the remaining graph is exactly a cycle on success.
中 给定判断简单无向图中是否存在 Hamilton 回路的多项式时间黑箱。至多调用 $|E|+1$ 次，恢复一条回路或说明无解。解释成功时为何剩下的图恰好是一条回路。
提 依次试删每条边。若一条边当前不得不保留，以后继续删边能让它重新变得多余吗？
Hint Maintain existence. A graph obtained later by deletions cannot acquire a cycle that was absent earlier.
图 先问原图 → 逐边试删 → 删后有解就永久删除 → 最终每条保留边都必需
解 先问 G，若否就停止。若是，按固定次序对原图每条边 e 试问当前图删 e 后是否还有解。有就永久删掉，否则恢复 e。每轮后至少留一条 Hamilton 回路，且每条原边只试一次。
一条保留下来的边 e 在测试时属于当时所有可行回路。以后只删边，无法新增一条绕开 e 的回路。最终任取一条仍存在的回路 H，每条保留边都在 H 中，H 的每条边当然也都保留，故剩余图恰为 H。沿相邻边走一圈即可输出。调用次数至多 $1+|E|$。
EN Query the original graph once. If feasible, try deleting each edge and keep the deletion exactly when feasibility remains. Every edge that survives was necessary at its test, and later deletions cannot create a cycle avoiding it. The final graph still has a Hamiltonian cycle and every remaining edge belongs to it, so traversing it recovers the answer in at most $|E|+1$ calls.


## Sp03-5 | 03 | 状态设计 | 2 | 0 | 读到半块时能不能接受 | Completing a codeword | | 3
Construct a minimal complete DFA over $\{a,b\}$ for $(a+ba)^*$. Give the shortest rejected word and distinguish every pair of states.
中 在 $\{a,b\}$ 上为 $(a+ba)^*$ 构造最小完整 DFA。列出最短拒绝串，用后缀区分每对状态。
提 块可以是单个 a 或一个 ba。早先读过 b 后，下一枚若是 b，后面还能补救吗？
Hint A prefix is at a block boundary, waiting for a after b, or already invalid.
图 块边界 E → 读 b → 等 a 的 P → 读 a 回 E
图 P 再读 b → 两个 b 相邻 → 陷阱 D
解 E 表示完整块的边界，既是初态也是唯一终态。E 读 a 留在 E，读 b 到 P。P 读 a 回 E，读 b 到 D。D 两边都回到自己。每一步都在按 a 或 ba 的唯一切法接下去，所以接受路径和完整分块一一对应。
空串接受，b 是最短拒绝串。三态都可达，分别由空串、b、bb 进入。空串能区分 E 与另外两态，后缀 a 能区分 P 与 D，因此三态最少。
EN Use a final start E, pending P and dead D. Their target pairs on a,b are $(E,P),(E,D),(D,D)$. The shortest rejection is b. The empty suffix separates E from P and D, and a separates P from D. All states are reachable, proving minimality.

## Sp12-3 | 12 | 交错模拟 | 3 | 0 | 至少两个不同输入会停机 | Two distinct witnesses | | 4
For machines over a nonempty alphabet let H be the set of descriptions of machines halting on at least two distinct input words. Prove H recognizable but undecidable. Can its complement be recognizable?
中 机器的输入字母表非空，H 由那些至少在两个不同输入上停机的机器编码组成。证明 H 可识别但不可判定，再判断补集能否被识别。
提 交错模拟要记录成功的输入下标，不能把同一个停机事件算两次。归约时让新机忽略自己的输入。
Hint Record distinct halted indices. A simulator that ignores its own input can halt everywhere or nowhere.
图 交错模拟 → 记录停机下标 → 满两个就接受
图 固定 M 和 w → 造 N 总是运行 M(w) → 全部停或全部不停
解 按长度和字典序列出所有输入，第 t 轮给前 t 个输入各推进一步，逐个记录曾经停机的输入下标。接受与拒绝都算停机，集合里出现两个不同下标就接受。若确有两个见证，二者都在有限轮内出现。
由停机问题归约。给定 $(M,w)$，造 N 对任意输入都模拟 $M(w)$，在模拟停机时停机。若原机停机，N 在所有输入上停，非空字母表至少有两个不同串。否则 N 在任何输入上也不停。故判定 H 会判定停机问题，矛盾。若补集也可识别，正反两边交错即可判定 H，同样矛盾。
EN Dovetail on all inputs and record the indices of halted simulations, counting both kinds of halt. Accept when two distinct indices have appeared. For undecidability, ignore the new input and run $M(w)$. The resulting machine halts everywhere iff the given computation halts and nowhere otherwise. A recognizer for the complement would combine with the first one to decide H, impossible.

## Sp12-4 | 12 | 归约 | 3 | 0 | 一种输入必拒绝，另一种未必 | Rejection is not nonacceptance | | 4
Let R be the descriptions of binary-input TMs that explicitly reject at least one word and loop on at least one other word. Prove R undecidable by mapping from the complement of the halting problem. Ensure that a simulated rejection never looks like divergence.
中 R 由二进制输入图灵机的编码组成，要求机器至少明确拒绝一个串，并在另一个串上无限运行。从停机问题的补集归约证明 R 不可判定。要确保被模拟机器拒绝时不会被当作发散。
提 用空串提供固定的拒绝见证，全部非空串则做同一件事。模拟机的接受和拒绝都应触发同一种停机结果。
Hint Reject the empty word unconditionally. On a nonempty input simulate M on w and accept on either kind of halt.
图 空串 → 总是明确拒绝
图 非空串 → 若模拟停机就接受 → 否则一直运行
解 不停机问题不可判定，否则对其判定结果取反便得到停机判定器。对给定合法输入 $(M,w)$，有效生成一台 N。若输入为空串，N 立即明确拒绝。若非空，运行 $M(w)$，只要模拟结束就接受，无论是原机接受还是拒绝。
若 M 不停机，空串给拒绝见证，串 0 给无限运行见证，N 属于 R。若 M 停机，N 在所有输入上都停，因而不属于 R。这是双向等价且构造本身不运行模拟，归约成立。全程若需处理非法编码，可先验格式并按所定全集把它映向相应固定实例。
EN Reject the empty word. On every nonempty word simulate $M(w)$ and accept after any halt. If the simulation diverges, the empty word witnesses rejection and 0 witnesses divergence. If it halts, every input halts, so the machine is outside R. The construction is effective and maps nonhalting to R. Therefore R is undecidable.
