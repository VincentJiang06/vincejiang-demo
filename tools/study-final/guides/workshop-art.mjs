import {aiWorkshopArt} from './ai-workshop-art.mjs';
import {theoryWorkshopArt} from './theory-workshop-art.mjs';
import {osWorkshopArt} from './os-workshop-art.mjs';
import {svg,text,box,arrow,line,banner,node,loop,curve,rectangle,row,grid,path,head} from './draw.mjs';

const art={};
export function illustration(code,key){
  if(code==='3150')return osWorkshopArt(key);
  if(code==='3230')return aiWorkshopArt(key);
  if(code==='3130')return art[key]?.()||theoryWorkshopArt(key);
}

const theory=(key,title,draw,h,min=545)=>{
  art[key]=()=>[title,svg(title,draw(),h,800,min)];
};
const palette=['quiet','input','link','focus'];
theory('t01','同样提高 5 分，哪一项改变总评最多',()=>{
  let s='';
  for(const [i,k] of ['作业','Quiz','期中','期末'].entries()){
    const y=34+i*48;
    s+=text(86,y,k,'quiet')+rectangle(148,y-16,(i+1)*114,32,palette[i])+text(148+57*(i+1),y,(i+1)*10+'%',palette[i],18)+text(676,y,'+'+((i+1)*.5).toFixed(1)+' 分',palette[i],19);
  }
  return s+banner('期末成绩提高 5 分，折合总评提高 5 × 0.4 = 2 分',240);
},274);
theory('t02-1','四种归属中，只有同时属于 A 和 B 的一格被排除',()=>{
  const regions=['两个都缺','缺 B','缺 A','都属于'];
  return grid([['','不在 A','在 A'],['不在 B',...regions.slice(0,2)],['在 B',...regions.slice(2)]],91,9,[154,232,232],61,(i,j)=>!i||!j?'input':i+j===4?'quiet':'focus')+
    banner('标出的三格 = 不在 A 的一列 ∪ 不在 B 的一行',231);
},266);
theory('t02-2','结束规则确定起点，递归确定间距',()=>{
  let s='';
  for(const [i,n] of [4,6,8].entries()){
    const y=36+59*i;
    s+=text(106,y,'递归 '+i+' 次','quiet',19);
    for(let j=0;j<n;j++)s+=box(230+j*61,y,55,40,'a',j<2*i?'focus':'input');
    s+=text(725,y,'n = '+n,'link',19);
  }
  return s+banner('每次在最左端增加两个 a，最右端的四个 a 始终保留',217);
},253);
theory('t02-3','每读一个 a 就换组，b 不改变奇偶性',()=>arrow(92,115,190,115)+
  node(226,115,'E','input',false,34)+node(572,115,'O','focus',true,34)+
  curve(257,101,399,18,541,101,'link')+text(399,37,'a','link')+
  curve(541,129,399,213,257,129,'link')+text(399,192,'a','link')+
  loop(226,105,'b')+loop(572,105,'b')+text(226,173,'q₀、q₂')+text(572,173,'q₁、q₃')+
  banner('b a b a a     →     E → E → O → O → E → O',246),281);
theory('t02-4','b 可以结束 ab，也可以继续等 c',()=>arrow(34,108,113,108)+
  node(145,108,'s','focus',true)+node(399,108,'u','input')+node(657,108,'v','link')+
  curve(172,98,270,25,372,98,'input')+text(272,38,'a','input')+
  curve(372,119,270,185,172,119,'focus')+text(272,173,'b','focus')+
  arrow(428,108,626,108,'link')+text(529,86,'b','link')+
  curve(640,132,395,350,156,134,'link')+text(400,213,'c','link')+
  banner('初态 s 也是终态，走零个块时接受空串',286),320);
