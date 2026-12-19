## F25a-3 | 02 | 进程树 | 2 | 6 | 四轮分叉后，谁是谁的直接孩子 | Four successive forks | q02-02 | 4
Starting with process A, execute four consecutive calls to `fork()`. Every call succeeds and every process continues through the remaining statements.
(a) How many processes exist, including A? (b) Draw the family tree. A directed edge goes from a parent to its immediate child.
中 最初只有 A。依次执行四句 `fork()`，每次均成功，父子都接着执行余下语句。求包括 A 在内的进程总数，并画出以 A 为根的亲子树。每条边只能连接直接父子。
提 每轮只给轮次开始时已经存在的人各添一个孩子。给孩子标上出生轮，下一轮才轮到它创建孩子。
Hint Keep one node for each continuing parent. Add one child per process present at the start of each round.
图 第 1 轮 A 生 B → 第 2 轮 A、B 生 C、D → 第 3 轮新增 E–H → 第 4 轮新增 I–P
图 A 直接创建 B、C、E、I → 其余节点都是更深的后代
解 **(a) 数同时继续的进程。** 设 $N_r$ 为跑完第 $r$ 轮共有的进程数。每个旧进程继续存在，又多一个新子进程，所以 $N_r=2N_{r-1}$。从 $N_0=1$ 开始，依次得到 2、4、8、16。新生成了 15 个，题目要求的总数是 16。
**(b) 画真正的亲子边。** 用字母给新孩子命名。同一轮按父进程字母顺序编号，仅用于画图，不代表实际 PID 次序。
~~~text
A
├─ B
│  ├─ D
│  │  ├─ H
│  │  │  └─ P
│  │  └─ L
│  ├─ F
│  │  └─ N
│  └─ J
├─ C
│  ├─ G
│  │  └─ O
│  └─ K
├─ E
│  └─ M
└─ I
~~~
第 2 轮 B 生 D，所以 D 属于 A 的孙辈。最后一轮 A 到 H 依次生 I 到 P。树上应有 15 条边，A 恰有 4 个直接孩子。若画成满二叉执行图，要先把每轮表示父进程继续的分支合并回来。
EN (a) Each successful fork retains the parent and adds one child. The population doubles four times, giving 16 processes including A.
(b) The immediate child lists are A→B,C,E,I, B→D,F,J, C→G,K, D→H,L, E→M, F→N, G→O and H→P. These 15 birth edges form the family tree. Continuations of an existing process are not new nodes.

## F25a-4 | 08 | 调度推演 | 3 | 15 | 跨越时刻 300 的队列重排 | MLFQ across a global priority boost | q08-05 | 5
Complete rows 5–24 of a three-queue MLFQ schedule. For every dispatch give the interval, PID, arrival and remaining CPU time **at the end**. Use only the highest nonempty queue, with round robin inside it. New jobs join the tail of Q3, simultaneous arrivals in decreasing PID order. On exhausting the cumulative allotment at a level, move to the tail of the next lower level. On termination reschedule immediately.
At every multiple of 300, reschedule all unfinished jobs at Q3, earliest arrival first, smaller PID first for equal arrivals. The given row 4 runs uninterrupted across the arrivals at 50. Use this dispatch convention for ordinary arrivals.
|PID|245|77|533|1043|454|
|---|---|---|---|---|---|
|Arrival|10|50|50|105|153|
|CPU demand|80|100|30|90|50|

|Level|Slice|Allotment|
|---|---|---|
|Q3|10|30|
|Q2|40|120|
|Q1|80|160|
Given rows as (time, PID, arrival, remaining) are (10–20,245,10,70), (20–30,245,10,60), (30–40,245,10,50), (40–80,245,10,10), (340–350,1043,105,0) and (350–360,77,50,0).
中 三层 MLFQ 每次从最高非空队列派发，同层轮转。新任务进 Q3 队尾，同一时刻到达的先排大 PID。每层累计用完额度才降到下一层尾部。提前结束就立即重新调度。每到 300 的倍数，所有未完成者重回 Q3，按原到达时间升序，同到达时小 PID 在前。
进程按 PID 245、77、533、1043、454 排列，到达时间为 10、50、50、105、153，CPU 需求为 80、100、30、90、50。Q3、Q2、Q1 的时间片与每层额度分别为 (10,30)、(40,120)、(80,160)。依题中前四行与末两行补第 5–24 行，填写区间、PID、原到达时间和该段结束后的剩余需求。第 4 行 40–80 已给出，普通到达不打断当前片。
提 分开记进程还要多少 CPU 和本层还准用多少。新到者当时就进队，当前运行者到片尾才重新排队。提级是新的调度点。
Hint Record remaining work and remaining allotment separately. Queue arrivals when they occur. A boost is a scheduling boundary even inside a slice.
图 40–80 运行 245 → 50 时 533、77 入队 → 80 时先取 533
图 105 时 1043 在等 → 110 时 533 才回队尾 → 120 时轮到 1043
图 290–300 只给 454 十个单位 → 300 提级排成 77、1043、454 → 360 全部完成
解 **先读给定行。** 245 在 Q3 连用三片，30 的本层额度耗尽，但还需要 50。第 4 行已指定 40–80 都归 245，所以不能在 50 把它切开。此时只把 533、77 按大号在前入 Q3。80 时 245 带余量 10 回 Q2。
**处理片中到达。** 100–110 轮到 533。105 到达的 1043 排在等待的 77 后面。110 再把 533 放回去，队列便是 77、1043、533。类似地，153 到达的 454 会排在片尾重新入队的 1043 之前。
|行|时间|PID|到达|段末剩余|层|
|---|---|---|---|---|---|
|1|10–20|245|10|70|3|
|2|20–30|245|10|60|3|
|3|30–40|245|10|50|3|
|4|40–80|245|10|10|2|
|5|80–90|533|50|20|3|
|6|90–100|77|50|90|3|
|7|100–110|533|50|10|3|
|8|110–120|77|50|80|3|
|9|120–130|1043|105|80|3|
|10|130–140|533|50|0|3|
|11|140–150|77|50|70|3|
|12|150–160|1043|105|70|3|
|13|160–170|454|153|40|3|
|14|170–180|1043|105|60|3|
|15|180–190|454|153|30|3|
|16|190–200|454|153|20|3|
|17|200–210|245|10|0|2|
|18|210–250|77|50|30|2|
|19|250–290|1043|105|20|2|
|20|290–300|454|153|10|2|
|21|300–310|77|50|20|3|
|22|310–320|1043|105|10|3|
|23|320–330|454|153|0|3|
|24|330–340|77|50|10|3|
|25|340–350|1043|105|0|3|
|26|350–360|77|50|0|3|
**再查两个边界。** 200 时 Q2 顺序是 245、77、1043、454。245 只需 10，故 210 就换人。290 时 454 还有 20，却只能先跑到全局重排时刻 300。此时三人的剩余量按原到达时间依次为 30、20、10，回到 Q3 后恰好跑六片。
**核算。** 总需求 $80+100+30+90+50=350$，从 10 到 360 也是 350。末两行的完成者和原表相符。本题的普通到达规则由预填时间段确定，若另一题明示更高优先级到达立即抢占，就应在到达处断开。
EN Row 4 establishes that ordinary arrivals join the queue without cutting short the current slice. At time 110 the high queue is 77,1043,533, since 1043 arrived before 533 rejoined. At time 200 Q2 contains 245,77,1043,454 in that order.
Rows 5–24 in (interval,PID,arrival,remaining) order are as follows.
~~~text
 80–90   533  50  20     90–100   77   50  90
