import {arrow,banner,box,line,row,svg,text} from './draw.mjs';

const panels=new Map();
function panel(id,title,h,draw,min=580){
  panels.set(id,()=>[title,svg(title,draw(),h,800,min)]);
}

panel('t01-path','同一份源文件的三个版本各住在哪里',262,()=>
  box(133,62,212,75,['工作区','当前为 C'],'input',18)+
  box(400,62,212,75,['暂存区','仍是 B'],'link',18)+
  box(667,62,212,75,['当前提交','仍是 A'],'quiet',18)+
  arrow(133,103,133,151,'input')+arrow(400,103,400,151,'link')+
  box(133,187,212,62,'编译读 C','input',18)+
  box(400,187,212,62,'提交取 B','link',18)+
  arrow(509,187,667,187,'focus')+arrow(667,187,667,104,'focus')+
  text(588,219,'新提交含 B','focus',17));

panel('t01-build','头文件先决定哪些目标需要重编，然后才轮到链接',296,()=>{
  const shared=box(112,137,190,54,'sum.h','focus',18);
  const targets=box(435,69,170,56,'main.o','input',19)+box(435,206,170,56,'sum.o','input',19);
  return box(112,44,190,49,'main.c','quiet',18)+shared+
    box(112,214,190,43,'sum.c','quiet',17)+box(112,263,190,43,'limits_local.h','quiet',17)+
    arrow(210,44,347,65)+arrow(210,128,347,79,'focus')+arrow(210,147,347,194,'focus')+
    arrow(210,214,347,206)+arrow(210,263,347,220)+targets+
    arrow(523,69,610,122,'link')+arrow(523,206,610,153,'link')+box(695,137,165,72,['report','最终程序'],'link',17);
});

panel('t02-cd','沿父子两条执行线追踪目录',282,()=>
  text(43,63,'父','quiet',18)+box(165,63,164,54,'/work/red','input',17)+
  arrow(250,63,352,63,'input')+box(450,63,190,54,'等待孩子退出','input',17)+
  arrow(548,63,608,63,'input')+box(698,63,173,54,'/work/red','input',17)+
  text(43,162,'子','quiet',18)+arrow(165,92,165,132,'link')+box(165,162,164,54,'/work/red','link',17)+
  arrow(250,162,352,162,'focus')+text(300,137,'chdir','focus',15)+box(450,162,190,54,'/work/blue','focus',17)+
  arrow(548,162,608,162)+box(698,162,173,54,'子进程退出','quiet',17)+
  banner('等待返回的是终止信息。父进程的当前目录没有随孩子改变。',241));

panel('tlab-struct','同一个字段在文件和结构体里的位置',294,()=>{
  const names=['tag','低','次低','次高','高','低','高'];
  const slots=Array.from({length:12},(_,i)=>i),map=[0,4,5,6,7,8,9];
  const colors=['input','link','link','link','link','focus','focus'];
  const x=k=>150+k*55;
  let art=text(68,63,'文件','quiet',17)+text(68,188,'内存','quiet',17);
  for(const k of slots){
    if(k<7){
      art+=text(x(k),19,k,'quiet',15)+box(x(k),63,51,47,names[k],colors[k],15)+
        arrow(x(k),89,x(map[k]),161,colors[k],1.8);
    }
    const i=map.indexOf(k);
    art+=box(x(k),188,51,47,i<0?'填充':names[i],i<0?'quiet':colors[i],15)+text(x(k),229,k,'quiet',15);
  }
  return art+text(400,269,'tag 占 1 B，count 占 4 B，code 占 2 B。填充只出现在本题的内存布局中。','quiet',16);
},645);

panel('tlab-io','三次短读接成完整记录，第二条却提前到尾',272,()=>{
  const letters=['A','B','C','D','E','F','G'];
  let art=text(90,84,'第一条','quiet',18)+text(90,155,'第二条','quiet',18)+
    row(letters,84,['input','input','input','link','link','focus','focus'],87,50,463,18)+
    row(['H','I','J','K','—','—','—'],155,['input','input','input','input','trial','trial','trial'],87,50,463,18);
  art+=text(289,30,'读入 3 B','input',17)+text(507,30,'再读 2 B','link',17)+text(680,30,'再读 2 B','focus',17);
  return art+banner('下一次 read 返回 0 时，已有 4 B 留在第二条中，还缺 3 B',231,'trial');
});

panel('t03-redirect','先认清编号 0 是不是当前的管道读端',268,()=>
  text(91,53,'已是 0','quiet',17)+box(249,53,194,54,'读端编号 0','input',18)+
  arrow(349,53,435,53,'focus')+box(604,53,331,54,'保留 0，关掉多余写端','focus',17)+
  text(91,142,'原为 4','quiet',17)+box(249,142,194,54,'读端编号 4','input',18)+
  arrow(349,142,405,142,'focus')+box(486,142,154,54,'dup2(4, 0)','link',17)+
  arrow(565,142,606,142,'focus')+box(687,142,154,54,'close(4)','focus',17)+
  banner('源号和目标号相同就没有新副本，不能再把源号关闭',225));

panel('t11-links','移动的是链接所在的目录，已开的引用保持不变',294,()=>
  box(137,50,225,57,'原先打开的 fd','input',18)+arrow(252,50,557,50,'input')+
  box(667,50,212,57,'/a/x · inode 21','input',17)+
  box(137,165,225,69,['/b/ref','名字已移动'],'link',18)+arrow(253,165,294,165,'link')+
  box(396,165,198,69,['链接 inode 52','内容仍是 x'],'link',17)+
  arrow(498,165,557,165,'focus')+box(667,165,212,69,['从 /b 解析','/b/x · inode 34'],'focus',17)+
  banner('fstat 追随打开记录，lstat 停在链接，stat 继续解释 x',251));

