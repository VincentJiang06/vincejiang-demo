import {pairs} from './pairs.mjs';
import assert from 'node:assert/strict';
import {read,pad,md,questions} from './content.mjs';
import {osMaterial,osHistory,osPalette} from './os-source.mjs';
import {symbols,board} from './draw.mjs';
import {figure} from './render.mjs';
import {addOsLabs} from './os-labs.mjs';
import {addOsExamples} from './os-examples.mjs';

import {historicalCode} from './os-code.mjs';
import {historicalPaging} from './os-paging.mjs';
import {historicalSchedulers,addQueueReplay} from './os-scheduling.mjs';
import {historicalStorage} from './os-storage.mjs';

const volumes={
 F25a:{name:'2025T1',minutes:120,count:11,score:100,
   info:'Q1–Q11 共 100 分，原卷 120 分钟。含 26 行 MLFQ、三级文件索引、路径查找、三级页表和哈希表 12 个锁操作。'},
 F25b:{name:'2025T2',minutes:108,count:10,score:90,
   info:'Q2–Q6 共 90 分，拆为 10 组。原卷 120 分钟，Q1 选择题 10 分未公开。按分值建议练习 108 分钟。'},
 F24a:{name:'2024T1',minutes:120,count:12,score:100,
   info:'Q1–Q6 共 100 分，按主题拆为 12 组。原卷 120 分钟。对照调度、两级页表、页面置换、SSFS 及早年延伸题。'},
 F24b:{name:'2024T2 · B 卷选题',minutes:54,count:7,score:45,
   info:'原卷 120 分钟，Part A 选择题 45 分未公开。保留 Part B Q1、3、4、5，共 45 分 7 组，建议 54 分钟。Q2（10 分）未收录，另设 AI 边界检查练习 Sp03 Q4，不计入本卷。'},
 F23a:{name:'2023T1 · 历史扩展',minutes:120,count:8,score:100,
   info:'8 题 100 分，120 分钟。还原输出、管道、调度、二级间接索引、三级页表、条件变量与链表交接锁。'},
 F23b:{name:'2023T2 · 历史扩展',minutes:120,count:8,score:100,
   info:'8 题 100 分，120 分钟。四轮 fork、读写锁、MLFQ、Stride、盘块与页表、目录树、线程计数合并。'},
 F22a:{name:'2022T1 · 历史扩展',minutes:90,count:6,score:100,
   info:'6 题 100 分，90 分钟。管道、双调度、40 B 盘块、三级页表与持锁时间记账。Q4 另核对了示例中的跨块问题。'},
 F22b:{name:'2022T2 · 历史扩展',minutes:120,count:14,score:100,
   info:'5 题 100 分，120 分钟。Q1 按十个小问拆开，全卷 14 组。Q4 原表标注 0 至 15，实际只印出 15 行，依赖缺行的结论按假设区分。'},
 F21a:{name:'2021T1 · 历史扩展',minutes:90,count:6,score:100,
   info:'CSCI3150 与 ESTR3102 合卷，6 题 100 分，90 分钟。两进程管道、奇数优先入队、Stride、索引、页表与限三人并读。'},
 F21b:{name:'2021T2 · 历史扩展',minutes:90,count:6,score:100,
   info:'6 题 100 分，90 分钟。五条命令间的八次重定向、双调度、盘块、三级页表与二十名子线程的两种等待条件。'}
};

