import {svg,text,arrow,line,box,circle,node,path,rectangle,banner,grid} from './draw.mjs';
import {dot,plus,cross,doubleArrow} from './ai-diagrams.mjs';

// All drawings use the course reader's semantic colours and can be cloned in its zoom viewer.
const art=new Map();
export const aiWorkshopArt=key=>art.get(key)?.();
const W=700;
function lesson(key,title,end,draw,foot){
  art.set(key,()=>[title,svg(title,draw()+banner(foot,end+34,'focus',W),end+67,W,490)]);
}

lesson('t01-ols','沿列乘上参数，再沿行把三项相加',220,()=>{
  const cols=[['截距 3',3,3,3],['−1 × x₁',0,'−1',0],['−2 × x₂','−2',0,0],['预测',1,2,3]];
  let s=text(70,26,'样本','quiet');
  for(const [i,x] of [190,334,478,620].entries()){
    const [head,...vals]=cols[i];
    const t=['input','link','trial','focus'][i];
    s+=text(x,26,head,t,20,650);
    for(const [j,n] of vals.entries()){
      const y=77+52*j;
      s+=box(x,y,97,43,n,n===0?'quiet':t,22);
      if(!i)s+=text(70,y,['(0, 1)','(1, 0)','(0, 0)'][j],'quiet',20);
      else s+=text(x-71,y,i===3?'=':'+','quiet',22);
    }
  }
  return s;
},'第三行只剩截距。第一行减去 2，第二行减去 1，三行都与标签吻合。');

lesson('t01-risk','固定测试位置，两种预测与平均预测都相差 2',243,()=>{
  const X=v=>68+141*(v-2);
  let s=arrow(28,115,672,115,'quiet',1.8);
  for(const n of [2,3,4,5,6]){
    const t=n===3?'trial':n===4?'focus':n===5?'quiet':'input';
    s+=line(X(n),108,X(n),122,t,2)+text(X(n),139,n,t,19);
    if(n!==5)s+=dot(X(n),115,t,6)+text(X(n),83,{2:'预测 2',3:'真实均值',4:'平均预测',6:'预测 6'}[n],t,19,640);
  }
  for(const n of [2,4])s+=doubleArrow(X(n),49,X(n+2),49,'input')+text(X(n+1),23,'距均值 2','input');
  s+=doubleArrow(X(3),162,X(4),162,'trial')+text((X(3)+X(4))/2,185,'偏差 1','trial');
  return s+text(350,222,'两种预测的条件均方误差　2 = 1² + 1　　 10 = 3² + 1','quiet',19);
},'均方误差 6 = 偏差平方 1 + 预测方差 4 + 噪声方差 1。');

lesson('t02-step','纵轴每向下一格，损失缩小到原来的十分之一',332,()=>{
  const X=t=>99+132*t,Y=v=>58+46*(2-Math.log10(v));
  let s=text(77,21,'损失 x²','quiet',18)+text(300,22,'α = 1，参数来回换号','trial',19)+text(557,22,'α = 0.4，损失每次 × 0.04','focus',18);
  for(const k of [100,10,1,.1,.01,.001]){
    const y=Y(k),t=k===.01?'link':'quiet';
    s+=text(66,y,k,t,17,600,'end')+line(79,y,562,y,t,k===.01?2.5:1,true);
  }
  s+=text(616,Y(.01),'容差','link',19)+text(600,Y(100),'100','trial',19);
  const vals=[100,4,.16,.0064];
  for(const [i,n] of vals.entries()){
    const x=X(i);
    s+=text(x,315,i?'第 '+i+' 步':'起点','quiet',18);
    if(i)s+=line(X(i-1),Y(vals[i-1]),x,Y(n),'focus',3.5)+line(X(i-1),Y(100),x,Y(100),'trial',3.5)
      +text(x+32,Y(n)+(i===3?11:-7),n,'focus',19,650,'start');
    s+=dot(x,Y(100),'trial',5)+dot(x,Y(n),'focus',5);
  }
  return s;
},'第 2 步仍有 0.16，第 3 步才降到 0.0064。此时参数为 0.08。');

