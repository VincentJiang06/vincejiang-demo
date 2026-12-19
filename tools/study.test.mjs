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

test('generated study pages version their UI assets so updated styles reach returning readers', async () => {
 const {mkdtempSync,readFileSync,rmSync,existsSync}=await import('node:fs');
 const {tmpdir}=await import('node:os');
 const {join}=await import('node:path');
 const {buildStudy}=await import('./study-build.mjs');
 const out=mkdtempSync(join(tmpdir(),'study-output-'));
 try {
  buildStudy(out);
  const html=readFileSync(join(out,'study/2026T1/index.html'),'utf8');
  assert.ok(html.indexOf('vince-study-theme') < html.indexOf('rel="stylesheet"'), 'theme initialization precedes CSS and first paint');
  assert.match(html, /id="study-theme" aria-label="Study 外观"/);
  assert.match(html,/study\.css\?v=[a-f0-9]{12}/);
  assert.match(html,/study\.js\?v=[a-f0-9]{12}/);
  const finals = '/study/2026T1/final/';
  const osFinal = finals+'csci3150/';
  for(const entry of ['study/index.html','study/2026T1/index.html','study/2026T1/CSCI3150/index.html']){
   const entryHtml = readFileSync(join(out,entry),'utf8');
   assert.ok(entryHtml.includes('href="'+finals+'"') && entryHtml.includes('href="'+osFinal+'"'),entry);
  }
  const finalHub = readFileSync(join(out,finals.slice(1),'index.html'),'utf8');
  const theoryFinal = finals+'csci3130/';
  const theoryReader = readFileSync(join(out,theoryFinal.slice(1),'index.html'),'utf8');
  for (const entry of ['study/index.html','study/2026T1/index.html','study/2026T1/CSCI3130/index.html']) {
   const page = readFileSync(join(out,entry),'utf8');
   assert.ok(page.includes('href="'+theoryFinal+'"') && page.includes('href="'+finals+'"'),entry);
  }
  assert.ok(finalHub.includes('href="'+theoryFinal+'#practice"'));
  assert.ok(theoryReader.includes('data-study-reader="csci3130"'));
  const handbookPath=theoryFinal+'handbook/';
  const handbook=readFileSync(join(out,handbookPath.slice(1),'index.html'),'utf8');
  for(const entry of [theoryReader,finalHub])assert.ok(entry.includes(handbookPath));
  assert.equal((handbook.match(/<table>/g)||[]).length,5);
  const samples=['pda-balance.svg','pda-palindrome.svg','tm-pairing.svg','tm-subtract-two.svg'];
  assert.equal((handbook.match(/class="study-figure"/g)||[]).length,7);
  for(const fig of ['pda.svg','window.svg','tm.svg',...samples]){
   assert.ok(handbook.includes('src="'+handbookPath+fig+'"'));
   assert.ok(existsSync(join(out,handbookPath.slice(1),fig)));
  }
  for(const name of [...samples,'csci3130-cheatsheet.svg']){
   assert.ok(handbook.includes('href="'+handbookPath+name+'" download="'+name+'"'));
   const artwork=readFileSync(join(out,handbookPath.slice(1),name),'utf8');
   assert.match(artwork,/<svg .*viewBox="/);
   assert.doesNotMatch(artwork,/<(?:script|image|foreignObject)\b|(?:href|src)="/);
  }
  for(const id of ['machines','pumping']){
   assert.ok(handbook.includes('id="'+id+'"') && handbook.includes('href="#'+id+'"'));
  }
  assert.ok(handbook.indexOf('id="machines"')>handbook.indexOf('L10 正式复习笔记'));
  assert.ok(handbook.includes('平方上界的完整反证') && handbook.includes('任意合法分解'));
  assert.ok(!handbook.includes('本地素材，未公开'));

  const theoryChapters=theoryReader.split('<article class="chapter" id="').slice(1);
  assert.deepEqual(theoryChapters.map(c=>[c.slice(0,3),(c.match(/class="katex"/g)||[]).length,(c.match(/<table>/g)||[]).length]),
    [['l06',428,3],['l07',963,21],['l08',692,9],['l09',747,14],['l10',506,10]]);
  assert.equal((theoryReader.match(/class="tablewrap"/g)||[]).length,57);
  assert.equal((theoryReader.match(/class="unit"/g)||[]).length,113);
  const ids=Array.from(theoryReader.matchAll(/ id="([^"]+)"/g),m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const [,anchor] of theoryReader.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(anchor),anchor);
  for(const anchor of ['practice','l06-s16','exam-2025-q2','exam-2025-q3','exam-2025-q4','exam-2025-q5','exam-2025-q6','exam-2025-q7','l10-s25'])
    assert.ok(ids.includes(anchor) && theoryReader.includes('href="#'+anchor+'"'),anchor);
  assert.ok(!/class="(?:original|sheetface|katex-error)"|href="[^"]*\.pdf|\/Users\/|\.md"|15 篇/.test(theoryReader));
  const algorithmFinal = '/study/2026T1/CSCI3160/final/';
  for(const base of [osFinal,algorithmFinal]){
   const retired = readFileSync(join(out,base.slice(1),'archive/index.html'),'utf8');
   assert.match(retired,/noindex,follow/);
   assert.ok(retired.includes('href="'+base+'"'));
   assert.ok(!finalHub.includes(base+'archive/'));
  }
  for(const entry of ['study/index.html','study/2026T1/index.html','study/2026T1/CSCI3160/index.html']){
   const entryHtml = readFileSync(join(out,entry),'utf8');
   assert.ok(entryHtml.includes('href="'+algorithmFinal+'"') && entryHtml.includes('href="'+finals+'"'),entry);
  }
  const aiFinal = finals+'csci3230/';
  for(const entry of ['study/index.html','study/2026T1/index.html','study/2026T1/CSCI3230/index.html']){
   const entryHtml = readFileSync(join(out,entry),'utf8');
   assert.equal((entryHtml.match(/id="final-heading"/g)||[]).length,1);
   assert.ok(entryHtml.includes('href="'+aiFinal+'"'),entry);
  }
  const aiFinalReader = readFileSync(join(out,aiFinal.slice(1),'index.html'),'utf8');
  const quickPath = aiFinal+'quick/';
  for(const page of [finalHub,aiFinalReader]) assert.ok(page.includes('href="'+quickPath+'"'));
  const quick = readFileSync(join(out,quickPath.slice(1),'index.html'),'utf8');
  for(let n=1;n<=10;n++){
   const num=String(n).padStart(2,'0');
   assert.ok(quick.includes('id="L'+num+'"') && quick.includes(aiFinal+'#lec'+num));
  }
  assert.ok(quick.includes('id="search-cost"') && quick.includes('id="model-cost"'));
  assert.doesNotMatch(quick,/ESTR|Hessian|拉格朗日|KKT|迁移学习|正交投影/);
  for(const id of ['bfs','ucs','dfs','dls','iddfs','greedy','astar']){
   assert.ok(quick.includes('class="topic wide algo" id="algo-'+id+'"'));
   assert.ok(quick.includes('class="code-link" href="#algo-'+id+'"'));
  }
  assert.equal((quick.match(/<pre class="pseudo" aria-label=/g)||[]).length,7);
  assert.ok(quick.indexOf('id="rnn-figure"')<quick.indexOf('id="transformer-figure"'));
  for(const id of ['cnn','rnn','transformer']){
   assert.ok(quick.includes('href="#'+id+'-figure"'));
   assert.ok(quick.includes('id="'+id+'-figure"') && quick.includes('data-save="'+id+'"'));
   assert.ok(quick.includes('id="'+id+'-wide-title"') && quick.includes('id="'+id+'-narrow-title"'));
   assert.ok(quick.includes('aria-label="'+(id==='transformer'?'Transformer':id.toUpperCase())+' 伪代码"'));
  }
  assert.equal((quick.match(/class="notes"/g)||[]).length,42);
  assert.ok((quick.match(/class="method"/g)||[]).length>=30);
  for(const n of ['01','02','03','04','05','06','07','08','09','10']){
   assert.ok(quick.includes('class="method" id="L'+n+'-'));
  }
  assert.doesNotMatch(quick,/katex-error|file:\/\/|\/Users\//);
  for(const id of ['paperbank','sheet']){
   assert.ok(finalHub.includes('href="'+aiFinal+'#'+id+'"'));
   assert.ok(aiFinalReader.includes('id="'+id+'"'));
  }
  const hub=readFileSync(join(out,'study/2026T1/midterm/index.html'),'utf8');
  const reviewFiles={CSCI3130:['L01-L06-期中详细复习','L01-L06-期中简略复习']};
  for(const [course,files] of Object.entries(reviewFiles)){
   const coursePage=readFileSync(join(out,'study/2026T1',course,'index.html'),'utf8');
   const group=coursePage.match(/<section class="note-group"><h2>期中复习[\s\S]*?<\/section>/)?.[0];
   assert.ok(group,course+' exposes its midterm group before the ordinary notes');
   assert.equal((group.match(/<li>/g)||[]).length,files.length);
   for(const name of files){
    const target='/study/2026T1/'+course+'/'+name+'.html';
    assert.ok(decodeURI(hub).includes('href="'+target+'"'));
    assert.ok(decodeURI(group).includes('href="'+target+'"'));
    assert.match(readFileSync(join(out,'study/2026T1',course,name+'.html'),'utf8'),/<article>/);
   }
  }
  assert.ok(hub.includes(algorithmFinal+"#L00A"));
  assert.doesNotMatch(hub,/CSCI3150|CSCI3230|模拟卷/);
  for(const entry of ['study/index.html','study/2026T1/index.html'])assert.match(readFileSync(join(out,entry),'utf8'),/href="\/study\/2026T1\/midterm\/"/);
  const redirects=JSON.parse(readFileSync(new URL('./study-redirects.json',import.meta.url),'utf8'));
  const nginx=readFileSync(new URL('../docker/site.conf',import.meta.url),'utf8');
  const course3160=decodeURI(readFileSync(join(out,'study/2026T1/CSCI3160/index.html'),'utf8'));
  for(const old of ['study/csci3150-neo','study/csci3230-neo','study/2026T1/CSCI3150/handbook','study/2026T1/CSCI3160/quiz3']){
   assert.equal(existsSync(join(out,old)),false,old);
  }
  const guides=[osFinal,algorithmFinal].map(url=>{
   assert.ok(finalHub.includes('href="'+url+'"'));
   const page=readFileSync(join(out,url.slice(1),'index.html'),'utf8');
   assert.ok(page.includes('rel="canonical" href="https://vincejiang.com'+url+'"'));
   assert.ok(page.includes('href="'+url+'lectures/"'));
   assert.ok(page.includes('href="/study/"'));
   assert.doesNotMatch(page,/href="[^"]*\.md|data:image|\/Users\/|file:\/\/|mailto:|原卷影像|扫描件|katex-error/);
   return page;
  });
  assert.equal((guides[0].match(/class="pastrow"/g)||[]).length,22);
  assert.equal((guides[0].match(/class="problem"/g)||[]).length,94);
  assert.equal((guides[1].match(/class="card /g)||[]).length,101);
  assert.equal((guides[1].match(/class="prose ask18"/g)||[]).length,101);
  assert.equal((guides[1].match(/class="dp7chapter"/g)||[]).length,8);
  assert.equal((guides[1].match(/class="ac6" id="algo/g)||[]).length,25);
  for (const hash of ['recover','cost']) {
    assert.ok(finalHub.includes('href="'+algorithmFinal+'#'+hash+'"'));
    assert.ok(guides[1].includes('id="'+hash+'"'));
  }
  const standalone=readFileSync(join(out,'csci3150/questions/index.html'),'utf8');
  assert.equal(standalone.replace('vincejiang.com/csci3150/questions/', 'vincejiang.com'+osFinal),guides[0]);
  const editions = [osFinal+'lectures/',osFinal+'papers/',osFinal+'handbook/',algorithmFinal+'lectures/',algorithmFinal+'special/',algorithmFinal+'handbook/',algorithmFinal+'papers/'].map(url=>{
   assert.ok(finalHub.includes('href="'+url+'"'),url);
   const html = readFileSync(join(out,url.slice(1),'index.html'),'utf8');
   assert.ok(html.includes('href="'+url+'" aria-current="page"'),url);
   assert.doesNotMatch(html,/href="[^"]*\.md|data:image|\/Users\/|file:\/\//);
   return html;
  });
  for(const page of [...editions,...guides,theoryReader,quick,aiFinalReader]){
   assert.equal((page.match(/id="study-theme"/g)||[]).length,1);
   assert.equal((page.match(/const key = 'vince-study-theme'/g)||[]).length,1);
   assert.ok(page.indexOf('vince-study-theme')<page.indexOf('<style'));
   assert.match(page,/study-appearance\.css\?v=[a-f0-9]{12}/);
  }
  for(const [index,count] of [[0,16],[1,16],[2,16],[3,22],[5,22],[6,22]]){
   assert.equal((editions[index].match(/<article id="L/g)||[]).length,count);
  }
  for(const [index,chapters,parts,pieces,aliases] of [[0,16,19,27,114],[3,22,0,22,84]]){
   const html=editions[index];
   const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
   assert.equal(ids.length,new Set(ids).size,'unique book targets');
   assert.equal((html.match(/<details class="local">/g)||[]).length,chapters);
   assert.equal((html.match(/class="piece" id="L\d+-P\d+"/g)||[]).length,parts);
   assert.equal((html.match(/class="piece"/g)||[]).length,pieces);
   assert.equal((html.match(/class="jump"/g)||[]).length,index===0?843:411);
   assert.match(html,/:root\{--paper:var\(--study-canvas,#ffffff\);/);
   assert.match(html,/:root\[data-theme=dark\]\{--paper:var\(--study-canvas,#000000\);/);
   assert.doesNotMatch(html,/\bhref="\.\.\/|原件|SHB \d+|（p\.\d+|来源与证据|档位|按页码|OSMath\d+End|:::(counter|blocks|binary|lcs|centers|answer|end)|katex-error/);
   if(index===0){
    assert.equal((html.match(/class="katex"/g)||[]).length,637);
    assert.equal((html.match(/<table>/g)||[]).length,134);
    assert.equal((html.match(/<pre tabindex="0">/g)||[]).length,146);
    assert.ok(ids.includes('sfs-lab') && ids.includes('counter-lab'));
   } else {
    assert.ok(ids.includes('binary-lab') && ids.includes('lcs-lab') && ids.includes('center-lab'));
    assert.ok((html.match(/class="katex"/g)||[]).length>5000);
    assert.ok((html.match(/<table>/g)||[]).length>=60);
    assert.ok((html.match(/<pre tabindex="0">/g)||[]).length>=24);
    assert.match(html,/L15 为 Johnson 选读/);
    assert.match(html,/专项精解/);
   }
   assert.equal((html.match(/class="jump" id="L\d+[AB]?-\d+"/g)||[]).length,aliases);
   for(const [,target] of html.matchAll(/href="#([^"]+)"/g)){
    assert.ok(ids.includes(target),'missing book target '+target);
   }
   for(const [,id,body] of html.matchAll(/<article id="(L\d+[AB]?)">([\s\S]*?)<\/article>/g)){
    assert.ok(body.includes('data-piece="'+id) && body.includes('<h4 id="'+id+'-'),id);
    for(const book of ['papers','handbook']){
     assert.ok(body.includes('href="'+(index===0?osFinal:algorithmFinal)+book+'/#'+id+'"'),id);
    }
    assert.ok(body.includes('class="jump" id="'+id+'-p'),id);
    if(index===3){
     assert.equal(body.includes('<details class="quiz">'),Number(id.slice(1))>=11,id);
     assert.ok(body.includes('id="'+id+'-a1"')&&body.includes('id="'+id+'-r-a1"'),id);
     for(const [,alias] of body.matchAll(/class="jump" id="([^"]+)"/g))assert.ok(alias.startsWith(id+'-'),alias);
    }
   }
   assert.doesNotMatch(html,/未核-隐藏|mailto:|[\w.-]+@[\w.-]+\.[A-Za-z]+|\.md\)|\.\.\/课件/);
  }
  assert.match(editions[0],/两条目录项找到了同一个 inode/);
  assert.match(editions[0],/调换两者的顺序不会影响后面的人/);
  assert.ok(editions[0].includes('id="L08-P1-先学会给一个作业计时"'));
  assert.ok(editions[0].includes('id="L04-硬链接给同一个对象添一个名字"'));
  assert.doesNotMatch(editions[0],/:::(counter|blocks)|katex-error/);
  for (const [,key,body] of editions[0].matchAll(/data-piece="(L\d+(?:-P\d+)?)">([\s\S]*?)<\/section>/g)) {
    assert.ok(body.includes('<h4 id="'+key+'-') && body.includes('<p>'),key);
    for(const [,alias] of body.matchAll(/class="jump" id="([^"]+)"/g)){
      // Older numbered links predate the split into individual parts.
      const scope=/^L\d+-(?:p)?\d+$/.test(alias)?key.slice(0,3):key;
      assert.ok(alias.startsWith(scope+'-'),alias);
    }
  }
  assert.match(editions[3],/两次搜索都从方案甲出发/);
  assert.match(editions[3],/id="L00B-二分查找为什么敢一次放弃半边"/);
  assert.equal((editions[3].match(/<details class="quiz">/g)||[]).length,10);
  for(const index of [1,6]){
   for(const [,id,body] of editions[index].matchAll(/<article id="(L\d+[AB]?)">([\s\S]*?)<\/article>/g)){
    assert.deepEqual([...body.matchAll(/<h3 [^>]*>(\d+) · /g)].map(m=>m[1]),['1','2'],id);
   }
  }
  const specialIds=editions[4].match(/>Sp\d+b? · Q\d+/g)||[];
  assert.equal(specialIds.length,73);
  assert.equal(new Set(specialIds).size,73);
  assert.equal(new Set(specialIds.map(id=>id.split(' ')[0])).size,15);
  for(const page of editions){
   assert.doesNotMatch(page.replace(/<code[^>]*>[\s\S]*?<\/code>/g,''),/\*\*|katex-error/);
  }
  assert.ok(course3160.includes(algorithmFinal+'#L20'));
  assert.ok(course3160.includes(algorithmFinal+'special/'));
  for(const [old,destination] of Object.entries(redirects)){
   const catalog=readFileSync(join(out,'study/2026T1',old.split('/')[0],'index.html'),'utf8');
   const [key,fragment]=destination.split('#');
   const oldUrl='/study/2026T1/'+old.replace(/\.md$/,'.html');
   const target=key.startsWith('/study/')?key:'/study/2026T1/'+key.replace(/\.md$/,'.html');
   const page=readFileSync(join(out,oldUrl.slice(1)),'utf8');
   assert.match(page,/noindex,follow/);assert.doesNotMatch(page,/<article>/);
   assert.ok(decodeURI(page).includes('href="'+target+(fragment?'#'+fragment:'')+'"'));
   assert.ok(!decodeURI(catalog).includes('href="'+oldUrl+'"'),'retired URL absent from catalog');
   assert.ok(nginx.includes('location = "'+oldUrl+'" { return 301 "'+encodeURI(target)+'$is_args$args'+(fragment?'#'+encodeURIComponent(fragment):'')+'"; }'),'exact 301 preserves query and destination');
  }
  const aiCatalog=readFileSync(join(out,'study/2026T1/CSCI3230/index.html'),'utf8');
  assert.doesNotMatch(aiCatalog,/ESTR|拓展阅读/);
  for(let i=1;i<=12;i++){
   const id='lec'+String(i).padStart(2,'0');
   assert.ok(aiCatalog.includes(aiFinal+'#'+id));
  }
  const aiTutorial=readFileSync(join(out,'study/2026T1/CSCI3230/T03-支持向量机实践.html'),'utf8');
  assert.ok(aiTutorial.includes('href="/study/2026T1/final/csci3230/#lec04"'));
  const retired=readFileSync(join(out,'study/2026T1/CSCI3130/L00-L06-期中全面复习.html'),'utf8');
  assert.match(retired,/noindex,follow/);
  assert.ok(decodeURI(retired).includes('url=/study/2026T1/CSCI3130/L01-L06-期中详细复习.html'));
  assert.doesNotMatch(retired,/<article>/);
  for(const course of Object.keys(reviewFiles).concat(['CSCI3150','CSCI3230','GENA2122'])){
   assert.doesNotMatch(readFileSync(join(out,'study/2026T1',course,'index.html'),'utf8'),/作业与题解/);
  }
  for(const key of ['CSCI3130/HW05-2026T1-完整解析','CSCI3230/HW01-2026T1-分级提示','CSCI3160/exercise/Ex01-随机算法与期望分析']){
   assert.throws(()=>readFileSync(join(out,'study/2026T1',key+'.html')), {code:'ENOENT'});
  }
 } finally {rmSync(out,{recursive:true,force:true});}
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
