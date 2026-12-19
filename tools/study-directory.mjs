import assert from 'node:assert/strict';
import {esc} from './study.mjs';
import {terms} from './study-final/guides/terms.mjs';

// Build small title indexes from the delivered HTML. Never embed a second
// copy of the book, the answer text or its figures into a course landing page.
const clear=s=>s.replace(/<[^>]+>/g,'').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&amp;','&').trim();
const attr=(t,k)=>t.match(new RegExp('(?:^| )'+k+'="([^"]*)"'))?.[1]||'';
const grades3160={
 F25:{name:'2025T1',count:9,score:100,minutes:120},
 F24:{name:'2024T1 · 缺 Q1',count:10,score:90,minutes:120},
 F23:{name:'2023T1',count:10,score:125,minutes:120},
 F22:{name:'2022T1',count:8,score:115,minutes:120},
 F21:{name:'2021T1 · 两部分',count:14,score:36,minutes:120,byPart:true}
};
export function directory(book,html){
 const {ids,official}=book;
 const names=terms[book.code.slice(4)];
 for(const ch of book.chapters){
  ch.terms=names[ch.id.slice(1)];
  assert(ch.terms,'Missing search terms for '+book.code+' '+ch.id);
 }
 const data=JSON.parse(html.match(/<script [^>]*id="bookData"[^>]*>([\s\S]*?)<\/script>/)[1]);
 for(const ch of book.chapters)if(data.tutorials[ch.id])ch.terms+=' '+data.tutorials[ch.id];
 const papers=official?grades3160:data.papers;
 const questions=[],entries=[];
 const add=(key,label,title,keywords='')=>{
  assert(ids.has(key)&&title,'Invalid '+book.code+' entry '+key);
  const terms=[key,keywords,data.tutorials[key]].filter(Boolean).join(' ');
  const existing=book.more.find(([id])=>id===key);
  if(existing)existing[2]=[terms,title].join(' ');
  else entries.push({key,label,title,keywords:terms});
 };
 for(const [,key,lec,n,title] of html.matchAll(/<section class="note[^"]*"(?: data-lec="[^"]+")? id="(n(\d\d[AB]?)-\d+)">\s*<div class="notetop"><h3><i>(\d+)<\/i>(.*?)<\/h3>/g)){
  add(key,'L'+lec+' · '+n,clear(title),'要点 '+names[lec]);
 }
 assert.equal(entries.length,book.notes,book.code+' note titles');
 for(const [,category,attrs,heading] of html.matchAll(/<article class="card (pastrow|problem)" ([^>]+)>[\s\S]*?<h2 class="normalTitle"[^>]*>([\s\S]*?)<\/h2>/g)){
  const key=attr(attrs,'id'),lec=attr(attrs,'data-lec'),series=attr(attrs,'data-series');
  const name=attr(attrs,'data-label')||attr(attrs,'aria-label');
  const kind=category==='pastrow'?'历年真题 Final':official?'课程专项':series==='Sample'?'课程样题':'AI 自编专项';
  const meta=papers[series],types=attr(attrs,'data-type')||data.search?.[key]?.[1]||'';
  const title=clear(heading.match(/class="titleZH"[^>]*>([^<]+)/)?.[1]||data.search?.[key]?.[2]||heading);
  const en=clear(heading.split('<span class="titleZH"')[0]);
  const part=attr(attrs,'data-part'),number=attr(attrs,'data-printed').split('–')[1];
  const aliases=part?('2021 Part '+part+' Q'+number+' F21 '+part+'-'+number):'';
  add(key,'L'+lec+' · '+name,title,[kind,types,meta?.name||'',en,aliases].join(' ').trim());
  questions.push({key,series,score:+attr(attrs,'data-score'),part});
 }
 assert.equal(questions.length,book.past+book.sp+book.sample,book.code+' question titles');
 for(const [key,mock] of Object.entries(data.mocks||{})){
  add('exam-'+key,'AI 自编 · 限时卷',mock.name+'　·　'+mock.ids.length+' 题，'+mock.minutes+' 分钟',key+' 模拟'+key.slice(-1)+' 模拟卷'+key.slice(-1));
 }
 if(official){
  add('cost','专题','时间复杂度怎么算','time complexity');
  add('recover','专题','DP 最优解与方案恢复','dynamic programming traceback');
 }else{
  for(const [,key,title] of html.matchAll(/<section id="([^"]+)" class="guideTopic"[^>]*>\s*<div class="kicker">[^<]*<\/div><h1>([^<]+)<\/h1>/g)){
   add(key,'专题',clear(title));
  }
 }
 for(const section of html.split(/(?=<section class="chapter )/).slice(1)){
  const lec=attr(section.split('>')[0],'id');
  for(const [_,attrs,heading] of section.matchAll(/<details ([^>]*class="(?:lab4[^"]*|referenceFold[^"]*|caseUnit)"[^>]*)>\s*<summary>([\s\S]*?)<\/summary>/g)){
   const id=attr(attrs,'id');
   if(!id||id.startsWith('pairs'))continue;
   const kind=/lab4|algoLab/.test(attrs)?'试算':attrs.includes('workedCase')?'辅导':id.startsWith('outline')?'速查':'例题';
   add(id,lec+' · '+kind,clear(heading),attr(attrs,'data-origin'));
  }
 }
 const editions=Object.entries({...papers,...data.mocks}).map(([k,p])=>{
  const {name,minutes,score}=p;
  const items=p.ids?questions.filter(q=>p.ids.includes(q.key)):questions.filter(q=>q.series===k);
  const study=p.ids?'':(p.kind==='sample'?'bank-':'finals-')+k;
  assert((!study||ids.has(study))&&ids.has('exam-'+k),book.code+' '+k);
  assert.equal(items.length,p.count||p.ids?.length,book.code+' '+name+' items');
  if(p.byPart){
   assert.equal(items.filter(item=>item.part==='I').length,8);
   assert.equal(items.filter(item=>item.part==='II').length,6);
   assert(items.every(item=>!item.score));
   assert.equal(score,18+18);
  }else if(score)assert.equal(items.reduce((n,q)=>n+q.score,0),score,name);
  const label=name.replace(' · 历史扩展','').replace('2025T2','2025T2'+(book.code==='CSCI3150'?' · 缺选择题':''));
  return {name:label,k,study,minutes,score,count:items.length,unit:!p.ids&&book.unit==='组'?'组':'题'};
 });
 return {entries,editions};
}

export function examShelf(g,small=false){
 const rows=g.editions.map(({name,k,minutes,study,count,unit,score})=>{
  const points=score?' · '+score+' 分':'';
  return `<li>
    <span><b>${esc(name)}</b><small>${count} ${unit}${points} · ${minutes} 分钟</small></span>
    ${study?`<a href="${g.path}#${study}" aria-label="${esc(name)} 逐题精讲">精讲</a>`:''}
    <a href="${g.path}#exam-${k}" aria-label="${esc(name)} 限时练习">计时 ↗</a></li>`;
 }).join('');
 const caption=g.official?'历年卷':'历年卷与模拟卷';
 return `<details class="paperPicker${small?' smallPicker':''}">
  <summary>${caption}<small>${g.editions.length} 份</small></summary>
  <ul>${rows}</ul>${['CSCI3150','CSCI3230'].includes(g.code)?'<p>缺题的卷只计收录的分值，计时按占比换算。</p>':''}</details>`;
}

export function resultIndex(g){
 const rows=g.entries.map(({key,label,title,keywords})=>
   `<li hidden data-tags="${esc(keywords)}"><a href="${g.path}#${key}"><b>${esc(label)}</b><span>${esc(title)}</span></a></li>`
 ).join('');
 return `<section class="note-group" hidden><h2>要点与题目</h2><ul class="note-list guideContents lookup">${rows}</ul></section>`;
}
