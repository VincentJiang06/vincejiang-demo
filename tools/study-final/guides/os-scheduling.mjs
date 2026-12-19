import assert from 'node:assert/strict';
import {md} from './content.mjs';
import {figure} from './render.mjs';
import {box,arrow,text,svg,banner,board} from './draw.mjs';

// The jobs, tie rules, supplied end rows and grading weights are independent
// inputs. Some papers use nearly the same numbers but a different queue order.
const exam=[
  {id:'F23b-3',jobs:[[435,10,130],[33,50,28],[463,50,20],[880,50,20],[236,85,70],[1428,85,80]],
    tie:'evenHigh',boost:'lateHigh',tail:[[340,350,435,0],[350,358,236,0]],stride:[120,60,30,15],
    purpose:'刚降入 Q1 的 435 还有机会吗',title:'重新排序后谁会离开队底',english:'Boosting a job that has just reached Q1'},
  {id:'F23a-3',jobs:[[45,10,130],[323,50,28],[2023,50,20],[122,80,90],[1242,80,100]],
    tie:'high',boost:'earlyHigh',tail:[[360,370,1242,0],[370,378,122,0]],stride:[150,100,50,25],
    purpose:'两批进程在时间片边界相遇时怎样排',title:'到达时刻正好是片尾',english:'Ties at a dispatch boundary'},
  {id:'F22a-2',jobs:[[163,10,90],[1867,55,80],[39,55,110],[26,85,28],[188,85,20],[177,85,20]],
    tie:'evenLow',boost:'earlyLow',tail:[[338,348,39,10],[348,358,39,0]],stride:[100,70,50,20],
    purpose:'偶数先入队，重排时还要看奇偶吗',title:'分清新到和提级的两套次序',english:'Comparing arrival order and boost order'},
  {id:'F21b-2',jobs:[[425,10,130],[33,50,28],[463,50,20],[890,50,20],[236,85,70],[1428,85,80]],
    tie:'evenHigh',boost:'lateHigh',tail:[[340,350,425,0],[350,358,236,0]],stride:[100,40,70,15],
    purpose:'晚到的同一批谁排在前面',title:'最晚到达者优先的全局提级',english:'A latest-arrival-first priority reset'},
  {id:'F21a-2',jobs:[[123,10,90],[1023,55,80],[13,55,110],[12,85,28],[182,85,20],[137,85,20]],
    tie:'oddLow',boost:'earlyLow',tail:[[338,348,13,10],[348,358,13,0]],stride:[100,80,50,20],
    purpose:'片中到达的奇数 PID 到哪儿排队',title:'同批奇数优先和八个单位的短片',english:'Odd identifiers first on simultaneous arrival'}
];
const newest={id:'F25a-4',jobs:[[245,10,80],[77,50,100],[533,50,30],[1043,105,90],[454,153,50]],
  tie:'high',boost:'earlyLow',tail:[[340,350,1043,0],[350,360,77,0]]};

const ties={
  evenLow:['同一时刻到达先偶后奇，每组内小 PID 在前','even PIDs before odd PIDs, in ascending order within each group',(a,b)=>(a%2-b%2)||a-b],
  oddLow:['同一时刻到达先奇后偶，每组内小 PID 在前','odd PIDs before even PIDs, in ascending order within each group',(a,b)=>(b%2-a%2)||a-b],
  evenHigh:['同一时刻到达先偶后奇，每组内大 PID 在前','even PIDs before odd PIDs, in descending order within each group',(a,b)=>(a%2-b%2)||b-a],
  high:['同一时刻到达按 PID 降序排','descending PID on simultaneous arrivals',(a,b)=>b-a]
};
const boosts={
  earlyLow:['先到优先，同到达时 PID 小的在前','earliest arrival first, then smaller PID',(a,b)=>a.at-b.at||a.pid-b.pid],
  earlyHigh:['先到优先，同到达时 PID 大的在前','earliest arrival first, then larger PID',(a,b)=>a.at-b.at||b.pid-a.pid],
  lateHigh:['晚到优先，同到达时 PID 大的在前','latest arrival first, then larger PID',(a,b)=>b.at-a.at||b.pid-a.pid]
};

