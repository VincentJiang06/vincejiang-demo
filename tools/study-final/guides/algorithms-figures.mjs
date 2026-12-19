import {esc} from '../../study.mjs';
import {text,box,row,grid,line,arrow,curve,circle,node,rectangle} from './draw.mjs';

function label(x,y,zh,en,tone='quiet',size=16,es=size,weight=600){
  return text(x,y,zh,tone,size,weight).replace('<text ',`<text data-zh="${esc(zh)}" data-en="${esc(en)}" data-sz="${size}" data-es="${es}" `);
}
const wrap=(title,en,pic,x,y)=>`<g transform="translate(${x} ${y})">${rectangle(1,1,354,235,'quiet',5,1)}${label(178,26,title,en,'input',18,17,670)}${pic}</g>`;
const tip=(zh,en)=>label(178,211,zh,en,'focus',16,15);
export const side=(id,zh,en,parts,edition='F25')=>{
  const svg=small=>`<svg role="img" xmlns="http://www.w3.org/2000/svg" viewBox="${small?'0 0 360 492':'0 0 732 248'}" data-zh-title="${esc(zh)}" data-en-title="${esc(en)}" aria-label="${esc(zh)}">${parts.map((p,i)=>wrap(...p,small?2:4+368*i,small?3+247*i:5)).join('')}</svg>`;
  const see='<button type="button" class="see17" aria-label="放大图解">放大</button>';
  return `<figure class="vector pastFig" data-vkey="${edition}-${id}-1" data-ink="zh"><figcaption>
    <div class="stepCaption"><b>01 <em>/ 01</em></b><div><span class="zhOnly">${zh}</span><span class="enOnly" lang="en">${en}</span></div></div>
    <div class="figTools"><button type="button" class="peek" aria-haspopup="dialog">题面</button>
    <button type="button" class="inkToggle" aria-label="切换图内文字为英文" aria-pressed="false">图内 EN</button>${see}</div></figcaption>
    <div class="svgwrap" style="--readwidth:316px;--readshort:290px;--minlabel:600px;--maxsmall:486px">${svg(false)}<template>${svg(true)}</template></div></figure>`;
};
export {tip,label};
function arc(a,b,weight,px,py,tone='input'){
  const [x,y]=a,[u,v]=b,l=Math.hypot(x-u,y-v);
  const dx=19*(u-x)/l,dy=19*(v-y)/l;
  return arrow(x+dx,y+dy,u-dx,v-dy,tone,2)+text(px,py,weight,tone,17,640);
}
const dots=(pos,tone={})=>Object.entries(pos).map(([key,[x,y]])=>node(x,y,key,tone[key]||'input',false,18,18)).join('');
function zeroCycle(){
  const p={a:[42,136],b:[163,136],c:[163,60],d:[315,136]};
  return arc(p.a,p.b,1,96,120)+arc(p.b,p.d,1,239,120)+
    curve(147,125,100,100,146,69,'trial')+curve(180,69,226,100,180,125,'trial')+
    text(108,95,'2','trial')+text(230,95,'−2','trial')+
    dots(p,{c:'trial'})+text(178,177,'a → b → c → b → d','input',16)+tip('多走一圈仍是 2','The detour still costs 2');
}
export function bfInput(){
  const p={a:[45,132],c:[175,132],e:[175,38],b:[290,201],d:[407,132]};
  const body=arc(p.a,p.c,'−7',110,115)+arc(p.a,p.e,3,98,64)+arc(p.b,p.d,4,367,181)+
    arc(p.c,p.b,2,215,182)+arc(p.c,p.d,5,293,116)+arc(p.d,p.e,'−3',309,70)+arc(p.e,p.c,'−2',196,84)+dots(p,{a:'focus'});
  return `<figure class="vector inputFig" data-vkey="F25-2-in" data-ink="en"><figcaption>
    <span class="sourceFigure" lang="en">Directed graph · 2025 Q2 · redrawn</span><div class="figTools"><button type="button" class="see17" aria-label="放大图解">放大</button></div>
    </figcaption><div class="svgwrap" style="--readwidth:344px;--readshort:310px;--minlabel:406px;--maxsmall:505px"><svg style="max-width:563px" role="img" viewBox="0 0 444 234" data-en-title="Seven directed arcs. Source a." data-zh-title="源点 a 的七条有向边" aria-label="Seven directed arcs. Source a.">${body}</svg></div></figure>`;
}
function setCover(){
  const col=[3,3,2];
  return col.map((size,j)=>{
    const cx=68+110*j;
    return rectangle(cx-45,55,90,124,j===1?'focus':'input',5)+text(cx,73,['U₃','U₄','U₅'][j],'input',16)+
      Array.from({length:size},(_,i)=>circle(cx,97+i*31,11,'focus')+text(cx,97+i*31,3*j+i+1,'focus',15)).join('');
  }).join('')+tip('8 个新元素，至少一组覆盖 3 个','8 residual items ⇒ best gain ≥ 3');
}
function chain(selected,edgeCover=false){
  const p=[42,178,314];
  return line(p[0],104,p[2],104,'input',3)+p.map((x,i)=>node(x,104,'abc'[i],selected.includes(i)?'focus':'quiet',selected.includes(i),21,19)).join('')+
    text(178,164,edgeCover?'V ∖ {a, c} = {b}':'I = {a, c}','input',19)+tip(...(edgeCover?['一个点覆盖两条边','One vertex covers both edges']:['两端互不相邻','The endpoints are nonadjacent']));
}
function triangle(removed){
  const a=[60,161],b=[177,66],c=[296,161];
  return line(...a,...b,'focus',3)+line(...b,...c,'focus',3)+line(...a,...c,'stop',2,removed)+
    text(105,92,2,'focus')+text(250,92,3,'focus')+text(178,146,5,'stop')+
    dots({a,b,c},{b:'focus'})+tip(...(removed?['总权重从 7 降到 5','Exchange lowers cost from 7 to 5']:['试删 ac 后还有 a → b → c','Ignoring ac leaves a → b → c']));
}
function pathGrid(distance){
  const matrix=[['P / Q',0,1,4,5],[0,0,1,4,5],[2,2,1,2,3],[5,5,4,1,distance?0:1]];
  return grid(matrix,15,51,[66,65,65,65,65],34,(i,j)=>!i||!j?'input':i===j||i===3&&j===4?'focus':'quiet',16)+
    tip(...(distance?['格子里是这一步的实际距离','Each cell is a local distance']:['终点距离 0，绳长仍需 1','The last gap is 0, but the leash is 1']));
}
export function algorithmFigure(n){
  const pair=(...args)=>side(n,...args);
  if(n===1)return pair('绕行代价为零。区分最短前缀和简单性。','A zero-cost detour preserves an optimal prefix.',[
     ['有重复点的最短路线','A shortest route with repeats',zeroCycle()],
     ['十个命题逐项核对','Check the ten claims',grid([['a','b','c','d','e'],['F','T','F','F','F'],['f','g','h','i','j'],['T','T','T','F','F']],18,48,Array(5).fill(64),35,(i,j)=>i%2===0?'quiet':(i===1?j===1:j<3)?'focus':'stop',17)+tip('存在简单解，不保证每条都简单','Not every optimum must be simple')]
  ]);
  if(n===2)return pair('先按指定顺序走完一轮，再查剩下三轮。','Respect the order before testing stability.',[
    ['第 1 轮 · 新值立即供后边使用','Pass 1 · reuse new values',grid([['ac','c = −7'],['ae','e = 3'],['bd','b = ∞'],['cb, cd','b = −5, d = −2'],['de, ec','e = −5, c = −7']],17,47,[103,220],30,(i,j)=>!j?'input':i===2?'stop':'focus',16)+tip('bd 先于 cb，第一次跳过','bd precedes cb and cannot fire yet')],
    ['四次扫描后的距离','Labels after each pass',grid([['#','a','b','c','d','e'],...Array.from({length:4},(_,i)=>[i+1,0,'−5','−7','−2','−5'])],13,45,[38,54,58,60,60,60],30,(i,j)=>!i||!j?'input':i===1?'focus':'quiet',16)+tip('第 2 轮的 bd 候选 −1 更大','Pass 2 proposes −1 > −2 for d')]
  ]);
  if(n===3)return pair('选择两端后，一次扫描就能报告整个区间。','Select the endpoints, then scan the original array.',[
    ['选出第 2 小和第 4 小','Select ranks 2 and 4',row([1,3,5,8,9,11],92,['quiet','focus','input','focus'],53,48,178,18)+text(178,159,'3 ≤ x ≤ 8','focus',21)+tip('排序只用来说明秩的含义','Sorted here only to illustrate ranks')],
    ['按原输入顺序取值','Scan in original order',row([8,3,11,5,1,9],92,['focus','focus','quiet','focus'],53,48,178,18)+text(178,159,'8, 3, 5','focus',21)+tip('输出无需有序','No sorting is required')]
  ]);
  if(n===4)return pair('单个子句内用独立性，全体子句间用期望线性性。','Independence within a clause, linearity across clauses.',[
    ['只有一种局部赋值失败','One local assignment fails',grid([['x','y','x ∨ ¬y'],[0,0,1],[0,1,0],[1,0,1],[1,1,1]],24,43,[82,82,144],31,(i,j)=>!i?'input':i===2?'stop':j===2?'focus':'quiet',16)+tip('k = 2，满足概率为 3/4','k = 2 gives probability 3/4')],
    ['把指示变量相加','Sum the indicators',box(178,75,304,40,'E[Iⱼ] = 1 − 2⁻ᵏ ≥ 1/2','input',18)+arrow(178,96,178,124)+box(178,147,304,42,'E[X] ≥ m/2 ≥ OPT/2','focus',19)+tip('子句共用变量也可以','Clauses can share variables')]
  ]);
  if(n===5){
    const edge=(both)=>line(86,106,270,106,'input',3)+node(86,106,'u','focus',true)+node(270,106,'v',both?'focus':'quiet',both)+tip(...(both?['一次选边，必须拿两端','The only edge forces two endpoints']:['一个点足够，空集不可行','One suffices and zero cannot work']));
    return pair('一条边已足以达到二倍。','A single edge attains the factor of two.',[
      ['算法输出 2','Algorithm returns 2',edge(true)],['最优值 1','Optimal size 1',edge(false)]]);
  }
  if(n===6)return pair('不再用所有最优集合做平均，只数还可能有收益的部分。','Only unused optimal sets can have positive residual gain.',[
    ['五个最优集合中已有两个入选','Two of five optimal sets are used',row(['U₁','U₂','U₃','U₄','U₅'],89,['quiet','quiet','focus','focus','focus'],60,42,178,18)+text(178,151,'|C* ∖ C| = 5 − 2 = 3','input',20)+tip('平均收益的分母只剩 3','Only 3 sets remain in the average')],
    ['未覆盖元素的一种分配','One possible assignment',setCover()]
  ]);
  if(n===7)return pair('同一张图，补的是点集。','Keep the graph and complement the vertex set.',[
    ['最大独立集','Maximum independent set',chain([0,2])],['最小顶点覆盖','Minimum vertex cover',chain([1],true)]
  ]);
  if(n===8)return pair('先验证替代路径，再比较删除和换边的代价。','An alternate path permits a weight-preserving or cheaper exchange.',[
    ['最重边 ac 仍在环中','The heaviest edge ac is on a cycle',triangle(false)],['树若含 ab、ac，就用 bc 替代 ac','Exchange ac for bc in {ab, ac}',triangle(true)]
  ]);
  return pair('绿色是一个最优走法。最大沿途距离比终点距离更重要。','The green cells form an optimal walk. Track the maximum along the walk.',[
    ['点对距离 d','Pairwise distances d',pathGrid(true)],['最短可行绳长 D','Minimum feasible leash D',pathGrid(false)]
  ]);
}
