import assert from 'node:assert/strict';
import {esc} from '../../study.mjs';
import {read,md,pad} from './content.mjs';
import {sourceDoc} from './sources.mjs';
import {searchAlgorithms} from '../quick3230-search.mjs';
import {networks} from '../quick3230-networks.mjs';
import {costs} from '../quick3230.mjs';
import {aiLabs} from './ai-labs.mjs';

// Each position points to the new teaching note for that original topic.
// Positions with two digits in old anchors refer to the former concept list.
const quick=['11342','125','1123','1256','1234','1232','12456','124576','1235','523'];
const concepts=['111334222','1223445534','111243366','12445644','1123344','2135267','134566','1234576','1233456','112633'];
const main=['12345','1234523','123562','24566','123463','13272','13443','124363','1354','12353','124345666','121346564','1124564465'];
const parts=['11131','12513','11316','125614','12341','13617','1561','1461','1345561','5121'];
const figs={11:'124134454661',12:'12134665'};
const moves={'L02-2-2':3,'L04-2-1':4,'L09-3-2':4,'L09-4-3':6,'L10-2-1':1};
const blocks=[
  ['algorithms','七种搜索与同图比较',searchAlgorithms],
  ['diagrams','CNN、RNN 与 Transformer 计算图',()=>networks(s=>md(s).replace(/^<p>|<\/p>$/g,''))],
  ['complexity','时间与空间复杂度',costs]
];
const clean=text=>text.replaceAll('课件复杂度','按实现判断复杂度').replaceAll('讲义表中','上面')
  .replaceAll('按讲义行向量写法','按行向量写法').replaceAll('课件版生成时可判目标','寻找最浅解时可在生成时检查目标')
  .replaceAll('采用讲义的 RSS 求和形式','采用 RSS 求和形式').replaceAll('课件在生成时检查目标','这里在生成时检查目标').replaceAll('课件口径允许','等步价时允许')
  .replaceAll('；','。');
function panel(key,title,content,tag){
  return `<details class="aiCase" data-deep="${esc(title)}" id="${key}"><summary><span>${tag}</span>${esc(title)}</summary><div class="prose">${content}</div></details>`;
}
function collect(note,part){
  (note.panels??=[]).push(part);
}
function extend(c){
  const methods=JSON.parse(read('../quick3230-steps.json'));
  const groups=JSON.parse(read('../quick3230.json'));
  for(const {n,topics} of groups){
    const ch=c.chapters[n-1];
    assert.equal(quick[n-1].length,topics.length);
    topics.forEach(({name,items},i)=>{
      const key='L'+pad(n)+'-'+(i+1), target=+quick[n-1][i];
      const info=items.map(s=>'<div>'+md(clean(s))+'</div>').join('');
      collect(ch.notes[target-1],panel(key,name,info,'辨析'));
      for(const [j,{title,steps,check}] of (methods[key]||[]).entries()){
        const index=moves[key+'-'+(j+1)]||target;
        const detail='<ol>'+steps.map(s=>'<li>'+md(clean(s))+'</li>').join('')+'</ol>'+
          '<div class="prompt"><small>核对结果</small>'+md(clean(check))+'</div>';
        collect(ch.notes[index-1],panel(key+'-how-'+(j+1),title,detail,steps.length+' 步'));
      }
    });
  }
  const cases=new Set();
  for(const item of read('ai-cases.md').trim().split(/^## /m).slice(1)){
    const [head,...paragraphs]=item.trim().split('\n');
    const [key,index,title]=head.split(/\s*\|\s*/);
    const ch=c.chapters[+key.slice(4,6)-1], note=ch.notes[index-1];
    const [question,solution,...rest]=paragraphs.join('\n').split(/^### /m);
    assert(note&&title&&question&&!rest.length&&!cases.has(key),head);
    const [caption,...answer]=solution?.split('\n')||[];
    const lab=question.match(/^LAB (lab-[a-z-]+)$/m)?.[1];
    const content=md(question.replace(/^LAB .+$/m,'').trim())+
      (lab?'':(caption?`<details class="caseAnswer"><summary>${esc(caption)}</summary>${md(answer.join('\n'))}</details>`:''));
    if(lab){
      ch.experiment={key,title,question:content,lab,caption,answer:md(answer.join('\n'))};
      collect(note,`<a class="aiLaunch" href="#${key}">动手试算　${esc(title)} ↗</a>`);
    }else collect(note,panel(key,title,content,caption?'例题':'推导'));
    cases.add(key);
  }
  assert.equal(cases.size,133);
  for(const ch of c.chapters)for(const note of ch.notes){
    if(note.panels)note.supplement=`<details class="moreSteps"><summary>进一步理解与试算 · ${note.panels.length}</summary>${note.panels.join('')}</details>`;
  }
  return cases;
}
function historicLinks(c,cases){
  const doc=sourceDoc('../csci3230.html');
  // Do not copy the slide-by-slide notes. Resolve their public bookmarks to
  // the nearest complete explanation, even when a whole part was consolidated.
  for(const el of doc.querySelectorAll('[id]')){
    const k=el.id;
    let m=k.match(/^main(\d\d)-s(\d+)$/), map=main;
    if(!m){m=k.match(/^l(\d\d)-p(\d+)/);map=parts}
    if(!m){m=k.match(/^L(\d\d)-(\d\d)$/);map=concepts}
    if(!m){m=k.match(/^(?:fig-L|fig)(\d\d)-(\d+)/);map=figs}
    if(m){
      const [,lec,num]=m;
      const index=map[+lec-(map===figs?0:1)]?.[num-1];
      c.alias[k]=index?'n'+lec+'-'+pad(index):'L'+lec;
    }else if(/^exp-\d\d-/.test(k)&&!cases.has(k)){
      const parent=k.split('-').slice(0,3).join('-');
      const prev=k.match(/-t(\d+)$/);
      const sibling=prev&&parent+'-t'+(prev[1]-1);
      c.alias[k]=cases.has(sibling)?sibling:[...cases].find(id=>id.startsWith(parent+'-'))||'L'+k.slice(4,6);
    }
  }
}
export function aiExtras(c){
  historicLinks(c,extend(c));
  for(const [id,title,build] of blocks){
    const body=build().replace(/<header>[\s\S]*?<\/h2>/,'<div class="introCalc">').replace('</div></header>','</div>')
      .replaceAll('见原表','见对照表').replaceAll('；','。');
    c.topics.push({id,title,body:`<article class="calcBook">${body}</article>`});
  }
  const relevant={4:[['model-cost','核函数开销']],5:[['model-cost','聚类算法开销']],6:[['networks','完整计算图']],
    7:[['cnn-figure','卷积前向与反传']],8:[['rnn-figure','循环网络'],['transformer-figure','注意力前向与反传'],['model-cost','模型复杂度']],
    9:[['search-comparison','同图走七次'],['algo-bfs','BFS 伪代码'],['search-cost','搜索复杂度']],10:[['algo-greedy','贪心伪代码'],['algo-astar','A* 伪代码'],['search-cost','搜索复杂度']]};
  for(const ch of c.chapters)if(relevant[+ch.lec]){
    ch.extra='<nav class="aiLinks">'+relevant[+ch.lec].map(([k,name])=>`<a href="#${k}">${name} ↗</a>`).join('')+'</nav>';
  }
  aiLabs(c);
  c.style=read('ai.css');
}
