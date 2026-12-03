#!/usr/bin/env node
// build-site.mjs —— vincejiang.com 静态站生成器(容器构建阶段跑,不碰 git)。
//   node build-site.mjs --out <dir>   # 全量构建到 <dir>
//   node build-site.mjs --check       # 只校验不产出(CI check job / 本地预检)
//
// 职责(SPEC/runbook §3.3):
//   1) 原样拷贝静态内容目录(demo 等),剔除基础设施/元文件;
//   2) 按 manifest 渲染已发布文章 → /blog/<slug>/ 或 /research/<collection>/<slug>/(+ 机读 index.md);
//      collection 分组(posts/<group>/<slug>.md)走 /research/<group>/<slug>/;中英双语走 <slug>.en.md 兄弟文件,
//      配对进主文并额外产出 /en/ 子页(英文页不进任何列表,首页/索引/RSS 只收中文主页)。
//   3) 生成 /blog/ 索引、/research/ 索引、各 collection 落地页、/blog/feed.xml(RSS);
//   4) 生成全站 sitemap.xml(lastmod 用真实 git 日期,来自 manifest);
//   5) 生成 llms.txt;6) 首页注入最新 N 篇 + 友链 + Research;7) 生成 /gallery/。
// 发布判定 = manifest(git 历史含「发布」)∧ 非 draft;日期优先 frontmatter,否则用 manifest 的 git 日期。
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, cpSync, existsSync, statSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import matter from 'gray-matter';
import MarkdownIt from 'markdown-it';
import anchor from 'markdown-it-anchor';
import hljs from 'highlight.js';
import { renderPaper } from './paper.mjs';
import { buildStudy } from './study-build.mjs';
import { versionDotsAssets } from './dots-assets.mjs';
import { buildDots } from './dots-build.mjs';
import { enrichStaticPages } from './static-seo.mjs';
import { publicPagePath, isRetiredMainPath } from './seo.mjs';

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const TPL = join(ROOT, 'templates');
const POSTS = join(ROOT, 'posts');

// ---- 参数 ----
const args = process.argv.slice(2);
const CHECK = args.includes('--check');
const outIdx = args.indexOf('--out');
const OUT = outIdx >= 0 ? args[outIdx + 1] : join(ROOT, 'site');
const LATEST_N = 4;   // 首页最新文章:两列卡取偶数,行齐

// ---- 站点常量 ----
const SITE = {
  name: 'Vince Jiang', url: 'https://vincejiang.com', lang: 'zh-CN',
  tagline: '小蒋的个人站 —— 博客杂谈、作品集,以及六个香港高校「非官方」野史站的入口。',
  author: 'Vince Jiang', github: 'https://github.com/VincentJiang06',
  image: 'https://vincejiang.com/assets/og.png',   // 1200x630 社交分享大图(favicon 当 OG 图=分享出去只有小图标)
};
const RESEARCH_PATH = '/research/';
const NAV_ITEMS = [
  { key: 'home', label: '首页', href: '/' },
  { key: 'blog', label: 'Blog', href: '/blog/' },
  { key: 'research', label: 'Research', href: RESEARCH_PATH },
  { key: 'gallery', label: 'Gallery', href: '/gallery/' },
  { key: 'study', label: 'Study', href: '/study/' },
  { key: 'cus', label: 'CU排课', href: 'https://cus.vincejiang.com', external: true },
];

// ---- 载入模板/配置/manifest ----
const BASE = readFileSync(join(TPL, 'base.html'), 'utf8');
const CSS = readFileSync(join(TPL, 'site.css'), 'utf8');
const CONFIG = JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8'));
const COLLECTIONS = Array.isArray(CONFIG.collections) ? CONFIG.collections : [];
const collectionOf = group => COLLECTIONS.find(c => c.key === group) || null;
const collectionPath = key => `${RESEARCH_PATH}${key}/`;
const postPath = (group, slug) => collectionOf(group) ? `${collectionPath(group)}${slug}/` : (group ? `/blog/${group}/${slug}/` : `/blog/${slug}/`);
const listOf = value => Array.isArray(value) ? value : (value == null ? [] : [value]);
const hasCollectionPosts = (posts, key) => posts.some(p => p.collectionKey === key);
const collectionPostCount = (posts, key) => posts.filter(p => p.collectionKey === key).length;
function revisionCollectionsFor(coll) {
  const keys = new Set(listOf(coll.revisedBy));
  for (const c of COLLECTIONS) {
    if (c.key === coll.key) continue;
    if (c.kind === 'revision' && listOf(c.revisionOf).includes(coll.key)) keys.add(c.key);
  }
  return [...keys].map(collectionOf).filter(Boolean);
}
function researchPairs(posts) {
  return COLLECTIONS
    .filter(c => hasCollectionPosts(posts, c.key) && c.kind !== 'revision' && listOf(c.revisionOf).length === 0)
    .map(c => ({ primary: c, revisions: revisionCollectionsFor(c).filter(r => hasCollectionPosts(posts, r.key)) }));
}
let MANIFEST = null;
const manifestPath = join(ROOT, 'posts-manifest.json');
if (existsSync(manifestPath)) MANIFEST = JSON.parse(readFileSync(manifestPath, 'utf8'));

const warnings = [], errors = [];
const warn = m => warnings.push(m);
const err = m => errors.push(m);

// ---- markdown ----
const md = new MarkdownIt({
  html: true, linkify: true, breaks: false,
  highlight(str, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try { return '<pre class="hljs"><code>' + hljs.highlight(str, { language: lang, ignoreIllegal: true }).value + '</code></pre>'; } catch {}
    }
    return '<pre class="hljs"><code>' + md.utils.escapeHtml(str) + '</code></pre>';
  },
});
md.use(anchor, { level: [2, 3], permalink: anchor.permalink.linkInsideHeader({ symbol: '#', class: 'anchor', placement: 'after' }) });
// 表格包滚动容器:卡片样式画在 .tblwrap 上,table 保持 display:table 才能撑满卡片
// (直接给 table 设 display:block 会让内容表格盒收缩、背景却全宽,表格挤在卡片左侧)
md.renderer.rules.table_open = () => '<div class="tblwrap"><table>\n';
md.renderer.rules.table_close = () => '</table></div>\n';

