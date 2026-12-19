import {figure,demo} from './render.mjs';
import {arrow,banner,board,box,frame,row,svg,text} from './draw.mjs';

function tree(){
  const levels=[
    [['/',345]],
    [['dir5',129],['dir4',293],['dir7',376],['dir10',581]],
    [['dir1',50],['dir8',130],['dir9',210],['dir2',292],['dir11',375],['dir6',461],['dir3',545],['dir12',665]],
    [['rfile1',50],['rfile4',375],['rfile5',461],['rfile2',582],['rfile3',665],['rfile6',748]]
  ];
  const links={'/':['dir5','dir4','dir7','dir10'],dir5:['dir1','dir8','dir9'],dir4:['dir2'],dir7:['dir11'],
    dir10:['dir6','dir3','dir12'],dir1:['rfile1'],dir11:['rfile4'],dir6:['rfile5'],dir12:['rfile2','rfile3','rfile6']};
  const desc=Object.entries(links).map(([p,xs])=>p+' contains '+xs.join(', ')).join('. ');
  const xy=new Map(levels.flatMap((xs,i)=>xs.map(([n,x])=>[n,[x,32+i*98]])));
  let art='';
  for(const [n,[x,y]] of xy){
    art+=box(x,y,75,42,n,n.startsWith('rfile')?'quiet':'input',17);
    for(const child of links[n]||[]){
      const [u,v]=xy.get(child);
      art+=arrow(x,y+22,u,v-23,'link',1.7);
    }
  }
  return figure('SFS · Directory hierarchy',svg(desc,art,361,800,646));
}

function pipeChain(){
  const stages=['ps aux','sort','tail -n 5','grep','wc -l'];
  let art=stages.map((s,i)=>box(80+160*i,52,114,48,s,'input',18)).join('');
  for(let i=0;i<4;i++){
    const x=160+160*i;
    art+=arrow(x-22,52,x+21,52,'link');
    art+=box(x,125,144,48,'p'+(i+1)+'_fd','link',17);
    art+=text(x,180,'写端 '+(i*2+1)+' → 读端 '+(i*2+2),'quiet',16,560);
  }
  art+=banner('区域 1、3、5、7 腾出输出 1，区域 2、4、6、8 腾出输入 0',236);
  return svg('四条管道上的八个空位',art,271);
}

function handoff(){
  const states=[
    ['从表头进入',[0,1],'头指针和第一个节点都稳定，先检查 A。'],
    ['检查 B',[1,2],'A 没命中，先释放表锁。持有 A 时取后继并锁住 B，检查 B。'],
    ['交接到 C',[2,3],'B 也没命中。放开 A，但保留 B，锁住 C 后再检查它。'],
    ['摘下 C',[2,3],'让 B 的 next 跳过 C 到 D。被摘下的 C 此时仍加着锁，不能先释放存储。'],
    ['结束',[],'依次放开 C、B。满足安全回收条件后释放 C，其他线程可继续沿 B 到 D。']
  ];
  return demo({title:'删除 C 时，两把锁怎样向前移动',frames:states.map(([name,locks,why],i)=>{
    const x=k=>78+k*160,y=k=>k===3&&i>=3?168:68;
    let art='';
    for(let k=0;k<5;k++){
      if(i===4&&k===3)continue;
      const tone=locks.includes(k)?'focus':'quiet';
      art+=box(x(k),y(k),122,76,[['head','A','B','C','D'][k],locks.includes(k)?'已锁':'未锁'],tone,17);
    }
    const chain=i<3?[0,1,2,3,4]:[0,1,2,4];
    for(let k=1;k<chain.length;k++)art+=arrow(x(chain[k-1])+63,68,x(chain[k])-63,68,i>2&&k===3?'focus':'link');
    art+=i===3?text(396,166,'离开链表，等待回收','trial',17,560,'end'):
      text(400,163,['表锁保护当前的 L.head','A 的锁保护读取 A.next','B 的锁保护读取 B.next','', 'B.next 已经指向 D'][i],'link',19);
    return frame(name,svg(name,art+banner('锁定顺序始终从头到尾，避免相邻线程反向等待',253),289),why);
  })},'handoff23');
}

