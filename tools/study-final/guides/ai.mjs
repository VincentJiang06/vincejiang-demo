import {aiExtras} from './ai-source.mjs';
import {aiApplications} from './ai-apply.mjs';
import {lessons,questions,md,read} from './content.mjs';
import {aiArt} from './ai-figures.mjs';
import {symbols} from './draw.mjs';

const papers={
  F25:{name:'2025T1 · 联合卷节选',minutes:48,count:8,score:40,info:'CSCI3230 与 ESTR3108 公开的记录为同一份节选。收录 II 题 1–5、III 题 1–3，共 40 分。选择题 60 分未公开。原卷 120 分钟，按分值建议练习 48 分钟。'},
  F24:{name:'2024T1 · ESTR 节选',minutes:48,count:7,score:40,info:'ESTR3108 历年卷的 II 题 1–4、III 题 1–3，共 40 分。选择题未公开。原卷 120 分钟，按分值建议练习 48 分钟。'},
  F23:{name:'2023T1 · ESTR 全卷',minutes:120,count:23,score:100,info:'ESTR3108 历年卷，原卷 120 分钟。单选 10 题共 30 分，短答 10 题共 40 分，分析 3 题共 30 分。保留卷面题号，个别题的选项字母从 E 起。'},
  Sample:{name:'课程样题',kind:'sample',count:3,minutes:18,info:'CSCI3230 / ESTR3108 Example Question。学期未核实，选择、短答和分析各一题，建议练习 18 分钟。不计入历年题统计。'}
};
function mock(letter,ids,summary){
  return {name:'AI 模拟 '+letter,ids:ids.split(' ').map(t=>'Sp'+t),score:100,minutes:120,
    info:'AI 自编，覆盖 L01–L13。5 道基础题各 4 分，5 道短答各 6 分，5 道分析各 10 分，共 100 分。建议 120 分钟。'+summary};
}
const mocks={
  MockA:mock('A','01-2 04-1 09-1 12-1 13-1 03-2 07-2 08-1 11-3 06-3 02-2 04-3 05-4 06-4 10-2','重点练回归、间隔变化、合并树、跳连反传和前沿更新。'),
  MockB:mock('B','01-1 02-1 05-1 07-6 10-1 04-6 09-3 12-5 11-6 13-2 03-3 05-3 06-5 08-4 10-4','重点练批量更新、密度边界、阈值设计、视觉注意力和重开节点。')
};
function identify(q,alias){
  const spec=papers[q.series];
  if(!spec)return;
  if(q.series==='Sample'){
    q.label='样题 Q'+q.num;
    q.part='Example · Part '+['I','II','III'][+q.num-1];
    q.source='课程样题 · 学期未核';
    q.minutes=[4,5,9][+q.num-1];
  }else{
    const [,section,number]=q.num.match(/^(I+)(\d+)$/);
    q.source=spec.name;
    q.label=q.series+' '+section+'–'+number;
    q.part='Part '+section+' · Question '+number;
    q.minutes=Math.max(1,Math.round(1.2*q.points));
  }
  const key=q.series==='Sample'?'sample-q'+q.num:
    q.series==='F25'?'exam-'+q.num.toLowerCase().replace(/(\d+)/,'-$1'):
      ('y'+q.series.slice(1)+'-q'+q.num.toLowerCase()).replace(/(i+)(\d+)/,q.series==='F23'?'$1-$2':'$1$2');
  for(const k of new Set([key,key.replace(/i-(\d)/,'i$1')])){
    for(const tail of /III/.test(q.num)?['','a','b','c','d']:['']){
      alias[k+tail]=q.id;alias[k+tail+'-title']=q.id;alias[k+tail+'-answer']='answer-'+q.id;
    }
  }
}
const section=(title,body)=>'<article><h2>'+title+'</h2><div class="prose">'+md(body)+'</div></article>';
function comparisons(){
  return {id:'variations',title:'三年分析题对读',body:
    section('同一道映射题，怎样给出最优性证明',String.raw`正样本 0、3、4 和负样本 1 在一条数轴上，负点卡在三个正点之间。三个年份都用映射 $(x,(x-1)^2)$。画图之后，要把“这条线能分开”和“它已给出最大间隔”分别说明。
[2023T1 的宽度上限](#F23-III1)　[2024T1 的两条平行线](#F24-III1)　[2025T1 的乘子核验](#F25-III1)
新增负点 1.5 并没有碰到旧间隔。若只记下“加点不变”，换题就容易错。[把新增点放到带内](#Sp04-3)，再从两类凸包的距离重算带宽。`)+
    section('两道反传题分别多了什么',String.raw`[2023T1](#F23-III3) 和 [2024T1](#F24-III3) 都有两个输出，指定权重 $w_{21}$ 的误差要合并两路。初始损失 2.5，梯度 −1.5，权重从 0.5 增到 0.65。后续诊断问题的已知条件不同，只有后一份明确给出训练与验证两边都高。
[2025T1](#F25-III2) 只有一个输出，但有两个跳连。题目求的是 $w_{12}$，沿边找到的是第一个输入。初始损失 2，梯度 4，权重从 0.5 减到 0.1。
[自测两输出加跳连](#Sp06-4)　[自测全零初始化](#Sp06-6)`)+
    section('同一个隐藏层怎样改造真值表',String.raw`[课程样题](#Sample-3) 同时判断上下限，[2024T1](#F24-III2) 从“至少两个”减去“三个”。两者都在三个输入中挑恰好两个 1，只有 111 时最容易暴露忘掉上界的错误。
[2025T1 改成 XNOR](#F25-III3)，可分别检测全部为 0 和全部为 1。读图先检查零分数归哪类，再用 [四输入区间题](#Sp06-5) 练严格阈值。`)+
    section('合并树最容易掉分的两处',String.raw`[2023T1](#F23-III2) 要每一步距离矩阵。合并簇之后，未参与的两簇之间数值原样保留。新的一行逐列取最小，最后还要写出一阶零矩阵。
[2025T1](#F25-II5) 出现两次同高的合并。它们涉及的簇互不相交，先后可换，树上的高度都为 4。[同一个簇参与两次候选合并](#Sp05-4) 时则要重算余下距离。`)};
}