function schedule({id,jobs,tie,boost,tail}){
  const work=jobs.map(([pid,at,cpu])=>({pid,at,left:cpu,budget:30}));
  const arrivals=[...work].sort((a,b)=>a.at-b.at||ties[tie][2](a.pid,b.pid));
  const slice=id===newest.id?[10,40,80]:[10,40,60];
  const quota=id===newest.id?[30,120,160]:[30,80,120];
  const queue=[[],[],[]],rows=[];
  let time=10;
  const join=()=>{while(arrivals[0]?.at<=time)queue[0].push(arrivals.shift())};
  join();
  while(work.some(p=>p.left)){
    if(time===300){
      queue.forEach(q=>q.length=0);
      queue[0]=work.filter(p=>p.left).sort(boosts[boost][2]);
      for(const p of queue[0])p.budget=quota[0];
    }
    const layer=queue.findIndex(q=>q.length);
    assert(layer>=0,'unexpected idle interval for '+id);
    const before=queue.map(q=>q.map(p=>p.pid));
    const task=queue[layer].shift();
    const {pid,at,left,budget}=task;
    const start=time,used=Math.min(left,budget,slice[layer],time<300?300-time:Infinity);
    assert(used>0);
    time+=used;
    task.left-=used;
    task.budget-=used;
    join();
    let target=layer;
    if(task.left){
      if(!task.budget){
        target=Math.min(2,layer+1);
        task.budget=quota[target];
      }
      queue[target].push(task);
    }
    const late=work.filter(p=>p.at>start&&p.at<=time).map(p=>p.pid);
    rows.push({n:rows.length+1,start,time,pid,at,remaining:left-used,budget,used,left,
      level:3-layer,target:3-target,slice:slice[layer],before,newCount:late.length});
  }
  assert.equal(rows.length,26,id);
  assert.equal(time-10,jobs.reduce((s,j)=>s+j[2],0));
  assert.deepEqual(rows.slice(-2).map(r=>[r.start,r.time,r.pid,r.remaining]),tail,id);
  return rows;
}

function queuePicture(rows,title){
  const snapshots=[rows[4],rows[5],rows.find(r=>r.time===300),rows.find(r=>r.start===300)];
  let body='';
  for(const [k,r] of snapshots.entries()){
    const y=44+72*k,order=r.before[3-r.level];
    body+=text(16,y,'t = '+r.start+' · Q'+r.level,'quiet',16,610,'start');
    order.forEach((p,i)=>{
      body+=box(183+76*i,y,71,43,p,i?'quiet':'focus',16);
    });
    body+=arrow(183+76*(order.length-1)+38,y,550,y,'link',1.6);
    body+=box(666,y,216,48,'运行 '+r.used+' 后余 '+r.remaining,k===2?'trial':'input',17);
  }
  return svg(title,body+banner('只画当前最高的非空队列，左端最先执行。300 时全部回到 Q3。',323),354);
}

function replay(rows){
  const key=rows.find(r=>r.time===300).n;
  return `<details class="lab4"><summary>逐行核对三条队列，查看本层剩余额度</summary>
    <div class="labInput" data-mlfq='${JSON.stringify(rows)}'>
      <button type="button" data-row="-1">上行</button>
      <label>派发行 <input type="range" min="1" max="26" value="${key}" step="1"></label>
      <button type="button" data-row="1">下行</button>
    </div><div class="prose simResult" aria-live="polite"></div></details>`;
}

const period=(r)=>r.start+'–'+r.time;
const summary=(r)=>'('+[period(r),r.pid,r.at,r.remaining].join(', ')+')';
const line=(xs)=>'|'+xs.join('|')+'|';
const sep=(n)=>line(Array(n).fill('---'));
const names=(r)=>r.before[3-r.level].join('、');
const jobsTable=(jobs)=>[
  line(['PID',...jobs.map(j=>j[0])]),sep(jobs.length+1),
  line(['Arrival',...jobs.map(j=>j[1])]),line(['CPU demand',...jobs.map(j=>j[2])])
].join('\n');

