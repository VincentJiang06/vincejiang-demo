## F25-II1 | 01 | 事实短答 | 1 | 2 | Dartmouth 会议是哪一年 | Dating the Dartmouth meeting | Sp01-1 | 1
Give the year in which the Dartmouth meeting associated with the birth of artificial intelligence as a research field took place.
中 被视为人工智能学科诞生标志的 Dartmouth 会议实际在哪一年举行？
提 注意问题中的事件是会议举行。把这个时间点与更早的计算机智能讨论、后来深度学习的突破分开。
Hint Match the date to the summer meeting itself. The question is about a research field becoming established.
图 讨论机器能否思考 → Dartmouth 夏季研究会议 → AI 成为明确的研究议题
解 **1956 年。** 题目给出的定位词是 Dartmouth 和会议举行。若只问年份，答 1956 即可。若还要求解释意义，可以补一句，这次夏季会议让人工智能作为一项有明确名称和共同问题的研究计划聚集起研究者。
EN The Dartmouth summer research meeting took place in **1956**.

## F25-II2 | 01 | 应用短答 | 1 | 6 | 如何把三个领域写成三个可检验的实例 | Three AI applications with concrete examples | Sp01-1 | 1
Give three distinct application fields of artificial intelligence. For each field, describe one specific application.
中 写出三个不同的人工智能应用领域，每个领域配一个具体实例。
提 每一行写清楚系统收到什么、交付什么。在同一个领域列三个近义任务容易丢掉“不同领域”这一要求。
Hint Use one field per line and name an input and an observable output for each example.
图 医学影像 → 输入影像 → 输出待复核的区域轮廓
图 人机交互 → 用户点击 → 更新选中物体的掩膜
图 移动机器人 → 地图与目标位置 → 一条可行路线
解 **一个领域加一个动作。** 例如医学影像分析中，分割模型在给定图像上标出目标结构的像素范围，供专业人员复核。这是逐像素输出。
人机交互中，用户在照片上的物体内外各点一下，交互分割系统按提示修正选区。这里具体说明了人的反馈如何改变结果。
移动机器人中，仓库小车把当前地图、起点和货架位置交给规划器，得到避开封闭通道的路线。写“深度学习、机器学习、搜索”只列了方法，缺少实际场景。
EN Medical imaging — segment an anatomical structure in an image for human review. Human–computer interaction — refine an image selection using user clicks. Robotics — plan a collision-free route from a warehouse robot's current location to a target shelf on a known map.

## F25-II3 | 01 | 指标计算 | 1 | 2 | 召回率的分母里有哪些样本 | Recall from four confusion counts | Sp01-4 | 4
A binary classifier produces 27 true positives, 5 false positives, 3 false negatives and 65 true negatives. Compute recall (sensitivity). Give the formula and show the substitution.
中 二分类器有 27 个真阳性、5 个假阳性、3 个假阴性、65 个真阴性。列式并代入，求召回率，也称灵敏度。
提 把每个格子还原为一对真实类别和预测类别。先只留下真实为正的那一组，再问其中判对多少。
Hint Select the actual positives before counting the correctly detected ones. Watch which error belongs in that population.
图 真实正类 30 → 找回 27 → 漏掉 3 → 召回率 90%
图 预测为正 32 → 真正为正 27 → 这组分母对应精确率
解 **分母由真实标签决定。** TP 是真实为正且被找回的个数，FN 是真实为正却漏掉的个数，两格合起来才是所有实际正例。召回率回答“原本为正的样本中找回了几成”。
$$\operatorname{Recall}=\frac{TP}{TP+FN}=\frac{27}{27+3}=\frac{27}{30}=0.90.$$
也就是每 30 个真实正例中找回 27 个，召回率为 **90%**。假阳性 5 个全来自真实负类。如果把 5 放进分母，得到的 $27/32$ 是被报告为正的样本中有多少是真的，对应 precision。
EN The actual-positive population is $TP+FN=27+3=30$. Recall is the fraction of this population correctly detected, $TP/(TP+FN)=27/30=0.90$, or **90%**.

## F25-II4 | 06 | 反向传播 | 1 | 4 | 乘法节点的梯度为什么要交换 | Backpropagation through an addition and a product | Sp06-3 | 3
A computation graph first forms $q=x+y$ and then $f=qz$. At $x=3$, $y=-8$ and $z=2$, use backpropagation to find $\partial f/\partial x$ and $\partial f/\partial z$.
中 计算图先做 $q=x+y$，再算 $f=qz$。给定 $x=3,y=-8,z=2$，用反向传播求输出对 x 和 z 的偏导。
提 加法节点要缓存结果，乘法节点求某条输入边的局部导数时会用到另一条边的值。先写前向值，再沿箭头反走。
Hint Cache the sum. At a multiplication gate the local derivative with respect to one input is the other input.
图 x = 3 与 y = −8 → q = −5 → 乘 z = 2 → f = −10
图 上游梯度 1 → 传给 q 时乘 2 → 传给 x 时乘 1 → 得 2
图 上游梯度 1 → 传给 z 时乘 q → 得 −5
解 **前向。** $q=3+(-8)=-5$，所以 $f=(-5)\times2=-10$。这是函数值，反传的起点则是输出对自身的导数 1。
**反向。** 在乘法节点固定 $z$，让 $q$ 增加一小点，输出的变化是它的 $z$ 倍，因此 $\partial f/\partial q=z=2$。固定 $q$ 后改变 $z$，相同道理给出 $\partial f/\partial z=q=-5$。
最后过加法节点，$\partial q/\partial x=1$。链式法则把同一条路上的变化比相乘，所以 $\partial f/\partial x=(\partial f/\partial q)(\partial q/\partial x)=2\times1=2$。自检时让 $z$ 增加 0.1，输出应减少 0.5，正好符合负导数。
EN Forward, $q=-5$ and $f=-10$. Start the reverse pass with unit upstream gradient. Multiplication sends $z=2$ to q and $q=-5$ to z. Addition passes its incoming gradient unchanged, hence $\partial f/\partial x=2$ and $\partial f/\partial z=-5$.

## F25-II5 | 05 | 聚类演算 | 2 | 6 | 两次合并同高，树要怎么画 | Ties in a single-linkage dendrogram | Sp05-4 | 4
Start with five singleton clusters and the symmetric distance matrix below. Use agglomerative hierarchical clustering with single linkage. Give all merges and their distances (4 marks). Draw the dendrogram with merge distance on the vertical axis (2 marks).
|point|A|B|C|D|E|
|---|---|---|---|---|---|
|A|0|3|9|6|10|
|B|3|0|7|4|8|
|C|9|7|0|5|4|
|D|6|4|5|0|6|
|E|10|8|4|6|0|
中 依据上方对称距离矩阵，从 A、B、C、D、E 各自成簇开始，按 single linkage 做自底向上层次聚类。写出每一步合并及距离（4 分），并绘制以合并距离为纵轴的树状图（2 分）。
提 合并两簇后，逐列取较小距离。若两对候选没有共用簇且同为最小值，先算其中一对以后，检查另一对是否仍保留原高度。
Hint Update a merged cluster's distance to every survivor by taking a minimum. Distinguish a tie in height from an enforced order.
图 高度 3 合并 A、B → 高度 4 把 D 接到 AB → 同在高度 4 合并 C、E → 高度 5 合并两大簇
解 **合并准则。** 对簇 $U,V$，单链接距离 $d(U,V)=\min_{u\in U,v\in V}d(u,v)$ 只看一对最近成员。合并以后，旧表里两行对应位置的较小者就给出了新距离。
**第一步。** 最小非对角项为 $d(A,B)=3$。合并成 AB 后，距离为 $d(AB,C)=\min(9,7)=7$，$d(AB,D)=\min(6,4)=4$，$d(AB,E)=\min(10,8)=8$。
|剩余簇|AB|C|D|E|
|---|---|---|---|---|
|AB|0|7|4|8|
|C|7|0|5|4|
|D|4|5|0|6|
|E|8|4|6|0|
**第二、三步。** AB 与 D、C 与 E 都在高度 4。若先合并 ABD，得到 $d(ABD,C)=\min(7,5)=5$、$d(ABD,E)=\min(8,6)=6$。C 与 E 的距离仍是 4，接着就合并 CE。两对互不重叠，先画 CE 也成立。
**最后一步。** $d(ABD,CE)=\min(5,6)=5$，最近的一对是 D 与 C。树上 AB 的横线画在 3，ABD 和 CE 两条横线都画在 4，根在 5。高度表达的是距离，不能为了表示先后把第二个 4 抬高。
EN Merge A and B at distance 3. Distances from AB to C,D,E are 7,4,8. Merge AB with D at 4 and C with E at 4, in either order. ABD has distances 5 and 6 to C and E, so its distance to CE is 5 via D–C. The dendrogram is $(((A,B)_3,D)_4,(C,E)_4)_5$, with both intermediate joins at the same height.

## F25-III1 | 04 | 间隔几何 | 3 | 5 | 同一条间隔线上为什么有零乘子的点 | A feature map and a degenerate SVM margin | Sp04-3 | 3
A robot's one-dimensional sensor gives positives $x_1=0,x_3=3,x_4=4$ and negative $x_2=1$. Map each observation into $(u,v)=\phi(x)=(x,(x-1)^2)$.
(a) [2 points] Compute and plot the four images. Find the hard-margin SVM decision line in this plane. (b) [2 points] Identify the support vectors. (c) [1 point] If a new negative observation $x_5=1.5$ is added, will the maximum-margin boundary change? Justify.
中 机器人传感器只有一维。正样本为 $x_1=0,x_3=3,x_4=4$，负样本为 $x_2=1$。映射为 $(u,v)=(x,(x-1)^2)$。
(a)（2 分） 求四个新坐标并作图，写最大间隔决策线。(b)（2 分） 指出支持向量。(c)（1 分） 新增负样本 $x_5=1.5$ 会改变间隔或决策线吗？说明理由。
提 先找两点之间最短的异类线段。试画垂直平分线，再检查所有点是否都位于两条平行支撑线以外或线上。
Hint Use the distance between opposite-class points as an upper bound on the total margin. Check every signed score, including the new one.
图 映射到平面 → 最近异类点 (0,1) 与 (1,0) → 中垂线 v = u
图 两侧 v − u = ±1 → 旧点分数 1、−1、1、5 → 新负点分数 −1.25
解 **(a) 用距离上界证明最优。** 横轴取 $u=x$，纵轴取 $v=(x-1)^2$。看最近的一对异类点 $(0,1)$ 和 $(1,0)$。它们的连线方向为 $(-1,1)$，中点 $(0.5,0.5)$，中垂线可写成 $f(u,v)=v-u=0$。
|样本|标签|映射坐标|$f$|$yf$|
|---|---|---|---|---|
|1|+1|(0,1)|1|1|
|2|−1|(1,0)|−1|1|
|3|+1|(3,4)|1|1|
|4|+1|(4,9)|5|5|
每行都满足规范约束 $yf\ge1$，因此支撑线 $f=\pm1$ 可行。法向量 $w=(-1,1)$ 长为 $\sqrt2$，总带宽 $2/\lVert w\rVert=\sqrt2$。两条支撑线要把两个异类点隔在外侧，其间距至多是这对点的欧氏距离 $\sqrt2$。已经达到上界，所以最优。
**(b) 说明采用哪个定义。** 按几何图，正侧的 1、3 和负侧的 2 都贴面。若题目按对偶系数严格为正来定义支持向量，则只有 1 和 2。这个数据恰好出现退化。
为什么 3 可以贴面却不承担权重？4 严格在带外，故 $\alpha_4=0$。类别平衡给 $\alpha_2=\alpha_1+\alpha_3$。用 $w=\sum_i\alpha_i y_i\phi(x_i)$ 的两个坐标可得 $3\alpha_3-\alpha_2=-1$ 和 $\alpha_1+4\alpha_3=1$。联立得到 $\alpha_3=0$、$\alpha_1=\alpha_2=1$。
**(c) 检查新约束。** 新点映到 $(1.5,0.25)$，分数为 $-1.25$，乘上负标签得到 1.25，仍有余量。旧解满足全部新约束，原来那对点给出的宽度上界也还在，所以决策线和带宽都不变。
EN (a) The mapped points are (0,1), (1,0), (3,4), (4,9). The score $f=v-u$ gives 1,−1,1,5. Its supporting lines $v-u=\pm1$ enclose width $\sqrt2$, equal to the distance between opposite points 1 and 2, so the separator $v=u$ is optimal.
(b) Points 1 and 3 lie on the positive margin and 2 on the negative margin. Under the strict positive-multiplier convention, only 1 and 2 are support vectors. The dual solution is $(1,1,0,0)$, so point 3 is a degenerate margin point.
(c) The new negative maps to (1.5,0.25). Its functional margin is $yf=1.25>1$, corresponding to a signed geometric distance of $1.25/\sqrt2$ from the decision line. The old optimum stays feasible and the same upper bound applies.