theory('t05-1','泵长取 3 时，先把待补的 12 个 a 标出来',()=>{
  let s='';
  for(const [i,label] of ['原先总长','泵后总长','目标末段'].entries()){
    const y=36+58*i;
    s+=text(83,y,label,'quiet',18);
    const segments=[[[6,'input'],[6,'link']],[[6,'input'],[12,'focus'],[6,'link']],[[24,'quiet']]][i];
    let x=160;
    for(const [n,tone] of segments){
      s+=rectangle(x,y-20,n*25-3,40,tone)+text(x+n*12.5,y,n===12?'增加 12':n,tone);
      x+=n*25;
    }
  }
  return s+banner('每次补 2 个，需要增加 6 份。连原来那份共 7 份。',217);
},250);
theory('t05-2','同一个 abc 能从两条路径生成',()=>box(76,105,68,43,'S')+
  arrow(113,93,201,47)+arrow(113,117,201,161)+box(258,44,106,46,'EC','link')+box(258,166,106,46,'AFC','trial')+
  arrow(313,44,395,44)+arrow(313,166,395,166)+box(487,44,180,46,'ab · c','link')+box(487,166,180,46,'a · bc · λ','trial')+
  arrow(580,46,657,93)+arrow(580,164,657,117)+box(713,105,102,46,'abc','focus')+
  banner('两条最左推导在第一步就分开，构成同一串的两棵树',229),262);
theory('t05-3','每多决定一个 a，右边就记下两个 B',()=>{
  let s='';
  for(const [i,word] of ['aaCBBB','aaaCBBBBB','aaabbbbbb'].entries()){
    s+=text(100,34+i*58,['强制开头','递归一次','结束'][i],'quiet');
    for(let j=0;j<word.length;j++){
      const k=word[j];s+=box(212+j*62,34+i*58,56,42,k,k==='C'?'focus':k==='a'?'input':'link');
    }
  }
  return s+banner('最多保留一个能再次产生 a 的 C。B 只能变成 b。',213);
},249);
theory('t05-4','可达的 B 和 C 为什么都无法终结',()=>node(116,97,'S','input')+node(392,48,'A','focus')+
  node(392,160,'B','trial')+node(664,160,'C','trial')+arrow(145,91,362,51,'focus')+text(232,46,'aA','focus')+
  arrow(144,104,363,155,'trial')+text(240,159,'aBB','trial')+
  arrow(422,48,595,48,'focus')+box(666,48,135,43,'aa','focus')+
  curve(418,150,527,78,638,150,'trial')+text(528,95,'bbC','trial')+
  curve(638,170,530,229,418,170,'trial')+text(528,218,'B','trial')+
  banner('追踪尚未消去的变量。B 还能走 bB 自环，从这组变量始终出不去。',270),305);


