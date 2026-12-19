import {directoryTree} from './os-directory.mjs';
import {restate} from './os-restated.mjs';
import assert from 'node:assert/strict';
import {read,md,pad} from './content.mjs';
import {figure,demo} from './render.mjs';
import {sourceDoc,accessibleMath,tidyText} from './sources.mjs';

const text=(e,sel)=>e.querySelector(sel).textContent.trim();
const inside=(e,sel)=>e.querySelector(sel)?.innerHTML.trim()||'';
const elements=(e,sel)=>Array.from(e.querySelectorAll(sel));

// English and Chinese always share one code skeleton, initial state and data
// table. Replace text labels only; variable names and numeric inputs are fixed.
const captions={
 'X、Y':'X, Y','已另行处理':'error case handled separately for',父:'P',子:'C','新建空文件 map，inode 为':'create empty map, inode',
 '索引块':'Index block','指向的物理正文块':'Referenced data blocks',名字:'Name','inode 号':'Inode number',
 依次压栈:'push in order',依次出栈:'pop in order', 作业:'Job',到达:'Arrival', '总 CPU 需求':'Total CPU demand',
 '需要的 CPU 时间':'CPU time required','CPU 需求':'CPU demand',任务:'Task','原 vruntime':'Old vruntime',
 权重:'Weight',刚运行的实际:'Actual elapsed',虚拟范围:'Virtual range',权限:'Permissions',文件偏移:'File offset',对象:'Object',
 段号:'Segment ID',名称:'Name',物理基址:'Physical base',长度:'Length',进程:'Process',代码基址:'Code base',堆基址:'Heap base',
 栈基址:'Stack base',物理框号:'Frame number',内容:'Contents',表项起点:'PTE address',方案一:'Plan I',方案二:'Plan II',
 方案:'Design','TLB 查询':'TLB lookup',命中率:'Hit rate',小表:'Small',大表:'Large', '首个全局 VPN':'First global VPN',
 表长:'Table length',表基址:'Table base',代码:'Code',堆:'Heap',栈:'Stack',页表中的位置记录:'Location recorded in PTE',
 交换槽:'Swap slot',物理框:'Frame',装入:'Loaded',最近访问:'Last access',页:'page',帧:'Frame',空:'Free',段:'Segment',
 '把 stock 载入本线程的 R':"Load stock into this thread's R",'把本线程的增量加到 R':"Add this thread's delta to R",
 '将 R 写回 stock':'Store R into stock',指令:'Instruction',结束:'Exit','main 内':'in main','主线程已持有 m':'main holds m',
 '扫描线程建好索引，已持有 m':'scanner has built the index and holds m',生产者:'Producer',消费者:'Consumer',
 甲:'I ',乙:'II',生产:'Put',消费:'Get',开始查阅:'Reader enters',结束查阅:'Reader exits',事务:'Transaction',
 调用:'Call',已持有:'Held',正等待:'Pending',回滚代价:'Rollback cost',只读:'Read',需求:'Needs',无:'None',
 '终端 i    申请入队 → 若已满则退回 → 否则等待自己的成品':'Kiosk i   attempt to enqueue → return if full → otherwise wait for own output',
 '工人      等任务 → 取队首 → 装订 → 通知该终端 → 循环':'Worker    wait for job → remove head → bind → notify kiosk → repeat'
};
const longest=Object.entries(captions).sort((a,b)=>b[0].length-a[0].length);
function inEnglish(el){
  let s=el.outerHTML;
  for(const [cn,en] of longest)s=s.replaceAll(cn,en);
  s=s.replace(/Reader enters +Reader exits/g,'Reader enters               Reader exits');
  assert(!/\p{Script=Han}/u.test(s),s);
  return s;
}

