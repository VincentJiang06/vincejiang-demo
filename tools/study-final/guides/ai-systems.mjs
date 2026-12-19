import {text,arrow,line,box,circle,rectangle,path} from './draw.mjs';
import {compare,panel,pipeline,plot,plus,dot,doubleArrow} from './ai-diagrams.mjs';

function reports(){
  let s='';
  for(let i=0;i<3;i++){
    const x=147+i*252;
    s+=text(x,27,['整图分类','逐目标检测','像素分割'][i],'input',18,650)+rectangle(x-104,53,209,143,'quiet',6,1.4);
    s+=circle(x-40,110,31,'input',2.3,true)+circle(x+50,144,23,'input',2.3,true);
    if(i===1)s+=path(`M${x-79} 71h78v78h-78Z`,'trial',3);
    if(i===2)s+=path(`M${x-72} 108q2 -40 42 -31q41 16 20 50q-28 33 -61 1Z`,'trial',3,false,true)+
      path(`M${x+27} 145q1 -27 25 -21q21 5 16 26q-10 20 -32 13Z`,'trial',3,false,true);
    s+=text(x,227,['回答“有”，正确','只找到 1 / 2','逐格比较边界内外'][i],i===1?'trial':'focus',18);
  }
  return panel('含有两个标注目标的同一幅示意图可用于三种不同评价',s,253,
    '分类正确只说明判断出存在目标。橙色预测框只包住一个目标，轮廓任务还要测量重叠');
}

function froc(){
  return plot('从较高阈值到较低阈值，每图误报数和目标召回率同步增加',{
    x:[0,1],y:[0,1],xt:[0,.25,.5,.75,1],yt:[0,.2,.4,.6,.8,1],xlabel:'平均每图误报数',ylabel:'目标召回率',
    legend:[['input','高阈值','1 / 4 次误报，命中 3 / 5'],['focus','低阈值','3 / 4 次误报，命中 4 / 5']],
    draw:({pt,mark})=>{
      let s=arrow(...pt(.27,.61),...pt(.71,.785),'link',2.4);
      for(const [x,y,t] of [[.25,.6,'input'],[.75,.8,'focus']])
        s+=line(...pt(x,0),...pt(x,y),t,1.7,true)+mark(x,y,t,6);
      return s;
    },foot:'同一目标的第二次命中算误报。横轴除以图像数 4，纵轴除以目标数 5'
  });
}

function maskSize(){
  let s='';
  for(let i=0;i<10;i++)for(let j=0;j<10;j++)s+=rectangle(56+i*25,26+j*25,22,22,j===9&&i>=8?'trial':'focus',1,1.25);
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)s+=rectangle(401+i*25,126+j*25,22,22,j?'trial':'focus',1,1.25);
  s+=text(178,305,'大目标 100 格，找回 98 格','focus',18,620)+text(426,209,'小目标找回 2 / 4','focus',17)+
    box(645,88,247,81,['大目标 Dice','196 / 198 ≈ 0.990'],'input',18)+
    box(645,216,247,81,['小目标 Dice','4 / 6 ≈ 0.667'],'trial',18);
  return panel('每个小格代表一个前景像素，两幅图都漏了两格',s,324,
    '橙色是漏掉的像素，两个例子都没有误报。小目标有一半面积被漏掉');
}

