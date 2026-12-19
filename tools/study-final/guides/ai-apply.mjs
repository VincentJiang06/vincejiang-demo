import assert from 'node:assert/strict';
import {esc} from '../../study.mjs';
import {md,read} from './content.mjs';
import {figure} from './render.mjs';
import {applyArt} from './ai-apply-art.mjs';

// Unscored applications belong to the chapter that teaches the method.
// Give the solution its own destination without indexing it as a second exercise.
export function aiApplications(c){
  const byNote=new Map(c.chapters.flatMap(ch=>ch.notes.map(n=>[n.id,n])));
  const used=new Set(), groups=new Map();
  const cross=new Map(['objectives','similarity','routes','evaluation','optimal'].map(k=>[k,null]));
  for(const block of read('ai-apply.md').trim().split(/^## /m).slice(1)){
    const [head,...lines]=block.trim().split('\n');
    const [key,ref,title]=head.split(/\s*\|\s*/);
    const [problem,label,solution,...extra]=lines.join('\n').split(/^### (.+)\n/m);
    const note=byNote.get(ref), lec=ref.slice(1,3), id='apply-'+key;
    assert(note&&/^[a-z-]+$/.test(key)&&!used.has(id)&&title&&problem.trim()&&label&&solution?.trim()&&!extra.length,head);
    used.add(id);
    const drawing=applyArt(key);
    assert(drawing?.[1]?.includes('<svg'),key);
    const link=`<a href="#${id}">${esc(title)}</a>`;
    note.proof=(note.proof||'')+`<p class="caseNext">自编例题　${link} ↘</p>`;
    const html=`<details class="referenceFold" id="${id}"><summary>${esc(title)}</summary>
      <div class="prose"><p class="caseOrigin">自编例题　·　<a href="#apply-index">应用例题目录 ↗</a></p>
        ${md(problem)}
        <details class="caseWork"><summary>${esc(label)}</summary>
        <div id="${id}-answer">${figure(...drawing)}${md(solution)}</div>
        <div class="caseActions"><a href="#${ref}">↑ ${esc(note.name)}</a><a href="#bank-L${lec}">专项自测 →</a></div>
        </details>
      </div></details>`;
    if(!groups.has(lec))groups.set(lec,[]);
    if(cross.has(key))cross.set(key,link);
    groups.get(lec).push({key,link,html});
  }
  const index=c.chapters.flatMap(ch=>{
    const items=groups.get(ch.lec);
    if(!items)return [];
    ch.extra=(ch.extra||'')+`<div class="extraUnit aiApplications"><h2>自编例题</h2>${items.map(i=>i.html).join('')}</div>`;
    const local=items.filter(i=>!cross.has(i.key));
    if(!local.length)return [];
    return [`<p><strong>L${ch.lec} · ${esc(ch.title)}</strong></p><ul>${local.map(i=>'<li>'+i.link+'</li>').join('')}</ul>`];
  });
  assert([...cross.values()].every(Boolean));
  index.push('<p id="apply-cross"><strong>跨讲串联</strong></p><ul>'+[...cross.values()].map(a=>'<li>'+a+'</li>').join('')+'</ul>');
  c.chapters[0].extra=(c.chapters[0].extra||'')+`<div class="extraUnit">
    <details class="referenceFold" id="apply-index"><summary>应用例题目录 · ${used.size} 个自编例题</summary>
      <div class="prose"><p>试着先在纸上算一次，再打开图解核对。每道例题都能回到对应的知识点。</p>${index.join('')}</div>
    </details></div>`;
}
