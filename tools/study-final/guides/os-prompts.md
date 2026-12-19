## f00-01 | F24a | 1(a) | 2 | 1 | 1 | 概念简答 | What does an operating system do?
提 选一件两个人都想用的设备，写出系统怎样分配它，定义就有了具体的落点。
Hint Pick one shared device and describe a decision the OS makes when applications compete for it.

## f01-01 | F24a | 1(b) | 2 | 5 | 1 | 单选辨析 | Instructions available in user mode
提 题中问哪项不属于特权操作。普通内存访问仍可能因地址非法触发异常，把这两种限制分开。
Hint The question asks for the unprivileged instruction. Address permissions and instruction privilege are distinct checks.

## f04-02 | F24a | 1(e) | 2 | 2 | 1 | 单选辨析 | Unix descriptors and inode contents
提 从描述符表沿引用追到打开记录，再追到 inode。遇到大文件，问 inode 里是否真的直接写出了每个数据块号。
Hint Trace descriptors through open file descriptions to the inode. Test words such as “all” against a file requiring an indirect block.

## f05-01 | F24a | 5(a–d) | 8 | 6 | 2 | 文件系统 | File length versus allocated space
提 对照图先数两张表是并列还是串联。一个指针指向索引表时，表自己占盘，但其中没有用户正文。
Hint Determine whether the two indirect roots are parallel. Count data capacity separately from space storing pointers.

## f06-02 | F24a | 5(e) | 12 | 7 | 2 | 跨块读取 | Translating reads into disk block lists
提 用首字节和最后一个被读取的字节定位块区间，最后才换成离散的盘块号。不要列出查表经过的索引块。
Hint Find the last byte actually read before rounding down. Translate each logical block and omit blocks that hold only pointers.

## f09-01 | F24a | 1(d) | 2 | 2 | 1 | 概念简答 | Benefits of virtual memory
提 想象两个程序都想从同一地址装入。分别讨论一个程序能否碰到另一个，以及移动程序时谁需要修改地址。
Hint Consider two programs using identical virtual addresses. Separate access protection from flexibility in placement.

## f03-01 | F24b | 4(a) | 5 | 5 | 2 | 同步纠错 | Resource ownership after an allocation failure
提 从取锁那行出发，分别走一遍成功和申请失败的 return。每条路径把手上还持有的资源写在旁边。
Hint Follow each return path independently. What is still held after a failed allocation?

## f11-02 | F24b | 5(b) | 6 | 13 | 3 | 多级页表 | Building a hierarchy for a large virtual address space
提 页长决定偏移，每页能装几个表项决定每层能消化几位。计算控制位时先查清物理地址宽度是否给出。
Hint Compute entries per page and index bits per level. Check which address width is actually known before deriving control bits.

## f12-02 | F24b | 5(a) | 9 | 5 | 3 | 页面置换 | Comparing CLOCK and LRU column by column
提 命中也会刷新最近使用记录。CLOCK 另留一行记引用位和手位，再比较第 5 次访问两种算法选择了谁。
Hint Record CLOCK's reference bits and next hand separately. A hit changes recency even when the frame contents do not change.

## f07-01 | F25a | 1 | 5 | 3 | 1 | 代码推演 | Parent lifetime and child status
提 画父子各自的时间线，在 getppid 被调用时检查原父进程是否还活着。另查谁先退出及是否被 wait 回收。
Hint Inspect the parent when getppid actually runs. Separately track exit order and whether the exited child has been reaped.

## f04-01 | F25a | 2 | 4 | 6 | 2 | 程序填空 | Redirecting both ends of a shell pipeline
提 把每个程序的 0 号和 1 号描述符写成两行。dup 总返回当前最小的空闲描述符，关闭和复制的顺序会决定结果。
Hint Draw descriptors 0 and 1 for each process. Use the lowest-available-descriptor rule for dup and track leftover pipe writers.

