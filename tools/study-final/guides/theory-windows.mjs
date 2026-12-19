import {banner,box,frame,line,path,row,svg,text} from './draw.mjs';

// Each colored cell is v or y. These examples use one-letter pieces or a
// single empty one. The proof below the graphic handles every length/split.
function windowFrame(name,runs,start,end,i,summary,why){
  const pieces=runs.map(([c,n])=>c.repeat(n)).join('');
  const single=start===end;
  const out=pieces.slice(0,start)+pieces[start].repeat(i)+pieces.slice(start+1,single?start+1:end)+
    (single?'':pieces[end].repeat(i))+pieces.slice(end+1);
  const width=Math.min(56,675/Math.max(out.length,pieces.length));
  const x=j=>435+(j-pieces.length/2)*width;
  const colors=Array.from(pieces,(_,j)=>j===start||j===end?'trial':j>start&&j<end?'link':'quiet');
  const painted=Array.from(out,(_,j)=>j>=start&&j<start+i||(!single&&j>=end+i-1&&j<end+2*i-1)?'trial':'input');
  let b=text(36,95,'原串','quiet',18,620,'start')+row([...pieces],95,colors,width,44,435,21);
  const left=x(start)+2,right=x(end+1)-2;
  const labelX=Math.min(679,Math.max(171,(left+right)/2));
  b+=path(`M${left} 65v-16H${right}v16`,'trial',2.1)+text(labelX,26,'|vxy| = '+(end-start+1)+'，上限 4','trial',18,640);
  b+=text(36,186,'i = '+i,'stop',18,620,'start')+row([...out],186,painted,width,44,435,21);
  b+=text(435,140,single?'橙色一格为 v，令 x 和 y 为空':'两枚橙色字符分别为 v 和 y，中间部分是 x','quiet',16);
  b+=banner(summary,250,name==='多一份还不够'?'focus':'stop');
  return frame(name,svg(name,b,282),why);
}

function repeatedEndpoint(label='两端同长'){
  return windowFrame(label,[['a',4],['b',8],['a',4]],3,6,0,'中间还有 7 个 b，右端有 4 个 a，左端却只剩 3 个',
    '取泵长 4 示意，窗口可以越过 a 和 b 的边界。无论怎样删除，至少一端保持原长，中间一段也不会消失。若删除后仍合法，未变的那端就锁定了全部三段的长度，和总长严格减少矛盾。');
}

