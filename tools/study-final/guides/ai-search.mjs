import {text,arrow,line,box,node} from './draw.mjs';
import {compare,panel,pipeline,dot} from './ai-diagrams.mjs';
import {weightedGraph} from './ai-scenes.mjs';

function vacuum(){
  let s='';
  for(const [i,room] of ['A','B'].entries()){
    const y=64+i*122;
    s+=text(79,y,`位于 ${room}`,'input',18,620);
    for(const [j,[a,b]] of [[1,1],[1,0],[0,1],[0,0]].entries()){
      const x=224+151*j;
      s+=box(x,y,141,87,[`A ${a?'脏':'净'}　B ${b?'脏':'净'}`,`(${room}, ${a}, ${b})`],j===3?i?'link':'focus':'quiet',17);
    }
  }
  return panel('房间 A 和 B 的脏污情况分别用一个二进制变量，1 代表脏',s,246,
    '只要两间都干净，最后一列两种位置都合格。要求停回 A 时只剩右上角');
}

function sendAlong(p,q,tone='quiet',r=20){
  const [x,y]=p,[u,v]=q,d=Math.hypot(u-x,v-y);
  return arrow(x+(u-x)*(r+3)/d,y+(v-y)*(r+3)/d,u-(u-x)*(r+5)/d,v-(v-y)*(r+5)/d,tone,1.85);
}
function repeated(){
  const start=[66,150],a=[186,87],b=[186,219],c=[326,150],s=[478,150],i=[591,87],j=[591,219],u=[721,87],v=[721,219];
  let chart=text(191,24,'状态图　4 个状态','input',19,650)+text(601,24,'搜索树　5 次出现','link',19,650);
  for(const pair of [[start,a],[start,b],[a,c],[b,c],[s,i],[s,j],[i,u],[j,v]])chart+=sendAlong(...pair);
  for(const [k,pts] of [['S',[start,s]],['A',[a,i]],['B',[b,j]],['C',[c,u,v]]])
    for(const point of pts)chart+=node(...point,k,k==='C'?'focus':'input',false,22,18);
  chart+=line(400,18,400,250,'quiet',1.2,true);
  return panel('两条路径汇合到同一位置，右侧搜索树仍保留两段历史',chart,263,
    '若只有一条路能拿到开门钥匙，就要把钥匙位也记在状态 C 中');
}

function diamonds(){
  const layer1=[[[66,95]],[[224,47],[224,143]],[[397,95]],[[560,47],[560,143]],[[726,95]]];
  const layer2=[[[66,340]],[[224,278],[224,402]],[[397,278],[397,402]],
    [[560,247],[560,307],[560,372],[560,432]],[[726,247],[726,307],[726,372],[726,432]]];
  let s=line(28,194,772,194,'quiet',1.3,true)+text(66,33,'状态图','input',17)+text(66,241,'搜索树','link',17);
  for(const [row,graph] of [layer1,layer2].entries()){
    for(let i=1;i<graph.length;i++){
      const before=graph[i-1],after=graph[i];
      if(row)for(const [j,p] of after.entries())s+=sendAlong(before[i%2?Math.floor(j/2):j],p,'link');
      else for(const p of before)for(const q of after)s+=sendAlong(p,q,'input');
    }
    for(const [col,points] of graph.entries())for(const [k,p] of points.entries())
      s+=node(...p,col%2?['a','b'][k%2]+(col===1?'₁':'₂'):['s₀','s₁','s₂'][col/2],col%2?'input':'focus',false,20,17);
  }
  return panel('两段菱形路径，状态图中第一次汇合和第二次汇合各只画一个状态',s,471,
    '当 k = 2，有 7 个状态、4 条完整路径，搜索树节点共 1 + 2 + 2 + 4 + 4 = 13');
}

function breadth(){
  const p={S:[65,122],A:[180,63],B:[180,209],C:[324,34],D:[324,117],G:[324,210]};
  let s='';
  for(const [a,b] of [['S','A'],['S','B'],['A','C'],['A','D'],['B','G']])s+=sendAlong(p[a],p[b],b==='B'||b==='G'?'focus':'quiet',23);
  for(const [k,v] of Object.entries(p))s+=node(...v,k,'SBG'.includes(k)?'focus':'input',k==='G',22,18);
  const rows=[['初始','S'],['展开 S','A','B'],['展开 A','B','C','D'],['展开 B','C','D','G']];
  for(const [i,row] of rows.entries()){
    const y=42+58*i;
    s+=text(455,y,row[0],'quiet',17);
    for(const [j,k] of row.slice(1).entries())s+=box(554+80*j,y,69,45,k,k==='G'?'focus':!j?'link':'quiet',18);
  }
  return panel('BFS 每次取出队头，把新发现的后继依次放到队尾',s,254,
    '生成时就判目标，B 生成 G 即返回。若规定出队再判，排在 G 前的 C、D 还要处理');
}

