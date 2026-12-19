import {arrow,box,circle,curve,grid,head,line,loop,node,row,svg,text} from './draw.mjs';

function scene(title,body,h,min=540){
  return [title,svg(title,body,h,800,min)];
}
function table(title,values,widths,mark,spacing=45){
  const x=(800-widths.reduce((a,b)=>a+b,0))/2;
  return scene(title,grid(values,x,10,widths,spacing,(i,j)=>i===0?'input':mark(i,j)||'quiet'),spacing*values.length+20);
}
function route(){
  const p=[[48,264],[305,283],[288,165],[515,169],[424,42],[76,56]];
  const e=[[1,2,7,167,296],[1,3,9,159,201],[1,6,14,45,155],[2,3,10,321,223],[2,4,15,427,247],[3,4,11,402,147],[3,6,2,172,130],[4,5,6,489,90],[5,6,9,252,31]];
  let t='';
  for(const [i,j,d,x,y] of e){
    const hot=['13','36','56'].includes(''+i+j);
    t+=line(...p[i-1],...p[j-1],hot?'focus':'quiet',hot?4:1.8)+text(x,y,d,hot?'focus':'quiet',18);
  }
  p.forEach(([x,y],j)=>t+=node(x,y,j+1,[2,4].includes(j+1)?'input':'focus',false,22));
  t+=grid([['城市','最短距离'],[1,0],[2,7],[3,9],[6,11],[4,20],[5,20]],567,15,[83,125],43,(i,j)=>!i?'input':i===4||i===6?'focus':'quiet');
  return scene('从 1 到 5，先去 3 反而更快',t,336);
}
function simple(){
  let t='';
  const words=[['c',396,40],['ca',184,110,0],['ce',586,110,0],['cab',184,180,1],['ceb',502,180,2],['ced',670,180,2],['cabe',184,250,3],['cabed',184,320,6]];
  for(const [word,x,y,up] of words){
    if(up!=null)t+=arrow(words[up][1],words[up][2]+20,x,y-21,'quiet',1.7);
    t+=box(x,y,131,41,word,!up&&up!==0?'input':word[1]==='a'?'link':'focus',20);
  }
  t+=text(582,240,'ceb 的下一步只能去 c 或 e，','quiet',18)+text(582,268,'它们都在这条路径上。','quiet',18);
  return scene('每个非根节点都是一条可停下的简单路径',t,357);
}
function lines(){
  let t='';
  for(const shift of [0,400]){
    t+=line(shift+46,71,shift+343,292,'quiet',2.4)+line(shift+46,292,shift+343,71,'quiet',2.4);
    const h=shift?181.5:116;
    t+=line(shift+28,h,shift+365,h,shift?'trial':'focus',4);
    const delta=shift?0:65.5*297/221;
    for(const dx of new Set([delta,-delta]))t+=circle(shift+194.5+dx,h,6,shift?'trial':'focus',2,true);
  }
  t+=text(198,28,'第三条线切成三段','focus',20,650)+text(596,28,'第三条线经过已有交点','trial',20,650);
  t+=text(197,320,'4 + 3 = 7 个区域','focus',19)+text(597,320,'4 + 2 = 6 个区域','trial',19);
  return scene('两两相交仍可能三线共点',t,346);
}
function literal(){
  let t=arrow(12,60,74,60);
  for(let i=0;i<5;i++){
    const x=100+150*i;
    if(i<4)t+=arrow(x+25,60,x+124,60,'focus')+text(x+75,36,'abba'[i],'focus',20);
    const end=400+(x-400)*.09;
    t+=arrow(x,85,end,219,'quiet',1.7)+text([196,308,418,496,594][i],116,['b','a','a','b','a,b'][i],'quiet',18);
    t+=node(x,60,'q'+i,i===4?'focus':'input',i===4,25,18);
  }
  t+=node(400,247,'T','stop',false,30)+loop(400,253,'a,b','stop',true);
  return scene('只有 abba 恰好结束时才停在双圈',t,363);
}
function binary(){
  return table('四种计数任务，比较状态的更新方式',[
    ['已读前缀','0 的个数','1 的档位','长度档位','数值 mod 5'],
    ['λ',0,0,0,0],['1',0,1,1,1],['10',1,1,2,2],['101',1,2,3,0],['1010',2,2,4,0],['10100',3,2,5,0],['101000',4,2,'超长',0],['1010000','超量',2,'超长',0]],
    [166,139,139,148,169],(i,j)=>i===7&&[1,2].includes(j)?'focus':(i===8&&j===1)||(i>=7&&j===3)?'stop':j===4&&i>=3?'link':'');
}
function suffix(){
  return table('末尾保留了目标模式的多长前缀',[
    ['状态','记住的后缀','读 0','读 1','此刻能结束吗'],
    ['0','λ',0,1,'否'],['1','1',0,2,'否'],['2','11',3,2,'否'],['3','110',0,4,'否'],['4','1101',0,2,'是']],
    [94,203,114,114,225],(i,j)=>i===5&&j===3?'trial':i===5?'focus':i===3&&j===3?'link':'');
}
function guess(){
  let t=arrow(20,140,91,140,'input')+node(120,140,'s','input',false,27)+loop(120,140,'a,b');
  for(const [y,letter] of [[66,'a'],[216,'b']]){
    t+=arrow(147,140,281,y,'link')+text(208,(140+y)/2+(y>140?18:-16),letter,'link',18);
    t+=node(310,y,'A'+letter,'link')+arrow(338,y,462,y,'quiet')+text(400,y-22,'a,b','quiet',18);
    t+=node(490,y,'B'+letter,'link')+arrow(517,y,653,140,'focus')+text(595,(140+y)/2+(y>140?18:-16),letter,'focus',18);
  }
  t+=node(681,140,'f','focus',true)+loop(681,140,'a,b');
  return scene('猜一个位置，再隔一个字符检查同样的字母',t,265);
}
function subsets(){
  return table('从初始集合开始，只把真正到达的子集入表',[
    ['简称','NFA 状态号','读 0','读 1','含终态 1'],
    ['A','{0}','B','C','否'],['B','{0,1}','D','E','是'],['C','{1}','F','F','是'],['D','{0,1,2}','D','E','是'],['E','{1,2}','F','F','是'],['F','{2}','T','F','否'],['T','∅','T','T','否']],
    [107,214,116,116,181],(i,j)=>i===7?'stop':i===2&&[2,3].includes(j)?'trial':j===4&&[2,3,4,5].includes(i)?'focus':'');
}
function minimize(){
  return table('每一行必须和原先同组的行比较',[
    ['状态','读 0','读 1','原分组','后继分组','新分组'],
    ['q0','q1','q3','N','(N,N)','A'],['q1','q2','q4','N','(F,F)','B'],['q3','q2','q4','N','(F,F)','B'],
    ['q2','q1','q4','F','(N,F)','C'],['q4','q4','q4','F','(F,F)','D']],
    [106,101,101,128,168,132],(i,j)=>i===2||i===3?'focus':i===5&&j===4?'trial':i>=4&&j===3?'link':'');
}
function parity(){
  let t='';
  const xy=[[98,111],[294,111],[98,259],[294,259]];
  for(const [i,j,l] of [[0,1,'a'],[2,3,'a'],[0,2,'b'],[1,3,'b']]){
    const [x,y]=xy[i],[u,v]=xy[j],dx=i+1===j?29:0,dy=dx?0:29;
    t+=arrow(x+dx,y+dy,u-dx,v-dy,'link')+head(u,v,x+dx,y+dy,'link')+text((x+u)/2+(dx?0:22),(y+v)/2-(dx?19:0),l,'link',19);
  }
  t+=arrow(20,111,68,111)+arrow(361,183,430,183,'quiet',2.2);
  for(let i=0;i<4;i++)t+=node(...xy[i],['EE','OE','EO','OO'][i],i===2?'focus':'input',i===2,29,18);
  t+=node(506,183,'EE','input',false,29,18)+node(706,183,'EO','focus',true,29,18)+arrow(435,183,476,183);
  t+=curve(528,163,605,62,685,163,'link')+text(606,91,'B','link',19)+curve(685,204,605,305,528,204,'link')+text(606,277,'C','link',19);
  t+=loop(506,174,'A','input')+loop(706,174,'D','focus');
  t+=text(198,25,'先用两位奇偶记住历史','input',19,650)+text(612,25,'删去 OE 和 OO','input',19,650);
  return scene('每读 a 横向切换，每读 b 纵向切换',t,314);
}
function grammar(){
  let t=arrow(10,80,54,80,'quiet');
  for(let i=0;i<5;i++){
    const x=85+156*i;
    t+=node(x,80,'E'+i,i===4?'focus':'input',i===4,28,18)+node(x,231,'O'+i,'link',false,28,18);
    t+=arrow(x,109,x,202,'link')+head(x,202,x,109,'link')+text(x+21,155,'a','link',19);
    if(i<4)for(const y of [80,231])t+=arrow(x+29,y,x+126,y,'quiet')+text(x+78,y-21,'b','quiet',19);
  }
  for(const y of [80,231])t+=curve(731,y-15,823,y,731,y+15,'focus')+text(762,y-34,'b','focus',18);
  t+=text(395,292,'E 与 O 表示 a 的奇偶。最右一列把所有不少于 4 的 b 合并。','quiet',18);
  return scene('十个状态对应十个右线性文法变量',t,319);
}
function product(){
  return table('每行同时更新两个状态，再对照最后两列',[
    ['状态对','读 0','读 1','没有 00','结尾是 01'],
    ['AX','BY','AX','是','否'],['BY','CY','AZ','是','否'],['AZ','BY','AX','是','是'],
    ['CY','CY','CZ','否','否'],['CZ','CY','CX','否','是'],['CX','CY','CX','否','否']],
    [141,117,117,167,199],(i,j)=>i===3?'focus':i===5?'trial':j===0?'link':'');
}
function phase(){
  let t='';
  for(const [i,seq,sel] of [[0,'ababababaaa',[1,2]],[1,'abababaaa',[]],[2,'aabababaaa',[0,1]]]){
    const y=67+i*102;
    t+=row([...seq],y,[...seq].map((ch,j)=>sel.includes(j)?(i===2?'stop':'trial'):j<seq.length-3?'input':'focus'),47,45,423,20);
  }
  t+=text(416,22,'p = 3，起点有四个 ab，末尾有三个 a','input',18);
  t+=text(416,123,'删掉第 2、3 位的 ba，剩下三个 ab','trial',18);
  t+=text(416,225,'只删掉第 2 位的 b，开头出现 aa','stop',18);
  return scene('泵段可以从 b 起步，不能只检查整块 ab',t,306,800,495);
}
function divide(){
  return table('取泵长 p = 3，将起始分子和分母都设成 4',[
    ['删去长度 d','删去前','删去后','是否仍为整数'],
    ['1','4 / 4','3 / 4','否'],['2','4 / 4','2 / 4','否'],['3','4 / 4','1 / 4','否'],
    ['3，若只用 3','3 / 3','0 / 3','是，反证失败']],
    [191,140,140,256],(i,j)=>i===4?'stop':j===2?'focus':'');
}
function balance(){
  return table('余额是已读前缀里 a 的个数减去 b 的个数',[
    ['输入','读前','第一位','第二位','第三位','第四位','合法'],
    ['aabb',0,1,2,1,0,'是'],['abab',0,1,0,1,0,'是'],['abba',0,1,0,'−1',0,'否']],
    [119,81,105,105,105,105,100],(i,j)=>i===3&&[4,6].includes(j)?'stop':i!==3&&j===6?'focus':'');
}
function trees(){
  const groups=[
    [[190,36,'S'],[95,125,'a',0],[190,125,'a',0],[285,125,'B',0],[285,214,'b',3]],
    [[585,36,'S'],[502,125,'A',0],[669,125,'B',0],[459,214,'A',1],[558,214,'a',1],[669,214,'b',2],[459,303,'a',3]]];
  let t='';
  for(const group of groups){
    for(const [x,y,,j] of group)if(j!=null)t+=line(group[j][0],group[j][1],x,y,'quiet');
    for(const [x,y,name] of group)t+=node(x,y,name,name.toLowerCase()===name?'focus':'input',false,22,19);
  }
  t+=text(189,286,'根直接产生 a、a、B','input',18)+line(369,20,369,327,'quiet',1,true);
  return scene('两棵树都读出 aab，根的孩子不同',t,346);
}
function parse(){
  let t=grid([['未读输入','待展开变量','动作'],['abcc','S','S → aS'],['bcc','S','S → bSS'],['cc','SS','S → c'],['c','S','S → c'],['λ','λ','成功结束']],24,12,[214,238,296],44,(i,j)=>i===0?'input':i===5?'focus':i===3&&j===1?'trial':'quiet');
  t+=text(400,305,'读 b 的一步用两个 S 替换一个 S，仍需两个 c 才能结束。','quiet',18);
  return scene('简单文法中，每一行只读一个字符',t,336);
}
function halt(){
  const t=box(401,37,252,46,'把 d 的两份副本交给 H','input',19)+arrow(401,61,401,92,'input')+
    box(401,124,289,60,['预测 H(d,d)','D 在 d 上会停吗？'],'link',18)+arrow(320,155,195,204,'quiet')+arrow(481,155,606,204,'quiet')+
    box(195,235,318,60,['H 说会停','D 进入无限循环'],'trial',18)+box(606,235,318,60,['H 说不停','D 立即停机'],'trial',18)+
    text(401,305,'每种返回值都让 D 的实际行为与预测相反。','stop',19,620);
  return scene('d 是 D 自己的编码，左右两个分支都矛盾',t,336);
}
export const exampleArt={route,simple,lines,literal,binary,suffix,guess,subsets,minimize,parity,grammar,product,phase,divide,balance,trees,parse,halt};
