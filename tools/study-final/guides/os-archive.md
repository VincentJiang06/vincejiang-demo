## F21b-1 | 04 | 管道重定向 | 3 | 10 | 五条命令之间的八次复制 | Eight connections for five commands | q04-02 | 6
With descriptors 0, 1 and 2 open, the program creates four pipes, `p1_fd` through `p4_fd`. Each array uses index 0 for reading and 1 for writing. Four nested forks form five processes. Each process closes all eight original pipe descriptors after its numbered sections and then executes its command. Give the close and dup calls for sections 1–8. Assume successful system calls.
~~~sh
ps aux | sort | tail -n 5 | grep termfinal | wc -l
~~~
|Command|Input section|Output section|
|---|---|---|
|ps aux|unchanged|1|
|sort|2|3|
|tail -n 5|4|5|
|grep termfinal|6|7|
|wc -l|8|unchanged|
中 四条管道先建好，所有进程都继承八个管端。按表填写每个进程在关闭所有原始管端、换入命令之前执行的 close 和 dup。保留管道两端命令未指定的标准流。
提 每条管道都涉及相邻两个进程，左边腾出 1，右边腾出 0。先在纸上把这两格连起来，再沿着命令顺序填空。
Hint Follow each pipe from the preceding command’s stdout to the following command’s stdin.
图 1、2 用管道 1 → 3、4 用管道 2 → 5、6 用管道 3 → 7、8 用管道 4
解 **先定哪一边要读。** 左边进程把标准输出接到管道写端，右边进程把标准输入接到同一管道的读端。第一个程序不改输入，最后一个不改输出。中间三个程序各自从上一条读、向下一条写。
~~~c
/* 1 · ps */    close(1); dup(p1_fd[1]);
/* 2 · sort */  close(0); dup(p1_fd[0]);
/* 3 · sort */  close(1); dup(p2_fd[1]);
/* 4 · tail */  close(0); dup(p2_fd[0]);
/* 5 · tail */  close(1); dup(p3_fd[1]);
/* 6 · grep */  close(0); dup(p3_fd[0]);
/* 7 · grep */  close(1); dup(p4_fd[1]);
/* 8 · wc */    close(0); dup(p4_fd[0]);
~~~
**为什么每行都先关再复制？** dup 从最小的空位开始分配。以 tail 为例，先使 0 空出并立刻复制 p2 的读端，接下来释放的 1 就能准确接住 p3 的写端。每次都只腾出一个目标号，前一处接好的输入因此不会被覆盖。
**从结果反查。** 若最后五行中有两行出现 termfinal，wc 应看见两行，输出 2。sort 要等 ps 的输入结束才能输出完整排序，若任何进程还留着第一条管道多余的写端，整条流水线就可能等不到 EOF。先关闭八个原始管端，0 和 1 上的副本仍能工作。
EN In section order, the required calls are
~~~c
close(1); dup(p1_fd[1]);
close(0); dup(p1_fd[0]);
close(1); dup(p2_fd[1]);
close(0); dup(p2_fd[0]);
close(1); dup(p3_fd[1]);
close(0); dup(p3_fd[0]);
close(1); dup(p4_fd[1]);
close(0); dup(p4_fd[0]);
~~~
Each interior stage receives from the previous read end and sends to the next write end. Closing the original ends in every process prevents a stray writer from delaying EOF.

## F22a-6 | 14 | 锁与调度 | 3 | 10 | 比平均值多占了多久 | Accounting for a cooperative lock | q14-02 | 1
Ten equally entitled threads use a scheduler-cooperative lock. Before acquiring the mutex a thread whose cumulative holding time exceeds its equal share of total holding time should sleep for the excess. Fill boxes 1–5. The per-thread arrays start at zero and `get_ticks()` returns time since boot in ticks. Use the exam’s abstract sleep unit.
~~~c
#define NUM_THREADS 10
struct scl {
    int total_lock_hold_time;
    pthread_mutex_t mutex;
};
int lock_hold_time[NUM_THREADS];
int crit_section_begin_time[NUM_THREADS];
void scl_lock(int thread_id, struct scl *lock) {
    int quota = lock->total_lock_hold_time / /* 1 */;
    if (/* 2 */ > quota) {
        int wait_time = /* 3 */ - /* 4 */;
        sleep(wait_time);
    }
    pthread_mutex_lock(&lock->mutex);
    crit_section_begin_time[thread_id] = get_ticks();
}
void scl_unlock(int thread_id, struct scl *lock) {
    pthread_mutex_unlock(&lock->mutex);
    int time_spent_in_critical_section = /* 5 */;
    lock_hold_time[thread_id] += time_spent_in_critical_section;
    lock->total_lock_hold_time += time_spent_in_critical_section;
}
~~~
中 10 个线程平分临界区时间。线程累计持锁时间高于当前平均份额时，要在下次申请前睡满超出量。已给出系统启动以来的时钟计数和每次拿锁的起点，填写 5 个表达式。
提 算份额时看所有人累计用了多久。算本次增量时只用两个时间点，排队时间不能记给持锁者。
Hint The quota uses the aggregate. The current increment is the difference between two timestamps.
图 总计 470 ticks → 平均 47 → 自己已用 69 → 申请前等 22
图 拿锁读数 800 → 释放读数 817 → 个人与总量各加 17
解 **1–4 比较的是同一段历史。** 用 $T$ 表示全部线程累计持锁的 tick 数，$n$ 是有资格分摊的线程数。每人份额 $q=\lfloor T/n\rfloor$，因为代码用整数除法。若本线程已用 $h$，只有 $h>q$ 时才等待 $h-q$。例如 $470/10=47$，已用 69 就等 22，已用 40 则不等。
**5 记的是这一轮。** 拿到互斥锁才记录起点。若起点 800、结束 817，本轮新增 17，同时计入个人和总量，不能把个人历史再加一次。
~~~c
/* 1 */ NUM_THREADS
/* 2 */ lock_hold_time[thread_id]
/* 3 */ lock_hold_time[thread_id]
/* 4 */ quota
/* 5 */ get_ticks() - crit_section_begin_time[thread_id]
~~~
**为什么这只是题设算法？** 在释放互斥锁之后才取时间，线程一旦被抢占，账上会多出不持锁的时间。总量在锁外读改写也会发生数据竞争。实际实现应在释放前取结束时刻，并让总量的每次读和更新都受同一同步机制保护。真实 sleep 用秒，要先把 tick 换成一致的时间单位。这五个空本身无法补齐这些保证。
EN Boxes 1–5 are `NUM_THREADS`, `lock_hold_time[thread_id]`, `lock_hold_time[thread_id]`, `quota`, and `get_ticks() - crit_section_begin_time[thread_id]`. Only excess cumulative time is charged before entry. A real implementation must synchronize accounting, sample the end before unlocking, and convert timer ticks to the sleep API’s units.