function mlfq(item){
  const {id,title,english,tie,boost,jobs,purpose}=item;
  const [series,num]=id.split('-');
  const rows=schedule(item);
  const early=rows[4],after=rows[5],low=rows.find(r=>r.start>80&&r.level===2);
  const cut=rows.find(r=>r.time===300),reset=rows[cut.n],last=rows.at(-1);
  const root=jobs[0][0],late=jobs.at(-1)[1];
  const given=[...rows.slice(0,4),...rows.slice(-2)].map(summary).join(', ');
  const ask=md(`Complete rows 5–24 of the 26-row schedule. Give the interval, PID, original arrival time and remaining demand **after** each dispatch.
Use the highest nonempty queue and round robin within each level. From high to low, Q3, Q2, Q1 have (quantum, cumulative allotment) equal to (10,30), (40,80), (60,120). New jobs enter the tail of Q3, with ${ties[tie][1]}. On exhausting a level's allotment, move to the tail one level down. A job that finishes yields immediately.
At every multiple of 300 move all unfinished jobs to Q3 and reschedule in this order, ${boosts[boost][1]}. Ordinary arrivals follow the dispatch convention in the supplied rows.
${jobsTable(jobs)}
Rows 1–4 and 25–26 are ${given}.`);
  const zh=md(`补全上表对应的第 5–24 行。按（时间段，PID，原到达时刻，段末剩余需求）填写。以表中 Arrival 为到达时刻，CPU demand 为总需求。
只从最高非空队列取任务，同层轮转。Q3 到 Q1 的（时间片，本层累计额度）依次为 (10,30)、(40,80)、(60,120)。新任务进 Q3 尾，${ties[tie][0]}。额度用光才降到下一层末尾。提前结束就立即换人。
每到 300 的整数倍，全体未完成任务回到 Q3 重新调度，${boosts[boost][0]}。普通到达如何处理，按预填的时间段判断。`);
  const hints=[
    '看第 4 行。它跨过了下一批作业的到达时刻。普通入队和时刻 300 的提级是否都能立刻结束一段运行？',
    'The supplied 40–80 interval tells you how an ordinary arrival affects an active quantum. Keep the remaining CPU demand and the remaining budget separate.'
  ];
  const table=[line(['行','区间','PID','到达','段末剩余','层']),sep(6),...rows.map(r=>line([r.n,period(r),r.pid,r.at,r.remaining,'Q'+r.level]))];
  const terminal=reset.before[0];
  const edge=rows.find(r=>r.time<300&&r.remaining&&r.target===1);
  const beforeReset=edge?
    '这里 '+edge.pid+' 在 '+edge.time+' 用完了 Q2 的 80 个单位，尚需 '+edge.remaining+'，先降到 Q1。即便没在 Q1 运行过，时刻 300 也要把它一起调回。':
    '注意 '+cut.pid+' 的本层额度还没有用完，切开它的原因是全局提级。';
  const tailOrder=rows.slice(cut.n).map(r=>r.pid).join(' → ');
  const endText=last.level===2?
    '最后两行都是 '+last.pid+'，但它先用完 Q3 的 30 个单位，再到 Q2 执行剩下的 10。合写一段会丢掉降级。':
    '最后一片只需 '+last.used+' 个单位，结束时不用等满 10。';
  const pivot=tie==='high'?
    '第二批到达的两个进程恰在 80 入队，必须排在 50 时已等待的两人之后。':
    '在 '+early.start+'–'+early.time+' 中又有进程于 '+late+' 到达。它们先排到原等待者之后，正在运行的 '+early.pid+' 到片尾才回去。';
  const solution=md(`**先用预填行定下规则。** ${root} 在 Q3 运行三片，消耗 30 后降到 Q2。虽然 ${jobs[1][1]} 已有新进程，表中第 4 行仍从 40 写到 80。这表明普通到达只入队。此时 ${root} 还需 ${rows[3].remaining}，在 Q2 还可用 40。
**${purpose}？** 80 时 Q3 从头到尾是 ${names(early)}。${pivot}所以 90 时的队列为 ${names(after)}。从这一行开始，每次先按该层挑时间片，再检查任务能否提前做完。
Q3 暂时空下来的时刻是 ${low.start}。Q2 已排成 ${names(low)}。每次派发真正能执行多久，要在剩余需求、剩余层额度、单片上限和离提级还差的时间里取最小值。
**第 ${cut.n} 行如何截断。** ${cut.pid} 从 ${cut.start} 开始，本来还要 ${cut.left}，一片至多 ${cut.slice}，这一层还准用 ${cut.budget}。到 300 却只剩 ${cut.used}，所以段末还需 ${cut.left}−${cut.used}=${cut.remaining}。这次必须立即重排，按“${boosts[boost][0]}”得到 ${terminal.join('、')}，本层额度重置为 30。${beforeReset}
${table.join('\n')}
**末段验算。** 提级后依次运行 ${tailOrder}。${endText} 全部需求为 ${jobs.map(j=>j[2]).join('+')}=${last.time-10}。从 10 到 ${last.time} 没有空档，所用时间一致。`);
  const answer=md(`Row 4 establishes that ordinary arrivals do not interrupt the current dispatch. Q3 starts at time 80 in the order ${early.before[0].join(', ')}. At ${low.start}, Q2 starts in the order ${low.before[1].join(', ')}.
The following are the missing (interval, PID, original arrival, remaining) entries.
~~~text
${rows.slice(4,-2).map(r=>String(r.n).padStart(2)+'  '+summary(r)).join('\n')}
~~~
The boost cuts PID ${cut.pid}'s dispatch after ${cut.used} units at time 300. The new order is ${terminal.join(', ')}. All jobs finish at ${last.time}, exactly ${last.time-10} CPU units after the first arrival.`);
  return {id,series,num,points:series==='F22a'?20:15,lec:'08',title,en:english,difficulty:3,type:'调度推演',link:'5',ref:'q08-05',
    ask,zh,hint:md(hints[0]),hintEn:md(hints[1]),solution,english:answer,
    graph:figure('四个派发时刻对照',queuePicture(rows,title)),replay:replay(rows)};
}

