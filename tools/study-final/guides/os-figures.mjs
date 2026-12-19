import {arrow,banner,board,box,circle,frame,line,row,svg,text} from './draw.mjs';
import {extraFigures} from './os-extra-figures.mjs';
import {archiveFigures} from './os-archive-figures.mjs';
import {demo,figure} from './render.mjs';

function forkTree(n) {
  const edges=Array.from({length:2**n},(_,i)=>i).slice(1).map(child=>[child-2**Math.floor(Math.log2(child)),child]);
  const positions=[];
  let next=0;
  function locate(w,d){
    const children=edges.filter(([p])=>p===w).map(([,c])=>locate(c,d+1));
    const x=children.length?(children[0]+children.at(-1))/2:54+next++*96;
    positions[w]=[x,34+72*d];
    return x;
  }
  locate(0,0);
  const dx=(8-next)*48;
  const wires=edges.map(([a,b])=>{
    const [x,y]=positions[a],[u,v]=positions[b],theta=Math.atan2(v-y,u-x);
    const off=(r)=>[Math.cos(theta)*r,Math.sin(theta)*r];
    const [i,j]=off(21),[k,m]=off(23);
    return arrow(x+i,y+j,u-k,v-m,b>=2**(n-1)?'link':'quiet');
  }).join('');
  const labels=positions.map(([x,y],i)=>{
    const tone=i>=2**(n-1)?'focus':i===0?'link':'input';
    return circle(x,y,21,tone)+text(x,y,String.fromCharCode(65+i),tone,19,650);
  }).join('');
  return svg('第 '+n+' 轮后的亲子关系','<g transform="translate('+dx+' 0)">'+wires+labels+'</g>'+
    banner('第 '+n+' 轮新建 '+2**(n-1)+' 个子进程，共 '+2**n+' 个进程、'+edges.length+' 条亲子边',97+72*n),126+72*n);
}

