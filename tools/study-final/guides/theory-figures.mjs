import {arrow,banner,box,circle,curve,frame,grid,head,line,loop,node,path,row,svg,text,attach,glyph} from './draw.mjs';
import {cykTable,classifyRun} from './theory-models.mjs';
import {cykDemo,pumpDemo,tapeDemo,stackDemo} from './theory-core.mjs';
import {figure} from './render.mjs';
import {md,read} from './content.mjs';

function diagonal(){
  const sets=[[1,0,0,1,1],[0,0,1,1,0],[1,1,0,0,1],[0,1,0,1,0],[0,0,1,1,0]];
  const diag=sets.map((r,i)=>1-r[i]);
  return [
    ['假设列完','先假设所有子集都能编号。列是自然数，行是候选子集，格里 1 表示属于这一行，0 表示不属于。图中只画前五行五列，实际论证面对无限表。'],
    ['只取对角','第 k 行能不能代表我们要造的 D？只看它在数字 k 上的决定。把第 k 行第 k 列的位读出来，其他位置都不必管。'],
    ['逐位翻转','第 1 行包含 1，所以 D 不含 1。第 2 行不含 2，所以 D 含 2。依此类推，每个自然数都有唯一的决定，D 确实是一个子集。'],
    ['逐行排除','例如第 4 行第 4 格是 1，D 对第 4 位却取 0，因此两者不同。把 4 换成任意自然数 k，理由完全一样。没有一行可以等于 D。']
  ].map(([name,why],n)=>{
    const table=[['候选','1','2','3','4','5','…'],...sets.map((r,i)=>['A'+(i+1),...r,'…']),['D',...diag.map(k=>n>=2?k:'?'),'…']];
    const art=grid(table,60,5,[140,90,90,90,90,90,90],42,(i,j)=>!i||!j?'input':n===3&&i===4&&j===4?'stop':n>=1&&i===j&&i<=5?'trial':n>=2&&i===6&&j<6?'focus':'quiet',19);
    return frame(name,svg(name,art+banner(['先把一个集合写成一行 0 和 1','每行只取一个不同的位置','D 的第 k 位与 Aₖ 的第 k 位相反','只要有一位不同，就不是同一个集合'][n],337),367),why);
  });
}

function parity(){
  const bits=[...'1011'];
  return ['起点','读 1','读 0','再读 1','末位'].map((name,i)=>{
    const odd=[0,1,1,0,1][i],flip=i>0&&bits[i-1]==='1';
    let b=row(bits,35,bits.map((x,j)=>j===i-1?'trial':j<i?'focus':'quiet'),68,44,400,22)+arrow(130,183,220,183);
    b+=curve(277,165,400,87,523,165,flip&&odd?'focus':'quiet',2.2)+text(400,105,'读 1','quiet',18);
    b+=curve(523,201,400,272,277,201,flip&&!odd?'focus':'quiet',2.2)+text(400,257,'读 1','quiet',18);
    b+=loop(249,183,'0',i===2&&!odd?'focus':'quiet')+loop(551,183,'0',i===2&&odd?'focus':'quiet');
    b+=node(249,183,'偶',odd?'input':'focus',true,29)+node(551,183,'奇',odd?'focus':'input',false,29);
    const desc=['初始计数为零，处在双圈终态','第一次见到 1，转到奇数态','0 不改变 1 的总数','现在已有两个 1，回到偶数态','最后共有三个 1，输入耗尽时拒绝'][i];
    const why=['机器只需要记住 1 的总数是奇数还是偶数。空串有零个 1，因此初态本身就是接受态。','不管具体已经读过几个 1，新的 1 都会翻转奇偶性，所以两条跨状态的边都标 1。','把 0 并进前缀不会带来新的 1。机器保持在当前状态，这种不动也是一条明确定义的转移。','前缀 101 已经可以接受。题目给的整串还剩一位，必须继续处理，不能提前给出答案。','最终位置才决定是否接受。一个有限的状态名记录了所有可能前缀中与后续判断有关的部分。'][i];
    return frame(name,svg(name,b+banner(desc,305,odd?'trial':'focus'),335),why);
  });
}

