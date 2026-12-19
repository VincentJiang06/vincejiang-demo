import {addWorkshops} from './workshops.mjs';
import {terms,tutorials} from './terms.mjs';
import {hour} from './rapid.mjs';
import assert from 'node:assert/strict';
import {BASE,esc} from '../../study.mjs';
import {appearanceStyle} from '../../study-appearance.mjs';
import {md,read,pad} from './content.mjs';

// Use the actual CSCI3160 reader's inline fonts, screen/print palette,
// responsive navigation, and theme switch. Fail early on a source redesign.
function getShell(html){
  function between(a,b){
    const i=html.indexOf(a),j=html.indexOf(b,i+1);
    assert(i>=0&&j>i,'3160 reader no longer includes '+a+' … '+b);
    return html.slice(i,j);
  }
  return {
    head:between('<script>','</head>'),
    top:between('<div id="topbar"','<div id="shell"'),
    sheet:between('<dialog id="sheet"','<a class="analysisLink"'),
    up:between('<button id="up"','</button>')+'</button>'
  };
}
export const icon=d=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const glass=icon('M16.5 16.5 22 22M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0');
const arrow=icon('m6 9 6 6 6-6');
const star=icon('M12 2l3.1 6.3 7 .98-5.05 4.94 1.19 6.95L12 17.9l-6.24 3.27 1.19-6.95L1.9 9.28l7-.98Z');
const back='<button data-close class="square" aria-label="关闭">'+icon('M6 6l12 12M6 18 18 6')+'</button>';
const expand='<button type="button" class="see17" aria-label="放大图解" title="放大后按左右方向键切换">'+glass+'放大</button>';
const peek='<button type="button" class="peek" title="对照英文题目，关闭后回到当前步骤" aria-haspopup="dialog">题面</button>';
const a=(key,t,attrs='')=>`<a href="#${esc(key)}"${attrs}>${esc(t)}</a>`;
const difficulty=['','基础','进阶','综合'];
const pace=q=>q.minutes||[0,4,8,14][q.difficulty];
const origin=q=>q.kind==='practice'?'AI 自编':q.kind==='sample'?(q.source||'课程样题'):(q.source||'历年真题');
const refs=(qs,end='')=>qs.map(q=>a(q.id,q.label+end,` class="${q.kind==='past'?'f':'sp'}-ref" title="${esc(q.title)}"`)).join('');
const list=(count,unit)=>`${count} ${unit}`;
const select=(key,title,values)=>`<label>${title}<select data-by="${key}"><option value="">全部</option>${values.map(([k,v])=>`<option value="${esc(k)}">${esc(v)}</option>`).join('')}</select></label>`;
const sameChapter=(ch,q)=>ch.lec===q.lec;
const unique=xs=>[...new Set(xs)];

