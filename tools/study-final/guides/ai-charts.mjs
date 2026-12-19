import {svg,arrow,line,box,banner,node,text,circle,grid,path} from './draw.mjs';
export function scatterPCA(stage=0){
  // Approximate the relative positions of the two drawn classes. The source
  // asks for a sketch and has no numerical ticks or data coordinates.
  const pts=[
    [[47,34],[57,23],[62,42],[52,84],[73,64],[77,108],[101,102],[121,91],[141,79],[150,114],[172,88],[184,77]],
    [[168,152],[194,146],[206,179],[209,206],[231,143],[239,195],[270,201]]
  ];
  const flat=pts.flat();
  const mid=[0,1].map(k=>flat.reduce((sum,p)=>sum+p[k],0)/flat.length);
  const a=flat.reduce((sum,[x,y])=>sum+(x-mid[0])**2-(y-mid[1])**2,0);
  const b=flat.reduce((sum,[x,y])=>sum+2*(x-mid[0])*(y-mid[1]),0);
  const theta=Math.atan2(b,a)/2, ux=Math.cos(theta),uy=Math.sin(theta);
  const plane=(x,y)=>[133+x*1.7,421-y*1.7];
  const axis=t=>plane(mid[0]+t*ux,mid[1]+t*uy);
  const dot=([x,y])=>(x-mid[0])*ux+(y-mid[1])*uy;
  const cut=(Math.max(...pts[0].map(dot))+Math.min(...pts[1].map(dot)))/2;
  const [mx,my]=axis(0), [cx,cy]=axis(cut);
  let s=arrow(114,421,707,421)+arrow(133,440,133,13);
  if(stage)s+=line(...axis(-168),...axis(208),'focus',2.8)+circle(mx,my,4,'focus',2,true)+line(mx-4,my-8,mx-19,my-44,'focus',1.7)+text(mx-24,my-59,'μ','focus',20);
  if(stage===2)s+=line(cx-68*uy,cy-68*ux,cx+68*uy,cy+68*ux,'trial',2,true)+
    text(cx+87*uy,cy+87*ux,'阈值','trial',16);
  for(const [j,group] of pts.entries())for(const p of group){
    const [x,y]=plane(...p),tone=j?'link':'input';
    if(stage===2){
      const [u,v]=axis(dot(p));
      s+=line(x,y,u,v,tone,1.3,true)+circle(u,v,3.2,tone,1.5,true);
    }
    s+=j?path(`M${x} ${y-9}l7 9-7 9-7-9Z`,tone,2.3,true):
      line(x-7,y,x+7,y,tone,2.3)+line(x,y-7,x,y+7,tone,2.3);
  }
  if(stage)s+=banner(stage===1?'让长轴穿过总均值，正反两个方向等价':'投影到长轴后，两组之间仍有空隙',476);
  return svg('Cross and diamond classes in a schematic two-dimensional scatter plot',s,stage?511:453);
}