100–110  533  50  10    110–120   77   50  80
120–130 1043 105  80    130–140  533   50   0
140–150   77  50  70    150–160 1043  105  70
160–170  454 153  40    170–180 1043  105  60
180–190  454 153  30    190–200  454  153  20
200–210  245  10   0    210–250   77   50  30
250–290 1043 105  20    290–300  454  153  10
300–310   77  50  20    310–320 1043  105  10
320–330  454 153   0    330–340   77   50  10
~~~
The boost cuts the dispatch at 300 and restores arrival order, giving 77,1043,454. The last two dispatches finish 1043 and 77 at 350 and 360. The busy interval has length 350, equal to total demand.

## F25a-5 | 08 | 调度推演 | 2 | 5 | 第 0 行调度之后填哪十行 | Pass values before ten stride choices | q08-08 | 9
A,B,C,D have strides 140,80,40,20 respectively. Break selection ties in alphabetical order. Row 0 shows the all-zero passes and selects A. Fill rows 1 to 10 with each pass vector before the choice and the selected process.
中 A、B、C、D 步长分别为 140、80、40、20。平手按字母顺序选。第 0 行已写四个 0 且选 A。补第 1–10 行，给每次选择前的四个 pass 和该轮赢家。
提 从给定的 A 已经运行一次开始填空。第 5 行同时有两个 40，检查平手规则作用在哪个量上。
Hint Advance the given winner before filling row 1. Minimize current pass, then change only the chosen component.
图 行 0 四个 0 选 A → 行 1 变为 140、0、0、0 → B 获选
图 行 5 有两个 40 → C 先于 D → 行 8 三个 80，B 获选
解 令 $p_i$ 为进程 $i$ 已累计的 pass 值，$s_i$ 是题给步长。调度选择 $p_i$ 最小的人，只有赢家做 $p_i\leftarrow p_i+s_i$。例如 D 一次只加 20，在其他人的 pass 没变时它可能连续获选。原表已选过一轮 A。
|行|A|B|C|D|选择|
|---|---|---|---|---|---|
|0|0|0|0|0|A|
|1|140|0|0|0|B|
|2|140|80|0|0|C|
|3|140|80|40|0|D|
|4|140|80|40|20|D|
|5|140|80|40|40|C|
|6|140|80|80|40|D|
|7|140|80|80|60|D|
|8|140|80|80|80|B|
|9|140|160|80|80|C|
|10|140|160|120|80|D|
第 10 行选 D 时写的仍是 80，执行后才变为 100。题目文字把平手写作步长相同，但四个步长互异，表格只有在 pass 相等时需要这条次序。
EN Pick the smallest current pass with A before B before C before D on ties. Increase only the winner's pass by its stride. The pre-dispatch rows after the supplied row 0 are
~~~text
1  (140,  0,  0, 0) B     6  (140, 80, 80,40) D
2  (140, 80,  0, 0) C     7  (140, 80, 80,60) D
3  (140, 80, 40, 0) D     8  (140, 80, 80,80) B
4  (140, 80, 40,20) D     9  (140,160, 80,80) C
5  (140, 80, 40,40) C    10  (140,160,120,80) D
~~~

## F25a-6 | 05 | 索引与读取 | 3 | 10 | 从三层索引追到九组正文块 | Nine reads through a triple-indirect inode | q05-06 | 9
An SSFS block is 32 B and a pointer is 4 B. An inode has direct pointers 5 and 9 and single-, double- and triple-indirect roots 12,40,50. Index block entries appear in slot order 0–7. In the table, a range lists all eight consecutive values. Only the relevant blocks are shown.
|Block|12|40|41|42|48|50|
|---|---|---|---|---|---|---|
|Entries|100–107|41–48|200–207|210–217|280–287|51–58|
|Block|51|52|60|67|70| |
|Entries|60–67|70–77|300–307|310–317|370–377| |
(a) Give the maximum file size. (b) For each (offset in bytes, count in bytes) pair give the sequence of disk blocks containing file bytes, excluding index blocks. For example (10,40) yields 5,9.
(9,129), (64,128), (159,160), (319,97), (417,127), (544,255), (2367,97), (4576,96), (4353,127).
中 每块 32 B，每个指针 4 B。直接块 5、9，一级、二级、三级间接入口依次为 12、40、50。表中 Block 行是索引块号，Entries 行的连续区间按槽 0–7 依次展开。例如 40 号块的槽 0 指向 41，槽 7 指向 48。
求最大文件正文长度。再对上述九组（起点字节，读取长度）列出按读取顺序经过的正文盘块，跳过所有存指针的块。假设指定范围均有数据。
提 先标出四个区域各自的第一个逻辑块。每向下走一级，就把区内编号按下一层能覆盖的块数做商和余数。
Hint Determine the logical block at which each region starts. Subtract that base before using groups of 64 or 8. Include the last byte only once.
图 每表 8 个槽 → 直接区 0–1 → 一级 2–9 → 二级 10–73 → 三级从 74 开始
图 逻辑块 136 → 区内编号 62 → 50[0] 到 51 → 51[7] 到 67 → 67[6] 到 316
图 逻辑块 138 → 区内编号 64 → 50[1] 到 52 → 52[0] 到 70 → 70[0] 到 370
解 **(a) 一层能指多少。** 每张索引表可放 $k=32/4=8$ 个指针。直接区给两个正文块，其余三个入口分别能覆盖 $k,k^2,k^3$ 个正文块。最大长度是 $(2+8+64+512)\times32=18\,752$ B。索引块自己不算文件内容。
**(b) 先找到要查的逻辑块。** 设起点 $o$，长度 $n>0$。首块是 $\lfloor o/32\rfloor$，末块是 $\lfloor(o+n-1)/32\rfloor$。例如第 4 行从 319 读到 415，触及逻辑块 9–12。9 是表 12 的最后一格，即盘块 107。10–12 从表 40 的第 0 格进表 41，得到 200–202。
|行|字节闭区间|逻辑块|正文盘块|
|---|---|---|---|
|1|9–137|0–4|5, 9, 100, 101, 102|
|2|64–191|2–5|100, 101, 102, 103|
|3|159–318|4–9|102, 103, 104, 105, 106, 107|
|4|319–415|9–12|107, 200, 201, 202|
|5|417–543|13–16|203, 204, 205, 206|
|6|544–798|17–24|207, 210, 211, 212, 213, 214, 215, 216|
|7|2367–2463|73–76|287, 300, 301, 302|
|8|4576–4671|143–145|375, 376, 377|
|9|4353–4479|136–139|316, 317, 370, 371|
**为什么后两行盘块会跳。** 对逻辑块 $b\ge74$，先令 $r=b-74$，再把 $r$ 写成 $64i+8j+k$，其中 $i,j,k$ 都在 0–7。它们就是从表 50 开始逐层采用的槽号。第 8 行首块 143 的 $r=69=64+0+5$，沿 50、52、70 的第 1、0、5 格读到 375。
最后一行从 136 起，$r=62=0+56+6$，先读 316、317。跨到 138 时 $r=64$，需要回到最外层改用第 1 格，实际下一块是 370。这正是不能把盘块号一直加一的原因。
EN (a) Each block holds eight pointers. Capacity is $(2+8+8^2+8^3)32=18\,752$ bytes.
(b) Divide the first and last included byte by 32 and round down. Logical blocks 2,10,74 start the three indirect regions. The requested sequences are
~~~text
1   5,9,100,101,102
2   100,101,102,103
3   102,103,104,105,106,107
4   107,200,201,202
5   203,204,205,206
6   207,210,211,212,213,214,215,216
7   287,300,301,302
8   375,376,377
9   316,317,370,371
~~~
In the last read, offsets 62 and 63 in the triple-indirect region use 50→51→67, whereas offsets 64 and 65 use 50→52→70. Index blocks are omitted from the answer.

