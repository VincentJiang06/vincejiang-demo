import {svg,text,arrow,line,box,circle,node,path,rectangle,banner,grid,curve} from './draw.mjs';
import {dot,plus,cross} from './ai-diagrams.mjs';

const drawings=new Map(),W=700;
export const applyArt=key=>drawings.get(key)?.();
function lesson(key,title,end,draw,foot){
  drawings.set(key,()=>[title,svg(title,draw()+banner(foot,end+33,'focus',W),end+65,W,480)]);
}
const row=(a,y,label,tone,step=84,x=185,h=40)=>{
  let s=text(16,y,label,'quiet',18,610,'start');
  for(const [i,v] of a.entries())s+=box(x+i*step,y,step-6,h,v,typeof tone==='string'?tone:tone(i,v),19);
  return s;
};

// Both regression plots use the same transformed input as the worked example.
function chart({x0,x1,lo,hi,xs,ys,label,sets,functions,legend}){
  const X=u=>57+(u-x0)/(x1-x0)*353,Y=y=>258-(y-lo)/(hi-lo)*212;
  let s=text(57,16,'读数','quiet',17,600,'start')+text(229,310,label,'quiet',17);
  for(const y of ys)s+=line(53,Y(y),416,Y(y),'quiet',1,true)+text(43,Y(y),y,'quiet',17,530,'end');
  for(const x of xs)s+=line(X(x),255,X(x),264)+text(X(x),280,x,'quiet',17);
  s+=arrow(57,258,431,258)+arrow(57,258,57,32);
  for(const [f,t,d] of functions){
    const pts=Array.from({length:97},(_,i)=>x0+(x1-x0)*i/96);
    s+=path(pts.map((u,i)=>(i?'L':'M')+X(u).toFixed(1)+' '+Y(f(u)).toFixed(1)).join(''),t,2.9,false,d);
  }
  for(const [x,y,t='input'] of sets)s+=dot(X(x),Y(y),t,5.5);
  for(const [i,[t,a,b]] of legend.entries())s+=box(564,66+i*95,228,78,[a,b],t,18);
  return s;
}
const quad=u=>10+4*u,quartic=u=>8+4*u+3*u*u;

lesson('calibration','半径相同的两次读数叠成一个点',327,()=>chart({
  x0:-1.1,x1:1.1,lo:4,hi:17,xs:[-1,0,1],ys:[6,8,10,12,14,16],label:'变换后的 u',
  sets:[[-1,7],[0,8],[1,15]],functions:[[()=>10,'quiet',true],[quad,'link'],[quartic,'focus']],
  legend:[['quiet','常数 10','平方和 76'],['link','直线 10 + 4u','平方和 12'],['focus','曲线 8 + 4u + 3u²','平方和 0']]
}),'横轴是 u。图中的直线换回原来的 x，就是一条抛物线。');

lesson('extrapolate','沿曲线走出校准区间，再看新点偏离了多少',327,()=>chart({
  x0:-1.05,x1:2.09,lo:2,hi:30,xs:[-1,0,0.5,1,2],ys:[6,12,18,24,28],label:'验证位置 u = 0.5 和 2',
  sets:[[.5,12],[2,18]],functions:[[()=>10,'quiet',true],[quartic,'trial'],[quad,'focus']],
  legend:[['quiet','常数预测为 10','均方误差 34'],['trial','右端预测为 28','比实测高 10'],['focus','两个新点都在线上','本次均方误差 0']]
}),'同样一条穿过训练点的曲线，到了 u = 2 就高出了 10。');

lesson('intercept','斜率收缩，两条线在均值点相交',327,()=>chart({
  x0:1,x1:8.5,lo:-1,hi:11,xs:[2,4,5,6,8],ys:[1,4,5.5,7,10],label:'速度档 x',
  sets:[[2,1],[4,4],[6,7],[8,10],[5,5.5,'trial']],functions:[[x=>1.5*x-2,'link',true],[x=>x+.5,'focus']],
  legend:[['link','普通最小二乘','斜率 1.5'],['trial','均值点不变','(5, 5.5)'],['focus','只惩罚斜率','斜率 1，截距 0.5']]
}),'四个残差有正有负，和为零，说明截距仍满足驻点条件。');

