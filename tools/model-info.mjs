import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {esc} from './seo.mjs';

const SOURCE = fileURLToPath(new URL('./canvas-models.tsx', import.meta.url));
const HTTPS = /https:\/\/[^\s<>"'）)\]]+/g;
const MD_LINK = /\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g;

export function canvasSourcePath() {
  return SOURCE;
}

function decodeJsxText(value) {
  return value
    .replace(/\{`([\s\S]*?)`\}/g, '$1')
    .replace(/\{'([\s\S]*?)'\}/g, '$1')
    .replace(/\{"([\s\S]*?)"\}/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function attr(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}="([^"]*)"`));
  return match ? match[1] : '';
}

function extractBalanced(src, openIndex, open, close) {
  let depth = 0;
  for (let i = openIndex; i < src.length; i++) {
    if (src.startsWith(open, i)) {
      depth++;
      i += open.length - 1;
    } else if (src.startsWith(close, i)) {
      depth--;
      if (depth === 0) return src.slice(openIndex + open.length, i);
      i += close.length - 1;
    }
  }
  throw new Error('Unbalanced ' + open);
}

function parseToc(src) {
  const start = src.indexOf('<TableOfContents');
  if (start < 0) return [];
  const itemsStart = src.indexOf('items={[', start);
  const items = extractBalanced(src, itemsStart + 'items={'.length, '[', ']');
  return [...items.matchAll(/\{\s*label:\s*"([^"]+)",\s*id:\s*"([^"]+)"\s*\}/g)].map(match => ({
    label: match[1],
    id: match[2],
  }));
}

function parseLinkCards(block) {
  return [...block.matchAll(/title:\s*"([^"]+)",\s*site:\s*"([^"]+)",\s*href:\s*"([^"]+)"/g)].map(match => ({
    title: match[1],
    site: match[2],
    href: match[3],
  }));
}

function parseNodes(src) {
  const nodes = [];
  const tagRe = /<\/?(Section|Callout|Text|Divider|LinkCards)\b[^>]*\/?>/g;
  const stack = [{type: 'root', children: nodes}];
  let last = 0;
  let match;
  while ((match = tagRe.exec(src))) {
    const raw = match[0];
    const name = match[1];
    const closing = raw.startsWith('</');
    const selfClosing = raw.endsWith('/>') || name === 'Divider';
    const parent = stack[stack.length - 1];
    if (!closing && !selfClosing) {
      const node = {type: name, heading: attr(raw, 'heading'), id: attr(raw, 'id'), lead: attr(raw, 'lead'), tone: attr(raw, 'tone'), children: [], text: ''};
      parent.children.push(node);
      stack.push(node);
    } else if (selfClosing && !closing) {
      if (name === 'Divider') parent.children.push({type: 'Divider'});
      else if (name === 'LinkCards') {
        const end = src.indexOf('/>', match.index);
        parent.children.push({type: 'LinkCards', links: parseLinkCards(src.slice(match.index, end + 2))});
        tagRe.lastIndex = end + 2;
      }
    } else if (closing) {
      const node = stack.pop();
      if (!node || node.type !== name) throw new Error('Unexpected close ' + name);
      if (name === 'Text' || name === 'Callout') {
        const innerStart = src.lastIndexOf('>', match.index) + 1;
        node.text = decodeJsxText(src.slice(innerStart, match.index));
      }
    }
    last = tagRe.lastIndex;
  }
  if (stack.length !== 1) throw new Error('Unclosed canvas tags');
  return nodes;
}

export function parseCanvas(src = readFileSync(SOURCE, 'utf8')) {
  const title = src.match(/<Page[\s\S]*?\btitle="([^"]+)"/)?.[1] || '模型动态';
  const summary = src.match(/\bsummary="([\s\S]*?)"\s*\n\s*lang=/)?.[1] || '';
  const toc = parseToc(src);
  const bodyStart = src.indexOf('<Section');
  const bodyEnd = src.lastIndexOf('</Page>');
  if (bodyStart < 0 || bodyEnd < 0) throw new Error('Canvas body missing');
  const nodes = parseNodes(src.slice(bodyStart, bodyEnd));
  return {title, summary, toc, nodes};
}