theory('t06-1','左侧都是 ab，过了 c 后依次要匹配 b、a',()=>{
  let s='';
  const rows=[['ba','都匹配','拒绝'],['aa','第一位不同','接受'],['baa','多读一个 a','接受'],['b','栈中还剩 a','接受']];
  for(const [i,[right,why,answer]] of rows.entries()){
    const y=33+i*55;
    s+=row(['a','b','c'],y,['input','input','quiet'],46,38,104);
    for(const [j,v] of [...right].entries()){
      const match='ba'[j]===v;
      s+=box(246+j*46,y,42,38,v,match?'link':'trial',19);
    }
    if(i===3)s+=box(292,y,42,38,'–','trial',19);
    s+=text(496,y,why,'quiet',18)+box(697,y,130,37,answer,i?'focus':'quiet',18);
  }
  return s+banner('猜测左侧更长时，只有输入已读完的分支才可能接受',265);
},300);
theory('t06-2','把栈中第一个 S 展开，终结符再与输入逐个配对',()=>{
  const rows=[['','aSbS'],['a','SbS'],['a','bS'],['ab','S'],['ab','bSaS']];
  let s=text(190,25,'已读前缀','link')+text(463,25,'待匹配栈顶 → 栈底','input');
  for(const [i,[seen,stack]] of rows.entries()){
    const y=72+i*48;
    s+=text(225,y,seen||'λ','link',20,600,'end')+line(257,y-21,257,y+21);
    for(const [j,k] of [...stack,'Z'].entries())s+=box(302+70*j,y,64,39,k,j===0?'focus':k==='Z'?'quiet':'input');
    s+=text(708,y,['展开','匹配','取空','匹配','展开'][i],'quiet',18);
  }
  return s+banner('读完 ab 后，栈顶的 S 可以再生成 ba。',319);
},354);
function balance(word,heights,marks,explain){
  let s='';
  for(const [i,k] of ['λ',...word].entries()){
    const x=70+110*i;
    s+=text(x,21,k,'input',21)+text(x,214,marks[i],'quiet',18);
    s+=box(x,180,76,27,'Z','quiet',16);
    for(let j=0;j<heights[i];j++)s+=box(x,150-30*j,76,27,'X','link',16);
    if(i)s+=arrow(x-68,120,x-45,120);
  }
  return s+banner(explain,256);
}
theory('t06-3','aabbbb 的最后两个 b 只换状态',()=>balance('aabbbb',[0,1,2,1,0,0,0],['A','A','A','B','B','E₁','E₂'],'前两个 b 各弹一枚 X。到 E₂ 后若再读 b 就越过上界。'),290);
theory('t06-4','泵长为 4 的窗口越不过整个 b 段',()=>{
  let s='';
  for(let i=0;i<12;i++)s+=box(70+60*i,103,55,44,'abc'[Math.floor(i/4)],['input','link','trial'][Math.floor(i/4)],20);
  for(const [i,x] of [162,402].entries()){
    const y=i?154:53;
    s+=line(x,y,x+236,y,'focus',3)+line(x,y-9,x,y+9,'focus')+line(x+236,y-9,x+236,y+9,'focus')+text(x+118,i?181:23,'可见 '+(i?'b、c':'a、b'),'focus');
  }
  return s+banner('同时碰到 a 和 c 至少需要 1 + 4 + 1 = 6 个位置。',237);
},270);
theory('t06-5','aaabbb 的第一个 a 不压栈，最后一个 b 不再弹栈',()=>balance('aaabbb',[0,0,1,2,1,0,0],['I','A','A','A','B','B','B'],'读完 aaabb 已满足上界。再读一个 b 也不改变结果。'),290);
theory('t07-1','把向右跳三格拆成三步',()=>{
  let s='';
  for(const [i,name] of ['原状态 q','还差 2 格','还差 1 格','目标状态 q′'].entries()){
    const y=34+i*54;
    s+=text(123,y,name,i===3?'focus':'quiet')+row([i?'b':'a','x','y','z'],y,[0,1,2,3].map(j=>i===j?'focus':i&&j===0?'link':'quiet'),94,39,460);
  }
  return s+banner('高亮格为头位置。只改第一格的 a，途中的 x、y 都原样写回。',257);
},294);
theory('t07-4','假定每一行都是一个候选语言',()=>{
  const bits=[[1,0,1,0],[1,1,0,1],[0,1,0,0],[1,0,0,1]];
  const diagonal=bits.map((r,j)=>1-r[j]);
  return grid([['语言','w₀','w₁','w₂','w₃','…'],...bits.map((r,i)=>['L'+i,...r,'…']),['D',...diagonal,'…']],73,5,[112,113,113,113,113,90],42,
    (i,j)=>!i||!j?'input':i===5?'focus':i===j?'trial':'quiet')+
    banner('D 在第 i 列专门与第 i 行相反。有限小表只画出无限表的开头。',291);
},325);
theory('tm-1','两个状态的 NFA 并不总能到达四个子集',()=>arrow(38,72,116,72)+
  box(191,72,142,44,'{s}','input')+arrow(267,72,443,72,'link')+text(351,50,'a、b','link')+
  box(522,72,144,44,'{t}','focus')+path('M596 59 C715 4 715 140 596 85','link')+
  head(715,140,596,85,'link')+text(728,72,'a、b','link')+
  box(191,164,142,43,'∅','quiet')+box(522,164,144,43,'{s,t}','quiet')+text(353,164,'不可达','quiet')+
  banner('s 读任意字符去 t，t 始终自环。幂集有四个成员，实际只到两个。',230),265);