lesson('batch','每一列先汇总四条记录，再使用同一学习率',250,()=>{
  let s='';
  for(const [i,[v,a,b,c]] of [['偏置 b','−8','−0.5','+0.2'],['权重 w₁','−20','−1.25','+0.5'],['权重 w₂','12','0.75','−0.3']].entries()){
    const y=84+i*63;
    s+=text(66,y,v,'quiet',19)+box(185,y,123,46,a,'input')+arrow(254,y,317,y)+box(388,y,128,46,b,'link')+
      arrow(461,y,524,y)+box(606,y,146,46,c,'focus');
  }
  return s+text(185,25,'四倍梯度和','input')+text(388,25,'平均梯度','link')+text(606,25,'参数增量','focus')+
    text(285,58,'÷ 16','quiet',16)+text(492,58,'× (−0.4)','quiet',16);
},'右列加到旧参数上。偏置的旧值是 −ln 3，需要一并保留。');

lesson('ties','同分的两件包裹一起跨过阈值',215,()=>{
  let s=row(['.96','.76','.76','.52','.37','.30','.19'],55,'破损概率',i=>i===1||i===2?'trial':'input',78,164);
  const truth=[1,0,1,1,1,0,0];
  for(const [k,count] of [3,4].entries()){
    const y=117+k*61;
    s+=row(truth.map((v,i)=>i<count?v?'TP':'FP':v?'FN':'TN'),y,k?'t = .52':'t = .76',(i,v)=>v==='TP'?'focus':v==='FP'||v==='FN'?'trial':'quiet',78,164);
    s+=line(164+78*(count-.5),y-25,164+78*(count-.5),y+25,'focus',3.7);
  }
  return s+line(213,23,349,23,'trial',2.5)+line(213,23,213,30,'trial')+line(349,23,349,30,'trial');
},'分界向右移一位，第四件从漏检变为命中。误报仍只有第二件。');

lesson('jacobian','正确类概率与损失对同一分数给出相反符号',236,()=>{
  let s=box(101,76,156,68,['第一类分数','z₁ 上升'],'input',18);
  s+=arrow(186,76,243,76)+box(350,76,198,68,['分母增加','p₂ 的导数 −1/12'],'trial',18);
  s+=arrow(456,76,508,76)+box(601,76,172,68,['负对数损失','导数 +1/2'],'focus',18);
  s+=text(480,47,'× (−6)','quiet',16);
  s+=text(13,155,'分数梯度','quiet',18,600,'start');
  for(const [i,g] of [.5,-5/6,1/3].entries()){
    const x=350+192*g/2;
    s+=rectangle(Math.min(350,350+192*g),136+i*30,Math.abs(192*g),22,i===1?'trial':'focus',1);
    s+=text(x,147+i*30,['1/2','−5/6','1/3'][i],i===1?'trial':'focus',16);
    s+=text(507,147+i*30,'第'+['一','二','三'][i]+'类','quiet',17,570,'start');
  }
  return s+line(350,130,350,224,'quiet',1.4);
},'两条向右的长度相加，等于向左的一条。三个导数和为零。');

lesson('scale','同一个读数在分数更新中出现两次',226,()=>{
  const cols=[['第二个读数','4','20','20'],['第二列步长','.02','.02','.0008'],['权重变化','.04','.20','.008'],['分数贡献','.16','4','.16']];
  let s='';
  for(const [i,[label,...items]] of cols.entries()){
    const x=89+174*i;
    s+=text(x,24,label,'quiet',18);
    for(const [j,n] of items.entries()){
      const y=75+j*57;
      s+=box(x,y,128,44,n,['input','trial','focus'][j],21);
      if(i<3)s+=arrow(x+68,y,x+105,y);
    }
  }
  return s;
},'第二行读数乘 5，分数贡献乘 25。第三行把步长除以 25。');

