import {esc} from '../study.mjs';

// All geometry and type are embedded so a saved SVG keeps the same layout offline.
const ink='#193b36', muted='#435f58', green='#086854', amber='#97431f', line='#baccc2', paper='#fffef9', mint='#e3f1e8', peach='#fae9d8';
const t=(x,y,s,{size=15,color=ink,bold=false,align='start',mono=false}={})=>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${bold?680:440}" text-anchor="${align}"${mono?' font-family="Menlo,Consolas,monospace"':''}>${esc(String(s))}</text>`;
const box=(x,y,w,h,fill=paper,stroke=line,r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
const note=(x,y,s)=>t(x,y,s,{size:14,color:muted});
const strong=(x,y,s)=>t(x,y,s,{bold:true,color:green});
function arr(x1,y1,x2,y2,color=green){
  const a=Math.atan2(y2-y1,x2-x1), tip=(r,s)=>[(x2-r*Math.cos(a)+s*Math.sin(a)).toFixed(1),(y2-r*Math.sin(a)-s*Math.cos(a)).toFixed(1)].join(',');
  return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${color}" stroke-width="1.8" fill="none"/><polygon points="${tip(0,0)} ${tip(7,3.5)} ${tip(7,-3.5)}" fill="${color}"/>`;
}
function mat(x,y,values,sz,select=()=>false,mode='input'){
  return values.map((row,i)=>row.map((n,j)=>{
    const hi=select(i,j), neg=n<0, fill=hi?(mode==='pool'?green:peach):neg?'#f0f1ed':paper;
    return box(x+sz*j,y+sz*i,sz,sz,fill,hi?(mode==='pool'?green:amber):line,0)+
      t(x+sz*(j+.5),y+sz*(i+.5)+5,String(n).replace('-','−'),{size:sz<25?14:16,align:'middle',bold:hi,color:hi?(mode==='pool'?'#fff':amber):ink});
  }).join('')).join('');
}
function badge(x,y,w,label,fill=mint,fg=green){
  return box(x,y,w,30,fill,'none',5)+t(x+w/2,y+20,label,{align:'middle',bold:true,color:fg});
}
const X=[[3,0,2,1,3],[3,1,0,1,2],[3,2,0,2,2],[1,0,0,3,3],[1,3,0,0,1]];
const K=[[1,0],[0,-1]];
const Z=X.slice(0,-1).map((row,i)=>row.slice(0,-1).map((n,j)=>n-X[i+1][j+1]));
const A=Z.map(row=>row.map(n=>Math.max(0,n)));
const M=[0,1].map(i=>[0,1].map(j=>Math.max(...A.slice(2*i,2*i+2).flatMap(r=>r.slice(2*j,2*j+2)))));
const win=(i,j)=>A[i][j]===M[i>>1][j>>1];
const cnn={
  key:'cnn', label:'CNN', kicker:'L07 · 卷积神经网络', title:'CNN 如何把像素变成类别？',
  route:'卷积 → ReLU → 池化 → 分类 → 反向更新',
  caption:'图中只跟踪一幅 5 × 5 单通道图像。橙框圈出参与第一个卷积输出的像素，深绿色格子标出池化的四个赢家。所有矩阵和分类分数来自同一次计算。',
  panels:[
    ['用同一个核扫描整幅图','输入 5×5×1　→　卷积输出 4×4×1',
      mat(15,65,X,22,(i,j)=>i<2&&j<2)+mat(169,65,K,25,()=>true)+
      note(165,137,'核 K，偏置 b=0')+note(165,159,'步幅 1，填充 0')+
      t(15,200,'首格 = 3×1 + 0×0 + 3×0 + 1×(−1) = 2',{size:15,bold:true})+
      note(15,227,'窗口右移一格再算，换行后仍用这四个权重。')],
    ['保留正响应','先加偏置得到 Z，再逐格做 ReLU',
      mat(17,68,Z,25,(i,j)=>!i&&!j)+arr(130,117,179,117)+mat(197,68,A,25,(i,j)=>!i&&!j)+
      strong(17,192,'Z · 卷积响应')+strong(197,192,'A · 激活图')+
      note(15,220,'A = max(0, Z)。例如右上角 −1 变为 0。')],
    ['池化后按行展开','每个 2×2 区块取最大值，步幅 2',
      mat(16,68,A,26,win,'pool')+`<path d="M68 68v104 M16 120h104" stroke="${ink}" stroke-width="2.5"/>`+
      arr(131,114,166,114)+mat(179,88,M,28,()=>true,'pool')+t(15,194,'4×4×1 → 2×2×1 → q = [2, 1, 3, 2]',{bold:true})+
      note(15,220,'池化和展平都没有可训练参数。')],
    ['从特征算分类概率','全连接层 · 两个类别，共四个输入特征',
      t(15,85,'类别 0 的权重 [0, 0, 0, 0]，分数 z₀ = 0')+
      t(15,113,'类别 1 的权重 [1, −1, 0, 0]，分数 z₁ = 1')+
      note(15,138,'两个偏置初值均为 0。softmax 归一化后')+
      box(16,155,309,27,'#e6ece5','none')+box(16,155,83,27,'#d2dfd4','none')+box(99,155,226,27,green,'none')+
      t(57,174,'0.269',{align:'middle',bold:true})+t(212,174,'0.731',{align:'middle',bold:true,color:'#fff'})+
      strong(15,209,'预测类别 1。真值若为 1，')+note(15,231,'交叉熵 L = −ln(0.731…) ≈ 0.313。')],
    ['把预测误差传回像素窗口','训练时从输出向输入反推',
      badge(15,68,84,'分类误差',peach,amber)+arr(104,83,124,83,amber)+badge(130,68,87,'池化赢家',peach,amber)+arr(222,83,242,83,amber)+badge(248,68,80,'卷积核',peach,amber)+
      t(15,126,'① 分数梯度 p − y = [0.269, −0.269]。')+
      t(15,153,'② 乘分类权重转置，得到各池化格梯度')+
      t(37,178,'[−0.269, +0.269, 0, 0]。')+
      t(15,205,'③ 每格只传给池化赢家，ReLU 只放行')+
      t(37,228,'正响应。其余位置本例均收不到梯度。')],
    ['合并共享权重的贡献','训练时更新参数，推理时固定参数',
      t(15,83,'核的左上权重 K₀₀ 在各个窗口重复使用。')+
      t(15,111,'两个有梯度的窗口，左上像素分别是 3、2。')+
      strong(15,143,'∂L/∂K₀₀ ≈ −0.269×3 + 0.269×2 = −0.269')+
      t(15,172,'学习率 0.1 时，K₀₀ 从 1 更新为约 1.027。')+
      note(15,206,'卷积层 4 个权重 + 1 个偏置，分类层 8 + 2。')+
      note(15,229,'共 15 个可训练参数，滑动次数不会增加参数。')]
  ]};
const rnn={
  key:'rnn',label:'RNN',kicker:'L08 · 循环神经网络',title:'RNN 如何按顺序读完三个输入？',
  route:'按时刻读入 → 传递状态 → 末步分类 → 沿时间反传',
  caption:'图中把同一个 tanh 循环单元展开三次。向右的箭头传递隐藏状态，反向的橙色箭头传递梯度。例子只在最后一步预测一个二分类标签。',
  panels:[
    ['把循环沿时间展开','同一个单元读三次，各步共享一套权重',
      [0,1,2].map((i)=>{const x=64+i*97;return badge(x,102,69,'h'+['₁','₂','₃'][i])+t(x+34,69,['x₁ = 1','x₂ = 0','x₃ = −1'][i],{align:'middle'})+arr(x+34,75,x+34,99)+arr(x-27,117,x-2,117)}).join('')+
      t(9,122,'h₀',{bold:true})+note(15,164,'初始状态 h₀=0。每个 hₜ 都带着前缀信息。')+
      t(15,196,'xₜ 是当前输入向量，例如词的 embedding。')+note(15,225,'本例每步输入和隐藏状态都缩为一个数。')],
    ['放大一个循环单元','先合并新输入和旧状态，再施加非线性',
      badge(16,65,92,'Wₓ xₜ')+badge(16,119,92,'Wₕ hₜ₋₁')+arr(110,80,150,103)+arr(110,133,150,107)+
      badge(155,91,58,'+ b')+arr(217,106,242,106)+badge(247,91,75,'tanh')+
      strong(15,179,'aₜ = Wₓ xₜ + Wₕ hₜ₋₁ + b，hₜ = tanh(aₜ)')+
      note(15,205,'本例 Wₓ=1，Wₕ=0.5，b=0。tanh 将数值')+
      note(15,227,'限制在 (−1, 1)，其导数为 1 − hₜ²。')],
    ['沿三个时刻手算','每一行都使用上一行算出的 h',
      ['t','xₜ','aₜ = xₜ + 0.5hₜ₋₁','hₜ'].map((s,i)=>t([23,66,113,261][i],82,s,{bold:true,color:green})).join('')+
      [[1,'1','1 + 0','0.762'],[2,'0','0 + 0.381','0.363'],[3,'−1','−1 + 0.182','−0.674']].map((r,i)=>box(14,92+i*32,319,29,i%2?paper:mint,'none',2)+r.map((s,j)=>t([23,66,113,261][j],112+i*32,s)).join('')).join('')+
      note(15,210,'第二步输入为 0，h₂ 仍保留第一步的信息。')+
      note(15,232,'逐步计算用未舍入值，本图只显示三位小数。')],
    ['从末状态读出预测','多对一分类 · 只在 t=3 定义损失',
      badge(15,66,82,'h₃')+arr(102,81,125,81)+badge(130,66,82,'logit z')+arr(216,81,239,81)+badge(245,66,84,'p(y=1)')+
      t(15,124,'输出权重 w=1，偏置 c=0。')+
      t(15,152,'z = w h₃ + c ≈ −0.674。')+
      strong(15,179,'p = sigmoid(z) ≈ 0.338，预测类别 0。')+
      note(15,207,'阈值为 0.5。真值 y=0 时，二元交叉熵')+
      note(15,230,'L = −ln(1 − p) ≈ 0.412。')],
    ['误差怎样传回第一步','BPTT · 沿展开后的计算图使用链式法则',
      [0,1,2].map((i)=>badge(15+i*120,70,81,['δ₁  .017','δ₂  .080','δ₃  .184'][i],peach,amber)+(i?arr(11+i*120,85,i*120-19,85,amber):'')).join('')+
      t(15,129,'δₜ 表示损失对激活前 aₜ 的导数。')+
      t(15,157,'从末步算 δ₃ = (p − y) w (1 − h₃²)。')+
      strong(15,184,'前两步 δₜ = Wₕ δₜ₊₁ (1 − hₜ²)。')+
      note(15,211,'同一乘法反复出现，长序列中梯度可能消失')+
      note(15,233,'或爆炸。本例回传到第 1 步只剩约 0.017。')],
    ['累加三个时刻再更新','同一个 Wₕ 接收所有使用位置的梯度',
      strong(15,83,'∂L/∂Wₕ = δ₁h₀ + δ₂h₁ + δ₃h₂')+
      t(15,111,'≈ 0 + 0.07992×0.76159')+t(28,135,'+ 0.18415×0.36340 ≈ 0.12779。')+
      t(15,165,'学习率 0.1 时，Wₕ 从 0.5 变为约 0.4872。')+
      note(15,196,'本例共五个参数 Wₓ、Wₕ、b、w、c。')+
      note(15,222,'增加时刻数会拉长计算图，参数数量不变。')]
  ]};

// One post-norm encoder block. The two heads start with complementary column selectors.
const tokens = [[1,0,0,1],[0,1,1,0],[1,0,1,0]];
const fixed = n=>n.toFixed(3).replace('-','−');
const row = xs=>'['+xs.map(fixed).join(', ')+']';
const softmax = xs=>{
  const exp=xs.map(x=>Math.exp(x-Math.max(...xs)));
  const total=exp.reduce((a,b)=>a+b);
  return exp.map(v=>v/total);
};
const norm = xs=>{
  const mean=xs.reduce((a,b)=>a+b)/xs.length;
  const variance=xs.reduce((a,b)=>a+(b-mean)**2,0)/xs.length;
  return xs.map(x=>(x-mean)/Math.sqrt(variance+1e-5));
};
const heads=[0,2].map(start=>{
  const projected=tokens.map(x=>x.slice(start,start+2));
  const q=projected[0];
  const weights=softmax(projected.map(k=>(k[0]*q[0]+k[1]*q[1])/Math.sqrt(2)));
  const values=q.map((_,j)=>weights.reduce((sum,a,i)=>sum+a*projected[i][j],0));
  return {weights,values};
});
const mixed=heads.flatMap(head=>head.values);
const u=norm(tokens[0].map((x,i)=>x+mixed[i]));
const encoded=norm(u.map(x=>x+Math.max(0,x)));
const probs=softmax([0,encoded[0]]);
const dw=(probs[1]-1)*encoded[0];
function attentionRow(y,weights){
  return weights.map((a,i)=>{
    const x=77+84*i;
    return box(x,y,80,30,a>.45?green:a>.3?'#bcdfcc':mint,'none',3)+
      t(x+40,y+21,fixed(a),{align:'middle',color:a>.45?'#fff':ink,bold:true});
  }).join('');
}
const transformer={
  key:'transformer',label:'Transformer',kicker:'L08 · Transformer 编码器',title:'Transformer 如何汇总整句信息？',
  route:'输入 → 双头注意力 → 残差与前馈层 → 分类 → 更新',
  caption:'读图时跟着 [CLS] 这一行走。它是加在句首的分类标记，两个注意力头从同一组输入中取回不同信息。图中用一层双向编码器，先做残差相加，再做 LayerNorm。显示值保留三位小数，后续计算使用未舍入值。',
  footer:'第 5 步读出预测，第 6 步更新参数',
  panels:[
    ['把位置加进每个词向量','X = 词元嵌入 + 位置编码，共 3 行、4 列',
      ['[CLS]','白','猫'].map((name,i)=>t(56,89+i*26,name,{align:'end',bold:!i})).join('')+
      mat(67,70,tokens,26,(_,j)=>j<2)+
      badge(190,61,144,'Q · 想找什么')+badge(190,96,144,'K · 如何匹配')+badge(190,131,144,'V · 取回什么')+
      t(15,187,'本例头 1 取橙色两列，头 2 取其余两列。')+
      note(15,211,'每头用三套投影得到 Q、K、V。它们')+
      note(15,232,'从相同的选列方式开始，训练时各自更新。')],
    ['用查询和键计算匹配分数','头 1 的 [CLS] 查询 q = [1, 0]，键宽为 2',
      t(15,83,'三个键依次为 [1, 0]、[0, 1]、[1, 0]。')+
      strong(15,108,'qKᵀ / √2 ≈ [0.707, 0, 0.707]')+
      note(15,133,'在这三个位置之间做一次 softmax')+
      arr(38,143,38,163)+attentionRow(143,heads[0].weights)+
      t(15,200,'按这些权重把三个 V 向量相加，得到')+
      strong(15,227,'头 1 ≈ '+row(heads[0].values)+'，权重和为 1。')],
    ['两个头分别取值，再按列拼接','每行显示一个头在 [CLS] 位置的注意力权重',
      ['[CLS]','白','猫'].map((s,i)=>t(117+i*84,79,s,{align:'middle',color:muted,size:14})).join('')+
      strong(16,105,'头 1')+attentionRow(85,heads[0].weights)+strong(16,140,'头 2')+attentionRow(120,heads[1].weights)+
      t(15,174,'头 2 ≈ '+row(heads[1].values)+'。取输出投影 Wₒ = I。',{size:14})+
      note(15,201,'拼接后恢复 4 维，与原始输入同宽。')+
      strong(15,227,'M 的首行 ≈ '+row(mixed))],
    ['经过两次残差与归一化','每次都加回子层输入，再沿这一行做归一化',
      badge(14,66,82,'X + M')+arr(100,81,119,81)+badge(124,66,67,'LN')+arr(196,81,215,81)+badge(220,66,112,'U · 中间状态')+
      t(15,121,'U 首行 ≈ '+row(u),{size:14})+
      t(15,148,'逐行做前馈变换。本例两层权重都取 I，')+
      t(15,171,'偏置取 0，因此 FFN(U) = ReLU(U)。')+
      strong(15,200,'H = LN(U + FFN(U))')+
      t(15,227,'H 首行 ≈ '+row(encoded),{size:14,bold:true})],
    ['读出分类概率与损失','取 H 的 [CLS] 行 h，送入两类线性分类器',
      t(15,83,'类别 0 的权重全为 0，类别 1 取 [1, 0, 0, 0]。',{size:14})+
      strong(15,110,'分类分数 z = h Wc ≈ [0, '+fixed(encoded[0])+']')+
      note(15,135,'这次 softmax 沿类别计算，得到预测概率。')+
      box(15,149,320*probs[0],29,'#d2dfd4','none')+box(15+320*probs[0],149,320*probs[1],29,green,'none')+
      t(50,169,fixed(probs[0]),{align:'middle',bold:true})+t(208,169,fixed(probs[1]),{align:'middle',bold:true,color:'#fff'})+
      t(15,204,'预测类别 1。若真值也是 1，交叉熵为')+
      strong(15,229,'L = −ln p₁ ≈ '+fixed(-Math.log(probs[1]))+'。')],
    ['从分类误差反传到注意力','训练时先计算全部梯度，再统一更新权重',
      badge(14,68,78,'Q、K、V',peach,amber)+arr(118,83,97,83,amber)+badge(123,68,103,'编码器输出',peach,amber)+arr(252,83,231,83,amber)+badge(257,68,81,'损失 L',peach,amber)+
      t(15,126,'分数梯度 p − y ≈ '+row([probs[0],probs[1]-1])+'。')+
      t(15,154,'类别 1 的首个权重 w 收到的梯度为')+
      strong(15,180,'∂L/∂w = (p₁ − 1) h₁ ≈ '+fixed(dw)+'。')+
      t(15,206,'学习率为 0.1 时，w 从 1 变为约 '+fixed(1-.1*dw)+'。')+
      note(15,231,'残差把梯度分给直连路径和子层，两路再相加。')]
  ]};


function poster(model, narrow){
  const w=narrow?366:734,pw=352,ph=249,h=narrow?1660:886, cols=narrow?1:2;
  const id=model.key+(narrow?'-narrow':'-wide');
  return `<svg class="net-svg ${narrow?'net-narrow':'net-wide'}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="${id}-title ${id}-desc" font-family="-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif">
  <title id="${id}-title">${esc(model.title)}</title><desc id="${id}-desc">${esc(model.caption)} ${model.panels.map(p=>esc(p[0])).join('，')}。</desc>
  ${box(0,0,w,h,'#f2f6ef','none',10)}
  ${t(14,25,model.kicker,{size:14,bold:true,color:green})}${t(14,53,model.title,{size:narrow?21:25,bold:true})}
  ${t(14,79,model.route,{size:narrow?14:16,color:muted})}
  ${model.panels.map(([title,sub,body],i)=>`<g transform="translate(${(narrow?7:9)+(i%cols)*364} ${92+Math.floor(i/cols)*258})">${box(0,0,pw,ph)}${box(12,12,27,24,i<4?mint:peach,'none',4)}${t(25,29,String(i+1),{size:15,bold:true,align:'middle',color:i<4?green:amber})}${t(47,30,title,{size:19,bold:true})}${note(15,54,sub)}${body}</g>`).join('')}
  ${t(14,h-9,'CSCI3230   /   '+model.label+'     ·     '+(model.footer||'前四步做预测，后两步用于训练'),{size:12,color:muted})}</svg>`;
}
// Single sample, using the indexing and loss conventions printed in each diagram.
const networkCode = {
  cnn:`CNN(X, y, η):                 # 单通道，坐标从 0 开始
  for i, j in 4×4 个位置:
    patch ← X[i:i+2, j:j+2]
    Z[i,j] ← sum(K ⊙ patch) + b
  A ← max(0, Z)                # 逐元素 ReLU
  for r, c in 2×2 个池化块:
    block ← A[2r:2r+2, 2c:2c+2]
    M[r,c] ← max(block)
    win[r,c] ← 赢家在 A 中的坐标
  q ← flatten(M)               # 按行展开为列向量
  p ← softmax(V q + c_out)
  if 只做预测: return argmax(p)

  e ← p − onehot(y)
  dV ← e qᵀ
  dM ← reshape(Vᵀ e, 2, 2)
  dA ← 与 A 同形的零矩阵
  for each (r,c) in M:
    dA[win[r,c]] += dM[r,c]
  dZ ← dA ⊙ (Z > 0)
  dK ← 与 K 同形的零矩阵
  for each (i,j) in Z:
    dK += dZ[i,j] × X[i:i+2, j:j+2]
  (K, b) ← (K, b) − η × (dK, sum(dZ))
  (V, c_out) ← (V, c_out) − η × (dV, e)`,
  rnn:`RNN(x[1…T], y, η):           # 多对一，二分类
  h[0] ← 0
  for t from 1 to T:
    a ← Wₓ x[t] + Wₕ h[t−1] + b
    h[t] ← tanh(a)
  p ← sigmoid(wᵀ h[T] + c)
  if 只做预测: return int(p ≥ 0.5)

  e ← p − y
  dw ← e × h[T]
  dc ← e
  dh ← w × e
  dWₓ, dWₕ, db ← 对应形状的零数组
  for t from T down to 1:
    δ ← dh ⊙ (1 − h[t] ⊙ h[t])
    dWₓ += δ x[t]ᵀ
    dWₕ += δ h[t−1]ᵀ
    db += δ
    dh ← Wₕᵀ δ
  for θ in [Wₓ, Wₕ, b, w, c]:
    θ ← θ − η × dθ`,
  transformer:`Transformer(tokens, y, η):     # 一层双向编码器
  X ← Embed(tokens) + PE        # 第一行是 [CLS]
  for i in [1, 2]:
    Qᵢ ← X WQᵢ
    Kᵢ ← X WKᵢ
    Vᵢ ← X WVᵢ
    Sᵢ ← Qᵢ Kᵢᵀ / √dₖ
    Aᵢ ← softmax_rows(Sᵢ)
    Bᵢ ← Aᵢ Vᵢ
  B ← concat_columns(B₁, B₂)
  M ← B Wₒ
  U ← LN₁(X + M)
  F ← ReLU(U W₁) W₂
  H ← LN₂(U + F)
  h ← H[CLS]
  p ← softmax(h Wc)
  if 只做预测: return argmax(p)

  e ← p − onehot(y)
  dWc ← hᵀ e
  dH ← 与 H 同形的零矩阵
  dH[CLS] ← e Wcᵀ
  R ← LN₂_backward(dH, U + F)
  dU ← R + FFN_backward(R, U)
  G ← LN₁_backward(dU, X + M)
  dX ← copy(G)                  # 残差直连
  dWₒ ← Bᵀ G
  dB₁, dB₂ ← split_columns(G Wₒᵀ)
  for i in [1, 2]:
    dVᵢ ← Aᵢᵀ dBᵢ
    dAᵢ ← dBᵢ Vᵢᵀ
    for each row r:
      a ← Aᵢ[r]
      g ← dAᵢ[r]
      dSᵢ[r] ← a ⊙ (g − dot(a, g))
    dQᵢ ← dSᵢ Kᵢ / √dₖ
    dKᵢ ← dSᵢᵀ Qᵢ / √dₖ
    for P in [Qᵢ, Kᵢ, Vᵢ]:
      dW_P ← Xᵀ dP
      dX += dP W_Pᵀ
  按 token 编号累加 dX 到嵌入表梯度
  for each 可训练参数 θ:
    θ ← θ − η × dθ`
};
const transformerNotes=[
  ['手算时先固定一行',String.raw`按 $[\mathrm{CLS}]$、白、猫的顺序排好行。每头有 $Q,K,V\in\mathbb R^{3\times2}$，所以 $QK^\top$ 是 $3\times3$，缩放除以 $\sqrt{2}$，可减轻点积过大造成的 softmax 饱和。完整的一头是 $\mathrm{softmax}_{\rm row}(QK^\top/\sqrt{d_k})V$。头 1 的首行权重约为 $[0.401,0.198,0.401]$。第一个值向量和第三个值向量都是 $[1,0]$，第一个输出分量便是 $0.401+0.401=0.802$。每头输出为 $3\times2$，按列拼接后是 $3\times4$。本例的输出投影是单位矩阵，拼接结果保持不变。`],
  ['怎样看懂两次 Add & Norm',String.raw`第一次相加后，首行近似为 $[1.802,0.198,0.497,1.503]$，行均值为 1。每个分量减去 1，再除以 $\sqrt{\mathrm{Var}+10^{-5}}$。图中两次 LayerNorm 的缩放初值都是 1，平移初值都是 0。注意力在不同位置之间传递信息，FFN 则让每个位置独立使用同一组权重。重复堆叠这个模块时，输出仍是 $n\times D$，可直接送入下一层。`],
  ['哪些位置可以互相看',String.raw`图中做整句分类，句首的 $[\mathrm{CLS}]$ 可以读取后面的两个词。换成从左到右预测下一个词的任务，要在注意力 softmax 前将未来位置设为 $-\infty$。例如第一行只能看到自己，权重就变成 $[1,0,0]$。若是图像分类，ViT 会先把图像切成 patch 并投影成 token，再加入位置编码，后续编码器的计算相同。`]
];

const lectureLabels={cnn:'L07 · 卷积、池化与分类',rnn:'L08 · RNN 回顾与补充',transformer:'L08 · 自注意力与编码器'};
function network(model, inline){
  const prose=model.key==='transformer'?transformerNotes:model.key==='cnn'?[
    ['尺寸题怎么写',String.raw`每个输出位置都要放得下整个核。若输入高 $H$、核高 $K$、两侧各填充 $P$、步幅 $S$，输出高为 $\lfloor(H+2P-K)/S\rfloor+1$，宽同理（膨胀率为 1）。本图先算 $(5-2)/1+1=4$，再池化成 $2\times2$。`],
    ['多通道如何扩展',String.raw`一个卷积核跨越全部 $C_{in}$ 个输入通道，同一窗口逐项乘加后再加一个偏置，只产生一个数。使用 $C_{out}$ 个核就得到这么多张特征图。参数共 $C_{out}(K_hK_wC_{in}+1)$ 个。图中采用深度学习常用的互相关约定，直接使用图中所示的核。`],
    ['反传时核为什么要加总',String.raw`令 $D_{ij}=\partial L/\partial Z_{ij}$。本例步幅为 1 且无填充，则 $\partial L/\partial K_{uv}=\sum_{ij} D_{ij}X_{i+u,j+v}$。图中第一、第二个池化块的赢家各贡献一次，所以同一权重收到一负一正两项。推理时算到类别即可。`]
  ]:[
    ['向量版维度怎么对',String.raw`若 $x_t$ 有 $D$ 维、$h_t$ 有 $H$ 维，$W_x$ 为 $H\times D$，$W_h$ 为 $H\times H$，循环偏置为 $H$ 维。两个乘积同为 $H$ 维，可以相加。若输出 $C$ 个分数，读出矩阵为 $C\times H$，两层合计 $H(D+H+1)+C(H+1)$ 个参数。本图 $D=H=C=1$，一个 logit 经 sigmoid 就足以做二分类。`],
    ['每步输出和末步输出',String.raw`本图只在末步分类，所以早期状态的梯度全部来自后一步。如果给每个词做标注，每个 $h_t$ 都连到同一读出层。各步损失相加，每个状态接收本步预测和后一步回传的两路梯度。时刻增加不改变参数数目。`],
    ['长序列为什么难学',String.raw`对列向量写法，早期梯度要反复乘 $W_h^\top$，再逐元素乘 tanh 的导数。连乘可能把信号压得很小或放得很大。沿同一序列还必须等上一步算出 $h_{t-1}$ 才能算 $h_t$。这对应 L08 引入注意力时讨论的远距离依赖与顺序计算。`]
  ];
  return `<div class="topic wide network-topic" id="${model.key}-figure"><h3><a href="#${model.key}-figure">${model.title}</a> <small>${lectureLabels[model.key]}</small></h3><figure class="network-sheet">${poster(model,false)}${poster(model,true)}<figcaption>${model.caption} <button type="button" class="save-diagram" data-save="${model.key}" hidden>保存整张 SVG 图 ↓</button></figcaption></figure><div class="net-notes"><div><h4>${model.label} 前向与反向伪代码</h4><p>与图中的模型对应。η 是学习率，⊙ 表示逐元素相乘，ᵀ 表示转置。所有梯度均使用更新前的权重计算。</p>${model.key==='transformer'?'<p>本例用固定位置编码，线性层省略偏置。LN 和 FFN 的 backward 同时记录各自的参数梯度，并返回输入梯度。每个投影 P 都有独立的权重 W_P。</p>':''}<pre class="pseudo model-code" aria-label="${model.label} 伪代码"><code>${esc(networkCode[model.key])}</code></pre></div>${prose.map(([name,s])=>`<div><h4>${name}</h4><p>${inline(s)}</p></div>`).join('')}</div></div>`;
}
export function networks(inline){
  return `<section class="unit study-extra" id="networks"><header><span class="no">02</span><div><h2>网络结构与计算图</h2><p>三张图各跟一个样本，从输入、预测一直算到一次参数更新。数值为教学算例。L07 对应 CNN，L08 从 RNN 的顺序依赖讲到 Transformer 的自注意力。反向传播的数值推导为补充。</p></div></header>${network(cnn,inline)}${network(rnn,inline)}${network(transformer,inline)}</section>`;
}
