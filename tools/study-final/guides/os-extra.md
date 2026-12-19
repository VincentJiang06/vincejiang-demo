## Sp00-2 | 00 | 条件辨析 | 2 | 8 | 数据采集器应在哪一层做隔离 | Isolating a recorder and delivering its updates | F25b-6 | 5
Station P needs a different kernel from its host. Station Q only needs an isolated process view and low startup cost. Both send one batch result and periodic positions. Old positions expire after 50 ms and later positions are independently decodable.
(a) Choose a VM or an ordinary container for each station. Explain the kernel boundary. (b) Choose between a reliable byte stream and UDP for the two types of data. Suppose TCP next expects byte 400 but receives 500–599. What cumulative ACK can it send before and after 400–499 arrives, assuming the later bytes are buffered?
中 P 站需要与宿主不同的内核，Q 站只需隔离进程视图并尽快启动。两站都要发一次批处理结果和定期更新的位置。旧位置 50 ms 后失效，新位置能单独解码。
(a) 分别选虚拟机或普通容器，说明内核边界。(b) 批结果和位置更新各选可靠字节流或 UDP 并解释。若 TCP 正等字节 400 却先收到 500–599，将后段缓存，补齐 400–499 前后累计 ACK 各是多少？
提 决定部署方式看内核需求。决定传输方式看延迟以后旧数据还有没有价值。ACK 指连续前缀之后的第一字节。
Hint Check kernel ownership and the value of late data separately. An ACK names the first byte missing from the contiguous prefix.
图 P 要换内核 → 虚拟机 → Q 接受宿主内核 → 容器
图 当前缺 400 → 缓存 500–599，ACK 400 → 收到 400–499，ACK 600
解 **(a)** P 选带客户内核的虚拟机，普通容器仍进入宿主内核，无法满足 P 的内核要求。Q 可共享宿主内核并隔离进程等视图，省下逐个启动客户内核的时间。
**(b)** 批结果需要完整送达，适合可靠字节流并由应用定义消息边界。独立位置更新允许丢过时消息，可以用 UDP 加时间戳、序号与应用层限速，让新状态绕过过期的旧包。TCP 在缺 400 时仍累计确认 400；400–499 到达后已经连续到 599，于是确认 600。
EN (a) P needs a VM with its own guest kernel. Q can share the host kernel via a container. (b) Use a framed reliable stream for a complete batch result. Timed, independently decodable updates may use UDP with application sequencing and rate control. The cumulative ACK stays at 400 and then jumps to 600.

## Sp03-4 | 03 | 边界检查 | 2 | 10 | 一行文本最多能存几个字符 | Validating a fixed-size input buffer | | 3
A line reader should accept at most 15 non-newline ASCII characters. It has `char label[16]` and must reject longer lines without leaving characters for the next read. Input is text without embedded zero bytes. A last line may end at EOF.
(a) Explain how much room must be reserved for the terminator. Why is a missing newline after a bounded read inconclusive? (b) Give a safe algorithm for blank, 15-character, 16-character and EOF cases. (c) Four memory bytes in increasing address order are 34 12 00 00 in hex. What unsigned 32-bit value do they encode in little-endian order?
中 行输入器使用 `char label[16]`，应允许至多 15 个换行以外的 ASCII 字符，过长则拒绝并消耗本行余下字符。文本不含内嵌零字节，末行允许直接以 EOF 结束。
(a) 需要给终止符留多少空间？一次有界读取后没有换行，为什么还不能判定过长？(b) 给出安全方案，检查空行、15 字符、16 字符和 EOF。(c) 按地址递增的四个十六进制字节是 34 12 00 00，按小端解释成无符号 32 位整数是多少？
提 把“读到第 15 个正文字符”和“证实还有第 16 个正文字符”区分开。可以逐字节读，同时记录本行是否已超长。
Hint An exact-fit line may place its newline just beyond a bounded read. Consume through the delimiter even when the candidate has already been rejected.
图 16 个位置 → 最多 15 个正文字符 → 保留结尾 0
图 15 个后接换行或 EOF → 接受 → 出现第 16 个正文字符 → 标记拒绝并读完本行
解 **(a)** C 字符串最后要占 1 B 放 `'\0'`，所以 16 B 可存 15 个 ASCII 正文字符。即使 `fgets(label,sizeof label,stdin)` 只返回 15 个普通字符，下一字节仍可能正好是换行、EOF 或第 16 个正文字符，需要再判断。
**(b)** 一种简单实现把“继续消费输入”和“还能写进数组”分开。以下函数返回 1 表示接收，0 表示无新行，−1 表示拒绝或读取出错。
~~~c
int read_label(char label[16]) {
    int c, over = 0;
    size_t n = 0;
    while ((c = getchar()) != EOF && c != '\n') {
        if (n < 15) label[n++] = (char)c;
        else over = 1;
    }
    label[n] = '\0';
    if (over || ferror(stdin)) {
        label[0] = '\0';
        return -1;
    }
    return (c == EOF && n == 0) ? 0 : 1;
}
~~~
空行读到换行并留下空串，15 个字符后恰好在下标 15 写终止符。第 16 个开始只标记超长，循环仍消耗到行末。直接 EOF 且本轮没读到字符时无新行，已有合法短行则接受。
**(c)** 小端低地址放低有效字节。$0x34+0x12\times256=52+18\times256=4660$。字节顺序决定数值解释，不改变数组容量。
EN Reserve one byte for the null terminator. Fifteen ordinary characters may be followed by a newline, EOF or another character. Read until newline or EOF, store only the first fifteen, and flag any excess while still draining the line. Terminate at the stored length, reject flagged or erroneous reads, accept a blank newline and an exact fit, and treat immediate EOF as no record. A final nonempty short line at EOF is valid. The little-endian value is 0x00001234, or 4660.

