import {classMatrix} from './workshop-matrix.mjs';
import assert from 'node:assert/strict';
import {esc} from '../../study.mjs';
import {md,read} from './content.mjs';
import {illustration} from './workshop-art.mjs';
import {checks,midterm} from './midterm.mjs';

// Worked tutorials and lab exercises are separate from the scored Final bank.
// A chapter owns each worked solution. The workshop index only links to it.
export function lessonsFor(code){
  return read('workshops-'+code+'.md').trim().split(/^## /m).slice(1).map(block=>{
    const [line,...rest]=block.trim().split('\n');
    const [id,lec,title,source]=line.split(/\s*\|\s*/);
    const [question,headline,method,...extra]=rest.join('\n').split(/^### ([^\n]+)\n/m);
    assert(/^t[a-z0-9-]+$/.test(id)&&/^\d\d$/.test(lec)&&title&&source&&question.trim()&&headline&&method?.trim()&&!extra.length,line);
    return {id,lec,title,source,question,headline,method};
  });
}

const link=({id,title,source})=>`<a href="#${id}"><span>${esc(title)}<small>${esc(source)}</small></span></a>`;
export function addWorkshops(c,figure){
  const entries=lessonsFor(c.code);
  const used=new Set();
  const byLecture=[];
  for(const ch of c.chapters){
    const group=entries.filter(e=>e.lec===ch.lec);
    if(!group.length)continue;
    let block='';
    for(const {id,lec,title,source,question,headline,method} of group){
      assert(!used.has(id),'duplicate workshop '+id);
      used.add(id);
      const drawing=illustration(c.code,id);
      assert(drawing?.[1]?.includes('<svg'),c.code+' missing workshop figure '+id);
      block+=`<details id="${id}" class="referenceFold workedCase" data-origin="${esc(source)}">
        <summary>${esc(title)}</summary>
        <div class="prose"><p class="caseOrigin">${esc(source)}　·　<a href="#workshops">辅导目录 ↗</a></p>
          ${md(question)}${c.code==='3230'&&id==='t07-eval'?classMatrix():''}${c.code==='3130'&&id==='tm-1'?checks():''}
          <details class="caseWork"><summary>${esc(headline)}</summary>
          ${figure(...drawing)}${md(method)}
          <div class="caseActions"><a href="#L${lec}">↑ 回看 L${lec}</a><a href="#bank-L${lec}">专项自测 →</a></div>
          </details>
        </div></details>`;
    }
    ch.extra=(ch.extra||'')+`<div class="extraUnit workshops"><h2>辅导与练习</h2>${block}</div>`;
    ch.workshopNav=`<nav class="workshopLinks" aria-label="辅导与练习">${group.map(link).join('')}</nav>`;
    byLecture.push(`<article><h2><a href="#L${ch.lec}">L${ch.lec}　${esc(ch.title)} ↗</a></h2>
      <nav class="topicGrid workshopLinks">${group.map(link).join('')}</nav></article>`);
  }
  assert.equal(used.size,entries.length,'unassigned workshop');
  const theory=c.code==='3130';
  const title=theory?'辅导与测验':'辅导与实践';
  const lead=theory?'先读本届期末范围内的文法、下推自动机和可数性。期中题与基础练习列在后半部分。':
    c.code==='3230'?'从代入一个数开始，再沿着代码检查每一层的输入、输出和训练目标。':'用小例子跟踪进程、文件描述符和共享状态。';
  c.topics.push({id:'workshops',title,body:`<p>${lead}辅导内容独立列出，不重复计入历年期末卷。</p>`+
    (theory?'<p><a href="#midterm">期中 L01–L06 · 要点和讲评 ↗</a></p>':'')+byLecture.join('')});
  if(theory)c.topics.push(midterm(c,entries));
}
