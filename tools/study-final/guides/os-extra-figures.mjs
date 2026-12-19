import {demo,figure} from './render.mjs';
import {svg,text,arrow,box,banner,circle,frame,row,rectangle,line} from './draw.mjs';

// Illustrations are drawn from the exact byte boundaries, queue states and
// frame order used in these questions. They replace the text-only pathways.
function ack(){
  const title='累计确认停在最左边的缺口';
  const states=[
    ['还没补齐',false,'连续前缀停在字节 399。虽然 500 至 599 已缓存，最先缺的仍是字节 400。'],
    ['补齐中段',true,'收到中间的 100 B 后，连续前缀直接延伸到 599，所以下一字节是 600。']
  ];
  return demo({title,frames:states.map(([label,full,why])=>{
    const art=box(149,113,223,69,['… 至 399','连续收到'],'link',18)+
      box(394,113,240,69,['400–499',full?'已补到':'缺口'],full?'link':'trial',18)+
      box(644,113,229,69,['500–599',full?'已连起来':'已缓存'],'link',18);
    const x=full?760:268;
    const arrowMark=arrow(x,30,x,77,'focus',2.3)+text(x-14,36,'ACK '+(full?'600':'400'),'focus',19,690,'end');
    return frame(label,svg(label,art+arrowMark+banner('ACK 指向连续收到的最后一个字节之后的位置',204),240),why);
  })},'acks00');
}
function fixedString(){
  const title='数组下标从 0 到 15，最后一格要放结束标记';
  const end=15,cols=Array.from({length:16},(_,i)=>i),step=47;
  const drawing=row(cols,33,cols.map(i=>i===end?'focus':'quiet'),step,35,400,16)+
    row(cols.map(i=>i===end?'\\0':'字'),86,cols.map(i=>i===end?'focus':'input'),step,50,400,17)+
    box(400,166,397,49,'接着读到的是什么？','link',18)+
    arrow(302,193,208,227,'focus')+arrow(498,193,590,227,'trial')+
    box(207,266,354,70,['换行或正常 EOF','接受本行的 15 个字符'],'focus',17)+
    box(592,266,354,70,['第 16 个正文字符','拒绝并继续读到行末'],'trial',17);
  return figure(title,svg(title,drawing,324,800,638));
}
function buckets(){
  const title='桶锁各管一处，总数的两次写回必须串行';
  return demo({title,frames:[
    frame('只锁各自的桶',svg('旧值 12 被读了两次',
      box(141,56,238,65,['A 持桶 1 写锁','完成一次插入'],'input',17)+
      box(141,160,238,65,['B 持桶 2 写锁','完成一次插入'],'input',17)+
      arrow(261,56,327,56)+arrow(261,160,327,160)+
      box(412,56,165,58,'读出 12','link')+box(412,160,165,58,'读出 12','link')+
      arrow(496,56,574,56)+arrow(496,160,574,160)+
      box(675,56,196,58,'写回 13','trial')+box(675,160,196,58,'写回 13','trial')+
      banner('两个新键都在，总数却只多了 1',240,'trial'),277),'两个桶的锁互不排斥。把共享的旧值各读一次，两人算出的新值就可能相同。'),
    frame('同步更新总数',svg('在共享计数锁内顺序累加',
      text(66,58,'A','quiet',21)+text(66,161,'B','quiet',21)+
      box(231,58,251,56,'持桶 1 写锁','input',18)+
      box(481,58,228,56,'计数锁内 12 → 13','focus',17)+
      box(232,161,251,56,'持桶 2 写锁','input',18)+
      box(444,161,151,56,'等计数锁','quiet',17)+
      box(653,161,237,56,'计数锁内 13 → 14','focus',17)+
      arrow(579,88,579,131,'focus')+
      banner('每个线程都先取桶锁，再取同一把计数锁',238),276),'第二次读总数必须发生在第一次写回之后。两人只在改总数的短时间内互斥。')
  ]},'buckets03');
}
function descriptors(){
  const title='a 与 c 是两条通向同一份进度的引用';
  const states=[
    ['三次建号',0,0,true,'独立 open 创建两份打开记录，dup 只把另一条引用接到已有记录。'],
    ['用 c 读 9 B',9,0,true,'a 和 c 都引用 X，所以下一次从 a 或 c 读取时都会从偏移 9 开始。'],
    ['用 b 读 4 B',9,4,true,'b 的进度单独存在 Y 里，X 不改变。'],
    ['关闭 a 后再读',12,4,false,'释放 a 仍留下 c 这条引用。c 从偏移 9 读取 3 B，下一次读取从偏移 12 开始。']
  ];
  return demo({title,frames:states.map(([name,x,y,live,why])=>{
    const art=box(110,53,166,47,live?'a':'a 已关闭',live?'input':'quiet',18)+
      box(110,129,166,47,'c','input',18)+box(110,210,166,47,'b','input',18)+
      (live?arrow(195,53,284,84,'link'):'')+arrow(195,129,284,104,'link')+arrow(195,210,284,210,'link')+
      box(386,94,198,80,['打开记录 X','偏移 '+x],'link',17)+
      box(386,210,198,72,['打开记录 Y','偏移 '+y],'link',17)+
      arrow(487,94,571,140,'focus')+arrow(487,210,571,164,'focus')+
      box(677,152,208,81,['同一 inode','长度 40 B'],'focus',17);
    return frame(name,svg(title,art,273),why);
  })},'shared04');
}
function fat(){
  const title='文件名各有一个，后两簇却走了同一条链';
  const drawing=box(70,53,99,50,'X','input')+arrow(122,53,185,53)+
    box(254,53,135,50,'簇 8','link',18)+arrow(324,53,396,53)+
    box(466,53,135,50,'簇 3','trial',18)+arrow(536,53,609,53)+
    box(680,53,135,50,'簇 12','trial',18)+
    box(254,153,135,50,'Y','input')+arrow(324,153,451,81,'trial')+
    text(466,124,'共同占用','trial',17)+text(680,124,'2100 在偏移 52','trial',17)+
    banner('两个文件都要占用簇 3 和 12，冲突从第一处汇合开始',230,'trial');
  return figure(title,svg(title,drawing,263));
}
function requests(){
  const title='逻辑上连续的四块，在磁盘上分成两段';
  const details=[[0,3,'末 2 B'],[1,4,'整块 2048 B'],[2,11,'整块 2048 B'],[3,12,'前 2 B']];
  let art='';
  for(const [i,block,take] of details){
    const x=112+192*i,tone=i<2?'input':'link';
    art+=text(x,25,'逻辑块 '+i,'quiet',17)+
      box(x,84,173,73,['盘块 '+block,take],tone,17)+
      arrow(x,125,x,160,tone);
  }
  art+=box(207,195,366,62,['第 1 次请求','扇区 12–19'],'input',17)+
    box(591,195,366,62,['第 2 次请求','扇区 44–51'],'link',17)+
    banner('交付 4100 B，若按整块取回，则设备读取 16 个扇区共 8192 B',275);
  return figure(title,svg(title,art,310));
}
function address(){
  const title='把十六进制展开后，在第 5 位与第 6 位之间切开';
  const bits=(0x2b71).toString(2).padStart(16,'0');
  let art=row(['2','B','7','1'],40,[],184,48,400,21);
  art+=row([...bits],111,[...bits].map((_,i)=>i<5?'link':'focus'),46,48,400,20);
  art+=line(262,69,262,158,'trial',2.7)+
    box(147,183,226,51,'00101 = 页号 5','link',18)+
    box(515,183,501,51,'01101110001 = 页内偏移 881','focus',18)+
    banner('2 KiB = 2¹¹ B，完整页号需要 5 位，页内位置占 11 位',255);
  return figure(title,svg(title,art,293,800,621));
}
function fragments(){
  const title='最后一页只需放 1 B';
  const y=107,unit=76;
  let art=text(20,33,'相同比例看两种页面分配，前 1024 B 恰好装满','quiet',18,620,'start');
  art+=text(23,y,'256 B 页','quiet',18,600,'start');
  for(let k=0;k<4;k++)art+=box(166+(k+.5)*unit,y,unit-3,47,'256','input',17);
  art+=rectangle(471,y-23,74,46,'trial')+text(508,y,'255 空','trial',16)+line(471,y-23,471,y+23,'focus',3);
  art+=text(23,190,'1 KiB 页','quiet',18,600,'start')+
    box(318,190,301,47,'1024 B 已用','input',18)+
    rectangle(471,167,302,46,'trial')+text(622,190,'1023 B 空闲','trial',17)+line(471,167,471,213,'focus',3)+
    arrow(471,258,471,221,'focus')+text(471,276,'最后 1 B 的位置按线标出','focus',17);
  return figure(title,svg(title,art,307));
}