## F25a-8 | 11 | 多级页表 | 3 | 15 | 先查三级页表，再反向填表 | Translating and populating a three-level page table | q11-08 | 11
Pages hold 8 bytes. Levels 1,2,3 have 8,4,4 entries per table. Index from zero. Each populated entry stores a decimal PFN. A dash is unmapped, and any omitted slot is unmapped.
(a) Give the size of virtual memory and the bit widths of the three indices and the offset.
(b) Translate virtual addresses 1,52,201 using this first set of tables. Indicate any failure.
|Level|Table PFN|Entries in order|
|---|---|---|
|1|991|101,104,–,–,102,–,–,108|
|2|101|201,–,–,–|
|2|102|–,203,–,–|
|2|104|–,–,204,–|
|2|108|–,–,–,202|
|3|201|2,–,–,5|
|3|202|12,–,–,–|
|3|203|–,–,7,–|
|3|204|–,9,–,–|
(c) Use **new** tables. Root 101 holds [105,102,–,–,107,–,104,–]. The only level-2 entries are 102[0]=207, 104[3]=202, 105[3]=209, 107[0]=205. Complete all four level-3 tables so that [120,160) maps to [0,40), [512,536) to [80,104) and [872,888) to [200,216). Leave other pages unmapped.
中 页长 8 B，三级表分别有 8、4、4 个槽，槽从 0 开始。表项写十进制物理页框号，横线为空。
(a) 求虚拟空间大小与四个字段的位数。(b) 用上表查 1、52、201，能映射就给物理地址，不能则指出在哪一级停止。
(c) 改用另一套表。根 101 为 [105,102,–,–,107,–,104,–]。二级非空项只有 102[0]=207、104[3]=202、105[3]=209、107[0]=205。虚拟区间 [120,160)、[512,536)、[872,888) 依序对应物理区间 [0,40)、[80,104)、[200,216)。填全三级表并标空其余槽。
提 每一级索引只在当前表里选槽。反向填表时，把每一段的两个端点先除以页长，右端点仍不包含在内。
Hint One leaf table covers four pages. One root entry covers sixteen pages. For part (c), translate page ranges first and keep the upper endpoints exclusive.
图 8 B 页 → 3 位偏移 → 8 × 4 × 4 = 128 页 → 1024 B
图 地址 201 → 根槽 1 → 表 104 的槽 2 → 表 204 的槽 1 → 帧 9 加偏移 1
图 虚页 15 → 表 209 的末格 → 虚页 16–19 → 表 207 的四格
解 **(a) 乘法给出能选几种页。** 每条从根到叶的路径对应一页。$8\times4\times4=128$ 条路径乘 8 B，每进程可寻址 1024 B。8 个选择需要 3 位，4 个选择需要 2 位，得到 $3+2+2+3=10$ 位。
**(b) 只在最后一级取得数据页框。** 根槽跨 128 B，二级槽跨 32 B，三级槽跨 8 B。把地址依次取商和余数，就能读出从大到小的四个字段。
|虚址|一级、二级、三级、偏移|跟踪|物理地址|
|---|---|---|---|
|1|0,0,0,1|991 → 101 → 201 → 2|$2\times8+1=17$|
|52|0,1,2,4|991 → 101，槽 1 空|无映射|
|201|1,2,1,1|991 → 104 → 204 → 9|$9\times8+1=73$|
**(c) 先换表，再把段拆成整页。** 第一段的虚页是 15 到 19，依次指向 0 到 4。虚页 15 刚好在第一个根槽的最后一页，走根槽 0、表 105 槽 3、表 209 槽 3，填入数据帧 **0**。0 是有效帧号，不能把它当作空。接下来的 16–19 必须改走另一个根槽，到表 207。
第二段是虚页 64–66 映到 10–12，走根槽 4 的表 107，再走槽 0 到表 205。第三段为虚页 109–110 映到 25–26。$109=6\times16+3\times4+1$，因此从表 202 的槽 1 填起。
|三级表 PFN|槽 0|槽 1|槽 2|槽 3|
|---|---|---|---|---|
|202|–|25|26|–|
|205|10|11|12|–|
|207|1|2|3|4|
|209|–|–|–|0|
数一下共有 $2+3+4+1=10$ 个有效表项，恰好对应 $(40+24+16)/8=10$ 页。右端 888 没有额外占一页。
EN (a) There are 128 virtual pages of 8 bytes each, hence 1,024 bytes. The fields have widths (3,2,2,3).
(b) Address 1 has fields (0,0,0,1) and reaches frame 2, giving 17. Address 52 has (0,1,2,4) and stops at the empty entry 101[1]. Address 201 has (1,2,1,1) and reaches frame 9, giving 73.
(c) Map VPNs 15–19 to PFNs 0–4, 64–66 to 10–12 and 109–110 to 25–26. The four leaf arrays are 202=[–,25,26,–], 205=[10,11,12,–], 207=[1,2,3,4], 209=[–,–,–,0]. Frame 0 is mapped. Ten valid entries cover the required 80 bytes.

