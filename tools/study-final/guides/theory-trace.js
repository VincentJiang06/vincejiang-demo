for(const run of document.querySelectorAll('[data-machine]')){
  const m=machines[run.dataset.machine];
  const $=sel=>run.querySelector(sel);
  const form=$('form'),field=$('input');
  const prev=$('[data-count="-1"]'),next=$('[data-count="1"]'),end=$('[data-end]');
  const table=document.createElement('table');
  const entries=$('.runCells'),counter=$('.runIndex');
  const symbols=['步','所走的边','状态','剩余输入',...(m.init?['栈顶在左']:[])];
  const row=table.createTHead().insertRow();
  for(const name of symbols){
    const th=document.createElement('th');
    th.scope='col';th.textContent=name;row.append(th);
  }
  $('.gridtable').append(table);
  const body=table.createTBody();
  const states=Array.from(run.querySelectorAll('[data-state]'));
  const edges=Array.from(run.querySelectorAll('[data-hop]'));
  let i,result;
  function fieldBox(title,content){
    const span=document.createElement('span'),b=document.createElement('b');
    span.textContent=title;b.textContent=content;span.append(b);entries.append(span);
  }
  function render(index){
    const {path,ok,input}=result;
    i=Math.min(Math.max(0,index),path.length-1);
    prev.disabled=!i;next.disabled=end.disabled=i===path.length-1;
    const step=path[i];
    for(const state of states)state.toggleAttribute('data-active',state.dataset.state===step.state);
    for(const edge of edges)edge.toggleAttribute('data-active',+edge.dataset.hop===step.via);
    const area=$('.art');
    if(area.scrollWidth>area.clientWidth){
      const hit=$('[data-state][data-active]').getBoundingClientRect();
      const box=area.getBoundingClientRect();
      area.scrollLeft+=(hit.left+hit.right-box.left-box.right)/2;
    }
    counter.textContent=i+' / '+(path.length-1);
    entries.replaceChildren();
    fieldBox('状态',step.state);
    fieldBox('所走的边',step.move);
    fieldBox('剩余输入',input.slice(step.index)||'λ');
    if(m.init)fieldBox('栈顶在左',step.stack||'λ');
    const line=document.createElement('p');
    if(i===path.length-1){
      if(ok)line.textContent=m.empty?'接受。输入刚好用完，栈也为空。':'接受。输入已经耗尽，当前处于双圈终态。';
      else line.textContent='拒绝。所有可达配置都已检查。'+(step.index<input.length?'这条路径也不能读完整串。':m.empty?'这条路径读完了输入，栈中还有符号。':'这条路径读完了输入，却没能到终态。');
      line.className=ok?'passed':'failed';
    }else{
      const after=path[i+1],changes=after.index===step.index;
      line.textContent=changes?'下一步走 λ 边，比较栈和状态，剩余输入不变。':'下一步读 '+input[step.index]+(m.blank&&input[step.index]==='B'?'，这是右端的空白。':'。');
    }
    entries.append(line);
    for(const [j,tr] of Array.from(body.rows).entries())tr.toggleAttribute('data-current',i===j);
  }
  function launch(){
    if(!field.checkValidity()){field.reportValidity();return}
    result=traceMachine(m,field.value);
    const {path,ok,input}=result;
    body.replaceChildren();
    for(const [index,p] of path.entries()){
      const row=body.insertRow();
      const cells=[index,p.move,p.state,input.slice(p.index)||'λ',...(m.init?[p.stack||'λ']:[])];
      for(const v of cells)row.insertCell().textContent=v;
    }
    $('summary').textContent='查看完整轨迹与判定结果';
    table.createCaption().textContent=ok?'接受。下面是一条接受路径。':'拒绝。所有路径均失败，下面展示读得最远的一条。';
    render(0);
  }
  prev.onclick=()=>render(i-1);
  next.onclick=()=>render(i+1);
  end.onclick=()=>render(result.path.length-1);
  for(const b of form.querySelectorAll('[data-try]'))b.onclick=()=>{field.value=b.dataset.try;launch()};
  form.onsubmit=e=>{e.preventDefault();launch();render(result.path.length-1)};
  // Do not leave an old run under a newly edited input.
  field.oninput=()=>{if(field.checkValidity())launch();else {
    body.replaceChildren();table.deleteCaption();counter.textContent='—';entries.textContent='输入中有字母表以外的字符。';
    prev.disabled=next.disabled=end.disabled=true;
    for(const el of [...states,...edges])el.removeAttribute('data-active');
  }};
  launch();
}
