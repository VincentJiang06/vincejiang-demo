## Sp01-1 | 01 | 任务建模 | 1 | 4 | 同一幅街景，交付三种答案 | Three outputs from one street scene | | 1
A transport group has a set of street photos. It wants to know (a) if a bike appears, (b) where each bike is, and (c) which pixels belong to each individual bike. Name the tasks, give the annotation needed for each and explain why accuracy on (a) cannot validate (c).
中 一组街景照片有三种需求。判断有无单车，框出每辆单车，逐像素区分每辆单车。分别写任务名和需要的标注。为什么第一项的准确率不能证明第三项做得好？
提 假设画面有两辆相互遮挡的单车。第三问能不能只标一整块“单车”区域？
Hint Count the required outputs per image, per object and per pixel. Consider two overlapping bikes.
图 一张照片 → 一个有无标签 → 多个位置框 → 每辆车一张掩膜
解 (a) 是图像级二分类，每张图需要有或无的标签。(b) 是目标检测，每辆单车一个带类别的框。(c) 是实例分割，每个可见的单车像素既要知道类别，也要知道属于哪辆车，可以给每辆车一张二值掩膜。
若图中两辆车都被涂成同一块区域，模型仍可把“有车”判断正确，却没有区分个体。可先按实例匹配，再比较预测和标注的像素交并比，另计漏掉的物体。
EN (a) Image classification needs one presence label. (b) Detection needs a labeled box per bike. (c) Instance segmentation needs a mask per bike. A model can detect presence while merging two instances. Evaluate matched masks and missed objects separately.

## Sp01-2 | 01 | 信号辨析 | 1 | 4 | 日志相同，研究问题改变 | Matching the learning signal to the task | | 2
A library has unlabeled borrowing histories, dates of the next visit and an interface that can recommend a book and later observe whether the user returns. Propose one unsupervised, one supervised and one reinforcement-learning problem using these data. What changes if recommendations are fixed in advance and you only predict clicks?
中 图书馆有借阅记录、下次访问日期，还可以推荐图书并观察读者是否回访。分别提出一个无监督、监督和强化学习任务。若推荐内容事先固定，只预测是否点击，应怎样归类？
提 问清算法是否在选择动作，以及动作会不会影响后续反馈。
Hint Identify the target label or reward. A recorded action can also be a feature in a supervised problem.
图 只有记录 → 分组
图 有下次日期 → 估计等待天数
图 可选择推荐 → 学习长期回访策略
解 用借阅题材比例给读者聚类，不提供已知组别，属于无监督。把下次回访间隔作为连续目标，由此前记录预测等待天数，是监督回归。让算法每次选择推荐内容，并按未来多次回访给奖励，学习长期推荐策略，属于强化学习。
若推荐事先固定，训练数据里只有输入和是否点击的标签，任务就是监督二分类。数据中出现人的反馈，并不足以说明模型学的是一个多步行动策略。
EN Cluster histories without labels. Regress time until the next visit with recorded targets. Choose sequential recommendations to maximize future return rewards. Predicting clicks on fixed recommendations is supervised classification.

## Sp01-3 | 01 | 设计诊断 | 2 | 6 | 逐行划分为何看到了未来 | A validation split for new speakers | | 3
Each of 50 speakers records 20 clips. An engineer normalizes using all clips, shuffles clips into five folds, tries 30 settings and reports the best fold-average as expected performance on new speakers. Identify three risks. Design a replacement with ten unseen test speakers.
中 50 人各录制 20 段音频。先用全体做标准化，再按音频随机分五折，尝试 30 组参数，报告最高五折均分作为新说话者上的效果。指出三处风险，并重设方案，留十人测试。
提 区分样本之间的联系、变换使用的数据和模型选择使用的数据。
Hint Keep the unit of generalization intact. Refit preprocessing within each fold and reserve a final evaluation.
图 留出 10 人 → 其余 40 人按人五折 → 每折训练 32 人、验证 8 人 → 重训后测 10 人
解 第一，同一个人的声音特征会同时出现在训练和验证。第二，标准化参数看过留出数据。第三，用验证均分挑 30 个方案中的赢家，又用同一成绩报告泛化，存在选择偏差。
先按人留出 10 人共 200 段。其余 40 人做分组五折，每轮 32 人的 640 段拟合变换和模型，8 人的 160 段只验证。选定参数后，用全部 40 人重新拟合变换和模型，在 10 位新人的数据上评价一次。若每人段数不相等，还需说明是否按人等权。
EN Speaker overlap, leaked normalization statistics and reuse of the selection score all bias the evaluation. Reserve ten speakers. Split the other forty by speaker into five folds. Fit transformations and models on 32 speakers and validate on eight per round. Refit on forty and evaluate once on the ten held out.

## Sp01-4 | 01 | 指标计算 | 2 | 6 | 精确率也有下限时还能漏几例 | Integer constraints on three metrics | F23-II2 | 4
Among 120 test examples, 40 are positive. There are exactly 7 false positives. Accuracy must be at least 90%, recall must exceed 85%, and precision must be at least 83%. Find the largest feasible number of false negatives. Give the resulting confusion counts.
中 120 个测试样本中有 40 个正例，已知恰有 7 个假阳性。准确率至少 90%，召回率高于 85%，查准率至少 83%。假阴性最多有几个？写出对应四格计数。
提 用一个未知量表示四格。三个上界分别算，最后取最紧的那个。
Hint Let m denote false negatives. True negatives are fixed. Check whether precision imposes a stricter integer bound.
图 固定 TN = 73 → 准确率给 m ≤ 5 → 召回率给 m ＜ 6 → 查准率检验
解 设假阴性为 $m$，则 $TP=40-m$，$FP=7$，$TN=80-7=73$。准确率条件等价于最多 12 个错误，所以 $m+7\le12$，即 $m\le5$。召回率条件 $(40-m)/40>0.85$ 给 $m<6$。
查准率要求 $(40-m)/(47-m)\ge0.83$，分母始终为正。整理得 $0.99\ge0.17m$，即 $m\le5.8235\ldots$。取最大整数 **5**，四格为 TP 35、FN 5、FP 7、TN 73。准确率 90%，召回率 87.5%，查准率约 83.33%，全部满足。
EN With m misses, the counts are $(TP,FN,FP,TN)=(40-m,m,7,73)$. Accuracy gives $m\le5$, recall $m<6$, and precision $0.17m\le0.99$. The maximum is **5**, yielding (35,5,7,73).

## Sp01-5 | 01 | 阈值比较 | 2 | 10 | 最优 F1 和最低代价会选同一条线吗 | Ranking, F1 and the cost of a false alarm | | 5
Scores are 0.95, 0.80, 0.70, 0.60, 0.35, 0.10 in descending order. The labels are 1,0,1,0,1,0. Use score at least threshold as positive. Compare thresholds 0.90, 0.65 and 0.30 by F1 and by cost $FN+3FP$. Compute ROC AUC by pair counting.
中 六个降序分数为 0.95、0.80、0.70、0.60、0.35、0.10，真类依次为 1、0、1、0、1、0。达到阈值判正。用 F1 和代价 $FN+3FP$ 分别比较 0.90、0.65、0.30 三个阈值。再用点对计数求 AUC。
提 三个阈值分别留下前一、三、五个样本。最后一问不用选阈值，只要数每个正例超过几个负例。
Hint Form three confusion tables from prefixes of the ranking. For AUC count correctly ordered positive-negative pairs.
图 只取第 1 名 → 取前 3 名 → 取前 5 名
图 F1 看查准与召回 → 总代价对误报罚三倍 → AUC 用全部排序
解 三个真实正例全部来自第 1、3、5 名。按 $F_1=2TP/(2TP+FP+FN)$ 计算。
|阈值|TP|FP|FN|TN|F1|代价|
|---|---|---|---|---|---|---|
|0.90|1|0|2|3|2/4|2|
|0.65|2|1|1|2|4/6|4|
|0.30|3|2|0|1|6/8|6|
按 F1 选 0.30，按代价选 0.90。后者允许漏掉两例来避免昂贵的误报。AUC 另看全部 $3\times3=9$ 个正负点对。三位正例分别超过 3、2、1 位负例，AUC 为 $6/9=2/3$。
EN The count rows $(TP,FP,FN,TN)$ are (1,0,2,3), (2,1,1,2), (3,2,0,1). F1 is 0.50, 2/3, 0.75, so 0.30 wins. Costs are 2,4,6, favoring 0.90. Six of nine pairs are correctly ranked, giving AUC 2/3.

## Sp01-6 | 01 | 曲线计算 | 2 | 6 | 验证最低的一轮与最低训练损失 | Selecting an epoch and decomposing error | F23-I10 | 6
At epochs 5,10,15,20 the training losses are 8,4,2,1 and validation losses are 9,5,6,8. Select a checkpoint. In a separate calculation, models fitted to two equally likely training sets predict 2 and 6 at the same fixed input. The true conditional mean is 5 and the independent noise variance is 1. Compute squared bias, variance and expected test MSE.
中 第 5、10、15、20 轮的训练损失分别为 8、4、2、1，验证损失为 9、5、6、8。选保留哪一轮。另在固定输入，两种等可能训练集产生的预测是 2、6，真实条件均值为 5，独立噪声方差为 1。求偏差平方、方差和期望测试 MSE。
提 前问沿训练时间比较同一划分，后问沿重新抽取的训练集比较同一位置的预测。
Hint Minimize validation loss first. For the second part take expectation over the two training sets, then add the irreducible noise.
图 验证 9、5、6、8 → 保留第 10 轮
图 平均预测 4 → 偏差平方 1 ＋ 方差 4 ＋ 噪声 1 → 6
解 保留第 10 轮。之后训练误差仍降，验证却升，显示过拟合迹象。最终应用另一份测试集评价。
平均预测为 4，偏差为 $4-5=-1$，偏差平方为 1。按两种训练集各占一半，方差为 $[(2-4)^2+(6-4)^2]/2=4$，这里求分布期望，无须使用样本方差的自由度修正。再加噪声方差 1，得到期望测试误差 **6**。
EN Save epoch 10 because validation loss is minimal there. Mean prediction is 4, squared bias 1 and prediction variance 4. Independent noise adds 1, giving test MSE **6**.

## Sp02-1 | 02 | 矩阵建模 | 1 | 4 | 特征变形和参数变形 | Linear in which unknowns? | | 1
Consider the model $a+b\sin x+cx^2$ at inputs $0,\pi/2,\pi$. Write its design matrix and the prediction at $\pi/2$ for $(a,b,c)=(1,2,0)$. Would the same construction work directly for $a+\sin(bx)+cx^2$?
中 给定三个输入 $0,\pi/2,\pi$，写出 $a+b\sin x+cx^2$ 的设计矩阵。参数为 (1,2,0) 时第二个预测值是多少？若把 b 移到正弦函数里面，还能直接照做吗？
提 能当作矩阵一列的量，在知道输入以后就应当能确定。
Hint Fill each row with known basis values. Check whether the basis itself depends on the unknown b.
图 输入 x → 固定列 1、sin x、x² → 乘参数向量
解 各行均为 $[1,\sin x,x^2]$，得到
$$X=\begin{pmatrix}1&0&0\\1&1&\pi^2/4\\1&0&\pi^2\end{pmatrix}.$$
第二行与参数做内积得 $1+2+0=3$。若改成 $\sin(bx)$，在估计 b 以前，第二列就不能确定为一组固定数。模型对 b 非线性，不能直接拿这张表一次求普通最小二乘解。
EN The rows are $(1,0,0),(1,1,\pi^2/4),(1,0,\pi^2)$. The second prediction is 3. Moving b inside sine makes the feature depend on an unknown and destroys this linear parameterization.

## Sp02-2 | 02 | 回归计算 | 2 | 10 | 拟合以后用两个垂直条件验算 | Fit a line and verify the residuals | | 2
Fit $y=b+wx$ by OLS on (1,2), (2,4), (3,3), (4,7). Compute the prediction at 5, RSS, and the two residual inner products implied by the normal equations.
中 对 (1,2)、(2,4)、(3,3)、(4,7) 用最小二乘拟合带截距直线。预测 x 为 5 时的 y，计算训练 RSS，并用正规方程给出的两个残差内积验算。
提 求均值后列两列偏差。最后的两项核验分别对应常数列和原始输入列。
Hint Center both columns, compute the slope and recover the intercept. Check the residual against both columns of the original design.
图 均值 (2.5,4) → 交叉和 7，平方和 5 → 斜率 1.4 → 截距 0.5
解 $\bar x=2.5,\bar y=4$。输入偏差为 −1.5、−0.5、0.5、1.5，输出偏差为 −2、0、−1、3。交叉和 $3+0-0.5+4.5=7$，输入平方和 $2.25+0.25+0.25+2.25=5$。故 $\hat w=7/5=1.4$，$\hat b=4-1.4(2.5)=0.5$。在 5 处预测 **7.5**。
训练预测为 1.9、3.3、4.7、6.1。观测减预测得残差 0.1、0.7、−1.7、0.9，平方和为 $0.01+0.49+2.89+0.81=4.20$。残差和为 0，输入加权和 $0.1+1.4-5.1+3.6=0$，两列都通过检验。新点 5 不参与训练残差。
EN The centered cross sum is 7 and the input sum of squares is 5. Thus $\hat y=0.5+1.4x$ predicts 7.5 at 5. The residuals are (0.1,0.7,−1.7,0.9) with RSS 4.2. Their sum and their dot product with (1,2,3,4) are both zero.

## Sp02-3 | 02 | 秩与唯一性 | 2 | 6 | 同样的训练预测，两个新点答案 | A rank-deficient fit at a new feature vector | F23-I1 | 3
Consider a no-intercept model with design rows (1,2), (2,4), (3,6) and targets 3,6,9. Describe every OLS minimizer. Compare two of them on input (1,0). Find the minimum-length minimizer.
中 无截距模型的三行特征为 (1,2)、(2,4)、(3,6)，目标为 3、6、9。写出所有最小二乘解，用其中两个预测 (1,0)，再求长度最短的解。
提 拟合值只依赖一个线性组合。用自由参数表示直线，在该线上最小化两个系数的平方和。
Hint The second column is twice the first. Parameterize the exact-fit constraint and minimize the squared norm along it.
图 w₁ ＋ 2w₂ = 3 → 训练零残差 → 新点只读取 w₁
解 每一行都是第一行的倍数。要使残差为零，只需 $w_1+2w_2=3$。全部解为 $(3-2t,t)$，任意实数 t 都可。比如 (3,0) 和 (1,1) 训练预测相同，但对 (1,0) 分别给 3 和 1。
最小长度令 $J(t)=(3-2t)^2+t^2$ 最小。导数 $10t-12$ 为零得 $t=6/5$，二阶导数为 10，因此最短解为 $(3/5,6/5)$。代回第一行得 $3/5+12/5=3$。
EN All solutions are $(3-2t,t)$. At (1,0), (3,0) predicts 3 and (1,1) predicts 1. Minimizing $(3-2t)^2+t^2$ gives $t=6/5$ and minimum-norm fit $(3/5,6/5)$.

## Sp02-4 | 02 | 投影解释 | 2 | 6 | 测试集的 R² 可以比零更小吗 | A negative test R-squared | | 4
On a test set, true responses are (1,2,3) and predictions are (3,3,3). Use the mean of these test responses as the comparison constant. Compute RSS, baseline RSS and $R^2$. Why is the result consistent with OLS training with an intercept?
中 一组测试真值为 (1,2,3)，预测为 (3,3,3)。以这组真值的均值作常数基线，计算 RSS、基线 RSS 和 $R^2$。为什么这不违背带截距最小二乘的性质？
提 常数预测属于带截距模型的候选范围。最小化发生在哪一批数据上？
Hint Compare the sum of squared deviations from 3 with those from 2. Separate a training-set guarantee from a held-out observation.
图 预测 3 的 RSS 为 5 → 预测均值 2 的 RSS 为 2 → 比基线更差
解 预测残差为 −2、−1、0，所以 $RSS=5$。测试均值为 2，离差为 −1、0、1，基线平方和为 2。故 $R^2=1-5/2=-1.5$。负号表示在这个测试集上模型比这个常数基线产生了更大的平方误差。
带截距 OLS 在**训练集**上可随时选择全部斜率为零、截距为训练均值，因此训练残差不会更大。这里没有用测试集重新选系数，保证自然不能跨到测试集。
EN RSS is 5 and the baseline sum of squares is 2, giving $R^2=-1.5$. The intercept-only training mean was available during training. The fitted model has no corresponding dominance guarantee on new observations.

