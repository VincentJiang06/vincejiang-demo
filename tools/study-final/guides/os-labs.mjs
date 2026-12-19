import {read,md} from './content.mjs';
import {osModels} from './os-models.mjs';
import {addOsFigures} from './os-figures.mjs';

const prompts=[
 '录音程序按下保存后，谁选择磁盘位置？为什么重启之后还能按文件名找到这一段声音？',
 '内存中有 9。LOAD 后执行减法，结果为零则越过 STORE。分别减 9 和减 8，程序最后会改写内存吗？',
 '从 P 出发循环三次，每次都 fork。若父进程 break 与子进程 break 互换，最后的四个进程还是同一棵树吗？',
 '一个 short 占 2 B，一个指针占 8 B。局部数组 a、malloc 得到的 b、calloc 得到的 c 都能容纳 37 个 short。三个 sizeof 分别是多少？',
 '29 B 的 log 被独立打开两次，得到 a、b，再用 dup(a) 建立 c。fork 后子进程从 c 读取，父进程的 a 和 b 哪个会动？',
 '文件长 561 B，每块 32 B。若从偏移 314 读取 116 B，第一块和最后一块各提供多少？遇到文件结尾又会怎样？',
 'A 计算 6 ms、搬运 4 ms、等盘 12 ms、再计算 2 ms。B 始终有计算可做。轮询、中断和 DMA 分别让 B 得到多少时间？',
 'A 在 2 ms 查询 PID，4 ms 阻塞读盘。B 接手，9 ms 的完成中断之后仍继续执行，11 ms 时钟中断才换回 A。四次内核入口中，哪几次换了人？',
 'P 在 0 到达，需要 17 ms。Q、R 在 10 同时到达，分别需要 10、6 ms。每次派发耗时 3 ms，平手先选早到者。抢占能缩短平均周转吗？',
 'P 可用 350 B，物理基址为 900。Q 的基址是 1600，长度为 180。哪一个偏移刚好越界？切换进程以后同一偏移又落在哪里？',
 'P 和 Q 都读虚址 3066，每页 512 B。P 的页 5 在帧 5，Q 的页 5 在帧 1。两人各读到哪个物理字节？',
 '12 位地址用两级表翻译。目录和子表各有 8 个槽，每槽 2 B。地址 2627 怎样拆成目录下标、子表下标和偏移？如果中途遇到空项呢？',
 '三个空帧按 1、2、3 循环，初次指向帧 1。按 1、2、5、3、2、1、3、2、4、3 读页。命中时引用位置 1，手不动。哪一次会清完整整一圈？',
 '库存原有 73。入库线程 A 要加 9，出库线程 B 要减 4。A 算完还没写回就被切走，B 跑完后再恢复 A。两笔都算过，为什么最后只剩一笔？',
 '主线程等扫描线程发布索引。ready 初值为 0。检查后到睡下之前，如果扫描线程刚好发出通知，怎样避免主线程从此等不到？',
 '事务 A、B、C 依次等待对方，D 也等 C。回滚成本分别是 12、3、7、1。撤回谁能用最小代价真正解围？'
];

const interactive={
 '05':['disk','改一组偏移和长度 · 看读取落在哪些盘块',
   '每块 64 B，文件长 1152 B。直接块是 4、20，两张一级表为索引块 25 和 91。试试从 639 读 2 B，看看跨过两张表的边界时发生什么。',
   '<label>字节偏移<input name="offset" type="number" min="0" max="9999" value="600" required></label><label>请求长度<input name="count" type="number" min="0" max="9999" value="300" required></label><button>追踪读取</button>'],
 '08':['schedule','调整派发耗时 · 对照 SJF 与 SRTF',
   '沿用上面的 P、Q、R。第一次派发也收费，只在实际换人时再收一次。改变一次派发的总时间 H，看看平均周转和全部做完的时刻是否同时改善。',
   '<label>每次派发耗时 H（ms）<input name="delay" type="range" min="0" max="8" value="3" step="1"></label><button>重新计算</button>'],
 '11':['pages','输入任意 12 位地址 · 逐级查表',
   '目录的槽 3、5、7 分别指向表框 21、31、14。叶表中只有 21[0]→8、31[1]→17、14[5]→2 有效。两个层级都只有 8 个槽。试比较 2627、499 和 2972。',
   '<label>十进制地址<input name="address" type="number" min="0" max="4095" value="2627" required></label><button>查表</button>'],
 '12':['frames','自己换一条访问串 · 比较 FIFO、LRU 与 CLOCK',
   '每个数字代表一页，页号 0–99。用空格或逗号分隔，最多 32 步。三种策略均从空帧开始。选择 CLOCK 时还会显示扫描动作、引用位和下一次手位。',
   '<label>访问串<input name="sequence" value="1 2 5 3 2 1 3 2 4 3" maxlength="150" required></label><label>帧数<select name="frames"><option>2</option><option selected>3</option><option>4</option><option>5</option></select></label><label>策略<select name="policy"><option>CLOCK</option><option>FIFO</option><option>LRU</option></select></label><button>逐步演算</button>'],
 '15':['waits','改换回滚对象 · 验证等待环是否消失',
   'A 拿 U 等 V，B 拿 V 等 W，C 拿 W 等 U，D 仅等 W。撤回事务会原子归还其资源。每轮从头模拟，若有多条可运行，先选字母靠前的一条并让它完成。',
   '<label>撤回事务<select name="cancel"><option value="">不撤回</option><option value="A">A · 成本 12</option><option value="B">B · 成本 3</option><option value="C">C · 成本 7</option><option value="D">D · 成本 1</option></select></label><button>检查等待</button>']
};
export function addOsLabs(c){
  c.chapters.forEach((ch,i)=>{
    ch.demo.ask=md(prompts[i]);
    ch.lab='<details class="moreSteps lab4"><summary>把这一讲串起来 · '+ch.title+'</summary><div class="prose">'+ch.intro+'</div></details>';
    const entry=interactive[ch.lec];
    if(!entry)return;
    const [name,title,intro,inputs]=entry;
    ch.lab=`<details class="lab4" id="os-${name}"><summary>${title}</summary><div class="prose">${md(intro)}</div>
      <form class="labInput" data-os="${name}">${inputs}</form>
      <div class="prose simResult" aria-live="polite"></div></details>`+ch.lab;
  });
  c.script='(()=>{const models=('+osModels.toString()+')();\n'+read('os-lab.js')+'\n})();';
  addOsFigures(c);
}