panel('t12-cluster','簇链先向前再跳回，读取次序由 FAT 决定',270,()=>{
  let art='';
  const clusters=[8,3,12];
  for(const [i,c] of clusters.entries()){
    const x=143+257*i,start=160+4*(c-2);
    art+=box(x,58,191,68,['逻辑簇 '+i,'实际簇 '+c],i===2?'focus':'input',18);
    if(i)art+=arrow(x-159,58,x-99,58,'link');
    art+=arrow(x,95,x,124,'link')+box(x,153,198,52,'扇区 '+start+'–'+(start+3),i===2?'focus':'link',17);
  }
  return art+banner('4141 − 4096 = 45，在扇区 200 内向后数 45 B',227);
});

panel('t10-word','页内偏移每加 1，物理位置移动 4 B',294,()=>{
  const x=402;
  return row([1,0,1,1,0,1,0,1],62,['input','input','link','link','link','focus','focus','focus'],86,47,x,19)+
    text(144,20,'目录 2','input',17)+text(359,20,'表项 6','link',17)+text(617,20,'偏移 5 个字','focus',17)+
    arrow(144,88,144,133,'input')+arrow(359,88,359,133,'link')+arrow(617,88,617,133,'focus')+
    box(144,163,166,51,'查表框 9','input',18)+box(359,163,219,51,'读出数据帧 13','link',18)+
    box(617,163,224,51,'在页内跳过 20 B','focus',18)+
    banner('物理字地址为 13 × 8 + 5 = 109，对应距内存起点 436 B',246);
});

panel('t09-lfu','第 5 步读入页 4，第一次选中不同受害页',290,()=>
  text(100,49,'访问前','quiet',17)+row(['1（两次）','2（一次）','3（一次）'],49,['input','input','input'],190,51,467,17)+
  text(100,122,'LRU','quiet',17)+row(['2','3','4'],122,['quiet','quiet','focus'],190,51,467,18)+
  text(100,193,'LFU','quiet',17)+row(['1（两次）','3（一次）','4（一次）'],193,['link','quiet','focus'],190,51,467,17)+
  banner('最久没用的是 1。最低频的有 2 和 3，其中 2 等得更久。',256));

panel('t04-exit','结果槽属于 main，工作线程只借用一次',258,()=>
  text(80,52,'主线程','quiet',17)+text(80,149,'线程 W','quiet',17)+
  box(246,52,183,54,'result = 0','input',17)+arrow(340,52,408,52,'link')+
  box(499,52,175,54,'join 等待','link',17)+arrow(590,52,628,52,'focus')+
  box(706,52,147,54,'读取 37','focus',17)+
  arrow(246,82,246,119,'link')+box(246,149,183,52,'取得地址','input',17)+
  arrow(340,149,408,149,'link')+box(499,149,175,52,'写入 37','link',17)+
  arrow(590,149,696,83,'focus')+text(700,152,'W 返回','focus',17)+
  banner('成功 join 之后再读，主线程中的结果槽此时仍然有效',221));

panel('t05-barrier','最先进入下一轮的 C 不会把 A、B 留在上一轮',285,()=>{
  const states=[['A、B 到达','轮 0','计数 2'],['C 到达并广播','轮 1','计数 0'],['C 再次到达','轮 1','计数 1']];
  let art='';
  for(const [i,s] of states.entries()){
    const x=140+i*260;
    if(i)art+=arrow(x-154,76,x-106,76,'link');
    art+=box(x,76,202,103,s,['input','link','focus'][i],18);
  }
  art+=text(398,175,'A、B 记下的 mine 仍为 0，复查时见到轮次 1','link',19);
  return art+banner('旧一轮的条件已满足。C 等待的是轮次从 1 变为 2。',237);
});

panel('t08-batch','相同库存，分别领一件和整套领取有何差别',277,()=>
  box(124,48,209,55,'库存 2 盒 2 件','input',17)+
  arrow(231,48,298,48,'trial')+box(422,48,241,55,'甲乙各拿一件零件','trial',17)+
  arrow(545,48,589,48,'trial')+box(690,48,195,55,'无人能装配','trial',17)+
  box(124,144,209,55,'库存 2 盒 2 件','input',17)+
  arrow(231,144,298,144,'focus')+box(422,144,241,55,'甲拿一盒两件','focus',17)+
  arrow(545,144,589,144,'focus')+box(690,144,195,55,'甲能完成一份','focus',17)+
  banner('整套检查和扣减在同一个临界区内完成，装配本身可以并行',231));

panel('t06-process','相同虚拟地址和同一共享对象是两回事',283,()=>
  box(114,52,184,51,'父进程 wait','input',18)+box(114,153,184,51,'孩子 post','input',18)+
  arrow(209,52,261,52,'trial')+arrow(209,153,261,153,'trial')+
  box(360,52,191,51,'父私有 S','trial',17)+box(360,153,191,51,'子私有 S','trial',17)+
  line(484,17,484,189,'quiet',1.4,true)+text(636,32,'共享映射中的 S','focus',18)+
  box(636,103,228,70,['子进程发许可','父进程能消费'],'focus',17)+
  banner('共享信号量传递完成通知，结果本身也需要共享或通过通信传递',233));

export function osWorkshopArt(key){
  return panels.get(key)?.()??null;
}