const noteArt={
 '00':[['环境','系统调用先交给','每个实例的内核'],[['普通容器','宿主内核','共享'],['虚拟机','客户内核','独立']],1,[170,280,220],'先数内核，再判断隔离方式'],
 '03':[['操作','本桶锁','全表计数锁'],[['查找到副本','读','无'],['插入重复键','写','无'],['删除成功','写','减一时持有']],2,[220,160,300],'先锁具体的桶，再短暂锁共享总数'],
 '05':[['文件里的顺序','簇号','FAT 给出的后继'],[['0','8','3'],['1','3','12'],['2','12','EOF']],2,[240,190,255],'逻辑第 2 簇在簇 12，不能把 8 直接加 2'],
 '09':[['字节地址','页或帧','偏移','重组'],[['虚拟 3828','页 3','756','3 × 1024 + 756'],['物理 8948','帧 8','756','8 × 1024 + 756']],1,[170,135,110,295],'映射更换整页的位置，保留页内字节编号']
};
function extend(notes,lec,title,lines){
  const [body,proof]=lines.join('\n').split(/^### /m);
  const [gist,...more]=body.trim().split('\n');
  const [caption,...why]=proof.trim().split('\n');
  const id='n'+lec+'-'+pad(notes.length+1);
  notes.push({name:title,id,gist:md(gist),more:md(more.join('\n')),caption,proof:md(why.join('\n')),
    figure:figure(title,board(title,...noteArt[lec]))});
}
function guideQuestions(chapters){
  const notes=chapters.flatMap(ch=>ch.notes);
  const prompts=read('os-questions.md').trim().split('\n');
  assert.equal(prompts.length,notes.length,'one question per CSCI3150 note');
  notes.forEach((note,i)=>{
    const [id,...parts]=prompts[i].split(' ');
    assert.equal(id,note.id,'study prompt order');
    note.question=parts.join(' ');
    assert(note.question.endsWith('？'),id);
    if(id==='n02-03'){
      // Keep the PID example in the worked explanation and diagram aligned.
      note.proof=note.proof.replace('进程 41 创建了进程 76','进程 31 创建了进程 54')
        .replace('返回值 76','返回值 54').replace('仍得到 76','仍得到 54');
    }
  });
}
function osTopics(){
 const item=(title,s)=>'<article><h2>'+title+'</h2><div class="prose">'+md(s)+'</div></article>';
 return [
 {id:'systems',title:'从一次读取看四种地址',body:
  item('名字、描述符和文件进度',`一个录音程序打开 /music/a，随后顺序读 100 B。路径先经过目录得到 inode 号。open 再创建打开记录，记录当前偏移等状态，把引用装到进程描述符表中。应用拿到的整数只是这个表的下标。
若 fd=4，dup 后得到 7，用 7 成功读完 100 B，再从 4 读就从 100 开始。另一次 open 可能得到不同的打开记录，从 0 开始。这也解释了为什么改名后原来的 4 仍能读。
[追踪共享偏移](#Sp04-6)　[管道与重定向](#f04-01)`)+
  item('文件中的字节在磁盘什么地方',`设文件块 64 B，从偏移 126 读取 5 B，覆盖的是 126、127、128、129、130。前 2 B 落在逻辑块 1 的末尾，后 3 B 落在逻辑块 2 的开头。若只有头两个块是直接块，后 3 B 就要从首张间接表的第 0 格找。表里存放的盘块号可能离前一块很远。
盘块长与扇区长决定一次整块读取需要多少扇区。文件系统给出盘块，驱动再给设备起始扇区号和数量。是否能把相邻请求合并，取决于换算之后的物理位置。
[三级索引的九次读取](#F25a-6)　[合并请求](#Sp06-6)　[文件系统图解](/csci3150/files/)`)+
  item('用户缓冲区又属于哪一套地址',`程序交给 read 的缓冲区地址是进程的虚拟地址。若缓冲区从页内倒数第 2 B 开始，写入 5 B 必须检查两个虚页的映射与权限。两个相邻虚页映到的物理帧无需相邻。这个边界与文件刚才跨过的块边界是独立的。
读题时分别标出文件偏移、盘块号、虚拟地址和物理内存地址。文件偏移累加返回的有效字节数，内存偏移由地址翻译保留。磁盘索引表和进程页表各自完成一种映射。
[跨页翻译](#q10-04)　[多级页表](#F25a-8)　[TLB 图解](/csci3150/tlb/)`)},
 {id:'safety',title:'同步题的三种反例',body:
  item('两次修改只留下了一次',`共享库存 73。A 读 73，B 也读 73。B 减 4 写回 69，A 用手里的旧值加 9，再写回 82。账面正确答案应为 78。即使两次写各自都在锁内，只要读旧值和写回之间仍能插入对方的更新，问题就还在。
[追踪寄存器](#q13-02)　[跨桶计数](#Sp03-5)`)+
  item('已通知，等待者仍不能继续',`空槽里刚放进第一个任务，生产者通知 X。Y 先取走任务，X 恢复时插槽又空了。通知经历过的事件已经过去，X 真正需要的是此刻有任务。检查必须在锁内，条件等待每次返回后再查。若不同类型的等待者共用队列，还要检验通知会不会只叫醒条件仍不满足的人。
[两名消费者](#F24b-4b)　[错叫等待者](#q14-04)　[同步机制对照](/csci3150/sync/)`)+
  item('每个人都有进展，整体却无法完成',`M 拿 a，N 拿 b，彼此的试锁失败后又同时归还。只要允许它们重复同一轮，两人都有指令在执行，仍可能永远做不成工作。这是活锁。若两人都阻塞在申请对方的锁上，等待环无法自行解除，则是死锁。若其他人持续完成而同一人一直排不到，则要检查饥饿。
按资源编号统一顺序，可以用严格递增的编号排除等待环。它本身没有规定排队公平性。区分“不会成环”和“每个人终会获得资源”，是判断结论能写多强的关键。
[试锁与活锁](#q15-10)　[等待图与回滚](#q15-09)　[并发专题](/csci3150/concurrency/)`)}
 ];
}
export function os(){
  const {chapters,practice,mock,doc}=osMaterial();
  for(const block of read('os-notes.md').split(/^## /m).slice(1)){
    const [head,...lines]=block.trim().split('\n');
    const [lec,title]=head.split(' | ');
    extend(chapters[+lec].notes,lec,title,lines);
  }
  guideQuestions(chapters);
  for(const [lec,route,title] of [['05','files','文件系统计算'],['11','tlb','TLB 与多级页表'],['14','sync','同步机制对照'],['15','concurrency','并发与死锁']]){
    chapters[+lec].afterTitle='<a class="osRelated" href="/csci3150/'+route+'/">'+title+'图解 ↗</a>';
  }
  const past=[...osHistory(doc),...questions('os-finals.md'),...questions('os-archive.md'),
    ...historicalSchedulers(),...historicalStorage(),...historicalPaging(),...historicalCode()];
  addQueueReplay(past);
  const order=new Map(Object.keys(volumes).map((k,i)=>[k,i]));
  for(const q of past){
    if(q.id.startsWith('F'))q.num=q.num.replace(/^(\d+)([a-z])$/,'$1($2)');
    q.label=volumes[q.series].name.slice(2,6)+(q.series==='F24b'?' B ':' ')+'Q'+q.num;
    q.source=volumes[q.series].name+' · 期末真题';
    q.minutes=Math.max(2,Math.round(q.points*volumes[q.series].minutes/volumes[q.series].score));
  }
  past.sort((a,b)=>order.get(a.series)-order.get(b.series)||a.num.localeCompare(b.num,'en',{numeric:true}));
  // Lexical comparison would put (ii) before (i) on some platforms.
  assert(past.findIndex(q=>q.id==='f10-02')<past.findIndex(q=>q.id==='f10-01'));
  const drills=[...practice,...questions('os-extra.md')].sort((a,b)=>a.lec.localeCompare(b.lec)||a.num-b.num);
  const c={code:'3150',name:'操作系统',symbol:symbols.os,chapters,alias:{top:'L00',recover:'rapid',test:'exam-MockA',practice:'bank'},
    description:'CSCI3150 操作系统全题精讲。逐讲拆解进程、文件、调度、内存与并发，配十份历年卷的 88 组真题、102 道 AI 练习和两套限时模拟。',
    scope:'按 L00–L15 整理。2024–2025 年四份期末卷按知识点拆成 40 组，2021–2023 年六份历史扩展另收 48 组，保留原题号和分值。同题按卷别分别列出。2024T2 和 2025T2 仅收录部分试题。旧卷的虚拟化与网络、FAT 与 MBR 单独标为延伸。历年出现过的内容不代表本届必考。专项由 AI 自编，模拟卷从专项中选取。',
    qs:[...past,...drills],papers:volumes,decorate:osPalette,
    topics:osTopics(),resources:'<a href="/csci3150/">图解目录</a>',mocks:{
      MockA:{name:'AI 模拟 A',score:100,ids:mock,minutes:120,info:'11 题，100 分，建议 120 分钟。覆盖调度、页表、索引、进程树和并发时序。'},
      MockB:{name:'AI 模拟 B',score:100,minutes:120,ids:['q01-03','q02-04','q03-02','q04-02','q05-05','q06-03','q08-08','q10-01','q12-04','q13-03','q14-04'],info:'11 题，100 分，建议 120 分钟。练习系统调用、文件、设备、Stride、缺页率与条件变量，同 A 卷不重复。'}
    },
    rapid:['f01-01','f07-01','f04-01','f08-01','F25b-2d','f11-01','f12-01','f05-01','f14-02']
  };
  mock.forEach((key,i)=>{c.alias['t'+(i+1)]='exam-MockA-'+key});
  const comparisons=pairs('3150');
  for(const ch of chapters)ch.extra=(ch.extra||'')+comparisons.get(ch.lec);
  addOsLabs(c);
  addOsExamples(c);
  return c;
}
