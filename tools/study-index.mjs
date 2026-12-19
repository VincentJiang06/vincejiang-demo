import {directory,examShelf,resultIndex} from './study-directory.mjs';
import assert from 'node:assert/strict';
import {esc,BASE} from './study.mjs';
import {guidePaths} from './study-guides.mjs';

export const names={CSCI3130:'计算理论',CSCI3150:'操作系统',CSCI3160:'算法设计与分析',CSCI3230:'人工智能',GENA2122:'美国文化与历史议题'};
const topics={
 CSCI3130:{
  scope:'本届期末范围为 L06–L10，先读文法与自动机，再做泵引理、图灵机和可数性。基础与扩展另列。',
  years:'2021–2025 T1', demo:['mind06','CYK 填表'],
  links:[['finals-core','本届范围真题'],['midterm','期中 L01–L06'],['proofs','证明方法'],['construct','机器构造'],['examples','手抄参考与状态图'],['cyk-lab','试算 CYK']]},
 CSCI3150:{
  scope:'从进程和文件读写出发，逐步推演 CPU 调度、地址转换与并发。两份节选按可练分值计时。',
  years:'2021–2025 T1 / T2', demo:['mind08','调度时间线'],
  links:[['systems','四种地址'],['safety','同步反例'],['/csci3150/','操作系统图解'],['outline11','页表速查'],['pairs14','锁与条件变量例题']]},
 CSCI3160:{
  scope:'两讲预备课与 L01–L20，涵盖分治、贪心、动态规划、图算法和近似算法。L15 为选读。',
  years:'2021–2025 T1', demo:['mind04','最小生成树'],
  links:[['cost','时间复杂度'],['recover','恢复 DP 方案'],['outline00A','逐讲速查'],['pairs00B','期中与测验例题'],['tutorial14','负环恢复']]},
 CSCI3230:{
  scope:'从模型评价、神经网络与搜索读到医疗、人机交互和机器人。历年题区分联合卷与 ESTR3108 试题。',
  years:'2023–2025 T1', demo:['mind04','分类间隔'],
  links:[['variations','三年分析题对读'],['algorithms','七种搜索'],['diagrams','神经网络图解'],['complexity','复杂度对照'],['bank-Sample','课程样题']]}
};

