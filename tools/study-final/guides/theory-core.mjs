import {arrow,banner,box,frame,line,path,row,svg,text} from './draw.mjs';
import {cykTable} from './theory-models.mjs';

export function cykDemo(){
  const word='aabbb',rows=cykTable(word);
  const frames=[
    ['单字符','单个 a 只能来自 A，单个 b 只能来自 B。空白位置暂时还没有计算。','每个输入字符先占一格'],
    ['长度 2','aa 只有 AA 这个组合，没有对应规则。ab 的 AB 同时来自 S 和 B，两者都必须留下。右侧的 bb 则由 A 的 BB 规则得到。','ab 能由 S 或 B 生成，不能二选一'],
    ['长度 3','以最右边的 bbb 为例，第一刀得到 B 与 A，没有 BA 规则。第二刀得到 A 与 B，所以加入 S 和 B。','同一格要试遍所有切点'],
    ['长度 4','右侧 abbb 可在 a 后切，也可在 abb 后切。两种切法分别用 a 与 bbb、abb 与 b，都能以 AB 合并。格里记一份 S 和一份 B，恢复树时两种切法要分开记。','两种不同切法都可给出 AB，分别保留见证'],
    ['顶格见证','顶格的 S 只能用 AB。第一刀的 A 与右侧 B 提供两棵子树，第四刀的 A 与最末 B 又提供一棵。第二刀左边为空，第三刀左边没有 A。所以 S 一共能得到三棵树。','紫色格给出第一刀，S 对应 2 + 1 = 3 棵树']
  ];
  return frames.map(([name,why,summary],level)=>{
    let art=text(30,21,'S → AB　　 A → BB | a　　 B → AB | b','input',19,630,'start');
    rows.forEach((items,j)=>items.forEach((cell,i)=>{
      const x=400+(i-(word.length-j-1)/2)*137,y=267-j*53;
      const label=Object.keys(cell).join(', ')||'∅';
      const active=j===level,used=level===4&&(j===0&&i===0||j===3&&i===1);
      art+=box(x,y,126,43,j>level?'·':label,used?'link':active?'focus':j>level?'quiet':label==='∅'?'stop':'input',21,active||used?2.6:1.3);
      if(j===0)art+=text(x,y+43,(i+1)+'　'+word[i],'quiet',19,570);
    }));
    return frame(name,svg(name,art+banner(summary,361),390),why);
  });
}

export function stackDemo(){
  const spec=[
    ['读入前',0,'每读一枚 a，增加一份待匹配的任务','Z 只用来标记栈底，当前还没有欠额。约定栈顶写在左边，读 a 将栈顶 X 替换为 AX。初态先检查第一枚必须是 a。'],
    ['压入',2,'两枚 a 都在等待各自的 b','栈的高度可以随输入增加，控制状态只需记住仍处在 a 段。把下一个 a 压入时，原来的两枚 A 仍在下面。'],
    ['换段',3,'遇到第一个 b，改为只弹不压','前三枚输入都已经消费。下一步读 b 时先检查栈顶，再把 A 换成空串并进入匹配态。换段后不能再读 a。'],
    ['弹出',5,'剩一枚 b，栈里也只欠一份','已经消费了 aaabb，净差是 1。若此处输入就结束，仍有 A 未配对，不能接受。若改成 a，阶段已经锁定，也不能退回。'],
    ['验收',6,'输入用完且栈顶回到 Z，才能接受','最后一个 b 恰好清掉剩下的 A。此时可沿只检查 Z 的空边进无出口终态。若输入还有一枚 b，终态无法读它，该路径仍失败。']
  ];
  return spec.map(([name,k,summary,why])=>{
    const word=[...'aaabbb'],stack='A'.repeat(k<=3?k:6-k)+'Z';
    let art=text(44,26,'输入带','input',19,600,'start')+row([...word,'□'],78,Array.from({length:7},(_,i)=>i===k?'trial':i<k?'focus':'quiet'),63,47,257,23)+arrow(68+k*63,143,68+k*63,104,'trial',2.5);
    art+=text(68+k*63,163,'待读','trial',17,640);
    art+=box(145,223,188,50,k>=4?'匹配态 r':'压栈态 p',k>=4?'link':'input',20)+text(275,223,'已读 '+k+' / 6','quiet',18,580,'start');
    art+=path('M578 25 V263 H747 V25','quiet',3);
    [...stack].reverse().forEach((s,j)=>art+=box(662,232-56*j,154,49,s,s==='Z'?'quiet':'input',24));
    const y=232-56*(stack.length-1);
    art+=arrow(537,y,578,y,'focus')+text(529,y,'栈顶','focus',18,620,'end');
    return frame(name,svg(name,art+banner(summary,310),340),why);
  });
}

