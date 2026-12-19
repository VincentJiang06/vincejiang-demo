import {text,arrow,line,box,circle,path,rectangle,node} from './draw.mjs';
import {compare,panel,pipeline,plot,plus,cross,dot,doubleArrow} from './ai-diagrams.mjs';

// Tiny pixel masks, all from the same scene. Identity changes in the last panel.
function taskMasks(){
  const people=[[0,0],[3,1]];
  const pixels=[[1,0],[1,1],[0,2],[1,2],[2,2],[1,3],[0,4],[2,4]];
  let s='';
  for(const [i,stage] of ['图像分类','目标检测','语义分割','实例分割'].entries()){
    const x=24+i*193;
    s+=text(x+85,23,stage,'input',19,660)+rectangle(x,49,170,157,'quiet',3,1);
    for(const [j,[a,b]] of people.entries()){
      const u=x+16+23*a,v=58+23*b,tone=i===3&&j?'link':i>1?'focus':'quiet';
      for(const [tx,ty] of pixels)s+=rectangle(u+23*tx+1,v+23*ty+1,20,20,tone,1,1.9);
      if(i===1)s+=path(`M${u-2} ${v-2}h72v117h-72Z`,j?'link':'input',3);
    }
    s+=text(x+85,232,['有行人','两个框','同一类别','两种编号'][i],'quiet',18);
  }
  return panel('相同的两个人在四种任务下得到不同的标签',s,249,'语义分割只写像素类别，实例分割还要保留每个人的身份');
}

function folds(n){
  let s='';
  const w=112;
  for(let j=0;j<5;j++)s+=text(211+j*w,27,`第 ${j+1} 组`,'input',18,630);
  for(let i=0;i<5;i++){
    const y=68+42*i;
    s+=text(83,y,`第 ${i+1} 轮`,'quiet',18);
    for(let j=0;j<5;j++)s+=box(211+j*w,y,w-5,37,i===j?'验证':'训练',i===j?'focus':'quiet',17);
  }
  return panel('每组使用者恰好验证一次，每轮只在训练组估计预处理参数',s,261,
    n===20?'每组 4 人 × 5 条。每轮 80 条训练，20 条验证':'10 位说话者单独留出。其余每组 8 人 × 20 段，每轮 640 段训练、160 段验证');
}

function roc(n){
  const ticks=n===2?[0,.5,1]:[0,[1/3,'⅓'],[2/3,'⅔'],1];
  const steps=n===2?[['input','每纳入一名正例','纵轴上升 1/2'],['link','每纳入一名负例','横轴增加 1/2'],['focus','两段面积合计','1/4 + 1/2 = 3/4']]:
    [['input','阈值 0.90','误报 0，找回 1/3'],['link','阈值 0.65','误报 1/3，找回 2/3'],['focus','阈值 0.30','误报 2/3，全部找回']];
  return plot('按正、负交替的高分到低分顺序，逐个加入样本',{
    x:[0,1],y:[0,1],xt:ticks,yt:ticks,xlabel:'假阳性率  FPR',ylabel:'真阳性率  TPR',legend:steps,
    draw:({pt,px,py,mark})=>{
      let s='';
      for(let i=0;i<n;i++){
        const a=i/n,b=(i+1)/n;
        s+=rectangle(px(a),py(b),px(b)-px(a),py(0)-py(b),'focus',0,.5);
        s+=arrow(...pt(a,a),...pt(a,b),'input',3.3)+arrow(...pt(a,b),...pt(b,b),'link',3.3);
        s+=mark(a,b,n===3?steps[i][0]:'focus',4.5);
      }
      return s;
    },foot:n===2?'四对正负组合中，正例得分更高的有三对':'九对正负组合中，六对排序正确。阴影面积为 (1 + 2 + 3) / 9 = 2/3'
  });
}

function bias(){
  const x=z=>77+(z-2)*108;
  let s=arrow(47,130,761,130,'quiet',2);
  for(let i=2;i<=8;i++)s+=line(x(i),125,x(i),135)+text(x(i),151,i,'quiet',17);
  for(const [z,name,tone] of [[3,'预测 A','input'],[4,'真值','trial'],[5,'预测均值','focus'],[7,'预测 B','input']])
    s+=dot(x(z),130,tone,6)+text(x(z),99,name,tone,18,640);
  s+=doubleArrow(x(3),58,x(5),58,'input')+doubleArrow(x(5),58,x(7),58,'input')+
    text(x(4),29,'与均值相差 2','input')+text(x(6),29,'与均值相差 2','input')+
    doubleArrow(x(4),186,x(5),186,'trial')+text(x(4.5),211,'偏差 5 − 4 = 1','trial',18);
  return panel('两次拟合的预测围绕均值 5 分布，真实条件均值是 4',s,230,'偏差平方 1　＋　方差 4　＋　不可约噪声 2　＝　期望误差 7');
}