lesson('t02-code','同时从旧点求导，参数之和 a + b 保持不变',237,()=>{
  let s=box(96,103,151,82,['旧点 (3, 1)','a − b = 2'],'input',19);
  for(const [i,key] of ['a','b'].entries()){
    const y=51+i*105;
    s+=arrow(175,89+28*i,217,y,'input')+
      box(333,y,224,68,['对 '+key+' 的偏导',i?'−2 × 2 = −4':'2 × 2 = 4'],'link',19)+
      arrow(449,y,488,y,'link')+
      box(585,y,184,68,[i?'1 + 0.4':'3 − 0.4',i?'b′ = 1.4':'a′ = 2.6'],'focus',20);
  }
  return s+text(350,216,'同步更新　2.6 + 1.4 = 4　　　先改 a 再算 b　2.6 + 1.32 = 3.92','trial',18);
},'两个偏导互为相反数。若更新后参数和变了，就要检查求导时用了哪个点。');

lesson('t02-six','零权重时，正负样本的特征和怎样决定梯度符号',259,()=>{
  let s=text(120,23,'样本组','quiet',18)+text(321,23,'特征总和','quiet',19)+text(566,23,'总损失的梯度','quiet',19);
  for(const [i,values] of [[2.553,1.979],[1.123,2.398]].entries()){
    const y=69+111*i;
    s+=text(37,y+21,i?'x₂':'x₁','quiet',23,660);
    for(const [j,n] of values.entries()){
      const t=j?'link':'input',w=n*105;
      s+=text(113,y+j*43,j?'正例':'负例',t,19)+rectangle(161,y-16+j*43,w,33,t)+text(161+w/2,y+j*43,n.toFixed(3),t,19,650);
    }
    s+=box(565,y+22,220,80,[i?'(1.123 − 2.398) / 2':'(2.553 − 1.979) / 2',i?'g₂ = −0.6375':'g₁ = 0.287'],'focus',19);
    if(!i)s+=line(23,145,677,145,'quiet',1.3,true);
  }
  return s;
},'负例的 p − y 为 0.5，正例为 −0.5。更新时第一维减小，第二维增大。');

lesson('t03-margin','圈出的三个支持向量决定两条支撑线',293,()=>{
  const X=x=>110+70*x,Y=y=>144-70*y;
  let s=rectangle(X(1),44,140,201,'focus',0,0);
  for(const x of [1,2,3]){
    const t=x===2?'focus':'link';
    s+=line(X(x),44,X(x),245,t,x===2?3:2,x!==2)+text(X(x),22,'x₁='+x,t,18,650);
  }
  s+=arrow(18,Y(0),579,Y(0),'quiet',1.5)+arrow(X(0),248,X(0),38,'quiet',1.5);
  s+=text(597,Y(0),'x₁')+text(X(0)-25,32,'x₂');
  for(const [x,y] of [[3,1],[3,-1],[6,1],[6,-1],[1,0],[0,1],[-1,0],[0,-1]]){
    const pos=x>1,t=pos?'input':'trial',a=X(x),b=Y(y);
    if(x===1||x===3)s+=circle(a,b,15,t,2.4);
    s+=pos?plus(a,b,t,8):line(a-8,b,a+8,b,t,4);
    if(x===6||x===3)s+=text(a+24,b,'('+x+', '+(y>0?'1':'−1')+')',t,17,570,'start');
  }
  s+=doubleArrow(198,Y(0),315,Y(0),'focus')+dot(X(3),Y(0),'focus',4)+box(250,Y(0)-28,68,33,'宽 2','focus',18,0);
  return s+text(51,172,'(−1, 0)','trial',16)+text(148,177,'(1, 0)','trial',16)+text(366,168,'(3, 0)','focus',17)+
    text(350,271,'左端是负类样本，右端是两枚正类支持向量的中点。','quiet',18);
},'法向量 w = (1, 0) 水平向右。边界位于两条支撑线的正中间。');

