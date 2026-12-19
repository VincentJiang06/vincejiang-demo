import {svg,arrow,box,banner,node,text,circle,grid,path} from './draw.mjs';

const pin=(x,y,s,tone='quiet',size=17)=>box(x,y,Math.max(42,s.length*10+14),27,s,tone,size,0);
function weight(x,y,a,b,v,hot=false,t=0.26,r=26) {
  const d=Math.hypot(a-x,b-y), dx=(a-x)/d,dy=(b-y)/d, tone=hot?'trial':'quiet';
  return arrow(x+r*dx,y+r*dy,a-(r+2)*dx,b-(r+2)*dy,tone,hot?3.6:1.65)+
    (v?pin(x+t*(a-x),y+t*(b-y),v,tone):'');
}
const bias=(x,y,top,s)=>arrow(x,y+(top?-64:64),x,y+(top?-28:28),'link',1.6)+text(x,y+(top?-80:80),s,'link',17);
const drawPair=(x,a,b,top=115,bottom=287)=>node(x,top,a,'input',false,26,18)+node(x,bottom,b,'input',false,26,18);

// One row per destination. Labelling is explicit to avoid guessing whether the
// second subscript is the source or the destination in a particular exam.
export function backward(residual,stage=0){
  const n1=residual?['1','2','1','2']:['2','−0.5','2','0'];
  const vals=['i₁','i₂','h₁','h₂','h₃','h₄','o₁','o₂'];
  const [t,b]=[115,287], start=54,pre=270,active=418, end=741;
  const [first,second]=residual?[['1','0.5','1','−1'],['1','1']]:[['1','−0.5','0.5','−1'],['0.5','−1','−0.5','1']];
  const hot=stage>=3, names=['w₁₁','w₁₂','w₂₁','w₂₂','w₃₁','w₃₂','w₄₁','w₄₂'];
  const labels=stage?first.concat(second):names;
  let s=drawPair(start,...(stage?['2','−1']:vals.slice(0,2)))+
    drawPair(pre,...(stage?n1.slice(0,2):vals.slice(2,4)))+
    drawPair(active,...(stage?n1.slice(2):vals.slice(4,6)))+
    bias(pre,t,true,stage?'b₁ = '+(residual?'0':'0.5'):'b₁')+
    bias(pre,b,false,stage?'b₂ = '+(residual?'0':'−0.5'):'b₂');
  const pairs=[[t,t],[t,b],[b,t],[b,b]];
  for(const [i,[from,to]] of pairs.entries()){
    s+=weight(start,from,pre,to,labels[i],hot&&i===(residual?1:2),0.275);
  }
  for(const y of [t,b]){
    const tone=hot&&y===(residual?b:t)?'trial':'focus';
    s+=arrow(pre+26,y,active-28,y,tone,2.2)+text((pre+active)/2,y-22,'ReLU',tone,16);
  }
  if(residual){
    for(const [i,y] of [t,b].entries()){
      const out=stage>=2?['3','1'][i]:['h₅','h₆'][i], edge=hot&&i?'trial':'quiet';
      s+=node(510,y,'+','link',false,16,21)+node(603,y,out,'focus',false,26,18)+
        arrow(active+26,y,493,y,edge,2.4)+arrow(526,y,575,y,edge,2.4)+
        weight(603,y,end,201,stage?second[i]:['w₅₁','w₆₁'][i],hot&&i===1,.42);
      const dy=i?399:5;
      s+=path(`M54 ${y+(i?26:-26)}V${dy}H510V${y+(i?48:-48)}`,'link')+
        arrow(510,y+(i?48:-48),510,y+(i?17:-17),'link')+
        text(438,dy+(i?-20:20),i?'＋ i₂':'＋ i₁','link',17);
    }
    s+=node(end,201,stage>=2?'4':'o₁','focus',false,26,18)+bias(end,201,true,stage?'b₃ = 0':'b₃');
  }else{
    s+=drawPair(end,...(stage>=2?['0','−1.5']:['o₁','o₂']))+
      bias(end,t,true,stage?'b₃ = −1':'b₃')+bias(end,b,false,stage?'b₄ = 0.5':'b₄');
    for(const [i,[from,to]] of pairs.entries())s+=weight(active,from,end,to,labels[i+4],hot&&from===t,.265);
  }
  if(stage){
    const msg=residual?['','两个预激活为 1 和 2，两条 ReLU 都通过','加回输入后得到 3 和 1，线性输出为 4',
      'w₁₂ 的梯度为 2 × 1 × 1 × 1 × 2 = 4'][stage]:
      ['','第二个预激活为 −0.5，经 ReLU 后变为 0','输出为 0 和 −1.5，两个误差分别为 −1 和 −2',
        'w₂₁ 的两路贡献相加，0.5 − 2 = −1.5'][stage];
    s+=banner(msg,446,hot?'trial':'focus');
  }
  return svg(residual?'Two inputs and two identity additions, targeting w12':'Two linear outputs share the activated h3 and h4 inputs',s,stage?477:414);
}

