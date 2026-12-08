import {readFileSync,writeFileSync,mkdirSync,cpSync,existsSync} from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {renderDocuments,esc,url,BASE} from './study.mjs';
import {localAssignment} from './study-homework.mjs';
import {COURSES} from './study-import.mjs';
import {renderQuickReview} from './study-final/quick3230.mjs';
import {metadata} from './seo.mjs';
const ROOT=fileURLToPath(new URL('../',import.meta.url));
const assetVersion=f=>createHash('sha256').update(readFileSync(path.join(ROOT,'templates',f))).digest('hex').slice(0,12);
const names={CSCI3130:'计算理论',CSCI3150:'操作系统',CSCI3160:'算法设计与分析',CSCI3230:'人工智能',GENA2122:'美国文化与历史议题'};
const handbookEntry = `<a class="handbook-entry" href="/study/csci3150-neo/">
  <span><small>CSCI3150</small><strong>操作系统图解课堂</strong>
  <span>八个知识板块，87 节图解小课。从第一条指令到线程同步，每块都能动手实验。</span></span>
  <b>进入课堂 <span aria-hidden="true">→</span></b></a>`;
const aiHandbookEntry = `<a class="handbook-entry" href="/study/csci3230-neo/">
  <span><small>CSCI3230</small><strong>人工智能图解课堂</strong>
  <span>L01–L12 共 81 节。每节先看例题、再自己算，展开解答可以逐步核对。另有 12 组实验和四份作业精讲。</span></span>
  <b>进入课堂 <span aria-hidden="true">→</span></b></a>`;