lesson('t03-kernel','两圈同心，映射到平方半径轴后相距约 0.99',288,()=>{
  const x=140,y=144,r=103;
  let s=circle(x,y,r,'quiet',1.3)+line(x-r,y,x+r,y,'trial',1.8,true);
  for(let k=0;k<6;k++){
    const a=k*Math.PI/3,u=x+r*Math.cos(a),v=y+r*Math.sin(a);
    s+=circle(u,v,10,'trial',1.8)+line(u-5,v,u+5,v,'trial',3);
    s+=plus(x+.1*r*Math.cos(a),y+.1*r*Math.sin(a),'input',4);
  }
  s+=dot(x,y,'quiet',2)+text(140,272,'内圈正类，外圈负类','quiet',18);
  s+=arrow(268,y,323,y,'link',2.6)+text(295,119,'r²','link',21);
  const X=n=>360+295*n;
  s+=arrow(343,y,682,y,'quiet',1.5)+line(X(.5),48,X(.5),227,'focus',2.5,true)+text(X(.5),25,'分界 0.5','focus',19);
  for(const [i,n] of [.01,1].entries()){
    const a=X(n),t=i?'trial':'input';
    s+=(i?line(a-10,y,a+10,y,t,4):plus(a,y,t,10))+text(a,y+29,i?'≈ 1':'≈ 0.01',t,17);
    s+=text(i?587:433,76,i?'0.5 − r² < 0':'0.5 − r² > 0',t,18,640);
  }
  return s+text(508,268,'沿一条新特征轴就能分开','quiet',18);
},'相反点的中点在原点。把坐标平方后相加，只保留到原点的距离信息。');

const points=[[2,10],[2,5],[8,4],[5,8],[7,5],[6,4],[1,2],[4,9]];
lesson('t04-means','坐标始终不动，改变的是 8 号和 4 号的归属',315,()=>{
  let s='';
  for(const [step,groups] of [[[1],[8,4,5,3,6],[2,7]],[[1,8],[4,5,3,6],[2,7]],[[1,8,4],[5,3,6],[2,7]]].entries()){
    const x0=120+230*step,xy=k=>[x0+(points[k-1][0]-4.5)*24,59+(10-points[k-1][1])*24];
    s+=text(x0,21,['第 1 轮','第 2 轮 · 8 换组','第 3 轮 · 4 换组'][step],'quiet',19,630);
    if(step)s+=line(x0-115,42,x0-115,267,'quiet',1.3,true);
    for(const [j,g] of groups.entries()){
      const t=['focus','input','link'][j];
      const cx=g.reduce((v,k)=>v+xy(k)[0],0)/g.length;
      const cy=g.reduce((v,k)=>v+xy(k)[1],0)/g.length;
      for(const k of g)s+=line(...xy(k),cx,cy,t,2);
      for(const k of g){
        const [x,y]=xy(k);
        s+=node(x,y,k,t,false,12,16);
        if(k===[0,8,4][step])s+=circleOutline(x,y,16,t,1.7);
      }
    }
    s+=text(x0,289,'平方和  '+[37,23.25,'43 / 3'][step],'focus',19,630);
  }
  return s;
},'每组线段连向本轮均值。圈出刚改组的点，留意 2、7 始终单独成一组。');

function circleOutline(x,y,r,t,lw=2,dash=false){
  return path('M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+2*r+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0',t,lw,false,dash);
}

lesson('t04-density','半径取 √5，沿着 8 号的邻域边缘检查 1 号',352,()=>{
  const xy=k=>[30+31*points[k-1][0],88+31*(10-points[k-1][1])];
  let s=circleOutline(...xy(8),31*Math.sqrt(5),'link',2,true);
  for(const [a,b] of [[1,8],[4,8],[3,5],[3,6],[5,6]])s+=line(...xy(a),...xy(b),'focus',2.8);
  for(const k of [1,2,3,4,5,6,7,8]){
    const [x,y]=xy(k),isNoise=[2,7].includes(k);
    const t=isNoise?'trial':[1,4].includes(k)?'input':'focus';
    if(isNoise)s+=cross(x,y,t,8)+text(x+23,y,k,t,18,630);
    else s+=node(x,y,k,t,false,14,17);
  }
  s+=box(494,55,360,75,['核心点 8','自己和邻居 1、4，共 3 点'],'focus',19)+
    box(494,146,360,75,['边界点 1、4','各自只靠近 8，邻域大小为 2'],'input',19)+
    box(494,237,360,75,['核心点 3、5、6','三者两两相连，均可继续扩张'],'focus',19)+
    box(494,312,360,50,'孤立的 2、7 都是噪声','trial',19);
  return s;
},'实线连接距离不超过 √5 的点。计数时，还要把中心点自己算进去。');