## Sp03-5 | 03 | 同步设计 | 3 | 9 | 两个桶能否共用一个计数器 | Coordinating a bucket list with a global counter | f03-02 | 7
A map has fixed buckets, each with a read/write lock. A single total counts all keys. Lookup returns a copy. Insert rejects duplicates, and removal may miss. No operation spans buckets except updating total. Nodes are allocated privately before publication and the total has a separate mutex.
(a) Give a lock protocol for successful and unsuccessful paths. (b) Starting at total=12, show a lost increment when different bucket writers protect only their own lists. (c) Why is returning a node pointer after unlocking risky?
中 固定桶哈希表每桶有读写锁，跨桶共享的 total 另有互斥锁。查找只返回值副本，插入拒绝重复键，删除可能找不到。除更新 total 外，一次操作只动一个桶。新节点可先私下分配。
(a) 设计成功和失败路径的加解锁协议。(b) total 初始 12，构造两个不同桶的写者各自只锁本桶而丢失一次计数的交错。(c) 解释查找为何不宜在放锁后直接交出内部节点地址。
提 把每次返回路径最后还持有的锁列出来。不同桶的写锁并不约束另一个桶上的指令。
Hint Track ownership at every return. Ask which lock is common to writers of different buckets and how long a node stays live.
图 桶 A 写锁和桶 B 写锁可并存 → 两人都读 12 → 两人都写 13
图 先取桶写锁 → 确认真的改变键集合 → 短暂保护 total → 先释放计数锁再释放桶锁
解 (a) 查找拿本桶读锁，在锁内复制值，命中和未命中都释放。插入先分配候选节点，失败就直接结束。取桶写锁后必须在锁内核对重复键，重复则解锁并回收私有候选。成功时链接节点，再取计数锁做 total++，先释放计数锁，随后释放桶锁。删除同样先锁桶，未找到只放桶锁，找到则摘链、回收并受计数锁保护地减一，按反序释放。
(b) 两个写者在不同桶里各插入一个新键，再都把 12 读入寄存器，各加 1，最终相继写回 13。实际应为 14。相同计数锁使后一次读取发生在第一次写回之后。
(c) 一旦查找放锁，删除线程可以回收节点。即使刚才读到的地址还在，目标对象的生命周期也可能结束。复制独立的值，或另用明确的生命周期协议，才能在解锁后继续使用。
EN Use a bucket read lock until the returned value has been copied, releasing on hit or miss. Take a bucket write lock before testing membership and modifying links. Only successful changes acquire the count mutex inside that lock. Release in reverse order. Free an unused private candidate on rejection. Distinct bucket locks permit both writers to read 12 and both store 13 instead of 14. A pointer returned after unlocking could dangle after removal.

## Sp04-6 | 04 | 文件接口 | 2 | 7 | 同一 inode 的三个描述符 | Three descriptors and two independent offsets | f04-02 | 2
A process opens a 40-byte regular file twice, receiving a and b, then creates c=dup(a). Starting at offset zero, it reads 9 bytes on c and 4 on b, closes a and reads 3 more bytes on c. No other access occurs.
(a) How many inode objects and open file descriptions are involved before close? (b) Give final offsets and explain why c remains usable. (c) Would reopening the same path necessarily select the old inode if another process replaced the name meanwhile?
中 对同一个 40 B 普通文件独立 open 两次得到 a 和 b，再用 dup(a) 得到 c。都从 0 开始，先用 c 读 9 B，用 b 读 4 B，关闭 a 后再用 c 读 3 B。无其他访问。问初始有几个文件对象和打开记录、最后偏移量如何，以及路径若被别人替换后重新打开是否仍指向旧文件。
提 给每一次 open 画一份进度记录。dup 只新增引用，close 只减掉指定的那个引用。
Hint Draw a new offset for each open. Dup adds a reference to an existing description. Track the path separately.
图 a、c 共用打开记录 X → 读 9 → 关闭 a → c 再读 3，X 到 12
图 b 独用记录 Y → 读 4 后仍在 4 → X、Y 指同一原 inode
解 关闭前有三个描述符、两份打开记录、一个原 inode。X 上第一次读把偏移推进到 9，关闭 a 后 c 仍持有 X 的引用，继续读到 12。Y 只读一次，偏移为 4。若路径被替换，后续 open 重新查目录，可以取得另一个 inode，已打开的描述符仍引用原对象。
EN Initially there are three descriptors, two open file descriptions and one underlying inode. The shared offset for a and c advances to 9 then 12. Closing a leaves c live. The independent offset of b is 4. A later path lookup may resolve to a replacement inode while existing descriptions retain the original file.

