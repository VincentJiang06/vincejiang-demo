import {md} from './content.mjs';
import {esc} from '../../study.mjs';

const statements=[
  [true,'同一个 DFA 可以直接看作状态数相同的 NFA。','把唯一的下一状态 $q$ 写成单元素集合 $\\{q\\}$。输入路径、初态和终态都不变。'],
  [true,'对每个语言 $L$，都有 $\\lambda\\in L^*$。','星号允许连接零段。即使 $L=\\varnothing$，零段仍给出空串。'],
  [true,'NFA 只需要有一条路径读完整个输入并停在终态就接受。','一个成功分支就够了。只读到前缀时经过终态还不够，例如某条路只读完 ab 中的 a 就卡住。'],
  [false,'一个有 $n$ 个状态的 NFA 经子集构造恰有 $2^n$ 个可达状态。','可选子集总数给上界。只有一个初态且所有字母都自环的单状态机，始终只访问这一个单元素集合，空集不可达。'],
  [false,'所有上下文无关语言都正则。','文法 $S\\to aSb\\mid\\lambda$ 生成 $a^n b^n$。若泵长为 $p$，取 $a^p b^p$。泵掉前段任意非空的 a 串就破坏等量。'],
  [true,'正则语言对并集和差集都封闭。','让两个完备 DFA 同时读输入。并集要求至少一个分量接受，差集要求第一分量接受、第二分量拒绝。缺边先补死状态。'],
  [false,'规则 $S\\to aSb\\mid ab$ 构成正则文法。','第一条规则把变量夹在两侧终结符中，既非左线性也非右线性。实际得到等量的正数个 a 和 b。'],
  [false,'若 $L_1\\cup L_2$ 正则，两个分量一定都正则。','取 $L_1=\\{a^nb^n:n\\ge0\\}$，$L_2=\\{a,b\\}^*$。并集是全集，第一项仍非正则。'],
  [true,'变量 $A$ 没有直接产生空串的规则，仍可能可空。','例如 $A\\to BC$，而 $B,C$ 都能推出空串。从已知可空的变量向上逐轮补齐。'],
  [false,'$(0+10)^*$ 恰好给出所有不含 11 的二进制串。','串 1 没有相邻的 1，却不能由两个都以 0 结尾的块拼出。允许末尾再接一个可选的 1，得 $(0+10)^*(\\lambda+1)$。']
];

export function checks(){
  return `<div class="quickTest">${statements.map(([truth,question,reason],i)=>
    `<div class="choiceItem" data-answer="${Number(truth)}">
      ${md('**'+(i+1)+'.** '+question)}
      <button aria-pressed="false" data-answer-choice="1">True</button><button aria-pressed="false" data-answer-choice="0">False</button>
      <div class="checkLine" role="status" hidden><strong></strong> ${md(reason)}</div>
    </div>`).join('')}
    <p><button data-clear-checks>重做</button><output aria-live="polite">已答 0 / ${statements.length}</output></p></div>`;
}