function bilingual(e,data) {
  const [head,...paragraphs]=data.trim().split('\n');
  const [id,en,difficulty]=head.split(/\s*\|\s*/);
  const hintEn=paragraphs.pop(),hint=paragraphs.pop();
  assert(hintEn.startsWith('Hint ')&&hint.startsWith('提 ')&&e.id===id,head);
  const cn=e.querySelector('.prose.ask');
  let sum=0,i=0;
  const ask=Array.from(cn.children,el=>{
    if(el.localName!=='p')return inEnglish(el);
    const line=paragraphs[i++];
    const part=el.textContent.match(/^\(([a-z])\)\s*(\d+)\s*分/);
    assert(line,id+' lacks prompt '+i);
    if(!part)return md(line);
    const [,letter,points]=part;
    assert(line.startsWith('('+letter+')'),id+' part '+letter);
    sum+=Number(points);
    return md('**('+letter+') ['+points+' marks]** '+line.slice(3).trim());
  }).join('');
  assert.equal(i,paragraphs.length,id+' translation');
  const points=parseInt(e.querySelector('.problemmeta').querySelectorAll('span')[3].textContent,10);
  assert.equal(sum,points,id+' score');
  return {ask,zh:cn.innerHTML.trim(),en,hint:md(hint.slice(2)),hintEn:md(hintEn.slice(5)),difficulty:+difficulty,points};
}

export function osDrawing(e){
  const scenes=elements(e,'.frames .scene');
  const buttons=elements(e,'.steps [data-scene]');
  assert.equal(scenes.length,buttons.length);
  const frames=scenes.map((x,i)=>({name:buttons[i].textContent.trim(),
    art:x.querySelector('.drawing').outerHTML,why:inside(x,'.explain')}));
  return {title:text(e,'figcaption b'),focus:e.querySelector('figcaption a')?.getAttribute('href').slice(1),frames};
}
export function osGraphs(e,scope=''){
  return elements(e,scope+'figure.vector').map(x=>{
    const svg=Array.from(x.children).find(y=>y.localName==='svg');
    return figure(text(x,'figcaption span'),svg.outerHTML);
  }).join('');
}

const noteKeys={
 '00':[1], '01':[1,4,5], '02':[1,4,5,6], '03':[2,3,5], '04':[3,6,7,8,10],
 '05':[2,4,6,7,8,9,12,13], '06':[2,6,8,11,12], '07':[3,5,6],
 '08':[1,3,2,4,5,6,8,9,10,12,13], '09':[2,4,7], '10':[1,3,5,7,8,9],
 '11':[2,4,5,7,9,10,12,11,13,6], '12':[1,5,6,9,11,12], '13':[1,4,6,9,5],
 '14':[3,4,7,9,10,11,2], '15':[1,2,3,4,6,8,9,10,11,12,14,15,18,5]
};

function problem(e,data) {
  const id=e.id,lec=id.slice(1,3),num=Number(id.slice(4)),walk=e.querySelector('.demo.worked');
  const noteId='n'+lec+'-'+pad(noteKeys[lec][num-1]);
  return {id,lec,num,series:'Sp'+lec,title:text(e,'h2'),type:text(e,'.problemmeta .form'),
    ...bilingual(e,data),graph:osGraphs(e,'.graph21 '),
    solution:inside(e,'.prose.ans'),english:inside(e,'.englishbody'),noteId,
    replay:walk?demo(osDrawing(walk),'walk-'+id):'',mock:+e.getAttribute('data-test')};
}

function chapter(e) {
  const lec=e.id.slice(1);
  const intro=elements(e,'.thought>div').map(x=>'<h3>'+text(x,'h3')+'</h3>'+inside(x,'.prose')).join('');
  const group=+lec<=1?'系统基础':+lec<=3?'进程与接口':+lec<=6?'文件与设备':+lec<=8?'执行与调度':+lec<=12?'虚拟内存':'并发与同步';
  const notes=elements(e,'section.note').map(n=>{
    const h=n.querySelector('.notetop h3');
    h.querySelector('i').remove();
    const example=inside(n,'.case.prose');
    const more=inside(n,'.deep17 .new17');
    const caption=n.querySelector('.walk summary span')?.textContent.trim()||text(n,'figcaption span');
    const proof=inside(n,'.walktext');
    return {id:n.id,name:h.textContent.trim(),gist:inside(n,'.prose'),
      more:proof?more:'',caption,proof:example+(proof||more),figure:osGraphs(n,'.deep17 ')};
  });
  return {lec,title:text(e,'h1'),group,notes,intro,demo:osDrawing(e.querySelector('.demo.lead'))};
}

