const selectNode=k=>document.getElementById(k);
const panel=selectNode('cykBoard');
function selectCell(cells,word,len,i){
  for(const b of panel.querySelectorAll('button')){
    b.setAttribute('aria-pressed',String(+b.dataset.i===i&&+b.dataset.len===len));
  }
  const item=cells[len-1][i],cases=[];
  const name=(i,len)=>`V[${i+1}, ${i+len}]`;
  const interval=(i,len)=>name(i,len)+' = {'+Object.keys(cells[len-1][i]).join(', ')+'}';
  const add=s=>cases.push(s);
  if(len===1){
    add('单字符 '+word[i]+' 可以直接由 '+Object.keys(item).join('、')+' 写出。');
  }
  for(let k=1;k<len;k++){
    const paths=Object.entries(item).flatMap(([A,d])=>d.origins.filter(x=>x.k===k).map(x=>`${A} → ${x.rhs}（${x.count} 棵）`));
    add('在第 '+(i+k)+' 位后切开，'+interval(i,k)+'，'+interval(i+k,len-k)+'。'+(paths.length?'可用 '+paths.join('、')+'。':'没有匹配的二元规则。'));
  }
  const count=Object.entries(item).map(([A,x])=>A+' 为根有 '+x.count+' 棵').join('，');
  const proof=selectNode('cykProof');
  proof.replaceChildren();
  const p=document.createElement('p');
  p.textContent=name(i,len)+'　'+word.slice(i,i+len)+'　'+(count||'没有变量可以生成这段串');
  proof.append(p);
  const ol=document.createElement('ul');
  for(const s of cases){
    const li=document.createElement('li');li.textContent=s;ol.append(li);
  }
  proof.append(ol);
}
function fillTable(){
  const word=selectNode('cykWord').value,n=word.length;
  if(!/^[ab]{1,10}$/.test(word))return;
  const cells=cykTable(word),table=document.createElement('table');
  for(let len=n;len>0;len--){
    const tr=table.insertRow(),head=document.createElement('th');
    head.scope='row';head.textContent='长 '+len;tr.append(head);
    for(let i=0;i<=n-len;i++){
      const b=document.createElement('button');
      b.dataset.i=i;b.dataset.len=len;
      b.textContent=Object.keys(cells[len-1][i]).join(', ')||'∅';
      b.setAttribute('aria-label',`第 ${i+1} 至 ${i+len} 位，${b.textContent}`);
      b.onclick=()=>selectCell(cells,word,len,i);
      tr.insertCell().append(b);
    }
  }
  const bottom=table.insertRow();
  bottom.insertCell().textContent='位置';
  [...word].forEach((s,i)=>bottom.insertCell().textContent=(i+1)+' · '+s);
  panel.replaceChildren(table);
  const count=cells.at(-1)[0].S?.count||0;
  selectNode('cykResult').textContent=count?'接受。S 能生成 '+word+'，共有 '+count+' 棵语法树。':'拒绝。顶格不含起点 S。';
  selectCell(cells,word,n,0);
}
function runTM(){
  const value=selectNode('tmWord').value;
  if(!/^[012]{0,18}$/.test(value))return;
  const {ok,reason,rows}=classifyRun(value);
  const table=document.createElement('table');
  [value,...rows].forEach((s,i)=>{
    const tr=table.insertRow();
    tr.insertCell().textContent=i?'改写 '+i:'初始';
    const tape=tr.insertCell();
    [...s||'λ'].forEach((c,j)=>{
      const v=document.createElement('span');
      v.textContent=c;
      if(i&&c!==(i===1?value:rows[i-2])[j])v.className='newSymbol';
      tape.append(v);
    });
  });
  selectNode('tmTrace').replaceChildren(table);
  selectNode('tmResult').textContent=(ok?'接受。':'拒绝。')+reason+'。';
}
for(const [key,run] of [['cyk',fillTable],['tm',runTM]]){
  const form=selectNode(key+'Form');
  form.onsubmit=e=>{e.preventDefault();run()};
  for(const b of form.querySelectorAll('[data-example]'))b.onclick=()=>{
    selectNode(key+'Word').value=b.dataset.example;run();
  };
  run();
}
