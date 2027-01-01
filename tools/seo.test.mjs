import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,rmSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {esc,jsonLd,publicPagePath} from './seo.mjs';
import {enrichStaticPages} from './static-seo.mjs';
import {plainInline,urlLabel} from '../dots/media.mjs';
const ROOT=new URL('..',import.meta.url).pathname;
function visibleText(html){
 return html.replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<style[\s\S]*?<\/style>/gi,'').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
}
function renderedPlain(text){
 return plainInline(text).replace(/https:\/\/[^\s<>"'（）()\[\]，。；、]+/g,raw=>{
  const url=raw.replace(/[.,;:!?]+$/,'');
  return urlLabel(url)+raw.slice(url.length);
 });
}
function assertProse(html,text,id){
 if(!text)return;
 const visible=visibleText(html);
 assert.ok(visible.includes(text)||visible.includes(renderedPlain(text)),id||text.slice(0,48));
}

test('explicit extensionless routes preserve unrelated file and directory URLs',()=>{
 assert.equal(publicPagePath('/gena2122-project/index.html'),'/gena2122-project');
 assert.equal(publicPagePath('/netstall/index.html'),'/netstall');
 assert.equal(publicPagePath('/gena2122-presentation/index.html'),'/gena2122-presentation');
 assert.equal(publicPagePath('/study/example.html'),'/study/example.html');
});

test('metadata safely represents quoted text and script-like content',()=>{
 const value={name:'"x" </script><script>alert(1)</script>'};
 assert.doesNotMatch(jsonLd(value),/<script|<\/script/);
 assert.deepEqual(JSON.parse(jsonLd(value)),value);
 assert.equal(esc('"<&'), '&quot;&lt;&amp;');
});

