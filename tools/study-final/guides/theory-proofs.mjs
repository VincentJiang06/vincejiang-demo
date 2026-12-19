import {md} from './content.mjs';
import {demo,figure} from './render.mjs';
import {arrow,banner,box,curve,frame,grid,head,line,node,path,row,svg,text} from './draw.mjs';
import {pumpingFrames} from './theory-windows.mjs';

function plate(title,art,explanation){
  return figure(title,art,md(explanation),'proofArt');
}

function nullable(){
  const step=(a,b,c,d,desc)=>{
    let s=box(143,70,230,71,['S → AB','A 可空'],'input')+box(143,183,230,71,['B → bbA','A 可空'],'input');
    s+=arrow(260,70,309,70,'input')+arrow(260,183,309,183,'input');
    s+=box(408,70,190,71,a,'trial',19)+box(408,183,190,71,b,'trial',19);
    s+=arrow(505,70,554,70,'trial')+arrow(505,183,554,183,'trial');
    s+=box(667,70,215,71,c,'focus',19)+box(667,183,215,71,d,'focus',19);
    return svg('两处可空位置',s+banner(desc,269),301);
  };
  return [
    frame('补省略式',step('可保留或省去 A','可保留或省去 A',['S → AB','另加 S → B'],['B → bbA','另加 B → bb'],'两处都要保留原来非空的分支，再各自多加一种可能'),
      'A 既能写出 abb，也能消失。上行把 A 省去会产生一条单位规则，下行把 A 省去则产生最短的两字母结果 bb。'),
    frame('消单位式',step('S → B','B → bbA | bb',['S → bbA','S → bb'],['B → bbA','B → bb'],'用 B 的两种右部替换 S → B，不能只搬其中一种'),
      '原来走 $S\\Rightarrow B$ 之后还能选择 bbA 或 bb。去掉中间的 B 时这两个出口都必须保留。原有的 AB 与 aB 也仍然有效。'),
    frame('换成变量对',step('S → bbA | bb','B → bbA | bb',['S → DA','S → YY'],['B → DA','B → YY'],'用 Y → b 和 D → YY。右部只有 bb 时要直接写 YY'),
      '右部有三个符号时把前两个 b 合成 D，与后面的 A 配成二元式。若右部恰好就是 bb，直接换成 YY。写成单个 D 会重新引进刚消完的单位规则。')
  ];
}

function unproductive(){
  let s=box(92,141,115,50,'S','input',22);
  s+=arrow(149,127,265,61,'focus')+arrow(149,154,265,221,'stop');
  s+=box(353,51,166,63,'aA','focus',23)+box(353,231,166,63,'aBB','stop',23);
  s+=arrow(436,51,507,51,'focus')+box(637,51,249,63,'a, aaa, aaaaa, …','focus',20);
  s+=arrow(436,231,513,231,'stop')+node(542,231,'B','stop')+node(731,231,'C','stop');
  s+=curve(560,209,635,142,712,209,'stop')+text(638,151,'bbC','stop',18);
  s+=curve(712,253,637,312,561,253,'stop')+text(635,304,'B','stop',18);
  s+=curve(521,213,459,131,552,202,'stop')+text(501,146,'bB','stop',18);
  return svg('A 可以结束，B、C 却永远留一个变量',s+banner('B 和 C 虽然可达，却没有任何一条彻底消去变量的出口',355,'stop'),386);
}

function tapeFrames(x){
  const original='1'.repeat(x)+'T';
  const make=(name,body,headAt,desc,why)=>{
    const cells=['□',...(body.padEnd(x+1,'□')),'□'];
    const gap=Math.min(92,665/cells.length);
    const active=headAt+1;
    let s=text(400,29,'输入　'+original+'　　　□ 表示空白','input',19);
    s+=row(cells,104,cells.map((v,j)=>j===active?'trial':v==='T'?'focus':v==='□'?'quiet':'input'),gap,54,400,24);
    const pos=400+gap*(active-(cells.length-1)/2);
    s+=arrow(pos,169,pos,136,'trial',2.5)+text(pos,193,'读头','trial',18,600);
    return frame(name,svg(name,s+banner(desc,247),278),why);
  };
  const remain=r=>'1'.repeat(x-r)+'T';
  return [
    make('找尾标',original,x,'向右越过全部 1，停在唯一的 T 上','先扫到 T 才知道哪枚 1 是当前最后一位。还没有删除字符，读头左侧恰好有 '+x+' 枚 1。'),
    make('减一',remain(1),x-1,'左边有 1，把它改成 T，擦掉原 T，再回到新 T','只改两个相邻的格子。如果忘了擦去原 T，纸带上会留下两个尾标，下一段程序就不能直接使用这个输出。'),
    make('再检查',remain(2),x-2,x===2?'第二次删除后只留下 T，已到零':'再把尾标左移一格，恰好少两枚 1','每轮开始时读头都在当前尾标上。只在左侧确有 1 时才删除，所以少于两枚的输入也不会越过左侧边界。'),
    make('归位',remain(2),0,'回到首格，输出 '+remain(2)+'，代表 '+(x-2),'从尾标先左移，再越过所有 1 到左端空白。向右一格就是首格。'+(x===2?'零也有第一格，它就是 T。':'只留下原来最靠左的这些 1。'))
  ];
}