## Sp02-5 | 02 | 正则比较 | 3 | 10 | 在两条正交方向上比较收缩程度 | Ridge and Lasso in orthogonal coordinates | | 5
Centered data satisfy $X^\top X=\operatorname{diag}(9,1)$ and $X^\top y=(18,2)^\top$. For objective $\frac12\|y-Xw\|^2$ compute OLS. Then add either $\frac32\|w\|^2$ or $3\|w\|_1$. Find both regularized fits and explain which feature shrinks more.
中 数据已居中，$X^\top X$ 为对角阵，两个对角元是 9 和 1，$X^\top y=(18,2)^\top$。平方损失取一半。先求 OLS，再分别加 $\frac32\|w\|^2$ 和 $3\|w\|_1$ 求解。哪一维收缩更明显？
提 把两维拆成两个独立的一元二次式。L1 在零点分别检查两边的斜率。
Hint In one coordinate write the smooth term as $s w^2/2-cw$. For L1, test positive, negative and zero cases.
图 原斜率同为 2 → 较小曲率更容易被惩罚拉动 → 第二维在 L1 下归零
解 记各方向 $s_j=(X^\top X)_{jj}$，$c_j=(X^\top y)_j$。忽略常数，第 j 项为 $s_j w_j^2/2-c_jw_j$。OLS 解为 $c_j/s_j$，得到 (2,2)。
Ridge 的导数多出 $3w_j$，所以新值为 $c_j/(s_j+3)$，即 $(18/12,2/4)=(1.5,0.5)$。第二维只剩原来的四分之一。
Lasso 正半轴解为 $(c_j-3)/s_j$，前提是它为正。第一维为 $15/9=5/3$。第二维在零左边的导数极限为 $-2-3=-5$，右边为 $-2+3=1$，最小值在零。答案 **$(5/3,0)$**。第二维原损失较平，系数变化带来的拟合代价较小。
EN OLS is (2,2). Ridge changes each denominator from $s_j$ to $s_j+3$, giving (1.5,0.5). Lasso gives $(5/3,0)$ because the second correlation 2 is below the threshold 3. The second coordinate has less curvature and shrinks more.

## Sp02-6 | 02 | 降维作图 | 2 | 6 | 方差保留九成，标签却消失 | High variance but no class separation | F23-II4 | 6
Four centered points are $(3,1),(-3,1),(3,-1),(-3,-1)$. The top two are positive, the bottom two negative. Determine the first principal direction, fraction of variance retained, and whether one threshold separates their scores. Suggest a separating direction.
中 四点为 $(3,1),(-3,1),(3,-1),(-3,-1)$，上排为正，下排为负。求第一主方向、解释方差占比、投影后能否一道阈值分开，以及一个可分方向。
提 比较横向、纵向平方和，核对交叉项。列出每个投影分数对应哪些标签。
Hint Form the scatter matrix. Look for two opposite labels sharing exactly the same projected coordinate.
图 横轴平方和 36，纵轴 4 → PCA 选横轴 → 每个横坐标有两种标签
解 四个横纵乘积相加为 0，散布矩阵为 $\operatorname{diag}(36,4)$。最大特征值对应横轴，单位方向可取 $(1,0)^\top$，方差占比 $36/(36+4)=90\%$。
投影分数为 3、−3、3、−3。相同分数同时属于正负两类，任何只看这个分数的阈值都分不开。改投纵轴，分数为 1、1、−1、−1，在 0 处切就行。它只保留 10% 的方差，却完整保留这里的标签区别。
EN The scatter matrix is diagonal with entries 36 and 4. The horizontal axis retains 90% of the variance. Both signs occur at each projected value, so no threshold works. On the vertical axis a threshold of zero separates the classes.

## Sp03-1 | 03 | 边界计算 | 1 | 4 | 几率翻倍后怎样移动边界 | Odds and two decision thresholds | | 1
The score is $z=(\ln2)x-\ln4$ and $p=\sigma(z)$. Find p at $x=3$, the odds multiplier for one extra unit of x, and the smallest x satisfying $p\ge0.8$.
中 模型分数为 $z=(\ln2)x-\ln4$，$p=\sigma(z)$。求 x 为 3 时的概率。每多一单位 x，正类几率变为几倍？达到概率 0.8 的最小 x 为多少？
提 先把分数改写为 $(x-2)\ln2$。几率是概率与补概率之比。
Hint Work with $p/(1-p)$ before converting back to probability.
图 分数 (x−2)ln2 → 几率 2 的 x−2 次方 → 概率为几率除以 1 加几率
解 $x=3$ 时 $z=\ln2$，几率为 $e^z=2$，概率为 $2/(1+2)=2/3$。x 每增加 1，几率乘 2，概率则会逐渐靠近 1。
阈值 0.8 对应几率 $0.8/0.2=4$。由 $2^{x-2}\ge4$ 得 $x\ge4$。在 $x=4$ 时恰好为 0.8，等号允许取到。
EN At 3 the odds are 2 and p is 2/3. The odds double for each unit increase. Requiring odds at least 4 gives $x\ge4$.

## Sp03-2 | 03 | 似然计算 | 2 | 6 | 分类正确数一样，哪组概率更好 | Equal accuracy and different log loss | F23-I2 | 2
Labels are (1,0,1). Model A gives positive probabilities (0.8,0.2,0.4), model B gives (0.95,0.05,0.01). At threshold 0.5 compare accuracy, likelihood and mean binary cross-entropy assuming independent samples.
中 真值为 (1,0,1)。模型 A 的正类概率为 (0.8,0.2,0.4)，B 为 (0.95,0.05,0.01)。假定样本独立，按 0.5 阈值比较准确率、似然和平均交叉熵。
提 第二个观测的正确类别概率要取补数。把整批似然取负对数，再除以 3。
Hint Both models make the same hard predictions. Compare how much probability each assigns to the missed positive.
图 预测类别均为 1、0、0 → 似然看真实类概率的乘积 → 第三例拉开差距
解 两者预测都是 (1,0,0)，准确率同为 $2/3$。第二例实际为 0，取 $1-p$。A 的似然为 $0.8\cdot0.8\cdot0.4=0.256$，B 为 $0.95\cdot0.95\cdot0.01=0.009025$。
平均交叉熵分别为 $-\ln(0.256)/3\approx0.4542$ 和 $-\ln(0.009025)/3\approx1.5693$。A 较低。B 在前两例稍有提升，但给第三例真类的概率只有 0.01，负对数对这一项的惩罚很大。
EN Both predict (1,0,0) and score 2/3 accuracy. Likelihoods are 0.256 and 0.009025. Mean losses are approximately 0.4542 and 1.5693, favoring A because B is extremely confident in its wrong prediction.

## Sp03-3 | 03 | 梯度计算 | 2 | 10 | 平均损失与总损失怎样换算步长 | A simultaneous logistic update | | 3
For a one-feature logistic model with intercept, the examples $(x,y)$ are (2,1), (0,0), (−2,0). Initially $w=b=0$. Take one full-batch step on mean BCE with rate 0.6. Give the gradient, updated parameters, and new probability at $x=2$. If the sum loss is used, what rate reproduces this step?
中 单一特征的逻辑回归含截距，三组 (x,y) 为 (2,1)、(0,0)、(−2,0)。初始权重、偏置都为零。平均二元交叉熵下用学习率 0.6 更新一次整批。写出梯度、新参数和 x 为 2 时的新概率。若改用求和损失，学习率选多少才能复现？
提 每个样本在旧参数下的概率都相同。偏置的输入列是一列 1。
Hint Multiply each residual by x for the weight gradient and by one for the bias gradient. Apply the batch divisor only once.
图 误差 −0.5、0.5、0.5 → 权重贡献 −1、0、−1 → 取平均再更新
解 旧概率均为 0.5，$p-y=(-0.5,0.5,0.5)$。导数分别为 $g_w=(-1+0-1)/3=-2/3$ 和 $g_b=(-0.5+0.5+0.5)/3=1/6$。偏置梯度为正，因为平均正类概率高于实际正类比例。
更新得 $w'=0-0.6(-2/3)=0.4$，$b'=0-0.6(1/6)=-0.1$。新分数为 $0.4(2)-0.1=0.7$，概率约 0.6682。求和损失会把梯度乘 3，因此学习率要除以 3，取 **0.2**。逐例算完就更新，会使后面样本使用不同旧参数，通常得不到这个结果。
EN The mean gradient in (w,b) order is $(-2/3,1/6)$. The new parameters are $(0.4,-0.1)$, yielding $\sigma(0.7)\approx0.6682$. A summed loss has three times the gradient, so use rate 0.2.

## Sp03-4 | 03 | 收敛计算 | 2 | 6 | 每步越过最优点，还能收敛吗 | Oscillatory convergence in one dimension | F23-I9 | 4
Use GD on $L(w)=2(w-3)^2$ starting from 7 at rate 3/8. Write the first three updates. Find the first k with $L(w_k)\le0.1$. What changes at rate 1/2?
中 从 7 出发，以步长 3/8 最小化 $L(w)=2(w-3)^2$。写前三步，求首次达到 $L(w_k)\le0.1$ 的 k。若步长改成 1/2 呢？
提 直接递推到最优点的有符号距离 $w_k-3$，再把它平方。
Hint The displacement from the minimum is multiplied by a constant that may be negative.
图 距离 4 → −2 → 1 → −0.5 → 继续减半
解 导数为 $4(w-3)$。记 $e_k=w_k-3$，则 $e_{k+1}=(1-4\eta)e_k=-e_k/2$。前三次的新参数为 1、4、2.5，每次越到另一侧但距离越来越小。
初始损失为 32，每步乘 1/4。第四步为 $32/256=0.125$，第五步为 $32/1024=0.03125$，首次达标是 **5**。若步长为 1/2，倍数为 −1，参数在 7 与 −1 间往返，损失一直为 32。
EN The displacement is multiplied by −1/2. Parameters are 1,4,2.5 after the first three steps. Loss is $32(1/4)^k$, first at most 0.1 at k=5. Rate 1/2 gives factor −1 and constant loss.

## Sp03-5 | 03 | 概率计算 | 2 | 6 | 大分数计算与梯度求和 | Stable softmax and its gradient | F23-I5 | 5
A classifier has logits $(1000,1000+\ln2,1000+\ln5)$ with the second class correct. Compute probabilities without evaluating a huge exponential. Find the cross-entropy and gradient with respect to all three logits. Explain why its entries sum to zero.
中 三个分数为 $(1000,1000+\ln2,1000+\ln5)$，第二类为真。避免计算巨大指数，求概率、交叉熵、三个分数的梯度。为何梯度和为零？
提 三个分数一起移动相同距离时，分子和分母会多出同一因子。
Hint Remove a common offset. The direction (1,1,1) leaves all probabilities unchanged.
图 同减 1000 → 指数 1、2、5 → 归一后减去真类向量
解 共同减去 1000，指数为 (1,2,5)，总和 8，概率为 $(1/8,1/4,5/8)$。第二类损失为 $-\ln(1/4)=\ln4$。
梯度是概率减去 one-hot 标签 $(0,1,0)$，即 $(1/8,-3/4,5/8)$。两列相减前都加到 1，因此相减后和为零。几何上，沿 (1,1,1) 改变分数不影响损失，方向导数必须为零。
EN Subtract 1000 to obtain exponentials 1,2,5. The probabilities are $(1/8,1/4,5/8)$, loss $\ln4$ and gradient $(1/8,-3/4,5/8)$. A common shift has zero directional derivative, so the entries sum to zero.

## Sp03-6 | 03 | 凸性证明 | 3 | 10 | 凸目标为何会有整条最优直线 | A flat direction in logistic loss | | 6
Two examples both have feature vector $(1,1)$ but opposite labels. With no intercept and summed logistic loss, characterize all minimizers. Compute the Hessian at (0,0), give one zero-curvature direction, and identify the unique minimizer after adding $\lambda\|w\|^2$ for $\lambda>0$.
中 只有两个样本，特征都为 (1,1)，一个正类一个负类。无截距，取逻辑回归损失总和。求所有最小点、原点处的 Hessian 及一个零曲率方向。加上 $\lambda\|w\|^2$ 且 $\lambda>0$ 后解是什么？
提 两个样本共享分数。把两项损失相加只需要一个概率。
Hint Maximize $p(1-p)$ for the common probability p. The two design columns coincide.
图 共享分数 w₁＋w₂ → 最佳概率 1/2 → 最优直线 → 正则选原点
解 令 $z=w_1+w_2$、$p=\sigma(z)$。损失为 $-\ln[p(1-p)]$，因 $p(1-p)=1/4-(p-1/2)^2$，在 $p=1/2$ 时损失最小。故 $w_1+w_2=0$ 整条直线都是解。
原点处每例 $p(1-p)=1/4$，两例各贡献一次特征外积。$H=\frac12\begin{pmatrix}1&1\\1&1\end{pmatrix}$，它乘 $(1,-1)^\top$ 得零。这条方向上分数根本没变。
加入正惩罚后，原点在原目标已最优，同时惩罚为零。任何其他点惩罚都更大，故唯一解为 (0,0)。
EN Both samples share p, so maximizing $p(1-p)$ gives $p=1/2$ and $w_1+w_2=0$. At zero, the Hessian is one half times the all-ones 2×2 matrix. Its null direction is (1,−1). Positive quadratic regularization selects the origin uniquely.

## Sp04-1 | 04 | 几何计算 | 1 | 4 | 同一条边界的两组系数 | Perpendicular distance under rescaling | | 1
A classifier has $f(x)=6x_1+8x_2-20$. At $x=(1,3)$ with label −1 give the predicted label, functional margin, signed geometric margin including the label, and foot on the plane. Which quantities change if f is halved?
中 分数为 $6x_1+8x_2-20$，样本 (1,3) 标签 −1。求预测、函数间隔、含标签的几何间隔和垂足。整个 f 除以 2 后哪些改变？
提 做垂足要用带正负的原分数。标签只决定回答“是否在正确一侧”时的符号。
Hint Compute the raw score and normal length. Subtract the projection in the normal direction from x.
图 原分数 10 → 法向量长 10 → 点在正侧 1 单位 → 与标签相反
解 分数 $6+24-20=10$，预测 +1，函数间隔 $yf=-10$。法向量长度为 $\sqrt{36+64}=10$，含标签的几何间隔为 −1。垂足为 $x-f(x)w/\|w\|^2=(1,3)-0.1(6,8)=(0.4,2.2)$，代回分数为零。
f 减半时预测仍为正，函数间隔变为 −5，法向量也缩短一半，所以几何间隔与垂足不变。
EN The score is 10 and the class is positive. The functional and signed geometric margins are −10 and −1. The foot is (0.4,2.2). Halving f changes the functional margin to −5 but leaves the geometry and prediction unchanged.

## Sp04-2 | 04 | 上界证明 | 3 | 10 | 最近异类样本对还不够紧时 | A convex-hull certificate for the widest strip | | 2
Positive samples are (4,0) and (4,6). The only negative sample is (0,2). Find a canonical hard-margin separator, its full width and the contact points. Prove maximality. Why does the closest opposite-class sample pair alone give a loose bound?
中 正类为 (4,0)、(4,6)，负类为 (0,2)。求规范化硬间隔分类器、总带宽和贴面点，证明最优。为什么只找最近异类样本对无法给出刚好相等的上界？
提 负点的水平投影虽然不是原样本，却位于两个正点的连线上。线性分数如何作用在凸组合上？
Hint Form the point (4,2) as a convex combination of the positives. A feasible affine score also constrains that point.
图 两正点连线 → 内部点 (4,2) → 水平到负点距离 4 → 建立可达上界
解 正支撑线取 $x_1=4$，负支撑线取 $x_1=0$，中线为 $x_1=2$。要让两支撑面分数为 +1 和 −1，取 **$f=x_1/2-1$**。三点均贴面。$\|w\|=1/2$，总带宽为 $2/(1/2)=4$。
点 $(4,2)=\frac23(4,0)+\frac13(4,6)$。任意可行仿射分数在这里也至少为 1，因为是两个正点分数的加权平均。这个点离负点恰好 4，任何可行带都不可能更宽。真正的最近异类样本对距离为 $\sqrt{20}>4$，单用它还没有排除 4 到 $\sqrt{20}$ 之间的宽度。
EN The canonical score $f=x_1/2-1$ puts all three points on the two margins. The full width is 4. The positive convex combination (4,2) must remain on the positive side of the strip, and it lies exactly 4 from (0,2). This certifies optimality, while the nearest observed pair is $\sqrt{20}$ apart.

