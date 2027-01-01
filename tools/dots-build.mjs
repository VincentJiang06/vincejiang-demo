import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {esc,metadata} from './seo.mjs';
import {validate} from './dots-validate.mjs';
import {parseCanvas, plainText, renderModelInfoBody} from './model-info.mjs';
import {renderInline, renderKicker, rumorClass} from '../dots/media.mjs';
const ORIGIN='https://dots.vincejiang.com';
const LABELS={hn:'每日精读',music:'每周歌单',models:'模型动态',cuhk:'CUHK info',suanming:'算命大师'};
const BOARD=['models','suanming','cuhk'];
const INDEX=['models','cuhk','suanming','hn','music'];
const HOME_LEAD='模型动态、港中大资讯与算命大师。往期精读和歌单仍在归档。';
const LOADING='<p class="loading">正在排版本期…</p>';
const NOSCRIPT_FROM='请启用 JavaScript 来浏览简报与反馈。内容原始文件可在';
const NOSCRIPT_TO='完整文章可从上方目录阅读；互动和反馈需要 JavaScript。内容原始文件可在';
const replaceRequired=(html,from,to)=>{if(!html.includes(from))throw new Error('Dots template marker missing: '+from);return html.replace(from,to);};
const editionPath=e=>`/editions/${encodeURIComponent(e.id)}/`;
const latest=(editions,kind)=>editions.filter(e=>e.kind===kind).sort((a,b)=>b.date.localeCompare(a.date))[0];
const inline=(text,kind)=>renderInline(text,{highlight:kind==='models'});
const blocks=(item,kind)=>`<div class="prose">${item.body.map(b=>`${b.heading?`<h3>${esc(b.heading)}</h3>`:''}<p>${inline(b.text,kind)}</p>`).join('')}</div>`;
const sourceList=item=>item.sources.length?`<ul class="sources">${item.sources.map(s=>`<li><a href="${esc(s.url)}" rel="noopener noreferrer">${esc(s.label)}</a></li>`).join('')}</ul>`:'';
const kicker=item=>item.category?renderKicker(item.category):'';
const numberedKicker=(item,n)=>{
 const num=esc(String(n+1).padStart(2,'0'));
 if(!item.category)return `<p class="kicker"><span class="pill">${num}</span></p>`;
 return renderKicker(item.category).replace('<p class="kicker','<p class="kicker').replace('">',`"><span class="pill">${num}</span>`);
};
function suanmingBody(item){
 if(item.body.length>1&&item.body.every(b=>!b.heading))return `<ul class="letter-points">${item.body.map(b=>`<li>${inline(b.text,'suanming')}</li>`).join('')}</ul>`;
 return blocks(item,'suanming');
}
const editionItems=editions=>editions.map(e=>`<li><time datetime="${esc(e.date)}">${esc(e.date)}</time> · ${LABELS[e.kind]} · <a href="${editionPath(e)}">${esc(e.title)}</a><p>${esc(e.intro)}</p></li>`).join('');
function grouped(editions){
 return INDEX.map(kind=>{
  const list=editions.filter(e=>e.kind===kind);
  if(!list.length)return '';
  return `<section class="desk desk-${kind}"><header class="desk-head"><h2>${esc(LABELS[kind])}</h2></header><ul class="edition-index">${editionItems(list)}</ul></section>`;
 }).join('');
}
function datedHead(label, edition){
 const when=edition?`<a class="desk-date" href="${editionPath(edition)}"><time datetime="${esc(edition.date)}">${esc(edition.date)}</time></a>`:'';
 return `<header class="desk-head"><h2>${esc(label)}</h2>${when}</header>`;
}
function modelsStatic(edition){
 const head=datedHead('模型动态',edition);
 if(!edition)return {lead:`<section class="desk desk-models" id="board-models">${head}<p class="desk-empty">这一栏会在有审校后的内容时更新。</p></section>`,rest:''};
 const [lead,...rest]=edition.items;
 const leadHtml=`<section class="desk desk-models" id="board-models">${head}<p><a class="quiet-link model-info-link" href="/model-info">打开完整模型动态档案 →</a></p><p class="dek">${inline(edition.intro,'models')}</p><article class="lead-piece${rumorClass(lead.category)}">${kicker(lead)}<h3><a href="${editionPath(edition)}#${esc(lead.id)}">${esc(lead.title)}</a></h3>${blocks(lead,'models')}${sourceList(lead)}</article></section>`;
 const restHtml=`<div class="model-rest">${rest.map(item=>`<article class="brief${rumorClass(item.category)}">${kicker(item)}<h3><a href="${editionPath(edition)}#${esc(item.id)}">${esc(item.title)}</a></h3>${blocks(item,'models')}${sourceList(item)}</article>`).join('')}${edition.note?`<p class="boundary">${inline(edition.note,'models')}</p>`:''}</div>`;
 return {lead:leadHtml,rest:restHtml};
}
function suanmingStatic(edition, editions){
 const head=datedHead('算命大师',edition);
 if(!edition)return `<section class="desk desk-suanming" id="board-suanming">${head}<p class="desk-empty">这一栏会在有审校后的内容时更新。</p></section>`;
 const older=editions.filter(e=>e.kind==='suanming'&&e.id!==edition.id).sort((a,b)=>b.date.localeCompare(a.date))[0];
 const multi=edition.items.length>1;
 const repeated=edition.items.some(i=>i.body.some(b=>b.text.includes(edition.intro)));
 const letter=edition.items.map((item,i)=>`<li class="gazette-item letter-card"><div class="gazette-top"><span class="gazette-no">${String(i+1).padStart(2,'0')}</span><h3>${esc(item.title)}</h3></div>${multi?suanmingBody(item):item.body.map(b=>`<p class="letter-copy">${inline(b.text,'suanming')}</p>`).join('')}</li>`).join('');
 const prev=older?`<p><a class="quiet-link" href="${editionPath(older)}">${esc(older.date)}</a></p>`:'';
 const dek=multi&&!repeated?`<p class="dek">${inline(edition.intro,'suanming')}</p>`:'';
 return `<section class="desk desk-suanming" id="board-suanming">${head}${dek}<ol class="gazette letters">${letter}</ol>${prev}</section>`;
}
function cuhkStatic(edition){
 const head=datedHead('CUHK info',edition);
 if(!edition)return `<section class="desk desk-cuhk" id="board-cuhk">${head}<p class="desk-empty">这一栏会在有审校后的内容时更新。</p></section>`;
 const items=edition.items.map((item,i)=>`<li class="gazette-item"><div class="gazette-top"><span class="gazette-no">${String(i+1).padStart(2,'0')}</span><h3><a href="${editionPath(edition)}#${esc(item.id)}">${esc(item.title)}</a></h3></div>${kicker(item)}${blocks(item,'cuhk')}${sourceList(item)}</li>`).join('');
 return `<section class="desk desk-cuhk" id="board-cuhk">${head}<p class="dek">${inline(edition.intro,'cuhk')}</p><ol class="gazette">${items}</ol>${edition.note?`<p class="boundary">${inline(edition.note,'cuhk')}</p>`:''}</section>`;
}
function archiveStrip(editions){
 const hn=latest(editions,'hn'), music=latest(editions,'music');
 const bits=['往期精读与歌单仍在归档'];
 if(hn)bits.push(`<a href="${editionPath(hn)}">${esc(hn.date)} 精读</a>`);
 if(music)bits.push(`<a href="${editionPath(music)}">${esc(music.date)} 歌单</a>`);
 bits.push('<a href="/editions/">全部文章</a>');
 return `<p class="archive-strip">${bits.join(' · ')}</p>`;
}
function homeStatic(editions){
 const dates=BOARD.map(kind=>latest(editions,kind)?.date).filter(Boolean).sort();
 const issue=dates[dates.length-1]||'';
 const title=issue?`<time datetime="${esc(issue)}">${esc(issue)}</time>`:'groks.';
 const models=modelsStatic(latest(editions,'models'));
 return `<div class="issue"><header class="issue-head"><p class="eyebrow">公开简报 · 香港</p><h1>${title}</h1><p class="dek">${esc(HOME_LEAD)}</p><p><a class="quiet-link" href="/model-info">完整模型动态档案</a></p></header>${models.lead}${models.rest}${suanmingStatic(latest(editions,'suanming'),editions)}${cuhkStatic(latest(editions,'cuhk'))}${archiveStrip(editions)}</div>`;
}
function shell(title,description,url,body,data,wide){
 return `<!doctype html><html lang="zh-Hans"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)"><title>${esc(title)} · groks.</title>${metadata({title:title+' · groks.',description,url,data})}<link rel="icon" href="/groks.svg"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/reading.css"></head><body><a class="skip" href="#content">跳到内容</a><header class="masthead"><a class="brand" href="/" aria-label="groks. 首页"><img src="/groks.svg" alt="" width="45" height="45"><span>groks<span class="brand-dot">.</span></span></a><nav aria-label="主导航"><a href="/">首页</a><a href="/model-info/">完整档案</a><a href="/editions/">往期</a><a href="/#privacy">关于与隐私</a></nav></header><main id="content" class="static-reading${wide?' static-wide':''}" tabindex="-1">${body}</main><footer class="colophon"><a class="brand" href="/"><span>groks<span class="brand-dot">.</span></span></a><span>模型动态、港中大资讯与算命大师。往期精读和歌单仍在归档。</span><a href="/editions/">全部期次</a></footer></body></html>`;
}
export function buildDots(dir){
 const data=JSON.parse(readFileSync(join(dir,'content/index.json'),'utf8'));validate(data);
 const editions=data.editions.filter(e=>!e.sample&&LABELS[e.kind]);
 const write=(p,s)=>{mkdirSync(join(dir,p),{recursive:true});writeFileSync(join(dir,p,'index.html'),s);};
 for(const e of editions){
  const url=ORIGIN+editionPath(e);
  const label=LABELS[e.kind];
  const repeated=e.kind==='suanming'&&e.items.some(i=>i.body.some(b=>b.text.includes(e.intro)));
  const body=`<p class="eyebrow">${esc(label)} · <time datetime="${esc(e.date)}">${esc(e.date)}</time>（香港时间）</p><h1>${esc(e.title)}</h1>${repeated?'':`<p class="dek">${inline(e.intro,e.kind)}</p>`}${e.note?`<p class="boundary">${inline(e.note,e.kind)}</p>`:''}<p><a class="quiet-link" href="/#edition/${encodeURIComponent(e.id)}">打开互动版与反馈</a></p>${e.items.length>1?`<nav class="toc" aria-label="本期目录"><ol>${e.items.map(i=>`<li><a href="#${esc(i.id)}">${esc(i.title)}</a></li>`).join('')}</ol></nav>`:''}${e.items.map((i,n)=>`<article class="piece${e.kind==='suanming'?' letter':''}${e.kind==='suanming'&&e.items.length>1?' letter-structured':''}${rumorClass(i.category)}" id="${esc(i.id)}">${e.kind==='suanming'?'':numberedKicker(i,n)}<h2>${esc(i.title)}</h2>${i.artist?`<p class="byline">${esc(i.artist)} · ${esc(i.album||'')} · 发行 ${esc(i.releaseDate||'')}</p>`:''}${i.preview?`<p class="dek">${inline(i.preview,e.kind)}</p>`:''}${e.kind==='suanming'&&e.items.length>1?suanmingBody(i):blocks(i,e.kind)}${i.takeaway?`<p class="takeaway">${inline(i.takeaway,e.kind)}</p>`:''}${sourceList(i)}</article>`).join('')}`;
  write('editions/'+e.id,shell(e.title,e.intro,url,body,{'@context':'https://schema.org','@type':'CollectionPage',name:e.title,description:e.intro,url,inLanguage:'zh-Hans',datePublished:e.date,hasPart:e.items.map(i=>({'@type':'CreativeWork',name:i.title,url:url+'#'+i.id,citation:i.sources.map(s=>s.url)}))}));
 }
 const desc='已发布的模型动态、港中大资讯与算命大师，以及往期每日精读与每周歌单。每期保留正文、香港日期与允许公开的来源。';
 write('editions',shell('往期',desc,ORIGIN+'/editions/',`<header class="issue-head"><p class="eyebrow">归档</p><h1>往期</h1><p class="dek">${esc(desc)}</p></header><div class="edition-groups">${grouped(editions)}</div>`,{'@context':'https://schema.org','@type':'CollectionPage',name:'groks. 往期',url:ORIGIN+'/editions/'},true));
 let home=readFileSync(join(dir,'index.html'),'utf8');
 home=replaceRequired(home,LOADING,homeStatic(editions));
 home=replaceRequired(home,'</head>',`<meta property="og:title" content="groks."><meta property="og:description" content="${esc(HOME_LEAD)}"><meta property="og:url" content="${ORIGIN}/"><meta property="og:type" content="website"><meta name="twitter:card" content="summary"></head>`);
 home=replaceRequired(home,'<a href="#privacy">关于与隐私</a>','<a href="/editions/">文章目录</a><a href="#privacy">关于与隐私</a>');
 home=replaceRequired(home,NOSCRIPT_FROM,NOSCRIPT_TO);
 writeFileSync(join(dir,'index.html'),home);
 const canvas=parseCanvas();
 const modelDesc=plainText(canvas.summary).slice(0,180);
 write('model-info',shell(canvas.title,modelDesc,ORIGIN+'/model-info/',renderModelInfoBody(canvas),{'@context':'https://schema.org','@type':'CollectionPage',name:canvas.title,description:modelDesc,url:ORIGIN+'/model-info/',inLanguage:'zh-Hans'},true));
 writeFileSync(join(dir,'robots.txt'),`User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);
 const urls=[ORIGIN+'/',ORIGIN+'/model-info/',ORIGIN+'/editions/',...editions.map(e=>ORIGIN+editionPath(e))];
 writeFileSync(join(dir,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u=>`<url><loc>${esc(u)}</loc></url>`).join('')}</urlset>\n`);
}