export function prepare(c) {
  const chapters=new Map(c.chapters.map(ch=>[ch.lec,ch]));
  const ids=new Map(c.qs.map(q=>[q.id,q]));
  const notes=new Map();
  assert.equal(chapters.size,c.chapters.length);
  assert.equal(ids.size,c.qs.length,'duplicate question id');
  const matches=ids=>ids.every(k=>c.qs.some(q=>q.id===k));
  for(const ch of c.chapters) {
    ch.qs=c.qs.filter(q=>sameChapter(ch,q));
    assert(ch.qs.length&&ch.notes.length&&ch.demo?.frames?.length>=2,'missing content for L'+ch.lec);
    for(const [i,n] of ch.notes.entries()){
      assert(n.gist&&n.name&&n.id&&!notes.has(n.id),'missing/duplicate '+n.id);
      assert(n.proof||n.more||n.figure,'explain '+n.id);
      n.qs=[]; n.num=i+1; notes.set(n.id,n);
    }
  }
  for(const [i,q] of c.qs.entries()) {
    const ch=chapters.get(q.lec),paper=c.papers[q.series];
    assert(ch&&q.ask&&q.zh&&q.hint&&q.hintEn&&q.solution&&q.english&&q.title&&q.en&&q.series&&q.num,'incomplete '+q.id);
    assert((q.trace?.length||q.graph)&&difficulty[q.difficulty],'missing diagram or difficulty '+q.id);
    q.kind=paper?(paper.kind||'past'):'practice';
    q.order=i;
    const n=q.link||c.links?.[q.id];
    q.noteId=q.noteId||ch.notes[+n-1]?.id;
    q.note=notes.get(q.noteId);
    assert(q.note&&ch.notes.includes(q.note),q.id+' needs a corresponding note in L'+q.lec);
    q.note.qs.push(q);
    q.label=q.label||q.series+' Q'+q.num;
    q.outside=!!(c.core&&!c.core.includes(q.lec));
    assert(!q.ref||ids.has(q.ref),q.id+' points to '+q.ref);
  }
  for(const q of c.qs){
    const other=q.kind==='past'?q.note.qs.filter(x=>x.kind!=='past'):q.note.qs.filter(x=>x.kind==='past');
    q.related=unique([...(q.ref?[ids.get(q.ref)]:[]),...other]).slice(0,3);
  }
  for(const [key,p] of Object.entries(c.papers)){
    const qs=c.qs.filter(q=>q.series===key);
    assert(p.minutes&&p.name&&p.info,key);
    assert.equal(qs.length,p.count,key);
    if(p.score)assert.equal(qs.reduce((s,q)=>s+q.points,0),p.score,key+' total');
  }
  const selected=new Set();
  for(const [key,m] of Object.entries(c.mocks)){
    for(const qid of m.ids){
      assert(ids.get(qid)?.kind==='practice'&&!selected.has(qid),'Repeated or external mock problem '+qid);
      selected.add(qid);
    }
    assert(m.minutes&&m.ids.length===new Set(m.ids).size&&matches(m.ids),key);
    if(m.score)assert.equal(m.ids.reduce((s,k)=>s+ids.get(k).points,0),m.score,key+' total');
    if(c.core)assert(m.ids.every(k=>!ids.get(k).outside),key+' scope');
  }
  assert(c.rapid.length&&matches(c.rapid)&&c.rapid.every(k=>ids.get(k).kind==='past'&&!ids.get(k).outside),'rapid set');
  for(const ch of c.chapters){
    if(ch.demo.focus)assert(ids.has(ch.demo.focus),'demo link '+ch.demo.focus);
    ch.demo.linked=ids.get(ch.demo.focus)||ch.qs.find(q=>q.kind==='practice')||ch.qs[0];
  }
  return c;
}

export function figure(title,art,after='',extra=''){
  return `<figure class="vector ${extra}"><figcaption><span>${esc(title)}</span>${expand}</figcaption><div class="art">${art}</div>${after?'<div class="explain">'+after+'</div>':''}</figure>`;
}
export function demo(d,key,lead=false){
  const total=d.frames.length;
  return `<figure class="demo ${lead?'lead':'worked'}" id="${key}"><figcaption><b>${esc(d.title)}</b>${d.linked?a(d.linked.id,'关联 '+d.linked.label+' ↘'):''}</figcaption>
    ${d.ask?'<div class="qAsk demoAsk">'+d.ask+'</div>':''}
    <div class="steps" role="group" aria-label="逐步演示">
    <button data-move="-1" aria-label="上一步" disabled>‹</button>
    ${d.frames.map((f,i)=>`<button class="partbtn" data-scene="${i}" aria-pressed="${i===0}">${esc(f.name)}</button>`).join('')}
    <select class="stepPick" aria-label="选择演示步骤">${d.frames.map((f,i)=>`<option value="${i}">${i+1} / ${total}　${esc(f.name)}</option>`).join('')}</select>
    <button data-move="1" aria-label="下一步">›</button></div>
    <div class="frames" aria-live="polite">${d.frames.map((f,i)=>`<div class="scene"${i?' hidden':''}>${figure(f.name+'　·　'+(i+1)+' / '+total,f.art,f.why,'liveFig')}</div>`).join('')}</div>
    </figure>`;
}

function diagram(q){
  if(q.graph)return q.graph;
  const rows=q.trace.map(row=>`<div class="route">${row.split(/\s+→\s+/g).map(s=>`<span>${esc(s)}</span>`).join('<i aria-hidden="true">→</i>')}</div>`);
  return `<figure class="vector pathway"><figcaption><span>${esc(q.title)}　·　推演</span><div class="figTools">${peek}${expand}</div></figcaption>${rows.join('')}</figure>`;
}

