import test from 'node:test';
import assert from 'node:assert/strict';
import { renderDocuments } from './study.mjs';

test('study rendering preserves equations, explicit/repeated anchors and resolves scoped Unicode links', () => {
 const docs = [
  {key:'CSCI3130/第一 讲.md', text:'# 第一讲\n\n<a id="a1"></a>\n## 标题\n## 标题\n\n[显式](#a1) [重复](#标题-1) [下一篇](子目录/第二讲.md#证明) [课件](../课件/原文.pdf#page=3) [课程](README.md)\n\n$x^2$\n\n$$\n\\frac{1}{2}\n$$\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n```c\nint x = 1;\n```\n\n<script>alert(1)</script>'},
  {key:'CSCI3130/子目录/第二讲.md',text:'# 第二讲\n\n## 证明\n\n[返回](../第一%20讲.md#a1)'}
 ];
 docs.push({key:'GENA2122/历史 讲义.md',text:'# 历史\n\n[入口](README.md) [课件](../课件/L04.pptx) [同课](第二篇.md#证据)'});
 docs.push({key:'GENA2122/第二篇.md',text:'# 第二篇\n\n## 证据'});
 const result=renderDocuments(docs);
 assert.equal(result.length,4);
 assert.match(result[2].html,/href="\/study\/2026T1\/GENA2122\/"/);
 assert.match(result[2].html,/第二篇.html#证据/);
 assert.match(result[2].html,/本地课件/);
 const a=result[0].html, b=result[1].html;
 assert.match(a,/id="a1"/); assert.match(a,/id="标题-1"/);
 assert.match(a,/href="\/study\/2026T1\/CSCI3130\/子目录\/第二讲.html#证明"/);
 assert.match(b,/href="\/study\/2026T1\/CSCI3130\/第一%20讲.html#a1"/);
 assert.match(a,/href="\/study\/2026T1\/CSCI3130\/"/); assert.match(a,/本地课件/); assert.doesNotMatch(a,/href="[^\"]*\.pdf/);
 assert.match(a,/katex/); assert.match(a,/<table>/); assert.match(a,/<pre/);
 assert.doesNotMatch(a,/<script>/);
 assert.throws(()=>renderDocuments([{key:'CSCI3130/a.md',text:'# A\n[坏锚点](#missing)'}]),/missing/);
 assert.throws(()=>renderDocuments([{key:'CSCI3130/a.md',text:'# A\n\n$\\invalidcommand{x}$'}]),/math/);
 assert.throws(()=>renderDocuments([{key:'CSCI3130/a.md',text:'# A\n[漏文档](missing.md)'}]),/missing.md/);
});

test('publication projection removes workflow metadata and private paths without deleting academic prose', async () => {
 const {publicText, isNote} = await import('./study-import.mjs');
 assert.equal(isNote('exercise/Ex01.md'),false);
 for(const name of ['核验/a.md','记忆库/L01.md','AGENTS.md','更新记录.md','PDF/a.pdf','Douglass-Opus55-工作记录/01-译文.md'])assert.equal(isNote(name),false);
 const sample=publicText('# 讲义\n\n### A1 作业演练（非讲义内容）\n\nprivate solution\n\n### 课堂例题\n\nkeep this example');
 assert.doesNotMatch(sample,/private solution/);
 assert.match(sample,/keep this example/);
 const result=publicText('# 例题\n$x=1$\n- 编写：vince-course-study 4.2.0\n路径 `/Users/vince/Lab`。\n补充内容不进入讲义记忆库。');
 assert.match(result,/\$x=1\$/);assert.doesNotMatch(result,/vince-course|\/Users\/vince|记忆库/);
 assert.match(result,/课程工作目录/);
});

test('source catalog rejects duplicate output keys rather than silently overwriting a page', () => {
 assert.throws(()=>renderDocuments([{key:'CSCI3130/a.md',text:'# A'},{key:'CSCI3130/a.md',text:'# B'}]),/duplicate document/);
});

const prefix='/study/2026T1/';
const origin='https://vincejiang.com';
const stats={
 CSCI3130:{chapters:14,notes:80,past:42,sample:0,sp:73,papers:7,workshops:26,cases:0},
 CSCI3150:{chapters:16,notes:165,past:88,sample:0,sp:102,papers:12,workshops:14,cases:32},
 CSCI3160:{chapters:22,notes:188,past:51,sample:0,sp:73,papers:5,workshops:5,cases:44},
 CSCI3230:{chapters:13,notes:80,past:38,sample:3,sp:80,papers:6,workshops:26,cases:0}
};
// Count and available marks by actual edition. A partial paper must never
// silently acquire invented questions or borrow a total from a different year.
const editions={
 CSCI3130:{F25:[7,100],F24:[8,100],F23:[7,100],F22:[10,100],F21:[10,100]},
 CSCI3150:{F25a:[11,100],F25b:[10,90],F24a:[12,100],F24b:[7,45],F23a:[8,100],
  F23b:[8,100],F22a:[6,100],F22b:[14,100],F21a:[6,100],F21b:[6,100]},
 CSCI3160:{F25:[9,100],F24:[10,90],F23:[10,125],F22:[8,115],F21:[14,0]},
 CSCI3230:{F25:[8,40],F24:[7,40],F23:[23,100]}
};
const count=(s,part)=>s.split(part).length-1;
function contains(s,needles,why){
 for(const piece of needles)assert.ok(s.includes(piece),why+' missing '+piece);
}
function checkReader(html,dir,route,course,ids){
 const total=stats[course], isOriginal=course==='CSCI3160';
 const markup=html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi,'$1</script>');
 const allIds=[...markup.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
 for(const id of allIds)ids.add(id);
 assert.equal(allIds.length,ids.size,course+' duplicate anchor');
 const anchors=['bookData','night5','lan17','study-theme','catalog','digest','learn','exam','analysis-matrix',
  'analysis-profile','bank','saved','finals','search',...Object.keys(editions[course]).map(p=>'exam-'+p)];
 for(const key of anchors)assert.ok(ids.has(key),course+' '+key);
 for(const [,hash] of markup.matchAll(/href="#([^"]+)"/g)){
  assert.ok(ids.has(decodeURIComponent(hash)),course+' unresolved #'+hash);
 }
 for(const [,href] of dir.matchAll(/href="([^"]+)"/g)){
  if(href.startsWith(route+'#'))assert.ok(ids.has(href.split('#')[1]),'course index '+href);
 }
 contains(html,['data-study-reader="'+course.toLowerCase()+'"','href="/study/"','href="'+prefix+course+'/"',
  'rel="canonical" href="'+origin+route+'"','property="og:url" content="'+origin+route+'"',
  'vince-study-theme','study-appearance.css?v=','"@type":"LearningResource"'],course);
 assert.equal(count(html,'rel="canonical"'),1);
 assert.ok(!/katex-error|file:\/\/|\/Users\/|\/Volumes\/|data:image|\.pdf\b|<img\b|mailto:|⟦\d+⟧|（、\d|\.pptx\b|\.md["#]/i.test(html),course+' unprocessed material');
 assert.equal(count(html,'<section class="chapter '),total.chapters);
 assert.equal(count(html,'class="qAsk"'),total.notes);
 assert.equal([...dir.matchAll(/<li data-subject="[^"]*"><a [^>]*><b>L\d\d[AB]?<\/b>/g)].length,total.chapters);
 const listing=dir.slice(dir.indexOf('id="filter-status"')).split('</main>')[0];
 const entries=[...listing.matchAll(/<li[^>]*><a href="[^"]+#([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(entries).size,entries.length,course+' duplicate search destination');
 assert.ok(entries.length>=total.notes+total.past+total.sp+total.chapters);
 assert.equal(count(dir,'data-tags="n'),total.notes);
 assert.equal(count(dir,'限时练习"'),total.papers);
 contains(dir,['id="final-heading"','id="filter-status"','class="paperPicker','class="note-list guideContents lookup"',
  'href="'+route+'"','href="'+prefix+'final/"'],course+' directory');
 assert.ok(!/作业与题解|PPT 讲解|Final 备考|\/review\.pdf|\/lectures\/|\/special\/|\/archive\//i.test(dir));
 const book=JSON.parse(html.match(/<script [^>]*id="bookData"[^>]*>([\s\S]*?)<\/script>/)[1]);
 const questions=new Map(),score={},series=new Set();
 let core=0;
 for(const [,type,attrs,body] of html.matchAll(/<article class="card (pastrow|problem)" ([^>]+)>([\s\S]*?)<\/article>/g)){
  const a=Object.fromEntries(Array.from(attrs.matchAll(/([\w-]+)="([^"]+)"/g),m=>[m[1],m[2]]));
  const {id}=a,lec=a['data-lec'],paper=a['data-series'],marks=Number(a['data-score']||0);
  assert.ok(!questions.has(id)&&ids.has('L'+lec),course+' '+id);
  contains(dir,['href="'+route+'#'+id+'"'],course+' missing title in search');
  contains(body,['class="prose ask18"','class="prose ans"','class="prose englishbody"',
   'class="note-ref"','<figure','<svg','data-layer="1"','data-layer="2"','data-layer="3"','data-layer="4"'],course+' '+id);
  questions.set(id,{lec,kind:a['data-kind'],marks});
  if(type==='pastrow'){
   if(isOriginal&&paper==='F21'){
    const n=Number(id.slice(4));
    assert.equal(a['data-part'],n<=8?'I':'II');
    assert.equal(a['data-printed'],n<=8?'I–'+n:'II–'+(n-8));
    assert.match(attrs,/data-score=""/);
    assert.ok(body.includes('Part '+a['data-part']+' 共 18 分'));
   }
   const row=score[paper]??=[0,0];
   row[0]++;row[1]+=marks;
   if(book.core?.includes(lec))core++;
  }else if(paper!=='Sample')series.add(paper);
 }
 assert.equal(questions.size,total.past+total.sp+total.sample);
 assert.deepEqual(score,editions[course]);
 if(!isOriginal){
  contains(html,['AI 自编','id="rapid"','id="rapid-check"','id="workshops"','id="exam-MockA"','id="exam-MockB"'],course);
  const used=new Set();
  assert.equal(Object.keys(book.mocks).length,2);
  for(const mock of Object.values(book.mocks)){
   assert.equal(mock.score,100);
   assert.equal(mock.minutes,course==='CSCI3130'?90:120);
   let marks=0;
   for(const key of mock.ids){
    assert.ok(!used.has(key),course+' duplicated mock question '+key);
    used.add(key);
    const q=questions.get(key);
    assert.equal(q.kind,'practice');
    if(book.core)assert.ok(book.core.includes(q.lec));
    marks+=q.marks;
   }
   assert.equal(marks,100);
  }
  assert.ok(book.rapid.length>=8&&book.rapid.every(key=>questions.has(key)));
  for(const [key,[n,available]] of Object.entries(score)){
   assert.equal(book.papers[key].count,n);
   assert.equal(book.papers[key].score,available);
  }
  assert.equal(count(html,'class="logRow'),questions.size);
 }
 if(course==='CSCI3130'){
  assert.deepEqual(book.core,['06','07','08','09','10']);
  assert.equal(book.first,'06');assert.equal(core,26);
  contains(html,['id="finals-core"','id="machines"','id="pumping"','id="cyk-lab"',
   'id="midterm"','id="midReview"','id="l07-s20"','id="tm-1"','<code>10+2*5</code>'],course);
 }else if(course==='CSCI3150'){
  assert.equal(book.papers.F24b.minutes,54);
  assert.equal(book.papers.F25b.minutes,108);
  contains(html,['id="systems"','id="safety"','id="case08-2"','id="outline15"','id="Sp03-4"'],course);
 }else if(isOriginal){
  assert.equal(series.size,15);
  assert.ok(!questions.has('F24-1')&&!html.includes('AI 自编'));
  for(const k of [1,2,3,4,5,6,7,8,9])assert.ok(questions.has('F25-'+k));
  assert.equal(count(html,'class="dp7chapter"'),8);
  assert.equal(count(html,'class="ac6" id="algo'),25);
  assert.equal(count(html,'class="bankRow'),124);
  assert.ok(count(html,'class="inkToggle"')>=261);
  assert.equal(count(html,'data-part="I"'),8);
  assert.equal(count(html,'data-part="II"'),6);
  assert.ok(dir.includes('14 题 · 36 分 · 120 分钟'));
  contains(html,['id="cost"','id="recover"','id="last20"','id="tutorial17"',
   'id="binary-lab"','id="lcs-lab"','id="center-lab"','id="finals-F21"',
   'data-vkey="F21-11-in"','data-vkey="F21-14-in"','13 / 51','135 / 430',
   'id="case00B-2"','id="outline20"','data-vkey="F25-2-in"','id="exam-F25"'],course);
 }else{
  assert.equal(book.papers.F25.minutes,48);assert.equal(book.papers.F24.minutes,48);
  assert.equal(book.papers.Sample.kind,'sample');assert.equal(book.papers.Sample.count,3);
  contains(html,['联合卷节选','ESTR 节选','ESTR 全卷','id="bank-Sample"','id="algorithms"',
   'id="diagrams"','id="complexity"','id="t07-eval"'],course);
  contains(dir,['SVM support vector machine','href="'+route+'#n04-04"'],course+' search');
 }
}


test('four complete readers share one set of chapters, question identities and public routes',async t=>{
 const {mkdtempSync,readFileSync,rmSync,existsSync}=await import('node:fs');
 const {tmpdir}=await import('node:os');
 const {join}=await import('node:path');
 const {buildStudy}=await import('./study-build.mjs');
 const {guidePaths}=await import('./study-guides.mjs');
 const {articleRoutes}=await import('./study-bookmarks.mjs');
 const out=mkdtempSync(join(tmpdir(),'study-output-'));
 t.after(()=>rmSync(out,{recursive:true,force:true}));
 const metrics=buildStudy(out);
 const read=name=>readFileSync(join(out,name,name.endsWith('/')?'index.html':''),'utf8');
 const src=name=>readFileSync(new URL(name,import.meta.url),'utf8');
 const nginx=src('../docker/site.conf');
 assert.equal(metrics.documents,13);assert.equal(metrics.moved,292);
 const indexes={},allIds={};
 for(const [course,route] of Object.entries(guidePaths)){
  await t.test(course+' full question bank and chapter index',()=>{
   const details=metrics.guides[course], {formulas,...values}=details;
   assert.deepEqual(values,stats[course]);
   assert.ok(formulas>1500,course+' typeset math');
   const html=read(route),dir=read(prefix+course+'/');
   indexes[course]=dir;
   allIds[course]=new Set();
   checkReader(html,dir,route,course,allIds[course]);
   if(course==='CSCI3150'){
    const mirror=origin+'/csci3150/questions/';
    assert.ok(html.replaceAll(origin+route,mirror)===read('/csci3150/questions/'),'both OS readers use one source and their own canonical');
   }
  });
 }
 await t.test('shelves, appearance, course navigation and diagrams',()=>{
  for(const route of ['/study/',prefix,prefix+'final/']){
   const html=read(route);
   assert.ok(html.indexOf('vince-study-theme')>0&&html.indexOf('vince-study-theme')<html.indexOf('rel="stylesheet"'));
   assert.match(html,/id="study-theme" aria-label="Study 外观"/);
   for(const name of ['study.css','study.js','study-appearance.css'])assert.match(html,new RegExp(name+'\\?v=[a-f0-9]{12}'));
   assert.equal(count(html,'class="guideCover '),4);
   for(const [code,path] of Object.entries(guidePaths))contains(html,['href="'+path+'"','href="'+path+'#exam"','href="'+prefix+code+'/"'],route);
   if(route.endsWith('final/'))assert.equal(count(html,'限时练习"'),30);
   else contains(html,['href="'+prefix+'GENA2122/"','href="'+prefix+'midterm/"','href="'+prefix+'final/"'],route);
  }
  for(const rel of ['','files/','tlb/','concurrency/','sync/','guide/']){
   const html=read('/csci3150/'+rel);
   contains(html,['class="osWeb"','href="'+guidePaths.CSCI3150+'"','id="study-theme"'],'/csci3150/'+rel);
   if(!rel)contains(html,['88 组历年真题','102 道 AI 自编专项','href="./questions/"'],'OS home');
  }
  const handbook=guidePaths.CSCI3130+'handbook/';
  for(const f of ['pda','window','tm','pda-balance','pda-palindrome','tm-pairing','tm-subtract-two','csci3130-cheatsheet']){
   const art=read(handbook+f+'.svg');
   assert.ok(/<svg .*viewBox=/.test(art)&&!/<(?:script|image|foreignObject)\b|(?:href|src)="(?!#)/.test(art),f);
   for(const [,id] of art.matchAll(/href="#([^"]+)"/g))assert.ok(art.includes('id="'+id+'"'),id);
  }
  contains(read(prefix+'midterm/'),['#midterm','#midReview','#outline00A','#pairs00B'],'midterm');
  for(const key of ['CSCI3130/HW05-2026T1-完整解析','CSCI3230/HW01-2026T1-分级提示','CSCI3160/exercise/Ex01-随机算法与期望分析']){
   assert.equal(existsSync(join(out,prefix,key+'.html')),false);
  }
 });
 await t.test('legacy lecture URLs, section fragments and retired downloads',()=>{
  const redirects=JSON.parse(src('./study-redirects.json'));
  assert.equal(Object.keys(redirects).length,280);
  assert.equal(Object.keys(articleRoutes).length,82);
  assert.equal(metrics.articleAnchors,1653);
  const seen=new Set();
  for(const [key,to] of Object.entries(redirects)){
   const url=prefix+key.replace(/\.md$/,'.html');
   const code=key.split('/')[0],page=read(url);
   const [base,id]=to.split('#');
   assert.equal(base,guidePaths[code]);assert.ok(allIds[code].has(id),url);
   contains(page,['noindex,follow','location.search','location.replace(','rel="canonical" href="'+origin+base+'"','href="'+to+'"'],url);
   assert.ok(!page.includes('<article>')&&!indexes[code].includes('href="'+url+'"'));
   const block='location = "'+url+'"';
   if(articleRoutes[url]){
    seen.add(url);
    assert.ok(!nginx.includes(block),'a 301 would lose section bookmarks for '+url);
    const links=JSON.parse(page.match(/const map=(\{.*?\});let key=/)[1]);
    assert.deepEqual(links,articleRoutes[url]);
    for(const dest of Object.values(links))assert.ok(allIds[code].has(dest),url+' → '+dest);
   }else assert.ok(nginx.includes(block+' { return 301 "'+base+'$is_args$args#'+id+'"; }'),url+' 301');
  }
  assert.equal(seen.size,Object.keys(articleRoutes).length);
  const former={CSCI3130:['handbook'],CSCI3150:['handbook','lectures','papers','archive'],
   CSCI3160:['handbook','lectures','papers','special','archive'],CSCI3230:['quick','papers']};
  for(const [code,names] of Object.entries(former))for(const folder of names){
   const route=guidePaths[code],html=read(route+folder+'/');
   contains(html,['noindex,follow','decodeURIComponent(location.hash','location.search','rel="canonical" href="'+origin+route+'"'],code+' '+folder);
   const map=JSON.parse(html.match(/const map=(\{.*?\});let key=/)[1]);
   for(const to of Object.values(map))assert.ok(allIds[code].has(to),folder+' '+to);
  }
  for(const num of ['3150','3160']){
   const url='/assets/study/csci'+num+'-review.pdf';
   assert.ok(nginx.includes('location = '+url+' { return 301 "'+guidePaths['CSCI'+num]+'$is_args$args#outline00'));
   assert.equal(existsSync(join(out,url)),false);
  }
 });
});


test('hint disclosures are nested, closed by default, and preserve math and checked links', () => {
 const text='# 提示版\n\n## Q1a\n\n:::hint 提示 1 · 切入点\n\n先想概念。\n\n:::hint 提示 2 · 关键关系\n\n$x^2$\n\n:::hint 提示 3 · 自检\n\n[回题目](#q1a)\n\n:::endhint\n:::endhint\n:::endhint\n\n:::hint 查看完整解析前确认\n\n[确认查看](答案.md)\n\n:::endhint';
 const html=renderDocuments([{key:'CSCI3230/hint.md',text},{key:'CSCI3230/答案.md',text:'# 完整解法'}])[0].html;
 assert.equal((html.match(/<details class="study-hint">/g)||[]).length,4);
 assert.doesNotMatch(html,/<details[^>]*\sopen(?:[\s=>])/);
 assert.match(html,/<summary>提示 1 · 切入点<\/summary>[\s\S]*<details class="study-hint">[\s\S]*<summary>提示 2/);
 assert.match(html,/<\/details>\s*<\/details>\s*<\/details>/);
 assert.match(html,/class="katex"/); assert.match(html,/href="#q1a"/);
 assert.match(html,/<summary>查看完整解析前确认<\/summary>[\s\S]*href="[^\"]*答案.html"/);
 assert.throws(()=>renderDocuments([{key:'CSCI3230/a.md',text:':::hint 未结束\n\n正文'}]),/unclosed hint/);
 assert.throws(()=>renderDocuments([{key:'CSCI3230/a.md',text:':::endhint'}]),/unmatched hint/);
});

test('course-scoped import reads only selected sources and preserves other published courses', async () => {
 const {importNotes,COURSES}=await import('./study-import.mjs');
 const {mkdtempSync,mkdirSync,writeFileSync,readFileSync,copyFileSync,rmSync,existsSync,realpathSync}=await import('node:fs');
 const {tmpdir}=await import('node:os');
 const {join}=await import('node:path');
 const {fileURLToPath}=await import('node:url');
 const {spawnSync}=await import('node:child_process');
 const root=realpathSync(mkdtempSync(join(tmpdir(),'study-scope-')));
 const desktop=join(root,'Desktop'), dest=join(root,'published');
 const put=(base,rel,text)=>{const file=join(base,rel);mkdirSync(join(file,'..'),{recursive:true});writeFileSync(file,text);};
 try {
  // Only the selected source exists: touching another course is a scope violation.
  const authored='# CSCI3230 阅读导航\n\n先学向量，再学线性回归。\n';
  put(desktop,'CSCI3230/study/阅读导航.md',authored);
  put(desktop,'CSCI3230/study/第一 讲.md','# 第一讲\n\n$x=1$\n');
  const retained={key:'CSCI3150/留存.md',sourceSha256:'unchanged-source',publishedSha256:'unchanged-published',projection:false,extra:'retain metadata'};
  put(dest,'CSCI3150/留存.md','do not change other course bytes\n');
  put(dest,'manifest.json',JSON.stringify([retained,{key:'CSCI3230/旧清单.md',sourceSha256:'old'}]));
  const report=importNotes(desktop,dest,{courses:['CSCI3230']});
  assert.equal(readFileSync(join(dest,'CSCI3230/阅读导航.md'),'utf8'),authored);
  assert.equal(readFileSync(join(dest,'CSCI3150/留存.md'),'utf8'),'do not change other course bytes\n');
  assert.deepEqual(report.filter(x=>!x.key.startsWith('CSCI3230/')),[retained]);
  assert.deepEqual(report.filter(x=>x.key.startsWith('CSCI3230/')).map(x=>x.key).sort(),['CSCI3230/第一 讲.md','CSCI3230/阅读导航.md'].sort());
  assert.deepEqual(JSON.parse(readFileSync(join(dest,'manifest.json'),'utf8')),report);
  assert.equal(existsSync(join(dest,'CSCI3130')),false);
  const before=readFileSync(join(dest,'manifest.json'),'utf8');
  for(const courses of [[],['CSCI9999'],['../CSCI3230'],['CSCI3230','CSCI3230'],'CSCI3230',null]) {
   assert.throws(()=>importNotes(desktop,dest,{courses}),/course/i);
   assert.equal(readFileSync(join(dest,'manifest.json'),'utf8'),before);
  }
  // Exercise CLI in an isolated copy so its default destination cannot touch the repo.
  const cli=join(root,'tools/study-import.mjs');mkdirSync(join(root,'tools'),{recursive:true});
  copyFileSync(fileURLToPath(new URL('./study-import.mjs',import.meta.url)),cli);
  copyFileSync(fileURLToPath(new URL('./study-homework.mjs',import.meta.url)),join(root,'tools/study-homework.mjs'));
  const result=spawnSync(process.execPath,[cli,desktop,'--course=CSCI3230'],{encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  assert.equal(readFileSync(join(root,'tools/study-content/CSCI3230/阅读导航.md'),'utf8'),authored);
  const rejected=spawnSync(process.execPath,[cli,desktop,'--course=CSCI9999'],{encoding:'utf8'});
  assert.notEqual(rejected.status,0);assert.match(rejected.stderr,/course/i);
  // Five courses preserve each authored reading guide rather than replacing it with a file list.
  assert.ok(COURSES.includes('GENA2122'));
  for(const course of COURSES.filter(x=>x!=='CSCI3230')) {
   put(desktop,course+'/study/阅读导航.md','# '+course+' 原创导引\n');
   put(desktop,course+'/study/讲义.md','# 讲义\n');
  }
  const all=importNotes(desktop,join(root,'full'));
  assert.equal(all.length,10);
  for(const course of COURSES)assert.equal(all.filter(x=>x.key.startsWith(course+'/')).length,2);
  assert.equal(readFileSync(join(root,'full/CSCI3130/阅读导航.md'),'utf8'),'# CSCI3130 原创导引\n');
  assert.equal(readFileSync(join(root,'full/CSCI3150/阅读导航.md'),'utf8'),'# CSCI3150 原创导引\n');
  assert.equal(readFileSync(join(root,'full/GENA2122/阅读导航.md'),'utf8'),'# GENA2122 原创导引\n');
  assert.equal(readFileSync(join(root,'full/CSCI3160/阅读导航.md'),'utf8'),'# CSCI3160 原创导引\n');
  assert.equal(readFileSync(join(root,'full/CSCI3230/阅读导航.md'),'utf8'),authored);
 } finally {rmSync(root,{recursive:true,force:true});}
});

test('theme applies before paint, persists, tracks Auto and tolerates blocked storage', async () => {
 const {readFileSync}=await import('node:fs');
 const {runInNewContext}=await import('node:vm');
 const source=readFileSync(new URL('../templates/study-theme.js',import.meta.url),'utf8');
 for (const blocked of [false,true]) {
  const listeners={}, media={matches:true,addEventListener:(type,fn)=>listeners.media=fn};
  const select={value:'',addEventListener:(type,fn)=>listeners.select=fn};
  const root={dataset:{}};
  let saved='invalid', mounted=false;
  const document={documentElement:root,querySelector:()=>mounted?select:null,addEventListener:(type,fn)=>listeners[type]=fn};
  runInNewContext(source,{document,matchMedia:()=>media,addEventListener:(type,fn)=>listeners[type]=fn,localStorage:{getItem(){if(blocked)throw Error();return saved;},setItem(key,value){if(blocked)throw Error();saved=value;}}});
  assert.equal(root.dataset.theme,'dark');
  mounted=true;listeners.DOMContentLoaded();assert.equal(select.value,'system');
  select.value='light';listeners.select();assert.equal(root.dataset.theme,'light');
  if(!blocked)assert.equal(saved,'light');
  media.matches=false;listeners.media();media.matches=true;listeners.media();assert.equal(root.dataset.theme,'light');
  select.value='system';listeners.select();assert.equal(root.dataset.theme,'dark');
  media.matches=false;listeners.media();assert.equal(root.dataset.theme,'light');
  listeners.storage({key:'vince-study-theme',newValue:'dark'});assert.equal(root.dataset.theme,'dark');assert.equal(select.value,'dark');
  listeners.storage({key:null,newValue:null});assert.equal(select.value,'system');assert.equal(root.dataset.theme,'light');
 }
});

test('3160 keeps conflicting local and published bookmarks in their original topics',async()=>{
 const {makeBooks}=await import('./study-books.mjs');
 const aliases=offline=>{
  const reader=makeBooks('3160',offline).views.learn;
  const chapter=reader.split('<article id="L00A">')[1].split('</article>')[0];
  assert.equal((reader.match(/class="jump"/g)||[]).length,offline?305:411);
  assert.match(reader,/id="L00B-二分查找为什么敢一次放弃半边"/);
  return [...chapter.matchAll(/<h4 id="([^"]+)">(.*?)<\/h4>/g)].find(([, ,body])=>body.includes('id="L00A-3"'))[1];
 };
 assert.equal(aliases(true),'L00A-处理器凭什么能走下一步');
 assert.equal(aliases(false),'L00A-规则写得很清楚-执行长度为什么还会变');
});
