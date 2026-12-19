import assert from 'node:assert/strict';
import {side,label,tip} from './algorithms-figures.mjs';
import {arrow,box,circle,curve,grid,line,node,rectangle,row,text} from './draw.mjs';

// Added letter names keep each edge unambiguous when the graph is reduced
// for a phone. Input and worked figures below always use the same edges.
const mst={
  vertices:{A:[38,159],B:[167,42],C:[247,176],D:[349,36],E:[534,55],F:[450,177],
    G:[617,169],H:[102,290],I:[231,389],J:[328,337],K:[365,241],L:[448,388],M:[557,328]},
  edges:'AB8 AC4 AH4 AJ6 BC8 BD8 CD7 CF7 CH4 CI7 CK6 DE3 DF4 DG9 EF6 EG7 FG8 FK8 FL9 FM8 GM3 HI3 IJ5 IL3 JK5 JL6 LM6'.split(' '),
  labels:[[86,86],[137,147],[53,238],[116,226],[185,113],[255,22],[279,88],[342,156],[184,207],[218,329],
    [307,231],[443,28],[420,111],[541,148],[488,89],[592,99],[547,194],[412,222],[427,276],[530,251],[606,256],
    [139,359],[266,344],[332,410],[365,300],[402,344],[518,379]],
  selected:'DE GM HI IL AC AH DF IJ JK LM CD AB'.split(' ')
};
const postman={
  vertices:{v:[42,153],A:[174,45],B:[360,39],C:[548,86],D:[33,278],E:[151,197],F:[223,128],
    G:[361,136],H:[254,234],I:[376,207],J:[635,199],K:[186,300],L:[469,281],M:[565,338],N:[113,375],O:[240,393],P:[428,379]},
  edges:'vA vE vD AB AE AF AG AI BC BG CG CI CJ CL CM DH DK DN EG EK FG FH FK GL HI HP IJ IL IN IO IP JM KL KN KO LM LP MP NO OP'.split(' '),
  selected:['vA','AB','JM','MP']
};

function drawing(graph,answer){
  const {vertices:v,edges,labels,selected}=graph;
  const dots=Object.entries(v).map(([k,pos])=>{
    const odd=answer&&!labels&&'vBJP'.includes(k);
    return node(...pos,k,odd?'trial':k==='v'?'focus':'input',odd,labels?17:16,18);
  });
  const lines=edges.map(([a,b])=>line(...v[a],...v[b],'quiet',answer?1.5:2.2));
  if(answer){
    for(const e of selected)lines.push(line(...v[e[0]],...v[e[1]],'focus',5.8));
  }
  const numbers=labels?edges.map((e,i)=>{
    const [x,y]=labels[i],hot=answer&&selected.includes(e.slice(0,2));
    return text(x,y,e[2],hot?'focus':'input',20,hot?760:600)
      .replace('<text ','<text style="paint-order:stroke;stroke:var(--paper);stroke-width:6px" ');
  }):[];
  return lines.join('')+numbers.join('')+dots.join('');
}
function graphFigure(n,answer){
  const weighted=n===11,graph=weighted?mst:postman;
  const zh=weighted?(answer?'高亮的十二条边给出一棵权重为 55 的最小生成树':'图 1 · 带权无向图，13 个顶点，27 条边'):
    (answer?'双圈是原来的奇点，粗线是各走两次的四条边':'图 2 · 无向图，17 个顶点，40 条边，起点为 v');
  const en=weighted?(answer?'The twelve highlighted edges form an MST of weight 55.':'Figure 1 · Undirected graph with 13 vertices and 27 weighted edges'):
    (answer?'Double rings mark odd vertices. Traverse each bold edge twice.':'Figure 2 · Undirected graph with 17 vertices and 40 edges, starting at v');
  const id='F21-'+n+(answer?'-1':'-in');
  const alt=answer?'':`<details class="inputEdges"><summary>${weighted?'Edge list with weights':'Edge list'} · 查看边表</summary>
    <p>${graph.edges.map(([a,b,w])=>a+b+(w?' ('+w+')':'')).join(', ')}</p></details>`;
  return `<figure class="vector ${answer?'pastFig':'inputFig'} examGraph" data-ink="${answer?'zh':'en'}" data-vkey="${id}">
    <figcaption>${answer?`<div class="stepCaption"><b>01 <em>/ 01</em></b><div><span class="zhOnly">${zh}</span><span lang="en" class="enOnly">${en}</span></div></div>`:`<span class="sourceFigure" lang="en">${en}</span>`}
    <div class="figTools">${answer?'<button type="button" class="peek" aria-haspopup="dialog">题面</button>':''}<button type="button" class="see17" aria-label="放大图解">放大</button></div></figcaption>
    <div class="svgwrap" style="--readwidth:426px;--readshort:320px;--minlabel:554px;--maxsmall:680px">
    <svg role="img" viewBox="0 0 668 430" data-en-title="${en}" data-zh-title="${zh}" aria-label="${answer?zh:en}">${drawing(graph,answer)}</svg></div></figure>${alt}`;
}
export const input21=n=>(n===11||n===14)?graphFigure(n,false):'';