## F25b-5 | 05 | 文件系统 | 3 | 20 | 填满一个数据区最少要几个文件 | Packing the SSFS data region | q05-05 | 8
In SSFS each block has 64 bytes. Each inode contains two direct and two parallel single-indirect pointers. A pointer occupies 8 bytes. Each of the superblock, inode bitmap and data bitmap occupies 2 KiB. Use one bit per tracked item and assume the corresponding regions have the indicated capacity.
The example inode points directly to 4 and 20. Its index blocks 25 and 91 contain [27,28,29,36,39,41,42,45] and [100,102,103,140,141,145,148,149] respectively.
(a) What does the superblock store? (b) How many inodes can be tracked? (c) Starting empty, what is the minimum number of files needed to exhaust the data region? Treat index blocks as allocations from it.
(d) Give the file offset of block 145. (e) List only file data blocks in read order for (offset,count) pairs (10,120), (60,200), (300,300), (600,300). The given examples are (0,30)→4 and (10,80)→4,20.
中 SSFS 每块 64 B，每指针 8 B。每个 inode 有两个直接入口和两个并列的一级间接入口。超级块、inode 位图、数据位图各占 2 KiB，位图每位标记一个对象。按位图对应的区域均有足够容量计算。
示例中直接块为 4、20，一级索引块 25 的槽为 27、28、29、36、39、41、42、45，块 91 的槽为 100、102、103、140、141、145、148、149。
(a) 超级块有什么作用？(b) 能记录多少个 inode？(c) 从空文件系统开始，最少创建多少个文件可以把数据区占满？间接块也从数据区分配。(d) 盘块 145 的首字节在文件内偏移多少？(e) 依次计算 (10,120)、(60,200)、(300,300)、(600,300) 四组起点与长度涉及的正文盘块，不列索引块。
提 给文件内容和盘上占用各算一列。最少文件数需要说明最后一个文件能恰好用完剩下的块。读取题则先把索引表展平。
Hint Separate payload capacity from allocated space. After bounding the number of files, show that a final partial file can absorb the remainder.
图 每表 8 个槽 → 18 块正文 → 加 2 块索引 → 每个满文件占 20 块
图 16 384 块 → 819 个满文件用 16 380 块 → 尾文件用 3 块正文和 1 块索引
图 偏移 600–899 → 逻辑块 9–14 → 从第一表末槽跨入第二表
解 **(a)–(b) 先定位结构。** 超级块记录文件系统总体参数和各区域的大小、位置，挂载时可据此找到位图及 inode 表。一张 inode 位图的容量为 $2\times1024\times8=16\,384$ 位，每位标记一个编号，故最多管理 16 384 个 inode。数据位图独立标记 16 384 个数据区块。
**(c) 最少要 820 个文件。** 一张表能写 $64/8=8$ 个块号。文件正文至多占 $2+2\times8=18$ 块，连同两张索引表一共占 20 块。设文件数为 $f$，要填满就必须有 $20f\ge16\,384$。向上取整得 $f\ge820$。
还要给出达到下界的方式。819 个满文件共用 16 380 块，最后一个文件写入 3 个正文块，前两个走直接入口，第三个需要新开一张间接表，恰好占余下的 4 块。这里沿用题设的简化分配模型，不另扣根目录等固定开销。
**(d) 第二张表的槽 5 指向 145。** 它前面有 2 个直接块、第一表的 8 块和第二表的 5 块。逻辑块号为 15，偏移 $15\times64=960$ B。
**(e) 读取从字节位置映到逻辑块。** 起点 $o$ 除以 64 向下取整是首块，最后一个字节 $o+n-1$ 同样处理得到末块。例如从 600 读 300 字节，首块 9 的尾部还有 40 B，中间四块 256 B，末块再取 4 B，合计 300 B。
|起点、长度|末字节|逻辑块|正文盘块|
|---|---|---|---|
|10,120|129|0–2|4,20,27|
|60,200|259|0–4|4,20,27,28,29|
|300,300|599|4–9|29,36,39,41,42,45|
|600,300|899|9–14|45,100,102,103,140,141|
EN (a) The superblock describes global parameters and locates the file-system regions. (b) A 2 KiB inode bitmap tracks 16,384 inodes.
(c) Each full file uses 18 payload and two index blocks, so at least $\lceil 16384/20\rceil=820$ files are needed. With 819 full files, three data blocks and one indirect block in the last file consume the remaining four.
(d) Block 145 begins at $(2+8+5)64=960$ bytes. (e) The logical ranges are 0–2, 0–4, 4–9, 9–14. The four answers are (4,20,27), (4,20,27,28,29), (29,36,39,41,42,45), (45,100,102,103,140,141).

## F25b-6 | 00 | 概念辨析 | 2 | 10 | 谁在运行客户内核，谁在保证有序 | Virtual machines, containers and transport choices | Sp00-2 | 5
(1) Give two advantages of hardware-assisted virtualization over software-only full virtualization. (2) Distinguish containers from hypervisor-based VMs. In one more sentence explain the usual resource difference.
(3) Give one benefit and one cost of protocol layering. Give an application for which UDP may be preferable to TCP and justify the choice.
中 (1) 相比纯软件全虚拟化，硬件辅助有哪些优点？列两条。(2) 各用一句话说明容器与基于 hypervisor 的虚拟机有何区别，以及容器为什么通常更轻。(3) 网络分层各有何利弊？举一个适合选 UDP 的场景并说明原因。
提 沿一条敏感指令追到负责截获它的一层。再数数每个实例是否各有一个内核。最后问一份迟到的消息对应用还有没有用。
Hint Consider interception of sensitive operations, per-instance kernel state and whether late data still has value to the application.
图 客户 OS → 硬件按配置截获敏感事件 → hypervisor 处理 → 返回客户环境
图 容器共用宿主内核 → 少维护多份内核状态 → 一般启动更快
图 实时语音的旧帧迟到 → 新帧仍有价值 → 应用可选择跳过旧帧
解 **(1) 分别写能做什么、少做什么。** 硬件提供专门的客户执行环境，可按配置让敏感操作退出到监控器，避免单靠普通降权无法可靠捕获某些指令的问题。许多指令可在该环境中直接执行，无须为它们逐段翻译、改写代码，减少相关开销。仍会发生退出和模拟，具体速度看负载。
**(2) 看系统调用最终进入谁的内核。** 普通容器中的进程由宿主内核负责隔离和资源管理，虚拟机则在虚拟硬件上运行自己的客户内核。容器通常省去每个实例启动、驻留一套客户内核的时间与内存。
**(3) 写出一得一失，再把协议和用途连起来。** 分层让应用与链路实现可以分别替换和测试，但封装会增加头部和处理开销，层间也可能重复工作。实时通话中，过播放时限的语音帧已无用。用 UDP 时应用可以根据自己的时间戳和序号丢弃迟到帧、继续播新帧，无须等待可靠有序字节流补齐旧缺口。需要的拥塞控制和补偿仍要由上层处理。
本题涉及早年卷中的虚拟化和网络延伸，复习优先级需按当期课程要求另行判断。
EN (1) Hardware-defined guest execution and configurable exits can intercept sensitive operations reliably. Direct guest execution also reduces reliance on software binary translation and its overhead.
(2) Containers isolate processes sharing a host kernel, whereas a VM runs its own kernel on virtual hardware. Sharing avoids booting and maintaining a separate guest kernel per instance.
(3) Layers allow independent implementations but add headers and processing. Real-time voice can use UDP with application timestamps and loss handling so that new audio need not wait for late retransmissions. UDP itself supplies neither ordered delivery nor loss recovery.

## F24a-1c | 02 | 进程计数 | 2 | 2 | 四轮循环里打印了几个 O | Counting child-only prints | q02-02 | 4
The shell starts one instance of this program. Assume every fork succeeds. Count the processes including that first instance. How many O characters are output?
~~~c
for (int i = 0; i < 4; i++) {
    int pid = fork();
    if (pid == 0) printf("O");
}
~~~
中 从 Shell 启动一次，四轮循环每人每轮都成功 fork，仅新子进程执行 `printf("O")`。包括 Shell 启动的第一个进程共有几个进程？字符 O 输出几次？
提 先按题目常用的即时输出模型数调用。再留意字符串末尾有没有换行，以及复制的进程中是否有尚未刷出的数据。
Hint Count the new child branches in each round. Distinguish calls from bytes flushed if stdio buffers survive a fork.
图 参与进程 1、2、4、8 → 当轮新孩子也有 1、2、4、8 → 一共 15 次 printf
图 若 O 一直待在用户缓冲区 → 后一次 fork 继承早先内容 → 最终可看到更多字符
解 **按常见考题模型，填 16 和 15。** 每轮末的人数是之前的两倍，四轮后 $2^4=16$。每次新建一个孩子才多一次返回值等于 0 的分支，所以调用次数是 $1+2+4+8=15$。
**若严格区分输出字节与调用次数。** 原代码没有换行。在一个所有 O 都留到正常退出时才刷新的常见实现中，第 1 轮的一个 O 还会复制 3 轮，最后出现 8 次。第 2 轮的两个 O 各复制 2 轮，也贡献 8 次。其余两轮各贡献 8 次，合计 32 个字符。这个数字依赖缓冲和退出条件，不能反推有 32 次调用。
EN There are 16 processes and 15 calls to printf, hence 15 O's under the immediate-output convention. If each pending output buffer is copied by later forks and flushed only at normal exit, each of the four rounds contributes eight characters and 32 can be observed. Buffering therefore matters when counting visible bytes.

