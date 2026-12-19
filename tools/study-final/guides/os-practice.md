## q00-01 | Recording, saving and replaying audio | 1
On a single-core laptop an audio recorder captures samples and draws a waveform while a second instance plays yesterday's recording. Only the kernel can control devices directly.
(a) Explain the OS mechanisms behind four observations. Both instances make progress. Both can use virtual address 0x6100. Recording and drawing may conflict on a shared buffer. Yesterday's recording survives a reboot.
(b) Define an OS in one sentence. Draw the request path from pressing Save to the storage device. Who chooses the disk location?
(c) Which design goal motivates letting applications drive the disk directly? Discuss three other goals affected and one additional trade-off on battery power.
提 先问每个现象涉及的是 CPU 时间、地址映射、共享数据还是持久存储。把“谁提供内容”和“谁分配存放位置”分开。
Hint Classify each observation by resource. Trace who supplies bytes, who chooses their location and who issues device commands.

## q01-01 | Tracing a conditional jump | 2
A byte-addressed machine stores instructions and data in the same memory. The columns give address, length and operation. Initially PC = 200 and M[600] = 9. SUB updates zero flag Z in the PSR. A branch preserves Z. Assume HALT is permitted.
(a) For the first instruction explain fetch, decode and execute in terms of PC, IR, control unit, bus and registers.
(b) Trace the executed PCs and give the final R, Z and M[600]. Diagnose the claim that setting R to zero also clears memory.
(c) Change the SUB operand to 8. Does instruction 209 execute? Stop just after it and give the new PC and M[600].
提 取指先按指令字节数计算顺序后继，跳转成立才覆盖它。找出唯一能改内存的指令。
Hint Compute fall-through addresses from instruction sizes, then apply the branch. Identify which instruction actually writes memory.

## q01-02 | Two increments in two address spaces | 2
Two instances of one executable run as P and Q in separate address spaces. Each initializes n to 12. Two threads within P each execute `n += 3` once, while Q does not change n. Model each update as read, add, write.
(a) Select the only possible pair and justify every option. A. P=15, Q=15. B. P=15, Q=12. C. P=21, Q=12. D. P=12, Q=18.
(b) If both threads finish, what other result can P obtain? Why does sharing an executable on disk not affect your reasoning?
(c) P saves the result to a newly allocated file block. Power fails after the directory and inode point at the new block while its contents are still in volatile cache. What can go wrong? Compare recoverable updates using journaling and copy-on-write.
提 画两列线程的寄存器读数和一列 P 的共享变量。断电时再分别追踪持久位置、数据和元数据。
Hint Separate process-private memory from shared thread state. Compare two reads before either write with a fully serialized order. Track durable data and metadata separately.

## q01-03 | Privilege, traps and interrupts | 2
An audio editor runs in user mode. Only the kernel may access device ports, change the mode bit or execute HALT. Integer division by zero triggers a synchronous exception. Consider independent events.
(a) Which operation needs neither privilege nor kernel entry? Explain each option.
A. Read a mapped, readable sample with a translation hit. B. Write a protected sound-card port. C. Directly set the mode bit to kernel mode. D. Execute HALT after finishing the edit.
(b) Correct three errors in this explanation. “A user process divides by zero while averaging. The OS detects the division first. The division must have run in kernel mode. The CPU then decides on its own to terminate the program.”
(c) Classify a deliberate file-save request, integer division by zero and completion of a transfer on another device. Which need not be caused by the current instruction?
提 分清发起操作的是程序、当前指令触发的硬件检查，还是独立设备。硬件发现异常和内核制定处理策略也有先后。
Hint Identify the initiator and timing of each event. Separate hardware detection from the kernel's choice of response.

## q02-01 | Two terminals, one executable | 1
One user starts grade from two terminals. The first two rows of the combined process listing are the launched instances. The third is created by one fork. No user ID changes or parent exits occur.
(a) Select the correct statement and explain all choices. A. Each row represents a different executable on disk. B. Process 319 can reap 351 by wait. C. In 351, getpid returns 351. D. Equal UIDs imply shared private variables.
(b) Can a program create a process by directly editing the kernel's process table? Before the fork, x is 4. The parent multiplies x by 3 and the child adds 7. Give both fork returns and both x values. What does getuid return in 351? What changes if creation fails?
提 从 PPID 反查直接父亲。给每个分支画自己的 x，失败时先问是否真的出现了子分支。
Hint Follow PPID to identify the parent. Give each successful branch its own x, then consider how many branches exist after failure.

## q02-02 | Counting markers across fork and exec | 2
One process starts the following code. All calls succeed. The program stamp writes one S and exits immediately. Each write emits one character immediately.
(a) Draw the process tree just after all executions of `p = fork()`. How many direct children does the initial process have at that point?
(b) How many processes have existed in total, including the original? Count K, M, S and T. Must the first T occur after the last M?
提 对每次 fork 标记到达这条语句的进程。成功 exec 以后，旧代码里剩下的打印语句不再属于该分支。
Hint Count callers at each fork. A successful exec replaces a branch's remaining code. Look for an actual ordering constraint between different branches.

## q02-03 | Changing the loop's break condition | 2
Call the original process P and name children A, B, C in creation order. Each print writes an entire line atomically. Process creation succeeds, signals do not interfere, and wait reaps exited children normally.
(a) Draw the parent-child relation and list the two fields on every output line in order. How can a successful wait recover exit code 6?
(b) Replace `> 0` by `== 0`. Which processes continue the loop? At least how many children have printed before P prints? How can P reap C first, then the other two?
提 逐轮标出谁拿到零、谁拿到正值。wait 约束的是直接孩子，返回值与退出码要分两处读。
Hint Mark the branch that breaks in each iteration. Distinguish the PID returned by wait from the encoded status, and distinguish one wait from waiting for every child.

## q02-04 | Starting a command without returning to the shell code | 2
A shell must find summarize via PATH and pass two separate arguments, `-q` and `week 3`, inheriting the environment. Exit handlers are registered. A failed launch must terminate the child with status 127 without repeating library cleanup.
(a) Fill all blanks. Which variant takes a list of individual arguments? For an absolute path and an explicit environment, give both list and vector variants. Which variants inherit the environment with an absolute path?
(b) For a background job ending in &, when may the parent read another command? With normal job control does Ctrl+C go to that job? Compare default Ctrl+C termination of a foreground job with returning from main, calling exit and calling abort in terms of cleanup.
提 路径搜索、参数形式和是否自带环境是三个独立选择。失败路径还要考虑 fork 一并复制了什么库状态。
Hint Match the exec suffix to path search, argument shape and environment. Remember the inherited cleanup state on launch failure and the terminal's foreground process group.

## q03-01 | Array size, pointer size and allocation overflow | 2
A short occupies 2 bytes, a pointer 8 bytes, and unsigned size_t 8 bytes. These are local declarations. Both allocations succeed.
(a) Find sizeof a, sizeof b, sizeof *c and the total heap bytes requested. Which sample collection is guaranteed to be all zero?
(b) Replace 37 by runtime input n. For $n=2^{63}+2$, how many bytes does `malloc(n * sizeof *b)` actually receive? Write a pre-multiplication check.
(c) Do the two allocations necessarily imply two system calls? Contrast brk, sbrk and mmap as sources of memory.
提 先看 sizeof 操作的类型，再看乘法在哪个无符号宽度下完成。申请内存时先检查乘法再检查分配结果。
Hint Distinguish an array, a pointer and a pointed-to element. Evaluate the size product in the specified unsigned width, and consider an allocator with an existing free list.

## q03-02 | Returning a string with a suffix | 2
Input s is a nonempty seven-character C string. The function below should return an independent copy with the suffix ".log". The caller frees a successful result.
(a) Why is the first copy invalid? Could the function return a local automatic array? Why is allocating strlen(s) bytes still insufficient? How many bytes does the final string need?
(b) Keep two allocation stages. Give corrected code that handles both failures and explain the risk of overwriting p directly. If q previously held p + 2, how should it refer to the same position after successful growth?
提 分别画出原字符、后缀和最后的零字节。扩容失败和成功时，旧指针的可用性不同。
Hint Reserve the terminator in both stages. Retain the old allocation on failure and reconstruct interior references from a saved offset after success.

## q03-03 | Removing a completed job from a list | 2
A list initially contains A, B, C and then NULL. Each node has its own malloc allocation. The caller retains only the head. The function should remove B and leave A and C.
(a) Pause immediately after the first free. Draw all dangling references, identify the errors in the next two statements, and say whether a crash is guaranteed at a particular line.
(b) Give a correct three-statement deletion. If the function merely sets `a->next = NULL` and returns, which nodes leak?
提 先保存后继，再断开链，最后释放。区分“内存已释放但指针仍在”和“内存没有释放却再也找不到”。
Hint Locate every alias before deallocation. Distinguish a dangling reference from a live but unreachable allocation.

## q04-01 | Three descriptors for a 29-byte file | 2
A regular file log has length 29 bytes. The parent initially has only descriptors 0, 1, 2 open. It executes the calls below. Reads return as many bytes as possible, buffers are large enough and the file is unchanged.
(a) Find a, b, c. Draw the descriptor tables, system open-file entries and inode. After one further fork, how many descriptors and open-file entries refer to log across both processes?
(b) Execute the following actions in the stated order. Give each return value and both open-file offsets after every action. Buffer arguments to the three reads are omitted.
提 每次独立 open 创建一份打开记录。把 dup 和 fork 的箭头接到已有记录上。读取上限是从该记录当前偏移到文件尾的字节数。
Hint Treat offsets as fields of open-file descriptions. Map each descriptor to its description, then bound each read by the distance to EOF.

## q04-02 | Sending diagnostics through a pipe | 3
Send standard error from probe into standard input of count while keeping normal output on the terminal. Only 0, 1, 2 are initially open. pipe creates read end 3 and write end 4, followed by one fork. No descriptor is close-on-exec.
(a) Using only close and dup for X and Y, complete the program assuming success. The parent does Y and its two closes before the child does X and its two closes. Count write-end references after fork, after the parent's dup, after the parent closes and after the child closes.
(b) probe writes 3 bytes, then 5, and exits. Suppose count forgets to close 4. What happens on a one-byte read after draining the pipe? Must two writes map to two reads? Identify producer and consumer. What happens to a blocking one-byte write when the pipe is full with a reader, or if every reader closes first?
(c) To redirect probe's standard output to a file already open at fd 5 as well, give the three extra parent actions before exec.
提 dup 选最低空闲编号。逐进程数所有写端别名，读到空管道时还要看写端是否全关。
Hint Track the lowest free descriptor and all aliases of the write end. Distinguish an empty pipe with a writer from one with no writers.