## F25-III2 | 06 | 反向传播 | 3 | 10 | 跳连改变输出，是否也改变这条边的梯度 | Updating a hidden weight in a residual network | Sp06-4 | 4
Let $i_1=2,i_2=-1$. The weight $w_{jk}$ goes from input $i_j$ to preactivation $h_k$ for $j,k\in\{1,2\}$. In order, $(w_{11},w_{12},w_{21},w_{22})=(1,0.5,1,-1)$. Both hidden biases are zero.
Apply ReLU to $h_1,h_2$ to obtain $h_3,h_4$. Two identity paths give $h_5=h_3+i_1$ and $h_6=h_4+i_2$. The linear output is $o_1=w_{51}h_5+w_{61}h_6+b_3$, with $w_{51}=w_{61}=1,b_3=0$. Target $t_1=2$.
(a) [2 points] Find the preactivations, activations, residual sums and output. (b) [5 points] For $L=\tfrac12(t_1-o_1)^2$, compute the loss, gradient for $w_{12}$ and its updated value at learning rate 0.1. (c) [3 points] Should all trainable weights and biases be initialized to zero? Explain using gradients.
中 输入 $i_1=2,i_2=-1$。$w_{jk}$ 从输入 j 连到预激活 k，四条边 $(w_{11},w_{12},w_{21},w_{22})=(1,0.5,1,-1)$。隐藏偏置为零。$h_1,h_2$ 过 ReLU 得 $h_3,h_4$，跳连后 $h_5=h_3+i_1,h_6=h_4+i_2$。线性输出为 $o_1=h_5+h_6$，两条输出权重都为 1，偏置为 0。目标 $t_1=2$。
(a)（2 分） 逐节点前向。(b)（5 分） 用 $L=\tfrac12(t_1-o_1)^2$ 求损失、$w_{12}$ 的梯度和学习率 0.1 下的新值。(c)（3 分） 能否把所有可学习权重与偏置都初始化为 0？从梯度解释。
提 先圈出 $w_{12}$ 的起点与终点。只把真正依赖这条边的路径放进链式法则。全零初始化的问题要考虑本题还保留了两条恒等边。
Hint Draw a path from the specified weight to the output. Distinguish the input used on that edge from the input added by the skip. Check what survives zero initialization.
图 两个预激活 1、2 → 两个 ReLU 都开 → 加输入得到 3、1 → 输出 4
图 损失回传 2 → 输出权重 1 → 加法导数 1 → ReLU 导数 1 → 乘输入 2 得 4
解 **(a) 前向按终点收集边。** 第一列 $h_1=2\times1+(-1)\times1=1$。第二列 $h_2=2\times0.5+(-1)\times(-1)=2$。两项均为正，ReLU 的输出为 $h_3=1,h_4=2$。跳连之后 $h_5=1+2=3$、$h_6=2-1=1$。因此 $o_1=3+1=4$。
**(b) 沿唯一受影响的输出路径回去。** 损失 $L=\tfrac12(2-4)^2=2$。输出每增加一点，损失按 $o_1-t_1=2$ 倍的局部斜率上升。$w_{12}$ 连到的是 $h_2$，沿 $h_2\to h_4\to h_6\to o_1$ 传播。
$$\frac{\partial L}{\partial w_{12}}=(o_1-t_1)w_{61}\cdot1\cdot\mathbf{1}_{h_2>0}\cdot i_1=2\times1\times1\times1\times2=4.$$
加法的另一项是 $i_2$，与这条权重无关，其导数为零。跳连会影响前向结果和误差，但不会额外为该权重再添一条反传路径。梯度下降给 $w'_{12}=0.5-0.1\times4=0.1$。
只改这一条边复算，$h_2$ 降至 1.2，$o_1$ 降至 3.2，损失为 0.72。这个数是方向检查，题目要求的初始损失仍是 2。
**(c) 不建议全零。** 同构的隐藏单元若有相同输入、权重和上游梯度，就会做出一样的更新，无法分工。此网络还有一处具体障碍。输出权重若全为零，第一步回到隐藏分支的梯度乘上零。若 ReLU 在 0 的导数也约定为 0，隐藏单元会继续失活。但跳连保留了非零输入，输出层的权重和偏置仍可能更新，不能声称每一个梯度都为零。通常用合适尺度的随机权重打破对称，偏置可以单独置零。
EN (a) The hidden sums are $h_1=1,h_2=2$. ReLU gives $h_3=1,h_4=2$, followed by $h_5=3,h_6=1$ and $o_1=4$.
(b) $L=2$ and $\partial L/\partial o_1=2$. The path through $h_6,h_4,h_2$ contributes $2(1)(1)(1)(2)=4$. The skip input is constant with respect to this weight. Thus $w'_{12}=0.5-0.1(4)=0.1$.
(c) All-zero weights cause symmetry or blocked hidden gradients. Zero output weights initially block gradients into the hidden branches, and the common zero derivative at the ReLU kink can keep them inactive. Skip inputs can still yield nonzero output-layer gradients. Use randomized weights. Zero biases alone can be acceptable.

## F25-III3 | 06 | 网络构造 | 2 | 5 | 用两道阈值构造 XNOR | A fully connected XNOR network | Sp06-5 | 5
Design a fully connected network with two binary inputs, one hidden layer and one output for XNOR. It must give 1 on 00 and 11 and 0 on 01 and 10. Every non-input node applies $H(z)=1$ when $z\ge 0$ and 0 otherwise. Draw the network and specify every weight and bias.
中 设计两位输入、单隐层、单输出的全连接 XNOR 网络。00、11 输出 1，01、10 输出 0。所有非输入节点均按阈值判断，$z\ge 0$ 时为 1，其余为 0。画网络并标出每条边权和各节点偏置。
提 令 $s=x_1+x_2$。把“两个值相等”拆成两个互斥情况，各让一个隐藏节点负责，再把结果合并。
Hint Group the four input patterns by their number of ones. Use separate hidden tests for the two ends of the count range.
图 总数 s 为 0 → 第一个节点亮 → 输出 1
图 总数 s 为 1 → 两个节点都灭 → 输出 0
图 总数 s 为 2 → 第二个节点亮 → 输出 1
解 设 $H$ 为题给阈值函数。隐藏层分别检测全零和全一。取 $a=H(-x_1-x_2+0.5)$、$b=H(x_1+x_2-1.5)$。前者的分数只在 $s=0$ 时为正，后者只在 $s=2$ 时为正。输出取 $y=H(a+b-0.5)$，等价于两种情形取或。
|节点|来自第一个输入的权重|来自第二个输入的权重|偏置|
|---|---|---|---|
|a|−1|−1|0.5|
|b|1|1|−1.5|
|y（输入 a,b）|1|1|−0.5|
逐行核验，00 得 $(a,b)=(1,0)$，01、10 得 $(0,0)$，11 得 $(0,1)$。输出依次为 1、0、0、1。取半整数偏置可以让所有分数避开 0，保证不依赖等号属于哪一侧。
EN A 2–2–1 network suffices. Use hidden weights $(-1,-1)$ with bias 0.5 and $(1,1)$ with bias −1.5. The output weights are (1,1) with bias −0.5. The hidden pair detects 00 and 11 respectively, and the output computes their OR. In input order 00,01,10,11, the outputs are 1,0,0,1.

## F24-II1 | 07 | 结构辨析 | 2 | 5 | 为什么把输入直接加回来 | Local image features and an identity shortcut | Sp07-5 | 5
Explain why a CNN can outperform a traditional hand-crafted image recognition pipeline. In the shown block, x travels through two weight layers with a ReLU between them, while a second branch copies x unchanged. The two outputs are added and passed through ReLU. Identify this design and explain its value in very deep networks.
中 说明 CNN 在图像识别中可能优于手工特征方法的原因。图中一路把输入 x 依次送过权重层、ReLU、权重层，另一路原样传递 x。两路相加后再过 ReLU。识别结构并解释它如何帮助很深的网络训练。
提 先从一条边缘在图像的不同位置出现谈起，再写相加前后的函数。反向时检查恒等支路的局部导数。
Hint Think about reusing an edge detector at different locations. Write the expression just before the last activation and differentiate the identity path.
图 局部窗口 → 跨位置复用卷积核 → 多层组合边缘、纹理与物体部分
图 输入 x 分两路 → 学到的 F(x) 加回 x → ReLU → 输出
解 **先解释卷积的归纳偏置。** 图像里的邻近像素共同构成局部形状，同一图案又会出现在不同位置。局部连接让卷积核只关注一块区域，权重共享让同一个边缘检测器可以扫过整张图。堆叠后，浅层的边缘和纹理能被深层组合成部件。特征随识别目标共同学习，因而可能优于固定手工特征。
**再识图。** 这是带恒等捷径的 ResNet 残差块。记两层变换为 $F(x)$，相加得到 $s=F(x)+x$，块输出 $y=\operatorname{ReLU}(s)$。若已有特征足够好，主支路只需把修正量学到接近零。
反传时相加处对输入的雅可比为 $I+J_F$，其中 $I$ 就是恒等路径。即使主分支梯度很弱，也有更短的传递途径。末端 ReLU 仍会截断部分分量，因此严谨的说法是缓解深网优化和梯度传递困难。
EN Local receptive fields exploit nearby pixel structure, sharing filters reuses features across locations, and depth learns compositions from edges to object parts. The diagram is a ResNet block with $y=\operatorname{ReLU}(F(x)+x)$. A near-zero residual preserves useful features at the sum. Its Jacobian $I+J_F$ supplies a direct gradient path before the final gate and makes deep optimization easier.