function subset(){
  const cases=[
    ['先闭包','λ','0, 1','从 0 出发也能留在 0，不要只记录空边的终点。','起点所在的空闭包包含 0 和 1，等价 DFA 的初态就是这一整个集合。'],
    ['第一次 a','a','1, 2','两条 a 都需要走，任一分支进终态就可接受。','0 上没有 a 边，1 上却有两条。一个分支留在 1，另一个抵达 2。集合含 2，因此前缀 a 本身可接受。'],
    ['读 b','ab','0, 1','先由 2 回到 0，再沿空边补上 1。','只有 2 能消费 b。消费以后还要把所有无需再消费字符的位置加入，因此又回到初始子集。'],
    ['再读 a','aba','1, 2','最终集合再次包含 2，接受。','确定化以后，从初始子集读 aba 只经过一条集合序列。若某步没有任何分支可走，就进入空集陷阱。']
  ];
  return cases.map(([name,word,set,s,why],i)=>{
    const selection=i%2;
    const tone=k=>k===1||k===selection*2?'focus':'input';
    let b=arrow(42,134,107,134)+node(136,134,'0',tone(0))+node(400,134,'1',tone(1))+node(664,134,'2',tone(2),true);
    b+=arrow(163,134,372,134,'link')+text(268,112,'λ','link',20)+arrow(428,134,636,134,'input')+text(532,112,'a','input',20)+loop(400,134,'a','input');
    b+=curve(656,161,400,264,144,161,'trial')+text(400,228,'b','trial',20);
    b+=box(213,288,282,48,'已读　'+word,'quiet')+arrow(365,288,430,288)+box(588,288,287,48,'当前集合　{'+set+'}','focus');
    return frame(name,svg(name,b+banner(s,350),381),why);
  });
}

function elimination(){
  return [
   ['原图','先看清起点 s、终点 t 与唯一中间点 k。直接走 b 就能抵达 t。沿 a 到 k 后，可以在那里读任意多个 b。'],
   ['消去 k','把途经 k 的几种路径按出口分开。从 k 读 a 回 s，从 k 读 b 进 t。进入和离开之间允许零次自环，因而中间写作 b 的星闭包。'],
   ['合并平行边','回到 s 的圈可以走任意多次。最后一次必须沿直达 b 或经 k 的那条出口进 t。表达式为 $(ab^*a)^*(b+ab^*b)$。'],
   ['用短串验算','aab 前两位 aa 是一次零个 b 的回路，最后的 b 直达终点。若把自环强制走一次，这个本应接受的串就会丢失。']
  ].map(([name,why],i)=>{
    let b=arrow(59,144,116,144)+node(145,144,'s','input')+node(655,144,'t','focus',true);
    if(i===0){
      b+=node(400,144,'k','trial')+loop(400,144,'b')+arrow(172,144,371,144)+text(271,121,'a');
      b+=curve(384,166,263,255,162,166,'trial')+text(271,229,'a','trial');
      b+=arrow(428,144,627,144)+text(528,122,'b')+curve(154,118,400,-75,646,118,'link')+text(272,23,'直达 b','link',18);
    }else{
      b+=loop(145,144,'ab*a','trial')+arrow(173,144,626,144,'focus');
      if(i===1)b+=text(400,122,'ab*b','focus')+curve(161,165,400,274,639,165,'link')+text(400,240,'b','link');
      else b+=text(400,115,'b + ab*b','focus',23)+box(400,224,487,50,i===2?'(ab*a)* (b + ab*b)':'aab  =  aa  ·  b','link',23);
    }
    return frame(name,svg(name,b+banner(['原有直达边保留，环可走零次','回 s 的自环和到 t 的两条边同时存在','先绕任意次，再选一个出口','消去状态保留了每条接受路径的标签'][i],292),321),why);
  });
}


function products(){
  const words=['λ','a','aa'],pairs=[['λ','a','aa'],['a','aa','aaa'],['aa','aaa','aaaa']];
  return [
    ['有序对','先选左边的串，再选右边的串。每边三种可能，三行三列数出的九项是选法。'],
    ['相同产出','看左下角到右上角的三格。它们分别是 aa 接空串、a 接 a、空串接 aa，拼成的结果都是 aa。'],
    ['去重','所有和恰好是 0 至 4。按结果收进集合时每种只留一个，所以这一语言的平方只有五个成员。']
  ].map(([name,why],idx)=>{
    const content=grid([['先选 ＼ 后选',...words],...pairs.map((v,i)=>[words[i],...v])],62,16,[181,165,165,165],53,(i,j)=>!i||!j?'input':idx===0?'quiet':idx===1?i+j===4?'focus':'quiet':['','', 'input','link','focus','trial','stop'][i+j],20);
    return frame(name,svg(name,content+banner(['三种选法乘三种选法，一共九对','三种不同选法落在同一个结果 aa 上','按总长度合并，只剩五种不同结果'][idx],273),303),why);
  });
}