function shortFork(){
  const title='按第二次 fork 的返回值分支';
  const art=box(78,114,105,58,'A','input')+
    arrow(136,114,197,114)+box(265,114,128,58,'A、B','input')+
    arrow(333,114,413,56)+arrow(333,114,413,172)+
    box(494,56,149,65,['A、B','pid > 0'],'input',17)+
    box(494,172,149,65,['C、D','pid = 0'],'link',17)+
    arrow(572,56,622,56)+arrow(572,172,622,172)+
    box(702,56,152,65,['fork','A、B、E、F'],'focus',16)+
    box(702,172,152,65,['exec','C、D'],'link',17)+
    text(79,180,'开始','quiet',16)+text(266,180,'第一轮','quiet',16)+
    banner('最终两支分别有 4 和 2 个进程，共 6 个',250);
  return svg(title,art,285);
}

function barber(){
  const cases=[
    ['无人',0,'理发师堵在 wait(customers)，mutex 没被占用。'],
    ['A 到店',1,'A 在等候区登记，通知有顾客，先释放 mutex 再等服务。'],
    ['A 理发',0,'理发师接收 A 的请求。A 从等候区移到服务椅，等候数归零。'],
    ['B 候位',1,'B 坐上唯一的等候椅。没有服务许可，B 在互斥区外等待。'],
    ['C 离开',1,'C 看到等候区已满，只释放互斥锁，不产生第三份顾客通知。']
  ];
  return demo({title:'一张等候椅，会有几人留在店里',frames:cases.map(([name,n,why],i)=>{
    const art=box(135,76,212,86,['服务椅',i===0?'理发师休息':i===1?'收到请求':'A 理发'],'input',18)+
      box(405,76,212,86,['等候椅',n?(i===1?'A 等待':'B 等待'):'空'],n?'link':'quiet',18)+
      box(665,76,212,86,['新到顾客',i===4?'C 离开':'—'],i===4?'trial':'quiet',18)+
      banner('waiting = '+n+'，等候椅上限为 1，服务椅不计入 waiting',176);
    return frame(name,svg(name,art,210),why);
  })},'chairs22');
}

const tables={
  'F22a-6':[['线程','累计占用','平均份额','额外等待'],[['A',69,47,'69 − 47 = 22'],['B',40,47,'0'],['C',47,47,'0']],0,[105,170,186,249],'累计持锁 470 ticks，10 人平均每人 47 ticks'],
  'F23a-1':[['操作结束之后','1','3','4（saved）'],[['open','原输出','myfile','空'],['dup(1)','原输出','myfile','原输出'],['第一次写前','myfile','空','原输出'],['第二次写前','原输出','空','空']],2,[215,160,150,174],'即使关闭原始文件号 3，描述符 1 仍然引用 myfile'],
  'F23b-7':[['目录 inode','读目录块','要找的名字','读到的编号'],[[0,0,'dir10',10],[10,10,'dir12',12],[12,12,'rfile2',14]],2,[172,159,217,170],'最后一条目录项已经给出编号 14，无须读取文件正文'],
  'F23b-8':[['谁在执行','私有局部量','本次读到','共享写回'],[['T1 先拿锁','10000','0','10000'],['T2 后拿锁','10000','10000','20000'],['主线程 join','—','20000','不写入']],1,[190,156,178,188],'每人只公布一次私有计数，最后两个加法串行完成'],
  'F22b-1a':[['时刻','可运行者','占有 CPU 的进程'],[['0 ms','A、B','A'],['2 ms · A 等盘','B','B'],['5 ms · A 恢复','A、B','调度器再次选择']],1,[225,184,289],'A 在等磁盘时把 CPU 交给 B，避免计算资源闲置'],
  'F22b-1b':[['时刻','父进程 PID 40','子进程 PID 41'],[['调用前','Shell','尚未创建'],['fork 后','返回 41','返回 0'],['子 exec 后','仍为 Shell','新程序']],2,[197,240,260],'调用者 41 更换映像，40 仍有自己的地址空间'],
  'F22b-1c':[['阶段','执行模式','允许的动作'],[['提出请求','用户态','传递范围和访问类型'],['核验请求','内核态','检查并建立受控映射'],['正常返回','用户态','使用获准分配的空间']],1,[182,180,344],'不能让每个应用自行改写硬件使用的地址翻译配置'],
  'F22b-1e':[['项目','线程 A','线程 B'],[['堆与全局变量','同一地址空间','同一地址空间'],['描述符 4','同一表项','同一表项'],['栈指针 SP','指向 A 的栈顶','指向 B 的栈顶']],2,[220,233,232],'同一颗核上的寄存器可以复用，恢复时仍需各自的值'],
  'F22b-1f':[['时刻','PID 41 状态','可否重用'],[['子进程运行','执行中','否'],['退出但未回收','保留终止状态','否'],['父进程成功回收','原记录释放','可重新分配']],1,[231,244,220],'进程已经结束运行时，仍可能保留自己的 PID'],
  'F22b-1h':[['结构','顶层槽数','叶表槽数','总槽数'],[['线性表','—','4 × 8','32'],['二级，全部用到','4','4 × 8','36'],['二级，仅用两组','4','2 × 8','20']],2,[242,139,161,148],'只给用到的范围建子表，节省空间取决于地址分布'],
  'F22b-1i':[['典型延迟','所在层次','何时需要这一层'],[['最短','寄存器','当前操作数已就绪'],['较短','CPU 缓存','命中缓存行'],['较长','主存','缓存未命中，页在内存'],['最长','机械硬盘','必须等待存储设备']],3,[151,203,345],'同样是读一个值，所在层次不同，典型等待时间不同'],
  'F22b-1j':[['从哪里读','保存什么','例子'],[['目录数据块','名字和编号','log → 7'],['inode 7','文件属性和位置','长度 3，块号 23'],['数据块 23','文件本身的字节','61 62 63']],2,[211,243,252],'编号 7 先指向元数据，三个正文的字节另存在块 23'],
  'F22b-3':[['地址','目录索引','叶表索引','偏移','结果'],[['95','01 → 12','011 → 5','111','40 + 7'],['29','00 → 空','停止','101','未映射'],['182','10 → 11','110 → 7','110','56 + 6']],2,[112,161,163,111,167],'前两级各取 2 位和 3 位，最后 3 位保留为偏移']
};