function precision(){
  const tile=(x,y,k,tone)=>{
    let s=text(x+151,y,k?'实际为正的 20 个':'预测为正的 30 个',tone,20,650);
    for(let i=0;i<(k?20:30);i++){
      const u=x+26+(i%10)*28,v=y+48+28*Math.floor(i/10);
      s+=i<18?dot(u,v,'focus',8):cross(u,v,'trial',6);
    }
    return s+text(x+151,y+153,k?'召回率 18 / 20 = 90%':'查准率 18 / 30 = 60%',tone,20,650);
  };
  return panel('相同的 18 个真阳性，左边加入 12 个误报，右边加入 2 个漏报',
    tile(51,31,false,'input')+tile(447,31,true,'link')+line(400,12,400,209,'quiet',1,true),215,
    '圆点都是找回的正例。左侧叉号是误报 FP，右侧叉号是漏报 FN');
}

function checkpoints(){
  return plot('第十轮验证损失最低，随后训练损失继续下降',{
    x:[5,20],y:[0,10],xt:[5,10,15,20],yt:[0,2,4,6,8,10],xlabel:'训练轮数',ylabel:'损失',
    legend:[['input','训练集','8 → 4 → 2 → 1'],['trial','验证集','9 → 5 → 6 → 8'],['focus','第 10 轮','保留验证损失 5 的模型']],
    draw:({pt,mark})=>{
      let s=line(...pt(10,0),...pt(10,5),'focus',2,true);
      for(const [values,tone] of [[[8,4,2,1],'input'],[[9,5,6,8],'trial']]){
        for(const [i,v] of values.entries()){
          if(i)s+=line(...pt(i*5,values[i-1]),...pt(i*5+5,v),tone,3);
          s+=mark(i*5+5,v,tone);
        }
      }
      return s+circle(...pt(10,5),11,'focus',2)+mark(10,5,'trial',4);
    },foot:'验证损失从 5 增至 8 的同时，训练损失从 4 降至 1'
  });
}

function poly(){
  let s=text(168,25,'已知的特征行','input',20)+text(417,25,'待估系数','link',20)+text(633,25,'逐行内积','focus',20);
  for(const [i,vals] of [[1,'−1',1],[1,0,0],[1,2,4]].entries()){
    const y=70+i*55;
    for(const [j,v] of vals.entries())s+=box(76+j*92,y,86,50,v,i===2?'input':'quiet',21);
    s+=box(417,y,91,50,i+1,'link',21)+box(634,y,228,50,['1 − 2 + 3 = 2','1 + 0 + 0 = 1','1 + 4 + 12 = 17'][i],i===2?'focus':'quiet',19);
  }
  s+=text(339,126,'×','quiet',26)+text(490,126,'=','quiet',26);
  return panel('已知 x 和 x 的平方分别占一列，预测对未知系数线性',s,216,'最后一行的三个特征 1、2、4 各乘一个系数，再相加得到 17');
}

function rankFit(slope){
  const first=slope===1;
  // Use one scale in both directions so the right angle has geometric meaning.
  const p=(a,b)=>[95+a*85,307-b*85];
  const foot=first?[1.5,1.5]:[.6,1.2];
  let s=arrow(...p(-.5,0),...p(3.85,0))+arrow(...p(0,-.4),...p(0,3.43))+
    text(441,307,first?'θ₁':'w₁')+text(70,23,first?'θ₂':'w₂');
  for(let i=1;i<=3;i++)s+=text(p(i,0)[0],328,i,'quiet',16)+text(73,p(0,i)[1],i,'quiet',16);
  s+=line(...p(-.3,3.3/slope),...p(3.3,-.3/slope),'input',3)+line(...p(0,0),...p(...foot),'focus',3);
  for(const pair of first?[[1,2],[2,1]]:[[1,1],[3,0]])s+=dot(...p(...pair),'link',6);
  s+=dot(...p(...foot),'focus',6);
  s+=box(625,77,302,94,[first?'θ₁ + θ₂ = 3':'w₁ + 2w₂ = 3','直线上每一点训练残差为零'],'input',18)+
    box(625,180,302,83,first?['(1, 2) 与 (2, 1)','在新点 (1, 0) 给出 1 与 2']:['(1, 1) 与 (3, 0)','在新点 (1, 0) 给出 1 与 3'],'link',18)+
    box(625,277,302,84,['原点到直线的垂足',first?'(1.5, 1.5)':'(0.6, 1.2)'],'focus',18);
  return panel('系数平面上的零残差解与最短解',s,345,'图中的横纵轴是两个系数。沿蓝线换解不会改变已经拟合的训练值');
}

