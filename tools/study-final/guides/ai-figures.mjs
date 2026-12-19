import {exercises} from './ai-exercises.mjs';
import {systems} from './ai-systems.mjs';
import {search} from './ai-search.mjs';
import {deep} from './ai-deep.mjs';
import {foundations} from './ai-foundations.mjs';
import {demo,figure} from './render.mjs';
import {frame,board,attach} from './draw.mjs';
import {matrix,descent,convolution,attention,graph,weightedGraph,recallPlot,heatMap,rotation} from './ai-scenes.mjs';
import {scatterPCA,regression,svm,dendro,astarChart,clusters} from './ai-charts.mjs';
import {backward,countNetwork,addition,residualBlock,trainingPlot,fourCurves,gateCompare} from './ai-network.mjs';

const sequence=(draw,steps)=>steps.map(([title,body],i)=>frame(title,draw(i),body));

function propagation(skip){
  return sequence(i=>backward(skip,i+1),skip?[
    ['仿射与激活','第一列是 2 − 1，第二列是 1 + 1。两个和均为正，先把 1、2 送过 ReLU，保留供回传时判断。'],
    ['跳连与输出','第一路再加 2，第二路再加 −1，得到 3 和 1。输出权重都是 1，所以输出为 4，比目标高 2。'],
    ['反向走到 w₁₂','从输出反向经过 h₆、h₄、h₂。直连 i₂ 这条边不含 w₁₂，不能再多乘一个 −1。最后要乘的是这条权重本身接收的 i₁。']
  ]:[
    ['仿射与激活','分别按终点加权。第一个和是 2，第二个和是 −0.5。把负项截到 0。'],
    ['两个线性输出','第一路输出 0，第二路输出 −1.5。与目标相减得 −1、−2。输出层是线性的，允许出现负值。'],
    ['反向走到 w₂₁','先将两路误差乘对应边权再相加。经过第一条 ReLU 后，再乘原输入 −1。这个负号使新权重比旧值更大。']
  ]);
}
function treeFrames(term){
  return sequence(i=>dendro(term,i+1),term==='23'?[
    ['高度 2','最短边是 1 到 2。新簇到 3、4、5 的距离分别为 5、9、8。'],
    ['高度 3','接着合并 4 与 5。3 到新簇的距离为 4，12 到新簇的距离为 8。'],
    ['高度 4','把 3 接到 45 上。现在只剩 12 与 345，跨簇最短边为 2 到 3。'],
    ['高度 5','两大簇在 5 合并。沿任意不穿过横线的高度水平切开，数相交的竖线就是当时的簇数。']
  ]:[
    ['先合 AB','A 到 B 的距离为 3。合并后，到 C、D、E 分别取两个原距离中较小者，得到 7、4、8。'],
    ['D 接入 AB','D 到 AB 的最短边为 B 到 D，高度 4。同时也有另一对点的距离为 4。'],
    ['C、E 同高','C 与 E 没参与上一处合并，它们的距离仍为 4。树的两条横线等高，不要把横线的高度画成轮次。'],
    ['最后一段','ABD 与 CE 之间的最短边为 D 到 C，费用 5。这一条横线才把两大分支连起来。']
  ]);
}
function svmFrames(){
  return sequence(svm,[
    ['写坐标','横坐标沿用传感器读数，纵坐标先减一再平方。先把正负标签写到每一个点旁。'],
    ['量最宽的带','第一和第二点的连线垂直于分界线。两条平行支撑线的距离恰好等于这对点的距离，达到了所有分隔带的宽度上限。'],
    ['再加一个负点','新点在下方支撑线之外，带有标签的分数为 1.25。旧带仍符合约束，原来给出上限的两点也还在。']
  ]);
}
function searchFrames(){
  return sequence(i=>astarChart(i+1),[
    ['初始前沿','走到 A、C、E 分别花 6、5、10。加上各自的余程估计，实际最贵的 E 反倒最先弹出。'],
    ['比较到 F 的两路','假设 A 与 C 同分先取 A。处理 C 后，F 的已花费用由 16 降为 12，D 也降到 11。'],
    ['首次到 H','F 的键为 16，先于 D 的 17。此时 H 得到一条费用为 18 的前缀，还没有理由把它永久定下来。'],
    ['改写父节点','D 给出另一条到 H 的路线，只花 15。更新父节点与费用，再到 G 总共花 18。按最终父指针回溯，不要按弹出顺序抄。']
  ]);
}
function headlines(){
  return {
    '01':['同一批预测，换一个分母有多大差别','Sp01-4',
      sequence(i=>matrix(18,2,12,68,i),[
        ['所有样本','先看对角线。18 个真阳性和 68 个真阴性使正确数为 86，总计 100 个。'],
        ['实际为正','只保留真实正类这一行。20 个正例中找回 18 个，所以召回率为 90%。误报的 12 个根本不在这一行。'],
        ['预测为正','只读报正的一列。30 个被报告为正的样本中有 18 个是真的，查准率降到 60%。模型和数据都没有换。']
      ])],
    '02':['把最小二乘的三个残差画出来','Sp02-2',sequence(regression,[
      ['读样本','横轴是输入，纵轴是观测。三个点的输入均值是 1，输出均值是 3。'],
      ['穿过均值点','去均值后，交叉乘积和为 5，输入偏差平方和为 2，故斜率为 2.5。将均值点代回求得截距为 0.5。'],
      ['检查残差','每段竖线是同一个 x 上的观测减预测。中间的点落在线下，残差为 −1。残差合计为零，平方和等于 1.5。']
    ])],
    '03':['同一处梯度，换两种步长','Sp03-4',sequence(descent,[
      ['起点','函数为 $L(w)=(w-2)^2/2$。在 5 处导数为 3，因此下降方向向左。'],
      ['小步','学习率 0.5 时，新参数是 $5-0.5(3)=3.5$，离最小点的距离减半，损失变为四分之一。'],
      ['从原处走大步','从同一个 5 出发，步长 2.25 让参数变成 −1.75。跨到另一侧后距最低点反而更远。']
    ])],
    '04':['先证最大间隔，再加一条约束','F25-III1',svmFrames()],
    '05':['从矩阵的最小项走到树顶','F25-II5',treeFrames('25')],
    '06':['两条输出怎样共同决定一条边','F24-III3',propagation(false)],
    '07':['同一组权重从左滑到右','Sp07-1',sequence(convolution,[
      ['起点 0','核为 (2,−1)，偏置为 1。第一个窗口读 (3,1)，输出 6。下一步只换这两格输入。'],
      ['起点 1','同一参数对 (1,2) 运算，得到 1。第一个窗口的第二个输入在这里变成第一个输入。'],
      ['起点 2','最后一个窗口读 (2,4)。长度 4 减跨度 2 加 1，共三个位置。全部窗口共享两个权重和一个偏置。']
    ])],
    '08':['一行因果注意力怎样避免看到答案','Sp08-3',sequence(attention,[
      ['找目标','在 A 处预测紧接着的 B。虽然 B 处匹配分很高，这个位置在生成下一个词时还不存在。'],
      ['先遮再归一','B 和 PAD 都不能被读取。将这两项分数换成负无穷，再取指数，只剩 1、2。'],
      ['加权取值','分母为 3，权重乘值后得到 1 与 4，和为 5。分数只用来确定比例，最终返回的是值的组合。']
    ])],
    '09':['同一个 G，生成时和出队时分别花多少','Sp09-4',[
      frame('先见到目标',graph('ucs','SG','初次见到 G 的代价为 15，先留在前沿'),'以 g 从小到大排序，S 展开后最先应取 B。若生成 G 就停，将错过两次降低费用的机会。'),
      frame('经 A 改一次',graph('ucs','SBAG','先把到 A 的费用从 7 改到 3，再把 G 降到 9'),'从 B 到 A 只再花 1。取出 A(3) 时，新目标费用为 9，但前沿里还有 C(4)。'),
      frame('经 C 再改',graph('ucs','SBCG','最终 S → B → C → G，费用 8'),'C 提供一条费用 8 的解。旧 A(7) 如果仍在堆中，弹出发现它比最佳记录 3 贵，直接丢掉。下一个有效节点就是 G。')
    ]],
    '10':['A* 的队列次序和最终路线','F23-I6',searchFrames()],
    '11':['从三个候选阈值重建 FROC','Sp11-2',sequence(recallPlot,[
      ['保留两框','三张图中共有三个真目标 a、b、c。按分数从高到低，前两框命中 a 和 c，暂时没有误报。'],
      ['重复和背景','第 3 个框重复命中 a，按一对一规则算误报。第 4 个框落在空图。召回没有变，平均误报从 0 变成每图 2/3。'],
      ['最后两框','第 5 个框命中 b，第 6 个又是背景。前景目标已全部找到，三张图合计三次误报。']
    ])],
    '12':['Grad-CAM 的空间平均会藏起什么','Sp12-2',sequence(heatMap,[
      ['两格合计','分数为第一张图左减右，加上第二张图两格和的两倍。原分数等于 6。'],
      ['先求系数','对第一图的梯度为 (1,−1)，第二图为 (2,2)。分别平均，得到 0 和 2。'],
      ['再做加权','每个通道只用一个系数。第一张图被乘以 0，第二张图乘 2，两格都是正数，ReLU 不再改变数值。'],
      ['对照遮挡','把右侧两格同时置零，直接代回原式，分数从 6 变到 8。通道均值无法保留第一图两个位置的相反作用。']
    ])],
    '13':['坐标变换要先找哪两根轴','Sp13-2',sequence(rotation,[
      ['看两个原点','基座 B 是原点，相机 C 放在基座的 (3,4)。相机正 x 轴指向基座上方，正 y 轴指向左方。'],
      ['沿相机轴走','相机里的 (2,1) 要先沿它的 x 轴走 2，再沿它的 y 轴走 1。用基座的轴描述，就是 (−1,2) 这段位移。'],
      ['检查错误加法','从相机的原点加上这段已旋转的位移，目标在 (2,6)。若以为二者方向一致，就会算到右边的 (5,5)。']
    ])]
  };
}

