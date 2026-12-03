import {setTimeout as delay} from 'node:timers/promises';
import {parseArgs} from 'node:util';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const site = 'https://vincejiang.com';
const lesson = '/reading/reactor/lesson/B08.html';
const research = '/gallery/ai-psychology/';

function requireSignal(condition, path, message) {
  if (!condition) throw new Error(path + ' — ' + message);
}

// All pages here are emitted by our static generators with quoted HTML attributes.
function headAttribute(head, tag, key, value, requested) {
  for (const match of head.matchAll(new RegExp('<' + tag + '\\b[^>]*>', 'gi'))) {
    const attributes = Object.fromEntries(Array.from(
      match[0].matchAll(/\s([\w:-]+)\s*=\s*(["'])(.*?)\2/g),
      item => [item[1].toLowerCase(), item[3]]
    ));
    if (attributes[key] === value) return attributes[requested];
  }
}

async function inspect(origin, sha, signal) {
  async function read(path) {
    let response;
    try {
      response = await fetch(new URL(path, origin), {
        signal, redirect: 'manual', headers: {'Cache-Control': 'no-cache'},
      });
      requireSignal(response.status === 200, path, 'HTTP ' + response.status);
      return await response.text();
    } catch (error) {
      if (!response) throw new Error(path + ' — ' + error.message, {cause: error});
      throw error;
    }
  }

  async function checkRevision() {
    const path = '/release-version.json';
    const raw = await read(path);
    let version;
    try { version = JSON.parse(raw); }
    catch { throw new Error(path + ' — invalid JSON'); }
    requireSignal(version?.revision === sha, path, 'expected revision ' + sha + ', found ' + String(version?.revision).slice(0,40));
  }

  async function page(path, {canonical = site + path, stamped = false, signals = []} = {}) {
    const html = (await read(path)).replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
    const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? '';
    requireSignal(headAttribute(head,'link','rel','canonical','href') === canonical, path, 'canonical URL mismatch');
    if (stamped) requireSignal(headAttribute(head,'meta','name','site-revision','content') === sha, path, 'HTML revision mismatch');
    const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? '';
    requireSignal(/<main\b/i.test(body) && /<h1\b/i.test(body), path, 'main content missing');
    for (const [pattern, message] of signals) requireSignal(pattern.test(body), path, message);
    return body;
  }

  // Check both sides of the page requests in case a deployment changes mid-verification.
  await checkRevision();
  // Three lanes keep release checks friendly to simple static servers and origin queues.
  await Promise.all([checkSitePages(), checkReaders(), checkDiscovery()]);
  await checkRevision();

  async function checkSitePages() {
    await page('/', {stamped: true, signals: [
      [/<form\b[^>]*\baction="\/explore\/"/, 'directory search missing'],
    ]});
    await page('/explore/', {stamped: true, signals: [
      [/<input\b[^>]*\bid="dir-query"/, 'directory search field missing'],
      [/<a\b[^>]*\bclass="dir-title"/, 'directory entries missing'],
    ]});
    await page('/gallery/', {signals: [
      [/<section\b[^>]*\bdata-shelf=/, 'gallery categories missing'],
      [/<a\b[^>]*\bhref="\/gallery\/ai-psychology\/"/, 'AI psychology project missing'],
    ]});
    await page(research, {signals: [
      [/<article\b/, 'research article missing'],
      [/<section\b[^>]*\bid="source-bank"/, 'research sources missing'],
    ]});
  }

  async function checkReaders() {
    await page(lesson, {canonical: 'https://reactor.vincejiang.com/lesson/B08.html', signals: [
      [/<article\b/, 'lesson body missing'],
      [/href="\/reading\/reactor\/en\/lesson\/B08\.html"/, 'English lesson link missing'],
    ]});
    const index = '/reading/dots/';
    const body = await page(index);
    const path = body.match(/<a\b[^>]*\bhref="(\/reading\/dots\/editions\/[a-z0-9-]+\/)"/)?.[1];
    requireSignal(path, index, 'published Dots edition link missing');
    await page(path, {canonical: 'https://dots.vincejiang.com' + path.slice('/reading/dots'.length), signals: [
      [/<article\b/, 'edition article missing'],
      [/<h2\b/, 'edition content missing'],
    ]});
  }

  async function checkDiscovery() {
    const sitemap = '/sitemap.xml';
    const xml = await read(sitemap);
    requireSignal(/^\s*(?:<\?xml[^>]*>\s*)?<urlset\b/.test(xml), sitemap, 'sitemap document missing');
    for (const entry of ['/explore/', '/gallery/', '/reading/dots/', '/reading/reactor/'])
      requireSignal(xml.includes('<loc>' + site + entry + '</loc>'), sitemap, 'entry missing: ' + entry);

    const llms = '/llms.txt';
    const directory = await read(llms);
    requireSignal(/^#\s/m.test(directory) && directory.includes('(' + site + '/explore/)') &&
      directory.includes('(' + site + research + 'index.md)'), llms, 'directory or Markdown link missing');

    const path = research + 'index.md';
    const text = await read(path);
    requireSignal(/^# [^\n]+/.test(text) && /^## /m.test(text) &&
      text.includes('(' + site + research + ')'), path, 'research Markdown missing');
  }
}

export async function verifyPublicRelease({origin, sha, attempts = 6, intervalMs = 5000, timeoutMs = 10000, log = console.warn}) {
  if (!/^[0-9a-f]{40}$/.test(sha ?? '')) throw new Error('--sha must be the full 40-character lowercase Git commit SHA');
  if (!Number.isSafeInteger(attempts) || attempts < 1 || !Number.isSafeInteger(timeoutMs) ||
      timeoutMs < 1 || !Number.isSafeInteger(intervalMs) || intervalMs < 0)
    throw new Error('invalid retry count, deadline or interval');
  const base = new URL(origin);
  if (!['http:', 'https:'].includes(base.protocol) || base.pathname !== '/' || base.search || base.hash || base.username || base.password)
    throw new Error('--origin must be a bare HTTP or HTTPS origin');
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(new Error('request deadline exceeded')), timeoutMs);
    try {
      await inspect(base, sha, controller.signal);
      return;
    } catch (error) {
      if (attempt === attempts) throw error;
      log('Release check ' + attempt + '/' + attempts + ' failed: ' + error.message + '. Retrying…');
    } finally {
      clearTimeout(timeout);
      controller.abort();
    }
    await delay(intervalMs);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const {values} = parseArgs({options:{origin:{type:'string'}, sha:{type:'string'}}});
    await verifyPublicRelease(values);
    console.log('Verified ' + values.sha + ' on ' + values.origin + ' (release marker, home, directory, gallery, REACTOR, Dots, sitemap and llms.txt)');
  } catch (error) {
    console.error('Public release verification failed: ' + error.message);
    process.exitCode = 1;
  }
}
