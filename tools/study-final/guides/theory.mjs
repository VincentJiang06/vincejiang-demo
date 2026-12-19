import {addCases} from './theory-cases.mjs';
import {askNotes} from './theory-openers.mjs';
import {addExercises} from './theory-exercises.mjs';
import {addNotes} from './theory-notes.mjs';
import {addProofs} from './theory-proofs.mjs';
import {addRuns} from './theory-trace.mjs';
import {addTheorySheets} from './theory-sheet.mjs';
import {lessons,questions,md} from './content.mjs';
import {theoryUnits} from './sources.mjs';
import {symbols} from './draw.mjs';
import {addTheoryFigures} from './theory-figures.mjs';

const archive=(year,count,minutes,extra='')=>({
  name:year+'T1',count,score:100,minutes,
  info:year+'T1 期末卷，共 '+count+' 道大题，100 分，原卷 '+minutes+' 分钟。'+extra
});
const mocks={
  MockA:{name:'AI 模拟 A',score:100,minutes:90,ids:['Sp06-5','Sp07-3','Sp07-6','Sp08-2','Sp08-7','Sp09-4','Sp10-3'],
    info:'按本届 L06–L10 自编。7 题，100 分，建议 90 分钟。重点练习构造、泵引理与模拟。'},
  MockB:{name:'AI 模拟 B',score:100,minutes:90,ids:['Sp06-7','Sp07-2','Sp07-9','Sp08-4','Sp09-2','Sp09-7','Sp10-7'],
    info:'按本届 L06–L10 自编。7 题，100 分，建议 90 分钟。包括 CYK、确定性、计算输出和对角线。'}
};
function extraTopics(){
  const article=(title,body)=>`<article><h2>${title}</h2><div class="prose">${md(body)}</div></article>`;
  return [
    {id:'proofs',title:'证明题怎样选方法',body:
      article('先看结论要覆盖谁',String.raw`
| 想证明什么 | 应交的证据 | 自检 |
|---|---|---|
| 语言属于某一类 | 一台机器、一部文法，或闭包构造 | 是否双向等价 |
| 不属于 CFL | 泵引理反证，或正则过滤到已知反例 | 是否覆盖全部合法分解 |
| 语言不可能被每台机器列完 | 对角线上构造遗漏对象 | 新对象是否仍满足题目要求 |
| 判定问题不可解 | 由已知不可判定问题归约 | 两种结果能否区分，构造本身是否总停 |
| 问题 NP 完全 | 多项式证书与由已知困难问题出发的归约 | 编码规模与两个方向是否都成立 |
[以构造题练双向证明](#F25-4)　[以集合族练对角线](#Sp10-7)　[以旧卷练归约](#F22-9)`)+
      article('泵引理 · 先把四个量词写反',String.raw`
引理给出 $\exists p\,\forall w\,\exists (u,v,x,y,z)\,\forall i$。这里只考虑足够长的成员串和满足限制的分解。反证要说明对任何给定的 p，都能挑到一个够长的成员 w，使每一种合法分解都有一个失败次数 i。
以 $a^pb^pc^p$ 为例，窗口限制 $|vxy|\le p$ 使至少一整段不会被碰到。非空限制 $|vy|\ge1$ 使至少一段会变。取 $i=0$ 时删去两个片段，未删字符顺序仍然正确，却不可能继续等长。这两个限制各用了一次，少写任何一个都会失去一环。
**换一个条件再算。** 若要求三段相差至多三，刚才只删一个字符就可能没事。改取 5 份，至少一种字符会多四个。若次序已乱，直接出局。若次序没乱，长度差超过三。这个修改依靠的是容差固定。
[回看窗口移动](#mind08)　[真题中的严格不等式](#F24-4)　[练习固定容差](#Sp08-3)`)+
      article('对角线 · 找到新对象还差一步',String.raw`
若假定所有对象为 $A_1,A_2,\ldots$，新对象 D 应同时满足两点。第一，它属于想要列全的那一族。第二，对每个 k，D 与 $A_k$ 在一个明确位置不同。只挑头三行做演示不能替代任意 k。
若目标只含无限子集，直接翻转对角线可能恰好得到空集。把全部奇数固定选入，再拿第 $2k$ 位和第 k 行作反向选择，既保证无限，又给每行留下独立的反例位置。若目标改为有限子集，二进制位编码反而给出完整枚举。
[做原卷子集题](#F25-7)　[对照可数的自然数对](#F24-8)　[换条件重做](#Sp10-7)`)
    },
    {id:'construct',title:'从语言条件到机器',body:
      article('先选需保存的信息',String.raw`
| 条件 | 需要的记忆 | 一个容易测漏的输入 |
|---|---|---|
| 已经出现 aaa，且以 ab 结尾 | 是否见过 aaa 与当前后缀 | aaab 的两个条件重叠 |
| 任意排列，两种字母数量相等 | 栈中只保留净差与符号 | ba 先出现负差 |
| 先 a 后 b，且 a 严格更多 | 所在阶段和最后一份未还欠额 | ab 等量须拒绝 |
| 同向两个副本 | 原串标记和反复扫描位置 | 01#10 只符合镜像 |
| 原地一元函数 | 输出编码、工作区与读头位置 | 零输入可能只有一个尾标 |
[有限控制](#F25-2)　[净差栈](#Sp07-3)　[分隔符两侧同向](#Sp09-4)　[一元取半](#Sp09-7)`)+
      article('转移写完以后逐项验收',String.raw`
**第一步，读规则。** 栈顶在左时，将 X 替换成 YX 使 Y 成为新顶。写成 XY 会让原来的 X 仍挡在上面。图灵机则先在旧头格写入，再移动，不能把写值放到目标格。
**第二步，证每轮。** 例如从左往右消 0 和 1，之后再消 1 和 2。未标记的数量满足 $b-a-c$ 每轮不变。仅有不变量还不够，要说明标记之前已经检查块序，并且当原条件成立时永远能找到本轮的配对字符。
**第三步，证结束。** 每轮少两个未标记的字符，所以不会一直回到开头重复同一轮。最终没有剩余才算通过。对函数机另写一行说明工作标记全部清干净、头回到输出的哪一格。
[看对应转移图](#answer-F23-7)　[换输入试配对机](#tm-lab)　[检查 DPDA 冲突](#Sp07-8)`)+
      article('考试时如何拆分时间',String.raw`
90 分钟的百分卷若留 10 分钟复查，可把其余 80 分钟按分值分摊。10 分约 8 分钟，15 分约 12 分钟，20 分约 16 分钟。这个估算只给起点。若中途卡在某条边，先写清状态含义、接受条件和已经确认的方向，留出回头测试短串的时间。
[AI 模拟 A](#exam-MockA)　[AI 模拟 B](#exam-MockB)　[2025T1 整卷](#exam-F25)`)
    }
  ];
}

