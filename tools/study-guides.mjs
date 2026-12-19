// Online edition of the two all-in-one readers. Keep the source of the OS
// question book shared with the standalone /csci3150/ site.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {BASE} from './study.mjs';
import {appearanceStyle,appearanceControl} from './study-appearance.mjs';

const read = p => readFileSync(new URL(p, import.meta.url),'utf8');
const init = '<script>'+read('../templates/study-theme.js')+'</script>';
const final = BASE+'final/';
const os = final+'csci3150/';
const algorithms = BASE+'CSCI3160/final/';
const style = '<style>'+read('./study-final/web.css')+'</style>';

// The printed OS figures use literal presentation colors. Convert them to
// variables at build time, so cloned diagrams also follow the theme.
function osPalette(source) {
  const colors = new Map();
  function token(raw) {
    const hex=raw==='white'?'ffffff':raw==='black'?'000000':raw.slice(1).toLowerCase();
    const rgb=hex.length===3?[...hex].map(x=>x+x).join(''):hex;
    const [r,g,b]=rgb.match(/../g).map(c=>parseInt(c,16));
    const l=.21*r+.72*g+.07*b;
    const name='--os-'+rgb;
    let night;
    if(l>246) night=l>253?'#101c26':'#0c1721';
    else if(l>218) night='rgb('+[r,g,b].map((x,i)=>Math.max(12,Math.round([27,43,56][i]+.52*(x-l)))).join(',')+')';
    else if(l>150) night='rgb('+[r,g,b].map((x,i)=>Math.max(30,Math.round([67,91,107][i]+.68*(x-l)))).join(',')+')';
    else if(r>g*1.3) night=b>g*.85?'#ffb6ac':'#ffcb94';
    else if(b>g*1.35&&r>g*.85) night='#d7c5ff';
    else if(g>r*1.25&&g>b) night='#85ead1';
    else if(b>r*1.45) night='#b4dfff';
    else night=l<70?'#e6f0f5':'#b9cdd9';
    colors.set(name,night);
    return 'var('+name+','+raw+')';
  }
  const css=source.replace(/<style>([\s\S]*?)<\/style>/g,(_,text)=>
    '<style>'+text.replace(/(:[^;{}]*)/g,part=>part.replace(/#(?:[\da-f]{6}|[\da-f]{3})\b|\bwhite\b(?!-)|\bblack\b/gi,token))+'</style>');
  const page=css.replace(/\b(fill|stroke)="(#[0-9a-fA-F]{6}|#fff|white|black)"/g,
    (_,attr,color)=>attr+'="'+token(color)+'"');
  const dark=Array.from(colors,([key,value])=>key+':'+value).join(';');
  return page.replace('</head>','<style>@media screen{html[data-theme=dark]{color-scheme:dark;'+dark+'}}</style></head>');
}

function reader(source,base) {
  const isOS=base===os;
  const links = [
    ['/study/','Study'],
    ...(isOS?[['/csci3150/','3150 图解目录']]:[]),
    [base+'lectures/','分篇阅读'],
    [base+'handbook/','速查手册']
  ];
  const menu='<nav class="studyReturn" aria-label="课程资源">'+links.map(([href,t])=>'<a href="'+href+'">'+t+'</a>').join('')+'</nav>';
  let html=source;
  if(isOS){
    html=osPalette(html)
      .replace('<meta charset="utf-8">','<meta charset="utf-8">'+init)
      .replace(/<section [^>]*id="L(05|11|14|15)"[^>]*>[\s\S]*?<h1[^>]*>[^<]+<\/h1>/g,(heading,n)=>{
        const [route,label]={ '05':['files','文件系统计算'], '11':['tlb','TLB 与多级页表'], '14':['sync','同步机制对照'], '15':['concurrency','并发与死锁'] }[n];
        return heading+'<a class="osRelated" href="/csci3150/'+route+'/">'+label+'图解 ↗</a>';
      })
      .replace('<div class="actions">','<div class="actions">'+appearanceControl)
      .replace('<html lang="zh-CN">','<html lang="zh-CN" data-course="CSCI3150">')
      .replace('<link rel="canonical" href="https://vincejiang.com/csci3150/questions/">','');
  }
  // Old subsection links use lecture-prefixed slugs, while whole lectures
  // and the new reader's own hashes stay in the all-in-one guide.
  const oldLinks='<script>if(/^#L\\d{2}[AB]?-/.test(location.hash))location.replace("'+base+'lectures/"+location.hash);</script>';
  const canonical='<link rel="canonical" href="https://vincejiang.com'+base+'">';
  html=html.replace('<head>','<head>'+oldLinks)
    .replace('</head>',canonical+appearanceStyle+style+'</head>')
    .replace('<aside>','<aside>'+menu)
    .replace(/(<dialog id="sheet"[^>]*><div class="shead">[\s\S]*?<\/div>)/,s=>s+menu);
  // Give JS mode URLs a real target on their corresponding entry links.
  const ids=new Set([...html.matchAll(/\sid="([^"\s]+)"/g)].map(m=>m[1]));
  return html.replace(/<a ([^<>]*?)href="#((?:recover|analysis|cost|bank|finals|exam)(?:-[a-zA-Z0-9]+)?)"/g,(tag,attrs,key)=>{
    if(ids.has(key)||attrs.includes('id='))return tag;
    ids.add(key);
    return '<a id="'+key+'" '+attrs+'href="#'+key+'"';
  });
}

export function reviewReaders(){
  const questions=read('../csci3150/questions/index.html');
  const pages=[questions,read('./study-final/csci3160.html')];
  for(const html of pages)if(/data:image|file:\/\/|\/Users\/|mailto:|原卷影像|<img\b|katex-error/i.test(html))throw Error('Unexpected source material in review reader');
  return {CSCI3150:reader(questions,os),CSCI3160:reader(pages[1],algorithms)};
}

export function writeOsWeb(out,questions){
  const root=join(out,'csci3150');
  for(const name of ['','questions','guide','files','tlb','sync','concurrency']){
    const dest=join(root,name);
    mkdirSync(dest,{recursive:true});
    if(name==='questions'){
      writeFileSync(join(dest,'index.html'),questions.replace('rel="canonical" href="https://vincejiang.com'+os+'"','rel="canonical" href="https://vincejiang.com/csci3150/questions/"'));
      continue;
    }
    const path=name?name+'/':'';
    let html=read('../csci3150/'+path+'index.html');
    const nav='<nav class="osWeb" aria-label="复习导航"><a href="/study/">Study</a><a href="'+os+'">3150 全题精讲</a>'+(name?'<a href="/csci3150/">图解目录</a>':'<a href="'+algorithms+'">3160 全题精讲</a>')+appearanceControl+'</nav>';
    html=html.replace('<html lang="zh-CN">','<html lang="zh-CN" data-os-page="'+(name||'home')+'">')
      .replace('<meta charset="utf-8">','<meta charset="utf-8">'+init)
      .replace('</head>',appearanceStyle+style+'</head>')
      .replace(/<a href="\.\.\/" style="[^"]+">CSCI3150　\/　复习目录<\/a>/,'')
      .replace(name==='guide'?'<main>':'<body>',s=>s+nav)
      .replace('个人复习笔记　·　建议用电脑打开','个人复习笔记　·　点图查看细节');
    if(name==='files'||name==='tlb'){
      // Only index diagram tabs, regardless of the number of header links.
      html=html.replace('links=[...document.links]', 'links=[...document.querySelectorAll(\'nav:not(.osWeb) a[href^="#"]\')]')
        .replace('links.forEach((a,j)=>a.classList.toggle("on",i===j))',
          'links.forEach((a,j)=>a.classList.toggle("on",i===j));const a=links[i],m=a?.parentElement;if(m&&m.scrollWidth>m.clientWidth)m.scrollLeft=a.offsetLeft-m.clientWidth/2+a.clientWidth/2')
        .replace('e.metaKey||e.altKey','e.metaKey||e.altKey||e.target.closest("select,.osPlate")');
    }
    if(!['','guide'].includes(name)){
      html=html.replace(/<svg\b[\s\S]*?<\/svg>/g,s=>'<div class="osPlate" tabindex="0">'+s+'</div>');
    }
    writeFileSync(join(dest,'index.html'),html);
  }
}
