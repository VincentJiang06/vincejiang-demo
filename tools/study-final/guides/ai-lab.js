const fmt=v=>String(+v.toFixed(4)).replace('-','−');
const nums=xs=>xs.map(fmt).join('，');
const row=(tag,items)=>'<tr>'+items.map(s=>'<'+tag+'>'+s+'</'+tag+'>').join('')+'</tr>';
const table=(heading,...rows)=>'<div class="gridtable" tabindex="0"><table><thead>'+row('th',heading)+'</thead><tbody>'+rows.map(items=>row('td',items)).join('')+'</tbody></table></div>';
const duo=(plot,body)=>'<div class="liveDiagram">'+plot+'<div>'+body+'</div></div>';
const drawCalc={
 '01'([base]){
   const {tp,fn,fp,tn,precision}=models.prevalence(base);
   return `<p>真实正类占 ${base}%，共 ${tp+fn} 人。固定检出率 90%，误报率 10%。</p>`+
    table(['真实 / 预测','报阳','报阴','人数'],['真实正类','TP '+tp,'FN '+fn,tp+fn],['真实负类','FP '+fp,'TN '+tn,fp+tn])+
    `<p>报阳共 ${tp+fp} 人，查准率为 ${tp} ÷ ${tp+fp} ≈ <strong>${fmt(precision*100)}%</strong>。</p>`;
 },
 '02'([w,b]){
   const m=models.residuals(w,b);
   const optimal=!m.offset&&!m.tilt;
   return duo(plots.regression(m),`<p>蓝点表示观测值，绿线是当前的预测。三个竖向残差依次为 ${nums(m.e)}。</p><p>残差和为 ${fmt(m.offset)}，按 x 加权的和为 ${fmt(m.tilt)}。平方和为 <strong>${fmt(m.rss)}</strong>。</p>`+
    (optimal?'<p>两个方向的导数都为零。当前直线使残差平方和最小。</p>':
     `<p>保持其余系数不变，试着把${m.offset?'截距':'斜率'}稍微${(m.offset||m.tilt)>0?'增大':'减小'}。</p>`));
 },
 '03'([rate]){
   const m=models.descent(rate),{factor,steps}=m;
   const note=rate===0?'学习率为零，参数不动。':rate<1?'始终在同一侧，逐渐接近最优点。':rate===1?'第 1 步到达最优点。':rate<2?'每一步换边，距离逐步缩小。':rate===2?'每步换边，距最优点始终为 3。':'每步换边，距离越变越大。';
   return duo(plots.descent(m),`<p>一步后偏差乘以 <strong>${fmt(factor)}</strong>，所以损失乘以 ${fmt(factor*factor)}。</p><p>${note}</p><p>第 8 步参数约为 ${fmt(steps[8].w)}，损失约为 ${fmt(steps[8].loss)}。</p>`);
 },
 '04'([u,label]){
   const m=models.margin(u,label),{v,f,s,conflict,plane}=m;
   const check=conflict?'新点与已有异类点重合，无法分离。':
    !plane?'两类的凸包相交，硬间隔无解。':
    s>=1?'旧解满足所有约束，仍然最优。'+(s===1?'新点恰好贴在支撑面上。':'新点在间隔带外。'):
    (s>0?'分类正确，但点落在带内。':s===0?'点恰好压在中线上。':'旧解把它分到另一类。')+'必须改变分界线或带宽。';
   const status=plane?`<p>新法向量为 (${nums(plane.w)})，偏置 ${fmt(plane.bias)}。总宽为 <strong>${fmt(plane.width)}</strong>。</p>`:'';
   return duo(plots.margin(m,u),`<p>新点 (${nums([u,v])}) 的旧分数 f = v − u = ${fmt(f)}。乘上标签后得到 <strong>${fmt(s)}</strong>。</p><p>${check}</p>`+status);
 },
 '05'([kind,split,cut]){
   const m=models.linkage(kind,split,cut);
   const list=m.history.map(({a,b,h,tie})=>`<li>${a} 和 ${b}　高度 ${fmt(h)}${tie?'（平局）':''}</li>`).join('');
   return duo(plots.linkage(m,cut),`<ol>${list}</ol><p>橙线在高度 ${fmt(cut)}。已合并的部分用绿色标出，剩 <strong>${m.forest.length} 簇</strong>，分别是 ${m.forest.join('、')}。</p>`+
    (kind===3?'':'<p>本次没有同高候选，改变平局规则不会影响结果。</p>'));
 },
 '06'([w,skip]){
   const {z,a,sum1,sum2,output,loss,slope,grad}=models.residual(w,skip);
   const next=w-.1*grad;
   const kink=z===0&&!skip?'<p>注意，断开跳连后，损失在折点左、右导数分别为 0 和 −2。这里取 0 是自动微分对 ReLU 的约定，普通导数不存在。</p>':'';
   return table(['w₁₂','预激活','ReLU 后','两路求和前'],[fmt(w),nums([1,z]),nums([1,a]),nums([sum1,sum2])])+
    `<p>输出 ${fmt(output)}，损失 ${fmt(loss)}。从损失往回，梯度为 (${fmt(output)} − 2) × 1 × ${slope} × 2 = <strong>${fmt(grad)}</strong>。</p><p>学习率取 0.1，只更新这条边，w₁₂ 变为 ${fmt(next)}，损失变为 ${fmt(models.residual(next,skip).loss)}。</p>`+kink;
 },
 '07'([space,center]){
   const {idx,terms,out}=models.convolution(center,space);
   const cells=Array.from({length:7},(_,i)=>'<span'+(idx.includes(i)?' class="picked"':'')+'><b>'+(1+i)+'</b><small>'+(idx.includes(i)?'×'+(2**idx.indexOf(i)):'·')+'</small></span>');
   return '<div class="kernelRow">'+cells.join('')+'</div>'+
    `<p>从索引 0 起，中心 ${center}，读坐标 ${nums(idx)}。三项相加为 ${terms.join(' + ')} = <strong>${out}</strong>，覆盖跨度 ${2*space+1} 格。</p>`;
 },
 '08'([q,mask]){
   const {z,weights,o,derivative}=models.attention(q,mask);
   return table(['q = '+fmt(q),'位置一','位置二','位置三'],['分数',fmt(z[0]),fmt(z[1]),mask?'屏蔽':0],['权重',...weights.map(fmt)],['值',0,4,10])+
    `<p>输出 4a₂ + 10a₃ ≈ <strong>${fmt(o)}</strong>。提高 q 时，输出的局部变化率为 ${fmt(derivative)}。${mask?'下一项权重始终为零。':'第三个分数固定，它的权重仍随前两项而变。'}</p>`;
 },
 '09'([edge]){
   const {trace,path,cost}=models.ucs(edge);
   const via=4+edge;
   const text=duo(plots.frontier(edge,path),`<p>经 B、A 到目标花 9，经 B、C 花 ${via}。${via===9?'费用相同，保留先发现的那条。':''}</p><p>取出目标后，返回 <strong>${[...path].join(' → ')}</strong>，费用 ${cost}。</p>`);
   return text+table(['取出','剩余记录'],...trace.map(({u,cost,stale,front})=>[u+'('+cost+')'+(stale?' 过期':''),front.join('　')||'空']));
 },
 '10'([h]){
   const {viaA,count,front,admissible}=models.astar(h);
   const rows=[['S','B(1)，A('+front+')'],['B',viaA?'A('+front+')，G(6)':'G(6)，A('+front+')']];
   if(viaA)rows.push(['A','G(4) 替换旧的 G(6)']);
   rows.push(['G','结束，费用 '+count]);
   return `<p>h(A) = ${h}，真实余程为 2。${admissible?'该估计可采纳。':'已经高估。'}${!admissible&&viaA?' 这次仍取到最优解。':''}${h===4?' 取较早入队的 A 赢得平局。':''}</p>`+
     table(['弹出','前沿按 f 升序排列'],...rows);
 },
 '11'([threshold,suppress]){
   const m=models.froc(threshold,suppress);
   const {tp,fp,precision,statuses,scores}=m;
   return duo(plots.froc(m),`<p>正确框 ${tp} 个，误报框 ${fp} 个。绿色点给出平均每图误报数与召回率，坐标为 <strong>(${fp}/3，${tp}/3)</strong>。</p><p>${precision===null?'没有保留框，查准率分母为零，不能计算。':'查准率为 '+tp+' ÷ '+(tp+fp)+' ≈ '+fmt(precision*100)+'%。'}</p>`)+
     '<div class="detectionStrip">'+statuses.map((s,i)=>`<span data-hit="${s.startsWith('命中')?'yes':['重复','背景'].includes(s)?'no':''}"><b>${scores[i]}%</b>${s}</span>`).join('')+'</div>';
 },
 '12'([k,site]){
   const {weights,map,parts,score,occluded}=models.gradcam(k,site);
   const contrast=parts[site]<0&&map[site]>0;
   return `<p>梯度的通道均值为 (${nums(weights)})。把两个系数分别乘回两张特征图，相加并取正部。</p>`+
     table(['比较对象','左格','右格'],['Grad-CAM 热度',...map.map(fmt)],['分数的真实贡献',...parts.map(fmt)])+
     `<p>遮住${site?'右':'左'}格，分数从 ${fmt(score)} 变为 ${fmt(occluded)}。原分数减新分数为 <strong>${fmt(parts[site])}</strong>。${contrast?'遮挡后分数反而上升，即使热图有正值。':''}</p>`;
 },
 '13'([angle,x,y]){
   const m=models.transform(angle,x,y);
   return duo(plots.axes(m,x),`<p>相机横轴与纵轴在基座系里分别是 (${nums([m.c,m.s])}) 与 (${nums([-m.s,m.c])})。</p><p>沿两轴分别走 ${x}、${y}，位移为 <strong>(${nums(m.delta)})</strong>。</p><p>从相机原点 (3，4) 出发，抵达 <strong>(${nums(m.point)})</strong>。</p>`);
 }
};
for(const group of document.querySelectorAll('[data-example]')){
  const fields=Array.from(group.querySelectorAll('input,select'));
  const result=group.nextElementSibling;
  function run(){
    for(const slider of fields)if(slider.type==='range'){
      slider.parentElement.querySelector('output').value=fmt(+slider.value);
    }
    result.innerHTML=drawCalc[group.dataset.example](fields.map(i=>+i.value));
  }
  group.addEventListener('input',run);
  group.addEventListener('change',run);
  group.querySelector('.resetCalc').onclick=()=>{
    for(const field of fields)if(field.tagName==='SELECT')field.selectedIndex=0;else field.value=field.defaultValue;
    run();
  };
  run();
}
for(const button of document.querySelectorAll('[data-save]')){
  button.hidden=false;
  button.onclick=()=>{
    const svg=button.closest('figure').querySelector('.net-wide').cloneNode(true);
    svg.removeAttribute('class');
    const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url;
    link.download='CSCI3230-'+button.dataset.save.toUpperCase()+'.svg';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  };
}