function clock(){
  const states=[
    ['先看帧 2',[1,1,0,1],0,'帧 2 中的页 2 最近用过。把它的位清为 0，沿环走到帧 4。'],
    ['再看帧 4',[0,1,0,1],1,'帧 4 中的页 1 也被使用过。清位后再走一步，下一帧的编号是 7。'],
    ['帧 7 可替换',[0,0,0,1],2,'帧 7 中的页 0 引用位已经是 0。新页装到这里，其他三个帧不移动。'],
    ['写回新状态',[0,0,1,1],3,'装入页 5 后因本次访问将引用位置为 1。下一次从帧 9 开始，物理地址由帧 7 和偏移 970 组成。']
  ];
  const corners=[[245,55],[411,167],[245,279],[79,167]];
  return demo({title:'沿 2、4、7、9 的帧号顺序给第二次机会',frames:states.map(([name,bits,hand,why],i)=>{
    const fs=[2,4,7,9],pages=[2,1,i<3?0:5,3];
    let art=arrow(319,80,369,129,'link')+arrow(369,205,319,254,'link')+
      arrow(171,254,120,205,'link')+arrow(120,129,171,80,'link');
    for(const [k,[x,y]] of corners.entries()){
      const tone=k===hand?'focus':k===2&&i===3?'link':'input';
      art+=box(x,y,144,69,['帧 '+fs[k]+' · 页 '+pages[k],'R = '+bits[k]],tone,17,k===hand?3:1.5);
    }
    const [x,y]=corners[hand],vx=x-245,vy=y-167;
    art+=circle(245,167,23,'focus')+text(245,167,'手','focus',17)+
      arrow(245+vx*.16,167+vy*.22,245+vx*.54,167+vy*.64,'focus',3);
    art+=box(645,108,269,89,['本次缺页','页 5，偏移 970'],'quiet',18)+
      box(645,222,269,89,i===3?['帧 7 × 1024 + 970','8138 = 0x1FCA']:['查帧 '+fs[hand],bits[hand]?'清位并前进':'选定并装入'],'focus',18);
    return frame(name,svg(name,art,335),why);
  })},'clock24');
}
export function extraFigures(questions){
  const graph={
    'Sp00-2':ack,'Sp03-4':fixedString,'Sp03-5':buckets,'Sp04-6':descriptors,
    'Sp05-9':fat,'Sp06-6':requests,'Sp09-4':address,'Sp10-7':fragments,'F24a-4':clock};
  for(const [id,draw] of Object.entries(graph))questions.find(q=>q.id===id).graph=draw();
}
