const table=(columns,rows)=>'<div class="gridtable" tabindex="0"><table><thead><tr>'+columns.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const msg=s=>'<p class="labReply">'+s+'</p>';
const round=n=>Number(n.toFixed(2));
const show={
  disk(f){
    const o=+f.get('offset'),n=+f.get('count');
    const {rows,used}=models.disk(o,n);
    if(!used)return msg(n?'起点已到或越过文件结尾，本次返回 0 B。':'长度为零，不触及任何块。');
    return msg('读取 '+used+' B，覆盖 '+rows.length+' 个正文块。'+(used<n?'已截到文件末尾。':''))+
      table(['逻辑块','入口 [槽]','盘块','文件内字节','取出 B'],rows)+
      '<p>首块为 ⌊'+o+' / 64⌋ = '+rows[0][0]+'，末块按最后一个有效字节 '+(o+used-1)+' 换算。右列之和应等于实际返回量。</p>';
  },
  schedule(f){
    const d=+f.get('delay'),s=models.schedule(d,false),r=models.schedule(d,true);
    const delta=round(s.mean-r.mean);
    const band=(v,k)=>'<p><strong>'+k+'</strong>　'+v.log.map(([n,a,b])=>n+' '+a+'–'+b).join('　→　')+'</p>';
    return msg('H = '+d+' ms。P 在 10 ms 时还需 '+(7+d)+' ms。'+(!delta?'两者平均周转相同。':(delta>0?'抢占使平均周转缩短 ':'抢占使平均周转增加 ')+Math.abs(delta)+' ms。'))+
      band(s,'SJF')+band(r,'SRTF')+
      table(['策略','P 周转','Q 周转','R 周转','平均周转','全部完工'],[s,r].map((v,i)=>[i?'SRTF':'SJF',...v.turns,round(v.mean),v.time]))+
      '<p>10 ms 时，R 只需 6 ms。SRTF 先换成 R，随后比较 P 的剩余时间与 Q 的 10 ms。'+(d<=3?'P 剩余不超过 10 ms，先运行 P。':'Q 的需求更短，先运行 Q。')+'平均周转用三项周转之和除以 3，全部完工时刻还要算入每次派发耗时。</p>';
  },
  pages(f){
    const v=+f.get('address'),{a,b,d,pt,pfn,entry,addr}=models.pages(v);
    const bin=v.toString(2).padStart(12,'0');
    let s=msg(bin.slice(0,3)+'　'+bin.slice(3,6)+'　'+bin.slice(6)+'　→　'+[a,b,d].join('，'));
    if(!pt)return s+'目录槽 '+a+' 无效。翻译在第一级停止，没有可供下一步访问的子表。';
    s+='<p>目录槽 '+a+' 指向表框 '+pt+'。每页有 64 B，表项宽 2 B，所以槽 '+b+' 的起始地址为 '+pt+' × 64 + '+b+' × 2 = '+entry+'。</p>';
    return s+(addr===null?msg('此槽无效，到达第二级才确认未映射。'):msg('此槽存数据帧 '+pfn+'。物理地址为 '+pfn+' × 64 + '+d+' = '+addr+'。'));
  },
  frames(f){
    const t=f.get('sequence').trim().split(/[\s,，]+/),n=+f.get('frames'),p=f.get('policy');
    if(t.length>32||t.some(x=>!/^\d{1,2}$/.test(x)))return msg('请输入 1 至 32 个页号，每个为 0 至 99，用空格或逗号分开。');
    const seq=t.map(Number);
    const states=['FIFO','LRU','CLOCK'].map(name=>[name,models.frames(seq,n,name)]);
    const state=states.find(([name])=>name===p)[1];
    const cols=['步','页',...Array.from({length:n},(_,i)=>'帧 '+(i+1)),'动作'];
    if(p==='CLOCK')cols.push('引用位','下一手');
    return msg(states.map(([name,x])=>name+' 缺页 '+x.faults+' 次').join('　·　'))+
      table(cols,state.rows)+'<p>其中 '+state.faults+' 次缺页，'+(state.faults-state.replaced)+' 次使用空帧，发生 '+state.replaced+' 次置换。缺页率 '+state.faults+' / '+seq.length+' = '+round(100*state.faults/seq.length)+'%。</p>';
  },
  waits(f){
    const k=f.get('cancel'),v=models.waits(k);
    return table(['轮','等待关系','本轮动作'],v.rows)+
     msg(v.alive.length?'环 A → B → C → A 仍在。'+(k==='D'?'D 没有资源可释放。':'D 也会被连带阻塞。'):'可以依次完成 '+v.done.join(' → ')+'。'+(k==='B'?'撤回 B 只损失 3，环中代价最低。':'也能解围，但比撤回 B 损失更多。'));
  }
};
for(const f of document.querySelectorAll('form[data-os]')){
  const update=()=>{if(f.checkValidity())f.nextElementSibling.innerHTML=show[f.dataset.os](new FormData(f))};
  f.addEventListener('submit',e=>{e.preventDefault();update()});
  for(const el of f.querySelectorAll('select,input[type=range]'))el.addEventListener('input',update);
  update();
}


// The schedule is computed once, at build time. Each step can be checked
// from all three queues, the relevant budget and the next forced reschedule.
for(const control of document.querySelectorAll('[data-mlfq]')){
  const states=JSON.parse(control.dataset.mlfq);
  const range=control.querySelector('input');
  const buttons=control.querySelectorAll('button');
  const paint=()=>{
    const r=states[+range.value-1];
    const queue=table(['队列','派发前的 PID（左端是队首）'],r.before.map((q,j)=>['Q'+(3-j),q.join(' → ')||'空']));
    const bound=r.start<300?'、距提级 '+(300-r.start):'';
    const cap='还要 '+r.left+'、单片 '+r.slice+'、本层额度 '+r.budget+bound+'，最小值是 '+r.used+'。';
    const next=!r.remaining?'任务已完成。':r.time===300?'正好到 300，全体按提级规则重新排队。':r.target!==r.level?'本层额度用完，降到 Q'+r.target+' 尾部。':'回到 Q'+r.level+' 队尾，本层还准用 '+(r.budget-r.used)+'。';
    const arrivals=r.newCount?'这一段有 '+r.newCount+' 个新任务加入 Q3，先于片尾的重新入队。':'';
    const heading='第 '+r.n+' 行　'+r.start+'–'+r.time+'　PID '+r.pid+'　到达 '+r.at+'　段末剩余 '+r.remaining;
    control.nextElementSibling.innerHTML=msg(heading)+queue+'<p>'+cap+arrivals+next+'</p>';
    range.setAttribute('aria-valuetext',heading);
    buttons[0].disabled=r.n===1;
    buttons[1].disabled=r.n===states.length;
  };
  for(const b of buttons)b.addEventListener('click',()=>{range.value=+range.value + Number(b.dataset.row);paint()});
  range.addEventListener('input',paint);
  paint();
}