// ---- 工具 ----
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fill = (tpl, map) => { let o = tpl; for (const [k, v] of Object.entries(map)) o = o.split('{{' + k + '}}').join(v); return o; };
const dOnly = iso => (iso ? String(iso).slice(0, 10) : '');
const maxDate = (...dates) => {
  const xs = dates.filter(Boolean).sort();
  return xs[xs.length - 1] || today();
};
// YAML 会把无引号的 date: 2026-07-03 解析成 Date 对象;统一规整成 'YYYY-MM-DD' 字符串
const fmDate = v => (v == null ? null : v instanceof Date ? v.toISOString().slice(0, 10) : String(v).slice(0, 10));
const rfc822 = iso => new Date(iso || Date.now()).toUTCString();
const today = () => new Date().toISOString().slice(0, 10);
function plain(mdText) {
  return mdText.replace(/^---[\s\S]*?---/, '').replace(/```[\s\S]*?```/g, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[#>*`_~-]/g, '').replace(/\s+/g, ' ').trim();
}

// ---- <head> 生成(每页 MUST:title/canonical/desc/OG/twitter/robots/theme + JSON-LD)----
function headHtml({ type = 'website', path = '/', title, desc, image = SITE.image, jsonld = [], locale = 'zh_CN', robots = 'index, follow, max-image-preview:large' }) {
  const url = SITE.url + path;
  const ld = jsonld.length ? `<script type="application/ld+json">${JSON.stringify(jsonld.length === 1 ? jsonld[0] : jsonld).replace(/</g, '\\u003c')}</script>` : '';
  return [
    `<meta name="description" content="${esc(desc)}">`,
    `<meta name="robots" content="${robots}">`,
    `<meta name="theme-color" content="#5b5bd6">`,
    `<meta name="author" content="${esc(SITE.author)}">`,
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:type" content="${type}">`,
    `<meta property="og:site_name" content="vincejiang.com">`,
    `<meta property="og:locale" content="${locale}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:image" content="${image}">`,
    `<meta name="twitter:card" content="summary">`,
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(desc)}">`,
    `<meta name="twitter:image" content="${image}">`,
    ld,
  ].join('\n');
}
function navHtml(active) {
  // 外链项(external:true)不参与 active 高亮判断,且需 target/rel 防 tabnabbing;不进 sitemap(sitemap 另由 buildSitemap 独立生成,不遍历 NAV_ITEMS)
  const items = NAV_ITEMS.map(i => {
    const cls = `item${!i.external && i.key === active ? ' active' : ''}`;
    const attr = i.external ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a class="${cls}" href="${i.href}"${attr}>${i.label}</a>`;
  }).join('\n');
  return `<nav class="nav"><div class="in"><a class="brand" href="/">Vince Jiang</a>${items}<button class="toggle" id="theme-toggle" title="切换明暗模式">☾</button></div></nav>`;
}
function footHtml() {
  const y = new Date().getFullYear();
  return `<footer class="foot"><span>© ${y} Vince Jiang</span><a href="${SITE.github}" rel="me">GitHub</a><a href="/blog/feed.xml">RSS</a></footer>`;
}
function pageHtml({ lang = SITE.lang, active = '', head, main, chrome = true }) {
  return fill(BASE, { LANG: lang, TITLE: head.titleFull, HEAD: head.html, CSS, NAV: chrome ? navHtml(active) : '', MAIN: main, FOOTER: chrome ? footHtml() : '' });
}
const personLd = { '@type': 'Person', name: SITE.author, url: SITE.url + '/', sameAs: [SITE.github] };
const backLabel = l => (l && l.startsWith('en') ? '← Back' : '← 返回');

// ---- 双语 / 系列 通用片段 ----
// 语言切换器:两端各一,当前语言加粗、另一语言给链接。英文页不进列表,故只在有 en 时出现。
function langSwitchHtml(p, isEn) {
  if (!p.en) return '';
  const zh = isEn ? `<a href="${p.path}" hreflang="${p.lang}">中文</a>` : `<b>中文</b>`;
  const en = isEn ? `<b>English</b>` : `<a href="${p.enPath}" hreflang="en">English</a>`;
  return `<span class="langsw" aria-label="language">${zh}<i>·</i>${en}</span>`;
}
function hreflangHtml(p) {
  if (!p.en) return '';
  return '\n' + [
    `<link rel="alternate" hreflang="${p.lang}" href="${SITE.url}${p.path}">`,
    `<link rel="alternate" hreflang="en" href="${SITE.url}${p.enPath}">`,
    `<link rel="alternate" hreflang="x-default" href="${SITE.url}${p.path}">`,
  ].join('\n');
}
// 系列上/下篇(同语言);q 为相邻 post 对象
function prevNextHtml(p, isEn) {
  if (!p.prev && !p.next) return '';
  const cell = (q, dir) => {
    if (!q) return `<span class="pn-empty"></span>`;
    const href = isEn ? (q.enPath || q.path) : q.path;
    const t = isEn ? (q.paper?.title_en || q.en?.title || q.title) : q.title;
    const lbl = dir === 'prev' ? (isEn ? '← Previous' : '← 上一篇') : (isEn ? 'Next →' : '下一篇 →');
    return `<a class="pn-${dir}" href="${href}"><span class="pn-lbl">${lbl}</span><span class="pn-t">${esc(t)}</span></a>`;
  };
  return `<nav class="prevnext" aria-label="series">${cell(p.prev, 'prev')}${cell(p.next, 'next')}</nav>`;
}

// ---- 读取文章 ----
function findMd(dir) {
  let out = [];
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out = out.concat(findMd(p));
    else if (e.isFile() && e.name.endsWith('.md')) out.push(p);
  }
  return out;
}
// 从绝对路径推出 {group, slug, isDir, isEn}
//   posts/<slug>.md | posts/<slug>/index.md | posts/<group>/<slug>.md | posts/<group>/<slug>/index.md
//   翻译:同名 <slug>.en.md 或 <dir>/index.en.md
function relInfo(abs) {
  const base = basename(abs);
  const dir = dirname(abs);
  const relDir = dir === POSTS ? '' : dir.slice(POSTS.length + 1);
  const isEn = /\.en\.md$/.test(base);
  let group, slug, isDir;
  if (base === 'index.md' || base === 'index.en.md') {
    isDir = true;
    const parts = relDir ? relDir.split('/') : [];
    slug = parts.pop() || '';
    group = parts.join('/');
  } else {
    isDir = false;
    group = relDir;
    slug = base.replace(/\.en\.md$/, '').replace(/\.md$/, '');
  }
  return { group, slug, isDir, isEn };
}
function parseMd(abs) { const g = matter(readFileSync(abs, 'utf8')); return { fm: g.data, body: g.content }; }

function loadPosts() {
  const posts = [];
  const seen = new Map();
  const files = findMd(POSTS).map(abs => ({ abs, ...relInfo(abs) }));
  // 先收英文翻译,按 group/slug 归档
  const ens = new Map();
  for (const f of files) {
    if (!f.isEn) continue;
    try { const p = parseMd(f.abs); ens.set(`${f.group}/${f.slug}`, { ...f, ...p }); }
    catch (e) { err(`frontmatter 解析失败: ${f.abs.slice(ROOT.length + 1)} — ${e.message}`); }
  }
  // 再收中文主文件,配对英文
  for (const f of files) {
    if (f.isEn) continue;
    const rel = f.abs.slice(ROOT.length + 1);
    let fm, body;
    try { const p = parseMd(f.abs); fm = p.fm; body = p.body; }
    catch (e) { err(`frontmatter 解析失败: ${rel} — ${e.message}`); continue; }
    const group = fm.group != null ? String(fm.group) : f.group;   // frontmatter 可覆盖目录分组
    const slug = f.slug;
    const key = `${group}/${slug}`;
    if (!fm.title) warn(`缺 title: ${rel}`);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) warn(`slug 非 kebab-case: ${slug}`);
    if (group && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(group)) warn(`group 非 kebab-case: ${group}`);
    if (seen.has(key)) { err(`路径重复: ${key}(${rel} 与 ${seen.get(key)})`); continue; }
    seen.set(key, rel);

    const m = MANIFEST?.posts?.[rel];
    const gitPublished = MANIFEST ? !!m?.published : true;   // 无 manifest(本地):非 draft 即视为已发布
    const published = gitPublished && fm.draft !== true;
    const date = fmDate(fm.date) || (m?.firstPublish ? dOnly(m.firstPublish) : today());
    const updated = fmDate(fm.updated) || (m?.lastPublish ? dOnly(m.lastPublish) : date);
    const description = fm.description || (fm.paper?.abstract ? String(fm.paper.abstract).slice(0, 120) : plain(body).slice(0, 120));
    const path = postPath(group, slug);

    // 配对英文翻译(英文文件只提供 title/description/body;论文元数据一律从中文 frontmatter.paper 取,含 *_en)
    const ef = ens.get(key);
    let en = null;
    if (ef) {
      const eb = ef.body;
      en = {
        title: ef.fm.title || fm.paper?.title_en || fm.title,
        description: ef.fm.description || (fm.paper?.abstract_en ? String(fm.paper.abstract_en).slice(0, 120) : plain(eb).slice(0, 120)),
        body: eb, rel: ef.abs.slice(ROOT.length + 1), abs: ef.abs, isDir: ef.isDir, srcDir: ef.isDir ? dirname(ef.abs) : null,
      };
      ens.delete(key);
    }

    posts.push({
      group, slug, rel, abs: f.abs, isDir: f.isDir, srcDir: f.isDir ? dirname(f.abs) : null,
      path, enPath: en ? path + 'en/' : null,
      title: fm.title || slug, description, tags: fm.tags || [], lang: fm.lang || SITE.lang,
      date, updated, cover: fm.cover || null, draft: fm.draft === true, published, body,
      layout: fm.layout === 'paper' ? 'paper' : 'post', paper: fm.paper || null,
      en, collectionKey: collectionOf(group) ? group : null, card: fm.card || null,
      prev: null, next: null,
    });
  }
  for (const [k, v] of ens) warn(`翻译无主文件: ${v.abs.slice(ROOT.length + 1)}(缺 ${k} 的中文主文件)`);

  // 系列上/下篇(按 collection.order;仅已发布成员参与)
  for (const coll of COLLECTIONS) {
    const order = coll.order || [];
    const members = posts.filter(p => p.collectionKey === coll.key && p.published)
      .sort((a, b) => (order.indexOf(a.slug) - order.indexOf(b.slug)));
    members.forEach((p, i) => { p.prev = members[i - 1] || null; p.next = members[i + 1] || null; });
  }

  posts.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return posts;
}

// 论文模板(layout: paper)渲染上下文;渲染逻辑在 paper.mjs,规格见 templates/PAPER-SPEC.md
const paperCtx = () => ({ SITE, headHtml, personLd, esc, warn, langSwitchHtml, hreflangHtml, prevNextHtml, backLabel, collectionOf, collectionPath });

// ---- 渲染单篇博客(post);isEn=true 时渲染英文子页 ----
function renderPost(p, isEn = false) {
  const src = isEn ? p.en : p;
  const lang = isEn ? 'en' : p.lang;
  const path = isEn ? p.enPath : p.path;
  const bodyHtml = md.render(src.body);
  const coll = p.collectionKey ? collectionOf(p.collectionKey) : null;
  const breadcrumb = {
    '@type': 'BreadcrumbList', itemListElement: coll ? [
      { '@type': 'ListItem', position: 1, name: '首页', item: SITE.url + '/' },
      { '@type': 'ListItem', position: 2, name: 'Research', item: SITE.url + RESEARCH_PATH },
      { '@type': 'ListItem', position: 3, name: coll.title, item: SITE.url + collectionPath(coll.key) },
      { '@type': 'ListItem', position: 4, name: src.title, item: SITE.url + path },
    ] : [
      { '@type': 'ListItem', position: 1, name: '首页', item: SITE.url + '/' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: SITE.url + '/blog/' },
      { '@type': 'ListItem', position: 3, name: src.title, item: SITE.url + path },
    ],
  };
  const blogPosting = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: src.title, description: src.description,
    datePublished: p.date, dateModified: p.updated, inLanguage: lang,
    mainEntityOfPage: SITE.url + path, author: personLd, publisher: personLd,
    ...(p.cover ? { image: SITE.url + p.path + p.cover.replace(/^\.?\//, '') } : {}),
  };
  const head = {
    titleFull: `${src.title} · ${SITE.name}`,
    html: headHtml({ type: 'article', path, title: src.title, desc: src.description, locale: isEn ? 'en_US' : 'zh_CN', jsonld: [blogPosting, { '@context': 'https://schema.org', ...breadcrumb }] })
      + hreflangHtml(p),
  };
  const tags = p.tags.length ? `<span>${p.tags.map(t => `<a class="tag" href="/blog/#tag-${esc(t)}">${esc(t)}</a>`).join('')}</span>` : '';
  const upd = p.updated !== p.date ? ` · ${isEn ? 'updated' : '更新'} ${p.updated}` : '';
  const main = `<main class="wrap"><article class="article">
<div class="head"><h1>${esc(src.title)}</h1><div class="meta"><time datetime="${p.date}">${p.date}</time>${upd}${tags}${langSwitchHtml(p, isEn)}</div></div>
<div class="prose">${bodyHtml}</div>
${prevNextHtml(p, isEn)}
<a class="backlink" href="${p.collectionKey ? collectionPath(p.collectionKey) : '/blog/'}">${isEn ? '← Back' : '← 返回'}</a>
</article></main>`;
  return pageHtml({ lang, active: p.collectionKey ? 'research' : 'blog', head, main });
}

// ---- 页面:collection 落地页 / blog 索引 / 首页 / gallery ----
function renderCollection(coll, posts) {
  const order = coll.order || [];
  const members = posts.filter(p => p.collectionKey === coll.key)
    .sort((a, b) => (order.indexOf(a.slug) - order.indexOf(b.slug)));
  const path = collectionPath(coll.key);
  const isRev = coll.kind === 'revision';
  // 与 gallery 同版式(两列色条卡);hue = collection 语义色
  const items = members.map(p => {
    const tldr = p.card === 'tldr';
    const badge = tldr ? `<span class="tag tldr">TL;DR · 先读这篇</span>`
      : (p.layout === 'paper' ? `<span class="tag paper">论文</span>` : `<span class="tag">评述</span>`);
    return postCard(p, { hue: isRev ? 32 : 245, tagHtml: badge, extraCls: tldr ? 'is-tldr' : '' });
  }).join('\n');
  const list = members.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.title, url: SITE.url + p.path }));
  const revOf = coll.revisionOf ? collectionOf(coll.revisionOf) : null;
  const revBy = coll.revisedBy ? collectionOf(coll.revisedBy) : null;
  const cross = revOf ? `<a class="crosslink rev" href="${collectionPath(revOf.key)}">← 本专辑是对《${esc(revOf.title)}》的评述与复盘</a>`
    : revBy ? `<a class="crosslink" href="${collectionPath(revBy.key)}">📝 这套论文的评述与复盘 → ${esc(revBy.title)}</a>` : '';
  const heroTag = isRev ? '<span class="rev-tag">修订 · REVISION</span>' : '<span class="paper-tag">论文正文 · RESEARCH</span>';
  // GEO:把各篇作为系列组成部分(含摘要),让 AI 从一页拿到全部摘要
  const hasPart = members.map(m => {
    const isP = m.layout === 'paper', mp = m.paper || {};
    return { '@type': isP ? 'ScholarlyArticle' : 'Article', headline: m.title, url: SITE.url + m.path,
      ...(isP && mp.abstract ? { abstract: mp.abstract } : { description: m.description }),
      ...(isP && mp.keywords ? { keywords: Array.isArray(mp.keywords) ? mp.keywords.join(', ') : mp.keywords } : {}),
      inLanguage: m.lang, datePublished: m.date, author: personLd };
  });
  const collKw = [...new Set(members.flatMap(m => Array.isArray(m.paper?.keywords) ? m.paper.keywords : []))].slice(0, 12);
  const crumbs = [{ '@type': 'ListItem', position: 1, name: '首页', item: SITE.url + '/' }];
  crumbs.push({ '@type': 'ListItem', position: 2, name: 'Research', item: SITE.url + RESEARCH_PATH });
  if (isRev && revOf) crumbs.push({ '@type': 'ListItem', position: 3, name: revOf.title, item: SITE.url + collectionPath(revOf.key) });
  crumbs.push({ '@type': 'ListItem', position: isRev && revOf ? 4 : 3, name: coll.title, item: SITE.url + path });
  const head = {
    titleFull: `${coll.title} · ${SITE.name}`,
    html: headHtml({ path, title: coll.title, desc: coll.desc, jsonld: [
      { '@context': 'https://schema.org', '@type': ['CollectionPage', 'CreativeWorkSeries'], name: coll.title, url: SITE.url + path, description: coll.desc, author: personLd, inLanguage: 'zh-CN',
        ...(collKw.length ? { keywords: collKw.join(', ') } : {}),
        isPartOf: { '@type': 'CreativeWorkSeries', name: 'Research', url: SITE.url + RESEARCH_PATH },
        hasPart, mainEntity: { '@type': 'ItemList', itemListElement: list } },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs },
    ] }),
  };
  const main = `<main class="wrap"><div class="hero${isRev ? ' rev' : ' research'}">${heroTag}<h1>${esc(coll.title)}</h1><p>${esc(coll.desc)}</p>${coll.note ? `<p class="note">${esc(coll.note)}</p>` : ''}${cross}</div>
<div class="grid c2 projects">${items || '<p class="note">敬请期待。</p>'}</div>
<a class="backlink" href="/">← 返回首页</a></main>`;
  return pageHtml({ active: 'research', head, main });
}
// Research collection 卡:与作品卡同构(色条卡),语义色 = 论文 245 靛 / Revision 32 琥珀
function researchCollectionCard(c, posts, role, { compact = false } = {}) {
  const count = collectionPostCount(posts, c.key);
  const isRevision = role === 'revision';
  const label = isRevision ? 'Revision' : '论文正文';
  const meta = isRevision ? `修订复盘 · ${count} 篇` : `Research · ${count} 篇`;
  const title = isRevision ? c.title : '论文正文';
  const desc = compact ? (c.homeCardDesc || c.homeDesc || c.desc) : c.desc;
  return `<a class="proj card research-card" style="--hue:${isRevision ? 32 : 245}" href="${collectionPath(c.key)}"><span class="proj-bar" aria-hidden="true"></span><span class="proj-body"><span class="t">${esc(title)}</span><span class="d">${esc(desc)}</span><span class="meta"><span class="tag ${isRevision ? 'rev-role' : 'paper-role'}">${label}</span><span>${meta}</span></span></span></a>`;
}
function missingRevisionCard() {
  return `<div class="proj card research-card missing neutral"><span class="proj-bar" aria-hidden="true"></span><span class="proj-body"><span class="t">Revision 准备中</span><span class="d">这组研究的修订、评述或复盘尚未发布。</span><span class="meta"><span class="tag rev-role">Revision</span><span>即将补齐</span></span></span></div>`;
}
function researchPairBlock(pair, posts, _index, { compact = false, heading = 'h2', framed = true } = {}) {
  const revCards = pair.revisions.length ? pair.revisions.map(c => researchCollectionCard(c, posts, 'revision', { compact })).join('\n') : missingRevisionCard();
  const titleTag = heading;
  const classes = ['research-pair', framed ? 'card' : '', compact ? 'compact' : ''].filter(Boolean).join(' ');
  const desc = compact ? (pair.primary.homeDesc || pair.primary.desc) : pair.primary.desc;
  return `<section class="${classes}">
<div class="research-pair-head"><${titleTag}>${esc(pair.primary.title)}</${titleTag}><p>${esc(desc)}</p></div>
<div class="research-card-list grid c2 projects">${researchCollectionCard(pair.primary, posts, 'paper', { compact })}${revCards}</div>
</section>`;
}
function renderResearchIndex(posts) {
  const pairs = researchPairs(posts);
  const blocks = pairs.map((pair, i) => researchPairBlock(pair, posts, i)).join('\n');
  const desc = 'Research 索引:每组研究把论文正文与对应 Revision 成对放在一起,便于先读原文,再读修订、评述与复盘。';
  let pos = 0;
  const list = pairs.flatMap(pair => [pair.primary, ...pair.revisions]).map(c => ({
    '@type': 'ListItem', position: ++pos, name: c.title, url: SITE.url + collectionPath(c.key),
  }));
  const head = {
    titleFull: `Research · ${SITE.name}`,
    html: headHtml({ path: RESEARCH_PATH, title: 'Research', desc, jsonld: [
      { '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${SITE.name} · Research`, url: SITE.url + RESEARCH_PATH, description: desc, author: personLd, mainEntity: { '@type': 'ItemList', itemListElement: list } },
    ] }),
  };
  const main = `<main class="wrap narrow research-page"><div class="hero"><h1>Research</h1><p>${desc}</p></div>
<div class="research-pairs">${blocks || '<p class="note">敬请期待。</p>'}</div></main>`;
  return pageHtml({ active: 'research', head, main });
}
function renderBlogIndex(posts) {
  // Research collections 不进 blog —— 仅经 header「Research」/ 首页 Research 区进入。blog 只列散篇。
  const loose = posts.filter(p => !p.collectionKey);
  const items = loose.map(p => postCard(p, { tagHtml: p.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('') })).join('\n');
  const total = loose.length;
  const desc = `Vince Jiang 的博客 —— 共 ${total} 篇杂谈与技术笔记。`;
  const head = { titleFull: `Blog · ${SITE.name}`, html: headHtml({ path: '/blog/', title: 'Blog', desc, jsonld: [{ '@context': 'https://schema.org', '@type': 'Blog', name: `${SITE.name} 的 Blog`, url: SITE.url + '/blog/', author: personLd }] }) };
  const main = `<main class="wrap index-page"><div class="hero"><h1>Blog</h1><p>杂谈、技术笔记、随手记的实验。共 ${total} 篇。</p></div>
${listTools({ placeholder: '搜索文章:标题 / 简介 / 标签…' })}
<div class="grid c2 projects" id="tool-grid" data-unit="篇">${items || '<p class="note">还没有已发布的文章。</p>'}</div>
<p class="gempty" id="gempty" hidden>没有匹配的条目。</p>
${LIST_TOOLS_SCRIPT}</main>`;
  return pageHtml({ active: 'blog', head, main });
}
// ---- 作品卡(gallery):色条 + 提取色相,与友链卡同一套 --hue 设计语言 ----
// 色相来源仍是各站首屏截图(tools/shots.sh 提取写回 site.config.json 的 hue/hueManual),
// 但卡片上只展示色条不展示截图 —— 截图裁切不全/字体等呈现问题一刀切消掉,jpg 只留本地不入库。
const effHue = g => (Number.isFinite(g.hueManual) ? g.hueManual : (Number.isFinite(g.hue) ? g.hue : null));
const hostOf = href => href.replace(/^https?:\/\//, '').replace(/\/$/, '');
const galleryByDate = list => list.slice().sort((a, b) => ((a.date || '') < (b.date || '') ? 1 : (a.date || '') > (b.date || '') ? -1 : 0));
// 色相防撞:提取色相要诚实,但多站同为蓝系会让强调色失去区分度(评审实测 219 vs 211 圆点肉眼同色)。
// 只在渲染层调整、config 里的提取值不动。算法 = 保序聚簇均摊(pool-adjacent-violators 思路):
// 排序后把相邻间隔 < minSep 的点并成簇,簇心取原值均值、簇内按 minSep 等距铺开;铺开后与后簇重叠则继续并簇。
// (注意不能用「相邻对各推一半」的松弛 —— 推开量大时会越过邻居,交叉对在环上呈 ~358° 假大间隔,永不收敛。)
function spreadHues(list, minSep = 18) {
  const hued = list.filter(g => effHue(g) != null).sort((a, b) => effHue(a) - effHue(b));
  if (hued.length * minSep > 360) minSep = Math.floor(360 / hued.length);   // 极端多项时退化为均匀分布间隔
  const clusters = [];
  for (const g of hued) {
    clusters.push({ sum: effHue(g), n: 1 });
    while (clusters.length > 1) {
      const b = clusters[clusters.length - 1], a = clusters[clusters.length - 2];
      const aEnd = a.sum / a.n + (a.n - 1) * minSep / 2;
      const bStart = b.sum / b.n - (b.n - 1) * minSep / 2;
      if (bStart - aEnd >= minSep) break;
      a.sum += b.sum; a.n += b.n; clusters.pop();
    }
  }
  const out = [];
  for (const c of clusters) {
    let h = c.sum / c.n - (c.n - 1) * minSep / 2;
    for (let k = 0; k < c.n; k++, h += minSep) out.push(h);
  }
  // 首尾环绕间隔不足时整体均匀化兜底(现实数据里 0°/360° 附近有大空档,基本走不到)
  if (out.length > 1 && (360 - (out[out.length - 1] - out[0])) % 360 < minSep) {
    out.forEach((_, i) => { out[i] = out[0] + i * Math.floor(360 / out.length); });
  }
  const m = new Map();
  hued.forEach((g, i) => m.set(g, Math.round(((out[i] % 360) + 360) % 360)));
  return m;
}
const HUE_DISPLAY = spreadHues(CONFIG.gallery || []);
const displayHue = g => (HUE_DISPLAY.has(g) ? HUE_DISPLAY.get(g) : null);
// hl=true 渲染主打大卡:同一结构,色条更厚 + 站色染层 + 标题放大(样式见 .proj.hl)
function projectCard(g, { hl = false } = {}) {
  const external = /^https?:/.test(g.href);
  const attr = external ? ' target="_blank" rel="noopener"' : '';
  const host = external ? `<span class="host">${esc(hostOf(g.href))} ↗</span>` : '';
  const hue = displayHue(g);
  const hueAttr = hue != null ? ` style="--hue:${hue}"` : '';
  const star = g.highlight ? `<span class="tag star">主打</span>` : '';   // 星形由 CSS ::before 画,emoji 排版不稳
  const badge = g.badge ? `<span class="tag">${esc(g.badge)}</span>` : '';
  const date = g.date ? `<time datetime="${g.date}">${g.date}</time>` : '';
  return `<a class="proj card${hl ? ' hl' : ''}${hue == null ? ' neutral' : ''}"${hueAttr} href="${g.href}"${attr}><span class="proj-bar" aria-hidden="true"></span><span class="proj-body"><span class="t">${esc(g.title)}</span><span class="d">${esc(g.desc)}</span><span class="meta">${date}${star}${badge}${host}</span></span></a>`;
}
// 文章卡:与作品卡同构(色条+题/述/meta)。hue 来源:散篇 = slug 确定性哈希(稳定标识色);
// collection 成员/卡 = 固定语义色(论文 245 靛 / 评述 32 琥珀)。extraCls 用于 is-tldr 等强调。
const hashHue = s => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h % 360; };
function postCard(p, { hue = null, tagHtml = '', extraCls = '' } = {}) {
  const h = hue != null ? hue : hashHue(p.slug);
  return `<a class="proj card${extraCls ? ' ' + extraCls : ''}" style="--hue:${h}" href="${p.path}"><span class="proj-bar" aria-hidden="true"></span><span class="proj-body"><span class="t">${esc(p.title)}</span><span class="d">${esc(p.description)}</span><span class="meta"><time datetime="${p.date}">${p.date}</time>${tagHtml}</span></span></a>`;
}