## F24a-2 | 08 | 调度推演 | 3 | 20 | 谁为抢占多付了一次派发开销 | Selection cost, preemption and proportional share | q08-03 | 2
Three jobs J1,J2,J3 arrive at 0,20,20 and need 50,20,10 CPU units. Each dispatch, including the first or one with a single ready job, requires 5 units of selection then 5 units of switching. Neither overlaps execution.
(a) Compute average JCT under nonpreemptive SJF. (b) Repeat under shortest remaining time first. Use JCT measured from a job's arrival.
(c) In a separate stride scheduler the constant is 6000 and tickets for A,B,C,D are 40,60,80,120. Passes start at zero. Use A,B,C,D to break ties. Give the passes before each of the first ten selections and the winner. Row 1 is all zeros with A chosen.
(d) Why include a minimum time slice in a CFS-style scheduler?
中 三个作业到达时刻是 0、20、20，CPU 需求为 50、20、10。每次派发要串行花 5 选择、5 切换，初次或只剩一个也收取。(a)(b) 分别求 SJF 和 SRTF 的平均 JCT，按从到达到完成所用时间计算。
(c) 独立的 stride 调度中常数 6000，A 到 D 有 40、60、80、120 张票。pass 全零，相同按字母选。第 1 行已选 A，列第 1–10 行运行前的 pass 和赢家。(d) 经典 CFS 为什么要设最小时间片？
提 在时间线上把 10 单位开销画成独立的段。第二问先算 20 时 J1 真正运行了多久。第三问这次给的是票数。
Hint Charge the initial dispatch and every change of job. At time 20 compare remaining CPU work, excluding setup. Convert tickets to strides before tabulating.
图 SJF　H 0–10 → J1 10–60 → H → J3 70–80 → H → J2 90–110
图 SRTF　J1 10–20 → J3 30–40 → J2 50–70 → J1 80–120
图 6000 除以票数 → 步长 150、100、75、50 → 每轮最小 pass 获选
解 **(a) 先算结束时钟，再减到达时钟。** 每次选择加切换耗时 $H=5+5=10$。SJF 不抢占，0–10 派发，10–60 执行 J1。其间短任务到达，60–70 派发后先跑 10 单位的 J3，80 完成。80–90 再派发，J2 到 110 完成。
第 $i$ 个作业的周转时间 $T_i=C_i-A_i$，其中 $C_i$ 是完工时刻，$A_i$ 是到达时刻。按 J1、J2、J3 排列，周转为 60、90、60。平均 $210/3=70$。
**(b) t=20 时 J1 只算了 10 单位。** 它还有 40，J3 只要 10，先抢占。20–30 派发，30–40 跑 J3。40–50 派发，50–70 跑 J2。70–80 再派发，80–120 完成 J1。周转是 120、50、20，均值 $190/3\approx63.33$。多付一次派发使最后完工时刻更晚，却让两个短作业少等很多。
**(c) 票越多，每次加得越少。** 对进程 $i$，步长 $s_i=6000/t_i$，$t_i$ 是票数。A、B、C、D 分别得到 150、100、75、50。先按最小 pass 选，只有赢家更新。
|行|A|B|C|D|赢家|
|---|---|---|---|---|---|
|1|0|0|0|0|A|
|2|150|0|0|0|B|
|3|150|100|0|0|C|
|4|150|100|75|0|D|
|5|150|100|75|50|D|
|6|150|100|75|100|C|
|7|150|100|150|100|B|
|8|150|200|150|100|D|
|9|150|200|150|150|A|
|10|300|200|150|150|C|
**(d) 最小运行粒度。** 就绪进程多时，把固定周期均分可能使每个人只运行极短时间，保存恢复现场和缓存失效的代价就占去大部分 CPU。给一次执行设下限可以摊薄这些开销，代价是部分任务的等待可能变长。
EN (a) A dispatch costs 10. SJF runs J1 at 10–60, J3 at 70–80 and J2 at 90–110. The average turnaround is $(60+90+60)/3=70$.
(b) J1 has 40 left at 20. SRTF runs J1 at 10–20, J3 at 30–40, J2 at 50–70 and J1 at 80–120. Average turnaround is $(120+50+20)/3=63.33$ to two decimals.
(c) Strides are (150,100,75,50). Select the minimum and increment only its pass. The ten rows are
~~~text
 1 (  0,  0,  0,  0) A    6 (150,100, 75,100) C
 2 (150,  0,  0,  0) B    7 (150,100,150,100) B
 3 (150,100,  0,  0) C    8 (150,200,150,100) D
 4 (150,100, 75,  0) D    9 (150,200,150,150) A
 5 (150,100, 75, 50) D   10 (300,200,150,150) C
~~~
(d) Minimum granularity prevents excessive switching and cache disruption from consuming most CPU time when many tasks are runnable.

## F24a-3a | 10 | 地址计算 | 1 | 8 | 先查段界，再加物理基址 | One-level paging and a bounded heap | q10-01 | 1
A byte-addressed computer uses 8-bit virtual and physical addresses and has 256 bytes of RAM. Treat the following as separate systems.
(i) With 8-byte pages and 1-byte PTEs, what is the size of a flat page table? (ii) With a heap base of 7 and a bound denoting length 22, translate heap offsets 10,4,16,23,24 or mark a segmentation fault.
中 虚拟、物理地址均为 8 位，按字节编址。物理内存 256 B。以下独立作答。
(i) 页长 8 B，每项 1 B，单级页表有多大？(ii) 用分段方式，堆基址 7，界限寄存器存的是长度 22。判断偏移 10、4、16、23、24 是否越界，合法则求物理地址。
提 单级页表给每个虚页一个槽。段界检查针对加基址之前的偏移，合法范围需要写清两端。
Hint Allocate a slot for every virtual page. Test the offset against the length before adding the base.
图 256 个虚拟字节 → 32 个虚页 → 32 个 1 B 表项
图 段内 0 至 21 → 加 7 → 物理 7 至 28
解 (i) $2^8=256$ 个虚拟字节，每 8 B 为一页，需 $256/8=32$ 个槽。每槽 1 B，所以平表占 32 B。计算看虚拟空间，题中物理空间碰巧同样大。
(ii) 偏移 $d$ 需要满足 $0\le d<22$。长度 22 的第一个字节编号 0，最后一个编号 21。合法时 $PA=7+d$，7 表示物理起点。
|偏移|10|4|16|23|24|
|---|---|---|---|---|---|
|物理地址|17|11|23|越界|越界|
偏移 16 得到的物理地址 23 完全合法。把结果 23 再与段长 22 比较，会在不同坐标系之间做判断。
EN (i) The single-level table has $2^8/8=32$ entries of one byte each, or 32 bytes. (ii) Accept exactly offsets in [0,22). Adding base 7 gives 17,11,23. Offsets 23 and 24 fault.