export function ai(){
  const chapters=lessons('ai.md');
  const notes=new Map(chapters.flatMap(ch=>ch.notes.map(n=>[n.id,n])));
  for(const line of read('ai-questions.md').trim().split(/\n+/)){
    const [id,...rest]=line.split(' '),note=notes.get(id);
    if(!note||!rest.length)throw Error('Invalid AI study prompt '+id);
    note.question=rest.join(' ');
    notes.delete(id);
  }
  if(notes.size)throw Error('Missing AI study prompt '+[...notes.keys()]);
  const qs=[...questions('ai-finals.md'),...questions('ai-practice.md')];
  const alias={start:'L01',top:'L01',study:'L01',paperbank:'analysis-papers',practice:'apply-index',
    'exam-map':'analysis-match',paper23:'finals-F23',paper24:'finals-F24',past:'finals-F25',
    papersample:'bank-Sample',pca:'apply-projection',margin:'Sp04-2',bridges:'apply-cross',compare:'variations'};
  for(const ch of chapters){
    for(const key of ['lec','concept','notes','figs'])alias[key+ch.lec]='L'+ch.lec;
    alias['lec'+ch.lec+'-title']='L'+ch.lec;
  }
  qs.forEach(q=>identify(q,alias));
  const c={code:'3230',name:'人工智能',symbol:symbols.ai,chapters,qs,alias,papers,mocks,start:'01',
    description:'CSCI3230 人工智能全题精讲。L01–L13 从统计学习、神经网络到搜索与应用。含 38 道历年题、3 道课程样题和 80 道 AI 自编专项。',
    scope:'按本学期 L01–L13 组织。2025T1 为 CSCI3230 与 ESTR3108 联合卷节选，2024T1 与 2023T1 为 ESTR3108 历年题，含 PCA、对偶等延伸内容。公开题面按原条件转述，插图为重绘示意，解答为独立推导。三道课程样题另列，两套 AI 模拟卷不代表本届命题范围。',
    topics:[comparisons()],
    rapid:['F23-II2','F23-I9','F23-I8','F25-II5','F25-III1','F23-II6','F25-III2','F25-III3','F24-II4','F23-I6']
  };
  aiArt(c);
  aiExtras(c);
  aiApplications(c);
  return c;
}