// Derive the directory and totals from the same sections that a student opens.
export function catalog(readers){
 return Object.entries(guidePaths).map(([code,path])=>{
  const page=readers[code];
  const ids=new Set(Array.from(page.matchAll(/\sid="([^"\s]+)"/g),m=>m[1]));
  const rows=new Map();
  for(const [,id,sp,past,notes] of page.matchAll(/<section class="chapter [^"]+" id="(L\d\d[AB]?)" data-lec="[^"]+" data-sp="(\d+)" data-final="(\d+)" data-notes="(\d+)"/g)){
   rows.set(id,{id,sp:+sp,past:+past,notes:+notes});
  }
  for(const [,id,title] of page.matchAll(/<a class="toclink" [^>]+href="#(L\d\d[AB]?)"><small>[^<]*<\/small><span>([^<]+)<\/span>/g)){
   rows.get(id).title=title.replaceAll('&amp;','&');
  }
  const chapters=[...rows.values()];
  assert(chapters.length&&chapters.every(ch=>ch.title&&ch.notes>0),'Bad contents in '+code);
  const count=k=>chapters.reduce((n,a)=>n+a[k],0);
  const samples=[...page.matchAll(/<article class="card problem" [^>]*data-lec="([^"]+)" data-kind="sample"/g)];
  const sample=samples.length;
  for(const [,lec] of samples){
   const ch=rows.get('L'+lec);
   ch.sample=(ch.sample||0)+1;
  }
  const sp=count('sp')-sample, past=count('past');
  assert.equal(past,(page.match(/<article class="card pastrow"/g)||[]).length);
  assert.equal(sp+sample,(page.match(/<article class="card problem"/g)||[]).length);
  const official=code==='CSCI3160',unit=code==='CSCI3150'?'组':'道';
  const links=[['digest','只看总结'],['finals','历年 Final'],['bank','专项练习'],['exam','限时卷'],['analysis','题目对照']];
  const more=[[official?'last20':'rapid','考前 1 小时'],['analysis-matrix','作答记录'],['saved','收藏题目'],...topics[code].links];
  if(!official)more.push(['workshops',code==='CSCI3130'?'辅导与测验':'辅导与实践'],['exam-MockA','AI 模拟 A'],['exam-MockB','AI 模拟 B']);
  for(const [anchor] of [topics[code].demo,...links,...more]){
   assert(anchor.startsWith('/')||ids.has(anchor),'Unknown '+code+' link #'+anchor);
  }
  const book={...topics[code],code,path,chapters,ids,links,more,official,sp,past,sample,unit,notes:count('notes')};
  return Object.assign(book,directory(book,page));
 });
}

const diagrams={
 CSCI3130:`<path class="ghost" d="M9 68h98L58 8Z M34 40l24 28 25-28M34 40h49"/>
    <path class="mark" d="M34 40h49L58 8Z"/><g class="letters"><text x="58" y="31">S</text><text x="34" y="61">A</text><text x="83" y="61">B</text></g>`,
 CSCI3150:`<path class="ghost" d="M9 10v53h99M32 12v51m24-51v51m24-51v51m24-51v51" stroke-dasharray="3 4"/>
    <path class="mark" d="M9 15h23v17H9zm47 0h24v17H56z"/><path class="soft" d="M32 40h24v17H32zm48 0h24v17H80z"/>
    <path d="M9 10v53h99"/><path d="M9 63v4m23-4v4m24-4v4m24-4v4m24-4v4"/>`,
 CSCI3160:`<path class="ghost" d="M11 45l61 17 10-51-36 5 26 46 32-23-58-23M82 11l22 28"/>
    <path d="M11 45l35-29 36-5 22 28-32 23" stroke-width="3"/>
    <g class="mark"><circle cx="11" cy="45" r="6"/><circle cx="46" cy="16" r="6"/><circle cx="82" cy="11" r="6"/><circle cx="104" cy="39" r="6"/><circle cx="72" cy="62" r="6"/></g>`,
 CSCI3230:`<path class="ghost" d="M9 6v61h100M31 63l33-57m4 57 32-57" stroke-dasharray="3 3"/>
    <path d="M49 63L82 6" stroke-width="2.5"/><g class="mark"><circle cx="23" cy="22" r="4"/><circle cx="29" cy="43" r="4"/><circle cx="49" cy="23" r="4"/><circle cx="41" cy="17" r="4"/></g>
    <path class="soft" d="M78 41l5 8-10 0zM96 27l5 8H91zM92 51l5 8H87zM68 54l5 8H63z"/>`
};
function art(g){
 return `<a class="guideArt" href="${g.path}#${g.demo[0]}" aria-label="打开${g.demo[1]}图解">
   <svg viewBox="0 0 116 76" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">${diagrams[g.code]}</svg>
   <span>${g.demo[1]} ↗</span></a>`;
}
const sourceLine=g=>`${g.past} ${g.unit}历年题${g.sample?' · '+g.sample+' 道课程样题':''} · ${g.sp} 道${g.official?'课程':'AI 自编'}专项`;
const mainLinks=g=>`<nav class="guideRoutes" aria-label="${g.code} 练习和复习">${g.links.map(([id,t])=>`<a href="${g.path}#${id}">${t}</a>`).join('')}</nav>`;

function cover(g,single=false,final=false){
 return `<article class="guideCover c${g.code.slice(4)}"${single?' id="final-heading"':''}>
  <div class="guideTitle"><div>
  <p>${g.code} <span>${g.chapters.length} 讲 · ${g.notes} 个要点</span></p>
  <h${single?1:2}><a href="${g.path}">${names[g.code]} <span>↗</span></a></h${single?1:2}>
  <div class="guideDates">${g.years}${g.code==='CSCI3130'?'　·　期末 L06–L10':''}</div></div>
  ${art(g)}</div>
  <div class="guideCount">${sourceLine(g)}</div>
  ${single?'<p class="guideScope">'+g.scope+'</p>':''}
  ${mainLinks(g)}
  <div class="guideOpen"><a href="${g.path}">逐讲学习 <span aria-hidden="true">→</span></a>${single?`<a href="${BASE}final/">切换课程</a>`:`<a href="${BASE}${g.code}/">课程目录</a>`}</div>
  ${single||final?examShelf(g,final):''}
 </article>`;
}
export function guideHub(guides,{term=false,final=false}={}){
 return `<div class="guideHeading"><div>
   <p class="eyebrow">STUDY / 2026T1${final?' / FINAL':''}</p><h1>${final?'期末复习':term?'学期笔记':'课程笔记'}</h1>
   </div><nav>${final?'':`<a href="${BASE}final/">期末复习</a>`}<a href="${BASE}midterm/">期中复习</a>${final?`<a href="${BASE}">全部课程</a>`:`<a href="${BASE}GENA2122/">GENA2122</a>`}</nav></div>
   <p class="guideIntro">点课程名逐讲学习，或直接选一套卷。做题时可分步查看中文题意、提示和中英解答。</p>
   <div class="guideShelf" id="final-heading">${guides.map(g=>cover(g,false,final)).join('')}</div>`;
}
export const findNotes=`<label class="search">按讲次或主题筛选<input type="search" placeholder="输入讲次、知识点或题型…" aria-label="筛选课程笔记"></label><p id="filter-status" role="status"></p>`;
export function contents(g){
 const chapter=(group,units)=>`<section class="note-group"><h2>${group}<small>${units.length} 讲</small></h2>
  <ul class="note-list guideContents">${units.map(ch=>`<li data-subject="${esc(ch.terms)}"><a href="${g.path}#${ch.id}"><b>${ch.id}</b><span>${esc(ch.title)}<small>${ch.notes} 个要点　${ch.past?ch.past+' '+g.unit+'历年题　':''}${ch.sp?ch.sp-(ch.sample||0)+' 道专项':''}${ch.sample?'　'+ch.sample+' 道样题':''}</small></span></a></li>`).join('')}</ul></section>`;
 const index=g.code==='CSCI3130'?chapter('本届期末范围',g.chapters.slice(0,5))+chapter('基础与扩展',g.chapters.slice(5)):chapter('逐讲目录',g.chapters);
 return cover(g,true)+findNotes+resultIndex(g)+index+`<section class="note-group"><h2>专题与自测</h2><ul class="note-list">${g.more.map(([key,t,terms])=>`<li data-subject="${esc(terms||key)}"><a href="${key.startsWith('/')?key:g.path+'#'+key}">${t}</a></li>`).join('')}</ul></section>`;
}