export function aiArt(c){
  attach(c.chapters,headlines());
  const q=Object.fromEntries(c.qs.map(o=>[o.id,o]));
  const add=(keys,name,art,isProblem=false)=>{
    for(const key of keys.split(' ')){
      q[key][isProblem?'given':'graph']=figure(name,art,'',isProblem?'givenArt':'answerArt');
    }
  };
  const replay=(keys,title,frames)=>{
    for(const key of keys.split(' ')){
      q[key].replay=demo({title,frames},'steps-'+key);
    }
  };
  const note=(lec,index,title,art)=>{ c.chapters[lec-1].notes[index-1].figure=figure(title,art); };
  add('F25-II4','Computation graph',addition(),true);
  replay('F25-II4','缓存前向值，再按相反方向走',sequence(i=>addition(i+1),[
    ['保存数值','先算 q，乘法要同时保存 q 和 z。'],
    ['经过乘法','给 q 的斜率是 z，给 z 的斜率是 q，注意后者为负。'],
    ['经过加法','q 对 x 的导数为 1，乘上来自后面的 2 即得最终导数。']
  ]));
  add('F25-III2','Network · source index first',backward(true),true);
  add('F23-III3 F24-III3','Network · two linear outputs',backward(false),true);
  replay('F25-III2','沿 w₁₂ 走回输入',propagation(true));
  replay('F23-III3 F24-III3','沿 w₂₁ 检查两个输出的贡献',propagation(false));
  add('F24-II1 F23-II5','Two branches and an activation',residualBlock(),true);
  add('F24-II1 F23-II5','相加处的导数',residualBlock(true));
  add('F24-II2 F23-II9 Sp06-2','保留或移除 ReLU，负分数会怎样',gateCompare());
  add('F24-II4','Top-1 error · schematic redraw of trends',trainingPlot(),true);
  add('F23-I10','Learning curves · schematic redraw',fourCurves(),true);
  add('F23-I10','检查纵轴与验证集的走势',fourCurves(true));
  add('F23-I6','B to G · edge cost and node estimate',astarChart(),true);
  replay('F23-I6','哪条路径改变了 H 的记录',searchFrames());
  add('F23-II4','Two classes · schematic, no coordinate scale',scatterPCA(),true);
  replay('F23-II4','主轴与正交投影',[
    frame('方向',scatterPCA(1),'将两类点放在一起。画一条经过总均值 μ，沿整体最大展开方向的直线。'),
    frame('投影',scatterPCA(2),'每个点向主轴作垂线。看两组投影的小圆点，阈值应放在两组最接近的投影之间。')
  ]);
  add('F23-II7','Initial centroids and observations',clusters(0),true);
  replay('F23-II7','一次分配与重算中心',[
    frame('点的归属',clusters(1),'两初始中心的中垂线划出两个区域。比较到两个中心的平方距离，可以核对线的哪一侧属于 A。'),
    frame('移动中心',clusters(2),'十字标出均值位置。用新中心重新分配应该计入下一轮。')
  ]);
  for(const [id,term] of [['F25-II5','25'],['F23-III2','23']]){
    replay(id,'树状图与四次合并',treeFrames(term));
  }
  replay('F23-III1 F24-III1 F25-III1','从点到支撑线，最后检验新增约束',svmFrames());
  for(const [id,key] of Object.entries({'F24-III2':'two','F25-III3':'xnor','Sample-3':'sample','Sp06-5':'window'})){
    add(id,'每条连接及偏置',countNetwork(key));
  }
  add('F25-II3','本题只读真实正类这一行',matrix(27,3,5,65,1));
  add('F23-II2','可达性证明中的一个可行表',matrix(55,5,9,31,1));
  add('Sp01-4','三个限制同时满足时的一张表',matrix(35,5,7,73));
  add('F23-I8','参数与位置分开数',board('尺寸和参数',['输入','一轴起点','位置数','每核参数'],
    [['255 + 2','0, 2, …, 254','128','27 + 1'],['128 个核','每个位置共享','128 × 128','3584 合计']],1,[161,211,152,193],'输出为 128 × 128 × 128，含偏置共 3584 个参数'));
  add('F23-I9','检查停止条件的首次成立',board('梯度下降',['更新次数','θ','θ²','是否达标'],
    [[0,10,100,'否'],[1,2,4,'否'],[2,0.4,0.16,'否'],[3,0.08,0.0064,'是']],3,[157,149,202,184],'只看最后一次更新之前和之后，核对首次达到的轮次'));
  for(const [id,key,route] of [
    ['Sp09-3','bfs','SBG'],['Sp09-4','ucs','SBCG'],['Sp09-5','dls','SBXG'],
    ['Sp10-2','decrease','SBCG'],['Sp10-3','compare','SA'],['Sp10-4','reopen','SBAG']
  ]){
    add(id,'Directed state graph',graph(key),true);
    add(id,key==='compare'?'违反一致性的边':'按最终记录还原解',graph(key,route));
  }
  for(const [n,id] of [[7,'Sp07-1'],[8,'Sp08-3'],[11,'Sp11-2'],[12,'Sp12-2']]){
    const {title,frames}=c.chapters[n-1].demo;
    replay(id,title,frames);
  }
  foundations({note,add});
  note(6,2,'分数送进 sigmoid 之前发生了什么',gateCompare());
  deep({note,add});
  note(8,4,'一张 224 × 224 图的两种切法',board('ViT 两种块长',['块长','块数','每块输入','含 CLS 序列','分数表'],
    [[16,'14 × 14',768,197,'197 × 197'],[8,'28 × 28',192,785,'785 × 785']],1,[96,139,147,155,183],'图像块边长减半，每头分数表的格数接近原来的十六倍'));
  search({note,add});
  note(10,4,'一个重开 A 的例子。图中费用用于下方推导',weightedGraph({S:[116,148],A:[386,61],B:[386,222],G:[664,148]},
      [['S','A',3],['S','B',1],['B','A',1],['A','G',3]],'',{S:5,A:0,B:4,G:0}));
  systems({note,add});
  exercises({add});
  for(const q of c.qs)if(!q.graph)throw Error('Missing AI answer diagram '+q.id);
  for(const chapter of c.chapters)for(const n of chapter.notes)if(!n.figure)throw Error('Missing AI diagram '+n.id);
}