lesson('t04-spectrum','更换两列基向量后，成对相等的行仍然相等',267,()=>{
  const xs=[212,337,481,606];
  let s=text(91,58,'图上顶点','quiet',18)+text(91,128,'示性基','quiet',18)+text(91,188,'另一组基','quiet',18);
  for(let i=0;i<4;i++){
    const x=xs[i],t=i<2?'input':'link';
    s+=node(x,58,i+1,t,false,23,20)+box(x,128,107,42,i<2?'(1, 0)':'(0, 1)',t,19)
      +box(x,188,107,42,i<2?'(1, 1)':'(1, −1)',t,19);
    if(i%2===0)s+=line(x+24,58,xs[i+1]-24,58,t,i?2:4)+text(x+62,28,i?'权 1':'权 2',t,18);
  }
  return s+text(350,239,'新第一列 = 原两列相加　　 新第二列 = 原第一列减第二列','quiet',18);
},'每个正权连通分量内取值相同。1、2 共用一个值，3、4 共用另一个值。');

lesson('t05-chain','沿箭头算值，逆向读取每个变量下方的导数',268,()=>{
  let s=arrow(165,53,264,94,'input')+arrow(165,171,264,130,'input')+
    arrow(421,111,518,116,'input')+arrow(421,222,526,157,'input');
  for(const [x,y,label,df] of [[91,53,'a = −2','−4'],[91,171,'b = 5','−4'],[343,111,'q = 3','−4'],[343,222,'c = −4','3'],[598,126,'f = −12','1']]){
    const k=label[0];
    s+=rectangle(x-73,y-38,146,76,'input')+text(x,y-16,label,'input',20,660)+text(x,y+16,'∂f/∂'+k+' = '+df,'focus',18,630);
  }
  s+=text(215,46,'加 b','input',18)+text(216,181,'加 a','input',18)+text(471,87,'乘 c','input',18)+text(499,224,'乘 q','input',18);
  s+=arrow(646,28,275,28,'focus',2.4)+text(465,53,'反向传播','focus',18);
  return s;
},'乘法把另一输入当作斜率。加法的局部斜率为 1，送给 a 和 b 的梯度相等。');

lesson('t05-xor','原坐标中的两条对角线相交，折线却能单独抬高 s = 1',276,()=>{
  let s=text(154,23,'两类的中点重合','quiet',19,650)+text(504,23,'z = 2u − 4v − 1','quiet',20,650);
  s+=line(73,219,235,57,'trial',2.2,true)+line(73,57,235,219,'input',2.2,true)+dot(154,138,'focus',5);
  for(const a of [0,1])for(const b of [0,1]){
    const x=73+a*162,y=219-b*162,k=a^b;
    s+=node(x,y,k,k?'input':'trial',false,17,19)+text(x+(a?43:-43),y,'('+a+','+b+')','quiet',16);
  }
  s+=text(154,257,'点内数字为标签','quiet',17);
  s+=arrow(354,138,672,138)+text(671,116,'s','quiet',19)+arrow(382,236,382,42);
  for(const [z,y] of [[1,62],[0,138],['−1',214]])s+=text(334,y,z,'quiet',18);
  const d=[[382,214],[507,62],[632,214]];
  for(const [i,[x,y]] of d.entries()){
    if(i)s+=line(...d[i-1],x,y,'focus',3);
    if(i)s+=line(x,y,x,235,'quiet',1.35,true);
    s+=dot(x,y,i===1?'input':'trial',6)+text(x,255,i,'quiet',18);
  }
  return s;
},'s = x₁ + x₂。两个正例都在 s = 1，z 为正。两端的负例都得到 −1。');

lesson('t06-share','用同一个 1 × 1 卷积核比较两个像素位置',248,()=>{
  let s=text(105,23,'5 × 5 空间网格','quiet',19)+text(300,23,'三个输入通道','input',19)+
    text(471,23,'共享权重','link',19)+text(627,23,'通道一','focus',19);
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    const label=i===1&&j===1?'A':i===3&&j===4?'B':'';
    s+=box(37+34*j,70+34*i,32,32,label,label?'input':'quiet',18);
  }
  for(const [i,[at,pixel,out]] of [['A','(2, 3, 4)','4'],['B','(1, 0, 2)','−1']].entries()){
    const y=96+i*84;
    s+=box(300,y,153,60,at+'  '+pixel,'input',19)+text(391,y,'·','quiet',24)+
      box(472,y,129,60,'(1, 2, −1)','link',19)+arrow(543,y,577,y)+box(625,y,80,60,out,'focus',21);
  }
  return s;
},'每个核学三个权重。两个核在 25 个位置共给出 50 个数。');