lesson('diagonal','连接 B 与 C 的线段垂直于两条支撑线',323,()=>{
  const X=x=>106+31*x,Y=y=>275-31*y;
  let s=arrow(28,Y(0),360,Y(0))+arrow(X(0),298,X(0),13);
  for(const x of [-1,1,3,5,7])s+=text(X(x),Y(0)+18,x,'quiet',16);
  for(const y of [2,4,6])s+=text(X(0)-17,Y(y),y,'quiet',16);
  for(const [k,t] of [[3,'trial'],[8,'focus'],[13,'input']]){
    const lo=-2,hi=Math.min(7.5,k+1);
    s+=line(X(lo),Y((k-lo)/2),X(hi),Y((k-hi)/2),t,k===8?3.5:2,k!==8);
  }
  s+=line(X(1),Y(1),X(3),Y(5),'focus',3);
  for(const [x,y,label,dx,dy] of [[-1,1,'A',-15,-18],[1,1,'B',21,-13],[3,5,'C',12,-21],[5,7,'D',16,-12]]){
    const t=x<3?'trial':'input';
    s+=x<3?cross(X(x),Y(y),t,7):plus(X(x),Y(y),t,8);
    s+=text(X(x)+dx,Y(y)+dy,label,t,17,680);
  }
  s+=dot(X(2),Y(3),'focus',5);
  return s+box(523,59,286,70,['负类的支撑线','x + 2y = 3'],'trial',19)+
    box(523,153,286,76,['中点 (2, 3) 在分界线上','x + 2y = 8'],'focus',19)+
    box(523,247,286,70,['正类的支撑线','x + 2y = 13'],'input',19);
},'两条平行线的常数相差 10，除以法向量长度 √5 得到间距 2√5。');

lesson('delete','新旧分界之间恰好有一小段会改判',228,()=>{
  const X=x=>105+40*x;
  let s=rectangle(X(8),35,40,155,'focus',0,.5);
  for(const [i,cut] of [8,9].entries()){
    const y=65+94*i;
    s+=text(17,y,i?'删 11':'原数据','quiet',18,600,'start')+arrow(X(0),y,X(14),y);
    for(const x of i?[1,5,13]:[1,5,11,13]){
      const tone=x<8?'trial':'input';
      s+=x<8?cross(X(x),y,tone):plus(X(x),y,tone);
      s+=text(X(x),y+25,x,tone,18);
    }
    s+=line(X(cut),y-18,X(cut),y+18,'focus',3)+text(X(cut),y-34,'分界 '+cut,'focus',18);
    s+=dot(X(8.5),y,'focus');
  }
  return s+text(X(8.5),210,'8.5 在旧边界右侧、新边界左侧','focus',18);
},'负类最右点仍为 5，正类最左点右移 2，分界只向右移动 1。');

lesson('tune','一次漏检和六次误报的代价相同',241,()=>{
  let s=rectangle(179,10,26,21,'trial')+text(225,20,'漏检代价','trial',17,600,'start')+
    rectangle(374,10,26,21,'link')+text(420,20,'误报代价','link',17,600,'start');
  for(const [i,[name,miss,fp]] of [['线性',2,1],['RBF 甲',1,4],['RBF 乙',3,0],['RBF 丙',2,2]].entries()){
    const y=68+47*i;
    s+=text(62,y,name,i===1?'focus':'quiet',18);
    for(let j=0;j<miss;j++)s+=box(196+j*162,y,158,33,6,'trial',18);
    for(let j=0;j<fp;j++)s+=box(128+162*miss+j*27,y,23,33,1,'link',15);
    s+=text(146+27*(miss*6+fp),y,miss*6+fp,i===1?'focus':'quiet',20,670);
  }
  return s;
},'甲误报了四次，但只漏掉一件。按题设代价，它花费最少。');

lesson('depots','两组中心分别沿箭头移向本组均值',287,()=>{
  const X=x=>84+x*46,Y=y=>240-46*y;
  let s=arrow(21,240,484,240)+arrow(84,264,84,14);
  for(const x of [-1,1,3,5,7,8])s+=text(X(x),260,x,'quiet',16);
  for(const y of [1,2,3,4])s+=text(65,Y(y),y,'quiet',16);
  for(const [i,[x,y,m,n]] of [[-1,1,1/3,2],[8,4,7,3]].entries()){
    const t=i?'link':'input';
    s+=circle(X(x),Y(y),12,t,1.6)+arrow(X(x),Y(y),X(m),Y(n),t,2.7)+plus(X(m),Y(n),'focus',9);
  }
  for(const [i,[x,y]] of [[-1,1],[1,1],[1,4],[6,4],[8,4],[7,1]].entries()){
    const t=i<3?'input':'link';
    s+=dot(X(x),Y(y),t)+text(X(x),Y(y)-23,'ABCDEF'[i],t,17);
  }
  return s+box(587,58,190,72,['左组三点','新中心 (⅓, 2)'],'input',18)+
    box(587,146,190,72,['右组三点','新中心 (7, 3)'],'link',18)+
    box(587,234,190,68,['总平方距离','31 → 50/3'],'focus',18);
},'圆圈是原仓库，十字是新仓库。移动中心后再检查一次归属。');

