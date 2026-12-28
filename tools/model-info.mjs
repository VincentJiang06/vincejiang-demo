import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {esc} from './seo.mjs';

const SOURCE = fileURLToPath(new URL('./canvas-models.tsx', import.meta.url));
const HTTPS = /https:\/\/[^\s<>"'）)\]]+/g;
const MD_LINK = /\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g;
const SUMMARY_SPLIT = /(?=此前(?:\s+北京时间|\s+2026-|\s+12\s*月|\s+Meta\s))/;
const SHIFT_START = /^(评测|水平方面|成绩|榜单|官方|厂商|价格|开放|权重|局限|争议|目前没有|尚未|没有公布|待独立|风险|这表明|这意味着|同时|此外|另外|补记|当天|安全方面|分项|报告同时|Artificial Analysis|已打开|已核对|已亲手|这不是|这是|去重日志|同一套|新版本|国内已|目前没有看到)/;

export function canvasSourcePath() {
  return SOURCE;
}

function decodeJsxText(value) {
  return value
    .replace(/\{`([\s\S]*?)`\}/g, '$1')
    .replace(/\{'([\s\S]*?)'\}/g, '$1')
    .replace(/\{"([\s\S]*?)"\}/g, '$1')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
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
    .replace(/\*\*([^*]+)\*\*/g, '$1')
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
  return html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function collapseInline(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

export function splitParagraphs(value) {
  return String(value || '')
    .split(/\n\s*\n/)
    .map(collapseInline)
    .filter(Boolean);
}

export function markdownListItems(value) {
  const lines = String(value || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);
  if (lines.length < 2) return null;
  if (!lines.every(line => /^[-*]\s+\S/.test(line))) return null;
  return lines.map(line => line.replace(/^[-*]\s+/, '').trim()).filter(Boolean);
}

function splitSentences(value) {
  const text = collapseInline(value);
  if (!text) return [];
  const parts = text.split(/(?<=[。！？])/).map(part => part.trim()).filter(Boolean);
  const sentences = [];
  for (const part of parts) {
    if (part.length <= 280) {
      sentences.push(part);
      continue;
    }
    const clauses = part.split(/(?<=[；;])/).map(item => item.trim()).filter(Boolean);
    if (clauses.length > 1) sentences.push(...clauses);
    else sentences.push(part);
  }
  return sentences;
}

function targetParagraphCount(length, kind) {
  const cap = kind === 'callout' ? 220 : 200;
  if (length <= (kind === 'callout' ? 220 : 180)) return 1;
  return Math.max(2, Math.ceil(length / cap));
}

function joinSentences(parts) {
  return parts.join('');
}

function groupSentences(sentences, count) {
  if (sentences.length <= 1 || count <= 1) return [joinSentences(sentences)];
  const groups = Math.min(count, sentences.length);
  const total = sentences.reduce((sum, sentence) => sum + sentence.length, 0);
  const target = Math.max(120, Math.ceil(total / groups));
  const paragraphs = [];
  let current = [];
  let currentLen = 0;
  for (let i = 0; i < sentences.length; i++) {
    const sentence = sentences[i];
    const remainingSentences = sentences.length - i;
    const remainingGroups = groups - paragraphs.length;
    const wouldOverflow = current.length && currentLen + sentence.length > Math.min(250, target + 20);
    const preferShift = current.length && currentLen >= 90 && SHIFT_START.test(sentence);
    const mustLeaveRoom = remainingSentences < remainingGroups;
    if (wouldOverflow || ((preferShift || mustLeaveRoom) && paragraphs.length < groups - 1)) {
      paragraphs.push(joinSentences(current));
      current = [sentence];
      currentLen = sentence.length;
      continue;
    }
    current.push(sentence);
    currentLen += sentence.length;
  }
  if (current.length) paragraphs.push(joinSentences(current));
  return paragraphs.filter(Boolean);
}

export function segmentParagraphs(value, kind = 'text') {
  const existing = splitParagraphs(value);
  const source = existing.length ? existing : [collapseInline(value)].filter(Boolean);
  const out = [];
  for (const block of source) {
    if (block.length <= (kind === 'callout' ? 220 : 180)) {
      out.push(block);
      continue;
    }
    const sentences = splitSentences(block);
    const grouped = groupSentences(sentences, targetParagraphCount(block.length, kind));
    for (const paragraph of grouped) {
      if (paragraph.length > 250 && paragraph !== block) out.push(...segmentParagraphs(paragraph, kind));
      else out.push(paragraph);
    }
  }
  return out;
}

export function splitSummaryEntries(summary) {
  const text = collapseInline(summary);
  if (!text) return [];
  return text.split(SUMMARY_SPLIT).map(part => part.trim()).filter(Boolean);
}

function archiveCoverage(doc) {
  const dates = [];
  const walk = nodes => {
    for (const node of nodes || []) {
      const match = String(node.heading || '').match(/2026-12-\d{2}/g);
      if (match) dates.push(...match);
      if (node.children) walk(node.children);
    }
  };
  walk(doc.nodes);
  dates.sort();
  if (!dates.length) return '';
  const start = dates[0];
  const end = dates[dates.length - 1];
  return start === end
    ? `本页收录 ${start} 的完整模型动态档案，按日保留发布、评测与来源。`
    : `本页收录 ${start} 至 ${end} 的完整模型动态档案，按日保留发布、评测与来源。`;
}

function renderParagraphHtml(paragraphs, className) {
  return paragraphs.map(paragraph => {
    const cls = className ? ` class="${className}"` : '';
    return `<p${cls}>${linkify(paragraph)}</p>`;
  }).join('');
}

export function renderModelInfoSummary(doc) {
  const entries = splitSummaryEntries(doc.summary);
  const coverage = archiveCoverage(doc);
  const latest = entries[0] || '';
  const history = entries.slice(1);
  const lead = [];
  if (coverage) lead.push(coverage);
  lead.push(...segmentParagraphs(latest, 'text'));
  const historyHtml = history.length
    ? `<details class="model-history"><summary>往日要点</summary><p class="model-history-label">历史摘要</p><ol>${history.map(entry => `<li>${renderParagraphHtml(segmentParagraphs(entry, 'text'))}</li>`).join('')}</ol></details>`
    : '';
  return `${renderParagraphHtml(lead, 'dek')}${historyHtml}`;
}

function renderNodes(nodes, depth = 2) {
  return nodes.map(node => {
    if (node.type === 'Divider') return '<hr class="model-rule">';
    if (node.type === 'Callout') {
      const paragraphs = segmentParagraphs(node.text, 'callout');
      return `<aside class="model-callout"><p class="model-callout-lead">${esc(node.lead || '说明')}</p>${renderParagraphHtml(paragraphs)}</aside>`;
    }
    if (node.type === 'Text') {
      const items = markdownListItems(node.text);
      if (items) {
        return renderParagraphHtml(items.flatMap(item => segmentParagraphs(item, 'text')), 'prose-line');
      }
      return renderParagraphHtml(segmentParagraphs(node.text, 'text'), 'prose-line');
    }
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
  return `<article class="model-info"><p class="eyebrow">模型动态 · 完整档案</p><h1>${esc(doc.title)}</h1><p><a class="quiet-link" href="/">返回首页</a> · <a class="quiet-link" href="/#models">打开互动版模型动态</a></p>${renderModelInfoSummary(doc)}${toc}${renderNodes(doc.nodes)}</article>`;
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