// Bilingual two-panel summaries use the same landscape and stacked layouts
// as the other Final solutions. Each panel has a 356 × 237 drawing area.
const math=(s,y=105,sz=20,tone='input')=>text(178,y,s,tone,sz);
const step=(s,y,t='input',size=17)=>box(178,y,295,36,s,t,size);
const steps=(a,b,c)=>step(a,67)+step(b,117,'link')+step(c,167,'focus');
const ring=(fill=false)=>{
  const p=[[117,67],[239,67],[239,167],[117,167]];
  return p.map((a,i)=>line(...a,...p[(i+1)%4],'focus',3)).join('')+
    (fill?line(...p[0],...p[2],'link',2.5)+line(...p[1],...p[3],'link',2.5):'')+
    p.map((a,i)=>node(...a,'abcd'[i],'input',false,16,16)).join('');
};
function intervals(pick){
  let body='';
  for(const [name,l,r,y] of [['A',0,2,68],['B',4,6,68],['C',7,9,68],['D',11,13,68],['X',5.5,7.5,110]]){
    const chosen=pick?name==='X'||'AD'.includes(name):name!=='X';
    body+=box(178+(l+r-13)*11.8,y,(r-l)*23.6,33,name,chosen?'focus':'quiet',17);
  }
  for(const start of [1,8])for(let i=0;i<3;i++){
    body+=rectangle(24+(start+i*.1)*23.6,138+i*15,(4-.2*i)*23.6,10,'trial');
  }
  return body;
}
function threshold(extra){
  let s='';
  for(let i=0;i<12;i++){
    if(!extra&&i>=9)break;
    const x=40+55*(i%6),y=83+65*Math.floor(i/6);
    s+=node(x,y,i<9?i+1:'uvw'[i-9],i<5?'focus':i<9?'quiet':'link',false,18,17);
  }
  return s;
}
function treePanel(){
  return line(178,54,100,100)+line(178,54,265,100)+
   line(100,100,145,156)+line(100,100,49,156)+line(265,100,226,156)+line(265,100,308,156)+
   [[178,54,29],[100,100,12],[265,100,17],[49,156,7],[145,156,5],[226,156,7],[308,156,10]]
    .map(([x,y,v],i)=>node(x,y,v,i<4?'focus':'input',false,16,15)).join('');
}
function triangle21(){
  const p=[[80,158],[177,70],[274,158]];
  return p.map((x,i)=>line(...x,...p[(i+1)%3],'input',2.5)).join('')+
    p.map((x,i)=>node(...x,['a','b','c'][i],i?'focus':'quiet',i>0,19,17)).join('');
}

