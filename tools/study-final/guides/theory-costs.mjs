import {arrow,box,circle,grid,line,node,path,svg,text} from './draw.mjs';

function scene(title,body,height,width=800,min=560){
  return [title,svg(title,body,height,width,min)];
}
function net(points,edges,route='',shift=0,mark='',labels={},tone='focus',r=20){
  let t='';
  const names=edges.split(' ');
  const hot=e=>route.includes(e)||route.includes(e[1]+e[0]);
  for(const e of names.slice().sort((a,b)=>Number(hot(a))-Number(hot(b)))){
    const [x,y]=points[e[0]], [u,v]=points[e[1]];
    t+=line(x+shift,y,u+shift,v,hot(e)?tone:'quiet',hot(e)?4.8:1.8);
  }
  for(const e of names){
    if(!labels[e])continue;
    const [lab,x,y]=labels[e];
    t+=text(x+shift,y,lab,hot(e)?tone:'quiet',18,650);
  }
  for(const [key,[x,y]] of Object.entries(points)){
    t+=node(x+shift,y,key,mark.includes(key)?tone:'input',mark.includes(key),r,18);
  }
  return t;
}
function tour(){
  const p={A:[48,79],B:[203,50],C:[362,127],D:[248,192],E:[87,233],F:[222,325]};
  const labels={AB:[5,126,47],BC:[3,291,77],AE:[4,48,159],BE:[2,115,163],AD:[1,187,137],CD:[2,302,142],DE:[6,156,195],CF:[10,316,228],DF:[8,216,255],EF:[3,139,293]};
  let t=net(p,Object.keys(labels).join(' '),'ABEFCDA',0,'',labels);
  t+=grid([['从 A 出发再返回','代价'],['A B E F C D A','23'],['A B C D F E A','25'],['A B C F E D A','28'],['A D F C B E A','28'],['A B C F D E A','36']],419,33,[249,105],53,(i,j)=>!i?'input':i===1?'focus':i===2?'trial':'quiet',19);
  t+=text(398,382,'粗边组成代价 23 的巡回。两条边交叉处没有新城市。','focus',18,640);
  return scene('固定 A，反向相同的巡回只算一次',t,409);
}
function pack(){
  const nums=[7,3,3,1],ids=[1,2,3,5];
  let t=text(32,28,'重量上限 14','input',19,640,'start');
  let x=32;
  for(let i=0;i<4;i++){
    t+=box(x+nums[i]*26,78,nums[i]*52-3,53,'P'+ids[i],['focus','input','link','trial'][i],20);
    x+=nums[i]*52;
  }
  for(let i=0;i<=14;i++){
    const a=32+i*52;
    t+=line(a,116,a,125,'quiet',1.5)+text(a,143,i,'quiet',16);
  }
  t+=grid([['物品','P1','P2','P3','P4','P5','P6','P7','P8'],['重量',7,3,3,10,1,9,22,15],['价值',10,5,1,9,3,4,11,17]],29,175,[105,...Array(8).fill(80)],44,(i,j)=>j===0?'input':[1,2,3,5].includes(j)?'focus':i===1&&j>6?'stop':'quiet');
  return scene('四件恰好装满，再逐项合计价值',t,320,800,545);
}
function flow(){
  const p={s:[68,195],t:[728,195]};
  for(let i=1;i<=5;i++)p['L'+i]=[266,i*72-21];
  for(let i=1;i<=4;i++)p['R'+i]=[533,i*72+15];
  const edges=['11','21','23','32','33','34','43','53'];
  const chosen=['21','32','53'];
  let t='';
  const edge=(a,b,on)=>{
    const [x,y]=p[a],[w,z]=p[b],d=Math.hypot(w-x,z-y);
    return arrow(x,y,w-27*(w-x)/d,z-27*(z-y)/d,on?'focus':'quiet',on?4:1.6);
  };
  for(let i=1;i<=5;i++) t+=edge('s','L'+i,[2,3,5].includes(i));
  for(let i=1;i<=4;i++) t+=edge('R'+i,'t',i<=3);
  for(const e of edges)t+=edge('L'+e[0],'R'+e[1],chosen.includes(e));
  for(const [k,[x,y]] of Object.entries(p))t+=node(x,y,k,['L1','L4','R4'].includes(k)?'quiet':'focus',false,26,19);
  t+=text(398,391,'粗线是三条各送 1 单位的路径，所有边的容量都为 1。','focus',18);
  return scene('最大匹配与流量如何逐条对应',t,418,800,520);
}
function greedy(){
  const points={o:[201,149],a:[120,149],b:[201,88],c:[282,149],d:[201,210],w:[39,149],x:[120,88],y:[363,149],z:[282,210],i:[120,210]};
  const edges='oa ob oc od aw bx cy dz';
  let t=text(200,26,'按最大度选点 · 5 个','trial',20,650)+text(600,26,'四个内侧点 · 4 个','focus',20,650);
  t+=net(points,edges,'',0,'owxyz',{},'trial')+net(points,edges,'aw bx cy dz',400,'abcd');
  t+=text(200,266,'先选 o，四条外边仍未覆盖。','trial',18)+text(600,266,'粗边互不相交，至少选四点。','focus',18);
  return scene('双圈表示已选顶点，孤立点 i 不必选',t,294);
}
function cover(){
  const points={a:[53,177],b:[53,81],c:[145,81],d:[243,81],e:[145,177],f:[243,177],g:[344,177]};
  const edges='ab bc cd ce de df ef dg';
  let t=text(200,26,'选三条边的全部端点','trial',20,650)+text(600,26,'最优覆盖只需 b、d、e','focus',20,650);
  t+=net(points,edges,'bc ef dg',0,'bcdefg',{},'trial',22)+net(points,edges,'bc ef dg',400,'bde',{},'focus',22);
  t+=text(200,237,'双圈 6 个，粗边 3 条。','trial',18)+text(600,237,'每条粗边都恰好选一端。','focus',18);
  return scene('用匹配给最优覆盖大小设下界',t,264);
}
function metric(){
  const p={a:[100,84],b:[100,192],c:[46,246],d:[208,84],e:[262,138],f:[208,192],g:[316,192],h:[154,300]};
  const edges='ab ad bc bh de ef eg',short='ab bc ch hd de ef fg ga';
  let t='';
  for(const off of [8,424]){
    for(let j=0;j<6;j++)t+=line(off+46+j*54,65,off+46+j*54,319,'quiet',.7,true);
    for(let j=0;j<5;j++)t+=line(off+27,84+j*54,off+335,84+j*54,'quiet',.7,true);
  }
  t+=text(190,26,'最小生成树 · 11.893','link',20,650)+text(604,26,'首次访问顺序 · 19.074','focus',20,650);
  t+=net(p,edges,edges,8,'',{},'link',16)+net(p,short,short,424,'',{},'focus',16);
  t+=text(190,356,'每条边往返各走一次。','link',18)+text(604,356,'例如 h → b → a → d 缩成 h → d。','focus',18);
  return scene('同一组八个格点，比较绕树和取捷径',t,388,800,610);
}
function branch(){
  const p={A:[106,55],B:[306,55],C:[373,252],D:[211,386],E:[45,252],F:[211,192]};
  const w={AB:[9,206,36],BC:[5,358,145],CD:[2,305,331],DE:[1,119,332],EA:[3,56,144],FA:[5,173,116],FB:[4,240,115],FC:[8,297,204],FD:[7,191,282],FE:[5,123,204]};
  let t=net(p,Object.keys(w).join(' '),'AEDCBFA',0,'',w,'focus',22);
  t+=box(607,43,234,49,'已知可行解 27','input',19);
  t+=arrow(607,68,607,104,'trial')+box(607,137,339,64,['A B C F　已付 22','余下至少 9，合计 ≥ 31'],'trial',18);
  t+=arrow(607,169,607,208,'focus')+box(607,241,339,64,['A E D C B F A','找到完整路线，更新为 20'],'focus',18);
  t+=arrow(607,273,607,312,'trial')+box(607,345,339,64,['A F　已付 5','余下至少 15，合计 ≥ 20'],'trial',18);
  t+=text(609,408,'只求一个最优解时可剪去两支。','quiet',17);
  return scene('分支限界用完整解作上界，用未走部分作下界',t,441);
}
function cooling(){
  const X=t=>80+t*65,Y=p=>282-225*p;
  let s='';
  for(const v of [0,.25,.5,.75,1])s+=line(80,Y(v),742,Y(v),'quiet',1,true)+text(54,Y(v),v,'quiet',16);
  for(const v of [0,1,2,4,6,8,10])s+=text(X(v),302,v,'quiet',16);
  s+=arrow(80,282,758,282,'quiet',1.6)+arrow(80,282,80,31,'quiet',1.6);
  s+=text(93,17,'接受概率','input',17,600,'start')+text(766,312,'T','quiet',18);
  const d=Array.from({length:201},(_,i)=>(i?'L':'M')+X(i/20)+' '+Y(i?Math.exp(-40/i):0).toFixed(1)).join(' ');
  s+=path(d,'focus',3.6)+line(80,Y(.5),730,Y(.5),'stop',2,true);
  s+=text(711,Y(.5)-17,'u = 0.5','stop',18,600,'end');
  for(const t of [1,10]){
    const x=X(t),y=Y(Math.exp(-2/t)),tone=t===1?'trial':'focus';
    s+=line(x,282,x,y,tone,1.6,true)+circle(x,y,6,tone,2,true);
    s+=text(t===1?x+20:x-17,t===1?y+10:y-16,t===1?'0.135　拒绝':'0.819　接受',tone,18,650,t===1?'start':'end');
  }
  return scene('同一次成本增加 2，横轴温度越高，越容易接受',s,327,800,515);
}
export const costArt={tour,pack,flow,greedy,cover,metric,branch,cooling};