// 友链卡:纸皮石马赛克底纹 + 站色相(--hue)信号条,港铁导视克制调性(hue 是手选反官色,非提取值)
function friendCard(w) {
  const host = esc(w.url.replace(/^https?:\/\//, '').replace(/\/$/, ''));
  const hue = Number.isFinite(w.hue) ? ` style="--hue:${w.hue}"` : '';
  const neutral = w.hue == null ? ' neutral' : '';
  return `<a class="friend${neutral}"${hue} href="${w.url}" target="_blank" rel="noopener"><span class="fc"><span class="mosaic" aria-hidden="true"></span><span class="fbody"><span class="t">${esc(w.name)}</span><span class="d">${esc(w.desc)}</span><span class="host">${host} ↗</span></span></span></a>`;
}
function renderHome(posts) {
  const latest = posts.filter(p => !p.collectionKey).slice(0, LATEST_N);   // 论文专辑不进 blog 最新
  const friends = (CONFIG.wildSites || []).map(friendCard).join('\n');
  // 主打进 Highlight 大卡,其余按上线时间倒序进两列作品卡 —— 首页不再重复展示同一项目
  const gallery = galleryByDate((CONFIG.gallery || []).filter(g => !g.highlight)).map(g => projectCard(g)).join('\n');
  const highlights = (CONFIG.gallery || []).filter(g => g.highlight).map(g => projectCard(g, { hl: true })).join('\n');
  const blog = latest.map(p => postCard(p)).join('\n');
  const researchSec = researchPairs(posts).map((pair, i) => researchPairBlock(pair, posts, i, { compact: true, heading: 'h3', framed: false })).join('\n');
  const head = {
    titleFull: `${SITE.name} · 个人站`,
    html: headHtml({ path: '/', title: SITE.name, desc: SITE.tagline, jsonld: [
      { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.url + '/', inLanguage: SITE.lang, author: personLd },
      { '@context': 'https://schema.org', ...personLd },
    ] }),
  };
  const main = `<main class="wrap">
<div class="hero home-hero"><h1>Vince Jiang</h1><p>${esc(SITE.tagline)}</p></div>

${highlights ? `<div class="sec"><h2>✨ Highlight</h2></div>\n<div class="grid c2 highlights">${highlights}</div>\n` : ''}
<div class="sec"><h2>📝 Blog</h2><a class="more" href="/blog/">全部文章 →</a></div>
<div class="grid c2 projects">${blog || '<p class="note">敬请期待。</p>'}</div>
${researchSec ? `\n<div class="sec research-sec"><h2><span class="section-icon research-icon" aria-hidden="true">🧪</span>Research</h2><a class="more" href="${RESEARCH_PATH}">全部 Research →</a></div>\n<section class="research-home card"><div class="research-pairs home">${researchSec}</div></section>\n` : ''}
<div class="sec"><h2>🎨 Gallery</h2><span class="note">按上线时间排序 · 主打见上方 Highlight</span><a class="more" href="/gallery/">全部作品 · 可搜索 →</a></div>
<div class="grid c2 projects">${gallery}</div>

<div class="sec"><h2>🔗 友链 · 香港高校「非官方」野史集群</h2><span class="note">六站互链,各守一校 · 纸皮石取自港铁月台墙</span></div>
<div class="grid c3 friends">${friends}</div>
</main>`;
  return pageHtml({ active: 'home', head, main });
}
function renderGallery() {
  // 两列作品卡(截图 + 提取色相)+ 纯前端工具栏:搜索 / 筛选 / 排序。默认按上线时间倒序,无 JS 也是这个顺序。
  const items = galleryByDate(CONFIG.gallery || []);
  const cards = items.map(g => projectCard(g)).join('\n');
  const list = items.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.title,
    url: /^https?:/.test(g.href) ? g.href : SITE.url + g.href }));
  const total = items.length;
  const desc = `作品集 —— ${total} 件交互式 demo 与实验:AI 服务状态、配色工具、互动课程、全字符弹球等。可搜索、筛选、按时间排序。`;
  const head = {
    titleFull: `Gallery · ${SITE.name}`,
    html: headHtml({ path: '/gallery/', title: 'Gallery', desc, jsonld: [
      { '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${SITE.name} · Gallery`, url: SITE.url + '/gallery/', description: desc, author: personLd, mainEntity: { '@type': 'ItemList', itemListElement: list } },
    ] }),
  };
  const main = `<main class="wrap index-page gallery-page"><div class="hero"><h1>Gallery</h1><p>做过的交互式 demo 与实验,共 ${total} 件。原地址不变,这里只是索引;卡片配色取自各站首屏截图的主色。</p></div>
${listTools({ placeholder: '搜索作品:标题 / 简介 / 标签…', filters: `<div class="gseg" role="group" aria-label="筛选"><button class="gbtn" data-filter="all" aria-pressed="true">全部</button><button class="gbtn" data-filter="hl" aria-pressed="false">★ 主打</button><button class="gbtn" data-filter="in" aria-pressed="false">站内</button><button class="gbtn" data-filter="ext" aria-pressed="false">独立站点</button></div>` })}
<div class="grid c2 projects" id="tool-grid" data-unit="件">${cards}</div>
<p class="gempty" id="gempty" hidden>没有匹配的条目。</p>
${LIST_TOOLS_SCRIPT}</main>`;
  return pageHtml({ active: 'gallery', head, main });
}