function sampling(){
  let s='';
  for(const [i,offset] of [3,2].entries()){
    const y=80+i*109,x0=81;
    s+=text(418,y-48,i?'细线左移一格，落到两个采样点之间':'每隔四格采样一次，细线占连续两格','quiet',18,620);
    for(let j=0;j<12;j++){
      const x=x0+j*49,hit=j===offset||j===offset+1;
      s+=box(x,y,45,41,hit?1:0,hit?'input':'quiet',17);
      if(j%4===0)s+=arrow(x,y+46,x,y+25,'link',2.2);
    }
    s+=arrow(651,y,680,y)+box(733,y,89,46,i?'000':'010',i?'trial':'focus',17);
  }
  return panel('抽取一维切片的第零、第四和第八格，窄线的位置改变粗层读数',s,251,
    '箭头标出抽样格。这里演示直接抽样，换成池化或带滤波的下采样还要按实际窗口计算');
}
function timeline(exercise){
  const truth=exercise?'AAAABBBBBB':'AAAABBBB';
  const rows=exercise?[truth,'AAAAAABBBB']:[truth,'AAAAAABB','AABABBAB'];
  const w=640/truth.length;
  let s='';
  for(let i=0;i<truth.length;i++)s+=text(135+(i+.5)*w,25,i+1,'quiet',17);
  for(const [j,codes] of rows.entries()){
    const y=75+68*j;
    s+=text(78,y,['真值',exercise?'预测':'预测甲','预测乙'][j],'quiet',18);
    for(const [i,k] of [...codes].entries()){
      s+=box(135+(i+.5)*w,y,w-5,54,k,k!==truth[i]?'trial':k==='A'?'input':'link',20);
    }
  }
  return panel('逐帧并排对照阶段标签，橙色表示与真值不同的帧',s,rows.length*68+49,
    exercise?'预测在第 7 帧才进入 B，晚了 2 帧。第 5、6 帧错误，逐帧准确率为 80%':
      '甲的转场晚两帧，乙在第 3、7 帧短暂跳错。两者逐帧准确率都是 75%');
}

function calibration(exercise){
  let s='';
  const rows=exercise?[['站点 A',.8,.9],['站点 B',.8,.4],['整体',.8,.8]]:[['分数均值',.9,0],['实际频率',.7,0]];
  if(!exercise){
    s+=text(392,32,'每格代表 100 人中的 10 人','quiet',18);
    for(const [j,[name,v]] of rows.entries()){
      const y=88+j*85,t=j?'focus':'input';
      s+=text(79,y,name,t,18,640);
      for(let i=0;i<10;i++)s+=box(182+i*54,y,50,44,'',i<v*10?t:'quiet')+(i<v*10?dot(182+i*54,y,t,7):'');
      s+=text(742,y,v,t,19,630);
    }
    s+=doubleArrow(534,218,635,218,'trial')+text(583,248,'差 0.2','trial',17);
  }else{
    for(const [j,[name,p,v]] of rows.entries()){
      const y=62+81*j;
      s+=text(76,y,name,'input',18,620)+line(152,y,620,y,'quiet',1.5)+
        line(152+468*p,y-21,152+468*p,y+21,'input',2.2,true);
      if(v!==p)s+=arrow(152+468*p,y,152+468*v,y,'trial',3.4);
      s+=dot(152+468*v,y,'focus',6)+text(711,y,['+0.10','−0.40','0'][j],j===2?'focus':'trial',19,650);
    }
    s+=text(152,263,0,'quiet',16)+text(526,263,'预测 0.8','input',17)+text(620,263,1,'quiet',16);
  }
  return panel('比较同一批有概率预测的样本中，平均预测与真实正类比例的差距',s,278,
    exercise?'圆点表示实际频率。计入站点大小，绝对偏差为 0.8 × 0.1 + 0.2 × 0.4 = 0.16':
      '100 条预测的分数均值约为 0.9，其中 70 条实际为正。本组平均预测偏高约 0.2');
}

function human(exercise){
  const labels=exercise?[['模型答对 80','保留 76','误改 4'],['模型答错 20','保留错误 8','纠正 12']]:
    [['模型答对','采信建议','误改答案'],['模型答错','未能纠正','成功纠正']];
  const rows=[['分组','人保留','人改动'],...labels];
  return compare('把采信和纠正拆成两种条件，只有对角线上两格给出最终正确答案',
    [217,254,254],rows,
    exercise?'最终答对 76 + 12 = 88 次。采信模型 76 + 8 = 84 次，两个指标的分子不同':
      '每行分别统计，再比较复核时间。错误建议被采信得更多，整体采信率也会上升',
    {h:67,color:(i,j)=>!j?'input':j===i?'focus':'trial'});
}
function oneChannel(){
  return compare('一个通道两个位置，先直接求目标分数，再比较平均梯度和遮挡',
    [216,128,128,246],[['观察量','第 1 格','第 2 格','结果'],['激活',2,5,'s = 2 − 5 = −3'],['局部梯度',1,'−1','均值 α = 0'],['乘上通道权重',0,0,'热图全零'],['只遮住第 2 格',2,0,'新分数 2 − 0 = 2']],
    '第二格使原分数下降了 5。正负梯度求空间平均时刚好相消，热图没有显示这项影响',
    {h:47,color:(i,j)=>i===2?'link':i===3?'quiet':i===4?'trial':'input'});
}

