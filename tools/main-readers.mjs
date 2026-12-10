import {copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseHTML} from 'linkedom';
import {esc} from './seo.mjs';
import {editionForwardDocument, formerEditionId} from './dots-build.mjs';

const reactor = 'https://reactor.vincejiang.com';
const dots = 'https://dots.vincejiang.com';
const localReactor = '/reading/reactor';
const localDots = '/reading/dots';

function documentAt(file) {
  return parseHTML(readFileSync(file,'utf8')).document;
}

export function buildMainReaders(out, render) {
  function page(path, options) {
    const file=join(out,path,path.endsWith('/')?'index.html':'');
    mkdirSync(dirname(file),{recursive:true});
    writeFileSync(file,render({...options,path}));
  }
  for (const lang of ['', 'en/']) {
    const en=Boolean(lang);
    const lessons=[];
    for (const file of readdirSync(join(out,'reactor-study',lang,'lesson')).filter(f=>/\.html$/.test(f)).sort()) {
      const doc=documentAt(join(out,'reactor-study',lang,'lesson',file));
      const path='/'+lang+'lesson/'+file, canonical=reactor+path;
      const title=doc.querySelector('h1').textContent.trim();
      const desc=doc.querySelector('.hero .lede')?.textContent.trim() || title;
      const article=doc.querySelector('article.stack');
      if(!article) throw Error('Missing REACTOR lesson body: '+file);
      for(const fig of article.querySelectorAll('figure.module')){
        const name=fig.querySelector('figcaption span:nth-child(2)')?.textContent.trim();
        fig.outerHTML='<p class="reader-lab"><a href="'+canonical+'">'+(en?'Open interactive experiment':'打开互动实验')+(name?' · '+esc(name):'')+' ↗</a></p>';
      }
      for(const s of article.querySelectorAll('script')) s.remove();
      for(const a of article.querySelectorAll('a[href]')) {
        const target=new URL(a.getAttribute('href'),canonical);
        if(target.origin===reactor && /^\/(?:en\/)?lesson\/[^/]+\.html$/.test(target.pathname)) a.setAttribute('href',localReactor+target.pathname+target.search+target.hash);
        else a.setAttribute('href',target.href);
      }
      const id=file.replace(/\.html$/,'');
      const alt=localReactor+'/'+(en?'':'en/')+'lesson/'+file;
      const alternateLink=existsSync(join(out,'reactor-study',en?'':'en','lesson',file)) ? '<a href="'+alt+'" hreflang="'+(en?'zh':'en')+'">'+(en?'中文':'English')+'</a>' : '';
      const controls='<nav class="reader-tools" aria-label="'+(en?'Reading options':'阅读选项')+'"><a href="'+localReactor+'/'+lang+'">'+(en?'Course contents':'课程目录')+'</a>'+alternateLink+'<a href="'+canonical+'">'+(en?'Interactive lesson':'互动原版')+' ↗</a></nav>';
      page(localReactor+path,{title,desc,canonical,lang:en?'en':'zh-CN',main:'<main class="wrap apex-reader">'+controls+'<header><span>REACTOR · '+esc(id)+'</span><h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p></header>'+article.outerHTML+controls+'</main>'});
      lessons.push({id,title,path:localReactor+path});
    }
    const title=en?'REACTOR course reader':'REACTOR 课程阅读室';
    const desc=en?'Read the lessons on measurement, feedback and AI evaluation. Each links to its interactive experiment.':'从排名与测量反应，到 Goodhart 定律和 AI 评测。每一课保留原文、来源和互动实验入口。';
    const list=lessons.map(l=>'<li><a href="'+l.path+'"><small>'+esc(l.id)+'</small> '+esc(l.title)+'</a></li>').join('');
    page(localReactor+'/'+lang,{title,desc,lang:en?'en':'zh-CN',main:'<main class="wrap apex-reader"><nav class="reader-tools"><a href="/explore/">'+(en?'All content':'全站目录')+'</a><a href="'+localReactor+'/'+(en?'':'en/')+'">'+(en?'中文':'English')+'</a><a href="'+reactor+'/'+lang+'atlas.html">'+(en?'Interactive atlas':'互动图谱')+' ↗</a></nav><header><h1>'+title+'</h1><p>'+desc+'</p></header><ul class="reader-index">'+list+'</ul></main>'});
  }
  const editions=JSON.parse(readFileSync(join(out,'dots/content/index.json'),'utf8')).editions.filter(e=>!e.sample);
  for(const edition of editions){
    const path='/editions/'+encodeURIComponent(edition.id)+'/';
    const main=documentAt(join(out,'dots',path,'index.html')).querySelector('main');
    for(const a of main.querySelectorAll('a[href^="/"]')) a.setAttribute('href',new URL(a.getAttribute('href'),dots).href);
    page(localDots+path,{title:edition.title,desc:edition.intro,canonical:dots+path,main:'<main class="wrap apex-reader"><nav class="reader-tools"><a href="'+localDots+'/">Dots 期次目录</a><a href="/explore/">全站目录</a></nav>'+main.innerHTML+'</main>'});
    const former=formerEditionId(edition.id);
    if(former){
     const next=localDots+'/editions/'+encodeURIComponent(edition.id)+'/';
     const file=join(out,'reading','dots','editions',former,'index.html');
     mkdirSync(dirname(file),{recursive:true});
     writeFileSync(file,editionForwardDocument({next,canonical:dots+'/editions/'+encodeURIComponent(edition.id)+'/',title:edition.title}));
    }
  }
  mkdirSync(join(out,'reading','dots'),{recursive:true});
  copyFileSync(fileURLToPath(new URL('../dots/edition-forward.js',import.meta.url)),join(out,'reading','dots','edition-forward.js'));
  const labels={hn:'每日精读',music:'每周歌单',models:'模型动态',cuhk:'CUHK info',suanming:'算命大师'};
  const desc='在主站阅读 groks. 的模型动态、港中大资讯与算命大师，以及往期技术精读和歌单。';
  const index=editions.filter(e=>labels[e.kind]).map(e=>'<li><a href="'+localDots+'/editions/'+encodeURIComponent(e.id)+'/"><small>'+esc(e.date+' · '+labels[e.kind])+'</small> '+esc(e.title)+'</a></li>').join('');
  page(localDots+'/',{title:'groks. 简报与往期',desc,main:'<main class="wrap apex-reader"><nav class="reader-tools"><a href="/explore/">全站目录</a><a href="'+dots+'/">互动版与反馈 ↗</a></nav><header><h1>groks. 简报与往期</h1><p>'+desc+'</p></header><ul class="reader-index">'+index+'</ul></main>'});
}
