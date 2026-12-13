(() => {
const elem=id=>document.getElementById(id);
let mode=0,step=0;
const pc=[100,105,108,113], ops=['读','加','写'];
function refresh(){
 const sequence = mode?[0,0,0,1,1,1]:[0,0,1,1,1,0], reg=[0,0], k=[0,0];
 let shared=50, info='两个线程都从 PC 100 开始。T1 和 T2 下方的大数是各自的寄存器值，只有写回才会改变共享内存。';
 const path=document.querySelector('.trail');path.replaceChildren();
 sequence.forEach((i,j)=>{
   const op=k[i]++, who='T'+(i+1), tag=document.createElement('span');tag.textContent=who+' '+ops[op];
   if(j<step)tag.classList.add('past');
   if(j===step-1)tag.classList.add('on');
   path.append(tag);
   if(j>=step)return;
   if(op===0){reg[i]=shared;info=who+' 从共享内存读取 '+shared+'。'+(i?(mode?'T1 的结果已经写回，这次可以在它的基础上继续。':'T1 虽然已经算出 51，共享内存里却还是 50。'):'读完后，共享值保持不变。')}
   if(op===1){++reg[i];info=who+' 把寄存器加到 '+reg[i]+'，共享内存仍是 '+shared+'。'+(j===1?(mode?'接下来让 T1 完成写入。':'就在写回前切换到 T2，保留 T1 的 PC 和寄存器。'):'')}
   if(op===2){
     info=who+' 写回 '+reg[i]+'，共享值从 '+shared+' 变为 '+reg[i]+'。';
     shared=reg[i];
     if(j===5)info+=mode?'两次更新都保留了，结果为 52。':'T1 从 PC 108 继续，没有重读。两人都写入了 51。';
   }
 });
 const used=[0,0];sequence.slice(0,step).forEach(i=>used[i]++);
 for(let i=0;i<2;i++){
  elem('t'+(i+1)+'-pc').textContent='PC '+pc[used[i]];
  elem('t'+(i+1)+'-value').textContent=reg[i];
 }
 elem('shared').textContent=shared;document.querySelector('.trace-info').textContent=info;
 elem('trace-index').textContent=step+' / 6';elem('trace-prev').disabled=step===0;elem('trace-next').disabled=step===6;
 elem('trace-orig').setAttribute('aria-pressed',String(!mode));elem('trace-alt').setAttribute('aria-pressed',String(!!mode));
}
elem('trace-next').onclick=()=>{step=Math.min(6,step+1);refresh()};
elem('trace-prev').onclick=()=>{step=Math.max(0,step-1);refresh()};
elem('trace-reset').onclick=()=>{step=0;refresh()};
for(const [i,name] of ['trace-orig','trace-alt'].entries())elem(name).onclick=()=>{mode=i;step=0;refresh()};
refresh();

const blocks=[78,96,146,198,235,236,237,315,369,444,455,569,678,679];
const samples=[[268,400],[268,6000],[7000,9000],[15000,25000],[20000,36000],[1000,21000],[4095,1],[4095,2]];
const pick=elem('sfs-example'), ix=elem('sfs-off'), len=elem('sfs-len');
function recalc(){
 const grid=document.querySelector('.block-grid'), desc=document.querySelector('.block-answer');
 const x=ix.valueAsNumber, n=len.valueAsNumber, end=x+n-1, a=Math.floor(x/4096), b=Math.floor(end/4096);
 const ok=[x,n].every(v=>Number.isSafeInteger(v)&&v>=0);
 const within=ok&&x<57344&&end<57344, read=within&&n>0;
 grid.replaceChildren();
 for(const [i,p] of blocks.entries()){
  const cell=document.createElement('div'), logical=document.createElement('small'), physical=document.createElement('b');
  logical.textContent=i;physical.textContent=p;cell.append(logical,physical);
  if(read&&a<=i&&i<=b)cell.className=i<2?'direct':'indirect';
  grid.append(cell);
 }
 if(!ok)desc.textContent='起点和长度都要填非负整数。';
 else if(n===0)desc.textContent='请求 0 字节，无须读取任何文件内容块。';
 else if(!within)desc.textContent='已给映射只覆盖字节 0 至 57343，无法确定范围外的物理块号。';
 else{
  const result=blocks.slice(a,b+1).join(' → '), parts=[];
  for(let i=a;i<=b;i++)parts.push(Math.min(end+1,(i+1)*4096)-Math.max(x,i*4096));
  desc.textContent='最后一个字节在 '+x+' + '+n+' − 1 = '+end+'。按顺序读取 '+result+'，共 '+(b-a+1)+' 块。'+(parts.length>1?'分块核对得到 '+parts.join(' + ')+' = '+n+' 字节。':'块内偏移从 '+(x%4096)+' 到 '+(end%4096)+'。');
 }
}
pick.onchange=()=>{const [s,n]=samples[pick.selectedIndex];ix.value=s;len.value=n;recalc()};
for(const el of [ix,len])el.oninput=()=>{pick.selectedIndex=8;recalc()};
recalc();
})();