export function countNetwork(key) {
  const {count,weights,biases,explain}={
    xnor:{count:2,weights:['−1','1','1','1'],biases:['+0.5','−1.5','−0.5'],explain:'00 和 11 分别触发一个隐藏节点，输出合并两个结果'},
    two:{count:3,weights:['1','1','1','−1'],biases:['−1.5','−2.5','−0.5'],explain:'第一个节点检测至少两个 1，第二个节点排除三个 1'},
    sample:{count:3,weights:['1','−1','1','1'],biases:['−2','+2','−2'],explain:'两个隐藏节点分别检查下限和上限，零分数算通过'},
    window:{count:4,weights:['1','1','1','−1'],biases:['−0.5','−2.5','−0.5'],explain:'第一个 1 打开下限，第三个 1 排除超出范围的输入'}
  }[key];
  const h=362, yi=Array.from({length:count},(_,i)=>54+i*246/(count-1));
  let s='';
  for(let j=0;j<2;j++){
    const cy=[92,262][j];
    for(const y of yi)s+=weight(82,y,376,cy,'',false);
    s+=node(376,cy,j?'b':'a','link',false,26)+
      text(405,cy+(j?54:-54),'每条入边 '+weights[j]+'　偏置 '+biases[j],'link',18,620)+
      weight(376,cy,705,177,weights[2+j],j===1&&weights[3]==='−1',0.5);
  }
  s+=yi.map((y,i)=>node(82,y,['x₁','x₂','x₃','x₄'][i],'input',false,26)).join('')+
    node(705,177,'y','focus',false,26)+text(705,120,'偏置 '+biases[2],'focus',18,630)+
    banner(explain,h+8);
  return svg('阈值网络。'+explain,s,h+39);
}

export function addition(step=0) {
  let s=box(78,64,125,52,'x = 3')+box(78,194,125,52,'y = −8')+box(350,251,129,52,'z = 2')+
    node(242,129,'+','link',false,24)+node(530,129,'×','link',false,24)+
    box(378,129,125,54,step?'q = −5':'q','link')+box(697,129,135,54,step?'f = −10':'f','focus')+
    arrow(141,64,221,117)+arrow(141,194,221,141)+arrow(266,129,314,129)+
    arrow(440,129,505,129)+arrow(554,129,628,129)+path('M415 251H530V188','quiet')+arrow(530,188,530,154);
  if(step>1)s+=arrow(696,80,541,80,'trial')+text(619,52,'∂f / ∂f = 1','trial',18)+
    arrow(515,80,377,80,'trial')+text(437,52,'× z = 2','trial',18)+
    arrow(572,151,572,251,'trial')+text(647,215,'× q = −5','trial',18);
  if(step>2)s+=arrow(292,80,154,34,'trial')+text(236,25,'× 1 = 2','trial',17);
  return svg('f = (x + y)z',s,296);
}

export function residualBlock(active=false) {
  let s=box(55,128,64,54,'x')+box(182,128,116,52,'Weight 1','link',18)+
    box(327,128,94,52,'ReLU','link',18)+box(475,128,116,52,'Weight 2','link',18)+
    node(606,128,'+','focus',false,22)+box(722,128,100,52,'ReLU','input',18);
  for(const [a,b] of [[87,123],[240,278],[374,415],[533,583],[628,670]])s+=arrow(a,128,b,128);
  s+=path('M55 101V31H606V77','focus')+arrow(606,77,606,104,'focus')+
    pin(329,31,active?'I':'Identity','focus',19)+text(322,185,active?'J ꜰ (x)':'F(x)','link',20,630);
  if(active)s+=banner('相加处保留恒等项 I，后面的 ReLU 仍会筛去负值',239);
  return svg('A two-layer branch, a parallel identity path, addition and ReLU',s,active?274:209);
}