const review=[
  ['01','从一个元素或一条串开始',String.raw`集合等式要对任意元素给出两边成员条件的等价链，或分别证包含。若是语言等式，元素换成串。连接 $AB$ 允许从 $A$ 和 $B$ 各取一个串顺序拼接。因此 $A\{\lambda\}=A$，但 $A\varnothing=\varnothing$，后者根本没有第二个串可选。
检查一个证明时，圈出“任意”与“存在”。例如要否定单射，只要找到两个不同输入指向同一输出。要否定满射，找一个没有任何原像的目标。
比较增长量时也要写条件。若 $n\ge1$，则 $3n\le3n+2\le5n$。这两个常数把函数从上下夹住，故 $3n+2=\Theta(n)$。`],
  ['02','状态需要记住哪一段历史',String.raw`先给每个状态一句前缀含义，再检查空前缀、添加每个字母后的变化与终态条件。只有能被某个相同后缀区分的前缀才一定要分开。两个状态一个接受、另一个拒绝时，空串就能区分它们。
将 NFA 转成 DFA 时，先求初态的空闭包。每轮从当前集合里所有状态沿同一字母走一步，取并后再求空闭包。集合里有至少一个终态就标为接受。遇到空集要保留它作为死状态。最小化则从可达状态按接受与拒绝分组，反复用各字母指向的组编号细分。`],
  ['03','把“恰好”写进表达式',String.raw`要找恰好两个 b，先画出两个必选的 b，再把两侧与中间三个空隙限制为不含 b 的串。检查空隙能否取空串。写正则文法时，边 $i\xrightarrow{a}j$ 给出 $A_i\to aA_j$，终态再允许 $A_j\to\lambda$。全程保持同一线性方向。
消去状态 $k$ 时，对每对保留的状态 $i,j$ 更新为 $R_{ij}+R_{ik}(R_{kk})^*R_{kj}$。$R$ 表示边上原有的表达式。第一项保留直达路径，第二项先到 $k$，绕零次或多次再出去。无边用空集占位，空边才写 $\lambda$。`],
  ['04','证明封闭性或推翻正则性',String.raw`要验证两个正则语言相同，在乘积自动机中把恰有一侧接受的状态设为终态。从起点广搜，若能到达，就沿父指针还原最短反例。全都到不了才得到等价。
泵引理反证中，先让对方给出泵长 $p$。选一个足够长的语言内见证后，必须处理每一种 $w=xyz$，其中 $|xy|\le p$ 且 $|y|\ge1$。泵的次数可依赖这次分解。若能找出无限多个两两可区分的前缀，也可以直接反驳有限状态数。`],
  ['05','生成所有目标串，排除多余串',String.raw`构造 CFG 时说明每一步保持什么性质，并写出任意合法参数如何选规则。证明歧义要为同一个串给出两棵语法树或两次不同的最左推导。单纯交换两棵独立子树的展开顺序，树可能相同。
若要求简单文法，每条规则先读一个终结符，余下只能有变量。同一变量下的首字符要各不相同。因此读到下一个字符时即可唯一确定使用的规则。`],
  ['06','清理、范式与成员判定',String.raw`先标记可空变量并补齐省略版本，再沿单位规则的闭包复制非单位右侧，最后先删不能生成终结串的符号，再删不可达符号。若语言包含空串，按题目约定另设起点保留它。
CNF 的通常规则为 $A\to BC$ 或 $A\to a$。GNF 要让每条非空规则的第一个符号为终结符，余下都是变量。用 CYK 时第一个对角线填能直接生成各字符的变量，再由短到长尝试每一个切分。整串格必须包含起点。可以用 [CYK 试算](#cyk-lab) 检查。`]
];

export function midterm(c,entries){
  const nav=review.map(([n,t])=>`<a href="#mid${n}">L${n} · ${t}</a>`).join('');
  const exam=entries.filter(e=>e.id.startsWith('tm-')).map(e=>`<a href="#${e.id}">${esc(e.title)}</a>`).join('');
  const body=`<p>2026 T1 期中覆盖 L01–L06。这里按六讲查定义、证明要求和易错条件，讲评保留五道大题的分问。<a href="#L06">进入本届期末范围 L06–L10 ↗</a></p>
    <nav class="topicGrid">${nav}</nav>
    <article id="midReview"><h2>期中讲评</h2><nav class="topicGrid">${exam}</nav></article>`+
    review.map(([n,title,words])=>{
      const ch=c.chapters.find(ch=>ch.lec===n);
      return `<article class="topic" id="mid${n}"><div class="kicker">L${n} · ${esc(ch.title)}</div>
        <div class="prose"><h3>${title}</h3>${md(words)}</div>
        <nav class="midRef"><a href="#L${n}">完整推导</a><a href="#digest-L${n}">要点速查</a><a href="#bank-L${n}">专项练习</a>
        ${entries.filter(e=>e.lec===n&&e.id.startsWith('tm-')).map(e=>`<a href="#${e.id}">${esc(e.title)} ↗</a>`).join('')}</nav></article>`;
    }).join('');
  return {id:'midterm',title:'期中复习与讲评',body};
}