## q04-03 | Reusing a pathname after unlink | 2
Initially map is the only name for a 19-byte regular file with inode 73. A process keeps a read-only descriptor fd to it through the final step. The operations below succeed in one directory.
(a) Give inode 73's link count after steps 1–5. After steps 3 and 4 what does stat on current do? What object and size does lstat report? Could an ordinary user make either kind of link to a directory?
(b) After step 5 what inode number, length and link count does fstat(fd) return? When can the original file be reclaimed? Which kind of link can have its new name on another file system?
提 硬链接把名字连到 inode，符号链接保存路径文本，文件描述符则保留已打开的对象。分别沿这三种引用追踪。
Hint Keep separate the directory link count, the path text inside a symlink and the open reference held by fd.

## q04-04 | Reading a directory and a capacity report | 1
The current directory is /lab/run. After a successful mkdir("raw",0700), regular file s1 is created inside raw. In the report below Blocks uses 512-byte units.
(a) Give a relative and an absolute path to s1. Which directory API calls and fields enumerate names and inode numbers? Can raw be removed directly with rmdir?
(b) Give the permission string, logical length, allocated bytes and their difference. Which of atime, mtime and ctime reflects a permissions-only change?
提 权限按三个八进制数字逐位展开。占用量用 Blocks 的报告单位，另一个 I/O 块长有别的用途。
Hint Decode each octal digit separately. Use the unit specified for Blocks, and distinguish data changes from metadata changes.

## q04-05 | Publishing a configuration without a partial version | 3
Readers repeatedly open prefs by name. The sole writer publishes a 1,370-byte version using a private temporary file stage in the same directory and file system. stage may be absent or a leftover 2,000-byte file. Directory synchronization is supported.
(a) Give the open flags and creation mode for owner-only read/write with umask zero. The first write returns 900. Where should the next write begin and how many bytes remain? Without truncation how much old data remains after the overwrite?
(b) Order these operations. Sync the parent directory, write the complete contents, close stage, rename it over prefs, sync stage. What should happen if syncing stage fails? Which version is read by a process already holding prefs open and one opening it after rename?
提 先保证新文件内容完整且可持久化，再改变名字。原子替换目录项和断电后名字仍存在是两项不同保证。
Hint Handle a short write by advancing only by its actual count. Separate durability of file contents from durability of the directory entry.


## q05-01 | Locating inode 77 on a small volume | 2
A volume contains 96 blocks of 2 KiB, each made of 512-byte sectors. Numbering starts at zero. Block 0 is the superblock, blocks 1 and 2 are inode and data bitmaps, blocks 3–10 contain consecutive 128-byte inodes starting at number 0. The rest is the data region.
(a) What should be read at mount time to determine the layout? Find total capacity, inode slots and data-region capacity. Where do directory contents and indirect blocks reside?
(b) Find the absolute byte address, block, within-block offset and sector of inode 77. To fetch its whole block, where should a sector request start and how many sectors should it read?
提 先把 inode 表起点换成绝对字节数。找记录所在扇区和读整个块的起始扇区是两次不同的对齐。
Hint Add the inode-table base before converting to sectors. Distinguish the sector containing the record from the first sector of its whole block.

## q05-02 | Growing a bitmap | 2
There are 1,800 inode records and a 192-byte inode bitmap. The data region will grow to 35,010 blocks of 2 KiB each. Each resource has one bitmap bit and zero denotes free.
(a) Ignoring reserved numbers and other constraints, how many inodes can be allocated simultaneously now? How many more bitmap bytes are required to use the full table?
(b) Find the minimum data-bitmap byte length after expansion, the number of whole dedicated blocks and the unused bits in the last meaningful byte.
(c) For blocks 50–61 the bitmap is 100100001010 from left to right. Within this range choose the lowest possible run of three free blocks, update the bitmap and give one benefit and cost of preallocation.
提 每字节能标八项，容量向上取整。位图末字节的空位不能和整块分配后的填充空间混算。
Hint Apply a ceiling first to bytes and then to blocks. Inspect the final partial byte separately from padding in the last bitmap block.

## q05-03 | Indexing small logs and large video files | 3
Each inode has five direct pointers and one each for single, double and triple indirection. A block is 512 bytes and a pointer is 4 bytes. Slots start at zero. Only block numbers occupy index blocks. Disk and length limits do not bind. There are 960 logs of 1 KiB and four videos of 5 MiB.
(a) Which file type dominates count and which dominates content bytes? Explain the need for both direct and indirect pointers.
(b) Compute the data blocks covered at each level and the maximum file length. In a separate EXT2 layout with 60 pointer bytes, four bytes per pointer and three indirect roots, how many direct pointers fit?
(c) For a dense 20 MiB file using the original layout, trace logical block 33,553 from its inode. With only the inode cached, how many disk reads fetch the data?
提 先扣掉所有低层入口能覆盖的块数，再把局部编号按每表项数展开。索引路径上的块和最终正文块都要读。
Hint Subtract capacities of the preceding levels, then express the local block number in the fan-out base. Count the final data access too.

## q05-04 | Crossing a double-indirect boundary | 3
Blocks are 1 KiB and pointers eight bytes. An inode has six direct entries, one single-indirect entry and one double-indirect entry. A dense sequential file has exactly 268,289 bytes, with no preallocation. Blocks and slots are zero-based.
(a) Find the data-block count, valid bytes in the final block and its logical block number.
(b) Count index blocks used in the single and double regions and the total allocated KiB including indexes but excluding the inode.
(c) Trace the slots for the last byte and count block reads if only the inode is cached. Why need a read not visit all allocated indexes?
提 末字节偏移要先减一。二级区除了根还要按已使用的分支数分配叶表。一次访问只沿其中一条分支。
Hint Use length minus one for the last byte. Separate allocated leaf tables from the one leaf traversed for a particular byte.

## q05-05 | Two independent single-indirect roots | 3
Blocks contain 128 bytes and block numbers occupy eight. Each inode has five direct and two independent single-indirect pointers. A new volume has a 64-byte data bitmap with all bits usable. The data region is initially empty and supplies both payload and indexes. Directory space is separate and inodes are abundant. Files grow densely in logical order without preallocation.
(a) Give the maximum payload length and total data-region bytes for one full file. If only the second indirect pointer becomes double-indirect, what is the new pointer-based maximum length?
(b) Under the original two single-indirect roots, what is the minimum file count to consume the entire region? Show that the final file can use the exact remainder.
提 每张表能指向的正文数只算一次。求最少文件数，先用满文件给下界，再检查剩下的块是否能合法分给正文和索引。
Hint Count the two sibling tables independently. After using the maximum per file to bound the answer, construct a last file that can actually occupy the leftover blocks.

## q05-06 | From a physical block back to a file offset | 3
A 561-byte file uses 32-byte blocks and four-byte addresses. The first three direct blocks are 71,16,52, followed by independent single-indirect blocks 88 and 24. In each row slots run from 0 to 7. A dash is empty.
(a) Where does physical block 90 begin in file offsets? Which offset is byte 7 in it? Use zero-based numbering.
(b) Read 116 bytes from offset 314. List the physical data blocks and byte counts in order. If only the inode was cached and fetched blocks can be reused within this call, which index blocks must also be read?
(c) For another request of 90 bytes at offset 533, give the maximum return count and the physical data blocks.
提 从物理号倒查时数前面覆盖的逻辑块。读区间先用 EOF 截断，再把首块和末块两头的字节分别算清。
Hint Locate the pointer slot before computing the logical number. Intersect the request with the file extent and split the resulting interval at block boundaries.

## q05-07 | Following a directory entry to its inode | 2
The root inode is 2. Its directory block 6 maps lab to 12. Block 19 of lab maps jobs to 35. The table is the only directory block of jobs, block 72. File raw starts at data block 91. Directory records start at byte zero and reclen is the entire record length.
(a) Fill both blanks and compute the start of the raw record and the combined length of all four entries. Can the next entry be found from just the filename length?
(b) Trace opening /lab/jobs/raw. Count cumulative block reads until finding raw's inode number, loading its inode and reading the first payload block. Each directory uses one block and every inode occupies a distinct block. Start cold, retain fetched blocks and ignore writes.
提 当前目录与父目录的名字有固定含义。区分“目录中读出编号”和“去 inode 表取该记录”这两个时刻。
Hint Resolve the special directory names first. Sum full record lengths. Finding an inode number is distinct from loading its inode or payload.

## q05-08 | Auditing two file-system I/O traces | 3
Count block I/O with no cache. Each directory has one data block and the parent has a free entry. Each operation independently accesses its blocks. Reading data also loads the inode and writes its access time. A new inode shares a block with records that must be preserved. Each data write covers a full direct block, avoiding an old-payload read but still reading and writing the file inode. The experiments are independent.
(a) Open an existing /out and read two successive data blocks. Count reads and writes.
(b) Starting without /out, create it, append two blocks and completely overwrite the first block. Itemize reads and writes by phase and total them.
(c) Why can caching and delayed writeback reduce I/O for repeated changes and reads? What risk follows? Explain a cost of fixed cache sizes and how a unified page cache helps.
提 按目录查找、分配、文件 inode、正文、位图逐项记账。覆盖一整块能省下旧正文的读取，其他结构仍要按条件更新。
Hint Keep separate columns for directory lookup, allocation maps, inode records and payload. A full-block overwrite saves one kind of read but does not eliminate metadata work.

## q06-01 | Replacing an archive server's disk | 2
Main memory uses a fast memory bus. A peripheral bus connects to an expansion bus with a disk controller. The old drive uses port instructions and the new device maps registers into the address space. Both support identical block reads and writes, but the new one also supports in-device copy.
(a) Sketch the connections. Why not attach every device to the fastest bus? Contrast the software-visible interface with device internals.
(b) A simplified device requires write data before the command. List register accesses in order with their purposes and explain the two status checks. How do the two drive generations access registers?
(c) Trace the software layers for an uncached application read. Which layer typically changes with a replacement disk? What may a common block interface hide?
提 先把总线、控制器和驱动放到不同层。一次写入要分清“现在能提交吗”和“这份请求做完了吗”。
Hint Separate hardware hierarchy from software layers. Ask what each status test establishes before and after issuing the command.

