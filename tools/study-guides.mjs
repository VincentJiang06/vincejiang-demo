// Publish a single full reader per course. The site and the standalone
// /csci3150/ directory share the same rendered question bank.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {BASE} from './study.mjs';
import {routeScript} from './study-bookmarks.mjs';
import {metadata} from './seo.mjs';
import {appearanceStyle,appearanceControl} from './study-appearance.mjs';
import {renderGuide} from './study-final/guides/render.mjs';
import {theory} from './study-final/guides/theory.mjs';
import {ai} from './study-final/guides/ai.mjs';
import {os as operatingSystems} from './study-final/guides/os.mjs';
import {includePapers} from './study-final/guides/algorithms25.mjs';

const read = p => readFileSync(new URL(p,import.meta.url),'utf8');
const init = '<script>'+read('../templates/study-theme.js')+'</script>';
const style = '<style>'+read('./study-final/web.css')+'</style>';
const os = BASE+'final/csci3150/';
const algorithms = BASE+'CSCI3160/final/';
export const guidePaths = {
  CSCI3130:BASE+'final/csci3130/', CSCI3150:os,
  CSCI3160:algorithms, CSCI3230:BASE+'final/csci3230/'
};

function algorithmReader(raw){
  const menu='<nav class="studyReturn" aria-label="课程资源"><a href="/study/">Study</a><a href="'+BASE+'CSCI3160/">课程目录</a></nav>';
  const page=includePapers(raw)
    .replace('<html lang="zh-CN"','<html lang="zh-CN" data-study-reader="csci3160"')
    .replace('</head>',appearanceStyle+style+'<style>'+read('./study-final/guides/algorithms-labs.css')+'</style></head>')
    .replace('</body>',()=>'<script>'+read('./study-final/books/3160/examples.js')+'</script></body>')
    .replace('<aside>','<aside>'+menu)
    .replace(/(<dialog id="sheet"[^>]*><div class="shead">[\s\S]*?<\/div>)/,s=>s+menu)
    .replace("if(name==='L00')", "name=name.replace(/^(L\\d\\d[AB]?)-.*$/,'$1');if(name==='L00')");
  // Client-side mode links also have static destinations for indexers and
  // the offline link verifier. They never duplicate a real section id.
  const anchors=new Set([...page.matchAll(/\sid="([^"\s]+)"/g)].map(m=>m[1]));
  const routes=new Set(['digest','learn','finals','bank','exam','saved','exam-F25',
    ...Array.from(page.matchAll(/href="#((?:recover|analysis|cost|bank|finals|exam)(?:-[a-zA-Z0-9]+)?)"/g),m=>m[1])]);
  const targets=[...routes].filter(id=>!anchors.has(id)).map(id=>'<span id="'+id+'"></span>').join('');
  return page.replace('<div id="chapters">','<div hidden aria-hidden="true">'+targets+'</div><div id="chapters">');
}

function publish(page,course){
  const title=page.match(/<title>([^<]+)<\/title>/)[1];
  const description=page.match(/<meta name="description" content="([^"]*)">/)[1];
  const url='https://vincejiang.com'+guidePaths[course];
  if(/data:image|file:\/\/|\/Users\/|mailto:|原卷影像|<img\b|katex-error/i.test(page))throw Error('Unexpected source material in '+course);
  const head=metadata({title,description,url,image:'https://vincejiang.com/assets/og.png',
    data:{'@context':'https://schema.org','@type':'LearningResource',inLanguage:'zh-CN',name:title,description,url}});
  return routeScript(course,page).replace(/<link rel="canonical" [^>]*>/,'').replace(/<meta name="description" [^>]*>/,head);
}
export function reviewReaders(){
  const raw=read('./study-final/csci3160.html');
  const readers={};
  for(const factory of [theory,operatingSystems,ai]){
    const book=factory();
    const key='CSCI'+book.code;
    readers[key]=publish(renderGuide(book,raw),key);
  }
  readers.CSCI3160=publish(algorithmReader(raw),'CSCI3160');
  return readers;
}