## Sp04-3 | 04 | 增量判断 | 3 | 10 | 新样本进入旧间隔以后再求解 | Recomputing the margin after adding two points | F25-III1 | 3
Map scalars by $\phi(x)=(x,x^2)$. Positive samples are $x=\pm2$ and the negative sample is $x=0$. Find the maximum-margin decision line and width. Add **both** $x=-1$ and $x=1$ as negatives. Recompute and prove the new width.
中 输入经 $\phi(x)=(x,x^2)$ 映射。正类为 $-2,2$，负类为 0。先求最大间隔线和总宽度，再同时新增负类 $-1,1$。求新边界并证明新宽度最优。
提 正类线段上有一个纵轴上的中点。新增负类也有这样的中点。比较它们的高度，别只判断原分类的正负号。
Hint Test the new points against the canonical margin, then use the two class-segment midpoints to bound any separating width.
图 正类高度 4 → 原负类高度 0 → 边界高度 2
图 新负类高度 1 → 旧线仍能分类但违反间隔 → 新边界高度 2.5
解 正点为 $(\pm2,4)$，负点为 (0,0)。规范分数为 $f=v/2-1$，分界 $v=2$，总宽 4。正类中点 (0,4) 到原点相距 4，给出最优上界。
两个新负点为 $(\pm1,1)$，旧分数都为 −0.5。虽在负侧，函数间隔只有 0.5，违反至少为 1 的约束。现在用 $v=1$ 和 $v=4$ 作支撑线，得到 **$v=2.5$，总宽 3**。规范分数为 $(2v-5)/3$，原来的负点得 $-5/3$，仍合格。
新负类线段的中点 (0,1) 与正类中点 (0,4) 相距 3，证明再宽就不可行。此题的新点与历年题落在旧带外的情况不同，单看有无错分会漏判。
EN Initially $f=v/2-1$, boundary $v=2$, width 4. Both new negatives score −0.5 and violate the old margin. The new score is $(2v-5)/3$, boundary $v=2.5$, width 3. The class hulls contain (0,1) and (0,4), certifying that 3 is maximal.

## Sp04-4 | 04 | 对偶核验 | 3 | 10 | 从三个乘子恢复分类器 | Recovering a separator and checking KKT | F23-II6 | 4
The labeled points in order are $(1,1,+1),(1,-1,+1),(-1,0,-1)$, written as $(x_1,x_2,y)$. A candidate hard-margin dual solution is $(1/4,1/4,1/2)$. Recover w and b, check KKT, and compare primal and dual objectives.
中 三个点按坐标和标签列为 $(1,1,+1),(1,-1,+1),(-1,0,-1)$。硬间隔对偶候选解为 $(1/4,1/4,1/2)$。求 w 和 b，核对 KKT 并比较原问题和对偶问题的目标值。
提 负类坐标与标签各有一个负号。平衡条件按带符号乘子求和，目标函数第一项按乘子本身求和。
Hint Compute $\sum_i\alpha_i y_i$ and $\sum_i\alpha_i y_i x_i$ separately. Use one positive multiplier to recover the intercept.
图 乘子非负且平衡 → 加权法向量 (1,0) → 恢复 b → 两种目标相等
解 乘子都为正，带标签的和 $1/4+1/4-1/2=0$。法向量为 $(1/4,1/4)+(1/4,-1/4)+(1/2,0)=(1,0)$。第一点必须取等，$1+b=1$，所以 $b=0$。
三点的 $yf$ 都为 1，原始约束成立，且互补乘积均为零。两个驻点条件正是刚才的平衡式和法向量恢复式。原目标为 $\|w\|^2/2=1/2$，对偶目标为 $\sum\alpha_i-\|w\|^2/2=1-1/2=1/2$。相等证明最优。
EN All multipliers are nonnegative, $\sum\alpha_i y_i=0$ and $w=(1,0)$. A tight point gives $b=0$. Each signed margin is 1, so feasibility and complementary slackness hold. Primal and dual values both equal 1/2.

## Sp04-5 | 04 | 核计算 | 2 | 6 | 显式映射和核展开算同一分数 | A quadratic kernel solved twice | | 5
For scalar inputs use $K(x,z)=(1+xz)^2$. A trained expansion has support inputs 2 and −1, labels +1 and −1, coefficients 2/27 each and intercept −7/9. Compute the score at 1 using the kernel and again using an explicit map. What would a map missing the square root of two change?
中 核为 $K(x,z)=(1+xz)^2$。核展开的两个输入为 2 和 −1，标签分别为正和负，系数均为 2/27，截距 −7/9。分别用核函数和显式映射算输入 1 的分数。若映射中漏掉根号二，会改变哪一项？
提 将核展开成常数、一次乘积和二次乘积，分给两个输入的中间坐标。
Hint Use the basis $(1,\sqrt2x,x^2)$. Form the signed difference of the two feature vectors.
图 K(2,1) = 9，K(−1,1) = 0 → 差乘 2/27 → 再加偏置
解 分数为 $2(9-0)/27-7/9=-1/9$，判负。取 $\phi(x)=(1,\sqrt2x,x^2)$，则 $w=2[\phi(2)-\phi(-1)]/27=(0,2\sqrt2/9,2/9)$。再与 $(1,\sqrt2,1)$ 做内积得 2/3，减去 7/9 后仍为 −1/9。
若中间坐标直接写 x，两个向量点积里只剩 $xz$，少了另一个 $xz$。对应新分数为 $2(3+3)/27-7/9=-1/3$，当前类别碰巧没变，分数已经不同。
EN Direct evaluation gives $2(9-0)/27-7/9=-1/9$. The map $(1,\sqrt2x,x^2)$ gives weight $(0,2\sqrt2/9,2/9)$ and the same score. Omitting $\sqrt2$ changes $2xz$ to $xz$, reducing the score to −1/3.

## Sp04-6 | 04 | 软间隔比较 | 2 | 6 | 两个候选在什么 C 值交换优劣 | The cost at which two soft margins tie | | 6
Consider only these two candidates. A has squared norm 2 and signed functional margins (2,0.5,−0.5). B has squared norm 8 and margins (1,1,1). Evaluate $\|w\|^2/2+C\sum_i\max(0,1-m_i)$ for $C>0$. Find the tie and discuss the preferred candidate on each side.
中 只在两个候选中比较。A 的法向量平方长度为 2，三个函数间隔为 (2,0.5,−0.5)。B 的平方长度为 8，三个间隔均为 1。按题示软间隔目标求打平的 C，并解释两侧选谁。
提 第二个间隔虽然为正，仍小于 1。它对代价有贡献。
Hint Compute hinge penalties separately and compare two affine functions of C.
图 A 的铰链项 0、0.5、1.5 → A 代价 1＋2C
图 B 全部达标 → B 代价 4
解 A 的三项松弛量为 $0,0.5,1.5$，故 $J_A=1+2C$。B 无违反间隔的点，$J_B=4$。令 $1+2C=4$ 得 **$C=1.5$**。低于 1.5 时 A 更优，高于 1.5 时 B 更优。
A 只有第三点错分，第二点也会受罚。增大 C 会放大这两项，直到超过法向量较短带来的优势。这只比较了给定两种方案，无法据此认定其中之一是所有模型里的最优解。
EN A incurs hinge penalties 0,0.5,1.5 and has objective $1+2C$. B has objective 4. They tie at 1.5. A wins below it and B above it among these two candidates.

## Sp05-1 | 05 | 距离比较 | 1 | 4 | 换一种距离会不会换最近邻 | Nearest neighbors under three norms | | 1
Relative to the origin, A is (4,0) and B is (2,3). Which is closer under Manhattan, Euclidean and Chebyshev distances? Can cosine similarity to the origin break the disagreement?
中 从原点看，A 为 (4,0)，B 为 (2,3)。曼哈顿、欧氏、切比雪夫距离各选谁更近？能否再用与原点的余弦相似度裁决？
提 比较各坐标绝对值之和、平方和与最大值。余弦的分母要检查。
Hint Compare the one-norm, squared two-norm and maximum component. Inspect the norm of the reference vector.
图 A 三种距离都是 4 → B 为 5、√13、3 → 不同距离选不同点
解 A 的三种距离都是 4。B 的曼哈顿距离为 $2+3=5$，欧氏距离 $\sqrt{4+9}=\sqrt{13}<4$，切比雪夫距离为 3。依次选 **A、B、B**。第一种惩罚各维差异之和，最后一种只看最大的差异。
原点是零向量，余弦相似度的分母含零，定义不成立。把它强行填成 0 会引入额外约定。
EN A has distance 4 in all three norms. B has distances $5,\sqrt{13},3$. The winners are A, B, B. Cosine similarity to a zero vector is undefined.

## Sp05-2 | 05 | 聚类演算 | 2 | 6 | 平局规则改变了最终划分 | K-means with an exact tie | F23-II7 | 2
Run one-dimensional K-means on 0,2,4,6,8 starting at centers 2 and 6. First assign ties to the lower-index center and run to convergence. Restart from the same initial centers, assign ties to the other center and again run to convergence. Compare the final clusters and SSEs.
中 对 0、2、4、6、8 做一维 K-means，初始中心为 2、6。先规定等距时选第一个中心，再独立重跑并规定平局选第二个中心。分别求最终归属和 SSE。
提 先处理唯一平局的点，再取各簇均值。新分界点是两均值的中点。
Hint Identify the midpoint initially. Recompute both means, then verify stability with the new midpoint.
图 4 归左 → 中心 2、7 → 分界 4.5
图 4 归右 → 中心 1、6 → 分界 3.5
解 平局归左时，第一轮分成 $\{0,2,4\}$、$\{6,8\}$，新中心为 2、7。中点 4.5，下一轮没有点换簇。平方和为 $(4+0+4)+(1+1)=10$。
平局归右时，分成 $\{0,2\}$、$\{4,6,8\}$，新中心为 1、6。中点 3.5，归属同样稳定，平方和为 $(1+1)+(4+0+4)=10$。两种划分中 4 的同簇伙伴不同，不能用调换簇号解释。
EN Assigning 4 left yields clusters {0,2,4} and {6,8} centered at 2 and 7. Assigning it right yields {0,2} and {4,6,8} centered at 1 and 6. Both are stable and both have SSE 10.

## Sp05-3 | 05 | 密度判断 | 3 | 10 | 能碰到两个核心的点能否把两簇连起来 | A shared border in DBSCAN | | 3
Data on the line are −1.8, −1.7, −1.6, −0.9, 0, 0.9, 1.6, 1.7, 1.8, 4. Use closed radius 1, counting the point itself. Classify all points with MinPts 4. Does zero connect the two dense groups? Repeat the connectivity decision with MinPts 3.
中 一维点为 −1.8、−1.7、−1.6、−0.9、0、0.9、1.6、1.7、1.8、4。闭邻域半径为 1，计入自身。MinPts 为 4 时给所有点分类。零点能否把两团连起来？再改成 3 比较。
提 先把核心点之间的边全部画好。0 的邻域包含自身和两侧最近的各一个点。
Hint Write all ten neighborhood sizes. Only a core point can propagate an expansion to a new neighborhood.
图 0 的邻域有 3 点 → 门槛 4 时只属边界 → 门槛 3 时成为核心
解 按给定顺序，邻域大小为 **4、4、4、5、3、5、4、4、4、1**。例如 −0.9 能看见左团全部四点和 0，最左三点则各只看见本团四点。右边对称。
MinPts 为 4 时，两边各四点都是核心。0 的邻域为 $\{-0.9,0,0.9\}$，自身不够密，属于边界。它可以被一边吸收，具体归属取决于遍历规则，却不能把扩张延伸到另一侧。4 是噪声。共两簇。
门槛降到 3 时，0 也变为核心。核心链 $-0.9\to0\to0.9$ 连通，于是前九点组成一个簇。4 仍为噪声。
EN Counts are 4,4,4,5,3,5,4,4,4,1. At four, the eight nonzero points near the origin are cores in two components. Zero is a shared border and 4 is noise. At three, zero becomes core and joins the two components. The isolated 4 remains noise.

## Sp05-4 | 05 | 合并树 | 3 | 10 | 更新一次以后，三棵树在哪里分开 | Single, complete and average linkage | F25-II5 | 4
Four points on a line have positions A=0, B=2, C=5, D=9. Use ordinary distance. For single, complete and unweighted pair-average linkage, list every merge with height. For each tree give the clusters after all merges at height at most 4.5.
中 四点在直线上，A=0、B=2、C=5、D=9。按通常距离分别做单链接、完全链接和所有跨簇点对等权的平均链接。给出各次合并及高度。保留高度不超过 4.5 的合并后，各自的划分是什么？
提 平均链接中 AB 到 C 的距离和 C 到 D 的距离相同。写出两种合法选择，最后一步按所有点对重算。
Hint All three start with AB. Check for a tie at the next step under pair-average linkage. Do not average unequal clusters as if they had the same size.
图 高度 2 合并 AB → 到 C 的三种距离 3、5、4 → 和 CD 的 4 比较
解 合并 AB 后，到 C 的两条边为 5、3，到 D 为 9、7。C 到 D 是 4。单链接选 3，形成 ABC，最后取最近距离 4 并入 D。高度依次 2、3、4，切在 4.5 时已是一簇。
完全链接先取 CD 的 4，再以 AB、CD 间最大值 9 合并。高度 2、4、9，切后为 AB 与 CD。
平均链接遇到平局，$d(AB,C)=(5+3)/2=4=d(C,D)$。若先合 ABC，最后到 D 的均值为 $(9+7+4)/3=20/3$，切后为 ABC 与 D。若先合 CD，最后距离为 $(5+9+3+7)/4=6$，切后为 AB 与 CD。两种都满足当前最小准则，应写出平局选择。
EN Single linkage merges AB at 2, ABC at 3 and ABCD at 4, leaving one cluster at the cut. Complete merges AB at 2 and CD at 4, then joins them at 9, leaving AB and CD. Average can merge ABC at 4 and finish at $20/3$, or merge CD at 4 and finish at 6. The cut gives ABC with D separate, or AB and CD respectively.

## Sp05-5 | 05 | 评价辨析 | 1 | 4 | 一张全错的标签表为什么可能完美分组 | Label permutation and a trivial SSE | | 5
Ground-truth names are (A,A,B,B), cluster IDs are (2,2,1,1). Someone maps 1 to A and 2 to B, reports zero accuracy and proposes four singleton clusters to obtain zero SSE. Evaluate both arguments.
中 真实类名为 (A,A,B,B)，聚类编号为 (2,2,1,1)。有人规定 1 对 A、2 对 B，算出准确率为零。又建议把每点独立成簇，让 SSE 为零。分别评价。
提 第一问只交换一个名称表。第二问检查目标函数对簇数增加的偏好。
Hint Compare co-membership before comparing names. Ask what information remains if every observation is its own center.
图 更换编号对应 → 成员关系完全相同 → 聚类没有分错
图 每点一个中心 → SSE 自动为零 → 失去概括能力
解 簇号没有预设语义。令 2 对 A、1 对 B，四个样本全部对应正确。即使不做名称配对，也可检查同类的两对样本是否同簇、其余四对是否分开，结果都一致。
取 $K=4$，每个中心就在自己的样本上，平方距离当然都为零。此时同类的两个样本反而分开了。比较不同 K 时还要考虑分离、稳定性和需要概括到何种粒度。
EN Relabeling 2 as A and 1 as B gives perfect agreement. All pairwise memberships already match. A cluster per observation forces SSE to zero while discarding the grouping, so SSE alone cannot select K.

## Sp05-6 | 05 | 图上计算 | 2 | 6 | 只改一条边，哪种划分更平滑 | Comparing two graph cuts | | 6
A four-cycle has weights $w_{12}=w_{34}=4$ and $w_{23}=w_{41}=t>0$. Compare $z=(1,1,-1,-1)$ and $u=(1,-1,-1,1)$ by energy $\sum_{i<j}w_{ij}(z_i-z_j)^2$ using each undirected edge once. For what t do they tie?
中 四点环中，边 12、34 权重为 4，边 23、41 权重为正数 t。给两个候选 $z=(1,1,-1,-1)$ 和 $u=(1,-1,-1,1)$，按无向边各算一次的平方差加权和比较能量。何时打平？
提 同号端点贡献 0，异号端点的差平方固定为 4。
Hint Only edges crossing the proposed groups contribute. Both vectors have equal norm and zero sum.
图 z 切两条 t 边 → 8t
图 u 切两条权重 4 的边 → 32
解 z 在 12 和 34 上同号，在 23 与 41 上异号，能量为 $4t+4t=8t$。u 正好切断 12 与 34，能量为 $4\cdot4+4\cdot4=32$。
令 $8t=32$ 得 **$t=4$**。小于 4 时 z 更平滑，大于 4 时 u 更平滑。这里权重大表示两端应更相似，所以跨重边改变符号的代价大。
EN The energies are $8t$ and 32. They tie at $t=4$. The first vector is smoother below 4, the second above 4.

