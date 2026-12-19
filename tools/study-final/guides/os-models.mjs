// These pure models are also embedded in the offline reader. The UI never
// executes user code; it supplies bounded numeric parameters only.
export function osModels(){
  function disk(offset,count){
    const blocks=[4,20,27,28,29,36,39,41,42,45,100,102,103,140,141,145,148,149];
    const end=Math.min(offset+count,64*blocks.length);
    const rows=[];
    for(let pos=offset;pos<end;){
      const b=Math.floor(pos/64),next=Math.min(end,64*(b+1));
      const source=b<2?'直接 ['+b+']':b<10?'25 ['+(b-2)+']':'91 ['+(b-10)+']';
      rows.push([b,source,blocks[b],pos+'–'+(next-1),next-pos]);
      pos=next;
    }
    return {used:Math.max(0,end-offset),rows};
  }
  function schedule(delay,preempt){
    const jobs=[['P',0,17],['Q',10,10],['R',10,6]].map(([id,arrival,left])=>({id,arrival,left}));
    const log=[];
    let time=0,active=null;
    function emit(name,d){
      if(!d)return;
      if(log.at(-1)?.[0]===name)log.at(-1)[2]+=d;
      else log.push([name,time,time+d]);
      time+=d;
    }
    while(jobs.some(j=>j.left)){
      const available=jobs.filter(j=>j.left&&j.arrival<=time).sort((a,b)=>a.left-b.left||a.arrival-b.arrival);
      const choice=(!preempt&&active?.left)?active:available[0];
      if(choice!==active)emit('H',delay);
      active=choice;
      emit(choice.id,1);
      if(--choice.left===0)choice.finish=time;
    }
    const turns=jobs.map(j=>j.finish-j.arrival);
    return {turns,mean:turns.reduce((a,b)=>a+b,0)/3,time,log};
  }
  function pages(v){
    const a=v>>9,b=(v>>6)&7,d=v&63;
    const pt=({3:21,5:31,7:14})[a];
    const pfn=({21:{0:8},31:{1:17},14:{5:2}})[pt]?.[b];
    return {a,b,d,pt,pfn,entry:pt===undefined?null:pt*64+2*b,addr:pfn===undefined?null:pfn*64+d};
  }
  function frames(seq,size,policy){
    const resident=Array(size).fill(null),used=Array(size).fill(-1),bits=Array(size).fill(null);
    const rows=[];
    let hand=0,faults=0,replaced=0;
    for(const [i,page] of seq.entries()){
      let f=resident.indexOf(page);
      const hit=f!==-1,actions=[];
      if(!hit){
        faults++;
        f=resident.indexOf(null);
        if(f===-1){
          if(policy==='LRU')f=used.indexOf(Math.min(...used));
          else{
            if(policy==='CLOCK'){
              while(bits[hand]){
                actions.push('清帧 '+(hand+1));
                bits[hand]=0;
                hand=(hand+1)%size;
              }
            }
            f=hand;
          }
          replaced++;
          actions.push('换出页 '+resident[f]);
        }
        actions.push('装入帧 '+(f+1));
        resident[f]=page;
        if(policy!=='LRU')hand=(f+1)%size;
      }else actions.push('命中帧 '+(f+1));
      bits[f]=1;used[f]=i;
      const row=[i+1,page,...resident.map(v=>v??'–'),actions.join('，')];
      if(policy==='CLOCK')row.push(bits.map(v=>v??'–').join(''),hand+1);
      rows.push(row);
    }
    return {rows,faults,replaced};
  }
  function waits(cancel){
    const holds={A:'U',B:'V',C:'W',D:null},needs={A:'V',B:'W',C:'U',D:'W'};
    const alive=Object.keys(holds).filter(k=>k!==cancel),done=[],rows=[];
    while(alive.length){
      const entries=alive.map(k=>[k,alive.find(i=>holds[i]===needs[k])]);
      const choice=entries.find(([,b])=>!b)?.[0];
      rows.push([rows.length+1,entries.map(([k,b])=>k+' → '+(b||'可用')).join('，'),choice?'完成 '+choice:'无法推进']);
      if(!choice)break;
      done.push(choice);
      alive.splice(alive.indexOf(choice),1);
    }
    return {rows,done,alive};
  }
  return {disk,schedule,pages,frames,waits};
}