export function figure21(n){
  if(n===11||n===14)return graphFigure(n,true);
  const pair=(...args)=>side(n,...args,'F21');
  if(n===1)return pair('一次比较同时淘汰一个最大候选和一个最小候选。','Each comparison eliminates two candidates.',[
    ['先将六项配成三对','Start with three pairs',
      row([8,3,2,7,6,1],73,['focus','link','link','focus','focus','link'],48,38,178)+
      math('(8, 3)    (2, 7)    (6, 1)',123)+math('3 × 1 = 3',167)+tip('每对比一次','One comparison per pair')],
    ['两组分别再比两次','Two comparisons in each group',
      row([8,7,6],72,['focus','quiet','quiet'],57,37,178)+row([3,2,1],121,['quiet','quiet','link'],57,37,178)+
      math('3 + 2 + 2 = 7',170)+tip('最大 8，最小 1','Max 8, min 1')]
  ]);
  if(n===2)return pair('一个看写出答案的代价，一个看搜索树的深度。','Count output bits or bound the search depth.',[
    ['阈值 k = 10，n 取得很大','Stop early at k = 10',row([1,1,2,3],77,[],53,36,178)+row([5,8,13],127,['quiet','quiet','trial'],53,36,178)+
     math('13 > 10',171)+tip('已能答否，停止','Already too large')],
    ['顶点覆盖预算为 2','Vertex-cover budget 2',
      [89,267].map((x,i)=>line(178,68,x,111)+line(x,111,x-40,164)+line(x,111,x+40,164)+node(x,111,'uv'[i],'link',false,16,15)).join('')+
      node(178,68,'uv','input',false,18,14)+[49,129,227,307].map(x=>circle(x,164,10,'focus')).join('')+tip('至多 2² = 4 片叶子','At most four leaves')]
  ]);
  if(n===3)return pair('先搜 u 再搜 v。要区分单点和分量的完成时间。','Visit u before v. Compare exits of vertices and of SCCs.',[
    ['有路径，却不能从 u 直接搜到 v','The path goes through a gray vertex',
     curve(75,99,111,54,150,99,'input')+curve(150,129,111,174,75,129,'link')+arrow(199,114,274,114,'input')+
     node(54,114,'u','link',false,22)+node(174,114,'w','quiet',false,22)+node(300,114,'v','focus',false,22)+tip('进入 u 时，w 仍在栈里','w is still active when u starts')],
    ['进入与退出各计一次','Entry and exit times',
     grid([['','pre','post'],['w',1,6],['u',2,3],['v',4,5]],37,49,[90,96,96],34,(i,j)=>!i?'input':j===2?(i===1?'focus':'link'):'quiet',16)+tip('3 < 5，但 6 > 5','3 < 5, yet 6 > 5')]
  ]);
  if(n===4)return pair('给出四个候选点以后，只需验证它们之间的边。','Four listed vertices require just six edge checks.',[
    ['团的见证','A clique certificate',ring(true)+tip('选出的点为 a、b、c、d','Chosen vertices a, b, c, d')],
    ['把每条无向边只检查一次','Check each pair once',steps('ab     ac     ad','bc     bd','cd')+tip('3 + 2 + 1 = 6','3 + 2 + 1 = 6')]
  ]);
  if(n===5)return pair('X 和其他段冲突最少，但它同时挡住了 B、C。','X has the fewest conflicts but blocks B and C.',[
    ['原有四段互相相容','Four compatible intervals',intervals(false)+tip('下方为两簇干扰项','Two overlapping clusters below')],
    ['先取 X，两侧各留一项','Take X, then one per side',intervals(true)+tip('最多只剩 A、X、D 三项','A, X, D give only three')]
  ]);
  if(n===6)return pair('箭头从想解决的问题指向能够调用的问题。','Reduce the problem you have to the one you can solve.',[
    ['正确的输入转换','A valid reduction',box(178,63,204,33,'SUBSET SUM','input',16)+arrow(178,83,178,118,'link')+
      label(247,101,'转换 f','map f','link',15)+box(178,144,204,42,'Π','focus',19)+tip('x ∈ A ⇔ f(x) ∈ Π','x ∈ A ⇔ f(x) ∈ Π')],
    ['空语言没有任何肯定实例','An empty target has no yes-instance',
      box(82,114,110,47,'YES','input')+arrow(144,114,210,114,'trial')+box(272,114,105,47,'∅','trial')+
      text(177,79,'?','trial',21)+tip('反向不可能对所有问题都成立','The reverse cannot hold for all')]
  ]);
  if(n===7)return pair('变量边选一个端点，子句三角形选两个顶点。','One per variable edge and two per clause triangle.',[
    ['变量 · 2 点 1 边','Variable · 2 vertices, 1 edge',
      line(77,112,279,112,'input',2.4)+node(77,112,'x','focus',true,24)+node(279,112,'¬x','quiet',false,24)+tip('用选择代表赋值','A selected literal sets the value')],
    ['一个子句还有三条外连边','Three external links per clause',triangle21()+tip('留下 a，外连边须由变量点覆盖','The variable vertex must cover a')]
  ]);
  if(n===8)return pair('把要找的形状本身指定成模式图。','Specify the required shape as the pattern graph.',[
    ['四点团 K₄','A clique on four vertices',ring(true)+tip('要求六条边都存在','All six edges are required')],
    ['四点图中的 Hamilton 环','Hamiltonian cycle for n = 4',ring()+tip('宿主图允许有额外对角线','Host diagonals are allowed')]
  ]);
  if(n===9)return pair('问题规模每次除以 3，同一层平方和保持不变。','Each level has the same sum of squared input sizes.',[
    ['用 n = 27 代入','Substitute n = 27',steps('1 × 27² = 729','9 × 9² = 729','81 × 3² = 729')+tip('再往下一层是叶子','Leaves come next')],
    ['每层代价乘内部层数','Work per level times level count',
      steps('9ⁱ × (n / 3ⁱ)² = n²','h = log₃ n','Θ(n² log n)')+tip('上下界的阶相同','Matching upper and lower bounds')]
  ]);
  if(n===10)return pair('每个内部节点的权重都会贡献给总码长。','Every internal weight contributes to the file length.',[
    ['上层合并树，单位为百次','Upper tree in hundreds',treePanel()+tip('左下的 7 由 3 和 4 合并','The lower left 7 joins 3 and 4')],
    ['按合并顺序加总','Sum the merge weights',steps('4 + 7 + 12 + 17 + 29','= 69','69 × 100 = 6900')+tip('总位数，不再除字符数','Total bits, before averaging')]
  ]);
  if(n===12)return pair('左图按下标挑出一条最优解，右图核对末格。','An optimal subsequence and the last three entries.',[
    ['按原顺序选八项','Eight terms in input order',
     row([31,28,27,25],75,Array(4).fill('input'),67,37,178)+row([23,22,17,15],123,Array(4).fill('focus'),67,37,178)+
     math('31 > 28 > … > 17 > 15',170,18)+tip('最后一个下标是 18','Last index 18')],
    ['结尾长度不等于前缀最大值','Ending here vs. prefix maximum',
      grid([['i',17,18,19],['aᵢ',17,15,21],['dᵢ',7,8,7]],22,55,[71,81,81,81],43,(i,j)=>!i||!j?'input':i===2&&j===2?'focus':'quiet',17)+
      tip('全表取最大值 8','Maximum over all entries is 8')]
  ]);
  if(n===13)return pair('新点数同时加在团的大小和图的规模上。','Padding increases both the clique size and the order.',[
    ['旧图 9 点，标出团中 5 点','Five chosen from nine',threshold(false)+tip('n = 9, k = 5','n = 9, k = 5')],
    ['加三个全连接点','Add three universal vertices',threshold(true)+tip('5 + 3 = ⅔ × 12 = 8','5 + 3 = ⅔ × 12 = 8')]
  ]);
  assert.fail('Missing 2021 figure for '+n);
}