export function gateCompare(){
  return svg('激活前后比较',grid([['z','ReLU(z)','σ(ReLU(z))','σ(z)'],['−4','0','0.500','0.018'],['−1','0','0.500','0.269'],['0','0','0.500','0.500'],['1','1','0.731','0.731']],
    42,13,[126,172,233,186],48,(i,j)=>!i?'input':i<3&&j===2?'trial':i<3&&j===3?'focus':'quiet',19)+
    banner('若达到 0.5 就判正，中间的 ReLU 让所有负输入也通过',290,'trial'),326);
}

export function trainingPlot(){
  const x=t=>68+t*5.45,y=v=>320-(v-15)*6.3;
  let s=arrow(68,320,626,320)+arrow(68,320,68,15)+text(82,12,'Top-1 error (%)','quiet',16,600,'start');
  for(let i=15;i<=60;i+=5)s+=lineTick(68,y(i),i);
  for(const t of [0,20,40,60,80,100])s+=text(x(t),338,''+t,'quiet',16);
  s+=text(657,324,'epoch','quiet',17);
  const v=[60,57,56,53,55,52,50,53,49,35,34,35,35,33,35,34,35,34,34,33,34,27,27,26,26,25.8,25.7,25.5,25.5,25.3,25.4,25.1];
  const times=[5,8,10,12,14,17,20,21,24,25,28,30,32,35,37,40,42,46,50,54,59,60,62,66,70,75,80,83,87,92,96,100];
  for(const [i,name] of ['ResNet · train','ResNet · val','SE-ResNet · train','SE-ResNet · val'].entries()){
    const tone=i<2?'input':'link', dash=i%2===0;
    const d=times.map((t,j)=>{
      const shift=([3.8,0,1.6,-2.1][i])*(t<25?.8:t<60?1:t<85?.85:.5);
      const value=Math.min(60,v[j]+shift+Math.sin(j*(i+1)/7)*(t<60?1:.33));
      return (j?'L':'M')+x(t).toFixed(1)+' '+y(value).toFixed(1);
    }).join('');
    s+=path(d,tone,2,false,dash)+path(`M634 ${52+37*i}h34`,tone,2,false,dash)+
      text(677,52+37*i,name,tone,14,570,'start');
  }
  return svg('Schematic training and validation error with two sharp drops near 25 and 60 epochs',s,357,816,620);
}
function lineTick(x,y,v){return path(`M${x-6} ${y}h6`,'quiet',1.4)+text(x-14,y,''+v,'quiet',14,500,'end');}

export function fourCurves(show=false) {
  const arcs=[
    ['M10 27Q16 116 155 119','M10 22C23 94 130 95 155 68'],
    ['M10 27Q16 110 155 119','M10 22Q30 93 155 92'],
    ['M10 123Q26 64 155 78','M10 106Q41 35 155 39'],
    ['M10 95C74 99 83 33 155 39','M10 120C74 125 83 57 155 62']
  ];
  let s='';
  for(const [i,curves] of arcs.entries()){
    const tone=show&&i===0?'focus':'input';
    s+=`<g transform="translate(${20+197*i} 32)">`+
      text(7,-10,i<2?'Loss':'Accuracy','quiet',17,620,'start')+
      arrow(0,143,170,143)+arrow(0,143,0,2)+path(curves[0],tone,3)+path(curves[1],'trial',3,false,true)+
      text(87,176,'ABCD'[i],tone,21,650)+'</g>';
  }
  s+=path('M142 251h55','input',3)+text(235,251,'Train','input',17)+path('M307 251h55','trial',3,false,true)+
    text(420,251,'Validation','trial',17)+text(661,251,'x = iterations','quiet',17);
  if(show)s+=banner('A 的验证损失回升时，训练损失还在继续下降',306);
  return svg('Four pairs of learning curves labeled A to D',s,show?340:277);
}