function useful(){
  return [
    ['先找可达','从 s 出发，a 到 f，b 到 d。f 的两个出口都去 d。u 没有从起点来的路径，即使能从那里去终态也用不上。'],
    ['能到终态吗','从终态反过来追边，得到 s、f、u。d 有一个能一直读字符的自环，但永远走不到 f。两项都通过的只有 s 和 f。'],
    ['同时满足','只保留 s、f 之间可供接受路径使用的边。留下的子图没有环，语言只有 a。判无限时，要在这个交集上找环。'],
    ['改一条边','现在把 f 读 b 的去向从 d 改回自己。从 s 能到这个环，环所在点又能接受。每多读一枚 b 就增加一个长度不同的成员。']
  ].map(([name,why],i)=>{
    const b=i===2||i===3;
    let art=arrow(60,138,120,138)+arrow(177,138,367,138,'focus')+text(275,117,'a','focus',19)+node(149,138,'s','focus')+node(396,138,'f','focus',true);
    if(!b){
      art+=node(654,138,'d',i===0?'input':'stop')+loop(654,138,'a, b','stop')+node(395,289,'u',i===0?'stop':'input');
      art+=arrow(395,259,395,166,'quiet')+text(418,218,'b')+arrow(424,138,625,138)+text(529,117,'a, b');
      art+=curve(163,114,400,-49,638,114,'quiet')+text(400,15,'b');
      art+=curve(419,306,507,295,421,274)+text(496,291,'a');
    }else{
      if(i===3)art+=loop(396,138,'b','focus');
      art+=box(398,252,520,56,i===3?'a, ab, abb, abbb, …':'L = { a }',i===3?'focus':'link',22);
    }
    return frame(name,svg(name,art+banner(['可达集合为 {s, f, d}，u 不可达','能到终态的集合为 {s, f, u}，d 不行','同时可达且可接受的子图里没有环','给 f 加入 b 自环后，语言变成 ab*'][i],363),394),why);
  });
}

function parseTrees(){
  return [['同一串','两棵树从左到右读叶子都是 aaa。把树画出来，才能区分展开顺序变化和分组结构变化。'],
    ['左边先分叉','第一棵树的根展开为 SS，左孩子继续展开成 SS，右孩子只产生一个 a。最左推导的开头是 $S\\Rightarrow SS\\Rightarrow SSS$。'],
    ['右边先分叉','第二棵树的左孩子马上写 a，右孩子才分叉。最左推导开头为 $S\\Rightarrow SS\\Rightarrow aS$。两个不同的结构已经证明给定文法有歧义。']].map(([title,why],step)=>{
    let b='';
    [0,1].forEach(j=>{
      const c=200+400*j,a=j?1:-1,mid=c+a*72,other=c-a*72;
      const tone=step===0?'input':step===j+1?'focus':'quiet';
      for(const x of [mid,other])b+=line(c,34,x,106,tone);
      for(const x of [mid-47,mid+47])b+=line(mid,106,x,178,tone)+line(x,178,x,250,tone)+node(x,178,'S',tone,false,18,17)+text(x,266,'a',tone,22);
      b+=line(other,106,other,248,tone)+text(other,266,'a',tone,22);
      for(const [x,y] of [[c,34],[mid,106],[other,106]])b+=node(x,y,'S',tone,false,19,18);
      b+=text(c,311,j?'a (aa)':'(aa) a',tone,21);
    });
    return frame(title,svg(title,b+line(400,18,400,321,'quiet',1,true)+banner('S → SS | a　　　两棵树都产生 aaa',367),398),why);
  });
}

