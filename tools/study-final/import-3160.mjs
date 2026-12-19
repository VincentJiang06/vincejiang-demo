// Export the interactive revision book without embedding the paper facsimiles.
// Usage: node tools/study-final/import-3160.mjs <local All Questions HTML>
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

let html = readFileSync(process.argv[2], 'utf8');
function change(pattern, replacement, expected = 1) {
  let count = 0;
  html = html.replace(pattern, () => { count++; return replacement; });
  assert.equal(count, expected, 'Unexpected source markup for ' + pattern);
}
assert.equal(html.match(/data:image\//g)?.length, 103);
change(/<div class="scan18" [^>]*>[\s\S]*?<\/div>/g, '', 101);
change(/<div class="sourcePick" [^>]*>[\s\S]*?<\/div>/g, '', 101);
change(/<button [^>]*id="compareScan"[^>]*>原卷影像<\/button>/g, '');
change('原题以随题附上的英文影像为准。','英文题面按原题重新排版。');
change('以“原卷影像”保留的英文源题为准。','');
change('选择“原卷影像”可直接核对扫描件。','');

// The public copy always shows the English prompt, including in the timed view.
change(/function setSource\(q,scan\)\{[\s\S]*?\n\}\n/g, '');
change('  setSource(q,false);\n','');
change("!any&&!visible.some(q=>!$('.scan18',q).hidden)",'!any');
change('q,n,scan,details','q,n,details');
change('setSource(q,scan);','');
change("q,+q.dataset.stepnow,!$('.scan18',q).hidden,","q,+q.dataset.stepnow,");
change(" if(b.matches('[data-show]')){setSource(q,b.dataset.show==='scan');reflect();queueSync()}\n else if"," if");
change("$('.sourcePick [aria-pressed=true]',q).focus","$('.paper18',q).focus");
change("id('compareScan').onclick=()=>{if(compareQ)view($('.scanZoom',compareQ))};\n",'');
change('[data-layer],.scan18,.complete,.ask18','[data-layer],.complete,.ask18');
change("   if(target.matches('.scan18,.paper18,.ask18'))setSource(owner,target.matches('.scan18'));\n",'');
change(",isScan=source.matches('.scanZoom')",'');
change("mode==='exam'||isScan?", "mode==='exam'?");
change(/ if\(isScan\)\{[\s\S]*?\}else\{/g,' {');
change(" if(source.matches('.scanZoom'))unit=$$('.scanZoom',source.closest('.scan18'));\n else if"," if");
change("t.closest('.vector,.scanZoom')","t.closest('.vector')");

assert.equal(html.match(/class="prose ask18"/g)?.length, 101);
assert.equal(html.match(/class="card /g)?.length, 101);
assert.equal(html.match(/class="dp7chapter"/g)?.length, 8);
assert.doesNotMatch(html,/data:image|<img\b|原卷影像|扫描件|<script[^>]+src=|file:\/\/|\/Users\/|\/private\/|\/tmp\/|mailto:|[\w.-]+@[\w.-]+\.[a-z]{2,}|https:\/\//i);
writeFileSync(new URL('./csci3160.html',import.meta.url), html);