function active(){
  let s=rectangle(32,27,331,232,'quiet',4,1.25);
  s+=dot(291,205,'link',6)+text(307,185,'丙','link',18,660);
  s+=circle(155,118,67,'input',1.1)+dot(131,102,'input',6)+dot(181,131,'input',6)+
    text(145,82,'甲','input',18,650)+text(198,114,'乙','input',18,650);
  s+=box(573,76,372,100,['第一分钟选甲','甲、乙同为 (0.5, 0.5)'],'input',18)+
    box(573,204,372,100,['更新后再决定','若乙已容易，可选另一簇的丙'],'link',18);
  return panel('在特征空间中，两个同样难分的样本可能非常接近',s,276,
    '丙的概率 (0.55, 0.45) 接近均匀，但提供另一簇的信息。三张图各需一分钟');
}
function clicks(){
  let s='';
  for(const [i,label] of ['正点只标出杯柄','候选包含整只杯','负点排除杯身'].entries()){
    const x=137+i*263;
    s+=text(x,30,label,'quiet',18,640);
    const body=`M${x-81} 79h119v91q0 34 -37 34h-48q-34 0 -34 -34Z`;
    const handle=`M${x+38} 94h13a45 45 0 0 1 0 90h-13v-18h13a27 27 0 0 0 0 -54h-13Z`;
    s+=path(body,i===1?'focus':'quiet',2.8,true)+path(handle,i?'focus':'quiet',2.8,true);
    s+=plus(x+86,139,'input',8);
    if(i===2)s+=line(x-35,139,x-14,139,'trial',4);
    s+=text(x,239,['部件或整体均可','一次可能的输出','只保留杯柄'][i],i===2?'focus':'quiet',17);
  }
  return panel('正提示应落在目标里，负提示落在不希望保留的区域',s,261,
    '加号是要包含的像素，减号是要排除的像素。点击改变本次提示，不会自动更新权重');
}

function rewards(exercise){
  const a=exercise?4:2,b=x=>exercise?2*x+8*x*x:3*x,root=exercise?(Math.sqrt(33)-1)/8:2/3;
  return plot('眼前奖励确定的策略与主要在未来收获奖励的策略在临界折扣处打平',{
    x:[0,1],y:[0,exercise?10:3],xt:exercise?[0,.25,.5,.8,1]:[0,.25,.5,.75,1],yt:exercise?[0,2,4,6,8,10]:[0,1,2,3],
    xlabel:'折扣系数 γ',ylabel:'折扣回报 G',
    draw:({curve,pt,mark})=>curve(()=>a,'input')+curve(b,'link')+line(...pt(root,0),...pt(root,a),'focus',2,true)+
      mark(root,a,'focus',6)+[.5,exercise ? .8 : .9].map(x=>mark(x,b(x),'link',4)).join(''),
    legend:exercise?[['input','A 立刻得到 4','G = 4'],['link','B 在后两期收获','G = 2γ + 8γ²'],['focus','两条曲线相交','γ ≈ 0.5931']]:
      [['input','A 立刻得 2','G = 2'],['link','B 下一步得 3','G = 3γ'],['focus','两条直线相交','γ = 2/3']],
    foot:exercise?'γ 为 0.5 时，B 得 3，选 A。γ 增至 0.8 时，B 得 6.72，改选 B':
      'γ 为 0.5 时 B 只得 1.5。把 γ 提高到 0.9 后 B 得 2.7，超过 A'
  });
}