## q06-02 | Computing during a backup | 2
On one core A computes for 6 ms, transfers memory data to a device buffer for 4 ms, waits 12 ms for disk writing, then computes for 2 ms, strictly in that order. B always has work and uses the CPU only while A yields. A has priority as soon as ready. Ignore setup, interrupts and context-switch costs. DMA and CPU copies take equal elapsed time.
(a) For CPU copy plus polling, CPU copy plus interrupts, and DMA plus interrupts, give CPU activity in each phase, A's finish and B's computation time.
(b) Through A's completion count only application computation as useful. Calculate useful utilization in each case. What must be supplied to DMA? Why does transfer completion not establish write completion?
(c) Another device waits at most 2 microseconds, while interrupt handling costs 5 microseconds of CPU time. Which approach minimizes CPU cost? How would you handle occasionally long waits? How many interrupts are saved by merging eight sector notifications into one?
提 同一段墙钟时间，CPU 可能在复制、轮询、执行 B 或计算 A。把每段能否让给 B 标明，再只统计应用计算时间。
Hint Draw one row for A's elapsed phases and a different row for CPU ownership. Count only application work in the numerator.

## q06-03 | Encoding a 28-bit disk request | 2
An IDE controller reads one sector from the slave at 28-bit LBA 0x06BC219D. The control byte is 0000 1RE0, where R=1 resets and E=0 enables interrupts. The drive-select byte is 1B1D xxxx, where B=1 selects LBA and D=1 selects the slave.
(a) Without resetting and with interrupts enabled, give the values for port 0x3F6 and ports 0x1F2 through 0x1F6. What changes for the master? Can an address larger by $2^{28}$ still be encoded?
(b) How is 0x1F7 used to request a read and to check status? BUSY, READY, DRQ and ERROR occupy bits 7,6,3,0. Give a mask test for not busy and ready. Evaluate 0xD0, 0x10 and 0x58. Does the last request data transfer?
(c) Another completion has status 0x51 and error port 0x1F1 reads 0x10, whose bit 4 means ID not found. May success be reported?
提 地址低三字节各有一个端口，最高四位要和驱动选择位合并。就绪、请求传输、错误分别检查。
Hint Split off three low bytes and combine the high nibble with the drive selector. Test ready, transfer request and error independently.

## q06-04 | Two buffers waiting for one disk channel | 3
A single IDE channel runs only the queue head and dequeues it on completion. Each request transfers one 512-byte sector, four bytes per operation on port 0x1F0. Initially the queue is empty. Client A submits write buffer W with flags 3. Before the interrupt, client B submits read buffer R with flags 0. Both succeed. V=1 means valid and D=2 dirty.
(a) The fragment runs under a lock. Where does pp end at each insertion? Which request may start immediately? Must A sleep even though W is valid?
(b) For the start and two interrupts give the queue, transfer directions and counts, flag changes and wakeups. What transfer mechanism do outsl and insl implement?
(c) Why must sleeping release the lock appropriately? Why recheck with a while loop after waking?
提 pp 指向可写入新指针的位置。写和读的数据搬运发生在请求的不同阶段，睡眠条件还要检查脏位。
Hint Track the pointer slot, not merely the buffer. Distinguish when data moves for reads versus writes and when both validity and cleanliness hold.

## q06-05 | Amortizing disk positioning | 2
An audio index occupies eight consecutive 4 KiB blocks. Start cold. Each independent mechanical-disk request needs 6 ms positioning and then transfers at 125 MiB/s. A combined sequential request pays once, while eight separate requests pay eight times. Ignore queueing, CPU and bus costs. Both retrieve the same useful 32 KiB.
(a) Order DRAM, mechanical disk, CPU registers and on-chip cache by typical successful access latency. Why does bandwidth alone not determine time to the first byte?
(b) Compute pure transfer time for 4 KiB, both total times and the combined request's speedup. What cost is saved?
(c) If only the first block is ever needed, is combining still beneficial? If all eight subsequently hit the memory cache, how many disk reads remain?
提 先统一 KiB、MiB、秒和毫秒。总传输字节相同时，定位发生了几次才会拉开差距。
Hint Normalize units and separate fixed positioning from the time proportional to bytes transferred. Reconsider the useful-byte count in the last case.


## q07-01 | Process identity across fork, exec and exit | 2
The shell starts `meter east` as M with PID 430. At second 2 M creates N, PID 517. N successfully replaces its image with a logging program. M exits at second 7. Assume PID 1 adopts orphans. Each process creates only the children specified.
(a) What memory regions, launch arguments, I/O and registers must be prepared for M's first execution? What can lazy loading defer? What else goes in the PCB? How may a new process enter user mode by trap return despite never having trapped?
(b) In experiment A, N exits at second 5 and M does not wait. Describe N at second 6. In experiment B, N sleeps until second 9 before checking its identity. Give its identity then.
(c) Give an interface or command for creation, status inquiry, suspension and resumption, termination and reaping. Trace a full xv6 lifecycle with I/O using UNUSED, EMBRYO, RUNNABLE, RUNNING, SLEEPING and ZOMBIE.
提 分别画出“孩子先退出”和“父亲先退出”的时间线。不要把更换进程映像当成创建新身份。
Hint Keep two timelines, one where the child exits first and one where the parent exits first. An image replacement does not create a new identity.

## q07-02 | Four kernel entries on one core | 2
All times are ms. At 0 A runs in user mode and B is ready. At 2 A queries its PID and immediately resumes. At 4 A blocks on a disk read and B is chosen. At 9 the disk finishes but B continues. At 11 a timer causes A to be selected. Each process switch costs 0.5 ms and all other events are free. Observe through time 15.
(a) Draw the CPU timeline. Give both states at 6 and 10. Count process switches and calculate the share of useful user computation.
(b) Classify the kernel entries at 2,4,9,11. Can an application choose any kernel function as its entry? Explain the entry points set up at boot and privilege on return.
(c) What goes wrong under cooperative scheduling if B never yields? What questions do strace and ausyscall answer when investigating system calls?
提 进入内核时先记录触发原因，再看返回用户态时换没换进程。设备完成只让等待者变为可运行。
Hint Separate mode switches from changes of the running process. I/O completion need only make a process ready.

## q07-03 | Returning on a different kernel stack | 3
In the x86 teaching model a timer traps A into the kernel and the scheduler resumes a previously suspended B. The following simplifies switching via the scheduler. old points to storage for the old stack pointer and new to B's saved context. Stacks grow downward. The call already pushed its return address.
(a) Fill the blanks and explain the order. Why does ret not immediately return to A's user instruction?
(b) Distinguish the saved user trap frame from the kernel context saved by swtch. How does B ultimately enter user mode?
(c) How should ready-queue updates be protected against another interrupt on a single core and on multiple cores? What is the limit of interrupt masking?
提 按栈顶位置读 ret 的目的地。切换 ESP 前后保存和恢复的是两套内核调用链。
Hint Follow the active stack pointer across the switch. Locate the kernel return address separately from the saved user PC.

## q08-01 | Scheduling thumbnails in a render queue | 2
One core, no I/O and free switches. Required CPU times are known. All times are ms. Break ties by arrival time. Job names have no priority.
(a) Draw FIFO and nonpreemptive SJF schedules and compute mean turnaround. Explain the convoy effect for D.
(b) Under STCF, also called SRTF or PSJF, name the selected job at each arrival. Compute turnaround, first response and waiting for each job and all three averages.
(c) If only arrivals were known, which policy could still be applied directly? Which two introductory workload assumptions have been relaxed?
提 给每个作业先记到达、首次运行、完成三列。抢占时用未完成的 CPU 时间比较，首次响应不因再次运行而重算。
Hint Record arrival, first dispatch and completion separately. Compare remaining work at preemption points and retain the very first dispatch time.

## q08-02 | A round-robin arrival at slice expiration | 3
Round Robin uses q=3 ms. R and S arrive at 0 in that order, needing 7 and 4 ms. T arrives at 3 needing 2 ms. At a simultaneous arrival and expiration enqueue newcomers before the unfinished job. Jobs yield immediately upon completion.
(a) Ignore overhead. Show ready queues and running intervals. Find mean response and turnaround.
(b) Keep the same dispatch order and charge 0.4 ms only between successive intervals with different owners. The first dispatch is free. Find the makespan, useful CPU fraction and jobs per second.
(c) With q=9 ms and no overhead, compare first responses. Why can shorter slices be costly? Could periodic interrupts only at multiples of 2 ms from time zero enforce the original 3 ms quantum exactly?
提 在 3 ms 单独写一次队尾顺序。算切换费前先看相邻运行段是否换人，吞吐量记得把毫秒换成秒。
Hint Write the exact queue at time 3. Charge changes of owner rather than slice boundaries, and convert milliseconds before computing throughput.

## q08-03 | Is a preemption worth the dispatch cost? | 3
A single core spends 2 ms choosing and 1 ms switching on every dispatch, including the first. No job progresses during dispatch. An arrival keeping the same owner costs nothing, a change incurs the full cost. Break ties by earlier arrival. JCT is arrival to completion.
(a) Include overhead on a nonpreemptive SJF timeline. Compute each JCT and the mean.
(b) Repeat for SRTF. List remaining CPU requirements at time 10 and the next selected job after the first preempting job finishes.
(c) Check both timelines from total useful work and dispatch counts. Which policy finishes the shortest job earlier? Which has lower mean JCT?
提 把派发画成独立区间。时刻 10 的剩余量要从已经完成的用户计算反推，不能直接减去全部墙钟时间。
Hint Dispatch occupies time without reducing a job's remaining work. Reconcile total elapsed time with useful service and the actual dispatch count.

## q08-04 | When disk completion is not immediate execution | 2
One CPU and an independent disk are available. At 0 both X and Y arrive. Choose X first. X requires CPU 3, disk 5, CPU 2, disk 4, CPU 1. Y requires CPU 7. Times are ms and switching is free.
(a) Each CPU burst runs to completion. Never leave the CPU idle with a ready job. Draw CPU and disk on one time axis and give X's blocked time, ready wait and turnaround.
(b) Find CPU and disk utilization over the whole workload. When would both finish if Y could not start until X was completely done?
(c) Redraw the schedule if X immediately preempts Y on each I/O completion. Why can the maximum completion time fall further?
提 对齐 CPU 与磁盘两行。I/O 已结束却还未拿到 CPU 的时间属于就绪等待，别重复算进阻塞。
Hint Align CPU and disk rows. Mark when X stops being blocked, when it actually runs and how that changes the start of its next I/O.