lesson('shared','位置 5 能被两侧访问，能否继续向外走取决于计数',244,()=>{
  const X=x=>134+x*37;
  const pts=[0,1,2,3,5,7,8,9,10,14];
  let s='';
  for(const [i,min] of [4,3].entries()){
    const y=74+99*i;
    s+=text(13,y,'至少 '+min+' 点','quiet',18,600,'start');
    for(const x of pts){
      const core=x!==14&&(min===3||![0,5,10].includes(x));
      const t=x===14?'quiet':core?'focus':'trial';
      if(x===14)s+=cross(X(x),y,t,7);
      else s+=circle(X(x),y,7,t,2.6,core);
      s+=text(X(x),y+29,x,t,17);
    }
    for(const [j,x] of pts.entries()){
      if(j>=8)continue;
      const next=pts[j+1];
      if(!i&&[0,5].includes(x))s+=arrow(X(next)-10,y,X(x)+10,y,'trial',1.8);
      else if(!i&&[5,10].includes(next))s+=arrow(X(x)+10,y,X(next)-10,y,'trial',1.8);
      else s+=line(X(x)+8,y,X(next)-8,y,'focus',2.2);
    }
    s+=text(X(5),y-35,i?'5 成为核心，可以连通':'5 是边界，扩展到此为止',i?'focus':'trial',17);
  }
  return s;
},'实心点是核心，空心点是边界。图中只画相邻位置间的连接。');

lesson('linkage','先按高度合并，再用簇内点数给距离加权',261,()=>{
  const X=i=>95+i*73,Y=y=>228-18*y;
  let s=arrow(45,228,45,12)+text(63,17,'高度','quiet',16,570,'start');
  for(let i=0;i<5;i++)s+=text(X(i),247,'ABCDE'[i],'quiet',18);
  for(const [a,b,y,p,q,t] of [[0,1,1,0,0,'link'],[3,4,2,0,0,'input'],[.5,2,2.5,1,0,'link'],[1.25,3.5,32/3,2.5,2,'focus']]){
    s+=line(X(a),Y(p),X(a),Y(y),t,2.5)+line(X(b),Y(q),X(b),Y(y),t,2.5)+line(X(a),Y(y),X(b),Y(y),t,2.5);
  }
  return s+text(113,194,'1','link',16)+text(222,165,'2.5','link',16)+text(378,174,'2','input',16)+text(268,18,'32/3','focus',17)+
    box(543,55,257,74,['AB 到 DE，共 4 对','11.5 × 4 = 46'],'link',18)+
    box(543,139,257,74,['C 到 DE，共 2 对','9 × 2 = 18'],'input',18)+
    box(543,221,257,62,'(46 + 18) ÷ 6 = 32/3','focus',18);
},'最后一横的高度是六对距离的平均值。合并左右次序不影响高度。');

lesson('remote','一个偏远点怎样把第二个中心向右拉',224,()=>{
  const X=x=>116+13.5*x;
  let s='';
  for(const [j,y] of [62,167].entries()){
    s+=text(10,y,j?'DBSCAN':'K-means','quiet',18,610,'start')+arrow(115,y,677,y,'quiet',1.4);
    for(const v of [2,4,7,18,20,39]){
      const t=v<10?'input':j&&v===39?'trial':'link';
      s+=j&&v===39?cross(X(v),y,t,8):dot(X(v),y,t,5);
      s+=text(X(v),y+24,v,t,17);
    }
    if(j)s+=text(X(39),y-28,'噪声','trial',17);
  }
  s+=arrow(X(19),36,X(77/3),36,'focus',2.5)+plus(X(77/3),62,'focus',8)+text(407,14,'19 移到 77/3','focus',16);
  return s+text(255,131,'两段局部密集区域','focus',18);
},'同一组位置可以承担不同任务。先决定每个点是否都必须被分配。');

