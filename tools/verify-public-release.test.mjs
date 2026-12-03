import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {test} from 'node:test';
import {verifyPublicRelease} from './verify-public-release.mjs';

const revision = 'a'.repeat(40);
const older = 'b'.repeat(40);
const site = 'https://vincejiang.com';
const issue = '/reading/dots/editions/sample-issue/';
const lesson = '/reading/reactor/lesson/B08.html';

function page(canonical, contents) {
  return '<html><head><link href="' + canonical + '" rel="canonical"><meta name="site-revision" content="' +
    revision + '"></head><body><main><h1>Title</h1>' + contents + '</main></body></html>';
}

function mockPages() {
  return {
    '/release-version.json': JSON.stringify({revision}),
    '/': page(site + '/', '<form action="/explore/"></form>'),
    '/explore/': page(site + '/explore/', '<input id="dir-query"><a class="dir-title" href="/gallery/">Gallery</a>'),
    '/gallery/': page(site + '/gallery/', '<section data-shelf="research"><a href="/gallery/ai-psychology/">AI</a></section>'),
    '/gallery/ai-psychology/': page(site + '/gallery/ai-psychology/', '<article><section id="source-bank"></section></article>'),
    '/gallery/ai-psychology/index.md': '# Research\n[Website](' + site + '/gallery/ai-psychology/)\n\n## Evidence',
    [lesson]: page('https://reactor.vincejiang.com/lesson/B08.html', '<article><a href="/reading/reactor/en/lesson/B08.html">English</a></article>'),
    '/reading/dots/': page(site + '/reading/dots/', '<a href="' + issue + '">Read edition</a>'),
    [issue]: page('https://dots.vincejiang.com/editions/sample-issue/', '<article><h2>Edition</h2></article>'),
    '/sitemap.xml': '<urlset>' + ['/gallery/', '/explore/', '/reading/dots/', '/reading/reactor/']
      .map(path => '<url><loc>' + site + path + '</loc></url>').join('') + '</urlset>',
    '/llms.txt': '# Publications\n[Directory](' + site + '/explore/)\n[Research](' + site + '/gallery/ai-psychology/index.md)',
  };
}

async function release(t, override = () => {}) {
  const pages = mockPages();
  const server = createServer((req, res) => {
    if (override(req, res, pages)) return;
    if (!(req.url in pages)) res.writeHead(404);
    res.end(pages[req.url]);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => {
    server.close(resolve);
    server.closeAllConnections();
  }));
  const origin = 'http://127.0.0.1:' + server.address().port;
  return (options = {}) => verifyPublicRelease({origin, sha: revision, log: () => {},
    attempts: 1, intervalMs: 0, timeoutMs: 2000, ...options});
}

test('checks the published revision, reader pages and crawler files', async t => {
  const run = await release(t);
  await run();
});

test('retries a stale marker during deployment', async t => {
  let probes = 0;
  const run = await release(t, (req, res) => {
    if (req.url !== '/release-version.json') return;
    if (++probes === 1) {
      res.end(JSON.stringify({revision: older}));
      return true;
    }
  });
  await run({attempts: 2});
  assert.equal(probes, 3);
});

test('rejects a stale marker and a release that changes during inspection', async t => {
  let probes = 0;
  const run = await release(t, (req, res) => {
    if (req.url !== '/release-version.json') return;
    ++probes;
    res.end(JSON.stringify({revision: probes === 2 ? revision : older}));
    return true;
  });
  await assert.rejects(run(), /release-version.json.*expected revision/);
  await assert.rejects(run(), /release-version.json.*expected revision/);
  assert.equal(probes, 3);
});

for (const path of ['/', '/explore/']) {
  test('rejects stale HTML at ' + path + ' despite a fresh release marker', async t => {
    const run = await release(t, (req, res, pages) => {
      if (req.url !== path) return;
      res.end(pages[path].replace(revision, older));
      return true;
    });
    await assert.rejects(run(), /HTML revision mismatch/);
  });
}

test('rejects an HTTP error with a plausible article body', async t => {
  const run = await release(t, (req, res, pages) => {
    if (req.url !== issue) return;
    res.writeHead(503);
    res.end(pages[issue]);
    return true;
  });
  await assert.rejects(run(), /sample-issue.*HTTP 503/);
});

test('rejects a 200 error page served at a lesson URL', async t => {
  const run = await release(t, (req, res) => {
    if (req.url !== lesson) return;
    res.end(page('https://reactor.vincejiang.com/lesson/B08.html', '<p>Unable to load lesson</p>'));
    return true;
  });
  await assert.rejects(run(), /B08.html.*lesson body missing/);
});

test('rejects a missing research text even if the gallery entry exists', async t => {
  const run = await release(t, (req, res) => {
    if (req.url !== '/gallery/ai-psychology/index.md') return;
    res.end('<html>Not found</html>');
    return true;
  });
  await assert.rejects(run(), /index.md.*research Markdown missing/);
});

test('rejects incomplete crawler files', async t => {
  let path = '/llms.txt';
  const run = await release(t, (req, res) => {
    if (req.url !== path) return;
    res.end(path === '/llms.txt' ? '# Publications' : '<urlset></urlset>');
    return true;
  });
  await assert.rejects(run(), /llms.txt.*link missing/);
  path = '/sitemap.xml';
  await assert.rejects(run(), /sitemap.xml.*entry missing/);
});

test('ends a request that never returns', async t => {
  const run = await release(t, req => req.url === '/release-version.json');
  await assert.rejects(run({timeoutMs: 75}), /deadline exceeded/);
});