## q08-05 | Preserving an interrupted MLFQ time budget | 3
Three MLFQ levels use RR within each level. New jobs join the tail of highest Q2. Q2 has a 2 ms slice and cumulative allotment 4. Q1 uses 4 for both. Q0 uses an 8 ms slice and stays there. Higher arrivals immediately preempt lower jobs, which retain their remaining slice, allotment and place at the head. Every 20 ms all jobs move to Q2 with fresh budgets. Simulate through 20, prioritizing completion over demotion. Switches cost nothing.
(a) A precedes B initially. For each interval give level, owner, remaining work and any demotion. What happens to A at the preemption at 9?
(b) Find all three completion times and average turnaround. If only A's total work changes to 18, where is A and how much remains immediately before and after the boost at 20? Does the boost necessarily hasten completion this time?
提 对每个作业分别写剩余工作量、本时间片余量、本层累计余量。被更高层抢占不会自动清空本层账目。
Hint Track remaining service, current slice and cumulative allotment separately. Higher-priority preemption preserves the interrupted budget.

## q08-06 | Blocking just before a demotion | 2
The top queue has a 6 ms quantum. Under an old rule a full quantum demotes a job, while early blocking gives it a fresh slice at the same priority on wakeup. F repeatedly computes 5 ms and blocks 1 ms. G is always ready below it. F preempts G whenever ready and starts alone at the top.
(a) Draw the first 18 ms. Give F's CPU share and priority. Is G completely starved in this example?
(b) Replace the rule by a top-level cumulative allotment of 12 ms and demote immediately on exhaustion. Find F's first demotion time. Why can periodic boosts still help a long-running job that becomes interactive?
(c) Explain short upper quanta and long lower ones. For the Solaris TS example in the course, give the queue count, highest-level slice and boost period. Explain the overhead and responsiveness trade-off.
提 放弃剩下的时间片不等于清零已花的 CPU 时间。沿时间轴只把 F 真正在 CPU 上的片段累加。
Hint Charge cumulative CPU use only while F runs. Compare resetting a quantum on wakeup with retaining all service charged at the current priority.

## q08-07 | Converting local lottery currencies | 2
User A controls 90 global tickets and gives P,Q two and seven local tickets respectively. User B assigns all 60 global tickets to R. All jobs stay runnable. Scan P,Q,R in order. Each draw is an independent uniform integer w from 0 through the global total minus one.
(a) Convert to global tickets and give winning intervals. After `sum += tickets` the scan stops when `sum ___ w`. Fill the comparison and find winners at w=19,20,89,90.
(b) Find R's expected wins in 300 rounds and its probability of winning both first rounds. Separately compute R's share when P transfers ten global tickets to R or R inflates its count by ten.
(c) In two equal-ticket, equal-work trials starting at 0, completion pairs are (18,24) and (22,24). Compute the course's completion-time fairness ratio per trial and its mean. Why do short jobs fluctuate?
提 本地票先按比例兑成父级配额。转让和增发对总票数的影响不同。用刚好落在分界的号码检查比较符。
Hint Convert local shares within their parent budget. Track the denominator for transfers versus inflation. Test the comparison precisely on a boundary.

## q08-08 | Admitting a new stride client | 2
Stride scheduling uses constant 480. Kappa, Lambda and Mu, denoted K,L,M, hold 12,20,32 tickets. All remain runnable, use full equal slices and start with pass zero. Ties favor K, then L, then M.
(a) Compute the strides and show pre-run passes for ten rounds. Also give the state after the tenth.
(b) Immediately afterwards N arrives with 24 tickets and pass zero, last in ties. How many consecutive slices will it win? If initialized instead to the minimum active pass, by how many rounds is its first selection delayed?
(c) What deterministic step replaces a lottery draw? Does this guarantee minimum mean turnaround?
提 每轮只更新赢家的 pass。先保留第十轮结束时的三元组，再从相同状态分别试两种入场值。
Hint Increment only the selected client's pass. Reuse exactly the same post-round-ten state in both admission scenarios.

## q08-09 | Interpreting virtual runtime | 2
Use the simplified classic CFS model that chooses the runnable task with minimum vruntime. A weight-1024 task accrues one virtual unit for 1 actual ms. Doubling the weight halves the charge for the same elapsed time. Listed recent runs are known increments from different times. Ignore placement and minimum granularity.
(a) Update all three vruntimes and choose the next task. After it alone runs four more ms, who is next?
(b) Estimate long-term CPU shares for continuously runnable tasks. How does increasing a normal task's nice number affect weight, accounting rate and share?
(c) Match historical models BFS, CFS, O(1) to these descriptions and explain. A uses multiple queues, dynamic priority and interactivity. B represents deterministic proportional shares with multiple organized runqueues. C uses one queue and virtual deadlines.
提 把实际时间乘基准权重与本任务权重之比。选下一个任务看更新后的最小值，谈长期份额则看权重占比。
Hint Normalize each elapsed interval by the task's weight. Choose from the updated virtual times and use relative weights for the long-run shares.

## q08-10 | Work stealing and cache warmup | 3
Each of two cores has a FIFO queue. At 0 core 0 has A(8 ms),B(5 ms) and core 1 has C(4 ms). Jobs are indivisible. Only jobs not yet started may migrate. If idle core 1 steals B, it spends 2 ms rebuilding cache state while core 0 keeps working. Other costs are zero.
(a) Draw both schedules and compute makespan and useful CPU utilization. For a nonnegative migration cost x, when is the makespan strictly improved?
(b) In a separate case three independent equal-weight jobs run forever. One owns core 0 and two split core 1. Compute each fraction of total machine capacity. Does full load imply fairness?
(c) How would a shared single queue affect queue contention and affinity? Explain the benefit and cost of stealing between local queues.
提 完成时间取两个核心各自结束时刻的较大值。有效利用率分母包含两颗核心的整段容量，迁移时间只算成本。
Hint Take the maximum of two completion times. Use both cores' elapsed capacity in the denominator without counting warmup as useful work.

## q08-11 | Two cores removing one head | 2
A shared queue contains head → U → V → W. Both cores invoke the function below. Individual pointer accesses are atomic, caches are coherent and nodes are not reclaimed yet.
(a) Give an interleaving in which both calls return the same node. Why does invalidation by bus snooping not prevent it?
(b) Fix the operation using one shared mutex, including an empty queue. Give head after two serialized removals.
(c) Each core repeatedly scans its own contiguous array and later returns to the same core. Identify temporal locality, spatial locality and cache affinity. Why can more CPUs alone not make the two protected removals execute simultaneously?
提 原子地读一个指针只覆盖一步。把两次读取排在第一次修改前面，再检查失效消息能否撤销寄存器里的旧值。
Hint Schedule both head loads before the first update. Coherence orders memory operations but does not make a multi-instruction removal indivisible.


## q09-01 | Equal virtual addresses in separate processes | 1
Two independently launched editors P and Q run this code. Allocation succeeds and their printed addresses happen to match. Assume the course layout with an upward heap, downward stack and automatic locals on the stack.
(a) Choose the only necessarily true statement and explain all four. A. Both buffers must occupy the same physical range. B. The same virtual location can map to different physical locations in two processes. C. If one process frees buf the other loses access to its allocation. D. Every read via buf needs a system call.
(b) Order the instructions, edits, n and the object referenced by buf from low to high virtual addresses. Where is buf itself? Which objects survive a function return?
(c) Previously only one user program fit in memory. With multiprogramming and time sharing, how does Q benefit while P waits for keyboard input? What does this require of isolation and translation speed?
提 画出两张独立地址空间。再把指针变量的格子与它指向的格子连起来，查看二者的生存期是否相同。
Hint Use a separate address map per process. Locate the pointer variable independently of its allocation and compare their lifetimes.

## q09-02 | Relocation, a switch and one byte too far | 2
P requests 350 contiguous bytes. Free physical ranges in address order are [300,520), [900,1500), [2100,2600). Allocate at the low end of the first sufficient hole. P starts at virtual 0 and bounds holds a length. Q has base 1600 and bounds 180. Memory is byte-addressed.
(a) Give P's registers and the remaining free list. Translate P's addresses 179,349,350. Reverse-map physical 1011 for P.
(b) If bounds instead holds the exclusive physical end, what value and check are needed? Is a four-byte read starting at virtual 348 legal?
(c) Switch to Q and check 179 and 180. Who must maintain these registers, why switch both, and what is the free list after P exits?
提 先写出虚拟和物理的半开区间。多字节访问的末字节也必须在范围内。切回空闲表时检查相邻区间能否合并。
Hint Mark both half-open ranges, check the last byte of a multi-byte access, and look for adjacent free ranges on release.

## q09-03 | Interpreting a process memory snapshot | 2
Three rows combine /proc/742/maps and pmap -x 742. Address ranges exclude the right endpoint. Addresses and file offsets are hexadecimal, pages are 4 KiB, and RSS and Dirty are in KiB.
(a) How many KiB does each range map? Which are writable? Can code execute directly on the heap? Which file byte corresponds to virtual 0x13456?
(b) Across these rows, how many pages are resident, nonresident and dirty? Does every nonresident page necessarily occupy a swap slot?
提 文件字节位置需要加上映射自身的文件偏移。映射长度、实际驻留量和脏数据各有独立来源。
Hint Add the mapping's file offset to the distance from its virtual start. Separate mapped extent, resident size and dirty bytes.

## q10-01 | Extracting a segment and checking access | 2
On a byte-addressed machine a 13-bit virtual address selects a segment with the top two bits and gives an offset with the remaining eleven. Only the two listed upward-growing segments are valid.
(a) Complete the two lines below using hexadecimal masks and decimal shift counts. How many bytes can each segment number encode?
(b) Evaluate reading 0x11A7, writing 0x12FF, reading 0x1300, executing 0x1100, writing 0x0050 and reading 0x0801. Give successful physical addresses in decimal and a reason for each failure.
提 位数给的是编码上限，表里的长度才是这个段真正的界限。每次翻译都检查段是否存在、偏移和权限。
Hint Distinguish representable offsets from the actual segment length. Verify segment existence, offset range and access type before producing an address.