lesson('t06-size','在补好的序列上，宽度为 4 的窗口究竟能从哪几格出发',303,()=>{
  let s='';
  for(let row=0;row<2;row++){
    const left=2-row,n=16+left+2,x=80+row*27,y=83+151*row;
    s+=text(350,y-60,'左补 '+left+'、右补 2　共 '+n+' 格，起点 0 到 '+(n-4)+'，一共 '+(n-3)+' 个输出','quiet',18,610);
    for(let j=0;j<n;j++)s+=box(x+(j+.5)*27,y,25,36,j,left<=j&&j<left+16?'input':'quiet',16);
    for(const [j,t] of [[0,'link'],[n-4,'focus']]){
      const start=x+j*27;
      s+=rectangle(start,y-35,108,12,t,1)+text(start+54,y+41,j?'末窗':'首窗',t,18,630);
    }
    s+=line(x+left*27+85,y+31,x+(left+16)*27-85,y+31,'input',2)+text(x+(left+8)*27,y+46,'原始 16 格','input',17);
  }
  return s;
},'格内数字是补好后的下标。左右总共补 3 格就能保持边长 16。');

lesson('t06-pool','只看左上窗口，让上游梯度 8 沿两种池化路径返回',262,()=>{
  const input=[[1,1,2,4],[5,6,7,8],[3,2,1,0],[1,2,3,4]];
  let s=text(117,25,'原始输入','quiet',19)+grid(input,25,58,[46,46,46,46],46,
    (i,j)=>i===1&&j===1?'focus':i<2&&j<2?'input':'quiet',20);
  s+=text(350,25,'左上输出','quiet',19)+text(547,25,'输入收到的梯度','quiet',19);
  for(const [i,values] of [[[0,0],[0,8]],[[2,2],[2,2]]].entries()){
    const y=99+i*107,t=i?'link':'focus';
    s+=box(346,y,151,75,i?['平均值','13 / 4 = 3.25']:['最大值','6'],t,19)+
      arrow(430,y,504,y,t,2.7)+text(466,y-21,'8',t,20,650)+
      grid(values,514,y-44,[48,48],44,(a,b)=>values[a][b]?t:'quiet',20);
  }
  return s;
},'最大值 6 独占梯度，平均池化把它均分给四格。两者回传总和均为 8。');

lesson('t06-mnist','一张图的边长减半两次，展平后再进入全连接层',278,()=>{
  let s='';
  for(const [j,[x,k,d,c]] of [[99,28,108,1],[350,14,76,16],[601,7,53,32]].entries()){
    const t=['input','link','focus'][j];
    s+=text(x,22,['灰度输入','卷积与池化一次','卷积与池化两次'][j],t,18,650);
    for(let n=j;n>=0;n--)s+=rectangle(x-d/2+n*10,104-d/2-n*7,d,d,t,2);
    for(let n=1;n<k;n++){
      const p=n*d/k;
      s+=line(x-d/2+p,104-d/2,x-d/2+p,104+d/2,t,.5)+line(x-d/2,104-d/2+p,x+d/2,104-d/2+p,t,.5);
    }
    if(j)s+=arrow(x-177,104,x-76,104,'quiet',2)+text(x-127,80,'边长 ÷ 2','quiet',17);
    s+=text(x,180,c+' × '+k+' × '+k,t,19,650);
  }
  s+=box(121,236,203,50,'展平 1,568 项','input',19)+arrow(231,236,269,236)+
    box(366,236,181,50,'128 个单元','link',19)+arrow(462,236,501,236)+box(593,236,170,50,'10 个分数','focus',19);
  return s;
},'展平不增加参数。下一层的 128 个单元各有 1,568 个权重和一个偏置。');