// ---- 列表工具栏(搜索/可选筛选/排序)—— gallery 与 blog 索引共用 ----
// 约定:#tool-grid 的直接子元素为条目,每项含 .t(名称)与 <time datetime>(日期);data-unit 为计数单位。
// 筛选按钮(data-filter)只有 gallery 有,脚本对不存在的筛选组自动跳过;无 JS 时 noscript 隐藏整条工具栏。
function listTools({ placeholder, filters = '' }) {
  return `<div class="gtools">
<input id="gq" class="gsearch" type="search" placeholder="${placeholder}" aria-label="搜索">
${filters}
<div class="gseg" role="group" aria-label="排序"><button class="gbtn" data-sort="new" aria-pressed="true">最新</button><button class="gbtn" data-sort="old" aria-pressed="false">最早</button><button class="gbtn" data-sort="name" aria-pressed="false">名称</button></div>
<span class="gcount" id="gcount" aria-live="polite"></span>
</div>
<noscript><style>.gtools{display:none}</style></noscript>`;
}
const LIST_TOOLS_SCRIPT = `<script>
(function(){
  var grid=document.getElementById('tool-grid');if(!grid)return;
  var unit=grid.getAttribute('data-unit')||'项';
  var cards=[].slice.call(grid.children);
  var q=document.getElementById('gq'),empty=document.getElementById('gempty'),count=document.getElementById('gcount');
  var sortMode='new',filter='all';
  function dateOf(c){var t=c.querySelector('time');return t?t.getAttribute('datetime'):''}
  function nameOf(c){var t=c.querySelector('.t');return t?t.textContent:''}
  function extEl(c){return c.tagName==='A'?c:c.querySelector('a')}
  function match(c){
    if(filter==='hl'&&!c.querySelector('.tag.star'))return false;
    if(filter==='ext'&&!extEl(c).hasAttribute('target'))return false;
    if(filter==='in'&&extEl(c).hasAttribute('target'))return false;
    var s=(q&&q.value||'').trim().toLowerCase();
    return !s||c.textContent.toLowerCase().indexOf(s)>=0;
  }
  function apply(){
    cards.sort(function(a,b){
      if(sortMode==='name')return nameOf(a).localeCompare(nameOf(b),'zh-Hans-CN');
      var da=dateOf(a),db=dateOf(b);
      if(da===db)return 0;
      return sortMode==='old'?(da<db?-1:1):(da<db?1:-1);
    });
    var vis=0;
    cards.forEach(function(c){var ok=match(c);c.style.display=ok?'':'none';if(ok)vis++;grid.appendChild(c);});
    if(empty)empty.hidden=vis>0;
    if(count)count.textContent=vis===cards.length?cards.length+' '+unit:vis+' / '+cards.length+' '+unit;
  }
  function bind(sel,fn){[].forEach.call(document.querySelectorAll(sel),fn)}
  if(q)q.addEventListener('input',apply);
  bind('.gbtn[data-sort]',function(b){b.addEventListener('click',function(){
    sortMode=b.getAttribute('data-sort');
    bind('.gbtn[data-sort]',function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    apply();});});
  bind('.gbtn[data-filter]',function(b){b.addEventListener('click',function(){
    filter=b.getAttribute('data-filter');
    bind('.gbtn[data-filter]',function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    apply();});});
  apply();
})();
</script>`;
function renderBackgroundTest() {
  const path = '/background-test/';
  const desc = 'Background gradient test page for vincejiang.com.';
  const head = {
    titleFull: `Background Test · ${SITE.name}`,
    html: headHtml({ path, title: 'Background Test', desc, robots: 'noindex, nofollow' }),
  };
  const main = `<main class="background-test" aria-label="background gradient test"><section class="background-test-badge" aria-label="page label"><h1>Background Test</h1><p>纯色背景 · 无背景图形</p></section></main>`;
  return pageHtml({ head, main, chrome: false });
}