function ray(){
  const origin=[70,243];
  let s=arrow(...origin,732,32,'input',2.5)+line(249,30,249,280,'link',3)+
    text(249,302,'成像平面','link',18)+dot(...origin,'input',7)+text(77,272,'光心','input',18);
  for(const [x,name,t] of [[249,'同一像素','link'],[412,'近点','focus'],[642,'远点','trial']]){
    const y=243-(x-70)*211/662;
    s+=dot(x,y,t,6)+text(x+19,y+27,name,t,18,650,'start');
  }
  s+=text(441,231,'还要取得与图像同步的深度','quiet',18,610,'start');
  return panel('两个不同距离的空间点沿同一条成像射线映到同一像素',s,321,
    '一个二维框只限制视线方向。要确定三维抓取点，还需要深度、姿态和坐标变换');
}
function loopClosure(exercise){
  const max=exercise?4.4:2.1,net=exercise ? .6 : .3,final=exercise?4.28:1.95;
  const x=v=>66+v/max*480;
  let s='';
  for(const [i,a] of [max,final].entries()){
    const y=70+i*148,t=i?'focus':'input',b=i?0:net;
    s+=arrow(66,y,x(a),y,t,3)+line(x(a),y,x(a),y+42,t,2)+arrow(x(a),y+42,x(b),y+42,t,3);
    s+=line(66,y-15,66,y+62,'quiet',1.5,true)+text(281,y-26,`去程 +${a}`,t,18)+
      text(321,y+68,`回程 −${(a-b).toFixed(i?2:1)}`,t,18);
    if(!i)s+=doubleArrow(66,y+65,x(b),y+65,'trial');
    s+=box(675,y+21,200,80,i?['闭合后','回到 0']:['测量终点',`偏离 +${net}`],i?'focus':'trial',18);
  }
  return panel('沿一条直线往返，原始终点仍有漂移，修正两段有符号位移后回到起点',s,310,
    exercise?'第一段修正代价权重为 4，故仅修 −0.12。第二段修 −0.48，合计 −0.6':
      '两段等权，分别修正 −0.15。第二段为负位移，修正以后退得更远');
}
function success(exercise){
  const p=exercise ? .98 : .99,n=exercise?30:100,xs=exercise?[0,5,10,15,20,25,30]:[0,20,40,60,80,100];
  return plot('独立且每步均须成功的简化模型中，完成概率随总步数递减',{
    x:[0,n],y:[0,1],xt:xs,yt:[0,.25,.5,.75,1],xlabel:'必须成功的步数 n',ylabel:'整段成功率',
    draw:({curve,mark})=>curve(k=>p**k,'input')+xs.slice(1).map(k=>mark(k,p**k,k===n?'focus':'input',4.5)).join(''),
    legend:[['input',`每步成功率 ${p}`,'每多一步再乘一次'],['focus',`连续 ${n} 步都成功`,`概率约为 ${(p**n).toFixed(4)}`]],
    foot:'独立性和每步都必须成功是本例的假设。真实轨迹还需实测偏离后能否恢复'
  });
}
function samplingTime(q){
  const x=v=>155+565*v/(q?240:500),event=q?81:210;
  let s='';
  for(const [i,[title,step,finish]] of (q?[['相机',80,0],['控制',20,12],['规划',200,35]]:[['低层',50,0],['高层',500,0]]).entries()){
    const y=92+96*i,time=q?i===2?200:160:i?500:250;
    s+=text(85,y,title,'quiet',18,630)+line(x(0),y,x(q?240:500),y,'quiet',1.5);
    for(let t=0;t<=(q?240:500);t+=step)s+=dot(x(t),y,t===time?'focus':'quiet',t===time?6:3.5);
    if(finish)s+=arrow(x(time),y,x(time+finish),y,'focus',3.2)+dot(x(time+finish),y,'focus',4.7);
    s+=text(x(time+finish)-(finish?32:0),y+33,finish?`${time} + ${finish} = ${time+finish}`:`${time} ms`,'focus',17,650);
  }
  s+=line(x(event),51,x(event),q?301:205,'trial',1.9,true)+text(x(event),25,`变化发生于 ${event} ms`,'trial',18,630)+
    text(x(0),53,0,'quiet',16);
  return panel('时间轴上的圆点表示定时读取，竖虚线为事件发生时刻',s,q?332:239,
    q?'160 ms 才拍到变化。控制器同时读取，规划器等到 200 ms。箭头表示计算耗时':
      '低层采样还要等 40 ms，高层采样还要等 290 ms。这里忽略计算与通信延迟');
}
function coverage(){
  let s='';
  for(let i=0;i<3;i++){
    const y=62+69*i;
    s+=text(75,y,['机器人 A','机器人 B','并集'][i],'quiet',17,640);
    for(let j=0;j<10;j++){
      const a=j<6,b=j>=2&&j<8,v=[a,b,a||b][i];
      s+=box(168+63*j,y,58,48,v?j+1:'–',!v?'quiet':i===2?'focus':a&&b?'trial':i?'link':'input',18);
    }
  }
  return panel('十格地图中有四格被两台机器人共同访问',s,241,
    '橙色的第 3–6 格在并集中各算一次。共覆盖 8 格，仍未到达 9、10 两格');
}