// Earlier CSCI3150 notes include KaTeX's visual HTML alone. Supply a text
// equivalent without rendering a second copy of each formula. In particular,
// textContent alone would read 2 to the 10th power as the number 210.
function accessibleLegacy(doc){
  for(const math of doc.querySelectorAll('.katex:not([aria-label])')){
    const copy=math.cloneNode(true);
    let source;
    if(copy.querySelector('.mfrac')){
      // Both old fractions express C(6,3). The numerator comes last in
      // KaTeX's positioned HTML, so flat DOM text would reverse it.
      assert.equal(copy.querySelector('.mfrac').textContent.replaceAll('\u200b',''),'36');
      source=copy.querySelectorAll('.mfrac').length===1
        ?'C(6,3) = 20':'C(6,3) = 6! / (3! × 3!) = (6 × 5 × 4) / (3 × 2 × 1) = 20';
    }else{
      for(const part of copy.querySelectorAll('.msupsub')){
        const script=part.querySelector('.vlist');
        assert(script && script.children.length===1);
        part.replaceWith((part.querySelector('.vlist-t2')?'_':'^')+'{'+script.textContent+'}');
      }
      source=copy.textContent.replaceAll('\u200b','').trim();
    }
    assert(source);
    math.setAttribute('aria-label',source);
    math.setAttribute('role','math');
  }
  for(const t of doc.querySelectorAll('figure.vector svg text')){
    switch(t.textContent){
      case '末字节 15999':
        t.setAttribute('x','784');
        break;
      case 'Under Mesa semantics, another consumer can take the job before the awakened thread reacquires':
        t.textContent='With Mesa semantics, a second consumer can take the item before the first regains';
        break;
      case 'Outstanding reservations change the sum of the counters. Enqueue one stop item per consumer.':
        t.textContent='Reservations affect the sum. Enqueue one stop item per consumer.';
        break;
      case 'Use a separate completion semaphore for each request. Wait for jobs before locking the queue.':
        t.textContent='Give each request a completion semaphore. Wait for a job before locking the queue.';
        break;
    }
  }
}


