import assert from 'node:assert/strict';
import {esc} from '../../study.mjs';
import {md,read} from './content.mjs';
import {figure} from './render.mjs';
import {exampleArt} from './theory-example-art.mjs';
import {costArt} from './theory-costs.mjs';

// Keep classroom derivations in their own chapter. They have searchable
// anchors and diagrams, but never become new scored questions or new notes.
export function addCases(c){
  const used=new Set();
  const cases=read('theory-cases.md').trim().split(/^## /m).slice(1);
  for(const item of cases){
    const [header,...lines]=item.trim().split('\n');
    const [lec,short,number,title]=header.split(/\s*\|\s*/);
    const id='case'+lec+'-'+short;
    const ch=c.chapters.find(ch=>ch.lec===lec);
    const note=ch?.notes[+number-1];
    assert(ch&&note&&title&&/^[a-z]+$/.test(short)&&!used.has(id),header);
    used.add(id);
    const content=lines.join('\n').split(/^@([a-z]+)$/m).map((chunk,i)=>{
      if(i%2===0)return md(chunk);
      const art=costArt[chunk]||exampleArt[chunk];
      assert(art,'missing diagram '+chunk);
      return figure(...art())+(chunk==='cooling'?panel():'');
    }).join('');
    const link=`<a href="#${id}">${esc(title)} ↘</a>`;
    note.proof+=`<p class="caseNext">${link}</p>`;
    const html=`<details class="referenceFold theoryCase" id="${id}"><summary>${esc(title)}</summary>
      <div class="prose">${content}<p class="caseNote"><a href="#${note.id}">↑ ${esc(note.name)}</a></p></div></details>`;
    (ch.classExamples??=[]).push(html);
  }
  for(const ch of c.chapters){
    if(!ch.classExamples)continue;
    ch.extra=(ch.extra||'')+`<div class="extraUnit theoryCases"><h2>课堂例题与推导</h2>${ch.classExamples.join('')}</div>`;
    delete ch.classExamples;
  }
  c.script+=`;\n(${bindCooling.toString()})();`;
}

function panel(){
  const track=(name,label,min,max,step,value)=>`<label>${label}<input type="range" name="${name}" min="${min}" max="${max}" step="${step}" value="${value}"><span>${value}</span></label>`;
  return `<div class="cooling" role="group" aria-label="调节模拟退火的接受概率">
  <strong>自己试一次上坡或下坡</strong>
  ${track('delta','成本变化 Δ',-4,8,1,2)}
  ${track('temp','温度 T',0.5,10,0.5,10)}
  ${track('draw','随机数 u',0,0.99,0.01,0.5)}
  <div class="chance" aria-hidden="true"><span></span><i></i></div>
  <output aria-live="polite"></output>
  <div><button type="button" data-heat="10">高温 T = 10</button><button type="button" data-heat="1">低温 T = 1</button><button type="button" data-heat="reset">还原</button></div>
  </div>`;
}
function bindCooling(){
  const panel=document.querySelector('.theoryCase .cooling');
  if(!panel)return;
  const controls=Array.from(panel.querySelectorAll('input'));
  function update(){
    const [d,t,u]=controls.map(el=>Number(el.value));
    for(const el of controls)el.nextElementSibling.textContent=el.value;
    const probability=d<=0?1:Math.exp(-d/t);
    panel.querySelector('.chance span').style.width=(100*probability)+'%';
    panel.querySelector('.chance i').style.left=(100*u)+'%';
    const p=probability>0&&probability<0.001?probability.toExponential(2):String(+probability.toFixed(4));
    const ok=u<probability;
    panel.querySelector('output').textContent=(d<=0?'成本没有增加，必定接受。':'接受概率约为 '+p+'。')+
      '随机数 '+u+(ok?' 落在接受区间，移到新解。':' 未落在接受区间，留在原解。');
  }
  panel.addEventListener('input',update);
  panel.addEventListener('click',event=>{
    const heat=event.target.closest('[data-heat]')?.dataset.heat;
    if(!heat)return;
    if(heat==='reset')for(const el of controls)el.value=el.defaultValue;
    else controls[1].value=heat;
    update();
  });
  update();
}
