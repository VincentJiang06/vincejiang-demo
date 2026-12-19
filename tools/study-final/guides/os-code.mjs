import {md} from './content.mjs';
import {demo,figure} from './render.mjs';
import {arrow,banner,box,frame,grid,svg,text} from './draw.mjs';

const C=s=>'~~~c\n'+s+'\n~~~';
const cv=`struct rwlock {
    pthread_mutex_t mutex;
    pthread_cond_t reader_cond, writer_cond;
    int readers, waiting_readers, writers, waiting_writers;
};
void rwlock_read_lock(struct rwlock *rwl) {
    pthread_mutex_lock(&rwl->mutex);
    rwl->waiting_readers++;
    /* 1 */
    rwl->waiting_readers--;
    rwl->readers++;
    pthread_mutex_unlock(&rwl->mutex);
}
void rwlock_write_lock(struct rwlock *rwl) {
    pthread_mutex_lock(&rwl->mutex);
    rwl->waiting_writers++;
    /* 2 */
    rwl->waiting_writers--;
    rwl->writers++;
    pthread_mutex_unlock(&rwl->mutex);
}
void rwlock_read_unlock(struct rwlock *rwl) {
    pthread_mutex_lock(&rwl->mutex);
    rwl->readers--;
    /* 3 */
    /* 4 */
    pthread_mutex_unlock(&rwl->mutex);
}
void rwlock_write_unlock(struct rwlock *rwl) {
    pthread_mutex_lock(&rwl->mutex);
    rwl->writers--;
    /* 5 */
    /* 6 */
    pthread_mutex_unlock(&rwl->mutex);
}`;
function readerWriter(old){
  const cap=old?3:5,series=old?'F21a':'F23b',num=old?'6':'2',id=series+'-'+num;
  const code=C(`/* 1 */
while (rwl->writers || rwl->waiting_writers ||
       rwl->readers >= ${cap})
    pthread_cond_wait(&rwl->reader_cond, &rwl->mutex);

/* 2 */
while (rwl->writers || rwl->readers)
    pthread_cond_wait(&rwl->writer_cond, &rwl->mutex);

/* 3 */
if (!rwl->readers && rwl->waiting_writers)
    pthread_cond_signal(&rwl->writer_cond);

/* 4 */
if (!rwl->waiting_writers && rwl->waiting_readers)
    pthread_cond_signal(&rwl->reader_cond);

/* 5 */
if (rwl->waiting_writers)
    pthread_cond_signal(&rwl->writer_cond);

/* 6 */
if (!rwl->waiting_writers && rwl->waiting_readers)
    pthread_cond_signal(&rwl->reader_cond);`);
  const stages=[
    ['读满',cap,0,1,0,'再来的读者 R 等待空位','已有 '+cap+' 名活跃读者。新读者已登记在等待数中，还没有计入活跃数。'],
    ['写者到达',cap,0,1,1,'写者 W 等最后一名读者离开','W 在检查可否进入前先登记。排队中的 W 已足以阻止 R 加入。'],
    ['空出一席',cap-1,0,1,1,'有空位，仍不让 R 插队','一人读完，仍有读者在读，写者不能进。排队写者存在，读者也不能进。'],
    ['最后一人读完',0,0,1,1,'区域 3 只通知写者 W','最后一名读者将活跃读者数减到 0。通知后 W 还要拿回互斥锁，才能把自己的等待数转移到活跃数。'],
    ['W 开始写',0,1,1,0,'写者独占，读者继续等待','此刻没有排队写者，仍有一个活跃写者。读者条件中的两个写者计数缺一不可。'],
    ['W 写完',0,0,1,0,'区域 6 通知一个读者','这里没有第二名写者排队。R 在锁内复查三个条件，随后把活跃读者数由 0 加到 1。']
  ];
  const graph=demo({title:'读者有空位，为什么还要等',frames:stages.map(([name,r,w,qr,qw,tip,why],i)=>{
    const W=482/cap;
    let art=box(124,48,206,49,'读者席位','input',19);
    for(let k=0;k<cap;k++)art+=box(283+W*(k+.5),48,W-8,49,k<r?'读 '+(k+1):w?'禁入':'空',k<r?'link':w?'trial':'quiet',18);
    art+=grid([['活动读者','活动写者','排队读者','排队写者'],[r,w,qr,qw]],19,96,[190,190,190,190],46,
      (a,b)=>!a?'input':b===3&&qw?'trial':b===1&&w?'trial':b===2&&i===5?'focus':'quiet',18);
    return frame(name,svg(name,art+banner(tip,227),264),why);
  })},'rw-'+id);
  return {id,series,num,lec:'15',ref:'q15-05',link:7,type:'条件变量',points:old?20:24,difficulty:3,
    title:'写者优先，最多 '+cap+' 名读者并行',en:'Writer preference with a limit of '+cap+' readers',graph,
    ask:md(`Complete the six numbered sections of this POSIX readers–writer lock. All counters start at zero, and the mutex and both condition variables are initialized. A writer is exclusive. At most ${cap} readers may be inside, and a queued writer blocks new readers.
Use sections 1 and 2 to wait for read and write admission. After a reader leaves, notify one queued writer if this was the last reader (3), or one queued reader if there is no writer waiting (4). When a writer leaves, notify one waiting writer if possible (5), otherwise one waiting reader (6).
${C(cv)}`),
    zh:md(`四个计数均从 0 开始，互斥锁和两个条件变量已经初始化。写者独占，读者最多 ${cap} 人并行，只要有人排队写，后来者就不能再进来读。
填写读、写加锁时的等待逻辑 1、2。释放读锁时，最后一名读者负责叫醒一名排队写者（3），没有写者排队则通知一名等待读者（4）。释放写锁时也只通知一名，先看写者（5），再看读者（6）。${old?'卷首文字只提到区域 1–5，代码还列出了区域 6，这里六处都填。':''}`),
    hint:md('活跃计数回答谁正在占用，等待计数回答谁有优先权。写者登记后已经算在等待数里，别让它等自己。'),
    hintEn:md('Distinguish occupancy from preference. A writer has already counted itself among the waiters.'),
    solution:md(`**1、2 先写出谁能进。** 读者要同时满足三件事，没人写、没人排队写、活跃读者少于 ${cap}。等待条件是把三项逐个取反再用或连接。写者只检查两项活跃数，因为它在区域 2 之前已给等待写者数加了 1。若再要求没有写者排队，连唯一的写者都在等自己。
**3、4 看读者刚释放的是什么。** 读者从 ${cap} 人减为 ${cap-1} 人，只放出一个读者席位，写者仍进不去。减到 0 才能叫写者。在两种情形下，只要写者队列为空，都可以叫一名读者。
**5、6 看有没有写者接班。** 写者独占，离开后两项活跃计数必然全为零。等待写者数大于零就通知写者，否则看读者队列。两处判断互斥，整个判断都在持有 mutex 时完成。
${code}
**通知后还要复查。** wait 会原子地释放互斥锁并睡眠，返回前重新取得锁。在这段时间里，别的线程可以先改掉计数。while 能让此刻已经不符合条件的线程再次睡下。这里遵循每次只通知一人的要求，在写者连续到达时不保证读者不会饥饿。
${old?'[2023T2 Q2](#F23b-2) 把上限改成了 5。':'[2021T1 Q6](#F21a-6) 的上限为 3。'} 上限只改变区域 1，其他五段逻辑相同。`),
    english:md(`Section 1 checks the active writer, queued writers and the reader limit. In section 2 the writer waits only for active users to leave. Counting waiting writers there would make it wait for itself. Each wait returns with the same mutex held, so the predicate can be checked again.
${code}
Only the last reader can enable a writer. A departing writer already has exclusive access. In either release path, a queued writer takes precedence over a waiting reader. The policy limits reader concurrency but gives no starvation bound for readers.`)};
}