## q10-02 | Two descending stacks and shared code | 3
Physical slots are 0–23. Both P and Q have virtual slots 0–19 with code at 0–3, heap at 6–10 and stack at 17–19. Other slots are invalid. The table gives physical bases at the lowest code and heap slot but the highest stack slot. Code is identical and private data must be separate.
(a) Draw the physical layout in increasing order and list free slots. Give code permissions and slots saved. For P alone how many holes would a single base-and-bounds region include? How could paging improve placement?
(b) Translate virtual 17 for both processes. Repeat for P using one past the highest slot for both virtual and physical stack boundaries. What about address 16?
(c) To share just one read-only table inside a heap, compare coarse and fine segmentation in terms of limits and costs.
提 从栈的虚拟最高格量出距离，再从物理最高格向下数。更换为开边界时两边要一起加一。
Hint Measure displacement down from the virtual top and apply it to the physical top. Shift both reference points together when using exclusive bounds.

## q10-03 | Fragmentation with the same total free memory | 2
Three disjoint holes have sizes 6,10,4 KiB and 2 KiB-aligned boundaries. Contiguous allocation gives the exact size. Only paging rounds to frames. Three independent jobs request 11,5,3 KiB in order, without frame sharing. Ignore page-table and other overhead.
(a) Can the first contiguous request succeed? If every allocated segment can move, how can all requests succeed and how much remains? Discuss the cost.
(b) Restart with 2 KiB pages. For each request give pages, final-page waste and whether allocation succeeds. What incorrect prediction results from combining the byte requests before rounding?
(c) Are 1 KiB pages sufficient to admit all three immediately? How does this change a linear page table for the same virtual extent?
提 连续分配看最大单段。分页看所有可用帧，但要分别对每个独立任务向上取整。
Hint Use the largest single hole for contiguity. With paging, take a separate ceiling for each independent allocation.

## q10-04 | Reconstructing translations for a cross-page read | 2
Virtual addresses are 16-bit byte addresses, pages are 512 bytes, and frames start at 0. The table lists resident pages in physical order. All listed mappings are readable. P maps only its four listed pages. Q and P have distinct virtual namespaces.
(a) Reconstruct P's VPN 5–8 entries. Give VPN and offset widths.
(b) Each process reads one byte at 0x0BFA. Give the VPN, decimal offset and physical address for each.
(c) P reads ten consecutive bytes from 0x0BFA. List the physical ranges in order and their respective byte counts.
提 先把按物理框排列的表反过来查。两进程使用相同 VPN 时仍要看归属，跨页后也要重新查表。
Hint Invert the frame-oriented table using both owner and VPN. Count bytes remaining on the first page, then translate the next page separately.

## q10-05 | Page-table reads versus data reads | 2
There is a single-level page table, no TLB, 128-byte pages and 10-bit virtual addresses. The table is in physical memory at decimal PTBR 384, with four bytes per PTE. The partial listing is indexed by physical byte addresses. Valid indicates a legal mapping. All valid pages are resident.
(a) Which frame contains the table start? Give the full linear table size and the VPN for a PTE beginning at physical address 392.
(b) Process read 301, write 301, read 430 and write 519. Give each VPN, offset, PTE address and outcome. Ignoring fault handling, flag updates and instruction fetch, how many main-memory references occur on success and on failure?
提 查 PTE 时用页号乘表项大小。真正访问数据时才用物理框号乘页长。发生保护错误的访问在哪一步就停了？
Hint Compute the PTE location with entry size and the data location with frame size. Identify where a failed access stops.

## q10-06 | Removing flag bits from a leaf entry | 2
In the simplified 32-bit x86 leaf PTE model pages are 4 KiB. The high 20 bits encode the PFN. Bits 0–8 are P, R/W, U/S, PWT, PCD, A, D, PAT and G. Bits 9–11 are available to software. Higher levels allow user reads and writes. A user read of virtual 0x005AB17C finds PTE 0x0029C025.
(a) Determine residency, user read and write permission, accessed and dirty status. What functions do PWT, PCD, PAT and G concern?
(b) Diagnose the following expression, correct it and find the hexadecimal physical address. Preserve the physical frame and other bits, allow user writes and perform a write so A and D are both set. What is the resulting PTE?
提 先遮掉低 12 位再组合页内偏移。修改权限时，找出需要置一的位，不能把其他控制位整体覆盖。
Hint Separate the aligned physical base from low flags. Set only the required control bits and preserve all others.

## q11-01 | Scanning a misaligned array twice | 2
A page is 32 bytes and an int is four. The eleven-element array a starts at virtual byte 220. Its fully associative three-entry TLB is initially empty, and all pages are resident. Count only one data TLB lookup per element read. Ignore instruction fetch and other accesses.
(a) Read a[0] through a[10] once. Show the index range per page, the miss positions and hit rate.
(b) Retain the TLB and repeat. Give the combined hit rate. Which kinds of locality help on the two passes?
(c) Start cold and read only a[0], a[4], a[8]. Does a smaller access count imply a higher hit ratio?
提 起点不在页首。计算每个元素起始地址除以 32 的商，先列页号串再数首次访问。
Hint Do not assume the first array element starts a page. Convert element addresses to page numbers before counting distinct translations.

## q11-02 | LRU ordering after a hit | 2
A three-entry fully associative TLB starts empty and uses exact LRU. The following numbers are VPNs of one process. All accesses are valid, permitted and resident. Only a missing translation walks the two-level in-memory page table, reading two entries without further caching.
(a) After each access list translations from least to most recent, marking hits and victims. Why not take VPN modulo three to select a slot?
(b) Count TLB misses, actual evictions, page faults and total main-memory references. Each request reads one data word.
提 命中也要移动到最新端。空槽未用完时的 miss 不需要换出，TLB 缺条目也不能直接算作缺页。
Hint Promote hits to most recent. Distinguish cold fills, replacements and missing physical pages. Charge the data access even on a TLB hit.

## q11-03 | Tagged and global translations | 2
Pages are 1 KiB. A 32-slot TLB uses 20-bit PFNs. P has ASID 3, Q has ASID 5. The table lists relevant slots. A translation needs V=1 and a matching VPN. G=1 bypasses the ASID comparison only. Always check permissions. No other slots match.
(a) Compute physical addresses for P reading page 12 offset 9 and Q reading page 27 offset 9. What happens when Q writes page 12, P reads page 33 and Q reads page 40?
(b) What risk arises if P's private entries survive a switch to Q without ASIDs? Give an alternative. Explain C and D in the course's simplified model.
(c) Find maximum physical memory addressable by the PFN and maximum virtual data simultaneously covered by this TLB.
提 按有效位、页号、进程身份、读写权限逐关判断。全局位只允许跳过其中一关。
Hint Treat validity, page number, address-space identity and permission as separate gates. A global mapping bypasses just one gate.

## q11-04 | When a slower TLB lookup pays off | 2
Two processors have 72 ns memory access time and two-level paging. TLB lookup and memory accesses are serial. Assume no faults, caches, refill or retry costs. A hit goes directly to data. A miss walks two levels then accesses data. Charge only one TLB lookup per request.
(a) Compute and compare both effective access times. Explain how lookup overhead competes with saved memory accesses.
(b) Derive the minimum hit rate needed for the larger TLB to be no slower than the smaller one.
(c) With software-managed misses, which path gains trap and return overhead? Where should execution resume, and how does this compare with hardware management?
提 把每次必付的一次 TLB 和一次数据访问单列。只有缺失才额外承担两次页表读取。
Hint Separate mandatory lookup and data costs from the two level-walk references charged only on misses.

## q11-05 | Bigger pages and smaller tables | 3
A byte-addressed machine has 30-bit virtual and 34-bit physical addresses. Each process has a full linear page table with one 32-bit entry per possible VPN. Compare 2 KiB and 8 KiB pages. Each process has only one private, resident 17 KiB region starting at virtual address zero. Ignore other overhead.
(a) Find offset, VPN and PFN widths for both designs. How many bits remain for controls if each entry contains only a PFN and control fields?
(b) For twelve processes give individual and total page-table sizes. Can unused virtual pages save slots?
(c) How much extra tail space is wasted per process with large pages? Counting tables and data together, how many KiB do twelve processes save?
提 页表按整个虚拟空间计，数据页只按 17 KiB 计。把两部分都换成 KiB 后再取差。
Hint Size the flat table from the whole virtual range but round up only the actual data region. Compare both terms in the same units.

## q11-06 | One compact page table per segment | 2
A process has a 64 KiB virtual space, 256-byte pages and two-byte entries. Each segment has a page table sorted by global VPN. Its bound is an entry count and its base is the physical byte address of the table. Gaps between listed segments are unallocated.
The heap table gives PFNs 70,12,95 in order and permits reads and writes.
(a) Translate a read at 12607. Give the global VPN, segment-relative page index, physical PTE address and final physical data address. May the CPU simply add a segment byte offset to the table base?
(b) Is a read 768 bytes beyond the heap's starting address allowed? Where does the check stop?
(c) Compare entry bytes of one full linear table with the three segment tables. Why can fragmentation still occur?
提 先减掉该段起始 VPN 才能索引短表。表基址指向翻译记录，页内偏移要到取出 PFN 之后才使用。
Hint Subtract the segment's first VPN to form a local index. The table base points to translations, so preserve the byte offset until the data-frame lookup.


## q11-07 | Equal page counts, different table footprints | 3
Use 18-bit virtual byte addresses, 256-byte pages, and four-byte directory and leaf entries. Each lower table occupies one page, and the top directory also occupies a page. Only groups with valid mappings get lower tables. Count translation structures separately from data.
(a) Split each virtual address from high to low for two levels. How many directory entries are used to address the whole space?
(b) A maps only VPNs 0,63,64,65,1000. B maps only 0,64,128,192,256. Find the directory indices used, each process's translation bytes and the cost of a full linear table.
(c) Is space still saved when every VPN is valid? If A's lower table for VPN 64 moves to another frame, which directory entry changes? With no caches how many extra memory accesses does two-level translation add over one level?
提 每个下级表覆盖的连续 VPN 数取决于一页能容纳多少项。按组去重后再加顶层的一整页。
Hint Compute entries per leaf table and group VPNs by that capacity. Count distinct groups and always include the directory page.