test('static metadata decodes entities once and preserves apostrophes and quotation marks',()=>{
 const dir=mkdtempSync(join(tmpdir(),'vj-static-seo-'));
 try{
  writeFileSync(join(dir,'index.html'),`<!doctype html><html><head><title>Vince's "A &amp; B"</title><meta content="Vince's A &amp; B" name="description"></head><body><h1>A &amp; B</h1></body></html>`);
  enrichStaticPages(dir,[]);
  const html=readFileSync(join(dir,'index.html'),'utf8');
  assert.ok(html.includes('property="og:title" content="Vince&#39;s &quot;A &amp; B&quot;"'));
  assert.ok(html.includes('property="og:description" content="Vince&#39;s A &amp; B"'));
  assert.doesNotMatch(html,/&amp;amp;/);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('built public pages have consistent host sitemaps, published Dots prose, and Study canonicals',()=>{
 const out=mkdtempSync(join(tmpdir(),'vj-seo-'));
 try{
  const build=spawnSync(process.execPath,[join(ROOT,'tools/build-site.mjs'),'--out',out],{encoding:'utf8'});
  assert.equal(build.status,0,build.stderr);
  const audit=spawnSync(process.execPath,[join(ROOT,'tools/audit.mjs'),'--dir',out,'--json',join(out,'audit.json')],{encoding:'utf8'});
  assert.equal(audit.status,0,audit.stderr);
  const report=JSON.parse(readFileSync(join(out,'audit.json'),'utf8'));
  assert.deepEqual(report.pages.filter(p=>p.issues.length).map(p=>({url:p.url,issues:p.issues})),[]);
  for(const line of report.sitemaps)assert.match(line,/缺失 0；无效 0/);
  const sitemap=readFileSync(join(out,'sitemap.xml'),'utf8');
  const homeIndex=readFileSync(join(out,'index.html'),'utf8');
  const galleryIndex=readFileSync(join(out,'gallery/index.html'),'utf8');
  const llms=readFileSync(join(out,'llms.txt'),'utf8');
  for (const route of ['/explore/','/reading/reactor/','/reading/dots/']){
   assert.ok(sitemap.includes('<loc>https://vincejiang.com'+route+'</loc>'),route);
  }
  for(const route of ['/reading/reactor/lesson/B08.html','/reading/reactor/en/lesson/B08.html']){
   const reader=readFileSync(join(out,route),'utf8');
   assert.ok(reader.includes('href="https://reactor.vincejiang.com'+route.slice('/reading/reactor'.length)+'"'));
   assert.ok(reader.includes('noindex, follow') && reader.includes('class="reader-lab"'));
   assert.ok(!sitemap.includes('<loc>https://vincejiang.com'+route+'</loc>'));
  }
  const {gallery}=JSON.parse(readFileSync(join(ROOT,'site.config.json'),'utf8'));
  for(const entry of gallery.filter(g=>g.markdown)){
   assert.ok(existsSync(join(out,entry.markdown)),entry.markdown);
   assert.ok(llms.includes(`(${new URL(entry.markdown,'https://vincejiang.com').href})`),entry.markdown);
  }
  for(const index of [homeIndex,galleryIndex,llms,sitemap]){
   assert.doesNotMatch(index,/\/(S16-prediction|sound_dashboard)(?:\/|["<)])/);
  }
  for(const href of ['/gena2122-project','/gena2122-presentation','/netstall','https://dots.vincejiang.com/','https://cuhkwild.com/not-slow-research/']){
   for(const index of [homeIndex,galleryIndex])assert.ok(index.includes('href="'+href+'"'),href);
   assert.ok(llms.includes('('+new URL(href,'https://vincejiang.com').href+')'),href);
  }
  assert.doesNotMatch(sitemap, /<loc>https:\/\/(?:dots\.vincejiang|cuhkwild)\.com\//);
  assert.ok(sitemap.includes('<loc>https://vincejiang.com/netstall</loc>'));
  assert.doesNotMatch(sitemap, /<loc>https:\/\/vincejiang\.com\/(?:cellprobe\/?|netstall\/)<\/loc>/);
  for(const folder of ['gena2122-presentation','gena2122-project']){
   const url='https://vincejiang.com/'+folder;
   const html=readFileSync(join(out,folder,'index.html'),'utf8');
   assert.equal(sitemap.split('<loc>'+url+'</loc>').length-1,1,url);
   assert.ok(html.includes('rel="canonical" href="'+url+'"'),url);
   assert.ok(html.includes('property="og:url" content="'+url+'"'),url);
  }
  for(const oldDir of ['presentation','final-project']){
   assert.equal(existsSync(join(out,'gena2122-presentation',oldDir)),false);
   assert.ok(!sitemap.includes('<loc>https://vincejiang.com/gena2122-presentation/'+oldDir));
  }
  assert.equal(existsSync(join(out,'gena2122')),false,'historical editions must stay out of the image');
  assert.ok(!sitemap.includes('<loc>https://vincejiang.com/gena2122/'));
  const notes=JSON.parse(readFileSync(join(ROOT,'tools/study-content/manifest.json'),'utf8'));
  const replaced=JSON.parse(readFileSync(join(ROOT,'tools/study-redirects.json'),'utf8'));
  for(const d of notes){
   const path='/study/2026T1/'+d.key.replace(/\.md$/,'.html');
   const url=new URL(path,'https://vincejiang.com').href;
   const html=readFileSync(join(out,path),'utf8');
   if(Object.hasOwn(replaced,d.key)){
    const replacement=new URL(replaced[d.key].split('#')[0],'https://vincejiang.com').href;
    assert.ok(!sitemap.includes('<loc>'+esc(url)+'</loc>'),url);
    assert.ok(html.includes('rel="canonical" href="'+esc(replacement)+'"'),replacement);
    assert.match(html,/noindex,follow/);
    assert.doesNotMatch(html,/<article>/);
    continue;
   }
   assert.ok(sitemap.includes('<loc>'+esc(url)+'</loc>'),url);
   assert.ok(html.includes('rel="canonical" href="'+esc(url)+'"'),url);
   assert.equal((html.match(/rel="canonical"/g)||[]).length,1);
   const ld=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
   assert.equal(ld.url,url);assert.equal(ld['@type'],'LearningResource');
   if(ld.dateModified)assert.ok(html.includes('<time datetime="'+ld.dateModified+'">'));
  }
  assert.doesNotMatch(sitemap,/https:\/\/vincejiang.com\/(dots|reactor-study)\//);
  const data=JSON.parse(readFileSync(join(ROOT,'dots/content/index.json'),'utf8'));
  for(const e of data.editions){
   const html=readFileSync(join(out,'dots/editions',e.id,'index.html'),'utf8');
   assertProse(html,e.note||'',e.id);
   for(const i of e.items){
    for(const b of i.body)assertProse(html,b.text,i.id);
    for(const s of i.sources)assert.ok(html.includes('href="'+esc(s.url)+'"'),s.url);
   }
   assert.doesNotMatch(html,/beacon\.js|<script[^>]+src=/);
  }
  for(const e of data.examples)assert.equal(existsSync(join(out,'dots/editions',e.id)),false);
  const home=readFileSync(join(out,'dots/index.html'),'utf8');
  assert.ok(home.includes('<h1>'));assert.ok(home.includes('href="/editions/"'));
  assert.doesNotMatch(home,/beacon\.js/);
 }finally{rmSync(out,{recursive:true,force:true});}
});