function pairs(s,i){
  const index=s*(s+1)/2+i;
  const size=51,n=6,left=130,top=82;
  let b=text(left+124,18,'第二坐标 j','input',18,620)+text(46,54,'i ＼ j','input',18,620);
  for(let k=0;k<n;k++)b+=text(left+size*k,54,k,'input',18)+text(66,top+k*size+8,k,'input',18);
  for(let a=0;a<n;a++)for(let z=0;z<n;z++){
    const layer=a+z;
    const r=layer*(layer+1)/2+a;
    const tone=layer===s?a===i?'trial':'focus':layer<s?'link':'quiet';
    b+=box(left+size*z,top+size*a+8,47,47,r,tone,19,a===i&&layer===s?2.6:1.2);
  }
  const details=[
    ['本层坐标和','s = '+i+' + '+(s-i)+' = '+s,'focus'],
    ['前面各层共',s+' × '+(s+1)+' / 2 = '+s*(s+1)/2,'link'],
    ['本层偏移 '+i,'编号 '+s*(s+1)/2+' + '+i+' = '+index,'trial']
  ];
  details.forEach(([key,v,t],k)=>b+=box(604,115+95*k,297,73,[key,v],t,19));
  return svg('有序对的零起点编号',b+banner('同一条斜线的编号递增。任意一对之前只有有限项',413),444);
}

function modular(){
  const values=['λ','aabb','aaaabb','aaaaabbbbb','aaaaaabbbbbb'];
  const table=values.map(word=>{
    const a=(word.match(/a/g)||[]).length,b=(word.match(/b/g)||[]).length;
    return [word,a===b?'是':'否',a%5,a===b&&a%5?'通过':'拒绝'];
  });
  const art=grid([['输入','数量相等','a 数模 5','两项都满足'],...table],38,11,[245,155,152,172],46,
    (i,j)=>i===0?'input':j===3?table[i-1][3]==='通过'?'focus':'stop':'quiet',18);
  return svg('相等计数与正则过滤的交集',art+banner('只需一个栈检查相等。五种余数交给有限状态即可',326),357);
}

function parity(){
  const a=[['a ＼ b','偶数个 b','奇数个 b'],['偶数个 a','λ，偶长','b，奇长'],['奇数个 a','bab，奇长','ab，偶长']];
  const b=grid(a,39,14,[195,263,264],64,(i,j)=>!i||!j?'input':i===j?'quiet':'focus',20);
  return svg('两个字母的出现次数相加就是串长',b+banner('通过的两格恰好都是奇长串。先读一枚，之后每两枚成组',254),287);
}
function lr(conflict){
  const marker=conflict?'b':'a';
  const start=['I₀','S′ → ·S','S → ·bS','S → ·'+marker];
  const next=['I₁','S → b·S',...(conflict?['S → b·']:[]),'S → ·bS','S → ·'+marker];
  let b=arrow(21,167,64,167,'input')+box(166,167,202,158,start,'input',20);
  b+=box(634,167,202,181,next,conflict?'stop':'input',20);
  b+=arrow(268,167,531,167,'input')+text(400,144,'b','input',21);
  b+=path('M589 75 C534 4 735 4 680 75','input',2.2)+head(735,4,680,75,'input')+text(633,51,'b','input',18,640);
  b+=arrow(166,248,166,337,'focus')+text(138,286,'S','focus',20);
  b+=arrow(634,260,634,337,'link')+text(663,286,'S','link',20);
  b+=box(166,380,202,84,[conflict?'I₂　接受':'I₃　接受','S′ → S·'],'focus',19);
  b+=box(634,380,202,84,[conflict?'I₃　归约':'I₄　归约','S → bS·'],'link',19);
  if(!conflict){
    b+=box(400,380,202,84,['I₂　归约','S → a·'],'link',19);
    b+=arrow(258,247,351,335,'link')+text(288,299,'a','link',20);
    b+=arrow(541,257,447,335,'link')+text(520,305,'a','link',20);
  }else{
    b+=box(400,281,198,112,['可以移进 b','也能用 S → b','直接归约'],'stop',18);
  }
  return svg('LR(0) 项目 DFA',b+banner(conflict?'同一个 I₁ 出现移进和归约冲突':'完成项只在三个没有出边的单独状态中出现',477,conflict?'stop':'focus'),509);
}