## Sp06-1 | 06 | 前向演算 | 1 | 4 | 先认清矩阵的列对应哪个节点 | A row-vector forward pass | | 1
Using row vectors let $x=(2,-1)$, $W=\begin{pmatrix}1&-1&0\\2&1&-2\end{pmatrix}$ and $b=(1,0,-1)$. Compute $h=\mathrm{ReLU}(xW+b)$ and $o=h(2,1,-3)^\top-1$. How many trainable scalars are present if both layers have trainable biases?
中 用行向量，$x=(2,-1)$，权重矩阵和偏置见上。求隐藏输出 $h=\mathrm{ReLU}(xW+b)$ 和线性输出 $o=h(2,1,-3)^\top-1$，两层都训练偏置时共有几个参数？
提 第一列由 1、2 组成。每个节点的偏置只加一次，最后输出没有 ReLU。
Hint Compute the three column products first. Add the hidden biases before thresholding, and count the output bias separately.
图 xW = (0,−3,2) → 加偏置 (1,−3,1) → ReLU (1,0,1) → 输出 −2
解 第一列得 $2(1)-1(2)=0$，第二列为 −3，第三列为 2。加偏置变成 (1,−3,1)，取正部后 $h=(1,0,1)$。输出 $2+0-3-1=-2$，线性层可以为负。
第一层 6 个权重、3 个偏置，第二层 3 个权重、1 个偏置，共 **13** 个。隐藏激活只依当前输入算出，无须再算入参数。
EN The preactivation is (1,−3,1), the hidden vector (1,0,1), and the output −2. Parameter count is $2\cdot3+3+3+1=13$.

## Sp06-2 | 06 | 输出诊断 | 2 | 6 | 把大于等于改成大于就解决了吗 | Strict thresholds and a dead half-line | F24-II2 | 2
A binary head uses $p=\sigma(\mathrm{ReLU}(z))$. Scores are −4, −1, 0, 1. Compare predicted labels for $p\ge0.5$ and $p>0.5$. At z=−1, y=0 compute the BCE gradient with respect to z with and without that ReLU.
中 二分类头为 $p=\sigma(\mathrm{ReLU}(z))$，输入分数依次是 −4、−1、0、1。比较 $p\ge0.5$ 和 $p>0.5$ 的判定。在 $z=-1,y=0$ 时，分别计算保留和去掉 ReLU 的交叉熵对 z 的梯度。
提 阈值判定只影响输出标签。训练时要看可微部分的导数。
Hint Three scores map to exactly 0.5. For the gradient account for every operation between z and the loss.
图 负半轴分数被截到 0 → 预测都为 0.5 → 严格阈值只改变判类
图 负半轴 ReLU 导数为 0 → 梯度为 0
解 前三个概率都是 0.5，第四个约 0.731。包含等号时标签为 (1,1,1,1)，严格大于时为 (0,0,0,1)。
保留 ReLU，$z=-1$ 时梯度为 $(p-y)\mathrm{ReLU}'(-1)=0.5\cdot0=0$。去掉后，梯度为 $\sigma(-1)-0\approx0.269$，梯度下降能把负分数继续推低。改阈值虽能修正这几个硬判定，无法恢复不同负分数对应的概率差异和训练信号。
EN The probabilities are (0.5,0.5,0.5,0.731...). The inclusive rule predicts all ones and the strict rule (0,0,0,1). At −1 the gradient is zero through ReLU, versus $\sigma(-1)\approx0.269$ without it.

## Sp06-3 | 06 | 计算图 | 2 | 6 | 同一个 x 沿三条路径影响损失 | Shared input in a product graph | F25-II4 | 3
Let $a=x+y$, $b=x-y$, $o=ab+2x$, and $L=(o-1)^2/2$. For $(x,y)=(2,1)$ compute $\partial L/\partial x,\partial L/\partial y$ by reverse mode. Verify by expanding o.
中 计算图为 $a=x+y$，$b=x-y$，$o=ab+2x$，$L=(o-1)^2/2$。在 $(2,1)$ 处用反向传播求 x 和 y 的梯度，再展开 o 核对。
提 x 除了进入两个中间量，另有一路绕过乘法直接到 o。沿有向边数清三条路径。
Hint Cache a and b, send the output derivative through both inputs of the product, and remember the direct term.
图 a = 3，b = 1 → o = 7 → 上游误差 6
图 x 收到 6、18、12 → 共 36
图 y 收到 6、−18 → 共 −12
解 $a=3,b=1,o=3(1)+4=7$。由损失得 $\partial L/\partial o=7-1=6$。乘法回传给 a 的是 $6b=6$，给 b 的是 $6a=18$。直达 x 的还有 $6(2)=12$。
a 和 b 对 x 的局部导数均为 1，所以 x 收到 $6+18+12=36$。对 y 的局部导数分别为 1、−1，故 y 收到 $6-18=-12$。展开 $o=x^2-y^2+2x$，其梯度为 $(2x+2,-2y)=(6,-2)$，乘 6 一致。
EN $a=3,b=1,o=7$ gives output derivative 6. The adjoints at a and b are 6 and 18. Thus $L_x=6+18+12=36$ and $L_y=6-18=-12$. Expanding o gives $6(2x+2,-2y)=(36,-12)$.

## Sp06-4 | 06 | 反向传播 | 3 | 10 | 两个输出和一条跳连同时出现 | A skip connection with competing outputs | F25-III2 | 4
Let $h=\mathrm{ReLU}(wx+b)$, $r=h+x$, $o_1=2r$ and $o_2=r-1$. Take $x=2,w=1,b=-1$, targets $(5,4)$ and mean squared error over the two outputs. Compute the forward values, $\partial L/\partial w$ and $\partial L/\partial x$. Does a zero weight gradient imply both targets are met? Verify by replacing target 4 with 3 and updating w once at rate 0.1.
中 网络为 $h=\mathrm{ReLU}(wx+b)$，$r=h+x$，$o_1=2r,o_2=r-1$。取 $x=2,w=1,b=-1$，目标为 (5,4)，损失为两输出的平方误差平均。算前向、w 与 x 的导数。权重梯度为零是否表示每个目标都达到？再把第二个目标改成 3，以学习率 0.1 更新 w 一次。
提 先算两个输出回到 r 的贡献，暂时不要穿过 ReLU。求输入梯度时再补上直连路径。
Hint Add the two derivatives arriving at r. The skip contributes to the derivative for x but not directly to the derivative for w.
图 r = 3 → 输出 6、2 → 原误差 1、−2 → 回传 2−2 = 0
图 目标改为 5、3 → 回传 2−1 = 1 → 权重梯度 2 → 更新为 0.8
解 预激活为 $1(2)-1=1$，故 $h=1,r=3$，输出为 (6,2)。原损失 $L=(1^2+(-2)^2)/2=2.5$。对 r 的导数为 $1\cdot2+(-2)\cdot1=0$，两条路径正好抵消。
此处激活导数为 1，$\partial r/\partial w=x=2$，$\partial r/\partial x=w+1=2$，因此两项总梯度均为 0。两个输出的误差却各自非零。若要同时满足目标，需要 r 既等于 2.5 又等于 5，根本做不到。
目标改成 (5,3) 后，原参数下的误差变为 (1,−1)。此时 $\partial L/\partial r=2-1=1$，$w'=1-0.1(1)(2)=0.8$。固定其余值复算，$r'=2.6$，输出 (5.2,1.6)，新损失 $(0.04+1.96)/2=1$。改目标后更新前的损失也为 1。这一步刚好越过最低点到等高的另一侧，梯度方向正确仍要看步长。
EN $h=1,r=3,o=(6,2),L=2.5$. The adjoint of r is $2-2=0$, so both gradients vanish despite nonzero residuals. With targets (5,3) the adjoint is 1 and $L_w=2$, so $w'=0.8$. Output becomes (5.2,1.6), with the same loss 1 as before this update under the changed targets. A smaller step can improve it.

## Sp06-5 | 06 | 阈值构造 | 3 | 10 | 只接受一个或两个 1 | A four-input count window | F24-III2 | 5
Build a fully connected network with four binary inputs, one hidden layer and one output. Output 1 if the number of ones is 1 or 2. All non-input neurons use $H(z)=\mathbf1[z>0]$. Specify every weight and bias. Verify all sixteen inputs without writing sixteen separate rows.
中 四位二进制输入，恰有一个或两个 1 时输出 1。只用一层隐藏层和一个输出节点，均用严格正阈值 $H(z)=\mathbf1[z>0]$。完整列权重和偏置，并用少于十六行验证全部情况。
提 一个测试负责进入允许区间，一个测试负责超过允许区间。同样多的 1 可以放在同一行。
Hint Let s be the input sum. Detect the thresholds for one and three ones. Count each group with a binomial coefficient.
图 总数 0 → 尚未进入区间
图 总数 1、2 → 进入但未超过
图 总数 3、4 → 第二个测试抵消第一个
解 令 $s=x_1+x_2+x_3+x_4$。两个隐藏节点为 $a=H(s-0.5),b=H(s-2.5)$。两行权重都是 (1,1,1,1)，偏置分别为 −0.5、−2.5。输出 $H(a-b-0.5)$，边权为 (1,−1)，偏置为 −0.5。
|s|输入数|a|b|输出|
|---|---|---|---|---|
|0|1|0|0|0|
|1|4|1|0|1|
|2|6|1|0|1|
|3|4|1|1|0|
|4|1|1|1|0|
每组有 $\binom4s$ 种输入，因为只需选择哪 s 个位置为 1。各组共 16 个，且组内分数只依赖 s，所以验证完整。
EN Hidden rows are both (1,1,1,1) with biases −0.5 and −2.5. Output weights (1,−1) and bias −0.5 accept counts 1 and 2. Counts 0 through 4 have multiplicities 1,4,6,4,1 and outputs 0,1,1,0,0.

## Sp06-6 | 06 | 梯度诊断 | 2 | 6 | 零初始化时哪一层先动 | Zero weights with a surviving skip | F25-III2 | 6
Let $o=v(\mathrm{ReLU}(wx)+x)+b$ with initial $v=w=b=0$, $x=3$, target 2 and loss $(o-2)^2/2$. Take the ReLU derivative at zero as 0. Which parameters change in the first simultaneous update at rate 0.1? Can the hidden weight escape zero under this convention?
中 给 $o=v(\mathrm{ReLU}(wx)+x)+b$，初始 $v=w=b=0$，$x=3$，目标 2，损失为 $(o-2)^2/2$。约定 ReLU 在零的导数为 0。学习率 0.1，第一次同时更新哪些参数？隐藏权重能离开零吗？
提 跳连保留了 x 作为输出层输入。第一步以后，要分清造成隐藏梯度为零的两个因子还有哪个仍为零。
Hint Differentiate the output weight using the sum of both branches. Inspect the hidden gate again after the first update.
图 隐藏支路 0，直达支路 3 → 输出误差 −2 → v 与 b 都能动
图 w 仍为 0 → 激活一直卡在零点 → w 梯度继续为零
解 初始括号内为 3，$o=0$，误差 −2。故 $g_v=-2(3)=-6$，$g_b=-2$，$g_w=-2\cdot v\cdot\mathrm{ReLU}'(0)\cdot3=0$。更新为 **$v=0.6,b=0.2,w=0$**。
以后只要 w 保持 0，输入乘积就是 0，按约定导数仍为 0，故普通梯度下降不能让它自行离开。输出层却已经能利用直达支路。此例更新后 $0.6(3)+0.2=2$，甚至恰好拟合了这个样本。
EN The initial error is −2. Gradients for (v,b,w) are (−6,−2,0), so the new values are (0.6,0.2,0). The direct term carries input to the output layer. With the specified zero derivative and no hidden bias, the hidden weight remains at zero.

## Sp06-7 | 06 | 迁移设计 | 2 | 6 | 一个新分类头会更新多少个系数 | Fine-tuning two parts of a model | | 7
A frozen extractor has 1,000,000 parameters including a final 40,000-parameter block, and produces 128 features. A new linear head predicts five classes with biases. Count total and trainable parameters before and after unfreezing the last block. Propose a fair validation comparison.
中 特征提取器有 100 万参数，包含末端 4 万参数的模块，输出 128 维。新接含偏置的五类线性头。冻结骨干与解冻末端两种方案各有多少总参数、可训练参数？怎样公平验证？
提 末端模块的四万已算入一百万。解冻只改变更新名单。
Hint Count the linear map and its biases. Freeze status affects optimizer updates, not how many scalar parameters exist.
图 128 × 5 ＋ 5 = 645 → 仅训练头 645 → 解冻后 40645
解 新头有 640 个权重和 5 个偏置。两种方案总参数都为 1000645。只训新头时更新 645 个，解冻末端后更新 40645 个。
固定数据划分、预处理、候选方案挑选准则和训练预算，比较验证集结果。可给已训练的模块设置比新头更小的学习率。若新数据很少，可先看固定特征方案，监测解冻后训练提升能否延伸到验证集。
EN The new head has 645 scalars. Both models have 1,000,645 total parameters. Trainable counts are 645 and 40,645. Compare identical splits, preprocessing and budgets, using a smaller candidate rate for pretrained layers and validation for selection.

## Sp07-1 | 07 | 滑窗计算 | 2 | 6 | 相邻窗口怎样共享一次更新 | Shared gradients in a one-dimensional convolution | | 1
A valid stride-one cross-correlation uses kernel $(2,-1)$ and bias 1 on $(3,1,2,4)$. Upstream derivatives for its outputs are $(1,0,-2)$. Compute the outputs, kernel and bias gradients, and the gradient of each input.
中 对 (3,1,2,4) 做无补边、步长 1 的一维互相关，核为 (2,−1)，偏置 1。三个输出收到的上游梯度依次为 (1,0,−2)。求输出、核梯度、偏置梯度和各输入梯度。
提 每个窗口对同一个核都有贡献。输入端要把重叠位置收到的梯度相加。
Hint Each output contributes its local input window times its upstream derivative to the shared kernel. Scatter kernel-scaled derivatives back to the inputs.
图 窗口 (3,1)、(1,2)、(2,4) → 输出 6、1、1
图 上游乘各窗口 → (3,1) ＋ (0,0) ＋ (−4,−8) → (−1,−7)
解 第 i 个输出为 $2x_i-x_{i+1}+1$，得到 $(6,1,1)$。核梯度为 $1(3,1)+0(1,2)-2(2,4)=(-1,-7)$。偏置在每个窗口以系数 1 出现，梯度为 $1+0-2=-1$。
输入端第一个窗口送回 $(2,-1,0,0)$，第二个窗口送回全零，第三个送回 $(0,0,-4,2)$，相加得到 **$(2,-1,-4,2)$**。其中第三个输出虽是 1，回传方向由上游的 −2 决定。
EN Outputs are (6,1,1). Kernel gradient is $(3,1)-2(2,4)=(-1,-7)$ and bias gradient is −1. The input receives the two nonzero shifted contributions, giving (2,−1,−4,2).

## Sp07-2 | 07 | 尺寸计算 | 2 | 6 | 空洞卷积的跨度与真实参数 | Dilation changes the span | F23-I8 | 2
A $31\times30\times4$ input feeds twelve standard filters, each $3\times3$, dilation 2, stride 2 and padding 1 on all sides. Find output shape, parameter count with bias and last legal starting coordinates in the padded grid, zero-based.
中 输入为 $31\times30\times4$，12 个标准 $3\times3$ 核，空洞率 2、步长 2、四边补 1。求输出形状、含偏置参数量，以及以补边后左上角为零点的最后一个窗口起点。
提 三个采样位置间隔两格，覆盖多长？窗口起点必须是步长的整数倍。
Hint Use an effective width of $1+(k-1)r$ for placement, but count only actual taps for weights.
图 核采样 0、2、4 → 有效跨度 5 → 补边网格 33×32 → 起点上限取偶数
解 高度可放 $\lfloor(33-5)/2\rfloor+1=15$ 个位置，宽度可放 $\lfloor(32-5)/2\rfloor+1=14$ 个。输出为 **$15\times14\times12$**。最后的行列起点是 $(14\cdot2,13\cdot2)=(28,26)$，宽方向允许到 27，但步长不能抵达它。
每核仍只有 $3\cdot3\cdot4=36$ 项权重，加 1 个偏置，共 $37\cdot12=444$。把跨度 5 当成五格都有参数会多算。
EN Dilation produces span five. Output is $15\times14\times12$, with last starts (28,26) on the padded grid. The real kernel is still $3\times3$, so there are $(36+1)12=444$ parameters.

## Sp07-3 | 07 | 数量比较 | 2 | 6 | 先压通道会节省多少 | A bottleneck and its computational cost | F23-I7 | 3
Compare a bias-free $3\times3$ convolution from 64 to 128 channels with a bias-free sequence $1\times1$ from 64 to 16 then $3\times3$ from 16 to 128. All outputs stay $20\times20$. Count weights and multiply-accumulates per image. Why is exact functional equivalence not guaranteed?
中 比较两种无偏置方案。第一种用 $3\times3$ 把 64 通道变为 128。第二种先用 $1\times1$ 从 64 压到 16，再用 $3\times3$ 变为 128。所有输出保持 $20\times20$。求权重、每图乘加数并解释为什么不能直接宣称等价。
提 每个核都在 400 个位置复用。想一想第一层压到 16 维时，哪些输入差异已经丢失。
Hint Count each map separately. In the bottleneck model the first linear projection has a nontrivial null space.
图 直接核 73728 → 压缩核 1024 ＋ 空间核 18432 → 19456
解 直接方案权重 $9\cdot64\cdot128=73728$，每图乘加 $73728\cdot400=29491200$。压缩方案权重为 $64\cdot16+9\cdot16\cdot128=19456$，乘加 $19456\cdot400=7782400$。
两者权重和乘加均节省 $1-19456/73728\approx73.61\%$。第一步把每个 64 维向量映到 16 维，存在非零输入差异被映成零，后续层无法恢复。直接卷积未必有同一限制。
EN The direct layer has 73,728 weights and 29,491,200 MACs. The bottleneck has 19,456 weights and 7,782,400 MACs, about 73.61% fewer. Distinct channel vectors can collapse to the same 16-dimensional projection.