const FINAL_PATH = BASE + 'final/';
const theoryFinalPath = FINAL_PATH + 'csci3130/';
const osFinalPath = FINAL_PATH + 'csci3150/';
const aiFinalPath = FINAL_PATH + 'csci3230/';
const algorithmsFinalPath = BASE + 'CSCI3160/final/';
const algorithmsQuiz3Path = BASE + 'CSCI3160/quiz3/';
const algorithmsQuiz3Entry = `<a class="handbook-entry" href="${algorithmsQuiz3Path}"><span><small>CSCI3160 · Quiz 3 · L15–L18</small><strong>闭卷复习手册</strong><span>最大流、近似算法与 30 分钟自测</span></span><b>进入复习 <span aria-hidden="true">→</span></b></a>`;
const algorithmsFinalTitle = '算法设计与分析 · 期末复习专栏';
const algorithmsFinalDescription = '逐讲复习算法与证明，按题号复做三届期末的 33 道题，并对照每道题的推导与来源。';
const finalReviewBooks = [
  {course: 'CSCI3130', href: theoryFinalPath, title: '计算理论期末复习笔记', scope: 'LEC6–10 自学讲义（15 篇）、2025T1 全卷 9 问与双面 A4'},
  {course: 'CSCI3150', href: osFinalPath, title: '操作系统期末复习笔记', scope: '逐讲原理、历年试题讲解与闭卷自测'},
  {course: 'CSCI3160', href: algorithmsFinalPath, title: '算法设计与分析期末复习笔记', scope: '73 张概念卡、三届真题与跨卷方法对照'},
  {course: 'CSCI3230', href: aiFinalPath, title: '人工智能期末复习笔记', scope: 'L01–L13 逐讲推导、历年试题讲解与两面速查'}
];
const finalReviewOverview = (course) => `<section class="midterm-overview" aria-labelledby="final-heading">
  <div class="section-heading"><h2 id="final-heading">期末复习</h2><a href="${FINAL_PATH}">查看期末专栏 →</a></div>
  <ul class="note-list midterm-docs">${finalReviewBooks.filter(book => !course || book.course === course).map(book =>
    `<li><a href="${book.href}"><strong>${book.course} · ${book.title}</strong> <span>${book.scope}</span></a></li>`).join('')}</ul>
</section>`;
const finalReviewHub = `<main id="main" class="landing">
  <p class="eyebrow">STUDY / 2026T1</p><h1>期末复习</h1>
  <section class="note-group"><h2>CSCI3130 · 计算理论</h2>
    <p>本次范围是 LEC6–10。用文法转换、栈和纸带构造解决题目，再练泵引理与对角证明。</p>
    <ul class="note-list midterm-docs">
      <li><a href="${theoryFinalPath}"><strong>期末复习笔记</strong><span>按讲次复习定义、构造和证明。</span></a></li>
      <li><a href="${theoryFinalPath}#exams"><strong>2025T1 期末真题</strong><span>7 道大题、9 个计分小问，可逐问展开解析。</span></a></li>
      <li><a href="${theoryFinalPath}#sheets"><strong>双面速查</strong><span>正反两面整理核心定义、公式、构造和证明条件。</span></a></li>
    </ul>
  </section>
  <section class="note-group"><h2>CSCI3150 · 操作系统</h2>
    <p>从一次系统调用串起进程、调度、内存、文件系统与并发，再用历年试题和闭卷练习检验推导。</p>
    <ul class="note-list midterm-docs">
      <li><a href="${osFinalPath}"><strong>完整复习笔记</strong><span>按 L00–L15 回顾原理，核对术语和概念之间的关系。</span></a></li>
      <li><a href="${osFinalPath}#past-exams"><strong>历年真题与解析</strong><span>按题查看出处、作答步骤和容易失分的条件。</span></a></li>
      <li><a href="${osFinalPath}#exercises"><strong>闭卷推演</strong><span>先独立写出答案，再展开讲解核对。</span></a></li>
    </ul>
    <p><a href="${BASE}CSCI3150/">返回 CSCI3150 课程目录</a></p>
  </section>
  <section class="note-group"><h2>CSCI3160 · 算法设计与分析</h2><p>${algorithmsFinalDescription}</p>
    <ul class="note-list midterm-docs">
      <li><a href="${algorithmsFinalPath}"><strong>期末复习笔记</strong><span>按讲次推演算法，再用概念卡检查证明与适用条件。</span></a></li>
      <li><a href="${algorithmsFinalPath}#papers"><strong>三届期末真题精讲</strong><span>按年份和原题号复做，展开提示、推导与验算。</span></a></li>
      <li><a href="${algorithmsFinalPath}#connections"><strong>跨章综合演练</strong><span>比较同一操作在不同问题中成立的条件。</span></a></li>
    </ul>
    <p><a href="${BASE}CSCI3160/">返回 CSCI3160 课程目录 →</a></p>
  </section>
  <section class="note-group"><h2>CSCI3230 · 人工智能</h2>
    <p>先过十讲速览，也可以查阅十三讲详解或按年份练习试题。</p>
    <ul class="note-list midterm-docs">
      <li><a href="${aiFinalPath}quick/"><strong>L01–L10 考前速览</strong> <span>按主题查概念、算法步骤、计算方法和时空复杂度。</span></a></li>
      <li><a href="${aiFinalPath}"><strong>期末复习笔记</strong> <span>逐讲推导、自编练习与跨讲关系。</span></a></li>
      <li><a href="${aiFinalPath}#paperbank"><strong>历年试题解析</strong> <span>2023、2024 ESTR 卷，2025 联合卷节选，以及学期未核的联合样题。</span></a></li>
      <li><a href="${aiFinalPath}#sheet"><strong>两面速查</strong> <span>考前核对公式与适用条件。</span></a></li>
    </ul>
    <p><a href="${BASE}CSCI3230/">返回 CSCI3230 课程目录</a></p>
  </section>
</main>`;
const MIDTERM_PATH=BASE+'midterm/';
const STUDY_REDIRECTS=JSON.parse(readFileSync(path.join(ROOT,'tools/study-redirects.json'),'utf8'));
const aiReader='/study/csci3230-neo/read.html';
const aiReplacements=Object.fromEntries(Object.entries(STUDY_REDIRECTS).filter(([key,target])=>
 key.startsWith('CSCI3230/') && target.startsWith(aiReader+'#')));
