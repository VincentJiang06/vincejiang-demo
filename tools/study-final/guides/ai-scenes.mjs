import {svg,text,line,arrow,box,grid,circle,banner,rectangle,path,node} from './draw.mjs';

export function matrix(tp,fn,fp,tn,mode=0) {
  const p=x=>(100*x).toFixed(2).replace(/\.?0+$/,'')+'%';
  const data=[['实际 ＼ 判定','报正','报负','合计'],['正类','TP '+tp,'FN '+fn,tp+fn],['负类','FP '+fp,'TN '+tn,fp+tn],['合计',tp+fp,fn+tn,tp+fp+fn+tn]];
  const colors=(i,j)=>i===0||j===0?'input':
    !mode&&(i===j&&i<3)||mode===1&&i===1||mode===2&&j===1?'focus':'quiet';
  const end=['准确率　('+tp+' + '+tn+') / '+(tp+fp+fn+tn)+' = '+p((tp+tn)/(tp+fp+fn+tn)),
    '召回率　'+tp+' / '+(tp+fn)+' = '+p(tp/(tp+fn)),
    '查准率　'+tp+' / '+(tp+fp)+' = '+p(tp/(tp+fp))][mode];
  return svg(end,grid(data,41,11,[208,176,176,158],56,colors,20)+banner(end,274),306);
}
export function descent(k=1){
  const x=w=>350+w*58,y=f=>310-f*34;
  let s=arrow(43,310,734,310)+arrow(350,333,350,7)+text(746,310,'w','quiet',18)+text(385,24,'L(w)','quiet',18);
  for(let i=-2;i<=6;i++)s+=text(i?x(i):x(i)-13,335,i,'quiet',17);
  const ts=Array.from({length:81},(_,i)=>-2+i*.1);
  s+=path(ts.map((w,i)=>(i?'L':'M')+x(w).toFixed(2)+' '+y((w-2)**2/2).toFixed(2)).join(''),'input',2.8);
  const previous=5, v=[5,3.5,-1.75][k], rate=['','0.5','2.25'][k];
  for(const p of k?[previous,v]:[previous]){
    const yy=y((p-2)**2/2);
    s+=line(x(p),yy,x(p),310,'quiet',1.45,true)+circle(x(p),yy,6,p===5?'input':'trial',1.9,true);
  }
  if(k)s+=arrow(x(5)-8,y(4.5),x(v)+8,y((v-2)**2/2),'trial',2.4);
  s+=box(142,209,213,94,k?['步长 '+rate,'新参数 '+v]:['w = 5','导数为 3'],'link',18);
  s+=banner(['L = (w − 2)² / 2，最低点在 w = 2','步长 0.5，损失从 4.5 降到 1.125','步长 2.25，跨过低谷后损失升到约 7.03'][k],384,k===2?'trial':'focus');
  return svg('对同一条二次损失曲线取两种学习率',s,417);
}
export function convolution(step) {
  const result=[6,1,1], x=[3,1,2,4];
  let s=text(70,44,'输入','input',18)+text(70,145,'核','link',18)+text(70,249,'输出','focus',18);
  for(let i=0;i<4;i++){
    const hot=i>=step&&i<=step+1;
    s+=box(175+i*154,44,132,58,x[i],hot?'input':'quiet',22);
    if(hot)s+=arrow(175+i*154,76,175+i*154,108,'link');
  }
  const l=175+step*154;
  s+=box(l,144,132,58,'× 2','link',22)+box(l+154,144,132,58,'× (−1)','link',22)+
    arrow(l,175,l+64,219,'focus')+arrow(l+154,175,l+93,219,'focus');
  for(let i=0;i<3;i++)s+=box(252+i*154,250,121,53,i<=step?result[i]:'?',i===step?'focus':'quiet',22);
  return svg('共享核向右滑动，每格再加一次偏置',s+banner(
    '窗口 '+(step+1)+'　 '+x[step]+' × 2 − '+x[step+1]+' + 1 = '+result[step],321),355);
}
export function attention(k=0){
  const stage=[
    [['原分数','0','ln 2','ln 9','0'],['值','3','6','30','90']],
    [['可见分数','0','ln 2','−∞','−∞'],['取指数','1','2','0','0']],
    [['权重','1/3','2/3','0','0'],['值','3','6','30','90'],['贡献','1','4','0','0']]
  ][k];
  const cols=['查询 A','BOS','A','B','PAD'], fin=stage.length*58+155;
  const s=grid([cols,...stage],26,10,[168,145,145,145,145],57,(i,j)=>
    !i||!j?'input':j>2?(k?'quiet':'trial'):i===stage.length?'focus':'link',20);
  const msg=['A 处要预测 B，先标明不能提前读取的位置','在取指数以前遮住后两格，分母只剩 1 + 2','输出 1 + 4 = 5，若泄露 B 则会变成 23.75'][k];
  return svg(msg,s+banner(msg,fin-52),fin-17);
}