## Sp07-4 | 07 | 感受野 | 2 | 6 | 反向列出一个输出读到的像素 | Receptive field by index tracing | | 4
On a length-20 signal apply a width-3 convolution with stride 2, then width-2 pooling with stride 2, then a width-2 convolution with stride 1. Use no padding and keep only complete windows in every layer. Give all output lengths, final jump and receptive field. Which original indices can affect final output index 1, using zero-based indexing?
中 长度 20 的信号先做核 3 步长 2 的卷积，再做宽 2 步长 2 的池化，再做宽 2 步长 1 的卷积。均无补边。求每层长度、最终间隔与感受野。从 0 编号时，最后的第 1 号输出可能受原信号哪些位置影响？
提 先按跨度和间隔递推，再从指定输出反向列出实际用到的窗口。
Hint The second operation samples positions already two apart. Keep the old jump when adding to the receptive field.
图 长度 20 → 9 → 4 → 3
图 跨度与间隔 (1,1) → (3,2) → (5,4) → (9,4)
解 长度为 $\lfloor(20-3)/2\rfloor+1=9$，再得 4，最后得 3。感受野 R 每次增加 $(k-1)J$，J 再乘步长。依次得 (3,2)、(5,4)、(9,4)。
最终编号 1 读取池化编号 1、2，它们读取第一层编号 2、3、4、5。对应原信号窗口为 4–6、6–8、8–10、10–12。并集即 **4 到 12 共九格**。若是最大池化，具体一次反传只经过获选位置，潜在覆盖范围仍为这九格。
EN Lengths are 9,4,3. The final jump is 4 and the receptive field 9. Output 1 reads pooled indices 1,2 and first-layer indices 2 through 5. The original index union is 4 through 12.

## Sp07-5 | 07 | 残差分析 | 3 | 10 | 尺寸变了，短支路怎样接 | Matching a projection shortcut and differentiating it | F24-II1 | 5
A main residual branch maps $28\times28\times32$ to $14\times14\times64$. Give a bias-free convolutional shortcut and its weight count. In a scalar analogy $y=\mathrm{ReLU}(F(x)+Px)$, let $P=2$, $F(x)=-x-1$. Compute y and its derivative at 3 and 0. What does this say about the shortcut?
中 主支路把 $28\times28\times32$ 变成 $14\times14\times64$。设计一条无偏置卷积短支路并求权重数。再看标量模型 $y=\mathrm{ReLU}(F(x)+Px)$，其中 $P=2,F(x)=-x-1$。在 3 和 0 分别求 y 和导数，说明短支路能提供的保证。
提 一个投影可以同时改通道数和空间步长。相加以后的 ReLU 位于两条路径共同的出口。
Hint Match every dimension before addition. Differentiate the sum before the shared ReLU gate.
图 1×1，步长 2 → 14×14×64 → 可以逐项相加
图 相加前导数 −1＋2 = 1 → 末端 ReLU 决定是否保留
解 短支路用 64 个 $1\times1$ 核，输入 32 通道，步长 2，无补边。边长 $\lfloor(28-1)/2\rfloor+1=14$，权重 $32\cdot64=2048$。这里的短支路是投影。
标量和为 $-x-1+2x=x-1$。在 3 处，$y=2$，导数 $-1+2=1$。在 0 处，和为 −1，所以 $y=0$，导数也为 0。短支路能给和增加一条梯度通道，但投影导数取决于 P，且和之后的激活仍可能阻断梯度。
EN Use a stride-2, $1\times1$, 32-to-64 projection without bias, totaling 2,048 weights. The scalar output is $\max(0,x-1)$. At 3, output and derivative are 2 and 1. At 0 both vanish. The shortcut need not be identity, and the final gate can still shut.

## Sp07-6 | 07 | 训练技巧 | 1 | 4 | 随机掩码与测试时的缩放 | Inverted dropout in two passes | | 6
Activation is (3,6,9) and dropout probability is 1/3. Using inverted dropout, compute the training output for mask (1,0,1), the expected output and the inference output. If each output coordinate is then squared, does its training expectation equal its squared inference value?
中 激活为 (3,6,9)，丢弃概率 1/3。采用训练时缩放的 inverted dropout，掩码为 (1,0,1)。求本次输出、期望输出和推理输出。若下一步把激活逐项平方，期望还能等于推理时的值吗？
提 保留概率是 2/3。期望与非线性运算一般不能交换。
Hint For the first coordinate, list the two possible training values before and after squaring.
图 保留率 2/3 → 保留值乘 1.5 → (4.5,0,13.5)
解 训练输出为 $(3,0,9)/(2/3)=(4.5,0,13.5)$。每项以 2/3 概率保留，期望恰为 (3,6,9)，推理时直接使用这个原始向量。
平方后，以第一项为例，训练期望为 $(2/3)4.5^2=13.5$，推理平方值为 $3^2=9$。原激活期望相同不能推广到经过任意非线性后的值。
EN Masked and rescaled output is (4.5,0,13.5). Mean and inference activations are (3,6,9). Squaring breaks this equality. The first expected square is 13.5 versus 9 at inference.

## Sp08-1 | 08 | 注意力计算 | 2 | 6 | 两行查询的加权和 | Two queries over the same values | | 1
Use $d_k=1$, $Q=(1,0)^\top$, $K=(0,\ln3)^\top$, and value rows $(2,0)$ and $(0,4)$. There is no mask. Compute the full attention matrix and output. Explain why the second output averages the values.
中 键宽为 1，查询列为 $(1,0)^\top$，键列为 $(0,\ln3)^\top$，值的两行是 (2,0) 与 (0,4)，没有掩码。求权重矩阵和输出。为何第二行恰好取均值？
提 第二个查询为零能说明两个分数相同，却不表示两个权重为零。
Hint Form the outer product and apply softmax separately to each row. Treat each value as a vector.
图 第一行指数 1、3 → 权重 1/4、3/4
图 第二行指数 1、1 → 权重各半
解 分数矩阵为 $\begin{pmatrix}0&\ln3\\0&0\end{pmatrix}$，缩放因子 $\sqrt1=1$。按行归一得 $A=\begin{pmatrix}1/4&3/4\\1/2&1/2\end{pmatrix}$。
第一行输出为 $\frac14(2,0)+\frac34(0,4)=(0.5,3)$。第二行是 $(1,2)$。零查询使每个键的点积都为零，取指数后每项都是 1，所以在可见位置平均分配。
EN Scores are $(0,\ln3)$ and $(0,0)$. The weight rows are (1/4,3/4) and (1/2,1/2), yielding (0.5,3) and (1,2). Equal scores in the zero-query row give a uniform distribution.

## Sp08-2 | 08 | 模块计数 | 2 | 6 | 多头拆分后总权重是否翻倍 | Counting a multi-head block | | 2
A self-attention layer has model width 48, six heads of width 8 for each of Q, K and V, output width 48 and sequence length 20. Ignore biases and normalization. Count projection weights including the output map, attention score entries, and extra FFN weights for widths 48–96–48. What if the sequence length doubles?
中 自注意力模型宽度 48，共 6 个头，每头的 Q、K、V 宽度都是 8，输出宽度 48，长度 20。忽略偏置和归一化。求四类投影权重总数、注意力分数格数以及 48–96–48 前馈层额外权重。序列加倍后哪些数量改变？
提 头数乘每头宽度等于整层宽度。每头独立保存一张位置对位置的表。
Hint Count three input maps and one output map. Sequence length affects score matrices but not the shared projections.
图 6 个 8 维头 → 合回 48 维 → 四张 48×48 权重矩阵
图 6 张 20×20 表 → 长度翻倍后每表四倍
解 每套查询投影有 $6\cdot48\cdot8=2304$ 个权重。键和值各同样多。输出投影为 $48^2$。四项共 $4\cdot2304=9216$。六张分数表有 $6\cdot20^2=2400$ 格。
FFN 两张矩阵各有 $48\cdot96$ 个权重，合计 9216。长度变为 40，两类权重均不变，分数表格数变成 $6\cdot40^2=9600$。每个位置都做 FFN，因此运算量仍会变化。
EN Q, K, V and output maps together use 9,216 weights. There are 2,400 attention entries and 9,216 FFN weights. At length 40 only the score count among these quantities changes, to 9,600.

## Sp08-3 | 08 | 掩码诊断 | 2 | 6 | 只删损失会不会泄露下一词 | A masked row and a shifted target | | 3
A decoder consumes [BOS, A, B, PAD] and predicts the next symbol at each non-padding position. For the query at A, scores before masking are $(0,\ln2,\ln9,0)$ and values are (3,6,30,90). Compute the causal output. What happens if only the PAD key is masked and the PAD loss removed?
中 解码器输入为 [BOS,A,B,PAD]，在非填充位置预测下一符号。A 处查询的原分数为 $(0,\ln2,\ln9,0)$，值为 (3,6,30,90)。求因果输出。若只遮住 PAD 键并删去 PAD 损失，会怎样？
提 A 这一行的目标就是 B，决定哪些位置能参与 softmax 时要排除答案本身。
Hint The A row has two legitimately visible inputs. Compare its normalizer with and without the future token.
图 因果可见 BOS、A → 指数 1、2 → 输出 5
图 只遮 PAD → B 也参与 → 直接读到预测目标
解 在 A 所在位置只能读 BOS 和 A。权重为 $(1/3,2/3,0,0)$，输出 $3/3+6(2/3)=5$。
只遮 PAD 时还可见 B，分母变为 $1+2+9=12$，输出 $(3+12+270)/12=23.75$。删去 PAD 的损失只影响哪些位置参与训练目标，不影响 A 能看哪些输入。这里直接用了未来答案。
EN Causal weights are (1/3,2/3,0,0), giving 5. Masking only PAD yields $(3+12+270)/12=23.75$. B, the target, is now visible. Removing a loss term cannot repair the information leak.

## Sp08-4 | 08 | 视觉编码 | 2 | 10 | 非正方形图像的两种切块 | Rectangular patches and a classification token | | 4
A $192\times256$ RGB image is tiled without overlap. Compare square patches of side 16 and 8. For each patch size, all patches share one projection to width 64 with a bias. Include a single class token. For each case find the patch grid, sequence length, projection parameter count, and number of attention scores per head. Exclude positional and class embeddings from the parameter count.
中 $192\times256$ RGB 图像无重叠切块。比较边长 16 和 8 两种方案。每块共享一个含偏置的 64 维投影，另加一个分类 token。分别求网格、序列长度、投影参数和每头的分数格数。参数不含位置与分类 token 本身。
提 参数取决于每块的输入维度。注意力分数格数取决于整条序列的长度，包括额外 token。
Hint Separate the patch vector length from the number of patches. Share one projection across the entire grid.
图 16 边长 → 12×16 块 → 长度 193 → 193² 个分数
图 8 边长 → 24×32 块 → 长度 769 → 769² 个分数
解 边长 16 时，网格 $12\times16$，共 192 块，序列长 193。每块有 $16^2\cdot3=768$ 个输入，投影参数为 $(768+1)64=49216$，分数格数 $193^2=37249$。
边长 8 时，网格 $24\times32$，共 768 块，序列长 769。每块有 192 项，投影参数为 $(192+1)64=12352$，分数格数 $769^2=591361$。压缩每块输入减少了参数，却让分数表接近原来的 16 倍。精确比例还受到分类 token 的影响。
EN Side 16 gives a 12×16 grid, length 193, 49,216 projection parameters and 37,249 scores per head. Side 8 gives 24×32, length 769, 12,352 parameters and 591,361 scores. The projection is shared.

## Sp08-5 | 08 | 参数预算 | 2 | 6 | 有限预算下 Adapter 能有多宽 | Largest feasible bottleneck width | | 5
A frozen model has eight blocks, each receiving one independent adapter $128\to r\to128$, both projections biased. A trainable three-class linear head with bias is also added at width 128. With a budget of 20,000 trainable scalars find the largest positive integer r and the unused budget.
中 冻结骨干的八个块各加一个独立的 $128\to r\to128$ Adapter，两张投影都含偏置。另训练一个输入宽度 128、输出 3 类的带偏置线性头。可训练参数上限为两万，求最大的整数 r 及剩余额度。
提 瓶颈偏置长 r，升维后的偏置长 128。分类头全网只有一份。
Hint Count one adapter as an affine function of r, multiply by eight, then add a single classifier. Check the next integer too.
图 每块 257r＋128 → 八块再加 387 → 解整数上界
解 一块的参数为 $128r+r+128r+128=257r+128$。分类头共有 $128\cdot3+3=387$ 个。全网训练数为 $8(257r+128)+387=2056r+1411$。
要求 $2056r\le18589$，最大 **$r=9$**。使用 $18504+1411=19915$，剩 85。换成 10 时需要 21971，已经超出预算。
EN Each adapter has $257r+128$ parameters. Including the head gives $2056r+1411\le20000$. The largest width is 9, using 19,915 and leaving 85. Width 10 exceeds the budget.

## Sp08-6 | 08 | 图文对比 | 2 | 6 | 按行选对，按列也会选对吗 | Image-to-text and text-to-image retrieval | | 6
For two images and their matching captions the scaled logits have exponentials $\begin{pmatrix}6&5\\1&3\end{pmatrix}$. Rows index images and correct pairs are diagonal. Give top-one accuracy in each direction and the symmetric contrastive loss, defined as the mean of the four negative log correct probabilities.
中 两张图与各自描述的配对得分已经取指数，矩阵为 $\begin{pmatrix}6&5\\1&3\end{pmatrix}$。行是图像，正确配对在对角。求两个方向的首选命中率，并把四个正确配对负对数概率等权平均，求对称对比损失。
提 这是已经取过指数的表。图找文时按行除，文找图时重新按列除。
Hint Do not exponentiate twice. Column two and row two can favor different pairs.
图 两行分别选 1、2 → 都命中
图 两列都选图 1 → 第二列错配
解 第一行 6 大于 5，第二行 3 大于 1，两张图都找到自己的描述，命中率 100%。从列看，第一列选第一张，第二列也选第一张，只有 50%。
按行正确概率是 $6/11,3/4$，按列是 $6/7,3/8$。损失为 $-\frac14\ln[(6/11)(3/4)(6/7)(3/8)]$。其中第二列正确概率只有 3/8，表明第二段文字更偏向第一张图。
EN Row top-one accuracy is 100% and column accuracy 50%. Correct probabilities are 6/11, 3/4, 6/7 and 3/8. Their mean negative log is $-\frac14\ln[(6/11)(3/4)(6/7)(3/8)]$.

## Sp08-7 | 08 | 线性注意力 | 3 | 10 | 先汇总再查询会不会改变结果 | A normalized feature attention computation | | 7
Use nonnegative features with $q=(2,1)$, keys $(1,0),(0,1),(1,1)$ and scalar values 1,4,7. First normalize raw dot products by their sum. Then recompute using two key summaries without a pair table. Would exponentiating the raw scores give the same answer? Explain the complexity for fixed feature width.
中 查询为 (2,1)，三个键为 (1,0)、(0,1)、(1,1)，对应的标量值为 1、4、7。先把非负点积按总和归一，再用键的两个汇总量重算。若对原分数改用 softmax，结果是否相同？解释固定宽度时的复杂度。
提 分子汇总“键乘值”，分母汇总所有键。先保持权重的归一方式不变。
Hint Accumulate $\sum k_i v_i$ and $\sum k_i$. Separate reassociation of matrix products from changing the similarity function.
图 点积 2、1、3 → 加权总数 27 → 除以 6 得 4.5
图 S = (8,11)，z = (2,2) → 查询后同样为 27/6
解 原点积为 2、1、3，总和 6，输出 $(2\cdot1+1\cdot4+3\cdot7)/6=27/6=4.5$。取 $S=(1,0)+4(0,1)+7(1,1)=(8,11)$，$z=(1,0)+(0,1)+(1,1)=(2,2)$，则 $(q^\top S)/(q^\top z)=(16+11)/(4+2)=4.5$。
若改为 softmax，权重比例变成 $e^2:e:e^3$，输出为 $(e^2+4e+7e^3)/(e^2+e+e^3)$，约 5.26。它与上面的归一化规则不同。固定宽度下，n 个键汇总一次，再做 n 次常量规模查询，总量随 n 线性增长。全体查询直接配对则有 $n^2$ 项。
EN The dot scores 2,1,3 produce 4.5. The summaries $S=(8,11)$ and $z=(2,2)$ reproduce $27/6$. Softmax instead produces $(e^2+4e+7e^3)/(e^2+e+e^3)$, about 5.26. Shared summaries cost linear time in sequence length at fixed width.

