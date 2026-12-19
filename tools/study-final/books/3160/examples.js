(() => {
'use strict';
const cell=(value,cls='')=>{
 const el=document.createElement('span');
 el.textContent=value;
 el.className=cls;
 return el;
};
function binary(root) {
 const values=[5,9,12,17,26,28,35,38,41,47,52,68,69,72,83,88];
 const target=root.querySelector('select');
 let round=0;
 function render(){
   const v=Number(target.value);
   let l=1,r=values.length,m=0,done=false;
   let note='候选区间 [1, 16]。每格上方是下标，下方是数值。第一次会读到几？';
   for(let k=1;k<=round;k++){
     m=Math.floor((l+r)/2);
     const x=values[m-1];
     note='第 '+k+' 轮，在 ['+l+', '+r+'] 读第 '+m+' 格。';
     if(x===v){
       note+='找到 '+v+'，查询成功。';
       done=true;
       break;
     }
     if(x<v)l=m+1;else r=m-1;
     note+=x+(x<v?' < ':' > ')+v+'，'+(x<v?'左端移到 '+l:'右端移到 '+r)+'。';
     done=l>r;
     note+=done?'区间 ['+l+', '+r+'] 已空，没有 '+v+'。':'接着查 ['+l+', '+r+']。';
   }
   root.querySelector('.array').replaceChildren(...values.map((x,i)=>{
     const pos=i+1, item=cell(x,pos===m?'here':pos<l||pos>r?'out':'');
     const addr=document.createElement('small');
     addr.textContent=pos;
     item.prepend(addr);
     return item;
   }));
   root.querySelector('.step').textContent=note;
   root.querySelector('[data-next]').disabled=done;
   root.querySelector('[data-back]').disabled=!round;
 }
 root.querySelector('[data-next]').onclick=()=>{round++;render()};
 root.querySelector('[data-back]').onclick=()=>{round--;render()};
 target.onchange=root.querySelector('[data-reset]').onclick=()=>{round=0;render()};
 render();
}
function lcs(root){
 const x='ABCBDAB',y='BDCABA';
 const len=Array.from({length:x.length+1},()=>Array(y.length+1).fill(0));
 for(let i=1;i<=x.length;i++)for(let j=1;j<=y.length;j++){
   len[i][j]=x[i-1]===y[j-1]?len[i-1][j-1]+1:Math.max(len[i-1][j],len[i][j-1]);
 }
 const path=[[x.length,y.length,'']];
 function render(){
   const [i,j,s]=path.at(-1), done=!i||!j, same=!done&&x[i-1]===y[j-1];
   const moves={
     diag:same&&[i-1,j-1,x[i-1]+s],
     up:!done&&!same&&len[i-1][j]===len[i][j]&&[i-1,j,s],
     left:!done&&!same&&len[i][j-1]===len[i][j]&&[i,j-1,s]
   };
   const options=Object.values(moves).filter(Boolean);
   const has=(list,r,c)=>list.some(([a,b])=>a===r&&b===c);
   const cells=Array.from(' ∅'+y,z=>cell(z,'label'));
   len.forEach((row,r)=>{
     cells.push(cell(r?x[r-1]:'∅','label'));
     row.forEach((v,c)=>cells.push(cell(v,r===i&&c===j?'here':has(options,r,c)?'option':has(path,r,c)?'trail-cell':'')));
   });
   root.querySelector('.matrix').replaceChildren(...cells);
   root.querySelector('output').textContent=s||'∅';
   let msg='在 ('+i+', '+j+')，还需取 '+len[i][j]+' 个字符。';
   if(done)msg='其中一个前缀已空，恢复出 '+s+'，长度为 '+s.length+'。试试从另一个方向出发。';
   else if(same)msg+='末字符同为 '+x[i-1]+'，把它放在已取部分的左边，再走向左上。';
   else msg+=x[i-1]+' 和 '+y[j-1]+' 不同。'+(options.length===2?'上方和左方都能保留长度，任选一个方向。':'只有'+(moves.up?'上':'左')+'方保留了当前长度。');
   root.querySelector('.step').textContent=msg;
   for(const [key,move] of Object.entries(moves)){
     const b=root.querySelector('[data-'+key+']');
     b.disabled=!move;
     b.onclick=()=>{path.push(move);render()};
   }
   root.querySelector('[data-back]').disabled=path.length===1;
 }
 root.querySelector('[data-back]').onclick=()=>{path.pop();render()};
 root.querySelector('[data-reset]').onclick=()=>{path.length=1;render()};
 render();
}
binary(document.getElementById('binary-lab'));
lcs(document.getElementById('lcs-lab'));
})();