function witness(even){
  const states=even?['偶长','奇长']:['N 接受','N 不接受'];
  const table=[['相同输入','R 接受','R 不接受'],...states.map((s,i)=>[s,'不合格',i?'不合格':'找到见证'])];
  const b=grid(table,40,12,[230,245,245],60,(i,j)=>!i||!j?'input':i===1&&j===2?'focus':'quiet',20);
  const answer=even?'立即答否，R 漏掉了偶长串':'立即答是，N 接受了 R 之外的串';
  return svg('用乘积可达性寻找见证',b+path('M760 102H779V253H739','focus',2.3)+head(779,253,739,253,'focus')+box(470,253,531,56,answer,'focus',19),301);
}

function behavior(mixed){
  const rows=mixed?[['M(w) 停机','循环','停机','是'],['M(w) 不停机','循环','循环','否']]:
    [['M(w) 停机','停机','停机','否'],['M(w) 不停机','循环','循环','是']];
  const art=grid([['固定实例','N(λ)','任一非空串',mixed?'混合行为':'处处循环'],...rows],37,15,[232,130,181,183],62,
    (i,j)=>i===0?'input':j===3?rows[i-1][3]==='是'?'focus':'stop':'quiet',19);
  return svg('固定模拟如何控制整台新机器',art+banner(mixed?'混合行为与原模拟停机同真同假，直接返回判定器答案':'处处循环与原模拟停机正好相反，要反转判定器的答案',243),276);
}

function dovetail(pair){
  let b='';
  const labels=['w₁','w₂','w₃','w₄','w₅','w₆'];
  const table=[['轮次',...labels],...labels.map((_,r)=>[r+1,...labels.map((_,i)=>i>r?'—':r+1)])];
  b+=grid(table,40,13,[126,99,99,99,99,99,99],42,(i,j)=>!i||!j?'input':i===5&&j===3?'focus':j>i?'quiet':'link',19);
  b+=banner(pair?'w₃ 上两台机分别用 2 步接受、5 步拒绝，第 5 轮能确认':'若 w₃ 在 5 步后停，第 5 轮就有足够的模拟步数',351);
  return svg('每轮从头模拟的步数上限',b,383);
}

function cover(){
  let b=arrow(404,98,471,98,'quiet');
  for(const [i,x] of [69,205,341].entries()){
    b+=node(x,98,i+1,i===1?'focus':'input');
    if(i<2)b+=line(x+27,98,x+109,98,'focus',3)+text(x+68,72,i?'23':'12','focus',18);
  }
  b+=grid([['下标','12','23'],['1','✓','—'],['2','✓','✓'],['3','—','✓']],489,10,[98,88,88],46,
    (i,j)=>!i?'input':i===2?'focus':'quiet',19);
  return svg('把顶点与边的关系变成集合',b+banner('全集是两条边。选中下标 2，两个元素都得到覆盖',241),273);
}

function recoverCover(){
  const table=[['试删','剩余候选','是否还可覆盖','这一步后保留'],['1','2，3','缺 a、c','1，2，3'],['2','1，3','能覆盖','1，3'],['3','1','少于 2 个','1，3']];
  const art=grid(table,35,12,[103,186,231,210],54,(i,j)=>!i?'input':i===2?'focus':j===2?'stop':'quiet',19);
  return svg('在题中示例上试删集合',art+banner('目标 k = 2，返回原下标 1 和 3',278),310);
}

function oneFalse(){
  const signs=['x','y','z'];
  const rows=Array.from({length:8},(_,i)=>signs.map((s,j)=>(i&(4>>j)?'¬':'')+s).join(' ∨ '));
  let b=text(400,27,'试取 x = 真，y = 假，z = 真','input',21);
  for(let i=0;i<8;i++){
    const x=217+366*Math.floor(i/4),y=80+56*(i%4);
    b+=box(x,y,346,45,rows[i]+'　　　'+(i===5?'假':'真'),i===5?'stop':'quiet',19);
  }
  return svg('符号组合与一次假值',b+banner('唯一能令三个文字同时为假的符号组合是 ¬x、y、¬z',310,'stop'),342);
}