lesson('shift','右移两格时，带位置的输出也要一起移动',254,()=>{
  let s=row([2,4,5,1,3],32,'输入 x',i=>i<3?'input':'trial',99,223)+
    row([1,3,2,4,5],87,'右移两格',i=>i<2?'trial':'input',99,223);
  s+=row([4,16,25,1,9],168,'原位置的平方',i=>i<3?'input':'trial',99,223)+
    row([1,9,4,16,25],223,'新位置的平方',i=>i<2?'trial':'input',99,223);
  return s+line(23,127,673,127,'quiet',1,true);
},'末尾的两格转到开头。若比较位置图，要先把原图按相同规则移动。');

lesson('ring','末格的右邻从首格接回，ReLU 只截掉负项',262,()=>{
  let s=row([2,4,5,1,3],65,'环上读数',i=>[0,4].includes(i)?'trial':'input',99,223);
  s+=path('M619 42L619 15L223 15L223 27','trial',2)+arrow(223,26,223,42,'trial',2);
  s+=row([4,8,10,2,6],121,'本格乘 2','input',99,223);
  s+=row([4,5,1,3,2],177,'减去右邻',i=>i===4?'trial':'link',99,223);
  s+=row([0,3,9,0,4],233,'ReLU 之后',i=>i===3?'trial':'focus',99,223);
  return s;
},'末格算 6 − 2 = 4，第四格算 2 − 3 = −1，经 ReLU 变为 0。');

lesson('controls','结构检查全部通过，也可能只认得一个类别',247,()=>{
  let s='';
  for(const [i,[a,b]] of [['卷积一','5 × 12 × 20'],['卷积二','7 × 12 × 20'],['全局均值','7 个数'],['线性层','4 个分数']].entries()){
    const x=91+i*173;
    s+=box(x,55,147,79,[a,b],i===3?'focus':'input',18);
    if(i<3)s+=arrow(x+76,55,x+96,55);
  }
  s+=text(350,124,'若模型总选第一类，四类各 15 条的验证结果如下','quiet',18);
  for(let i=0;i<4;i++){
    const x=91+173*i;
    s+=box(x,178,147,45,i?'0 / 15':'15 / 15',i?'trial':'focus',20)+text(x,223,['第一类','第二类','第三类','第四类'][i],'quiet',17);
  }
  return s;
},'分数对位移完全不变，四类平均正确率却只有 25%。');

lesson('context','观察每个值相对当前均值 4 的位置',248,()=>{
  let s='';
  const cols=[['第一项','1/4','0','−1'],['第二项','1/2','6','+1'],['第三项','1/4','4','0'],['未来项','0','99','0']];
  for(const [j,v] of ['键','权重 α','值的第一维','对分数的导数'].entries())s+=text(78,27+60*j,v,'quiet',18);
  for(const [i,items] of cols.entries()){
    const x=217+i*131;
    for(const [j,v] of items.entries()){
      s+=box(x,27+j*60,119,45,v,i===3?'quiet':j===3?['trial','input','focus'][i]:j===2&&i===2?'focus':'link',18);
    }
  }
  return s;
},'第三项的值恰好等于均值。未来项权重为零。两项的导数都为零。');

lesson('tokens','每一步的损失跟着下一词，不能对齐到当前输入',247,()=>{
  let s=row(['北站','出口','分隔','蓝','门'],45,'已读到',i=>i===2?'focus':'input',99,223);
  s+=row(['出口','分隔','蓝','门','结束'],144,'预测目标',i=>i<2?'quiet':'focus',99,223);
  s+=row(['不计','不计','0.3','0.5','0.7'],210,'计入的损失',i=>i<2?'quiet':'focus',99,223);
  for(let i=0;i<5;i++)s+=arrow(223+i*99,70,223+i*99,118,i<2?'quiet':'focus',2.3);
  return s;
},'读完分隔符，才用该位置的输出预测「蓝」。最后一步还要预测结束。');