export function regression(k=0){
  const data=[[0,1],[1,2],[2,6]],point=(x,y)=>[92+167*x,345-y*46];
  let s=arrow(85,345,518,345)+arrow(92,360,92,14)+text(531,345,'x')+text(70,19,'y');
  for(let i=0;i<=6;i++)s+=text(69,345-46*i,i,'quiet',15)+line(87,345-46*i,97,345-46*i,'quiet',1.3);
  for(let i=0;i<=2;i++)s+=text(92+167*i,367,i,'quiet',16);
  if(k>=1){
    s+=line(...point(0,.5),...point(2.4,6.5),'focus',2.8)+
      circle(...point(1,3),5,'focus',2,true)+text(293,182,'(1, 3)','focus',16)+
      text(649,83,'ŷ = 0.5 + 2.5x','focus',20);
  }
  if(k===2){
    s+=box(651,188,232,116,['残差 e','0.5，−1，0.5','平方和 1.5'],'trial',18);
    for(const [x,y] of data)s+=line(...point(x,y),...point(x,x*2.5+.5),'trial',5);
  }else if(k===1){
    s+=box(646,190,245,97,['均值点在线上','输入每增 1，预测增 2.5'],'focus',17);
  }else s+=box(638,170,262,110,['x = 0，1，2','y = 1，2，6','均值点 (1, 3)'],'input',18);
  for(const [x,y] of data){
    const [u,v]=point(x,y);
    s+=circle(u,v,6,'input',2,true)+text(u+37,v-9,`(${x}, ${y})`,'input',17);
  }
  return svg('回归样本、拟合直线与纵向残差',s,391);
}
export function svm(k=0) {
  const xy=(u,v)=>[111+43*u,431-43*v];
  let s=arrow(57,431,377,431)+arrow(111,473,111,9)+text(392,431,'u')+text(88,19,'v');
  for(let i=0;i<=5;i++)s+=text(i?111+i*43:98,454,i,'quiet',14);
  for(let i=1;i<=9;i++)s+=text(89,431-i*43,i,'quiet',14)+line(107,431-i*43,115,431-i*43,'quiet',1);
  if(k>=1){
    for(const b of [1,-1])s+=line(...xy(.06,b+.06),...xy(5.9,b+5.9),b===1?'link':'trial',2.1,true);
    s+=line(...xy(0,0),...xy(5.9,5.9),'focus',3.4);
    s+=text(393,131,'v = u + 1','link',17,580,'start')+
      text(393,177,'v = u','focus',18,670,'start')+text(393,218,'v = u − 1','trial',17,580,'start');
    s+=line(...xy(0,1),...xy(1,0),'quiet',2.4);
  }
  for(const [i,[u,v]] of [[0,1],[1,0],[3,4],[4,9],[1.5,.25]].entries()){
    if(i===4&&k<2)continue;
    const [x,y]=xy(u,v), tone=[1,4].includes(i)?'trial':'link';
    s+=circle(x,y,6,tone,2,true);
    const [a,b]=[[10,-30],[5,-23],[-21,-21],[26,-10],[22,-7]][i];
    s+=text(x+a,y+b,['1','2','3','4','5'][i],tone,16,680);
  }
  const data=[['i','(u, v)','v − u'],['1','(0, 1)','1'],['2','(1, 0)','−1'],['3','(3, 4)','1'],['4','(4, 9)','5']];
  if(k===2)data.push(['5','(1.5, 0.25)','−1.25']);
  const rows=k?data:data.map(([a,b])=>[a,b]);
  s+=grid(rows,k?514:525,57,k?[47,132,92]:[68,151],48,(i)=>!i?'input':i===2||i===5?'trial':'link',17);
  s+=box(601,413,340,79,[
    ['正类 1、3、4','负类 2'],['总宽 √2，单侧 1/√2','1 和 2 的距离给出上限'],['新负点得分 −1.25','仍在带外，宽度不变']
  ][k],'focus',18);
  return svg('特征空间。三个正样本和一个负样本，坐标轴同尺度',s,482,800,595);
}

export function dendro(term,limit=4){
  const old=term==='23';
  const leaves=old?['1','2','3','4','5']:['A','B','D','C','E'];
  const merges=old?[[0,1,2],[3,4,3],[2,6,4],[5,7,5]]:
    [[0,1,3],[5,2,4],[3,4,4],[6,7,5]];
  const y=h=>322-h*56;
  const nodes=leaves.map((x,i)=>[150+i*143,y(0)]);
  let s=arrow(73,y(0)+6,73,12)+text(46,16,'d','quiet',17);
  for(let h=0;h<=5;h++){
    s+=text(53,y(h),h,'quiet',17)+line(68,y(h),79,y(h),'quiet');
    if(h)s+=line(81,y(h),759,y(h),'quiet',.6,true);
  }
  leaves.forEach((name,i)=>{s+=box(nodes[i][0],y(0)+23,63,37,name,'input',19);});
  for(const [i,[a,b,h]] of merges.entries()){
    if(i>=limit)break;
    const [x1,y1]=nodes[a], [x2,y2]=nodes[b], cy=y(h), tone=i+1===limit?'focus':'link';
    s+=path(`M${x1} ${y1}V${cy}H${x2}V${y2}`,tone,3.2);
    nodes.push([(x1+x2)/2,cy]);
    s+=circle((x1+x2)/2,cy,4.3,tone,2,true)+text((x1+x2)/2,cy-17,h,tone,16,680);
  }
  return svg('单链接树状图，横线高度表示本轮合并距离',s,379);
}