export function systems({note,add}){
  note(11,1,'一张图包含两个目标，分类与定位分开检查',reports());
  note(11,2,'四张图、五个目标，读出两个 FROC 工作点',froc());
  note(11,3,'同样漏两格，目标越小分数掉得越多',maskSize());
  note(11,4,'连续两次步长 2 的采样，能否看见两格宽的细线',sampling());
  note(11,5,'逐帧分数相同，转场时间和来回切换却不同',timeline(false));
  note(11,6,'预测一组事件约有九成会发生，实际有多少',calibration(false));
  note(12,1,'分别评价采信正确建议与拒绝错误建议的能力',human(false));
  note(12,2,'同一通道的正负梯度先相消，遮挡后仍能看到影响',oneChannel());
  note(12,3,'有限的两分钟，是否值得交给近乎相同的两张图',active());
  note(12,4,'用第二个提示区分部件和整体',clicks());
  note(12,5,'折扣系数决定延迟奖励何时值得等待',rewards(false));
  note(12,6,'奖励差只描述成对选择，还要独立检验真实效果',pipeline('成对比较产生模型训练信号，另取任务做人工验证',[
    ['建模',['同一提示','比较 A 与 B'],['奖励差 ln 3','偏好赔率 3 比 1'],['预测选中 A','概率 3/4']],
    ['核验',['另取提示','控制候选长度'],['顺序随机的盲评','比较任务完成情况'],['同时记录','正确性与阅读时间']]
  ],'若长度影响奖励，自动评分上升也可能只来自回答变长',{nameWidth:92,h:78,fs:17}));
  note(13,1,'同一视线上的不同深度，为什么会落在同一像素',ray());
  note(13,2,'沿相机坐标的两个单位方向分解目标点',pipeline('逆时针旋转九十度后，点和位移受到平移的影响不同',[
    ['点',['相机读数','(2, 1)'],['旋转后','(−1, 2)'],['加上原点 (3, 4)','基座点 (2, 6)']],
    ['位移',['相机读数','(2, 1)'],['旋转后','(−1, 2)'],['不加平移','基座位移 (−1, 2)']]
  ],'从基座点减去相机原点，再做顺时针 90° 旋转，就能验回 (2, 1)',{nameWidth:95,h:76}));
  note(13,3,'等权分担走廊往返的 0.3 米回环误差',loopClosure(false));
  note(13,4,'从每步 99% 成功到整段 100 步都成功',success(false));
  note(13,5,'物体在 210 毫秒移动，两种刷新周期各要等多久',samplingTime(false));
  note(13,6,'把每台走过的格子排成一行，逐列做并集',coverage());
  add('Sp11-1','先按人留出，再计算扫描与切片数量',pipeline('测试单位由未来要泛化到的对象决定',[
    [['测试对象','30 × 20% = 6 人'],['全部扫描','6 × 2 = 12 次'],['全部切片','12 × 50 = 600 张']]
  ],'哪怕切片总数同为 600，随机逐片留出也无法保证测试对象未被看过',{h:77}));
  add('Sp11-3','先在图内求分和先合并像素，会得到相反排序',compare('同一份分割结果的两种合并方式',
    [112,149,147,152,173],[['模型','大图 Dice','小图 Dice','等权平均','合并像素'],['A','180/180','0/10','1/2','180/190'],['B','144/162','16/18','8/9','160/180']],
    '等权平均给两张图相同权重，B 胜。先合并像素时，大图对分母影响更大，A 胜',
    {color:(i,j)=>j===3&&i===2||j===4&&i===1?'focus':j?'quiet':'input'}));
  add('Sp11-4','对齐空间维度后，拼接和逐元素相加对通道数的要求不同',pipeline('从编码器和上采样后的解码器分别取一张特征图',[
    ['拼接',['编码器 32 通道','解码器 64 通道'],'通道并排保留','64 × 64 × 96'],
    ['相加',['编码器 32 通道','解码器 64 通道'],'先投影 64 → 32','64 × 64 × 32']
  ],'拼接后，每个带偏置的 3 × 3 核有 9 × 96 + 1 = 865 个参数。16 个核共 13,840 个',
    {nameWidth:89,h:72,fs:17}));
  add('Sp11-5','先找第一次进入 B 的帧，再检查中间错了几次',timeline(true));
  add('Sp11-6','整体分数与实际比例相同，分组误差却相互抵消',calibration(true));
  add('Sp12-1','从最终结局和是否采信分别计数',human(true));
  add('Sp12-4','逐行找到第一次跨越 0.90 的时刻',compare('成功的点击数与未成功样本的约定代价分开记',
    [104,126,126,126,241],[['图','第 1 次','第 2 次','第 3 次','首次达标'],['A','0.70','0.91','0.93','2 次'],['B','0.89','0.89','0.90','3 次'],['C','0.40','0.80','0.88','三次内未达标']],
    '前两张成功图平均 2.5 次。给第三张记代价 4，三张平均变成 3，这个 4 是约定',
    {color:(i,j)=>i===3&&j===4?'trial':j===i+1&&i<3?'focus':j?'quiet':'input'}));
  add('Sp12-5','三期奖励的总回报怎样随 γ 改变',rewards(true));
  add('Sp12-6','两个奖励差相加，对应两段赔率相乘',pipeline('相同逻辑模型下，两段奖励差首尾相接',[
    [['A 胜 B，p = 3/4','赔率 3'],['B 胜 C，p = 4/5','赔率 4'],['A 胜 C，赔率 12','概率 12/13']]
  ],'所有奖励同时加上 5，任意两项的差都不变，所以这些概率无法唯一确定绝对奖励',{h:77}));
  add('Sp13-2','顺时针旋转后，只有点的位置要加上原点',compare('同一个输入数对在两种几何意义下的变换',
    [136,137,158,155,148],[['类型','相机坐标','旋转后','平移量','基座坐标'],['点','(2, 3)','(3, −2)','(5, −1)','(8, −3)'],['位移','(2, 3)','(3, −2)','无','(3, −2)']],
    '从 (8, −3) 减去 (5, −1)，再将 (3, −2) 逆时针转 90°，回到 (2, 3)',
    {color:(i,j)=>j===3?'trial':j===4?'focus':'quiet'}));
  add('Sp13-3','令两段修正之和填平往返的偏差',loopClosure(true));
  add('Sp13-4','每多执行一步，成功条件又多一个',success(true));
  add('Sp13-5','新观测首次可用时刻与运算结束时刻',samplingTime(true));
  add('Sp13-6','把共同访问的格子按实际经过的机器人数量重新分组',compare('三个集合中恰好被一台、两台、三台访问的格数',
    [183,232,136,172],[['访问台数','互不重叠的格数','访问总项','额外访问'],['恰好一台','8 + 6 + 7 = 21',21,0],['恰好两台','3 + 1 + 2 = 6',12,6],['三台',1,3,2],['合计',28,36,8]],
    '三台都经过的格子只占 1 格，却算作 3 项机器人与格子的配对。还有 2 格未覆盖',
    {color:(i,j)=>i===4?'focus':j===3?'trial':'quiet'}));
}