const aiChapters=['学习与评价','线性回归','逻辑回归','支持向量机','聚类','神经网络','卷积神经网络','Transformer','无信息搜索','启发式搜索','医疗人工智能','人机交互'];
const aiCourseContents='<section class="note-group"><h2>课程正文<small>'+aiChapters.length+'</small></h2><ul class="note-list">'+aiChapters.map((title,i)=>{
 const id='L'+String(i+1).padStart(2,'0');
 return '<li><a href="'+aiReader+'#unit-'+id+'">'+id+' · '+esc(title)+'</a></li>';
}).join('')+'</ul></section>';
const redirectUrl=target=>{
 if(target.startsWith(aiReader+'#')) return target;
 const [key,fragment]=target.split('#');
 return url(key)+(fragment?'#'+encodeURIComponent(fragment):'');
};
const MIDTERMS=[
 {course:'CSCI3130',scope:'Lec 1–6',notes:[
  {file:'L01-L06-期中详细复习.md',label:'详细知识点',desc:'从定义讲到自动机构造、语言证明、文法转换与 CYK。'},
  {file:'L01-L06-期中简略复习.md',label:'简略总结',desc:'集中回顾核心定义、算法步骤、必要条件与公式。'}]},
 {course:'CSCI3160',scope:'Warm Up 1–DP 4',notes:[
  {file:'期中-全面复习稿.md',label:'详细知识点',desc:'完整展开算法原理、执行步骤、正确性证明与复杂度。'},
  {file:'期中-快速总结稿.md',label:'简略总结',desc:'快速查阅各讲的核心概念、关键算法与递推。'},
  {file:'MT-真题精讲与标准答案.md',label:'真题详细解析',desc:'保留十道大题的题干与数据，逐步推导并配图说明。'}]}
];
const midtermKeys=new Set(MIDTERMS.flatMap(m=>m.notes.map(n=>m.course+'/'+n.file)));
const OLD_MIDTERMS={
 'CSCI3130/L00-L06-期中全面复习.md':url('CSCI3130/L01-L06-期中详细复习.md'),
 'CSCI3130/L00-L06-期中快速总结.md':url('CSCI3130/L01-L06-期中简略复习.md'),
 'CSCI3130/L00-L06-期中模拟卷.md':MIDTERM_PATH+'#csci3130',
 'CSCI3130/L00-L06-模拟卷解析.md':MIDTERM_PATH+'#csci3130'
};
const midtermOverview=()=>`<section class="midterm-overview" aria-labelledby="midterm-heading"><div class="section-heading"><h2 id="midterm-heading">期中复习</h2><a href="${MIDTERM_PATH}">进入专区 →</a></div><div class="courses">${MIDTERMS.map((m,i)=>`<a class="course" href="${MIDTERM_PATH}#${m.course.toLowerCase()}"><span class="number">0${i+1}</span><span><b>${m.course}</b><strong>${names[m.course]}</strong><small>${esc(m.scope)} · ${m.notes.length} 份复习文档</small></span><span aria-hidden="true">↗</span></a>`).join('')}</div></section>`;
const midtermPage=()=>`<main id="main" class="landing"><p class="eyebrow">STUDY / 2026T1 / MIDTERM</p><h1>期中复习</h1><p class="intro">详细稿用于理解与推导，简略稿用于回顾，真题解析用于检查解题过程。</p>${MIDTERMS.map(m=>`<section class="note-group midterm-course" id="${m.course.toLowerCase()}"><h2>${m.course} · ${names[m.course]}</h2><p class="boundary">范围：${esc(m.scope)}</p><ul class="note-list midterm-docs">${m.notes.map(n=>`<li><a href="${esc(url(m.course+'/'+n.file))}"><strong>${esc(n.label)}</strong><span>${esc(n.desc)}</span></a></li>`).join('')}</ul><p><a href="${BASE}${m.course}/">查看 ${m.course} 全部课程笔记 →</a></p></section>`).join('')}</main>`;
const kind=d=>{const f=path.basename(d.key);return midtermKeys.has(d.key)?'期中复习':/^Lab/.test(f)?'实验':/^T\d/.test(f)?'辅导':/^L\d/.test(f)?'课程伴读':/^ESTR/.test(f)?'拓展阅读':'阅读与复习';};
const title=d=>d.headings.find(h=>h.level===1)?.title||path.basename(d.key,'.md');
const link=d=>`<a href="${esc(url(d.key))}">${esc(path.basename(d.key,'.md'))}</a>`;
function shell(t,body,course='',article=false,seo={}){
 const canonical='https://vincejiang.com'+(seo.path||BASE+(course?course+'/':''));
 const label=(article?course+' · ':'')+t+' · Study';
 const description=seo.description||`${course?course+' '+names[course]+'：':''}${t}，Vince 的课程伴读与复习笔记。`;
 const head=metadata({title:label,description,url:canonical,image:'https://vincejiang.com/assets/og.png',data:{'@context':'https://schema.org','@type':article?'LearningResource':'CollectionPage',name:t,description,url:canonical,inLanguage:'zh-CN',...(seo.updated?{dateModified:seo.updated}:{}),...(article?{author:{'@type':'Person',name:'Vince Jiang',url:'https://vincejiang.com/'}}:{})}});
 return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><script>${readFileSync(path.join(ROOT,'templates/study-theme.js'),'utf8')}</script><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(label)}</title>${head}<link rel="stylesheet" href="${BASE}study.css?v=${assetVersion('study.css')}"><link rel="stylesheet" href="${BASE}katex/katex.min.css"><script src="${BASE}study.js?v=${assetVersion('study.js')}" defer></script></head><body${article?' class="reading"':''}><a class="skip" href="#main">跳到正文</a><header><a class="brand" href="/">Vince Jiang</a><nav aria-label="面包屑"><a href="/study/">Study</a><span>/</span><a href="${BASE}">2026T1</a>${course?`<span>/</span><a href="${BASE}${course}/">${course}</a>`:''}</nav><label class="theme-control">外观<select id="study-theme" aria-label="Study 外观"><option value="system">跟随系统</option><option value="light">浅色</option><option value="dark">深色</option></select></label></header>${body}<footer>Vince 的课程学习笔记 · 原始课件留在本地 <a href="${BASE}">返回课程目录</a> · <a href="/explore/">全站目录</a></footer></body></html>`;
}
export function buildStudy(out,{check=false}={}){
 const manifest=JSON.parse(readFileSync(path.join(ROOT,'tools/study-content/manifest.json'),'utf8'));
 if(manifest.some(d=>localAssignment(d.key)))throw new Error('Local assignment in public Study catalog');
 const historyPath=path.join(ROOT,'posts-manifest.json');
 const history=existsSync(historyPath)?JSON.parse(readFileSync(historyPath,'utf8')).paths||{}:{};
 const published=manifest.filter(d=>!Object.hasOwn(aiReplacements,d.key));
 if(published.some(d=>/^CSCI3230\/(?:ESTR|L\d{2}-P\d)/.test(d.key)))throw new Error('CSCI3230 lecture requires mapping to the current reader');
 const docs=renderDocuments(published.map(d=>({...d,text:readFileSync(path.join(ROOT,'tools/study-content',d.key),'utf8')})),aiReplacements);
 const aiReaderHtml=readFileSync(path.join(ROOT,'tools/study-ai-neo/read.html'),'utf8');
 for(const key of midtermKeys)if(!docs.some(d=>d.key===key))throw new Error('Missing midterm document: '+key);
 for(const [old,target] of Object.entries(STUDY_REDIRECTS)){
  if(Object.hasOwn(aiReplacements,old)){
   const fragment=target.slice(aiReader.length+1);
   if(!/^[-a-zA-Z0-9]+$/.test(fragment)||!aiReaderHtml.includes('id="'+fragment+'"'))throw new Error('Invalid AI reader destination: '+target);
   continue;
  }
  const [key,fragment]=target.split('#'),doc=docs.find(d=>d.key===key);
  if(docs.some(d=>d.key===old)||!doc||(fragment&&!doc.ids.has(fragment)))throw new Error('Invalid study redirect: '+old+' → '+target);
 }
 const noteCount=course=>{
  const count=docs.filter(d=>d.key.startsWith(course+'/')).length;
  return course==='CSCI3230'?aiChapters.length+' 讲正文 · '+count+' 篇辅导':count+' 份笔记';
 };
 const metrics={documents:docs.length,headings:docs.reduce((s,d)=>s+d.headings.length,0),anchors:docs.reduce((s,d)=>s+d.ids.size,0),formulas:docs.reduce((s,d)=>s+(d.html.match(/class="katex"/g)||[]).length,0)};
 if(check){console.error('study check ✓ '+JSON.stringify(metrics));return metrics;}
 const dest=path.join(out,'study/2026T1');mkdirSync(dest,{recursive:true});
 const write=(key,html)=>{const p=path.join(dest,key);mkdirSync(path.dirname(p),{recursive:true});writeFileSync(p,html);};
 cpSync(path.join(ROOT,'tools/study-neo'),path.join(out,'study/csci3150-neo'),{recursive:true});
 cpSync(path.join(ROOT,'tools/study-ai-neo'),path.join(out,'study/csci3230-neo'),{recursive:true});
 const algorithmsFinalBook = readFileSync(path.join(ROOT, 'tools/study-final/csci3160.html'), 'utf8');
 const algorithmsFinalUrl = 'https://vincejiang.com' + algorithmsFinalPath;
 const algorithmsFinalMetadata = metadata({
  title: algorithmsFinalTitle + ' · CSCI3160 · Study', description: algorithmsFinalDescription,
  url: algorithmsFinalUrl, image: 'https://vincejiang.com/assets/og.png',
  data: {'@context':'https://schema.org', '@type':'LearningResource', name:algorithmsFinalTitle, url:algorithmsFinalUrl, inLanguage:'zh-CN'}
 });
 write('CSCI3160/final/index.html', algorithmsFinalBook.replace('</head>', algorithmsFinalMetadata + '</head>'));
 write('CSCI3160/quiz3/index.html',readFileSync(path.join(ROOT,'tools/study-quiz/csci3160-3.html'),'utf8'));
 write('final/csci3130/index.html',readFileSync(path.join(ROOT,'tools/study-final/csci3130.html'),'utf8'));
 write('final/csci3150/index.html',readFileSync(path.join(ROOT,'tools/study-final/csci3150.html'),'utf8'));
 write('final/csci3230/quick/index.html',renderQuickReview());
 write('final/csci3230/index.html',readFileSync(path.join(ROOT,'tools/study-final/csci3230.html'),'utf8'));
 write('final/index.html',shell('期末复习',finalReviewHub,'',false,{path:FINAL_PATH,description:'CSCI3130 计算理论、CSCI3150 操作系统、CSCI3160 算法设计与分析和 CSCI3230 人工智能的逐讲复习、历年试题讲解与自测。'}));
 write('CSCI3150/handbook/index.html', `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="robots" content="noindex,follow"><link rel="canonical" href="https://vincejiang.com/study/csci3150-neo/"><title>操作系统图解课堂</title><script>location.replace('/study/csci3150-neo/'+location.search+location.hash)</script><meta http-equiv="refresh" content="0;url=/study/csci3150-neo/"><p><a href="/study/csci3150-neo/">进入操作系统图解课堂</a></p></html>`);
 for(const f of ['study.css','study.js'])cpSync(path.join(ROOT,'templates',f),path.join(dest,f));
 mkdirSync(path.join(dest,'katex'),{recursive:true});cpSync(path.join(ROOT,'tools/node_modules/katex/dist/katex.min.css'),path.join(dest,'katex/katex.min.css'));
 cpSync(path.join(ROOT,'tools/node_modules/katex/dist/fonts'),path.join(dest,'katex/fonts'),{recursive:true});
 cpSync(path.join(ROOT,'tools/node_modules/katex/LICENSE'),path.join(dest,'katex/LICENSE'));
 write('index.html',shell('2026T1 课程笔记',`<main id="main" class="landing"><p class="eyebrow">STUDY / 2026T1</p><h1>课程笔记</h1><p class="intro">从概念到推导，从例题到复习。</p>${algorithmsQuiz3Entry}${finalReviewOverview()}${handbookEntry}${aiHandbookEntry}${midtermOverview()}<h2>全部课程</h2><div class="courses">${COURSES.map((c,i)=>`<a class="course" href="${BASE}${c}/"><span class="number">0${i+1}</span><span><b>${c}</b><strong>${names[c]}</strong><small>${noteCount(c)}</small></span><span aria-hidden="true">↗</span></a>`).join('')}</div><p class="boundary">按课程收录伴读、辅导与实验解析。各篇保留原有资料版本；2026T1 是整理目录，部分笔记使用历史课件。</p></main>`));
 for(const c of COURSES){
  const ds=docs.filter(d=>d.key.startsWith(c+'/'));
  const sectionOrder=c==='CSCI3160'?['课程伴读','辅导','阅读与复习','期中复习']:['期中复习','阅读与复习','课程伴读','辅导','实验','拓展阅读'];
  const groups=sectionOrder.map(k=>({k,ds:ds.filter(d=>kind(d)===k)})).filter(g=>g.ds.length);
  const contents=(c==='CSCI3230'?aiCourseContents:'')+groups.map(g=>`<section class="note-group"><h2>${g.k}<small>${g.ds.length}</small></h2><ul class="note-list">${g.ds.map(d=>`<li>${link(d)}</li>`).join('')}</ul></section>`).join('');
  write(`${c}/index.html`,shell(`${c} ${names[c]}`,`<main id="main" class="landing"><p class="eyebrow">${c} / ${noteCount(c)}</p><h1>${names[c]}</h1>${c === 'CSCI3130' ? finalReviewOverview(c) : c === 'CSCI3150' ? finalReviewOverview(c) + handbookEntry : c === 'CSCI3230' ? finalReviewOverview(c) + aiHandbookEntry : c === 'CSCI3160' ? `${algorithmsQuiz3Entry}${finalReviewOverview(c)}<p class="intro"><a href="${url('CSCI3160/课程全览.md')}#quiz3">Quiz 3 · L15–L18：最大流至集合覆盖与击中集</a></p>` : ''}<label class="search">筛选笔记<input type="search" placeholder="输入讲次或主题…" aria-label="筛选课程笔记"></label><p id="filter-status" role="status"></p>${contents}</main>`,c));
  for(let i=0;i<ds.length;i++){
   const d=ds[i], hintMode=d.key.includes("分级提示"),updated=history['tools/study-content/'+d.key]?.slice(0,10);
   const nav=hintMode?`<p class="hint-boundary">提示模式 · 逐级展开<br><a href="${BASE}${c}/">返回课程目录（离开提示模式）</a></p>`:`<details class="course-nav"><summary>课程目录 · ${c}</summary><nav aria-label="课程目录">${groups.map(g=>`<h2>${g.k}</h2><ul>${g.ds.map(x=>`<li><a ${x===d?'aria-current="page" ':''}href="${esc(url(x.key))}">${esc(path.basename(x.key,'.md'))}</a></li>`).join('')}</ul>`).join('')}</nav></details>`;
   const toc=`<details class="toc"><summary>本文目录</summary><nav aria-label="本文目录"><ol>${d.headings.filter(h=>h.level>1&&h.level<=3).map(h=>`<li class="level-${h.level}"><a href="#${esc(encodeURIComponent(h.id))}">${esc(h.title)}</a></li>`).join('')}</ol></nav></details>`;
   write(d.key.replace(/\.md$/,'.html'),shell(title(d),`<div class="reading-layout"><aside>${nav}</aside><main id="main"><p class="eyebrow">${c} / ${kind(d)}${updated?` · 本站更新 <time datetime="${updated}">${updated}</time>`:''}</p><article>${d.html}</article>${hintMode?'':`<nav class="adjacent" aria-label="相邻笔记">${i?`<div><small>上一篇</small>${link(ds[i-1])}</div>`:'<div></div>'}${i<ds.length-1?`<div><small>下一篇</small>${link(ds[i+1])}</div>`:''}</nav>`}</main><aside>${toc}</aside></div>`,c,true,{path:url(d.key),updated,description:`${c} ${names[c]} · ${kind(d)}：${title(d)}。${hintMode?'分级提示逐级展开，先独立尝试，再按需继续。':d.headings.filter(h=>h.level===2).slice(0,4).map(h=>h.title).join('；')}`.slice(0,170)}));
  }
 }
 write('midterm/index.html',shell('期中复习',midtermPage(),'',false,{path:MIDTERM_PATH,description:'CSCI3130 Lec 1–6 与 CSCI3160 Warm Up 1–DP 4 的详细复习、简略总结及现有期中真题解析。'}));
 for(const [old,target] of Object.entries(OLD_MIDTERMS))write(old.replace(/\.md$/,'.html'),`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><meta http-equiv="refresh" content="0; url=${esc(target)}"><link rel="canonical" href="https://vincejiang.com${esc(target.split('#')[0])}"><title>期中复习文档已更新</title></head><body><p>期中复习文档已更新。<a href="${esc(target)}">前往现行复习文档</a></p></body></html>`);
 for(const [old,destination] of Object.entries(STUDY_REDIRECTS)){
  const target=redirectUrl(destination);
  write(old.replace(/\.md$/,'.html'),`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><meta http-equiv="refresh" content="0; url=${esc(target)}"><link rel="canonical" href="https://vincejiang.com${esc(target.split('#')[0])}"><title>学习文档地址已更新</title></head><body><p>学习文档已统一到当期目录。<a href="${esc(target)}">前往当前学习入口</a></p></body></html>`);
 }
 mkdirSync(path.join(out,'study'),{recursive:true});writeFileSync(path.join(out,'study/index.html'),shell('课程学习笔记',`<main id="main" class="landing"><p class="eyebrow">STUDY</p><h1>课程学习笔记</h1><p class="intro">按课程理解概念与推导，按复习范围回顾重点。</p>${algorithmsQuiz3Entry}${finalReviewOverview()}${handbookEntry}${aiHandbookEntry}${midtermOverview()}<section class="note-group"><h2>课程目录</h2><p><a href="${BASE}">2026T1 · 查看全部课程笔记 →</a></p><p class="boundary">收录 CSCI3130、CSCI3150、CSCI3160、CSCI3230 和 GENA2122 的课程伴读与辅导。</p></section></main>`,'',false,{path:'/study/'}));
 console.error('study build ✓ '+JSON.stringify(metrics));return metrics;
}
if(process.argv[1]===fileURLToPath(import.meta.url))buildStudy(process.argv[2]||'/tmp/vince-study-preview',{check:process.argv.includes('--check')});
