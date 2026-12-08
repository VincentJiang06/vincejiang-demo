import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import MarkdownIt from 'markdown-it';
import texmath from 'markdown-it-texmath';
import katex from 'katex';

const [folder, mode, destination] = process.argv.slice(2);
if (!destination || !['local','public'].includes(mode))
  throw new Error('Usage: node tools/render-csci3130-final.mjs <Markdown directory> local|public <output.html>');
const local = mode === 'local';
const read = name => readFileSync(path.join(folder, name + '.md'), 'utf8').trim();
const canonical = 'https://vincejiang.com/study/2026T1/final/csci3130/';
const lectures = [
  ['l06','文法变换与范式'], ['l07','下推自动机'], ['l08','上下文无关语言的性质'],
  ['l09','图灵机'], ['l10','图灵机变体与可数性']
];
const entries = [['overview','复习导航'], ...lectures, ['exams','2025T1 真题'], ['sheets','双面 A4']];
const links = new Map([...lectures.map(([id]) => [id.toUpperCase()+'.md','#'+id]),
  ['例题全解.md','#exams'],['双面A4.md','#sheets'],['期末复习笔记.html#sheets','#sheets']]);
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const md = new MarkdownIt({html:false,typographer:false}).use(texmath,{engine:katex,delimiters:'dollars'});
for (const type of Object.keys(md.renderer.rules).filter(k=>k.startsWith('math_')))
  md.renderer.rules[type] = (tokens,i) => katex.renderToString(tokens[i].content,{
    displayMode:type.includes('block')||type.includes('double'),throwOnError:true,strict:'error',trust:false
  });