function dovetail(){
  return [['第一轮','第一轮只推进第一台模拟一步。即使这个输入永远不会停，也没有理由继续等它。'],
    ['第七轮','第七轮分给前七个输入各一步。第七个输入刚取得第一步，第一台则已经取得七步。图中每个点对应一个时间槽。'],
    ['第九轮','第七个输入已获三步，另外还有两次机会才会接受。已经结束的模拟可以保留空槽，方便精确计算总次数。'],
    ['第十一轮','从第 7 轮到第 11 轮含首尾共五轮，所以第七个输入这时输出。到本轮末为止已分配的总槽数是 66。']].map(([name,why],i)=>{
      const at=[1,7,9,11][i];
      let b=text(37,21,'输入','input',17,620,'start');
      for(let r=1;r<=11;r++){
        const x=75+r*59,y=24+r*26;
        b+=text(x,20,r,r===at?'focus':'quiet',18)+text(55,y,'w'+r,r===7?'link':'quiet',16,600);
        for(let k=1;k<=r;k++)b+=circle(x,24+k*26,7,r>at?'quiet':k===7?'focus':r===at?'trial':'input',1.45,r<=at);
      }
      return frame(name,svg(name,b+banner('第 '+at+' 轮　　输入 w7 已分到 '+Math.max(0,at-6)+' 步　　总槽数 '+at*(at+1)/2,360),391),why);
  });
}

function reduction(){
  return [
    ['输入','起点是普通停机问题的一对输入。变换器要做的是从有限描述生成另一台机器的代码，不能在构造时就等原机停下来。'],
    ['生成机器','新机器从空带开始，先把固定输入写入纸带。模拟用的字母表经过重命名，X 专门留给最后一步，这样中间计算不会误触目标。'],
    ['原机停机','原机不论接受还是拒绝，只要结束，新机就执行写 X 的那条转移。若黑箱总能回答是否写 X，这个世界得到是。'],
    ['原机不停','新机永远模拟，从来不写 X。黑箱给否。两个方向合起来正好判定原来的停机问题，产生矛盾。']
  ].map(([name,why],i)=>{
    let b=box(109,63,153,60,'⟨M, w⟩','input',23)+arrow(188,63,274,63)+box(401,63,242,60,'生成机器 N',i===1?'focus':'input')+arrow(524,63,594,63)+box(685,63,168,60,'空带运行 N','link');
    b+=arrow(686,94,686,140)+box(686,173,198,60,'只模拟 M(w)','link',19);
    b+=arrow(586,173,466,173,i===2?'focus':'quiet')+text(526,149,'停机','focus',17)+box(368,173,190,58,'专门写入 X',i===2?'focus':'quiet');
    b+=arrow(270,173,190,173)+box(108,173,155,58,'是',i===2?'focus':'quiet');
    b+=line(686,205,686,269,i===3?'stop':'quiet')+arrow(686,269,466,269,i===3?'stop':'quiet')+text(562,248,'始终运行','stop',17)+box(368,269,190,58,'从不写 X',i===3?'stop':'quiet');
    b+=arrow(270,269,190,269)+box(108,269,155,58,'否',i===3?'stop':'quiet');
    return frame(name,svg(name,b+banner('M 在 w 上停机　⇔　N 从空带开始会写下 X',346),375),why);
  });
}

function cover(){
  const vs=[[155,83],[390,44],[639,81],[574,246],[216,245]],edges=[[0,1],[1,2],[2,3],[3,4],[4,0],[1,4]];
  const independent=[0,2];
  return [
    ['输入图','五个顶点，阈值 k 为 2。我们要找至少两个互不相邻的顶点。变换不会删除顶点或改动边。'],
    ['独立集','取 I 为顶点 1 和 3。它们没有直接相连，图里没有一条完整的边落在绿色集合之内。'],
    ['取补集','取其余的顶点 2、4、5。任一条边至少有一个端点染成紫色，因为两个端点都在 I 会破坏独立性。于是得到大小至多 5 减 2 也就是 3 的顶点覆盖。'],
    ['反向检查','若给一份至多三个点的覆盖，去掉它们后不能留下一条边。剩下的顶点至少有两个且互不相邻，构成独立集。']
  ].map(([name,why],i)=>{
    let b=edges.map(([u,v])=>line(...vs[u],...vs[v],i===2?'link':'quiet',2.5,i===3)).join('');
    b+=vs.map(([x,y],j)=>node(x,y,j+1,!i?'input':independent.includes(j)?i===2?'quiet':'focus':i===2?'link':'quiet')).join('');
    return frame(name,svg(name,b+banner(['输入保持原图不变　　n = 5，k = 2','I = {1, 3}　　内部没有边','V ∖ I = {2, 4, 5}　　每条边至少触及一点','删除覆盖中的点后，其余顶点互不相邻'][i],321),352),why);
  });
}