lesson('t07-fashion','不打乱顺序时，每轮取到的是同一段训练集',289,()=>{
  const left=134,cut=left+12800/60000*525,right=left+525;
  let s=text(left,22,'1','quiet',17)+text(cut,22,'12,800','focus',18,660)+text(right,22,'60,000','quiet',17);
  s+=line(cut,40,cut,271,'focus',2,true);
  for(const [i,title] of ['第 1 轮','第 2 轮','第 3 轮','第 10 轮'].entries()){
    const y=66+51*i+(i===3?26:0);
    s+=text(69,y,title,'quiet',18)+rectangle(left,y-18,cut-left-2,36,'focus')+
      rectangle(cut+2,y-18,right-cut-2,36,'quiet')+text((left+cut)/2,y,'100 批','focus',18,640)+
      text((right+cut)/2,y,'未读取的 47,200 张','quiet',18);
    if(i===2)s+=text(350,y+39,'⋯','quiet',23);
  }
  return s;
},'十轮共处理 128,000 张次，去重后只覆盖训练集的 21.33%。');

lesson('t07-eval','固定一格，分别向右和向下读分母',288,()=>{
  const cols=[['真实 Coat 行',1000,182,'18.2%'],['预测 Shirt 列',1227,182,'14.83%'],['预测 Shirt 列',1227,704,'57.38%'],['真实 Shirt 行',1000,704,'70.4%']];
  let s=text(91,23,'条件集合','quiet',19)+text(318,23,'选中的格与其余样本','quiet',19)+text(593,23,'比例','quiet',19);
  for(const [i,[key,n,k,p]] of cols.entries()){
    const y=70+55*i+(i>1?15:0),t=i<2?'trial':'focus',w=n*.235,a=k*.235;
    s+=text(92,y,key,'quiet',18)+rectangle(175,y-18,a,36,t)+rectangle(177+a,y-18,w-a-2,36,'quiet')+
      text(175+a/2,y,k,t,18,650)+text(175+(w+a)/2,y,n-k,'quiet',17)+text(580,y,k+' / '+n+(n===1000?' = ':' ≈ ')+p,t,17,650);
  }
  return s+line(20,160,680,160,'quiet',1.4,true);
},'182 件 Coat 被报成 Shirt，另有 704 件 Shirt 被正确识别。');

lesson('t07-transform','固定一个样本和一个头，追踪第 3 个查询输出的第 7 维',260,()=>{
  // One row of A and one column of V are the two length-10 vectors for this dot product.
  const matrices=[[34,8,10,'权重 A'],[185,10,32,'值 V'],[458,8,32,'输出 AV']];
  let s='';
  for(const [index,[x,n,m,label]] of matrices.entries()){
    const dx=m===10?9:6.5,dy=12,top=110-n*dy/2,cx=x+m*dx/2;
    const t=['input','link','focus'][index];
    s+=text(cx,21,label,t,19,630)+text(cx,196,n+' × '+m,t,19,630);
    s+=rectangle(x,top,dx*m,dy*n,'quiet',0,.8);
    let gridLines='';
    for(let i=1;i<n;i++)gridLines+='M'+x+' '+(top+i*dy)+'h'+m*dx;
    for(let i=1;i<m;i++)gridLines+='M'+(x+i*dx)+' '+top+'v'+n*dy;
    s+=path(gridLines,'quiet',.6);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const active=index===0?i===2:index===1?j===6:i===2&&j===6;
      if(active)s+=rectangle(x+j*dx,top+dy*i,dx,dy,t,0,1.5)+dot(x+j*dx+dx/2,top+dy*i+dy/2,t,1.3);
    }
  }
  return s+text(155,108,'×','quiet',24)+text(424,108,'=','quiet',24)+
    text(350,235,'A 的第 3 行取 10 个权重，分别乘 V 的第 7 列，再加总成一个数。','quiet',18);
},'对 10 个源位置求和，保留 8 个查询。每个查询拼成 8 × 32 = 256 维。');

