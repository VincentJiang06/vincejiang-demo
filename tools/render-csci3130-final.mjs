import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import MarkdownIt from 'markdown-it';
import texmath from 'markdown-it-texmath';
import {publicPrompt} from './study-final/csci3130-prompts.mjs';
import katex from 'katex';

const [folder, mode, destination] = process.argv.slice(2);
if (!destination || !['local','public'].includes(mode))
  throw new Error('Usage: node tools/render-csci3130-final.mjs <Markdown directory> local|public <output.html>');
const local = mode === 'local';
const read = name => readFileSync(path.join(folder, name + '.md'), 'utf8').trim();
const canonical = 'https://vincejiang.com/study/2026T1/final/csci3130/';
const require=createRequire(import.meta.url);
const dist=path.join(path.dirname(require.resolve('katex/package.json')),'dist');
const mathCSS=readFileSync(path.join(dist,'katex.min.css'),'utf8').replace(/src:url\(([^)]+\.woff2)\) format\("woff2"\)[^}]+/g,(_,font)=>{
  const data=readFileSync(path.join(dist,font)).toString('base64');
  return 'src:url(data:font/woff2;base64,'+data+') format("woff2")';
});
if(/url\(fonts\//.test(mathCSS)) throw new Error('External font left in offline stylesheet');
const css=readFileSync(new URL('./study-final/csci3130-reader.css',import.meta.url),'utf8');
const lectures = [
  ['l06','文法与范式'],['l07','下推自动机'],['l08','泵引理与封闭性'],
  ['l09','图灵机'],['l10','变体与可数性']
];
const crossLinks=new Map(lectures.map(([id])=>[id.toUpperCase()+'-对话复习.md','#'+id]));
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const md=new MarkdownIt({html:false}).use(texmath,{engine:katex,delimiters:'dollars'});
let formulas=0,tables=0;
for(const key of Object.keys(md.renderer.rules).filter(k=>k.startsWith('math_'))) {
  md.renderer.rules[key]=(tokens,i)=>{
    formulas++;
    const displayMode=key.includes('block')||key.includes('double');
    const html=katex.renderToString(tokens[i].content,{throwOnError:true,strict:'error',trust:false,displayMode});
    return displayMode ? html : '<span class="inline-math">'+html+'</span>';
  };
}
md.renderer.rules.table_open=()=>'<div class="tablewrap" tabindex="0" role="region" aria-label="表格 '+(++tables)+'"><table>';
md.renderer.rules.table_close=()=>'</table></div>\n';
md.renderer.rules.link_open=(tokens,i,opts,env,self)=>{
  const t=tokens[i],href=decodeURI(t.attrGet('href'));
  if(crossLinks.has(href)) t.attrSet('href',crossLinks.get(href));
  else if(!href.startsWith('../../')) throw Error('Unexpected source link '+href);
  else if(!local) return '<span>';
  return self.renderToken(tokens,i,opts);
};
md.renderer.rules.link_close=(tokens,i,opts,env,self)=>{
  const open=tokens.slice(0,i).findLast(t=>t.type==='link_open');
  return !local && open.attrGet('href').startsWith('../../')?'</span>':self.renderToken(tokens,i,opts);
};
const item=(key,label)=>'<a href="#'+key+'">'+esc(label)+'</a>';
const counts={};
function chapter([id,short],index) {
  const code=id.toUpperCase(),source=read(code+'-对话复习');
  const begin=[formulas,tables],pages=new Map();
  const title=source.split('\n')[0].split(' · ')[1];
  const render=text=>text.trim().split(/(^> \*\*p\.\d+\*\*[^\n]*(?:\n>[^\n]*)*)/gm).map((part,i)=>{
    if(i%2===0) return md.render(part.trim().replace(/^#### /gm,'##### '));
    const [,page,body]=part.match(/^> \*\*p\.(\d+)\*\*\s*([\s\S]*)$/);
    const n=(pages.get(page)||0)+1; pages.set(page,n);
    const lines=local?body.split(/\n> ?/):publicPrompt(id,page,n,body);
    return '<blockquote class="prompt"><small>题目 · p.'+page+'</small><div>'+lines.map(line=>md.renderInline(line.trim())).join('<br>')+'</div></blockquote>';
  }).join('');
  const [start,...chunks]=source.split(/^## /m);
  const [heading,...lead]=start.split('\n\n');
  const [intro,...rest]=lead;
  const goal=intro.match(/^> 定位：(.*)$/m)[1];
  const meta=intro.split('\n').filter(l=>!l.startsWith('> 定位')).map(l=>l.slice(2)).join('  \n');
  const groups=chunks.map((chunk,g)=>{
    const [beginning,...subsections]=chunk.split(/^### /m);
    const [name,...body]=beginning.split('\n');
    const key=id+'-'+({'附录':'appendix','本讲核心考点':'core','来源与证据':'sources'}[name]||'part-'+(g+1));
    const units=subsections.map((sub,k)=>{
      const [label,...lines]=sub.split('\n');
      const no=label.match(/^(\d+)\. /)?.[1], q=label.match(/2025T1 Final Q(\d)/)?.[1];
      const uid=no?id+'-s'+no:q?'exam-2025-q'+q:key+'-'+(k+1);
      return {uid,label,body:lines.join('\n')};
    });
    return {key,name,body:body.join('\n'),units};
  });
  const toc='<details class="toc" id="'+id+'-toc"><summary>本讲目录　·　'+groups.flatMap(x=>x.units).filter(u=>/^\d+\./.test(u.label)).length+' 节</summary><nav>'+
    groups.map(g=>item(g.key,g.name)+g.units.map(u=>item(u.uid,u.label)).join('')).join('')+'</nav></details>';
  const opening=render(rest.join('\n\n'));
  const content=groups.map(g=>{
    const main=render(g.body)+g.units.map(u=>'<section class="unit" id="'+u.uid+'"><h4>'+esc(u.label)+'</h4>'+render(u.body)+'</section>').join('');
    if(g.name==='来源与证据') return '<details id="'+g.key+'" class="sources"><summary>'+g.name+'</summary>'+render(meta)+main+'</details>';
    return '<section class="group" id="'+g.key+'"><h3>'+esc(g.name)+'</h3>'+main+'</section>';
  }).join('');
  counts[id]=[formulas-begin[0],tables-begin[1]];
  const next=lectures[index+1];
  return '<article class="chapter" id="'+id+'"><header><div class="eyebrow">LECTURE '+id.slice(1)+'</div><h2>'+esc(title)+'</h2><p>'+esc(goal)+'</p></header>'+
    toc+opening+content+'<footer>'+item(id,'↑ '+code+' 目录')+(next?item(next[0],next[0].toUpperCase()+' '+next[1]+' →'):item('top','回到页首 ↑'))+'</footer></article>';
}
const content=lectures.map(chapter).join('\n');
const tabs=lectures.map(([id])=>item(id,id.toUpperCase())).join('');
const sidebar=lectures.map(([id,name])=>'<div>'+item(id,id.toUpperCase()+'　'+name)+'<div class="sub">'+item(id+'-toc','目录')+item(id+'-core','考点')+item(id+'-appendix','附录')+'</div></div>').join('');
const exams=['CNF','NPDA','泵引理','CFL 构造','状态图','伪代码','幂集'].map((name,i)=>item(i?'exam-2025-q'+(i+1):'l06-s16','Q'+(i+1)+' '+name)).join('');
const home=local?'../../INDEX.html':'/study/2026T1/final/';
const page='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
  '<title>CSCI3130 计算理论期末复习 · L06–L10 | VinceJiang Study</title><meta name="description" content="从文法变换、下推自动机和泵引理，到图灵机与可数性。五讲完整推导、核心考点与历年期末题解。"><link rel="canonical" href="'+canonical+'"><style>'+mathCSS+'\n'+css+'</style></head>'+
  '<body id="top"><header class="bar"><div class="wrap"><a class="brand" href="'+home+'">VinceJiang <span>Study</span></a><nav aria-label="选择讲次">'+tabs+'</nav><a class="jump" href="#l06-toc">本讲目录</a></div></header>'+
  '<header class="hero"><div class="wrap"><div class="eyebrow">CSCI3130　 /　 2026T1　 /　 L06–L10</div><h1>计算理论期末复习</h1>'+
  '<p>从文法生成字符串，讲到图灵机识别语言。</p>'+
  (local?'':'<p><a href="'+canonical+'handbook/">手抄参考 · 概念、图解与例题 →</a></p>')+
  '<div class="practice" id="practice"><strong>2025T1 真题</strong><nav aria-label="按题号阅读">'+exams+'</nav></div></div></header>'+
  '<div class="wrap layout"><aside><nav aria-label="讲次与考点">'+sidebar+'</nav>'+item('practice','↑ 回到真题索引')+'</aside><main>'+content+'</main></div>'+
  '<script>const tables=[...document.querySelectorAll(".tablewrap")];for(const box of tables){const hint=document.createElement("small");hint.className="scroll-hint";hint.textContent="左右滑动查看完整表格 ↔";hint.hidden=true;box.after(hint)}function fit(){for(const box of tables)box.nextElementSibling.hidden=box.scrollWidth<=box.clientWidth+1}document.fonts.ready.then(fit);window.addEventListener("resize",fit);'+
  'const chapters=[...document.querySelectorAll(".chapter")],links=[...document.querySelectorAll(".bar nav a,aside nav>div>a")],jump=document.querySelector(".jump");let active;function position(){const id=(chapters.filter(x=>x.getBoundingClientRect().top<=120).pop()||chapters[0]).id;if(active===id)return;active=id;jump.hash=id+"-toc";for(const a of links){if(a.hash==="#"+id)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current")}}document.addEventListener("scroll",position,{passive:true});position();'+
  'function reveal(){const el=document.getElementById(location.hash.slice(1));if(el?.matches("details"))el.open=true}window.addEventListener("hashchange",reveal);reveal();document.addEventListener("click",e=>{const link=e.target.closest("a");if(link?.hash.endsWith("-toc"))document.getElementById(link.hash.slice(1)).open=true});</script></body></html>';
writeFileSync(destination,page);
console.log(mode,{counts,formulas,tables});