## q11-08 | Recovering page size and walking two levels | 3
Virtual byte addresses have 12 bits. The directory and each leaf table hold eight two-byte entries. Only directory entries 3,5,7 are valid, pointing to table frames 21,31,14 respectively. Entry 0 of table 21 maps data frame 8. Entry 1 of table 31 maps frame 17. Entry 5 of table 14 maps frame 2. All other leaves are invalid. Numbering starts at zero and valid mappings are readable and resident.
(a) Find field widths and page size. Compare actual entry bytes for all allocated tables with their occupied bytes if each, including the directory, owns a frame.
(b) Split 499,1539,2627,2972,3910 into three binary fields. Translate each read or state where it fails.
(c) Each leaf table starts at its frame base. When translating 2627 what is the physical address of the leaf entry itself?
提 两个索引各自能选八项，剩下的位才是页内偏移。最后一问停在叶表，不要再走到数据框。
Hint Allocate index bits from entry counts, leaving the rest for the offset. For the last part, stop at the PTE location before translating the data.

## q11-09 | How many levels keep the root within a frame? | 3
A byte-addressed machine uses 64-bit pointers but has 128 TiB virtual space and up to 8 TiB physical space. Pages are 4 KiB and every entry is eight bytes. A leaf contains only a PFN and controls. Each table, including the root, must fit in one frame. There are no large pages. One TiB equals $2^{40}$ bytes.
(a) Find effective virtual width, offset width, VPN and PFN widths and available leaf control bits.
(b) How many GiB does one flat table require if it covers the whole supported virtual range?
(c) Find the fewest levels. Fill lower levels first and show the full split, root entries and root bytes. Prove that one fewer level fails.
提 指针存储位数与实际可寻址范围分开。用一帧可容纳的表项数求每级最大可消化的位数。
Hint Derive usable address bits from capacity rather than pointer storage. Bound each index by how many entries a frame holds.

## q11-10 | Address-space limits versus TLB reach | 2
Use the simplified MIPS example with one page per TLB slot, 32-bit byte addresses and 4 KiB pages. The low half belongs to users and the high half to the kernel. A user entry retains 19 VPN bits and 24 PFN bits. The TLB has 48 slots. C records cache policy and D tracks writes in this model.
(a) Why are 19 user VPN bits sufficient? Give user virtual size, maximum physical memory and maximum simultaneous TLB reach. Explain what each counts.
(b) ASID 6 reads 0x12345ABC. Slot X has VPN 0x12345, PFN 0x708, ASID 4, V=1, G=0 and read permission. No other slot matches. May it be used? If truly global with G changed to 1, compute the physical address.
(c) Now clear V. Can G force a hit? Can C or D substitute for validity?
提 限定在用户半区已经确定了最高位。覆盖量看同时存在的槽数，物理容量则看可表示的框号总数。
Hint The user half fixes one high bit. Count slots for reach and possible frame numbers for physical capacity. A global entry must still be valid.

## q12-01 | Where each memory request stops | 2
A hardware-managed TLB uses 512-byte pages. All legal swapped-out pages have backing copies. Start each request independently with an empty TLB and check legality, permission and residency in that order. No other pages are accessed. For the last request only, if a page-in is required, memory is full and the victim in frame 7 is dirty.
(a) At offset 26 evaluate reading page 2, writing page 3, reading page 4 and reading page 5. Which needs only a TLB refill? Which genuinely needs a disk read?
(b) For a disk read, trace the OS changes to both mappings and disk, blocking and the eventual retry. If the OS updates only the page table and does not proactively fill the TLB, must the retry issue another disk read?
提 一开始都未命中快表。不要在查到非法或无权限之后继续当作可调入的页处理。再看重试时驻留位是否改变。
Hint All four begin with a TLB miss. Stop at the first failed check, then track what the page-in has changed before the retry.

## q12-02 | FIFO, LRU and CLOCK on one reference string | 3
Three empty frames form a ring 1,2,3,1. Fill vacancies by number. Every page in the reference string is legal.
(a) Trace FIFO, LRU and CLOCK with frame contents and hits at every step. CLOCK starts at 1. Clear each encountered reference bit of 1 and advance, replacing at 0. Hits set the bit without moving the hand. Loads set it and advance the hand. Show bits and the next hand after every access.
(b) Explain victim differences at steps 6 and 9. Give each algorithm's fault rate and eviction count.
提 用固定框号的三列记内容，另开一列记队列或指针。命中怎样改变 LRU 顺序和 CLOCK 位，不要把它画成换页。
Hint Keep physical frame columns fixed. Record policy metadata separately, including the next hand and the effect of a hit.

## q12-03 | CLOCK with nonconsecutive frame numbers | 3
At time 480 a process with fixed local replacement may use only the four listed frames. Page 17 must be read from swap. Every clean page already has a valid backing copy. A dirty writeback and a page-in each cost one disk I/O. Ignore metadata.
(a) Restart from the same initial table for FIFO and LRU. Give victim page, reused frame and new load time recorded at the request time. Can a clean frame be borrowed from another process?
(b) Restart for ordinary CLOCK with ring 2,7,12,19,2 and hand initially at 12. Advance once after replacement. Give scan order, victim, destination frame, all final R bits and the next hand.
(c) Count disk operations for each policy. Can fault counts alone distinguish their costs?
提 三种策略从同一份初始表重开。分别找最早装入、最早被访问、扫描到的首个零位，最后再看脏位。
Hint Reset state between policies. Use load time, last access or the clock ring respectively. Consult dirty status after selecting the victim.

## q12-04 | A budget for the page-fault rate | 2
An ordinary reference takes 80 ns. A demand fault adds a 3 ms disk read. One quarter of faults first add a 2 ms writeback. Disk actions do not overlap. Ignore other costs. There are 12 such faults per million references on average.
(a) Compute mean extra cost per fault and AMAT. Check by summing a million accesses.
(b) For AMAT at most 94 ns, find the largest mean number of faults per million references.
(c) A different machine reports 3.5 ms as the total mean time from request through completion when a fault occurs. Ordinary references still take 80 ns and the rate remains 12 per million. Rewrite the weighting.
提 将毫秒换成纳秒。题干中的“额外成本”与最后一问的“从头到尾总耗时”需要两种不同的加权写法。
Hint Convert all units before weighting. Identify whether the reported fault cost excludes or already includes the ordinary reference.

## q12-05 | Free frames and active working sets | 2
A reclaim daemon starts only when free frames fall strictly below LW=6 and then runs until HW=14. Each successful reclaim adds one net free frame. Ignore temporary I/O buffers.
(a) Initially six frames are free. An application takes two, five are reclaimed and then the application takes three more. Determine when the daemon starts and stops and its total reclaims. Four old pages are dirty and the others have up-to-date backing copies. What is the minimum writeback count?
(b) In a separate steady period, 36 frames remain for processes after kernel and reserved frames. Disjoint, frequently reused working sets of A,B,C contain 16,13,12 pages. Suspend exactly one process while retaining as many active pages as possible. Which one? Why might CPU utilization increase?
提 启动阈值和停止阈值分开。第二问逐个试暂停后的工作集总量，同时满足能放下和留下尽量多。
Hint Once reclaim has started, crossing the low watermark is not the stopping test. Compare the retained sum for each possible suspended process.

## q12-06 | Prefetching and write coalescing | 2
A 192 KiB swap area stores one uncompressed 2 KiB page per slot. In independent experiments a disk request costs 3 ms plus 0.5 ms per page. Requests are serial, adjacent pages may be merged and cache hits take negligible time.
(a) How many pages fit? Do three processes declaring 96 KiB of virtual space each prove that swap is insufficient?
(b) Start with no requested pages resident and ample frames. For reads 20,21,22,23 compare pure demand reads with fetching the missed page and its successor together. Give disk time and demand faults. Restart and repeat for only 20 and 22.
(c) Four consecutive dirty pages must be written. Compare individual writes with one merged request. Is the saving guaranteed if target locations are scattered?
提 每笔请求付一次固定费，读到但未使用的页仍要付传输费。把需求触发次数和传输页总数分开。
Hint Count fixed charges per request and transfer charges per page. A prefetched but unused page still costs transfer time.

## q13-01 | Two threads at different instructions | 1
Rendering thread R and export thread E of one process call the same function. R is at address 704. E last stopped at 736. E publishes the address of a row variable on E's stack to R through a synchronized queue and waits for R to finish using it. The variable remains live and unchanged. V is a separate process.
(a) Which statement is true? Justify each option.
A. A switch between R and E may retain the current PC since they share code. B. R can read E's row through the supplied pointer. C. If R closes ordinary descriptor 8, E retains a separate descriptor 8. D. The same numerical address always lets V read the row.
(b) On a single core, what must be saved and restored when switching from R to ready thread E? Explain how the heap, globals and page tables are treated.
提 每人要从自己的下一条指令接着跑。再问栈上的变量由谁管理、处在哪个进程的地址空间、何时失效。
Hint Distinguish per-thread execution state, the lifetime of an object and the address space through which it is accessible.

## q13-02 | Interleaving two stock updates | 2
Stock starts at 73. Thread A adds 9 and thread B subtracts 4. Use the instruction model below with per-thread registers R and indivisible memory accesses. The PC points to the next instruction.
(a) A is switched out just after instruction 204. B completes and A resumes. Give A's saved PC and R, then the stock after each store.
(b) Enumerate all possible final values under arbitrary interleaving. Does protecting only instruction 208, declaring stock volatile or joining both threads at the end guarantee the right result? Give the shortest complete locking interval.
提 将两次载入和两次写回分列。最后写回的线程是在对方写回之前还是之后读取，决定了它手上是哪一个旧值。
Hint Track both loads as well as the last store. A context switch preserves a register even if shared memory changes.

## q13-03 | Returning a result from a worker | 2
The file sample.c already includes stdio.h. Add the thread header. Assume all calls succeed and objects in main remain alive until join returns.
(a) Fill A–G with default thread attributes and return the address of the computed result field. Give the header, GCC command and output.
(b) Why does the second parameter of join have two levels of indirection? Can calc instead return the address of an automatic local variable? Show how to pass a single integer 11 safely without converting it to an address.
提 先沿着 main → calc → main 写出每次传递的类型。指针本身可以传回来，它所指的对象也要活到读取时。
Hint Check the type and lifetime of the pointed-to object at each handoff. Which variable must join update in its caller?

