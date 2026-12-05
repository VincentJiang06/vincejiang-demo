import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {join, relative} from 'node:path';
import {createHash} from 'node:crypto';
import MarkdownIt from 'markdown-it';
import {esc, isRetiredMainPath, publicPagePath} from './seo.mjs';

export const TOPICS = Object.freeze({
  ai: '人工智能与计算', culture: '人文与社会', design: '设计与创作', audio: '声音与音乐',
  tools: '软件与工具', campus: '校园与学习', finance: '经济与金融'
});
const DOMAIN = 'https://vincejiang.com';
const courses = {CSCI3130:'计算理论', CSCI3150:'操作系统', CSCI3160:'算法设计与分析', CSCI3230:'人工智能', GENA2122:'美国文化与历史议题'};
const {unescapeAll:decode} = new MarkdownIt().utils;
const assetVersion = name => createHash('sha256').update(readFileSync(new URL('../assets/'+name, import.meta.url))).digest('hex').slice(0,12);
function attribute(tag, name) {
  const m = tag.match(new RegExp('\\s'+name+'\\s*=\\s*(["\'])([\\s\\S]*?)\\1', 'i'));
  return m ? decode(m[2]) : '';
}
function pageMetadata(file) {
  const raw = readFileSync(file, 'utf8');
  const head = raw.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] || '';
  const metadata = new Map([...head.matchAll(/<meta\b[^>]*>/gi)].map(([tag])=>[attribute(tag,'name'),attribute(tag,'content')]));
  const canonical = [...head.matchAll(/<link\b[^>]*>/gi)].find(([tag])=>attribute(tag,'rel').toLowerCase()==='canonical');
  return {title:decode(head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '').trim(),
    canonical:canonical ? attribute(canonical[0],'href') : '', desc:metadata.get('description') || '',
    noindex:/noindex/i.test(metadata.get('robots') || '')};
}
// Index the generated public pages in registered collections only. Canonical aliases and
// redirect stubs often have descriptive titles but must not become separate results.
function *publishedChildren(outDir, prefix) {
  const base=join(outDir,prefix);
  if (!existsSync(base)) return;
  function *walk(dir) {
    for (const ent of readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true}))) {
      const file=join(dir,ent.name);
      if (ent.isDirectory()) {yield* walk(file);continue;}
      if (!ent.isFile() || !ent.name.endsWith('.html')) continue;
      const route=publicPagePath('/'+relative(outDir,file));
      if (isRetiredMainPath(route)) continue;
      const meta=pageMetadata(file);
      const href=new URL(route,DOMAIN);
      if (!meta.canonical || !meta.title || meta.noindex) continue;
      const canon=new URL(meta.canonical);
      if (canon.origin!==DOMAIN || decodeURI(canon.pathname).normalize()!==decodeURI(href.pathname).normalize()) continue;
      yield {href:canon.pathname,title:meta.title,desc:meta.desc};
    }
  }
  yield* walk(base);
}

