import {readFileSync,writeFileSync,mkdirSync,cpSync,existsSync} from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {renderDocuments,esc,url,BASE} from './study.mjs';
import {localAssignment} from './study-homework.mjs';
import {COURSES} from './study-import.mjs';
import {sheets} from './study-final/guides/theory-sheet.mjs';
import {appearanceControl,appearanceStyle,themeRedirect} from './study-appearance.mjs';
import {guidePaths,reviewReaders,writeOsWeb} from './study-guides.mjs';
import {catalog,contents,guideHub,findNotes,names} from './study-index.mjs';
import {formerReaders,movedTo,articleRoutes} from './study-bookmarks.mjs';
import {metadata} from './seo.mjs';
const ROOT=fileURLToPath(new URL('../',import.meta.url));
const assetVersion=f=>createHash('sha256').update(readFileSync(path.join(ROOT,'templates',f))).digest('hex').slice(0,12);
const FINAL_PATH=BASE+'final/';
const algorithmsFinalPath=guidePaths.CSCI3160;
const theoryPath=guidePaths.CSCI3130;
const MIDTERM_PATH=BASE+'midterm/';
const STUDY_REDIRECTS=JSON.parse(readFileSync(path.join(ROOT,'tools/study-redirects.json'),'utf8'));
const MIDTERMS=[
 {course:'CSCI3130',scope:'L01–L06',notes:[
  {href:theoryPath+'#midterm',label:'六讲速查',desc:'按讲次回顾条件、公式与证明方法，从集合学到 CYK。'},
  {href:theoryPath+'#L01',label:'逐讲精讲',desc:'从集合与语言开始，展开每个概念的例题和推导。'},
  {href:theoryPath+'#midReview',label:'期中讲评',desc:'完成十道判断题，再练自动机构造、正则表达式、泵引理和文法。'}]},
 {course:'CSCI3160',scope:'Warm Up 1–DP 4',notes:[
  {href:algorithmsFinalPath+'#L00A',label:'逐讲精讲',desc:'从计算模型到最长公共子序列，复习至 L09。'},
  {href:algorithmsFinalPath+'#outline00A',label:'考前速查',desc:'按 L00A–L09 查找结论和边界。'},
  {href:algorithmsFinalPath+'#pairs00B',label:'按讲例题',desc:'各讲末尾有两道例题，可按卷别与题号对读。'}]}
];
const midtermOverview=()=>`<section class="midterm-overview" aria-labelledby="midterm-heading"><div class="section-heading"><h2 id="midterm-heading">期中复习</h2><a href="${MIDTERM_PATH}">进入专区 →</a></div><div class="courses">${MIDTERMS.map((m,i)=>`<a class="course" href="${MIDTERM_PATH}#${m.course.toLowerCase()}"><span class="number">0${i+1}</span><span><b>${m.course}</b><strong>${names[m.course]}</strong><small>${esc(m.scope)} · ${m.notes.length} 个入口</small></span><span aria-hidden="true">↗</span></a>`).join('')}</div></section>`;
const midtermPage=()=>`<main id="main" class="landing"><p class="eyebrow">STUDY / 2026T1 / MIDTERM</p><h1>期中复习</h1><p class="intro">先按范围回顾要点，再用讲评和例题检查推导。</p>${MIDTERMS.map(m=>`<section class="note-group midterm-course" id="${m.course.toLowerCase()}"><h2>${m.course} · ${names[m.course]}</h2><p class="boundary">范围为 ${esc(m.scope)}</p><ul class="note-list midterm-docs">${m.notes.map(n=>`<li><a href="${esc(n.href)}"><strong>${esc(n.label)}</strong><span>${esc(n.desc)}</span></a></li>`).join('')}</ul><p><a href="${BASE}${m.course}/">查看 ${m.course} 全部课程笔记 →</a></p></section>`).join('')}</main>`;
const kind=d=>{const f=path.basename(d.key);return /^Lab/.test(f)?'实验':/^T\d/.test(f)?'辅导':/^L\d/.test(f)?'讲义':/^ESTR/.test(f)?'拓展阅读':'阅读与复习';};
const title=d=>d.headings.find(h=>h.level===1)?.title||path.basename(d.key,'.md');
const link=d=>`<a href="${esc(url(d.key))}">${esc(path.basename(d.key,'.md'))}</a>`;
function shell(t,body,course='',article=false,seo={}){
 const canonical='https://vincejiang.com'+(seo.path||BASE+(course?course+'/':''));
 const label=(article?course+' · ':'')+t+' · Study';
 const description=seo.description||`${course?course+' '+names[course]+'：':''}${t}，Vince 的课程笔记与试题解析。`;
 const head=metadata({title:label,description,url:canonical,image:'https://vincejiang.com/assets/og.png',data:{'@context':'https://schema.org','@type':article?'LearningResource':'CollectionPage',name:t,description,url:canonical,inLanguage:'zh-CN',...(seo.updated?{dateModified:seo.updated}:{}),...(article?{author:{'@type':'Person',name:'Vince Jiang',url:'https://vincejiang.com/'}}:{})}});
 return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><script>${readFileSync(path.join(ROOT,'templates/study-theme.js'),'utf8')}</script><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(label)}</title>${head}<link rel="stylesheet" href="${BASE}study.css?v=${assetVersion('study.css')}"><link rel="stylesheet" href="${BASE}katex/katex.min.css"><script src="${BASE}study.js?v=${assetVersion('study.js')}" defer></script>${appearanceStyle}</head><body${article?' class="reading"':''}><a class="skip" href="#main">跳到正文</a><header><a class="brand" href="/">Vince Jiang</a><nav aria-label="面包屑"><a href="/study/">Study</a><span>/</span><a href="${BASE}">2026T1</a>${course?`<span>/</span><a href="${BASE}${course}/">${course}</a>`:''}</nav>${appearanceControl}</header>${body}<footer>Vince 的课程学习笔记　<a href="${BASE}">返回课程目录</a> · <a href="/explore/">全站目录</a></footer></body></html>`;
}
export function buildStudy(out,{check=false}={}){
 const manifest=JSON.parse(readFileSync(path.join(ROOT,'tools/study-content/manifest.json'),'utf8'));
 if(manifest.some(d=>localAssignment(d.key)))throw new Error('Local assignment in public Study catalog');
 const historyPath=path.join(ROOT,'posts-manifest.json');
 const history=existsSync(historyPath)?JSON.parse(readFileSync(historyPath,'utf8')).paths||{}:{};
 const readers=reviewReaders();
 const guides=catalog(readers);
 const published=manifest.filter(d=>!Object.hasOwn(STUDY_REDIRECTS,d.key));
 for(const {key} of published)if(/^CSCI\d+\/(?!ESTR1002-)/.test(key))
  throw Error('Please route retired note to a chapter in its reader: '+key);
 const articles=new Map();
 for(const [old,target] of Object.entries(STUDY_REDIRECTS)){
  const [root,fragment]=target.split('#');
  const guide=guides.find(g=>g.code===old.split('/')[0]);
  if(!guide||guide.path!==root||!guide.ids.has(fragment))throw Error('Invalid guide destination: '+old+' → '+target);
  const name=old.replace(/\.md$/,'.html'),route=articleRoutes[BASE+name];
  if(!route)continue;
  for(const [hash,to] of Object.entries(route)){
   if(!guide.ids.has(to)||hash!==hash.normalize('NFC'))throw Error('Invalid article bookmark '+name+'#'+hash+' → '+to);
  }
  articles.set(name,route);
 }
 if(articles.size!==Object.keys(articleRoutes).length)throw Error('Unpublished article in legacy bookmarks');
 const docs=renderDocuments(published.map(d=>({...d,text:readFileSync(path.join(ROOT,'tools/study-content',d.key),'utf8')})),STUDY_REDIRECTS);
 for(const m of MIDTERMS){
  const guide=guides.find(g=>g.code===m.course);
  for(const note of m.notes){
   const [path,id]=note.href.split('#');
   if(guide.path!==path||!guide.ids.has(id))throw Error('Missing midterm link: '+note.href);
  }
 }
 const aliases=guides.flatMap(g=>formerReaders(g,readers[g.code]));
 const metrics={
  documents:docs.length,headings:docs.reduce((s,d)=>s+d.headings.length,0),
  anchors:docs.reduce((s,d)=>s+d.ids.size,0),formulas:docs.reduce((s,d)=>s+(d.html.match(/class="katex"/g)||[]).length,0),
  guides:Object.fromEntries(guides.map(({code,chapters,notes,past,sample,sp,editions})=>{
   const html=readers[code];
   return [code,{chapters:chapters.length,notes,past,sample,sp,papers:editions.length,
    formulas:(html.match(/class="katex"/g)||[]).length,
    workshops:(html.match(/class="referenceFold workedCase"|id="tutorial\d\d"/g)||[]).length,
    cases:(html.match(/class="caseUnit"/g)||[]).length}];
  })),
  articleAnchors:[...articles.values()].reduce((s,x)=>s+Object.keys(x).length,0),
  moved:Object.keys(STUDY_REDIRECTS).length+aliases.length
 };
 if(check){console.error('study check ✓ '+JSON.stringify(metrics));return metrics;}
 const dest=path.join(out,'study/2026T1');mkdirSync(dest,{recursive:true});
 const write=(key,html)=>{const p=path.join(dest,key);mkdirSync(path.dirname(p),{recursive:true});writeFileSync(p,html.includes('http-equiv="refresh"') ? themeRedirect(html) : html);};
 writeOsWeb(out,readers.CSCI3150,guides.find(g=>g.code==='CSCI3150'));
 for(const g of guides)write(g.path.slice(BASE.length)+'index.html',readers[g.code]);
 for(const [name,svg] of sheets())write('final/csci3130/handbook/'+name,svg);
 for(const [route,html] of aliases)write(route,html);
 const description='CSCI3130 计算理论、CSCI3150 操作系统、CSCI3160 算法设计与分析和 CSCI3230 人工智能的逐讲图解、历年试题、专项练习与限时卷。';
 const hub=({term=false,final=false}={})=>{
  const extra=final?'':`<section class="note-group extraSubjects"><h2>其他课程</h2><a href="${BASE}GENA2122/">GENA2122　${names.GENA2122} ↗</a></section>${midtermOverview()}`;
  const body=`<main id="main" class="landing studyShelf">${guideHub(guides,{term,final})}${extra}</main>`;
  return shell(final?'期末复习':term?'2026T1 学期笔记':'课程学习笔记',body,'',false,{path:final?FINAL_PATH:term?BASE:'/study/',description});
 };
 write('final/index.html',hub({final:true}));
 write('index.html',hub({term:true}));
 write('../index.html',hub());
 for(const f of ['study.css','study.js','study-appearance.css'])cpSync(path.join(ROOT,'templates',f),path.join(dest,f));
 mkdirSync(path.join(dest,'katex'),{recursive:true});cpSync(path.join(ROOT,'tools/node_modules/katex/dist/katex.min.css'),path.join(dest,'katex/katex.min.css'));
 cpSync(path.join(ROOT,'tools/node_modules/katex/dist/fonts'),path.join(dest,'katex/fonts'),{recursive:true});
 cpSync(path.join(ROOT,'tools/node_modules/katex/LICENSE'),path.join(dest,'katex/LICENSE'));
 for(const c of COURSES){
  const ds=docs.filter(d=>d.key.startsWith(c+'/'));
  const groups=['辅导','实验','阅读与复习','讲义','拓展阅读'].map(k=>({k,ds:ds.filter(d=>kind(d)===k)})).filter(g=>g.ds.length);
  const g=guides.find(x=>x.code===c);
  const heading=g?contents(g):`<p class="eyebrow">${c} / ${ds.length} 份笔记</p><h1>${names[c]}</h1>${findNotes}`;
  const list=groups.map(group=>`<section class="note-group"><h2>${group.k}<small>${group.ds.length}</small></h2><ul class="note-list">${group.ds.map(d=>`<li>${link(d)}</li>`).join('')}</ul></section>`).join('');
  write(`${c}/index.html`,shell(`${c} ${names[c]}`,`<main id="main" class="landing${g?' courseShelf':''}">${heading}${list}</main>`,c,false,{description:g?c+' '+names[c]+'。'+g.scope:undefined}));
  for(let i=0;i<ds.length;i++){
   const d=ds[i], hintMode=d.key.includes("分级提示"),updated=history['tools/study-content/'+d.key]?.slice(0,10);
   const nav=hintMode?`<p class="hint-boundary">提示模式 · 逐级展开<br><a href="${BASE}${c}/">返回课程目录（离开提示模式）</a></p>`:`<details class="course-nav"><summary>课程目录 · ${c}</summary><nav aria-label="课程目录">${g?`<a href="${g.path}">逐讲精讲与题库 ↗</a>`:''}${groups.map(g=>`<h2>${g.k}</h2><ul>${g.ds.map(x=>`<li><a ${x===d?'aria-current="page" ':''}href="${esc(url(x.key))}">${esc(path.basename(x.key,'.md'))}</a></li>`).join('')}</ul>`).join('')}</nav></details>`;
   const toc=`<details class="toc"><summary>本文目录</summary><nav aria-label="本文目录"><ol>${d.headings.filter(h=>h.level>1&&h.level<=3).map(h=>`<li class="level-${h.level}"><a href="#${esc(encodeURIComponent(h.id))}">${esc(h.title)}</a></li>`).join('')}</ol></nav></details>`;
   write(d.key.replace(/\.md$/,'.html'),shell(title(d),`<div class="reading-layout"><aside>${nav}</aside><main id="main"><p class="eyebrow">${c} / ${kind(d)}${updated?` · 本站更新 <time datetime="${updated}">${updated}</time>`:''}</p><article>${d.html}</article>${hintMode?'':`<nav class="adjacent" aria-label="相邻笔记">${i?`<div><small>上一篇</small>${link(ds[i-1])}</div>`:'<div></div>'}${i<ds.length-1?`<div><small>下一篇</small>${link(ds[i+1])}</div>`:''}</nav>`}</main><aside>${toc}</aside></div>`,c,true,{path:url(d.key),updated,description:`${c} ${names[c]} · ${kind(d)}：${title(d)}。${hintMode?'分级提示逐级展开，先独立尝试，再按需继续。':d.headings.filter(h=>h.level===2).slice(0,4).map(h=>h.title).join('；')}`.slice(0,170)}));
  }
 }
 write('midterm/index.html',shell('期中复习',midtermPage(),'',false,{path:MIDTERM_PATH,description:'CSCI3130 L01–L06 与 CSCI3160 Warm Up 1–DP 4 的逐讲推导、要点速查与期中例题讲评。'}));
 for(const [old,target] of Object.entries(STUDY_REDIRECTS)){
  const name=old.replace(/\.md$/,'.html');
  write(name,movedTo(target,articles.get(name)));
 }
 console.error('study build ✓ '+JSON.stringify(metrics));return metrics;
}
if(process.argv[1]===fileURLToPath(import.meta.url))buildStudy(process.argv[2]||'/tmp/vince-study-preview',{check:process.argv.includes('--check')});
