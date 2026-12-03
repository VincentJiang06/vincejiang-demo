import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {collectDirectoryEntries,renderContentDirectory,TOPICS} from './content-directory.mjs';

test('every registered gallery project has an editorial topic',()=>{
  const config=JSON.parse(readFileSync(new URL('../site.config.json',import.meta.url),'utf8'));
  for(const work of config.gallery) assert.ok(TOPICS[work.topic],work.key);
  for(const collection of config.collections) assert.ok(TOPICS[collection.topic],collection.key);
});

test('only published canonical destinations surface, with English attached to the correct work',()=>{
  const outDir=mkdtempSync(join(tmpdir(),'vj-directory-'));
  const put=(p,data)=>{const file=join(outDir,p);mkdirSync(dirname(file),{recursive:true});writeFileSync(file,data);};
  const canonical=url=>'<html><head><title>示例条目</title><link rel="canonical" href="'+url+'"></head></html>';
  const base='https://vincejiang.com';
  try {
    put('study/2026T1/final/index.html',canonical(base+'/study/2026T1/final/'));
    put('study/retired.html',canonical(base+'/study/2026T1/final/'));
    put('study/source.html','<title>Private source</title>');
    put('gallery/test/report.html',canonical(base+'/gallery/test/report.html'));
    put('gallery/test/draft.html',canonical(base+'/gallery/test/draft.html').replace('</head>','<meta name="robots" content="noindex"></head>'));
    const config={gallery:[{key:'test',topic:'tools',href:'/gallery/test/',title:'工具',desc:'说明'}],collections:[],wildSites:[]};
    const posts=[{published:true,path:'/blog/public/',enPath:'/blog/public/en/',en:{title:'English edition'},title:'公开记录',tags:[]},
      {published:false,path:'/blog/private/',title:'未发布'},
      {published:true,draft:true,path:'/blog/draft/',title:'草稿'}];
    const options={posts,config,outDir};
    const records=collectDirectoryEntries(options);
    assert.deepEqual(records.map(p=>p.href),['/gallery/test/','/gallery/test/report.html','/blog/public/','/study/2026T1/final/']);
    assert.equal(records.find(r=>r.href==='/blog/public/').en,'/blog/public/en/');
    const markup=renderContentDirectory(options);
    assert.ok(markup.includes('href="/study/2026T1/final/"') && markup.includes('href="/blog/public/en/"'));
    assert.ok(!markup.includes('/blog/private/') && !markup.includes('/gallery/test/draft.html'));
  } finally {rmSync(outDir,{recursive:true,force:true});}
});