function card(q){
  const {id,lec,label,kind,series,order,note}=q;
  const past=kind==='past', supplied=q.given||'';
  const hintmeta=`<details class="analyse"><summary>${arrow}题型与作答要求</summary>
    <dl class="breakdown"><dt>题型</dt><dd>${esc(q.type)}　·　${difficulty[q.difficulty]}　·　建议 ${pace(q)} 分钟</dd>
    <dt>关联要点</dt><dd>${a(note.id,'L'+lec+' · '+note.name)}</dd><dt>题源</dt><dd>${esc(origin(q))}${q.outside?'　·　本届期末范围外':''}</dd></dl></details>`;
  const steps=[['paper','英文题面','题面'],['zh','中文翻译','翻译'],['hint','Hint','提示'],['answer','图解与作答','详解']];
  return `<article class="card ${past?'pastrow':'problem'}" id="${id}" data-lec="${lec}" data-kind="${kind}" data-type="${esc(q.type)}" data-series="${esc(series)}" data-order="${order}" data-score="${q.points}" data-level="${q.difficulty}" data-minutes="${pace(q)}" data-label="${esc(label)}" data-stepnow="1" aria-label="${esc(label)}">
    <header class="qHeader"><div class="qIndex"><b>${esc(label)}</b><small class="qTag">L${lec}　·　${esc(origin(q))}${q.outside?'　·　范围外':''}</small>
    <button class="mark" type="button" aria-label="收藏 ${esc(label)}" aria-pressed="false">${star}<span>收藏</span></button></div>
    <h2 class="normalTitle"><span class="titleEN" lang="en">${esc(q.en)}</span><span class="titleZH">${esc(q.title)}</span></h2></header>
    <div class="stepTabs" role="group" aria-label="逐层查看题目与解答">${steps.map(([p,long,short],i)=>`<button data-reveal="${i+1}" aria-label="第 ${i+1} 步 · ${long}" aria-pressed="${i===0}" aria-controls="${p}-${id}"><b>0${i+1}</b><span>${long}</span><span class="tight">${short}</span></button>`).join('')}</div>
    <section id="paper-${id}" class="paper18 original" data-layer="1" tabindex="-1"><div class="partLabel"><h4 lang="en">${esc(q.part||'Question '+q.num)}${q.points?'　('+q.points+' '+(q.points===1?'point':'points')+')':''}</h4></div>
    <div class="prose ask18" lang="en" id="text-${id}">${q.ask}</div>${supplied}</section>
    <section id="zh-${id}" class="translation" data-layer="2" tabindex="-1" hidden><h4 class="layerTitle"><b>02</b>中文翻译${peek}</h4>
    <div class="prose translated">${q.zh}</div></section>
    <section id="hint-${id}" class="hintBlock" data-layer="3" tabindex="-1" hidden><h4 class="layerTitle"><b>03</b>Hint <small>解题提示</small>${peek}</h4><div class="hintText"><div class="prose zhOnly">${q.hint}</div><div class="prose enOnly" lang="en">${q.hintEn}</div></div>${hintmeta}</section>
    <section id="answer-${id}" class="solution ${past?'finalsol':'spsol'}" data-layer="4" tabindex="-1" hidden><div class="solveTop">
    <h4 class="layerTitle"><b>04</b><span class="zhOnly">分步图解</span><span class="enExclusive" lang="en">Walkthrough</span></h4>
    <div class="answerLang" role="group" aria-label="切换全书作答语言">${[['zh','中文'],['bi','中英对照'],['en','English']].map(([k,t])=>`<button data-language="${k}" aria-pressed="${k==='bi'}">${t}</button>`).join('')}</div></div>
    <div class="worked">${diagram(q)}</div>
    ${q.replay||''}
    <div class="readingNav"><button class="toQuestion">↑ 英文题面</button>${a('model-'+id,'完整作答 ↓')}</div>
    <div class="complete" id="model-${id}" tabindex="-1">
    <div class="zhOnly"><h4 class="writeTitle">中文推导${peek}</h4><div class="prose ans">${q.solution}</div></div>
    <section class="english enOnly"><h4 class="writeTitle">English answer${peek}</h4><div class="prose englishbody" lang="en">${q.english}</div></section></div>
    <div class="outcome" role="group" aria-label="本题作答记录"><b>本次作答</b><button data-result="solo">独立完成</button><button data-result="cue">借助提示</button><button data-result="redo">需要重做</button>${a('analysis-matrix','查看记录 ↗')}</div>
    <div class="qbase"><div class="qlinks">${a(note.id,'L'+lec+' · '+pad(note.num),` class="note-ref" title="${esc(note.name)}"`)}${refs(q.related)}</div>${a('L'+lec,'↑ 回看 L'+lec,' class="reviewlink"')}</div></section>
    <div class="nextActions"><button class="nextStep"><span>展开中文翻译</span><b aria-hidden="true">↓</b></button><button class="toQuestion" hidden>↑ 英文题面</button><button class="restartOne" hidden>收起重做</button></div></article>`;
}