function stride(item){
  const {id,stride}=item;
  const [series,prev]=id.split('-'),num=String(Number(prev)+1);
  const jobs='ABCD';
  const pass=[0,0,0,0],rows=[];
  for(let k=1;k<=11;k++){
    const lo=Math.min(...pass),i=pass.indexOf(lo);
    rows.push({k,values:[...pass],i,lo,win:jobs[i],tied:[...jobs].filter((j,m)=>pass[m]===lo)});
    pass[i]+=stride[i];
  }
  const tie=rows.find(r=>r.k>4&&r.tied.length>1);
  const probe=tie||rows[7];
  const table=(en)=>[line(en?['Step',...jobs,'Selected']:['行',...jobs,'运行者']),sep(6),...rows.map(r=>line([r.k,...r.values,r.win]))].join('\n');
  const title='按运行前的 pass 补表 · 步长 '+stride.join('、');
  const ambiguous=series==='F22a'||series==='F23a';
  const tieText=ambiguous?'原文说“相同步长”时按字母顺序选，但四个步长互不相同，给定的零值首行就需要裁决平手。这里按并列最小 pass 处理。':'平手只比较当前最小的一组。';
  const illustrate=tie?'第 '+probe.k+' 行 '+probe.tied.join('、')+' 都是 '+probe.lo+'，先选 '+probe.win+'。':
    '第 '+probe.k+' 行 '+probe.win+' 的 '+probe.lo+' 是唯一最小值。';
  const v=rows[4];
  const art=board(title,['行','A','B','C','D','选择','赢家的新值'],[rows[0],v,probe,rows.at(-1)]
    .map(r=>[r.k,...r.values,r.win,r.lo+' + '+stride[r.i]+' = '+(r.lo+stride[r.i])]),2,
    [60,90,90,90,90,95,201],'原表只填到“选择”。最后一列用于核对下一行。');
  return {id:series+'-'+num,series,num,points:num==='3'?15:5,lec:'08',title,en:'Stride with increments '+stride.join(', '),
    type:'调度推演',link:'9',ref:'q08-08',difficulty:2,
    ask:md(`A,B,C,D have strides ${stride.join(', ')} respectively. The table supplies step 1 with all passes at zero and chooses A. Fill the ten missing rows (2–11), showing each pass just before dispatch and the winner. Use alphabetical priority to settle ties.${ambiguous?' Interpret the printed tie rule as applying to equal minimum passes.':''}`),
    zh:md('四个进程 A、B、C、D 的步长依次为 '+stride.join('、')+'。表格第 1 行已给四个 0 和赢家 A。按运行前的 pass 和本轮选中者补第 2–11 行。并列时按 A、B、C、D 的顺序选。'),
    hint:md('先标出首行已经做过哪一次选择。旧值用来选人，新值留给下一行。'),
    hintEn:md('The all-zero row already picks a winner. Update only its column before recording the next row.'),
    graph:figure('拿相邻行检查加法放在哪一步',art),
    solution:md(`步长已经给出，每次运行只给被选中的人加上自己的步长。设 $p_i$ 是进程 $i$ 的累计 pass，$s_i$ 是它的步长。先找 $p_i$ 最小的进程，记录当前一行，再令 $p_i\\leftarrow p_i+s_i$。这样步长越小，到下次成为最小值通常需要等待的轮数越少。
第 1 行 A 运行后，只有 A 的值变成 ${stride[0]}，下一行 B、C、D 仍都是 0。四人各运行一次，到第 5 行正好是 ${v.values.join('、')}。${tieText}
${illustrate} 下一行它的值变成 ${probe.lo}+${stride[probe.i]}=${probe.lo+stride[probe.i]}，其余三列照抄。
${table(false)}
题头说补十步，表里第 1 行是示范。写满到第 11 行也就同时给出了从第 1 行开始数的前十次。核对第 11 行，可把每个人在前十行中获选的次数乘自己的步长，结果应是 ${rows[10].values.join('、')}。`),
    english:md(`Use the smallest current pass, in alphabetical order on ties. Each run increases only the selected process's pass by its stride. Row 1 is supplied. The pass vector at row 5 is exactly the four strides because each process has run once.
${table(true)}
In row ${probe.k}, ${probe.win} is selected with pass ${probe.lo}. Its next pass is ${probe.lo+stride[probe.i]}. The last row shows all increments from the first ten executions.`)};
}

export function historicalSchedulers(){
  return exam.flatMap(item=>[mlfq(item),stride(item)]);
}
export function addQueueReplay(paper){
  paper.find(q=>q.id===newest.id).replay=replay(schedule(newest));
}