function timeline(title,tracks,xMax,summary,colors){
  let body='';
  tracks.forEach(([label,segments],i)=>{
    const y=i*107+45;
    body+=text(20,y,label,'quiet',17,630,'start');
    const px=t=>122+t*644/xMax;
    for(const [k,a,z] of segments){
      const w=px(z)-px(a);
      if(w<1)continue;
      body+=box(px(a)+w/2,y,Math.max(1,w-2),49,k,colors[k]||'quiet',Math.min(18,w/(String(k).length*.75)));
      body+=line(px(a),y+28,px(a),y+36,'quiet',1.4)+text(px(a),y+50,a,'quiet',15,530);
    }
    const end=segments.at(-1)[2];
    body+=line(px(end),y+28,px(end),y+36,'quiet',1.4)+text(px(end),y+50,end,'quiet',15,530);
  });
  return svg(title,body+banner(summary,tracks.length*107+26),tracks.length*107+58);
}
function mlfq(){
  const slices=[
   [10,[245,245,245,[245,40],533,77]],
   [100,[533,77,1043,533,77,1043,454,1043,454,454]],
   [200,[245,[77,40],[1043,40],454]],
   [300,[77,1043,454,77,1043,77]]
  ];
  const panels=slices.map(([at,order],i)=>{
    const y=48+99*i;
    let s=text(18,y,['初次降级','同层轮转','Q2 接手','全员提级'][i],'quiet',17,650,'start');
    const x=t=>119+6.48*(t-100*i);
    for(const slice of order){
      const [pid,d]=Array.isArray(slice)?slice:[slice,10];
      const tone=({245:'input',77:'link',533:'trial',1043:'focus',454:'quiet'})[pid];
      s+=box(x(at)+d*3.24,y,d*6.48-3,50,pid,tone,17);
      s+=text(x(at),y+43,at,'quiet',16,550);
      at+=d;
    }
    return s+text(x(at),y+43,at,'quiet',16,550);
  });
  return svg('MLFQ 按 100 个时间单位换行',panels.join('')+banner('300 是强制重排点。454 尚未做完就回到 Q3。',434),466);
}
function indexPath(name,slots,labels,summary){
  let s='';
  labels.forEach((l,i)=>{
    const y=45+86*i,tone=i===labels.length-1?'focus':i?'link':'input';
    s+=text(14,y,l,'quiet',17,620,'start');
    s+=row(slots[i][0],y,slots[i][0].map((_,j)=>slots[i][1].includes(j)?tone:'quiet'),75,48,472,19);
    if(i<slots.length-1)s+=arrow(209+slots[i][1][0]*75,y+25,209+slots[i][1][0]*75,y+56,'link');
  });
  return svg(name,s+banner(summary,labels.length*86+25),labels.length*86+55);
}
const seq=start=>Array.from({length:8},(_,i)=>start+i);
function indexes(){
  return [
    frame('二级的尾部',indexPath('逻辑块 73',[[seq(41),[7]],[seq(280),[7]]],['索引块 40','索引块 48'],'73 − 10 = 63 = 7 × 8 + 7，查到盘块 287'),'三层的起点是逻辑块 74。前一个逻辑块走完了二级区的最后两格索引，正好是第 7 次读取的首块。'),
    frame('三级的开头',indexPath('逻辑块 74 到 76',[[seq(51),[0]],[seq(60),[0]],[seq(300),[0,1,2]]],['索引块 50','索引块 51','索引块 60'],'74 − 74 = 0。从全零路径开始，依次得到 300、301、302。'),'第 7 次读取的第一个字节是块 73 的最后一字节。余下 96 B 刚好占接下来的三块。'),
    frame('三级内跨表',indexPath('逻辑块 136 到 137',[[seq(51),[0]],[seq(60),[7]],[seq(310),[6,7]]],['索引块 50','索引块 51','索引块 67'],'从区内 62 到 63，槽号依次是 (0,7,6)、(0,7,7)'),'最后一组请求先读 316、317。到下一项时，内两层的槽号都已用完。'),
    frame('外层进位',indexPath('逻辑块 138 到 139',[[seq(51),[1]],[seq(70),[0]],[seq(370),[0,1]]],['索引块 50','索引块 52','索引块 70'],'区内编号 64 和 65 要在最外层先选槽 1'),'只把盘块号加 1 就会写成 318。正确操作是从 50 中换选下一张表 52，再进入 70，得到 370、371。')
  ];
}
const tables={
 'F25a-5':[['行','运行前的 pass (A,B,C,D)','选中','变化'],[['0','0, 0, 0, 0','A','A 加 140'],['4','140, 80, 40, 20','D','D 加 20'],['5','140, 80, 40, 40','C','C 加 40'],['8','140, 80, 80, 80','B','B 加 80']],2,[85,290,110,185],'先比较当前累计值。第 5 行在 C、D 中先选 C。'],
 'F25a-8':[['虚页号','根槽','二级槽','叶表与槽','物理帧'],[['15','0','3','209 [3]','0'],['16–19','1','0','207 [0–3]','1–4'],['64–66','4','0','205 [0–2]','10–12'],['109–110','6','3','202 [1–2]','25–26']],0,[144,100,111,204,135],'映射到帧 0 的槽有效。虚页 16 要换一张叶表。'],
 'F25b-2d':[['实际运行','权重','记账公式','虚拟增量（ms）'],[['4 ms','512','4 × 1024 / 512','8'],['4 ms','1024','4 × 1024 / 1024','4'],['4 ms','2048','4 × 1024 / 2048','2']],2,[135,128,235,206],'相同运行时间下，权重越大，折算进度增长得越慢。'],
 'F25b-5':[['文件部分','正文盘块','正文数','索引数'],[['直接','4, 20','2','0'],['索引 25','27, 28, 29, 36, 39, 41, 42, 45','8','1'],['索引 91','100, 102, 103, 140, 141, 145, 148, 149','8','1'],['总计','正文块 + 存指针的块','18','2']],3,[112,388,113,113],'满文件贡献 18 个正文块和 2 个额外索引块。'],
 'F25b-6':[['观察对象','需要保留的能力','机制'],[['客户系统','捕获敏感事件','硬件辅助退出'],['普通容器','资源分隔','共享宿主内核'],['实时语音','新声音不等过期旧帧','应用控制时限']],2,[160,301,245],'每个结论写清约束，再写机制如何满足它。'],
 'F24a-1c':[['轮','新增孩子','本轮调用','退出才刷新的贡献'],[['1','1','1','1 × 8'],['2','2','2','2 × 4'],['3','4','4','4 × 2'],['4','8','8','8 × 1']],3,[92,150,167,280],'调用次数共 15，若未刷新的缓冲被复制则可能看到 32 个字符。'],
 'F24a-3a':[['偏移','与长度比较','物理地址'],[['10','10 < 22','7 + 10 = 17'],['4','4 < 22','7 + 4 = 11'],['16','16 < 22','7 + 16 = 23'],['23、24','已达或超过 22','地址错误']],2,[170,260,260],'合法偏移 16 加基址得到 23。段长只与偏移比较。'],
 'F24a-3b':[['虚址','目录','表项','偏移','物理地址'],[['241','3 → 表 9','6 → 帧 5','1','41'],['25','0 → 空','停止','1','无映射'],['191','2 → 表 15','7 → 帧 6','7','55']],1,[95,160,168,116,148],'在无效目录处已经可以停止，不能再用后面的 011 选表项。'],
 'F24a-6':[['时刻','本次到达字节','当前连续前缀','累计 ACK'],[['起点','0–99','0–99','100'],['乱序','200–299','0–99','100'],['补齐','100–199','0–299','300']],1,[123,215,205,164],'累计 ACK 标出下一个仍然缺少的字节。'],
 'F24b-1a':[['步骤','子分支的标准输出','父分支在终端显示'],[['1','重定向到写端','reading from the pipe'],['2','写说明行，exec 成功','转发说明行'],['3','ls 写出文件名','转发 question.c'],['4','写端全部关闭','读到 EOF 后结束']],1,[90,302,310],'管道中的字节必须经过父进程的 read 和 write 才到终端。'],
 'F24b-1b':[['打印位置','父 PID','孩子 PID','调用数'],[['main','P','–','1'],['worker 1','P','C1','2'],['worker 2','P','C2','2']],2,[182,154,154,164],'同一父进程的三个线程共用 P。总共打印 5 次，PID 有 3 个。'],
 'F24b-3':[['目录项','起点','下一簇','后续','簇数'],[['REPORT','3','4','5 → EOF','3'],['NOTES','6','7','EOF','2'],['PRIVATE','8','9','EOF','2']],0,[174,103,136,155,103],'簇号不必连续。最后一次查到的 EOF 只表示停止。'],
 'F24b-4b':[['先后','执行者','队列长度','发生的动作'],[['1','X','0','释放锁，等待'],['2','生产者','1','唤醒 X，释放锁'],['3','Y','0','先拿到锁，取走物品'],['4','X','0','返回前重拿锁，必须重查']],3,[95,125,139,340],'等待返回时，互斥锁已拿回，但数据可能已被取走。']
};