## q13-04 | Publishing a batched counter | 2
Three threads process 2,400 records each. Each record triggers lock(m), total++ and unlock(m). Initially total=0. Main reads only after all joins. Each lock/unlock pair costs 0.8 μs. Ignore waiting and all other costs. Calls succeed on the normal path.
(a) Add just one local counter per thread to reduce lock acquisitions. Calculate acquisitions, aggregate overhead before and after, and final total. How would you publish progress at least once per 100 processed records?
(b) Give two POSIX mutex initialization methods and explain when destruction is safe. Distinguish a nonblocking attempt from a timed wait. After busy or timeout may a thread update total and unlock?
提 题目只在末尾读总数，先找最晚必须写入共享变量的时刻。限制进度刷新频率后，再按每个线程的批次数计费。
Hint Find the latest permitted publication time. Count completed batches per worker and check lock ownership on every error path.

## q13-05 | Can the worker print first? | 2
Pointers occupy 8 bytes and int occupies 4. Main starts a worker for the value 16. The worker should print W and return twice the value. Output is line-atomic. All required headers are present.
(a) Find errors in argument passing, computation and result collection under standard C. Show corrected key lines using an integer in main for input and a heap allocation by the worker for the result. State who releases it.
(b) After correction and with successful calls, list possible output orders on one core. How many stacks exist when both threads are live? What if rc is nonzero? Without join, can main return after printing M and still guarantee W?
提 在线程入口处核对收到的是数值还是地址，再检查 join 究竟向哪里写了多少字节。列输出时只保留真正强制的先后关系。
Hint Check what the worker receives and how many bytes join stores. Infer ordering only from creation, program order and a successful join.

## q14-01 | Encoding the state of a lock | 2
On two cores A and B each record one measurement. Shared word f starts at 0. Free is encoded as 0 and held as 9. TAS atomically writes its second argument and returns the old value. Ordinary accesses are indivisible and interleave in program order. The owner releases by writing 0. Consider these entry protocols.
(a) Show an execution of I in which both enter. Can disabling interrupts locally on each core prevent it? State conditions where this technique can help on a single core.
(b) In II let A, B and then A each issue a TAS with no release in between. Give the return value and entry decision at each call. Repair II. Does the repair enforce arrival order?
提 用两列写每次操作读到的旧值和写入的新值。把“成功”的判断与题设的空闲编码对齐。
Hint Tabulate the returned and stored values separately. Test the success condition against the actual free encoding.

## q14-02 | A lock owner at the tail of the queue | 2
On one core H holds a lock and needs another 2 ms of CPU time to release it. Its slice has just expired. The ready queue is A,B,C,D,H in RR order, with 6 ms slices and zero switching cost. Each of the first four attempts this lock as soon as it runs.
(a) If they spin until successful, when can H release and how much CPU time is wasted? What if a switch requires voluntary relinquishment?
(b) Compare yielding immediately on failure with joining a wait queue and parking. For each, give the state of a failed contender and earliest release time, then explain how a sleeper can resume. Does yield guarantee fairness?
(c) Now H is running on a second core and may release after 1 μs or 40 μs. Blocking and waking add 6 μs. Design a two-phase lock that spins for 3 μs first. Compare the two cases.
提 先列 H 何时才真正占到 CPU。双核时把已消耗的忙等时间、与持锁者重叠的时间以及额外唤醒费分开。
Hint Locate the owner's actual CPU time. On two cores distinguish wasted CPU time from elapsed waiting and additional wake-up delay.

## q14-03 | Waiting for a published index | 2
After launching a scanner, main must wait until an index is ready before searching. Search can overlap the scanner's long cleanup. Shared ready=0. Mutex m and condition c are initialized. A published index stays valid and read-only.
(a) For each flawed version give an execution causing indefinite waiting. In I the scanner only signals after construction and main waits unconditionally under the lock. In II main checks ready under the lock, sees 0, unlocks, later relocks and waits without another check. The scanner sets ready=1 and signals under the lock.
(b) Complete these POSIX operations. Explain what happens to m on entry to sleep and on return.
(c) What changes if main uses join instead?
提 找出通知可能早于进入等待队列的瞬间。把检查条件与开始等待连在一起，再找真正需要等待的事件。
Hint Can the notification occur before registration? Keep testing and waiting under one protocol. Compare publication with termination.

## q14-04 | Two consumers on one condition variable | 3
A single-slot printer has one looping producer P and two looping consumers X,Y. All use mutex m and one condition c. P waits while full and consumers wait while empty. After putting or taking a job each signals one waiter before unlocking. Wait releases m and reacquires it before returning. Under Mesa semantics a signaled thread need not run immediately.
(a) Replace every loop test by if. Initially empty, X is waiting. Give an execution where X takes from an empty box. Which step would immediate Hoare handoff prevent?
(b) Restore while throughout. Initially empty, both X and Y are waiting. P places one item and immediately tries to place another. Give a trace ending with an empty box and all three asleep. Any waiter may be signaled and no extra wake-ups occur.
(c) Retain while but use two conditions. State which one each side waits on and signals.
提 第一问看唤醒后谁先拿锁。第二问在每次 signal 前列出正在等的人，并写明哪一类人现在能继续。
Hint Track who can acquire m before a woken thread. Before each signal list the wait set and identify the class whose predicate just became true.

## q14-05 | Tracing a circular buffer after wraparound | 2
A queue of capacity 4 has indices 0–3 and contents [F, —, —, E]. A dash means no live job. Next write position fill=1, next read position use=3 and count=2. Every put or get updates the array, indices and count under one mutex.
(a) Execute put(G), put(H), get, put(J), get, get, get, get. Give the three variables after each step, each returned item and points at which the producer cannot put another item immediately.
(b) One student infers emptiness from fill=use. Another claims two consumers printing after unlocking must log jobs in FIFO order. Evaluate both claims with this example.
提 先从 use 出发走 count 格，得到初始逻辑队列。指针回绕时同时看计数，打印则单独排一次顺序。
Hint Walk count positions from use to recover FIFO order. Compare indices at both boundary counts. Separate a dequeue from its later print.

## q14-06 | Signaling unequal memory requests | 2
A pool allocates by total free bytes, ignoring fragmentation. L,M,S need 96,44,28 bytes respectively. Initially free=12 and all three wait on the same condition. Allocation holds a lock and loops while free < need. Another thread returns 60 bytes at once and notifies under the lock. There are no further returns for now.
(a) With one signal, exhibit an execution satisfying no request. With broadcast and reacquisition in order M,L,S, what happens? Give the free space after each check and possible allocation.
(b) In a fresh run return only 50 bytes. Compare M first with S first after broadcast. Explain why a recheck is required and what broadcasting costs.
提 每个请求的阈值不同。每次拿到锁都用最新余额比较，睡回去的人没有预留任何字节。
Hint Evaluate each waiter's own predicate on the current balance. Waking a thread reserves no memory.

## q14-07 | An inventory snapshot across two stores | 3
Stores A,B start with 64 and 26 items. One transfer of 15 from A to B holds both locks throughout. An auditor reads A under its lock, releases it, reads B under its lock, releases it and adds the readings. Lock order is A before B.
(a) Enumerate all totals. Can identically named local locks privately created by each function coordinate them? Give coarse- and fine-grained ways to ensure a consistent snapshot and state when the latter permits more concurrency.
(b) A lock implementation tests busy, then registers a contender, then parks it. Release unparks one only if the queue is nonempty. Early unparks leave no record. Locate two gaps that can strand a contender forever. Repair them and explain whether waking automatically confers ownership.
提 将整次转账依次放在两次读取之前、之间和之后。第二问分开检查“看见忙到入队”和“入队到睡着”。
Hint Place the atomic transfer before, between and after the two reads. Examine both the check-to-enqueue and enqueue-to-park intervals.

## q15-01 | Reserving a pair of accelerators | 2
Five threads A–E in one process share two identical accelerators. Each requests one once and returns it after work. In the signed classroom model wait atomically decrements and sleeps if negative. Post increments and wakes one waiter if the result is nonpositive. The queue is FIFO.
(a) Supply the header, type and initial value. What value would allow just one entrant? May every request be preceded by an unconditional post?
(b) A through E call wait in order with no returns. A,B,C then post in that order. C has run and finished its work after A's return. Give the value and sleeping queue at each step. Must C already be using the card the instant A finishes posting? How many cards remain unassigned at the end?
提 借出、归还和由睡眠转为就绪分开写。负数部分记录排队人数，醒来的线程仍要等 CPU。
Hint Distinguish an unassigned permit, a reservation for a woken thread and actual CPU execution. Keep a FIFO list beside the count.

## q15-02 | Fan-out and join in an image pipeline | 3
Scanner A publishes a preview before recognition B or cropping C can process it. Composer D needs both B and C. Archivist E needs only C. Each thread runs once. Cleanup follows publication and need not finish first. Published objects remain valid.
(a) Use exactly three semaphores. Give initial values and place each wait and post. Preserve parallelism between B and C and avoid making E wait for B.
(b) A publishes and completes its notifications. C completes alone before B runs. D starts waiting and then E arrives. Trace the signed counts and identify who can proceed. Why might a single semaphore for all three notifications from B and C fail?
提 画出依赖边，按消费通知的一方分组。看起来等量的通知只有在接收条件相同的地方才能互换。
Hint Draw each dependency and group notifications by eligible consumer. Test whether a token could go to the wrong successor.

## q15-03 | Reservations in a bounded queue | 3
A four-slot FIFO initially contains only K. Semaphores empty, full and mutex control reservation of free slots, reservation of items and exclusive access respectively. W and P denote wait and post with signed counts. Use the following critical sections.
(a) Give initial values. Consumers X,Y each execute just their first step, then producer Z executes just its first step. X finishes, Z inserts L and finishes, finally Y resumes and finishes. At all six boundaries give the three counts, contents and Y's state.
(b) When can empty+full differ from capacity? Suppose X,Y now loop and each exits on removing a STOP without returning it. How many STOP items should the producer append and in what order relative to the jobs?
提 已预约的空位或成品在实际修改数组前就从计数中扣除。Y 被唤醒后从原先的 wait 返回。
Hint Track reservations separately from physical contents. A woken consumer resumes the wait it already issued.