function pipePair(old,grep=false){
  const series=grep?'F23a':old?'F21a':'F22a',num=grep?'2':'1',id=series+'-'+num;
  const first=grep?'egrep os mytext':old?'ls -l':'cat mytext',last=(grep||old)?'wc -l':'wc',file=grep?'myfile':old?'result':'myfile1';
  const cmd=first+' | '+last+' > '+file;
  const code=C(`// 1
close(1);
dup(p1_fd[1]);

// 2
close(0);
dup(p1_fd[0]);
close(1);
dup(fd);`);
  const codeAsk=C(`int p1_fd[2];
pipe(p1_fd);
int fd = open("${file}", O_CREAT|O_WRONLY|O_TRUNC, 00644);
if (fork() > 0) {
    /* 1 */
    close(p1_fd[0]); close(p1_fd[1]); close(fd);
    // exec ${(old||grep)?first:'cat mytest'}
} else {
    /* 2 */
    close(p1_fd[0]); close(p1_fd[1]); close(fd);
    // exec ${last}
}`);
  const title='让 '+last+' 从管道读，写到 '+file;
  const art=box(105,60,176,65,[first,'stdout = 1'],'input',18)+arrow(194,60,239,60,'link')+
    box(314,60,146,65,['p1_fd[1]','写端'],'link',17)+arrow(389,60,425,60,'link')+
    box(499,60,146,65,['p1_fd[0]','读端'],'link',17)+arrow(574,60,608,60,'link')+
    box(696,60,168,65,[last,'stdin = 0'],'focus',18)+arrow(696,94,696,136,'focus')+
    box(696,171,168,65,['stdout = 1',file],'focus',18)+
    box(294,171,544,60,'两边都关闭原始管端，保留 0、1 上的副本','quiet',18);
  return {id,series,num,lec:'04',ref:'q04-02',link:5,type:'管道重定向',points:grep?5:10,difficulty:2,title,en:'Redirecting '+last+' into '+file,graph:figure(title,svg(cmd,art,226)),
    ask:md('Complete sections 1 and 2 with close and dup to implement the following command. Descriptors 0, 1 and 2 were open before pipe and open. The read end is p1_fd[0] and the write end is p1_fd[1]. Assume successful calls.'+
      '\n~~~sh\n'+cmd+'\n~~~\n'+codeAsk+((old||grep)?'':'\nThe printed argument list uses mytest. Address this difference as well.')),
    zh:md('按上面的命令完成两个进程中的空白。创建管道与文件前标准描述符均已占用。管道下标 0 读、1 写，所有调用成功。两个进程都会在换入新程序前关闭所有原始描述符，只用 close 与 dup 安排输入输出。'+
      (grep?'左侧由 egrep 选择 mytext 中含有 os 的行，右侧由 wc 计数。':old?'题面称有八处，实际程序只出现区域 1 和 2。':'命令中的 mytext 与给定参数表里的 mytest 拼写不同。')),
    hint:md('dup 把副本放进最小的空闲描述符。若同时关掉 0 和 1，第一次 dup 会去哪一格？'),
    hintEn:md('Free one target at a time. Which descriptor would dup allocate first if both 0 and 1 were free?'),
    solution:md(`**先对照命令。** 左端 ${first} 的输出接管道，右端 ${last} 有两个变化，输入来自管道，输出进入文件 ${file}。所以左边改一次，右边改两次。原始 fd 指向文件，不能把这个文件接到左端，否则计数程序读不到输入。
${code}
**按编号检查每个副本。** 左端 0 仍然占用，释放 1 后只可能复制到 1。右端先腾出 0，接好读端，再腾出 1，接好文件。两边各有独立的描述符表，关掉右边的 1 不会切断左边的输出。
**再检查 EOF。** 关闭原始编号不影响已经复制到标准描述符的引用。等左端退出，管道不再有写端，右端读完已有数据就能看见 EOF。若右端忘关继承来的写端，就可能一直等自己的写端关闭。
${grep?'egrep 输出的是匹配的整行。即使同一行里出现两次 os，也只产生一行输出。若匹配发生在第 1、3 行，右端将行数 2 写进 myfile。见 [2021T1 Q1](#F21a-1) 的另一种数据源。':old?'文件在运行 ls 前已经创建，因此它可能也出现在列出的目录里。wc -l 数收到的换行符，不能直接当成目录项数。[2022T1 Q1](#F22a-1) 换了命令，三处接线相同。':'两处代码只能改变描述符。要读取命令指定的 mytext，还须把第一个参数表中的 mytest 改成 mytext。这里的 wc 没带 -l，会打印行、词和字节三项计数。可与 [2021T1 Q1](#F21a-1) 对照。'}`),
    english:md(`The first process sends descriptor 1 to the write end. The second receives from the read end on descriptor 0 and sends descriptor 1 to the open file.
${code}
With one target freed at a time, dup allocates exactly the desired descriptor. Closing the originals removes the reader’s inherited writer reference so that EOF is possible after the producer exits.${(old||grep)?'':' Also replace mytest with mytext in the first argument list. Descriptor changes alone cannot fix the operand.'}`)};
}