## F24a-3b | 11 | 多级页表 | 2 | 12 | 目录有四格，实际有几张子表 | Counting allocated tables before translation | q11-08 | 11
A two-level scheme uses 8-bit byte addresses, a 4-entry directory and 8 entries per page table. Both kinds of entry occupy one byte. Each number is a PFN. Dashes denote holes. All indices start at zero.
|Object|Entries in increasing index order|
|---|---|
|Directory|–,13,15,9|
|PT 13|–,7,11,2,–,16,–,–|
|PT 15|–,4,3,–,–,–,–,6|
|PT 9|–,–,–,–,–,18,5,–|
(i) Give field widths. (ii) Find the page size and storage for the directory plus allocated tables, counting bytes of entries. (iii) Write 241,25,191 in binary and translate each, using x for unmapped.
中 8 位字节地址，目录 4 项，每张二级表 8 项，均为 1 B 一项。上表按从 0 开始的顺序列出帧号，横线为空。求目录、二级下标和偏移位宽，求页长和目录加实际存在的各表的字节数，再把 241、25、191 写成二进制并翻译。未映射填 x。
提 沿每一行先看目录。有表就要为整张表的八格付费，哪怕大多为空。只有落到叶槽才得到正文 PFN。
Hint Directory entries count potential children. Count allocated child arrays for storage. An empty directory entry terminates the walk.
图 目录 4 项 → 索引 2 位 → 子表索引 3 位 → 余下 3 位给偏移
图 241 读成 11、110、001 → 表 9 的槽 6 → 数据帧 5 → 41
图 25 的目录槽 0 为空 → x
解 **(i)–(ii)** 目录有 4 个槽，选择一个需要 2 位。子表有 8 格，需要 3 位。地址还剩 $8-2-3=3$ 位，可在一页内选 $2^3=8$ 个字节。目录中 13、15、9 指向三张不同子表，所以占 $(4+3\times8)\times1=28$ B。这是表项净占用，若另有整页对齐规则须再处理取整。
**(iii)** 编号从 0 开始，最后三位保留为偏移 $d$，数据帧 $f$ 对应的物理地址是 $8f+d$。
|十进制|二进制按 2、3、3 切分|查询|PA|
|---|---|---|---|
|241|11 110 001|目录 3 → 表 9，槽 6 → 帧 5|$5\times8+1=41$|
|25|00 011 001|目录 0 无映射|x|
|191|10 111 111|目录 2 → 表 15，槽 7 → 帧 6|$6\times8+7=55$|
241 的目录项写着 9。这个数标识存页表的帧，真正用于乘页长的是表内查出的 5。
EN (i) Use 2 directory bits, 3 table bits and 3 offset bits. (ii) A page has 8 bytes. The directory and three allocated tables use $4+3(8)=28$ bytes.
(iii) 241 = 11 110 001 selects PT 9, entry 6, giving frame 5 and PA 41. 25 = 00 011 001 has no directory entry. 191 = 10 111 111 selects PT 15, entry 7, giving frame 6 and PA 55.

## F24a-4 | 12 | 页面置换 | 2 | 20 | 同一地址分别用 FIFO 和 CLOCK 翻译 | Resolving a fault under two replacement policies | q12-03 | 6
A 64 KiB virtual and physical byte-addressed system uses 1 KiB pages. A process has six data pages and four fixed local frames. The following state holds just before time 260.
|Page|Frame|Load time|R|
|---|---|---|---|
|0|7|130|0|
|1|4|230|1|
|2|2|200|1|
|3|9|160|1|
At 260 it accesses 0x17CA. (a) Which page is addressed? (b) Give the resulting physical address under FIFO. (c) Start over with CLOCK pointing to frame 2, scanning 2→4→7→9→2. What physical address results?
中 逻辑与物理空间均为 64 KiB，按字节编址，页长 1 KiB。进程有六个数据页，只能用四个固定帧。装入记录按（页，帧，装入时刻，引用位）依次为 (0,7,130,0)、(1,4,230,1)、(2,2,200,1)、(3,9,160,1)。260 时访问 0x17CA。
(a) 页号是多少？(b) FIFO 置换后的物理地址是多少？(c) 从原表独立使用 CLOCK，指针先看帧 2，再按 4、7、9 循环，求物理地址。
提 算出偏移后把它保留到最后。两种策略的选择依据不同，却可能得到相同的受害帧。
Hint Keep the offset unchanged across the fault. Start CLOCK in the given frame order, independently of the FIFO run.
图 0x17CA = 6090 → 页 5 偏移 970 → 查表缺页
图 FIFO 选时刻 130 的帧 7 → CLOCK 清帧 2、4 后也选帧 7 → 地址 8138
解 **(a) 拆地址。** $0x17CA=4096+7\times256+12\times16+10=6090$。每页 $1024$ B，且 $6090=5\times1024+970$，故虚页 5，偏移 970。表中只有页 0–3，需要先装入。
**(b) FIFO** 看装入时刻，最早为 130，淘汰页 0，把页 5 放到帧 7。物理地址 $7\times1024+970=8138$，即 0x1FCA。
**(c) CLOCK** 重新从原表按帧号环走。
|帧|检查前 R|动作|
|---|---|---|
|2|1|清零，继续|
|4|1|清零，继续|
|7|0|换入页 5，访问后置 1|
下次从帧 9 开始。此次也落在帧 7，故结果同为 0x1FCA。两次巧合选中了同一帧，但 CLOCK 改写了引用位，下一次访问的情况可能不同。
EN (a) $0x17CA=6090=5(1024)+970$. Page 5 is missing. (b) FIFO evicts page 0, loaded at 130 in frame 7. PA is $7(1024)+970=8138=0x1FCA$.
(c) CLOCK clears the bits of frames 2 and 4 and selects frame 7 whose bit is zero. The physical address is again 8138. The next hand position is frame 9.