## Sp09-1 | 09 | 状态建模 | 1 | 4 | 两间房加一个剩余电量 | Adding a battery constraint | F23-II3 | 1
A robot is in room A or B. Each room can be dirty or clean. Its battery has levels 0 through 3. Moving between rooms or cleaning a dirty current room costs one level. No recharging is available. Specify a state space, initial state with both rooms dirty at A and full battery, actions, goal and cost. Can it clean both and return to A?
中 机器人位于 A 或 B，每间可脏可净，电量 0 到 3。移动一次或清理所在的脏房间均耗一格，不可充电。初始在 A，两间都脏，满电。定义状态、动作、目标和代价。能否打扫完并回到 A？
提 将电量纳入状态。数状态表示的上界与从这个初态能到达多少状态是两回事。
Hint Count the possible tuples and lower-bound the number of moves and clean actions separately.
图 两次清理 ＋ 去 B ＋ 返回 A → 至少四步 → 满电只有三格
解 状态写作 （位置，A 是否脏，B 是否脏，剩余电量），笛卡尔积大小 $2\cdot2\cdot2\cdot4=32$，只有一部分从初态可达。初态为 (A,1,1,3)。电量正时可换房或清理当前脏房，前者改变位置，后者清掉对应标志，两者都减一格，路径代价为步数。目标是位置 A 且两标志均为 0。
至少要清理两次、往返两次，共四步，故不可达。若不要求返回，清 A、移到 B、清 B 三步恰好可行。
EN Use (location, dirty A, dirty B, charge) with 32 possible tuples and start (A,1,1,3). Legal moves or cleaning a dirty current room consume one unit and cost one. The goal requires both clean at A. Two cleans and two moves need four units, so the goal is impossible.

## Sp09-2 | 09 | 图树比较 | 2 | 6 | 菱形串联以后有几条路线 | Counting paths and distinct states | | 2
Construct k stages. At stage i there are edges $s_{i-1}\to a_i,b_i$ and $a_i,b_i\to s_i$ with all nodes at different stages distinct except for the shared junction. Starting at $s_0$, how many distinct states, paths to $s_k$ and search-tree nodes through depth $2k$ exist without duplicate detection?
中 串联 k 个菱形。第 i 段从 $s_{i-1}$ 分叉到 $a_i,b_i$，再汇到 $s_i$，下一段从该汇合点继续。求不同状态数、到 $s_k$ 的路径数，以及不去重的搜索树从根到深度 $2k$ 的节点总数。
提 每一段新增三个状态，却会让到达新汇合点的路径数翻倍。数树时，分叉层与汇合层分别统计。
Hint Count the occurrences at depths $2i-1$ and $2i$. Do not merge two occurrences of the same state in the search tree.
图 状态每段增加 3 → 总数 1＋3k
图 每段选择左或右 → 路径数翻倍 → 每条路径在汇合处仍单独计数
解 图中从一个根开始，每段增加 $a_i,b_i,s_i$ 三个状态，共 $1+3k$。每段都有两种独立选择，到终点有 $2^k$ 条路径。
第 i 段起始汇合点在树中有 $2^{i-1}$ 个副本。下一层分出 $2^i$ 个子节点，再下一层各自走到 $s_i$ 的一个副本，同样为 $2^i$ 个。所以总数 $1+2\sum_{i=1}^k2^i=2^{k+2}-3$。取 k=2，图有 7 个状态，树有 1+2+2+4+4=13 个节点。
EN There are $1+3k$ states and $2^k$ distinct complete paths. The two layers of stage i each contain $2^i$ tree occurrences. Total tree size including the root is $1+2\sum_{i=1}^k2^i=2^{k+2}-3$.

## Sp09-3 | 09 | 队列追踪 | 2 | 6 | 首次看见与首次取出相差几次 | BFS with a shared child | | 3
Ordered directed successors are S: A,B. A: C,D. B: D,G. C: E. D: F. All other nodes are leaves. BFS starts at S and marks states on enqueue. When testing for G at dequeue, give the queue immediately after expanding B and the returned path. Compare the number of expansions under goal testing at generation and at dequeue. A goal is never expanded.
中 有向图按列出顺序访问后继。S 接 A、B，A 接 C、D，B 接 D、G，C 接 E，D 接 F，其余无后继。BFS 从 S 出发，入队即标记。若在出队时检测目标 G，完整处理 B 的后继后队列是什么？返回哪条路径？生成时和出队时检测目标分别展开几个节点？目标本身不展开。
提 D 在处理 A 时已经入队。目标若等到出队才测，前面的节点仍要处理。
Hint Use the left side as the front. Marking on enqueue prevents the second D from joining the queue.
图 [S] → [A,B] → [B,C,D] → [C,D,G]
图 再展开 C、D → [G,E,F] → 取出目标
解 展开 S 得 [A,B]，展开 A 得 [B,C,D]。处理 B 时跳过已标记的 D，加入 G 得 **[C,D,G]**。G 的父节点为 B，B 的父节点为 S，路径是 S、B、G。
生成时检测，在展开 S、A、B 的过程中就找到 G，共 3 次。出队时才检测，C、D 分别再生成 E、F，轮到 G 时停，共 5 次展开。G 虽被取出，但没有产生后继，故不把这次取出算作展开。
EN After B the queue is [C,D,G]. D was already discovered. The solution is S–B–G. Generation testing uses three expansions (S,A,B). Dequeue testing uses five (S,A,B,C,D).

## Sp09-4 | 09 | 最短路追踪 | 2 | 10 | 目标出队时哪些旧记录仍在堆里 | UCS with lazy deletion | | 4
Directed edges are S→A 7, S→B 2, S→G 15, B→A 1, B→C 2, A→G 6, C→G 4. Run UCS from S until G is popped, with a heap that pushes improved records and never removes old records eagerly. Give the pop order including stale records, the final path and cost. Why would marking on first discovery fail?
中 有向边及费用见上。用 UCS 搜索，从 S 到 G。更优记录直接再次入堆，旧记录留到弹出时再丢。给出包含过期项的弹出顺序、最终路径与费用。若一发现就永久标记，会出什么错？
提 A 有两份记录，G 有三份。达到目标时停止，堆里可以还有旧记录。
Hint Log each heap pop, compare its key against the best known cost, and count a skipped entry separately.
图 B 改进 A 至 3 → A 把 G 改为 9 → C 再把 G 改为 8
图 弹出过期 A(7) → 丢弃 → 弹 G(8)
解 弹 S(0) 后有 B(2)、A(7)、G(15)。弹 B(2) 得 A(3)、C(4)，旧的 A(7) 仍在堆里。再弹 A(3)，把 G 的费用改为 9。弹 C(4) 时得到更小的 G(8)，父节点改成 C。
下一项 A(7) 已落后于最佳 3，弹出后跳过。再弹 G(8) 时结束。完整取出次序 **S0、B2、A3、C4、A7 过期、G8**。G9 和 G15 仍在堆中。路径 S、B、C、G，费用 $2+2+4=8$。首次发现永久标记会把 G 锁在 15，忽略后续改进。
EN Pops are S0, B2, A3, C4, stale A7, G8. G9 and G15 remain. The path S–B–C–G costs 8. A permanent discovery mark would keep the original cost 15 to G and reject both improvements.

## Sp09-5 | 09 | 限深反例 | 3 | 10 | 同一状态第二次到达时还剩几步 | DLS and the wrong visited set | | 5
Successors in order are S→A,B, A→C, C→X, B→X, X→G. Use depth limit 3 with root depth 0. Trace depth-limited DFS. Show how a permanent visited mark on entering any state, even at the limit, can incorrectly prevent success. Give a repair.
中 按顺序有 S→A、B，A→C，C→X，B→X，X→G。根深度 0，上限 3，做限深 DFS。演示每次进入状态就永久标记，包括上限处，也会错过解的原因。怎样修复？
提 两次碰到 X 的深度不同。问题是各自还允许向下走几步。
Hint Compare remaining budgets at X. Test a goal before declaring a cutoff at the limit.
图 S、A、C、X → 深度 3 截断 → 没有走到 G
图 S、B、X → 深度 2 还余一步 → G 恰在深度 3
解 第一条分支到 X 时深度 3，尚非目标，返回 cutoff。退回 S 再沿 B 到 X 时深度为 2，仍可走一条边到 G。若见 X 便永久标记，第二次就会被删掉，唯一长度不超过 3 的解也消失。
可以只检查当前递归路径上的环，回退时取消标记。对于这个状态完整、只关心剩余步数的例子，也可记录每个状态已处理过的最大剩余预算，后来预算更大就重访。到达 G 时先判目标，再看深度限制。
EN The first visit to X at depth 3 cuts off. The second at depth 2 has one step left and reaches G at depth 3. A permanent mark loses this path. Use path-based cycle checking, or revisit when the remaining depth budget improves in this setting.

## Sp09-6 | 09 | 复杂度计算 | 2 | 6 | 搜到第三层共访问多少次 | Iterative deepening on a ternary tree | | 6
A full ternary tree has a single goal, visited last at depth 3. Count visits including root, cutoffs and the goal for iterative deepening with limits 0,1,2,3. Compare with a single traversal that visits each node through depth 3 exactly once. Give the limiting ratio for large goal depth.
中 满三叉树只有一个目标，在深度 3 且最后访问。迭代加深按上限 0、1、2、3，计入根、截断处和目标，共访问多少次？与每个节点只访问一次比较。目标深度增大时，两者比值趋向多少？
提 按轮数节点，或按层数重复。单轮满树包含根，所以是从三的零次方开始求和。
Hint Compare $\sum_{j=0}^d(3^{j+1}-1)/2$ with $(3^{d+1}-1)/2$ and keep the leading exponential terms.
图 各轮 1、4、13、40 → 总计 58 → 一次遍历 40
解 四轮分别为 $1,1+3=4,1+3+9=13,1+3+9+27=40$，合计 58。按层也可算 $4+3\cdot3+2\cdot9+1\cdot27=58$。一次只访问 40，比例为 1.45。
一般上限 j 的访问数为 $(3^{j+1}-1)/2$，加到 d 得 $3(3^{d+1}-1)/4-(d+1)/2$。除以单轮的 $(3^{d+1}-1)/2$ 得 $3/2-(d+1)/(3^{d+1}-1)$，趋于 **1.5**。
EN Visits by limit are 1,4,13,40, totaling 58 versus 40 once. The general ratio is $3/2-(d+1)/(3^{d+1}-1)$ and approaches 1.5.

## Sp10-1 | 10 | 排序辨析 | 1 | 4 | 三种排序各挑哪个节点 | Three priorities, three winners | F23-II8 | 1
The frontier consists of A with $(g,h)=(1,9)$, B with (7,1) and C with (3,3). Which node is next under UCS, greedy best-first and A*? If every h is replaced by zero, what changes?
中 当前前沿有 A、B、C，已走费用与余程估计分别是 (1,9)、(7,1)、(3,3)。UCS、贪心最佳优先和 A* 各选谁？若所有 h 改成零呢？
提 先为每个节点另加一列总分。三种算法各自只用一列排序。
Hint Separate the three keys g, h and their sum. A tie needs a policy before it specifies a node.
图 g 最小 A → h 最小 B → 总和最小 C
解 g 最小是 1，UCS 先取 A。h 最小是 1，贪心先取 B。A、B、C 的总代价估计分别为 10、8、6，A* 先取 C。
若 h 全为零，UCS 不变，A* 的键等于 g，也取 A。贪心则三者同分，要看平局规则，不能默认它自动变成 UCS。
EN UCS takes A, greedy takes B and A* takes C. With zero heuristics, UCS and A* take A. All greedy keys tie, so its choice requires a tie-breaking rule.

## Sp10-2 | 10 | 前沿演算 | 2 | 10 | 同一个目标的父节点改写两次 | Updating an A* goal record | F23-I6 | 2
Directed edges are S→G 15, S→A 2, S→B 4, A→C 5, A→G 10, B→C 1, C→G 2. Let h for S,A,B,C,G be (4,3,2,1,0). Run graph A* with decrease-key. Give the frontier after each expansion, all changes to the parent of G, and the returned cost. Verify consistency.
中 有向图的带权边见上。S、A、B、C、G 的启发值依次为 4、3、2、1、0。运行可降低优先键的图搜索 A*，写每轮前沿、G 的父节点变化与最终费用。再逐边检查一致性。
提 表中同时写 g 和 f。B 改的是 C 的父节点，等 C 被展开后才影响 G。
Hint Keep the best cost to each state. For consistency check all seven reduced costs $c+h(v)-h(u)$.
图 G 的 g 从 15 到 12 再到 7 → 父节点 S、A、C
图 C 先经 A 费用 7 → 经 B 降为 5 → 选中 C
解 用 $(g,f)$ 表示每项。每轮内部从小键排到大键。
|扩展|前沿|
|---|---|
|S|A(2,5)，B(4,6)，G(15,15)|
|A|B(4,6)，C(7,8)，G(12,12)|
|B|C(5,6)，G(12,12)|
|C|G(7,7)|
取出目标，父节点经历 S、A、C。回溯最终得到 **S、B、C、G**，费用 $4+1+2=7$。A 虽先被展开，却不在最后路径上。
按题面七条边依次算 $c+h(v)-h(u)$，得到 11、1、2、3、7、0、1。全都非负且目标 h 为零，满足一致性。
EN Frontiers in increasing f are [A5,B6,G15], [B6,C8,G12], [C6,G12], [G7]. The parent of G changes from S to A to C. The path is S–B–C–G, cost 7. Reduced costs in the given order are 11,1,2,3,7,0,1, so h is consistent.

## Sp10-3 | 10 | 定义核验 | 2 | 6 | 不高估仍能违反哪一条边 | Checking pointwise and edgewise conditions | | 3
A graph has directed edges S→A 2, S→B 1, A→G 4, B→G 7. Let $h(S)=6,h(A)=1,h(B)=6,h(G)=0$. Is h admissible? Is it consistent? Keeping the other entries fixed, what is the largest legal value of $h(S)$ for consistency?
中 有向边 S→A 为 2、S→B 为 1、A→G 为 4、B→G 为 7。启发值按 S、A、B、G 为 6、1、6、0。是否可采纳、一致？其他值不动，一致性允许起点最多取多大？
提 起点的实际最短距离和它对各个后继的不等式上界可能不同。
Hint Work backward for true distances. Then take the minimum of the bounds imposed by the two outgoing edges of S.
图 真实余程 6、4、7、0 → 全部低估或取等
图 S→A 要求 6 ≤ 2＋1 → 违反一致性
解 真实余程按题序为 $(6,4,7,0)$。每个 h 都不高估，故可采纳。S→A 要求 $6\le2+1$，不成立。其余三条边给出 $6\le1+6$、$1\le4$、$6\le7$，都通过。
若只改起点，一致性要求 $h(S)\le\min(2+1,1+6)=3$。所以最大可取 **3**。点对点检查可采纳性时没有用到这个局部限制。
EN True distances are (6,4,7,0), so h is admissible. Edge S→A violates consistency. The two start bounds are 3 and 7, making 3 the largest consistent starting value.

## Sp10-4 | 10 | 反例追踪 | 3 | 10 | 只改一次关闭规则，答案差多少 | Reopening one expanded state | | 4
Edges are S→A 5, S→B 2, B→A 1, A→G 5, B→G 11. The heuristics for S,A,B,G are (5,0,6,0). Verify admissibility. Compare A* that ignores improvements to closed states with A* that reopens them. Give pop orders and path costs.
中 图有 S→A 5、S→B 2、B→A 1、A→G 5、B→G 11。启发值为 (5,0,6,0)，按 S、A、B、G 排列。先核对可采纳性，再比较禁止重开和允许重开的两次 A*，写有效弹出次序和路径费用。
提 A 先被取出。等 B 展开时再问，从 B 到 A 的路线是否比第一次更好。
Hint The first goal cost is only provisional. Compare the best prefix to A before and after B is expanded.
图 初次 A 费用 5 → 生成 G(10)
图 经 B 到 A 只需 3 → 重开 A → G 下降到 8
解 真实余程为 $h^*(G)=0,h^*(A)=5,h^*(B)=6,h^*(S)=8$。给定值均未高估，但边 B→A 上 $6>1+0$，不一致。
从 S 生成 A 的 f 为 5，B 的 f 为 8。先扩展 A，得到 G 的代价 10。再扩展 B，发现到 A 花 3，直达 G 则要 13。若禁止重开，A 的改进丢失，顺序为 S、A、B、G，走 S、A、G，费用 **10**。
若允许重开，A 以新键 3 重新取出，把 G 费用更新成 8。顺序为 S、A、B、A、G，解 S、B、A、G，费用 **8**。再次展开使新的前缀真正传到后继。
EN True costs for S,A,B,G are 8,5,6,0. The heuristic is admissible but inconsistent on B→A. No reopening gives pops S,A,B,G and cost 10. Reopening gives S,A,B,A,G and the optimal S–B–A–G at cost 8.