function cutoff(){
  let s='';
  for(const i of [0,1,2]){
    const y=56+i*90;
    s+=text(88,y,`上限 ${i===0?1:2}`,'quiet',18,630);
    s+=node(204,y,'S','input',false,22,18)+arrow(232,y,305,y)+node(333,y,'A',i===0?'trial':'input',false,22,18);
    if(i!==2)s+=arrow(359,y,433,y,i?'focus':'quiet',1.75,!i)+node(464,y,'G',i?'focus':'quiet',true,22,18);
    else s+=text(461,y,'无后继','quiet',17);
    if(!i)s+=line(395,20,395,92,'trial',3);
    s+=box(647,y,248,72,[['cutoff 截断','在 A 用尽深度预算'],['success 成功','G 在上限处仍算命中'],['failure 失败','改成 A 没有后继']][i],['trial','focus','link'][i],17);
  }
  return panel('两种深度限制和一张删掉末边的图，分别出现三种返回',s,290,
    '先判断当前节点是否达到目标，再判断深度。只有所有可走分支都查完才是真的失败');
}

function ids(b){
  const layers=Array.from({length:4},(_,i)=>b**i);
  const rows=[['深度','上限 0','上限 1','上限 2','上限 3','各层访问数']];
  const sums=[];
  for(const [i,size] of layers.entries()){
    const r=[i];
    for(let j=0;j<4;j++){
      r.push(j>=i?size:'–');
      if(i===0)sums.push(layers.slice(0,j+1).reduce((a,c)=>a+c,0));
    }
    rows.push([...r,(4-i)*size]);
  }
  const total=sums.reduce((a,c)=>a+c,0);
  rows.push(['各轮合计',...sums,total]);
  return compare('把每轮在每层访问的节点数交叉求和',[129,116,116,116,116,148],rows,
    `单次遍历 ${sums[3]} 个节点。四轮共 ${sums.join(' + ')} = ${total} 次，最深一层只访问一次`,
    {h:43,fs:17,color:(i,j)=>i===5&&j===5?'focus':i===5||j===5?'link':i===j?'input':'quiet'});
}

function pancakes(){
  let s='';
  for(const [i,set] of [[4,3,2,1,5],[1,2,3,4,5]].entries()){
    const x=195+i*411;
    s+=text(x,20,i?'一次翻转后':'初始顺序','quiet',19,650);
    for(const [k,v] of set.entries()){
      s+=box(x,65+k*47,56+v*48,38,v,k===4?'quiet':i?'focus':'input',18);
    }
    if(!i)s+=line(51,230,336,230,'trial',3,true);
  }
  s+=arrow(338,128,463,128,'focus',2.6)+text(400,95,'翻前 4 张','focus',17)+text(400,253,'固定底座','quiet',17);
  return panel('翻动上面四张饼只改变最下方一对的相邻差值',s,283,
    '左侧唯一断点是 1 与 5。一次翻转即可完成，最大错位编号 4 高估了实际步数');
}
function diagonal(){
  const p=(x,y)=>[67+x*74,267-74*y];
  let s='';
  for(let x=0;x<=5;x++)s+=line(...p(x,0),...p(x,3),'quiet',.9,true)+text(p(x,0)[0],295,x,'quiet',16);
  for(let y=0;y<=3;y++)s+=line(...p(0,y),...p(5,y),'quiet',.9,true)+text(42,p(0,y)[1],y,'quiet',16);
  for(const [a,b] of [[[0,0],[5,0]],[[5,0],[5,3]]])s+=arrow(...p(...a),...p(...b),'trial',2.8,true);
  for(let i=0;i<5;i++){
    const origin=p(i,Math.min(i,3));
    s+=arrow(...origin,...p(i+1,Math.min(i+1,3)),'focus',3.4)+dot(...origin);
  }
  s+=dot(...p(5,3))+text(64,236,'S','input',18)+text(437,22,'G','focus',18)+
    box(636,80,286,88,['斜走 3 次，再平走 2 次','3 × 1.5 + 2 = 6.5'],'focus',18)+
    box(636,210,286,88,['只按横纵走','5 + 3 = 8'],'trial',18);
  return panel('无障碍网格中，三条对角边同时消去三个横向单位和三个纵向单位',s,321,
    '若允许斜走，一条费用 1.5 的边可以消去 2 单位曼哈顿距离。估值 8 并非下界');
}