## f05-02 | F25a | 7 | 10 | 12 | 2 | 目录查询 | Directory entries and a pathname walk
提 先处理每个目录的自己与父目录。沿路径查名字时，当前目录的内容会给出下一个 inode 号。看清题目要求停在哪一步。
Hint Account for self and parent in each directory. A directory lookup yields the next inode number. Check whether you need to read that final inode.

## f14-01 | F25a | 9 | 5 | 3 | 2 | 同步纠错 | What value does TestAndSet return?
提 两人连续尝试，中间不解锁。每次分开写出旧值、新值和 while 的真假，并检查释放是否真的还原了空闲状态。
Hint Trace two consecutive attempts without a release. Separate the returned old value from the stored new value and check the unlock state.

## f14-02 | F25a | 10 | 5 | 9 | 2 | 同步纠错 | Predicates and notifications in a bounded buffer
提 一次通知后，等待者可能最后才拿到锁。再问取走一件物品使哪一方的条件变成了真。
Hint A signaled waiter must reacquire the mutex. Check which predicate must hold then and whose predicate becomes true after a removal.

## f03-02 | F25a | 11 | 20 | 7 | 3 | 同步设计 | Locking a concurrent map at two granularities
提 给每个空旁边写上当时在读链、改链还是改共享总数。检查查无此键和重复插入时的提前返回。
Hint Mark each operation as a list read, a list update or a count change. Trace duplicate, miss and success exits independently.

## f08-01 | F25b | 2(a,b) | 10 | 2 | 2 | 调度推演 | Charging for selection and context switching
提 首次派发也要付费。到达时刻 30，先减掉已经真正运行的时间，再处理两份剩余时间相同的作业。
Hint Include the initial dispatch. At time 30 subtract only CPU service already received, then use the stated arrival-time tie-breaker.

## f08-02 | F25b | 2(c) | 8 | 9 | 2 | 调度推演 | Selecting among three pass values
提 先用常数除票数得到每人一步的大小。表里先抄运行前的一整行，再改赢家的一列。
Hint Convert each ticket count to a stride. Copy the full pass vector before incrementing the selected process.

## f10-02 | F25b | 3(a)(i) | 2 | 6 | 1 | 地址计算 | Sizing a linear page table
提 先从虚址位数求总字节，再除页长。每个虚页都需要一项，最后把项数换成字节数。
Hint Divide virtual bytes by page size. Multiply the resulting page count by the bytes needed per entry.

## f10-01 | F25b | 3(a)(ii) | 6 | 1 | 1 | 地址计算 | Converting between heap offsets and physical addresses
提 bound 给出的是长度。正向先验偏移，反向则先减基址，再用同一范围核对。
Hint The bound is a length. Test an offset before adding the base. For the reverse direction subtract first and check the same interval.

## f11-01 | F25b | 3(b) | 12 | 11 | 2 | 多级页表 | Empty directory entries and mapped pages
提 目录长度和每张子表的长度决定前两个字段。只有非空目录项需要跟进去，表项指向的下一层和最终数据帧要区分。
Hint Use the fan-out of each level to assign index bits. Only allocated child tables cost space. Stop at the first missing entry.

## f09-02 | F25b | 4(a) | 6 | 9 | 1 | 地址计算 | Splitting a hexadecimal logical address
提 用整页字节数作除数，商和余数的单位各是什么？代回地址检查偏移有没有超过一页。
Hint Divide the byte address by the page size. Recombine quotient and remainder to check the original address.

## f12-01 | F25b | 4(b,c) | 14 | 6 | 2 | 页面置换 | Victim frames and the next clock hand
提 两问都从原表开始。FIFO 看进入时间，CLOCK 沿题设的帧号环走。把牺牲页、所在帧和下次指针分三栏。
Hint Restart from the original state for each policy. Follow frame order for CLOCK and distinguish the displaced page, victim frame and next hand.