function projection(){
  const o=[52,229],y=[334,39],fit=[334,229],moved=[452,229];
  let s=arrow(30,229,507,229,'quiet',2)+arrow(...o,...y,'input',3)+arrow(...o,...fit,'focus',4)+
    arrow(...fit,...y,'trial',3)+arrow(...fit,...moved,'link',3)+line(...moved,...y,'link',2,true)+
    path('M334 213h16v16','quiet',1.7)+text(334,21,'观测 y','input')+text(194,253,'拟合 ŷ','focus')+
    text(291,148,'残差 e','trial',17)+text(395,253,'移动 Xd','link',17)+text(418,103,'e − Xd','link',17)+
    box(654,80,247,93,['正交条件','Xᵀe = 0'],'focus',20)+box(654,204,247,109,['新残差平方和','‖e‖² + ‖Xd‖²'],'link',19);
  return panel('在残差与一个拟合变化量张成的截面上读勾股关系',s,277,'横向代表列空间内可行的变化。直角边 e 固定，移开垂足只会增加平方和');
}

function ridge(){
  return plot('同一份一维数据，Ridge 的最低点为 0.2，Lasso 的折点为 0',{
    x:[-.5,.7],y:[0,1],xt:[-.4,-.2,0,.2,.4,.6],yt:[0,.25,.5,.75,1],xlabel:'系数 w',ylabel:'总损失',
    legend:[['input','无惩罚','w = 0.4'],['link','加 w² / 2','w = 0.2'],['trial','加 |w|','w = 0']],
    draw:({curve,mark,pt})=>{
      const base=w=>(w-.4)**2/2;
      return line(...pt(0,0),...pt(0,1),'quiet',1,true)+curve(base,'input')+curve(w=>base(w)+w*w/2,'link')+
        curve(w=>base(w)+Math.abs(w),'trial')+mark(.4,0,'input')+mark(.2,.04,'link')+mark(0,.08,'trial');
    },foot:'三条曲线共用平方误差 (w − 0.4)² / 2，读各自最低点的横坐标'
  });
}

function pca(k){
  const a=k?3:2,s=k?66:81,center=400;
  const p=(x,y)=>[center+s*x,142-s*y];
  let body=arrow(65,142,729,142,'focus',3)+arrow(400,262,400,19,'quiet',1.7)+text(745,142,'x','focus')+text(379,18,'y');
  for(const j of k?[-3,3]:[0]){
    for(const sign of [-1,1]){
      const [x,y]=p(j,sign);
      body+=(sign===1?plus(x,y,'input'):cross(x,y,'trial'))+arrow(x,y+sign*14,x,142-sign*11,'link',2,true)+
        text(x+22,y,`(${j}, ${sign})`,sign===1?'input':'trial',17,600,'start');
    }
    body+=dot(...p(j,0),'link',6);
  }
  for(const x of [-a,a]){
    if(!k)body+=dot(...p(x,0),'input',6);
    body+=text(p(x,0)[0]-(k?26:0),168,x,'quiet',17);
  }
  if(!k)body+=text(395,290,'横轴平方和 8，纵轴平方和 2。保留 8 / 10 的方差','input',18);
  else body+=text(395,290,'横轴保留 36 / 40 的方差。换到纵轴，以 0 为阈值就能分开两类','input',18);
  return panel('垂直投向横轴时，两个不同高度的样本落在同一点',body,310,
    k?'横轴坐标无论取 −3 还是 3，都同时有正例和负例':'上、下两点在主轴上的坐标都是 0，重构也都回到原点');
}


