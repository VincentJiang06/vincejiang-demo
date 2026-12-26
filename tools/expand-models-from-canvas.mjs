import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {parseCanvas, plainText, extractUrls} from './model-info.mjs';

const MD_LINK = /\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g;

function readableText(value) {
  return String(value || '')
    .replace(MD_LINK, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
}

const CONTENT = fileURLToPath(new URL('../dots/content/index.json', import.meta.url));

function dateFromHeading(heading) {
  const match = String(heading || '').match(/2026-12-(\d{2})/);
  return match ? `2026-12-${match[1]}` : '';
}

function keys(title) {
  const text = plainText(title);
  const latin = text.match(/[A-Za-z][A-Za-z0-9.+_-]{1,}|π\d|GLM-?\d(?:\.\d)?/g) || [];
  const named = text.match(/[\u4e00-\u9fff]{2,}/g) || [];
  return [...new Set([...latin, ...named].map(part => part.toLowerCase()))]
    .filter(part => part.length >= 2 && !['artificial','analysis','openai','google','meta','for','the','and','with','from','that','this','闭源','开源','评测','榜单'].includes(part));
}

function evalLike(title) {
  return /评测|榜单|Index|Bench|CLI|声明|收购|宪法|公测|成绩|名次|Artificial Analysis|SemiAnalysis|Epoch|METR|AISI|数学|Calendar|Duet|Flow agent|safeguards|Audio Overviews|Model Hardware|Rattle|SSH|联合声明|EIM-1|sonnet for another machine/.test(title);
}

function hitCount(title, block) {
  const heading = plainText(block.heading).toLowerCase();
  const text = plainText(block.text).toLowerCase();
  const parts = keys(title);
  let hits = 0;
  for (const part of parts) {
    if (heading.includes(part)) hits += 4;
    else if (text.includes(part)) hits += 1;
  }
  if (/回顾：/.test(block.heading) && block.text.length < 120) hits -= 4;
  return hits;
}

function collectBlocks(nodes, date, out) {
  for (const node of nodes) {
    if (node.type !== 'Section') continue;
    const nextDate = dateFromHeading(node.heading) || date;
    const childSections = (node.children || []).filter(child => child.type === 'Section');
    const texts = (node.children || []).filter(child => child.type === 'Text' && child.text).map(child => child.text);
    const itemLike = /·|回顾：|补记：|Mistral Vibe/.test(node.heading || '');
    if (itemLike && texts.length) {
      out.push({date: nextDate, heading: node.heading, text: texts.join('\n\n'), kind: 'item'});
    } else {
      for (const text of texts) {
        out.push({
          date: nextDate,
          heading: node.heading,
          text,
          kind: /要点/.test(node.heading || '') ? 'overview' : 'para',
        });
      }
    }
    collectBlocks(node.children || [], nextDate, out);
  }
}

function sourceLabel(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); }
  catch { return '来源'; }
}

function mergeSources(item, text) {
  const seen = new Set((item.sources || []).map(source => source.url));
  const sources = [...(item.sources || [])];
  for (const url of extractUrls(text)) {
    if (seen.has(url)) continue;
    seen.add(url);
    sources.push({label: sourceLabel(url), url});
  }
  return sources;
}

function pick(item, pool) {
  let best = null;
  let bestHits = 0;
  let bestLen = 0;
  for (const block of pool) {
    const hits = hitCount(item.title, block);
    const recap = /^回顾：/.test(block.text) || /已实时报过/.test(block.text) && block.text.length < 160;
    const adjusted = recap ? hits - 2 : hits;
    if (adjusted > bestHits || (adjusted === bestHits && adjusted > 0 && block.text.length > bestLen)) {
      bestHits = adjusted;
      bestLen = block.text.length;
      best = block;
      continue;
    }
  }
  if (!best || bestHits < 1) return null;
  if (!evalLike(item.title)) {
    const heading = plainText(best.heading).toLowerCase();
    const primary = keys(item.title).find(part => /[a-z0-9π]/i.test(part)) || keys(item.title)[0];
    if (primary && !heading.includes(primary) && !plainText(best.text).toLowerCase().includes(primary)) return null;
  }
  return best;
}