lesson('formats','每多输出一个词，整条正确的概率还要再乘一次',256,()=>{
  let s='';
  for(const [i,[items,p]] of [[['左','直行','结束'],.88],[['甲','左','乙','直行','结束'],.92]].entries()){
    const y=50+119*i,t=i?'link':'focus';
    s+=text(69,y,i?'详细格式':'简短格式',t,19,620)+text(69,y+40,'每步 '+p,t,16);
    for(const [j,v] of items.entries()){
      const x=188+j*111;
      s+=box(x,y,86,43,v,t,18)+text(x,y+50,(100*p**(j+1)).toFixed(2)+'%',t,17);
      if(j<items.length-1)s+=arrow(x+46,y,x+65,y);
    }
  }
  return s;
},'格下的百分数表示到这一步为止全部正确。比较时要读到每行末尾。');

lesson('scoring','一个路口名写错，整条失败却仍可保留动作分',244,()=>{
  let s=grid([['路线','格式合法','严格全对','动作全对'],['甲','是','是','是'],['乙','是','否','是'],['丙','是','否','否'],['丁','否','否','否']],15,8,[78,102,108,108],44,
    (i,j)=>!i?'input':!j?'quiet':i===1||i===2&&j!==2||i===3&&j===1?'focus':'trial',18);
  s+=text(552,30,'每个动作是否得分','input',18);
  for(const [i,[n,r]] of [[3,3],[2,2],[2,1],[1,0]].entries()){
    for(let j=0;j<n;j++)s+=box(475+76*j,74+44*i,67,36,j<r?'✓':'×',j<r?'focus':'trial',22);
  }
  return s;
},'按整条严格匹配，只有甲合格。按动作数计分，八个动作有六个正确。');

lesson('leakage','评分位置不动，只替换它后面的词',236,()=>{
  let s='';
  for(const [i,[token,prob]] of [['左门','0.72'],['右门','0.28']].entries()){
    const y=76+i*77;
    for(const [j,v] of ['入口','前厅','问',token].entries())s+=box(85+122*j,y,107,53,v,j<2?'input':j===2?'focus':'trial',19);
    s+=box(595,y,152,53,prob,'trial',22);
  }
  return s+text(207,22,'完全相同的前缀','input',18)+text(451,22,'替换未来','trial',18)+text(595,22,'左门的概率','trial',18)+
    line(390,41,390,197,'quiet',2.6,true)+text(329,210,'比较这里','focus',17)+arrow(329,196,329,183,'focus',2);
},'若在「问」的位置已经产生差异，先查时间对齐，再逐层查未来列。');

// One directed graph, three views. Arrows stop short of the target circle.
function rooms(){
  const coords={H:[62,147],P:[191,62],Q:[191,147],R:[191,232],U:[347,36],V:[347,122],T:[347,220]};
  let s='';
  for(const [a,b,t] of [['H','P'],['H','Q','focus'],['H','R'],['P','U'],['P','V'],['Q','V'],['Q','T','focus'],['R','T']]){
    const [x,y]=coords[a],[u,v]=coords[b],d=Math.hypot(u-x,v-y),dx=(u-x)*25/d,dy=(v-y)*25/d;
    s+=arrow(x+dx,y+dy,u-dx,v-dy,t||'quiet',t?3.3:1.6);
  }
  s+=curve(331,55,297,82,216,63,'trial');
  for(const [v,[x,y]] of Object.entries(coords))s+=node(x,y,v,'HQT'.includes(v)?'focus':v==='U'?'trial':'input',v==='T',22,19);
  return s;
}
lesson('retreat','从 U 看见旧房间 P 时回退，别把死路交给巡检员',278,()=>rooms()+
  box(538,51,270,68,['第一次进入','H → P → U'],'trial',18)+
  box(538,137,270,71,['P 和 V 都已检查','退回到 H'],'input',18)+
  box(538,225,270,71,['交付路线','H → Q → T'],'focus',18),
  'Q 通往 V，但 V 之前已检查过。下一条可尝试的通道通向 T。');

function frontier(rows,stack){
  let s='';
  for(const [i,a] of rows.entries()){
    const y=32+i*54,t=stack?'link':'input';
    s+=text(426,y,'取 '+['H','P',stack?'U':'Q',stack?'V':'R',stack?'Q':'U'][i],'quiet',17);
    for(const [j,v] of a.split('').entries()){
      const next=stack?j===a.length-1:j===0;
      s+=box(485+j*50,y,45,42,v,next?'focus':t,19);
    }
  }
  return s;
}
lesson('lifo','右端是栈顶，逆序压入才能先取 P',279,()=>rooms()+frontier(['RQP','RQVU','RQV','RQ','RT'],true),
  '每行高亮下一次将弹出的房间。最后取出 T 时，R 仍在栈底。');