export function osMaterial(){
  const doc=sourceDoc('../../../csci3150/questions/index.html');
  accessibleMath(doc);
  accessibleLegacy(doc);
  const clean=s=>s.replace('课件引用的统计中，驱动在所考察的系统里占操作系统代码七成以上。这个比例取决于样本。','')
    .replace('课件从用户程序能提出哪些请求讲起，再往下追到实现。','可以从程序提出的请求往下追到实现。')
    .replace('课件把这个量叫','这个量叫').replace('按课件的容器示例，','在容器合并的例子中，')
    .replace('课件用四个应用中的一组报告说明，','从四个应用的一组故障报告中可以看出，')
    .replace('课件把回退放在不可抢占一类，实际动作是','回退对应不可抢占条件，实际动作是')
    .replace('课件向 write 明确传入','例子中传给 write 的长度是')
    .replace('课件把 0 KB 画在上方、16 KB 画在下方。','假设 0 KB 在上方、16 KB 在下方。')
    .replace('原图给的是任务重叠关系。','先固定任务的重叠关系。')
    .replace('课件从四个简化条件开始','先从四个简化条件开始')
    .replace('用课件约定','采用本例约定').replace('本页恰好同号','这次查出的页号和帧号恰好相同')
    .replace('课件 Solaris TS','课堂示例中 Solaris TS')
    .replace(/课件里的|课件的 |课件中的|课件里 |课件中 |课件的|课件中|课件 ?/g,'');
  for(const e of doc.querySelectorAll('.note,.thought,article.problem,.demo.lead'))tidyText(e,clean);
  for(const svg of doc.querySelectorAll('svg[aria-label*="课件"]')){
    svg.setAttribute('aria-label',clean(svg.getAttribute('aria-label')));
  }
  for(const desc of doc.querySelectorAll('svg desc')){
    desc.textContent=desc.textContent.replaceAll('。，','。');
  }
  const chapters=elements(doc,'section.chapter').map(chapter);
  const data=read('os-practice.md').trim().split(/^## /m).slice(1);
  const problems=elements(doc,'article.problem');
  assert.equal(data.length,problems.length);
  const practice=problems.map((e,i)=>problem(e,data[i]));
  const mock=practice.filter(q=>q.mock).sort((a,b)=>a.mock-b.mock).map(q=>q.id);
  return {doc,chapters,practice,mock};
}


function restoreDirectory(q){
  q.given=directoryTree();
  q.zh=md('**(a)** 目录树与编号如上。每个目录恰占一个 4 KiB 块，根的 inode 和数据块号为 0，dirN 的 inode 和数据块号为 N。普通文件 file1–file10 的 inode 是 21–30。每项用一个 20 B 的文件名字段和一个整数 inode 号记录。写出块 0、2、8、10、11 的全部（名字，编号）对，含 . 和 ..，根的父目录是自己。\n**(b)** 从根目录查 /dir2/dir4/dir8/dir12/file8 的 inode 号。按顺序列出经过的目录 inode、目录数据块以及最后得到的 inode 号。题例中 file1 的编号与分配表相冲突，采用分配表。');
  q.solution=md(`**(a) 先写两条特殊记录，然后沿树向下读一层。** 例如块 8 属于 dir8。它的父目录是 dir4，所以 .. 指向 4。孩子 file5 按分配表编号为 25，dir11 和 dir12 则各用自己的目录编号。
|块|. 和 ..|其余目录项|
|---|---|---|
|0|.→0，..→0|dir1→1，dir2→2，dir3→3，file1→21|
|2|.→2，..→0|dir4→4，dir5→5|
|8|.→8，..→4|file5→25，dir11→11，dir12→12|
|10|.→10，..→6|dir13→13，dir14→14|
|11|.→11，..→8|file6→26，file7→27|
**(b) 沿目标路径查找。**`)+q.solution;
  q.english=md(`**(a)** The entries are listed as name→inode, with self followed by parent.
|Block|Entries|
|---|---|
|0|.→0, ..→0, dir1→1, dir2→2, dir3→3, file1→21|
|2|.→2, ..→0, dir4→4, dir5→5|
|8|.→8, ..→4, file5→25, dir11→11, dir12→12|
|10|.→10, ..→6, dir13→13, dir14→14|
|11|.→11, ..→8, file6→26, file7→27|
**(b)**`)+q.english;
  q.title='从目录项到完整路径';
}
function historical(e,block){
  const [head,cn,enHint]=block.trim().split('\n');
  const [id,series,num,points,link,difficulty,type,en]=head.split(/\s*\|\s*/);
  const lec=id.slice(1,3);
  assert(e&&id===e.id&&cn.startsWith('提 ')&&enHint.startsWith('Hint '),head);
  const details=elements(e,'.fextra').map(x=>'<h4>'+text(x,'summary')+'</h4>'+inside(x,'.prose')).join('');
  // Preserve the existing figures but put the full proof in the same answer
  // layer, so the independent solution is never hidden two folds deeper.
  const solution=elements(e,'.pastsolve>li').map(x=>x.innerHTML).join('')+details;
  const q={id,series,num,lec,points:+points,link,difficulty:+difficulty,type,en,title:text(e,'.pasthead h3'),
    ask:restate(id,e.querySelector('.ask18')),
    zh:inside(e,'.pastask'),hint:md(cn.slice(2)),hintEn:md(enHint.slice(5)),graph:osGraphs(e,'.pics20 '),
    solution:solution.replace('第 9 页格式示例','题目格式示例').replaceAll('第 8 页',''),english:inside(e,'.englishbody')};
  if(id==='f05-02'){
    restoreDirectory(q);
    q.solution+=md('按示例的填写形式，末尾写成 D12 → inode 28，即“从 D12 读出编号 28”。把最后这个编号列出来，并不意味着还要读一次 inode 表。');
  }
  if(id==='f14-02'){
    q.solution+=md('落实到代码，第 8 行改为 `while (count == MAX)`，第 20 行改为 `while (count == 0)`，第 23 行改为 `Pthread_cond_signal(&empty);`。对应的 wait 保留为循环体。若作为实际线程入口，还应在两个函数末尾各返回 NULL。');
  }
  if(id==='f03-02'){
    q.solution+=md('**写成可直接核对的十二行。** 第 2、3 行分别在命中与未命中时执行。第 5 行的重复键返回和题中已省略的分配失败返回都要释放写锁。分配失败不需要改变全表计数。');
    q.solution+=q.english.match(/<pre[\s\S]*?<\/pre>/)?.[0]||'';
  }
  if(id==='f07-01')q.zh+=md('原父进程还活着时，哪一个程序会留下僵尸进程？');
  if(id==='f06-02')q.zh=md('每块 64 B，直接块 4 和 20。表 25 依次指向 27、28、29、36、39、41、42、45，表 91 依次指向 100、102、103、140、141、145、148、149。前两行是示范。按（偏移，长度）给 (10,90)、(60,200)、(200,400)、(400,400) 各写出需要读取的文件正文盘块，不列索引块。');
  if(id==='f11-01')q.zh+=md('写出目录索引、表内索引和页内偏移的位宽。把每个虚址写成二进制，未映射的结果用 x 标记。');
  if(id==='f12-01')q.zh+=md('FIFO 问被选中的帧号和新页装入时刻。CLOCK 问被选中的帧号以及下一次的手位。');
  if(id==='f03-01')q.zh+=md('给出出错的行号。');
  if(id==='f05-01')q.zh+=md('布局候选中的 I、D 依次表示 inode 位图与数据位图，S 是超级块，T 是 inode 表，R 是数据区。A 为 I–D–S–T–R，B 为 I–T–S–D–R，C 为 S–T–I–D–R，D 为 S–I–D–T–R。');
  return q;
}

export function osHistory(doc){
  const blocks=read('os-prompts.md').trim().split(/^## /m).slice(1);
  const old=elements(doc,'section.pastrow');
  assert.equal(old.length,blocks.length);
  return blocks.map(block=>historical(doc.getElementById(block.split(' ')[0]),block));
}


// The printed OS figures use literal presentation colors. Convert them to
// variables at build time, so cloned diagrams also follow the theme.
export function osPalette(source) {
  const colors = new Map();
  function token(raw) {
    const hex=raw==='white'?'ffffff':raw==='black'?'000000':raw.slice(1).toLowerCase();
    const rgb=hex.length===3?[...hex].map(x=>x+x).join(''):hex;
    const [r,g,b]=rgb.match(/../g).map(c=>parseInt(c,16));
    const l=.21*r+.72*g+.07*b;
    const name='--os-'+rgb;
    let night;
    if(l>246) night=l>253?'#101c26':'#0c1721';
    else if(l>218) night='rgb('+[r,g,b].map((x,i)=>Math.max(12,Math.round([27,43,56][i]+.52*(x-l)))).join(',')+')';
    else if(l>150) night='rgb('+[r,g,b].map((x,i)=>Math.max(30,Math.round([67,91,107][i]+.68*(x-l)))).join(',')+')';
    else if(r>g*1.3) night=b>g*.85?'#ffb6ac':'#ffcb94';
    else if(b>g*1.35&&r>g*.85) night='#d7c5ff';
    else if(g>r*1.25&&g>b) night='#85ead1';
    else if(b>r*1.45) night='#b4dfff';
    else night=l<70?'#e6f0f5':'#b9cdd9';
    colors.set(name,night);
    return 'var('+name+','+raw+')';
  }
  const page=source.replace(/\b(fill|stroke)="(#[0-9a-fA-F]{6}|#fff|white|black)"/g,
    (_,attr,color)=>attr+'="'+token(color)+'"');
  const dark=Array.from(colors,([key,value])=>key+':'+value).join(';');
  return page.replace('</head>','<style>@media screen{html[data-theme=dark]{color-scheme:dark;'+dark+'}}</style></head>');
}