function threshold(){
  const sig=z=>1/(1+Math.exp(-z));
  return plot('同一个分数通过 sigmoid 后落在两条概率阈值之间',{
    x:[-3,3],y:[0,1],xt:[-3,-2,-1,0,1,2,3],yt:[0,.2,.5,.8,1],xlabel:'分数 z',ylabel:'正类概率 p',
    draw:({curve,mark,pt})=>{
      let s=curve(sig,'input');
      for(const [z,y,t] of [[0,.5,'focus'],[Math.log(4),.8,'trial']])
        s+=line(...pt(-3,y),...pt(3,y),t,2,true)+line(...pt(z,0),...pt(z,y),t,1.7,true)+mark(z,y,t);
      return s+mark(1,sig(1),'input');
    },legend:[['input','样本 (2, 2)','z = 1，p ≈ 0.731'],['focus','判正门槛 0.5','z ≥ 0，判为正'],['trial','判正门槛 0.8','z ≥ ln 4，判为负']],
    foot:'在输入平面，两条边界分别是 2x₁ − x₂ = 1 和 2x₁ − x₂ = 1 + ln 4'
  });
}
function losses(mode){
  const hinge=mode==='hinge';
  const logistic=m=>Math.log1p(Math.exp(-m)),svm=m=>Math.max(0,1-m);
  return plot('逻辑回归与铰链损失怎样随真类方向的分数变化',{
    x:[-2,3],y:[0,3.1],xt:[-2,-1,0,1,2,3],yt:[0,1,2,3],xlabel:'带标签的分数  m = yf(x)',ylabel:'单个样本的损失',
    draw:({curve,mark,pt})=>{
      let s=line(...pt(0,0),...pt(0,3.1),'quiet',1.1,true)+line(...pt(1,0),...pt(1,3.1),'quiet',1.1,true);
      if(!hinge)s+=curve(logistic,'input');
      s+=curve(svm,'trial');
      for(const a of hinge?[-.5,.5,1.5]:[2])s+=mark(a,svm(a),'trial',4.5);
      if(!hinge)s+=mark(2,logistic(2),'input',4);
      return s;
    },legend:hinge?[['trial','m = −0.5，损失 1.5','分类错误'],['link','m = 0.5，损失 0.5','分类正确，间隔不够'],['focus','m ≥ 1，损失为 0','达到所需间隔']]:
      [['input','逻辑回归','ln(1 + exp(−m))'],['trial','线性软间隔 SVM','max(0, 1 − m)'],['focus','当 m = 2','两者约为 0.127 和 0']],
    foot:hinge?'横坐标 0 区分类别对错，1 区分是否达到要求的间隔':'同一种优化算法可以用来最小化两种不同的损失'
  });
}
function bce(){
  const a=Math.log(.25),sig=z=>1/(1+Math.exp(-z));
  return plot('把同样的概率 0.2 分别代入正例和负例的交叉熵',{
    x:[-3,3],y:[0,3.1],xt:[-3,[a,'−ln 4'],0,1,2,3],yt:[0,1,2,3],xlabel:'模型分数 z',ylabel:'交叉熵 ℓ',
    legend:[['input','p = 0.2，真实 y = 1','斜率 p − y = −0.8'],['link','p = 0.2，真实 y = 0','斜率 p − y = 0.2']],
    draw:({curve,mark,pt})=>{
      const pos=z=>-Math.log(sig(z)),neg=z=>-Math.log(1-sig(z));
      return line(...pt(a,0),...pt(a,3.1),'quiet',1.4,true)+curve(pos,'input')+curve(neg,'link')+
        arrow(...pt(a,pos(a)+.28),...pt(a+.96,pos(a)+.28),'input',3)+arrow(...pt(a,neg(a)+.28),...pt(a-.98,neg(a)+.28),'link',3)+
        mark(a,pos(a),'input')+mark(a,neg(a),'link');
    },foot:'箭头指向降低损失的分数方向。正例应增大分数，负例应减小分数'
  });
}
function convergence(){
  let s='';
  for(const [r,values] of [[0,['10','2','0.4','0.08','0.016','0.0032']],[1,['100','4','0.16','0.0064','0.000256','0.00001024']]]){
    const y=98+78*r;
    s+=text(58,y,r?'θ²':'|θ|',r?'link':'input',21,640);
    for(const [i,v] of values.entries()){
      const x=158+i*112,first=r?3:5;
      if(!r)s+=text(x,34,`第 ${i} 步`,'quiet',17);
      s+=box(x,y,108,63,v,i===first?'focus':i>first?'quiet':r?'link':'input',17,i===first?3:1.3);
    }
  }
  return panel('同样的阈值 0.01，参数和函数值在不同的步骤首次达标',s,220,
    '从第 0 步起算。函数值到第 3 步低于 0.01，参数绝对值到第 5 步才低于 0.01');
}
function softmax(){
  let s=text(399,29,'分数取指数后，三类共同分配 4 份','quiet',20);
  for(const [i,[p,t]] of [[.5,'input'],[.25,'link'],[.25,'trial']].entries()){
    const a=[0,.5,.75][i],x=39+726*(a+p/2);
    s+=box(x,91,726*p-4,68,[['第一类　2 / 4','第二类　1 / 4','第三类　1 / 4'][i],['0.50','0.25','0.25'][i]],t,19);
    s+=arrow(x,134,x,166,t)+text(x,192,['0.50 − 0','0.25 − 1','0.25 − 0'][i],t,19)+text(x,224,['+0.50','−0.75','+0.25'][i],t,21,650);
  }
  return panel('每类概率减去其真值指示数，得到三个分数梯度',s,245,'真正的第二类梯度为负。三个导数相加为 0，因为给所有分数加同一常数不改变概率');
}