(() => {
'use strict';
const root=document.getElementById('center-lab'), svg=root.querySelector('svg');
const pts={"A": [20.921875, 4.007812], "B": [147.191407, 24.980469], "p2": [49.027344, 6.6875], "C": [23.597657, -15.625], "c1": [0.0, 0.0], "c2": [183.089844, 12.246094], "c3": [127.488281, 49.65625], "D": [169.019531, 52.058594], "p1": [168.675781, 24.945312], "E": [138.8125, -3.199219], "F": [151.171875, 13.617188], "G": [124.742188, 26.316406], "H": [4.960938, 30.09375]};
const labels={c1:'c₁',c2:'c₂',c3:'c₃',p1:'p₁',p2:'p₂'};
const label=p=>labels[p]||p;
const first=root.querySelector('select');
for(const p of ['c1','c2','c3','p1','p2',...'ABCDEFGH']){
 first.add(new Option(label(p),p));
}
let count=1;
function distance(p,c){return Math.hypot(pts[p][0]-pts[c][0],pts[p][1]-pts[c][1])}
function distanceTable(centers,rows,worst){
 const table=root.querySelector('table');
 function row(group,values,mark=false){
   const tr=group.insertRow();
   for(const [j,v] of values.entries()){
     const th=!j||group===table.tHead;
     const cell=document.createElement(th?'th':'td');
     if(th)cell.scope=group===table.tHead?'col':'row';
     if(mark&&j===values.length-1)cell.className='worst';
     cell.textContent=v;
     tr.appendChild(cell);
   }
 }
 table.tHead.replaceChildren();table.tBodies[0].replaceChildren();
 row(table.tHead,['点',...centers.map(p=>'到 '+label(p)),'最近距离']);
 for(const r of rows)row(table.tBodies[0],[label(r.point),...centers.map(p=>distance(r.point,p).toFixed(2)),r.d.toFixed(2)],r===worst);
}
const buttons=Array.from(root.querySelectorAll('[data-n]'));
function put(name,attrs,label=''){
 const el=document.createElementNS('http://www.w3.org/2000/svg',name);
 for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
 el.textContent=label;
 svg.append(el);
}
function render(n){
 count=n;
 const centers=[first.value];
 let rows,worst;
 for(let i=0;i<n;i++){
   rows=Object.keys(pts).map(point=>{
     const options=centers.map(c=>({point,c,d:distance(point,c)}));
     return options.reduce((a,b)=>a.d<=b.d?a:b);
   });
   worst=rows.reduce((a,b)=>a.d>=b.d?a:b);
   if(i+1<n)centers.push(worst.point);
 }
 svg.replaceChildren();
 for(const {point:p,c} of rows){
   const hot=p===worst.point;
   put('line',{x1:pts[p][0],y1:pts[p][1],x2:pts[c][0],y2:pts[c][1],
     stroke:hot?'var(--ochre)':'var(--dim)','stroke-width':hot?1.8:.6,opacity:hot?1:.6});
 }
 for(const [p,[x,y]] of Object.entries(pts)){
   const selected=centers.includes(p), hot=worst.point===p;
   const fill=selected?'var(--color)':hot?'var(--accent)':'var(--ink)';
   put('circle',{cx:x,cy:y,r:selected?3.8:hot?2.9:2,fill,stroke:'var(--paper)','stroke-width':.65});
   if(selected)put('circle',{cx:x,cy:y,r:1.4,fill:'var(--paper)'});
   const [dx,dy]=({p1:[2,11],c3:[0,11],p2:[0,11],F:[9,-4],B:[0,11],D:[1,11],A:[-7,10]})[p]||[0,-7];
   put('text',{x:x+dx,y:y+dy,fill,'text-anchor':'middle'},label(p));
 }
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.n)===n)));
 root.querySelector('output').textContent='覆盖半径 '+worst.d.toFixed(2);
 root.querySelector('.step').textContent='空心圆是按顺序选出的站点 '+centers.map(label).join('、')+'。最远的是 '+label(worst.point)+'，到最近的 '+label(worst.c)+' 还要走 '+worst.d.toFixed(2)+(n<3?'。下一站选在 '+label(worst.point)+'。':'。三个名额都已用完。');
 distanceTable(centers,rows,worst);
}
for(const b of buttons)b.onclick=()=>render(Number(b.dataset.n));
first.onchange=()=>render(count);
render(1);
})();