export function weightedGraph(points,edges,route='',h,summary=''){
  let body='';
  for(const [a,b,c,dx=0,dy=0] of edges){
    const [x,y]=points[a],[u,v]=points[b], r=Math.hypot(u-x,v-y);
    const tone=route.includes(a+b)?'focus':'quiet';
    body+=arrow(x+(u-x)*26/r,y+(v-y)*26/r,u-(u-x)*28/r,v-(v-y)*28/r,tone,tone==='focus'?3.5:1.7);
    if(c!==undefined)body+=box((x+u)/2+dx,(y+v)/2+dy,45,29,c,tone,18,0);
  }
  for(const [name,[x,y]] of Object.entries(points)){
    const tone=route.includes(name)?'focus':'input';
    body+=node(x,y,name,tone,name==='G',26,20);
    if(h)body+=text(x,y+(y>150?49:-47),'h = '+h[name],tone,17);
  }
  if(summary)body+=banner(summary,329);
  return svg('Directed graph. '+edges.map(([a,b,c])=>a+' to '+b+(c?' '+c:'')).join(', '),body,summary?364:302);
}
const map={
 ucs:[{S:[90,54],A:[389,139],B:[195,245],C:[560,245],G:[719,54]},
     [['S','A',7],['S','B',2],['S','G',15,0,-2],['B','A',1],['B','C',2],['A','G',6],['C','G',4]]],
 bfs:[{S:[75,148],A:[259,70],B:[259,220],C:[467,41],D:[467,148],G:[467,254],E:[704,41],F:[704,148]},
     [['S','A'],['S','B'],['A','C'],['A','D'],['B','D'],['B','G'],['C','E'],['D','F']]],
 dls:[{S:[59,135],A:[241,64],B:[240,231],C:[414,64],X:[572,148],G:[724,148]},
     [['S','A'],['S','B'],['A','C'],['C','X'],['B','X'],['X','G']]],
 decrease:[{S:[90,75],A:[386,146],B:[177,224],C:[543,227],G:[721,75]},
     [['S','G',15,107,0],['S','A',2],['S','B',4],['A','C',5],['A','G',10],['B','C',1],['C','G',2]],
     {S:4,A:3,B:2,C:1,G:0}],
 reopen:[{S:[116,148],A:[386,61],B:[386,222],G:[664,148]},
     [['S','A',5],['S','B',2],['B','A',1],['A','G',5],['B','G',11]],
     {S:5,A:0,B:6,G:0}],
 compare:[{S:[136,148],A:[388,61],B:[388,222],G:[646,148]},
     [['S','A',2],['S','B',1],['A','G',4],['B','G',7]],
     {S:6,A:1,B:6,G:0}]
};
export function graph(key,route='',summary=''){
  const [points,edges,h]=map[key];
  return weightedGraph(points,edges,route,h,summary);
}
export function recallPlot(k=0){
  let s='',total=[2,4,6][k];
  for(const [i,label] of ['I','II','III'].entries()){
    const x=28+254*i;
    s+=rectangle(x,52,234,144,'quiet',6)+text(x+117,24,label,'quiet',20);
  }
  for(const [x,y,name] of [[82,100,'a'],[201,145,'b'],[409,117,'c']])
    s+=circle(x,y,19,'input',2)+text(x,y,name,'input',20);
  const data=[[82,100],[409,117],[89,106],[642,149],[201,145],[344,136]];
  for(const [i,[x,y]] of data.slice(0,total).entries()){
    const tone=[2,3,5].includes(i)?'trial':'focus';
    s+=path(`M${x-26} ${y-26}h52v52h-52Z`,tone,2.5,false,i===2)+text(x+(i===2?36:-37),y+(i===2?24:-27),i+1,tone,16);
  }
  const cols=['阈值','不同目标','误报框','平均每图误报','召回率'];
  const values=[['0.90','2','0','0','2/3'],['0.70','2','2','2/3','2/3'],['0.55','3','3','1','1']][k];
  s+=grid([cols,values],24,224,[120,151,135,202,145],47,(i)=>i?'focus':'input',18);
  return svg('三张示意图中的候选框。数字为分数排名，字母为真目标',s,330);
}
export function heatMap(k=0){
  const txt1=k===1?'∂s / ∂A¹':'A¹',txt2=k===1?'∂s / ∂A²':'A²';
  const cells=(x,label,pair,tone)=>{
    let s=text(x,40,label,tone,20);
    for(const [i,a] of pair.entries())s+=box(x+(i?46:-46),112,87,82,a,tone,25);
    return s;
  };
  let s=cells(137,txt1,[[2,4],[1,'−1'],[2,4],[2,0]][k],'input')+
    cells(398,txt2,[[3,1],[2,2],[3,1],[3,0]][k],'link');
  if(k===1){
    s+=text(137,191,'均值 0','trial',20)+text(398,191,'均值 2','focus',20);
  }
  if(k===2)s+=text(137,191,'× 0','input',20)+text(398,191,'× 2','link',20);
  s+=arrow(498,112,546,112)+cells(661,['逐格贡献','通道均值','Grad-CAM','遮挡后贡献'][k],
      [[8,'−2'],[0,2],[6,2],[8,0]][k],k===3?'trial':'focus');
  s+=banner(['原分数 s = 2 − 4 + 2 × 3 + 2 × 1 = 6','第一通道的两个梯度相消，第二通道保留系数 2',
    '加权后两格都为正，热图为 (6, 2)','第二格清零后 s = 8。原来它对总分的贡献为 −2'][k],249);
  return svg('把梯度平均后的热图和直接遮挡比较',s,286);
}
export function rotation(k=0){
  const px=(x,y)=>[165+x*37,273-y*37];
  const H=px(0,0), C=px(3,4),goal=px(2,6),wrong=px(5,5);
  let s='';
  for(let i=-2;i<=6;i++)s+=line(...px(i,-1),...px(i,6),'quiet',.45,true);
  for(let j=-1;j<=6;j++)s+=line(...px(-2,j),...px(6,j),'quiet',.45,true);
  s+=arrow(...H,...px(6.6,0),'input',2.5)+arrow(...H,...px(0,7),'input',2.5)+
    text(429,273,'x','input',18)+text(148,16,'y','input',18)+text(120,290,'B','input')+
    arrow(...H,...C,'quiet',2.6)+circle(...C,4,'link',1.7,true)+text(326,143,'C (3,4)','link',17);
  s+=arrow(...C,...px(3,6.7),'link',2.7)+arrow(...C,...px(.35,4),'link',2.7)+text(298,25,'xC','link',17)+text(139,105,'yC','link',17);
  if(k>=1)s+=arrow(...C,...px(3,6),'focus',4)+arrow(...px(3,6),...goal,'focus',4)+circle(...goal,4.4,'focus',2,true)+text(188,38,'(2,6)','focus',17);
  if(k===2)s+=line(...C,...wrong,'trial',2.4,true)+circle(...wrong,5,'trial')+text(381,74,'(5,5)','trial',17);
  s+=box(631,162,288,143,[
    ['相机原点 (3,4)','相机 x 轴向上','相机 y 轴向左'],
    ['相机里 (2,1)','向上 2，再向左 1','基座里为 (2,6)'],
    ['直接相加会得 (5,5)','先旋转 (2,1) 成 (−1,2)','再加 (3,4) 得 (2,6)']
  ][k],'focus',18);
  return svg('相机和基座坐标轴以及同一空间点',s,326);
}