## F24-II2 | 06 | 输出层诊断 | 2 | 4 | 为什么狗和非狗都判成狗 | A binary head with an unreachable negative class | Sp06-2 | 2
A dog-versus-non-dog classifier has one scalar logit z and returns $\hat y=\sigma(\operatorname{ReLU}(z))$. It predicts dog whenever $\hat y\ge0.5$. What problem follows from this design?
中 二分类网络输出一个实数 z，先做 ReLU 再做 sigmoid，结果大于或等于 0.5 就判为狗。该结构会产生什么问题？
提 把 z 分成负、零、正三种。重点看被压到零的输入经 sigmoid 以后恰好坐落在哪个阈值上。
Hint Split the real line at zero. Check where the sigmoid sends zero and which class owns equality at the threshold.
图 负分数 → ReLU 变成 0 → sigmoid 为 0.5 → 判为狗
图 正分数 → 保留正值 → sigmoid 大于 0.5 → 仍判为狗
解 ReLU 输出 $\max(0,z)\ge0$。sigmoid 随输入单调上升，且 $\sigma(0)=1/(1+1)=0.5$，故网络只能给出 $[0.5,1)$ 内的概率。阈值包含等号，所有输入都判为正类。
例如 $z=-3$ 直接送进 sigmoid 对应约 0.047 的正类概率，先过 ReLU 就变成 0.5。若测试集中有负例，所有负例都被误报。常见修复是直接对未截断的 z 做 sigmoid。只把阈值改成严格大于虽然改变判类，仍然把不同负分数挤在同一个输出上。
EN ReLU never returns a negative input to the sigmoid. Its minimum output probability is $\sigma(0)=0.5$. Equality counts as positive, so every image is classified as a dog. Use an unrestricted logit followed by sigmoid so that negative scores can yield probabilities below 0.5.

## F24-II3 | 01 | 应用短答 | 1 | 6 | 把方法换成场景和输出 | Naming three application areas | Sp01-1 | 1
Name three fields in which AI is applied. Give one specific use in each field.
中 给出三个人工智能应用领域，并为每个领域举一个具体用途。
提 可以从文本、视觉、决策三个不同的数据或任务环境取例。每例明确写出系统完成的任务。
Hint Choose distinct domains and name a concrete job a system performs in each.
图 语言处理 → 字幕自动翻译 → 另一种语言的文本
图 工业视觉 → 检查产品表面 → 缺陷位置
图 交通规划 → 给定路网与代价 → 行驶路线
解 自然语言处理中，把一段英语字幕翻译成中文。工业视觉中，根据生产线拍摄的零件图片框出划痕。交通规划中，根据道路连接和预计行驶时间选出从起点到终点的低成本路线。
三行分别交付目标语言文本、空间位置、行动序列。若把三个领域都写成“分类、回归、聚类”，读者仍不知道具体用到了什么地方。
EN Natural language processing — translate English captions into Chinese. Industrial inspection — locate scratches in production-line images. Transportation — choose a low-cost route on a road network with travel-time estimates.

## F24-II4 | 06 | 曲线诊断 | 2 | 5 | 为什么两种模型都在第 25 和第 60 轮附近突降 | Interpreting two drops in error rate | Sp06-6 | 6
The figure compares training and validation top-1 error against epoch for two related image classifiers. All four curves decline slowly, drop sharply near epochs 25 and 60, and then settle at lower plateaus. Which training setting was most likely changed at those epochs? Explain.
中 图中横轴为训练轮数，纵轴为 top-1 错误率，即 100% 减去准确率。两种架构的训练和验证曲线都在第 25 和第 60 轮附近突然下降，之后进入较低的平台。这两个时间点最可能改变了哪项训练设置？解释。
提 同时观察方向和时间。两套结构的训练与验证都在相同的整数轮次响应，优先考虑共同的预定训练安排。
Hint Which scheduled hyperparameter can reduce update noise at shared milestone epochs? Consider what the curves alone cannot reveal.
图 多条曲线一起降 → 相同时间点重复 → 先检查按里程碑降低学习率
图 步长减小 → 附近反复震荡可能变小 → 错误率进入较低的平台
解 **最可能是分段降低学习率。** 更新写成 $w_{t+1}=w_t-\eta_t g_t$，其中 $g_t$ 是当时的梯度估计，$\eta_t$ 控制沿该方向移动的幅度。训练较早时大步有利于快速移动，靠近较好的区域后，过大的步长会让参数反复摆动。到固定轮次把步长调小，可能使训练和验证误差一起下降。
这里纵轴为错误率，向下才是表现变好。两处同步突降支持 step decay 的判断，但不能从曲线精确反推学习率降到了原来的几分之一，也不能排除其他同步改变。要确认需对照学习率日志或做固定其他条件的实验。
EN A step learning-rate decay at epochs 25 and 60 is the likely explanation. Smaller updates can reduce oscillation around a useful solution, moving both training and validation error to lower plateaus. The plot suggests a schedule but cannot establish the exact factors or identify a unique cause.

## F24-III1 | 04 | 间隔几何 | 3 | 5 | 用平行支撑线核对映射与新点 | A quadratic map for scalar sensor readings | Sp04-3 | 3
The positive sensor values are $x_1=0,x_3=3,x_4=4$ and the negative value is $x_2=1$. Use $\phi(x)=(x,(x-1)^2)$.
(a) [2 points] Give the four transformed points, sketch them and determine the SVM decision boundary. (b) [2 points] Identify support vectors in each class. (c) [1 point] Does adding $x_5=1.5$ as a negative observation change the margin? Justify your answer.
中 把正样本 0、3、4 和负样本 1 用 $\phi(x)=(x,(x-1)^2)$ 映到二维。(a)（2 分） 写坐标、作图并求 SVM 边界。(b)（2 分） 分正负类标出支持向量。(c)（1 分） 新增负样本 1.5 后，最大间隔是否变化？说明理由。
提 提取正类中两个点的连线斜率，再把这条线平移到负点。如果带宽恰好等于某一对异类点的距离，就可以证明最优。
Hint Draw the positive supporting line through the first and third points. Translate it to the negative point, then certify the width with an opposite-class pair.
图 (0,1) 和 (3,4) 确定正支撑线 → 平移到 (1,0) 得负支撑线 → 取中线
图 新点距负支撑线还有余量 → 原最优解仍可行
解 (a) 依次映到 $(0,1),(1,0),(3,4),(4,9)$。过第一、三点的直线斜率为 $(4-1)/(3-0)=1$，所以正支撑线是 $v=u+1$。点 4 在该线上方。过负点的平行线是 $v=u-1$，正中间为 **$v=u$**。总宽 $2/\sqrt{1^2+1^2}=\sqrt2$，恰好用尽点 1、2 的距离，无法更宽。
(b) 分数 $f=v-u$ 依次为 1、−1、1、5。图上正侧贴面点为 1、3，负侧为 2。若按严格正对偶乘子，只有 1、2。对于规范法向量 $(-1,1)$，取 $\alpha_1=\alpha_2=1$，其余为零，正负系数平衡且能恢复法向量。点 3 的约束虽取等，系数仍可为零。
(c) $\phi(1.5)=(1.5,0.25)$，$v-u=-1.25<-1$。新点已在带外的正确一侧。增加约束不能使最优带宽增大，旧带宽又仍然可达，故不变。
EN (a) The images are (0,1),(1,0),(3,4),(4,9). The lines $v=u\pm1$ give boundary $v=u$ and width $\sqrt2$, attaining the distance bound from points 1 and 2.
(b) Geometric contacts are positives 1 and 3 and negative 2. Only 1 and 2 have positive dual coefficients, with $\alpha=(1,1,0,0)$. (c) The new point has score $0.25-1.5=-1.25$. Its negative label satisfies the margin constraint strictly, so the optimal width is unchanged.

## F24-III2 | 06 | 网络构造 | 2 | 5 | 恰有两个 1 的单隐层网络 | Exactly two of three bits | Sp06-5 | 5
Design and draw a fully connected neural network with three binary inputs, one hidden layer and one output. It must return 1 exactly when there are two ones. Each hidden or output neuron uses $H(z)=1$ for $z\ge 0$ and 0 otherwise. Label every weight and bias.
中 设计并画出一个三输入、单隐层、单输出的全连接网络。输入为三位二进制数，恰有两个 1 时输出 1，其他情况为 0。各隐藏节点及输出节点均使用 $H(z)=\mathbf1[z\ge 0]$。写明所有权重和偏置。
提 分类只取决于三个输入的和。先把“恰好两个”改写成一个下限和一个排除条件。
Hint Count the ones. Detect at least two and all three separately. How should the second detector affect the output?
图 000、001、010、100 → 总数不到 2 → 输出 0
图 011、101、110 → 达到 2 但不到 3 → 输出 1
图 111 → 两道阈值都通过 → 第二个节点抵消第一个
解 令 $s=x_1+x_2+x_3$。取 $a=H(s-1.5)$ 检测至少两个 1，$b=H(s-2.5)$ 检测三个 1。输出 $y=H(a-b-0.5)$，只有 $a=1,b=0$ 才亮。两个检测器共享输入，但各有自己的偏置。
|节点|依次来自哪些节点|各条边的权重|偏置|
|---|---|---|---|
|a|$x_1,x_2,x_3$|1，1，1|−1.5|
|b|$x_1,x_2,x_3$|1，1，1|−2.5|
|y|a，b|1，−1|−0.5|
按输入和把八行真值表合并，仍须覆盖 111 这个最容易漏掉的反例。
|输入|s|a|b|输出前分数|y|
|---|---|---|---|---|---|
|000|0|0|0|−0.5|0|
|001、010、100|1|0|0|−0.5|0|
|011、101、110|2|1|0|0.5|1|
|111|3|1|1|−0.5|0|
EN Use a 3–2–1 network. Each hidden unit has weights (1,1,1), with biases −1.5 and −2.5 respectively. The output weights are (1,−1) and the bias is −0.5. The hidden pair for counts 0,1,2,3 is (0,0),(0,0),(1,0),(1,1). The outputs are 0,0,1,0.