export function pumpDemo(){
  const word=[...'aaaabbbbcccc'];
  return [
    ['选串',0,0,'初始计数均为 4','为了看清位置，图中令泵长 p 为 4。一般证明取三个长度都为 p 的块。后面用橙色框标记 vxy 可以占的范围，v 和 y 的具体长度由分解决定。'],
    ['块内部',0,4,'只碰 a，b 和 c 的数量都不会改变','若窗口在一段之内，删去 v 与 y 必减少该段的数量。窗口没有必要占满四格，只要它们合计非空就必有减少。'],
    ['穿过 a、b',2,4,'即使 a 与 b 同时变短，c 仍有 4 个','让 v 是一个 a、y 是一个 b，x 取中间的 ab。泵到零后 a 和 b 都变成三个，c 仍有四个。若只减少其中一种，同样失去三段等长。'],
    ['穿过 b、c',6,4,'从另一侧移动窗口，a 完全不受影响','跨越 b、c 时，删除操作仍保持余下字符的顺序。至少一个计数下降，a 原封不动。若窗口完全在 b 段或 c 段，同样有不动的一段。'],
    ['够不到两端',3,6,'同时碰到 a 和 c 至少要 6 格，超过上限 4','窗口若从最后一个 a 开始，到第一个 c 才结束，至少占一个 a、全部 p 个 b、一个 c，共 p 加 2 格。这个下界与具体取 4 无关，因此前面的分类已经穷尽所有合法窗口。']
  ].map(([name,start,len,summary,why],i)=>{
    const tone=i===4?'stop':'trial',w=58,left=52+start*w;
    let art=text(400,25,'a 的数量  =  b 的数量  =  c 的数量　　p = 4','input',20,600);
    art+=row(word,132,word.map((c,k)=>k>=start&&k<start+len?tone:({a:'input',b:'link',c:'focus'})[c]),w,57,400,25);
    for(const k of [4,8])art+=line(52+k*w,86,52+k*w,186,'quiet',1.2,true);
    if(len){
      art+=path(`M${left+3} 95v-18h${len*w-6}v18`,tone,2.5)+text(left+len*w/2,57,'v x y　·　'+len+' 格',tone,17,650);
    }
    for(let j=0;j<3;j++){
      const overlap=Math.max(0,Math.min(start+len,j*4+4)-Math.max(start,j*4));
      art+=text(168+j*232,201,overlap?'可能改变':'保持 4 个',overlap?tone:'focus',19,640);
    }
    return frame(name,svg(name,art+banner(summary,256,i===4?'stop':'focus'),287),why);
  });
}

export function tapeDemo(){
  const s=[
    ['验序','001112',0,'P₀','先排除段序错误','先做一趟只读扫描，检查块号从不下降，再回左端。输入 10 计数恰好满足等式，却不是合法的分段串，不能只配数。'],
    ['找 1','X01112',1,'A','第一个 0 记成 X，寻找一枚 1','把当前格的 0 改写为 X，头向右走一格。A 可以越过还没有处理的 0 和已标的 Y，遇到第一枚 1 就把它改成 Y。'],
    ['第一轮','X0Y112',1,'R','一枚 0 与一枚 1 配好，向左归位','进入 R 后越过左侧所有符号，直到看到空白才右移到 S。标记 X 和 Y 不会再参与配对。未标记数量由 2、3、1 变成 1、2、1。'],
    ['第二轮','XXYY12',2,'R','所有 0 都有配对，尚余 1 和 2','第二个 0 配掉第二枚 1。此后 S 首先看到的未标记字符是 1，说明左段已处理完，剩余 1 要与末段的 2 比较。'],
    ['第三轮','XXYYYZ',4,'R','剩余 1 与 2 配好，还要做末次检查','把剩余的 1 标 Y 后转到 C，找到第一枚 2 标 Z，退回左端。若还剩一枚 2 就不能直接接受。'],
    ['验收','XXYYYZ',6,'S','只剩工作符，S 读空白后进入接受态','S 略过所有 X、Y、Z，来到右侧空白。每轮擦去一个 1 和一个端点，差额一直为零，三种未配对计数最终也都归零。末次检查通过，接受。']
  ];
  return s.map(([name,w,k,state,summary,why])=>{
    const cells=['□',...w,'□'],at=k+1;
    const used=cells.map((v,i)=>i===at?'trial':/[XYZ]/.test(v)?'focus':v==='□'?'quiet':'input');
    let art=text(400,28,'输入　0ᵃ1ᵇ2ᶜ　　　要求　a + c = b','input',21,630)+row(cells,122,used,86,64,400,26);
    const x=400+(at-3.5)*86;
    art+=arrow(x,197,x,158,'trial',2.7)+text(x,217,state,'trial',22,660);
    const c=[0,1,2].map(v=>[...w].filter(z=>z===String(v)).length);
    art+=text(400,65,'未配对　　0 × '+c[0]+'　　　1 × '+c[1]+'　　　2 × '+c[2],'quiet',18);
    return frame(name,svg(name,art+banner(summary,272),304),why);
  });
}