md.renderer.rules.link_open = (tokens,i,opts,env,self) => {
  const token=tokens[i], href=decodeURI(token.attrGet('href'));
  if (links.has(href)) token.attrSet('href',links.get(href));
  if (!local && !token.attrGet('href').startsWith('#')) throw new Error('Unmapped public link '+href);
  return self.renderToken(tokens,i,opts);
};
md.renderer.rules.table_open=()=>'<div class="tablewrap"><table>';
md.renderer.rules.table_close=()=>'</table></div>';
const seenIds = new Set();
function render(s) {
  return md.render(s).replace(/〔([^〕]*#[^〕]+)〕/g,(_,ref)=>{
    const inside=ref.replace(/#(L\d\d-\d\d)/g,(label,id)=>{
      if(seenIds.has(id)) return label;
      seenIds.add(id);
      return '<span class="anchor" id="'+id+'">'+label+'</span>';
    });
    return '<small class="course-ref">〔'+inside+'〕</small>';
  });
}
function parts(source) {
  const [main, evidence] = source.replace(/^# [^\n]+\n+/,'').split(/^## 来源与证据\s*$/m);
  if(!evidence) throw new Error('Missing source section');
  return [main.trim(), evidence.trim()];
}
const sourceBox = s => '<details class="source"><summary>来源与证据</summary>'+render(s)+'</details>';
const nav = entries.map(([id,name])=>'<a href="#'+id+'">'+(id.startsWith('l')?id.toUpperCase()+'　':'')+name+'</a>').join('');
const btn = '<button type="button" class="printbtn" onclick="window.print()">打印双面 A4</button>';
const previousAnchors=JSON.parse(readFileSync(new URL('./study-final/csci3130-anchors.json',import.meta.url),'utf8'));
const sections=[];
const [overview, overviewSources] = parts(read('复习导航'));
const shortOverview = overview.slice(overview.indexOf('\n## ')).trim();
const overviewEvidence = local ? overviewSources : 'LEC6–9 采用 2026T1 课件。LEC10 采用 131 页资料包。2025T1 Final 第 2–3 页为整套例题的依据。';
sections.push('<section class="chapter" id="overview"><span class="chapter-label">LEC6–10</span><h2>从题目找到方法</h2>'+render(shortOverview.replace(/^## 按讲次复习\n+/,'').replace(/^## /gm,'### '))+sourceBox(overviewEvidence)+'</section>');

for(const [id,title] of lectures) {
  let [body,evidence]=parts(read(id.toUpperCase()));
  if(!local) body=body.replace(/^> \*\*p.63\*\* Convert the grammar (.+) into Chomsky normal form\.$/m,'**讲义 p.63**　把文法 $1 化成 CNF。')
    .replace(/^> \*\*p.57\*\* Input example: Grammar (.+)\. String (.+)\.$/m,'**讲义 p.57**　给定文法 $1，判断输入 $2。');
  const chunks=body.split(/^## /m), intro=render(chunks.shift());
  const content=chunks.map((chunk,i)=>{
    const split=chunk.indexOf('\n');
    const unit=id+'-unit-'+(i+1);
    const anchors=(previousAnchors[unit]||[]).map(old=>'<span class="anchor" id="'+old+'"></span>').join('');
    return '<h3 id="'+unit+'">'+anchors+esc(chunk.slice(0,split).replace(/^\d+　/,''))+'</h3>'+render(chunk.slice(split));
  }).join('');
  sections.push('<section class="chapter" id="'+id+'"><span class="chapter-label">LECTURE '+id.slice(1)+'</span><h2>'+title+'</h2>'+intro+content+sourceBox(evidence)+'</section>');
}

const [paper,paperSource]=parts(read('例题全解'));
const qId = (n,c)=>'exam-2025-q'+n+(['2','3'].includes(n)?c:'');
const examHeaders=[...paper.matchAll(/^(#{2,3}) (\d)(?:\(([ab])\))?　([^\n]+)/gm)];
const qLinks=examHeaders.filter(m=>m[3]).map(m=>'<a href="#'+qId(m[2],m[3])+'">Q'+m[2]+'('+m[3]+')</a>').join('');
const examSections=examHeaders.map((match,i)=>{
  const [,level,num,letter,title]=match;
  const content=paper.slice(match.index+match[0].length,examHeaders[i+1]?.index??paper.length).trim();
  if(!letter) return '<h3>Q'+num+'　'+esc(title)+'</h3>'+render(content);
  const original=content.match(/<details class="original"><summary>[^<]*<\/summary>\n+([\s\S]*?)\n+<\/details>/);
  if(!original) throw new Error('Missing local original for '+num+letter);
  const clean=content.replace(original[0],'').trim();
  const split=clean.indexOf('\n\n');
  const localOriginal=local?'<details class="original"><summary>原卷英文题面</summary>'+render(original[1].replace(/^> ?/gm,''))+'</details>':'';
  return '<section class="question" id="'+qId(num,letter)+'"><h4>Q'+num+'('+letter+')　'+esc(title)+'</h4>'+render(clean.slice(0,split))+localOriginal+'<details class="answer"><summary>展开解析与验算</summary>'+render(clean.slice(split))+'</details></section>';
}).join('');
sections.push('<section id="exams" class="chapter"><span class="chapter-label">PAST PAPER · 2025T1</span><h2 id="paper-title">期末真题全解</h2><div id="exam-2025">'+render(paper.slice(0,examHeaders[0].index))+'</div><nav class="examnav" aria-label="原卷题号">'+qLinks+'</nav>'+examSections+sourceBox(paperSource)+'</section>');

const [sheet,sheetSource]=parts(read('双面A4'));
const faces=sheet.split(/^## /m), sheetIntro=faces.shift();
if(faces.length!==2) throw new Error('Expected two sheet faces');
sections.push('<section class="chapter" id="sheets"><span class="chapter-label">A4 · 正反两面</span><h2 id="sheet-title">核心定义与公式</h2>'+render(sheetIntro)+btn+faces.map((face,i)=>{
  const split=face.indexOf('\n');
  return '<article class="sheetface" id="sheet-'+(i+1)+'"><h3>'+esc(face.slice(0,split))+'</h3>'+render(face.slice(split).replace(/^### /gm,'#### '))+'</article>';
}).join('')+sourceBox(sheetSource)+'</section>');

const require=createRequire(import.meta.url);
const dist=path.join(path.dirname(require.resolve('katex/package.json')),'dist');
const mathCSS=readFileSync(path.join(dist,'katex.min.css'),'utf8').replace(/src:url\(([^)]+\.woff2)\) format\("woff2"\)[^}]+/g,(_,font)=>{
  const data=readFileSync(path.join(dist,font)).toString('base64');
  return 'src:url(data:font/woff2;base64,'+data+') format("woff2")';
});
if(/url\(fonts\//.test(mathCSS)) throw new Error('External font left in offline stylesheet');
const css=readFileSync(new URL('./study-final/csci3130-reader.css',import.meta.url),'utf8');
const home=local?'../../INDEX.html':'/study/2026T1/final/';
const page='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CSCI3130 期末复习 · LEC6–10 | VinceJiang Study</title><meta name="description" content="CSCI3130 LEC6–10 复习讲义、2025T1 期末真题逐问解析和双面 A4 核心公式。"><link rel="canonical" href="'+canonical+'"><style>'+mathCSS+'\n'+css+'</style></head><body><header class="bar"><div class="shell"><a class="brand" href="'+home+'">VinceJiang Study</a><nav aria-label="快捷入口"><a href="#overview">讲义</a><a href="#exams">真题</a><a href="#sheets">双面 A4</a></nav></div></header><header class="hero" id="top"><div class="shell"><small>CSCI3130　/　2026T1</small><h1>计算理论期末复习</h1><p>LEC6–10 · 从文法与下推自动机，到图灵机与可数性。</p><nav><a href="#l06">从 LEC6 开始</a><a href="#exams">做 2025T1 真题</a></nav></div></header><div class="shell layout"><aside class="side"><div class="navtitle">本页目录</div><nav>'+nav+'</nav></aside><details class="mobilemenu"><summary>跳到讲次、真题或速查</summary><nav>'+nav+'</nav></details><main>'+sections.join('\n')+'</main></div><script>const menu=document.querySelector(".mobilemenu");menu.querySelector("nav").addEventListener("click",()=>{menu.open=false});const chapters=[...document.querySelectorAll("main>.chapter")];const links=[...document.querySelectorAll(".side a")];function position(){const active=chapters.filter(x=>x.getBoundingClientRect().top<=110).pop()||chapters[0];for(const a of links)a.setAttribute("aria-current",String(a.hash==="#"+active.id))}document.addEventListener("scroll",position,{passive:true});position();</script></body></html>';
writeFileSync(destination,page);
console.log(mode,destination,seenIds.size+' indexed concepts');