function separable(){
  const f=w=>2*Math.log1p(Math.exp(-w));
  return plot('可分样本全都分对后，对数损失仍在减小',{
    x:[0,6],y:[0,1.5],xt:[0,1,2,3,4,5,6],yt:[0,.5,1,1.5],xlabel:'正权重 w',ylabel:'两例损失总和',
    legend:[1,3,5].map(w=>['input',`w = ${w}，两例都分对`,`损失约为 ${f(w).toFixed(4)}`]),
    draw:({curve,mark})=>curve(f,'input')+[1,3,5].map(w=>mark(w,f(w),'input',4)).join(''),
    foot:'两个样本的带标签分数都是 w。有限的 w 再大，每项 ln(1 + exp(−w)) 仍为正'
  });
}
function footOfNormal(exercise){
  const p=(u,v)=>[69+89*u,332-89*v];
  const a=exercise?[1,3]:[2,2], b=exercise?[.4,2.2]:[1.52,1.36];
  const [x,y]=p(...b);
  let s=arrow(...p(0,0),...p(4.3,0))+arrow(...p(0,0),...p(0,3.55))+
    text(467,332,'u')+text(48,22,'v')+line(...p(-.22,2.665),...p(3.64,-.23),'link',3)+
    line(...p(...a),...p(...b),'focus',3.4)+path(`M${x+8} ${y+6}l6 -8l-8 -6`,'focus',1.7);
  for(let i=1;i<=3;i++)s+=text(p(i,0)[0],351,i,'quiet',15)+text(46,p(0,i)[1],i,'quiet',15);
  s+=dot(...p(...a),'input',6)+dot(...p(...b),'focus',5)+
    text(p(...a)[0]+13,p(...a)[1]-11,exercise?'(1, 3)':'(2, 2)','input',18,610,'start')+
    text(x-(exercise?6:2),y+(exercise?34:26),'垂足','focus',17,610,exercise?'middle':'end')+
    box(631,74,292,76,['同一条分界线','3u + 4v = 10'],'link',19)+
    box(631,178,292,89,exercise?['原分数 10，法向量长 10','距离 1，标签为负']:['原分数 4，法向量长 5','沿法线退回 0.8'],'input',18)+
    box(631,283,292,86,['垂足坐标',exercise?'(0.4, 2.2)':'(1.52, 1.36)'],'focus',19);
  return panel('点到分界线的距离沿单位法向量测量',s,366,exercise?'分数和法向量都减半，预测不变，含标签的几何间隔仍为 −1':'将分数和法向量都放大 10 倍，距离仍是 40 / 50 = 0.8');
}
function hull(exercise){
  const a=exercise?4:2,lo=exercise?0:1,hi=exercise?6:3,scale=exercise?46:104;
  const p=(u,v)=>[105+scale*u,exercise?323-v*scale:182-(v-2)*scale];
  let s='';
  for(const [x,tone] of [[0,'trial'],[a/2,'focus'],[a,'input']]){
    s+=line(...p(x,lo-.25),...p(x,hi+.25),tone,2.5,x!==a/2);
  }
  s+=line(...p(0,2),...p(a,lo),'quiet',2,true)+line(...p(a,lo),...p(a,hi),'input',3.5)+
    doubleArrow(...p(.1,2),...p(a-.1,2),'focus')+text(p(a/2,2)[0]+17,p(0,2)[1]-22,a,'focus',21,680)+
    cross(...p(0,2),'trial')+text(58,p(0,2)[1],'(0, 2)','trial',17)+
    circle(...p(a,2),6,'focus',2.6)+text(p(a,2)[0]+14,p(a,2)[1],`(${a}, 2)`,'focus',18,640,'start');
  for(const v of [lo,hi])s+=plus(...p(a,v),'input')+text(p(a,v)[0]+14,p(a,v)[1],`(${a}, ${v})`,'input',18,620,'start');
  s+=box(611,76,334,87,['离负点最近的正样本',exercise?'斜边长 √20，仍有余量':'斜边长 √5，仍有余量'],'input',19)+
    box(611,184,334,87,['把整条正类线段计入',`最短距离降到 ${a}`],'focus',19)+
    box(611,292,334,87,[`分界线 u = ${a/2}`,`两侧各留 ${a/2}，总宽 ${a}`],'link',19);
  return panel('先找离负点最近的正类凸包点，再检查上下界能否相等',s,350,
    exercise?'正类线段上标出的空心点是下端的 2/3 与上端的 1/3 的加权和':'正类中点的分数等于两端分数的平均，同样要达到正间隔');
}
function kernel(){
  let s=text(400,27,'以 x = 2、z = 3 为例，逐项比较两种算法','input',19);
  for(const [j,v] of [['x² · z²','4 × 9','36'],['√2x · √2z','2 × 2 × 3','12'],['1 · 1','1 × 1','1']].entries()){
    const x=155+245*j;
    s+=box(x,94,211,72,v.slice(0,2),j===1?'trial':'input',19)+arrow(x,134,x,165,'quiet')+text(x,189,v[2],'focus',22,670);
    if(j<2)s+=text(x+123,188,'+','quiet',21);
  }
  s+=box(400,251,686,56,'36 + 12 + 1  =  49  =  (2 × 3 + 1)²','focus',20);
  return panel('多项式特征的内积与直接计算二次核逐项相等',s,292,'两个 √2 相乘得到 2。若漏掉这个缩放，中间项只有 6');
}