function lru(){
  const seq=[9,11,13,11,13,1,9,4,2,9,10],cache=[];
  let misses=0;
  return demo({title:'空缓存起步，旧页在左、新页在右',frames:seq.map((p,i)=>{
    const before=[...cache],j=cache.indexOf(p),victim=j<0&&cache.length===3?cache.shift():null;
    if(j<0)misses++;else cache.splice(j,1);
    cache.push(p);
    const why=j>=0?'页 '+p+' 已经在缓存里，将它移到最近使用的一端。':
      victim===null?'页 '+p+' 不在缓存。尚有空位，本次只计一次未命中。':
      '页 '+p+' 不在缓存。移走左端最久未用的页 '+victim+'，再把 '+p+' 放在最右。';
    const slots=(xs,y,after)=>row(Array.from({length:3},(_,k)=>xs[k]??'空'),y,
      xs.map(n=>n===p?'focus':n===victim&&!after?'trial':'input'),140,50,428,20);
    const art=text(106,46,'访问前','quiet',18)+slots(before,46,false)+
      text(106,163,'访问后','quiet',18)+slots(cache,163,true)+
      arrow(428,78,428,130,'link')+text(449,104,'读 '+p,'link',19,620,'start')+
      banner('第 '+(i+1)+' 次访问　'+(j<0?'未命中':'命中')+'　累计未命中 '+misses,235);
    return frame(String(i+1),svg(why,art,271),why);
  })},'lru22');
}

export function archiveFigures(questions,forkTree,timeline){
  const get=id=>questions.find(q=>q.id===id);
  for(const [id,config] of Object.entries(tables)){
    const q=get(id);
    q.graph=figure(q.title,board(q.title,...config));
  }
  get('F23b-7').given=tree();
  get('F23b-1').graph=figure('四轮后 A、B、C、E、I 的位置',forkTree(4));
  get('F21b-1').graph=figure('八个区域按从左到右逐个接通',pipeChain());
  get('F23a-8').graph=handoff();
  get('F22b-1d').graph=figure('第二轮父子走向不同分支',shortFork());
  get('F22b-1g').graph=barber();
  get('F22b-2').graph=figure('一轮排序 S，三次切换 H',timeline('非抢占 SJF 的三种耗时',[
    ['切换免费',[['S',0,30],['J3',30,40],['J2',40,60],['J1',60,90]]],
    ['切换 10',[['S',0,30],['H',30,40],['J3',40,50],['H',50,60],['J2',60,80],['H',80,90],['J1',90,120]]]
  ],120,'第二行三个作业分别在 50、80、120 完成。',{S:'trial',J1:'input',J2:'link',J3:'focus'}));
  get('F22b-4').graph=lru();
}