## F24-III3 | 06 | 反向传播 | 3 | 10 | 两条输出路径如何汇合到同一条边 | Two-output backpropagation and model capacity | Sp06-4 | 4
Inputs $(i_1,i_2)=(2,-1)$ feed affine units $h_1,h_2$ with biases $b_1,b_2$. ReLU gives $h_3,h_4$ respectively. They feed two linear outputs $o_1,o_2$ with biases $b_3,b_4$. In $w_{ij}$ the first index is the source, the second the destination within the receiving layer.
|Parameters|Values in order|
|---|---|
|$w_{11},w_{12},w_{21},w_{22}$|1, −0.5, 0.5, −1|
|$w_{31},w_{32},w_{41},w_{42}$|0.5, −1, −0.5, 1|
|$b_1,b_2,b_3,b_4$|0.5, −0.5, −1, 0.5|
(a) [2 points] Show the four intermediate values and two outputs. (b) [5 points] Targets are $(1,0.5)$. Compute the mean of the two squared errors and update $w_{21}$ once with learning rate 0.1. (c) [3 points] Training and validation losses remain high after lengthy training on ten million pairs with different learning rates. Suggest and justify an improvement.
中 输入 $(2,-1)$ 先到两个仿射节点 $h_1,h_2$，再分别经 ReLU 得 $h_3,h_4$，最后接两个线性输出。参数见表，权重第一下标指来源，第二下标指去向。依次使用偏置 $b_1,b_2,b_3,b_4$。
(a) 逐步求四个中间量和两个输出。（2 分）(b) 目标为 $(1,0.5)$，求两项平方误差的平均，再以学习率 0.1 更新一次 $w_{21}$。（5 分）(c) 有一千万组数据，尝试多种学习率并长时间训练，训练与验证损失仍然都高。如何改进？（3 分）
提 先把 $w_{21}$ 在图中圈出，它连接第二个输入和第一个仿射节点。由这里向右走，可以到达几个输出？反向回来时在分叉处相加。
Hint Mark the edge from the second input to the first hidden sum. Sum the downstream contributions before multiplying by the local ReLU derivative and the input.
图 i₂ = −1 → w₂₁ → h₁ = 2 → h₃ = 2
图 o₁ 的贡献 −0.5 ＋ o₂ 的贡献 2 → h₃ 收到 1.5 → 乘输入 −1
图 梯度 −1.5 → 旧值减去负数 → 新权重 0.65
解 **(a) 先按目的节点收集入边。** $h_1=2(1)+(-1)(0.5)+0.5=2$，$h_2=2(-0.5)+(-1)(-1)-0.5=-0.5$。ReLU 只截断负值，因此 $h_3=2,h_4=0$。输出层没有激活截断，$o_1=2(0.5)+0(-0.5)-1=0$，$o_2=2(-1)+0(1)+0.5=-1.5$。
**(b) 先求损失，再沿图回传。** 令 $e_j=o_j-t_j$ 表示预测减目标，得到 $e_1=-1,e_2=-2$。两项平均给出 $L=(e_1^2+e_2^2)/2=(1+4)/2=2.5$。平方求导带来的 2 与平均的分母相消，每个输出收到的导数恰是 $e_j$。
$h_3$ 同时影响两个输出。若它增加一点，第一项输出按 0.5 增加，第二项按 −1 变化。合并得 $\partial L/\partial h_3=e_1w_{31}+e_2w_{32}=(-1)(0.5)+(-2)(-1)=1.5$。
$h_1>0$，所以这里 ReLU 的导数为 1。$h_1$ 对 $w_{21}$ 的导数是 $i_2=-1$。故 $\partial L/\partial w_{21}=1.5(1)(-1)=-1.5$，**$w'_{21}=0.5-0.1(-1.5)=0.65$**。
只替换这一项验算，$h_1$ 会降至 1.85，输出变为 $(-0.075,-1.35)$，新损失约 2.2891。它比原损失低，符合沿负梯度走小步的预期。
**(c) 两边都高，先检验欠拟合。** 这里只有两个非线性特征。增加隐藏单元或叠加带非线性的隐藏层，再用同样划分比较两种损失。若表示能力是瓶颈，训练损失应先降，随后验证损失也有望下降。若连小批干净数据都拟合不了，再检查梯度实现与输入目标配对。单纯增加线性层仍能合成一个仿射变换。
EN (a) $h_1=2,h_2=-0.5,h_3=2,h_4=0$. The linear outputs are $(0,-1.5)$. (b) The errors are −1 and −2, so MSE is 2.5. The derivative at $h_3$ is $(-1)(0.5)+(-2)(-1)=1.5$. The ReLU derivative is 1 and the incoming input is −1, giving gradient −1.5 and $w'_{21}=0.65$.
(c) High loss on both sets suggests underfitting. Widen the hidden layer or add nonlinear layers to represent more complex relations. Compare training and validation loss on the same split and check optimization if even a small clean subset cannot be fitted.

## F23-I1 | 02 | 单选辨析 | 2 | 3 | 最小二乘何时能把训练误差降到零 | When least squares can interpolate | Sp02-3 | 3
Select the true statement.
A. Lasso uses an L1 penalty to alleviate underfitting.
B. Shrinkage trades higher variance for lower bias.
C. Highly correlated features necessarily raise the residual sum of squares (RSS).
D. The OLS solution $(X^\top X)^{-1}X^\top Y$ could attain zero training RSS.
中 选正确的一项。A 套索回归用 L1 惩罚缓解欠拟合。B 收缩方法让方差变高以减少偏差。C 特征间高度相关一定使残差平方和增大。D 普通最小二乘解 $(X^\top X)^{-1}X^\top Y$ 有可能令训练残差平方和为零。
提 题目中的 could 仅要求举出一种能精确拟合的情形。公式中的逆矩阵也需要成立条件。
Hint Test the possibility claim with a full-rank design and targets exactly in its column space.
图 X 列满秩 → 逆矩阵存在 → Y 能写成 X 的列组合 → 残差为零
解 **选 D。** 举例 $X=I_2,Y=(2,3)^\top$，此时 $\hat\theta=Y$，预测 $X\hat\theta=Y$，所以 $RSS=\|Y-X\hat\theta\|_2^2=0$。一般要同时说明两点，题里的逆要求设计矩阵列满秩，零残差要求目标向量落在它的列空间。即使前者成立，后者也未必成立。
A 的惩罚会限制模型自由度，主要防止过拟合。B 把常见的偏差与方差变化说反了。C 混淆系数稳定性和样本内拟合，强相关可使系数对扰动敏感，若目标恰好在线性张成空间中，训练误差仍可为零。
EN **D.** With full column rank the stated inverse exists. If $Y\in\operatorname{col}(X)$, the fitted values equal Y and RSS is zero. Shrinkage typically accepts bias to reduce variance. Collinearity can destabilize estimates without forcing a larger RSS.

## F23-I2 | 03 | 单选辨析 | 1 | 3 | 哪种分类模型用铰链损失 | Classifiers and their objectives | Sp03-2 | 2
Select the false statement.
A. A trained linear SVM can predict using only the support vectors and fitted coefficients, including the intercept.
B. Soft margins allow SVMs to cope with noisy examples.
C. Logistic regression is trained by gradient descent on hinge loss because there is no convenient closed form.
D. A neural network with softmax can perform binary classification.
中 选错误的一项。A 训练后的线性 SVM 可以只用支持向量及训练出的系数和截距作预测。B 软间隔有助于应付噪声。C 逻辑回归因没有容易求出的闭式解，通常用梯度下降最小化铰链损失。D 神经网络可以用 softmax 完成二分类。
提 先区分“用什么算法优化”和“模型在优化什么函数”。两种模型用相似的更新算法，并不意味着目标相同。
Hint Compare the loss as a function of signed margin $m=yf(x)$ for labels in $\{-1,1\}$.
图 逻辑回归 → 对数损失 → 平滑曲线
图 软间隔 SVM → 铰链损失 → 间隔达标后为零
解 **选 C。** 令 $m=yf(x)$ 表示带标签符号的分数。逻辑回归每例损失为 $\log(1+e^{-m})$，SVM 常用 $\max(0,1-m)$。取 $m=2$，后者已为 0，前者仍有小的正值。梯度下降只决定怎样移动参数。
A 要辨清“只靠支持向量就够了”的意思。利用对偶展开 $w=\sum_i\alpha_i y_i x_i$，非支持向量的系数全是零。用支持向量及其已学系数和截距，就足以重现决策。如果将原题中 only 理解为预测时必须逐个访问支持向量，则过于绝对，线性模型完全可以先存好 $w,b$ 再计算 $w^\top x+b$。
B 通过松弛量允许违反间隔，每次违反都会在目标函数中付出代价。D 只需输出两个分数 $z_1,z_2$，第一类概率 $e^{z_1}/(e^{z_1}+e^{z_2})$ 在分子分母同除以 $e^{z_1}$ 后就变成 $\sigma(z_1-z_2)$。
EN **C.** Standard logistic regression optimizes log loss. The hinge loss is associated with margin classifiers such as SVMs. The support vectors and fitted coefficients suffice to reproduce the linear decision rule. They need not be revisited at prediction time if the weighted sum has already been stored as $w$. Two logits suffice for binary softmax.

## F23-I3 | 02 | 单选辨析 | 2 | 3 | 低维坐标和投回原空间的向量 | PCA with a rank-deficient matrix | Sp02-6 | 6
Which statement about PCA is correct? Samples are columns when interpreting the projections.
A. PCA requires SVD specifically on $XX^\top$.
B. PCA can be applied to a nonzero high-dimensional data matrix even when it is rank deficient.
C. The matrix $U=\begin{pmatrix}1&-1&0\\-1&0&1\\1&-1&1\end{pmatrix}$ could be an optimal PCA basis.
D. For the optimal basis U, $UU^\top X$ gives the low-dimensional coordinates.
中 选择正确说法。A 必须对 $XX^\top$ 做奇异值分解才能得到 PCA。B 即使数据矩阵秩不足也能使用 PCA。C 上述 U 可以是标准 PCA 的最优正交基。D $UU^\top X$ 是样本的低维坐标。按每列一个样本判断。
提 假设从 100 维降到 2 维。先看哪个乘积恰好有两行，再检查候选矩阵的列长。
Hint Check the dimensions of $U^\top X$ and $UU^\top X$. Does a zero singular value prevent the decomposition?
图 居中数据 d×n → 左乘 Uᵀ → k×n 坐标 → 再乘 U → d×n 重构
解 **选 B。** 对居中后的数据做 SVD 时，秩不足只会使部分奇异值为零。若秩为 $r$，最多有 $r$ 个方向带有正方差。即使所有列居中后都为零，也只是方向无法由方差唯一确定。
A 可直接对居中数据做 SVD，或对协方差矩阵做特征分解。C 的第一列长度为 $\sqrt3$，且与第二列内积为 −2，不满足 $U^\top U=I$。D 中 $U\in\mathbb R^{d\times k}$，所以 $U^\top X$ 给出 $k$ 维坐标，$UU^\top X$ 已回到原来的 $d$ 维空间。
EN **B.** A rank-deficient matrix still admits an SVD. Only as many components as the centered rank can have positive variance. The proposed basis is not orthonormal, and $UU^\top X$ is a reconstruction. Coordinates are $U^\top X$.

## F23-I4 | 05 | 单选辨析 | 1 | 3 | K-means 收敛能保证什么 | Convergence of a clustering procedure | Sp05-2 | 2
Select the correct statement.
A. DBSCAN requires a preset number of clusters.
B. Agglomerative clustering proceeds top down.
C. K-means converges on a finite set of observations.
D. None of the above.
中 选正确的一项。A DBSCAN 要先指定簇数。B 凝聚型层次聚类自顶向下。C K-means 对有限样本会收敛。D 以上皆错。
提 观察分配点、重算中心这两个动作分别怎样改变簇内平方和。收敛与全局最优要分开判断。
Hint Track within-cluster squared error and the number of possible assignments under standard deterministic tie handling.
图 固定中心选最近簇 → 固定归属取均值 → 目标不升且归属有限
解 **选 C，按标准 Lloyd 迭代的约定。** 固定中心时，点归到距离最近的中心会使该点的平方误差最小。固定分配时，均值使每簇的平方和最小。若相等时稳定处理，例如平局保留原簇，且妥善处理空簇，真正改变分配会降低目标。$n$ 个点、$k$ 个中心至多有 $k^n$ 种带编号的分配，因此最终会停。
它可能停在局部解。A 的 DBSCAN 设邻域半径和最低密度，簇数由数据决定。B 的凝聚型从单点簇向上合并，自顶向下切分的是分裂型。
EN **C** for the usual Lloyd procedure with stable tie handling and well-defined empty-cluster handling. Both steps minimize the objective with the other variables fixed. Only finitely many assignments exist. The final result need not be globally optimal.