function machineGraph(){
  let p=arrow(24,101,92,101);
  const ps=[120,398,676];
  for(const [i,x] of ps.entries())p+=node(x,101,'P'+i,'input')+loop(x,101,i+'/R','input');
  p+=arrow(147,101,370,101)+text(256,80,'1/R')+arrow(425,101,648,101)+text(536,80,'2/R');
  p+=curve(141,118,394,271,655,118,'link')+text(488,166,'2/R','link');
  p+=box(400,249,521,41,'任一 P 状态读 B，都原样写回并左移到 R','link',17);
  let b=arrow(37,133,92,133)+node(120,133,'R','input')+loop(120,133,'0,1,2,X,Y,Z / L','input');
  b+=arrow(149,133,308,133,'input')+text(230,111,'B / R','input')+node(336,133,'S','input')+loop(336,133,'X,Y,Z / R','input');
  b+=arrow(363,133,619,133,'focus')+text(494,111,'B / R','focus')+node(647,133,'F','focus',true);
  b+=node(316,324,'A','trial')+node(647,324,'C','trial');
  b+=arrow(333,161,318,294,'trial')+text(276,232,'0:X/R','trial');
  b+=arrow(360,148,622,308,'link')+text(519,213,'1:Y/R','link');
  b+=loop(316,324,'0,Y / R','trial',true)+loop(647,324,'1,Z / R','trial',true);
  b+=curve(289,324,116,330,120,161,'trial')+text(206,293,'1:Y/L','trial');
  b+=path('M620 324 Q554 466 200 431 Q31 408 98 149','link',2)+head(31,408,98,149,'link')+text(461,450,'2:Z/L','link');
  return figure('先检查 0、1、2 的顺序',svg('预检',p,282),md('先在 P0 开始。读到更大的数字才换段，读到较小的数字没有边。B 表示空白。'))+
    figure('再按 0 配 1、余下 1 配 2 的次序反复划掉',svg('配对与验收',b,475),md('x/R 表示保留 x 向右，x:y/L 表示把 x 改成 y 向左。没有画出的边均停机拒绝。R 回到左端，S 找下一枚未标的字符。'));
}

