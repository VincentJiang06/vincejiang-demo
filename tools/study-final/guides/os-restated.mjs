import assert from 'node:assert/strict';
import {md} from './content.mjs';

// Retain the symbols, numbered blanks and data tables that determine the
// solution. State each task independently so a single card is sufficient.
const mm='A byte-addressed computer has 10-bit virtual and physical addresses and 1024 bytes of RAM.';
const replacement='A process has up to six data pages and four fixed local frames. Logical and physical addresses index bytes in 64 KiB spaces. Pages hold 1 KiB. The table describes the state just before time 260.';
const blocks='In this SSFS, each inode has two direct pointers and two parallel single-indirect pointers. A block holds 64 bytes. Each decimal pointer occupies 8 bytes. The tables give the example file and both index blocks.';
const texts={
  'f07-01':`Compare programs A and B. Assume both forks succeed, with parent PID 100 and child PID 101. INIT (PID 1) adopts orphans. Unless discussing scheduling caveats, assume the non-sleeping process completes within the sleep interval.
**Program A**
@1
**Program B**
@2
(1) Write the console output for A. (2) Do the same for B. (3) In which case is the child a zombie while the original parent is alive?`,
  'f04-01':`Complete BOX1 and BOX2 using close and dup to implement the following pipeline. Standard descriptors 0,1,2 start open. The two numbers in a pipe array are the read and write ends in that order.
@1
@3`,
  'f05-02':`The redrawn SFS tree gives the parent of each entry. Each directory occupies one 4 KiB block. Both inode number and block number are 0 for / and N for dirN. The allocation list assigns file1 through file10 inode numbers 21 through 30 respectively.
**(a)** Each record has a 20-byte name field and an integer inode number. List all name→inode pairs in blocks 0, 2, 8, 10 and 11. Include . for the current directory and .. for its parent, with the root as its own parent.
**(b)** Start at /. Trace the inodes and directory blocks needed to obtain the inode number for /dir2/dir4/dir8/dir12/file8. End the trace with the number found. The paper's example ends in 11 for file1, which conflicts with the allocation list. Use the list.`,
  'f14-01':`TestAndSet(address, value) atomically writes value at address and returns the previous contents. Consider this lock.
@1
(a) Can two processes be in the critical section at once? (b) Justify mutual exclusion or show where it fails and give a correct lock.`,
  'f14-02':`Inspect the following bounded-buffer implementation. The variables, synchronization objects and API calls are initialized and defined correctly. Identify every synchronization error and show the corrections.
@1
For reference, these two operations are correct.
@2`,
  'f03-02':`The table uses fixed buckets, each containing a linked list. Many readers may hold the same bucket lock simultaneously. Writers require exclusive access. Use a read lock for lookup and a write lock for insert and delete. A separate global mutex protects changes to the shared element count. Lookup does not change the count.
@1
Fill Code1 through Code12 with one call each from the list. Assume setup succeeds and the hash function is provided. On allocation failure the omitted code releases the bucket lock.
@2
@3`,
  'f08-01':`Jobs 1, 2 and 3 arrive at times 0, 30 and 30 and need 60, 40 and 20 units of CPU time respectively. Every dispatch, even the first, requires 4 units for selection and 6 for switching. Selection, switching and job execution cannot overlap.
(a) [5 points] Find the average job completion time from arrival under nonpreemptive shortest job first.
(b) [5 points] Repeat under shortest remaining time first. In a tie prefer the earlier arrival.`,
  'f08-02':`Use stride scheduling with constant 1200 and tickets (20,30,40) for X,Y,Z. Fill the first ten dispatches, recording the pass values **before** execution. Passes start at zero and ties favor X over Y over Z.
@1`,
  'f10-02':mm+' A flat page table uses 2 bytes per entry and pages are 16 bytes. How many bytes does this table require?',
  'f10-01':mm+' An upward-growing heap has base 50 and length 45. Which offsets in 10,30,44,46,60 fault? For physical addresses 55,60,80 find the corresponding virtual offsets within the heap.',
  'f11-01':mm+` A directory has four slots and each allocated second-level table has eight. A dash marks an empty slot. The numbers in the directory and tables are page frame numbers.
@1
@2
(i) [3 points] Give the widths of the directory index, table index and byte offset.
(ii) [3 points] Find the page size and the total number of bytes of entries in the directory and its page tables. Every entry takes 2 bytes.
(iii) [6 points] Write each address in binary and give its physical address. Write x where translation fails.
@3`,
  'f09-02':replacement+`
@1
Write the virtual page number and byte offset for logical address 0x0EF4 in decimal.`,
  'f12-01':replacement+`
@1
(b) [6 points] At time 260, page 4 is needed. Under FIFO give the victim frame and the new load time.
(c) [8 points] Restart from the given state and request page 6 instead, using the identifier as printed. The CLOCK hand starts at frame 5, moving around 1 → 3 → 5 → 8 → 1. Give the victim frame and the next hand position.`,
  'f00-01':'Define an operating system and give a concrete example of a task it performs.',
  'f01-01':`Which is not a privileged instruction?
- A. Load from memory.
- B. Change the CPU mode bit directly.
- C. Halt the processor.
- D. Access an I/O device directly.`,
  'f09-01':'Explain two benefits of virtual memory over requiring applications to use physical addresses directly.',
  'f04-02':`In the classic Unix inode model, select the false statement.
- A. Processes have separate descriptor tables.
- B. An inode directly lists the location of every data block of a file.
- C. An inode holds metadata, with the actual file contents in data blocks.
- D. Two descriptors in one process can refer to the same open file description.`,
  'f05-01':blocks+`
@1
@2
(a) [2 points] Choose the SSFS layout from low to high addresses. S = superblock, I = inode bitmap, D = data bitmap, T = inode table, R = data region.
- A. I–D–S–T–R
- B. I–T–S–D–R
- C. S–T–I–D–R
- D. S–I–D–T–R
(b) [2 points] Find the maximum file size.
(c) [2 points] Find the starting byte offset of block 145 within this file.
(d) [2 points] The superblock and both bitmaps each occupy 2 KiB. How many inodes can the inode bitmap track?`,
  'f06-02':blocks+`
@1
@2
For each read_t request list the disk blocks carrying file bytes, in order. Exclude pointer blocks. The inode number identifies this file, buf1 is the destination, and offset and count are in bytes. The first two rows are examples.
@3`,
  'f03-01':`Several threads call List_Push_Front on the same list. State the faulty line number, explain the error and give a fix.
@1`,
  'f12-02':`Start with three empty frames. Each column below is one reference. The FIFO example shows the required form of the answer.
@1
(i) [6 points] Fill in the frame contents under CLOCK. Start at frame 1, moving down and wrapping to the top.
@2
(ii) [3 points] Start again from empty frames and use least recently used replacement.
@3`,
  'f11-02':`A 64-bit machine exposes a 256 TiB virtual address space indexed by bytes. Use binary units (1 TiB = 1024 GiB). Each part is worth one point.
(i) Show that the effective virtual address has 48 bits.
Use 4 KiB pages and 64-bit entries for the remaining parts.
(ii) How wide is the byte offset? (iii) How many bits identify the virtual page in the translation? (iv) How many bits are left for control in a page table entry? State any address-width assumption.
(v) Without demand paging, find the size of a flat page table per process in GiB.
(vi) Still without demand paging, how many levels does the usual hierarchy need for its root table to fit in a single 4 KiB frame?`
};
export function restate(id,source){
  const parts=Array.from(source.children).filter(x=>x.localName==='pre'||x.localName==='div');
  assert(Object.hasOwn(texts,id),id);
  return texts[id].split(/^@(\d+)$/m).map((fragment,i)=>{
    if(!(i%2))return md(fragment);
    const item=parts[+fragment-1];
    assert(item,id+' missing code or table '+fragment);
    return item.outerHTML;
  }).join('');
}