## F23a-1 | 04 | 文件描述符 | 2 | 15 | 暂时改写 1 再恢复原输出 | Saving and restoring stdout | q04-02 | 5
Using dup and close, fill both boxes so the first write sends 20 bytes to myfile and the second sends 20 bytes to the original standard output. New variables are allowed. Assume that the standard descriptors were open and that the calls succeed. dup returns the lowest unused descriptor.
~~~c
char buf1[20] = "Go to myfile";
char buf2[20] = "Go to stdout";
int fd = open("myfile", O_CREAT | O_WRONLY | O_TRUNC, 00644);
/* 1 */
close(fd);
write(1, buf1, 20);
/* 2 */
write(1, buf2, 20);
~~~
中 两次写入都固定使用编号 1。第一处将 buf1 的 20 B 写到文件，第二处要让 buf2 的 20 B 回到原标准输出。可声明新变量，利用 dup 复制到编号最小的空槽。
提 执行 close(1) 前，必须另有一个描述符还指向原来的标准输出。这个输出也可能是一条管道。
Hint Preserve a live reference to the original output before closing descriptor 1.
图 1 指向原输出 → saved 也指向原输出 → 1 接 myfile → 1 再接 saved
解 **先保留一条恢复路径。** 假定只有 0、1、2 已占用，open 于是得到 3。执行 dup(1) 得到 4，指向原来那条打开记录。关闭 1 后，dup(fd) 才会把新文件接到 1。题目紧跟着关闭 3，文件仍由 1 引用。
~~~c
/* 1 */
int saved = dup(1);
close(1);
dup(fd);

/* 2 */
close(1);
dup(saved);
close(saved);
~~~
**再把备份接回去。** 第一次 write 完成时，1 仍指向 myfile。释放 1，复制 saved，新副本就回到 1。此时关闭 saved 不影响第二次 write。3、4 只是示例编号，程序要用实际返回值。
**核对写入长度。** 两条字符串各有 12 个可见字符。定长数组其余元素补零，write 按给出的 20 B 发送，也会写出尾部 8 个零字节。输出可见的字符数与文件长度不同。
EN In box 1, save the original destination and install the file. In box 2, install the saved destination again and discard the extra reference.
~~~c
int saved = dup(1);
close(1);
dup(fd);

/* after the first write */
close(1);
dup(saved);
close(saved);
~~~
The first copy survives close(fd). Each successful full write transfers 20 bytes, including the zero padding.

## F23a-8 | 14 | 链表加锁 | 3 | 15 | 删除节点时从前驱交接到后继 | Deletion with hand-over-hand locking | q14-07 | 2
In a singly linked list, the list lock protects the head pointer and a node lock protects each node’s value and next pointer. Insertion initializes the new node, then holds the list lock to link it at the head. All traversals acquire locks from head to tail. Fill each numbered blank with one POSIX mutex lock or unlock call. The printed deletion path assumes a nonempty list. Return 0 on deletion or −1 if absent.
~~~c
int list_delete(list_t *L, int val) {
    pthread_mutex_lock(&L->list_lock);
    node_t *curr = L->head;
    /* 1 */
    if (curr->value == val) {
        L->head = curr->next;
        /* 2 */
        /* 3 */
        free(curr);
        return 0;
    }
    /* 4 */
    if (curr->next != NULL) {
        /* 5 */
    }
    while (curr->next) {
        node_t *tmp = curr->next;
        if (tmp->value == val) {
            curr->next = tmp->next;
            /* 6 */
            /* 7 */
            free(tmp);
            return 0;
        }
        /* 8 */
        curr = tmp;
        if (curr->next != NULL) {
            /* 9 */
        }
    }
    /* 10 */
    return -1;
}
~~~
中 表锁保护头指针，每个节点有 node_lock，插入只会持表锁从表头插入。沿头到尾的方向交接节点锁。上面删除函数的 10 处各填一行 POSIX 互斥锁调用，成功返回 0，未命中返回 −1。
提 改写谁的 next，就必须持有谁的锁。检查每条 return 路径，记录进入时握有哪两把锁、离开前要归还哪些。
Hint Lock the next node before letting go of its predecessor. Account for every return path.
图 表锁和 A 锁 → 释放表锁，拿 B 锁 → 保留 B，交接到 C → 改 B.next 后释放 C、B
解 **把头指针也当成一条待保护的边。** 进入时持表锁，取到 curr 后立即锁住它。若它是目标，就在两把锁的保护下更新头指针，然后依次释放节点锁和表锁。若头不匹配，只能释放表锁，curr 还要保护下一步读取。
~~~c
/*  1 */ pthread_mutex_lock(&curr->node_lock);
/*  2 */ pthread_mutex_unlock(&curr->node_lock);
/*  3 */ pthread_mutex_unlock(&L->list_lock);
/*  4 */ pthread_mutex_unlock(&L->list_lock);
/*  5 */ pthread_mutex_lock(&curr->next->node_lock);
/*  6 */ pthread_mutex_unlock(&tmp->node_lock);
/*  7 */ pthread_mutex_unlock(&curr->node_lock);
/*  8 */ pthread_mutex_unlock(&curr->node_lock);
/*  9 */ pthread_mutex_lock(&curr->next->node_lock);
/* 10 */ pthread_mutex_unlock(&curr->node_lock);
~~~
**循环起点的不变量。** 每次进入 while 主体时，当前节点和它的直接后继都已加锁。若删后继，curr 的锁保护改边，tmp 的锁保护被摘下的节点。摘下以后没人能再沿这条边获得 tmp，先解 tmp，再解 curr。若不命中，在第 8 处放开旧前驱，原来的 tmp 锁一直保留到赋值之后，接下来才拿新的后继锁。
**查漏。** 只含一个不匹配节点时，第 5、9 处都不执行，仍要走第 10 处释放唯一的节点锁。空表则在第 1 处之前就应单独判断 curr 为空，释放表锁并返回 −1。题设的十行没有给这个分支留位置。实际回收还应在确认无线程再引用后销毁已解锁的节点互斥量，再释放存储。
EN The calls in order are
~~~c
pthread_mutex_lock(&curr->node_lock);
pthread_mutex_unlock(&curr->node_lock);
pthread_mutex_unlock(&L->list_lock);
pthread_mutex_unlock(&L->list_lock);
pthread_mutex_lock(&curr->next->node_lock);
pthread_mutex_unlock(&tmp->node_lock);
pthread_mutex_unlock(&curr->node_lock);
pthread_mutex_unlock(&curr->node_lock);
pthread_mutex_lock(&curr->next->node_lock);
pthread_mutex_unlock(&curr->node_lock);
~~~
Each loop iteration starts with both the predecessor and its successor locked. Advancing retains the old successor’s lock. An unsuccessful traversal releases the last lock. An empty list needs a separate early return before box 1, and reclamation needs proper mutex destruction.