## Sp05-9 | 05 | 文件系统 | 2 | 8 | 文件长度和簇链能否相互印证 | Checking a directory length against a FAT chain | F24b-3 | 15
A simplified FAT uses 1 KiB clusters. E denotes end of chain. File X starts at 8 with length 2,330 bytes. Current entries are 8→3, 3→12, 12→E, 9→7 and 7→E.
(a) List the chain, unused tail space and the location of file byte offset 2,100. (b) If a separate directory entry Y claims 1,200 bytes starting at 3, can both claims describe independent files with exclusive cluster ownership? (c) Explain why a data-cluster address is independent of the disk's physical geometry.
中 简化 FAT 每簇 1 KiB，E 为链尾。X 长 2330 B，起始簇 8。表项为 8→3、3→12、12→E、9→7、7→E。
(a) 求簇链、尾部空闲字节和文件偏移 2100 的位置。(b) 若另有独立文件 Y 声称占 1200 B 且从簇 3 开始，两者能否各自独占所需簇？(c) 为什么簇的位置无须依赖设备的真实盘面几何？
提 把链中第几簇和辅助表给出的真实簇号分成两列。用文件长度检查所需簇数，再求两条链的交集。
Hint Count positions along a chain starting at zero. Compare the sets of allocated clusters and account for the last partial cluster.
图 X 第 0、1、2 簇 → 8、3、12 → 文件偏移 2100 落在簇 12 的第 52 字节偏移
图 Y 也经过 3、12 → 与 X 的后两簇冲突
解 (a) 链为 8→3→12，容量 $3\times1024=3072$ B，末簇没用的部分有 $3072-2330=742$ B。把偏移拆成 $2100=2\times1024+52$，在从 0 算的第 2 簇即簇 12 内，偏移 52。
(b) Y 需 $\lceil1200/1024\rceil=2$ 簇，实际会走 3→12。它单独看长度足够，但与 X 重叠，违反独占条件。知道两条链同样到达 E 不能证明它们互不重叠。
(c) 文件系统可以把簇号映成一段逻辑块号。设备控制器再完成物理定位，文件系统无需知道实际柱面、磁头或闪存布局。
EN X uses 8→3→12 and leaves $3072-2330=742$ bytes of slack. Offset 2100 is 52 bytes into cluster 12. Y would consume clusters 3 and 12, conflicting with X. Logical blocks are exposed by the storage device independently of physical geometry.

## Sp06-6 | 06 | 跨块读取 | 2 | 8 | 一次跨块读取会发几次设备请求 | From file ranges to device requests | f06-02 | 7
The file system uses 2 KiB blocks and the disk uses 512-byte sectors numbered from zero. File logical blocks 0–4 are stored in disk blocks 3,4,11,12,16. Each disk block starts on a block boundary relative to sector 0. The caller requests 4,100 bytes at offset 2,046, all within the file. The inode and index are cached.
(a) List the logical and disk blocks and the number of requested bytes in each. (b) Assume all touched blocks must be read in full. Merge physically adjacent blocks into maximal requests. Give sector numbers and total transferred bytes. What changes if disk block 4 is cached?
中 每个文件系统块为 2 KiB，由 4 个 512 B 扇区组成。盘块和扇区均从 0 开始，按块边界对齐。文件逻辑块 0–4 分别在盘块 3、4、11、12、16。从 2046 读 4100 B，范围均在文件内。inode 与索引已缓存。
(a) 列出所需逻辑块、盘块和各块提供的字节数。(b) 假设整块调入，物理连续的块尽量合并，求扇区范围与传输总量。若块 4 已缓存又怎样？
提 最后一个字节是起点加长度减一。合并前按盘块号检查相邻关系。应用取走的字节不一定填满首尾块。
Hint Compute the last included byte, map logical to disk blocks, then merge by disk adjacency. Count whole-block transfer separately.
图 字节 2046–6145 → 逻辑 0、1、2、3 → 盘块 3、4、11、12
图 3 和 4 合并 → 扇区 12–19 → 11 和 12 合并 → 扇区 44–51
解 (a) 末字节 $2046+4100-1=6145$。把首尾分别除以 2048 向下取整，得到逻辑块 0 和 3。依次取盘块 3 的末 2 B、盘块 4 和 11 的全部、盘块 12 的前 2 B。共 $2+2048+2048+2=4100$ B。
(b) 盘块 $b$ 对应扇区 $4b$ 至 $4b+3$。两段最大连续请求分别为 12–19 和 44–51，合计 16 个扇区，8192 B。若盘块 4 已缓存，第一段缩成 12–15，另一段不变，共 6144 B，仍为两次请求。用户实际拿到的始终是 4100 B。
EN Bytes 2046–6145 touch logical blocks 0–3 and disk blocks 3,4,11,12, contributing 2,2048,2048,2 bytes. Read sectors 12–19 and 44–51 for 8192 bytes. With block 4 cached, request 12–15 and 44–51 for 6144 bytes. The delivered byte count is unchanged.