lesson('fifo','左端是队首，先发现的父节点保留下来',279,()=>rooms()+frontier(['PQR','QRUV','RUVT','UVT','VT'],false),
  '扩展 Q 时 T 已入队。扩展 R 时无需再加入一次，也不用改父节点。');

function tollMap(){
  let s='';
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
    const x=63+102*i,y=61+j*115,cost=j===0&&(i===1||i===2);
    s+=box(x,y,75,71,[j?'('+i+',1)':i===0?'H':i===3?'T':'收费',cost?'9':i===0&&!j?'0':'2'],cost?'trial':j?'focus':'input',17);
    if(i<3)s+=arrow(x+40,y,x+62,y,j?'focus':'trial',2.4);
  }
  s+=arrow(63,101,63,137,'focus',2.6)+arrow(369,137,369,101,'focus',2.6);
  return s;
}
lesson('toll','路线的步数和进入格子的费用是两笔账',234,()=>tollMap()+
  box(555,61,240,78,['直达，走三步','9 + 9 + 2 = 20'],'trial',19)+
  box(555,176,240,78,['绕行，走五步','2 × 5 = 10'],'focus',19),
  '上排到下排多走两步，却避开了两个收费格。起点初始费用为零。');
lesson('lowerbound','剩余费用的下界与已付费用一起决定出队顺序',250,()=>tollMap()+
  box(555,61,240,87,['右行，到 (1, 0)','9 + 2 × 2 = 13'],'trial',18)+
  box(555,176,240,87,['下行，到 (0, 1)','2 + 2 × 4 = 10'],'focus',18)+
  text(217,235,'每次进入普通格都要付 2','quiet',17),
  '下行要多走，但费用下界更低。下一次从前沿取出下排的第一个格子。');

lesson('projection','先找到均值点，第一主轴经过它而非原点',296,()=>{
  const X=a=>43+39*a,Y=a=>262-39*a;
  let s=arrow(25,Y(0),339,Y(0))+arrow(X(0),278,X(0),6);
  for(const i of [1,2,3,4,5,6])s+=text(X(i),281,i,'quiet',16)+text(26,Y(i),i,'quiet',16);
  s+=line(X(0),Y(1),X(5.42),Y(6.42),'focus',3);
  s+=line(X(2),Y(5),X(4),Y(3),'trial',2,true);
  for(const [x,y] of [[1,2],[5,6],[4,3],[2,5]])s+=dot(X(x),Y(y),'input',6);
  s+=dot(X(3),Y(4),'focus',6);
  return s+text(X(4)+18,Y(3)+4,'(4, 3)','input',17,580,'start')+text(X(3)+47,Y(4)-8,'均值','focus',17,620,'start')+
    box(512,51,320,75,['第一主轴','y = x + 1'],'focus',19)+
    box(512,144,320,75,['第三点投到均值','(4, 3) → (3, 4)'],'trial',19)+
    box(512,238,320,75,['沿轴方差 4，垂直方差 1','保留 4 / 5 = 80%'],'input',19);
},'虚线与主轴垂直。虚线上的两个点在一维里都记作坐标 0。');

lesson('objectives','改变同一个分数时，三种损失的斜率怎样变化',212,()=>{
  let s=text(91,28,'损失导数','quiet',18)+text(312,28,'s = 0.5','input',19)+text(570,28,'s = 2','focus',19);
  for(const [i,[name,a,b]] of [['平方损失',-1.5,0],['交叉熵',-.378,-.119],['铰链损失',-1,0]].entries()){
    const y=74+i*53;
    s+=text(92,y,name,'quiet',18);
    for(const [j,v] of [a,b].entries()){
      const x=391+j*242,t=j?'focus':'input';
      s+=line(x,y-22,x,y+22,'quiet',1.5);
      if(v)s+=rectangle(x+v*99,y-11,-v*99,22,t,1);
      s+=text(x+v*99-8,y,v.toString().replace('-','−'),t,17,610,'end');
    }
  }
  return s;
},'分数升到 2 时，只有逻辑回归的这个样本还在推动分数继续上升。');