## F24a-6 | 00 | 概念辨析 | 2 | 10 | 半虚拟化、容器与乱序到达 | Paravirtualization and out-of-order TCP data | Sp00-2 | 5
(1) Name two x86 virtualization approaches. (2) Distinguish paravirtualization and full virtualization. Explain why ordinary containers do not implement a full virtual machine. (3) Which OSI layer contains TCP? Explain how TCP handles segments that arrive out of order, referring to sequence numbers and acknowledgments.
中 (1) 写出两种 x86 虚拟化方案。(2) 各用一句说明半虚拟化与全虚拟化的区别，以及普通容器为什么没有提供完整虚拟机。(3) TCP 在 OSI 的哪一层？当数据乱序到达时，序号和确认如何协作？
提 两个判断分开。客户 OS 是否知道自己被虚拟化？实例是否自带内核？TCP 的累计确认写下一个仍缺的字节。
Hint Separate guest awareness from kernel ownership. A cumulative acknowledgment names the next byte still needed for an in-order stream.
图 全虚拟化允许未修改客户 OS → 半虚拟化由客户显式请求监控器服务 → 容器共用内核
图 已收至字节 99 → 先来 200–299，仍确认 100 → 补上 100–199 后可确认 300
解 **(1)** 可写软件二进制翻译和硬件辅助虚拟化两种实现。
**(2)** 全虚拟化提供足以运行未修改客户操作系统的虚拟硬件接口，半虚拟化让经过适配的客户通过 hypercall 等接口主动配合监控器。普通容器隔离进程的资源视图，系统调用仍进入共享的宿主内核，因而没有为每个容器提供独立客户机的完整硬件环境。
**(3)** TCP 在传输层，即第 4 层。接收端依据字节序号识别缺口，通常会缓存后到先至的数据。假设期望 100，却先收到了 200–299，累计 ACK 仍为 100。即使有了 200 以后的字节，普通有序字节流也不能跳过缺口交给应用。缺失段到达或重传成功后，若后段已缓存，连续前缀扩展到 299，累计 ACK 跳到 300。
EN (1) Binary translation and hardware-assisted virtualization are two x86 approaches.
(2) Full virtualization offers a machine interface for an unmodified guest, while paravirtualization uses an adapted guest that explicitly cooperates with the hypervisor. Ordinary containers share a host kernel instead of providing a complete machine per instance.
(3) TCP is at the transport layer, layer 4. Sequence numbers identify missing bytes. A receiver may buffer later bytes and continue acknowledging the first gap. After the gap is filled, it can deliver the contiguous stream and advance its cumulative acknowledgment.

## F24b-1a | 04 | 代码推演 | 2 | 6 | 父进程转发了哪几行 | Fork in a worker and pipe output | q04-02 | 6
Main prints "Main program started", starts one worker, joins it and prints "Main program finished". The worker first prints "Thread started", creates a pipe and performs the following operations. The current directory contains only question.c. Assume successful calls, a terminal with line-buffered stdout initially and the usual classroom output model. Reconstruct the console output.
~~~c
if (fork() == 0) {
    close(fd[0]);
    dup2(fd[1], STDOUT_FILENO);
    printf("Child process executing ls command\n");
    execlp("ls", "ls", NULL);
    printf("Child process finished execution\n");
}
close(fd[1]);
printf("Parent process reading from the pipe\n");
while ((n = read(fd[0], buffer, sizeof(buffer))) > 0)
    write(STDOUT_FILENO, buffer, n);
close(fd[0]);
printf("Parent process finished reading\n");
pthread_exit(NULL);
~~~
中 主函数先输出开始行，创建并等待一条工作线程，最后输出结束行。线程先打印启动行，建立管道后执行上面的代码。目录内只有 question.c。假定系统调用都成功，初始标准输出连终端且按行刷新，按课堂模型写出控制台逐行输出。
提 子进程输出的目标变了。区分“字节写进管道”和“字节显示在终端”两个时刻。再判断成功的 exec 会不会返回。
Hint Trace descriptor 1 in each process. A write into a pipe becomes visible only when the parent forwards it. Check whether a successful exec returns.
图 main 启动 → worker 启动 → 父分支先宣布准备读取
图 子进程的说明行和 ls 输出进入管道 → 父分支按序写到终端 → EOF → 线程结束 → join 返回
解 **控制台中的先后由转发关系约束。** 新进程中的 1 指向写端，父进程中的 1 仍指向终端。即便子进程更早向管道写入，父分支也先打印自己的 reading 行，之后才进入读取并转发的循环。在题设的输出模型下得到
~~~text
Main program started
Thread started
Parent process reading from the pipe
Child process executing ls command
question.c
Parent process finished reading
Main program finished
~~~
成功执行 `execlp` 会把子进程的当前程序映像换成 ls，所以紧随其后的 finished execution 行不会出现。父进程已关闭自己的写端，ls 结束后管道中未读数据耗尽，read 才返回 0。主线程又要等 join 成功才打印最后一句。
**模型边界。** 此处按题目的简化模型推演。多线程进程 fork 后的子分支到 exec 之前，实际程序应只调用异步信号安全的函数，不能把这里的 printf 当成可移植的保证。若改用全缓冲且没有刷新，exec 还可能丢掉尚未写出的用户态字符。
EN Under the stated output assumptions the lines are
~~~text
Main program started
Thread started
Parent process reading from the pipe
Child process executing ls command
question.c
Parent process finished reading
Main program finished
~~~
The child writes into the pipe. The parent announces the read before forwarding any bytes. Successful exec replaces the child image. EOF ends the loop, and join orders the final line. This classroom trace assumes the child's printed line is flushed. Portable post-fork code in the child of a multithreaded process must avoid unsafe stdio calls before exec.

## F24b-1b | 13 | 进程计数 | 1 | 4 | 两条线程分别分叉 | Distinct process IDs across worker forks | q13-01 | 1
Main prints its current process ID once, creates two workers and joins both. Each worker executes the following once. Assume forks succeed and use the usual execution-count model. How many printf calls execute and how many distinct process IDs are printed?
~~~c
if (fork() == 0)
    printf("current process id: %d\n", getpid());
else
    printf("current process id: %d\n", getpid());
pthread_exit(NULL);
~~~
中 主线程打印一次进程 ID，创建两条线程并等待它们。每条线程只执行一次上述代码。假定分叉都成功，按课堂模型数 printf 调用总次数和不同的进程号个数。
提 分叉发生在工作线程里。问清楚新进程中从哪条指令继续，以及它有没有另一条工作线程。
Hint Identify the single thread present in each child. Count the original process ID only once even if several threads print it.
图 主线程打印 P → 工作者一打印 P 和 C1 → 工作者二打印 P 和 C2
解 每个 worker 的 fork 产生一条父分支和一条子分支，各执行一次 printf。新子进程只包含调用 fork 的那条线程，从 fork 返回处继续，无须重新执行 main 或另一条工作线程。
因此总调用次数为 $1+2\times2=5$。主线程和两个父分支都输出同一 PID，两个新孩子各输出自己的 PID，共 3 个不同值。这里数的是调用次数，未把调度顺序固定下来。
EN There are five printf calls. The main thread and both parent-side branches share one process ID, and each of the two children has its own. Three distinct PIDs appear. Each child contains only the calling thread.

## F24b-3 | 05 | 文件系统 | 2 | 10 | 顺着 FAT 链读出文件占用 | Cluster chains and legacy partition fields | Sp05-9 | 15
A simplified FAT table uses FFFF as end of chain and 0000 as free. Deletion marks the first filename byte E5. The entries below are the complete state needed for this problem.
|Cluster|2|3|4|5|6|7|8|9|10|
|---|---|---|---|---|---|---|---|---|---|
|Next|FFFF|4|5|FFFF|7|FFFF|9|FFFF|FFFF|