export function pumpingFrames(){
  const bounds=[['a',4],['b',5],['c',4]],ordered=[['0',4],['1',5],['2',6]];
  const balances=[['b',4],['a',4],['b',4]];
  return {
    'F25-3':[
      frame('平方差',squares(),'以 $p=4$ 演示。如果删去一个 b 或更多，剩下的 b 至多三个。即使把四格删除额度都给 a，a 仍至少有十二个，超过允许的九个。若一个 b 也没有删，a 就得仍有十六个，但删除操作一定让它变少。'),
      frame('质数长度',primes(),'这里 $q=7$，原串由七格组成。若泵段总长度为 $d=2$，取 $i=8$ 就额外多了七份。每一份多两个 a，总长度变成 $7+7\\times2=21$。图中只按数量重新分组，实际复制仍发生在 v 与 y 各自的位置。')
    ],
    'F24-4':[
      windowFrame('(1) 含 a',bounds,3,4,2,'a 从 4 个增至 5 个，c 仍只有 4 个，违反 n ≤ k',
        '示例中 v 是最后一个 a，y 是第一个 b。二者一起复制时 j 也会增大，但限制 a 的是 c 的数目。中段有五个字符，长度为四的窗口一旦碰到 a 就必然碰不到 c。'),
      windowFrame('(1) 含 c',bounds,8,9,0,'c 只剩 3 个，a 仍有 4 个，违反 n ≤ k',
        '若被泵部分含 c，就删除 v、y。窗口即使也碰到 b，仍然够不到 a。这里 k 下降，n 不变，于是 $n\\le k$ 失效。'),
      windowFrame('(1) 只有 b',bounds,6,6,0,'a、b 都变成 4 个，严格不等号 n < j 失效',
        '当被泵的字符只剩 b，至少会删掉一个 b。中段原来只比左边多一个，所以删一枚已经足够。'),
      repeatedEndpoint('(2) 固定两端')
    ],
    'F23-6':[
      repeatedEndpoint('(a) 固定比例'),
      windowFrame('(b) 含 0',ordered,3,4,2,'两端长 5 和 6，中间放不下另一个严格介于其间的整数',
        '只要零的数目增加，首段至少有五个，尾段仍然只有六个。此时中段的变化量无关紧要，因为能放置它的整数位置已经消失。'),
      windowFrame('(b) 含 2',ordered,8,9,0,'两端长 4 和 5，中段同样没有可用的整数长度',
        '泵掉一个或更多的 2，首段却完全不动。本例中段也少一枚，三段变成 4、4、5，首段和中段相等。若中段没变，得到 4、5、5，改为中段和末段相等。'),
      windowFrame('(b) 只有 1',ordered,7,7,0,'中段至多剩下 4 个，已经不比首段长',
        '还要检查两端都不动的情况。此时被泵部分非空，删掉它必然让中段长度降至四或更小。')
    ],
    'F22-4':[
      frame('回文与等量',filter(),'先与 $a^*b^*a^*$ 求交，迫使 b 连成一段。只要有 b，回文就把两侧的 a 一一配上，等量条件再把 b 的数量定为两端之和。没有 b 时只能是空串。'),
      repeatedEndpoint('再用泵引理')
    ],
    'F21-4':[
      frame('前后两处边界',prefix(),'在 $b^ia^jb^k$ 中，从左往右，最危险的非空 a 段前缀停在最后一个 a 处。从右往左，最危险的相应后缀停在第一个 a 处。前缀要求 $i\\ge j$，后缀要求 $k\\ge j$。'),
      windowFrame('含 a',balances,3,4,2,'中段有 5 个 a，右端只有 4 个 b，后缀不合格',
        '这里即使左端同步增长，仍有右端无法跟上。若窗口在另一侧，左右互换，失效的便是前缀要求。'),
      windowFrame('只有 b',balances,10,10,0,'后缀 aaaabbb 中，a 比 b 多一个',
        '删去一端的 b，中央的 a 仍有四个。变短的那端若在左边就检查前缀，若在右边就检查后缀。')
    ],
    'Sp08-2':[
      windowFrame('同一块',Array.from('abcd',c=>[c,4]),1,3,0,'a 从 4 个减到 2 个，c 没变，第一对相等被破坏',
        '图中第一枚橙色 a 是 v，第二枚橙色 a 是 y。即使只删一枚，距离它隔着整段 b 的那枚 c 也不可能被同步删除。'),
      windowFrame('跨相邻块',Array.from('abcd',c=>[c,4]),6,9,0,'b 和 c 各少一个，d 和 a 仍分别有 4 个，两对都失衡',
        '任何长度至多为四的窗口最多碰相邻两段，而配对关系隔了一整段。即使 v 或 y 自己跨越块界，删除也不打乱剩余字符的次序。')
    ],
    'Sp08-3':[
      windowFrame('多一份还不够',Array.from('abc',c=>[c,4]),6,6,2,'最大长度 5，最小长度 4，差 1 仍在容差内',
        '这个合法分解说明把次数固定为 2 并不稳妥。只泵一个字符时，三段的长度依旧足够接近。'),
      windowFrame('试五份',Array.from('abc',c=>[c,4]),6,6,5,'最大长度 8，最小长度 4，差 4 已经越界',
        '泵成五份相当于额外加了四份。非空条件保证至少一种字符增加四个，而窗口长度又保证至少一种字符不动。')
    ]
  };
}
function squares(){
  let b=text(400,25,'p = 4　　原串有 16 个 a、4 个 b','input',20);
  for(const [i,label,count,tone] of [[0,'原来',16,'input'],[1,'至少剩下',12,'trial'],[2,'最多容纳',9,'focus']]){
    const y=80+66*i;
    b+=text(122,y,label,'quiet',18,600,'end');
    for(let k=0;k<16;k++)b+=box(156+37*k,y,32,39,k<count?'a':'',k<count?tone:'quiet',19);
    b+=text(758,y,count,tone,20,650);
  }
  b+=line(469,126,469,240,'link',1.6,true)+banner('删一枚 b 后就要求至多 3² = 9 个 a，窗口却只能删去至多 4 个字符',276,'stop');
  return svg('平方数的间距大于删除上限',b,308);
}
function primes(){
  let b='';
  for(let i=0;i<7;i++){
    const x=136+i*88;
    b+=text(x,26,'第 '+(i+1)+' 组','quiet',16,580);
    for(let j=0;j<3;j++)b+=box(x,69+53*j,70,44,'a',j?'trial':'input',22);
  }
  b+=text(400,222,'蓝色共 7 个原字符，橙色为 7 份额外复制，每份 2 个','quiet',18);
  return svg('七个原字符与十四个新增字符',b+banner('21 = 7 × 3　　两个因子都大于 1，长度不再是质数',275,'stop'),306);
}
function filter(){
  const word=Array.from('aabbbbaa');
  let b=row(word,110,word.map(c=>c==='a'?'link':'input'),78,52);
  b+=path('M91 73V53H242V73 M558 73V53H709V73','link',2.4)+text(400,53,'回文，左右各 2 枚 a','link',19);
  b+=path('M247 148V169H553V148','input',2.4)+text(400,201,'等量，中央有 2 + 2 = 4 枚 b','input',19);
  return svg('回文与等量分别确定两端和中段',b+banner('一般地，两端各 n 个 a，中央就有 2n 个 b',254),285);
}
function prefix(){
  const word=Array.from('bbbbaaaabbbb');
  let b=row(word,125,word.map(c=>c==='a'?'link':'input'),57,52);
  b+=path('M60 86V59H512V86','focus',2.4)+text(286,29,'从左读，i ≥ j','focus',19);
  b+=path('M288 164V191H740V164','trial',2.4)+text(514,218,'从右读，k ≥ j','trial',19);
  return svg('最紧的前缀与后缀',b+banner('同一段 a 同时受到左右两端的限制',268),300);
}