function publishedSubdomain(outDir, directory, origin) {
  const file=join(outDir,directory,'sitemap.xml');
  if (!existsSync(file)) return [];
  return [...readFileSync(file,'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(decode(m[1]))).filter(url=>url.origin===origin);
}
function subdomainFile(outDir, dir, url) {
  return join(outDir,dir,decodeURIComponent(url.pathname),url.pathname.endsWith('/')?'index.html':'');
}
function blogTopic(p) {
  if (p.topic && TOPICS[p.topic]) return p.topic;
  const tags=[...p.tags || [],p.title].join(' ');
  if (/agent|人工智能|大模型|claude|codex|skill|AI|评测/i.test(tags)) return 'ai';
  if (/音乐|歌单|耳机|HiFi/i.test(tags)) return 'audio';
  if (/设计|字体|配色/.test(tags)) return 'design';
  if (/文化|社会|历史/.test(tags)) return 'culture';
  return 'tools';
}
function studyGroup(path) {
  const code=path.match(/csci\d{4}|gena\d{4}/i)?.[0].toUpperCase();
  if (/\/(final|midterm|quiz3)\//i.test(path)) return '学习专栏 · 考试与复习';
  if (code) return code+' · '+(courses[code] || '课程');
  return '课程与学期目录';
}
const subgroups = {
  'closed-back-atlas':'耳机测评 · 按型号', 'qoder-training':'Qoder 培训 · 按页'
};
export function collectDirectoryEntries({posts, config, outDir}) {
  const entries=new Map();
  function add(topic, group, item) {
    if (!TOPICS[topic]) throw Error('目录条目缺少有效主题：'+item.title);
    const link=new URL(item.href,DOMAIN);
    if (!['http:','https:'].includes(link.protocol) || (link.origin===DOMAIN && isRetiredMainPath(link.pathname))) return;
    if (!entries.has(link.href)) entries.set(link.href,{topic,group,...item});
  }
  for (const g of config.gallery) {
    add(g.topic,'作品与入口',{title:g.title,href:g.href,desc:g.desc,search:g.badge});
    if (g.href==='/study/' || !g.href.startsWith('/') || isRetiredMainPath(g.href)) continue;
    for (const page of publishedChildren(outDir,g.href)) {
      add(g.topic,subgroups[g.key] || g.title,{title:page.title,href:page.href,search:g.title});
    }
  }
  const published=posts.filter(p=>p.published && !p.draft);
  for (const col of config.collections){
    const members=published.filter(p=>p.collectionKey===col.key);
    if (members.length) add(col.topic || 'culture','研究专辑',{title:col.title,href:'/research/'+col.key+'/',desc:col.homeDesc || col.desc});
  }
  for (const p of published) {
    const col=config.collections.find(c=>c.key===p.collectionKey);
    add(col ? (col.topic || 'culture') : blogTopic(p),col ? (col.kind==='revision'?'研究修订':'研究文章') : '博客文章',
      {title:p.title,href:p.path,desc:p.description,en:p.enPath,enTitle:p.en?.title,search:(p.tags || []).join(' ')});
  }
  for (const w of config.wildSites) add('campus','香港高校 · 友站',{title:w.name,href:w.url,desc:w.desc,search:new URL(w.url).hostname});
  for (const page of publishedChildren(outDir,'study')) {
    const group=studyGroup(page.href);
    const title=page.title.replace(/\s*·\s*Study\s*$/i,'').replace(/^(CSCI\d+|GENA\d+) · \1 /,'$1 ');
    add('campus',group,{href:page.href,title,search:group+' '+decodeURIComponent(page.href).split('/').slice(-1)[0]});
  }
  // Both editions are published from the same registry. Attach English to its Chinese
  // counterpart only if the subdomain sitemap actually lists that language.
  const reactor=publishedSubdomain(outDir,'reactor-study','https://reactor.vincejiang.com');
  const reactorPaths=new Set(reactor.map(u=>u.pathname));
  for (const u of reactor) {
    if (u.pathname.startsWith('/en/') && reactorPaths.has(u.pathname.slice(3))) continue;
    const page=pageMetadata(subdomainFile(outDir,'reactor-study',u));
    const atlas=u.pathname.endsWith('atlas.html');
    const href=atlas ? u.href : '/reading/reactor'+u.pathname;
    const enPath='/en'+u.pathname;
    const en=reactorPaths.has(enPath) ? (atlas ? u.origin : '/reading/reactor')+enPath : '';
    const title=u.pathname==='/'?'REACTOR · 中文阅读版':page.title.replace(/\s*·\s*REACTOR\s*$/i,'');
    add('culture','REACTOR · 测量与社会',{href,title,en,search:'REACTOR 测量反应性',enTitle:en? pageMetadata(subdomainFile(outDir,'reactor-study',new URL(enPath,u.origin))).title : ''});
  }
  const dotRoot=join(outDir,'dots/content/index.json');
  if (existsSync(dotRoot)) {
    const listed=new Set(publishedSubdomain(outDir,'dots','https://dots.vincejiang.com').map(u=>u.pathname));
    add('audio','作品与入口',{title:'Dots · 简报与往期',href:'/reading/dots/',desc:'按期阅读模型动态、港中大资讯、Sophia，以及往期 Hacker News 精读和华语歌单。'});
    const dotsKind={
      music:['audio','Dots · 每周歌单'],
      hn:['ai','Dots · 科技精读'],
      models:['ai','Dots · 模型动态'],
      cuhk:['campus','Dots · CUHK info'],
      politics:['culture','Dots · 蒋中正'],
      sophia:['culture','Dots · Sophia']
    };
    for(const e of JSON.parse(readFileSync(dotRoot,'utf8')).editions){
      const route='/editions/'+encodeURIComponent(e.id)+'/';
      if (e.sample || !listed.has(route)) continue;
      const placed=dotsKind[e.kind];
      if (!placed) throw new Error('Dots 期次缺少目录分类：'+e.kind);
      add(placed[0],placed[1],{title:e.title,href:'/reading/dots'+route,desc:e.intro,search:[e.date,...e.items.map(i=>i.title)].join(' ')});
    }
  }
  return [...entries.values()];
}
function row(item) {
  const fullDesc=item.desc || '';
  const description=fullDesc.length>115?fullDesc.slice(0,114)+'…':fullDesc;
  const external=/^https?:/.test(item.href);
  const host=external ? new URL(item.href).hostname : '';
  const en=item.en ? `<a class="dir-en" hreflang="en" lang="en" href="${esc(item.en)}" aria-label="English · ${esc(item.enTitle || item.title)}">EN</a>` : '';
  return `<li class="dir-row" data-terms="${esc([item.search,item.enTitle].filter(Boolean).join(' '))}"><div><a class="dir-title" href="${esc(item.href)}">${esc(item.title)}${external?'<span class="dir-out" aria-label="外部站点"> ↗</span>':''}</a>${en}</div>${host?`<small class="dir-domain">${esc(host)}</small>`:''}${description?`<p>${esc(description)}</p>`:''}</li>`;
}
export function renderContentDirectory({posts,config,outDir}) {
  const entries=collectDirectoryEntries({posts,config,outDir});
  const topics=Object.entries(TOPICS).map(([id,label])=>({id,label,items:entries.filter(item=>item.topic===id)})).filter(t=>t.items.length);
  const links=topics.map(t=>`<a data-topic="${t.id}" href="#topic-${t.id}">${t.label}<span>${t.items.length}</span></a>`).join('');
  const sections=topics.map(({id,label,items})=>{
    const groups=new Map();
    for(const item of items){if(!groups.has(item.group))groups.set(item.group,[]);groups.get(item.group).push(item);}
    const contents=[...groups].map(([name,list])=>{
      const compact=list.length>12 || name.includes(' · 按');
      const ul='<ul class="dir-rows">'+list.map(row).join('')+'</ul>';
      return compact ? `<details class="dir-group" data-group="${esc(name)}"><summary>${esc(name)} <span>${list.length}</span></summary>${ul}</details>` :
        `<div class="dir-group" data-group="${esc(name)}"><h3>${esc(name)} <span>${list.length}</span></h3>${ul}</div>`;
    }).join('');
    return `<section class="dir-section" data-section="${id}" id="topic-${id}" aria-labelledby="head-${id}"><header><h2 id="head-${id}">${label}</h2><span>${items.length} 项</span></header>${contents}</section>`;
  }).join('');
  return `<main class="wrap directory" id="main"><link rel="stylesheet" href="/assets/content-directory.css?v=${assetVersion('content-directory.css')}"><div class="dir-head"><a class="dir-home" href="/">← 首页</a><h1>内容目录</h1><p>按主题找作品、文章和课程，也可以直接搜索课号、讲次或设备型号。</p></div><div class="dir-layout"><div class="dir-side"><div class="dir-sticky"><div class="dir-tools" hidden><label for="dir-query">搜索目录</label><div class="dir-input"><input id="dir-query" type="search" enterkeyhint="search" placeholder="输入主题、课号、型号…" autocomplete="off"><button type="button" id="dir-clear" hidden>清除</button></div></div><nav class="dir-topics" aria-label="按内容主题"><a data-topic="" href="#main">全部内容<span>${entries.length}</span></a>${links}</nav><p class="dir-status" role="status" aria-live="polite"></p></div></div><div class="dir-results">${sections}<p class="dir-empty" hidden>没有匹配的内容。试试更短的词，或切换到「全部内容」。</p></div></div><script src="/assets/content-directory.js?v=${assetVersion('content-directory.js')}" defer></script></main>`;
}