export function plainText(value) {
  return String(value || '')
    .replace(MD_LINK, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractUrls(value) {
  const text = String(value || '');
  const urls = new Set();
  for (const match of text.matchAll(MD_LINK)) urls.add(match[2].replace(/[.,;:]+$/, ''));
  for (const match of text.matchAll(HTTPS)) urls.add(match[0].replace(/[.,;:]+$/, ''));
  return [...urls];
}

export function linkify(value) {
  const text = String(value || '');
  let html = '';
  let last = 0;
  const token = /\[([^\]]+)\]\((https:\/\/[^)\s]+)\)|(https:\/\/[^\s<>"'）)\]]+)/g;
  let match;
  while ((match = token.exec(text))) {
    html += esc(text.slice(last, match.index));
    if (match[1]) {
      html += `<a href="${esc(match[2])}" rel="noopener noreferrer" target="_blank">${esc(match[1])}</a>`;
    } else {
      const url = match[3].replace(/[.,;:]+$/, '');
      const trail = match[3].slice(url.length);
      html += `<a href="${esc(url)}" rel="noopener noreferrer" target="_blank">${esc(url)}</a>${esc(trail)}`;
    }
    last = match.index + match[0].length;
  }
  html += esc(text.slice(last));
  return html;
}

function renderNodes(nodes, depth = 2) {
  return nodes.map(node => {
    if (node.type === 'Divider') return '<hr class="model-rule">';
    if (node.type === 'Callout') {
      return `<aside class="model-callout"><p class="model-callout-lead">${esc(node.lead || '说明')}</p><p>${linkify(node.text)}</p></aside>`;
    }
    if (node.type === 'Text') return `<p class="prose-line">${linkify(node.text)}</p>`;
    if (node.type === 'LinkCards') {
      return `<ol class="model-sources">${node.links.map((link, i) => `<li><a href="${esc(link.href)}" rel="noopener noreferrer" target="_blank"><span class="gazette-no">${String(i + 1).padStart(2, '0')}</span><strong>${esc(link.title)}</strong><span>${esc(link.site)}</span></a></li>`).join('')}</ol>`;
    }
    if (node.type === 'Section') {
      const tag = depth <= 2 ? 'h2' : 'h3';
      const id = node.id ? ` id="${esc(node.id)}"` : '';
      return `<section class="model-section"${id}><${tag}>${esc(node.heading)}</${tag}>${renderNodes(node.children, depth + 1)}</section>`;
    }
    return '';
  }).join('');
}

function jumpItems(doc) {
  const seen = new Set();
  const items = [];
  for (const node of doc.nodes) {
    if (node.type === 'Section' && node.id && node.heading && !seen.has(node.id)) {
      items.push({label: node.heading, id: node.id});
      seen.add(node.id);
    }
  }
  for (const item of doc.toc) {
    if (!item.id || seen.has(item.id)) continue;
    items.push(item);
    seen.add(item.id);
  }
  return items;
}

export function renderModelInfoBody(doc = parseCanvas()) {
  const tocItems = jumpItems(doc);
  const toc = tocItems.length
    ? `<nav class="toc model-toc" aria-label="模型动态目录"><p class="model-toc-label">目录</p><ol>${tocItems.map(item => `<li><a href="#${esc(item.id)}">${esc(item.label)}</a></li>`).join('')}</ol></nav>`
    : '';
  return `<article class="model-info"><p class="eyebrow">模型动态 · 完整档案</p><h1>${esc(doc.title)}</h1><p><a class="quiet-link" href="/">返回首页</a> · <a class="quiet-link" href="/#models">打开互动版模型动态</a></p>${toc}<p class="dek">${linkify(doc.summary)}</p>${renderNodes(doc.nodes)}</article>`;
}

export function modelInfoUrls(doc = parseCanvas()) {
  const urls = new Set(extractUrls(doc.summary));
  const walk = nodes => {
    for (const node of nodes) {
      if (node.text) extractUrls(node.text).forEach(url => urls.add(url));
      if (node.links) node.links.forEach(link => urls.add(link.href));
      if (node.children) walk(node.children);
    }
  };
  walk(doc.nodes);
  return [...urls];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const doc = parseCanvas();
  console.log(JSON.stringify({title: doc.title, toc: doc.toc.length, sections: doc.nodes.length, urls: modelInfoUrls(doc).length}, null, 2));
}