export function writeOsWeb(out,questions,guide){
  const root=join(out,'csci3150');
  for(const name of ['','questions','guide','files','tlb','sync','concurrency']){
    const dest=join(root,name);
    mkdirSync(dest,{recursive:true});
    if(name==='questions'){
      writeFileSync(join(dest,'index.html'),questions.replaceAll('https://vincejiang.com'+os,'https://vincejiang.com/csci3150/questions/'));
      continue;
    }
    const path=name?name+'/':'';
    let html=read('../csci3150/'+path+'index.html');
    if(!name){
      const tile='<a href="./questions/"><small>'+guide.years+'　/　中英解答</small><h3>全题精讲</h3><p>'+guide.past+' 组历年真题与 '+guide.sp+' 道 AI 自编专项，按讲次回看推导。</p>';
      html=html.replace(/<a href="\.\/questions\/"><small>[^<]*<\/small><h3>[^<]*<\/h3><p>[^<]*<\/p>/,tile);
      if(!html.includes(tile))throw Error('Missing OS question guide');
    }
    const nav='<nav class="osWeb" aria-label="复习导航"><a href="/study/">Study</a><a href="'+os+'">3150 全题精讲</a>'+(name?'<a href="/csci3150/">图解目录</a>':'<a href="'+algorithms+'">3160 全题精讲</a>')+appearanceControl+'</nav>';
    html=html.replace('<html lang="zh-CN">','<html lang="zh-CN" data-os-page="'+(name||'home')+'">')
      .replace('<meta charset="utf-8">','<meta charset="utf-8">'+init)
      .replace('</head>',appearanceStyle+style+'</head>')
      .replace(/<a href="\.\.\/" style="[^"]+">CSCI3150　\/　复习目录<\/a>/,'')
      .replace(name==='guide'?'<main>':'<body>',s=>s+nav)
      .replace('个人复习笔记　·　建议用电脑打开','个人复习笔记　·　点图查看细节');
    if(name==='guide'){
      // The atlas renders these labels from its inline data each time a
      // lesson opens. Preserve the original item order and i<lesson>-<n> links.
      html=html.replace(/,"pages":\d+(?=,"items":)/g,'')
        .replace(/,"pg":"[\d、–]+"(?=\})/g,'')
        .replace("课件 '+d.pages+' 页","本讲 '+a.length+' 张图")
        .replace("课件主题 · p. '+x.pg+'","时序推演　'+x.id+'")
        .replace('沿用课件 /foo/bar 的无缓存模型。','打开 /foo/bar，假设没有缓存。')
        .replace('按课件无缓存模型逐项累加，三块正文分别产生三组操作','无缓存时读写 /foo/bar，读后更新访问时间，每次追加都分配新块。')
        .replace('从盘，28 位 LBA = 0x0ABCDEF1，读 4 KiB。每扇区 512 B，数据端口每次传 4 B。以下按课件模型。','在从盘上用 28 位 LBA，从 0x0ABCDEF1 读 4 KiB。每扇区 512 B，数据端口每次传 4 B。')
        .replace('按课件的 PIO 驱动，写命令后按要求送数据，读命令后等设备备好再取数据。命令提交与实际传输分开。','在这条 PIO 路径上，写命令后等 DRQ 置位再发送数据。读命令后等中断，核对状态再取数据。')
        .replace('按课件历史模型，O(1) 用优先级队列，经典 CFS 比虚拟运行时间，','O(1) 按优先级选队列，经典 CFS 比较虚拟运行时间，')
        .replace('课堂简化模型','依次检查三项')
        .replace('用课件的 load、add、store 三步模型，初始 x = 50。下表按列向右读。寄存器 R1 和 R2 各自保存。','初值 x = 50。每次加一分为 load、add、store。按列向右读，T1 用 R1，T2 用 R2。')
        .replace('按课件把每次更新拆成读、算、写，寄存器互不影响。','两线程各自读、算、写。寄存器私有，写回的位置相同。')
        .replace('用课件的带符号计数模型。','本例允许负计数。')
        .replace('e.target===search||list.open','e.target===search||e.target.closest("select")||list.open');
    }
    if(name==='guide'||name==='sync'){
      html=html.replace('按课堂带符号模型。','本例允许负计数。');
      if(/课件|课堂|"pg":|"pages":|d\.pages|x\.pg/.test(html))throw Error('Stale OS diagram reference: '+name);
    }
    if(name==='files')html=html.replace('回到原题','按两个一级算');
    if(name==='files'||name==='tlb'){
      // Only index diagram tabs, regardless of the number of header links.
      html=html.replace('links=[...document.links]', 'links=[...document.querySelectorAll(\'nav:not(.osWeb) a[href^="#"]\')]')
        .replace('links.forEach((a,j)=>a.classList.toggle("on",i===j))',
          'links.forEach((a,j)=>a.classList.toggle("on",i===j));const a=links[i],m=a?.parentElement;if(m&&m.scrollWidth>m.clientWidth)m.scrollLeft=a.offsetLeft-m.clientWidth/2+a.clientWidth/2')
        .replace('e.metaKey||e.altKey','e.metaKey||e.altKey||e.ctrlKey||e.target.closest("select,.osPlate")')
        .replace('cards[current()+(e.key==="ArrowRight"?1:-1)]?.scrollIntoView()',
          'const next=cards[current()+(e.key==="ArrowRight"?1:-1)];if(next){if(location.hash==="#"+next.id)next.scrollIntoView();else location.hash=next.id}');
      if(!html.includes('location.hash=next.id'))throw Error('Missing OS diagram navigation: '+name);
    }
    if(!['','guide'].includes(name)){
      html=html.replace(/<svg\b[\s\S]*?<\/svg>/g,s=>'<div class="osPlate" tabindex="0">'+s+'</div>');
    }
    writeFileSync(join(dest,'index.html'),html);
  }
}