function norm(){
  const p=(x,y)=>[92+60*x,41+60*y];
  let s='';
  for(let i=0;i<=3;i++)s+=line(...p(i,0),...p(i,4),'quiet',1,true);
  for(let i=0;i<=4;i++)s+=line(...p(0,i),...p(3,i),'quiet',1,true);
  s+=line(...p(0,0),...p(3,0),'input',3)+arrow(...p(3,0),...p(3,4),'input',3)+
    arrow(...p(0,0),...p(3,4),'focus',3)+dot(...p(0,0),'link')+
    text(182,20,'向右 3','input',17)+text(315,163,'向下 4','input',17)+text(166,180,'5','focus',21,650)+
    text(272,307,'(3, −4)','focus',18);
  for(const [j,[tone,metric,result]] of [['input','L₁　沿网格边走','3 + 4 = 7'],['focus','L₂　沿直线走','√(3² + 4²) = 5'],['link','L∞　取最大坐标差','max(3, 4) = 4']].entries())
    s+=box(590,60+j*98,365,83,[metric,result],tone,19);
  return panel('同一个位移在三种范数下的长度',s,326,'三角形的两条直角边分别长 3 和 4。距离随允许的移动方式而变');
}
function kmeans(){
  const x=t=>77+t*106;
  let s='';
  for(const [i,a] of [0,.5].entries()){
    const y=72+i*128;
    s+=text(391,y-46,i?'固定归属，改用各自的均值':'两个初始中心为 0 和 5','quiet',18)+line(43,y,755,y);
    for(const t of [0,1,5,6])s+=dot(x(t),y,t>2?'link':'input',6)+text(x(t),y+25,t,'quiet',17);
    for(const t of [a,a+5]){
      s+=plus(x(t),y-21,'focus',7)+line(x(t),y-12,x(t),y-6,'focus',1.5);
      if(i)s+=text(x(t),y+26,t,'focus',18,640);
    }
    const cut=a+2.5;
    s+=line(x(cut),y-26,x(cut),y+11,'trial',1.8,true)+text(x(cut),y+27,`分界 ${cut}`,'trial',17);
  }
  return panel('样本用圆点表示，均值用十字表示，分配边界在两个中心的中点',s,252,
    '前两点归为一簇，后两点归为一簇。更新后每点误差平方为 0.25，合计由 2 降到 1');
}
function density(){
  const x=z=>98+203*z;
  let s='';
  for(const [i,c] of [.4,.8].entries()){
    const y=42+i*58,t=i?'link':'input';
    s+=box(x(c),y,203,41,`${c} 的半径 0.5`,t,17);
    for(const a of [c-.5,c+.5])s+=line(x(a),y+20,x(a),153,t,1.4,true);
  }
  s+=line(54,158,764,158)+text(560,72,'计数包含点自身','quiet',18)+text(560,105,'成为核心至少要 3 个点','quiet',18);
  for(const [i,z] of [0,.4,.8,1.2,3].entries()){
    s+=i===4?cross(x(z),158,'trial'):i===1||i===2?dot(x(z),158,'focus',7):circle(x(z),158,7,'input',2.6);
    const t=['input','focus','focus','input','trial'][i];
    s+=text(x(z),188,z,t,17)+text(x(z),219,['边界 2','核心 3','核心 3','边界 2','噪声 1'][i],t,17,620);
  }
  return panel('两个邻域内各有三个点，两个核心可以互相到达',s,243,
    '0 在 0.4 的邻域里，可以被收进簇。它自己的邻域只有两个点，无法继续扩张');
}
function trees(){
  let s='';
  for(const [j,[head,h]] of [['单链接',5],['平均链接',7],['完全链接',9]].entries()){
    const x=62+j*260,y=z=>255-z*24,t=['input','focus','link'][j];
    s+=line(x+30,y(h),x+150,y(h),t,3)+text(x+90,y(h)+(h===5?19:-19),h,t,18,660);
    for(const d of [0,120]){
      const u=x+d;
      s+=path(`M${u} 255 V${y(2)} h60 V255`,t,2)+line(u+30,y(2),u+30,y(h),t,2);
    }
    for(let i=0;i<4;i++)s+=text(x+i*60,274,'ABCD'[i],t,17);
    s+=text(x-17,y(2),2,t,16)+text(x+90,307,head,t,19,650);
  }
  s+=line(28,111,770,111,'trial',1.55,true)+text(24,93,'6','trial',17);
  return panel('把树切在同一高度，三种跨簇距离给出的组数可能不同',s,326,
    '在高度 6 处横切。单链接已经连成一簇，平均和完全链接各余两簇');
}
function bridge(){
  let s='';
  for(const [i,name] of ['单链接','DBSCAN','K-means'].entries()){
    const y=56+i*86;
    s+=text(79,y,name,'quiet',18,630);
    for(let k=0;k<8;k++){
      if(i===1)continue;
      if(i===2&&k===4)continue;
      s+=line(199+66*k,y,265+66*k,y,i===2&&k>=5?'link':'input',2.3);
    }
    for(const [j,x] of [199,727].entries()){
      const t=j&&i?'link':'input';
      for(const [a,b] of [[-20,-9],[2,-22],[0,0],[16,14],[-13,19],[23,-7]])
        s+=dot(x+a,y+b,t,5.5);
    }
    for(let k=1;k<8;k++){
      const x=199+66*k;
      if(i===1){
        s+=k===1||k===7?circle(x,y,6,k===1?'input':'link',2.5):cross(x,y,'trial',6);
      }else s+=dot(x,y,k>=5&&i?'link':'input',6);
    }
  }
  return panel('两团稠密点，中间相邻点距小于半径，但链中每点只有前后两个邻居',s,274,
    '示意图中，单链接沿细链贯通。DBSCAN 的叉号表示噪声。K-means 把链上各点分到两侧');
}
function cuts(){
  let s='';
  for(const i of [0,1]){
    const y=78+i*123;
    for(let j=0;j<3;j++){
      const x=68+j*147,hot=i||j===1;
      s+=line(x+25,y,x+123,y,hot?'trial':'quiet',j===1?2:4)+text(x+73,y-33,[5,.1,5][j],hot?'trial':'quiet',17);
      if(hot)s+=line(x+64,y+13,x+82,y-13,'trial',2.5);
    }
    for(let j=0;j<4;j++){
      const sign=i?j%2===0:j<2;
      s+=node(68+147*j,y,sign?'+1':'−1',sign?'input':'link',false,25,18);
    }
    s+=box(671,y,202,72,i?['三条边异号','总和 40.4']:['只跨中间边','总和 0.4'],i?'trial':'focus',18);
  }
  return panel('相同长度的两个分组向量，分别切断一条弱边和链上的全部三条边',s,248,
    '端点异号时，差的平方为 4。每条有斜线标记的边贡献四倍边权');
}


