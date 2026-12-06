import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,cpSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {FeedbackState} from '../dots/feedback-state.mjs';
import {validate} from './dots-validate.mjs';
import {buildDots} from './dots-build.mjs';
const content=()=>JSON.parse(readFileSync(new URL('../dots/content/index.json',import.meta.url),'utf8'));
const state=()=>{const s=new FeedbackState();s.applySnapshot({items:{a:{counts:{up:7,down:2,heart:3},mine:{up:false,down:true,heart:false}}}},s.readToken());return s;};
test('optimistic opinion switching and independent heart use the same stable item',()=>{
 const s=state();assert.deepEqual(s.begin('a','up'),{id:'a',reaction:'up',value:true});
 assert.deepEqual(s.data.items.a.counts,{up:8,down:1,heart:3});assert.deepEqual(s.data.items.a.mine,{up:true,down:false,heart:false});
 s.complete('a',structuredClone(s.data.items.a));assert.equal(s.pending.size,0);
 s.begin('a','heart');assert.deepEqual(s.data.items.a.counts,{up:8,down:1,heart:4});s.complete('a',structuredClone(s.data.items.a));
 assert.equal(s.begin('a','up').value,false);assert.deepEqual(s.data.items.a.counts,{up:7,down:1,heart:4});
});
test('pending blocks duplicate clicks and stale polling; failed requests restore confirmed state',()=>{
 const s=state();const before=structuredClone(s.data);const oldRead=s.readToken();s.begin('a','up');
 assert.equal(s.begin('a','heart'),null);assert.equal(s.applySnapshot({items:{}},oldRead),false);
 s.rollback('a');assert.deepEqual(s.data,before);assert.equal(s.pending.size,0);
 assert.equal(s.applySnapshot({items:{}},oldRead),false);assert.equal(s.applySnapshot(before,s.readToken()),true);
 assert.equal(s.begin('unknown','up'),null);
});
test('board editions keep verified dates and the old archive',()=>{
 const data=content();
 assert.equal(validate(data).editions,10);
 assert.deepEqual(data.editions.slice(0,3).map(e=>e.id),['sophia-2026-12-06','cuhk-2026-12-06','models-2026-12-05']);
 const by=(kind,date)=>data.editions.find(e=>e.kind===kind&&e.date===date);
 const models=by('models','2026-12-05');
 assert.equal(models.title,'模型动态｜2026-12-05');
 assert.deepEqual(models.items.map(i=>i.id),['models-2026-12-05-chronos-3','models-2026-12-05-juice-1','models-2026-12-05-fle']);
 assert.match(models.intro,/Chronos-3/);
 assert.match(models.intro,/Juice-1/);
 assert.match(models.intro,/Finance Last Exam/);
 assert.doesNotMatch(JSON.stringify(models),/FLUX|cursor\.com\/canvas/);
 assert.equal(by('cuhk','2026-12-06').items.length,4);
 assert.equal(by('cuhk','2026-12-05').title,'港中大工程与 CSE｜近况一览（2026-12-05）');
 assert.equal(by('cuhk','2026-12-05').items.length,10);
 const today=by('sophia','2026-12-06');
 assert.deepEqual(today.items.map(i=>i.title),['会友','宜','忌','可以这么安排']);
 assert.equal(today.items.every(i=>i.sources.length===0),true);
 assert.match(today.intro,/不是预测，也不构成投资、医疗或法律建议/);
 assert.equal(by('sophia','2026-12-05').items[0].sources.length,0);
 assert.equal(by('sophia','2026-12-04').items[0].sources.length,0);
 assert.match(by('sophia','2026-12-05').items[0].body[0].text,/不是预测，也不构成投资、医疗或法律建议/);
 assert.match(by('sophia','2026-12-04').items[0].body[0].text,/不是预测，也不构成投资、医疗或法律方面的建议/);
 for(const edition of data.editions.filter(e=>e.kind==='sophia')){
  const blob=JSON.stringify(edition);
  assert.doesNotMatch(blob,/幸运数字|推导过程|routine|task key/i);
 }
 assert.equal(data.editions.some(e=>e.kind==='politics'),false);
 assert.doesNotMatch(JSON.stringify(data),/蒋中正|蒋介石/);
 assert.equal(data.editions.filter(e=>e.kind==='hn').length,3);
 assert.equal(data.editions.find(e=>e.id==='hn-2026-10-03').items.length,10);
 assert.equal(data.editions.find(e=>e.id==='music-2026-10-01').items.length,10);
 const rejected=content();
 rejected.editions.push({id:'politics-2026-12-07',kind:'politics',date:'2026-12-07',title:'不公开',intro:'不公开',items:[{id:'politics-2026-12-07-a',title:'不公开',body:[{text:'不公开'}],sources:[{label:'来源',url:'https://example.com/'}]}]});
 assert.throws(()=>validate(rejected),/未知类型/);
});
test('hn still requires ten items and a HN link; sophia stays sourceless; models may be shorter',()=>{
 const hn=content();hn.editions.find(e=>e.kind==='hn').items.pop();assert.throws(()=>validate(hn),/十篇/);
 const models=content();models.editions.find(e=>e.kind==='models').items=models.editions.find(e=>e.kind==='models').items.slice(0,3);assert.doesNotThrow(()=>validate(models));
 const sophia=content();sophia.editions.find(e=>e.kind==='sophia').items[0].sources=[{label:'外部',url:'https://example.com/fortune'}];assert.throws(()=>validate(sophia),/Sophia/);
 const bare=content();bare.editions.find(e=>e.kind==='models').items[0].sources=[];assert.throws(()=>validate(bare),/来源/);
});
test('static pages render three sections, the wordmark, and the old editions',()=>{
 const root=mkdtempSync(join(tmpdir(),'dots-board-'));
 try{
  const dir=join(root,'dots');cpSync(new URL('../dots/',import.meta.url),dir,{recursive:true});buildDots(dir);
  const home=readFileSync(join(dir,'index.html'),'utf8');
  for(const name of ['模型动态','CUHK info','Sophia'])assert.ok(home.includes('>'+name+'<'),name);
  assert.match(home,/groks<span class="brand-dot">\.<\/span>/);
  assert.match(home,/\/groks\.svg/);
  assert.doesNotMatch(home,/mandy\.svg|蒋中正|四栏/);
  assert.ok(home.includes('/editions/hn-2026-10-03/'));
  assert.ok(home.includes('/editions/music-2026-10-01/'));
  assert.ok(home.includes('href="/editions/"'));
  assert.match(home,/Chronos-3/);
  assert.match(home,/letter-label">会友</);
  assert.match(home,/letter-points/);
  assert.match(home,/可以这么安排/);
  assert.match(home,/不是预测，也不构成投资、医疗或法律建议/);
  assert.doesNotMatch(home,/beacon\.js|cursor\.com\/canvas/);
  const index=readFileSync(join(dir,'editions/index.html'),'utf8');
  assert.doesNotMatch(index,/蒋中正|mandy\.svg/);
  assert.match(index,/groks<span class="brand-dot">\.<\/span>/);
  assert.match(index,/sophia-2026-12-06/);
  assert.match(index,/cuhk-2026-12-06/);
  const sophia=readFileSync(join(dir,'editions/sophia-2026-12-05/index.html'),'utf8');
  assert.match(sophia,/不是预测/);
  assert.doesNotMatch(sophia,/<h3>来源<\/h3>/);
  assert.doesNotMatch(sophia,/letter-structured|beacon\.js|<script[^>]+src=/);
  const sophiaToday=readFileSync(join(dir,'editions/sophia-2026-12-06/index.html'),'utf8');
  assert.match(sophiaToday,/letter-structured/);
  assert.match(sophiaToday,/letter-points/);
  assert.match(sophiaToday,/>会友</);
  assert.match(sophiaToday,/>可以这么安排</);
  assert.match(sophiaToday,/不是预测/);
  assert.doesNotMatch(sophiaToday,/beacon\.js|<script[^>]+src=/);
  const archive=readFileSync(join(dir,'editions/hn-2026-10-03/index.html'),'utf8');
  assert.match(archive,/news\.ycombinator\.com/);
  assert.doesNotMatch(archive,/mandy\.svg|beacon\.js/);
 }finally{rmSync(root,{recursive:true,force:true});}
});
test('artwork allows only normalized Apple catalog CDN images; other public fields remain gated',()=>{
 const data=content();
 const track=data.editions.find(e=>e.kind==='music').items[0];
 track.artwork='https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/ee/fe/75/eefe75fe-7fe7-0dc4-d27d-9afc05527560/4712862000680.jpg/320x320bb.jpg';
 assert.doesNotThrow(()=>validate(data));
 for(const bad of ['https://evil.example/cover.jpg','http://is1-ssl.mzstatic.com/image/thumb/a/320x320bb.jpg','https://is1-ssl.mzstatic.com.evil.example/image/thumb/a/320x320bb.jpg','https://is1-ssl.mzstatic.com/image/thumb/a/320x320bb.jpg?token=secret','data:image/svg+xml,<svg/>']){track.artwork=bad;assert.throws(()=>validate(data));}
});