|Entry|Bytes|Start|
|---|---|---|
|REPORT.DOC|10224|3|
|DATA (directory)|4096|10|
|?OTES.TXT|8108|6|
|?RIVATE.TXT|7608|8|
The deleted names were NOTES.TXT and PRIVATE.TXT. (a) How many clusters does REPORT use? (b) How is recovery of NOTES possible in this model? (c) What property would make PRIVATE unrecoverable in the model? (d) How can an MBR describe starting CHS for a modern SSD without physical cylinders or heads?
中 简化 FAT 中，FFFF 表示链尾，0000 为空闲，删除时把文件名首字节标为 E5。上表记录了每个簇的后继和目录项，两个删除前的名字是 NOTES.TXT 与 PRIVATE.TXT。
(a) REPORT 占多少簇？(b) 为什么还可以恢复 NOTES，如何在模型内复原？(c) 怎样的状态才能让 PRIVATE 无法从这个模型恢复？(d) SSD 没有真实柱面和磁头，MBR 仍有起始 CHS 字段，如何解释？
提 第一张表用当前簇号作下标，第二张表只给链的起点。把目录里看不见文件和数据仍能否读到分开判断。
Hint Start at the directory entry and follow next pointers until EOF. Distinguish namespace state, payload state and a legacy compatibility field.
图 REPORT 从 3 到 4 到 5 → FFFF 表示结束 → 共 3 簇
图 NOTES 的目录标记被改 → 6 到 7 的链仍完整 → 已知原名可还原映射
图 现代分区以 LBA 定位 → CHS 为兼容字段 → 无需真实盘面几何
解 **(a)** 从 REPORT 的起点 3 开始。FAT[3]=4、FAT[4]=5、FAT[5]=FFFF。共访问 3、4、5 三个簇，链尾标记本身不占一个簇。
**(b)** 在题给状态中，NOTES 的起点仍是 6，6→7→EOF 完整。若这两簇内容未被覆盖或重新分配，可在目录项中把首字节复原成 N，按原长度取 8108 B。若真实系统已清空链或复用簇，仅靠改名字就无法作出同样保证。
**(c)** PRIVATE 的目录首字节虽已变，链 8→9 仍能指出内容。简化模型要求原数据在这些存储位置也不再存在、没有其余副本才无法恢复。只清目录标记或释放簇仍会留下正文。题目的抽象模型不能用来断言真实 SSD 的物理残留情况。
**(d)** 现代设备用逻辑块地址 LBA 访问，CHS 是旧式分区记录保留的兼容字段。可按约定的逻辑磁头数和每道扇区数把起始 LBA 转成模拟 CHS。超过能表示的范围时可填饱和值，由支持 LBA 的系统使用分区表里的实际起始 LBA。无从该字段反推出闪存的物理结构。
EN (a) 3→4→5→EOF uses three clusters. (b) The 6→7 chain survives. If the data is intact and unallocated elsewhere, restore the known initial N in the directory entry and read the recorded 8,108 bytes. (c) The simplified model requires that the original payload of clusters 8 and 9 and any copies no longer be present. Marking an entry deleted alone does not ensure that.
(d) The starting LBA is authoritative for LBA-aware systems. Legacy CHS can be derived from a conventional logical geometry or saturated for an unrepresentable location. It does not describe physical SSD heads or cylinders.

## F24b-4b | 14 | 同步纠错 | 2 | 5 | 被唤醒的人为什么还要检查队列 | Two consumers after one notification | q14-04 | 9
Two producers and two consumers loop over a shared array of capacity 5. The size_t variable len starts at 0. Each operation holds the same mutex before the lines shown and releases it afterwards. Conditions and mutex are initialized. The program sometimes accesses invalid memory. Identify the lines to correct and explain.
~~~c
// producer
19 if (len == BUF_SIZE) {
20     pthread_cond_wait(&can_produce, &mutex);
21 }
27 buffer[len++] = t;
28 pthread_cond_signal(&can_consume);
// consumer
39 if (len == 0) {
40     pthread_cond_wait(&can_consume, &mutex);
41 }
42 len -= 1;
43 printf("Consumed: %d\n", buffer[len]);
45 pthread_cond_signal(&can_produce);
~~~
中 两个生产者、两个消费者循环访问容量 5 的数组，初始无符号计数 len=0。两方分别在上面对应的片段前拿相同的互斥锁，片段结束时放锁。锁与条件变量均已初始化。定位偶发非法访存的原因，给出应改的行号和代码。
提 让第一个等待者被唤醒后暂时还没拿到锁，第二个消费者先进去。检查被唤醒者从哪一行继续。
Hint Under Mesa semantics a woken waiter competes for the mutex. Insert a different consumer between notification and reacquisition.
图 X 在空队列睡下 → P 放一件并唤醒 X → Y 先拿锁取走 → X 直接减空计数
图 19 和 39 行改成 while → 每次返回都重查条件 → 仍不满足就继续等
解 **错在第 19、39 行。** 条件变量的 signal 让线程有资格继续争锁，并未替它保留空位或数据。X 在第 40 行等，P 放一个后通知，Y 抢在 X 之前取走。X 恢复原先的 wait 后已持锁，但 len 又为 0。若直接到 42，size_t 的 0 减 1 会回绕，下一行的下标无效。
对称地，满队列放出一个空位后，第二位生产者可抢先使用。原等待者若不复查就会写 buffer[5]。保留已有锁和通知方向，只把两个条件改成循环。
~~~c
while (len == BUF_SIZE)
    pthread_cond_wait(&can_produce, &mutex);
while (len == 0)
    pthread_cond_wait(&can_consume, &mutex);
~~~
第一段属于生产者，第二段属于消费者。两者在锁内分别保证写前 $len<5$、读前 $len>0$。
EN Change line 19 to `while (len == BUF_SIZE)` and line 39 to `while (len == 0)`. Keep each corresponding wait inside its loop. A different consumer may take the last item before a signaled consumer reacquires the mutex. Without rechecking, the unsigned count can wrap and produce an invalid index. Likewise another producer may fill the last slot first.

## F25b-2d | 08 | 调度简答 | 1 | 2 | 同样跑四毫秒，虚拟时间为何不同 | The role of virtual runtime in classic CFS | q08-09 | 10
What does vruntime represent in the classical Linux Completely Fair Scheduler? Explain how weight, and hence niceness, affects its rate of increase.
中 在经典 Linux CFS 中，虚拟运行时间 vruntime 用来衡量什么？进程的权重和 nice 值怎样影响它增长的快慢？
提 用两个权重不同的进程各跑同样长的真实时间。谁的虚拟时间增长得慢，谁更快又成为最小者。
Hint Compare equal wall-clock execution intervals for tasks of different weights. Relate the accumulated charge to the next choice.
图 实跑时间相同 → 权重大，记入的虚拟时间少 → 更早再次被选到
解 vruntime 记录经过权重折算的 CPU 使用量。经典 CFS 优先考虑可运行者中 vruntime 较小的任务，让各人的折算进度靠近。
设真实运行时间为 $\Delta t$，任务权重为 $w$，基准权重 $w_0$。记账增量为 $\Delta v=\Delta t\,w_0/w$。权重翻倍，跑同样久只增加一半。比如 $w_0=1024$，都跑 4 ms，权重 512 记 8 ms，权重 1024 记 4 ms，权重 2048 记 2 ms。较低的 nice 值通常对应较高权重，因而累计更慢、长期 CPU 份额更高。
EN Virtual runtime measures CPU service normalized by weight. Classic CFS favors a runnable task with smaller vruntime. The charge is proportional to real execution time divided by weight. A lower nice value normally gives higher weight, slower vruntime growth and a larger long-run share.