## Sp09-4 | 09 | 地址计算 | 1 | 5 | 为什么十六进制不能直接切三位 | Address decomposition at a non-nibble boundary | f09-02 | 9
A system uses 16-bit byte addresses and 2 KiB pages. For virtual address 0x2B71 give the virtual page number and offset in decimal. At what next address does the virtual page number change? Would a different page-frame mapping change the offset?
中 虚拟地址为 16 位，按字节编址，页长 2 KiB。把 0x2B71 拆成十进制虚页号与页内偏移。向后到哪个地址才进入下一页？换了物理页框后偏移是否改变？
提 一位十六进制表示 4 个二进制位。先计算页长对应的位数，再判断能否直接按十六进制位切开。
Hint Compute the number of offset bits before cutting hexadecimal digits. The boundary is a multiple of the page size.
图 地址 0x2B71 → 0x2800 加 0x371 → 第 5 页内偏移 881 → 下一页 0x3000
解 页长 $2048=2^{11}$ B，因此低 11 位才是页内偏移。0x2B71 是 11121，满足 $11121=5\times2048+881$，虚页号为 5、偏移为 881。下一页从 $(5+1)\times2048=12288=0x3000$ 开始。改映射只改页框号，同一页内的相对位置不变。直接拿最后三位十六进制会取到 12 位，把页号的一位混进来。
EN Eleven bits are needed for the offset. The address is 11121, or $5(2048)+881$, so VPN=5 and offset=881. The next page begins at 0x3000. Remapping changes the frame but preserves the offset.

## Sp10-7 | 10 | 地址计算 | 2 | 7 | 大页面省了多少页表空间 | How page size changes a flat table | f10-02 | 6
An 18-bit byte-addressed process has a full single-level page table with 4-byte PTEs. Compare 256-byte pages with 1 KiB pages. Calculate page and offset bits, table bytes and the internal waste of one isolated 1,025-byte object allocated in whole pages. Ignore all other overheads.
中 进程采用 18 位字节地址，单级页表完整分配，每项 4 B。页长分别为 256 B 和 1 KiB。比较虚页号与偏移位数、平表字节数，以及一个单独按整页分配的 1025 B 对象造成的页内浪费。忽略其余开销。
提 页表为整个虚拟空间编号，对象只按自己需要的页数向上取整。两种运算的分子不同。
Hint Count table entries over the entire virtual space. Round the object's own length up separately.
图 256 B 页 → 10 位页号 → 4096 B 页表 → 对象占 5 页
图 1 KiB 页 → 8 位页号 → 1024 B 页表 → 对象占 2 页
解 页长为 $2^d$ B 时，低 $d$ 位是偏移，余下 $18-d$ 位选虚页。平表有 $2^{18-d}$ 项。对象占用的整页容量是 $\lceil1025/2^d\rceil2^d$，减去正文才得到浪费。
|页长|页号、偏移|表项数|页表字节|对象内碎片|
|---|---|---|---|---|
|256 B|10、8|1024|4096|$5\times256-1025=255$ B|
|1024 B|8、10|256|1024|$2\times1024-1025=1023$ B|
页长增为四倍，页表节省 3072 B，这个对象的页内浪费却增加 768 B。换一个对象长度，内碎片差值也可能改变。
EN With 256-byte pages the split is 10/8 and the table occupies 4096 bytes. Five pages leave 255 bytes unused. With 1 KiB pages the split is 8/10, the table occupies 1024 bytes, and two pages leave 1023 bytes unused. The table saving is 3072 bytes at the cost of 768 extra unused bytes in this allocation.