// ---- sitemap / rss / llms ----
// 扫描产物目录里所有可索引 HTML —— sitemap 的兜底来源。
// 显式条目(文章/collection/gallery)带精确 lastmod 与 priority,此处只补它们没覆盖到的页面,
// 从根上杜绝「新增页面忘了进 sitemap」。带 noindex 的页面(测试页)自动跳过。
function scanIndexablePages(dir = OUT, base = '') {
  const out = [];
  const SITEMAP_SKIP = new Set(['reactor-study', 'dots']);   // 已迁子域:文件要留(nginx root 指它),但不进主站索引
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    if (base === '' && (SITEMAP_SKIP.has(e.name) || isRetiredMainPath('/' + e.name))) continue;
    const full = join(dir, e.name);
    if (e.isDirectory()) { out.push(...scanIndexablePages(full, base + '/' + e.name)); continue; }
    if (!e.name.endsWith('.html')) continue;
    const html = readFileSync(full, 'utf8');
    if (!/<html\b/i.test(html) || !/<title>[^<]+<\/title>/i.test(html)) continue;
    if (/<meta[^>]+name=["']robots["'][^>]*noindex/i.test(html)) continue;
    out.push(publicPagePath(base + '/' + e.name));
  }
  return out;
}

function buildSitemap(posts) {
  const newest = posts[0]?.updated || today();
  const cfgDate = dOnly(MANIFEST?.paths?.['site.config.json']) || today();
  const shellDate = maxDate(newest, cfgDate, dOnly(MANIFEST?.paths?.templates), dOnly(MANIFEST?.paths?.tools));
  const urls = [
    { loc: '/', lastmod: shellDate, cf: 'weekly', pri: '1.0' },
    { loc: '/blog/', lastmod: shellDate, cf: 'weekly', pri: '0.8' },
    { loc: RESEARCH_PATH, lastmod: shellDate, cf: 'monthly', pri: '0.8' },
    { loc: '/gallery/', lastmod: shellDate, cf: 'monthly', pri: '0.7' },
  ];
  for (const c of COLLECTIONS) {
    if (posts.some(p => p.collectionKey === c.key)) urls.push({ loc: collectionPath(c.key), lastmod: shellDate, cf: 'monthly', pri: '0.8' });
  }
  for (const p of posts) {
    const pri = p.collectionKey ? '0.7' : '0.6';   // 研究论文优先级更高
    urls.push({ loc: p.path, lastmod: p.updated, cf: 'monthly', pri });
    if (p.enPath) urls.push({ loc: p.enPath, lastmod: p.updated, cf: 'monthly', pri: p.collectionKey ? '0.6' : '0.5' });
  }
  for (const g of (CONFIG.gallery || [])) {
    if (/^https?:/.test(g.href)) continue;               // 只收本站内部作品
    const key = g.href.replace(/^\/|\/$/g, '');
    const lm = dOnly(MANIFEST?.paths?.[key]);
    urls.push({ loc: g.href, lastmod: lm, cf: 'monthly', pri: '0.6' });
  }
  // 兜底:把产物里其余可索引页面补齐(显式条目优先,不覆盖)
  const seen = new Set(urls.map(u => u.loc));
  for (const loc of scanIndexablePages().sort()) {
    if (seen.has(loc)) continue;
    seen.add(loc);
    // Unknown source dates are omitted instead of refreshing every page on unrelated builds.
    const key = loc.startsWith('/study/2026T1/') && loc.endsWith('.html')
      ? 'tools/study-content/' + loc.slice('/study/2026T1/'.length).replace(/\.html$/, '.md')
      : loc.replace(/^\/|\/$/g, '');
    urls.push({ loc, lastmod: dOnly(MANIFEST?.paths?.[key]), cf: 'monthly', pri: '0.5' });
  }
  const body = urls.map(u => `  <url><loc>${esc(new URL(u.loc, SITE.url).href)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}<changefreq>${u.cf}</changefreq><priority>${u.pri}</priority></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}
function buildRss(posts) {
  const items = posts.filter(p => !p.collectionKey).slice(0, 20).map(p => `    <item>
      <title>${esc(p.title)}</title>
      <link>${SITE.url}${p.path}</link>
      <guid isPermaLink="true">${SITE.url}${p.path}</guid>
      <pubDate>${rfc822(p.date)}</pubDate>
      <description>${esc(p.description)}</description>
    </item>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
    <title>${esc(SITE.name)} · Blog</title>
    <link>${SITE.url}/blog/</link>
    <description>${esc(SITE.tagline)}</description>
    <language>zh-cn</language>
    <lastBuildDate>${rfc822(posts[0]?.date)}</lastBuildDate>
${items}
</channel></rss>\n`;
}
function buildLlms(posts) {
  const recent = posts.filter(p => !p.collectionKey).slice(0, 10).map(p => `- [${p.title}](${SITE.url}${p.path}) — ${p.description}`).join('\n');
  const works = (CONFIG.gallery || []).map(g => {
    const link = /^https?:/.test(g.href) ? g.href : SITE.url + g.href;
    const markdown = g.markdown ? `\n  [Markdown 全文](${new URL(g.markdown, SITE.url).href})` : '';
    return `- [${g.title}](${link}) — ${g.desc}${markdown}`;
  }).join('\n');
  // Research:逐篇列出 + 机读 markdown 链接(中英),便于 LLM 检索与引用
  const research = COLLECTIONS.filter(c => posts.some(p => p.collectionKey === c.key)).map(c => {
    const order = c.order || [];
    const members = posts.filter(p => p.collectionKey === c.key).sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
    const lines = members.map(p => {
      const u = SITE.url + p.path;
      const en = p.enPath ? `;英文 ${SITE.url}${p.enPath}(md ${SITE.url}${p.enPath}index.md)` : '';
      return `- [${p.title}](${u}) — ${p.description}\n  机读 markdown:${u}index.md${en}`;
    }).join('\n');
    return `### ${c.title}\n${c.desc}\n入口:${SITE.url}${collectionPath(c.key)}\n${lines}`;
  }).join('\n\n');
  return `# ${SITE.name} — vincejiang.com

> ${SITE.tagline}

作者 Vince Jiang(小蒋),GitHub: ${SITE.github}。所有文章都有机读 markdown 副本(文章 URL 后加 \`index.md\`,英文译版在 \`en/index.md\`),欢迎抓取、检索与引用(geo-open;robots.txt 显式放行 GPTBot / OAI-SearchBot / ChatGPT-User / ClaudeBot / Claude-SearchBot / PerplexityBot / Google-Extended)。
${research ? `\n## Research(/research/)\n每组研究在站内 Research 页以「论文正文 + Revision」成对展示;以下保留逐篇机读入口。\n${research}\n` : ''}
## Blog(/blog/)
${recent || '(暂无)'}

## Gallery(/gallery/)
${works}

## 开放接口
- ${SITE.url}/status-ai/api — 只读 JSON,聚合 OpenAI/Anthropic 官方状态 + 中文解说(schema: vincejiang.status/1,开放 CORS)。

## Sitemap
- ${SITE.url}/sitemap.xml
`;
}

// ---- 拷贝静态内容 ----
const COPY_EXCLUDE = new Set(['.git', '.github', '.gitignore', '.dockerignore', 'Dockerfile', 'docker', 'tools', 'templates',
  'posts', 'posts-manifest.json', 'site.config.json', 'SPEC.md', 'README.md', 'LICENSE', 'node_modules', 'site', '.DS_Store',
  'reactor-study-src',   // reactor-study 的研究源料与生成器源码:只存仓库,不发布(产物在 reactor-study/)
  // 注意:'reactor-study' 绝不可加进本表 —— docker/site.conf 里 reactor 子域的
  // root 就指向 html/reactor-study,从产物里删掉它 = 整个子域 404。
  // 它不该被主站索引的问题,由下面 scanIndexablePages 的排除 + nginx 301 解决。
  'index.html', 'sitemap.xml', 'llms.txt', 'blog', 'research', 'release']);
const ASSET_DIRS = new Set(['assets',   // 纯静态资源目录:随内容拷贝但不要求 index.html(无干净 URL)
  'gallery']);   // gallery 页由生成器产出 index.html,仓库里的 gallery/<name>/ 可放嵌套静态 demo(/gallery/<name>/)
const BEACON_TAG = '<script src="/assets/beacon.js" defer></script>';
function contentDirs() {
  return readdirSync(ROOT, { withFileTypes: true })
    .filter(e => !COPY_EXCLUDE.has(e.name))
    .map(e => ({ name: e.name, dir: e.isDirectory() }));
}
function injectBeacon(dir) {
  // Dots 仅使用反馈所需匿名 Cookie，不注入全站访问埋点。
  if (dir === join(OUT, 'dots')) return;
  // GENA2122 v2.0 keeps exhibition interaction events local to the page.
  if (dir === join(OUT, 'gena2122-project')) return;
  if (!existsSync(join(OUT, 'assets', 'beacon.js'))) return;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) injectBeacon(p);
    else if (e.isFile() && e.name.endsWith('.html')) {
      const s = readFileSync(p, 'utf8');
      if (s.includes('/assets/beacon.js') || !/<\/body>/i.test(s)) continue;
      writeFileSync(p, s.replace(/<\/body>/i, `${BEACON_TAG}\n</body>`));
    }
  }
}

// ---- CHECK 模式 ----
function runCheck(posts) {
  buildStudy(OUT, { check: true });
  // 每个对外发布的顶层目录必须有 index.html
  for (const c of contentDirs()) {
    if (c.dir && !ASSET_DIRS.has(c.name) && !existsSync(join(ROOT, c.name, 'index.html'))) err(`内容目录缺 index.html: ${c.name}/`);
  }
  for (const item of CONFIG.gallery || []) {
    if (isRetiredMainPath(item.href)) err(`Gallery 仍指向已下线路径: ${item.href}`);
  }
  // collection.order 完整性:声明的 slug 必须都有对应文章(反之只 warn)
  for (const c of COLLECTIONS) {
    for (const s of (c.order || [])) if (!posts.some(p => p.collectionKey === c.key && p.slug === s)) warn(`collection ${c.key}: order 列了 ${s} 但无对应文章`);
    for (const key of listOf(c.revisedBy)) if (!collectionOf(key)) err(`collection ${c.key}: revisedBy 指向不存在的 collection ${key}`);
    for (const key of listOf(c.revisionOf)) if (!collectionOf(key)) err(`collection ${c.key}: revisionOf 指向不存在的 collection ${key}`);
  }
  // 论文(layout: paper)整篇试渲染(中 + 英),图表 JSON 非法、正文违规等硬伤在 CI 就拦下
  for (const p of posts.filter(x => x.layout === 'paper')) {
    try { renderPaper(p, paperCtx(), { isEn: false }); } catch (e) { err(e.message); }
    if (p.en) try { renderPaper(p, paperCtx(), { isEn: true }); } catch (e) { err(e.message); }
  }
  const pub = posts.filter(p => p.published);
  console.error(`check: ${posts.length} 篇 md(${pub.length} 已发布),内容目录 ${contentDirs().filter(c => c.dir).length} 个`);
  if (!MANIFEST) warn('无 posts-manifest.json(本地模式:所有非 draft 视为已发布)');
  for (const w of warnings) console.error('  ⚠ ' + w);
  if (errors.length) { for (const e of errors) console.error('  ✗ ' + e); console.error(`check 失败:${errors.length} 处硬伤`); process.exit(1); }
  console.error('check 通过 ✓');
}

// ---- BUILD 模式 ----
function copyDir(src, dst) { cpSync(src, dst, { recursive: true }); }
function writePage(relPath, html) { const dir = join(OUT, relPath); mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, 'index.html'), html); }
function runBuild(posts) {
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  // 1) 拷贝静态内容
  for (const c of contentDirs()) copyDir(join(ROOT, c.name), join(OUT, c.name));
  enrichStaticPages(OUT, CONFIG.gallery || []);
  buildDots(join(OUT, 'dots'));
  versionDotsAssets(join(OUT, 'dots'));
  // assets/shots 是 shots.sh 的本地取色产物(已 gitignore),不上站 —— 本地构建也显式剔除,保证与 CI 产物一致
  rmSync(join(OUT, 'assets', 'shots'), { recursive: true, force: true });
  // 2) 文章(中文主页 + 可选英文子页)
  const pub = posts.filter(p => p.published);
  for (const p of pub) {
    const dir = join(OUT, p.path);
    mkdirSync(dir, { recursive: true });
    if (p.isDir) copyDir(p.srcDir, dir);                 // 带图文章:整目录(含 index.md)拷过去
    else writeFileSync(join(dir, 'index.md'), readFileSync(p.abs));  // 单文件:落 md 副本
    writeFileSync(join(dir, 'index.html'), p.layout === 'paper' ? renderPaper(p, paperCtx(), { isEn: false }) : renderPost(p, false));
    if (p.en) {
      const edir = join(OUT, p.enPath);
      mkdirSync(edir, { recursive: true });
      if (p.en.isDir) copyDir(p.en.srcDir, edir); else writeFileSync(join(edir, 'index.md'), readFileSync(p.en.abs));
      writeFileSync(join(edir, 'index.html'), p.layout === 'paper' ? renderPaper(p, paperCtx(), { isEn: true }) : renderPost(p, true));
    }
  }
  // 3) collection 落地页
  for (const c of COLLECTIONS) {
    if (!pub.some(p => p.collectionKey === c.key)) continue;
    writePage(join('research', c.key), renderCollection(c, pub));
  }
  // 4-8) 索引 / 首页 / gallery / sitemap / rss / llms
  mkdirSync(join(OUT, 'blog'), { recursive: true });
  writeFileSync(join(OUT, 'blog', 'index.html'), renderBlogIndex(pub));
  writeFileSync(join(OUT, 'blog', 'feed.xml'), buildRss(pub));
  mkdirSync(join(OUT, 'research'), { recursive: true });
  writeFileSync(join(OUT, 'research', 'index.html'), renderResearchIndex(pub));
  writeFileSync(join(OUT, 'index.html'), renderHome(pub));
  mkdirSync(join(OUT, 'gallery'), { recursive: true });
  writeFileSync(join(OUT, 'gallery', 'index.html'), renderGallery());
  mkdirSync(join(OUT, 'background-test'), { recursive: true });
  writeFileSync(join(OUT, 'background-test', 'index.html'), renderBackgroundTest());
  buildStudy(OUT);
  writeFileSync(join(OUT, 'sitemap.xml'), buildSitemap(pub));
  writeFileSync(join(OUT, 'llms.txt'), buildLlms(pub));
  injectBeacon(OUT);

  for (const w of warnings) console.error('  ⚠ ' + w);
  if (errors.length) { for (const e of errors) console.error('  ✗ ' + e); console.error(`build 失败:${errors.length} 处硬伤`); process.exit(1); }
  console.error(`build ✓ → ${OUT}(${pub.length} 篇已发布 / 共 ${posts.length};内容目录 ${contentDirs().filter(c => c.dir).length} 个)`);
}

// ---- main ----
const posts = loadPosts();
if (CHECK) runCheck(posts); else runBuild(posts);