function problemSet(ch,past){
  const qs=ch.qs.filter(q=>(q.kind==='past')===past);
  if(!qs.length)return '';
  const title=past?'历年 Final':'Special Practice';
  return `<section class="${past?'past':'practice'}" id="${past?'f':'p'}${ch.lec}">
  <div class="sectiontitle lab"><h2>L${ch.lec} · ${title}</h2><button class="fold" aria-expanded="false">展开本组解析</button></div>
  <details class="quicklist"><summary>${arrow}本讲${past?'真题':'专项'}目录 · ${qs.length} 题</summary>
  ${qs.map(q=>`<a href="#${q.id}"><b>${esc(q.label)}</b><span>${esc(q.title)}</span><small>${esc(q.type)}</small></a>`).join('')}</details>
  ${qs.map(card).join('')}</section>`;
}
function note(n){
  const {id,gist,more,name,proof,caption,figure}=n;
  const ask=n.question?md(n.question):n.ask;
  return `<section class="note${n.qs.some(q=>q.kind==='past')?' qCore':''}" id="${id}">
    <div class="notetop"><h3><i>${pad(n.num)}</i>${esc(name)}</h3><div class="qlinks">${refs(n.qs,' ↘')}</div></div>
    ${ask?'<div class="qAsk">'+ask+'</div>':''}
    <div class="prose gist">${gist}</div>${more||figure?`<div class="deep17">${more?'<div class="prose">'+more+'</div>':''}${figure||''}</div>`:''}
    ${proof?`<details class="walk" id="d${id.slice(1)}"><summary>${arrow}<span>${esc(caption||'查看完整推导与例题')}</span></summary><div class="prose walktext">${proof}</div></details>`:''}
    ${n.supplement||''}
    </section>`;
}
function chapter(ch,i,c){
  const {lec,title,notes,qs}=ch;
  const cnt=qs.filter(q=>q.kind==='past').length;
  const samples=qs.filter(q=>q.kind==='sample').length;
  const lesson=c.chapters;
  const deco=ch.emblem||c.symbol;
  const d={...ch.demo,ask:ch.demo.ask||ch.intro};
  const n=notes.filter(n=>n.proof).length;
  const neighbor=(x,t)=>x?a('L'+x.lec,t+'　L'+x.lec+' · '+x.title):'<span></span>';
  const index=notes.map(n=>a(n.id,n.name)).join('');
  return `<section class="chapter toned-${ch.tone||['input','link','trial','focus'][Math.floor(i/3)%4]}" id="L${lec}" data-lec="${lec}" data-sp="${qs.length-cnt}" data-final="${cnt}" data-notes="${notes.length}"${i?' hidden':''}>
    <header class="cut"><a class="emblem" href="#mind${lec}" aria-label="本讲图解">${deco}</a>
    <div class="headText"><div class="kicker"><div class="lecKey"><span>L${lec}</span></div><div class="lecCounts">${notes.length} 个要点<i>/</i>${cnt} ${c.code==='3150'?'组':'道'}真题<i>/</i>${qs.length-cnt-samples} 道专项${samples?'<i>/</i>'+samples+' 道样题':''}</div></div>
    <div class="headrow"><h1 data-label="L${lec}">${esc(title)}</h1><div class="leclinks">${cnt?a('f'+lec,'历年真题 ↓',' class="jump"'):''}${a('p'+lec,'专项练习 ↓',' class="jump second"')}</div></div>${ch.afterTitle||''}</div></header>
    <div class="lesson"><div class="sectiontitle notetitle"><h2>知识点精讲</h2><div class="tools16"><button class="mini17" aria-pressed="false">精简阅读</button>
    <button class="openmethod">${icon('M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1')}本讲题型</button>
    <button class="showall" aria-expanded="false"${n?'':' hidden'}>展开本讲推导 · ${n}</button></div></div>
    ${ch.top||''}<details class="chapterIndex"><summary>本讲要点 · ${notes.length}</summary><nav>${index}</nav>${ch.workshopNav||''}</details>
    ${demo(d,'mind'+lec,true)}${ch.lab||''}${notes.map(note).join('')}${ch.extra||''}</div>
    ${problemSet(ch,true)}${problemSet(ch,false)}
    <div class="navend">${neighbor(lesson[i-1],'← 上一讲')}${neighbor(lesson[i+1],'下一讲 →')}</div></section>`;
}