## q15-04 | Two free slots and one write index | 2
A circular queue has capacity 3. Semaphores empty and full count free slots and items. Mutex semaphore m starts at 1. W is wait and P is post. Put copies shared fill to local i, writes buf[i] and sets fill to (i+1) mod 3. Get is analogous. These steps may interleave.
(a) Initially only slot 0 is occupied and fill=1. For I show how two producers can both pass wait legally and lose an item. Compute final full and the number of live items.
(b) For II give two-thread deadlocks starting once empty and once full. Why can a condition wait be called while holding a lock?
(c) Give corrected producer and consumer orders fixing both defects. Explain why a thread can safely hold a resource reservation while waiting for m here.
提 预约只控制数量。第一问盯住两人读 fill 的时刻，第二问查查改变条件的人是否还能进入队列操作区。
Hint Distinguish admission from exclusive index access. If a holder blocks, can the thread that produces its event enter?

## q15-05 | Which reader releases the writer gate? | 3
A map cache admits concurrent readers and only one exclusive writer. Semaphores m,w and reader count n are used. W is wait, P is post and negative counts are allowed. Readers inspect the map between these two procedures. Writers enclose the update in W(w), P(w).
(a) Give three initial values and four missing operations. Why is an owner-only mutex unsuitable as a direct replacement for w?
(b) R1 enters, a writer arrives, R2 enters, R1 exits, R3 enters, R2 exits, R3 exits. Trace (n,w) and locate the writer's wake-up. If the writer holds w first, can the first reader issue P(m) before W(w)?
(c) With a continuous stream of readers, add one FIFO semaphore at admission to prevent writer starvation. How do existing readers depart?
提 用读者数从 0 变 1 和从 1 变 0 的两次边界确定谁操作 w。加入口排队后，再检查已入场的人是否还出得去。
Hint Watch the first and last reader transitions. Check that the exit path of current readers remains independent of the new admission gate.

## q15-06 | A table with seven philosophers | 2
Philosophers P0–P6 sit around seven chopsticks 0–6. Person p uses left p and right (p+1) mod 7. Use a semaphore per stick. None are held during thinking. Eating requires both, returned once each afterwards.
(a) Give initial values. With everyone taking left first, schedule a worst case, draw wait dependencies and give every signed count. Is deadlock inevitable in every execution?
(b) Only one person may reverse order. Choose the person who makes all acquisitions increasing by stick number. Prove no wait cycle of any length is possible.
(c) Under the change what is the maximum simultaneous eating population? Exhibit seats and sticks. Is eventual service guaranteed?
提 先找编号回绕的那一对。证明无环时沿等待边比较编号，计算人数上界后还要摆出能达到它的座位。
Hint Find the wraparound pair. Follow resource numbers around a supposed cycle. Give a feasible seating pattern meeting the upper bound.

## q15-07 | Remembering signals with a Zemaphore | 2
A Zemaphore uses shared mutex m, condition c and nonnegative available count v initialized to 0 before use. WaitCV releases m during sleep and holds it again on return. Signal wakes one under Mesa semantics.
(a) Complete the code. Execute two Zposts with no waiters, then three Zwaits by distinct threads. Trace v and sleepers. Compare using only a condition.
(b) Restart with v=0 and X asleep. A Zpost wakes X but newcomer Y locks first. Trace Y and X. What invariant could be broken by using if at A?
(c) With five sleepers and no posts, give the value here and in the signed classroom model. Where is waiting information kept?
提 先问许可由哪个变量保存，再看被通知的人重新拿到锁时手里还有没有许可。比较两种计数前先统一“负数”的含义。
Hint Identify persistent state. Re-evaluate it after Y takes the mutex. Determine whether waiters are represented in the counter or separately.

## q15-08 | Individually protected ticket accesses | 2
Of 60 reported concurrency bugs, 9 were deadlocks. Among the rest, 34 violated atomicity and 17 violated ordering. Every individual shared access below uses the same mutex, released after reading and acquired again for writing.
In I one ticket remains. Each of two sellers copies the balance into local n. If n is positive, it stores n−1 and issues one ticket.
In II main creates a printer thread before filling in the sole ticket's seat. The printer reads seat once and prints immediately. Initially seat is pending.
(a) What fractions of non-deadlock reports fall into each class? Can these proportions be asserted for all systems?
(b) Give a counterexample for I. Can the final balance detect the error? Classify and repair without locking during slow printing. Assume issuance succeeds.
(c) For II explain why even strictly sequential accesses can fail. Give a repair by reordering and a synchronization repair if the printer must be created first.
提 先选对统计分母。甲要保证检查和扣减一起生效，乙要表达发布完成才能读。分别写出一条合法但不符合业务要求的时间线。
Hint Pick the correct denominator. Test whether the check and decrement form one transaction and whether publication must precede printing.

## q15-09 | Choosing a transaction to roll back | 3
Objects U,V,W each have one exclusive lock. The call x.merge(y) locks x and calls an inner method that locks y before merging and releasing. Four transactions reach the state below. Waits have no timeout. Only the owner normally unlocks. Full transactional rollback is available at the stated cost of lost work.
(a) Draw the resource allocation and wait-for graphs. Identify cycle members. Why can a uniform calling convention still be unsafe?
(b) Match each of the four necessary conditions for deadlock. Which can be broken by preempting A on the CPU? Would a cycle suffice with interchangeable multiple instances?
(c) Choose a minimum-cost sufficient rollback and a feasible continuation. Compare with a full restart.
提 资源图里区别申请边与分配边，压成等待图后只在环内比较代价。环外排队的人即使退出也未必改变环。
Hint Distinguish request and assignment edges. Compare rollback costs among transactions whose release actually breaks the cycle.

## q15-10 | Two packers repeatedly backing off | 3
M requests scale a then labeler b. N uses the reverse order. There is one of each device. Both are required for a job and released on completion. Consider three changes.
(a) Enforce order a before b. Write N's revised sequence and name the deadlock condition broken. For a single shared counter what condition could an atomic lock-free update remove?
(b) An ideal batch request grants all or none. Alternatively all enter a gate g empty-handed, acquire devices one by one inside, release g to work and return devices without passing through g. Do both eliminate every partial hold while waiting? Explain why the gate works and give a cost.
(c) M uses the try protocol below and N swaps a and b. A busy try returns −1 immediately. Complete the failure path and construct an infinite execution with no completed jobs. Give a mitigation and its limitation.
提 区分拿齐后才放行和每人一次拿齐。画出两人同时失败、放手、再次抢到原来那一件的循环。
Hint Compare atomic batch allocation with serialized acquisition. Try keeping both retry loops in step across repeated rounds.

## q15-11 | Retrying a points update with CAS | 2
Shared x starts at 38. A subtracts 11, B adds 7 and C adds 4. Strong atomic CAS(addr,old,new) writes new and returns 1 only on equality with old. Otherwise it returns 0 without writing. Reads are atomic. Each thread supplies its own delta d to this code.
(a) All compute their first next. B tries, then A tries and immediately rereads and recomputes. C makes its first attempt and runs until success. Finally A completes. List expected value, proposed value, return and resulting x at each CAS.
(b) What if a failed thread refreshes old but keeps its stale next? Why would an unconditional TestAndSet returning the old value fail as a direct substitute?
(c) With a continuing stream of threads and no other changes to x, is this loop lock-free or wait-free? Justify.
提 在每个线程旁保留一对 old 和 next。CAS 失败没有写回，却说明在它读完之后别的更新已生效。
Hint Keep a private expected/proposed pair for each thread. On failure distinguish progress by some thread from a bound on this thread's attempts.

## q15-12 | Two concurrent pushes on a linked list | 2
Head points to K→M→null. Only insertions at the head occur and new nodes are distinct. Head loads and CAS are atomic. A successful CAS writes and returns 1. Failure leaves the pointer unchanged and returns 0. Q pushes X and R pushes Y using this flawed code.
(a) Both reach their first CAS. R succeeds first, then Q runs to completion. Draw the reachable chain after R succeeds, Q fails and Q succeeds on retry. Which node disappears? How can every CAS obey its specification?
(b) Write a correct retry loop. Show the comparisons and final chain for the same schedule. At what step does insertion take effect?
(c) Using only a mutex, write a short critical section. Can node allocation occur outside it?
提 从 head 开始按 next 逐个走。重试时比较基准变了，一并检查新节点原先指向谁。
Hint Trace reachability from head. When the expected pointer changes, inspect the successor link prepared from the previous snapshot.

## q15-13 | Scheduling around potential lock cycles | 3
A,B,C,D arrive together and need 8,5,6,4 ms respectively. Each of two CPUs executes one task at a time. There is one lock each of X,Y. Acquisition order is unknown. No task reacquires a held lock and there are no other dependencies. The conservative rule forbids overlapping execution intervals for two tasks that could each require both locks. Ignore switching and waiting costs in the schedule calculation.
(a) Why may A and C start together under plan I? Would pinning A and B to one CPU but permitting time slicing while holding locks suffice?
(b) Draw a shortest safe timeline for each plan and prove optimality. Compute mean utilization over both CPUs and the relative increase in makespan.
(c) What must be known in advance? Compare this approach with requiring X before Y and with detection followed by rollback.
提 给可能同时申请两把锁的任务画互斥边。下界既看并行总量，也看必须串行的那一组。画完再用总工作量验算。
Hint Compare the work bound with the sum of tasks that must be serialized. Construct a schedule meeting the stronger bound.

## q15-14 | Sharing a binding machine | 3
Kiosks A,B,C each submit one job to one FIFO worker. Two waiting places exclude the job being bound. A full waiting area requires immediate rejection. Otherwise each kiosk waits only for its own output. The idle worker should sleep. W and P are semaphore wait and post. Queue length can be read under the lock.
(a) Complete the algorithm with mutex semaphore m, jobs and one done[i] per request. Give initial values. Release the mutex before waiting for completion.
(b) A,B enqueue and signal before the worker starts. Compare C arriving before and after the worker removes A. In the latter case C has signaled, the worker has finished and signaled A but has not started the next wait, and A has not yet waited. Give jobs and done[A].
(c) Give a wrong-delivery example with a shared done. From what initial state could taking m before waiting for jobs deadlock?
提 分开记等待区人数、未被工人消费的任务通知和每个人自己的完成通知。工人一取走任务，那个座位就已经腾出。
Hint Keep separate counts for queue occupancy, pending work tokens and per-request completions. The active job no longer uses a waiting place.
