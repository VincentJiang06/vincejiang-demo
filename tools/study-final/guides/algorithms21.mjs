import assert from 'node:assert/strict';
import {questions} from './content.mjs';
import {input21,figure21} from './algorithms21-figures.mjs';

// The 2021 scan gives each part a total, never an individual score. Use the
// ordinal for sorting and stable URLs, and the printed part and number in UI.
const plan=[
 ['mixed','Sp10-6','判断五个互相独立的命题。','BFS 的队列只覆盖一项。还要处理奇数个输入和目标值的位数。'],
 ['mixed','Sp06-1 Sp10-3','判断六项任务的复杂度。','先说明整数的编码方式与路径是否可重复顶点，再区分输出、判定和构造。'],
 ['dfs','Sp09-4','区分单点与分量的完成时间。','跨分量的路径可能经过灰色祖先。逐点核对扫描件中的圈选。'],
 ['np','','写清 NP 的定义。','区分验证一个见证和寻找一个见证。'],
 ['greedy','Sp03-1 Sp03-2','在五种选择规则中找出始终正确的策略。','最晚开始可以倒着选。用具体区间检验冲突最少的策略。'],
 ['np','','用一个求解器判断能解决哪些问题。','归约从待解问题出发。某个 NP 问题易解不足以解决全部问题。'],
 ['np','Sp12-1','计算点数、边数和顶点覆盖的预算。','区分归约给出的预算与这个预算是否可达。'],
 ['np','','给出两个普通子图的特殊模式。','非诱导子图允许删除额外边，不能靠空边模式要求点对不相邻。'],
 ['divide','Sp02-3','给出分治递推的紧界。','先算每层合计成本，别忘了内部层数与叶子。'],
 ['greedy','Sp05-1','给出整个文件的编码位数。','构树后还要按频数乘码长，也可以累加每个内部节点的权重。'],
 ['greedy','Sp04-2','只提交最小生成树的总权重。','专项限制 Prim 的选边顺序，本题允许换成 Kruskal。'],
 ['dp','Sp07-4','求严格下降的最长长度。','前驱必须同时满足下标与数值条件。最后一项的结尾长度可能更小。'],
 ['np','','用补点法改变团的判定门槛。','总点数与可选团大小一起增加，要证明两个方向。'],
 ['walk','Sp12-4','最短闭走法需要重复几条边。','树的边可以全部走两次。一般图要看原来哪些点是奇度。']
];
export function paper21(){
  const paper=questions('algorithms21.md');
  assert.equal(paper.length,14);
  for(const [i,q] of paper.entries()){
    const [topic,keys,task,pitfall]=plan[i];
    assert.equal(q.id,'F21-'+(i+1));
    const refs=keys?keys.split(' '):[];
    const part=i<8?'I':'II',item=i<8?i+1:i-7;
    const printed=part+'–'+item;
    const label='2021 '+printed;
    Object.assign(q,{topic,refs,task,pitfall,part,printed,label,
      input:input21(i+1),figure:figure21(i+1),rank:q.difficulty,
      problem:'Part '+part+' · Question '+item+' · Restated',
      search:'2021 Part '+part+' Q'+item+' 2021 '+printed+' 2021'+part+'Q'+item,
      distance:refs.length?1:2});
  }
  return paper;
}
export const rule21='全卷 36 分，120 分钟。第一部分 8 道多选共 18 分，总圈选数超过 18 后每多圈一项扣 1 分。第二部分 6 题共 18 分，原卷只评答案框。各小题未单独标分。';
export const intro21='2021 T1 · 第一部分多选，第二部分填空，各 18 分。保留分部题号。英文题面按原意重述，两幅图重绘。';