theory('tm-2','Q2(c) · 三态 NFA 只收 a、ab、bb',()=>arrow(42,122,105,122)+node(140,122,'s','input')+
  node(404,122,'u','link')+node(667,122,'f','focus',true)+arrow(170,122,373,122,'link')+text(271,98,'a、b','link')+
  arrow(435,122,636,122,'link')+text(535,98,'b','link')+
  curve(163,102,400,-26,644,102,'focus')+text(401,18,'a','focus')+
  banner('终态 f 没有出边。直达只读 a，绕经 u 时最后一步必须读 b。',198),232);
theory('tm-3','总长度为偶数时，分界线只需决定是否放 ab',()=>{
  let s='';
  for(const [i,labels] of [['aa','λ','bb'],['aa','ab','bb']].entries()){
    const y=47+i*75;
    s+=text(91,y,i?'奇 + 奇':'偶 + 偶','quiet');
    for(const [j,k] of labels.entries())s+=box(215+117*j,y,110,48,k,['input','focus','link'][j]);
    s+=arrow(516,y,573,y)+box(668,y,171,45,i?'aaabbb':'aabb','quiet');
  }
  return s+banner('左右可以各重复任意个整对。中间可选的一对保证所有 a 仍在 b 前。',201);
},236);
theory('tm-4','把第一次出现 b 之前的一个 a 泵掉',()=>{
  let s='';
  for(const [i,word] of ['aaabaaab','aabaaab'].entries()){
    const y=42+i*82;
    s+=text(95,y,i?'泵掉一位':'p = 3','quiet');
    for(const [j,v] of [...word].entries())s+=box(210+j*71,y,66,45,v,v==='b'?'focus':j<word.indexOf('b')?'input':'link',21);
  }
  return s+banner('每个副本都必须以 b 结尾。泵后两个 b 前的 a 分别是 2 个和 3 个。',202);
},237);
const binaryTree=(cx,root,left,right,tone)=>{
  let s=line(cx,51,cx-74,98,tone)+line(cx,51,cx+74,98,tone)+box(cx,32,93,38,root,tone);
  for(const [i,[k,word]] of [left,right].entries()){
    const x=cx+148*i-74;
    s+=box(x,107,96,38,k,tone);
    for(const [j,character] of [...word].entries()){
      const leaf=x+57*(j-(word.length-1)/2);
      s+=line(x,126,leaf,163,tone)+box(leaf,184,48,42,character,'focus');
    }
  }
  return s;
};
theory('tm-5','两个最短串只交换了 A、B 的位置',()=>binaryTree(207,'S',['A','b'],['B','aa'],'input')+
  binaryTree(593,'S',['B','aa'],['A','b'],'link')+banner('按叶子从左到右读。A 至少贡献 1 位，B 至少贡献 2 位。',253),286);
theory('tm-5d','起点必须保留 A 消失后的两个选择',()=>box(124,100,169,46,'S → AB','input')+
  arrow(212,100,322,100)+text(263,74,'省去 A')+box(407,100,157,46,'S → B','trial')+
  arrow(490,94,579,49)+arrow(490,106,579,150)+box(668,47,168,44,'S → b','focus')+box(668,154,169,45,'S → TₐV','focus')+
  banner('单位规则消去后，b 与 abb 都仍可直接从 S 的新分支得到。',219),252);
theory('t08-1','CYK · 哪次切分让 cab 得到起点 S',()=>{
  const s=box(400,33,160,43,'cab · S','focus')+box(291,112,173,44,'ca · ∅','quiet')+box(509,112,173,44,'ab · X','link')+
    box(182,191,170,42,'c · T','input')+box(400,191,170,42,'a · A','input')+box(618,191,170,42,'b · B','input');
  return curve(182,168,96,31,318,33,'focus')+arrow(507,88,455,55,'focus')+arrow(401,168,471,137,'link')+arrow(618,168,550,137,'link')+s+
    banner('从 c 和 ab 合并，用 S → TX。另一个切口的 ca 格为空。',259);
},294);
theory('t08-2','001111 · 栈中 X 的数量先加二，再减一',()=>balance('001111',[0,2,4,3,2,1,0],['P','P','P','Q','Q','Q','Q → F'],'剩一个 X 时还差一个 1。见底后才能空移到 F。'),290);
