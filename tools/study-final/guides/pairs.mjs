import {tutorial} from './algorithms-tutorials.mjs';
import {algorithmLab} from './algorithms-labs.mjs';
import assert from 'node:assert/strict';
import {md,read} from './content.mjs';
import {esc} from '../../study.mjs';

// The two former auxiliary editions contained a number of extra midterms,
// quiz examples and short alternatives. Keep those alongside the right unit,
// separate from the measured, de-duplicated final-exam bank.
const clean=t=>t.trim().replace(/\s*pp?\.\s*\d+(?:[–-]\d+)?/g,'')
  .replace(/（卷面第 \d+ 页）| · 原题照片 02，价格沿用照片 01 的 Q2/g,'')
  .replaceAll('；','。').replaceAll('```','~~~');
function parts(code,kind){
  const units=read('../books/'+code+'/'+kind+'.md').split(/^## L(?=\d\d)/m).slice(1);
  assert.equal(units.length,code==='3160'?22:16);
  return new Map(units.map(t=>{
    const [key,...lines]=clean(t).split('\n');
    return [key.split(/\s/)[0],{title:key.slice(key.indexOf(' ')+1),text:lines.join('\n').trim()}];
  }));
}
function caseStudy(lec,block,i){
  const [heading,material,full]=block.trim().split(/\n\n([\s\S]*?)\n\n\*\*题目\*\*/);
  const [question,answer]=full.split('**推演**');
  const title=heading.replace(/^\d+ · /,'');
  assert(answer&&material&&question,heading);
  return `<details id="case${lec}-${i+1}" class="caseUnit"><summary>${esc(title)}</summary>
     <div class="prose"><b class="caseOrigin">${esc(material)}</b>${md(question)}
      <details class="caseWork"><summary>展开分析与验算</summary>${md(answer)}</details></div></details>`;
}
export function pairs(code){
  const manual=parts(code,'速查手册'), examples=parts(code,'按讲真题');
  return new Map([...manual].map(([lec,{title,text}])=>{
    const cases=examples.get(lec).text.split(/^### /m).slice(1);
    assert.equal(cases.length,2,'case pair '+lec);
    const html=`<div class="extraUnit">
      <details class="referenceFold" id="outline${lec}"><summary>速查 · ${esc(title)}</summary><div class="prose">${md(text)}</div></details>
      <details class="referenceFold" id="pairs${lec}"><summary>两道例题对读 · L${lec}</summary>
      <p class="caseNote">按本讲选取的题目片段。部分与卷中题目重合，另列供比较，不重复计分。</p>
      ${cases.map((t,i)=>caseStudy(lec,t,i)).join('')}</details>
      ${code==='3160'?tutorial(lec)+algorithmLab(lec):''}
    </div>`;
    return [lec,html];
  }));
}