export function addOsFigures(c){
  const get=id=>c.qs.find(q=>q.id===id);
  for(const [id,spec] of Object.entries(tables)){
    const q=get(id);
    q.graph=figure(q.title,board(q.title,...spec));
  }
  extraFigures(c.qs);
  archiveFigures(c.qs,forkTree,timeline);
  const family=get('F25a-3');
  family.graph=demo({title:'按出生轮添加一批孩子',frames:[1,2,3,4].map((n,i)=>frame('第 '+n+' 轮',forkTree(n),[
    '原有 A，再添一个孩子 B。',
    'A、B 各生一个孩子，分别记为 C 和 D。D 的直接父进程是 B。',
    '已有 A、B、C、D，依次各添一个孩子。现在有 8 个节点。',
    'A 到 H 再各生一个孩子 I 到 P，15 条边记录 15 次新建。A 的直接孩子是 B、C、E、I。'
  ][i]))},'tree25');
  get('F25a-4').graph=figure('四段时间线 · 同一行每格 10 个时间单位',mlfq());
  get('F25a-6').graph=demo({title:'把区内编号拆成一串槽号',frames:indexes()},'index25');
  get('F24a-2').graph=figure('每个 H 都包含选择与切换',timeline('SJF 与 SRTF 共用同一时间轴',[
    ['SJF',[['H',0,10],['J1',10,60],['H',60,70],['J3',70,80],['H',80,90],['J2',90,110]]],
    ['SRTF',[['H',0,10],['J1',10,20],['H',20,30],['J3',30,40],['H',40,50],['J2',50,70],['H',70,80],['J1',80,120]]]
  ],120,'多一次派发，最后完工晚 10 个单位。短作业却能更早结束。',{J1:'input',J2:'trial',J3:'focus'}));
}