## Sp10-5 | 10 | 启发式设计 | 2 | 6 | 对角线费用变了，曼哈顿距离还行吗 | A lower bound for diagonal moves | | 5
In a grid, horizontal or vertical moves cost 1 and diagonal moves cost 1.5. Obstacles can forbid moves. For displacement (5,3) compute the exact obstacle-free cost and show that the corresponding formula for any displacement is consistent. Is Manhattan distance admissible?
中 方格中水平或竖直一步花 1，对角一步花 1.5。障碍可以禁止部分动作。求位移 (5,3) 在无障碍时的最低费用，写通式并证明作为启发式是一致的。曼哈顿距离可采纳吗？
提 对角走一步比两次正交移动便宜，但不比一次水平移动便宜。先尽量走能同时缩短两个分量的对角线。
Hint Let a be the larger absolute displacement and b the smaller. A legal edge followed by a relaxed optimal path is feasible in the relaxed problem.
图 先走 3 次对角 → 余 2 步水平 → 下界 6.5
解 令 $a=\max(|\Delta x|,|\Delta y|)$，$b=\min(|\Delta x|,|\Delta y|)$。走 b 步对角，再沿长轴走 $a-b$ 步，费用为 $h=1.5b+a-b=a+0.5b$。本例为 $5+0.5\cdot3=6.5$。
每个正交步使这个量最多下降 1，对角步最多下降 1.5。所以任何路径的费用都不小于起点 h，上面的无障碍路线正好达到下界。带障碍时合法动作仍属于无障碍动作，逐边仍有 $h(u)\le c(u,v)+h(v)$。曼哈顿值为 8，在无障碍例子上已高估，因此一般不可采纳。
EN The relaxed distance is $a+0.5b$ for larger and smaller absolute displacements a,b. Three diagonals and two straight moves cost 6.5. No legal step lowers the bound by more than its cost, proving consistency. Manhattan gives 8 and can overestimate.

## Sp10-6 | 10 | 组合判断 | 2 | 6 | 两个出口与三张估价表 | Multiple goals and two combination orders | | 6
There are two possible goals A and B. At a state, three lower bounds on distance to A are 7,1,4 and the corresponding bounds to B are 2,6,3. Evaluate “max within each goal, then min across goals” and “min within each method, then max across methods”. Are both safe? Which is tighter? Could adding all three be unsafe?
中 有两个可接受的目标 A 和 B。三种方法对 A 给出下界 7、1、4，对 B 给出下界 2、6、3。比较先在同一目标中取最大再跨目标取最小，以及先在同一方法里取最小再跨方法取最大。两者都安全吗？哪个更紧？直接相加呢？
提 每一列先问能否给最近目标建立下界。再比较是否利用了不同方法对不同目标的长处。
Hint Treat the data as a two-by-three array. Test a possible world with true distances exactly 7 and 6.
图 按目标取最大 7、6 → 取较小得 6
图 按方法取最小 2、1、3 → 取较大得 3
解 第一种为 $\min(\max(7,1,4),\max(2,6,3))=\min(7,6)=6$。每个目标的最大下界仍合法，再取最小不会超过最近目标的真实代价。
第二种为 $\max(\min(7,2),\min(1,6),\min(4,3))=\max(2,1,3)=3$。每种方法先产生最近出口的一个下界，取最大仍然安全。本例第一种更紧，因为能为两个出口分别采用不同的最佳方法。
真实代价若为 7 和 6，各项都合法。逐目标相加却得到 12 和 11，取最小还高于 6，说明重复计算同一代价可能破坏保证。
EN The min of row maxima is 6. The max of column minima is 3. Both are valid lower bounds, with 6 tighter. If true distances are 7 and 6, summing each row would imply a false nearest-goal bound of 11.

## Sp11-1 | 11 | 划分诊断 | 1 | 4 | 同一张切片能否成为独立测试单位 | The unit of a held-out evaluation | | 1
A teaching dataset has 30 subjects, each with two scans of 50 slices each. A 20% test split should measure generalization to unseen subjects. Count the test subjects, scans and slices. Why is sampling the same number of slices uniformly at random a different experiment?
中 教学数据里有 30 个个体，每人两次扫描，每次 50 张切片。测试集取 20%，要衡量对新个体的泛化。求应留几人、几次扫描、几张切片。为什么直接随机留同样多切片会改变实验？
提 找到会产生相关记录的最高一级单位。测试样本数相等，独立来源数未必相等。
Hint Group both visits and all slices for the same person before splitting.
图 30 人留 6 人 → 每人两次扫描 → 12 次共 600 张切片
解 按人留出 $30\cdot0.2=6$ 人，包含 12 次扫描和 600 张切片。剩余 24 人的全部记录再用于训练与选择模型。
若从所有切片中随机选择 600 张，同一人的相邻切片或另一次扫描很可能已经在训练集中。这样的测试衡量的是熟悉来源上的新记录，对“从未见过的个体”缺乏独立证据。
EN Hold out 6 subjects, 12 scans and 600 slices. A random slice split can put related slices and repeat scans from one subject in both sets. It tests a different generalization target.

## Sp11-2 | 11 | 检测评估 | 3 | 10 | 一张表还原三处 FROC 工作点 | A detection list with duplicate matches | | 2
Three images have true objects I:{a,b}, II:{c}, III:empty. Descending predictions are (0.95,I,a), (0.90,II,c), (0.85,I,a), (0.70,III,background), (0.60,I,b), (0.55,II,background). Each object can be credited once. All other retained predictions are false positives. For inclusive thresholds 0.90,0.70,0.55 find FROC coordinates and precision. What changes if duplicate a is suppressed first?
中 三张图，第一张有 a、b，第二张有 c，第三张为空。六个候选依分数从高到低及其对应关系见上。每个真目标只可命中一次，其余保留框均算误报。阈值含等号，分别在 0.90、0.70、0.55 求 FROC 坐标与查准率。若先去掉重复的 a 呢？
提 同时跟踪保留框数、不同真目标的命中数和误报数。两种分母碰巧都是 3，但含义不同。
Hint Traverse the ranking once. Credit the first hit of each object and mark later hits as duplicates.
图 阈值 0.90 → 两次命中
图 再纳入重复 a 和背景 → 误报增加 2
图 再纳入 b 和背景 → 命中 3，误报 3
解 第一个 a 和 c 均正确。第三个框重复命中 a，第四个框落在空图上，都算假阳性。第五个命中不同的 b，第六个是背景。
|阈值|TP|FP|FROC 横坐标 FP/图数|纵坐标 TP/目标数|查准率|
|---|---|---|---|---|---|
|0.90|2|0|0|2/3|1|
|0.70|2|2|2/3|2/3|1/2|
|0.55|3|3|1|1|1/2|
先删重复 a，最高阈值不变。后两个工作点的 FP 各少 1，坐标变成 $(1/3,2/3)$ 和 $(2/3,1)$，查准率分别为 $2/3$ 和 $3/5$。每个真目标的第一次命中均保留，故召回率不变。
EN The points (false positives per image, sensitivity) are $(0,2/3),(2/3,2/3),(1,1)$ with precision $1,1/2,1/2$. Removing the duplicate leaves the first point unchanged, then gives $(1/3,2/3),(2/3,1)$ and precisions 2/3,3/5.

## Sp11-3 | 11 | 分割评估 | 2 | 6 | 一次像素汇总怎样改变排名 | Macro Dice versus pooled Dice | | 3
A large mask has 90 foreground pixels and a small one 10. Neither model makes any false positives. A finds 90 and 0 pixels respectively. B finds 72 and 8. Compare per-image Dice, their macro average and pooled Dice. Which model wins each aggregation?
中 大目标真值 90 格，小目标真值 10 格。两模型都无误报。A 分别找回 90 格和 0 格，B 找回 72 格和 8 格。算各图 Dice、等权平均与汇总像素 Dice。两种汇总怎样影响排名？
提 预测为空的小图还有真实前景，所以分母不为零。汇总时先把 TP 和 FN 加到一起。
Hint Use $2TP/(2TP+FN)$ here. Compare a mean of ratios with a ratio from summed counts.
图 按图平均 → A 的小图为零 → B 胜
图 先合像素 → A 找回 90，B 找回 80 → A 胜
解 A 两图分别为 1 和 0，等权平均 0.5。B 的大图 $144/(144+18)=8/9$，小图 $16/(16+2)=8/9$，平均也是 $8/9$，所以**按图 B 胜**。
A 汇总后 TP=90、FN=10，Dice 为 $180/190=18/19$。B 汇总 TP=80、FN=20，Dice 为 $160/180=8/9$，所以**按像素汇总 A 胜**。两种结果赋予小目标的影响不同，不能只报告一个不带汇总口径的分数。
EN A scores 1 and 0, macro 0.5. B scores 8/9 on both, so B wins macro. Pooled Dice is 18/19 for A and 8/9 for B, so A wins pooling.

## Sp11-4 | 11 | 结构设计 | 2 | 6 | 拼接以前为什么不能直接相加 | Aligning U-Net feature maps | | 4
An encoder feature map is $64\times64\times32$ and the matching decoder feature is $32\times32\times64$. Upsample the decoder by two and concatenate. What shape results? Count parameters of a biased $3\times3$ convolution producing 16 output channels with same spatial size. How would an additive skip differ?
中 编码端特征为 $64\times64\times32$，解码端特征为 $32\times32\times64$。将解码端放大两倍再沿通道拼接，输出是什么？之后接一个保持空间大小、含偏置的 $3\times3$ 卷积，输出 16 通道，参数多少？若改为相加呢？
提 放大改变空间维，拼接改变通道维。逐项相加要求每个维度匹配。
Hint Add channel counts only for concatenation. For addition one branch needs a channel projection.
图 解码放大到 64×64×64 → 与浅层拼接成 96 通道 → 卷积输出 16 通道
解 放大后两个网格都为 64×64，沿通道拼接得到 $64\times64\times96$。每个输出核有 $9\cdot96$ 个权重和 1 个偏置，所以共 $(864+1)16=13840$。
若改为相加，可先用 $1\times1$ 把解码端 64 通道投影到 32，再与编码端相加，得到 32 通道。拼接保留两组独立通道供后续组合，相加则把对应通道先合在一起。
EN Upsampling and concatenation give $64\times64\times96$. The next layer has $(9\cdot96+1)16=13840$ trainable scalars. For addition, first match channels, for example by projecting the decoder to 32, yielding a 32-channel sum.

## Sp11-5 | 11 | 时序诊断 | 2 | 6 | 每帧都算一次会漏看哪些错误 | A delayed transition and online leakage | | 5
True stages at frames 1–10 are AAAABBBBBB. Predictions are AAAAAABBBB. Report frame accuracy and delay of the first B. A second model uses frames t−2 through t+2 to predict t. Can its result establish zero-lookahead online accuracy? Propose a comparison.
中 第 1 至 10 帧的真实阶段为 AAAABBBBBB，预测为 AAAAAABBBB。求逐帧准确率与第一次 B 出现的延迟。另一模型用 t 前后各两帧预测 t，它的成绩能否证明不看未来的在线效果？设计比较。
提 定位两条序列第一次变化的帧号。能实时获得的最后一帧是 t。
Hint Write the transition indices and list which inputs are unavailable at prediction time.
图 真值从第 5 帧变 B → 预测从第 7 帧变 B → 晚 2 帧
解 只有第 5、6 帧错，准确率为 $8/10=80\%$。真实 B 从 5 开始，预测从 7 开始，延迟为 2 帧。
第二个模型依赖 $t+1,t+2$，不能证明零前瞻的表现。可以在相同、按完整视频留出的测试集上，分别评估仅使用到 t 为止的模型和允许延迟两帧的版本。报告准确率、转场延迟，也说明系统为了等到未来帧额外花了多少时间。
EN Accuracy is 80% and the transition is two frames late. The centered window uses two future frames. Compare causal and delayed versions on the same held-out videos and report lookahead, frame accuracy and transition delay.

## Sp11-6 | 11 | 校准与加权 | 2 | 6 | 总体频率刚好匹配，两个站点却都偏 | Aggregate calibration can hide site errors | | 6
All 100 predictions in a score bin have probability 0.8. Site A contributes 80 examples with 72 positives, site B 20 with 8 positives. Compute the global calibration gap, each signed site gap defined as observed minus predicted, and the sample-weighted mean absolute site gap. What cannot be inferred?
中 所有 100 项预测分数均为 0.8。站点 A 有 80 项，其中 72 个正例，B 有 20 项，其中 8 个正例。按实际频率减预测概率，求总体差距、各站带符号差距、按人数加权的绝对差距。不能据此推出什么？
提 正负偏差可以在汇总后抵消。先在站点内取绝对值，结果就不同了。
Hint Compare the absolute value of a weighted mean with a weighted mean of absolute values.
图 A 频率 0.9，高 0.1 → B 频率 0.4，低 0.4 → 合并频率 0.8
解 总体实际频率 $(72+8)/100=0.8$，差距 0。A 站 $72/80-0.8=+0.1$，B 站 $8/20-0.8=-0.4$。先取绝对值再按人数加权，得到 $0.8(0.1)+0.2(0.4)=0.16$。
总体这一档分数碰巧匹配，不能推出每个站点都校准，也没有提供其他分数区间、独立新站点或排序能力的证据。B 站数量较少，还要考虑抽样波动。
EN The global gap is zero. Site gaps are +0.1 and −0.4. The weighted absolute gap is 0.16. The overall bin masks opposing errors and gives no guarantee for other bins or sites.

## Sp12-1 | 12 | 协作评价 | 1 | 4 | 跟随模型的比例越高越好吗 | Separating acceptance from useful correction | | 1
In 100 trials a model is right on 80. With an interface, the human keeps 76 of those 80 correct answers and changes the other four to wrong ones. Of 20 wrong predictions, 12 are corrected and the other eight are accepted unchanged. Compute team accuracy, overall acceptance, the fraction of wrong predictions corrected and the fraction of correct predictions overridden in error. Is maximizing acceptance alone sensible?
中 100 次任务中模型对 80 次。使用界面后，人保留其中 76 个正确答案，另四个改错。在 20 个模型错答中纠正 12 个，剩余保留。求团队准确率、总体采纳率、纠错率和正确答案被改错的比例。是否应该只最大化采纳率？
提 先画一张以模型正确与否作行、保留与修改作列的表。被保留的错误也计入采纳。
Hint Count unchanged wrong suggestions separately from unchanged right ones. Use the original error count as the denominator for correction.
图 模型对 80 → 保留 76，误改 4
图 模型错 20 → 保留 8，纠正 12
解 最终答对 $76+12=88$ 项，团队准确率 88%。总采纳为 $76+8=84$，采纳率 84%。模型出错时人的纠错率为 $12/20=60\%$，正确建议被改坏的比例为 $4/80=5\%$。
若把采纳率推到 100%，那 12 项纠错也会消失，团队回到模型独自工作的 80%。这里协作净增加 8 个正确答案。要判断界面本身是否有效，还需要无此界面的对照组。
EN Team accuracy is 88%, acceptance 84%, correction rate 60% and harmful override rate 5%. Accepting everything would yield only 80% accuracy. A controlled comparison is needed to attribute the improvement to the interface.

## Sp12-2 | 12 | 可视解释 | 2 | 10 | 正负梯度相消后热图还剩什么 | A two-channel Grad-CAM computation | | 2
Two activation maps have two sites each, $A^1=(2,4)$ and $A^2=(3,1)$. The class score is $s=A^1_1-A^1_2+2A^2_1+2A^2_2$. Compute Grad-CAM using the spatial mean of gradients and a final ReLU without further normalization. Then zero the second site in both maps and compare the actual score change with the map.
中 两张两格特征图为 $(2,4)$ 与 $(3,1)$，目标分数为 $s=A^1_1-A^1_2+2A^2_1+2A^2_2$。按梯度空间平均加权，再取 ReLU，不额外归一，求 Grad-CAM。然后把两个通道的第二格都置零，比较实际分数变化和热图。
提 第一通道的两个局部梯度一正一负。热图只保留每个通道的一个平均系数。
Hint Compute the channel weights before multiplying by activations. For occlusion use the original score formula, not the heat map.
图 第一通道梯度均值 0 → 第二通道均值 2 → 热图 (6,2)
图 置零第二格 → 分数从 6 到 8 → 实际去掉的是净负贡献
解 第一通道的梯度为 (1,−1)，均值 0。第二通道为 (2,2)，均值 2。加权得到 $0(2,4)+2(3,1)=(6,2)$，两项均为正，ReLU 后仍为 **(6,2)**。
原分数 $2-4+6+2=6$，第二格清零后为 $2-0+6+0=8$。若按原分数减遮挡后分数，差为 −2。第一通道第二格的负贡献 −4 被通道均值抹掉，热图在第二格只留下第二通道的正贡献 2。热图亮度无法直接当作遮挡造成的分数差。
EN The channel averages are 0 and 2, producing map (6,2). The original score is 6. Zeroing the second site raises it to 8, so original minus occluded is −2. Averaging removed the first channel's opposing contributions.