## F23-I5 | 03 | 单选计算 | 1 | 3 | 哪一行不可能来自 softmax | Checking possible probability vectors | Sp03-5 | 5
Which vector cannot be a softmax output?
A. (0.513, 0.487)
B. (0.023, 0.145, 0.872)
C. (0.213, 0.213, 0.458, 0.116)
D. (0.003, 0.016, 0.002, 0.128, 0.851)
中 四行数字见英文题面。哪一行不可能是一次 softmax 运算给出的概率向量？
提 每个数都介于零和一之间还不足以判断。利用所有分量共用的分母。
Hint Sum each row. Decide whether ordinary rounding to three decimals could explain the discrepancy.
图 检查各项为正 → 整行求和 → B 多出 0.040
解 **选 B。** Softmax 把每项 $e^{z_j}$ 除以相同的总和 $\sum_k e^{z_k}$，所以结果加起来为 1。A、C、D 的和都为 1，B 为 $0.023+0.145+0.872=1.040$。即使四舍五入到小数点后三位，三项累计误差上限仅为 0.0015。
若想证明其他三行确实可能，给每个正概率 $p_j$ 取分数 $z_j=\log p_j$。指数刚好还原概率，分母为 1。
EN **B.** Its entries sum to 1.040, too far from one for rounding to explain. Each other row is strictly positive and sums to one, so taking its componentwise logarithm produces valid logits.

## F23-I6 | 10 | 单选追踪 | 3 | 3 | 哪个父指针被更短的路线改写 | Running A* from B to G | Sp10-2 | 2
Run A* from B to G. The node values are estimates to G. The undirected edges and costs are BA 6, BC 5, BE 10, AD 6, CD 6, CF 7, EF 6, DH 4, FH 6, HG 3. Heuristics in order A,B,C,D,E,F,G,H are 12,19,13,6,6,4,0,3. Which path is returned?
E. BEFHG F. BCFHG G. BCDHG H. BADHG
中 从 B 出发，目标为 G。图中点旁为启发值，边旁为实际费用。用 A* 找解，保留原题选项字母。E 走 BEFHG，F 走 BCFHG，G 走 BCDHG，H 走 BADHG。
提 每次弹出总估计 $f=g+h$ 最小者。F、D、H 都可能由两个前驱到达，发现更低的实际费用要同时改父指针。
Hint After expanding E, compare the routes to F through E and through C. Update a frontier record when its new g is smaller.
图 B → E 先出队 → A 与 C 同分 → 经 C 改善 F
图 经 F 到 H 花 18 → 经 D 到 H 花 15 → 到达 G 花 18
图 G ← H ← D ← C ← B
解 **同分按字母顺序取点时选 G，路径 B → C → D → H → G，总费用 18。** 用括号 $(g,f)$ 记录已花费用和排序键。初始 B 的 19 是估计值，真实起步费用为 0。
|刚扩展|对前沿的有效改变|
|---|---|
|B|A(6,18)，C(5,18)，E(10,16)|
|E|F(16,20)|
|A，假设同分先取 A|D(12,18)|
|C|D 改为 (11,17)，F 改为 (12,16)|
|F|H(18,21)|
|D|H 改为 (15,18)，父节点换成 D|
|H|G(18,18)|
若同分时先取 C，A 可能较晚才弹出。经 A 到 D 要 12，无法改进 11。弹出目标后按父指针还原路径。四个选项费用依次为 25、21、18、19，直接求和也能核对。
**原题没规定怎么打破平局、是否重开已展开的节点。** $h(B)=19$ 已超过实际最短费用 18，而且 $h(C)=13>6+h(D)=12$，启发式也不一致。取完 A 时，C 和 D 的键都为 18。若先取 D，就会经 A 以 $g(D)=12$ 展开它，写下 $g(H)=16$。随后 C 找到 $g(D)=11$ 的新路线。
允许重开时，D 以新键 $11+6=17$ 回到前沿，把 H 的费用改成 15，仍选 G。若永久关闭 D 且忽略这次改善，经 F 到 H 又需 18，无法改进 16。此时弹出顺序为 B、E、A、D、C、F、H、G，返回 B → A → D → H → G，费用 19，恰是选项 H。作答时写明采用的规则。
EN **G with alphabetical tie-breaking.** After B, E has the smallest key, 16. C improves F to $g=12$ and reaches D at 11. The route through D reduces H from 18 to 15. Popping G gives B–C–D–H–G with cost $5+6+4+3=18$.
The question leaves tie-breaking and reopening unspecified. After A, both C and D have $f=18$. If D is expanded before C and never reopened, its cost stays at 12 instead of 11. This returns option H, B–A–D–H–G, at cost 19. Reopening D on improvement recovers option G. In particular $h(C)=13>6+h(D)=12$, so consistency cannot justify permanent closure.

## F23-I7 | 07 | 单选辨析 | 1 | 3 | 激活图里的数要不要训练 | Distinguishing activations from learned weights | Sp07-3 | 3
Which claim about convolutional networks is false?
A. Augmentation and dropout are often used to reduce overfitting.
B. The values stored in activation maps are trainable parameters.
C. Residual connections can alleviate vanishing gradients.
D. Early features often respond to edges, simple shapes and colors.
中 选错误项。A 数据增强和 dropout 可缓解过拟合。B 激活图里的值是可训练参数。C 残差连接有助于缓解梯度消失。D 低层通常对边缘、简单形状、颜色等有响应。
提 固定训练好的网络，换两张输入图像。哪些量仍保存在模型里，哪些会重新算一遍？
Hint Hold the network fixed and change the image. Which quantities change during a forward pass?
图 固定卷积核与偏置 → 换一张图片 → 激活图改变
解 **选 B。** 一处卷积输出为 $z=\sum_j w_jx_j+b$，其中 $x_j$ 是这次窗口看到的像素或特征，$w_j,b$ 是学习到的权重和偏置。经过激活函数得到的值依赖输入，在反向传播中可以有梯度，但优化器不会为训练集每张图的每个位置单独存一组可训练值。
A 通过改变训练观察或暂时屏蔽部分响应来减少对特定样本的依赖。C 在相加处留下恒等导数路径。D 与小感受野先捕捉局部特征相符。
EN **B.** Activations are computed from the current input and the learned parameters. Backpropagation differentiates through them, while the optimizer updates parameters such as filters and biases.

## F23-I8 | 07 | 单选计算 | 2 | 3 | 奇数图像经步长 2 的卷积 | Output resolution and filter count | Sp07-2 | 2
An RGB image is $255\times255$. A convolution has 128 filters of size $3\times3$, stride 2, padding 1 on every side. Select the output shape and number of trainable parameters.
A. $126\times126\times128$, 3456 B. $126\times126\times128$, 3584
C. $128\times128\times128$, 3456 D. $128\times128\times128$, 3584
中 RGB 图像边长 255，卷积层有 128 个 $3\times3$ 核，步长 2，每边补 1。选择输出尺寸和可训练参数数目，选项见上。
提 一维先问窗口的左端点能从 0 移到哪里。再单独数一个滤波器要读几个输入通道，有没有独立偏置。
Hint Count valid starting positions along one axis including the first. Count a single filter across all three channels and check the bias convention.
图 边长 255 → 两侧各补 1 → 窗口起点 0,2,…,254
图 128 个位置 × 128 个位置 → 每处 128 个通道 → 共用同一组核
解 **通常含偏置时选 D。** 补边后长度 257，最后一个能放下 3 格窗口的起点为 $257-3=254$。从 0 开始每次移 2，共 $\lfloor254/2\rfloor+1=128$ 个位置。宽高相同，输出通道数等于核数，得到 $128\times128\times128$。
每个核覆盖三通道，含 $3\cdot3\cdot3=27$ 个权重和一个偏置。128 个核共有 $(27+1)\cdot128=3584$ 个参数。核在各空间位置共享，不能再乘 128²。若层明确关闭偏置，则为 3456，对应 C。
EN **D** with one bias per filter. Each axis has $\lfloor(255+2-3)/2\rfloor+1=128$ positions. The 128 filters have $(3\cdot3\cdot3+1)128=3584$ parameters. Without biases the count would be 3456.

## F23-I9 | 03 | 单选计算 | 2 | 3 | 首次达到函数值误差要求 | Minimum steps of gradient descent | Sp03-4 | 4
Minimize $f(\theta)=\theta^2$ by gradient descent starting at $\theta_0=10$ with learning rate 0.4. Stop when $|f(\theta^*)-f(\theta)|\le 0.01$, where $\theta^*$ is a minimizer. What is the minimum number of steps?
A. 3 B. 5 C. 7 D. It does not converge.
中 从 10 出发，步长 0.4，梯度下降最小化 $f(\theta)=\theta^2$。当函数值距最小值不超过 0.01 时停止。至少多少步？A 3，B 5，C 7，D 不收敛。
提 先写一步之后参数变成原来的几倍。最后检查的是参数平方，初值还没有经历更新。
Hint Derive a multiplicative recurrence, then evaluate the objective at the first passing step and the step just before it.
图 参数 10 → 2 → 0.4 → 0.08
图 函数值 100 → 4 → 0.16 → 0.0064
解 **选 A。** 导数为 $2\theta$，每次更新 $\theta_{k+1}=\theta_k-0.4(2\theta_k)=0.2\theta_k$。最小点为 0，停止条件可写为 $\theta_k^2\le0.01$，等价于 $|\theta_k|\le0.1$。
两次更新后 $\theta_2=0.4$，平方为 0.16，仍超标。第三次 $\theta_3=0.08$，平方为 0.0064，已经达标。由于每一步的函数值都乘以 0.04，第三步也是首次达标。
EN **A.** Each step multiplies the parameter by 0.2 and the loss by $0.2^2=0.04$. The loss after two steps is 0.16. After three it is 0.0064, which first satisfies the tolerance.

## F23-I10 | 01 | 单选读图 | 1 | 3 | 曲线开始分离的证据 | Which curves show overfitting? | Sp01-6 | 6
Which learning curves most clearly indicate overfitting? The horizontal axis is training iterations.
A. Training loss keeps falling while validation loss falls and then rises.
B. Both losses fall toward different plateaus.
C. Validation accuracy rises while training accuracy flattens and dips slightly.
D. Both accuracies rise, with training accuracy higher.
中 横轴为训练迭代次数。A 训练损失下降，验证损失先降后升。B 两种损失都下降并趋稳。C 验证准确率上升，训练准确率趋稳后略降。D 两种准确率均上升，训练较高。哪幅图最明确地显示过拟合？
提 分清纵轴的好坏方向。寻找一个继续训练使训练表现变好、验证表现却变差的区间。
Hint Look for a sustained interval where fitting the training set better harms held-out performance.
图 验证损失最低点 → 再训练 → 训练损失下降，验证损失回升
解 **选 A。** 从验证损失最低点向右读，模型仍在适应训练数据，未见数据上的损失却变大。可以用验证集最优时刻的参数作早停候选，再在独立测试集上报告效果。
B 和 D 虽有差距，但两组表现仍在改善或趋稳。C 的纵轴是准确率，验证上升意味着表现改善。只看到两条线不重合就判过拟合，会误选其余几项。
EN **A.** After the validation minimum, training loss keeps falling while validation loss worsens. A persistent gap alone gives weaker evidence than this reversal. Select the checkpoint with validation data and reserve the test set for evaluation.