export function astarChart(step=0){
  const xy={B:[55,173],A:[192,91],C:[250,178],E:[192,296],D:[415,92],F:[432,261],H:[609,170],G:[744,89]};
  const hs={A:12,B:19,C:13,D:6,E:6,F:4,G:0,H:3};
  const stages=[{}, {B:0,A:6,C:5,E:10}, {B:0,A:6,C:5,E:10,F:12,D:11},
    {B:0,A:6,C:5,E:10,F:12,D:11,H:18},{B:0,A:6,C:5,E:10,F:12,D:11,H:15,G:18}];
  const highlight=[[],['BE'],['BC','CD','CF'],['BC','CF','FH'],['BC','CD','DH','HG']][step];
  let s='';
  for(const [key,cost] of Object.entries({BA:6,BC:5,BE:10,AD:6,CD:6,CF:7,EF:6,DH:4,FH:6,HG:3})){
    const [x,y]=xy[key[0]],[u,v]=xy[key[1]],hot=highlight.includes(key);
    const tone=hot?'focus':'quiet';
    s+=line(x,y,u,v,tone,hot?4:1.7)+box((x+u)/2,(y+v)/2,37,26,cost,tone,17,0);
  }
  for(const [name,[x,y]] of Object.entries(xy)){
    const g=stages[step][name],hot=highlight.some(pair=>pair.includes(name));
    const tone=hot?'focus':name==='G'?'trial':'input';
    s+=node(x,y,name,tone,name==='G',25,20);
    const v=y>210?y+46:y-43;
    if(step&&g!==undefined){
      const key=g+hs[name];
      s+=text(x,v,`${g} + ${hs[name]}`,tone,15)+text(x,v+(v>y?25:-25),'f = '+key,tone,16,680);
    }else s+=text(x,v,'h = '+hs[name],tone,17);
  }
  if(step)s+=banner(['','B 的三个后继里，E 的 f = 16 最小','经 C 到 F 的 g 从 16 降到 12，D 的 g 为 11',
      '先从 F 走到 H，费用 18，估计总费用 21','经 D 把 H 的 g 降到 15，再走 3 到达 G'][step],416);
  return svg('Undirected weighted search from B to G with heuristic values by node',s,step?447:382);
}

export function clusters(stage=0) {
  let s=arrow(72,285,537,285)+arrow(72,285,72,11);
  const x=a=>72+a*101,y=a=>285-a*101;
  for(const i of [0,1,2,3])s+=text(x(i),309,i,'quiet',15);
  for(const i of [1,2])s+=text(52,y(i),i,'quiet',15);
  if(stage)s+=line(x(.48),y(2.52),x(3),y(0),'trial',2,true);
  const c=[[2,2],[3,2],[1,1],[3,1],[1.5,.5]];
  c.forEach(([a,b],i)=>{
    const tone=stage?[2,4].includes(i)?'link':'focus':'input';
    if([0,2].includes(i)&&stage<2)s+=circle(x(a),y(b),16,'trial',2);
    s+=circle(x(a),y(b),5,tone,2,true)+text(x(a)+24,y(b)-10,'ABCDE'[i],tone,18);
  });
  if(stage===2)for(const [a,b] of [[8/3,5/3],[1.25,.75]])s+=path(`M${x(a)-8} ${y(b)}h16m-8 -8v16`,'trial',3);
  s+=box(658,152,226,164,[['初始中心','A (2, 2)','C (1, 1)'],['按旧中心分配','第一簇 A、B、D','第二簇 C、E'],['下轮中心','(8/3, 5/3)','(1.25, 0.75)']][stage],'focus',18);
  return svg('一次 K-means 迭代',s,337);
}