lesson('t07-mask','保留的格子必须同时满足因果限制与键有效',286,()=>{
  let s='';
  const ids=[7,9,0];
  for(const [k,x] of [45,277,509].entries()){
    const t=['input','link','focus'][k];
    s+=text(x+73,24,['列号 ≤ 行号','键不为填充词','交集'][k],t,20,650);
    for(const [j,id] of ids.entries())s+=text(x+24+j*48,62,id||'PAD','quiet',17,610);
    for(let i=0;i<3;i++){
      for(let j=0;j<3;j++){
        const ok=k===0?j<=i:k===1?!!ids[j]:j<=i&&!!ids[j];
        s+=box(x+24+j*48,97+i*43,44,39,ok?'1':'0',ok?t:'quiet',19,ok&&i===1?3:1.25);
      }
    }
  }
  s+=text(233,139,'∩','quiet',25)+text(466,139,'=','quiet',24)+
    text(350,233,'第 2 行　指数 (1, 2, 0)　→　权重 (1/3, 2/3, 0)','focus',19,620)+
    text(350,267,'取值 (2, 5, 100)　→　输出 (2 + 2 × 5) / 3 = 4','quiet',18);
  return s;
},'第三行仍能读取前两个词。训练时还要单独设置损失函数，忽略填充标签。');

lesson('t07-params','每个解码器层比编码器层多哪两笔参数',270,()=>{
  let s='';
  const xs=[223,409,596];
  for(const [i,name] of ['自注意力','交叉注意力','前馈网络'].entries()){
    s+=text(xs[i],24,name,'quiet',19,630);
    if(i)s+=arrow(xs[i-1]+83,163,xs[i]-83,163,'link',1.8);
  }
  s+=text(72,78,'编码器','input',19,640)+text(72,163,'解码器','link',19,640)+
    arrow(xs[0]+84,78,xs[2]-83,78,'input',2)+text(xs[1],54,'直接进入前馈','input',17);
  for(const i of [0,1])for(const j of [0,1,2]){
    if(!i&&j===1)continue;
    const t=j===1?'focus':i?'link':'input';
    s+=box(xs[j],78+85*i,148,67,[j===2?'2,099,712':'1,050,624','归一化 +1,024'],t,18);
  }
  return s+text(350,235,'多一组交叉注意力及归一化　1,050,624 + 1,024 = 1,051,648','focus',18,630);
},'每种层各堆 6 次，差额 6,309,888。词嵌入和输出投影只在两端计算一次。');

// Clip directed edges at the circumference so arrowheads stay visible next to nodes.
function directed(positions,edges,route,r=20,style=()=>null){
  let s='';
  for(const [u,v,cost,lx,ly] of edges){
    const [x,y]=positions[u],[a,b]=positions[v];
    const active=route.includes(u+v),t=active?'focus':'quiet';
    const d=Math.hypot(a-x,b-y),dx=(a-x)/d,dy=(b-y)/d;
    s+=arrow(x+(r+3)*dx,y+(r+3)*dy,a-(r+3)*dx,b-(r+3)*dy,t,active?3:1.7);
    if(cost!=null)s+=text(lx,ly,cost,t,19,650);
  }
  for(const [k,[x,y]] of Object.entries(positions)){
    const t=style(k)||(route.includes(k)?'focus':'quiet');
    s+=node(x,y,k,t,k==='G'&&route.includes(k),r,r===20?19:17);
  }
  return s;
}

lesson('t09-frontier','从目标逆着父指针找回路径，旁支仍保留在访问记录里',353,()=>{
  const left={S:[174,72],A:[95,156],B:[253,156],C:[49,240],D:[138,240],E:[208,240],G:[297,240]};
  const right={S:[532,69],A:[479,135],B:[621,135],C:[415,201],D:[539,201],G:[539,267]};
  let s=text(174,22,'BFS · 生成时测目标','input',19,650)+text(521,22,'DFS · 弹栈时测目标','link',19,650);
  s+=directed(left,['SA','SB','AC','AD','BE','BG'],'SBG',20,k=>k==='A'?'input':null)+
    directed(right,['SA','SB','AC','AD','DG'],'SADG',20,k=>k==='C'?'trial':null);
  return s+line(350,14,350,342,'quiet',1.4,true)+
    text(174,303,'出队 S、A、B','input',18)+text(174,333,'返回 S → B → G','focus',19,650)+
    text(415,241,'死路','trial',17)+text(523,303,'弹栈 S、A、C、D、G','link',18)+text(523,333,'返回 S → A → D → G','focus',19,650);
},'左图 A 虽然先出队，却不在返回路径上。右图从 C 回退到 A，再进入 D。');