## F23-II1 | 01 | 概念短答 | 1 | 3 | 先看预测目标再给模型命名 | Regression and classification | Sp01-2 | 2
Explain the main difference between regression and classification. Give one model for each.
中 说明回归与分类的主要区别，并各举一种模型。
提 别被模型名字中的 regression 误导。问清最后要预测的是连续量，还是有限类别。
Hint Describe the target space, then pair a task with a fitting model.
图 同一栋房子 → 预测具体价格用回归 → 预测是否成交用分类
解 回归预测有数量意义的连续目标，例如用线性回归估计房价。分类预测离散类别，例如用逻辑回归估计是否成交的概率，再按阈值给出“成交”或“未成交”。
区分时看标签代表的含义。把三个物种编码成 0、1、2，类别间并没有相等的数值间距，仍是分类。分类器内部输出一个实数概率也不会改变标签的性质。
EN Regression predicts a numerical quantity, such as price using linear regression. Classification predicts a discrete class, such as sold versus unsold using logistic regression and a decision threshold.

## F23-II2 | 01 | 指标计算 | 2 | 3 | 两个严格不等号下至多漏掉几例 | Bounding false negatives on held-out data | Sp01-4 | 4
An image classifier is trained on 1,000 positive and 800 negative X-rays. A separate test set contains 60 positive and 40 negative images. The exam specifies accuracy strictly above 85% and recall strictly above 90%. What is the largest possible number of false negatives consistent with both?
中 模型用 1000 张正类和 800 张负类 X 光图像训练。独立测试集含 60 张正类和 40 张负类。题设要求准确率严格高于 85%，召回率严格高于 90%。两项同时成立时，假阴性最多几张？
提 用测试集的正类图像数和总图像数分别写出两个不等式。找到上界后，还需要举出一组假阳性让上界真的可达。
Hint Let m count missed positives and f count false alarms. Use integer constraints, then construct a feasible confusion matrix.
图 60 张真实正例 → 漏 m 张 → 召回率限制 m 小于 6
图 共 100 张 → 总错 m＋f 小于 15 → 检查 m = 5 是否可行
解 **最多 5 张。** 召回率在真实正类中计算，$\mathrm{Recall}=(60-m)/60>0.90$，所以 $m<6$。当 $m=6$ 时刚好 90%，达不到“高于”。独立测试集的分母是 60，训练用的 1000 张正类不参与。
准确率在全部 100 张中计算，$(100-m-f)/100>0.85$，因此总错误最多 14 张。取 $m=5,f=9$，此时 $TP=55,FN=5,FP=9,TN=31$。准确率 86%，召回率 $55/60\approx91.67\%$，确实满足要求。若假阳性预先固定在更高数值，允许漏掉的张数还会减少。
EN **5.** Recall implies $m<6$ and accuracy implies $m+f<15$. With 5 false negatives and 9 false positives, 55 true positives and 31 true negatives yield 86% accuracy and about 91.67% recall. Six misses would give only 90% recall.

## F23-II3 | 09 | 定义短答 | 1 | 4 | 搜索问题的组成和两个保证 | A single-state search problem | Sp09-1 | 1
List the components of a single-state search problem. Define completeness and optimality for search strategies.
中 单状态搜索问题由哪些部分组成？分别定义搜索策略的完备性和最优性。
提 从地图找路想一遍。起点在哪里，下一步做什么，会到哪里，什么时候能停，怎么比较两条路线？
Hint Specify the start, legal actions, their effects, the goal test and path costs. Distinguish existence from cost.
图 已知初始状态 → 合法动作与转移 → 目标测试 → 路径代价
解 给定状态空间、已知初态、各状态允许的动作、确定的转移结果、目标测试和路径代价。也可把动作和转移合写成后继函数，规定每一步如何收费，再把费用沿路径相加。
**完备性**指在所述问题条件下，若有解，算法保证最终找到一个解。**最优性**指返回的解具有所有可行解中的最小路径代价。例子是直达目的地要 10，绕两段各花 2。找到直达路线说明找到了一个解，但 10 大于 4，无法说明最优。对一个实例成功也不足以证明算法在全部适用实例上完备。
EN Specify a state space, initial state, actions, transition model, goal test and path cost. Actions and transitions may be combined as a successor function. A complete strategy finds a solution whenever one exists under its stated assumptions. An optimal strategy returns a minimum-cost solution.

## F23-II4 | 02 | 作图判断 | 2 | 5 | 主成分投影以后还能用一道阈值吗 | A first principal direction and a threshold | Sp02-6 | 6
The plot contains two classes in the plane, crosses and diamonds. Sketch a line along the first principal component of the combined data. In the one-dimensional projected space, can one threshold separate the classes? No exact basis calculation is required.
中 图中两类点用十字和菱形区分。在所有点上做 PCA，画出第一主成分方向的直线。投到这一维后能否用一个阈值分类？只需示意方向，无需精确计算基向量。
提 先忽略点的类别，找整团点投影后最分散的方向。确定轴后再恢复标记，看两类在轴上的极值是否交错。
Hint Center all the samples together. Compare the largest projected cross with the smallest projected diamond along the long axis.
图 忽略标签 → 穿过总均值画左下至右上的长轴 → 各点向轴作垂线
图 十字投影的最大值 ＜ 菱形投影的最小值 → 中间放阈值
解 **方向从左下指向右上，反向也等价。** 过全体样本均值画斜向上直线。整团数据沿这个方向伸展得最远。第一主成分最大化的是投影方差，这条线的方向要沿着数据的长轴。
**本图可以。** 设单位方向为 $u$，点 $x$ 投影坐标为 $z=u^\top(x-\bar x)$。向右上为正时，十字最靠右上的投影仍在菱形最靠左下的投影之前。把阈值置于两端点的中间即可。若取反方向，交换不等号。
PCA 求轴时没有使用标签。把两类改为沿长轴平行排列、只在短轴方向错开，第一主成分就可能抹去类别差异。因此最后一句需要读图。
EN Draw a positive-slope line through the overall mean along the long spread. **Yes for this plot.** Project orthogonally onto the line. With positive direction up and right, the largest cross score is below the smallest diamond score. A threshold in the gap separates them. PCA itself ignores class labels.

## F23-II5 | 07 | 结构辨析 | 2 | 5 | 从两条支路写出残差块的导数 | Image recognition and residual learning | Sp07-5 | 5
Why can CNNs outperform traditional image recognition methods? Identify the shown design, where the output of two weight layers with an intervening ReLU is added to an identity copy of x, then passed through ReLU. How does it help very deep networks train?
中 CNN 为什么可能比手工设计特征的图像识别方法更准确？图中两层权重之间经过一次 ReLU，末端和输入的恒等分支相加，再过 ReLU。说出结构名称并解释它对深层训练的帮助。
提 把较长支路整体记作 $F(x)$。先求和，再考虑最后一个 ReLU 的开关。找出无须与每一层卷积权重相乘的那项。
Hint Explain how a learned filter is reused. Differentiate the pre-activation sum, then account for the final gate.
图 输入 x → 两层支路 F(x) 与直达支路 x → 相加 → ReLU
图 对和求导 → I ＋ JF → 留下一条恒等传播路径
解 局部连接让小窗口能学习边缘等局部结构，权重共享让同一个检测器可在各位置使用。多层叠加能组合成纹理、部件和整体形状。特征和分类器随目标一起优化，因此在数据与训练条件充足时可优于固定手工特征。
图为 **ResNet 的残差块**。令相加前的变换为 $F(x)$，和为 $s=x+F(x)$，输出 $y=\mathrm{ReLU}(s)$。当最有用的变化很小时，支路只需学习小的修正。
相加处的雅可比为 $I+J_F(x)$，其中 $I$ 来自恒等支路。回传到这里的梯度能直接流向输入，减少对许多很小导数连乘的依赖。末端的 ReLU 仍可截掉部分分量，故只能说缓解梯度消失。
EN CNNs learn task-specific hierarchical features with local filters shared across locations. The block is a **residual block** with $y=\mathrm{ReLU}(x+F(x))$. At the sum, the derivative $I+J_F$ includes a direct path, easing optimization of deep stacks. The final ReLU may still gate components.

## F23-II6 | 04 | 概念推导 | 2 | 7 | 为什么换成对偶以后可以替换内积 | SVM duality, kernels and labels | Sp04-4 | 4
Name the optimization technique that derives the dual of an SVM. Explain how a kernel can help on data that are linearly inseparable in their original space. Give two common kernels and say whether kernel SVM is supervised.
中 SVM 从原问题到对偶问题使用什么优化方法？原空间线性不可分时，核 SVM 为什么可能有效？写出两种常用核，并判断核 SVM 是否是监督学习。
提 对带不等式约束的问题引入一组非负乘子。消去法向量以后，看训练点之间还需要计算什么。
Hint Write the Lagrangian stationarity condition for w. Identify where feature-space inner products appear and where labels still enter.
图 间隔约束引入乘子 → 消去 w 与 b → 只需样本内积 → 用核函数求
解 用 **拉格朗日对偶**。以硬间隔为例，最小化 $\|w\|^2/2$，每个约束 $y_i(w^\top x_i+b)\ge1$ 配非负乘子 $\alpha_i$。对 $w,b$ 求驻点得 $w=\sum_i\alpha_i y_i x_i$ 和 $\sum_i\alpha_i y_i=0$。将它们代回拉格朗日函数，点对只通过 $x_i^\top x_j$ 出现。
因此可把内积替换为 $K(x_i,x_j)=\phi(x_i)^\top\phi(x_j)$。特征空间里的超平面映回原空间可形成弯曲边界，无须显式写出很长的 $\phi$。若标签冲突或重叠，仍可能需要软间隔。
例如多项式核 $K(x,z)=(x^\top z+1)^2$ 和高斯 RBF 核 $K(x,z)=\exp(-\gamma\|x-z\|^2)$，其中 $\gamma>0$ 控制相似度随距离衰减的速度。训练依赖类别标签 $y_i$，属于**监督学习**。
EN Use Lagrangian duality. Stationarity gives $w=\sum_i\alpha_i y_i x_i$ and $\sum_i\alpha_i y_i=0$. The dual uses inner products, replaceable by a polynomial or Gaussian RBF kernel. A separating hyperplane in feature space can give a nonlinear boundary in input space. Labels are required, so this is supervised learning.

