import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {esc,BASE} from './study.mjs';
import {jsonLd} from './seo.mjs';

const read=name=>readFileSync(new URL('./study-final/'+name,import.meta.url),'utf8');
const targets=JSON.parse(read('guides/sections.json'));
const oldLabels=JSON.parse(read('guides/legacy-links.json'));
// A server redirect cannot read the fragment. For articles with their own
// section links let the small HTML page translate the fragment in the browser.
export const articleRoutes={
 ...JSON.parse(read('guides/legacy3130.json')),
 ...JSON.parse(read('guides/legacy3230.json'))
};
const pad=n=>String(n).padStart(2,'0');

// Titles and numbered anchors were different across the web and local books.
// Keep the public assignments, including the old L16–L20 numbering.
function legacySections(code){
 const bookmarks=JSON.parse(read('books/'+code+'/bookmarks.json'));
 const links={};
 for(const [slug,aliases] of Object.entries(bookmarks.web??bookmarks)){
  const dest=targets[code][slug]||slug;
  if(dest!==slug)links[slug]=dest;
  for(const key of aliases)links[key]=dest;
 }
 if(code==='3160'){
  links.L00='L00A';
  for(const [prefix,indexes] of [['L01',[1,6,4]],['L02',[1,2,5,8]]]){
   indexes.forEach((v,i)=>links[prefix+'-P'+(i+1)]='n'+prefix.slice(1)+'-'+pad(v));
  }
 }
 return links;
}

export function routeScript(course,page){
 const code=course.slice(4);
 if(!Object.hasOwn(targets,code)&&code!=='3230')return page;
 const aliases=code==='3230'?{sheet:'digest'}:legacySections(code);
 Object.assign(aliases,oldLabels[code]?.reader);
 if(code==='3150'||code==='3160'){
  for(const [name,dest] of Object.entries(oldLabels[code].lectures)){
   if(/^L\d/.test(name))aliases[name]??=dest;
  }
 }
 const actual=new Set([...page.matchAll(/\sid="([^"\s]+)"/g)].map(m=>m[1]));
 for(const key of Object.values(aliases))assert(actual.has(key),'Invalid bookmark for '+course+' '+key);
 // Entering an old bookmark while this book is already open is a same-page
 // traversal. Resolve it before the reader's own popstate handler runs.
 return page.replace('</head>',()=>`<script>(()=>{
  const pointers=${jsonLd(aliases)};
  function resolve(){
   let key;try{key=decodeURIComponent(location.hash.slice(1))}catch{return}
   if(Object.hasOwn(pointers,key)&&pointers[key]!==key)try{history.replaceState(history.state,'','#'+pointers[key])}catch{}
  }
  resolve();addEventListener('popstate',resolve);
 })();</script></head>`);
}

export function movedTo(destination,aliases={}){
 const [base,fallback='']=destination.split('#');
 assert(base.startsWith(BASE)&&!base.includes('..'));
 return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex,follow"><title>课程笔记已合并 · Study</title>
  <link rel="canonical" href="https://vincejiang.com${esc(base)}">
  <script>(()=>{const map=${jsonLd(aliases)};let key='';
   try{key=decodeURIComponent(location.hash.slice(1)).normalize('NFC')}catch{}
   const anchor=Object.hasOwn(map,key)?map[key]:${jsonLd(fallback)};
   location.replace(${jsonLd(base)}+location.search+(anchor?'#'+anchor:''));
  })();</script>
  <noscript><meta http-equiv="refresh" content="0; url=${esc(destination)}"></noscript>
 </head><body><p>这份笔记已并入新版课程目录。<a href="${esc(destination)}">打开对应内容</a></p></body></html>`;
}

const representatives=['F25-II3','F23-I1','F23-I9','F24-III1','F25-II5','F25-III2','F23-I8','F23-I5','F23-II3','F23-I6','F23-II2','F24-II3','F23-II10'];
export function formerReaders(g,page){
 const plans=[];
 const append=(sub,anchor,aliases={})=>{
  const historic=oldLabels[code];
  aliases={...(sub==='archive'?historic?.lectures:{}),...historic?.[sub],...aliases};
  for(const value of [anchor,...Object.values(aliases)])assert(!value||g.ids.has(value),'Unresolved '+g.code+'/'+sub+' → '+value);
  plans.push([g.path.slice(BASE.length)+sub+'/index.html',movedTo(g.path+(anchor?'#'+anchor:''),aliases)]);
 };
 const code=g.code.slice(4);
 if(code==='3130'){
  const aliases={machines:'machines',pumping:'pumping'};
  let key='';
  for(const [,depth,heading] of read('handbook3130/guide.md').matchAll(/^(#{2,4}) (.+)$/gm)){
   if(depth==='##'){
    key=heading.startsWith('L')?'sheet'+heading.slice(1,3):heading.match(/id="(\w+)"/)[1];
    if(key.startsWith('sheet'))aliases['L'+key.slice(-2)]=key;
   }
   const slug=heading.replace(/<[^>]*>/g,'').toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu,'').trim().replace(/\s/g,'-');
   aliases[slug]=key;
  }
  append('handbook','examples',aliases);
 }else if(code==='3230'){
  const quick={},refs={};
  for(const id of g.ids)if(/^(?:L\d\d-\d(?:-how-\d+)?|(?:algo|search|model|cnn|rnn|transformer)-[\w-]+|cost|networks)$/.test(id))quick[id]=id;
  for(const [i,ch] of g.chapters.entries()){
   refs[ch.id]=representatives[i];
   quick[ch.id]='digest-'+ch.id;
  }
  append('papers','analysis-papers',refs);
  append('quick','digest',quick);
 }else{
  const lectures=legacySections(code),manual={},cases={},special={};
  for(const {id} of g.chapters){
   const lec=id.slice(1);
   lectures[id]=id;
   manual[id]='outline'+lec;
   cases[id]='pairs'+lec;
   for(const n of [1,2])cases[id+'-'+n]='case'+lec+'-'+n;
   for(const key of g.ids)if(key.startsWith('n'+lec+'-'))manual[id+'-'+Number(key.slice(-2))]=manual[id];
  }
  const first=g.chapters[0].id;
  append('lectures',first,lectures);
  append('archive',first,lectures);
  append('handbook',manual[first],manual);
  append('papers',cases[first],cases);
  if(code==='3160'){
   const ordinal=new Map();
   for(const [,qid,lec] of page.matchAll(/<article class="card problem" id="(Sp\d\d[b]?-\d+)" data-lec="([^"]+)"/g)){
    const id='L'+lec;
    const n=(ordinal.get(id)||0)+1;
    ordinal.set(id,n);
    special[id]??=qid;
    special[id+'-'+n]=qid;
    special[qid]=qid;
   }
   assert.equal([...ordinal.values()].reduce((a,b)=>a+b,0),73);
   append('special','bank',special);
  }
 }
 return plans;
}