lesson('t09-cost','按累计代价弹出，B 和 G 都要更新一次父指针',299,()=>{
  const p={S:[52,146],A:[190,50],B:[190,242],G:[328,146]};
  const e=[['S','A',1,104,78],['S','B',4,104,217],['A','B',2,167,146],['A','G',9,277,78],['B','G',2,277,217]];
  return directed(p,e,'SABG',23)+
    box(526,54,298,71,['从 S 看见 B','g(B) = 4，父亲 S'],'quiet',18)+arrow(526,94,526,117,'input')+
    box(526,154,298,67,['从 A 改写 B','g(B) = 1 + 2 = 3，父亲 A'],'input',18)+arrow(526,192,526,214,'focus')+
    box(526,252,298,67,['从 B 改写 G','g(G) 从 10 降至 5，父亲 B'],'focus',18)+text(192,285,'G ← B ← A ← S','focus',19,650);
},'第一次生成的目标费用为 1 + 9 = 10。前沿还有更便宜的 B，必须继续。');

lesson('t09-depth','每轮从 S 重新开始，虚线标记这一次能到的最深层',332,()=>{
  let s='';
  for(const [i,order] of ['S','SAB','SACBD','SACG'].entries()){
    const x=98+168*i;
    const p={S:[x,65],A:[x-39,127],B:[x+39,127],C:[x-39,189],D:[x+39,189],G:[x-39,251]};
    s+=text(x,21,'上限 '+i,'quiet',19,640);
    s+=directed(p,['SA','SB','AC','BD','CG'],i===3?'SACG':'',16,k=>order.includes(k)?i===3?'focus':'input':'quiet');
    s+=line(x-74,92+62*i,x+74,92+62*i,i===3?'focus':'link',2,true);
    s+=text(x,309,[...order].join('  '),i===3?'focus':'input',18,650);
  }
  return s;
},'前三轮访问 1 + 3 + 5 次。第四轮到 G 就停，不再访问 B 和 D。');

lesson('t10-route','只画两条候选路线，共同前缀到 Sibiu 已花 140',281,()=>{
  let s='';
  const routes=[
    ['Greedy · 在 Sibiu 比较 h，Fagaras 的 176 更小','trial',
      [[89,'Sibiu',140],[359,'Fagaras',239,99],[595,'Bucharest',450,211]]],
    ['A* · 在 Sibiu 比较 g + h，Rimnicu 的 413 更小','focus',
      [[89,'Sibiu',140],[255,'Rimnicu',220,80],[421,'Pitesti',317,97],[595,'Bucharest',418,101]]]
  ];
  for(const [j,[label,t,stops]] of routes.entries()){
    const y=88+138*j;
    s+=text(350,y-62,label,t,19,650);
    for(const [i,[x,name,g,cost]] of stops.entries()){
      const w=i===stops.length-1?159:122;
      if(i){
        const start=stops[i-1][0]+64,end=x-w/2-3;
        s+=arrow(start,y,end,y,t,2.5)+text((start+end)/2,y-18,cost,t,17,650);
      }
      s+=box(x,y,w,66,[name,'g = '+g],i?t:'input',18);
    }
  }
  return s;
},'A* 也会弹出 Fagaras。它给出的 450 随后被从 Pitesti 到达的 418 取代。');

lesson('t10-compare','展开 S 后，把已经走过的代价加回去，优先顺序就反转了',286,()=>{
  let s='';
  for(const [i,[g,h]] of [[1,4],[4,2]].entries()){
    const y=85+i*121,k=i?'B':'A';
    s+=node(55,y,k,'quiet',false,22,20)+rectangle(102,y-19,62*g,38,'input')+
      rectangle(104+62*g,y-19,62*h-2,38,'link')+text(102+31*g,y,'g='+g,'input',17,650)+
      text(102+62*g+31*h,y,'h='+h,'link',17,650);
    s+=text(102+62*(g+h),y-39,'f = '+(g+h),'quiet',18,620);
    s+=box(588,y,172,77,i?['Greedy 首选','h = 2']:['A* 首选','f = 5'],i?'link':'focus',19);
  }
  return s+text(350,264,'经 A 到 B 后，g(B) 从 4 降到 3，新的 f(B) 为 3 + 2 = 5。','focus',18,600);
},'只比较 h 会先到 B，返回代价 6。比较 g + h 先到 A，最终路线只花 5。');