## F23-II7 | 05 | 聚类演算 | 1 | 2 | 第一次分配必须共用同一组中心 | One K-means iteration on five points | Sp05-2 | 2
Apply Euclidean K-means to A(2,2), B(3,2), C(1,1), D(3,1), E(1.5,0.5), starting at centroids (2,2) and (1,1). Give the two clusters after the first iteration.
中 对 A(2,2)、B(3,2)、C(1,1)、D(3,1)、E(1.5,0.5) 做 K-means，初始中心为 (2,2) 和 (1,1)，采用欧氏距离。第一轮结束后两个簇各有谁？
提 只需比较大小，平方根可以省掉。先用旧中心分完五个点，再一起更新。
Hint Tabulate both squared distances for each point, using the same initial centers for all five comparisons.
图 到 (2,2) 更近 → A、B、D
图 到 (1,1) 更近 → C、E
解 距离非负，开方不会改变远近顺序。例如 D 到第一个中心的平方距离为 $(3-2)^2+(1-2)^2=2$，到第二个中心为 $2^2+0^2=4$。
|点|到 (2,2) 的平方距离|到 (1,1) 的平方距离|簇|
|---|---|---|---|
|A|0|2|1|
|B|1|5|1|
|C|2|0|2|
|D|2|4|1|
|E|2.5|0.5|2|
所以第一簇为 **A、B、D**，第二簇为 **C、E**。若把一轮中的均值更新也写出，分别为 $(8/3,5/3)$ 和 $(1.25,0.75)$。拿这两个新中心重新分配已经是下一轮。
EN The squared-distance pairs are (0,2),(1,5),(2,0),(2,4),(2.5,0.5). Clusters are **{A,B,D}** and **{C,E}**. Their means are $(8/3,5/3)$ and $(1.25,0.75)$.

## F23-II8 | 10 | 概念比较 | 1 | 4 | 多了哪一项信息，搜索顺序就会改变 | Informed and uninformed search | Sp10-1 | 1
What distinguishes informed search from uninformed search? Explain the potential advantage of an informed strategy.
中 有信息搜索与无信息搜索的主要区别是什么？前者可能有哪些好处？
提 一张路网只给出边和费用，另一张还告诉你每个路口离目标的直线距离。已经走过的费用在两张图里都能算。
Hint Separate the known cost so far from an estimate of the remaining cost. Compare UCS and A* on the same graph.
图 UCS 比已走费用 g → A* 还看剩余估价 h → 前沿次序可能改变
解 无信息搜索只利用问题定义中的后继、目标测试和路径代价等。比如 UCS 选择已花费用 $g$ 最小的前沿节点。有信息搜索另用启发知识 $h$ 估计离目标还有多远，A* 选择 $g+h$ 最小者。
若路口 A 已花 2、估计剩 100，B 已花 3、估计剩 1，UCS 先看 A，A* 比较 102 和 4，会先看 B。估计有区分力时能减少无关扩展，从而节省时间，前沿也可能较小。估计本身有成本，若 $h=0$ 则 A* 退化为 UCS，若严重高估还可能丧失最优性。
EN Uninformed strategies use only the problem definition, as UCS does with g. Informed strategies add goal-directed information such as an estimate h of the remaining cost. A useful heuristic may reduce expansions. It has a computation cost and the guarantees depend on its properties.

## F23-II9 | 06 | 输出层诊断 | 2 | 3 | 负分数经过两道激活后去了哪里 | A ReLU before a binary sigmoid | Sp06-2 | 2
A CNN has one score z for dog versus non-dog. Its prediction is $\hat y=\sigma(\mathrm{ReLU}(z))$. It declares dog when $\hat y\ge0.5$. What goes wrong?
中 狗和非狗二分类只输出一个分数 $z$，最后计算 $\hat y=\sigma(\mathrm{ReLU}(z))$。只要 $\hat y\ge0.5$ 就判为狗。这个设计有什么问题？
提 代入负数、零和正数。注意等号属于正类。
Hint Compute the smallest possible input to sigmoid. Compare the resulting probability with the inclusive threshold.
图 z ≤ 0 → ReLU 给 0 → sigmoid 给 0.5 → 判狗
图 z ＞ 0 → ReLU 保留正数 → sigmoid 大于 0.5 → 仍判狗
解 **所有图都会被判为狗。** ReLU 的最小输出为 0，而 sigmoid 单调上升，$\sigma(0)=1/(1+1)=0.5$。例如 $z=-8$ 与 $z=-1$ 都得到 0.5，负类的证据被抹掉。$z>0$ 时概率更高。因此在含负类的测试集上，所有负类都成为假阳性。
直接把有正有负的线性分数送到 $\sigma(z)$，负数便可得到小于 0.5 的概率。把阈值改成严格大于虽能改变平局判定，原结构在负半轴的概率仍然相同，且 ReLU 的局部导数为零。
EN Every image is predicted as dog. ReLU restricts its output to nonnegative values, so sigmoid returns at least 0.5, including equality for every nonpositive input. Use the unconstrained logit directly in the sigmoid.

## F23-II10 | 01 | 应用短答 | 1 | 4 | 两个领域怎样各落到一个任务 | Two application fields | Sp01-1 | 1
Give two fields in which AI is applied and one specific example in each.
中 写出两个人工智能应用领域，并各举一个具体实例。
提 同时写输入和输出。两个领域要有明确区分。
Hint Give a real task in each domain, including what the system observes and what it returns.
图 语音处理 → 一段音频 → 对应文字
图 仓储机器人 → 地图、货架、障碍 → 可执行的取货路线
解 **语音处理**可把一段会议录音转换为带时间戳的文字。**仓储机器人**可根据货架位置、当前位置和暂时封闭的过道，规划一条到目标货位的可行路线。
第一项能比较转写与参考文字的差异，第二项能检查路线是否连通、是否避开障碍以及代价。各自都有明确的输入输出，足以说明应用如何工作。
EN Speech processing can turn a recording into a timestamped transcript. Warehouse robotics can plan a collision-free route from a robot's current location to a shelf on a map with blocked aisles.

## F23-III1 | 04 | 间隔几何 | 3 | 7 | 先找带宽上限，再核对三处取等 | A maximum-margin separator in the mapped plane | Sp04-3 | 3
A robot observes positive readings $x_1=0,x_3=3,x_4=4$ and a negative $x_2=1$. Map a reading to $(u,v)=(x,(x-1)^2)$. (a) [3 points] Plot the transformed data and give the SVM decision line. (b) [2 points] Which observations are support vectors? (c) [2 points] Does adding a negative reading $x_5=1.5$ affect the margin? Justify your answer.
中 正类为 0、3、4，负类为 1。用 $\phi(x)=(x,(x-1)^2)$ 映到二维。(a) 画出坐标并写 SVM 分界线。（3 分）(b) 哪些是支持向量？（2 分）(c) 加入负样本 1.5 后间隔是否受影响？证明。（2 分）
提 任意两条能夹住两类的平行支撑线，其间距不可能大于任意一对异类点的距离。先用最近的一对给出上限。
Hint Draw the perpendicular bisector of the two closest opposite-class points. Check the signed scores of the remaining observations before claiming optimality.
图 两点 (0,1) 和 (1,0) 相距 √2 → 中垂线 v = u → 核对其余点
图 正侧两点取等 → 一点独自决定法向量的纵分量 → 区分几何接触和对偶系数
解 **(a)** 变换后各点如下。试用 $f(u,v)=v-u$，正负号给出所在一侧，$\lvert f\rvert/\sqrt2$ 是到中线的垂距。
|样本|坐标|类别|f|
|---|---|---|---|
|1|(0,1)|正|1|
|2|(1,0)|负|−1|
|3|(3,4)|正|1|
|4|(4,9)|正|5|
点 1、2 的距离为 $\sqrt2$。取它们连线的中垂线 **$v=u$**，支撑线为 $v-u=\pm1$，表中其他点也都满足约束。两支撑线距离已经是 $\sqrt2$，再宽就放不下这对异类点。若把 margin 定义成单侧距离，则为 $1/\sqrt2$。
**(b)** 按图上接触间隔线的定义，点 1、2、3 取等。若要求对偶乘子严格为正，则只有 1 和 2。点 4 在带外，故 $\alpha_4=0$。平衡约束给 $\alpha_2=\alpha_1+\alpha_3$，法向量两分量分别要求 $-\alpha_2+3\alpha_3=-1$ 及 $\alpha_1+4\alpha_3=1$。联立可得 $\alpha_3=0,\alpha_1=\alpha_2=1$。
**(c)** 新点为 $(1.5,0.25)$，分数为 −1.25，对负类有 $yf=1.25>1$。旧解仍可行，宽度又不能突破原来那一对点的距离，所以不变。
EN (a) The images are $(0,1),(1,0),(3,4),(4,9)$. The boundary $v=u$ attains the upper bound $\sqrt2$ on full width given by points 1 and 2. (b) Points 1,2,3 touch the margins. Under the positive-multiplier definition only points 1 and 2 qualify, with $\alpha=(1,1,0,0)$. (c) The new negative has score −1.25 and leaves the optimum feasible, so the margin is unchanged.

## F23-III2 | 05 | 聚类演算 | 3 | 8 | 短边如何决定树的最后一次合并 | All single-linkage updates and alternatives | Sp05-4 | 4
The following symmetric table is given as the Euclidean distance matrix of five observations.
|point|1|2|3|4|5|
|---|---|---|---|---|---|
|1|0|2|6|10|9|
|2|2|0|5|9|8|
|3|6|5|0|4|5|
|4|10|9|4|0|3|
|5|9|8|5|3|0|
(a) [3 points] Perform agglomerative single linkage. Give the dendrogram and the updated distance matrix at every step. (b) [3 points] Name and define other linkages. (c) [2 points] Give the p-norm formula and recover Manhattan and Euclidean distances.
中 上表是题给的五点距离矩阵，卷面将它称为欧氏距离。(a) 用单链接凝聚聚类，画树状图，每次合并都写新矩阵。（3 分）(b) 写出其他簇间距离定义。（3 分）(c) 写出 p 范数，说明它如何包含曼哈顿和欧氏距离。（2 分）
提 用 12 记集合 {1,2}。合并后只需重算与这个集合有关的一行一列。树的纵坐标取本次合并距离。
Hint For the merged cluster take the smaller of its two former distances to each remaining cluster. Keep the untouched submatrix.
图 2 合并 1 和 2 → 3 合并 4 和 5 → 4 合并 3 和 45 → 5 合并 12 和 345
图 最终两簇中最近的是点 2 与点 3 → 最后高度 5
解 **(a)** 单链接取两个簇之间最近的一对点，所以 $d(A\cup B,C)=\min(d(A,C),d(B,C))$。初始最小非对角值为 2，先合并 1、2。到 3 的距离为 $\min(6,5)=5$，到 4、5 同理得到 9、8。
|高度 2|12|3|4|5|
|---|---|---|---|---|
|12|0|5|9|8|
|3|5|0|4|5|
|4|9|4|0|3|
|5|8|5|3|0|
第二次合并 4、5。到 12 取 $\min(9,8)=8$，到 3 取 $\min(4,5)=4$。
|高度 3|12|3|45|
|---|---|---|---|
|12|0|5|8|
|3|5|0|4|
|45|8|4|0|
第三次合并 3 和 45。到 12 取 $\min(5,8)=5$。最后一次按这个值合并，矩阵只剩一个零。
|高度 4|12|345|
|---|---|---|
|12|0|5|
|345|5|0|
第四次合完，只余包含全部五点的一个簇。
|高度 5|12345|
|---|---|
|12345|0|
从树的底部向上读，先出现两条各自独立的分枝，点 3 在高度 4 加入右枝。若在 4 与 5 之间切开，恰好留下 $\{1,2\}$ 与 $\{3,4,5\}$。
**(b)** 完全链接取跨簇点对距离的最大值。平均链接把所有跨簇点对的距离求和后除以点对数。质心链接在有坐标时取两个均值向量的距离。例如 3 到 45 的两条边为 4、5，单链接、完全链接、平均链接分别得到 4、5、4.5。
**(c)** 两个向量的距离可写为差向量的范数，$d_p(x,y)=(\sum_{j=1}^{d}|x_j-y_j|^p)^{1/p}$，$p\ge1$。取 $p=1$ 得各坐标绝对差之和，取 $p=2$ 得平方和开根。若差为 (3,4)，分别为 7 与 5。点间度量和簇间链接是两个独立选择。
**多验一步，表里的数能在欧氏空间里精确画出来吗？** 若各项均为精确值，$d(1,4)=10=6+4$ 和 $d(2,4)=9=5+4$ 都使三角不等式取等。于是从点 4 经过 3 作一条射线，点 1、2 都必须在这条射线上，到 3 分别为 6 和 5。这样两点只相距 1，表中却为 2。单链接只需比较题给距离，照表合并即可，无须先找出坐标或擅自修改矩阵。
EN (a) Merge 1 and 2 at 2, 4 and 5 at 3, 3 with 45 at 4, then 12 with 345 at 5. In row order (12,3,4,5), (12,3,45), (12,345), the upper triangles are (5,9,8,4,5,3), (5,8,4), (5), ending in $[0]$. Diagonals are zero and lower triangles symmetric.
(b) Complete linkage uses the largest cross-pair distance, average linkage the cross-pair mean, and centroid linkage the distance between cluster means. (c) For $1\le p<\infty$, $\|x-y\|_p=(\sum_j|x_j-y_j|^p)^{1/p}$. Values 1 and 2 give Manhattan and Euclidean distances.
As a check, if treated as exact, the entries cannot come from Euclidean coordinates. Equalities $d_{14}=d_{13}+d_{34}$ and $d_{24}=d_{23}+d_{34}$ would force $d_{12}=1$, contrary to the given 2. Single linkage uses the table as given.