export function addTheoryFigures(c){
  attach(c.chapters,{
    '00':['四个状态转换 · 奇偶性只需一位记忆','Sp00-1',parity()],
    '01':['语言的平方 · 九次拼接会得到几个串','Sp01-1',products()],
    '02':['子集构造 · 读完 aba 还可能在哪些状态','Sp02-2',subset()],
    '03':['消去中间状态 · 回到起点的路径','Sp03-3',elimination()],
    '04':['有限性判定 · 哪个环能出现在接受路径中','Sp04-2',useful()],
    '05':['最左推导 · 同一个 aaa 的两棵树','Sp05-2',parseTrees()],
    '06':['CYK · 从 aabbb 的五个单格到整棵树','Sp06-8',cykDemo()],
    '07':['下推自动机 · 读完 aaabbb 还剩什么','Sp07-1',stackDemo()],
    '08':['泵引理 · 移动长度受限的窗口','Sp08-2',pumpDemo()],
    '09':['单带图灵机 · 左右两段如何共用中段','F23-7',tapeDemo()],
    '10':['对角线 · 写出一份清单遗漏的集合','F25-7',diagonal()],
    '11':['交错模拟 · 一个输入何时分到第五步','Sp11-1',dovetail()],
    '12':['归约 · 只在停机时写下 X','Sp12-1',reduction()],
    '14':['从独立集到顶点覆盖 · 为什么要取补集','Sp14-1',cover()]
  });
  const lead={
    '00':'读一个二进制串，只在 1 的总数是偶数时接受。对输入 1011，机器有几次经过接受态？最后会接受吗？',
    '01':'现在把 A 取为空串、a、aa 三个串组成的集合。从 A 里先后各选一串拼接，九种选法都能得到不同的结果吗？',
    '02':'一台 NFA 从 0 出发，2 是唯一终态。同一个 a 可以走向两个位置，还有一条不消耗输入的边。把每一步的可能位置全部记下，会得到什么？',
    '03':'从 s 走到 t，中间可以在 k 停留或回到 s。删掉 k 时，除了直接通向 t 的路，还要补什么？',
    '04':'从 s 出发，f 是唯一终态。图中既有 u 的环，也有 d 的环。能不能借其中一个环得到任意长的接受串？',
    '05':'文法 S → SS 或 a。把三个 a 从左到右摆好，先把哪两个合成一个 S 会改变树的结构吗？',
    '07':'要求先读至少一个 a，再读同样多的 b。输入每消费一个字符，栈顶会发生什么变化？最后一个 b 读完时，为什么还要查栈底？',
    '09':'输入要先排成若干个 0、1、2，且 0 和 2 的总数恰好等于 1 的个数。纸带上是 001112，怎样只用有限种标记比较三段？',
    '10':'假设有人列出了正整数的所有子集。能不能每行只看一个位置，就确定一个不在这张清单里的集合？',
    '11':'第 t 轮给前 t 个输入各分配一步。如果第一条模拟始终不停，第七个输入还能等到自己的第五步吗？',
    '12':'怎样把任意机器 M 在输入 w 上的停机问题，改写成一台新机是否会在空带上写出 X？',
    '14':'假设只能询问一张图能否用至多三个点覆盖所有边。怎样问出这张五点图里有没有大小至少为二的独立集？'
  };
  for(const ch of c.chapters){
    if(lead[ch.lec])ch.demo.ask=md(lead[ch.lec]);
    if(ch.lec==='06')ch.emblem=glyph('M3 32h34V8M3 32v-6h9v-6h9v-6h8V8h8M12 26v6m9-12v12m8-18v18M12 26h25M21 20h16m-8-6h8');
    if(ch.lec==='07')ch.emblem=glyph('M8 6v30h24V6M8 27h24M8 18h24M20 2v11m-5-5 5 5 5-5');
    if(ch.lec==='09')ch.emblem=glyph('M2 14h36v14H2zM11 14v14m9-14v14m9-14v14M16 3v7m-4-4 4 4 4-4M16 32v5');
    if(ch.lec==='08')ch.emblem=glyph('M2 15h36v11H2zM8 15v11m6-11v11m6-11v11m6-11v11m6-11v11M9 11V6h16v5M14 30v5h17v-5');
  }
  c.qs.find(q=>q.id==='F23-7').replay=machineGraph();
  // An answered example can also be revisited from its worked graph.
  for(const key of ['Sp01-1','Sp02-2','Sp03-3','Sp04-2','Sp05-2','Sp11-1','Sp12-1','Sp14-1']){
    const q=c.qs.find(q=>q.id===key);
    const d=c.chapters.find(ch=>ch.lec===q.lec).demo;
    const f=d.frames.at(-1);
    q.graph=figure(f.name,f.art,f.why);
  }
  c.chapters.find(ch=>ch.lec==='06').lab=`<details class="lab4" id="cyk-lab"><summary>换一个串自己填表 · 逐格看切分与树数</summary>
    <div class="prose"><p>固定文法为 S → AB，A → BB 或 a，B → AB 或 b。任选一格查看它的所有来源。选上方的大格时，先在纸上猜哪些切点能成功，再核对结果。</p></div>
    <form class="labInput" id="cykForm"><label>输入 1 至 10 个 a 或 b <input id="cykWord" value="aabbb" maxlength="10" pattern="[ab]{1,10}" required autocapitalize="off" spellcheck="false"></label><button>重新填表</button><button type="button" data-example="ab">ab</button><button type="button" data-example="aa">aa</button><button type="button" data-example="aabbb">aabbb</button></form>
    <div class="gridtable" id="cykBoard" aria-label="CYK 表"></div><p id="cykResult" role="status"></p><div class="prose" id="cykProof"></div>
    </details>`;
  c.chapters.find(ch=>ch.lec==='09').lab=`<details class="lab4" id="tm-lab"><summary>改写输入 · 看配对机在哪一步停下</summary><div class="prose"><p>空框代表空串。每行记录一次改写，省去只移动读头的步数。比较 10、00112 和 001112 失败或通过的原因。</p></div>
    <form class="labInput" id="tmForm"><label>输入至多 18 个 0、1 或 2 <input id="tmWord" value="001112" maxlength="18" pattern="[012]*" spellcheck="false"></label><button>运行机器</button><button data-example="10" type="button">10</button><button data-example="00112" type="button">00112</button><button data-example="001112" type="button">001112</button></form>
    <div id="tmTrace" class="gridtable"></div><p id="tmResult" role="status"></p></details>`;
  c.script=`(()=>{ ${cykTable.toString()} ${classifyRun.toString()} ${read('theory-lab.js')} })()`;
}