const NEEDLES = {
  'OpenAI：A sonnet for another machine（EIM-1）': ['EIM-1'],
  'Anthropic 更新 Claude 宪法并发布对齐报告': ['Claude 宪法'],
  'Artificial Analysis：浏览器办公任务接近满分': ['浏览器办公'],
  'Artificial Analysis：Mistral 5 Flash 和 Nano 榜单位置': ['中国以外开发的开放权重模型'],
  'Koa Decisions（Preview）登上 Decision Index 第 1': ['35 个决策模型'],
  'Ling 3.2 Flash': ['Ling 3.2 Flash 纳入了 Intelligence Index'],
  'OpenAI 公开 12 篇数学文稿': ['openai/math'],
  'PSI Bench': ['psi-always-on'],
};

function combined(item, blocks) {
  if (/Transcribe 2/.test(item.title)) {
    const parts = blocks.filter(block => /Transcribe 2/.test(block.heading) && block.kind === 'item');
    if (parts.length) return {heading: 'Transcribe 2 / Nano', text: parts.map(part => part.text).join('\n\n')};
  }
  if (/Mistral 5 Flash/.test(item.title) && /Nano/.test(item.title)) {
    const parts = blocks.filter(block => /Mistral 5 (Flash|Nano)/.test(block.heading) && block.kind === 'item' && !/榜/.test(block.heading));
    const unique = [];
    for (const part of parts) if (!unique.some(row => row.heading === part.heading)) unique.push(part);
    if (unique.length >= 2) return {heading: 'Mistral 5 Flash / Nano', text: unique.map(part => part.text).join('\n\n')};
  }
  return null;
}

export function expandModels(data, doc = parseCanvas()) {
  const blocks = [];
  collectBlocks(doc.nodes, '', blocks);
  const report = [];
  for (const edition of data.editions.filter(entry => entry.kind === 'models')) {
    const overview = blocks.find(block => block.date === edition.date && block.kind === 'overview');
    if (overview) edition.intro = readableText(overview.text);
    const dayItems = blocks.filter(block => block.date === edition.date && block.kind === 'item');
    const dayParas = blocks.filter(block => block.date === edition.date && block.kind === 'para');
    for (const item of edition.items) {
      const needles = NEEDLES[item.title];
      const needleHit = needles ? [...dayParas, ...dayItems, ...blocks].find(block => needles.every(needle => plainText(block.heading + ' ' + block.text).includes(needle))) : null;
      const joined = evalLike(item.title) ? null : combined(item, blocks);
      const chosen = needleHit || joined
        || (evalLike(item.title) ? pick(item, dayParas) : pick(item, dayItems))
        || pick(item, evalLike(item.title) ? dayParas : dayItems)
        || pick(item, dayParas)
        || pick(item, dayItems)
        || pick(item, blocks.filter(block => block.kind === (evalLike(item.title) ? 'para' : 'item')))
        || pick(item, blocks.filter(block => block.kind === 'para'))
        || pick(item, blocks.filter(block => block.kind === 'item'));
      if (!chosen) {
        report.push({date: edition.date, title: item.title, matched: false});
        continue;
      }
      item.body = [{text: readableText(chosen.text)}];
      item.sources = mergeSources(item, chosen.text);
      report.push({date: edition.date, title: item.title, matched: true, heading: chosen.heading, chars: item.body[0].text.length});
    }
  }
  return report;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const data = JSON.parse(readFileSync(CONTENT, 'utf8'));
  const report = expandModels(data);
  const missed = report.filter(row => !row.matched);
  console.log('matched', report.length - missed.length, '/', report.length);
  for (const row of report.filter(item => item.matched)) {
    if (process.argv.includes('--verbose')) console.log(row.date, row.title, '=>', row.heading, row.chars);
  }
  for (const row of missed) console.log('MISS', row.date, row.title);
  if (process.argv.includes('--write')) {
    writeFileSync(CONTENT, JSON.stringify(data, null, 2) + '\n');
    console.log('wrote', CONTENT);
  }
}