## F23-III3 | 06 | 反向传播 | 3 | 15 | 从一个权重的更新到验证损失的诊断 | A two-output network and a learning-rate diagnosis | Sp06-4 | 4
Two inputs $(2,-1)$ connect to affine nodes $h_1,h_2$ with biases $b_1,b_2$. Their ReLUs give $h_3,h_4$, feeding linear outputs $o_1,o_2$ with biases $b_3,b_4$. Each weight subscript gives source then destination. Targets are $(1,0.5)$.
|Edges or biases|Values|
|---|---|
|$w_{11},w_{12},w_{21},w_{22}$|1, −0.5, 0.5, −1|
|$w_{31},w_{32},w_{41},w_{42}$|0.5, −1, −0.5, 1|
|$b_1,b_2,b_3,b_4$|0.5, −0.5, −1, 0.5|
(a) [4 points] Compute all hidden and output values. (b) [5 points] Compute mean squared error and update $w_{21}$ once using learning rate 0.1. (c) [2 points] Explain how changing the learning rate affects training. (d) [4 points] After extensive training on one million pairs with several learning rates the validation loss is still high. What would you do and why?
中 输入 $(2,-1)$，两个仿射节点 $h_1,h_2$ 分别经 ReLU 得 $h_3,h_4$，接两个线性输出，目标为 $(1,0.5)$。各边权及按顺序加入的四个偏置见表。下标先写来源再写去向。
(a) 计算中间值和输出。（4 分）(b) 计算均方误差并以学习率 0.1 更新 $w_{21}$ 一次。（5 分）(c) 改变学习率怎样影响训练？（2 分）(d) 用一百万组样本尝试多个学习率，长时间训练后验证损失依然高，怎样处理？解释原因。（4 分）
提 把每条从 $w_{21}$ 到损失的路径写成局部导数的乘积再求和。最后一问仅给了验证损失，需要再看哪条曲线？
Hint Compute the two path derivatives separately. For part (d), decide what missing observation distinguishes a fitting problem from a generalization problem.
图 经 o₁ 的贡献 0.5 → 经 o₂ 的贡献 −2 → 两条路线共 −1.5
图 验证损失高 → 再读训练损失 → 决定增加容量还是控制过拟合
解 **(a)** $h_1=2-0.5+0.5=2$，$h_2=-1+1-0.5=-0.5$。取正部得 $h_3=2,h_4=0$。线性输出 $o_1=0.5(2)-0.5(0)-1=0$，$o_2=-2+0+0.5=-1.5$。
**(b)** 两个输出对损失的导数分别为 $o_1-t_1=-1$ 和 $o_2-t_2=-2$，因为 $L=\frac12[(o_1-t_1)^2+(o_2-t_2)^2]=2.5$。沿路径回传时，$h_1=2$ 使 ReLU 的导数为 1，$w_{21}$ 的入边信号为 −1。
|路径|回传到该权重的贡献|
|---|---|
|经过第一个输出|$(-1)(0.5)(1)(-1)=0.5$|
|经过第二个输出|$(-2)(-1)(1)(-1)=-2$|
把两行相加得到 $\partial L/\partial w_{21}=-1.5$，所以 **$w'_{21}=0.5-0.1(-1.5)=0.65$**。通过 $h_4$ 的边不依赖这个权重。两条路径都必须用更新前的值。
**(c)** 同一个梯度乘上更大的学习率，一次能走得更远，可能更快到达低损失区域，也可能越过低谷、振荡或发散。太小则进展很慢。用本题的梯度，学习率 0.01 只会让系数增加 0.015，原学习率使它增加 0.15。
**(d)** 先对比训练损失。若两者都高，检验能否拟合一小批干净样本，排除实现错误后考虑增加非线性单元。这么小的网络可能不足以表达数据关系。若训练低而验证高，检查划分和分布差异，尝试早停、适当正则化或改善样本代表性。保留独立测试集评价。仅凭验证损失高不能唯一断定欠拟合或过拟合。
EN (a) The hidden values are $(2,-0.5,2,0)$ and outputs $(0,-1.5)$. (b) MSE is 2.5. The two paths contribute 0.5 and −2 to the gradient. Thus $w'_{21}=0.5-0.1(-1.5)=0.65$.
(c) A larger step may accelerate progress but can overshoot or diverge. A small step slows training. (d) Inspect training loss as well. If both losses are high, check the implementation and increase nonlinear capacity if needed. With low training loss, investigate distribution shift and use validation-based early stopping or regularization.

## Sample-1 | 06 | 样题单选 | 1 | 0 | 哪些量由设计者预先选定 | Hyperparameters in a neural network | Sp06-6 | 6
Which statement is correct?
A. The learning rate cannot change during training.
B. Tanh is a nonlinear function commonly used in current CNN classifiers.
C. Data augmentation increases model capacity.
D. The number of neurons per layer is an architecture hyperparameter.
中 选正确项。A 训练中不能调学习率。B tanh 是当前 CNN 分类器中常用的非线性函数。C 数据增强会增加模型容量。D 各层神经元的数量是架构超参数。
提 固定模型的计算图，哪些量是通过梯度拟合的，哪些决定了这张图的尺寸？增加训练图片会改变这张图吗？
Hint Distinguish choosing a layer's width from fitting the entries of its weight matrix. Think about what augmentation changes.
图 选定层宽 → 决定权重形状 → 训练再填入参数
解 **选 D。** 例如把一个 20 维输入接到宽度 8 的全连接层，设计者先决定 8，训练再调整 $20\times8$ 个权重以及 8 个偏置。A 忽略了按轮次降低学习率等做法。B 中 tanh 确实非线性，但按课程讨论的常见 CNN 隐藏层配置，通常以 ReLU 一类激活为代表，不能据此认定 tanh 是默认选择。C 增加的是数据的变化，在网络结构和参数约束不变时，可表示的函数集合没有因此扩大。
EN **D.** Width is an architecture hyperparameter. Learning rates can be scheduled. Tanh is nonlinear, but the common hidden activation in the course's CNN examples is ReLU. Augmentation varies the training examples without enlarging the model class.

## Sample-2 | 01 | 样题短答 | 1 | 0 | 判断学习方式要找监督信号 | Two algorithms for each learning setting | Sp01-2 | 2
Contrast supervised and unsupervised learning. Name two algorithms of each kind.
中 比较监督学习与无监督学习，分别给出两种方法。
提 两边都可能有损失函数。区别在于每个样本是否有外部给定的预测目标。
Hint Consider target labels, then give two methods that require them and two that can operate without them.
图 有目标值 → 线性回归、逻辑回归
图 没有目标值 → K-means、PCA
解 监督学习收到一对对 $(x_i,y_i)$，要学习从输入到目标的关系。例如线性回归对照连续目标减小平方误差，逻辑回归对照类别标签优化对数损失。
无监督学习从输入自身寻找结构。K-means 用到中心的距离把样本分组，PCA 寻找保留较大方差的投影方向。虽然两种方法都有明确优化目标，训练时都无须给每个样本标好它应属于哪一类。
EN Supervised learning fits a mapping from inputs to supplied targets, as in linear and logistic regression. Unsupervised learning finds structure without such target labels, as in K-means and PCA.

## Sample-3 | 06 | 样题构造 | 2 | 0 | 用上下界同时成立检测两位为真 | A window of accepted bit counts | Sp06-5 | 5
Construct and draw a fully connected neural network with three binary inputs, one hidden layer and one output. The output must be 1 exactly when two inputs are 1. Every hidden and output unit applies $H(z)=\mathbf1[z\ge0]$. Give all weights and biases.
中 使用 $z\ge0$ 时为 1 的阈值函数，构造三输入、单隐层、单输出的全连接网络。恰有两个输入为 1 时输出 1。画结构并写明全部权重和偏置。
提 一个节点负责“至少两个”，另一个节点可以直接负责“至多两个”。输出节点再判断两个条件是否同时成立。
Hint Implement lower and upper bounds on the input sum. Combine those two tests with a threshold AND.
图 总数至少 2 → 下界节点为 1
图 总数至多 2 → 上界节点为 1
图 两个条件同时成立 → 输出 1
解 取 $s=x_1+x_2+x_3$。隐藏层用 $a=H(s-2)$ 与 $b=H(2-s)$。这里刻意利用等号落在 1 的一侧。$s=2$ 时两个节点的输入恰好都为零，所以都输出 1。
|节点|按来路顺序的权重|偏置|
|---|---|---|
|a，来自三个输入|1，1，1|−2|
|b，来自三个输入|−1，−1，−1|2|
|输出，来自 a、b|1，1|−2|
输出为 $H(a+b-2)$。输入和依次为 0、1、2、3 时，隐藏值分别为 (0,1)、(0,1)、(1,1)、(1,0)，输出 0、0、1、0。若改用严格正阈值，就要把三个偏置移到半整数位置。可对照 [2024T1 的另一种解法](#F24-III2)，比较两种构造在 111 这一行的隐藏值。
EN Let $s=x_1+x_2+x_3$. Use hidden weights (1,1,1) and (−1,−1,−1) with biases −2 and 2. Output weights (1,1) and bias −2 implement AND. Only $s=2$ passes both inclusive tests. Counts 0,1,2,3 yield 0,0,1,0.