## F23b-1 | 02 | 进程树 | 2 | 10 | 四次 fork 为什么只有四个直接孩子 | Four forks and direct descendants | q02-02 | 4
Process A executes four consecutive successful calls to `fork()`. No process exits before completing the remaining statements. (a) Count every process, including A. (b) Draw the family tree with a directed edge for each immediate parent–child relation.
中 A 连续执行四次成功的 fork，每个新进程也执行余下语句。计算含 A 在内的进程总数，并补齐所有直接父子边。
提 同一进程跨轮存活时继续使用原字母。只给新生的子进程起新名字。
Hint Retain the parent’s label as it continues. Only a newborn process needs a new node.
图 1 变 2 → 2 变 4 → 4 变 8 → 8 变 16
解 **(a) 计数。** 每轮开始时已有的每个进程都会生成一个孩子，随后父子各自继续。四轮共 $1+2+4+8=15$ 次新建，加上最初的 A，共 **16 个**。题目包含 A，所以不能只填 15。
**(b) 记边。** 下面每行左侧的字母是父进程。按字母给同轮新生者编号，只为方便绘图，不假设实际运行顺序。
|出生轮|本轮新增的直接父子边|
|---|---|
|1|A→B|
|2|A→C，B→D|
|3|A→E，B→F，C→G，D→H|
|4|A→I，B→J，C→K，D→L，E→M，F→N，G→O，H→P|
A 每轮恰好亲自调用一次，所以直接孩子为 B、C、E、I。树有 16 个节点、15 条边，验证无重复或漏接。[2025T1 Q3](#F25a-3) 同题分值为 6 分。
EN There are 16 processes, including A. The parent to children adjacency lists are A→B,C,E,I, B→D,F,J, C→G,K, D→H,L, E→M, F→N, G→O, H→P. The remaining eight nodes have no children. Each of the 15 calls made across the four rounds creates exactly one edge.

## F23b-7 | 05 | 目录与路径 | 2 | 10 | 分清 dir12 的父目录和文件编号 | Directory blocks and an absolute path | q05-07 | 12
Use the SFS tree below. The root has inode and block 0. Directory dirN has inode N and uses exactly one 4 KiB data block numbered N. Regular files rfile1 through rfile6 have inode numbers 13 through 18 in that order. Each entry contains `char dir[20]` and an integer inode number.
(a) List the name and inode number of every entry in data blocks 4, 5, 6, 10 and 12. Include . and .. for self and parent. The root is its own parent.
(b) Starting at the root, list the inodes and data blocks traversed to find the inode number of `/dir10/dir12/rfile2`.
中 用下图的 SFS 层次。根 inode 和盘块均为 0，dirN 的 inode 和唯一的 4 KiB 目录块均为 N。rfile1 到 rfile6 的 inode 依次为 13 到 18。每条目录项含 20 B 文件名字段和整数编号。写出块 4、5、6、10、12 的全部目录项，含自身和父目录。再从根开始写出查找指定路径的 inode 和目录块顺序。
提 对每个目录只向上看一层填 ..，向下看一层写其余名字。普通文件的编号要另行换算。
Hint Look one edge up for the parent and one edge down for the entries. Regular files use a separate numbering rule.
图 inode 0 → 块 0 查 dir10 → inode 10 → 块 10 查 dir12 → inode 12 → 块 12 查 rfile2 → 编号 14
解 **(a) 先处理目录关系，再处理文件号。** 例如 dir6 在 dir10 下面，所以它所在的块 6 中，自身是 6，父目录是 10。唯一孩子是 rfile5，按 $12+5=17$ 写目标编号。目录块里只写直接孩子，dir12 下面的三个普通文件不属于块 10。
|块|自身、父目录|其余条目，按名字与 inode 号列出|
|---|---|---|
|4|. 4，.. 0|dir2 2|
|5|. 5，.. 0|dir1 1，dir8 8，dir9 9|
|6|. 6，.. 10|rfile5 17|
|10|. 10，.. 0|dir6 6，dir3 3，dir12 12|
|12|. 12，.. 10|rfile2 14，rfile3 15，rfile6 18|
**(b) 每层分两步。** 从 inode 0 找到块 0，在块 0 中取到编号 10。由 inode 10 找到块 10，查到编号 12。由 inode 12 找到块 12，查到编号 14。问的是 rfile2 的编号，到此已齐。若题目进一步要求文件大小或正文位置，才需要再读 inode 14。
EN **(a)** Each row below lists the self and parent entries first.
|Block|Entries|
|---|---|
|4|. 4, .. 0, dir2 2|
|5|. 5, .. 0, dir1 1, dir8 8, dir9 9|
|6|. 6, .. 10, rfile5 17|
|10|. 10, .. 0, dir6 6, dir3 3, dir12 12|
|12|. 12, .. 10, rfile2 14, rfile3 15, rfile6 18|
**(b)** I0 → D0 → I10 → D10 → I12 → D12 → inode number 14. The last directory entry supplies the number without reading the target inode or file contents.

## F23b-8 | 13 | 临界区 | 2 | 6 | 把一万次加锁合并成一次 | One shared update per worker | q13-04 | 9
Two threads run the same worker with `loops = 10000` and a shared `volatile int counter = 0`. The mutex lock is initialized. Main prints the initial value, creates both workers, joins both, and prints the final value. Rewrite the worker to acquire the mutex only once per thread while preserving these observations. One new local variable is allowed.
~~~c
void *worker(void *arg) {
    int i;
    for (i = 0; i < loops; i++) {
        pthread_mutex_lock(&lock);
        counter++;
        pthread_mutex_unlock(&lock);
    }
    return NULL;
}
~~~
中 两个工作线程各循环一万次，对同一个从零开始的 counter 加一。主线程只在创建前和全部 join 后打印。改写 worker，最多新增一个局部变量，让每个线程只申请一次互斥锁，保持输出相同。
提 哪部分只依赖本线程的循环次数？算完这部分以后，再找唯一需要共享写回的位置。
Hint Separate private counting from the one shared read–modify–write operation.
图 T1 私有 10000、T2 私有 10000 → 第一人持锁加到 10000 → 第二人持锁加到 20000
解 **把无共享的工作移到锁外。** 局部变量 local 在两个线程各自的栈上，互不覆盖。真正需要互斥的只有最后一次对 counter 的读、加、写。
~~~c
void *worker(void *arg) {
    int i, local = 0;
    for (i = 0; i < loops; i++)
        ++local;
    pthread_mutex_lock(&lock);
    counter += local;
    pthread_mutex_unlock(&lock);
    return NULL;
}
~~~
**核对观察点。** 每个线程最终贡献 10000。无论谁先进入临界区，两次写回都依次得到 10000、20000。主线程在两次 join 后才读，输出从 0 到 20000 的结果不变。申请锁从每人 10000 次减到 1 次。若还有线程依赖每一步的中间值，这种合并就会改变可观察行为。volatile 本身不能让自增具备原子性。
EN Count privately in a local integer and execute `pthread_mutex_lock(&lock); counter += local; pthread_mutex_unlock(&lock);` once after the loop. Both additions are serialized. Main observes 0 before creation and 20000 after the joins. Intermediate values need not agree with the original worker.

## F22b-1a | 00 | 简答 | 1 | 2 | 程序请求读取后，谁安排设备 | Role of an operating system | q00-01 | 1
Briefly define an operating system and give at least one concrete task it performs.
中 简述操作系统的角色，并举出至少一项具体工作。
提 用一句话交代它位于哪两者之间，再举一个它必须作决定的例子。
Hint Name both sides of the interface and a particular resource-management decision.
图 程序请求 read → 内核检查权限与文件位置 → 驱动发起读取
解 **先交代角色。** 操作系统是管理硬件资源、为应用提供受控服务和抽象的系统软件。程序通过文件、进程、虚拟地址等接口使用机器。
**再给一个可观察的动作。** 两个进程都准备执行，而 CPU 只有一颗核，调度器选择下一段时间交给谁。这个例子同时说明了被管理的资源和具体决策。写文件读取也可以，内核先核对描述符与权限，必要时再安排设备 I/O。
EN An operating system is system software that manages hardware resources and exposes controlled services to applications. For example, the scheduler selects which ready process runs next on a CPU.

## F22b-1b | 02 | 单选 | 1 | 2 | 子进程换入命令后，Shell 还在吗 | Which address space does exec replace? | q02-04 | 6
Choose the incorrect statement about a Unix shell.
- A. A shell gives users a convenient interface to the operating system.
- B. Calling exec in the child replaces the parent’s address space.
- C. After a successful fork the parent receives the child’s PID.
- D. For a pipe carrying data from parent to child, the parent closes its read end and the child closes its write end.
中 选出错误陈述。A 命令解释器方便用户与操作系统交互。B 子进程中的 exec 覆盖父进程地址空间。C fork 成功时父进程得到子进程 PID。D 从父到子的单向管道应由父关读端，子关写端。
提 把 fork 的两个返回值写在两条执行线上，再判断哪一条执行了 exec。
Hint Draw the two returns from fork, then locate the process that calls exec.
图 Shell 进程 40 → fork 得子进程 41 → 41 换入命令，40 仍为 Shell
解 **选 B。** 假设 Shell 的 PID 是 40，执行成功的 fork 后，父亲得到 41，孩子得到 0。孩子调用 exec 后，41 的程序映像变成新命令，PID 仍为 41。父亲的 40 仍可等待命令并继续显示提示符。
A 描述了 Shell 的交互作用，C 正确给出父分支的返回值。D 中父只写、子只读，关的是各自不用的那一端，方向正确。
EN **B.** A successful exec replaces the calling child’s image and preserves its PID. The parent shell survives. The parent sees the child PID on fork, and a one-way pipe requires closing the unused ends as in D.

## F22b-1c | 01 | 简答 | 1 | 2 | 为什么要把执行权限分成两级 | Privileged and unprivileged execution | q01-03 | 5
Why separate kernel mode from user mode? Give at least one example illustrating the purpose.
中 为什么需要用户态和内核态？举一个具体例子说明两者分隔的作用。
提 选一个会影响其他进程的动作，说明普通程序能提出什么请求，哪一步必须交给内核。
Hint Choose an operation that could affect another process and explain how the boundary controls it.
图 用户程序申请新页 → 陷入内核核验 → 内核更新允许的映射 → 回到用户态
解 **分开请求和决定权。** 若任意应用都能改地址翻译配置，就可能把别的进程的物理内存映进自己可读的区域，破坏隔离。硬件将修改相关控制寄存器等操作限制在特权态。
例如申请内存时，用户态程序提出系统调用，内核检查范围与权限、安排映射，再按受控路径返回。应用能拿到所需服务，不能随意决定访问其他进程的内存。
EN The distinction protects the system and other processes by reserving privileged operations for the kernel. For instance, an application requests memory through a system call. The kernel validates the request and controls the mappings.

## F22b-1d | 02 | 进程计数 | 2 | 2 | 哪条分支会执行第三次 fork | Counting after a conditional exec | q02-02 | 4
A shell starts one process running the following code. All calls succeed. The program loaded by exec creates no processes. Count every process created, including the one started by the shell. A number alone is sufficient.
~~~c
fork();
int pid = fork();
if (pid == 0)
    exec("/bin/ls");
else
    fork();
~~~
中 Shell 启动一份程序，所有调用均成功，ls 不创建新进程。问这次执行总共创建了多少进程，需计入 Shell 启动的第一份程序。卷面只要求数字。
提 pid 保存的是第二轮的返回值。给每个执行者标上 0 或正数。
Hint Label the second fork’s return value on each path before counting calls in the else branch.
图 开始 1 → 第一轮 2 → 第二轮 4 → 仅两个父分支再各生一个
解 **答案为 6。** 第一轮 A 创建 B。第二轮 A、B 分别创建 C、D。C、D 的 pid 是 0，各自成功换入 ls，身份仍是原来的 C、D。A、B 收到正数，执行 else，又创建 E、F 两个孩子。
因此总数 $4+2=6$。Shell 本身不算，被它启动的 A 要算。第三句 fork 只由两个执行者到达，所以不能把 4 再翻倍。
EN **6.** Two of the four processes after the second fork execute the final fork. The other two become ls without creating new processes.

## F22b-1e | 13 | 单选 | 1 | 2 | 线程切换时要各存一份的寄存器 | Per-thread state | q13-01 | 2
Which item is private to each thread in a process?
- A. Heap
- B. File descriptor table
- C. Stack pointer
- D. Global variables
中 同一进程中两个线程不共享哪一项？A 堆。B 文件描述符表。C 栈指针。D 全局变量。
提 一条线程被暂停在函数内部，回来后必须从自己的哪一个栈帧继续？
Hint Which saved register tells a resumed thread where its own call frames are?
图 同一地址空间 → T1 保存自己的 SP → T2 保存自己的 SP
解 **选 C。** 每个线程可能停在不同的嵌套调用中。切换时必须保存当前线程的栈指针 SP，恢复时才能接着访问它自己的局部变量和返回地址。两个线程在同一个核上轮流运行，也各有一份应恢复的 SP 值。
A、B、D 通常由同一进程内的 POSIX 线程共同使用。栈指针各自独立，并不意味着只要局部变量放在栈上，其他线程拿到合法指针后就绝对读不到它。
EN **C.** A thread needs its own saved stack pointer to resume its call chain. Heap storage, the file descriptor table and globals are shared process state.

## F22b-1f | 02 | 单选 | 2 | 2 | 僵尸进程还保留哪些身份信息 | Zombie PIDs and thread ownership | q02-03 | 8
Choose the true statement.
- A. Another process can reuse a zombie’s PID before it is reaped.
- B. A process can have several threads, and each thread belongs to one process.
- C. If A uses twice the memory of B, its fork latency is necessarily about twice that of B.
- D. None of the above.
中 选正确项。A 僵尸进程的 PID 在回收前就能重用。B 进程可含多个线程，每个线程隶属一个进程。C 内存用量翻倍，fork 延迟也应近似翻倍。D 都不正确。原卷 C 的第一个调用名印成了数字 1，按后半句的 fork 对比理解。
提 退出、回收是两个时刻。再想一想写时复制会在何时真正复制正文页。
Hint Separate exit from reaping, and consider when a copy-on-write system actually copies a page.
图 运行中的 PID 41 → 退出后保留状态 → 父进程回收 → PID 才可重用
解 **选 B。** 一个进程可以组织多个执行线程。每条线程有自己的执行现场，同时属于一个进程，使用该进程的地址空间。故 D 不成立。
A 混淆了退出和回收。僵尸仍保留 PID 和终止状态，供父进程等待和领取。C 把内存容量当成唯一成本。在采用写时复制时，父子起初可以共享正文页，只在发生写入时分离。fork 本身还受页表布局、映射数量和其他元数据影响，无法单凭两倍用量推出两倍延迟。
EN **B.** A zombie keeps its PID until reaped. A process may own many threads, each belonging to that process. Copy-on-write and mapping costs prevent a fixed two-to-one fork latency rule.

## F22b-1g | 15 | 信号量 | 3 | 8 | 理发师为何不能抱着互斥锁睡 | The sleeping barber and the waiting room | q15-04 | 4
One barber has one service chair and N waiting chairs. The barber sleeps while no customer is present. An arriving customer wakes the barber if necessary, waits if a chair is available, and leaves if the waiting room is full. Fill the four blanks with semaphore wait or signal operations.
~~~c
int waiting = 0, chairs = N;
semaphore customers = 0, barber = 0, mutex = 1;
barber_thread() {
    while (1) {
        /* 1 */
        wait(mutex);
        waiting--;
        /* 2 */
        signal(mutex);
        cut_hair();
    }
}
customer_thread() {
    wait(mutex);
    if (waiting < chairs) {
        waiting++;
        /* 3 */
        signal(mutex);
        /* 4 */
        get_hair_cut();
    } else {
        signal(mutex);
    }
}
~~~
中 一位理发师、一张服务椅、N 张等候椅。无人时理发师睡觉。顾客有位则登记等候，满员就离开。用 wait 或 signal 补齐四处，使理发师和获准顾客彼此配合。
提 两个初值为 0 的信号量传递相反方向的许可。分别找出谁有资格产生许可、谁需要等。
Hint The two zero-initialized semaphores carry notifications in opposite directions. Keep a blocking wait outside the mutex.
图 顾客登记并通知 → 理发师取走一份到达许可 → 让出等候位并通知 → 一位顾客开始服务
解 **先画两条依赖。** 顾客坐下后理发师才可减 waiting，所以顾客增加 customers，理发师在入口等待它。理发师选定下一位后顾客才可坐上服务椅，因此由理发师增加 barber，顾客等待它。
~~~c
/* 1 */ wait(customers);
/* 2 */ signal(barber);
/* 3 */ signal(customers);
/* 4 */ wait(barber);
~~~
**用一张等候椅试跑。** 开始 waiting 为 0，理发师睡在第 1 处。顾客 A 拿到 mutex，把 waiting 加到 1，通知理发师并释放 mutex。理发师随后持锁，把 waiting 减回 0，发出一份服务许可。A 消耗许可后接受服务。此时 B 可以占用等候椅，C 若紧跟着到达就只能离开，不能给 customers 多发通知。
**检查锁的先后。** 若理发师先拿 mutex 再等顾客，首名顾客会卡在登记处。若顾客不先释放 mutex 就等 barber，理发师也无法修改计数。两次可能阻塞的资源等待都必须在互斥区外。共用的 barber 只保证有一位顾客获准，不能保证严格先到先服务。
EN Use `wait(customers)`, `signal(barber)`, `signal(customers)` and `wait(barber)` in order. Each admission supplies one customer token. The barber consumes a token, frees a waiting seat and grants one service token. Neither party blocks on a resource while holding the mutex, and a rejected customer produces no token.

## F22b-1h | 11 | 单选 | 2 | 2 | TLB 与多级页表各自节省什么 | Why use a multilevel page table? | q11-07 | 12
Which statement is false?
- A. Virtual memory can let a program use more memory than the amount of RAM.
- B. A hardware TLB primarily accelerates address translation.
- C. The main purpose of a multilevel page table is to speed up address translation.
- D. An access to a valid nonresident page causes a page fault.
中 选错误项。A 虚拟内存允许程序使用超过物理内存容量的空间。B 硬件 TLB 主要加速翻译。C 多级页表的主要目的是加速翻译。D 访问合法但未驻留的页会缺页。
提 比较一个稀疏地址空间要分配多少页表，再比较 TLB 未命中时每种结构走几次内存。
Hint Compare allocated table space for a sparse process and the number of levels visited on a TLB miss.
图 目录只开两项 → 只分配两张子表 → 少占内存，冷查仍须逐层读
解 **选 C。** 多级页表的主要收益来自不为大段空洞分配子表。例如目录 4 项，每张子表 8 项，只有两个目录项覆盖有效页面，实际只要 $4+2\times8=20$ 项，线性表却要 $4\times8=32$ 项。每项 1 B 时节省 12 B。
若 TLB 未命中，完整查找可能要先读目录再读子表，级数增加反而多访问一次。B 中的 TLB 才直接缓存已查到的翻译。A 可以靠按需装入和后备存储实现，D 是这种机制的典型触发条件。相关计算见[同卷 Q3](#F22b-3)。
EN **C.** A multilevel page table saves storage by omitting unused lower-level tables. A cold walk can require more memory references. The TLB caches translations for speed, and valid nonresident pages trigger faults.

## F22b-1i | 06 | 单选 | 1 | 2 | 从寄存器到机械硬盘 | Access time in the memory hierarchy | q06-01 | 1
Choose the usual order from shortest to longest access time.
- A. Main memory, CPU cache, registers, hard drive
- B. CPU cache, main memory, registers, hard drive
- C. CPU cache, registers, hard drive, main memory
- D. Registers, CPU cache, main memory, hard drive
中 按典型访问延迟从小到大排列寄存器、CPU 缓存、主存和硬盘。四个候选顺序见上。
提 想象一条指令需要的数已经在寄存器中、要读缓存、要等主存、还要去磁盘这四种情况。
Hint Start with the operand the CPU can use directly and end with a mechanical disk access.
图 寄存器 → CPU 缓存 → 主存 → 硬盘
解 **选 D。** 寄存器在处理器执行通路上，存好操作数时可直接使用。取数时若命中 CPU 缓存，无须等主存回应。主存使用电子存储，机械硬盘还可能要等待寻道与旋转，因此典型延迟最大。
这里比较单次命中该层的访问时间。容量从大到小或连续吞吐量是别的指标。A、B 都把寄存器排到了主存后面，C 还把硬盘排在主存前。
EN **D.** Register access is fastest, followed by a CPU cache hit, a main-memory access and a hard-drive access. This ranks typical latency rather than capacity.

## F22b-1j | 05 | 单选 | 2 | 2 | 目录也有 inode 吗 | Inodes, directory entries and file size | q05-01 | 2
Under the course’s indexed Unix file-system model, choose the true statement.
- A. An ordinary file’s inode does not hold its payload.
- B. A directory has no inode.
- C. A Unix file has no size limit if enough storage is available.
- D. None of these statements is true.
中 按课内的索引式 Unix 文件系统模型选正确项。A 普通文件 inode 不放文件正文。B 目录没有 inode。C 只要磁盘有空间，文件就能无限大。D 都不正确。
提 把名字到编号、编号到元数据、指针到正文这三个位置区分开。
Hint Separate the directory’s name mapping, the inode’s metadata and the payload blocks.
图 目录项 log→7 → inode 7 存长度与指针 → 数据块 23 存实际字节
解 **选 A。** 题设模型的 inode 记录长度、权限以及定位数据块的指针，正文存放在相应数据块中。目录也是一种文件，它自己的 inode 指向存放名字与编号对应关系的目录块，所以 B 错。
C 忽略了单文件可寻址的上限。例如只有两个直接指针，每个数据块 4 KiB，即使整盘还有大量空间，这一极简结构也只能表示 $2\times4=8$ KiB 正文。A 在题设模型下成立，D 因而不成立。这个结论不外推到允许内联短数据的其他文件系统。
EN **A** in the stated indexed model. The inode stores metadata and block references. Directories also have inodes, and the addressing structure can limit a file even when free disk space remains.

## F22b-2 | 08 | 调度比较 | 3 | 18 | 排序、换人和实际运行各花多久 | SJF overheads and MLFQ design | q08-03 | 3
Jobs J1, J2 and J3 arrive together at time 0 in that order. Their CPU demands are 30, 20 and 10. Use nonpreemptive SJF. Sorting n jobs costs $10n$ time units. A switch is charged when a new job starts, including the first dispatch. Initially the switch cost is zero.
- (a) [3 marks] How long does computing the schedule take?
- (b) [3 marks] How long does running all jobs take after the schedule has been computed?
- (c) [4 marks] Let each switch cost 10. Include sorting and switching in the average turnaround time.
- (d) [4 marks] In MLFQ, which queues should have longer slices, high or low priority? Explain.
- (e) [4 marks] Why periodically promote all jobs in the lowest queue to the top regardless of their history?
中 三个作业同时到达，顺序 J1、J2、J3，分别需要 30、20、10。非抢占式 SJF 排列 n 个作业花 $10n$，每次切入都计一次切换，包括首次。前两问切换免费，分别算排序时间、排好后运行所需时间。第三问每次切换收费 10，求含所有开销的平均周转。最后解释多级反馈队列的长时间片应放在哪一层，以及周期性提级的理由。
提 只在开始排一次序。画出每次切入与实际执行的相邻区段，记录完成时刻，不要把最后一个作业完成的时间直接拿来平均。
Hint Sort the batch once. Mark each initial or subsequent dispatch before its own CPU burst and read completion times from the right edges.
图 排序 0–30 → 切入 30–40 → J3 到 50 → 切入 50–60 → J2 到 80 → 切入 80–90 → J1 到 120
解 **(a) 队列怎么排。** 同时到达，按 CPU 需求从小到大一次排成 J3、J2、J1。参与排序的作业数 $n=3$，计算次序本身花 $10n=30$ 个单位。无新作业到达，不再重排剩余队列。
**(b) 排好后的运行时间。** 此时切换免费，只求运行三段所需的 $10+20+30=60$。若从到达时刻计到全部完成才是 90。
**(c) 每人各承担多少已经过去的时间。** 全部在时刻 0 到达，所以各自的周转时间等于完成时刻。先排 30，再把每次切换的 10 插在要运行的作业之前。
|作业|切入|执行|完成时刻减到达时刻|
|---|---|---|---|
|J3|30–40|40–50|50|
|J2|50–60|60–80|80|
|J1|80–90|90–120|120|
求平均得到 $(50+80+120)/3=250/3\approx83.33$。若漏掉首次切入，每个人都会早算 10。最后完成时刻 120 可以另用 $30+3\times10+60=120$ 核对。
**(d) 低优先级队列通常配长时间片。** 常驻低层的多是较长的计算型作业。每次切换都要付固定成本，让它们一次连续跑久些，可以摊薄代价。高层用短片，使其他刚到或刚返回的交互作业尽快轮到。
**(e) 把长期排在后面的人带回来。** 若高层一直有新人，低层作业可能长期不能运行。定期提级给它们新的竞争机会。一个原来占满时间片的任务也可能变成频繁等待输入的任务，提级使过去的行为不会永久决定优先级。
EN (a) Sorting takes $3\times10=30$, yielding J3, J2, J1.
(b) CPU execution after sorting takes $10+20+30=60$.
(c) With a switch before each job, completion times are 50, 80 and 120. All arrivals are zero, so mean turnaround is $250/3\approx83.33$.
(d) Use longer slices in the lower queues to amortize switching overhead for CPU-bound jobs. Short top-level slices improve responsiveness.
(e) Boosts give low-priority jobs another opportunity to run, reducing starvation and allowing for changes in workload behavior.

## F22b-3 | 11 | 分段与分页 | 3 | 18 | 同一台八位机器的两种翻译 | Bounds and a sparse two-level page table | q11-08 | 11
Virtual and physical byte addresses are both 8 bits on a machine with 256 B of physical memory.
(a) [5 marks] Under base and bounds, the heap has base 12 and length 18. For offsets 6, 20, 14 and 30, report a segmentation fault or a physical address.
(b) Now use two-level paging. The directory has four slots and each second-level table has eight. Entries below are PFNs in order from slot zero. A dash denotes an empty entry.
|Table|Entries|
|---|---|
|Directory|–, 12, 11, –|
|PT at PFN 12|19, –, 8, 5, –, –, –, 9|
|PT at PFN 11|–, –, 18, –, –, –, 7, 2|
- (i) [3 marks] Find the offset width and page size.
- (ii) [4 marks] Each entry at either level costs one byte. How much space does the displayed structure save compared with a single-level page table using the same page size?
- (iii) [6 marks] Translate addresses 95, 29 and 182, reporting any unmapped address.
中 虚实地址均为 8 位，物理内存 256 B，按字节编址。先按堆基址 12、长度 18 判断偏移 6、20、14、30 是否越界并翻译。再独立使用上方二级页表，目录有 4 槽，每张子表有 8 槽，横杠表示无效。求偏移位宽和页长、每项 1 B 时相对线性表节省多少字节、虚址 95、29、182 各自的翻译。
提 段的长度约束的是偏移。页表要区分能索引多少槽、实际建了几张表，以及查到哪一层才得到正文帧号。
Hint Test the offset against the length. In paging, use the directory PFN to find a table and the leaf PFN to locate the data.
图 95 写成 01｜011｜111 → 目录 1 给表 12 → 表 12 槽 3 给帧 5 → 5 × 8 + 7 = 47
解 **(a) 先检查相对位置。** 长度 18 表示合法偏移从 0 到 17。只有 $0\le d<18$ 时，才把偏移 $d$ 加到物理起点 12。整段占 $[12,30)$。
|偏移|检查|结果|
|---|---|---|
|6|6 小于 18|12 + 6 = 18|
|20|20 已超出|段错误|
|14|14 小于 18|12 + 14 = 26|
|30|30 已超出|段错误|
**(b)(i) 先留出两级索引。** 目录 4 格需要 2 位，子表 8 格需要 3 位。余下 $8-2-3=3$ 位在页内选字节，因此每页 $2^3=8$ B。
**(ii) 比较两种结构的表项数。** 线性表有 $2^{2+3}=32$ 个虚页槽，共 32 B。二级结构只为两个有效目录项建了子表，目录占 4 B，两张子表占 $2\times8=16$ B，合计 20 B，节省 **12 B**。某个叶表槽即使为空，既然整张子表已建好，这个槽仍要占空间。这里按题目指定的每项字节数核算，不额外给目录补齐整页。
**(iii) 从高到低拆成 2、3、3 位。** 低 3 位保留原来的页内位置。最后算物理地址时，用叶表给的帧号乘 8 得到帧首字节，再加偏移。
|虚址|二进制分组|目录、叶表访问|结果|
|---|---|---|---|
|95|01 011 111|目录 1→12，表 12 槽 3→5|5 × 8 + 7 = 47|
|29|00 011 101|目录 0 为空|未映射|
|182|10 110 110|目录 2→11，表 11 槽 6→7|7 × 8 + 6 = 62|
**自查。** 47 除以 8 余 7，62 除以 8 余 6，都与原虚址的低三位一致。若把 12 或 11 当最终帧号，得到的是子表所在的内存。
EN (a) Valid offsets lie in $[0,18)$. The four results in order are 18, fault, 26 and fault.
(b)(i) The split is 2 directory bits, 3 table bits and 3 offset bits, giving 8 B per page.
(ii) The linear table uses 32 B. The directory and two allocated tables use $4+2\times8=20$ B, saving **12 B**.
(iii) Address 95 uses (1,3,7) and frame 5, giving 47. Address 29 has an empty directory slot 0. Address 182 uses (2,6,6) and frame 7, giving 62.

## F22b-4 | 12 | 驻留位与 LRU | 3 | 18 | 页表少一行时，哪些结论还能确定 | Present bits and a three-entry LRU cache | q12-02 | 5
Virtual and physical byte addresses are 16 bits. The page size is 4096 B. Each printed pair below is a decimal (frame field, present bit). A dash denotes an unused range. A numeric field with present 0 represents a page on disk. Replacement is local LRU.
The printed table labels its first row 0 and its last row 15, but contains only 15 data rows. Here are all rows in the printed order, with no invented entry. State your alignment assumption for any ambiguous answer.
|Rows in printed order|Pairs|
|---|---|
|First five|(9,0), (7,0), (13,0), (11,1), (–,0)|
|Middle five|(–,0), (15,1), (8,1), (–,0), (1,1)|
|Last five|(0,0), (3,0), (–,0), (4,1), (2,1)|
- (a) [4 marks] Translate 0xE560 into hexadecimal.
- (b) [6 marks] Which virtual-address ranges cause demand page faults? Which resident frames are replacement candidates?
- (c) [8 marks] Independently start an empty three-entry LRU cache. For references 9, 11, 13, 11, 13, 1, 9, 4, 2, 9, 10, show its state after each access and count the misses.
中 虚实地址 16 位，每页 4096 B。页表各对依次是十进制帧字段和驻留位。横杠表示地址未使用，数值配 0 表示页面在磁盘。原表首行标 0，末行标 15，实际只印 15 行，以上保留全部可见数据。先说明对齐假设，再给 0xE560 的物理地址、需调页的虚址范围和可能换出的驻留帧。最后独立模拟容量 3、初始为空的 LRU，按给定顺序列每一步和总未命中数。
提 最高一位十六进制数给页号，后三位是偏移。先核对行数，再区分“没有这个映射”和“有映射但在盘上”。最后一问从空缓存另起。
Hint A hex digit selects the page and three digits preserve the offset. Count visible entries before assigning indices. Begin part (c) from an empty cache.
图 末行按 F 对齐 → 倒数第二行按 E 对齐 → 帧 4，偏移 560 → 0x4560
图 LRU 命中移到队尾 → 满且未命中才删队首 → 后续访问按新顺序继续
解 **先交代缺行。** 页长 $4096=2^{12}$ B，地址最高 $16-12=4$ 位选页，页号应为 0 到 F 共 16 个。印出的 15 行不够唯一恢复所有页号。为同时保留首尾标注，下面先将前 13 行顺排为 0 到 C，最后两行按 E、F 对齐，暂把缺失的 D 当未使用。这是明确写出的假设。
**(a) 翻译。** 把地址拆成 E 和 560。按上述对齐，E 的驻留位为 1，帧为 4。替换高位后得到 **0x4560**。若忽略末行的 15 标注而从头连续编号到 E，E 对应帧 2，结果则为 **0x2560**。原表无法同时满足这两种编号。
**(b) 只在有效映射中看驻留位。** 按第一种对齐，数字字段配 0 的页是 0、1、2、A、B。每一页覆盖从十六进制页号后接 000 到接 FFF，因此合并成 **0x0000–0x2FFF** 和 **0xA000–0xBFFF**，两端都包含。横杠对应未使用地址，不计入从盘调回有效页的集合。如果缺行实际位于 A 之前，后面的页号会移动，不能把这组范围当作唯一复原。
可见表中 present 为 1 的帧按出现顺序为 11、15、8、1、4、2，候选集合为 **{1, 2, 4, 8, 11, 15}**。还没有给它们各自的最近访问时间，因此不能确定唯一受害帧。若缺失行另有驻留映射，还要把它的帧加入候选。
**(c) 这部分不受缺行影响。** 每行从左到右写最久未用到最近使用。命中也要移到最右端。第 4 步访问 11，先把它从中间抽出再放到末尾。第 6 步访问 1 时，最左边的 9 才是应该被换掉的页。
|步|页|动作|缓存，旧到新|累计未命中|
|---|---|---|---|---|
|1|9|装入|9|1|
|2|11|装入|9, 11|2|
|3|13|装入|9, 11, 13|3|
|4|11|命中|9, 13, 11|3|
|5|13|命中|9, 11, 13|3|
|6|1|换出 9|11, 13, 1|4|
|7|9|换出 11|13, 1, 9|5|
|8|4|换出 13|1, 9, 4|6|
|9|2|换出 1|9, 4, 2|7|
|10|9|命中|4, 2, 9|7|
|11|10|换出 4|2, 9, 10|8|
命中发生在第 4、5、10 步，所以 $11-3=8$ 次未命中。其中前 3 次填空位，其余 5 次才发生换出。
EN The printed table has 15 entries for 16 possible pages. Assume rows 0 through C occupy the first 13 positions, D is absent and unused, and the last two rows are E and F.
(a) The 12-bit offset is 0x560. Frame 4 gives **0x4560** under this assumption. Counting unbroken rows from 0 while disregarding the last printed label would give **0x2560** instead.
(b) Under the stated alignment the valid nonresident pages are 0, 1, 2, A, B. Their inclusive ranges are 0x0000–0x2FFF and 0xA000–0xBFFF. The displayed resident candidates are {1, 2, 4, 8, 11, 15}. No timestamps identify a unique LRU victim. A different missing row could change the assigned VPNs.
(c) From least to most recently used, the states are
~~~text
 1   9          miss
 2   9 11       miss
 3   9 11 13    miss
 4   9 13 11    hit
 5   9 11 13    hit
 6  11 13  1    miss
 7  13  1  9    miss
 8   1  9  4    miss
 9   9  4  2    miss
10   4  2  9    hit
11   2  9 10    miss
~~~
There are 8 misses, including 3 initial fills and 5 replacements.