function profile(c){
  const items=Object.entries(c.papers).filter(([,p])=>!p.kind||p.kind==='past');
  return `<section class="panesection" id="profile"><h2>历年分值落在哪几讲</h2>
   <label class="profileChoice">选择试卷<select id="byPaper"><option value="">全部历年卷</option>${items.map(([k,p])=>`<option value="${k}">${esc(p.name)}</option>`).join('')}</select></label>
   <p id="profileInfo" aria-live="polite"></p><div id="distribution"></div>
   <p class="dashFoot">每题只计入主讲次。节选只算已收录的分数，未公开的部分不作推算。同题型在不同年份可能重复出现，历年占比不能预测本届考题。</p></section>`;
}

function report(c){
  const past=c.qs.filter(q=>q.kind==='past'),samples=c.qs.filter(q=>q.kind==='sample');
  const shared=c.chapters.flatMap(ch=>ch.notes.filter(n=>n.qs.some(q=>q.kind==='past')&&n.qs.some(q=>q.kind!=='past')));
  const matched=shared.reduce((sum,n)=>sum+n.qs.filter(q=>q.kind==='past').length,0);
  const mapRow=n=>`<tr><th>${a(n.id,'L'+n.id.slice(1,3)+' · '+n.name)}</th><td>${refs(n.qs.filter(q=>q.kind==='past'))}</td><td>${refs(n.qs.filter(q=>q.kind!=='past'))}</td></tr>`;
  const row=q=>`<div class="logRow" data-key="${q.id}">${a(q.id,q.label)}${a('L'+q.lec,'L'+q.lec)}${a(q.id,q.title)}<small>${esc(q.type)}<em>${difficulty[q.difficulty]} · 约 ${pace(q)} 分钟</em></small><b></b></div>`;
  return `<section id="analysis" hidden>
   <header class="dashHead"><div class="kicker">CSCI${c.code}　/　FINAL &amp; PRACTICE</div><h1>专项与 Final 对照</h1>
   <div class="localnav">${a('analysis-profile','历年分值')+a('analysis-match','按要点配对')+a('analysis-papers','卷别与范围')+a('analysis-matrix','作答记录')}</div></header>
   ${profile(c)}
   <section class="panesection" id="match"><h2>哪道专项可以巩固同一个要点</h2>
   <p class="bigData">${shared.length} 个共同要点，覆盖 <b>${matched} / ${past.length}</b> 道历年题</p>
   <p>按解题时需要用到的主要知识点配对。同一行可先做专项，再回到真题检验。各题的条件、难度和要求可能不同。</p>
   <div class="gridtable stats" tabindex="0"><table><thead><tr><th>回看推导</th><th>历年题</th><th>专项</th></tr></thead><tbody>${shared.map(mapRow).join('')}</tbody></table></div></section>
   <section class="panesection" id="papers"><h2>卷别与范围</h2>${md(c.scope)}
   <p>${list(past.length,c.code==='3150'?'组历年题':'道历年题')}　·　${samples.length?samples.length+' 道样题　·　':''}${c.qs.length-past.length-samples.length} 道 AI 自编专项</p>
   ${Object.entries({...c.papers,...c.mocks}).map(([k,p])=>`<article class="gapline"><h3>${esc(p.name)}</h3><p>${esc(p.info)}</p>
    ${c.papers[k]?a((p.kind==='sample'?'bank':'finals')+'-'+k,'分题阅读 ↗')+'　':''}${a('exam-'+k,(p.count||p.ids.length)+(c.code==='3150'&&!p.ids?' 组':' 题')+' · '+p.minutes+' 分钟 ↗')}</article>`).join('')}
   </section>
   <section class="panesection" id="matrix"><h2>作答记录</h2><p>难度和单题用时为练习建议。作答记录保存在当前浏览器。点击同一作答标记可以取消，星标单独保留。</p>
   <div id="filters">${select('lec','讲次',c.chapters.map(ch=>[ch.lec,'L'+ch.lec+' '+ch.title]))}
   ${select('series','题源',[...Object.entries(c.papers).map(([k,p])=>[k,p.name]),['AI','AI 自编']])}
   ${select('type','题型',unique(c.qs.map(q=>q.type)).map(t=>[t,t]))}
   ${select('level','难度',difficulty.slice(1).map((v,i)=>[i+1,v]))}
   ${select('done','状态',[['star','已收藏'],['new','未记录'],['solo','独立完成'],['cue','借助提示'],['redo','需要重做']])}
   <button id="resetFilter">重置筛选</button></div><div class="ledgerSummary"><div id="filterCount" role="status"></div><button id="practiceFiltered">练习筛选结果 →</button></div>
   <div id="ledger">${c.qs.map(row).join('')}</div></section></section>`;
}