## Sp12-3 | 12 | 预算选择 | 2 | 6 | 最不确定的两个样本恰好重复 | Active learning under a time budget | | 3
You have four minutes. Labeling A,B,C costs 2,2,2 minutes and their estimated gains alone are 5,4,3. A and B are near duplicates, so labeling both gives total gain 5.5. Other pairs add their individual gains. Pick the best pair. How should you evaluate the selection rule without bias toward its queries?
中 标注预算 4 分钟，A、B、C 各耗 2 分钟，单独收益估计为 5、4、3。A、B 高度重复，同时选只有 5.5 收益，其他组合收益可加。应选哪组？怎样评价这条选样规则而不偏向它挑出的样本？
提 比较整组的边际收益。被查询的样本分布未必代表未来输入。
Hint After A, recompute the additional benefit of B. Hold the evaluation set independent of the query strategy.
图 选 A 后 B 只多 0.5 → C 仍多 3 → 最优组合 A、C
解 三个可行对的收益为 $AB=5.5$、$AC=8$、$BC=7$，所以选 **A、C**。第一轮先用 2 分钟换得 5，剩余预算给 C 比给 B 多得 2.5。独立打分后取前两名会浪费重复信息。
保留固定、与查询无关的评价集。在相同初始标签、训练方式和累计标注时间下，比较这条规则与随机抽样或只看不确定性的曲线，多次重复估计波动。不要把查询得到的难例同时拿来当总体测试集。
EN Gains for AB, AC, BC are 5.5, 8, 7. Choose AC. Compare policies at equal annotation time on a common independent test set over repeated runs. Evaluating only queried examples changes the population being measured.

## Sp12-4 | 12 | 交互评估 | 2 | 6 | 点击数怎样处理始终未达标的图 | Click budgets and censored successes | | 4
After clicks 1,2,3 the IoUs for three images are A=(0.70,0.91,0.93), B=(0.89,0.89,0.90), C=(0.40,0.80,0.88). Success means IoU at least 0.90. Report success by three clicks and mean first-success clicks among successes. If a report assigns four clicks to a failure, what mean results? Why label this convention?
中 三张图在点击 1、2、3 次后的 IoU 如上。达到 0.90 即成功。求三次内成功率、成功样本首次达标点击数均值。若把未达标的记录计为四次，均值多少？为什么要标注这种处理？
提 B 恰好达到门槛，C 的下一次点击结果并未观测。
Hint Determine the first crossing for each image and distinguish an observed click count from an assigned penalty.
图 A 第 2 次达标 → B 第 3 次达标 → C 到上限仍失败
解 A 首次达到是第 2 次，B 在第 3 次恰好取等，C 失败。三次内成功率 $2/3$，仅成功样本的平均为 $(2+3)/2=2.5$ 次。
若给失败赋值 4，均值为 $(2+3+4)/3=3$。这是一种带失败惩罚的汇总，不能推断 C 真能在第四次成功。只报成功样本的均值也可能偏向放弃困难图像的方法，宜同时报告成功率、上限和计分办法。
EN Two of three succeed. Their first crossings are 2 and 3, averaging 2.5 clicks. A failure penalty of 4 gives an overall mean of 3. Four is an assigned cost rather than an observed success.

## Sp12-5 | 12 | 折扣计算 | 2 | 6 | 第三步的回报能否补回眼前的损失 | Discounting a delayed outcome | | 5
Plans A and B give reward sequences $(4,0,0)$ and $(0,2,8)$. For $0\le\gamma\le1$ compute the return of each plan. Find the discount factor where preference changes. Compare 0.5 and 0.8.
中 方案 A 的三步奖励为 (4,0,0)，B 为 (0,2,8)。折扣因子在 0 到 1 之间。求各自回报与偏好翻转的临界值，比较 0.5 和 0.8。
提 第一笔的折扣指数为 0，第三笔为 2。二次方程会给出两个根，检查取值范围。
Hint Equate the constant immediate reward with the discounted later rewards and discard the infeasible root.
图 A 固定 4 → B 为 2γ＋8γ² → 解相等条件
解 $G_A=4$，$G_B=2\gamma+8\gamma^2$。令 $8\gamma^2+2\gamma-4=0$，可行根为 $\gamma=(\sqrt{33}-1)/8\approx0.5931$。另一个根为负。B 的回报在非负区间严格递增，所以小于临界值选 A，大于时选 B。
$\gamma=0.5$ 时 B 为 $1+2=3$，不及 4。$\gamma=0.8$ 时为 $1.6+5.12=6.72$，超过 A。临界点两者等价。
EN $G_A=4$ and $G_B=2\gamma+8\gamma^2$. They tie at $(\sqrt{33}-1)/8$. B yields 3 at 0.5 and 6.72 at 0.8, so choose A then B.

## Sp12-6 | 12 | 偏好学习 | 2 | 6 | 只给成对偏好能恢复绝对分数吗 | Identifiability from paired preferences | | 6
For the same prompt, a reward model uses $P(i\succ j)=\sigma(r_i-r_j)$. It predicts $P(A\succ B)=0.75$ and $P(B\succ C)=0.8$. Infer $P(A\succ C)$, give two different consistent reward triples, and explain one assumption behind this inference.
中 同一提示下，偏好模型令 $P(i\succ j)=\sigma(r_i-r_j)$。已知 A 胜 B 概率 0.75，B 胜 C 概率 0.8。求 A 胜 C 的模型概率，给两组不同的可行奖励，并说明推断前提。
提 相加的是对数几率差。概率直接相乘不是这条模型的组合规则。
Hint Add score differences or multiply odds. Consider a common translation of all three rewards.
图 A 对 B 几率 3 → B 对 C 几率 4 → A 对 C 几率 12
解 $r_A-r_B=\ln3$，$r_B-r_C=\ln4$。两式相加得到 $r_A-r_C=\ln12$，所以 $P(A\succ C)=12/13$。取 $(r_A,r_B,r_C)=(\ln12,\ln4,0)$，或对三项分别加 5，都符合观测。
这个推断假设三次比较共享同一组标量奖励及同一概率尺度。若不同人群的偏好形成循环，或候选的展示位置改变评价，就不能只用两次经验频率断言第三次实际选择的概率。
EN The log-odds add to $\ln12$, so the model gives 12/13. Both $(\ln12,\ln4,0)$ and that vector plus (5,5,5) fit. The conclusion assumes one common scalar reward per candidate with the same logistic scale.

## Sp13-1 | 13 | 感知辨析 | 1 | 4 | 方框中心为什么不能直接变成三维抓取点 | From image detection to a spatial target | | 1
In a simulated tabletop task, a detector correctly localizes a mug by a 2D box. A controller treats its center as a full handle pose and fails. Identify two missing types of information, give observations that could supply them, and propose a check for timestamp mismatch.
中 在桌面仿真里，检测器正确框出了杯子。控制器把框中心当成完整的杯柄位姿，动作失败。指出两类缺少的信息、可以补足它们的观察，以及如何排查时间不同步。
提 从相机经过同一像素可以画一条射线。再想一想把杯子原地转动会改变什么。
Hint Separate distance along the viewing ray from object orientation. Compare observations acquired at different times.
图 同一像素有多种深度 → 同一中心有多种朝向 → 需要同步空间信息
解 缺少沿视线的深度。一个像素只能给视线方向，结合已标定的深度或多视角观测才能确定三维位置。还缺少杯柄相对杯身的位置和朝向，整杯旋转后中心可能没变，杯柄已经换边。可用部件关键点或姿态估计。
检查图像、深度和位姿的采样时刻。对同一仿真运动分别用同步数据与人为错开一帧的数据重放，比较重投影误差是否随运动速度增大。若静止时正常、运动时错位，要重点查时序。
EN A pixel gives a ray without range. Use calibrated depth or multiple views. The handle's location and orientation also require part or pose information. Replay synchronized and one-frame-offset observations and compare alignment errors as motion changes.

## Sp13-2 | 13 | 坐标变换 | 2 | 6 | 同一个数对分别表示点和位移 | A point and a direction across two frames | | 2
In a planar simulator, camera coordinates rotate clockwise by 90 degrees into base axes and the camera origin is at $(5,-1)$ in the base. Convert the point $(2,3)$ and displacement $(2,3)$ to base coordinates. Apply the inverse transform to check the point.
中 平面仿真中，相机坐标向基座轴转换时顺时针旋转 90°，相机原点在基座的 (5,−1)。分别把点 (2,3) 与位移 (2,3) 变到基座坐标。再把点逆变换验算。
提 顺时针旋转把 $(x,y)$ 变成 $(y,-x)$。位移可以看成两个点的差。
Hint Subtract two transformed points to see why translation disappears for a vector.
图 顺时针旋转得 (3,−2) → 点加原点平移得 (8,−3) → 位移保留 (3,−2)
解 旋转后得到 $(3,-2)$。点坐标要加上相机原点的位置，所以变为 $(3,-2)+(5,-1)=(8,-3)$。位移是终点减起点，两个平移项相消，只留 **$(3,-2)$**。
逆变换先减去 (5,−1)，得到 (3,−2)，再逆时针旋转 90° 得 $(2,3)$。若先旋转绝对坐标再减原平移，两个量就处在不同轴系下。
EN Rotating gives (3,−2). The point becomes (8,−3) after translation, while the displacement is (3,−2). Subtracting the origin and rotating counterclockwise returns the original point.

## Sp13-3 | 13 | 回环计算 | 3 | 10 | 误差该分给哪一段更多 | A weighted one-dimensional loop closure | | 3
A one-dimensional simulated loop records signed moves +4.4 and −3.8. The endpoint must equal the start. Apply corrections a,b minimizing $4a^2+b^2$. Find the corrections, corrected moves, and cost. Explain which measurement the weights treat as more reliable and why a false closure is harmful.
中 一维仿真回路的两次有符号移动测得 +4.4 和 −3.8，终点确定与起点重合。给两段各加修正 a、b，最小化 $4a^2+b^2$。求修正、改后位移与代价。哪次测量被视作更可靠？错误回环有什么影响？
提 先用总位移必须为零的条件消去 b。代价系数越大，同样的修改越昂贵。
Hint The corrections must sum to the negative drift. Substitute this constraint and minimize a one-variable quadratic.
图 记载净移动 0.6 → 修正总和 −0.6 → 第二段承担四倍修正
解 累计偏差 $4.4-3.8=0.6$，所以 $a+b=-0.6$。令 $b=-0.6-a$，目标为 $4a^2+(0.6+a)^2$，导数 $10a+1.2$。置零得 $a=-0.12,b=-0.48$。正的二阶导数 10 保证极小。
新移动为 +4.28、−4.28，恰好回到起点。代价 $4(0.12)^2+(0.48)^2=0.288$。第一段同样修改会付四倍代价，所以更受信任。若两端其实是不同地点，错误地要求重合就会强迫正确测量一起变形。
EN The drift requires $a+b=-0.6$. Minimizing $4a^2+(a+0.6)^2$ gives $a=-0.12,b=-0.48$. Corrected moves are 4.28 and −4.28, cost 0.288. The first is more trusted. A false closure forces unrelated places together.

## Sp13-4 | 13 | 策略评估 | 2 | 6 | 单步复制得好，整段会怎样 | Compounding failures in imitation learning | | 4
In a toy simulator an imitation policy succeeds on an independent step with probability 0.98. An episode of 30 steps requires all to succeed. Estimate episode success. Why may this calculation be misleading on real policy rollouts? Give a simulation test targeting recovery.
中 在简化仿真中，模仿策略每步独立成功概率 0.98，任务有 30 步，全部成功才算完成。估计整段成功率。真实策略执行时这个计算可能为何失准？给一项专门测试恢复能力的仿真实验。
提 连乘要有条件。专家轨迹上的输入与模型自己行动后遇到的输入可能不一样。
Hint Separate a product under independence from a conditional success probability after an earlier mistake.
图 单步 0.98 → 连续 30 步全成功 → 约 0.545
图 发生偏离 → 后续观察分布改变 → 独立假设需要重审
解 在题设下，概率为 $0.98^{30}\approx0.5455$。若一步偏离把系统带到训练中很少出现的状态，下一步可能更容易继续错。也可能有反馈修正，让中间出错并不妨碍最终成功。两种情形都改变了题设模型。
可以在同一批仿真初始状态下，对照无扰动运行和中途施加相同分布小偏移后的运行。统计回到可行轨迹的比例、恢复步数与最终任务成功率。只看专家输入上的平均动作误差不会直接回答这些问题。
EN Under the stated model the probability is $0.98^{30}\approx0.5455$. Rollouts can shift the state distribution and make errors dependent, while feedback may recover. Compare paired simulated episodes with and without perturbations and measure recovery and task success.

## Sp13-5 | 13 | 时序计算 | 2 | 6 | 更快的控制频率是否等于更早看到新图像 | Sampling and computation delays | | 5
An ideal simulator samples its camera every 80 ms. A controller reads the latest frame every 20 ms, and a planner reads it every 200 ms. All schedules start at zero. A persistent change occurs at 81 ms. Assume a fresh frame can be used at the same timestamp and computations can overlap without delaying any reads. Controller computation takes 12 ms, planner computation 35 ms. When can each first produce an output based on the change? Would a 10 ms controller period improve the first response?
中 仿真中相机每 80 毫秒采样，控制器每 20 毫秒取最新帧，规划器每 200 毫秒取最新帧，三者从零同时计时。81 毫秒发生变化，同一时刻新帧可以立即读取。控制计算用 12 毫秒，规划计算用 35 毫秒。两者最早何时交付基于变化的结果？理想并行条件下把控制周期减至 10 毫秒有帮助吗？
提 先找第一帧能拍到变化的时间。下一层计算必须在读到这帧或更新的帧后才开始。
Hint The first changed image is not the frame at 80. Round each read time to an eligible sampling tick, then add computation.
图 变化 81 → 第一张新图 160 → 控制在 172 完成
图 变化 81 → 规划到 200 才读取 → 235 完成
解 80 毫秒那一帧早于变化，下一帧在 160 毫秒。160 是 20 的整数倍，所以控制器在 160 即可读取，最早 $160+12=172$ 毫秒完成。规划器在 200 读取，最早 $200+35=235$ 毫秒完成。相对事件的等待分别为 91、154 毫秒。
控制周期减至 10 毫秒时，160 仍然是第一个能读到新图的时刻，在题设并行条件下结果仍为 172。若计算不可重叠，还要检查 12 毫秒的计算是否会挤占下一个周期。
EN The first changed frame arrives at 160 ms. Controller output is possible at 172 ms and planner output at 235 ms. A 10 ms controller schedule cannot obtain an earlier new frame here. Without overlapping computation, throughput would require another check.

## Sp13-6 | 13 | 多机协作 | 2 | 6 | 团队覆盖率与重复访问各有多少 | Team coverage and redundant visits | | 6
A simulated map has 30 cells. Three robots visit distinct-cell sets A,B,C of sizes 13,12,11. Pairwise intersections AB, AC, BC have sizes 4,2,3, including one cell visited by all three. Compute team coverage, uncovered cells, and redundant robot-cell assignments. Why does this fail to determine total travel?
中 仿真地图有 30 格。三台机器人各自访问过的不同格子集合大小为 13、12、11。两两交集 AB、AC、BC 大小为 4、2、3，其中包含三台都到过的同一格。求团队覆盖率、未覆盖格数和重复的机器人与格子配对数。为何不能从中推出总行程？
提 三台都到过的格子在三次相加后又被减了三次。重复配对按超过首次的部分计。
Hint Use inclusion-exclusion and distinguish unique covered cells from visits in excess of one robot per cell.
图 三台合计 36 → 减两两重叠 9 → 加回三重交集 1 → 不同格 28
解 由容斥，覆盖格数为 $13+12+11-4-2-3+1=28$。覆盖率 $28/30=14/15\approx93.33\%$，剩 2 格。重复配对为 $36-28=8$，三重访问格在这一项里贡献 2。
集合只记录是否到过，同一台机器人来回经过同一格多少次、以什么顺序走、是否绕路都没有保留。若还要判断整体效率，应另看路径长度、完成时间和冲突等待。
EN Inclusion-exclusion gives 28 unique cells, coverage 14/15, two uncovered and eight extra robot-cell assignments. The sets discard within-robot revisits, order and distances, so they cannot determine travel cost.
