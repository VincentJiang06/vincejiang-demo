import {readFileSync} from 'node:fs';
import {BASE, esc, renderDocuments} from '../../study.mjs';

const base = BASE + 'final/csci3230/';
const route = base + 'papers/';
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const figures = ['svm.svg', 'cluster.svg'];

export function renderPaperGuide() {
  const embeddedFigures = new Map(figures.map(name => {
    const image = Buffer.from(read(name)).toString('base64');
    return [name, 'data:image/svg+xml;base64,' + image];
  }));
  const [guide] = renderDocuments([{
    key: 'CSCI3230/三年期末逐讲代表题.md',
    text: read('guide.md'),
    publicFigures: embeddedFigures
  }]);
  // Embedded illustrations display in place in both the web and offline readers.
  let body = guide.html.replace(/<a class="study-figure"[^>]*>(<img[^>]*>)<\/a>/g, '<span class="study-figure">$1</span>');
  const links = guide.headings.map(({title, id}) => {
    const number = title.split('　')[0];
    body = body.replace('id="' + esc(id) + '"', 'id="' + esc(number) + '"');
    return '<a href="#' + esc(number) + '" aria-label="' + esc(title) + '">' + esc(number) + '</a>';
  });
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>L01–L13 三年期末逐讲代表题 · CSCI3230 · Study</title>
<meta name="description" content="按 L01–L13 精选三年人工智能期末题，附原卷题号、分值、分步计算及应用题示例。">
<link rel="canonical" href="https://vincejiang.com${route}">
<link rel="stylesheet" href="${BASE}katex/katex.min.css"><style>${read('reader.css')}</style></head>
<body><div class="bar"><div class="inner"><a href="${base}">期末目录</a>
<nav aria-label="跳转讲次">${links.join('')}</nav><div class="actions"></div></div></div>
<main><header><small>CSCI3230　/　2023–2025</small><h1>三年期末逐讲代表题</h1>
<p>L01–L13，每讲选一道题。卷名旁标出题号、分值和印刷页码，可跳到该题在期末笔记里的位置。</p></header>
<p>2023、2024 年取自 ESTR3108 期末卷，2025 年取自 CSCI3230 / ESTR3108 联合卷。2024、2025 年公开部分为简答与分析计算题。L08 借 Softmax 原题衔接注意力，L11–L13 注明医疗场景或开放应用题的对应关系。</p>
<article>${body}</article><footer><a href="${base}#paperbank">按年份查看试题</a> · <a href="#L01">返回第一讲</a></footer></main></body></html>`;
}