function force(){
  const table=[['要求 ℓ 为真','ℓ ∨ u','ℓ ∨ ¬u','ℓ ∨ v','ℓ ∨ ¬v','假子句数'],['ℓ 真','真','真','真','真','0'],
    ['ℓ 假','u','¬u','v','¬v','2']];
  const b=grid(table,35,11,[158,106,118,106,118,124],62,(i,j)=>!i?'input':i===1?'focus':j===5?'stop':j>=3?'trial':'link',18);
  return svg('四条短子句强制一个文字取真',b+banner('当 ℓ 为假时，每对互补文字恰有一个是假，两对共错两个',247,'stop'),280);
}
export function addProofs(c){
  const qs=new Map(c.qs.map(q=>[q.id,q]));
  const graph=(id,...spec)=>{qs.get(id).graph=plate(...spec)};
  const playback=(id,frames)=>{
    const q=qs.get(id);
    q.graph=demo({title:q.title,frames},'proof-'+id).replaceAll('vector liveFig','vector liveFig proofArt');
  };
  const lead=lec=>c.chapters.find(ch=>ch.lec===lec).demo.frames;
  playback('F25-1',nullable());
  playback('F25-6',tapeFrames(3));
  playback('F25-7',lead('10'));
  playback('F24-7',tapeFrames(2));
  playback('F23-7',lead('09'));
  for(const [id,frames] of Object.entries(pumpingFrames()))playback(id,frames);
  graph('F24-8','数一数 (1,1) 之前有多少项',pairs(2,1),'行是第一坐标，列是第二坐标，每格写的是从零起算的编号。先读紫色两条斜线，共三项。再读坐标和等于 2 的斜线，第一项为 (0,2)，下一项就是 (1,1)。');
  graph('F23-1','先判断哪条路能走到全终结符串',unproductive(),'箭头只标出每种右部留下的变量。B 可以产生 bB 或 bbC，C 又只能回到 B。无论已经写出多少个 b，仍有一个变量需要处理。');
  graph('F23-4','两个条件分别检查',modular(),'注意第三行输入 aaaabb，余数合格却不等长。下一行恰好相反，等长但余数为零。只有两列检查都通过才接受。');
  graph('F22-2','把四种奇偶组合分开',parity(),'例如 bab 只有一个 a、两个 b，落在左下角。两种字母的计数相加就是长度，表中两格对应一奇一偶。');
  for(const y of [21,22]){
    const earlier=y===21;
    graph('F'+y+'-5','画出项目集的全部非空转移',lr(!earlier),earlier?'在初集或 I₁ 中读 a，都会单独完成 $S\\to a$。读取 b 只会进入尚未完成的项目集。由此可以检查每一态都没有冲突。':'I₁ 里同时有点已经走到末尾的项目和点后面仍有 b 的项目。沿 b 自环可以继续移进，完成项却要求归约，此时没有向前看符号可供选择。');
    graph('F'+y+'-6','只有一个格子符合见证条件',witness(!earlier),earlier?'每走一条边，两台机消费的是同一个字符。目标格必须可达，不能只看两个终态集合是否都非空。N 所在行的判断以确定化后的子集为准。':'从两台机的初态对开始搜索。若初态对已落入目标格，空串就是一个偶长反例。否则继续沿所有字母的边向外搜索。');
    graph('F'+y+'-7','给判定器的两个分支各做一次检验',behavior(earlier),'每行固定的是同一份 $M,w$。先写出新机 N 的代码，再对它的输入分类。M 拒绝 w 也算停机，属于第一行。');
    graph('F'+y+'-8','行是轮次，列是输入，数字是预算',dovetail(earlier),earlier?'每台机器各自得到表格所写的步数。假设第一台在 $w_3$ 上第二步已经接受，而第二台要到第五步才拒绝。前四轮都不能仅凭没有返回就判它拒绝。':'横线表示本轮还没开始模拟这个输入。若某条计算在允许步数之内停机，不论接受还是拒绝，都已找到一个有限见证。');
  }
  graph('F22-9','从一条三顶点路径读出三个集合',cover(),'边 12 出现在下标 1、2 的集合中，因为这两个顶点是它的端点。边 23 则在下标 2、3 的集合中。中间顶点既覆盖两条边，对应的集合也正好等于全集。');
  graph('F22-10','沿用上问的三组数据',recoverCover(),'取 $W_1=\\{a,b,c\\}$，$W_2=\\{b,e\\}$，$W_3=\\{d,e\\}$。第一次试删 1 会丢失 a 和 c。试删 2 后，剩下的 1、3 刚好覆盖全集。此时只剩两个候选，无须再调用判定器。');
  graph('F21-9','三文字的八种正负组合',oneFalse(),'x 与 z 为真，所以要让这两个文字为假就得取否定。y 本来为假，所以直接用 y。其他组合至少有一处不同，恰好能把那一条析取变成真。');
  graph('F21-10','让错选一个变量至少损失两条子句',force(),'先看涉及 u 的两列。若 $\\ell$ 为假，剩下的是一真一假的 u 与 $\\neg u$。再用新变量 v 做同样的事，就能超过一次的失败额度。');
  graph('Sp10-6','从第 17 格倒推两个坐标',pairs(5,2),'图中只截取前六行和前六列。第 5 层从 15 开始，第 6 层从 21 开始。17 所在格是本层的第三项，偏移为 2，故坐标为 (2,3)。');
  for(const q of c.qs)if(q.id.startsWith('F')&&!q.graph)throw Error('Missing exam artwork '+q.id);
}
