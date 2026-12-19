import {read,md} from './content.mjs';
import {aiModels} from './ai-models.mjs';

const slider=(id,name,min,max,value,step=1)=>
  `<label for="lab-${id}"><span>${name} <output for="lab-${id}">${value}</output></span><input id="lab-${id}" type="range" min="${min}" max="${max}" value="${value}" step="${step}"></label>`;
const select=(id,name,choices)=>
  `<label>${name}<select id="lab-${id}">${choices.map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>`;
const inputs={
 '01':slider('prevalence','真实正类占比 (%)',1,99,10),
 '02':slider('slope','斜率 w',0,4,2,.25)+slider('intercept','截距 b',-1,3,1,.25),
 '03':slider('rate','学习率 η',0,2.25,.5,.125),
 '04':slider('point','新点横坐标 x',0,4,1.5,.25)+select('label','新点的标签',[[-1,'负类'],[1,'正类']]),
 '05':select('linkage-method','簇间距离',[[1,'单链接'],[2,'完全链接'],[3,'平均链接']])+select('tie','若出现平局',[[0,'先合并 AB 与 C'],[1,'先合并 C 与 D']])+slider('cut','切树高度',0,10,4.5,.5),
 '06':slider('weight','调整 w₁₂',-1,1.5,.5,.1)+select('skip','残差路径',[[1,'加上输入'],[0,'断开两条跳连']]),
 '07':select('spacing','核的采样间隔',[[1,'1 格'],[2,'2 格']])+slider('center','输出所对的中心坐标',2,4,3),
 '08':slider('query','查询 q',-3,3,0,.25)+select('mask','可见范围',[[1,'当前与过去'],[0,'另加下一项']]),
 '09':slider('edge','C 到 G 的边费',1,10,4),
 '10':slider('heuristic','A 的预测余程 h(A)',0,8,2),
 '11':slider('threshold','最低保留分数 (%)',50,100,70,5)+select('suppress','重复命中',[[0,'保留并计为误报'],[1,'先删除重复框']]),
 '12':slider('sensitivity','第一通道右侧系数 k',-3,2,-1,.25)+select('occlude','同时遮挡两张图的',[[1,'右格'],[0,'左格']]),
 '13':select('orientation','相机逆时针转角',[[90,'90°'],[180,'180°'],[270,'270°'],[0,'0°']])+slider('camera-x','相机横坐标',-2,2,2)+slider('camera-y','相机纵坐标',-2,2,1)
};
const extras={
 '02':{
    key:'lab-residuals',lab:'lab-residuals-result',title:'残差相加为零，直线就拟合好了吗',
    question:md(String.raw`试着用 $\hat y=wx+b$ 拟合本讲开头的三个点 $(0,1),(1,2),(2,6)$。竖线是观测值与拟合值的差 $e_i=y_i-\hat y_i$。先让三段有符号残差加起来为零，再检查加权和 $\sum_i x_i e_i$。如何让两项都变成零？`),
    caption:'为什么有两种不同的加法',
    answer:md(String.raw`固定斜率，截距 $b$ 增加 1，三个预测都增加 1。换成斜率 $w$ 增加 1，三个预测分别增加 0、1、2。对残差平方和求导，截距方向的导数是 $-2\sum_i e_i$，斜率方向的是 $-2\sum_i x_i e_i$。两项都为零才说明沿两个方向都无法再减小误差。
初始 $w=2,b=1$ 时，残差为 $(0,-1,1)$，总和为零，但加权和为 1，增大斜率还有机会。令两项都为零得到 $w=2.5,b=0.5$。此时残差为 $(0.5,-1,0.5)$，平方和从 2 降为 1.5。可用 [另一组数据](#Sp02-2) 检验相同的条件。`)
 },
 '03':{
    key:'lab-descent',lab:'lab-descent-result',title:'越过最低点以后，误差会越来越小吗',
    question:md(String.raw`从 $w_0=5$ 出发，最小化 $L(w)=(w-2)^2/2$。横轴数更新次数，纵轴画参数到最优点的有符号偏差 $w-2$。把学习率 $\eta$ 从 0.5 逐渐调到 2.25，观察穿过横轴和远离横轴分别发生在哪个位置。`),
    caption:'两个临界值各管什么',
    answer:md(String.raw`梯度为 $w-2$，一步后 $w_{t+1}-2=(1-\eta)(w_t-2)$。系数的正负决定是否换边，绝对值决定距离是否缩小。当 $\eta=1$ 时系数恰好为零，只用一步到达最优点。若 $1<\eta<2$，系数为负且绝对值小于 1，所以每步换边却仍收敛。达到 2 时每步反号而距离不变。再大就越来越远。
这里曲率为 1。[换成曲率为 4 的题](#Sp03-4) 时应检查 $1-4\eta$，不能照抄这两个临界值。`)
 },
 '04':{
    key:'lab-margin',lab:'lab-margin-result',title:'加入新点后要换线吗',
    question:md(String.raw`在 [2025 年分析题](#F25-III1) 中，正点 0、3、4 与负点 1 经 $(u,v)=(x,(x-1)^2)$ 映射，最优分数为 $f=v-u$。移动新点，再换标签，检查约束 $y f\ge1$。`),
    caption:'先看标签，再用两类最近点重求带宽',
    answer:md(String.raw`正类在 $f\ge1$ 一侧，负类在 $f\le-1$ 一侧。乘标签后，两种情形都要求有符号分数至少为 1。若 $0<yf<1$，分类虽对，硬间隔的规范化约束已被破坏。若新点同已有的异类点重合，任何确定性分类器都无法把两者同时分对。
怎样知道新线已经最优？任取两正点之间的连线，若端点都在正侧，整段必然也在正侧。把每一类中所有连线及围成的区域合起来，就是各自的凸包。若两包相交，硬间隔不可能成立。在平面上，两个分离的多边形总能找到一对最近点，其中至少一个是顶点。另一点可在对面某条边上。枚举顶点到对面各线段的垂足，越过端点时就取较近端点。再验证最近线段的中垂线是否能让全部样本满足约束。
图中两个实心端点间的线段给出最大带宽。试把负样本移到 $x=3.5$。它与旧负点的连线穿过正类凸包，即使没有任何样本重合，也无法分开。`)
 },
 '05':{
    key:'lab-linkage',lab:'lab-linkage-result',title:'同一次平局，切出两种划分',
    question:md(String.raw`把 [专项的四个位置](#Sp05-4) 放在数轴上，A、B、C、D 分别位于 0、2、5、9。换用最近点、最远点或所有跨簇点对的平均距离来选下一对。横虚线以下和恰在横线上的合并都算完成。尝试只调整平局次序，看看高度 4.5 处的划分会不会改变。`),
    caption:'平均链接为何连树顶高度都会变',
    answer:md(String.raw`AB 到 C 的平均距离为 $(5+3)/2=4$，C 到 D 也是 4。两个候选共用 C，只能先合一对。先把 C 并入 AB，ABC 到 D 剩三条跨簇边，均值是 $(9+7+4)/3=20/3$。先合并 CD，AB 到 CD 有四对，均值是 $(5+9+3+7)/4=6$。前一步即使同高，下一步要平均的点对也会不同。
[2025 年树状图](#F25-II5) 的两对同高合并则互不相交，先后次序不会改变两大分支。`)
 },
 '06':{
    key:'lab-residual',lab:'lab-residual-result',title:'同一条边，开关跳连后梯度差多少',
    question:md(String.raw`沿用 [2025 年分析题的网络](#F25-III2)。两输入为 2 与 −1。只改变 $w_{12}$，两个隐藏预激活为 $1,2w_{12}+1$，激活用 ReLU。两条跳连分别把 2、−1 加到激活值上。输出 o 为两节点之和，损失取 $(o-2)^2/2$。`),
    caption:'在 −0.5 附近会发生什么',
    answer:md(String.raw`在左侧，第二个预激活为负，输出对权重的局部导数为零。在右侧，输入系数 2 可以一路传到输出。折点处按 ReLU 局部斜率为 0 的约定计算。若跳连打开，输出在该点恰好等于目标，损失左右导数也都为 0。若断开两条跳连，该点输出为 1，左侧保持不变，右侧按斜率 2 上升。此时损失左导数为 0，右导数为 $(1-2)\times2=-2$。`)
 },
 '08':{
    key:'lab-attention',lab:'lab-attention-result',title:'放开一个未来位置，谁的权重会变',
    question:md(String.raw`在第二个位置做标量注意力。三个键为 −1、1、0，值为 0、4、10。用 $qk$ 作分数，对可见位置作 softmax，再把值加权平均。先猜 $q=0$ 时打开未来位置会把输出抬高多少。`),
    caption:'第三个键为 0，为什么仍能影响梯度',
    answer:md(String.raw`第三个分数固定为 0，指数为 1。它加入分母会改每个权重 $a_i$，值 10 又会改加权结果 $o$。由 $\partial o/\partial z_i=a_i(v_i-o)$ 与 $z_i=qk_i$，得到 $\partial o/\partial q=a_1o+a_2(4-o)$。在 $q=0$，打开前的梯度为 2，打开后为 $4/3$。`)
 },
 '09':{
    key:'lab-frontier',lab:'lab-frontier-result',title:'同一目标为何多次入队',
    question:md(String.raw`在 [UCS 专项](#Sp09-4) 的图上，只改 C→G 费用。新费用严格更低才入队，旧记录仍保留。费用相同时先取较早入队者。表中按预计取出次序列出每次弹出后仍在堆中的记录。试让两条绕行路线打平，再观察目标的父节点。`),
    caption:'什么时候会先弹出过期的 A',
    answer:md(String.raw`A 首次入队费用 7，经 B 改为 3。前缀 S→B→C 花 4，若 C→G 花 1 或 2，最优目标费用是 5 或 6，便会比旧的 A(7) 先弹出。若花 3，目标费用也为 7，按本题的平局规则，旧 A 先弹出并被跳过。
取 C→G 费用为 5，经过 A 或 C 都花 9。经 A 的记录更早入队，按严格改进规则保留父节点 A。路径相同代价时，平局规则可能改变最终写出的路线。`)
 },
 '11':{
    key:'lab-froc',lab:'lab-froc-result',title:'去掉重复框，工作点往哪边移',
    question:md(String.raw`三张图中，第一张有目标 a、b，第二张有 c，第三张为空。[六个预测框](#Sp11-2) 按分数从高到低排序。仅保留分数达到阈值的框，同一目标首次命中算正确。曲线横轴是平均每张图的误报数，纵轴是召回率。`),
    caption:'两个分母同为 3，能否互换',
    answer:md(String.raw`横坐标用误报框数除以图像数，连空图也要计入分母。纵坐标用成功命中的不同目标数除以真实目标总数。假设额外加入一张没有任何预测的空图，横坐标变成原来的 $3/4$，纵坐标保持不变。
阈值为 70% 时有两个正确框和两个误报，工作点为 $(2/3,2/3)$。去掉重复的 a 后，正确数未变，误报数少一个，工作点向左移到 $(1/3,2/3)$。`)
 },
 '12':{
    key:'lab-occlusion',lab:'lab-occlusion-result',title:'热图显示正值，遮掉这格分数一定下降吗',
    question:md(String.raw`沿用 [两格特征图](#Sp12-2) $A^1=(2,4)$ 与 $A^2=(3,1)$，分数设为 $s=A^1_1+kA^1_2+2A^2_1+2A^2_2$。调节系数 $k$，分别计算 Grad-CAM 和遮掉同一位置后减少的分数。后者取原分数减遮挡后分数。`),
    caption:'在哪个区间里，两种读法方向相反',
    answer:md(String.raw`第一通道对两格的梯度分别为 1、$k$，平均成 $(1+k)/2$。第二通道两格都是 2。右格热度由 $4(1+k)/2+2$ 取正部，故 $k>-2$ 时为正。若把右格直接置零，原分数减新分数为 $4k+2$，在 $k<-0.5$ 时为负。于是 $-2<k<-0.5$ 时右格在热图上有亮度，遮掉它却会提高分数。原因在于梯度先在整个通道求了平均。`)
 },
 '13':{
    key:'lab-transform',lab:'lab-transform-result',title:'点与位移怎样换坐标',
    question:md(String.raw`相机原点在基座系的 $(3,4)$。紫色两轴是相机坐标轴。调节相机逆时针转角与相机坐标 $(x,y)$，跟着两段绿色位移找到目标。比较同一个数对解释成空间点和解释成位移时的结果。`),
    caption:'为什么只有点要加上相机原点',
    answer:md(String.raw`角度为 $\theta$ 时，相机第一根单位轴在基座系里是 $(\cos\theta,\sin\theta)$，第二根是 $(-\sin\theta,\cos\theta)$。分别取 $x$ 倍与 $y$ 倍再相加，得到在基座系下的位移。目标点从相机原点出发，所以还要加 $(3,4)$。两个点相减时，这个公共平移量正好抵消。
若转角为 $90^\circ$，坐标 $(2,1)$ 表示向上 2、向左 1。位移是 $(-1,2)$，目标点是 $(2,6)$。[试试反向转动的情形](#Sp13-2)。`)
 }
};
export function aiLabs(c){
  for(const ch of c.chapters){
    const ex=ch.experiment||extras[ch.lec];
    if(!ex||!inputs[ch.lec])throw Error('Missing experiment for L'+ch.lec);
    ch.lab=`<details class="lab4 aiLab" id="${ex.key}"><summary>动手试算 · ${ex.title}</summary>
      <div class="prose">${ex.question}</div>
      <div class="labInput" data-example="${ch.lec}">${inputs[ch.lec]}<button type="button" class="resetCalc">还原</button></div>
      <div class="prose simResult" id="${ex.lab}-output" aria-live="polite"></div>
      <details class="caseAnswer"><summary>${ex.caption}</summary><div class="prose">${ex.answer}</div></details>
    </details>`;
  }
  c.script='(()=>{const models=('+aiModels.toString()+')();\n'+read('ai-plots.js')+'\n'+read('ai-lab.js')+'\n})();';
}