export function search({note,add}){
  note(9,1,'给吸尘器的三个状态分量列出所有组合',vacuum());
  note(9,2,'状态 C 只需画一次，树上却有两段到达历史',repeated());
  note(9,3,'队首在左，目标 G 何时可以返回',breadth());
  note(9,4,'先发现的目标费用为 10，最终取出时是 6',weightedGraph({S:[85,210],A:[252,53],B:[543,53],G:[710,210]},
    [['S','G',10],['S','A',2],['A','B',2],['B','G',2]],'SABG',undefined,'先取 A(2)，再取 B(4)。经 B 更新 G 到 6，胜过已经在队里的 G(10)'));
  note(9,5,'同一条路的不同深度，以及提前走到死路',cutoff());
  note(9,6,'按层或按轮给满二叉树计数',ids(2));
  note(10,1,'贪心沿上方走，付出的总费用为何更高',weightedGraph({S:[103,144],A:[382,60],B:[382,223],G:[674,144]},
    [['S','A',100],['A','G',1],['S','B',2],['B','G',3]],'SBG',{S:5,A:1,B:3,G:0},
    '走 A 的余程 1 最低，整条路却要 101。经 B 只需 2 + 3 = 5'));
  note(10,2,'同一个 A 改写父节点，G 的费用也要跟着更新',pipeline('更新路径前缀后，应把更小的费用传播到目标',[
    ['初次',['S','g = 0，f = 5'],['A 从 S 来','g = 3，f = 3'],['G 从 A 来','g = 6，f = 6']],
    ['改进',['B 从 S 来','g = 1，f = 5'],['A 从 B 来','g = 2，f = 2'],['G 从 A 来','g = 5，f = 5']]
  ],'初次发现的费用 6 经过重开 A 才降为 5。逆读父节点为 G、A、B、S',{nameWidth:83,h:81}));
  note(10,3,'逐条比较估计下降量与实际边费',compare('在有向边上检查 h(u) 是否大于 c(u,v) + h(v)',
    [122,126,194,141,139],[['有向边','h(u)','c(u,v) + h(v)','右减左','一致性'],['S → A',5,'3 + 0','−2','违反'],['S → B',5,'1 + 4',0,'符合'],['B → A',4,'1 + 0','−3','违反'],['A → G',0,'3 + 0',3,'符合']],
    '负值标出 f 可以下降的边。逐点的启发值仍不超过真实余程',
    {color:(i,j)=>j>=3?(i%2?'trial':'focus'):!j?'input':'quiet'}));
  note(10,5,'为四张煎饼找一个每步最多减少 1 的量',pancakes());
  note(10,6,'同一出口取较强下界，不同出口再取较小值',pipeline('目标内最大下界和多个可选目标间的最小值',[
    ['出口 A',['下界 4 与 6','真实费用 7'],'最大下界 6','6 ≤ 7'],
    ['出口 B',['下界 3 与 2','真实费用 3'],'最大下界 3','3 ≤ 3']
  ],'任意一个出口都合格，综合下界取 min(6, 3) = 3。选 6 会超过最近出口的真实费用',{nameWidth:104,h:72}));
  add('Sp09-2','两段菱形图有多少状态和路径',diamonds());
  add('Sp09-6','上限逐次增加，哪些树层需要重访',ids(3));
  add('Sp10-1','每种排序只读一列，选其中最小者',compare('代价、余程、总估价三列分别排序',
    [132,172,191,206],[['节点','UCS · g','贪心 · h','A* · g + h'],['A',1,9,10],['B',7,1,8],['C',3,3,6]],
    '把 h 全部改成 0，最后一列会与 g 相同。贪心一列则只剩平局',{color:(i,j)=>i===j?'focus':j?'quiet':'link'}));
  add('Sp10-5','比较斜线捷径和只走横纵的路径',diagonal());
  add('Sp10-6','把出口排成行，估计方法排成列',compare('沿不同方向先取极值，两个下界的强度不同',
    [135,122,122,122,183],[['出口','方法一','方法二','方法三','同一目标取大'],['A',7,1,4,7],['B',2,6,3,6],['按列取小',2,1,3,'']],
    '最右列取小为 6，最下行取大为 3。两个都安全，6 给出更强的下界',
    {color:(i,j)=>j===4&&i!==3?'focus':i===3&&j!==4?'link':'quiet'}));
}