export function renderGuide(c,source) {
  prepare(c);
  addWorkshops(c,figure);
  const {top,head,sheet,up}=getShell(source);
  const last=hour(c);
  const path=BASE+'final/csci'+c.code+'/';
  const toc=c.chapters.map(({lec,title,group,qs},i)=>{
    const groupStart=c.chapters[i-1]?.group!==group?'<h4>'+esc(group)+'</h4>':'';
    return groupStart+`<a class="toclink" data-lec="${lec}" href="#L${lec}"><small>L${lec}</small><span>${esc(title)}</span><em>${qs.filter(q=>q.kind!=='past').length}</em></a>`;
  }).join('');
  const total=c.chapters.reduce((s,ch)=>s+ch.notes.length,0);
  const tools=`<nav class="studyReturn" aria-label="课程资源"><a href="/study/">Study</a><a href="${BASE}CSCI${c.code}/">课程目录</a>${c.resources||''}</nav>`;
  const links=`<a class="analysisLink" href="#analysis">${icon('M3 4v16h18M8 15v-4m5 4V5m5 10V8')}专项与 Final 对照</a>
    ${c.topics.map(({id,title},i)=>`<a class="tcEntry" href="#${id}">${icon(i?'M4 6h16M4 12h16M4 18h16':'M8 3h8M12 7v6l4 2M20 13a8 8 0 1 1-16 0 8 8 0 0 1 16 0')}${esc(title)}</a>`).join('')}`;
  const first=c.start||c.chapters[0].lec;
  const info={first,papers:c.papers,mocks:c.mocks,old:c.alias,scope:c.scope,core:c.core,code:c.code,terms:terms[c.code],tutorials:tutorials[c.code]};
  const count=c.qs.filter(q=>q.kind==='past').length;
  const samples=c.qs.filter(q=>q.kind==='sample').length;
  const title='CSCI'+c.code+' · '+c.name+'全题精讲';
  const page=`<!doctype html><html lang="zh-CN" data-sol="bi" data-course="CSCI${c.code}" data-reader="guide" data-study-reader="csci${c.code}"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light dark">
    <title>${title}</title><meta name="description" content="${esc(c.description)}">
    ${head}<link rel="canonical" href="https://vincejiang.com${path}">${appearanceStyle}
    <style>${c.style||''}\n${read('../web.css')}\n${read('reader.css')}</style></head><body class="learn">
    ${top.replace('CSCI<span>3160','CSCI<span>'+c.code).replace('算法设计与分析',c.name).replace('#L00A','#L'+first).replace(/<svg [^>]*class="lineicon"[\s\S]*?<\/svg>/,c.symbol.replace('<svg ','<svg class="lineicon" '))}
    <div id="shell"><aside>${tools}
    <button id="entry20">考前 1 小时 · ${c.rapid.length} 道真题图解 ↗</button>
    <div id="here"><b></b><div></div></div>
    <div class="tocstart"><b>讲次目录</b><small>专项题</small></div>${links}<nav class="toc">${toc}</nav>
    <div class="tocbottom"><button class="look">${glass} 搜索与索引</button><small>${c.chapters.length} 个单元　·　${total} 个要点<br>${count} ${c.code==='3150'?'组':'道'}历年题　·　${c.qs.length-count-samples} 道专项${samples?'　·　'+samples+' 道样题':''}</small></div></aside>
    <main id="main"><div id="modehead" hidden><div class="kicker" id="modecap"></div>
    <div class="headrow"><h1 id="viewtitle"></h1><button id="reveal">展开解析</button></div>
    <p id="explain"></p><div id="chooser"></div><div id="quiztools" hidden>
    <button id="clock">开始计时</button><button id="pause">暂停</button><button id="finish">交卷看解答</button><button id="reset">重新练习</button></div>
    <nav id="questionJump"></nav></div>
    <div id="hourRoute" hidden>${last.nav}</div>
    ${report(c)}
    ${c.topics.map(({id,title,body})=>`<section id="${id}" class="guideTopic" hidden><div class="kicker">CSCI${c.code}　 /　 专题</div><h1>${esc(title)}</h1>${body}</section>`).join('')}
    <div id="routeTargets" hidden aria-hidden="true">${routeTargets(c)}</div><div id="chapters">${c.chapters.map((ch,i)=>chapter(ch,i,c)).join('')}</div><div id="special" hidden></div>
    ${last.end}
    <footer><b>CSCI${c.code}　/　2026 T1</b><br><button id="about">资料范围与使用方法</button></footer></main></div>
    ${sheet}${tools}<a href="#rapid" id="mobileRapid">考前 1 小时 · ${c.rapid.length} 道真题图解 ↗</a>${links}<nav class="toc">${toc}</nav></dialog>
    <dialog id="catalog" aria-label="搜索与索引"><div class="searchbar">${glass}<input id="search" type="search" placeholder="输入讲次、题号、概念或英文术语" aria-label="搜索内容">${back}</div>
    <div class="tabs">${[['all','全部'],['note','要点'],['past','历年题'],['practice','专项'],['star','收藏']].map(([k,v])=>`<button data-filter="${k}">${v}</button>`).join('')}</div>
    <div id="status" role="status"></div><div id="results"></div></dialog>
    <dialog id="detailBox" aria-labelledby="detailTitle"><div class="shead"><b id="detailTitle"></b><button id="enlarge">再放大</button>${back}</div><div class="detailView"></div><div class="detailNav"><button data-skip="-1">← 上一幅</button><button data-skip="1">下一幅 →</button></div></dialog>
    <dialog id="help" aria-label="资料范围与使用方法"><div class="shead"><b>资料范围与使用方法</b>${back}</div><div class="prose">
    ${md(c.scope)}${Object.values(c.papers).map(p=>`<p><strong>${esc(p.name)}</strong>　${esc(p.info)}</p>`).join('')}
    <p>英文题面按原意重述，保留作答条件。题库按来源标记，AI 自编题用于专项和模拟。参考解答为独立推导。难度、选题与建议时间仅供练习。</p><p>点击四个步骤逐层查看题面、翻译、提示和中英答案。用 / 或 ⌘ / Ctrl + K 搜索内容，方向键切题或查看下一幅图。在限时卷中交卷前只显示题面，离开会暂停。收藏、作答标记与显示偏好只保存在当前浏览器。</p></div></dialog>
    <div class="pager4" hidden><button data-turn="-1">← 上题</button><button id="timerMini"></button><button data-turn="1">下题 →</button></div>
    ${up}<div id="toast" hidden role="status"></div>
    <script type="application/json" id="bookData">${JSON.stringify({...info,rapid:c.rapid}).replaceAll('<','\\u003c')}</script>
    <script>${read('reader.js')}</script>${c.script?'<script>'+c.script+'</script>':''}</body></html>`;
  assert(!/data:image|file:\/\/|\/Users\/|mailto:|原卷影像|<img\b|katex-error|p{1,2}\.\s*\d+\s*[–-]\s*\d+/i.test(page),'Unexpected private source or page reference in '+title);
  // The source stylesheet namespaces KaTeX's generic .base and .strut.
  const output=c.decorate?c.decorate(page):page;
  return output.replace(/<span class="(base|strut)"/g,'<span class="katex-$1"');
}


function routeTargets(c) {
  const keys=[
    'learn','digest','finals','bank','exam','saved','rapid','analysis-profile','selection','analysis-match','analysis-papers','analysis-matrix',
    ...c.chapters.flatMap(ch=>['digest-L'+ch.lec,'bank-L'+ch.lec,'finals-L'+ch.lec]),
    ...Object.entries(c.papers).flatMap(([k,p])=>['exam-'+k,(p.kind==='sample'?'bank-':'finals-')+k]),
    ...Object.keys(c.mocks).map(k=>'exam-'+k),
    ...(c.core?['finals-core']:[]),
    ...Object.keys(c.alias||{})
  ];
  return unique(keys).map(k=>'<span id="'+esc(k)+'"></span>').join('');
}