export function historicalCode(){
  return [readerWriter(false),readerWriter(true),pipePair(false),pipePair(true),pipePair(false,true),join(false),join(true)];
}


const joinBody=C(`int executing_thr = 0, finish_thr = 0;
pthread_cond_t c = PTHREAD_COND_INITIALIZER;
pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;

void thr_exit(void) {
    pthread_mutex_lock(&m);
    /* 1 */
    finish_thr++;
    /* 2 */
    pthread_mutex_unlock(&m);
}
void thr_join(void) {
    pthread_mutex_lock(&m);
    /* 3 */ {
        pthread_cond_wait(&c, &m);
    }
    pthread_mutex_unlock(&m);
}
void *child(void *arg) {
    pthread_mutex_lock(&m);
    /* 4 */ {
        pthread_cond_wait(&c, &m);
    }
    executing_thr++;
    pthread_mutex_unlock(&m);
    int thr_id = /* 5 */;
    thr_exit();
    printf("child %d exited.\\n", thr_id);
    return NULL;
}
int main(void) {
    pthread_t p[20];
    int thr_idx[20];
    for (int i = 0; i < 20; i++) {
        thr_idx[i] = i;
        pthread_create(/* 6 */);
    }
    thr_join();
    printf("parent: end\\n");
    return 0;
}`);
function join(old){
  const cap=old?10:5,series=old?'F21b':'F23a',num=old?'6':'7',id=series+'-'+num;
  const answers=C(`/* 1 */ executing_thr--;
/* 2 */ pthread_cond_broadcast(&c);
/* 3 */ while (finish_thr < 20)
/* 4 */ while (executing_thr >= ${cap})
/* 5 */ *(int *)arg
/* 6 */ &p[i], NULL, child, &thr_idx[i]`);
  const graph=demo({title:'同一个条件变量，两个等待条件',frames:[
    ['满员',cap,0,'主线程等完成数到 20，其他孩子在等空位。'],
    ['一人离开',cap-1,1,'一次退出，同时改变两个计数。孩子现在能进，主线程还得等。'],
    ['补进一人',cap,1,'广播后第一个孩子在锁内通过检查并占位。其他孩子重拿锁时必须重新检查。'],
    ['只剩一人',1,19,'假设前 19 人都报完了完成。活跃者只有 1，主线程关心的仍是完成数。'],
    ['全部登记',0,20,'主线程的等待循环可以结束。最后一人的打印和实际返回仍可能在后面。']
  ].map(([name,a,f,why],i)=>{
    let art='';
    for(let j=0;j<20;j++){
      const x=55+(j%10)*76,y=j<10?43:106,tone=j<f?'link':j<f+a?'focus':'quiet';
      art+=box(x,y,70,53,j<f?'已报':j<f+a?'工作':'未进',tone,17);
    }
    art+=box(200,187,367,57,'活跃 '+a+' / '+cap+'　'+(a>=cap?'须等空位':'有空位'),a>=cap?'trial':'focus',18);
    art+=box(598,187,367,57,'完成 '+f+' / 20　'+(f<20?'主线程等':'主线程通过'),f<20?'trial':'focus',18);
    return frame(name,svg(name,art+banner('每格是一名子线程，只按状态计数，不代表线程编号',257,'quiet'),291),why);
  })},'join-'+id);
  return {id,series,num,lec:'14',ref:'q14-06',link:11,type:'条件变量',points:old?20:10,difficulty:3,graph,
    title:'二十名子线程共用 '+cap+' 个工作名额',en:'Waiting for twenty workers with a limit of '+cap,
    ask:md(`Use POSIX condition variables to fill the six blanks, one line each. Create 20 children with IDs 0 through 19. At most ${cap} children may be active at once, with any number asleep. The main thread should wait for all children to finish, as in a join. The suggested calls include pthread_create, pthread_cond_wait and pthread_cond_signal. Assume successful creation.
${joinBody}`),
    zh:md('每空一行。创建 20 个编号不同的子线程，允许任意数量的等待者，同时工作者最多 '+cap+' 人。主线程要等所有孩子完成。按给定代码使用条件变量，并检查这段骨架中的完成记号能否保证线程已经真正退出。'),
    hint:md('一名孩子结束工作，释放一个名额并报告一次完成。两种等待者都在 c 上，试想单次通知总被主线程收到。'),
    hintEn:md('Track occupied slots separately from completions. What if every single wake-up goes to the parent?'),
    solution:md(`**先找同一把锁保护的两个条件。** 孩子进工作段前要求活跃数小于 ${cap}，主线程返回前要求完成数等于 20。把各自还不能通过的条件填在 while 上。醒来时名额可能已经被人拿走，所以两处都要重查。
${answers}
**1、2 缺一不可。** 离开者先让出名额，再给完成数加一，持锁通知。若只向共享条件变量 signal 一次，每次都可能碰巧唤醒主线程。让主线程每次查完都睡回去，首批 ${cap} 人陆续报完后，可能剩下 ${20-cap} 个孩子在等已空的名额，整个程序再也没人会通知。因此用广播，让两类等待者都重查。若只允许提示中的 API，可以把第 2 处写成一行循环，持有 m 连续调用 20 次 signal。除当前孩子外，至多 19 个孩子和一个主线程在等，已被唤醒者在解锁前不能重新入队。
**5、6 让每个 ID 有自己的存储。** 参数取第 i 个数组元素的地址，子线程还原指针后取值。若传循环变量 i 的地址，所有人可能读到同一值，且可能和主线程改 i 发生数据竞争。
**核对题目的保证。** 骨架让孩子先调用 thr_exit，再打印和返回。因而六个空能保证的是所有人已经完成计数所覆盖的工作段，不能保证全部打印结束或线程资源已回收。若要完整实现 join 语义，在主线程打印前逐一 pthread_join，或把需要等待的工作放在报告完成之前，再另行回收线程。
${old?'[2023T1 Q7](#F23a-7) 的上限变为 5。':'[2021T2 Q6](#F21b-6) 的上限是 10。'} 这里变化的是第 4 空，完成目标始终是 20。`),
    english:md(`${answers}
Check admission and completion under m in while loops. Broadcast on exit because the parent and children wait on different predicates using the same condition variable. Repeated single signals could all go to the parent, leaving the remaining children asleep. If restricted to the listed functions, 20 signals in a loop while holding m cover every possible other waiter.
The indexed argument remains valid until the child copies its own ID. The skeleton counts the end of active work before the print and return. To require actual termination and reclaim the resources, join each thread before the final parent print.`)};
}