lesson('similarity','比较长度、夹角和距离，得到的候选排序不同',276,()=>{
  const X=x=>49+53*x,Y=y=>239-53*y;
  let s=arrow(X(0),Y(0),306,Y(0))+arrow(X(0),Y(0),X(0),9);
  s+=arrow(X(0),Y(0),X(3),Y(4),'input',3)+line(X(1),Y(0),X(3),Y(4),'trial',2,true);
  s+=line(X(1),Y(0),X(2),Y(0),'focus',5);
  for(const [x,y,name,t] of [[3,4,'a (3, 4)','input'],[2,0,'b (2, 0)','focus'],[1,0,'q (1, 0)','trial']]){
    s+=dot(X(x),Y(y),t,6)+text(X(x)+(y?17:x===1?-14:17),Y(y)+(y?0:22),name,t,17,640,y?'start':'middle');
  }
  return s+text(94,95,'长度 5','input',17)+
    box(505,50,331,70,['点积更大','a 的 3 大于 b 的 2'],'input',18)+
    box(505,139,331,70,['距离更短','b 距离 1，a 距离 √20'],'trial',18)+
    box(505,226,331,70,['与查询同向','b 的余弦为 1'],'focus',18);
},'把两个候选都变成单位向量之后，长度不再影响点积排序。');

lesson('routes','同一个权重从两个位置分别收到 9 和 5',239,()=>{
  let s=box(75,116,115,66,['共享 w','0.5'],'input',19)+box(619,116,118,66,['汇总 c','6'],'focus',19);
  for(const [i,[h,d,a,b]] of [[5,6,'3/4','1.5 × 6 = 9'],[9,10,'1/4','0.5 × 10 = 5']].entries()){
    const y=i?188:49,sy=i?141:91;
    s+=arrow(136,sy,245,y,'input',2.5)+box(327,y,153,58,'h'+(i?'₂':'₁')+' = '+h,'link',20)+arrow(409,y,554,sy,'link',2.5);
    s+=text(185,y+(i?13:-14),'× '+d+(i?' + 4':' + 2'),'input',17)+text(490,y+(i?10:-10),'× '+a,'link',17);
    s+=text(327,y+(i?-50:50),b,'trial',18,650);
  }
  return s;
},'沿箭头看前向。反传时从损失导数 2 出发，两路贡献相加得到 14。');

lesson('evaluation','四个目标命中和一幅轮廓改善使用不同分母',237,()=>{
  let s=text(19,51,'检测候选','quiet',18,600,'start');
  for(const [i,v] of ['命中','命中','命中','命中','重复','背景'].entries()){
    s+=box(170+i*92,51,84,45,v,i<4?'focus':'trial',18);
  }
  for(const [i,[a,b]] of [[30,40],[45,50]].entries()){
    const y=133+67*i;
    s+=text(19,y,i?'点击后':'点击前','quiet',18,600,'start');
    s+=rectangle(130,y-16,300,32,'quiet',1)+rectangle(130,y-16,6*a,32,'focus',1);
    s+=text(130+a*3,y,'交集 '+a,'focus',17)+text(552,y,'预测 '+b+'，参考 50','link',18);
  }
  return s;
},'下方条形以 50 个参考像素为底。交集从 30 增到 45，检出数并未重算。');

lesson('optimal','两个都不再换组的划分，平方距离和不同',226,()=>{
  const X=x=>103+39*x;
  let s='';
  for(const [i,[x1,x2,n,val]] of [[.5,19/3,2,'127/6'],[2.5,10,4,'17']].entries()){
    const y=66+104*i;
    s+=text(42,y,i?'方案乙':'方案甲','quiet',17)+arrow(83,y,531,y);
    for(const [j,x] of [0,1,4,5,10].entries()){
      const t=j<n?'link':'input';
      s+=dot(X(x),y,t,6)+text(X(x),y+22,x,t,16);
    }
    for(const [j,x] of [x1,x2].entries())s+=plus(X(x),y-28,j?'input':'link',8);
    const b=X((x1+x2)/2);
    s+=line(b,y-41,b,y+25,'trial',2.5,true);
    s+=box(610,y-5,131,69,['平方和',val],i?'focus':'quiet',18);
  }
  return s;
},'十字是中心，虚线是中点。两个方案都很稳定，第二个的损失更小。');
