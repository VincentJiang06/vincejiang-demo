import assert from 'node:assert/strict';
import {read,md} from './content.mjs';
import {esc, BASE} from '../../study.mjs';
import {handbookSamples} from '../handbook3130/samples.mjs';
import {figure} from './render.mjs';

const folder=BASE+'final/csci3130/handbook/';
export function sheets(){
  const files=handbookSamples();
  for(const f of ['pda.svg','tm.svg','window.svg'])files.set(f,read('../handbook3130/'+f));
  return files;
}
// The source contains both TeX glyph paths and hand-written SVG. These live
// together on one page, so namespace their local definitions and references.
function inlineFigure(source,name,label){
  const ns='sheet-'+name.split('.')[0]+'-';
  const svg=source.slice(source.indexOf('<svg'))
    .replace(/(id="|href="#|url\(#)([a-zA-Z0-9-]+)/g,'$1'+ns+'$2')
    .replace('aria-labelledby="title desc"','aria-labelledby="'+ns+'title '+ns+'desc"')
    .replace(/^<svg [^>]+>/,tag=>{
      const bare=tag.replace(/\b(?:width|height)="[^"]+" /g,'');
      return bare.includes('role=')?bare:bare.replace('<svg ','<svg role="img" aria-label="'+esc(label)+'" ');
    });
  return figure(name.startsWith('pda')?'下推自动机':name==='window.svg'?'五种泵窗口':'图灵机',
    svg,'<p>'+esc(label)+'</p>','machineArt');
}
function body(text,files){
  const art=[];
  const src=text.replace(/\(https:\/\/vincejiang.com\/study\/2026T1\/final\/csci3130\/#l(\d\d)\)/g,'(#L$1)')
    .replace(/(L\d\d) 正式复习笔记/g,'回到 $1')
    .replace(/（L0[79][^。]*?p\.\d+–\d+）/g,'')
    .replace('注意 L08 p.134 把只抽到 $a$ 的情况也归入删除。','若两段里只有 $a$，此时不能统一取 $i=0$。')
    .replace(' · L08 p.132，Quiz (b)',' · 平方上界')
    .replaceAll('；','。')
    .replace(/!\[([^\]]+)\]\(([-a-z0-9]+\.svg)\)/g,(_,label,name)=>{
      assert(files.has(name),name);
      art.push(inlineFigure(files.get(name),name,label));
      return 'SHEETFIG'+art.length;
    }).replace(/\]\(([-a-z0-9]+\.svg)\)/g,']('+folder+'$1)');
  return md(src)
    .replace(/<p>SHEETFIG(\d+)<\/p>/g,(_,i)=>art[i-1])
    .replace(/<a href="([^"]+\.svg)">/g,'<a download href="$1">');
}
const anchors=['sheet06','sheet07','sheet08','sheet09','sheet10','machines','pumping'];
const quick=['文法与 CYK','判读 PDA','泵引理','图灵机','对角线','四张状态图','平方上界'];
const questions=['F25-1','F25-2','F25-3','F25-5','F25-7','F25-6','F24-4'];
export function addTheorySheets(c){
  const files=sheets();
  const contents=read('../handbook3130/guide.md').trim().split(/^## /m).slice(1);
  assert.equal(contents.length,anchors.length);
  const nav='<nav class="sheetLinks">'+anchors.map((key,i)=>`<a href="#${key}">${quick[i]}</a>`).join('')+
    `<a download href="${folder}csci3130-cheatsheet.svg">下载 A4 图表 ↓</a></nav>`;
  const blocks=contents.map((part,i)=>{
    const [head,...main]=part.trim().split('\n'), title=head.replace(/<a [^>]+><\/a>/,'');
    return `<article class="topic" id="${anchors[i]}"><h3>${esc(title)}</h3><div class="prose">${body(main.join('\n'),files)}</div>
      <p><a href="#${questions[i]}">试做相近真题 · ${questions[i]} →</a>　<a href="#examples">回到图例目录 ↑</a></p></article>`;
  });
  c.topics.push({id:'examples',title:'构造例题与状态图',body:nav+blocks.join('')});
  for(const ch of c.chapters){
    const i=+ch.lec-6;
    if(i<0||i>4)continue;
    const refs=[i,...(i===1||i===3?[5]:i===2?[6]:[])];
    ch.extra='<nav class="sheetLinks">'+refs.map(j=>`<a href="#${anchors[j]}">${quick[j]} · 完整例题 ↗</a>`).join('')+'</nav>';
  }
  c.style=`.sheetLinks{display:flex;gap:10px 16px;flex-wrap:wrap;line-height:1.7;font-weight:550;padding-block:12px}
  #examples article>h3{font-size:1.26em;margin:0 0 1em}#examples .machineArt svg[role=img]{background:white;max-width:720px;padding:10px}
  #examples .machineArt figcaption,#examples .machineArt .explain{line-height:1.5}
  .prose .machineArt{text-align:left}`;
}