export function theory(){
  const alias={top:'L06',practice:'finals-F25', 'l06-s16':'F25-1'};
  for(let i=1;i<=7;i++)alias['exam-2025-q'+i]='F25-'+i;
  const chapters=lessons('theory.md',theoryUnits(alias));
  for(const ch of chapters){
    const key='l'+ch.lec;
    alias[key]='L'+ch.lec;
    for(const suffix of ['-toc','-core','-sources'])alias[key+suffix]=alias[key];
    if(+ch.lec>=6&&+ch.lec<=10){
      for(const suffix of ['-appendix','-appendix-1','-appendix-2','-appendix-3'])alias[key+suffix]='f'+ch.lec;
    }
  }
  const c={code:'3130',name:'计算理论',symbol:symbols.theory,chapters,start:'06',core:['06','07','08','09','10'],
    description:'CSCI3130 计算理论全题精讲。先读 L06–L10，逐步推演 CNF、CYK、下推自动机、泵引理、图灵机与可数性。附五份历年卷和 73 道 AI 自编专项。',
    scope:'2026T1 期末范围是 L06–L10。目录先列这五讲，再列基础与扩展。L11–L12 的合讲按主题拆读，所据讲次从 L12 接到 L14。完整旧卷保留超出本届范围的题，选“本届范围”可单独练习范围内的历年题。两套 AI 自编模拟均只覆盖本届范围。',
    qs:[...questions('theory-finals.md'),...questions('theory-practice.md')],
    topics:extraTopics(),alias,mocks,
    papers:{F25:archive(2025,7,90),F24:archive(2024,8,90),F23:archive(2023,7,90),F22:archive(2022,10,120,'含本届范围外的基础与归约题。'),F21:archive(2021,10,120,'含本届范围外的基础与归约题。')},
    links:{},rapid:['F25-1','F24-2','F24-3','F25-3','F23-4','F23-7','F24-7','F25-7']
  };
  for(const [year,ids] of Object.entries({
    F25:[5,2,3,5,1,6,7],F24:[4,5,7,2,5,1,4,6],F23:[4,2,5,6,7,2,3],
    F22:[4,2,3,2,5,3,4,4,3,5],F21:[5,3,4,2,5,3,4,4,3,5]
  }))ids.forEach((id,j)=>c.links[year+'-'+(j+1)]=id);
  addTheoryFigures(c);
  addTheorySheets(c);
  addRuns(c);
  addProofs(c);
  addNotes(c);
  askNotes(c);
  addExercises(c);
  addCases(c);
  return c;
}
