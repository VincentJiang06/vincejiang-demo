// Store actual witnesses, not just set membership. Offsets in this function
// are zero-based and half-open. Only labels shown to readers are one-based.
export function cykTable(word,grammar={S:['AB'],A:['BB','a'],B:['AB','b']}) {
  const cells=[];
  for(let len=1;len<=word.length;len++){
    const row=cells[len-1]=[];
    for(let i=0;i+len<=word.length;i++){
      const item=row[i]={};
      for(const [v,choices] of Object.entries(grammar)){
        const add=(count,k,rhs)=>{
          if(!item[v])item[v]={count:0,origins:[]};
          item[v].count+=count;
          item[v].origins.push({count,k,rhs});
        };
        for(const rhs of choices){
          if(len===1&&rhs===word[i])add(1,0,rhs);
          if(rhs.length!==2)continue;
          for(let k=1;k<len;k++){
            const a=cells[k-1][i][rhs[0]],b=cells[len-k-1][i+k][rhs[1]];
            if(a&&b)add(a.count*b.count,k,rhs);
          }
        }
      }
    }
  }
  return cells;
}

export function classifyRun(input){
  const tape=[...input];
  const rows=[];
  function mark(j,v){
    tape[j]=v;
    rows.push(tape.join(''));
  }
  if(!/^0*1*2*$/.test(input))return {ok:false,reason:'段序错误',rows};
  for(let j=0;j<tape.length;j++){
    const v=tape[j];
    if(v==='2')return {ok:false,reason:'有多余的 2',rows};
    if(v!=='0'&&v!=='1')continue;
    mark(j,v==='0'?'X':'Y');
    const match=v==='0'?'1':'2';
    const k=tape.indexOf(match,j+1);
    if(k<0)return {ok:false,reason:'找不到可以配对的 '+match,rows};
    mark(k,v==='0'?'Y':'Z');
  }
  return {ok:true,reason:'全部字符都已配对',rows};
}