export function foundations({note,add}){
  note(1,1,'街景里有两位行人，标注单位怎样改变',taskMasks());
  note(1,2,'同一批旅游照片，三种训练信号',pipeline('地点标签、相似程度和长期奖励分别决定三类任务',[
    ['监督','照片与地点标签','比较预测地点与真值','识别新照片'],
    ['无监督','只有照片','按内容相似度分组','生成相册簇号'],
    ['强化','观察剩余时间','选择下一站并收回报','根据新状态再选']
  ],'检查训练时出现的地名，预测时是否仍会作为输入提供',{nameWidth:99,h:54,fs:17}));
  note(1,3,'20 位使用者按人分组，轮换五次',folds(20));
  note(1,4,'用同样的 18 个真阳性，构造两种分母',precision());
  note(1,5,'按正、负、正、负的顺序放宽阈值',roc(2));
  note(1,6,'换一次训练集，预测从 3 变到 7',bias());
  note(2,1,'二次特征怎样变成矩阵中的一列',poly());
  note(2,2,'把每个样本移到均值点的坐标系中',compare('中心化后的交叉积与横向平方和',
    [156,134,134,159,151],[['(x, y)','x − 1','y − 3','横纵乘积','横向平方'],['(0, 1)','−1','−2',2,1],['(1, 2)',0,'−1',0,0],['(2, 6)',1,3,3,1],['合计',0,0,5,2]],
    '两列偏差都加到零。斜率为 5 / 2，截距为 3 − 2.5 × 1 = 0.5',{color:(i,j)=>i===4&&j>=3?'focus':!j?'link':'quiet'}));
  note(2,3,'两列完全相同，训练集只看得见两个系数的和',rankFit(1));
  note(2,4,'正交投影为什么给出最小残差',projection());
  note(2,5,'改变惩罚函数，最低点怎样移动',ridge());
  note(2,6,'横轴保留八成方差，哪些点却无法分开',pca(false));
  note(3,1,'点 (2, 2) 的分数固定，门槛改变',threshold());
  note(3,2,'梯度正负号怎样影响下一次预测',bce());
  note(3,3,'两例对截距的影响抵消，对斜率的影响同向',compare('从每例的误差到同一次均值更新',
    [161,126,124,132,181],[['样本 (x, y)','预测 p','p − y','偏置梯度','斜率梯度 x(p − y)'],['(2, 1)','0.5','−0.5','−0.5','−1'],['(−1, 0)','0.5','0.5','0.5','−0.5'],['两例均值','0.5','0','0','−0.75']],
    '学习率 0.4。两项同时更新，偏置不变，斜率从 0 变为 0.3',{fs:17,color:(i,j)=>i===3&&j>2?'focus':j===4?'link':'quiet'}));
  note(3,4,'同一次迭代，两条停止线',convergence());
  note(3,5,'三个概率相加为 1，三个分数梯度相加为 0',softmax());
  note(3,6,'分类错误已经为零，损失却还在下降',separable());
  note(4,1,'沿法线从 (2, 2) 退回到分界线',footOfNormal(false));
  note(4,2,'用正类凸包中的点证明上界',hull(false));
  note(4,3,'同一映射下，比较两个候选新负例',compare('比较新负例在旧间隔上的约束',
    [115,160,135,129,190],[['原标量 x','映射 (u, v)','f = v − u','标签乘分数','对旧间隔的影响'],['1.5','(1.5, 0.25)','−1.25','1.25','带外，保留'],['2','(2, 1)','−1',1,'贴面，保留'],['2.5','(2.5, 2.25)','−0.25','0.25','带内，需重算']],
    '分类正确只要求标签乘分数为正，保留旧解要求它至少为 1',{fs:17,color:(i,j)=>j>=3?i===3?'trial':'focus':'quiet'}));
  note(4,4,'三个点贴面，只有两个点给法向量提供非零贡献',compare('检查一组可行乘子',
    [98,160,137,115,199],[['点','(u, v)','y · f','α','α y (u, v)'],[1,'(0, 1)',1,1,'(0, 1)'],[2,'(1, 0)',1,1,'(−1, 0)'],[3,'(3, 4)',1,0,'(0, 0)'],[4,'(4, 9)',5,0,'(0, 0)']],
    '最后一列相加得到 w = (−1, 1)。第 3 点贴在支撑线上，在这一组乘子下系数为 0',
    {color:(i,j)=>i===3&&(j===2||j===3)?'trial':i<3&&j>=3?'focus':'quiet'}));
  note(4,5,'把二次核展开为三个特征的乘积之和',kernel());
  note(4,6,'已经分对的点也可能产生铰链损失',losses('hinge'));
  note(5,1,'位移 (3, −4) 的三种读法',norm());
  note(5,2,'中心移动后，为什么还要重新分配一次',kmeans());
  note(5,3,'两个核心点、两个边界点、一个噪声点',density());
  note(5,4,'先合并两对距离为 2 的点，再换三种链接准则',trees());
  note(5,5,'沿同一条稀疏点链，比较三种分组结果',bridge());
  note(5,6,'相似图中，切断重边的代价更高',cuts());
  add('Sp01-3','先留出 10 位说话者，再给 40 位做五折',folds(40));
  add('Sp01-5','每个拐点对应一个阈值，阶梯下面积给出排序质量',roc(3));
  add('Sp01-6','在验证损失最低处选择检查点',checkpoints());
  add('Sp02-3','长度最短的系数与其他精确拟合解',rankFit(2));
  add('Sp02-6','九成方差也可能丢失全部分类信号',pca(true));
  add('Sp04-1','分数减半，垂足仍在同一点',footOfNormal(true));
  add('Sp04-2','最近的凸包点没有出现在样本表中',hull(true));
  add('F23-I2','用同一个带符号分数比较两条损失曲线',losses('both'));
  add('F23-I3','沿着行数追踪投影与重构',pipeline('假设有 6 个居中样本，每个 100 维，投到 2 维',[
    [['居中输入 X','100 行 × 6 列'],['UᵀX','2 行 × 6 列'],['U(UᵀX)','100 行 × 6 列']],
    ['按列取样本','每个样本 2 个坐标','回到原 100 维空间']
  ],'以 6 个 100 维样本降至 2 维为例。U 为 100 × 2，左乘它会把坐标还原成 100 行'));
  add('F23-I5','先求和，再核对舍入误差的上界',compare('逐行求和排除无效概率',
    [102,156,141,135,183],[['候选','各项相加','偏离 1','分量数','舍入误差上界'],['A','1.000','0',2,'0.0010'],['B','1.040','0.040',3,'0.0015'],['C','1.000','0',4,'0.0020'],['D','1.000','0',5,'0.0025']],
    '普通四舍五入到三位小数，每项最多偏差 0.0005',{color:i=>i===2?'trial':'quiet'}));
}
